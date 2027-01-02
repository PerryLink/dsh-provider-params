# dsh-provider-params

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Mapeamento de parâmetros LLM entre fornecedores e reparo determinístico de JSON para DeepSeek Harness — mapeia 13 campos canônicos entre 11 fornecedores e repara saídas JSON quebradas de ferramentas com auditabilidade completa de edições.**

> **Status de fusão**: A lógica de reparo de parâmetros de fornecedores está programada para ser fundida em [`dsh-param-repair`](https://github.com/PerryLink/dsh-param-repair); este repositório independente está fechado para novos recursos.

![dsh-provider-params real tool card rendered in the DeepSeek Harness Web UI](docs/assets/dsh-provider-params-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Local read-only (R0)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **2,688** (2026-11-02 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-11-02:2026-12-21/dsh-provider-params); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-provider-params` mantém uma tabela de mapeamento de 11 fornecedores × 13 campos canônicos cobrindo OpenAI, Claude, Gemini, ERNIE, Qwen, DeepSeek, Mistral, Cohere, xAI, Groq e Azure OpenAI. Ele traduz parâmetros de requisição de nomes de transmissão de origem para nomes de destino relatando explicitamente campos `mapped`, `dropped`, `added`, `adjusted` e `unknown`.

Também fornece `json_repair` para corrigir deterministicamente quebras de linha brutas, vírgulas finais, contêineres truncados e campos obrigatórios ausentes em saídas de ferramentas sem invocar um modelo nem fabricar valores de negócio.

## Início rápido

Instale o plugin no seu perfil DeepSeek Harness:

```bash
dsh plugin --profile <profile> add dsh-provider-params
```

Verifique o registro e execute a amostra incluída (mapeamento OpenAI → Anthropic + reparo de JSON quebrado):

```bash
dsh --profile <profile> --dump-config | grep dsh-provider-params
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-provider-params
node samples/quickstart/run.mjs
```

## Recursos principais

- **Mapeamento de parâmetros entre fornecedores (`params_map`)**: Aceita nomes de transmissão de origem ou nomes canônicos (incluindo `generationConfig` do Google aninhado ou com pontos) e retorna `mapped`, `dropped`, `added` (sem valores inventados), `adjusted` (apenas recortes documentados, como `temperature` de ERNIE e Anthropic) e `unknown`.
- **Diff semântico de 13 linhas (`params_compare`)**: Compara quaisquer dois fornecedores em todos os 13 campos como `same`, `renamed`, `removed`, `added` ou `absent`.
- **Catálogo de fornecedores (`params_vendors`)**: Lista todos os 11 fornecedores e seus 13 campos com sinalizadores de suporte, obrigatoriedade, faixas e notas.
- **Reparo determinístico de JSON em 4 estratégias (`json_repair`)**: Executa `escapeRepair`, `trailingComma`, `truncationClosure` e `fieldCompletion` em ordem fixa (`1`–`64` passos limitados) com validação opcional de subconjunto de JSON Schema e logs completos de auditoria `actions`.
- **Somente leitura em memória pura (`R0`)**: Zero chamadas de rede, zero gravações em arquivo e zero chamadas de LLM.

## Como funciona

![dsh-provider-params mapping and JSON repair flow](docs/assets/dsh-provider-params-flow-v5-light.svg)

1. **Portas de mapeamento**: Verifica conflitos de alias (`E_PARAMS_CONFLICT`), resolve nomes de destino (`dropped` se não suportado), aplica recortes de faixa documentados (`adjusted`) e lista chaves obrigatórias ausentes no destino em `added`.
2. **Loop limitado de reparo JSON**: Remove blocos Markdown, faz o parse e, em caso de falha, executa até `max_steps` (`8` padrão) correções determinísticas de texto/estrutura seguidas de validação opcional de subconjunto de esquema.
3. **Resultado auditável**: Retorna cada decisão de mapeamento e edição de reparo diretamente sem tocar no disco.

![dsh-provider-params real test output](docs/assets/quickstart.png)

## Comandos, ferramentas e interface

`dsh-provider-params` registra quatro ferramentas de agente somente leitura (`R0`):

| Ferramenta | Risco | Finalidade |
| --- | --- | --- |
| `params_map` | R0 | Mapear um objeto de parâmetros de requisição entre dois fornecedores (`mapped`/`dropped`/`added`/`adjusted`/`unknown`) |
| `params_compare` | R0 | Comparar 13 campos canônicos entre dois fornecedores |
| `params_vendors` | R0 | Listar todos os 11 fornecedores e definições de campos |
| `json_repair` | R0 | Reparar deterministicamente JSON malformado com log completo de ações e espaços reservados |

Todos os 10 parâmetros e regras de estratégia estão documentados em [docs/configuration.md](docs/configuration.md).

## Configuração

Nenhuma chave de configuração Schemastery é necessária; `cordis.patch.yml` insere uma única linha e todas as opções são passadas por chamada de ferramenta. Consulte [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Em memória pura (`R0`)**: Zero E/S em disco, zero acesso à rede e zero chamadas de modelo.
- **Sem valores fabricados**: Chaves obrigatórias ausentes no destino (como `max_tokens` da Anthropic) são relatadas em `added` sem valor inventado; `fieldCompletion` grava apenas espaços reservados `null` em objetos existentes.
- **Proteção de subconjunto JSON Schema**: Aceita apenas raízes `{` ou `[` (`E_JSON_NOT_CONTAINER`) e rejeita palavras-chave de esquema não suportadas (`E_JSON_SCHEMA_UNSUPPORTED`).
- **Status de fusão**: O repositório independente está fechado para novos recursos enquanto a lógica é consolidada em `dsh-param-repair`.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Dependências de execução**: Zero

## Extensões e uso avançado

- **Auditoria estrita de parâmetros**: Passe `strict: true` para `params_map` para que chaves não reconhecidas falhem com `E_PARAMS_UNKNOWN_PARAM`.
- **Solução de problemas e portas**: Consulte [TROUBLESHOOTING.md](TROUBLESHOOTING.md) ou execute `pnpm run check` localmente para verificar todos os 36 testes e `ACCEPTANCE.csv`.

## Perguntas frequentes

**O `params_map` chama diretamente as APIs dos fornecedores?**
Não. Ele realiza apenas mapeamento de parâmetros e reparo de JSON offline em memória.

**Por que apenas os valores de `temperature` de ERNIE e Anthropic são recortados?**
O recorte é aplicado estritamente onde a documentação do fornecedor especifica limites rígidos (`0.01..1` para ERNIE, `0..1` para Anthropic) para evitar alterar silenciosamente valores sem restrição.

**Novos projetos devem adotar `dsh-provider-params` ou `dsh-param-repair`?**
Novos projetos devem acompanhar [`dsh-param-repair`](https://github.com/PerryLink/dsh-param-repair), no qual este pacote independente está sendo consolidado.

## Ecossistema e interoperabilidade

`dsh-provider-params` faz parte da família de plugins PerryLink para DeepSeek Harness e está sendo fundido em `dsh-param-repair`. Consulte [docs/family.md](docs/family.md) para o catálogo completo de plugins PerryLink.

## Desenvolvimento e licença

```bash
pnpm install --frozen-lockfile
pnpm run check
```

Licenciado sob a Licença [Apache-2.0](LICENSE).

<!-- automd:footer -->
