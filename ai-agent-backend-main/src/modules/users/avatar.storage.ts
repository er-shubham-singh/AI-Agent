import { Types } from 'mongoose';
import {
  bucketFileExists,
  deleteFromBucket,
  openBucketStream,
  saveToBucket,
} from '../../utils/gridfs';

export const AVATAR_BUCKET = 'avatars';

/** Stores the picture in the database and returns the id of the stored file. */
export async function saveAvatar(data: Buffer, filename: string, contentType: string) {
  return saveToBucket(AVATAR_BUCKET, data, filename, contentType);
}

export function openAvatarStream(id: Types.ObjectId) {
  return openBucketStream(AVATAR_BUCKET, id);
}

export async function avatarExists(id: Types.ObjectId) {
  return bucketFileExists(AVATAR_BUCKET, id);
}

export async function deleteAvatar(id: Types.ObjectId) {
  await deleteFromBucket(AVATAR_BUCKET, id);
}
