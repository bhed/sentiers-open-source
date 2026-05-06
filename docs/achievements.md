# Achievements

Sentiers livre 7 achievements détectables automatiquement par
`achievement-watcher`.

## Achievements fournis

| ID                    | Titre                  | Icône | Description courte |
|-----------------------|------------------------|-------|--------------------|
| `tchekhov-accompli`   | Tchekhov accompli      | 🎯    | Un objet planté ≥5 chapitres avant a tiré. |
| `promesse-honoree`    | Promesse honorée       | 🌀    | Un hook ouvert ≥3 chapitres résolu. |
| `slow-burn`           | Slow burn              | 🧊    | 7 chapitres consécutifs en montée sans pic. |
| `inversion-reussie`   | Inversion réussie      | 🪞    | Un personnage agit contre son trait dominant, justifié. |
| `anti-deus-ex-machina`| Anti deus ex machina   | 🔇    | 10 chapitres sans intervention scénaristique forcée. |
| `holorime-place`      | Holorime placé         | 📜    | Un calembour phonétique sophistiqué intégré. |
| `motif-tenu`          | Motif tenu             | 🔁    | Un motif récurrent varié ≥3 fois. |

## Détection

`achievement-watcher` est appelé après `tension-tracker` à chaque chapitre
validé. Pour chaque achievement :

1. Lire le fichier `achievements/definitions.json` pour les critères.
2. Évaluer contre le chapitre courant + l'historique.
3. Vérifier que l'achievement n'a pas déjà été déverrouillé pour le
   *même contexte* (`achievements/unlocked.jsonl`).
4. Si critères remplis → append à `unlocked.jsonl`.
5. Lister aussi les achievements *en passe d'être obtenus* (à 1-2
   conditions près) pour motiver l'auteur.

## Format `unlocked.jsonl`

Une ligne JSON par achievement, append-only :

```json
{ "id": "tchekhov-accompli", "chapter": 8, "details": "Le briquet doré (planté C2) tiré C8.", "unlocked_at": "2026-05-05T20:00:00Z" }
```

Le champ `details` est libre mais doit citer l'élément concret
(promesse, motif, action) pour pouvoir auditer.

## Ajouter un achievement

Édite `achievements/definitions.json` :

```json
{
  "id": "scandale-rehabilite",
  "title": "Scandale réhabilité",
  "icon": "👑",
  "description": "Un scandale public a été pleinement réhabilité, socialement et émotionnellement.",
  "detector": "achievement-watcher",
  "criteria": {
    "type": "hook-resolved",
    "min_chapters_open": 5,
    "tag": "scandale-public",
    "requires": ["social_rehabilitation", "emotional_closure"]
  }
}
```

Si ton achievement nécessite un nouveau type de détection, étends
`achievement-watcher.md` (et soumets la PR).

## Achievements négatifs (futur)

Idée pour v0.4 : achievements qui *signalent* des erreurs structurelles —
non pas pour pénaliser, mais pour conscientiser :

- 🪤 **Fusil oublié** : un hook `tchekhov` ouvert depuis ≥7 chapitres
  sans résolution.
- 🌀 **Promesse oubliée** : hook `open` depuis 5+ chapitres jamais touché.
- 🎭 **Inversion non payée** : un personnage agit contre son trait sans
  justification → suggéré pour révision.

Ces achievements négatifs sont signalés dans le rapport mais ne sont pas
ajoutés à `unlocked.jsonl`.

## Voir les achievements obtenus

Dans la web UI (v0.3+), une vue dédiée listera les achievements et
mettra en valeur les *almost-achievements*. En CLI :

```bash
jq -r '.id + " (C" + (.chapter|tostring) + ") — " + .details' \
  achievements/unlocked.jsonl
```
