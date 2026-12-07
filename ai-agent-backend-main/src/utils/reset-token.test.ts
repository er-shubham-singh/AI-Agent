import { describe, expect, it } from 'vitest';
import { buildMobileResetUrl, buildResetUrl } from './reset-token';

describe('reset links', () => {
  it('points the web link at the first configured origin', () => {
    expect(buildResetUrl('TOKEN')).toBe('http://localhost:3000/reset-password?token=TOKEN');
  });

  it('builds a deep link the app can open', () => {
    // MOBILE_ORIGIN is the scheme of the app, with its "//" kept intact.
    expect(buildMobileResetUrl('TOKEN')).toBe(
      'bookmywarehouse://reset-password?token=TOKEN',
    );
  });
});
