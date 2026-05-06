---
id: tchekhov
title: Le fusil de Tchekhov
weight: 1.2
must_resolve_within: 5
tags: [structure, promesse]
---

# Le fusil de Tchekhov

Plante un objet, un lieu ou un détail qui devra être *tiré* dans les cinq
chapitres suivants.

> *« Si dans le premier acte vous accrochez un fusil au mur, alors dans
> le suivant il faudra qu'il soit tiré. »* — Anton Tchekhov

## Comment la jouer
- L'élément planté doit apparaître dans le chapitre courant **comme s'il
  ne comptait pas** : un objet posé sur une table, un nom mentionné en
  passant, un détail topographique.
- Il sera ajouté à `state/current/pending_hooks.md` avec statut `open` et
  l'horizon `must_resolve_within: 5`.
- Quand il sera *tiré* (au plus tard 5 chapitres plus loin), l'achievement
  *Tchekhov accompli* sera déclenché par `achievement-watcher`.

## Pour le branch-master
Au moins un sentier doit introduire **discrètement** un élément susceptible
de tirer plus tard. Préciser dans `hooks_opened` la nature exacte de la
promesse posée.

## Risque
Oublier de tirer le fusil → achievement *Promesse oubliée* (négatif). Le
`continuity-reviewer` doit signaler les hooks `open` au-delà de 5 chapitres.

## Exemples
- *Le Père Goriot* (Balzac) : la chaîne en or de Vautrin.
- *Anna Karénine* (Tolstoï) : le train, dès la première scène.
- *Lolita* (Nabokov) : l'arme à feu, plantée au chapitre 17.
