import { describe, expect, it } from 'vitest';
import { parseAgentReply } from './agent.runner';

describe('parseAgentReply', () => {
  it('reads a normal reply', () => {
    const result = parseAgentReply(
      JSON.stringify({ result: 'Billing issue.', reasoning: 'The ticket mentions a refund.' }),
      false,
    );

    expect(result.result).toBe('Billing issue.');
    expect(result.reasoning).toBe('The ticket mentions a refund.');
    expect(result.action).toBeUndefined();
  });

  it('reads the structured action of an approval step', () => {
    const result = parseAgentReply(
      JSON.stringify({
        result: 'A refund is due.',
        reasoning: 'The customer paid 1299.',
        proposedAction: 'Refund 1299 INR.',
        action: { kind: 'refund', amount: 1299, currency: 'INR', reason: 'Cancelled booking' },
      }),
      true,
    );

    expect(result.action).toEqual({
      kind: 'refund',
      amount: 1299,
      currency: 'INR',
      reason: 'Cancelled booking',
    });
  });

  it('accepts a reply that proposes no action on an approval step', () => {
    // The agent worked out that no refund is warranted, and left the action out.
    const result = parseAgentReply(
      JSON.stringify({
        result: 'No refund requested.',
        reasoning: 'The issue is a delivery address, not a payment.',
      }),
      true,
    );

    expect(result.result).toBe('No refund requested.');
    expect(result.action).toBeUndefined();
  });

  it('accepts an explicit null action on an approval step', () => {
    const result = parseAgentReply(
      JSON.stringify({ result: 'Nothing to do.', reasoning: 'No change.', action: null }),
      true,
    );

    expect(result.action).toBeUndefined();
  });

  it('rejects a proposed action that is not well formed', () => {
    expect(() =>
      parseAgentReply(
        JSON.stringify({
          result: 'Refund 1299.',
          reasoning: 'The customer paid.',
          action: { kind: 'refund', amount: 'not a number', currency: 'INR', reason: 'x' },
        }),
        true,
      ),
    ).toThrow();
  });

  it('ignores a malformed action when the step does not need one', () => {
    const result = parseAgentReply(
      JSON.stringify({ result: 'Classified.', reasoning: 'Topic.', action: { kind: 'nonsense' } }),
      false,
    );

    expect(result.result).toBe('Classified.');
  });

  it('reads a reply that is wrapped in a code fence', () => {
    const result = parseAgentReply(
      '```json\n{"result":"Fenced.","reasoning":"Still fine."}\n```',
      false,
    );

    expect(result.result).toBe('Fenced.');
  });

  it('reads a reply that has prose around the JSON', () => {
    const result = parseAgentReply(
      'Here is the result:\n{"result":"Prose.","reasoning":"Still fine."}\nHope that helps!',
      false,
    );

    expect(result.result).toBe('Prose.');
  });

  it('rejects a reply that is not JSON at all', () => {
    expect(() => parseAgentReply('I could not read this document.', false)).toThrow();
  });
});
