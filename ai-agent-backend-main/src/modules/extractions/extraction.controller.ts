import type { RequestHandler } from 'express';
import { HttpError } from '../../utils/http-error';
import { pageMeta, parsePagination } from '../../utils/pagination';
import { param } from '../../utils/params';
import { escapeRegex, parseSearch } from '../../utils/search';
import { detectFileType } from './extraction.file-type';
import {
  Extraction,
  formatExtractionId,
  nextExtractionNumber,
  toPublicExtraction,
} from './extraction.model';
import { deleteFile, fileExists, openFileStream, saveFile } from './extraction.storage';

// "EXT-003" -> 3. Anything else is simply "not found".
function parseExtractionNumber(raw: string) {
  const match = /^EXT-(\d+)$/i.exec(raw);
  if (!match) throw HttpError.notFound('Extraction job not found');
  return Number(match[1]);
}

// GET /extractions?page=1&limit=20&search=invoice
export const listExtractions: RequestHandler = async (req, res) => {
  const { page, limit, skip } = parsePagination(req.query);

  // Optional search by file name or job id (for example "EXT-003").
  const rawSearch = parseSearch(req.query);
  let or: ({ fileName: RegExp } | { number: number })[] | undefined;
  if (rawSearch) {
    or = [{ fileName: new RegExp(escapeRegex(rawSearch), 'i') }];
    const idMatch = /^(?:EXT-?)?(\d+)$/i.exec(rawSearch);
    if (idMatch) or.push({ number: Number(idMatch[1]) });
  }
  const filter = or ? { $or: or } : {};

  const [docs, total] = await Promise.all([
    Extraction.find(filter).sort({ createdAt: -1, number: -1 }).skip(skip).limit(limit),
    Extraction.countDocuments(filter),
  ]);

  res.json({ items: docs.map(toPublicExtraction), ...pageMeta(total, page, limit) });
};

export const getExtraction: RequestHandler = async (req, res) => {
  const doc = await Extraction.findOne({ number: parseExtractionNumber(param(req, 'id')) });
  if (!doc) throw HttpError.notFound('Extraction job not found');
  res.json(toPublicExtraction(doc));
};

// POST /extractions (multipart, field "file"). Stores the file, then queues the job.
export const createExtraction: RequestHandler = async (req, res) => {
  const file = req.file;
  if (!file) throw HttpError.badRequest('No file uploaded');

  // Trust the file's real content, not the name or the type the browser claimed.
  const detected = detectFileType(file.buffer);
  if (!detected) throw HttpError.badRequest('The file is not a valid PDF, PNG or JPG');

  // The name is whatever the client sent, so it may be empty. The schema
  // needs a name, so a missing one falls back to a generic one.
  const fileName = file.originalname.slice(0, 255) || 'document';
  const fileId = await saveFile(file.buffer, fileName, detected);

  try {
    const doc = await Extraction.create({
      number: await nextExtractionNumber(),
      fileName,
      fileSize: file.size,
      mimeType: detected,
      fileId,
      createdBy: req.user?.id,
    });
    req.log.info(
      { job: formatExtractionId(doc.number), bytes: file.size, by: req.user?.id },
      'Extraction job created',
    );
    res.status(201).json(toPublicExtraction(doc));
  } catch (err) {
    // Do not leave an orphaned file behind if the job could not be saved.
    await deleteFile(fileId).catch(() => undefined);
    throw err;
  }
};

// GET /extractions/:id/file: the original document, always as a download.
export const downloadExtractionFile: RequestHandler = async (req, res) => {
  const doc = await Extraction.findOne({ number: parseExtractionNumber(param(req, 'id')) });
  if (!doc?.fileId || !(await fileExists(doc.fileId))) throw HttpError.notFound('File not found');

  res.setHeader('Content-Type', doc.mimeType);
  res.setHeader('Content-Disposition', `attachment; filename*=UTF-8''${encodeURIComponent(doc.fileName)}`);
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const stream = openFileStream(doc.fileId);
  // The client can walk away mid-download. Without this the file keeps being
  // pulled out of the database for nobody.
  res.on('close', () => stream.destroy());
  stream.on('error', (err) => {
    req.log.error({ err }, 'Streaming the stored file failed');
    res.destroy();
  });
  stream.pipe(res);
};