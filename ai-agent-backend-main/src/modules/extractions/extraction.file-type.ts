import { detectImageType } from '../../utils/image-type';

export type DetectedType = 'application/pdf' | 'image/png' | 'image/jpeg';

/** Returns the real type of the file from its first bytes, or null if it is not a PDF, PNG or JPG. */
export function detectFileType(data: Buffer): DetectedType | null {
  if (data.length >= 5 && data.subarray(0, 5).toString('latin1') === '%PDF-') return 'application/pdf';
  const image = detectImageType(data);
  // Extraction documents are PDF, PNG or JPG only. WebP is not a document.
  if (image === 'image/png' || image === 'image/jpeg') return image;
  return null;
}
