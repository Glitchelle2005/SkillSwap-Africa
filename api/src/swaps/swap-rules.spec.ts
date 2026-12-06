import { BadRequestError, ConflictError, ForbiddenError } from '../common/errors';
import {
  SwapRequestRuleEntity,
  validateCancelSwapRequest,
  validateCreateSwapRequest,
  validateRespondToSwapRequest,
} from './swap-rules';

describe('swap-rules (pure validation rules)', () => {
  it('rejects self-requests with 400 BadRequestError', () => {
    expect(() =>
      validateCreateSwapRequest({
        senderId: 1,
        receiverId: 1,
        existingPairSwaps: [],
      }),
    ).toThrow(BadRequestError);
  });

  it('rejects duplicate pending or accepted requests in either direction with 409 ConflictError', () => {
    const pendingForward: SwapRequestRuleEntity = {
      id: 10,
      sender_id: 1,
      receiver_id: 2,
      status: 'pending',
    };
    const pendingReverse: SwapRequestRuleEntity = {
      id: 11,
      sender_id: 2,
      receiver_id: 1,
      status: 'pending',
    };
    const acceptedPair: SwapRequestRuleEntity = {
      id: 12,
      sender_id: 2,
      receiver_id: 1,
      status: 'accepted',
    };

    expect(() =>
      validateCreateSwapRequest({ senderId: 1, receiverId: 2, existingPairSwaps: [pendingForward] }),
    ).toThrow(ConflictError);

    expect(() =>
      validateCreateSwapRequest({ senderId: 1, receiverId: 2, existingPairSwaps: [pendingReverse] }),
    ).toThrow(ConflictError);

    expect(() =>
      validateCreateSwapRequest({ senderId: 1, receiverId: 2, existingPairSwaps: [acceptedPair] }),
    ).toThrow(ConflictError);
  });

  it('allows creating a new swap if prior requests were rejected or cancelled', () => {
    expect(() =>
      validateCreateSwapRequest({
        senderId: 1,
        receiverId: 2,
        existingPairSwaps: [
          { id: 1, sender_id: 1, receiver_id: 2, status: 'rejected' },
          { id: 2, sender_id: 2, receiver_id: 1, status: 'cancelled' },
        ],
      }),
    ).not.toThrow();
  });

  it('allows only the receiver to accept or reject, and only when status is pending', () => {
    const pendingSwap: SwapRequestRuleEntity = {
      id: 5,
      sender_id: 1,
      receiver_id: 2,
      status: 'pending',
    };

    // Sender trying to accept own request -> 403 ForbiddenError
    expect(() =>
      validateRespondToSwapRequest({ swap: pendingSwap, actorUserId: 1, action: 'accept' }),
    ).toThrow(ForbiddenError);

    // Receiver accepting pending -> allowed
    expect(() =>
      validateRespondToSwapRequest({ swap: pendingSwap, actorUserId: 2, action: 'accept' }),
    ).not.toThrow();

    // Receiver trying to reject already accepted swap -> 409 ConflictError
    expect(() =>
      validateRespondToSwapRequest({
        swap: { ...pendingSwap, status: 'accepted' },
        actorUserId: 2,
        action: 'reject',
      }),
    ).toThrow(ConflictError);
  });

  it('allows only the sender to cancel, and only when status is pending', () => {
    const pendingSwap: SwapRequestRuleEntity = {
      id: 9,
      sender_id: 1,
      receiver_id: 2,
      status: 'pending',
    };

    // Receiver trying to cancel -> 403 ForbiddenError
    expect(() =>
      validateCancelSwapRequest({ swap: pendingSwap, actorUserId: 2 }),
    ).toThrow(ForbiddenError);

    // Sender cancelling pending -> allowed
    expect(() =>
      validateCancelSwapRequest({ swap: pendingSwap, actorUserId: 1 }),
    ).not.toThrow();

    // Sender trying to cancel accepted -> 409 ConflictError
    expect(() =>
      validateCancelSwapRequest({
        swap: { ...pendingSwap, status: 'accepted' },
        actorUserId: 1,
      }),
    ).toThrow(ConflictError);
  });
});
