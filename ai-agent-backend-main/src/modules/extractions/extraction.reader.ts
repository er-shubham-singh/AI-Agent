import { extractText, getDocumentProxy } from 'unpdf';

/** An error whose message is safe to show to the user. */
export class DocumentReadError extends Error {}

const MAX_PAGES = 30;
// Keeps the request small enough for the free model plans.
export const MAX_TEXT_CHARS = 12_000;

const UNREADABLE = 'Could not read this PDF. The file may be corrupted or password-protected.';

export async function readPdfText(data: Buffer): Promise<string> {
  let pdf: Awaited<ReturnType<typeof getDocumentProxy>>;
  try {
    pdf = await getDocumentProxy(new Uint8Array(data));
  } catch {
    throw new DocumentReadError(UNREADABLE);
  }

  if (pdf.numPages > MAX_PAGES) {
    throw new DocumentReadError(`This PDF has ${pdf.numPages} pages. The limit is ${MAX_PAGES}.`);
  }

  let text: string;
  try {
    ({ text } = await extractText(pdf, { mergePages: true }));
  } catch {
    throw new DocumentReadError(UNREADABLE);
  }

  const clean = text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (clean.length < 20) {
    throw new DocumentReadError(
      'This PDF has no readable text. It may be a scan. Scanned documents are not supported yet.',
    );
  }
  return clean.slice(0, MAX_TEXT_CHARS);
}