import { API_BASE } from './api-base';

/** The picture the user uploaded or linked via Google, as a browser-loadable URL. */
export function pictureSrc(avatarUrl: string | null | undefined) {
  if (!avatarUrl) return null;
  if (/^https?:\/\//i.test(avatarUrl) || avatarUrl.startsWith('blob:')) return avatarUrl;
  return `${API_BASE}${avatarUrl}`;
}

/** The letters shown when a user has no picture. */
export function initialsOf(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

/** "3 March 2025", for the "member since" line. */
export function formatMemberSince(iso: string | null | undefined) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
}
