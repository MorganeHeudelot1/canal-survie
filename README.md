# Canal Survie

Un jeu de survie coopératif à projeter sur la télé pendant une soirée. La Terre est envahie par quelque chose de ridicule, et les invités forment le dernier groupe encore debout.

![Écran d'accueil de Canal Survie](docs/accueil.png)

- De 3 à 20 invités, tous dans la même équipe, avec un animateur à la souris
- 4 envahisseurs, 21 types d'épreuves et des événements surprise
- Parties de 6, 10 ou 16 étapes
- Avec ou sans tournées : un défi sans alcool donne toujours le même bonus
- Un seul fichier HTML, sans compte, sans serveur et sans connexion

## Jouer

1. Relier l'ordinateur à la télé en HDMI.
2. Ouvrir le jeu dans Chrome ou Edge.
3. Appuyer sur `F` pour le plein écran.

| Touche | Action |
| --- | --- |
| `Espace` | Valider le bouton principal |
| `F` | Plein écran |
| `P` | Mettre le chrono en pause |
| `M` | Couper le son |
| Flèches | Se déplacer dans le labyrinthe |

Pour jouer sans connexion, lancer `npm run build` et garder le fichier `dist/Canal-Survie.html`.

## Développer

Il faut [Node.js](https://nodejs.org) 20 ou plus récent. Le jeu lui-même n'a aucune dépendance.

```bash
npm start              # http://localhost:5173, recharger la page après une modification
npm run build          # crée dist/index.html et dist/Canal-Survie.html
npm test               # vérifie la forme des questions et des défis
```

Pour faire jouer des parties entières à un robot :

```bash
npm install
npx playwright install chromium
npm run test:parties
```

| Fichier | Contenu |
| --- | --- |
| `src/contenu.js` | Quiz, énigmes, mimes, défis, dilemmes, lieux, répliques |
| `src/contenu-evenements.js` | Événements, vrai ou faux, rébus, listes, gages, missions |
| `src/game.js` | Règles, écrans, épreuves |
| `src/art.js` | Décors, envahisseurs et survivants dessinés sur canvas |
| `src/audio.js` | Musique et bruitages synthétisés |
| `src/style.css`, `src/page.html` | Mise en page |

### Ajouter une question

Dans `src/contenu.js`, ajouter une ligne à la liste `QUIZ`. La bonne réponse vient toujours en premier, le jeu mélange ensuite :

```js
[1, "Qui a renversé son verre au dernier réveillon ?", "Karim", "Léa", "Jules", "Le chat"],
```

Le premier nombre est le niveau : `1` pour facile, `2` pour les épreuves risquées. Chaque liste explique son format juste au-dessus. `npm test` signale les lignes mal formées.

Si le dépôt est public, les prénoms et anecdotes ajoutés le sont aussi.

### Changer les règles

L'objet `RULES`, au début de `src/game.js`, règle le nombre de cœurs, la longueur des parties et la limite de shooters par personne.

## Mettre en ligne

À chaque envoi sur `main`, GitHub Actions lance les tests puis publie le jeu sur GitHub Pages. À activer une seule fois : **Settings → Pages → Source → GitHub Actions**.

## API et données

Le jeu n'utilise aucune API et n'envoie rien. Les prénoms, la partie en cours et les questions déjà vues restent dans le navigateur (`localStorage`).

## Polices

Anton et Fira Sans, sous licence SIL Open Font License (textes dans `fonts/`).
