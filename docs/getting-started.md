# Getting Started

Sentiers est un système agentique d'écriture de roman, où l'auteur joue son
propre livre dont il est le héros. Ce guide te fait passer de zéro à ton
premier chapitre validé.

## Prérequis

- [Claude Code](https://claude.com/claude-code) installé et logué
- `git`, `bash`, `jq`
- Pour l'export : `pandoc`, `xelatex` (optionnel)
- Pour la web UI (v0.2+) : Node 20+, `pnpm`

## Étape 1 — Cloner le seed

```bash
git clone https://github.com/wabab/sentiers.git mon-roman
cd mon-roman
```

Le repo arrive avec :
- la bible Bukowski / dirty realism pré-remplie (`bible/style.md`)
- 10 agents Claude Code (`.claude/agents/`)
- 4 decks de cartes twist (`deck/`)
- 7 achievements définis (`achievements/`)
- l'arbre narratif vide (`tree/narrative-tree.json`)

## Étape 2 — Personnaliser la bible

C'est l'étape la plus importante. **Investis ici 80 % de ton temps de
préparation.**

### `bible/style.md`

Si Bukowski ne te va pas, remplace par ton registre. Quelques modèles
possibles :

- Modiano : prose nostalgique, détails parisiens, distance brumeuse.
- Echenoz : ironie sourde, phrases sèches, décalage.
- Despentes : oralité, brutalité contrôlée, rythme rap.
- Ernaux : autofiction blanche, présent, neutralité.
- NDiaye : phrase longue qui s'enroule, ambivalence permanente.

Le fichier `style.md` doit contenir au moins :
- POV et temps verbaux (avec exemples).
- Longueur cible des phrases / paragraphes / chapitres.
- Tags de dialogue acceptés / interdits.
- Métriques cibles pour le `style-linter`.
- Au moins 5 extraits de référence annotés.

### `bible/structure.md`

Adapter l'arc narratif type à ton projet. Si tu fais un roman noir
classique, suivre la structure 4-actes proposée. Si tu fais de
l'autofiction, peut-être une structure plus libre.

### `bible/characters/`

Pour chaque personnage :

```bash
cp bible/characters/_template.md bible/characters/lucien.md
$EDITOR bible/characters/lucien.md
```

Les personnages doivent avoir :
- 3 traits permanents (max).
- Une voix distinctive en 2-3 exemples de répliques.
- Un comportement identifié sous stress.
- Un arc potentiel (sans le verrouiller).

### `bible/universe/`

Les lieux récurrents. Au moins 1-2 documentés.

## Étape 3 — Synopsis et plan

```bash
$EDITOR story/synopsis.md   # pitch en 3 paragraphes
$EDITOR story/plan.md       # découpage chapitre par chapitre, grain moyen
```

## Étape 4 — État initial

Le repo arrive avec `state/chapter-00/` et `state/current → chapter-00`
déjà initialisés. Édite les 4 fichiers d'état si tu veux poser une
situation initiale particulière (un narrateur déjà inscrit dans une
routine, des relations préexistantes…).

## Étape 5 — Lance le premier chapitre

Dans le repo, ouvre Claude Code :

```bash
cd mon-roman
claude
```

Puis demande :

```
Lance le chapitre 1.
```

L'orchestrateur va :

1. **(v0.3+)** Inviter `card-dealer` à piocher 3 cartes ; tu en gardes 1.
2. Inviter `chapter-planner` à produire les beats.
3. Inviter `branch-master` à produire 3-4 sentiers.
4. Te présenter les sentiers et te demander de choisir.
5. Inviter `chapter-writer` à rédiger ton sentier.
6. Lancer en parallèle les 3 reviewers (style, personnages, continuité).
7. Boucler si gates échouent (max 3 fois).
8. **(v0.2+)** Lancer `tension-tracker`.
9. **(v0.3+)** Lancer `achievement-watcher`.
10. Inviter `state-updater` à archiver l'état et mettre à jour l'arbre.
11. Te demander si tu continues au chapitre 2.

## Étape 6 — Lancer la web UI (optionnel, v0.2+)

```bash
cd ui
pnpm install
pnpm dev
```

Puis ouvre `http://localhost:3000` :

- **Arbre** : visualise les sentiers parcourus et abandonnés.
- **Composer** : choisis le prochain sentier (alternative à la CLI).
- **Tension** : courbe de tension par chapitre.
- **Rewind** : reviens à un chapitre passé.

## Étape 7 — Export final

Quand le roman est terminé :

```bash
bash scripts/export.sh
```

Génère `ebook/build/<titre>-<date>.{md,epub,pdf}` à partir de la branche
canonique de l'arbre.

## Conseils

- **Ne saute pas l'étape 2.** Une bible mal écrite produit une prose
  générique, et aucun nombre de cartes ou de sentiers ne corrigera ça.
- **Regarde les `pending_hooks`** régulièrement. Si trois promesses sont
  ouvertes depuis plus de cinq chapitres, ton roman commence à dériver.
- **Joue avec les cartes.** Le mode game n'est pas un gadget — il force
  des choix structurels que tu n'aurais pas faits seul.
- **Le rewind n'est pas un échec.** C'est l'essence de Sentiers. Si une
  branche te déçoit, reviens-y, l'arbre garde tout.
