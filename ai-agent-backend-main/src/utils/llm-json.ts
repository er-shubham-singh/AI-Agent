/**
 * Reads the JSON out of a model reply.
 *
 * Models usually answer with plain JSON, but some wrap it in a Markdown code
 * fence or add a sentence before and after it. Those replies still carry
 * usable JSON, so it is looked for instead of giving up on the whole answer.
 */
export function parseModelJson(raw: string): unknown {
  const text = raw.trim();
  if (!text) throw new Error('The model returned an empty reply');

  try {
    return JSON.parse(text);
  } catch {
    // Not plain JSON. Keep looking.
  }

  const fenced = /```(?:json)?\s*([\s\S]*?)```/i.exec(text);
  if (fenced) {
    try {
      return JSON.parse(fenced[1].trim());
    } catch {
      // Not JSON either. Keep looking.
    }
  }

  // A reply with prose around the object: take everything from the first
  // brace to the last one.
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start !== -1 && end > start) {
    try {
      return JSON.parse(text.slice(start, end + 1));
    } catch {
      // Fall through to the error below.
    }
  }

  throw new Error('The model reply did not contain JSON');
}
