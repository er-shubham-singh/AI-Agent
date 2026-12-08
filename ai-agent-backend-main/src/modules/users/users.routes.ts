import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requirePermission } from '../../middleware/auth';
import { HttpError } from '../../utils/http-error';
import { objectIdParam } from '../../utils/params';
import { uploadSingleAvatar } from './avatar.upload';
import {
  getAvatar,
  getCover,
  removeAvatar,
  removeCover,
  updateProfile,
  uploadAvatar,
  uploadCover,
} from './profile.controller';
import { roles, toPublicUser, User } from './user.model';

export const usersRouter = Router();

// Every signed-in user may read and change their own profile.
usersRouter.use(authenticate);

usersRouter.patch('/me', updateProfile);
usersRouter.post('/me/avatar', uploadSingleAvatar, uploadAvatar);
usersRouter.delete('/me/avatar', removeAvatar);
usersRouter.post('/me/cover', uploadSingleAvatar, uploadCover);
usersRouter.delete('/me/cover', removeCover);
// The picture is shown in the sidebar and in the admin user list, so any
// signed-in user can fetch it.
usersRouter.get('/:id/avatar', getAvatar);
usersRouter.get('/:id/cover', getCover);

// Everything below requires an admin.
usersRouter.use(requirePermission('users:manage'));

usersRouter.get('/', async (_req, res) => {
  const users = await User.find().sort({ createdAt: 1 });
  res.json(users.map(toPublicUser));
});

const updateRoleSchema = z.object({ role: z.enum(roles) });

usersRouter.patch('/:id', async (req, res) => {
  const { role } = updateRoleSchema.parse(req.body);

  // Stops an admin from demoting themselves and leaving no admin at all.
  if (req.params.id === req.user?.id) {
    throw HttpError.badRequest('You cannot change your own role');
  }

  const user = await User.findByIdAndUpdate(objectIdParam(req, 'id', 'User not found'), { role }, { returnDocument: 'after', runValidators: true });
  if (!user) throw HttpError.notFound('User not found');

  res.json(toPublicUser(user));
});
