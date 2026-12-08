export const roles = ['admin', 'agent', 'viewer'] as const;
export type Role = (typeof roles)[number];

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
  jobTitle: string | null;
  phone: string | null;
  bio: string | null;
  department?: string | null;
  location?: string | null;
  website?: string | null;
  skills?: string | null;
  // The path of the picture on the API, or null when the user has none.
  avatarUrl: string | null;
  coverUrl?: string | null;
  hasPassword?: boolean;
  memberSince: string | null;
};
