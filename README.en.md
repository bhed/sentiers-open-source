# Sentiers EN

> *"In all fictional works, each time a man is confronted with several alternatives, he chooses one and eliminates the others; in the fiction of Ts'ui Pên, he chooses—simultaneously—all of them."*
> — Jorge Luis Borges, *The Garden of Forking Paths*

**An agentic novel-writing system, where the author plays their own Choose-Your-Own-Adventure — while the agents guarantee literary quality.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE) [![Built on Claude Code](https://img.shields.io/badge/built%20on-Claude%20Code-D4A27F)](https://claude.com/claude-code) [![Status](https://img.shields.io/badge/status-alpha-orange.svg)]()

🇬🇧 English | 🇫🇷 [Français](README.md)

-----

## Why Sentiers

Existing agentic writing tools (InkOS, Claude Book, LibriScribe, CreAgentive) have agents write a novel while the human validates at the end of the chain. *You accept or reject.* Real narrative agency — the kind that comes from **choosing a direction among several possible ones** — stays out of the process.

Conversely, AI gamebook generators (NovelistAI, Talefy, AI Dungeon) produce a playable artifact for an end reader. The result isn't a novel — it's a textual toy.

**Sentiers reconciles the two.**

While writing, the author experiences their text as a *Choose-Your-Own-Adventure book*: at each chapter, several narrative branches open up, the author picks one, the agents execute it with rigor. The state snapshot allows going back, exploring another branch, comparing.

> The **process** is gamified.
> The **product** is a linear novel.

That's the only distinction that matters, and nobody makes it.

-----

## The key moment

This is what the author sees, at each chapter:

```
─────────────────────────────────────────────────
 Chapter 12 — Lucien's Return
 Narrative tension : ▓▓▓▓▓▓▓░░░  72/100  (rising)
 Open promises : 4 · Cards in hand : 2
─────────────────────────────────────────────────

 Three paths open up:

 [A] Immediate confrontation
     Lucien reveals he knows Marie's secret.
     Despentes register, brutal scene, tense dialogue.
     → Speeds up the main arc by 2 chapters.
     ⚠ Risk: burns out the slow-burn built since C5.

 [B] Pretenses
     Lucien feigns ignorance, proposes a dinner.
     Society scene in Echenoz mode, muted irony.
     → Pushes the revelation to C15.
     ⚠ Risk: may feel stretched.

 [C] Marie absent
     Refocuses on Lucien alone, interior monologue.
     Reintroduces the garden motif (foreshadowed in C2, C7).
     → Allows honoring promise #2 (garden/memory).
     ⚠ Risk: breaks the reader's expected rhythm.

 [✎] Customize — write your own direction.
 [↶] Go back to C11 and explore another branch.

 Your choice › _
```

The author clicks. The `chapter-writer` executes. The reviewers (style, continuity, characters) pass through. The chapter writes itself. And the narrative tree builds, branch after branch.

-----

## How it works

Sentiers is a **fork of [Claude Book](https://github.com/ThomasHoussin/Claude-Book)**. We keep its solid foundation (permanent bible, state versioned by chapter, reviewer agents, snapshots) and add three layers:

```
        ┌──────────────────────────────────────────┐
        │  LAYER 1 — CHOICE ENGINE                 │
        │  branch-master · the author chooses      │
        └────────────────┬─────────────────────────┘
                         ↓
        ┌──────────────────────────────────────────┐
        │  LAYER 0 — CLAUDE BOOK (inherited)       │
        │  planner · writer · linters · state      │
        └────────────────┬─────────────────────────┘
                         ↓
        ┌──────────────────────────────────────────┐
        │  LAYER 2 — GAME LAYER                    │
        │  cards · gauge · achievements · rewind   │
        └────────────────┬─────────────────────────┘
                         ↓
        ┌──────────────────────────────────────────┐
        │  LAYER 3 — WEB UI (Next.js)              │
        │  narrative tree · cards · live gauge     │
        └──────────────────────────────────────────┘
```

### Chapter flow

1. **`chapter-planner`** *(Claude Book)* — produces the chapter beats from the bible and current state
1. **`branch-master`** ⭐ *(new)* — proposes 3-4 narrative directions with register, consequences, risks
1. **HUMAN** — chooses, customizes, or rewinds
1. **`chapter-writer`** *(Claude Book)* — executes the chosen branch following `bible/style.md`
1. **`style-linter` · `character-reviewer` · `continuity-reviewer`** *(parallel)* — quality gates
1. **`tension-tracker`** ⭐ *(new)* — annotates narrative tension 0-100
1. Loop if gates fail (max 3 iterations)
1. **`state-updater`** — archives `state/chapter-NN/`, appends to `timeline/`, updates `pending_hooks.md`

-----

## The agents

| Agent                 | Origin         | Role                                                  |
|-----------------------|----------------|-------------------------------------------------------|
| `chapter-planner`     | Claude Book    | Narrative beats from synopsis + bible                 |
| `branch-master`       | **Sentiers** ⭐| Generates 3-4 possible paths + risks                  |
| `chapter-writer`      | Claude Book    | Writes the chosen branch, register from `bible/style.md` |
| `style-linter`        | Claude Book    | Verifies conformity with the style guide              |
| `character-reviewer`  | Claude Book    | Coherence of characters and their voice               |
| `continuity-reviewer` | Claude Book    | Temporal and spatial logic                            |
| `tension-tracker`     | **Sentiers** ⭐| Measures narrative tension chapter by chapter         |
| `card-dealer`         | **Sentiers** ⭐| Draws available twist cards for the author            |
| `achievement-watcher` | **Sentiers** ⭐| Detects literary feats accomplished                   |
| `state-updater`       | Claude Book    | Archives state, updates timeline                      |

-----

## Game mechanics

### 🃏 Twist cards

At each chapter, 3 cards are randomly drawn from an editable deck. The author keeps one and must play it within the next two chapters.

```
deck/
├── revelation.md          # "A long-hidden truth surfaces."
├── ellipse-temporelle.md  # "Jump three months forward."
├── point-de-vue.md        # "Switch to a secondary character."
├── tchekhov.md            # "Plant an object that must fire in C+5."
├── ironie-tragique.md     # "The reader knows, the character doesn't."
├── motif-recurrent.md     # "Reintroduce a motif already planted."
├── prolepse.md            # "Insert a flash forward."
└── monologue.md           # "Give 800 words of interior monologue."
```

The deck is forkable. Each literary school could have its own (Oulipo, Nouveau Roman, Noir, Regency Romance…).

### 📈 Tension gauge

A `tension-tracker` agent rates each chapter out of 100, and the author sees their narrative curve in real time — useful for spotting soft middles, unprepared peaks, deflating chapter endings. Inspired by Larry Brooks (*Story Engineering*) and Dan Harmon (*Story Circle*) without imposing structure.

### 🏆 Achievements

Automatically detected by `achievement-watcher`:

- 🎯 **Chekhov accomplished** — an object planted 5+ chapters ago has fired
- 🌀 **Promise honored** — a hook open for 3+ chapters resolved
- 🧊 **Slow burn** — 7 chapters of rising tension without premature peak
- 🪞 **Successful inversion** — a character acts against their dominant trait and it's justified
- 🔇 **Anti-deus ex machina** — 10 consecutive chapters without forced narrative intervention
- 📜 **Holorhyme placed** *(FR special)* — a sophisticated phonetic pun integrated without breaking the diegesis

### 🌫️ "Blind branch" mode

For days when the author wants to be surprised: they just pick a mood card (`melancholy`, `acceleration`, `silence`, `fracture`, `tenderness`) without seeing detailed options. `branch-master` chooses for them.

### ↶ Narrative rewind

Inherited from Claude Book (`state/chapter-NN/`). At any moment, return to a past chapter to explore another branch. The narrative tree builds in the background; at final export, the author chooses the canonical branch.

-----

## Quickstart

> **Prerequisites**: [Claude Code](https://claude.com/claude-code) installed and logged in, `git`, `pandoc` (for ebook export).
> **OS**: macOS, Linux. Windows via WSL.

```bash
# Clone the seed
git clone https://github.com/wabab/sentiers.git
cd sentiers
code .   # or cursor . / open .

# Run Claude Code in the folder — CLAUDE.md (orchestrator) loads automatically
```

### First chapter

1. Edit `bible/style.md` — invest 80% of your time here. Put real annotated excerpts.
1. Create your characters: `cp bible/characters/_template.md bible/characters/lucien.md`
1. Write `story/synopsis.md` and `story/plan.md`
1. Initialize `state/template/` and the `state/current/` symlink
1. In Claude Code: `Run chapter 1`

The orchestrator will:

- Plan the beats
- Propose 3-4 paths
- Wait for your choice
- Write and review
- Save state and propose the next chapter

### Launching the web UI *(v0.2+)*

```bash
cd ui
pnpm install
pnpm dev
# → http://localhost:3000
```

The UI reads the repo directly and shows you the narrative tree, the tension gauge, the cards in hand, the achievements.

-----

## Repo structure

```
sentiers/
├── CLAUDE.md                   # Orchestrator — main entry point
├── .claude/
│   ├── agents/                 # 10 agent definitions (md + YAML frontmatter)
│   │   ├── branch-master.md   ⭐ Generates the paths
│   │   ├── chapter-writer.md
│   │   ├── tension-tracker.md ⭐
│   │   ├── card-dealer.md     ⭐
│   │   └── achievement-watcher.md ⭐
│   └── skills/                 # Reusable skills inherited from Claude Book
├── bible/                      # PERMANENT — doesn't change during writing
│   ├── style.md                # ← the file that determines 80% of quality
│   ├── structure.md
│   ├── characters/
│   └── universe/
├── state/                      # TRANSIENT — versioned by chapter
│   ├── current/                # symlink → latest state
│   └── chapter-NN/             # snapshots
├── story/
│   ├── synopsis.md
│   ├── plan.md
│   ├── chapters/               # The canonical novel (chosen branch)
│   └── alternates/             # Paths explored but not retained
├── tree/                       # Serialized narrative tree (JSON)
│   └── narrative-tree.json
├── deck/                       # Forkable twist card decks
│   ├── default/
│   ├── oulipo/
│   ├── nouveau-roman/
│   └── romance-regence/
├── achievements/               # Definitions and detections
├── timeline/                   # Append-only event log
├── ebook/                      # EPUB/MOBI export
└── ui/                         # Next.js Web UI (v0.2+)
    ├── app/
    └── lib/
```

-----

## Differentiation

|                            | Sentiers | Claude Book / InkOS | NovelistAI / Talefy | AI Dungeon  |
|----------------------------|:--------:|:-------------------:|:-------------------:|:-----------:|
| Multi-agent quality        | ✅       | ✅                  | ❌                  | ❌          |
| HITL via narrative choice  | ✅       | ⚠ binary            | ❌                  | ⚠ free-form |
| Output = linear novel      | ✅       | ✅                  | ❌ gamebook         | ❌ game     |
| Game mechanics             | ✅       | ❌                  | ⚠ for the reader    | ⚠           |
| State rewind               | ✅       | ✅                  | ❌                  | ❌          |
| Editorial decks            | ✅       | ❌                  | ❌                  | ❌          |
| Open source MIT            | ✅       | ✅                  | ❌                  | ❌          |
| French prosody focus       | ✅       | ⚠                   | ❌                  | ❌          |

-----

## Roadmap

### v0.1 — *The single path*

- [x] Fork Claude Book
- [x] `branch-master` agent operational
- [x] Insertion in the orchestrator (CLAUDE.md)
- [x] Working CLI: 3-4 paths proposed at each chapter
- [ ] End-to-end test on a 5-chapter mini-novel *(blocked on the author)*

### v0.2 — *The forest expands*

- [x] `tension-tracker` agent
- [x] Narrative tree serialization (`tree/narrative-tree.json`)
- [x] Minimal Web UI (Next.js): tree + choice cards + gauge
- [x] Rewind mode exposed in UI

### v0.3 — *The game begins*

- [x] Twist cards (`default` deck, 8 cards)
- [x] Blind branch mode (spec in branch-master + CLAUDE.md)
- [x] Basic achievements (7 achievements)
- [x] Alternative decks: `oulipo`, `nouveau-roman`, `romance-regence`

### v1.0 — *Publication*

- [x] Final export that linearizes the canonical branch to EPUB/PDF
- [x] Complete documentation (`docs/`)

### Ideas for later

- 🎴 Deck marketplace (Noir, Sci-Fi, thriller, autofiction)
- 🌐 Collaborative mode (two authors, two paths, final merge)
- 🔬 Cross-model verification (another model audits each branch)
- 🎙️ Voice dictation for choices
- 🧠 Persona-readers: a panel of synthetic readers evaluates the chapter before proposing the next *(bridge to the `lectorat` project)*
- 📚 External plagiarism check (similarity check against Google Books)

-----

## Stack

- **Runtime**: [Claude Code](https://claude.com/claude-code) (agent orchestration)
- **Model**: Claude Opus 4.7 for the writer, Haiku 4.5 for the linters
- **Base**: fork of [Claude Book](https://github.com/ThomasHoussin/Claude-Book) (MIT)
- **UI** *(v0.2+)*: Next.js 15, Tailwind, shadcn/ui, D3 for the tree, mobile-first responsive, anti AI-slop pattern
- **Export**: Pandoc (EPUB), Calibre (MOBI/AZW3)
- **Anti-slop** *(optional)*: bridge to a perplexity check (to be wired)

### Estimated cost

With prompt caching enabled and per-agent routing:

| Profile               | Cost per chapter | 30-chapter novel |
|-----------------------|------------------|------------------|
| All Opus              | ~€2.00           | ~€60             |
| Sonnet/Haiku routing  | ~€0.50           | ~€15             |
| Routing + batch API   | ~€0.30           | ~€9              |

For comparison: human manuscript editor = €800-2000 per novel.

-----

## Inspirations

- **[Claude Book](https://github.com/ThomasHoussin/Claude-Book)** by Thomas Houssin — the foundation, the multi-agent setup, the bible, the versioned state
- **[InkOS](https://github.com/Narcooo/inkos)** by Narcooo — the *three truth files*, the promise tracker, the idea of self-correcting gates
- **Jorge Luis Borges** — *The Garden of Forking Paths* (1941)
- **Choose Your Own Adventure** (Edward Packard, 1979) and **Fighting Fantasy** (Jackson & Livingstone, 1982) — the gamebook mechanic
- **Magic: The Gathering** — editorial decks, the draw, the mulligan, scoring
- **Oulipo** — constraint as liberation
- **Larry Brooks** *Story Engineering* and **Dan Harmon** *Story Circle* — the tension gauge
- **Chekhov** — *"If in the first act you have hung a pistol on the wall, then in the following one it should be fired."*

-----

## Contributing

Contributions are welcome, especially:

- 🃏 **New twist card decks** (literary school, genre, register)
- 🎯 **New achievement definitions**
- 🤖 **New reviewer agents** (rhythm, dialogue, sensoriality, point of view)
- 📝 **Improvements to `bible/style.md`** annotated (Houellebecq, Modiano, Ernaux, Despentes, NDiaye…)
- 🐛 **Bugs** and orchestrator improvements

```bash
# Dev setup
git clone https://github.com/wabab/sentiers.git
cd sentiers
# Everything is markdown + JSON — no build for the agents part
# For the web UI:
cd ui && pnpm install && pnpm dev
```

See [CONTRIBUTING.md](CONTRIBUTING.md).

-----

## License

[MIT](LICENSE) — do whatever you want, attribute, that's it.

-----

## Author

**Baptiste Hédiard** ([@wabab](https://github.com/wabab)) — Fork of ([Claude-Book by ThomasHoussin](https://github.com/ThomasHoussin/Claude-Book)), coded with Claude Code.

If Sentiers helps you write a novel, I'd love to read it. Open an issue or write me at baptiste@hediard.pm

-----

> *"This network of times which approached one another, forked, broke off, or were unaware of one another for centuries, embraces all possibilities."*
> — Borges, again.
