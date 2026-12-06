import { BadRequestError, ConflictError, ForbiddenError } from '../common/errors';
import { ReviewSwapContext, validateCreateReview } from './review-rules';

describe('review-rules (pure validation checks)', () => {
  const acceptedSwap: ReviewSwapContext = {
    id: 10,
    sender_id: 1,
    receiver_id: 2,
    status: 'accepted',
  };

  it('resolves the peer revieweeId when an accepted swap participant reviews', () => {
    expect(
      validateCreateReview({ swap: acceptedSwap, reviewerId: 1, alreadyReviewed: false }),
    ).toBe(2);
    expect(
      validateCreateReview({ swap: acceptedSwap, reviewerId: 2, alreadyReviewed: false }),
    ).toBe(1);
  });

  it('rejects self-reviews with 400 BadRequestError', () => {
    expect(() =>
      validateCreateReview({
        swap: acceptedSwap,
        reviewerId: 1,
        revieweeId: 1,
        alreadyReviewed: false,
      }),
    ).toThrow(BadRequestError);
  });

  it('rejects reviews when swap is not accepted or actor is not a participant with 403', () => {
    expect(() =>
      validateCreateReview({
        swap: { ...acceptedSwap, status: 'pending' },
        reviewerId: 1,
        alreadyReviewed: false,
      }),
    ).toThrow(ForbiddenError);

    expect(() =>
      validateCreateReview({
        swap: acceptedSwap,
        reviewerId: 99,
        alreadyReviewed: false,
      }),
    ).toThrow(ForbiddenError);
  });

  it('rejects duplicate review per swap per reviewer with 409 ConflictError', () => {
    expect(() =>
      validateCreateReview({
        swap: acceptedSwap,
        reviewerId: 1,
        alreadyReviewed: true,
      }),
    ).toThrow(ConflictError);
  });
});
