/** The address people can reach the team on directly. */
export const SUPPORT_EMAIL = 'authorityagent05@gmail.com';

/** A mailto link, so the subject line can be set for the person who clicks it. */
export const supportMailto = (subject = 'Nexora.ai enquiry') =>
  `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}`;
