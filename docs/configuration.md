# Configuration & Reference (`dsh-provider-params`)

> **Merge Status**: Vendor parameter repair logic is scheduled to merge into `dsh-param-repair`; this standalone repository is closed to new features.

`dsh-provider-params` has no Schemastery plugin configuration keys; `cordis.patch.yml` inserts a single row (`id: dsh-provider-params`). All options are passed per tool call.

## Tool Parameters

| Parameter | Tool | Default | Description |
| --- | --- | --- | --- |
| `from` | `params_map`, `params_compare` | Required | Source vendor ID (one of 11 vendors listed by `params_vendors`) |
| `to` | `params_map`, `params_compare` | Required | Target vendor ID |
| `params` | `params_map` | Required | Request parameter object (source wire names or canonical names; Google `generationConfig` supports nested or dotted keys) |
| `strict` | `params_map` | `false` | Return `E_PARAMS_UNKNOWN_PARAM` when an unrecognized key is present |
| `vendor` | `params_vendors` | Optional | Filter output to a single vendor ID |
| `include_unsupported` | `params_vendors` | `false` | Include fields unsupported by the vendor |
| `text` | `json_repair` | Required | Malformed JSON string (Markdown code fences supported; root must be `{` or `[`) |
| `schema` | `json_repair` | Optional | Subset JSON Schema (`type`, `properties`, `required`, `additionalProperties`, `items`, `enum`, `const`); unsupported keywords return `E_JSON_SCHEMA_UNSUPPORTED` |
| `strategies` | `json_repair` | All enabled | Toggle switches for `escapeRepair`, `trailingComma`, `truncationClosure`, `fieldCompletion` |
| `max_steps` | `json_repair` | `8` | Bounded scan-and-apply iterations (`1`–`64`) |

## Deterministic JSON Repair Order

1. `escapeRepair`: Escapes raw control characters inside JSON strings (`\n`, `\t`, `\uXXXX`).
2. `trailingComma`: Removes trailing commas before `}` or `]`.
3. `truncationClosure`: Closes truncated strings and container brackets without inventing business values.
4. `fieldCompletion`: Inserts `null` placeholders for missing required fields on existing objects without creating missing parent objects.
