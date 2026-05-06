# Architecture

## Vue système

```
┌──────────────────────────────────────────────────────────────────┐
│                      CLAUDE.md (orchestrateur)                   │
└────────────────┬─────────────────────────────────────────────────┘
                 │
   appelle      ↓                              lit/écrit
   ┌─────────────────────┐                ┌────────────────────┐
   │  10 agents Claude   │ ←────────────→ │   bible/  state/   │
   │  (.claude/agents/)  │                │   story/  tree/    │
   └─────────────────────┘                │   timeline/        │
                                          │   achievements/    │
                                          │   deck/            │
                                          └─────────┬──────────┘
                                                    │
                                                    │  lit
                                                    ↓
                                          ┌────────────────────┐
                                          │     ui/ (Next.js)  │
                                          │   localhost:3000   │
                                          └────────────────────┘
```

Pas de DB. Le repo est la source de vérité. Tous les agents lisent et
écrivent dans le système de fichiers, et la web UI lit le même système.

## Cycle de vie d'un chapitre

```
                ┌─────────────────────┐
                │  state/chapter-N    │ ← snapshot immuable
                │  state/current → N  │
                └──────────┬──────────┘
                           │
            l'auteur lance le chapitre N+1
                           ↓
        ┌──────────────────────────────────────────┐
        │ Phase 1 — Planning (cartes + beats)      │
        │ - card-dealer → cards_in_hand.md         │
        │ - chapter-planner → chapter-NN-plan.md   │
        └──────────────────────┬───────────────────┘
                               ↓
        ┌──────────────────────────────────────────┐
        │ Phase 2 — Bifurcation                    │
        │ - branch-master → chapter-NN-branches    │
        │ - 👤 HUMAIN choisit                      │
        └──────────────────────┬───────────────────┘
                               ↓
        ┌──────────────────────────────────────────┐
        │ Phase 3 — Rédaction et gates             │
        │ - chapter-writer → chapter-NN-draft      │
        │ - 3 reviewers (parallèle)                │
        │ - boucle correction (max 3×)             │
        └──────────────────────┬───────────────────┘
                               ↓
        ┌──────────────────────────────────────────┐
        │ Phase 4 — Mesure et archivage            │
        │ - tension-tracker → tension.json         │
        │ - achievement-watcher → unlocked.jsonl   │
        │ - state-updater → state/chapter-(N+1)/   │
        │                 → tree/narrative-tree    │
        │                 → state/current → N+1    │
        └──────────────────────────────────────────┘
```

## Fichiers et leur rôle

### Sources de vérité (versionnés)

| Chemin                            | Type   | Rôle                                       | Mutabilité           |
|-----------------------------------|--------|--------------------------------------------|----------------------|
| `bible/style.md`                  | MD     | Guide de style                             | Immuable en écriture |
| `bible/structure.md`              | MD     | Arc narratif type                          | Immuable             |
| `bible/characters/*.md`           | MD     | Fiches personnages                         | Immuable             |
| `bible/universe/*.md`             | MD     | Lieux                                      | Immuable             |
| `story/synopsis.md`               | MD     | Pitch                                      | Rare                 |
| `story/plan.md`                   | MD     | Plan général                               | Modéré               |
| `story/chapters/NN-slug.md`       | MD     | Chapitre canonique                         | Append-only          |
| `story/alternates/cNN-X-slug.md`  | MD     | Sentiers non choisis                       | Append-only          |
| `state/chapter-NN/*.md`           | MD     | Snapshot d'état post-chapitre              | Immuable             |
| `state/current` (symlink)         | Lien   | → dernier état                             | Bascule à chaque chapitre |
| `state/template/`                 | MD     | Modèle initial                             | Rare                 |
| `tree/narrative-tree.json`        | JSON   | Arbre narratif                             | Append + maj canonical |
| `timeline/history.md`             | MD     | Log événementiel                           | Append-only          |
| `timeline/current-chapter.md`     | MD     | Buffer chapitre courant                    | Reset                |
| `timeline/events.jsonl`           | JSONL  | Log structuré                              | Append-only          |
| `deck/<name>/*.md`                | MD     | Cartes twist                               | Configuration        |
| `deck/active` (symlink)           | Lien   | → deck actif                               | Configuration        |
| `achievements/definitions.json`   | JSON   | Catalogue                                  | Configuration        |
| `achievements/unlocked.jsonl`     | JSONL  | Achievements déverrouillés                 | Append-only          |

### Fichiers de travail (gitignored)

