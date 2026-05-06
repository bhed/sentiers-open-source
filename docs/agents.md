# Référence des agents

Sentiers utilise 10 agents Claude Code orchestrés par `CLAUDE.md`.

## Vue d'ensemble

| Agent                 | Modèle      | Origine        | Quand est-il appelé ?                            |
|-----------------------|-------------|----------------|--------------------------------------------------|
| `card-dealer`         | Haiku 4.5   | **Sentiers** ⭐ | Début de chapitre (mode game uniquement)         |
| `chapter-planner`     | Sonnet 4.6  | Claude Book    | Après card-dealer, produit les beats             |
| `branch-master`       | Opus 4.7    | **Sentiers** ⭐ | Après planner, génère 3-4 sentiers               |
| **HUMAIN**            | —           | —              | Choisit le sentier                               |
| `chapter-writer`      | Opus 4.7    | Claude Book    | Rédige le sentier choisi                         |
| `style-linter`        | Sonnet 4.6  | Claude Book    | Gate qualité (parallèle)                         |
| `character-reviewer`  | Haiku 4.5   | Claude Book    | Gate qualité (parallèle)                         |
| `continuity-reviewer` | Haiku 4.5   | Claude Book    | Gate qualité (parallèle)                         |
| `tension-tracker`     | Haiku 4.5   | **Sentiers** ⭐ | Après gates, score 0-100                         |
| `achievement-watcher` | Sonnet 4.6  | **Sentiers** ⭐ | Après tension-tracker, détecte les achievements  |
| `state-updater`       | Haiku 4.5   | Claude Book    | Snapshot d'état + maj de l'arbre narratif        |

## Détail par agent

### `card-dealer` ⭐

- **Fichier** : `.claude/agents/card-dealer.md`
- **Rôle** : pioche 3 cartes du `deck/active/`, applique les filtres
  contextuels, présente à l'auteur, écrit `cards_in_hand.md` et
  `.work/chapter-NN-cards-context.json`.
- **Mulligan** : 1×/chapitre.
- **Skip** : si l'auteur désactive le mode game.

### `chapter-planner`

- **Fichier** : `.claude/agents/chapter-planner.md`
- **Rôle** : produit les beats détaillés du chapitre depuis le synopsis,
  le plan, l'état courant, les hooks ouverts.
- **Sortie** : `.work/chapter-NN-plan.md`.

### `branch-master` ⭐

- **Fichier** : `.claude/agents/branch-master.md`
- **Rôle** : le cœur de Sentiers. Génère 3 ou 4 sentiers narratifs
  réellement différents. Hard gate de diversité (axes distincts).
- **Sortie** : `.work/chapter-NN-branches.json`.
- **Modes** : `interactive` (défaut, l'auteur choisit) ou `blind` (mood
  cards, l'agent choisit).

### `chapter-writer`

- **Fichier** : `.claude/agents/chapter-writer.md`
- **Rôle** : rédige le chapitre selon le plan + le sentier choisi + la
  bible. Respecte la carte jouée si présente.
- **Sortie** : `.work/chapter-NN-draft.md`.

### `style-linter`

- **Fichier** : `.claude/agents/style-linter.md`
- **Rôle** : vérification technique de conformité au `bible/style.md`.
  Lance d'abord le script Python `scripts/style/style_checker.py`, puis
  fait une revue manuelle ciblée.
- **Sortie** : `.work/chapter-NN-style-report.md` (PASS / FAIL).

### `character-reviewer`

- **Fichier** : `.claude/agents/character-reviewer.md`
- **Rôle** : vérifie traits, voix, savoirs, dynamiques relationnelles.
- **Sortie** : `.work/chapter-NN-character-report.md`.

### `continuity-reviewer`

- **Fichier** : `.claude/agents/continuity-reviewer.md`
- **Rôle** : timeline, espace, savoirs, objets, hooks ouverts depuis ≥5
  chapitres.
- **Sortie** : `.work/chapter-NN-continuity-report.md`.

### `tension-tracker` ⭐

- **Fichier** : `.claude/agents/tension-tracker.md`
- **Rôle** : score 0-100 + classification (`montée` / `pic` / `creux` /
  `plateau` / `descente`).
- **Heuristique** : signaux additifs et soustractifs pondérés.
- **Sortie** : append à `state/current/tension.json`.

### `achievement-watcher` ⭐

- **Fichier** : `.claude/agents/achievement-watcher.md`
- **Rôle** : détecte les achievements définis dans
  `achievements/definitions.json`.
- **Sortie** : append à `achievements/unlocked.jsonl` + rapport
  `.work/chapter-NN-achievements.md`.

### `state-updater`

- **Fichier** : `.claude/agents/state-updater.md`
- **Rôle** : crée `state/chapter-NN/` (clone depuis `state/current/`),
  met à jour les fichiers d'état, bascule le symlink, met à jour
  `tree/narrative-tree.json` (canonical + alternates).
- **Critique** : c'est le seul agent qui modifie `tree/narrative-tree.json`
  pendant l'écriture. Ne pas l'appeler en parallèle.

## Diagramme du flux

```
┌──────────────┐
│ card-dealer  │ (v0.3+, optionnel)
└──────┬───────┘
       ↓
┌──────────────┐
│ chapter-     │
│ planner      │
└──────┬───────┘
       ↓
┌──────────────┐
│ branch-      │ ⭐
│ master       │
└──────┬───────┘
       ↓
   👤 HUMAIN choisit
       ↓
┌──────────────┐
│ chapter-     │
│ writer       │
└──────┬───────┘
       ↓
   ┌───┴───┬──────────┐
   ↓       ↓          ↓
┌──────┐ ┌──────┐ ┌──────────┐
│style │ │chara │ │continuity│  (parallèle)
└──┬───┘ └──┬───┘ └──┬───────┘
   └───┬───┴────────┘
       ↓ (boucle si KO, max 3×)
┌──────────────┐
│ tension-     │ ⭐
│ tracker      │
└──────┬───────┘
       ↓
┌──────────────┐
│ achievement- │ ⭐
│ watcher      │
└──────┬───────┘
       ↓
┌──────────────┐
│ state-       │
│ updater      │ → met à jour tree/narrative-tree.json
└──────────────┘
```

## Ajouter un agent

1. Créer `.claude/agents/<nom>.md` avec frontmatter YAML.
2. Mettre à jour `CLAUDE.md` pour l'inclure dans le workflow.
3. Mettre à jour `docs/agents.md`.
4. Optionnel : étendre `docs/architecture.md` si l'agent introduit un
   nouveau type de fichier.
