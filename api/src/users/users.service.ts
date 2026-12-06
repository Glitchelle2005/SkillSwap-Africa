import { BadRequestError, NotFoundError } from '../common/errors';
import { pgSkillsRepository, SkillsRepository } from '../skills/skills.repository';
import {
  pgUsersRepository,
  PublicUserProfile,
  SelfUserProfile,
  UsersRepository,
} from './users.repository';
import { OnboardingBody, UpdateProfileBody, UpdateSkillsBody } from './users.schemas';

async function assertSkillsExist(ids: number[], skillsRepo: SkillsRepository): Promise<void> {
  const uniqueIds = Array.from(new Set(ids));
  if (uniqueIds.length === 0) return;
  const existing = await skillsRepo.findExistingIds(uniqueIds);
  if (existing.length !== uniqueIds.length) {
    throw new BadRequestError('One or more selected skill IDs do not exist', 'INVALID_SKILL_IDS');
  }
}

export async function getPublicProfileByHandle(
  handle: string,
  usersRepo: UsersRepository = pgUsersRepository,
): Promise<PublicUserProfile> {
  const cleanHandle = handle.startsWith('@') ? handle.slice(1) : handle;
  const profile = await usersRepo.findPublicByHandle(cleanHandle);
  if (!profile) {
    throw new NotFoundError(`User @${cleanHandle} not found`, 'USER_NOT_FOUND');
  }
  return profile;
}

export async function completeUserOnboarding(
  userId: number,
  input: OnboardingBody,
  usersRepo: UsersRepository = pgUsersRepository,
  skillsRepo: SkillsRepository = pgSkillsRepository,
): Promise<SelfUserProfile> {
  await assertSkillsExist(
    [...input.offered_skill_ids, ...input.wanted_skill_ids],
    skillsRepo,
  );

  const updated = await usersRepo.completeOnboarding(userId, {
    bio: input.bio,
    experience_level: input.experience_level,
    avatar_url: input.avatar_url ?? null,
    offered_skill_ids: input.offered_skill_ids,
    wanted_skill_ids: input.wanted_skill_ids,
  });

  if (!updated) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }
  return updated;
}

export async function updateMyProfile(
  userId: number,
  input: UpdateProfileBody,
  usersRepo: UsersRepository = pgUsersRepository,
  skillsRepo: SkillsRepository = pgSkillsRepository,
): Promise<SelfUserProfile> {
  const allSkillIds = [
    ...(input.offered_skill_ids ?? []),
    ...(input.wanted_skill_ids ?? []),
  ];
  if (allSkillIds.length > 0) {
    await assertSkillsExist(allSkillIds, skillsRepo);
  }

  const updated = await usersRepo.updateProfile(userId, input);
  if (!updated) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }
  return updated;
}

export async function updateMySkills(
  userId: number,
  input: UpdateSkillsBody,
  usersRepo: UsersRepository = pgUsersRepository,
  skillsRepo: SkillsRepository = pgSkillsRepository,
): Promise<SelfUserProfile> {
  await assertSkillsExist(
    [...input.offered_skill_ids, ...input.wanted_skill_ids],
    skillsRepo,
  );

  const updated = await usersRepo.updateProfile(userId, {
    offered_skill_ids: input.offered_skill_ids,
    wanted_skill_ids: input.wanted_skill_ids,
  });
  if (!updated) {
    throw new NotFoundError('User not found', 'USER_NOT_FOUND');
  }
  return updated;
}
