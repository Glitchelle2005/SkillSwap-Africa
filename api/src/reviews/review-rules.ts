import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../common/errors';
import { SwapStatus } from '../swaps/swap-rules';

export interface ReviewSwapContext {
  id: number;
  sender_id: number;
  receiver_id: number;
  status: SwapStatus;
}

/**
 * Pure review validation rules (zero DB access).
 * Returns the resolved revieweeId when valid.
 */
export function validateCreateReview(params: {
  swap: ReviewSwapContext | null;
  reviewerId: number;
  revieweeId?: number;
  alreadyReviewed: boolean;
}): number {
  const { swap, reviewerId, revieweeId, alreadyReviewed } = params;

  if (!swap) {
    throw new NotFoundError('Swap request not found', 'SWAP_NOT_FOUND');
  }

  if (revieweeId !== undefined && revieweeId === reviewerId) {
    throw new BadRequestError('You cannot leave a review for yourself', 'SELF_REVIEW_FORBIDDEN');
  }

  const isParticipant = reviewerId === swap.sender_id || reviewerId === swap.receiver_id;
  if (!isParticipant) {
    throw new ForbiddenError(
      'Only participants in this swap can leave a review',
      'NOT_SWAP_PARTICIPANT',
    );
  }

  if (swap.status !== 'accepted') {
    throw new ForbiddenError(
      'Reviews can only be submitted for accepted swaps',
      'SWAP_NOT_ACCEPTED',
    );
  }

  const expectedRevieweeId = reviewerId === swap.sender_id ? swap.receiver_id : swap.sender_id;

  if (revieweeId !== undefined && revieweeId !== expectedRevieweeId) {
    throw new BadRequestError(
      'Reviewee must be the other participant in this swap',
      'INVALID_REVIEWEE',
    );
  }

  if (alreadyReviewed) {
    throw new ConflictError(
      'You have already submitted a review for this swap',
      'DUPLICATE_REVIEW',
    );
  }

  return expectedRevieweeId;
}
