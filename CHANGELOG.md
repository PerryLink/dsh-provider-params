# Changelog

## [Unreleased]

## [0.2.18] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.2.17] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.2.16] - 2026-12-26

- fix(manifest): add missing dsh.manifestVersion = 1

## [0.2.15] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.2.14] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.13] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.12] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.2.11] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.10] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies and docs aligned to the 0.3 line.

## [0.2.9] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-provider-params-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool results are this plugin's genuine `params_map` / `json_repair` output on `samples/quickstart/input` (openai → anthropic: mapped=4, dropped=1, adjusted=1; broken JSON repaired with ok=true, 2 actions, strategies escapeRepair/trailingComma). `capture.json` (new) and `screenshots.json` record the capture as `real: true` together with the session fixture, generation command, selectors, assertions and sha256. README version lines synced to 0.2.9. Generated banner/flow/demo images stay in docs/assets. No code/API change.

### Fixed

- Release tooling: the hard-coded package-version assertion in `scripts/lint.mjs` is updated from 0.2.6 to 0.2.9. The 0.2.7 and 0.2.8 docs-only releases bumped `package.json` without syncing this assertion, so `pnpm run check` failed at HEAD with "version must be 0.2.0, found 0.2.8"; the gate is green again with this release. No runtime code/API change.

## [0.2.8] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.2.7] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.2.6] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.5] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.4] - 2026-12-05


## [0.2.3] - 2026-12-05

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.2] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.2.1] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.0] — 2026-11-13

### Breaking

- **Tool names no longer contain a dot.** The four tools are now `params_map`,
  `params_compare`, `params_vendors` and `json_repair`. Providers validate
  `tools[].name` against `^[a-zA-Z0-9_-]+$`; the old dotted spelling
  invalidated the whole `tools` array, so the plugin registered but every
  request carrying its tools was rejected with `Invalid 'tools[N].name'`.
  Minor bump because tool names are part of the 0.1.0 compatibility promise —
  update prompts, saved calls and permission rules that still use the old
  dotted spelling.
- `test/tool-name-wire.test.mjs` pins the wire pattern, so a new tool cannot
  reintroduce a dot, drop the `params_` / `json_` namespace or duplicate an
  existing name.
- READMEs, `TROUBLESHOOTING.md`, the quickstart runner, the generated SVG
  diagrams and the quickstart hero banners all use the underscore spelling, so
  a repository-wide search no longer finds dotted tool names.

## [0.1.0] — 2026-11-03

### Stable

- First non-alpha release: tool names and the parameter table are covered by a
  compatibility promise (breaking changes require a minor bump).
- Four read-only tools: `params_map` maps a request fragment between 11 LLM
  vendors and reports mapped / dropped / added / adjusted / unknown;
  `params_compare` returns a 13-row semantic diff; `params_vendors` lists the
  11 × 13 field table; `json_repair` repairs broken JSON deterministically
  without inventing business values.
- Ships a five-language README, a quickstart sample with checked-in goldens, a
  real screenshot and generated hero/diagram artwork.

## 0.1.0-alpha.1 — 2026-11-02

- First public alpha of `dsh-provider-params`.
- Static 11-vendor × 13-canonical-field table, ported from the documented
  vendor wire shapes; no network, no model call, no filesystem writes.
- Bounded, deterministic JSON repair with a fixed strategy order and a
  fail-closed error code per failure mode.
- Local only: no network, no model call, no upload.
