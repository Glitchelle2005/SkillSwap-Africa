import { validateCreateReview } from './review-rules';
import { pgReviewsRepository, ReviewItem, ReviewsRepository } from './reviews.repository';
import { CreateReviewBody } from './reviews.schemas';

export async function submitSwapReview(
  reviewerId: number,
  input: CreateReviewBody,
  repo: ReviewsRepository = pgReviewsRepository,
): Promise<ReviewItem> {
  const [swap, alreadyReviewed] = await Promise.all([
    repo.getSwapContext(input.swap_request_id),
    repo.hasUserReviewedSwap(input.swap_request_id, reviewerId),
  ]);

  const resolvedRevieweeId = validateCreateReview({
    swap,
    reviewerId,
    revieweeId: input.reviewee_id,
    alreadyReviewed,
  });

  return repo.create({
    swapRequestId: input.swap_request_id,
    reviewerId,
    revieweeId: resolvedRevieweeId,
    rating: input.rating,
    comment: input.comment?.trim() || null,
  });
}
