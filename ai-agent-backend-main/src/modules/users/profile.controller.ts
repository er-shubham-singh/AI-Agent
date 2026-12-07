import type { RequestHandler } from 'express';
import { Types } from 'mongoose';
import { HttpError } from '../../utils/http-error';
import { detectImageType } from '../../utils/image-type';
import { param } from '../../utils/params';
import { avatarExists, deleteAvatar, openAvatarStream, saveAvatar } from './avatar.storage';
import { updateProfileSchema } from './profile.schemas';
import { toPublicUser, User } from './user.model';

/** Loads the signed-in user as a document, so the profile can be changed. */
async function loadCurrentUser(userId: string | undefined) {
  const user = await User.findById(userId);
  if (!user) throw HttpError.unauthorized();
  return user;
}

// PATCH /users/me: the editable parts of the profile.
export const updateProfile: RequestHandler = async (req, res) => {
  const { name, jobTitle, phone, bio } = updateProfileSchema.parse(req.body);

  // The address is the sign-in, so it is never changed from here. Silently
  // ignoring it would look like it worked.
  if (req.body && typeof req.body.email === 'string' && req.body.email !== req.user?.email) {
    throw HttpError.badRequest('Your email address cannot be changed');
  }

  const user = await loadCurrentUser(req.user?.id);

  user.name = name;
  // An empty field is stored as "not set" so the app can show it as missing.
  if (jobTitle !== undefined) user.jobTitle = jobTitle || undefined;
  if (phone !== undefined) user.phone = phone || undefined;
  if (bio !== undefined) user.bio = bio || undefined;
  await user.save();

  res.json(toPublicUser(user));
};

// POST /users/me/avatar (multipart, field "file"). Replaces the current picture.
export const uploadAvatar: RequestHandler = async (req, res) => {
  const file = req.file;
  if (!file) throw HttpError.badRequest('No picture uploaded');

  // Trust the file's real content, not its name or the type the browser claimed.
  const detected = detectImageType(file.buffer);
  if (!detected) throw HttpError.badRequest('The file is not a valid PNG, JPG or WebP picture');

  const fileName = file.originalname.slice(0, 255) || 'avatar';
  const fileId = await saveAvatar(file.buffer, fileName, detected);

  const user = await loadCurrentUser(req.user?.id);
  const previous = user.avatarFileId;

  user.avatarFileId = fileId;
  user.avatarMimeType = detected;
  try {
    await user.save();
  } catch (err) {
    // Do not leave an orphaned file behind if the user could not be saved.
    await deleteAvatar(fileId).catch(() => undefined);
    throw err;
  }

  // The old picture is only removed once the new one is safely stored.
  if (previous) await deleteAvatar(previous).catch(() => undefined);

  res.json(toPublicUser(user));
};

// DELETE /users/me/avatar: the app falls back to the initials.
export const removeAvatar: RequestHandler = async (req, res) => {
  const user = await loadCurrentUser(req.user?.id);
  const previous = user.avatarFileId;

  user.avatarFileId = undefined;
  user.avatarMimeType = undefined;
  await user.save();

  if (previous) await deleteAvatar(previous).catch(() => undefined);

  res.json(toPublicUser(user));
};

// GET /users/:id/avatar: the stored picture itself.
export const getAvatar: RequestHandler = async (req, res) => {
  const id = param(req, 'id');
  if (!Types.ObjectId.isValid(id)) throw HttpError.notFound('Picture not found');

  const user = await User.findById(id).select('avatarFileId avatarMimeType');
  if (!user?.avatarFileId) throw HttpError.notFound('Picture not found');

  const fileId = new Types.ObjectId(user.avatarFileId);
  if (!(await avatarExists(fileId))) throw HttpError.notFound('Picture not found');

  res.setHeader('Content-Type', user.avatarMimeType ?? 'application/octet-stream');
  // The picture can change at any time, so it is never cached.
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const stream = openAvatarStream(fileId);
  // The client can walk away mid-download. Without this the picture keeps
  // being pulled out of the database for nobody.
  res.on('close', () => stream.destroy());
  stream.on('error', (err) => {
    req.log.error({ err }, 'Streaming the stored picture failed');
    res.destroy();
  });
  stream.pipe(res);
};
