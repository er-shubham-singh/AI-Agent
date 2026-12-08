import { Schema, Types, model, type HydratedDocument } from 'mongoose';
import type { Role } from '../../config/permissions';

export const roles = ['admin', 'agent', 'viewer'] as const satisfies readonly Role[];

export const authProviders = ['local', 'google'] as const;
export type AuthProvider = (typeof authProviders)[number];

export interface IUser {
  name: string;
  email: string;
  passwordHash?: string;
  hasPassword?: boolean;
  authProvider?: AuthProvider;
  firebaseUid?: string;
  role: Role;
  jobTitle?: string;
  phone?: string;
  bio?: string;
  department?: string;
  location?: string;
  website?: string;
  skills?: string;
  // The profile picture itself lives in GridFS; the document only keeps the id
  // of the stored file and the type it was detected as.
  avatarFileId?: Types.ObjectId;
  avatarMimeType?: string;
  externalAvatarUrl?: string;
  coverFileId?: Types.ObjectId;
  coverMimeType?: string;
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
    hasPassword: { type: Boolean },
    authProvider: { type: String, enum: authProviders, default: 'local' },
    firebaseUid: { type: String, unique: true, sparse: true, trim: true },
    role: { type: String, enum: roles, default: 'viewer', required: true },
    jobTitle: { type: String, trim: true, maxlength: 80 },
    phone: { type: String, trim: true, maxlength: 30 },
    bio: { type: String, trim: true, maxlength: 300 },
    department: { type: String, trim: true, maxlength: 80 },
    location: { type: String, trim: true, maxlength: 80 },
    website: { type: String, trim: true, maxlength: 160 },
    skills: { type: String, trim: true, maxlength: 200 },
    avatarFileId: { type: Schema.Types.ObjectId },
    avatarMimeType: { type: String },
    externalAvatarUrl: { type: String, trim: true, maxlength: 512 },
    coverFileId: { type: Schema.Types.ObjectId },
    coverMimeType: { type: String },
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
  department: string | null;
  location: string | null;
  website: string | null;
  skills: string | null;
  // A path relative to the API root, or null when the user has no picture yet.
  avatarUrl: string | null;
  coverUrl: string | null;
  hasPassword: boolean;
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
  department: u.department?.trim() ? u.department : null,
  location: u.location?.trim() ? u.location : null,
  website: u.website?.trim() ? u.website : null,
  skills: u.skills?.trim() ? u.skills : null,
  // The id of the stored file is part of the url, so a picture that is
  // replaced gets a new url and the app loads the new one instead of the
  // picture it already has in the browser.
  avatarUrl: u.avatarFileId
    ? `/users/${String(u._id)}/avatar?v=${String(u.avatarFileId)}`
    : u.externalAvatarUrl?.trim()
      ? u.externalAvatarUrl
      : null,
  coverUrl: u.coverFileId ? `/users/${String(u._id)}/cover?v=${String(u.coverFileId)}` : null,
  hasPassword: Boolean(u.passwordHash || u.hasPassword || u.authProvider !== 'google'),
  memberSince: u.createdAt ? u.createdAt.toISOString() : null,
});
