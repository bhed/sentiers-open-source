# `state/template/`

Modèle d'état initial. Au lancement du premier chapitre, l'orchestrateur
copie ce dossier vers `state/chapter-00/` (ou directement `state/chapter-01/`
selon ta préférence) et crée le symlink `state/current` pointant vers cet
état.

```bash
cp -r state/template state/chapter-00
ln -s chapter-00 state/current
```

Tu peux aussi utiliser ce template comme référence lors d'un rewind pour
restaurer un état initial propre.
