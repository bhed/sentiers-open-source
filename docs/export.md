# Export final

Quand le roman est terminé (ou à tout moment, pour preview), exporter la
**branche canonique** de l'arbre narratif en EPUB / PDF / Markdown.

## Prérequis

- `jq` (parser le JSON de l'arbre)
- `pandoc` (génération EPUB / PDF) — optionnel mais recommandé
- `xelatex` ou autre moteur LaTeX (pour PDF) — optionnel

```bash
# macOS
brew install jq pandoc
brew install --cask mactex          # pour PDF

# Linux
apt install jq pandoc texlive-xetex
```

## Lancer l'export

```bash
bash scripts/export.sh
```

Ce que ça fait :

1. Lit `tree/narrative-tree.json` et extrait `canonical_path`.
2. Concatène les fichiers `story/chapters/NN-slug.md` listés dans le
   chemin canonique, dans l'ordre.
3. Génère 3 sorties dans `ebook/build/` :
   - `<titre>-<date>.md` — markdown propre, frontmatter pandoc
   - `<titre>-<date>.epub`
   - `<titre>-<date>.pdf`

## Options

```bash
bash scripts/export.sh epub    # EPUB seul
bash scripts/export.sh pdf     # PDF seul
bash scripts/export.sh md      # Markdown seul
bash scripts/export.sh all     # Tout (défaut)
```

## Personnaliser le rendu

Pour customiser la mise en page EPUB / PDF :

1. Créer `ebook/templates/epub.css` (styles pour EPUB).
2. Créer `ebook/templates/pdf.tex` (template LaTeX pour PDF).
3. Modifier `scripts/export.sh` pour les passer à pandoc :

```bash
pandoc "$OUT_MD" -o "$OUT_EPUB" --css ebook/templates/epub.css
pandoc "$OUT_MD" -o "$OUT_PDF" --template ebook/templates/pdf.tex
```

## Sortie type

```
$ bash scripts/export.sh
📚 Export — Le retour de Lucien par Baptiste Hédiard
   24 nœud(s) dans le chemin canonique
✅ Markdown : ebook/build/le-retour-de-lucien-2026-05-05.md
✅ EPUB    : ebook/build/le-retour-de-lucien-2026-05-05.epub
✅ PDF     : ebook/build/le-retour-de-lucien-2026-05-05.pdf
🎉 Export terminé.
```

## Cas particuliers

### Roman incomplet
Si tous les chapitres prévus ne sont pas encore écrits, l'export linéarise
quand même ce qui existe. Utile pour des previews intermédiaires.

### Branche alternative
Pour exporter une branche alternative (non canonique), il faut d'abord
modifier `canonical_path` dans `tree/narrative-tree.json`, puis relancer
l'export. Garder une copie de l'arbre original avant.

### MOBI / AZW3 (Kindle)
Pandoc ne génère pas MOBI directement. Convertir l'EPUB :

```bash
ebook-convert ebook/build/livre.epub ebook/build/livre.mobi
```

(nécessite Calibre installé)
