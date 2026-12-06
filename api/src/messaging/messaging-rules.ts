import { ForbiddenError } from '../common/errors';
import { SwapStatus } from '../swaps/swap-rules';

export interface ConversationRuleContext {
  id: number;
  swap_request_id: number | null;
  swap_status: SwapStatus | null;
  group_id: number | null;
  participantUserIds: number[];
}

/**
 * Pure messaging permission check (zero DB access).
 * - Only conversation participants may read or send messages.
 * - Conversations tied to a non-accepted swap return 403.
 */
export function assertCanAccessConversation(
  context: ConversationRuleContext,
  actorUserId: number,
): void {
  if (!context.participantUserIds.includes(actorUserId)) {
    throw new ForbiddenError(
      'You are not a participant in this conversation',
      'NOT_CONVERSATION_PARTICIPANT',
    );
  }

  if (context.swap_request_id !== null && context.swap_status !== 'accepted') {
    throw new ForbiddenError(
      'Messaging is only permitted on accepted skill swaps',
      'SWAP_NOT_ACCEPTED',
    );
  }
}
