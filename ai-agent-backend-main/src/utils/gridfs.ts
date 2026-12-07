import mongoose, { Types } from 'mongoose';

/**
 * GridFS helpers shared by every feature that keeps a file in the database
 * (extraction documents, profile pictures, ...). Each feature uses its own
 * bucket so one kind of file can be cleaned up without touching another.
 */

function bucket(bucketName: string) {
  const db = mongoose.connection.db;
  if (!db) throw new Error('Database is not connected');
  return new mongoose.mongo.GridFSBucket(db, { bucketName });
}

/** Saves the bytes and returns the id of the stored file. */
export async function saveToBucket(
  bucketName: string,
  data: Buffer,
  filename: string,
  contentType: string,
) {
  const stream = bucket(bucketName).openUploadStream(filename, { metadata: { contentType } });
  await new Promise<void>((resolve, reject) => {
    stream.once('error', reject);
    stream.once('finish', () => resolve());
    stream.end(data);
  });
  return new Types.ObjectId(stream.id.toString());
}

export function openBucketStream(bucketName: string, id: Types.ObjectId) {
  return bucket(bucketName).openDownloadStream(id);
}

export async function bucketFileExists(bucketName: string, id: Types.ObjectId) {
  const found = await bucket(bucketName).find({ _id: id }).limit(1).toArray();
  return found.length > 0;
}

export async function deleteFromBucket(bucketName: string, id: Types.ObjectId) {
  await bucket(bucketName).delete(id);
}
