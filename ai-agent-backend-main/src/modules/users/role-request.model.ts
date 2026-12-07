import { Schema, model, type HydratedDocument, type Types } from 'mongoose';
import type { Role } from '../../config/permissions';
import { roles } from './user.model';

export const roleRequestStatuses = ['pending', 'approved', 'rejected'] as const;
export type RoleRequestStatus = (typeof roleRequestStatuses)[number];

export interface IRoleRequest {
  userId: Types.ObjectId;
  requestedRole: Role;
  note: string;
  status: RoleRequestStatus;
  resolvedAt?: Date;
  /** The name of the admin who approved or rejected it. */
  resolvedBy?: string;
  createdAt: Date;
  updatedAt: Date;
}

const roleRequestSchema = new Schema<IRoleRequest>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    requestedRole: { type: String, enum: roles, required: true },
    note: { type: String, default: '', trim: true, maxlength: 500 },
    status: { type: String, enum: roleRequestStatuses, default: 'pending', required: true },
    resolvedAt: { type: Date },
    resolvedBy: { type: String },
  },
  { timestamps: true },
);

roleRequestSchema.index({ createdAt: -1 }); // the admin list, newest first
roleRequestSchema.index({ userId: 1, status: 1 }); // "do I have one pending?"

export const RoleRequest = model<IRoleRequest>('RoleRequest', roleRequestSchema);

type RequestUser = { name: string; email: string; role: Role };

/** The shape the frontend's `RoleRequest` type expects. */
export function toPublicRoleRequest(r: HydratedDocument<IRoleRequest>, user?: RequestUser) {
  return {
    id: String(r._id),
    userId: String(r.userId),
    name: user?.name ?? '',
    email: user?.email ?? '',
    currentRole: user?.role ?? 'viewer',
    requestedRole: r.requestedRole,
    note: r.note,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
    resolvedAt: r.resolvedAt?.toISOString(),
    resolvedBy: r.resolvedBy,
  };
}
