import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api, createUser } from '../../test/helpers';
import { Extraction } from './extraction.model';
import { processNextExtraction, requeueInterruptedExtractions } from './extraction.processor';

// The real model and the real PDF reader are replaced, so these tests need no key and no real PDF.
vi.mock('./extraction.llm', () => ({
  extractionLlmEnabled: true,
  extractFieldsFromText: vi.fn(),
}));
vi.mock('./extraction.reader', () => {
  class DocumentReadError extends Error {}
  return { DocumentReadError, readPdfText: vi.fn(), MAX_TEXT_CHARS: 12_000 };
});

import { extractFieldsFromText } from './extraction.llm';
import { DocumentReadError, readPdfText } from './extraction.reader';

const PDF = Buffer.from('%PDF-1.4\n% a test document\n');
const PNG = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.from('rest of the image'),
]);

const upload = (cookie: string, data: Buffer, filename: string, contentType: string) =>
  api().post('/api/extractions').set('Cookie', cookie).attach('file', data, { filename, contentType });

// Lets supertest hand back the raw bytes of a download.
function binary(res: unknown, cb: (err: Error | null, body: Buffer) => void) {
  const stream = res as NodeJS.ReadableStream;
  const chunks: Buffer[] = [];
  stream.on('data', (chunk: Buffer) => chunks.push(chunk));
  stream.on('end', () => cb(null, Buffer.concat(chunks)));
}

beforeEach(() => {
  vi.mocked(readPdfText).mockReset();
  vi.mocked(extractFieldsFromText).mockReset();
});

describe('uploading', () => {
  it('rejects a file whose content is not what it claims to be', async () => {
    const { cookie } = await createUser('agent');

    const res = await upload(cookie, Buffer.from('hello world'), 'fake.pdf', 'application/pdf');

    expect(res.status).toBe(400);
    expect(await Extraction.countDocuments()).toBe(0);
  });

  it('accepts a document the client reports as an unknown type', async () => {
    // The Android document picker reports many PDFs as "application/octet-stream",
    // so the declared type cannot be trusted. The content is what counts.
    const { cookie } = await createUser('agent');

    const res = await upload(cookie, PDF, 'invoice.pdf', 'application/octet-stream');

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ id: 'EXT-001', hasFile: true });
  });

  it('does not let a viewer upload', async () => {
    const { cookie } = await createUser('viewer');

    const res = await upload(cookie, PDF, 'invoice.pdf', 'application/pdf');

    expect(res.status).toBe(403);
  });
});

describe('processing', () => {
  it('stores the upload, reads it and saves the extracted fields', async () => {
    vi.mocked(readPdfText).mockResolvedValue('Invoice INV-1 total 100');
    vi.mocked(extractFieldsFromText).mockResolvedValue({
      documentType: 'invoice',
      fields: [{ field: 'Total', value: '100', confidence: 0.9 }],
    });
    const { cookie } = await createUser('agent');

    const created = await upload(cookie, PDF, 'invoice.pdf', 'application/pdf');
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ id: 'EXT-001', status: 'queued', hasFile: true });

    expect(await processNextExtraction()).toBe(true);

    const job = await api().get('/api/extractions/EXT-001').set('Cookie', cookie);
    expect(job.body).toMatchObject({
      status: 'completed',
      documentType: 'invoice',
      fields: [{ field: 'Total', value: '100', confidence: 0.9 }],
    });
    expect(await processNextExtraction()).toBe(false); // the queue is empty now
  });

  it('fails with a readable reason when the PDF has no text', async () => {
    vi.mocked(readPdfText).mockRejectedValue(
      new DocumentReadError('This PDF has no readable text. It may be a scan.'),
    );
    const { cookie } = await createUser('agent');
    await upload(cookie, PDF, 'scan.pdf', 'application/pdf');

    await processNextExtraction();

    const job = await api().get('/api/extractions/EXT-001').set('Cookie', cookie);
    expect(job.body.status).toBe('failed');
    expect(job.body.error).toBe('This PDF has no readable text. It may be a scan.');
  });

  it('hides unexpected errors behind a generic message', async () => {
    vi.mocked(readPdfText).mockResolvedValue('Invoice INV-1 total 100');
    vi.mocked(extractFieldsFromText).mockRejectedValue(new Error('401 invalid api key sk-secret-123'));
    const { cookie } = await createUser('agent');
    await upload(cookie, PDF, 'invoice.pdf', 'application/pdf');

    await processNextExtraction();

    const job = await api().get('/api/extractions/EXT-001').set('Cookie', cookie);
    expect(job.body.status).toBe('failed');
    expect(job.body.error).toBe('The document could not be processed. Please try again later.');
    expect(JSON.stringify(job.body)).not.toContain('sk-secret');
  });

  it('says clearly that images are not read yet', async () => {
    const { cookie } = await createUser('agent');
    await upload(cookie, PNG, 'photo.png', 'image/png');

    await processNextExtraction();

    const job = await api().get('/api/extractions/EXT-001').set('Cookie', cookie);
    expect(job.body.status).toBe('failed');
    expect(job.body.error).toContain('not supported yet');
  });

  it('gives up on a job that has been interrupted too many times', async () => {
    const { cookie } = await createUser('agent');
    await Extraction.create({
      number: 1,
      fileName: 'loop.pdf',
      fileSize: 10,
      mimeType: 'application/pdf',
      status: 'queued',
      attempts: 3,
    });

    await processNextExtraction();

    const job = await api().get('/api/extractions/EXT-001').set('Cookie', cookie);
    expect(job.body.status).toBe('failed');
    expect(job.body.error).toContain('several attempts');
  });

  it('puts jobs cut off by a restart back in the queue', async () => {
    await Extraction.create({
      number: 1,
      fileName: 'a.pdf',
      fileSize: 10,
      mimeType: 'application/pdf',
      status: 'processing',
      processingStartedAt: new Date(),
    });

    expect(await requeueInterruptedExtractions()).toBe(1);

    expect((await Extraction.findOne({ number: 1 }))?.status).toBe('queued');
  });
});

describe('downloading the original', () => {
  it('returns the same bytes, as an attachment, to any signed-in user', async () => {
    const agent = await createUser('agent');
    const viewer = await createUser('viewer');
    await upload(agent.cookie, PDF, 'invoice.pdf', 'application/pdf');

    const res = await api().get('/api/extractions/EXT-001/file').set('Cookie', viewer.cookie).buffer(true).parse(binary);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('application/pdf');
    expect(res.headers['content-disposition']).toContain('attachment');
    expect(Buffer.from(res.body).equals(PDF)).toBe(true);
  });

  it('requires a session, and returns 404 when there is no stored file', async () => {
    const { cookie } = await createUser('viewer');
    await Extraction.create({
      number: 1,
      fileName: 'old.pdf',
      fileSize: 10,
      mimeType: 'application/pdf',
      status: 'completed',
    });

    expect((await api().get('/api/extractions/EXT-001/file')).status).toBe(401);
    expect((await api().get('/api/extractions/EXT-001/file').set('Cookie', cookie)).status).toBe(404);
    expect((await api().get('/api/extractions/EXT-999/file').set('Cookie', cookie)).status).toBe(404);
  });
});