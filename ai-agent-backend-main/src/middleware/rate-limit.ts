import { rateLimit } from 'express-rate-limit';

const base = {
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  // Render sends both Forwarded and X-Forwarded-For; trust proxy handles the client IP cleanly.
  validate: { forwardedHeader: false },
} as const;

// 10 failed sign-ins per 15 minutes per IP. Successful ones aren't counted.
export const loginLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { message: 'Too many sign-in attempts. Try again in a few minutes.' },
});

export const registerLimiter = rateLimit({
  ...base,
  windowMs: 60 * 60 * 1000,
  limit: 10,
  message: { message: 'Too many sign-ups from this address. Try again later.' },
});

// 5 contact messages per hour per IP, to stop spam on the public contact form.
export const contactLimiter = rateLimit({
  ...base,
  windowMs: 60 * 60 * 1000,
  limit: 5,
  message: { message: 'Too many messages sent. Try again later.' },
});

// Guards password changes against guessing the current password.
export const changePasswordLimiter = rateLimit({
  ...base,
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { message: 'Too many password change attempts. Try again in a few minutes.' },
});

// 20 reset emails per hour per IP, so the endpoint cannot be used to flood a
// mailbox or to enumerate registered addresses.
export const forgotPasswordLimiter = rateLimit({
  ...base,
  windowMs: 60 * 60 * 1000,
  limit: 20,
  message: { message: 'Too many password reset requests. Try again later.' },
});

// 20 attempts per hour per IP, so a reset token cannot be brute-forced.
export const resetPasswordLimiter = rateLimit({
  ...base,
  windowMs: 60 * 60 * 1000,
  limit: 20,
  message: { message: 'Too many password reset attempts. Try again later.' },
});

// 40 assistant messages per 10 minutes per IP, so one address cannot burn
// through the model quota.
export const chatLimiter = rateLimit({
  ...base,
  windowMs: 10 * 60 * 1000,
  limit: 40,
  message: { message: 'You are sending messages too quickly. Take a short break and try again.' },
});
