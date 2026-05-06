# `story/alternates/`

Sentiers explorés par `branch-master` mais non choisis par l'auteur. Ils sont
préservés pour l'arbre narratif et pour permettre les rewinds *vers* ces
branches abandonnées.

## Convention de nommage

```
cNN-branch-X-slug.md
```

- `NN` : numéro de chapitre (zéro-padding)
- `X` : identifiant du sentier (`a`, `b`, `c`, `d`, `custom`)
- `slug` : titre raccourci en kebab-case

Exemple : `c12-branch-b-faux-semblants.md`

Chaque fichier contient :

1. Le frontmatter (chapitre, branch_id, registre, date, raison du non-choix)
2. Le résumé proposé par `branch-master`
3. (Optionnel) la rédaction si elle a été lancée puis abandonnée
