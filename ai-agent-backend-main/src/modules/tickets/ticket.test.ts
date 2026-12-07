import { describe, expect, it } from 'vitest';
import { api, createTicket, createUser } from '../../test/helpers';

describe('tickets', () => {
    it('lets an agent create a ticket with the next id', async () => {
    const { cookie } = await createUser('agent');
    await createTicket(); // TCK-1001

    const res = await api().post('/api/tickets').set('Cookie', cookie).send({
      subject: 'Cannot log in',
      customer: 'Asha Rao',
      description: 'The customer cannot log in since this morning.',
      priority: 'urgent',
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: 'TCK-1002',
      status: 'open',
      priority: 'urgent',
      assignedAgent: 'Triage Agent',
      customer: 'Asha Rao',
    });

    const list = await api().get('/api/tickets').set('Cookie', cookie);
    expect(list.body.items[0].id).toBe('TCK-1002');
  });

  it('ignores fields the client is not allowed to set', async () => {
    const { cookie } = await createUser('agent');

    const res = await api().post('/api/tickets').set('Cookie', cookie).send({
      subject: 'Cannot log in',
      customer: 'Asha Rao',
      description: 'The customer cannot log in since this morning.',
      status: 'closed',
      assignedAgent: 'Dispatch Agent',
      number: 5,
    });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 'TCK-1001', status: 'open', assignedAgent: 'Triage Agent', priority: 'medium' });
  });

  it('rejects an invalid new ticket', async () => {
    const { cookie } = await createUser('agent');
    const valid = {
      subject: 'Cannot log in',
      customer: 'Asha Rao',
      description: 'The customer cannot log in since this morning.',
    };

    const noSubject = await api().post('/api/tickets').set('Cookie', cookie).send({ ...valid, subject: '' });
    const shortText = await api().post('/api/tickets').set('Cookie', cookie).send({ ...valid, description: 'short' });
    const badPriority = await api().post('/api/tickets').set('Cookie', cookie).send({ ...valid, priority: 'banana' });

    expect(noSubject.status).toBe(400);
    expect(shortText.status).toBe(400);
    expect(badPriority.status).toBe(400);
  });

  it('does not let a viewer or an anonymous user create a ticket', async () => {
    const { cookie } = await createUser('viewer');
    const body = {
      subject: 'Cannot log in',
      customer: 'Asha Rao',
      description: 'The customer cannot log in since this morning.',
    };

    expect((await api().post('/api/tickets').set('Cookie', cookie).send(body)).status).toBe(403);
    expect((await api().post('/api/tickets').send(body)).status).toBe(401);
  });
  it('requires a session', async () => {
    expect((await api().get('/api/tickets')).status).toBe(401);
  });

   it('returns dashboard counts across all tickets', async () => {
    const { cookie } = await createUser('viewer');
    await createTicket({ status: 'open', priority: 'urgent' });
    await createTicket({ status: 'pending' });
    await createTicket({ status: 'resolved' });

    const res = await api().get('/api/tickets/stats').set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ total: 3, open: 2, resolved: 1, urgentOpen: 1 });
    expect(res.body.byStatus).toEqual(
      expect.arrayContaining([
        { status: 'open', count: 1 },
        { status: 'pending', count: 1 },
        { status: 'resolved', count: 1 },
        { status: 'closed', count: 0 },
      ]),
    );
    expect(res.body.byPriority).toHaveLength(4);

    const anonymous = await api().get('/api/tickets/stats');
    expect(anonymous.status).toBe(401);
  }); 

  it('filters by creation date', async () => {
    const { cookie } = await createUser('viewer');
    await createTicket();

    const past = await api().get('/api/tickets?createdAfter=2000-01-01').set('Cookie', cookie);
    const future = await api().get('/api/tickets?createdAfter=2999-01-01').set('Cookie', cookie);

    expect(past.body.items).toHaveLength(1);
    expect(future.body.items).toHaveLength(0);
  });

  it('rejects an invalid date or an unknown agent filter', async () => {
    const { cookie } = await createUser('viewer');

    expect((await api().get('/api/tickets?createdAfter=notadate').set('Cookie', cookie)).status).toBe(400);
    expect((await api().get('/api/tickets?assignedAgent=banana').set('Cookie', cookie)).status).toBe(400);
  });

  it('lists tickets newest first with TCK ids', async () => {
    const { cookie } = await createUser('viewer');
    await createTicket({ subject: 'First' });
    await createTicket({ subject: 'Second' });

    const res = await api().get('/api/tickets').set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.items.map((t: { id: string }) => t.id)).toEqual(['TCK-1002', 'TCK-1001']);
    expect(res.body.items[0].subject).toBe('Second');
    expect(res.body).toMatchObject({ total: 2, page: 1, limit: 20, pages: 1 });
  });

  it('returns one page at a time', async () => {
    const { cookie } = await createUser('viewer');
    for (let i = 0; i < 5; i++) await createTicket({ subject: `Ticket ${i + 1}` });

    const res = await api().get('/api/tickets?page=2&limit=2').set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.items.map((t: { id: string }) => t.id)).toEqual(['TCK-1003', 'TCK-1002']);
    expect(res.body).toMatchObject({ total: 5, page: 2, limit: 2, pages: 3 });
  });

  it('rejects an invalid page or an oversized limit', async () => {
    const { cookie } = await createUser('viewer');

    expect((await api().get('/api/tickets?page=0').set('Cookie', cookie)).status).toBe(400);
    expect((await api().get('/api/tickets?limit=1000').set('Cookie', cookie)).status).toBe(400);
  });

  it('filters by status', async () => {
    const { cookie } = await createUser('viewer');
    await createTicket({ status: 'open' });
    await createTicket({ status: 'resolved' });

    const res = await api().get('/api/tickets?status=resolved').set('Cookie', cookie);

    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].status).toBe('resolved');
    expect(res.body.total).toBe(1);
  });

  it('searches by subject and by ticket id', async () => {
    const { cookie } = await createUser('viewer');
    await createTicket({ subject: 'Refund not received' });
    await createTicket({ subject: 'Login broken' });

    const bySubject = await api().get('/api/tickets?search=refund').set('Cookie', cookie);
    const byId = await api().get('/api/tickets?search=TCK-1002').set('Cookie', cookie);

    expect(bySubject.body.items).toHaveLength(1);
    expect(bySubject.body.items[0].subject).toBe('Refund not received');
    expect(byId.body.items).toHaveLength(1);
    expect(byId.body.items[0].id).toBe('TCK-1002');
  });

  it('treats search text as plain text, not as a pattern', async () => {
    const { cookie } = await createUser('viewer');
    await createTicket({ subject: 'Refund not received' });

    const res = await api().get('/api/tickets?search=.*').set('Cookie', cookie);

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(0);
  });

  it('returns one ticket, and 404 for unknown or malformed ids', async () => {
    const { cookie } = await createUser('viewer');
    await createTicket();

    expect((await api().get('/api/tickets/TCK-1001').set('Cookie', cookie)).status).toBe(200);
    expect((await api().get('/api/tickets/TCK-9999').set('Cookie', cookie)).status).toBe(404);
    expect((await api().get('/api/tickets/abc').set('Cookie', cookie)).status).toBe(404);
  });

  it('lets an agent reassign a ticket', async () => {
    const { cookie } = await createUser('agent');
    await createTicket();

    const res = await api()
      .patch('/api/tickets/TCK-1001')
      .set('Cookie', cookie)
      .send({ assignedAgent: 'Triage Agent' });

    expect(res.status).toBe(200);
    expect(res.body.assignedAgent).toBe('Triage Agent');
  });

  it('rejects invalid updates', async () => {
    const { cookie } = await createUser('agent');
    await createTicket();

    const badStatus = await api().patch('/api/tickets/TCK-1001').set('Cookie', cookie).send({ status: 'banana' });
    const empty = await api().patch('/api/tickets/TCK-1001').set('Cookie', cookie).send({});

    expect(badStatus.status).toBe(400);
    expect(empty.status).toBe(400);
  });
});