import { RequestHandler } from 'express';
import {
  getConversationThread,
  getUserUnreadCounts,
  listUserConversations,
  sendMessageBySwapId,
  sendMessageToConversation,
} from './messaging.service';

export const listConversationsController: RequestHandler = async (req, res, next) => {
  try {
    const conversations = await listUserConversations(req.user!.id);
    res.status(200).json({ conversations });
  } catch (err) {
    next(err);
  }
};

export const unreadCountsController: RequestHandler = async (req, res, next) => {
  try {
    const counts = await getUserUnreadCounts(req.user!.id);
    res.status(200).json(counts);
  } catch (err) {
    next(err);
  }
};

export const getThreadController: RequestHandler = async (req, res, next) => {
  try {
    const thread = await getConversationThread(Number(req.params.id), req.user!.id);
    res.status(200).json(thread);
  } catch (err) {
    next(err);
  }
};

export const sendMessageController: RequestHandler = async (req, res, next) => {
  try {
    const message = await sendMessageToConversation(
      Number(req.params.id),
      req.user!.id,
      req.body.body,
    );
    res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
};

export const sendSwapMessageController: RequestHandler = async (req, res, next) => {
  try {
    const message = await sendMessageBySwapId(
      Number(req.params.id),
      req.user!.id,
      req.body.body,
    );
    res.status(201).json({ message });
  } catch (err) {
    next(err);
  }
};
