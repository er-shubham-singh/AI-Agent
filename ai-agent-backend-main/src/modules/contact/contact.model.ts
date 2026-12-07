import { Schema, model } from 'mongoose';

export const contactMessageStatuses = ['new', 'read', 'replied'] as const;
export type ContactMessageStatus = (typeof contactMessageStatuses)[number];

export interface IContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  createdAt: Date;
  updatedAt: Date;
}

const contactMessageSchema = new Schema<IContactMessage>(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, trim: true, lowercase: true },
    subject: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: contactMessageStatuses, default: 'new', required: true },
  },
  { timestamps: true },
);

export const ContactMessage = model<IContactMessage>('ContactMessage', contactMessageSchema);
