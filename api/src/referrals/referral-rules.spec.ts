import {
  BadRequestError,
  ConflictError,
  ForbiddenError,
  NotFoundError,
} from '../common/errors';
import { validateCreateReferral } from './referral-rules';

describe('referral-rules (pure validation checks)', () => {
  it('allows referring an accepted swap partner when not yet referred', () => {
    expect(() =>
      validateCreateReferral({
        opportunityExists: true,
        recommenderId: 1,
        recommendedId: 2,
        hasAcceptedSwapBetweenPair: true,
        alreadyReferred: false,
      }),
    ).not.toThrow();
  });

  it('rejects missing opportunity with 404 NotFoundError', () => {
    expect(() =>
      validateCreateReferral({
        opportunityExists: false,
        recommenderId: 1,
        recommendedId: 2,
        hasAcceptedSwapBetweenPair: true,
        alreadyReferred: false,
      }),
    ).toThrow(NotFoundError);
  });

  it('rejects self-referrals with 400 BadRequestError', () => {
    expect(() =>
      validateCreateReferral({
        opportunityExists: true,
        recommenderId: 1,
        recommendedId: 1,
        hasAcceptedSwapBetweenPair: true,
        alreadyReferred: false,
      }),
    ).toThrow(BadRequestError);
  });

  it('rejects referring users without an accepted swap with 403 ForbiddenError', () => {
    expect(() =>
      validateCreateReferral({
        opportunityExists: true,
        recommenderId: 1,
        recommendedId: 3,
        hasAcceptedSwapBetweenPair: false,
        alreadyReferred: false,
      }),
    ).toThrow(ForbiddenError);
  });

  it('rejects duplicate referrals with 409 ConflictError', () => {
    expect(() =>
      validateCreateReferral({
        opportunityExists: true,
        recommenderId: 1,
        recommendedId: 2,
        hasAcceptedSwapBetweenPair: true,
        alreadyReferred: true,
      }),
    ).toThrow(ConflictError);
  });
});
