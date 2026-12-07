import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import type { ExtractedField } from '@/types/extraction';

/**
 * Writes a text file to the cache folder and hands it to the system share
 * sheet, so the user can put it in Files, Drive, a mail, or anywhere else.
 *
 * The web version did the same thing with a Blob and a synthetic <a> element.
 */
export async function shareTextFile(
  filename: string,
  content: string,
  mime: string,
): Promise<void> {
  const directory = new Directory(Paths.cache, 'exports');
  if (!directory.exists) directory.create({ intermediates: true });

  const file = new File(directory, filename);
  if (file.exists) file.delete();
  await file.write(content);

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, { mimeType: mime, UTI: mime });
  }
}

const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`;

export function fieldsToCsv(fields: ExtractedField[]) {
  const rows = fields.map((f) => [f.field, f.value, f.confidence.toFixed(2)].map(csvCell).join(','));
  return ['Field,Value,Confidence', ...rows].join('\r\n');
}

export function fieldsToJson(fields: ExtractedField[]) {
  return JSON.stringify(fields, null, 2);
}
