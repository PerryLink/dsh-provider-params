# Provider params — Cross-Vendor LLM Parameter Mapping & Deterministic JSON Repair

**One-liner**: Translate 13 canonical request fields across 11 LLM vendors and deterministically repair broken JSON tool output with full edit auditability — pure in-memory read-only (`R0`) with zero runtime dependencies.

> Note: This standalone repository is in merge-consolidation mode; future feature work continues in `PerryLink/dsh-param-repair`.

![Real tool card rendered in the DeepSeek Harness Web UI](assets/dsh-provider-params-tool-card-2026-12-13.png)

## When to Use It

- **Pre-migration parameter audits**: Translate OpenAI `temperature`, `top_p`, `max_tokens`, and `stop` payloads into Anthropic, Gemini, DeepSeek, or Qwen formats with explicit `mapped`, `dropped`, `added`, `adjusted`, and `unknown` buckets.
- **Deterministic broken JSON repair**: Fix raw newlines, trailing commas, truncated containers, and missing required fields in bounded steps with a complete action log — zero LLM calls and zero fabricated values.
- **Cross-vendor semantic diffs**: Compare any two of the 11 supported vendors row by row across all 13 canonical fields.

## Registered Tools

| Tool | Risk | Purpose |
| --- | --- | --- |
| `params_map` | R0 | Map request parameters between any two of 11 vendors with full diff buckets |
| `params_compare` | R0 | Output a 13-row semantic diff between two vendors |
| `params_vendors` | R0 | Inspect the 11-vendor × 13-field support matrix and documented bounds |
| `json_repair` | R0 | Deterministically repair malformed JSON (`escapeRepair` → `trailingComma` → `truncationClosure` → `fieldCompletion`) |

## First-Run Prompt

> Use the bundled sample to map these OpenAI `temperature`/`top_p`/`max_tokens`/`stop` params to Anthropic format with `params_map`, then fix the broken JSON with `json_repair`.

## Security & Configuration

- **Pure in-memory (`R0`)**: Zero disk I/O, zero network calls, zero external model calls.
- **No fabricated values**: Missing target-required fields are reported in `added` only; `fieldCompletion` writes `null` placeholders only on existing objects.
- **Zero plugin config**: No Schemastery profile keys required; all options are passed per tool call (see `docs/configuration.md`).
