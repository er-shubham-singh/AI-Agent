//validated environment variables
import { z } from 'zod';

const schema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().default(5000),
    MONGODB_URI: z.string().min(1, 'MONGODB_URI is required'),
    CLIENT_ORIGIN: z.string().min(1, 'CLIENT_ORIGIN is required'),
    // Optional deep link scheme of the mobile app, e.g. "bookmywarehouse://".
    // When set, password reset emails carry a second link that opens the app.
    MOBILE_ORIGIN: z.string().optional(),
    JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
    LLM_API_KEY: z.string().optional(),
    LLM_BASE_URL: z.string().default('https://api.groq.com/openai/v1'),
    LLM_MODEL: z.string().default('llama-3.3-70b-versatile'),
    // Mail. Optional: without it the app still runs, it just logs instead of emailing.
    MAIL_USER: z.string().optional(),
    MAIL_APP_PASSWORD: z.string().optional(),
    // The sender shown on the email. Defaults to MAIL_USER.
    MAIL_FROM: z.string().optional(),
    MAIL_HOST: z.string().default('smtp.gmail.com'),
    MAIL_PORT: z.coerce.number().default(465),
    // Where contact form messages are delivered. Defaults to MAIL_USER.
    CONTACT_TO_EMAIL: z.string().optional(),
    // Approved agent emails go to this inbox (tickets store no customer email).
    // Falls back to CONTACT_TO_EMAIL, then MAIL_USER.
    ACTIONS_EMAIL_TO: z.string().optional(),
    // The largest refund an approved step may record.
    REFUND_MAX_AMOUNT: z.coerce.number().positive().default(10000),
    // Optional Firebase project ID for verifying Google sign-in ID tokens.
    FIREBASE_PROJECT_ID: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined)),
    // Optional Firebase Web SDK keys if the backend serves the mobile Google OAuth bridge directly.
    FIREBASE_API_KEY: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined)),
    FIREBASE_AUTH_DOMAIN: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined)),
    FIREBASE_STORAGE_BUCKET: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined)),
    FIREBASE_MESSAGING_SENDER_ID: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined)),
    FIREBASE_APP_ID: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined)),
    FIREBASE_MEASUREMENT_ID: z
      .string()
      .trim()
      .optional()
      .transform((v) => (v && v.length > 0 ? v : undefined)),
  })
  .superRefine((value, ctx) => {
    // Half a mail configuration is never useful, and it fails at send time.
    if (value.MAIL_USER && !value.MAIL_APP_PASSWORD) {
      ctx.addIssue({
        code: 'custom',
        path: ['MAIL_APP_PASSWORD'],
        message: 'MAIL_APP_PASSWORD is required when MAIL_USER is set',
      });
    }
    if (value.MAIL_APP_PASSWORD && !value.MAIL_USER) {
      ctx.addIssue({
        code: 'custom',
        path: ['MAIL_USER'],
        message: 'MAIL_USER is required when MAIL_APP_PASSWORD is set',
      });
    }
  });

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment variables:');
  for (const issue of parsed.error.issues) {
    console.error(`  ${issue.path.join('.')}: ${issue.message}`);
  }
  process.exit(1);
}

export const env = parsed.data;
export const isProd = env.NODE_ENV === 'production';