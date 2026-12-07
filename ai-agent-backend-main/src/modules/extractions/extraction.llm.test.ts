import { describe, expect, it } from 'vitest';
import { parseModelOutput } from './extraction.llm';

describe('parseModelOutput', () => {
  it('reads a normal reply', () => {
    const out = parseModelOutput(
      JSON.stringify({
        documentType: 'invoice',
        fields: [{ field: 'Total', value: '₹44,840.00', confidence: 0.92 }],
      }),
    );
    expect(out).toEqual({
      documentType: 'invoice',
      fields: [{ field: 'Total', value: '₹44,840.00', confidence: 0.92 }],
    });
  });

  it('accepts numbers as values and percentages as confidence', () => {
    const out = parseModelOutput(
      JSON.stringify({ fields: [{ field: 'Quantity', value: 12, confidence: 95 }] }),
    );
    expect(out.fields).toEqual([{ field: 'Quantity', value: '12', confidence: 0.95 }]);
  });

  it('uses a neutral confidence when the model sends nothing usable', () => {
    const out = parseModelOutput(JSON.stringify({ fields: [{ field: 'Vendor', value: 'Acme' }] }));
    expect(out.fields[0].confidence).toBe(0.5);
  });

  it('drops empty values and repeated fields, and caps long values', () => {
    const out = parseModelOutput(
      JSON.stringify({
        fields: [
          { field: 'Vendor', value: 'Acme', confidence: 0.9 },
          { field: 'vendor', value: 'Other', confidence: 0.9 },
          { field: 'Buyer', value: null, confidence: 0.9 },
          { field: 'Notes', value: 'x'.repeat(900), confidence: 0.9 },
        ],
      }),
    );
    expect(out.fields.map((f) => f.field)).toEqual(['Vendor', 'Notes']);
    expect(out.fields[1].value).toHaveLength(500);
  });

  it('refuses a reply that is not the expected shape', () => {
    expect(() => parseModelOutput('not json')).toThrow();
    expect(() => parseModelOutput(JSON.stringify({ fields: 'none' }))).toThrow();
    expect(() => parseModelOutput(JSON.stringify({ result: 'done' }))).toThrow();
  });

  it('keeps the good fields when one field is unusable', () => {
    const out = parseModelOutput(
      JSON.stringify({
        fields: [
          { field: 'Total', value: '100', confidence: 0.9 },
          { field: 'Broken', value: { nested: true }, confidence: 0.9 },
          { field: 'Vendor', value: 'Acme', confidence: 0.8 },
        ],
      }),
    );

    expect(out.fields.map((f) => f.field)).toEqual(['Total', 'Vendor']);
  });

  it('reads a boolean value as text', () => {
    const out = parseModelOutput(
      JSON.stringify({ fields: [{ field: 'Paid', value: true, confidence: 0.9 }] }),
    );

    expect(out.fields).toEqual([{ field: 'Paid', value: 'true', confidence: 0.9 }]);
  });

  it('reads a confidence that arrives as a string', () => {
    const out = parseModelOutput(
      JSON.stringify({ fields: [{ field: 'Total', value: '100', confidence: '0.9' }] }),
    );

    expect(out.fields[0].confidence).toBe(0.9);
  });

  it('reads a document type that arrives as a number', () => {
    const out = parseModelOutput(JSON.stringify({ documentType: 42, fields: [] }));

    expect(out.documentType).toBe('42');
  });

  it('reads a reply that is wrapped in a code fence', () => {
    const out = parseModelOutput(
      '```json\n{"documentType":"invoice","fields":[{"field":"Total","value":"100","confidence":0.9}]}\n```',
    );

    expect(out.fields).toHaveLength(1);
    expect(out.documentType).toBe('invoice');
  });

  it('reads a reply that has prose around the JSON', () => {
    const out = parseModelOutput(
      'Here is the result:\n{"documentType":"invoice","fields":[{"field":"Total","value":"100","confidence":0.9}]}\nHope that helps!',
    );

    expect(out.fields).toHaveLength(1);
    expect(out.documentType).toBe('invoice');
  });
});