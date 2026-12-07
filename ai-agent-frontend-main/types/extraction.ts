export type ExtractionStatus = 'queued' | 'processing' | 'completed' | 'failed';

export type ExtractedField = {
  field: string;
  value: string;
  confidence: number; // 0 to 1, the model's own estimate
};

export type ExtractionJob = {
  id: string;
  fileName: string;
  fileSize: number; // bytes
  status: ExtractionStatus;
  documentType?: string;
  /** True when the original file is stored and can be downloaded. */
  hasFile?: boolean;
  createdAt: string;
  finishedAt?: string;
  error?: string;
  fields: ExtractedField[];
};