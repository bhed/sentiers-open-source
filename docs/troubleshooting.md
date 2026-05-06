# Troubleshooting

## Windows : `ENOENT: state/current/tension.json` (ou autre fichier d'état)

**Symptôme** : la web UI plante avec une erreur ENOENT sur `state/current/<fichier>`.

**Cause** : Git sur Windows ne crée pas de vrais symlinks par défaut. À la
place, il matérialise `state/current` comme un fichier texte de ~10 octets
contenant le nom de la cible (`chapter-00`). Toute lecture de
`state/current/<fichier>` échoue parce qu'on essaie d'ouvrir un sous-fichier
d'un fichier.

**Trois solutions, par préférence croissante :**

### 1. Solution rapide : utiliser le script de réparation

```bash
bash scripts/fix-state-symlink.sh
```

Recrée le symlink. Sur Windows, exige Git Bash avec
`MSYS_WINSYMLINKS=nativestrict` (mode développeur Windows activé) ou
PowerShell admin.

### 2. Activer les symlinks Git pour de bon (Windows)

```bash
# Activer le support symlink dans Git
git config --global core.symlinks true

# Re-checkout pour que git matérialise le symlink correctement
git rm --cached state/current
git checkout -- state/current
```

Prérequis :
- Git ≥ 2.10
- Mode développeur Windows activé (Paramètres → Mise à jour & Sécurité →
  Pour les développeurs → Mode développeur), OU privilèges admin.

### 3. Code-side fallback (déjà en place)

`ui/lib/repo.ts` a une fonction `resolveCurrentStateDir()` qui tolère :
- les vrais symlinks (Linux/macOS),
- les fichiers texte (Windows sans symlinks),
- les dossiers réels,
- l'absence totale → fallback sur le dernier `state/chapter-NN/` trouvé.

Donc l'UI tourne même si le symlink est cassé. Mais l'orchestrateur
Claude Code, lui, fait `ln -s chapter-NN current` à chaque
`state-updater` — ce qui ne fonctionnera pas non plus sans symlinks.
**Solution recommandée pour Windows : activer les symlinks (option 2).**

---

## `pnpm dev` plante sur React 19 / Next 15

**Symptôme** : erreurs de typage ou de runtime au démarrage.

**Cause** : versions Node trop anciennes.

**Solution** : Node 20+ (LTS). Vérifie avec `node -v`.

```bash
# macOS
brew install node@20

# Linux (via nvm)
nvm install 20 && nvm use 20

# Windows (via fnm ou volta)
fnm install 20 && fnm use 20
```

---

## L'agent `branch-master` produit des sentiers trop similaires

**Symptôme** : les 3 sentiers diffèrent à peine (mêmes registres, mêmes
conséquences).

**Diagnostic** : la bible n'est pas assez riche, ou l'état courant est
trop pauvre pour permettre de la diversité.

**Solutions** :
1. **Étoffer `bible/style.md`** : si le registre n'est pas distinct
   (Bukowski vs Modiano vs Despentes), l'agent ne sait pas varier.
2. **Documenter au moins un personnage secondaire** : sans ça, la carte
   `point-de-vue` est filtrée et l'axe « focalisation » disparaît.
3. **Vérifier `pending_hooks.md`** : si aucune promesse n'est ouverte,
   `branch-master` n'a pas d'axe de tension à honorer.
4. Demander explicitement : « relance branch-master, exige plus de
   diversité de registre ».

---

## L'export Pandoc plante sur PDF

**Symptôme** : `bash scripts/export.sh` génère MD et EPUB mais pas PDF.

**Cause** : pas de moteur LaTeX installé.

**Solution** :

```bash
# macOS
brew install --cask mactex

# Linux
apt install texlive-xetex texlive-fonts-recommended

# Windows
choco install miktex
```

Pandoc utilisera `xelatex` automatiquement (mieux pour les caractères
accentués).

---

## Le rewind ne re-pointe pas le symlink

**Symptôme** : on rewind vers C5 mais `state/current` continue de pointer
vers C8.

**Cause** : l'orchestrateur Claude Code n'a pas exécuté la procédure de
rewind documentée dans `CLAUDE.md`. Vérifier que tu as bien dit *« rewind
vers le chapitre N »* explicitement.

**Solution manuelle** :

```bash
cd state
rm current
ln -s chapter-05 current
# Marquer aussi les nodes orphelins comme canonical: false dans tree/narrative-tree.json
```

Sur Windows, utiliser `scripts/fix-state-symlink.sh chapter-05`.
