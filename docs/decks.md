# Decks de cartes twist

Sentiers livre 4 decks et permet d'en créer d'autres.

## Decks fournis

### `default/` — 8 cartes universelles
Le deck de base, utilisable quel que soit le registre.

| Carte                | Doit être jouée avant | Tags                    |
|----------------------|-----------------------|-------------------------|
| `revelation`         | C+2                   | structure, intrigue     |
| `ellipse-temporelle` | C+1                   | structure, rythme       |
| `point-de-vue`       | C+1                   | voix, focalisation      |
| `tchekhov`           | C+5                   | structure, promesse     |
| `ironie-tragique`    | C+3                   | structure, savoir       |
| `motif-recurrent`    | (immédiat)            | structure, lyrisme      |
| `prolepse`           | C+1                   | temps, structure        |
| `monologue`          | C+1                   | voix, rythme            |

### `oulipo/` — 6 cartes contraintes formelles
Pour les auteurs qui veulent jouer avec la contrainte oulipienne.

- `lipogramme-e` (sans la lettre E)
- `s-plus-7` (substitution lexicale)
- `palindrome` (phrase palindrome glissée)
- `anagramme-onomastique` (nom propre = anagramme)
- `tautogramme` (paragraphe à initiale unique)
- `contrainte-prouhet` (rythme phrasal selon Thue-Morse)

### `nouveau-roman/` — 4 cartes techniques du Nouveau Roman
- `description-objectale` (mode Robbe-Grillet)
- `focalisation-neutre` (pas d'accès aux pensées)
- `dilation-temporelle` (long sur peu de temps)
- `repetition-obsessionnelle` (revisite la même scène)

### `romance-regence/` — 5 cartes tropes Régence
- `malentendu` (interprétation erronée motrice)
- `lettre-interceptee`
- `bal-masque`
- `scandale-public`
- `declaration-empechee`

## Activer un deck

Le deck actif est désigné par le symlink `deck/active/` :

```bash
cd deck
rm active
ln -s oulipo active
```

Ou, pour mélanger plusieurs decks :

```bash
mkdir deck/custom
cp deck/default/*.md deck/custom/
cp deck/romance-regence/lettre-interceptee.md deck/custom/
ln -s custom active
```

## Créer un nouveau deck

1. Créer le dossier `deck/<nom>/`.
2. Pour chaque carte, créer un fichier `.md` :

```markdown
---
id: nom-canonique-en-kebab-case
title: Titre lisible
weight: 1.0           # 0.0 - 2.0
must_resolve_within: 3  # 0 = immédiat, 5 = horizon long
tags: [tag1, tag2, tag3]
---

# Titre lisible

Une à deux phrases qui captent l'essence de la carte.

## Comment la jouer
- Bullet 1
- Bullet 2
- Bullet 3

## Pour le branch-master
Indications concrètes sur comment intégrer cette carte dans un sentier.
Quel type de scène, à quel moment de l'arc, sous quelle contrainte.

## Risque
Le ou les pièges principaux.

## Exemples littéraires
- *Titre* (Auteur) : référence courte.
```

3. Ajouter ton deck à `docs/decks.md`.
4. Optionnellement, ajouter un achievement spécifique dans
   `achievements/definitions.json` qui se déclenche quand la carte est
   bien jouée.

## Conseils de design

- **`weight`** : à 1.0 par défaut. Une carte rare ou difficile peut être
  à 0.5. Une carte centrale d'un deck spécialisé peut être à 1.5.
- **`must_resolve_within`** : 0 pour les cartes qui s'exécutent dans le
  chapitre courant, 1-5 selon la portée. >5 = trop lâche, l'auteur
  oubliera.
- **Une carte n'est pas un genre.** Une carte est une *contrainte locale*
  applicable à n'importe quel sentier. Ne pas confondre avec « ce
  chapitre sera de la SF ».
- **Une carte doit être indépendante de l'intrigue.** Elle est forme,
  structure, voix, contrainte — pas matière narrative.

## Decks à venir (idées)

- `polar-noir` : trahison, fausse piste, indice planté, soupçon
  retourné, alibi brisé.
- `autofiction` : souvenir-déclencheur, témoin imaginaire, photo
  retrouvée, lettre non envoyée, dialogue jamais eu.
- `sf-anthropologique` : protocole d'observation, langue étrangère
  détectée, rituel sans contexte, technologie ancienne, contact évité.
- `theatre` : aparté, deus ex machina assumé, chœur, didascalie
  intrusive, masque tombé.

Les contributions sont bienvenues — voir `CONTRIBUTING.md`.
