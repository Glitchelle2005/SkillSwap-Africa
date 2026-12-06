import { ForbiddenError, NotFoundError } from '../common/errors';
import { ChallengesRepository } from './challenges.repository';
import { deleteChallengeEntry, updateChallengeEntry } from './challenges.service';

const baseRepo: ChallengesRepository = {
  findById: async (id) =>
    id === 1
      ? {
          id: 1,
          user_id: 10,
          title: 'Initial',
          problem: 'Problem details here',
          solution: 'Solution details here',
          created_at: new Date().toISOString(),
          skill: null,
        }
      : null,
  create: async (d) => ({
    id: 2,
    user_id: d.userId,
    title: d.title,
    problem: d.problem,
    solution: d.solution,
    created_at: new Date().toISOString(),
    skill: null,
  }),
  update: async (id, d) => ({
    id,
    user_id: 10,
    title: d.title ?? 'Initial',
    problem: d.problem ?? 'Problem details here',
    solution: d.solution ?? 'Solution details here',
    created_at: new Date().toISOString(),
    skill: null,
  }),
  delete: async () => undefined,
};

describe('challenges.service ownership rules', () => {
  it('rejects editing or deleting another user challenge with 403', async () => {
    await expect(
      updateChallengeEntry(1, 99, { title: 'Hijack' }, baseRepo),
    ).rejects.toThrow(ForbiddenError);

    await expect(deleteChallengeEntry(1, 99, baseRepo)).rejects.toThrow(ForbiddenError);
  });

  it('throws 404 when challenge does not exist', async () => {
    await expect(deleteChallengeEntry(404, 10, baseRepo)).rejects.toThrow(NotFoundError);
  });
});
