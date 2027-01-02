# dsh-provider-params

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Cross-vendor LLM parameter mapping and deterministic JSON repair for DeepSeek Harness — maps 13 canonical fields across 11 vendors and repairs broken JSON tool output with full edit auditability.**

> **Merge Status**: Vendor parameter repair logic is scheduled to merge into [`dsh-param-repair`](https://github.com/PerryLink/dsh-param-repair); this standalone repository is closed to new features.

![dsh-provider-params real tool card rendered in the DeepSeek Harness Web UI](docs/assets/dsh-provider-params-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Local read-only (R0)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **2,688** (2026-11-02 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-provider-params); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-provider-params` maintains a 11-vendor × 13-canonical-field mapping table covering OpenAI, Claude, Gemini, ERNIE, Qwen, DeepSeek, Mistral, Cohere, xAI, Groq, and Azure OpenAI. It translates request parameters from source wire names to target wire names while explicitly reporting `mapped`, `dropped`, `added`, `adjusted`, and `unknown` fields.

It also provides `json_repair` to deterministically fix raw newlines, trailing commas, truncated containers, and missing required fields in tool output without invoking a model or fabricating business values.

## Quick Start

Install the plugin into your DeepSeek Harness profile:

```bash
dsh plugin --profile <profile> add dsh-provider-params
```

Verify registration and run the bundled sample (OpenAI → Anthropic mapping + broken JSON repair):

```bash
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-provider-params
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-provider-params
node samples/quickstart/run.mjs
```

**First-run chat prompt:** *"Use the bundled sample to map these OpenAI `temperature`/`top_p`/`max_tokens`/`stop` params to Anthropic format with `params_map`, then fix the broken JSON with `json_repair`."*

## Core Capabilities

- **Cross-vendor parameter mapping (`params_map`)**: Accepts source wire names or canonical names (including nested or dotted Google `generationConfig`) and outputs `mapped`, `dropped`, `added` (no invented values), `adjusted` (documented clamps only, such as ERNIE and Anthropic `temperature`), and `unknown`.
- **13-row semantic diff (`params_compare`)**: Compares any two vendors across all 13 fields as `same`, `renamed`, `removed`, `added`, or `absent`.
- **Vendor catalog (`params_vendors`)**: Lists all 11 vendors and their 13 fields with support flags, required flags, ranges, and notes.
- **Deterministic 4-strategy JSON repair (`json_repair`)**: Runs `escapeRepair`, `trailingComma`, `truncationClosure`, and `fieldCompletion` in fixed order (`1`–`64` bounded steps) with optional subset JSON Schema validation and full `actions` audit logs.
- **Pure in-memory read-only (`R0`)**: Zero network calls, zero file writes, and zero LLM calls.

## How It Works

![dsh-provider-params mapping and JSON repair flow](docs/assets/dsh-provider-params-flow-v5-light.svg)

1. **Mapping Gates**: Checks alias conflicts (`E_PARAMS_CONFLICT`), resolves target wire names (`dropped` if unsupported), applies documented range clamps (`adjusted`), and lists missing target-required keys in `added`.
2. **Bounded JSON Repair Loop**: Strips Markdown fences, parses, and on failure runs up to `max_steps` (`8` default) of deterministic text/structural fixes followed by optional subset schema validation.
3. **Auditable Result**: Returns every mapping decision and repair edit inline without touching disk.

![dsh-provider-params real test output](docs/assets/quickstart.png)

## Commands, Tools & UI

`dsh-provider-params` registers four read-only (`R0`) agent tools:

| Tool | Risk | Purpose |
| --- | --- | --- |
| `params_map` | R0 | Map a request parameter object between two vendors (`mapped`/`dropped`/`added`/`adjusted`/`unknown`) |
| `params_compare` | R0 | Compare 13 canonical fields between two vendors |
| `params_vendors` | R0 | List all 11 vendors and field definitions |
| `json_repair` | R0 | Deterministically repair malformed JSON with full action log and placeholders |

All 10 parameters and strategy rules are documented in [docs/configuration.md](docs/configuration.md).

## Configuration

No Schemastery plugin config keys are needed; `cordis.patch.yml` inserts a single row and all options are passed per tool call. See [docs/configuration.md](docs/configuration.md).

## Security Boundaries, Permissions & Known Limitations

- **Pure in-memory (`R0`)**: Zero disk I/O, zero network access, and zero model calls.
- **No fabricated values**: Missing target-required keys (such as Anthropic `max_tokens`) are reported in `added` with no invented value; `fieldCompletion` only writes `null` placeholders on existing objects.
- **Subset JSON Schema guard**: Accepts only `{` or `[` roots (`E_JSON_NOT_CONTAINER`) and rejects unsupported schema keywords (`E_JSON_SCHEMA_UNSUPPORTED`).
- **Merge status**: Standalone repository is closed to new features as logic consolidates into `dsh-param-repair`.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Runtime dependencies**: Zero

## Extensions & Advanced Usage

- **Strict parameter auditing**: Pass `strict: true` to `params_map` so unrecognized keys fail with `E_PARAMS_UNKNOWN_PARAM`.
- **Troubleshooting & gates**: See [TROUBLESHOOTING.md](TROUBLESHOOTING.md) or run `pnpm run check` locally to verify all 36 tests and `ACCEPTANCE.csv`.

## FAQ

**Does `params_map` call vendor APIs directly?**
No. It performs offline in-memory parameter mapping and JSON repair only.

**Why are only ERNIE and Anthropic `temperature` values clamped?**
Clamping is applied strictly where vendor documentation specifies hard bounds (`0.01..1` for ERNIE, `0..1` for Anthropic) to avoid silently altering unconstrained values.

**Should new projects adopt `dsh-provider-params` or `dsh-param-repair`?**
New projects should track [`dsh-param-repair`](https://github.com/PerryLink/dsh-param-repair), into which this standalone package is being consolidated.

## Ecosystem & Interoperability

`dsh-provider-params` is part of the PerryLink DeepSeek Harness plugin family and is merging into `dsh-param-repair`. See [docs/family.md](docs/family.md) for the complete PerryLink plugin catalog.

## Development & License

```bash
pnpm install --frozen-lockfile
pnpm run check
```

Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
