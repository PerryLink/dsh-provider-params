# Screenshot Storyboard — `dsh-provider-params`

- **Target Surface**: DeepSeek Harness Web UI tool-result cards + bundled quickstart output
- **Existing Verified Assets (Keep Untouched)**:
  - `docs/assets/dsh-provider-params-tool-card-2026-12-13.png` — real Web UI tool card showing `params_map` + `json_repair` output
  - `docs/assets/dsh-provider-params-flow-v5-light.svg` — architecture & 4-step repair flow diagram
  - `docs/assets/quickstart.png` — real quickstart test output
  - `docs/social-preview.png` — repository social card

## Shot Plan (1440×900, Sanitized)

1. **Hero Tool Card (`docs/assets/dsh-provider-params-tool-card-2026-12-13.png`)**
   - **Goal**: Show a single conversation turn running `params_map` (OpenAI → Anthropic) and `json_repair` on the bundled quickstart fixture.
   - **Visible Proof**: `mapped`, `dropped`, `adjusted` (`temperature` clamp), `added`, and `actions` array clearly readable with zero sensitive paths or tokens.
2. **Flow & Audit Architecture (`docs/assets/dsh-provider-params-flow-v5-light.svg`)**
   - **Goal**: Explain the 3 parameter-mapping gates and 4 deterministic JSON repair passes at a glance.
3. **Quickstart Verification Output (`docs/assets/quickstart.png`)**
   - **Goal**: Show `node samples/quickstart/run.mjs` deterministic output matching `samples/quickstart/expected/params-mapped.json`.
