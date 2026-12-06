import { RequestHandler } from 'express';
import { NotFoundError } from '../common/errors';
import { pgMatchingRepository } from './matching.repository';
import { ListMatchesQuery } from './matching.schemas';
import { rankMatchesForUser } from './matching.service';

export const listMatchesController: RequestHandler = async (req, res, next) => {
  try {
    const userId = req.user!.id;
    const filters = (req as unknown as { validatedQuery: ListMatchesQuery }).validatedQuery;

    const [currentUser, candidates, activeSwaps] = await Promise.all([
      pgMatchingRepository.getMatchUserById(userId),
      pgMatchingRepository.getAllCandidateMatchUsers(userId),
      pgMatchingRepository.getActiveSwapsByUser(userId),
    ]);

    if (!currentUser) {
      throw new NotFoundError('Current user not found', 'USER_NOT_FOUND');
    }

    const ranked = rankMatchesForUser(currentUser, candidates, {
      skillId: filters.skill_id,
      level: filters.level,
    });

    const enriched = ranked
      .map((m) => {
        const swapInfo = activeSwaps.get(m.candidate.id) ?? null;
        return {
          ...m,
          existingSwap: swapInfo
            ? { id: swapInfo.swap_id, status: swapInfo.status }
            : null,
        };
      })
      .filter((m) => (filters.include_connected ? true : m.existingSwap === null));

    res.status(200).json({ matches: enriched });
  } catch (err) {
    next(err);
  }
};
