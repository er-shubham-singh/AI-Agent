import { Schema, Types, model, type HydratedDocument } from 'mongoose';
import type { Role } from '../../config/permissions';

export const roles = ['admin', 'agent', 'viewer'] as const satisfies readonly Role[];

export const authProviders = ['local', 'google'] as const;
export type AuthProvider = (typeof authProviders)[number];

export interface IUser {
  name: string;
  email: string;
  passwordHash?: string;
  authProvider?: AuthProvider;
  firebaseUid?: string;
  role: Role;
  jobTitle?: string;
  phone?: string;
  bio?: string;
  // The profile picture itself lives in GridFS; the document only keeps the id
  // of the stored file and the type it was detected as.
  avatarFileId?: Types.ObjectId;
  avatarMimeType?: string;
  // Added by the timestamps option of the schema.
  createdAt?: Date;
  updatedAt?: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // select: false keeps the hash out of every query unless you ask for it explicitly.
    passwordHash: { type: String, required: false, select: false },
    authProvider: { type: String, enum: authProviders, default: 'local' },
    firebaseUid: { type: String, unique: true, sparse: true, trim: true },
    role: { type: String, enum: roles, default: 'viewer', required: true },
    jobTitle: { type: String, trim: true, maxlength: 80 },
    phone: { type: String, trim: true, maxlength: 30 },
    bio: { type: String, trim: true, maxlength: 300 },
    avatarFileId: { type: Schema.Types.ObjectId },
    avatarMimeType: { type: String },
  },
  { timestamps: true },
);

export const User = model<IUser>('User', userSchema);

// This is the shape the frontend's `User` type expects. Never send the hash.
export type PublicUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  jobTitle: string | null;
  phone: string | null;
  bio: string | null;
  // A path relative to the API root, or null when the user has no picture yet.
  avatarUrl: string | null;
  memberSince: string | null;
};

export const toPublicUser = (u: HydratedDocument<IUser>): PublicUser => ({
  id: String(u._id),
  name: u.name,
  email: u.email,
  role: u.role,
  jobTitle: u.jobTitle?.trim() ? u.jobTitle : null,
  phone: u.phone?.trim() ? u.phone : null,
  bio: u.bio?.trim() ? u.bio : null,
  // The id of the stored file is part of the url, so a picture that is
  // replaced gets a new url and the app loads the new one instead of the
  // picture it already has in the browser.
  avatarUrl: u.avatarFileId ? `/users/${String(u._id)}/avatar?v=${String(u.avatarFileId)}` : null,
  memberSince: u.createdAt ? u.createdAt.toISOString() : null,
});
