# dsh-provider-params

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**面向 DeepSeek Harness 的跨厂商 LLM 参数映射与确定性 JSON 修复插件——覆盖 11 家模型厂商 × 13 个规范字段，并按固定策略修复坏 JSON，全程纯本地只读可审计。**

> **状态：合并收口（Merge）**：供应商参数修复逻辑已规划并入 [`dsh-param-repair`](https://github.com/PerryLink/dsh-param-repair)，独立仓库停止新功能迭代。

![dsh-provider-params 在 DeepSeek Harness Web UI 中的真实工具结果卡片](docs/assets/dsh-provider-params-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 纯本地只读（R0）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**2,688**（2026-11-02 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-provider-params)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->


### 装完后第一句试试

> 用自带样例把我这段 OpenAI 的 temperature/top_p/max_tokens/stop 转成 Anthropic 参数，再把我那段带换行的坏 JSON 修好

## 简介

`dsh-provider-params` 维护一张覆盖 11 家主流模型厂商（OpenAI、Claude、Gemini、ERNIE、Qwen、DeepSeek、Mistral、Cohere、xAI、Groq、Azure OpenAI）× 13 个规范字段的参数映射表，把请求参数从源厂商 wire name 精确翻译到目标厂商，并逐项报告 `mapped`、`dropped`、`added`、`adjusted` 与 `unknown`。

同时内置 `json_repair` 工具，针对工具输出中常见的裸换行、尾逗号、截断容器与缺失必填字段按固定顺序执行确定性修复，完整返回每次编辑记录，绝不调用模型或编造业务值。

## 快速上手

在 DeepSeek Harness Profile 中安装插件：

```bash
dsh plugin --profile <profile> add dsh-provider-params
```

验证注册并运行随包样例（OpenAI → Anthropic 参数迁移 + 坏 JSON 修复）：

```bash
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-provider-params
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-provider-params
node samples/quickstart/run.mjs
```

在 DSH 对话中可直接输入：

```text
用自带样例把我这段 OpenAI 的 temperature/top_p/max_tokens/stop 转成 Anthropic 参数，再把我那段带换行的坏 JSON 修好
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **跨厂商参数映射（`params_map`）**：支持源厂商 wire name 与 canonical 名输入（含 Google `generationConfig` 嵌套与点号写法），输出 `mapped`、`dropped`、`added`（不含臆造值）、`adjusted`（仅按文档范围显式 clamp，如 ERNIE 与 Anthropic 的 `temperature`）与 `unknown`。
- **13 行语义差异审计（`params_compare`）**：逐字段比较两家厂商，标记 `same`、`renamed`、`removed`、`added` 或 `absent`。
- **11 家厂商目录查询（`params_vendors`）**：列出所有支持厂商及其 13 个字段的名称、支持性、必填性与范围备注，支持 `vendor` 过滤与 `include_unsupported`。
- **确定性四步 JSON 修复（`json_repair`）**：按固定顺序执行 `escapeRepair`、`trailingComma`、`truncationClosure`、`fieldCompletion`（1–64 步有界迭代），可选按子集 JSON Schema 校验并记录全部编辑动作。
- **纯内存只读（R0）**：不联网、不写文件、不调用模型，适合作为高可靠性前置/后置参数审计工具。

## 工作原理

![dsh-provider-params 参数映射与 JSON 修复流程](docs/assets/dsh-provider-params-flow-v5-light.svg)

1. **参数映射三道判定门**：识别源键与别名冲突（冲突报 `E_PARAMS_CONFLICT`）→ 匹配目标等价字段（无等价进 `dropped`）→ 按文档范围显式夹紧（进 `adjusted`），并将目标必填但输入缺失的字段记入 `added`。
2. **有界 JSON 修复回环**：剥离 Markdown 代码围栏后尝试解析；失败则在 `max_steps`（默认 `8`）步内依次执行转义修复、去尾逗号、闭合截断与 `null` 必填占位，并对支持子集的 `schema` 执行校验。
3. **可审计返回**：所有变更明细随工具返回值直接输出，不改写任何磁盘文件。

![dsh-provider-params 真实测试输出](docs/assets/quickstart.png)

## 命令、工具与界面

插件注册四个只读（R0）代理工具（无独立斜杠命令或 Web 面板）：

| 工具名 | 风险等级 | 用途说明 |
| --- | --- | --- |
| `params_map` | R0 | 将源厂商参数片段映射至目标厂商，返回 `mapped`/`dropped`/`added`/`adjusted`/`unknown` |
| `params_compare` | R0 | 输出两家厂商的 13 行参数语义差异表 |
| `params_vendors` | R0 | 列出 11 家支持厂商与 13 个字段目录 |
| `json_repair` | R0 | 按确定性规则修复坏 JSON 并返回编辑动作与占位符列表 |

完整参数表（10 项）与策略细节见 [docs/configuration.md](docs/configuration.md)。

## 配置

无 Schemastery 插件配置键，`cordis.patch.yml` 仅声明单行插入；全部行为均通过工具调用参数控制，详见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯内存零副作用（R0）**：不读盘、不写盘、不联网、不调用外部模型。
- **严禁编造数据**：目标必填字段（如 Anthropic `max_tokens`）缺失时仅写入 `added` 列表；`fieldCompletion` 仅对已存在对象写入 `null` 占位，不凭空创建父对象或业务值。
- **JSON Schema 子集守卫**：`json_repair` 仅接受 `{` 或 `[` 根（否则 `E_JSON_NOT_CONTAINER`），`schema` 仅支持 `type`/`properties`/`required`/`additionalProperties`/`items`/`enum`/`const`（未支持关键字报 `E_JSON_SCHEMA_UNSUPPORTED`）。
- **合并收口状态**：本独立仓库已停止新功能迭代，后续演进统一并入 `dsh-param-repair`。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **运行时依赖**：零第三方依赖

## 扩展与进阶

- **严格模式审计**：调用 `params_map` 时传入 `strict: true`，遇到未知参数立即返回 `E_PARAMS_UNKNOWN_PARAM`，防止配置拼写错误被静默忽略。
- **排查报错与复现验收**：常见错误码见 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)；源码目录运行 `pnpm run check` 可重跑 36 个测试与 `ACCEPTANCE.csv` 门禁。

## FAQ

**`params_map` 会替我直接发起厂商 API 请求吗？**
不会。插件只做纯内存参数映射与 JSON 修复，不联网也不替代厂商 SDK。

**为什么部分厂商的 `temperature` 不会自动 clamp？**
映射表仅在官方文档明确规定硬范围时执行显式 clamp（目前为 ERNIE `0.01..1` 与 Anthropic `0..1`），避免擅自修改未明文约束的数值。

**新项目应该装 `dsh-provider-params` 还是 `dsh-param-repair`？**
独立仓库已进入合并收口状态，新项目建议关注并使用 [`dsh-param-repair`](https://github.com/PerryLink/dsh-param-repair)。

## 生态与互操作

`dsh-provider-params` 属于 PerryLink DeepSeek Harness 插件家族，其能力正逐步收拢至 `dsh-param-repair`。完整的 PerryLink 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install --frozen-lockfile
pnpm run check
```

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
