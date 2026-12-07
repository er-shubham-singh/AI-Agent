import { Schema, model, type HydratedDocument, type Types } from 'mongoose';
import { nextSequence } from '../../utils/counter';

// Keep these identical to the frontend's types/extraction.ts.
export const extractionStatuses = ['queued', 'processing', 'completed', 'failed'] as const;
export type ExtractionStatus = (typeof extractionStatuses)[number];

export interface IExtractedField {
  field: string;
  value: string;
  confidence: number;
}

export interface IExtraction {
  number: number;
  fileName: string;
  fileSize: number;
  mimeType: string;
  fileId?: Types.ObjectId; // the stored file in GridFS (missing on jobs created before file storage)
  status: ExtractionStatus;
  documentType?: string;
  error?: string;
  fields: IExtractedField[];
  attempts?: number; // how many times a worker has picked this job up
  processingStartedAt?: Date;
  finishedAt?: Date;
  createdBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const fieldSchema = new Schema<IExtractedField>(
  {
    field: { type: String, required: true },
    value: { type: String, required: true },
    confidence: { type: Number, required: true, min: 0, max: 1 },
  },
  { _id: false },
);

const extractionSchema = new Schema<IExtraction>(
  {
    number: { type: Number, required: true, unique: true },
    fileName: { type: String, required: true, trim: true, maxlength: 255 },
    fileSize: { type: Number, required: true, min: 0 },
    mimeType: { type: String, required: true },
    fileId: { type: Schema.Types.ObjectId },
    status: { type: String, enum: extractionStatuses, default: 'queued', required: true },
    documentType: { type: String, maxlength: 60 },
    error: { type: String },
    fields: { type: [fieldSchema], default: [] },
    attempts: { type: Number, default: 0 },
    processingStartedAt: { type: Date },
    finishedAt: { type: Date },
    createdBy: { type: String },
  },
  { timestamps: true },
);

extractionSchema.index({ createdAt: -1 });
extractionSchema.index({ status: 1, createdAt: 1 }); // the worker's queue

export const Extraction = model<IExtraction>('Extraction', extractionSchema);

/** IDs are EXT-001, EXT-002, ... */
export const nextExtractionNumber = () => nextSequence('extraction');

export const formatExtractionId = (n: number) => `EXT-${String(n).padStart(3, '0')}`;

// The shape the frontend's `ExtractionJob` type expects.
export function toPublicExtraction(e: HydratedDocument<IExtraction>) {
  return {
    id: formatExtractionId(e.number),
    fileName: e.fileName,
    fileSize: e.fileSize,
    status: e.status,
    documentType: e.documentType,
    hasFile: !!e.fileId,
    createdAt: e.createdAt.toISOString(),
    finishedAt: e.finishedAt?.toISOString(),
    error: e.error,
    fields: e.fields.map((f) => ({ field: f.field, value: f.value, confidence: f.confidence })),
  };
}