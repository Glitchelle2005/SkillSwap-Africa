import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { validateBody, validateParams } from '../middleware/validate.middleware';
import {
  getThreadController,
  listConversationsController,
  sendMessageController,
  unreadCountsController,
} from './messaging.controller';
import { conversationIdParamSchema, sendMessageBodySchema } from './messaging.schemas';

export const messagingRouter = Router();

messagingRouter.use(requireAuth);

messagingRouter.get('/', listConversationsController);
messagingRouter.get('/unread-count', unreadCountsController);
messagingRouter.get('/:id', validateParams(conversationIdParamSchema), getThreadController);
messagingRouter.post(
  '/:id/messages',
  validateParams(conversationIdParamSchema),
  validateBody(sendMessageBodySchema),
  sendMessageController,
);
