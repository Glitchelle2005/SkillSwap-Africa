import { ForbiddenError, NotFoundError } from '../common/errors';
import { assertCanAccessConversation } from './messaging-rules';
import {
  ConversationSummary,
  MessageItem,
  MessagingRepository,
  pgMessagingRepository,
} from './messaging.repository';

export async function listUserConversations(
  userId: number,
  repo: MessagingRepository = pgMessagingRepository,
): Promise<ConversationSummary[]> {
  return repo.listForUser(userId);
}

export async function getUserUnreadCounts(
  userId: number,
  repo: MessagingRepository = pgMessagingRepository,
) {
  return repo.getUnreadCounts(userId);
}

export async function getConversationThread(
  conversationId: number,
  actorUserId: number,
  repo: MessagingRepository = pgMessagingRepository,
): Promise<{ conversation: ConversationSummary; messages: MessageItem[] }> {
  const ruleContext = await repo.getRuleContext(conversationId);
  if (!ruleContext) {
    throw new NotFoundError('Conversation not found', 'CONVERSATION_NOT_FOUND');
  }

  assertCanAccessConversation(ruleContext, actorUserId);

  await repo.markRead(conversationId, actorUserId);

  const [conversation, messages] = await Promise.all([
    repo.getConversationSummaryById(conversationId, actorUserId),
    repo.listMessages(conversationId),
  ]);

  if (!conversation) {
    throw new NotFoundError('Conversation not found', 'CONVERSATION_NOT_FOUND');
  }

  return { conversation, messages };
}

export async function sendMessageToConversation(
  conversationId: number,
  actorUserId: number,
  body: string,
  repo: MessagingRepository = pgMessagingRepository,
): Promise<MessageItem> {
  const ruleContext = await repo.getRuleContext(conversationId);
  if (!ruleContext) {
    throw new NotFoundError('Conversation not found', 'CONVERSATION_NOT_FOUND');
  }

  assertCanAccessConversation(ruleContext, actorUserId);

  return repo.createMessage(conversationId, actorUserId, body.trim());
}

export async function sendMessageBySwapId(
  swapId: number,
  actorUserId: number,
  body: string,
  repo: MessagingRepository = pgMessagingRepository,
): Promise<MessageItem> {
  const lookup = await repo.findConversationIdBySwapId(swapId);
  if (!lookup.swapExists) {
    throw new NotFoundError('Swap request not found', 'SWAP_NOT_FOUND');
  }

  const isParticipant =
    actorUserId === lookup.senderId || actorUserId === lookup.receiverId;
  if (!isParticipant) {
    throw new ForbiddenError(
      'You are not a participant in this swap',
      'NOT_CONVERSATION_PARTICIPANT',
    );
  }

  if (lookup.swapStatus !== 'accepted' || !lookup.conversationId) {
    throw new ForbiddenError(
      'Messaging is only permitted on accepted skill swaps',
      'SWAP_NOT_ACCEPTED',
    );
  }

  return sendMessageToConversation(lookup.conversationId, actorUserId, body, repo);
}
