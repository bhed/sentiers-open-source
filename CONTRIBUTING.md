# Contribuer à Sentiers

Merci de l'intérêt. Sentiers est un projet ouvert, fork de ([Claude-Book par ThomasHoussin](https://github.com/ThomasHoussin/Claude-Book)). Voici comment
contribuer utilement.

## Setup

```bash
git clone https://github.com/wabab/sentiers.git
cd sentiers
# Pour la partie agents : rien à installer, tout est markdown + JSON
# Pour la web UI :
cd ui && pnpm install && pnpm dev
```

## Les contributions les plus utiles

### 🃏 Nouveaux decks de cartes twist

Un deck = un dossier dans `deck/`. Chaque carte = un fichier `.md` avec
frontmatter :

```markdown
---
id: nom-canonique
title: Titre lisible
weight: 1.0          # poids relatif dans la pioche
must_resolve_within: 3   # nombre max de chapitres avant résolution
tags: [structure, point-de-vue]
---

# Titre de la carte

Description claire de la contrainte ou du twist en 2-3 phrases.

## Comment l'auteur doit la jouer
Indications concrètes pour le branch-master.

## Exemples littéraires
- *Madame Bovary* (Flaubert) chapitre X
- *La Modification* (Butor)
```

Ouvrir une PR avec ton deck dans `deck/<nom-école-littéraire>/`.

### 🎯 Nouveaux achievements

Éditer `achievements/definitions.json` :

```json
{
  "id": "holorime-place",
  "title": "Holorime placé",
  "description": "Un calembour phonétique sophistiqué intégré sans casser la diégèse.",
  "icon": "📜",
  "detector": "achievement-watcher",
  "criteria": {
    "type": "phonetic-pun",
    "min_syllables": 4,
    "diegetic_break_threshold": 0
  }
}
```

L'`achievement-watcher` doit savoir détecter ton critère. Si c'est un nouveau
type de détection, il faudra étendre l'agent (PR séparée).

### 🤖 Nouveaux agents reviewers

Sentiers en a 10. On peut en ajouter pour des dimensions non couvertes :
rythme, dialogue, sensorialité, point de vue, anachronismes. Format :
`.claude/agents/<nom>.md` avec frontmatter standard Claude Code (voir les
agents existants comme exemples).

### 📝 Améliorer `bible/style.md`

C'est le fichier qui détermine 80 % de la qualité. Une bible bien annotée
avec des extraits de Houellebecq, Modiano, Ernaux, Despentes, NDiaye, Bukowski,
Carver, etc. fait toute la différence. Les PRs « bible templates par registre »
sont les bienvenues — préfère un dossier `bible/templates/<registre>/` plutôt
que de modifier le `style.md` actif.

### 🐛 Bugs et améliorations de l'orchestrateur

Si l'orchestration coince (un agent qui boucle, un sentier mal généré, un
state corrompu), ouvre une issue avec :

- la sortie de l'agent fautif (`.work/`)
- l'état au moment du bug (`state/chapter-NN/`)
- ce qui était attendu

## Convention de commit

Format Conventional Commits :

```
type(scope): sujet

corps optionnel.

footer optionnel.
```

Types : `feat`, `fix`, `docs`, `chore`, `refactor`, `test`.
Scopes courants : `agents`, `deck`, `ui`, `bible`, `orchestrator`, `export`.

## Tests

- **Agents** : pas de tests automatisés ; tester en lançant un mini-roman 3 chapitres.
- **Scripts Python** (`scripts/style/`) : `cd scripts/style && uv run pytest`.
- **UI** (`ui/`) : `pnpm test` (Vitest).

## Code of conduct

Pas de tolérance pour la condescendance, le sexisme, le racisme. On parle de
littérature : on est polis ou on s'en va.

## Licence des contributions

En soumettant une PR, tu acceptes que ton code soit redistribué sous MIT.
