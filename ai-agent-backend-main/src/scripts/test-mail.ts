import { env } from '../config/env';
import { isMailConfigured, sendMail } from '../utils/mailer';

/**
 * Sends a test email, so the mail settings can be checked without going
 * through a password reset.
 *
 * npm run mail:test
 */
async function main() {
  if (!isMailConfigured()) {
    console.error('Mail is not configured. Set MAIL_USER and MAIL_APP_PASSWORD in .env.');
    process.exit(1);
  }

  const to = env.CONTACT_TO_EMAIL ?? env.MAIL_USER!;

  console.log(`host    : ${env.MAIL_HOST}:${env.MAIL_PORT}`);
  console.log(`from    : ${env.MAIL_FROM ?? env.MAIL_USER}`);
  console.log(`to      : ${to}`);
  console.log('sending : AI Agent Platform mail test...');

  const sent = await sendMail({
    to,
    subject: 'AI Agent Platform: mail test',
    text: 'This is a test of the SMTP setup. If you can read this, email delivery works.',
    html: '<p>This is a test of the SMTP setup. If you can read this, email delivery works.</p>',
  });

  if (!sent) {
    console.error('\nThe email was not sent. The error above explains why.');
    console.error(
      'Gmail needs an App Password, not the account password: google.com/account > Security > 2-Step Verification > App passwords.',
    );
    process.exit(1);
  }

  console.log(`\nSent. Check ${to}.`);
}

main().catch((err) => {
  console.error('FAILED:', err);
  process.exit(1);
});
