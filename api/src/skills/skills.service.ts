import { ConflictError } from '../common/errors';
import {
  pgSkillsRepository,
  SkillRecord,
  SkillsRepository,
  SkillWithResources,
} from './skills.repository';
import { CreateSkillBody, ListSkillsQuery } from './skills.schemas';

export async function listSkills(
  filters: ListSkillsQuery,
  repo: SkillsRepository = pgSkillsRepository,
): Promise<SkillWithResources[]> {
  return repo.findAll(filters);
}

export async function createSkill(
  input: CreateSkillBody,
  repo: SkillsRepository = pgSkillsRepository,
): Promise<SkillRecord> {
  const normalizedName = input.name.trim().replace(/\s+/g, ' ');
  const existing = await repo.findByNameCaseInsensitive(normalizedName);
  if (existing) {
    throw new ConflictError(`Skill "${existing.name}" already exists`, 'SKILL_EXISTS');
  }
  return repo.create(normalizedName, input.category || 'Community');
}
