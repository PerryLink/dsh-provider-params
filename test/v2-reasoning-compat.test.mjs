import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeProviderReasoningParams } from '../lib/v2-reasoning-compat.js';

test('normalizeProviderReasoningParams strips temperature for reasoning models with explicit warning', () => {
  const res = normalizeProviderReasoningParams('deepseek-reasoner', { temperature: 0.7, max_tokens: 4096 });
  assert.equal(res.sanitized.temperature, undefined);
  assert.equal(res.sanitized.max_tokens, 4096);
  assert.equal(res.warnings.length, 1);
});
