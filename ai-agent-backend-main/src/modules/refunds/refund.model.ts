import { Schema, model } from 'mongoose';
import { nextSequence } from '../../utils/counter';

export interface IRefund {
  number: number;
  key: string; // one refund per run step, so a repeat can never refund twice
  runNumber: number;
  stepIndex: number;
  ticketNumber?: number;
  amount: number;
  currency: string;
  reason: string;
  createdAt: Date;
  updatedAt: Date;
}

const refundSchema = new Schema<IRefund>(
  {
    number: { type: Number, required: true, unique: true },
    key: { type: String, required: true, unique: true },
    runNumber: { type: Number, required: true },
    stepIndex: { type: Number, required: true },
    ticketNumber: { type: Number },
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, required: true },
    reason: { type: String, required: true, maxlength: 300 },
  },
  { timestamps: true },
);

export const Refund = model<IRefund>('Refund', refundSchema);

export const nextRefundNumber = () => nextSequence('refund');
export const formatRefundId = (n: number) => `REF-${String(n).padStart(3, '0')}`;