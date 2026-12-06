import { BadRequestError, ConflictError, ForbiddenError } from '../common/errors';

export type SwapStatus = 'pending' | 'accepted' | 'rejected' | 'cancelled';

export interface SwapRequestRuleEntity {
  id: number;
  sender_id: number;
  receiver_id: number;
  status: SwapStatus;
}

/**
 * Pure swap request business rules (zero database access).
 */
export function validateCreateSwapRequest(params: {
  senderId: number;
  receiverId: number;
  existingPairSwaps: SwapRequestRuleEntity[];
}): void {
  const { senderId, receiverId, existingPairSwaps } = params;

  if (senderId === receiverId) {
    throw new BadRequestError(
      'You cannot send a swap request to yourself',
      'SELF_SWAP_FORBIDDEN',
    );
  }

  const blocking = existingPairSwaps.find(
    (s) => s.status === 'pending' || s.status === 'accepted',
  );

  if (blocking) {
    throw new ConflictError(
      blocking.status === 'accepted'
        ? 'You already have an active accepted swap with this user'
        : 'A pending swap request already exists between you and this user',
      'DUPLICATE_ACTIVE_SWAP',
    );
  }
}

export function validateRespondToSwapRequest(params: {
  swap: SwapRequestRuleEntity;
  actorUserId: number;
  action: 'accept' | 'reject';
}): void {
  const { swap, actorUserId, action } = params;

  if (swap.receiver_id !== actorUserId) {
    throw new ForbiddenError(
      `Only the receiver can ${action} this swap request`,
      'NOT_SWAP_RECEIVER',
    );
  }

  if (swap.status !== 'pending') {
    throw new ConflictError(
      `Cannot ${action} a swap request that is already ${swap.status}`,
      'INVALID_SWAP_TRANSITION',
    );
  }
}

export function validateCancelSwapRequest(params: {
  swap: SwapRequestRuleEntity;
  actorUserId: number;
}): void {
  const { swap, actorUserId } = params;

  if (swap.sender_id !== actorUserId) {
    throw new ForbiddenError(
      'Only the sender can cancel this swap request',
      'NOT_SWAP_SENDER',
    );
  }

  if (swap.status !== 'pending') {
    throw new ConflictError(
      `Cannot cancel a swap request that is already ${swap.status}`,
      'INVALID_SWAP_TRANSITION',
    );
  }
}
