import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../common/errors';

/**
 * Pure referral validation rules (zero DB access).
 * - Opportunity must exist
 * - No self-referral (400)
 * - Only between users who share an accepted swap (403)
 * - No duplicate referral per (opportunity, recommender, recommended) (409)
 */
export function validateCreateReferral(params: {
  opportunityExists: boolean;
  recommenderId: number;
  recommendedId: number;
  hasAcceptedSwapBetweenPair: boolean;
  alreadyReferred: boolean;
}): void {
  const {
    opportunityExists,
    recommenderId,
    recommendedId,
    hasAcceptedSwapBetweenPair,
    alreadyReferred,
  } = params;

  if (!opportunityExists) {
    throw new NotFoundError('Opportunity not found', 'OPPORTUNITY_NOT_FOUND');
  }

  if (recommenderId === recommendedId) {
    throw new BadRequestError(
      'You cannot refer yourself to an opportunity',
      'SELF_REFERRAL_FORBIDDEN',
    );
  }

  if (!hasAcceptedSwapBetweenPair) {
    throw new ForbiddenError(
      'You can only refer peers you have an accepted skill swap with',
      'NO_ACCEPTED_SWAP',
    );
  }

  if (alreadyReferred) {
    throw new ConflictError(
      'You have already referred this peer to this opportunity',
      'DUPLICATE_REFERRAL',
    );
  }
}
