import { describe, expect, it } from 'vitest';

import { api, createTicket, createUser } from '../../test/helpers';
import { buildAppContext } from './chat.context';
import { ChatConversation, ChatMessage } from './chat.model';
import { runChatTool } from './chat.tools';

describe('chat conversations', () => {
  it('creates a conversation with the next id', async () => {
    const { cookie } = await createUser('agent');

    const res = await api().post('/api/chat/conversations').set('Cookie', cookie).send({});

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 'CHT-1001', title: 'New chat' });
  });

  it('needs a session', async () => {
    expect((await api().get('/api/chat/conversations')).status).toBe(401);
    expect((await api().post('/api/chat/conversations').send({})).status).toBe(401);
  });

  it('only lists the conversations of the person asking', async () => {
    const mine = await createUser('agent', 'mine@test.dev');
    const other = await createUser('agent', 'other@test.dev');

    await api().post('/api/chat/conversations').set('Cookie', mine.cookie).send({ title: 'My chat' });
    await api().post('/api/chat/conversations').set('Cookie', other.cookie).send({ title: 'Their chat' });

    const res = await api().get('/api/chat/conversations').set('Cookie', mine.cookie);

    expect(res.status).toBe(200);
    expect(res.body.items).toHaveLength(1);
    expect(res.body.items[0].title).toBe('My chat');
  });

  it('does not let one person open another person\'s conversation', async () => {
    const mine = await createUser('agent', 'mine@test.dev');
    const other = await createUser('agent', 'other@test.dev');

    const created = await api()
      .post('/api/chat/conversations')
      .set('Cookie', mine.cookie)
      .send({ title: 'Private' });

    const res = await api()
      .get(`/api/chat/conversations/${created.body.id}`)
      .set('Cookie', other.cookie);

    expect(res.status).toBe(404);
  });

  it('renames and deletes a conversation', async () => {
    const { cookie } = await createUser('agent');

    const created = await api().post('/api/chat/conversations').set('Cookie', cookie).send({});
    const id = created.body.id;

    const renamed = await api()
      .patch(`/api/chat/conversations/${id}`)
      .set('Cookie', cookie)
      .send({ title: 'Refund questions' });
    expect(renamed.status).toBe(200);
    expect(renamed.body.title).toBe('Refund questions');

    const emptyTitle = await api()
      .patch(`/api/chat/conversations/${id}`)
      .set('Cookie', cookie)
      .send({ title: '' });
    expect(emptyTitle.status).toBe(400);

    expect((await api().delete(`/api/chat/conversations/${id}`).set('Cookie', cookie)).status).toBe(204);

    const messages = await ChatMessage.countDocuments();
    expect(messages).toBe(0);
    expect(await ChatConversation.countDocuments()).toBe(0);
  });
});

describe('chat messages', () => {
  it('stores the message and answers with a notice when no model is configured', async () => {
    const { cookie } = await createUser('agent');

    const created = await api().post('/api/chat/conversations').set('Cookie', cookie).send({});
    const res = await api()
      .post(`/api/chat/conversations/${created.body.id}/messages`)
      .set('Cookie', cookie)
      .send({ message: 'How many tickets are open?' });

    expect(res.status).toBe(200);
    expect(res.body.userMessage.role).toBe('user');
    expect(res.body.message.role).toBe('assistant');
    expect(res.body.message.content).toContain('not configured');
  });

  it('names the conversation after the first message', async () => {
    const { cookie } = await createUser('agent');

    const created = await api().post('/api/chat/conversations').set('Cookie', cookie).send({});
    const res = await api()
      .post(`/api/chat/conversations/${created.body.id}/messages`)
      .set('Cookie', cookie)
      .send({ message: 'Which refunds are waiting?' });

    expect(res.body.conversation.title).toBe('Which refunds are waiting?');
  });

  it('rejects an empty message', async () => {
    const { cookie } = await createUser('agent');
    const created = await api().post('/api/chat/conversations').set('Cookie', cookie).send({});

    const res = await api()
      .post(`/api/chat/conversations/${created.body.id}/messages`)
      .set('Cookie', cookie)
      .send({ message: '   ' });

    expect(res.status).toBe(400);
  });

  it('streams the answer back as server-sent events', async () => {
    const { cookie } = await createUser('agent');
    const created = await api().post('/api/chat/conversations').set('Cookie', cookie).send({});

    const res = await api()
      .post(`/api/chat/conversations/${created.body.id}/messages`)
      .set('Cookie', cookie)
      .set('Accept', 'text/event-stream')
      .send({ message: 'Hello there' });

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/event-stream');
    expect(res.text).toContain('"type":"user_message"');
    expect(res.text).toContain('"type":"done"');
  });

  it('keeps the earlier turns as the context of the next answer', async () => {
    const { cookie } = await createUser('agent');
    const created = await api().post('/api/chat/conversations').set('Cookie', cookie).send({});

    await api()
      .post(`/api/chat/conversations/${created.body.id}/messages`)
      .set('Cookie', cookie)
      .send({ message: 'First question' });
    await api()
      .post(`/api/chat/conversations/${created.body.id}/messages`)
      .set('Cookie', cookie)
      .send({ message: 'Second question' });

    const conversation = await ChatConversation.findOne({ number: 1001 });
    expect(conversation).not.toBeNull();

    const messages = await ChatMessage.find({
      conversationId: conversation!._id,
    }).sort({ createdAt: 1 });

    expect(messages.map((m) => m.role)).toEqual(['user', 'assistant', 'user', 'assistant']);
  });
});

describe('chat tools', () => {
  it('reads the live tickets', async () => {
    await createTicket({ subject: 'Refund not received' });

    const result = JSON.parse(await runChatTool('list_tickets', '{"limit": 5}'));

    expect(result.count).toBe(1);
    expect(result.tickets[0].id).toBe('TCK-1001');
    expect(result.tickets[0].subject).toBe('Refund not received');
  });

  it('reads one ticket by its id', async () => {
    await createTicket({ subject: 'Cannot log in', customer: 'Asha Rao' });

    const result = JSON.parse(await runChatTool('get_ticket', '{"id": "TCK-1001"}'));

    expect(result.ticket.subject).toBe('Cannot log in');
    expect(result.ticket.customer).toBe('Asha Rao');
  });

  it('reports a missing ticket instead of inventing one', async () => {
    const result = JSON.parse(await runChatTool('get_ticket', '{"id": "TCK-9999"}'));

    expect(result.ticket).toBeNull();
    expect(result.error).toContain('no ticket');
  });

  it('counts the workspace for the overview', async () => {
    await createTicket();

    const result = JSON.parse(await runChatTool('get_overview', '{}'));

    expect(result.tickets.total).toBe(1);
    expect(result.tickets.byStatus.open).toBe(1);
  });

  it('answers with an error for an unknown tool', async () => {
    const result = JSON.parse(await runChatTool('drop_everything', '{}'));

    expect(result.error).toContain('no tool called');
  });
});

describe('chat context', () => {
  it('counts the workspace even when the question is not about it', async () => {
    await createTicket();

    const context = await buildAppContext('Hello');

    expect(context).toContain('Tickets: 1 total');
    expect(context).not.toContain('Recent tickets:');
  });

  it('lists the recent tickets when the question is about the workspace', async () => {
    await createTicket({ subject: 'Refund not received' });

    const context = await buildAppContext('Which tickets are open?');

    expect(context).toContain('Recent tickets:');
    expect(context).toContain('Refund not received');
  });
});
