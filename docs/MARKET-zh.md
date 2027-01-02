# Provider params — 跨厂商 LLM 参数映射与确定性 JSON 修复

**一句说明**：覆盖 11 家主流模型厂商 × 13 个规范字段的参数翻译，并按固定顺序确定性修复坏 JSON 工具输出，全程纯内存只读（R0）、零第三方依赖。

> 注：本独立仓已进入合并收口状态，后续新功能演进统一并入 `PerryLink/dsh-param-repair`。

![真实工具结果卡片](assets/dsh-provider-params-tool-card-2026-12-13.png)

## 适用场景

- **多模型迁移前参数体检**：把 OpenAI 的 `temperature` / `top_p` / `max_tokens` / `stop` 精准翻译到 Anthropic、Gemini、DeepSeek、Qwen 等厂商格式，并显式列出 `mapped`、`dropped`、`added`、`adjusted`、`unknown`。
- **工具输出坏 JSON 确定性修复**：针对裸换行、尾逗号、截断容器与缺失必填字段，在有界步数内按固定规则修复并输出完整编辑日志，不调用外部模型、不编造业务值。
- **跨厂商字段语义比对**：用 `params_compare` 与 `params_vendors` 一眼看清两家厂商在 13 个规范字段上的重命名、差异与范围约束。

## 核心工具一览

| 工具 | 风险等级 | 说明 |
| --- | --- | --- |
| `params_map` | R0 | 在 11 家厂商之间映射请求参数，显式报告 `mapped`/`dropped`/`added`/`adjusted`/`unknown` |
| `params_compare` | R0 | 输出任意两家厂商的 13 行语义差异表 |
| `params_vendors` | R0 | 查询 11 家厂商 × 13 个规范字段支持矩阵与范围备注 |
| `json_repair` | R0 | 按 `escapeRepair` → `trailingComma` → `truncationClosure` → `fieldCompletion` 四步确定性修复坏 JSON |

## 装完后第一句试试

> 用自带样例把我这段 OpenAI 的 temperature/top_p/max_tokens/stop 转成 Anthropic 参数，再把我那段带换行的坏 JSON 修好

## 权限与安全边界

- **纯内存零副作用（R0）**：不读盘、不写盘、不联网、不调用外部 LLM。
- **绝不臆造值**：缺失目标必填字段仅列入 `added`；`fieldCompletion` 仅对已存在对象补 `null` 占位。
- **配置方式**：无 Schemastery 插件配置键，所有行为通过工具参数控制，详见 `docs/configuration.md`。
