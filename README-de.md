# dsh-provider-params

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Anbieterübergreifendes LLM-Parameter-Mapping und deterministische JSON-Reparatur für DeepSeek Harness — deckt 13 kanonische Felder über 11 Anbieter mit vollständiger Audit-Nachvollziehbarkeit ab.**

> **Merge-Status**: Die Anbieter-Parameterlogik wird in `PerryLink/dsh-param-repair` zusammengeführt; dieses eigenständige Repository erhält keine neuen Funktionen mehr.

![Reale Tool-Ergebniskarte von dsh-provider-params in der DeepSeek Harness Web UI](docs/assets/dsh-provider-params-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Lokal schreibgeschützt (R0)
<!-- /automd:compat -->

## Überblick

`dsh-provider-params` pflegt eine Mapping-Tabelle für 11 LLM-Anbieter (OpenAI, Claude, Gemini, ERNIE, Qwen, DeepSeek, Mistral, Cohere, xAI, Groq, Azure OpenAI) × 13 kanonische Felder und übersetzt Wire-Namen präzise unter expliziter Ausgabe von `mapped`, `dropped`, `added`, `adjusted` und `unknown`.

Zusätzlich repariert `json_repair` typische Tool-Ausgabefehler wie rohe Zeilenumbrüche, nachgestellte Kommas, abgeschnittene Container und fehlende Pflichtfelder deterministisch ohne Modellaufruf oder erfundene Werte.

## Schnellstart

Plugin im DeepSeek-Harness-Profil installieren:

```bash
dsh plugin --profile <profile> add dsh-provider-params
```

Registrierung prüfen und das mitgelieferte Beispiel (OpenAI → Anthropic Mapping + JSON-Reparatur) ausführen:

```bash
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-provider-params
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-provider-params
node samples/quickstart/run.mjs
```

## Kernfunktionen

- **Anbieterübergreifendes Parameter-Mapping (`params_map`)**: akzeptiert Wire-Namen und kanonische Namen (inkl. verschachteltem oder gepunktetem Google `generationConfig`) und liefert `mapped`, `dropped`, `added` (keine erfundenen Werte), `adjusted` (nur dokumentierte Clamps wie `temperature` bei ERNIE und Anthropic) sowie `unknown`.
- **13-Zeilen-Semantik-Diff (`params_compare`)**: vergleicht zwei Anbieter über alle 13 Felder als `same`, `renamed`, `removed`, `added` oder `absent`.
- **Anbieterkatalog (`params_vendors`)**: listet alle 11 Anbieter und 13 Felder samt Unterstützung, Pflichtstatus und Bereichshinweisen auf.
- **Deterministische 4-Schritte-JSON-Reparatur (`json_repair`)**: wendet `escapeRepair`, `trailingComma`, `truncationClosure` und `fieldCompletion` in fester Reihenfolge (`1`–`64` Schritte) mit optionaler JSON-Schema-Teilmengenprüfung an.
- **Rein speicherbasiert, schreibgeschützt (`R0`)**: kein Netzwerk, kein Dateischreiben, kein LLM-Aufruf.

## Funktionsweise

![Mapping- und JSON-Reparatur-Ablauf von dsh-provider-params](docs/assets/dsh-provider-params-flow-v5-light.svg)

1. **Mapping-Prüfstufen**: prüft Alias-Konflikte (`E_PARAMS_CONFLICT`), ordnet Ziel-Wire-Namen zu (`dropped` bei fehlender Entsprechung), wendet dokumentierte Bereichsgrenzen an (`adjusted`) und vermerkt fehlende Ziel-Pflichtfelder unter `added`.
2. **Begrenzte JSON-Reparaturschleife**: entfernt Markdown-Codeblöcke, versucht zu parsen und führt bei Fehlern bis zu `max_steps` (Standard `8`) deterministische Korrekturen sowie optionale Schema-Prüfung aus.
3. **Prüfbares Ergebnis**: alle Entscheidungen und Bearbeitungen werden ohne Festplattenzugriff zurückgegeben.

![Reale Testausgabe von dsh-provider-params](docs/assets/quickstart.png)

## Befehle, Tools und UI

Das Plugin registriert vier schreibgeschützte (`R0`) Agent-Tools:

| Tool | Risiko | Zweck |
| --- | --- | --- |
| `params_map` | R0 | Übersetzt Parameter zwischen zwei Anbietern (`mapped`/`dropped`/`added`/`adjusted`/`unknown`) |
| `params_compare` | R0 | Vergleicht 13 kanonische Felder zwischen zwei Anbietern |
| `params_vendors` | R0 | Listet alle 11 Anbieter und Felddefinitionen auf |
| `json_repair` | R0 | Repariert fehlerhaftes JSON deterministisch mit Aktionsprotokoll und Platzhaltern |

Alle 10 Parameter und Strategiedetails stehen in [docs/configuration.md](docs/configuration.md).

## Konfiguration

Es sind keine Schemastery-Plugin-Konfigurationsschlüssel erforderlich; `cordis.patch.yml` fügt nur eine Zeile ein und alle Optionen werden pro Tool-Aufruf übergeben. Siehe [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Rein im Speicher (`R0`)**: keine Festplatten-I/O, kein Netzwerkzugriff, keine externen Modellaufrufe.
- **Keine erfundenen Werte**: fehlende Ziel-Pflichtfelder (z. B. Anthropic `max_tokens`) erscheinen nur in `added`; `fieldCompletion` setzt lediglich `null`-Platzhalter in bestehenden Objekten.
- **JSON-Schema-Teilmengenschutz**: akzeptiert nur `{`- oder `[`-Wurzeln (`E_JSON_NOT_CONTAINER`) und lehnt nicht unterstützte Schema-Schlüsselwörter ab (`E_JSON_SCHEMA_UNSUPPORTED`).
- **Merge-Status**: dieses eigenständige Repository wird nicht mehr um neue Funktionen erweitert; die Weiterentwicklung erfolgt in `dsh-param-repair`.

## Kompatibilität

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `^24.22.3 || >=26.13.1`
- **Laufzeitabhängigkeiten**: null

## Erweiterungen und fortgeschrittene Nutzung

- **Strikter Audit-Modus**: mit `strict: true` in `params_map` schlagen unbekannte Schlüssel sofort mit `E_PARAMS_UNKNOWN_PARAM` fehl.
- **Fehlerbehebung und Gates**: Fehlercodes finden sich in [TROUBLESHOOTING.md](TROUBLESHOOTING.md); lokal prüft `pnpm run check` alle Tests und Gates.

## FAQ

**Ruft `params_map` direkt Anbieter-APIs auf?**
Nein. Es führt ausschließlich Offline-Parameter-Mapping und JSON-Reparatur im Speicher durch.

**Warum wird `temperature` nur bei ERNIE und Anthropic begrenzt?**
Clamping erfolgt nur dort, wo die offizielle Dokumentation harte Grenzen vorgibt (`0.01..1` für ERNIE, `0..1` für Anthropic), damit unbeschränkte Werte nicht stillschweigend verändert werden.

**Sollten neue Projekte `dsh-provider-params` oder `dsh-param-repair` nutzen?**
Da dieses eigenständige Paket zusammengeführt wird, sollten neue Projekte `PerryLink/dsh-param-repair` verwenden.

## Ökosystem und Interoperabilität

`dsh-provider-params` gehört zur PerryLink-Plugin-Familie für DeepSeek Harness und wird in `dsh-param-repair` konsolidiert. Den vollständigen Katalog enthält [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```bash
pnpm install --frozen-lockfile
pnpm run check
```

Lizenziert unter [Apache-2.0](LICENSE).
