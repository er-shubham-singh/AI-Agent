import { describe, expect, it } from 'vitest';
import { api } from '../../test/helpers';
import { ContactMessage } from './contact.model';

const validMessage = {
  name: 'Jane Doe',
  email: 'Jane@Example.com',
  subject: 'Question about my order',
  message: 'When will my order arrive?',
};

describe('contact', () => {
  it('stores a contact message', async () => {
    const res = await api().post('/api/contact').send(validMessage);

    expect(res.status).toBe(201);
    expect(res.body.ok).toBe(true);

    const stored = await ContactMessage.findOne({ email: 'jane@example.com' });
    expect(stored?.name).toBe('Jane Doe');
    expect(stored?.status).toBe('new');
  });

  it('rejects invalid messages', async () => {
    const res = await api().post('/api/contact').send({ name: 'Jane', email: 'not-an-email' });

    expect(res.status).toBe(400);
    expect(await ContactMessage.countDocuments()).toBe(0);
  });

  it('pretends to succeed when the spam trap field is filled in', async () => {
    const res = await api().post('/api/contact').send({ ...validMessage, website: 'http://spam.example' });

    expect(res.status).toBe(201);
    expect(await ContactMessage.countDocuments()).toBe(0);
  });
});
