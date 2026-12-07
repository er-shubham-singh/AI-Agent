import { Types } from 'mongoose';
import {
  bucketFileExists,
  deleteFromBucket,
  openBucketStream,
  saveToBucket,
} from '../../utils/gridfs';

const BUCKET_NAME = 'extractions';

/** Saves the bytes and returns the id of the stored file. */
export async function saveFile(data: Buffer, filename: string, contentType: string) {
  return saveToBucket(BUCKET_NAME, data, filename, contentType);
}

export async function readFile(id: Types.ObjectId): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of openBucketStream(BUCKET_NAME, id)) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks);
}

export function openFileStream(id: Types.ObjectId) {
  return openBucketStream(BUCKET_NAME, id);
}

export async function fileExists(id: Types.ObjectId) {
  return bucketFileExists(BUCKET_NAME, id);
}

export async function deleteFile(id: Types.ObjectId) {
  await deleteFromBucket(BUCKET_NAME, id);
}
