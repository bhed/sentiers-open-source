# `ebook/`

Sortie de l'export final (EPUB, PDF, MOBI). Le script `scripts/export.sh`
linéarise la branche canonique de `tree/narrative-tree.json` puis appelle
Pandoc.

```bash
bash scripts/export.sh
# Génère :
#   ebook/build/<title>.epub
#   ebook/build/<title>.pdf
#   ebook/build/<title>.md   (concaténation propre des chapitres canoniques)
```

Voir `docs/export.md` pour les options.
