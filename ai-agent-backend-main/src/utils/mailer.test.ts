import { describe, expect, it } from 'vitest';
import { isMailConfigured, sendMail } from './mailer';

describe('mailer', () => {
  it('reports mail as not configured when there are no credentials', () => {
    // The test environment has no MAIL_USER, which is the "no mail service" case.
    expect(isMailConfigured()).toBe(false);
  });

  it('reports a failed send instead of throwing', async () => {
    // Callers use this to fall back to logging, so it must never throw.
    await expect(
      sendMail({ to: 'someone@test.dev', subject: 'Test', text: 'Test' }),
    ).resolves.toBe(false);
  });
});
