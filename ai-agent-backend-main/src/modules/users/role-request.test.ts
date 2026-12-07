import { describe, expect, it } from 'vitest';
import { api, createUser } from '../../test/helpers';
import { RoleRequest } from './role-request.model';
import { User } from './user.model';

describe('role requests', () => {
  it('lets a signed-in person ask for a different role', async () => {
    const { cookie } = await createUser('viewer', 'asker@test.dev');

    const res = await api()
      .post('/api/role-requests')
      .set('Cookie', cookie)
      .send({ requestedRole: 'agent', note: 'I run the nightly triage.' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      email: 'asker@test.dev',
      currentRole: 'viewer',
      requestedRole: 'agent',
      status: 'pending',
    });
    expect(res.body.note).toBe('I run the nightly triage.');
  });

  it('needs a session', async () => {
    const res = await api().post('/api/role-requests').send({ requestedRole: 'agent' });
    expect(res.status).toBe(401);
  });

  it('refuses a role the person already has', async () => {
    const { cookie } = await createUser('agent', 'same@test.dev');

    const res = await api()
      .post('/api/role-requests')
      .set('Cookie', cookie)
      .send({ requestedRole: 'agent' });

    expect(res.status).toBe(400);
  });

  it('allows only one pending request at a time', async () => {
    const { cookie } = await createUser('viewer', 'twice@test.dev');

    const first = await api()
      .post('/api/role-requests')
      .set('Cookie', cookie)
      .send({ requestedRole: 'agent' });
    const second = await api()
      .post('/api/role-requests')
      .set('Cookie', cookie)
      .send({ requestedRole: 'admin' });

    expect(first.status).toBe(201);
    expect(second.status).toBe(409);
  });

  it('shows the person their own requests', async () => {
    const { cookie } = await createUser('viewer', 'mine@test.dev');
    await api()
      .post('/api/role-requests')
      .set('Cookie', cookie)
      .send({ requestedRole: 'agent' });

    const res = await api().get('/api/role-requests/mine').set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ requestedRole: 'agent', status: 'pending' });
  });

  it('hides everyone else requests from non-admins', async () => {
    const { cookie: viewerCookie } = await createUser('viewer', 'nosy@test.dev');
    const { cookie: adminCookie } = await createUser('admin', 'boss@test.dev');

    await api()
      .post('/api/role-requests')
      .set('Cookie', viewerCookie)
      .send({ requestedRole: 'agent' });

    expect((await api().get('/api/role-requests').set('Cookie', viewerCookie)).status).toBe(403);
    expect((await api().get('/api/role-requests').set('Cookie', adminCookie)).status).toBe(200);
  });

  it('gives the admin the pending requests to approve', async () => {
    const { cookie: viewerCookie } = await createUser('viewer', 'waiting@test.dev');
    const { cookie: adminCookie } = await createUser('admin', 'admin2@test.dev');

    await api()
      .post('/api/role-requests')
      .set('Cookie', viewerCookie)
      .send({ requestedRole: 'agent', note: 'Please' });

    const res = await api().get('/api/role-requests').set('Cookie', adminCookie);

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({
      name: 'viewer user',
      email: 'waiting@test.dev',
      requestedRole: 'agent',
      status: 'pending',
    });
  });

  it('changes the role when an admin approves', async () => {
    const { user, cookie: viewerCookie } = await createUser('viewer', 'promote@test.dev');
    const { cookie: adminCookie } = await createUser('admin', 'admin3@test.dev');

    const created = await api()
      .post('/api/role-requests')
      .set('Cookie', viewerCookie)
      .send({ requestedRole: 'agent' });

    const res = await api()
      .patch(`/api/role-requests/${created.body.id}`)
      .set('Cookie', adminCookie)
      .send({ status: 'approved' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('approved');
    expect(res.body.resolvedBy).toBe('admin user');

    const updated = await User.findById(user._id);
    expect(updated?.role).toBe('agent');
  });

  it('leaves the role alone when an admin rejects', async () => {
    const { user, cookie: viewerCookie } = await createUser('viewer', 'reject@test.dev');
    const { cookie: adminCookie } = await createUser('admin', 'admin4@test.dev');

    const created = await api()
      .post('/api/role-requests')
      .set('Cookie', viewerCookie)
      .send({ requestedRole: 'agent' });

    const res = await api()
      .patch(`/api/role-requests/${created.body.id}`)
      .set('Cookie', adminCookie)
      .send({ status: 'rejected' });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('rejected');

    const updated = await User.findById(user._id);
    expect(updated?.role).toBe('viewer');
  });

  it('will not resolve the same request twice', async () => {
    const { cookie: viewerCookie } = await createUser('viewer', 'twice2@test.dev');
    const { cookie: adminCookie } = await createUser('admin', 'admin5@test.dev');

    const created = await api()
      .post('/api/role-requests')
      .set('Cookie', viewerCookie)
      .send({ requestedRole: 'agent' });

    await api()
      .patch(`/api/role-requests/${created.body.id}`)
      .set('Cookie', adminCookie)
      .send({ status: 'approved' });

    const second = await api()
      .patch(`/api/role-requests/${created.body.id}`)
      .set('Cookie', adminCookie)
      .send({ status: 'rejected' });

    expect(second.status).toBe(409);
    expect(await RoleRequest.countDocuments({ status: 'pending' })).toBe(0);
  });
});
