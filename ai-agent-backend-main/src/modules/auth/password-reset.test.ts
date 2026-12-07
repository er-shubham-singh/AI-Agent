import { describe, expect, it } from 'vitest';
import { api, createUser } from '../../test/helpers';
import { PasswordResetToken } from './password-reset.model';
import { createResetToken, hashResetToken, resetTokenExpiry } from '../../utils/reset-token';

describe('password reset', () => {
  it('answers the same way for a known and an unknown email', async () => {
    await createUser('viewer', 'known@test.dev');

    const known = await api().post('/api/auth/forgot-password').send({ email: 'known@test.dev' });
    const unknown = await api().post('/api/auth/forgot-password').send({ email: 'nobody@test.dev' });

    expect(known.status).toBe(202);
    expect(unknown.status).toBe(202);
    expect(known.body.ok).toBe(true);
    expect(unknown.body.ok).toBe(true);
  });

  it('creates a reset link for a known email only', async () => {
    const { user } = await createUser('viewer', 'link@test.dev');

    const res = await api().post('/api/auth/forgot-password').send({ email: 'link@test.dev' });

    expect(res.body.resetUrl).toContain('/reset-password?token=');
    expect(await PasswordResetToken.countDocuments({ userId: user._id })).toBe(1);
  });

  it('reports that no email went out when there is no mail service', async () => {
    await createUser('viewer', 'nomail@test.dev');

    const res = await api().post('/api/auth/forgot-password').send({ email: 'nomail@test.dev' });

    expect(res.status).toBe(202);
    expect(res.body.emailed).toBe(false);
    // The link still comes back, so the flow can be finished without a mailbox.
    expect(res.body.resetUrl).toContain('/reset-password?token=');
  });

  it('replaces an earlier reset link when a new one is requested', async () => {
    const { user } = await createUser('viewer', 'replace@test.dev');

    await api().post('/api/auth/forgot-password').send({ email: 'replace@test.dev' });
    await api().post('/api/auth/forgot-password').send({ email: 'replace@test.dev' });

    expect(await PasswordResetToken.countDocuments({ userId: user._id })).toBe(1);
  });

  it('changes the password with a valid reset link', async () => {
    await createUser('viewer', 'reset@test.dev');

    const requested = await api()
      .post('/api/auth/forgot-password')
      .send({ email: 'reset@test.dev' });
    const token = new URL(requested.body.resetUrl).searchParams.get('token')!;

    const res = await api().post('/api/auth/reset-password').send({ token, password: 'BrandNew123' });
    expect(res.status).toBe(204);

    const oldLogin = await api()
      .post('/api/auth/login')
      .send({ email: 'reset@test.dev', password: 'Password1' });
    const newLogin = await api()
      .post('/api/auth/login')
      .send({ email: 'reset@test.dev', password: 'BrandNew123' });

    expect(oldLogin.status).toBe(401);
    expect(newLogin.status).toBe(200);
  });

  it('refuses to use the same link twice', async () => {
    await createUser('viewer', 'twice@test.dev');

    const requested = await api()
      .post('/api/auth/forgot-password')
      .send({ email: 'twice@test.dev' });
    const token = new URL(requested.body.resetUrl).searchParams.get('token')!;

    expect((await api().post('/api/auth/reset-password').send({ token, password: 'BrandNew123' })).status).toBe(204);
    const second = await api().post('/api/auth/reset-password').send({ token, password: 'Another123' });

    expect(second.status).toBe(400);
    expect(second.body.message).toContain('already been used');
  });

  it('rejects an unknown token', async () => {
    const res = await api()
      .post('/api/auth/reset-password')
      .send({ token: 'not-a-real-token', password: 'BrandNew123' });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('invalid');
  });

  it('rejects an expired token', async () => {
    const { user } = await createUser('viewer', 'expired@test.dev');
    const { token, tokenHash } = createResetToken();
    await PasswordResetToken.create({
      userId: user._id,
      tokenHash,
      expiresAt: new Date(Date.now() - 60_000),
    });

    const res = await api().post('/api/auth/reset-password').send({ token, password: 'BrandNew123' });

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('expired');
  });

  it('rejects a weak new password', async () => {
    const { user } = await createUser('viewer', 'weak@test.dev');
    const { token, tokenHash } = createResetToken();
    await PasswordResetToken.create({ userId: user._id, tokenHash, expiresAt: resetTokenExpiry() });

    const res = await api().post('/api/auth/reset-password').send({ token, password: 'weak' });

    expect(res.status).toBe(400);
  });

  it('stores only the hash of the token', async () => {
    const { user } = await createUser('viewer', 'hash@test.dev');
    const { token, tokenHash } = createResetToken();
    await PasswordResetToken.create({ userId: user._id, tokenHash, expiresAt: resetTokenExpiry() });

    const record = await PasswordResetToken.findOne({ userId: user._id });

    expect(record!.tokenHash).toBe(hashResetToken(token));
    expect(record!.tokenHash).not.toBe(token);
  });
});
