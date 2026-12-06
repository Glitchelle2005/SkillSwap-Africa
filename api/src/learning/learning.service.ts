import { BadRequestError, NotFoundError } from '../common/errors';
import { pgSkillsRepository, SkillsRepository } from '../skills/skills.repository';
import { pgUsersRepository, SelfUserProfile, UsersRepository } from '../users/users.repository';
import { scoreCareerPaths, ScoredCareerPath } from './career-path.engine';
import {
  buildOrderedLearningPath,
  LearningPathResult,
  LearningStatus,
} from './learning-path.engine';
import { LearningRepository, pgLearningRepository } from './learning.repository';

export async function getUserCareerAndLearningPath(
  userId: number,
  learningRepo: LearningRepository = pgLearningRepository,
  usersRepo: UsersRepository = pgUsersRepository,
): Promise<{ careerPaths: ScoredCareerPath[]; learningPath: LearningPathResult }> {
  const [user, allCareerPaths, skillsCatalog, prerequisites, progressMap] =
    await Promise.all([
      usersRepo.findSelfById(userId),
      learningRepo.getAllCareerPaths(),
      learningRepo.getSkillsCatalog(),
      learningRepo.getAllPrerequisites(),
      learningRepo.getUserProgressMap(userId),
    ]);

  if (!user) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }

  const careerPaths = scoreCareerPaths({
    offeredSkills: user.offered_skills,
    wantedSkills: user.wanted_skills,
    careerPaths: allCareerPaths,
    limit: 3,
  });

  const learningPath = buildOrderedLearningPath({
    offeredSkillIds: user.offered_skills.map((s) => s.id),
    wantedSkillIds: user.wanted_skills.map((s) => s.id),
    skillsCatalog,
    prerequisites,
    progressBySkillId: progressMap,
  });

  return { careerPaths, learningPath };
}

export async function updateSkillLearningProgress(
  userId: number,
  skillId: number,
  status: LearningStatus,
  learningRepo: LearningRepository = pgLearningRepository,
  skillsRepo: SkillsRepository = pgSkillsRepository,
) {
  const existing = await skillsRepo.findExistingIds([skillId]);
  if (existing.length === 0) {
    throw new BadRequestError('Skill does not exist', 'INVALID_SKILL_ID');
  }

  await learningRepo.upsertProgress(userId, skillId, status);
  return {
    skill_id: skillId,
    status,
    canPromoteToOffered: status === 'done',
  };
}

export async function promoteLearnedSkillToOffered(
  userId: number,
  skillId: number,
  learningRepo: LearningRepository = pgLearningRepository,
  skillsRepo: SkillsRepository = pgSkillsRepository,
): Promise<SelfUserProfile> {
  const existing = await skillsRepo.findExistingIds([skillId]);
  if (existing.length === 0) {
    throw new BadRequestError('Skill does not exist', 'INVALID_SKILL_ID');
  }

  const updated = await learningRepo.promoteSkillToOffered(userId, skillId);
  if (!updated) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }
  return updated;
}