| Chemin                              | Producteur          | Consommateur            |
|-------------------------------------|---------------------|-------------------------|
| `.work/chapter-NN-plan.md`          | chapter-planner     | branch-master, writer   |
| `.work/chapter-NN-branches.json`    | branch-master       | UI, writer (post-choix) |
| `.work/chapter-NN-cards-context.json`| card-dealer        | branch-master           |
| `.work/chapter-NN-draft.md`         | chapter-writer      | reviewers, state-updater |
| `.work/chapter-NN-style-report.md`  | style-linter        | orchestrator            |
| `.work/chapter-NN-character-report.md` | character-reviewer | orchestrator           |
| `.work/chapter-NN-continuity-report.md` | continuity-reviewer | orchestrator         |
| `.work/chapter-NN-achievements.md`  | achievement-watcher | orchestrator            |
| `.work/chapter-choice.json`         | UI (compose)        | orchestrator            |
| `.work/rewind-request.json`         | UI (rewind)         | orchestrator            |

## Schéma de l'arbre narratif

Voir `tree/README.md` pour le détail.

```
{
  "version": "1",
  "title": "...",
  "author": "...",
  "root": "c0",
  "canonical_path": ["c0", "c1-a", "c2-c", "c3-a"],
  "nodes": {
    "c0": { "kind": "synopsis", ... },
    "c1-a": { "chapter": 1, "branch_id": "a", "canonical": true, "parent": "c0", "children": ["c2-a", "c2-b", "c2-c"], ... },
    "c2-a": { "canonical": false, "file": "story/alternates/c2-branch-a-...", ... },
    "c2-b": { "canonical": false, ... },
    "c2-c": { "canonical": true, ... }
  }
}
```

Règles d'invariance :

1. **Les nodes ne sont jamais supprimés**, même après un rewind. Ils sont
   marqués `canonical: false`.
2. **`canonical_path` reflète à tout moment la branche officielle**.
3. **Un node a au plus un parent** (pas de DAG fusionné).
4. **Tous les sentiers proposés deviennent des nodes**, choisi ou non.

## Flux UI ↔ Orchestrateur

Pas d'intégration temps réel. Contrat de fichiers :

- **UI → Orchestrateur** : écriture dans `.work/`
  - `chapter-choice.json` quand l'auteur choisit dans `/compose`
  - `rewind-request.json` quand l'auteur rewind dans `/rewind`
- **Orchestrateur → UI** : écriture dans les sources de vérité
  (`tree/`, `state/`, `story/`, `achievements/`). L'UI lit ces fichiers
  via `lib/repo.ts` et les pages Next.js sont en `force-dynamic` pour
  refléter immédiatement les changements.

## Modèles par agent

Routing par défaut, configurable dans le frontmatter de chaque agent :

| Agent                 | Modèle      |
|-----------------------|-------------|
| `chapter-planner`     | Sonnet 4.6  |
| `branch-master`       | Opus 4.7    |
| `chapter-writer`      | Opus 4.7    |
| `style-linter`        | Sonnet 4.6  |
| `character-reviewer`  | Haiku 4.5   |
| `continuity-reviewer` | Haiku 4.5   |
| `tension-tracker`     | Haiku 4.5   |
| `card-dealer`         | Haiku 4.5   |
| `achievement-watcher` | Sonnet 4.6  |
| `state-updater`       | Haiku 4.5   |

Coût estimé par chapitre : ~0,50 € (avec prompt caching).

## Décisions architecturales notables

### Pourquoi pas de DB ?
Le repo Git *est* la base de données. Versioning gratuit, branches Git
natives, diff lisibles. La complexité d'une DB ne se justifie pas pour
un usage solo (ou petit collectif).

### Pourquoi écrire les sentiers non choisis sur disque ?
Pour le rewind. À tout moment, l'auteur peut explorer une branche
abandonnée — elle est documentée, son point de départ est connu, son
résumé existe. Sans cette sauvegarde, le rewind est aveugle.

### Pourquoi un symlink `state/current` ?
Pour permettre des rewinds purs : on ne mute pas l'état historique, on
re-pointe le symlink. Ça donne au système une propriété d'invariance
mémoire (chaque `state/chapter-NN/` est immuable).

### Pourquoi un fichier `.work/` plutôt que des fichiers temporaires ?
Pour pouvoir reprendre une session interrompue. Si Claude Code crashe
au milieu d'un chapitre, l'utilisateur peut relire les rapports des
reviewers, le plan, le draft, et reprendre la main au point exact où il
était.
