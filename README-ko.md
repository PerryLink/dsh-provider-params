# dsh-provider-params

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness용 크로스 벤더 LLM 파라미터 매핑 및 결정론적 JSON 복구 플러그인 — 11개 벤더 × 13개 표준 필드를 지원하며 모든 편집 내역을 감사 가능하게 기록합니다.**

> **통합 상태(Merge)**: 벤더 파라미터 복구 로직은 `PerryLink/dsh-param-repair`로 통합될 예정이며, 이 단독 저장소는 신규 기능 개발을 종료했습니다.

![DeepSeek Harness Web UI의 dsh-provider-params 실제 도구 결과 카드](docs/assets/dsh-provider-params-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 로컬 읽기 전용(R0)
<!-- /automd:compat -->

## 개요

`dsh-provider-params`는 주요 11개 모델 벤더(OpenAI, Claude, Gemini, ERNIE, Qwen, DeepSeek, Mistral, Cohere, xAI, Groq, Azure OpenAI) × 13개 표준 필드 매핑 표를 유지하며, 원본 wire name을 대상 벤더 형식으로 정확히 변환하고 `mapped`, `dropped`, `added`, `adjusted`, `unknown`을 항목별로 보고합니다.

또한 `json_repair` 도구를 내장해 도구 출력의 이스케이프되지 않은 개행, 후행 쉼표, 잘린 컨테이너, 누락된 필수 필드를 고정 순서로 결정론적 복구하며 모델을 호출하거나 값을 임의로 지어내지 않습니다.

## 빠른 시작

DeepSeek Harness 프로필에 플러그인을 설치합니다:

```bash
dsh plugin --profile <profile> add dsh-provider-params
```

등록 여부를 확인하고 내장 샘플(OpenAI → Anthropic 매핑 + 손상된 JSON 복구)을 실행합니다:

```bash
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-provider-params
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-provider-params
node samples/quickstart/run.mjs
```

## 핵심 기능

- **크로스 벤더 파라미터 매핑(`params_map`)**: 원본 wire name과 표준 키(Google `generationConfig` 중첩 및 점 표기 포함)를 지원하며 `mapped`, `dropped`, `added`(임의 값 생성 없음), `adjusted`(ERNIE·Anthropic `temperature` 등 문서화된 범위만 클램프), `unknown`을 출력합니다.
- **13행 의미 차이 감사(`params_compare`)**: 두 벤더를 13개 필드 기준으로 비교해 `same`, `renamed`, `removed`, `added`, `absent`로 분류합니다.
- **11개 벤더 카탈로그 조회(`params_vendors`)**: 지원 벤더와 13개 필드의 이름, 지원 여부, 필수 여부, 범위 참고 사항을 조회합니다.
- **결정론적 4단계 JSON 복구(`json_repair`)**: `escapeRepair`, `trailingComma`, `truncationClosure`, `fieldCompletion`을 고정 순서(1–64단계)로 실행하며 선택적 서브셋 JSON Schema 검증과 전체 편집 로그를 반환합니다.
- **순수 메모리 읽기 전용(R0)**: 네트워크 요청, 파일 쓰기, 외부 모델 호출이 전혀 없습니다.

## 동작 원리

![dsh-provider-params 파라미터 매핑 및 JSON 복구 흐름](docs/assets/dsh-provider-params-flow-v5-light.svg)

1. **매핑 판정 게이트**: 별칭 충돌 검사(충돌 시 `E_PARAMS_CONFLICT`) → 대상 동등 필드 매칭(미지원 시 `dropped`) → 문서화된 범위 클램프(`adjusted`) → 대상 필수 누락 키를 `added`에 기록합니다.
2. **유계 JSON 복구 루프**: Markdown 코드 펜스를 제거해 파싱을 시도하고, 실패 시 `max_steps`(기본 `8`) 내에서 결정론적 복구와 선택적 서브셋 스키마 검증을 수행합니다.
3. **감사 가능한 반환**: 모든 변경 내역을 디스크 수정 없이 도구 반환값으로 출력합니다.

![dsh-provider-params 실제 테스트 출력](docs/assets/quickstart.png)

## 명령, 도구 및 UI

4개의 읽기 전용(R0) 에이전트 도구를 등록합니다(슬래시 명령 및 Web 패널 없음):

| 도구 이름 | 위험 등급 | 용도 |
| --- | --- | --- |
| `params_map` | R0 | 두 벤더 간 요청 파라미터를 매핑하고 `mapped`/`dropped`/`added`/`adjusted`/`unknown` 반환 |
| `params_compare` | R0 | 두 벤더 간 13개 표준 필드의 의미 차이 표 출력 |
| `params_vendors` | R0 | 11개 지원 벤더와 13개 필드 카탈로그 조회 |
| `json_repair` | R0 | 손상된 JSON을 결정론적으로 복구하고 편집 로그와 플레이스홀더 반환 |

전체 10개 파라미터와 정책 세부 사항은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 설정

별도의 Schemastery 플러그인 설정 키가 필요 없으며 `cordis.patch.yml`은 단일 행만 삽입합니다. 모든 동작은 도구 호출 인자로 제어하며 자세한 내용은 [docs/configuration.md](docs/configuration.md)에 있습니다.

## 보안 경계, 권한 및 알려진 제한 사항

- **순수 메모리 무부작용(R0)**: 디스크 I/O, 네트워크 통신, 외부 모델 호출이 없습니다.
- **임의 값 생성 금지**: Anthropic `max_tokens`처럼 대상 필수 필드가 누락된 경우 `added` 목록에만 기록하며, `fieldCompletion`은 기존 객체에 `null` 플레이스홀더만 채웁니다.
- **JSON Schema 서브셋 가드**: `{` 또는 `[` 루트만 허용하며(`E_JSON_NOT_CONTAINER`), 미지원 스키마 키워드는 `E_JSON_SCHEMA_UNSUPPORTED`를 반환합니다.
- **통합 상태**: 단독 저장소는 신규 기능 추가를 중단했고 후속 기능은 `dsh-param-repair`로 통합됩니다.

## 호환성

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **런타임 의존성**: 없음

## 확장 및 고급 사용

- **엄격 모드 감사**: `params_map`에 `strict: true`를 전달하면 알 수 없는 키를 즉시 `E_PARAMS_UNKNOWN_PARAM`으로 거부해 설정 오타를 방지합니다.
- **문제 해결 및 검증**: 오류 코드는 [TROUBLESHOOTING.md](TROUBLESHOOTING.md)를 확인하고, 로컬에서 `pnpm run check`로 전체 테스트와 게이트를 재현할 수 있습니다.

## FAQ

**`params_map`이 벤더 API를 직접 호출하나요?**
아니요. 오프라인 메모리 내 파라미터 매핑과 JSON 복구만 수행하며 네트워크를 사용하지 않습니다.

**일부 벤더의 `temperature`만 자동 클램프되는 이유는 무엇인가요?**
공식 문서에 하드 범위가 명시된 경우(현재 ERNIE `0.01..1`, Anthropic `0..1`)에만 명시적으로 클램프해 임의 값 변형을 방지합니다.

**새 프로젝트에서는 `dsh-provider-params`와 `dsh-param-repair` 중 무엇을 써야 하나요?**
단독 저장소가 통합 수렴 단계이므로 새 프로젝트는 `PerryLink/dsh-param-repair` 사용을 권장합니다.

## 생태계 및 상호운용성

`dsh-provider-params`는 PerryLink DeepSeek Harness 플러그인 패밀리의 일부이며 `dsh-param-repair`로 통합되고 있습니다. 전체 플러그인 목록은 [docs/family.md](docs/family.md)에서 확인할 수 있습니다.

## 개발 및 라이선스

```bash
pnpm install --frozen-lockfile
pnpm run check
```

이 프로젝트는 [Apache-2.0](LICENSE) 라이선스로 배포됩니다.
