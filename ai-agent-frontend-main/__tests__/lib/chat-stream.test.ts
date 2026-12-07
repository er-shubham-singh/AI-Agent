import { afterEach, describe, expect, it, vi } from 'vitest';

import { streamChatMessage } from '@/lib/chat-stream';

function streamOf(chunks: string[]) {
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
}

function fakeResponse(
  body: string[] | null,
  init: { ok?: boolean; status?: number; payload?: unknown } = {},
) {
  return {
    ok: init.ok ?? true,
    status: init.status ?? 200,
    json: async () => init.payload ?? {},
    body: body === null ? null : streamOf(body),
  } as unknown as Response;
}

describe('streamChatMessage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('reads the answer out of the server-sent events', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      fakeResponse([
        'data: {"type":"user_message","message":{"id":"m1","role":"user","content":"Hi","createdAt":"2026-01-01T00:00:00.000Z"}}\n\n',
        'data: {"type":"delta","text":"Hello"}\n\n',
        'data: {"type":"delta","text":" there"}\n\n',
        'data: {"type":"tool","name":"list_tickets"}\n\n',
        'data: {"type":"done","message":{"id":"m2","role":"assistant","content":"Hello there","createdAt":"2026-01-01T00:00:01.000Z"},"conversation":{"id":"CHT-1001","title":"Hi","createdAt":"2026-01-01T00:00:00.000Z","updatedAt":"2026-01-01T00:00:01.000Z"}}\n\n',
      ]),
    );
    vi.stubGlobal('fetch', fetchMock);

    const deltas: string[] = [];
    const tools: string[] = [];
    let doneId: string | undefined;

    await streamChatMessage('CHT-1001', 'Hi', {
      onDelta: (text) => deltas.push(text),
      onTool: (name) => tools.push(name),
      onDone: (message) => {
        doneId = message.id;
      },
    });

    expect(deltas).toEqual(['Hello', ' there']);
    expect(tools).toEqual(['list_tickets']);
    expect(doneId).toBe('m2');
  });

  it('handles an event that arrives in two pieces', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(fakeResponse(['data: {"type":"delta","te', 'xt":"Split"}\n\n'])),
    );

    const deltas: string[] = [];
    await streamChatMessage('CHT-1001', 'Hi', { onDelta: (text) => deltas.push(text) });

    expect(deltas).toEqual(['Split']);
  });

  it('skips a broken event instead of stopping', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        fakeResponse(['data: not json\n\n', 'data: {"type":"delta","text":"Fine"}\n\n']),
      ),
    );

    const deltas: string[] = [];
    await streamChatMessage('CHT-1001', 'Hi', { onDelta: (text) => deltas.push(text) });

    expect(deltas).toEqual(['Fine']);
  });

  it('sends the message with the session cookie', async () => {
    const fetchMock = vi.fn().mockResolvedValue(fakeResponse([]));
    vi.stubGlobal('fetch', fetchMock);

    await streamChatMessage('CHT-1001', 'How many tickets are open?', { onDelta: () => {} });

    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/api/chat/conversations/CHT-1001/messages');
    expect(init.method).toBe('POST');
    expect(init.credentials).toBe('include');
    expect(JSON.parse(init.body as string)).toEqual({ message: 'How many tickets are open?' });
  });

  it("uses the server's message when the request fails", async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        fakeResponse(null, { ok: false, status: 400, payload: { message: 'Type a message first' } }),
      ),
    );

    await expect(streamChatMessage('CHT-1001', '', { onDelta: () => {} })).rejects.toThrow(
      'Type a message first',
    );
  });
});
