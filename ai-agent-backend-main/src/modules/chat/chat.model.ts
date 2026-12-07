import { Schema, model, type HydratedDocument, type Types } from 'mongoose';
import { nextSequence } from '../../utils/counter';

// Keep these identical to the frontend's types/chat.ts.
export const chatRoles = ['user', 'assistant'] as const;
export type ChatRole = (typeof chatRoles)[number];

export interface IChatConversation {
  number: number;
  userId: Types.ObjectId; // a conversation belongs to exactly one person
  title: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface IChatMessage {
  conversationId: Types.ObjectId;
  role: ChatRole;
  content: string;
  createdAt: Date;
}

const conversationSchema = new Schema<IChatConversation>(
  {
    number: { type: Number, required: true, unique: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true, maxlength: 80, default: 'New chat' },
  },
  { timestamps: true },
);

conversationSchema.index({ userId: 1, updatedAt: -1 }); // the sidebar list

const messageSchema = new Schema<IChatMessage>(
  {
    conversationId: { type: Schema.Types.ObjectId, ref: 'ChatConversation', required: true },
    role: { type: String, enum: chatRoles, required: true },
    content: { type: String, required: true, trim: true, maxlength: 8000 },
  },
  { timestamps: true },
);

messageSchema.index({ conversationId: 1, createdAt: 1 }); // reading a conversation in order

export const ChatConversation = model<IChatConversation>('ChatConversation', conversationSchema);
export const ChatMessage = model<IChatMessage>('ChatMessage', messageSchema);

/** Conversation numbers start at 1001, so the first chat is CHT-1001. */
export const nextConversationNumber = async () => 1000 + (await nextSequence('chat'));
export const formatConversationId = (n: number) => `CHT-${n}`;

// The shape the frontend's `ChatConversation` type expects.
export function toPublicConversation(c: HydratedDocument<IChatConversation>) {
  return {
    id: formatConversationId(c.number),
    title: c.title,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

// The shape the frontend's `ChatMessage` type expects.
export function toPublicMessage(m: HydratedDocument<IChatMessage>) {
  return {
    id: String(m._id),
    role: m.role,
    content: m.content,
    createdAt: m.createdAt.toISOString(),
  };
}
