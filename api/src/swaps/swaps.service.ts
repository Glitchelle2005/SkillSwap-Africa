import { NotFoundError } from '../common/errors';
import { MatchingRepository, pgMatchingRepository } from '../matching/matching.repository';
import { scoreCandidateMatch } from '../matching/matching.service';
import {
  SwapStatus,
  validateCancelSwapRequest,
  validateCreateSwapRequest,
  validateRespondToSwapRequest,
} from './swap-rules';
import { pgSwapsRepository, SwapRequestItem, SwapsRepository } from './swaps.repository';
import { CreateSwapBody } from './swaps.schemas';

export async function createSwapRequest(
  senderId: number,
  input: CreateSwapBody,
  swapsRepo: SwapsRepository = pgSwapsRepository,
  matchingRepo: MatchingRepository = pgMatchingRepository,
): Promise<SwapRequestItem> {
  if (senderId === input.receiver_id) {
    validateCreateSwapRequest({
      senderId,
      receiverId: input.receiver_id,
      existingPairSwaps: [],
    });
  }

  const [sender, receiver, existingPairSwaps] = await Promise.all([
    matchingRepo.getMatchUserById(senderId),
    matchingRepo.getMatchUserById(input.receiver_id),
    swapsRepo.findPairSwaps(senderId, input.receiver_id),
  ]);

  if (!sender) {
    throw new NotFoundError('Sender user not found', 'USER_NOT_FOUND');
  }
  if (!receiver) {
    throw new NotFoundError('Recipient user not found', 'USER_NOT_FOUND');
  }

  validateCreateSwapRequest({
    senderId,
    receiverId: input.receiver_id,
    existingPairSwaps,
  });

  const matchResult = scoreCandidateMatch(sender, receiver);

  return swapsRepo.createSwap({
    senderId,
    receiverId: input.receiver_id,
    matchScore: matchResult.score,
    introMessage: input.intro_message?.trim() || null,
  });
}

export async function listMySwapRequests(
  userId: number,
  status?: SwapStatus,
  swapsRepo: SwapsRepository = pgSwapsRepository,
) {
  return swapsRepo.listForUser(userId, status);
}

function rethrowIfNotFound(err: unknown): never {
  if (typeof err === 'object' && err !== null && 'isNotFound' in err) {
    throw new NotFoundError('Swap request not found', 'SWAP_NOT_FOUND');
  }
  throw err;
}

export async function acceptSwapRequest(
  swapId: number,
  actorUserId: number,
  swapsRepo: SwapsRepository = pgSwapsRepository,
): Promise<SwapRequestItem> {
  try {
    return await swapsRepo.acceptSwapAndCreateConversation(swapId, actorUserId, (swap) =>
      validateRespondToSwapRequest({ swap, actorUserId, action: 'accept' }),
    );
  } catch (err) {
    rethrowIfNotFound(err);
  }
}

export async function rejectSwapRequest(
  swapId: number,
  actorUserId: number,
  swapsRepo: SwapsRepository = pgSwapsRepository,
): Promise<SwapRequestItem> {
  try {
    return await swapsRepo.updateStatus(swapId, 'rejected', actorUserId, (swap) =>
      validateRespondToSwapRequest({ swap, actorUserId, action: 'reject' }),
    );
  } catch (err) {
    rethrowIfNotFound(err);
  }
}

export async function cancelSwapRequest(
  swapId: number,
  actorUserId: number,
  swapsRepo: SwapsRepository = pgSwapsRepository,
): Promise<SwapRequestItem> {
  try {
    return await swapsRepo.updateStatus(swapId, 'cancelled', actorUserId, (swap) =>
      validateCancelSwapRequest({ swap, actorUserId }),
    );
  } catch (err) {
    rethrowIfNotFound(err);
  }
}
