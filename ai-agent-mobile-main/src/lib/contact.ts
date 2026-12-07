export const SUPPORT_EMAIL = 'authorityagent05@gmail.com';

export function supportMailto(subject: string) {
  return `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;
}
