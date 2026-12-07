import { describe, expect, it } from 'vitest';
import { api, createUser } from '../../test/helpers';

const PNG = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.from('the rest of the picture'),
]);

const JPEG = Buffer.concat([
  Buffer.from([0xff, 0xd8, 0xff, 0xe0]),
  Buffer.from('the rest of the picture'),
]);

const WEBP = Buffer.concat([
  Buffer.from('RIFF'),
  Buffer.from([0x1a, 0x00, 0x00, 0x00]),
  Buffer.from('WEBP'),
  Buffer.from('the rest of the picture'),
]);

const uploadPicture = (cookie: string, data: Buffer, filename: string, contentType: string) =>
  api().post('/api/users/me/avatar').set('Cookie', cookie).attach('file', data, { filename, contentType });

describe('editing the profile', () => {
  it('saves the name, job title, phone number and bio', async () => {
    const { cookie } = await createUser('agent', 'profile@test.dev');

    const res = await api()
      .patch('/api/users/me')
      .set('Cookie', cookie)
      .send({
        name: 'Ada Lovelace',
        jobTitle: 'Warehouse Lead',
        phone: '+91 98765 43210',
        bio: 'Keeps the shelves moving.',
      });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({
      name: 'Ada Lovelace',
      jobTitle: 'Warehouse Lead',
      phone: '+91 98765 43210',
      bio: 'Keeps the shelves moving.',
      email: 'profile@test.dev',
      role: 'agent',
    });
    // The role and the sign-in address are never touched by the profile form.
    expect(res.body.memberSince).toBeTruthy();
  });

  it('lets any signed-in user edit their own profile', async () => {
    const { cookie } = await createUser('viewer', 'viewer@test.dev');

    const res = await api()
      .patch('/api/users/me')
      .set('Cookie', cookie)
      .send({ name: 'Watcher One' });

    expect(res.status).toBe(200);
    expect(res.body.name).toBe('Watcher One');
  });

  it('needs a session', async () => {
    const res = await api().patch('/api/users/me').send({ name: 'Nobody' });
    expect(res.status).toBe(401);
  });

  it('rejects a bio longer than 300 characters', async () => {
    const { cookie } = await createUser('agent', 'longbio@test.dev');

    const res = await api()
      .patch('/api/users/me')
      .set('Cookie', cookie)
      .send({ name: 'Long Bio', bio: 'a'.repeat(301) });

    expect(res.status).toBe(400);
  });

  it('refuses to change the email address', async () => {
    const { cookie } = await createUser('agent', 'email@test.dev');

    const res = await api()
      .patch('/api/users/me')
      .set('Cookie', cookie)
      .send({ name: 'Email Change', email: 'someone-else@test.dev' });

    expect(res.status).toBe(400);
  });

  it('empties a field that is cleared', async () => {
    const { cookie } = await createUser('agent', 'clear@test.dev');
    await api().patch('/api/users/me').set('Cookie', cookie).send({ name: 'Clear Me', jobTitle: 'Boss' });

    const res = await api()
      .patch('/api/users/me')
      .set('Cookie', cookie)
      .send({ name: 'Clear Me', jobTitle: '' });

    expect(res.status).toBe(200);
    expect(res.body.jobTitle).toBeNull();
  });
});

describe('the profile picture', () => {
  it('accepts a PNG, a JPG and a WebP, whatever the file is called', async () => {
    for (const [data, filename, contentType] of [
      [PNG, 'me.png', 'image/png'],
      [JPEG, 'me.jpg', 'image/jpeg'],
      [WEBP, 'me.webp', 'image/webp'],
    ] as const) {
      const { cookie, user } = await createUser('agent', `${filename}@test.dev`);

      const res = await uploadPicture(cookie, data, filename, contentType);

      expect(res.status).toBe(200);
      // The id of the stored file is part of the url, so a replaced picture
      // gets a new url and the app loads the new one.
      expect(res.body.avatarUrl).toMatch(/^\/users\/.+\/avatar\?v=[a-f0-9]{24}$/);

      const picture = await api()
        .get(`/api/users/${user._id}/avatar`)
        .set('Cookie', cookie)
        .buffer(true)
        .parse((res2: unknown, cb: (e: Error | null, body: Buffer) => void) => {
          const stream = res2 as NodeJS.ReadableStream;
          const chunks: Buffer[] = [];
          stream.on('data', (chunk: Buffer) => chunks.push(chunk));
          stream.on('end', () => cb(null, Buffer.concat(chunks)));
        });

      expect(picture.status).toBe(200);
      expect(Buffer.from(picture.body).equals(data)).toBe(true);
    }
  });

  it('rejects a file whose content is not an image', async () => {
    const { cookie } = await createUser('agent', 'fake@test.dev');

    const res = await uploadPicture(cookie, Buffer.from('this is not a picture'), 'me.png', 'image/png');

    expect(res.status).toBe(400);
  });

  it('rejects a picture larger than 1 MB', async () => {
    const { cookie } = await createUser('agent', 'big@test.dev');
    const big = Buffer.concat([PNG, Buffer.alloc(1024 * 1024, 0)]);

    const res = await uploadPicture(cookie, big, 'me.png', 'image/png');

    expect(res.status).toBe(400);
    expect(res.body.message).toContain('1 MB');
  });

  it('needs a session', async () => {
    const res = await api().post('/api/users/me/avatar').attach('file', PNG, { filename: 'me.png' });
    expect(res.status).toBe(401);
  });

  it('removes the picture and falls back to the initials', async () => {
    const { cookie, user } = await createUser('agent', 'remove@test.dev');
    await uploadPicture(cookie, PNG, 'me.png', 'image/png');

    const res = await api().delete('/api/users/me/avatar').set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.avatarUrl).toBeNull();
    expect((await api().get(`/api/users/${user._id}/avatar`).set('Cookie', cookie)).status).toBe(404);
  });

  it('keeps the picture out of reach of visitors without a session', async () => {
    const { cookie, user } = await createUser('agent', 'private@test.dev');
    await uploadPicture(cookie, PNG, 'me.png', 'image/png');

    expect((await api().get(`/api/users/${user._id}/avatar`)).status).toBe(401);
  });

  it('replaces the old picture when a new one is uploaded', async () => {
    const { cookie } = await createUser('agent', 'replace@test.dev');
    await uploadPicture(cookie, PNG, 'first.png', 'image/png');
    const res = await uploadPicture(cookie, JPEG, 'second.jpg', 'image/jpeg');

    expect(res.status).toBe(200);
    expect(res.body.avatarUrl).toBeTruthy();
  });
});
