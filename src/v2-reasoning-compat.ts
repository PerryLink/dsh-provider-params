const REASONING_UNSUPPORTED_KEYS = new Set(['temperature', 'top_p', 'presence_penalty', 'frequency_penalty']);

/**
 * Strips sampling parameters unsupported by reasoning models while emitting
 * explicit user-visible warnings (never silent parameter drops).
 */
export function normalizeProviderReasoningParams(
  model: string,
  params: Record<string, unknown>,
): { sanitized: Record<string, unknown>; warnings: string[] } {
  const isReasoning = /(?:reasoner|r1|o1|o3|thinking)/i.test(model);
  if (!isReasoning) {
    return { sanitized: { ...params }, warnings: [] };
  }
  const sanitized: Record<string, unknown> = {};
  const warnings: string[] = [];
  for (const [k, v] of Object.entries(params)) {
    if (REASONING_UNSUPPORTED_KEYS.has(k)) {
      warnings.push(`Dropped unsupported reasoning parameter "${k}" for model "${model}"`);
    } else {
      sanitized[k] = v;
    }
  }
  return { sanitized, warnings };
}
