import { BadRequestError, NotFoundError } from '../common/errors';
import { buildOrderedLearningPath } from '../learning/learning-path.engine';
import { LearningRepository, pgLearningRepository } from '../learning/learning.repository';
import { pgSkillsRepository, SkillsRepository } from '../skills/skills.repository';
import { pgUsersRepository, UsersRepository } from '../users/users.repository';
import {
  matchExternalSkillsToCatalog,
  OpportunityImportAdapter,
  RemotiveOpportunityAdapter,
} from './importers/remotive.adapter';
import { calculateJobFit, JobFitResult } from './job-fit.engine';
import {
  OpportunitiesRepository,
  OpportunityRow,
  pgOpportunitiesRepository,
} from './opportunities.repository';
import { CreateOpportunityBody, ListOpportunitiesQuery } from './opportunities.schemas';

export interface ScoredOpportunity extends OpportunityRow {
  fit: JobFitResult;
}

export async function listOpportunitiesWithFit(
  userId: number,
  filters: ListOpportunitiesQuery,
  oppsRepo: OpportunitiesRepository = pgOpportunitiesRepository,
  usersRepo: UsersRepository = pgUsersRepository,
  learningRepo: LearningRepository = pgLearningRepository,
): Promise<ScoredOpportunity[]> {
  const [user, rows, skillsCatalog, prerequisites] = await Promise.all([
    usersRepo.findSelfById(userId),
    oppsRepo.listAllForUser(userId, {
      type: filters.type,
      skillId: filters.skill_id,
    }),
    learningRepo.getSkillsCatalog(),
    learningRepo.getAllPrerequisites(),
  ]);

  if (!user) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }

  const offeredIds = user.offered_skills.map((s) => s.id);
  const learningPath = buildOrderedLearningPath({
    offeredSkillIds: offeredIds,
    wantedSkillIds: user.wanted_skills.map((s) => s.id),
    skillsCatalog,
    prerequisites,
  });
  const learningPathSkillIds = learningPath.steps.map((st) => st.skill.id);

  const scored: ScoredOpportunity[] = rows
    .map((row) => ({
      ...row,
      fit: calculateJobFit({
        opportunityTitle: row.title,
        requiredSkills: row.required_skills,
        offeredSkillIds: offeredIds,
        learningPathSkillIds,
      }),
    }))
    .filter((item) =>
      filters.min_fit !== undefined ? item.fit.fitPercent >= filters.min_fit : true,
    )
    .sort(
      (a, b) =>
        b.fit.fitPercent - a.fit.fitPercent ||
        b.referrals_for_me.length - a.referrals_for_me.length ||
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );

  return scored;
}

export async function createCommunityOpportunity(
  userId: number,
  input: CreateOpportunityBody,
  oppsRepo: OpportunitiesRepository = pgOpportunitiesRepository,
  skillsRepo: SkillsRepository = pgSkillsRepository,
  usersRepo: UsersRepository = pgUsersRepository,
): Promise<ScoredOpportunity> {
  const existingSkillIds = await skillsRepo.findExistingIds(input.skill_ids);
  const uniqueIds = Array.from(new Set(input.skill_ids));
  if (existingSkillIds.length !== uniqueIds.length) {
    throw new BadRequestError('One or more required skill IDs do not exist', 'INVALID_SKILL_IDS');
  }

  const created = await oppsRepo.createUserOpportunity({
    title: input.title,
    company: input.company?.trim() || null,
    description: input.description?.trim() || null,
    url: input.url,
    type: input.type,
    location: input.location?.trim() || 'Remote / Africa',
    postedBy: userId,
    skillIds: uniqueIds,
  });

  const user = await usersRepo.findSelfById(userId);
  const offeredIds = user ? user.offered_skills.map((s) => s.id) : [];

  return {
    ...created,
    fit: calculateJobFit({
      opportunityTitle: created.title,
      requiredSkills: created.required_skills,
      offeredSkillIds: offeredIds,
    }),
  };
}

export async function runExternalOpportunitiesImport(
  adapter: OpportunityImportAdapter = new RemotiveOpportunityAdapter(),
  oppsRepo: OpportunitiesRepository = pgOpportunitiesRepository,
  skillsRepo: SkillsRepository = pgSkillsRepository,
): Promise<{
  source: string;
  fetched: number;
  imported: number;
  status: 'ok' | 'degraded_unreachable';
}> {
  try {
    const [catalog, candidates] = await Promise.all([
      skillsRepo.findAll({}),
      adapter.fetchListings(20),
    ]);

    let imported = 0;
    for (const item of candidates) {
      const matchedSkillIds = matchExternalSkillsToCatalog(item, catalog);
      // Only import listings that map to at least 1 skill in our catalog so fit scores are meaningful
      if (matchedSkillIds.length === 0) continue;

      await oppsRepo.upsertExternalOpportunity({
        externalId: item.externalId,
        title: item.title,
        company: item.company,
        description: item.description,
        url: item.url,
        type: item.type,
        location: item.location,
        skillIds: matchedSkillIds,
      });
      imported += 1;
    }

    return {
      source: adapter.name,
      fetched: candidates.length,
      imported,
      status: 'ok',
    };
  } catch (err) {
    // Graceful degradation: log warning, never crash app or fail cron hard
    console.warn(
      `[opportunities:import] External source "${adapter.name}" unreachable, relying on local seed data:`,
      err instanceof Error ? err.message : err,
    );
    return {
      source: adapter.name,
      fetched: 0,
      imported: 0,
      status: 'degraded_unreachable',
    };
  }
}
