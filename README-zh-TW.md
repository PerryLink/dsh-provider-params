# dsh-provider-params

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**面向 DeepSeek Harness 的跨廠商 LLM 參數映射與確定性 JSON 修復外掛——涵蓋 11 家模型廠商 × 13 個規範欄位，並按固定策略修復壞 JSON，全程純本地唯讀可稽核。**

> **狀態：合併收口（Merge）**：供應商參數修復邏輯已規劃併入 `PerryLink/dsh-param-repair`，獨立倉庫停止新功能迭代。

![dsh-provider-params 在 DeepSeek Harness Web UI 中的真實工具結果卡片](docs/assets/dsh-provider-params-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 純本地唯讀（R0）
<!-- /automd:compat -->

## 簡介

`dsh-provider-params` 維護一張覆蓋 11 家主流模型廠商（OpenAI、Claude、Gemini、ERNIE、Qwen、DeepSeek、Mistral、Cohere、xAI、Groq、Azure OpenAI）× 13 個規範欄位的參數映射表，把請求參數從來源廠商 wire name 精確翻譯至目標廠商，並逐項回報 `mapped`、`dropped`、`added`、`adjusted` 與 `unknown`。

同時內建 `json_repair` 工具，針對工具輸出中常見的裸換行、尾逗號、截斷容器與缺失必填欄位按固定順序執行確定性修復，完整回傳每次編輯紀錄，絕不呼叫模型或編造業務值。

## 快速上手

在 DeepSeek Harness Profile 中安裝外掛：

```bash
dsh plugin --profile <profile> add dsh-provider-params
```

驗證註冊並執行隨包範例（OpenAI → Anthropic 參數遷移 + 壞 JSON 修復）：

```bash
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-provider-params
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-provider-params
node samples/quickstart/run.mjs
```

## 核心能力

- **跨廠商參數映射（`params_map`）**：支援來源廠商 wire name 與 canonical 名輸入（含 Google `generationConfig` 巢狀與點號寫法），輸出 `mapped`、`dropped`、`added`（不含臆造值）、`adjusted`（僅按文件範圍顯式 clamp，如 ERNIE 與 Anthropic 的 `temperature`）與 `unknown`。
- **13 行語意差異稽核（`params_compare`）**：逐欄位比較兩家廠商，標記 `same`、`renamed`、`removed`、`added` 或 `absent`。
- **11 家廠商目錄查詢（`params_vendors`）**：列出所有支援廠商及其 13 個欄位的名稱、支援性、必填性與範圍備註，支援 `vendor` 篩選與 `include_unsupported`。
- **確定性四步 JSON 修復（`json_repair`）**：按固定順序執行 `escapeRepair`、`trailingComma`、`truncationClosure`、`fieldCompletion`（1–64 步有界迭代），可選按子集 JSON Schema 校驗並紀錄全部編輯動作。
- **純記憶體唯讀（R0）**：不聯網、不寫檔、不呼叫模型，適合作為高可靠性前置/後置參數稽核工具。

## 工作原理

![dsh-provider-params 參數映射與 JSON 修復流程](docs/assets/dsh-provider-params-flow-v5-light.svg)

1. **參數映射三道判定門**：辨識來源鍵與別名衝突（衝突報 `E_PARAMS_CONFLICT`）→ 匹配目標等價欄位（無等價進 `dropped`）→ 按文件範圍顯式夾緊（進 `adjusted`），並將目標必填但輸入缺失的欄位記入 `added`。
2. **有界 JSON 修復迴圈**：剝離 Markdown 程式碼圍欄後嘗試解析；失敗則在 `max_steps`（預設 `8`）步內依序執行跳脫修復、去尾逗號、閉合截斷與 `null` 必填佔位，並對支援子集的 `schema` 執行校驗。
3. **可稽核回傳**：所有變更明細隨工具回傳值直接輸出，不改寫任何磁碟檔案。

![dsh-provider-params 真實測試輸出](docs/assets/quickstart.png)

## 命令、工具與介面

外掛註冊四個唯讀（R0）代理工具（無獨立斜線命令或 Web 面板）：

| 工具名 | 風險等級 | 用途說明 |
| --- | --- | --- |
| `params_map` | R0 | 將來源廠商參數片段映射至目標廠商，回傳 `mapped`/`dropped`/`added`/`adjusted`/`unknown` |
| `params_compare` | R0 | 輸出兩家廠商的 13 行參數語意差異表 |
| `params_vendors` | R0 | 列出 11 家支援廠商與 13 個欄位目錄 |
| `json_repair` | R0 | 按確定性規則修復壞 JSON 並回傳編輯動作與佔位符清單 |

完整參數表（10 項）與策略細節見 [docs/configuration.md](docs/configuration.md)。

## 配置

無 Schemastery 外掛配置鍵，`cordis.patch.yml` 僅宣告單行插入；全部行為均透過工具呼叫參數控制，詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純記憶體零副作用（R0）**：不讀碟、不寫碟、不聯網、不呼叫外部模型。
- **嚴禁編造資料**：目標必填欄位（如 Anthropic `max_tokens`）缺失時僅寫入 `added` 清單；`fieldCompletion` 僅對已存在物件寫入 `null` 佔位，不憑空建立父物件或業務值。
- **JSON Schema 子集守衛**：`json_repair` 僅接受 `{` 或 `[` 根（否則 `E_JSON_NOT_CONTAINER`），`schema` 僅支援 `type`/`properties`/`required`/`additionalProperties`/`items`/`enum`/`const`（未支援關鍵字報 `E_JSON_SCHEMA_UNSUPPORTED`）。
- **合併收口狀態**：本獨立倉庫已停止新功能迭代，後續演進統一併入 `dsh-param-repair`。

## 相容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **執行期依賴**：零第三方依賴

## 擴充與進階

- **嚴格模式稽核**：呼叫 `params_map` 時傳入 `strict: true`，遇到未知參數立即回傳 `E_PARAMS_UNKNOWN_PARAM`，防止配置拼寫錯誤被靜默忽略。
- **排查報錯與重現驗收**：常見錯誤碼見 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)；原始碼目錄執行 `pnpm run check` 可重跑測試、`ACCEPTANCE.csv` 與 README 同步門禁。

## FAQ

**`params_map` 會替我直接發起廠商 API 請求嗎？**
不會。外掛只做純記憶體參數映射與 JSON 修復，不聯網也不替代廠商 SDK。

**為什麼部分廠商的 `temperature` 不會自動 clamp？**
映射表僅在官方文件明確規定硬範圍時執行顯式 clamp（目前為 ERNIE `0.01..1` 與 Anthropic `0..1`），避免擅自修改未明文約束的數值。

**新專案應該裝 `dsh-provider-params` 還是 `dsh-param-repair`？**
獨立倉庫已進入合併收口狀態，新專案建議關注並使用 `PerryLink/dsh-param-repair`。

## 生態與互操作

`dsh-provider-params` 屬於 PerryLink DeepSeek Harness 外掛家族，其能力正逐步收攏至 `dsh-param-repair`。完整的 PerryLink 外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install --frozen-lockfile
pnpm run check
```

本專案基於 [Apache-2.0](LICENSE) 授權條款開源。
