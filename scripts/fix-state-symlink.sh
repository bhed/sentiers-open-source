#!/usr/bin/env bash
#
# Sentiers — Réparation du symlink state/current
#
# Sur Windows (sans core.symlinks), git checkout matérialise le symlink
# `state/current` comme un fichier texte de ~10 octets contenant le nom de
# la cible (ex : "chapter-00"). Ce script :
#   - détecte si state/current est un fichier (cas Windows) ou cassé
#   - le supprime
#   - recrée un vrai symlink (ou une jonction Windows)
#   - vise par défaut le dernier state/chapter-NN/ trouvé
#
# Usage :
#   bash scripts/fix-state-symlink.sh                # auto (dernier chapter-NN)
#   bash scripts/fix-state-symlink.sh chapter-05     # cible explicite

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
STATE_DIR="$REPO_ROOT/state"
TARGET="${1:-}"

if [ -z "$TARGET" ]; then
  TARGET=$(ls -1 "$STATE_DIR" | grep -E '^chapter-[0-9]+$' | sort | tail -1 || true)
  if [ -z "$TARGET" ]; then
    echo "❌ Aucun state/chapter-NN/ trouvé. Initialise d'abord : cp -r state/template state/chapter-00"
    exit 1
  fi
fi

if [ ! -d "$STATE_DIR/$TARGET" ]; then
  echo "❌ Cible $STATE_DIR/$TARGET introuvable."
  exit 1
fi

cd "$STATE_DIR"

# Supprimer l'éventuel current existant (fichier, lien cassé, ou bon lien)
if [ -e current ] || [ -L current ]; then
  rm -f current
fi

# Créer le symlink — sous Windows Git Bash, ln -s peut produire une copie ;
# si MSYS_WINSYMLINKS=nativestrict est défini, on a un vrai symlink natif.
ln -s "$TARGET" current

echo "✅ state/current → $TARGET"
echo "   Vérifie avec :  ls -la $STATE_DIR/current"
