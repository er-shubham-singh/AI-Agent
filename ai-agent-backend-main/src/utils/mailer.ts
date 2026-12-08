import nodemailer, { type Transporter } from 'nodemailer';
import { env } from '../config/env';

let transporter: Transporter | undefined;

/** Mail is optional. Without credentials the app still works, it just logs instead. */
export const isMailConfigured = () => Boolean(env.MAIL_USER && env.MAIL_APP_PASSWORD);

function getTransporter(): Transporter | null {
  const user = env.MAIL_USER;
  const pass = env.MAIL_APP_PASSWORD;
  if (!user || !pass) return null;

  transporter ??= nodemailer.createTransport({
    host: env.MAIL_HOST,
    port: env.MAIL_PORT,
    // Port 465 is implicit TLS. Other ports (587) use STARTTLS instead.
    secure: env.MAIL_PORT === 465,
    auth: { user, pass },
    // Fail fast so dev requests never hang past the frontend's auth timeout.
    dnsTimeout: 4_000,
    connectionTimeout: 5_000,
    greetingTimeout: 5_000,
    socketTimeout: 6_000,
  });
  return transporter;
}

export type Mail = {
  to: string;
  subject: string;
  text: string;
  html?: string;
};

/**
 * Sends a mail. Returns false when no mail service is configured, or when the
 * send failed, so a caller can fall back to logging instead of failing the
 * request it was serving.
 */
export async function sendMail(mail: Mail): Promise<boolean> {
  const tx = getTransporter();
  if (!tx) return false;

  try {
    await tx.sendMail({ from: env.MAIL_FROM ?? env.MAIL_USER, ...mail });
    return true;
  } catch (err) {
    console.error(`[mail] Could not send "${mail.subject}" to ${mail.to}:`, err);
    return false;
  }
}
