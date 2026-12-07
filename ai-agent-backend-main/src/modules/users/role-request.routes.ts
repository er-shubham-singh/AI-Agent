import { Router } from 'express';
import { z } from 'zod';
import { authenticate, requirePermission } from '../../middleware/auth';
import { HttpError } from '../../utils/http-error';
import { objectIdParam } from '../../utils/params';
import { RoleRequest, toPublicRoleRequest } from './role-request.model';
import { roles, User } from './user.model';

export const roleRequestsRouter = Router();

// Every route needs a signed-in user: the person asking for a role is known.
roleRequestsRouter.use(authenticate);

const createSchema = z.object({
  requestedRole: z.enum(roles),
  note: z.string().trim().max(500, 'Keep the note under 500 characters').optional().default(''),
});

const resolveSchema = z.object({
  status: z.enum(['approved', 'rejected']),
});

/** POST /role-requests — ask for a different role. */
roleRequestsRouter.post('/', async (req, res) => {
  if (!req.user) throw HttpError.unauthorized();
  const { requestedRole, note } = createSchema.parse(req.body);

  if (requestedRole === req.user.role) {
    throw HttpError.badRequest('You already have that role');
  }

  // One open request at a time, so the admin list does not fill with duplicates.
  const existing = await RoleRequest.findOne({ userId: req.user.id, status: 'pending' });
  if (existing) throw HttpError.conflict('You already have a request waiting for an admin');

  const request = await RoleRequest.create({
    userId: req.user.id,
    requestedRole,
    note,
  });

  const user = await User.findById(req.user.id).select('name email role');
  res.status(201).json(toPublicRoleRequest(request, user ?? undefined));
});

/** GET /role-requests/mine — the caller's own requests. */
roleRequestsRouter.get('/mine', async (req, res) => {
  if (!req.user) throw HttpError.unauthorized();

  const requests = await RoleRequest.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(20);
  const user = await User.findById(req.user.id).select('name email role');

  res.json(requests.map((request) => toPublicRoleRequest(request, user ?? undefined)));
});

/** GET /role-requests — every request, for admins. */
roleRequestsRouter.get('/', requirePermission('users:manage'), async (_req, res) => {
  const requests = await RoleRequest.find().sort({ createdAt: -1 }).limit(200);

  // One extra query for the people, rather than a populate per request.
  const ids = [...new Set(requests.map((request) => String(request.userId)))];
  const people = await User.find({ _id: { $in: ids } }).select('name email role');
  const byId = new Map(people.map((person) => [String(person._id), person]));

  res.json(
    requests.map((request) => toPublicRoleRequest(request, byId.get(String(request.userId)))),
  );
});

/** PATCH /role-requests/:id — approve or reject. Approving changes the role. */
roleRequestsRouter.patch('/:id', requirePermission('users:manage'), async (req, res) => {
  if (!req.user) throw HttpError.unauthorized();
  const { status } = resolveSchema.parse(req.body);

  const request = await RoleRequest.findById(objectIdParam(req, 'id', 'Role request not found'));
  if (!request) throw HttpError.notFound('Role request not found');
  if (request.status !== 'pending') throw HttpError.conflict('This request was already resolved');

  // Claim the request before anything else happens. The claim is atomic, so
  // two admins who open the same request cannot both resolve it: only the
  // first one finds the request that is still pending.
  const claimed = await RoleRequest.findOneAndUpdate(
    { _id: request._id, status: 'pending' },
    { $set: { status, resolvedAt: new Date(), resolvedBy: req.user.name } },
    { returnDocument: 'after' },
  );
  if (!claimed) throw HttpError.conflict('This request was already resolved');

  // Approving a request is what actually changes the role.
  if (status === 'approved') {
    const user = await User.findById(claimed.userId);
    if (!user) {
      // The role could not be changed, so the request goes back to pending.
      await RoleRequest.updateOne(
        { _id: claimed._id },
        { $set: { status: 'pending' }, $unset: { resolvedAt: 1, resolvedBy: 1 } },
      );
      throw HttpError.notFound('The person who made this request no longer has an account');
    }
    user.role = claimed.requestedRole;
    try {
      await user.save();
    } catch (err) {
      // The role was not changed, so the request goes back to pending.
      await RoleRequest.updateOne(
        { _id: claimed._id },
        { $set: { status: 'pending' }, $unset: { resolvedAt: 1, resolvedBy: 1 } },
      );
      throw err;
    }
  }

  const user = await User.findById(claimed.userId).select('name email role');
  res.json(toPublicRoleRequest(claimed, user ?? undefined));
});
