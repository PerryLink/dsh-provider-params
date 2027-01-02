# dsh-provider-params

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Mappage de paramètres LLM multi-fournisseurs et réparation JSON déterministe pour DeepSeek Harness — couvre 13 champs canoniques sur 11 fournisseurs avec journal d'audit complet.**

> **Statut de fusion (Merge)** : la logique de réparation des paramètres fournisseurs est planifiée pour fusionner dans `PerryLink/dsh-param-repair` ; ce dépôt autonome est fermé aux nouvelles fonctionnalités.

![Carte outil réelle de dsh-provider-params dans l'interface Web DeepSeek Harness](docs/assets/dsh-provider-params-tool-card-2026-12-13.png)

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Lecture seule locale (R0)
<!-- /automd:compat -->

## Présentation

`dsh-provider-params` maintient une table de correspondance couvrant 11 fournisseurs LLM (OpenAI, Claude, Gemini, ERNIE, Qwen, DeepSeek, Mistral, Cohere, xAI, Groq, Azure OpenAI) × 13 champs canoniques. Il traduit les noms wire source vers la cible tout en rapportant `mapped`, `dropped`, `added`, `adjusted` et `unknown`.

Il embarque également `json_repair` pour corriger de manière déterministe les retours à la ligne bruts, virgules finales, conteneurs tronqués et champs requis manquants sans invoquer de modèle ni inventer de valeurs métier.

## Démarrage rapide

Installez le plugin dans votre profil DeepSeek Harness :

```bash
dsh plugin --profile <profile> add dsh-provider-params
```

Vérifiez l'enregistrement et exécutez l'exemple fourni (migration OpenAI → Anthropic + réparation JSON) :

```bash
# macOS / Linux
dsh --profile <profile> --dump-config | grep dsh-provider-params
# Windows PowerShell
dsh --profile <profile> --dump-config | Select-String dsh-provider-params
node samples/quickstart/run.mjs
```

## Capacités clés

- **Mappage multi-fournisseurs (`params_map`)** : accepte les noms wire source ou canoniques (y compris `generationConfig` imbriqué ou en notation pointée) et renvoie `mapped`, `dropped`, `added` (sans valeur inventée), `adjusted` (bornage documenté uniquement, comme `temperature` pour ERNIE et Anthropic) et `unknown`.
- **Diff sémantique sur 13 lignes (`params_compare`)** : compare deux fournisseurs champ par champ (`same`, `renamed`, `removed`, `added`, `absent`).
- **Catalogue des 11 fournisseurs (`params_vendors`)** : liste les 11 fournisseurs et leurs 13 champs avec prise en charge, caractère requis et bornes.
- **Réparation JSON déterministe en 4 étapes (`json_repair`)** : exécute `escapeRepair`, `trailingComma`, `truncationClosure` et `fieldCompletion` dans un ordre fixe (`1`–`64` étapes bornées) avec validation optionnelle d'un sous-ensemble JSON Schema et journal d'actions.
- **Lecture seule en mémoire (R0)** : aucun appel réseau, aucune écriture disque, aucun appel LLM.

## Fonctionnement

![Flux de mappage et de réparation JSON de dsh-provider-params](docs/assets/dsh-provider-params-flow-v5-light.svg)

1. **Portes de mappage** : détecte les conflits d'alias (`E_PARAMS_CONFLICT`), résout le nom cible (`dropped` si absent), applique les bornes documentées (`adjusted`) et place les champs requis manquants dans `added`.
2. **Boucle de réparation bornée** : retire les blocs Markdown, tente le parsing, puis exécute jusqu'à `max_steps` (`8` par défaut) corrections déterministes et une validation de schéma optionnelle.
3. **Résultat auditable** : chaque décision et édition est retournée en mémoire sans modifier le disque.

![Sortie de test réelle de dsh-provider-params](docs/assets/quickstart.png)

## Commandes, outils et interface

Le plugin enregistre quatre outils d'agent en lecture seule (`R0`) :

| Outil | Risque | Rôle |
| --- | --- | --- |
| `params_map` | R0 | Mappe un objet de paramètres entre deux fournisseurs (`mapped`/`dropped`/`added`/`adjusted`/`unknown`) |
| `params_compare` | R0 | Compare les 13 champs canoniques entre deux fournisseurs |
| `params_vendors` | R0 | Liste les 11 fournisseurs et la définition des 13 champs |
| `json_repair` | R0 | Répare de façon déterministe un JSON invalide avec journal d'actions et placeholders |

Les 10 paramètres et règles détaillées figurent dans [docs/configuration.md](docs/configuration.md).

## Configuration

Aucune clé de configuration Schemastery n'est requise ; `cordis.patch.yml` n'insère qu'une seule ligne et toutes les options sont passées par appel d'outil. Voir [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et restrictions connues

- **Mémoire pure sans effet de bord (`R0`)** : zéro E/S disque, zéro réseau, zéro appel de modèle.
- **Aucune donnée fabriquée** : les clés requises manquantes (comme `max_tokens` chez Anthropic) sont listées dans `added` sans valeur inventée ; `fieldCompletion` écrit uniquement `null` sur les objets existants.
- **Garde-fou JSON Schema** : accepte uniquement une racine `{` ou `[` (`E_JSON_NOT_CONTAINER`) et rejette les mots-clés non pris en charge (`E_JSON_SCHEMA_UNSUPPORTED`).
- **Statut de fusion** : ce dépôt autonome n'accepte plus de nouvelles fonctionnalités, l'évolution se poursuivant dans `dsh-param-repair`.

## Compatibilité

- **DeepSeek Harness** : `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js** : `^24.22.3 || >=26.13.1`
- **Dépendances d'exécution** : zéro

## Extensions et usage avancé

- **Audit en mode strict** : passez `strict: true` à `params_map` pour échouer immédiatement (`E_PARAMS_UNKNOWN_PARAM`) sur toute clé inconnue.
- **Dépannage et validation** : consultez [TROUBLESHOOTING.md](TROUBLESHOOTING.md) ou exécutez `pnpm run check` localement pour relancer les tests et les portes de contrôle.

## FAQ

**`params_map` appelle-t-il directement les API des fournisseurs ?**
Non. Le plugin effectue uniquement le mappage en mémoire et la réparation JSON hors ligne.

**Pourquoi seuls ERNIE et Anthropic bornent-ils `temperature` ?**
Le bornage s'applique uniquement lorsque la documentation officielle impose une plage stricte (`0.01..1` pour ERNIE, `0..1` pour Anthropic) afin de ne pas altérer silencieusement des valeurs libres.

**Les nouveaux projets doivent-ils adopter `dsh-provider-params` ou `dsh-param-repair` ?**
Ce dépôt autonome étant en phase de fusion, les nouveaux projets devraient suivre `PerryLink/dsh-param-repair`.

## Écosystème et interopérabilité

`dsh-provider-params` fait partie de la famille de plugins PerryLink pour DeepSeek Harness et converge vers `dsh-param-repair`. Consultez le catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install --frozen-lockfile
pnpm run check
```

Publié sous licence [Apache-2.0](LICENSE).
