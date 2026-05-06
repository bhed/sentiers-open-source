# `deck/`

Decks de cartes twist (forkables).

## Decks fournis

- `default/` — 8 cartes universelles (Tchekhov, ellipse, motif, prolepse, etc.)
- `oulipo/` — contraintes oulipiennes (lipogramme, S+7, palindrome…)
- `nouveau-roman/` — techniques du Nouveau Roman (focalisation neutre, dilation)
- `romance-regence/` — tropes de la romance régence (lettre interceptée, bal masqué…)

## Choisir un deck actif

L'orchestrateur lit `deck/active/` (un symlink). Pour activer le deck
`oulipo` :

```bash
cd deck && rm -f active && ln -s oulipo active
```

Ou pour mélanger plusieurs decks, créer un dossier `deck/custom/` qui
agrège les cartes voulues, et faire pointer `active` dessus.

## Ajouter un deck

Voir [CONTRIBUTING.md](../CONTRIBUTING.md). Format de carte :

```markdown
---
id: nom-canonique
title: Titre lisible
weight: 1.0
must_resolve_within: 3
tags: [structure, voix]
---

# Titre

Description en 2-3 phrases.

## Comment la jouer
...

## Pour le branch-master
...

## Exemples
...
```
