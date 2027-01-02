# dsh-provider-params

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けのクロスベンダー LLM パラメータマッピング＆決定論的 JSON 修復プラグイン — 11 ベンダー × 13 正規フィールドに対応し、壊れた JSON ツール出力を完全な監査ログ付きで修復します。**

> **統合ステータス（Merge）**：ベンダーパラメータ修復ロジックは `PerryLink/dsh-param-repair` への統合が予定されており、この単独リポジトリでは新機能開発を終了しています。

![dsh-provider-params の DeepSeek Harness Web UI 上の実ツール結果カード](docs/assets/dsh-provider-params-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · ローカル読み取り専用（R0）
<!-- /automd:compat -->

## 概要

`dsh-provider-params` は主要 11 ベンダー（OpenAI、Claude、Gemini、ERNIE、Qwen、DeepSeek、Mistral、Cohere、xAI、Groq、Azure OpenAI）× 13 正規フィールドのマッピング表を保持し、変換元の wire name から変換先へ正確に翻訳しつつ `mapped`・`dropped`・`added`・`adjusted`・`unknown` を明示的に報告します。

併せて `json_repair` を備え、生の改行・末尾カンマ・途切れたコンテナ・必須フィールド欠損を固定順の決定論的ルールで修復し、LLM 呼び出しや値の捏造を行わずに全編集履歴を返します。

## クイックスタート

DeepSeek Harness プロファイルにプラグインをインストールします：

```bash
dsh plugin --profile <profile> add dsh-provider-params
```

登録を確認し、同梱サンプル（OpenAI → Anthropic マッピング＋壊れた JSON 修復）を実行します：

```bash
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-provider-params
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-provider-params
node samples/quickstart/run.mjs
```

## 主な機能

- **クロスベンダーパラメータマッピング（`params_map`）**：ソース wire name と正規名（Google `generationConfig` のネスト／ドット表記を含む）を受け付け、`mapped`・`dropped`・`added`（値の捏造なし）・`adjusted`（ERNIE・Anthropic の `temperature` など仕様明記範囲のみのクランプ）・`unknown` を出力。
- **13 行セマンティック差分監査（`params_compare`）**：任意の 2 ベンダーを 13 フィールド単位で比較し、`same`・`renamed`・`removed`・`added`・`absent` を分類。
- **11 ベンダーカタログ照会（`params_vendors`）**：対応ベンダーと 13 フィールドの名称・対応有無・必須性・範囲メモを一覧表示。
- **決定論的 4 ステップ JSON 修復（`json_repair`）**：`escapeRepair` → `trailingComma` → `truncationClosure` → `fieldCompletion` を固定順（1–64 ステップ）で適用し、任意のサブセット JSON Schema 検証と編集履歴を返却。
- **純メモリ読み取り専用（R0）**：ネットワーク通信・ファイル書き込み・モデル呼び出しは一切なし。

## 動作原理

![dsh-provider-params のマッピングと JSON 修復フロー](docs/assets/dsh-provider-params-flow-v5-light.svg)

1. **マッピング判定ゲート**：エイリアス競合を検証（競合時は `E_PARAMS_CONFLICT`）→ 変換先の対応フィールドを解決（非対応は `dropped`）→ 仕様明記の範囲のみクランプ（`adjusted`）→ 変換先で必須かつ未入力のキーを `added` に記録。
2. **有界 JSON 修復ループ**：Markdown コードフェンスを除去して解析し、失敗時は `max_steps`（既定 `8`）以内で決定論的修復と任意のサブセットスキーマ検証を実行。
3. **監査可能な返却**：すべての判定・編集明細をディスク非変更のまま返却。

![dsh-provider-params の実テスト出力](docs/assets/quickstart.png)

## コマンド・ツール・UI

4 つの読み取り専用（R0）エージェントツールを登録します（スラッシュコマンドや Web パネルなし）：

| ツール名 | リスク | 用途 |
| --- | --- | --- |
| `params_map` | R0 | 2 ベンダー間でリクエストパラメータをマッピングし差分明細を返却 |
| `params_compare` | R0 | 2 ベンダー間の 13 正規フィールドの意味差分表を出力 |
| `params_vendors` | R0 | 11 ベンダーと 13 フィールド定義を一覧表示 |
| `json_repair` | R0 | 壊れた JSON を決定論的に修復し編集ログとプレースホルダを返却 |

全 10 パラメータと詳細仕様は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

Schemastery プラグイン設定キーは不要です。`cordis.patch.yml` は単一行のみを挿入し、すべてのオプションはツール呼び出し引数で制御します。詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **純メモリ・副作用ゼロ（R0）**：ディスク I/O・ネットワーク通信・外部モデル呼び出しなし。
- **値の捏造禁止**：Anthropic の `max_tokens` など変換先必須キーが欠けている場合は `added` に記載するのみ。`fieldCompletion` は既存オブジェクトに `null` プレースホルダのみを補完。
- **JSON Schema サブセット保護**：`{` または `[` ルートのみ許可（それ以外は `E_JSON_NOT_CONTAINER`）、未対応スキーマキーワードは `E_JSON_SCHEMA_UNSUPPORTED` を返却。
- **統合ステータス**：単独リポジトリは新機能追加を終了し、`dsh-param-repair` へ統合予定です。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**：`^24.22.3 || >=26.13.1`
- **ランタイム依存関係**：ゼロ

## 拡張と応用

- **厳格モード監査**：`params_map` に `strict: true` を渡すと未知キーを `E_PARAMS_UNKNOWN_PARAM` として即時検出し、設定ミスを防ぎます。
- **トラブルシューティングと検証**：エラーコードは [TROUBLESHOOTING.md](TROUBLESHOOTING.md) を参照し、ローカルで `pnpm run check` を実行して全テストとゲートを再現できます。

## FAQ

**`params_map` はベンダー API へ直接リクエストを送信しますか？**
いいえ。オフラインかつ純メモリでパラメータ変換と JSON 修復を行うのみで、ネットワーク通信は行いません。

**なぜ一部のベンダーのみ `temperature` がクランプされるのですか？**
公式仕様に厳密な上限・下限が明記されている場合のみ（現在は ERNIE `0.01..1` と Anthropic `0..1`）クランプし、明文制約のない値を無断変更しないためです。

**新規プロジェクトでは `dsh-provider-params` と `dsh-param-repair` のどちらを使うべきですか？**
本単独リポジトリは統合収束段階のため、新規採用には `PerryLink/dsh-param-repair` を推奨します。

## エコシステムと相互運用

`dsh-provider-params` は PerryLink DeepSeek Harness プラグインファミリーの一員であり、`dsh-param-repair` へ機能統合を進めています。全プラグイン一覧は [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install --frozen-lockfile
pnpm run check
```

本プロジェクトは [Apache-2.0](LICENSE) ライセンスで公開されています。
