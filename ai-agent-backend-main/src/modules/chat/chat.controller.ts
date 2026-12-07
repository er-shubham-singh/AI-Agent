import type { Request, RequestHandler } from 'express';

import { HttpError } from '../../utils/http-error';
import { logger } from '../../utils/logger';
import { buildAppContext } from './chat.context';
import { chatEnabled, chatErrorMessage, streamChatReply } from './chat.llm';
import {
  ChatConversation,
  ChatMessage,
  nextConversationNumber,
  toPublicConversation,
  toPublicMessage,
} from './chat.model';
import {
  createConversationSchema,
  renameConversationSchema,
  sendMessageSchema,
} from './chat.schemas';

/** "CHT-1005" -> 1005. Anything else is simply "not found". */
function parseConversationNumber(raw: string | string[]) {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const match = /^CHT-(\d+)$/i.exec(value ?? '');
  if (!match) throw HttpError.notFound('Chat not found');
  return Number(match[1]);
}

/** Finds a conversation that belongs to the person asking for it. */
async function findConversation(req: Request) {
  const conversation = await ChatConversation.findOne({
    number: parseConversationNumber(req.params.id),
    userId: req.user!.id,
  });
  if (!conversation) throw HttpError.notFound('Chat not found');
  return conversation;
}

export const listConversations: RequestHandler = async (req, res) => {
  const conversations = await ChatConversation.find({ userId: req.user!.id })
    .sort({ updatedAt: -1 })
    .limit(50);

  res.json({ items: conversations.map(toPublicConversation) });
};

export const createConversation: RequestHandler = async (req, res) => {
  const { title } = createConversationSchema.parse(req.body ?? {});

  const conversation = await ChatConversation.create({
    number: await nextConversationNumber(),
    userId: req.user!.id,
    title: title || 'New chat',
  });

  res.status(201).json(toPublicConversation(conversation));
};

export const getConversation: RequestHandler = async (req, res) => {
  const conversation = await findConversation(req);

  const messages = await ChatMessage.find({ conversationId: conversation._id })
    .sort({ createdAt: 1 })
    .limit(200);

  res.json({
    conversation: toPublicConversation(conversation),
    messages: messages.map(toPublicMessage),
  });
};

export const renameConversation: RequestHandler = async (req, res) => {
  const { title } = renameConversationSchema.parse(req.body);
  const conversation = await findConversation(req);

  conversation.title = title;
  await conversation.save();

  res.json(toPublicConversation(conversation));
};

export const deleteConversation: RequestHandler = async (req, res) => {
  const conversation = await findConversation(req);

  await ChatMessage.deleteMany({ conversationId: conversation._id });
  await conversation.deleteOne();

  res.status(204).end();
};

/**
 * Sends a message and answers it.
 *
 * With `Accept: text/event-stream` the answer is streamed back as it is
 * written. Any other client gets the whole answer in one JSON body.
 */
export const sendMessage: RequestHandler = async (req, res) => {
  const { message } = sendMessageSchema.parse(req.body);
  const conversation = await findConversation(req);

  const userMessage = await ChatMessage.create({
    conversationId: conversation._id,
    role: 'user',
    content: message,
  });

  // The first message names the chat.
  if (conversation.title === 'New chat') conversation.title = message.slice(0, 60);

  // Everything said before this message is the context for the answer.
  const earlier = await ChatMessage.find({
    conversationId: conversation._id,
    _id: { $ne: userMessage._id },
  })
    .sort({ createdAt: -1 })
    .limit(20);
  const history = earlier.reverse().map((m) => ({ role: m.role, content: m.content }));

  const wantsStream = (req.headers.accept ?? '').includes('text/event-stream');

  if (!chatEnabled) {
    const notice =
      'The AI chat is not configured on this server yet. Set LLM_API_KEY in the API environment and restart it to turn the assistant on.';
    const assistantMessage = await ChatMessage.create({
      conversationId: conversation._id,
      role: 'assistant',
      content: notice,
    });
    await conversation.save();

    const payload = {
      userMessage: toPublicMessage(userMessage),
      message: toPublicMessage(assistantMessage),
      conversation: toPublicConversation(conversation),
    };

    if (!wantsStream) {
      res.json(payload);
      return;
    }

    res.status(200);
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();
    res.write(`data: ${JSON.stringify({ type: 'user_message', ...payload })}\n\n`);
    res.write(`data: ${JSON.stringify({ type: 'done', ...payload })}\n\n`);
    res.end();
    return;
  }

  const context = await buildAppContext(message);

  if (!wantsStream) {
    let answer: string;
    try {
      answer = await streamChatReply({
        history,
        question: message,
        context,
        handlers: { onDelta: () => {} },
      });
    } catch (err) {
      logger.warn({ err, conversation: conversation.number }, 'Chat reply failed');
      res.status(503).json({ message: chatErrorMessage(err) });
      return;
    }

    const assistantMessage = await ChatMessage.create({
      conversationId: conversation._id,
      role: 'assistant',
      content: answer,
    });
    await conversation.save();

    res.json({
      userMessage: toPublicMessage(userMessage),
      message: toPublicMessage(assistantMessage),
      conversation: toPublicConversation(conversation),
    });
    return;
  }

  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  // Stops a proxy from holding the stream back until the answer is complete.
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  let closed = false;
  res.on('close', () => {
    closed = true;
  });

  const send = (payload: Record<string, unknown>) => {
    if (closed || res.writableEnded) return;
    try {
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    } catch {
      // The connection went away. The answer is still saved below.
      closed = true;
    }
  };

  send({ type: 'user_message', message: toPublicMessage(userMessage) });

  try {
    const answer = await streamChatReply({
      history,
      question: message,
      context,
      handlers: {
        onDelta: (text) => send({ type: 'delta', text }),
        onToolStart: (name) => send({ type: 'tool', name }),
      },
    });

    const assistantMessage = await ChatMessage.create({
      conversationId: conversation._id,
      role: 'assistant',
      content: answer,
    });
    await conversation.save();

    send({
      type: 'done',
      message: toPublicMessage(assistantMessage),
      conversation: toPublicConversation(conversation),
    });
  } catch (err) {
    // Never log the conversation itself, only what went wrong.
    logger.error({ err, conversation: conversation.number }, 'Chat reply failed');
    send({
      type: 'error',
      message: chatErrorMessage(err),
    });
  } finally {
    if (!res.writableEnded) res.end();
  }
};
