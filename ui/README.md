# Sentiers — Web UI

Next.js 15 + Tailwind + D3. Lit le repo parent en lecture/écriture (FS direct).
Pas de DB.

## Démarrer

```bash
pnpm install
pnpm dev
# → http://localhost:3000
```

## Structure

- `app/` — pages App Router
  - `page.tsx` — accueil (titre, auteur, stats arbre)
  - `tree/` — arbre narratif (D3 force-directed)
  - `compose/` — choix de sentier (lit `.work/chapter-NN-branches.json`)
  - `tension/` — courbe de tension par chapitre
  - `rewind/` — chemin canonique + bouton rewind
  - `api/` — routes API (lecture du repo, écriture des choix dans `.work/`)
- `components/` — composants client
  - `TreeView.tsx` — D3 force-graph
  - `BranchPicker.tsx` — sélection d'un sentier + POST `/api/branches`
  - `TensionChart.tsx` — courbe D3
  - `RewindControls.tsx` — sélection + POST `/api/tree`
- `lib/repo.ts` — accès lecture au dépôt (tree, tension, branches, hooks, cards)

## Conventions

- Mobile-first.
- Sobre : typographie Inter (corps) + Fraunces (titres). Pas de gradient.
- Bordures fines (1px ink-200), arrondis quasi nuls (2px), accent
  unique #c25d3d (orange brûlé).
- Pas de dépendance UI lourde — Tailwind seul suffit.

## Communication avec l'orchestrateur

L'UI ne lance pas d'agents. Elle écrit dans `.work/` :

- `chapter-choice.json` — quand l'auteur choisit un sentier
- `rewind-request.json` — quand l'auteur demande un rewind

L'orchestrateur Claude Code lit ces fichiers et reprend la main. C'est un
contrat de fichiers, pas une intégration en temps réel — délibérément
simple.

## Roadmap UI

- v0.2 : 3 vues + rewind ✅
- v0.2.5 : preview chapitre dans la vue Tree (clic node)
- v0.3 : main de cartes affichée + mulligan, achievements unlocked
- v0.4 : édition `bible/style.md` directe dans l'UI
