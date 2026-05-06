#!/usr/bin/env bash
#
# Sentiers — Export final
#
# Linéarise la branche canonique de tree/narrative-tree.json puis appelle
# Pandoc pour générer EPUB, PDF et Markdown propre.
#
# Usage :
#   bash scripts/export.sh                # toutes les sorties
#   bash scripts/export.sh epub           # epub uniquement
#   bash scripts/export.sh pdf            # pdf uniquement
#   bash scripts/export.sh md             # markdown uniquement

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TREE_FILE="$REPO_ROOT/tree/narrative-tree.json"
BUILD_DIR="$REPO_ROOT/ebook/build"
mkdir -p "$BUILD_DIR"

# Prérequis
command -v jq >/dev/null 2>&1 || { echo "❌ jq requis : brew install jq / apt install jq"; exit 1; }

# Métadonnées
TITLE=$(jq -r '.title // "Sentiers — sans titre"' "$TREE_FILE")
AUTHOR=$(jq -r '.author // "Anonyme"' "$TREE_FILE")
SLUG=$(echo "$TITLE" | tr '[:upper:]' '[:lower:]' | tr ' ' '-' | tr -cd '[:alnum:]-')
DATE=$(date +%Y-%m-%d)

OUT_MD="$BUILD_DIR/${SLUG:-sentiers}-${DATE}.md"
OUT_EPUB="$BUILD_DIR/${SLUG:-sentiers}-${DATE}.epub"
OUT_PDF="$BUILD_DIR/${SLUG:-sentiers}-${DATE}.pdf"

# Construire la liste des chapitres canoniques dans l'ordre
mapfile -t NODES < <(jq -r '.canonical_path[]' "$TREE_FILE")

echo "📚 Export — $TITLE par $AUTHOR"
echo "   ${#NODES[@]} nœud(s) dans le chemin canonique"

# Concaténer en markdown propre
{
  echo "---"
  echo "title: \"$TITLE\""
  echo "author: \"$AUTHOR\""
  echo "date: \"$DATE\""
  echo "lang: fr-FR"
  echo "---"
  echo
  for node_id in "${NODES[@]}"; do
    file=$(jq -r --arg id "$node_id" '.nodes[$id].file // ""' "$TREE_FILE")
    [ -z "$file" ] && continue
    chapter_path="$REPO_ROOT/$file"
    if [ -f "$chapter_path" ]; then
      cat "$chapter_path"
      echo
      echo
    else
      echo "⚠️  Fichier manquant : $file" >&2
    fi
  done
} > "$OUT_MD"

echo "✅ Markdown : $OUT_MD"

TARGET="${1:-all}"

if [ "$TARGET" = "all" ] || [ "$TARGET" = "epub" ]; then
  if command -v pandoc >/dev/null 2>&1; then
    pandoc "$OUT_MD" -o "$OUT_EPUB" --metadata=lang:fr-FR
    echo "✅ EPUB : $OUT_EPUB"
  else
    echo "⚠️  pandoc non installé — skip EPUB"
  fi
fi

if [ "$TARGET" = "all" ] || [ "$TARGET" = "pdf" ]; then
  if command -v pandoc >/dev/null 2>&1; then
    pandoc "$OUT_MD" -o "$OUT_PDF" \
      --metadata=lang:fr-FR \
      --pdf-engine=xelatex 2>/dev/null \
      || pandoc "$OUT_MD" -o "$OUT_PDF" --metadata=lang:fr-FR
    echo "✅ PDF : $OUT_PDF"
  else
    echo "⚠️  pandoc non installé — skip PDF"
  fi
fi

echo "🎉 Export terminé."
