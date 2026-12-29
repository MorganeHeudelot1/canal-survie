# Canal Survie

Un jeu de survie coopératif à projeter sur la télé pendant une soirée. La Terre est envahie par quelque chose de ridicule, et les invités forment le dernier groupe encore debout.

![Écran d'accueil de Canal Survie](docs/accueil.png)

- De 3 à 20 invités, tous dans la même équipe, sans hôte attitré : le groupe élit un chef dont le téléphone commande le jeu
- 4 envahisseurs, 21 types d'épreuves et des événements surprise
- Parties de 6, 10 ou 16 étapes, en détente, normal ou cauchemar
- Avec ou sans tournées : un défi sans alcool donne toujours le même bonus
- Chaque invité peut répondre en secret sur son téléphone, sans compte ni application
- Sans téléphones, un seul fichier HTML suffit, même sans connexion

## Jouer

1. Relier l'ordinateur à la télé en HDMI.
2. Ouvrir le jeu dans Chrome ou Edge.
3. Appuyer sur `F` pour le plein écran.

### Répondre avec les téléphones

1. Installer [Node.js](https://nodejs.org) 20 ou plus récent, une seule fois.
2. Sous Windows, double-cliquer sur `Lancer-le-jeu.bat`. Sur Mac ou Linux, lancer `npm start`, puis ouvrir http://localhost:5173.
3. Si le pare-feu Windows pose la question, autoriser Node.js sur les réseaux privés.
4. Choisir « Nouvelle partie » : un QR code apparaît. Chacun le scanne et entre son prénom.

L'ordinateur et les téléphones doivent être sur le même Wi-Fi. Internet n'est pas nécessaire. Certains Wi-Fi « invités » empêchent les appareils de communiquer : dans ce cas, utiliser le Wi-Fi principal ou un partage de connexion.

Les votes deviennent secrets, puis s'affichent à la télé avec les prénoms. La majorité décide, et le chef tranche les égalités. Pour le coffre et le calcul, une égalité lance un second vote entre les propositions. À la fin, chacun reçoit son titre sur son téléphone. Il faut au moins deux téléphones connectés. Les invités sans téléphone jouent avec un voisin.

### Le chef, les experts et les solos

- **Chef :** élu par le groupe, il change plusieurs fois par partie. Son téléphone affiche une télécommande avec tous les boutons du jeu. Tant qu'il n'y a pas de chef, le premier téléphone connecté la reçoit.
- **Épreuve du chef :** une épreuve pour une seule personne. Réussie, elle rapporte un bonus. Ratée, un gage.
- **Expert :** avant la partie, chacun choisit une spécialité sur son téléphone. Le jeu cherche ensuite un expert sur un sujet précis, et lui seul peut répondre. Il peut demander une fois l'avis du groupe.

Sans téléphones, le chef tient la souris.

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
npm start              # jeu et téléphones, recharger la page après une modification
npm run build          # crée dist/index.html et dist/Canal-Survie.html
npm test               # vérifie les questions et le serveur
```

Pour faire jouer des parties entières à un robot, avec et sans téléphones :

```bash
npm install
npx playwright install chromium
npm run test:parties
```

| Fichier | Contenu |
| --- | --- |
| `src/contenu.js` | Quiz, énigmes, mimes, défis, dilemmes, lieux, répliques |
| `src/contenu-evenements.js` | Événements, vrai ou faux, rébus, listes, gages, missions |
| `src/contenu-suite.js` | Suite des listes : quiz, vrai ou faux, mimes, mots interdits, télépathie, « qui de vous » |
| `src/contenu-roles.js` | Spécialités des experts et épreuves en solo |
| `src/roles.js` | Élection, télécommande, experts, solos, titres de fin |
| `src/game.js` | Règles, écrans, épreuves |
| `src/telephones.js`, `src/telephone.html` | Votes côté télé, page affichée sur les téléphones |
| `scripts/serveur.mjs` | Serveur local qui relie la télé et les téléphones |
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

L'objet `RULES`, au début de `src/game.js`, règle les niveaux de difficulté (cœurs, chronos), la longueur des parties, l'aide des cœurs au combat final et la limite de shooters par personne.

## Mettre en ligne

À chaque envoi sur `main`, GitHub Actions lance les tests puis publie le jeu sur GitHub Pages. À activer une seule fois : **Settings → Pages → Source → GitHub Actions**. GitHub Pages n'a pas de serveur : cette version se joue à l'oral, sans les téléphones.

## API et données

Le jeu n'utilise aucune API extérieure. Avec les téléphones, les prénoms et les réponses passent par le Wi-Fi jusqu'à l'ordinateur, restent en mémoire et disparaissent à la fermeture du serveur. Rien n'est envoyé sur Internet.

Sans téléphones, rien ne quitte le navigateur. Les prénoms, la partie en cours et les questions déjà vues restent dans le navigateur (`localStorage`).

## Polices

Anton et Fira Sans, sous licence SIL Open Font License (textes dans `fonts/`).
