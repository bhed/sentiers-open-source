# `tree/narrative-tree.json`

Sérialisation de l'arbre narratif. Chaque chapitre validé devient un node ;
les sentiers non choisis aussi (avec `canonical: false`).

## Schéma

```json
{
  "version": "1",
  "title": "Titre du roman",
  "author": "Nom de l'auteur",
  "created_at": "ISO8601",
  "updated_at": "ISO8601",
  "root": "c0",
  "canonical_path": ["c0", "c1-a", "c2-c", "c3-a"],
  "nodes": {
    "<id>": {
      "chapter": 1,
      "branch_id": "a",
      "kind": "chapter | synopsis",
      "parent": "<parent_id>",
      "children": ["<child_id>", ...],
      "title": "Titre court",
      "canonical": true,
      "file": "story/chapters/01-titre.md",
      "tension": 42,
      "register": "Bukowski / Despentes / Echenoz / etc.",
      "card_played": "tchekhov | null",
      "hooks_opened": ["jardin/mémoire"],
      "hooks_closed": [],
      "achievements": ["tchekhov-accompli"],
      "created_at": "ISO8601"
    }
  }
}
```

## Convention d'identifiants

- `c0` : node racine (synopsis / état initial)
- `c<N>-<branch_id>` : node de chapitre (ex: `c1-a`, `c2-custom`)
- `c<N>-rewind-<k>` : marker de rewind explicite (rare)

## Règles de mise à jour

1. À chaque chapitre validé, `state-updater` ajoute le node correspondant et
   met à jour `canonical_path`.
2. Les sentiers non choisis sont ajoutés comme enfants du parent avec
   `canonical: false`.
3. Lors d'un rewind à C(N-k), tous les nodes sur le chemin rewindé deviennent
   `canonical: false` et `canonical_path` est tronqué.
4. Le fichier ne doit jamais être édité à la main pendant l'écriture —
   uniquement via `state-updater` ou la web UI.
