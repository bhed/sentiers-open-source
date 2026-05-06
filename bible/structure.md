# Structure narrative — Template

> Ce document décrit la structure macro de ton roman. Il sert de référence
> au `chapter-planner` et au `branch-master` pour situer chaque chapitre.
> À adapter à ton projet : la structure proposée ici est une **suggestion
> par défaut**, pas une obligation.

---

## Vue d'ensemble (à remplir)

| Élément              | Valeur                          |
|----------------------|---------------------------------|
| Titre provisoire     | [titre]                         |
| Genre dominant       | [roman noir / autofiction / SF / romance / etc.] |
| Chapitres prévus     | [20-35]                         |
| Longueur par chapitre| [1500-3000 mots]                |
| Longueur totale      | [40 000 - 100 000 mots]         |
| Timeline interne     | [durée diégétique du roman]     |
| Point de vue         | Première personne (cf. `style.md`) |

---

## Arc narratif type (suggestion)

> Ce découpage est inspiré de Larry Brooks (*Story Engineering*) mais reste
> souple. La dirty realism privilégie les fins ouvertes — on peut shunter
> l'acte III classique.

### Acte I — Mise en place (~25 %)
**Chapitres 1 à environ N/4**
**Fonction** : établir le narrateur, sa voix, son monde dégradé. Poser le
*statu quo* avant que tout ne dérape.

**Éléments typiques** :
- Scène d'ouverture *in medias res* (un détail prosaïque, jamais une
  exposition)
- Présentation du quotidien (boulot, vices, lieux récurrents)
- Apparition du *trouble* : un événement, une rencontre, un objet, une
  lettre, un silence anormal
- Premier engagement explicite ou implicite du narrateur dans le trouble

**Technique d'ouverture** :
- Une action banale décrite avec une précision suspecte
- Un dialogue tronqué dont on n'a pas le début
- Une description de lieu réduite à trois objets

---

### Acte II-A — Action montante (~25 %)
**Chapitres N/4 à N/2**
**Fonction** : le narrateur s'enfonce. Il croit qu'il maîtrise. Il ne
maîtrise rien.

**Éléments typiques** :
- Premières conséquences du trouble
- Apparition de personnages secondaires (alliés douteux, témoins gênants)
- Petites victoires illusoires
- Dialogues révélateurs (le narrateur ment ou se ment)
- Un moment de tendresse inattendu (à honorer en cards `motif-recurrent`)

---

### Acte II-B — Crise (~25 %)
**Chapitres N/2 à 3N/4**
**Fonction** : tout ce qui pouvait mal tourner tourne mal.

**Éléments typiques** :
- Révélation majeure (une vérité sur soi, sur l'autre, sur le passé)
- Rupture d'une relation clé
- Perte concrète : argent, logement, personne, illusion
- Le narrateur touche un fond
- Tentation du renoncement

**Technique de crise** :
- Chapitres plus courts, rythme accéléré
- Ellipses temporelles (sauter trois jours, deux semaines)
- Phrases nominales en rafale en fin de chapitre

---

### Acte III — Résolution (ouverte) (~25 %)
**Chapitres 3N/4 à fin**
**Fonction** : pas de triomphe. Pas de leçon. Une nouvelle position,
légèrement différente. Ou pas.

**Trois fins possibles dans le registre Bukowski** :
1. **Fin sèche** : le narrateur reprend ses habitudes, mais quelque chose a
   changé sans qu'il le formule. Le lecteur formule à sa place.
2. **Fin de fuite** : le narrateur s'en va. Pas vers mieux. Vers ailleurs.
3. **Fin de retour** : le narrateur revient à un lieu/personne du début et
   le voit différemment.

**À éviter absolument** :
- Le moral de l'histoire
- La réconciliation forcée
- L'explication finale
- Le retour à la maison
- L'apprentissage formulé

---

## Promesses narratives (à tracer)

Le `branch-master` et le `chapter-planner` doivent pouvoir lire à tout moment
les *promesses ouvertes* du roman. Une promesse = un élément planté qui doit
être résolu (Tchekhov), un personnage présenté qui doit revenir, un mystère
posé qui doit être éclairci ou explicitement laissé en suspens.

| Statut         | Description                                   |
|----------------|-----------------------------------------------|
| `open`         | Promesse posée, pas encore honorée            |
| `resolved`     | Promesse résolue (achievement *Promesse honorée* possible) |
| `subverted`    | Promesse délibérément non-tenue (acceptable si le narrateur le commente) |
| `forgotten`    | Promesse oubliée (échec — à corriger)         |

Format dans `state/current/pending_hooks.md` :

```markdown
- [open] Le frère du narrateur (mentionné C2) — n'est jamais réapparu
- [open] La cicatrice à la main droite (C3) — origine non révélée
- [resolved] Le briquet doré (C5 → C8)
- [subverted] La lettre dans le tiroir (C1) — n'est jamais ouverte (assumé)
```

---

## Cartes en main (game layer)

Si le mode game est activé, l'auteur a entre 0 et 3 cartes en main à tout
moment. Voir `state/current/cards_in_hand.md`. Les cartes doivent être
jouées dans la fenêtre `must_resolve_within` (par défaut 3 chapitres).

---

## Tension narrative cible

| Position dans le roman | Plage de tension typique | Notes                            |
|------------------------|--------------------------|----------------------------------|
| Acte I                 | 20-50                    | Montée progressive               |
| Pivot acte II          | ~60                      | Premier choc                     |
| Acte II-B              | 50-80                    | Plateaux + pics                  |
| Climax (avant fin)     | 80-95                    | Pic le plus haut du roman        |
| Fin                    | 30-60                    | Descente sèche, pas de zéro      |

Le `tension-tracker` annote chaque chapitre. Le `branch-master` peut s'en
servir pour proposer une accélération ou une décélération selon la position.

---

## Notes pour `chapter-planner`

- Connaître la position du chapitre dans l'arc (calculer % depuis chapitre 1).
- Lire `pending_hooks.md` avant de planifier — au moins une promesse devrait
  avancer par chapitre, sauf chapitres explicitement contemplatifs.
- Ne jamais résoudre toutes les promesses d'un coup. Laisser au moins 2
  promesses ouvertes en permanence.
- Respecter les ellipses temporelles cohérentes avec la timeline.
