import { BadRequestError, ForbiddenError, NotFoundError } from '../common/errors';
import { pgSkillsRepository, SkillsRepository } from '../skills/skills.repository';
import {
  ChallengeRecord,
  ChallengesRepository,
  pgChallengesRepository,
} from './challenges.repository';
import { CreateChallengeBody, UpdateChallengeBody } from './challenges.schemas';

export async function createChallengeEntry(
  userId: number,
  input: CreateChallengeBody,
  repo: ChallengesRepository = pgChallengesRepository,
  skillsRepo: SkillsRepository = pgSkillsRepository,
): Promise<ChallengeRecord> {
  const skillId = input.skill_id ?? null;
  if (skillId !== null) {
    const existing = await skillsRepo.findExistingIds([skillId]);
    if (existing.length === 0) {
      throw new BadRequestError('Selected skill does not exist', 'INVALID_SKILL_ID');
    }
  }

  return repo.create({
    userId,
    skillId,
    title: input.title,
    problem: input.problem,
    solution: input.solution,
  });
}

export async function updateChallengeEntry(
  challengeId: number,
  actorUserId: number,
  input: UpdateChallengeBody,
  repo: ChallengesRepository = pgChallengesRepository,
  skillsRepo: SkillsRepository = pgSkillsRepository,
): Promise<ChallengeRecord> {
  const existing = await repo.findById(challengeId);
  if (!existing) {
    throw new NotFoundError('Challenge entry not found', 'CHALLENGE_NOT_FOUND');
  }
  if (existing.user_id !== actorUserId) {
    throw new ForbiddenError('You can only edit your own challenges', 'NOT_CHALLENGE_OWNER');
  }

  if (input.skill_id !== undefined && input.skill_id !== null) {
    const valid = await skillsRepo.findExistingIds([input.skill_id]);
    if (valid.length === 0) {
      throw new BadRequestError('Selected skill does not exist', 'INVALID_SKILL_ID');
    }
  }

  const updated = await repo.update(challengeId, {
    title: input.title,
    skillId: input.skill_id,
    problem: input.problem,
    solution: input.solution,
  });

  if (!updated) throw new NotFoundError('Challenge entry not found', 'CHALLENGE_NOT_FOUND');
  return updated;
}

export async function deleteChallengeEntry(
  challengeId: number,
  actorUserId: number,
  repo: ChallengesRepository = pgChallengesRepository,
): Promise<void> {
  const existing = await repo.findById(challengeId);
  if (!existing) {
    throw new NotFoundError('Challenge entry not found', 'CHALLENGE_NOT_FOUND');
  }
  if (existing.user_id !== actorUserId) {
    throw new ForbiddenError('You can only delete your own challenges', 'NOT_CHALLENGE_OWNER');
  }
  await repo.delete(challengeId);
}
