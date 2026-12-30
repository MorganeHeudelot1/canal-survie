# Canal Survie

Un jeu de survie coopératif à projeter sur la télé pendant une soirée. La Terre est envahie par quelque chose de ridicule, et les invités forment le dernier groupe encore debout.

![Écran d'accueil de Canal Survie](docs/accueil.png)

- De 3 à 20 invités, avec un hôte qui joue comme les autres et lance la suite, et un chef élu
- 4 envahisseurs, 29 types d'épreuves, 19 manches à deux équipes et des événements surprise
- Un seul groupe, ou deux équipes rivales qui peuvent s'allier ou se trahir
- Parties de 6, 10 ou 16 étapes, en détente, corsé, féroce ou cauchemar
- Des tournées imposées au groupe, jamais à une personne, avec ou sans alcool
- Avec les téléphones, le jeu vérifie les réponses écrites et le chef ne valide rien
- Chaque invité peut répondre en secret sur son téléphone, sans compte ni application
- Sans téléphones, un seul fichier HTML suffit, même sans connexion

## Jouer

1. Relier l'ordinateur à la télé en HDMI.
2. Ouvrir le jeu dans Chrome ou Edge.
3. Appuyer sur `F` pour le plein écran.

### Répondre avec les téléphones

1. Installer [Node.js](https://nodejs.org) 20 ou plus récent, une seule fois.
2. Sous Windows, double-cliquer sur `Lancer-le-jeu.bat`. Sur Mac ou Linux, lancer `npm start`, puis ouvrir l'adresse affichée. Le numéro de version est visible en bas de l'accueil.
3. Si le pare-feu Windows pose la question, autoriser Node.js sur les réseaux privés.
4. Choisir « Nouvelle partie » : un QR code apparaît. Chacun le scanne et entre son prénom.

L'ordinateur et les téléphones doivent être sur le même Wi-Fi. Internet n'est pas nécessaire. Certains Wi-Fi « invités » empêchent les appareils de communiquer : dans ce cas, utiliser le Wi-Fi principal ou un partage de connexion.

Les votes deviennent secrets, puis s'affichent à la télé avec les prénoms. La majorité décide, et le chef tranche les égalités. Les votes sur un défi réussi ou raté restent anonymes. Pour le coffre et le calcul, une égalité lance un second vote entre les propositions. À la fin, chacun reçoit son titre sur son téléphone. Il faut au moins deux téléphones connectés. Les invités sans téléphone jouent avec un voisin.

### Qui valide les épreuves ?

Avec les téléphones, le chef n'a aucun bouton « Réussi ».

- **Énigmes, rébus, zooms, codes :** chacun écrit sa réponse, le jeu vérifie la plus donnée. Les petites fautes de frappe passent.
- **Mimes, mots interdits, dessins :** la première bonne réponse écrite compte.
- **Défis physiques :** le jeu ne peut pas les voir. Les invités qui ne participent pas votent anonymement, et il faut deux tiers de « Réussi ».

### Les dossiers : le jeu parle de vous

Au moins une à trois fois par partie selon la durée, le groupe tombe sur un dossier. Les réponses sont les invités eux-mêmes, donc aucune partie ne se ressemble.

- **Le grand déballage :** trois questions « Qui de nous… ? » en vote secret. La personne la plus citée passe à la barre et raconte une anecdote, avec un joker si elle préfère passer.
- **Vérité ou mytho :** une personne raconte une histoire vraie ou inventée, le groupe doit la démasquer.
- **Qui a écrit ça ? :** chacun complète une phrase en secret, puis il faut retrouver les auteurs.

Le bandeau d'infos et les titres de fin reprennent ce que le groupe a voté. Les questions se modifient dans `src/contenu-perso.js`.

### Ce qui met la pression

- **Un chrono par question :** environ 13 secondes au quiz et 10 au vrai ou faux en Corsé, moins ensuite. Une question sans réponse est perdue, mais l'épreuve continue.
- **Une vraie part du groupe doit trouver :** un tiers en Détente, la moitié en Corsé, 60 % en Féroce, deux tiers en Cauchemar. Ne pas répondre compte comme une erreur.
- **Le moins bon est capturé** quand une épreuve risquée de connaissances ou de mémoire est ratée.
- **Zone rouge :** dans le dernier tiers de la route, un échec coûte un cœur de plus et une réussite rapporte un éclat (en un seul groupe, sauf en Détente).

### Les tournées du groupe

Une à trois fois par partie, l'envahisseur exige 2, 3 ou 4 verres selon le nombre d'invités. Chacun répond en secret 0, 1 ou 2, et la télé ne montre jamais qui a dit 0. Le contenu du verre est libre : alcool, sirop, soda, citron. S'il manque des verres, une épreuve les remplace. Une personne prend au plus 2 verres par tournée et 3 par partie. Pas d'alcool pour les conducteurs ni les mineurs.

### Les bonus

Les épreuves risquées, solos, experts et missions rapportent un éclat. Trois éclats forment un bonus. La réserve contient un seul bonus, ou deux en détente.

### Jouer en deux équipes

À partir de 6 invités, choisir « Deux équipes » dans les réglages. Le tirage est au hasard, et on peut toucher un prénom pour le changer de camp.

- **Manches communes :** l'essentiel de la partie. Les deux camps jouent la même épreuve en même temps, avec un enjeu annoncé : un cœur, un cœur volé, un sabotage, deux éclats ou un gage. Il existe 17 manches, plus la galerie et le quiz de la soirée : quiz, vrai ou faux, estimations, vitesse, tir à la corde, classement, témoins, déminage, « qui de nous tous », pensez pareil, surenchère, dessins croisés, mimes face à face, mytho contre mytho, réflexes, duel d'experts et duel des chefs.
- **Tours d'équipe :** une fois en partie courte, deux en normale, trois en longue, chaque équipe choisit son chemin et passe une épreuve seule. L'autre reçoit les mêmes questions sur ses téléphones : avec la moitié de bonnes réponses, elle vole un éclat. Quand l'épreuve ne s'y prête pas, elle parie sur le résultat, et deux bons pronostics donnent un sabotage.
- **Tournée des deux camps :** un éclat pour chaque équipe qui boit sa part. Refuser ne coûte rien.
- **Sabotages de manche :** lancés en secret pendant l'annonce. Doigts gelés, lunettes sales, banc de touche ou double peine.
- **Sabotages de tour :** dix coups possibles, trois proposés à chaque fois, sans resservir le même : chrono réduit, bouches cousues, route barrée, panne de courant, télé à l'envers, nuée de parasites, vœu de silence (l'autre équipe surveille), double peine, épreuve imposée et vol de bonus.
- **Élimination :** une équipe sans cœur devient fantôme. Elle continue de jouer les manches communes du côté de l'envahisseur, sabote l'autre équipe et hante ses épreuves.
- **Fin :** si les deux équipes survivent, elles votent en secret. Deux alliances mènent à un combat final commun. Une trahison lance un duel, avec un point d'avance pour les traîtres. Le perdant devient fantôme, le gagnant affronte seul l'envahisseur.

Sans téléphones, le mode marche aussi : les duels se jouent à l'oral ou en face à face, sans pronostics ni hantise.

### La galerie et les souvenirs

Avec les téléphones, une fois en début de partie, tout le monde dessine le même sujet (« Karim un lundi matin », « Un cheval, de mémoire »). Les dessins sont exposés sans les noms, puis le groupe remet deux prix. Ces dessins ressurgissent ensuite sans prévenir : fausses informations à côté de l'écran, leurres dans les réflexes, parasites, drapeau du chef final. Vers la fin, le quiz de la soirée pose des questions sur ce qui a été dessiné, voté, raconté et écrit. L'album complet s'ouvre depuis l'écran de fin. Tout reste sur l'ordinateur qui fait tourner le jeu.

Sujets, prix et légendes : `THEMES`, `PRIX` et `CLINS` dans `src/contenu-pop.js`.

### Le chef, les experts et les solos

- **Chef :** il tranche les égalités. En un seul groupe, il change plusieurs fois par partie et passe une épreuve en solo. En deux équipes, chaque camp élit le sien une fois, et les deux s'affrontent dans le duel des chefs.
- **Hôte :** il joue aussi, mais lui seul a la télécommande. Tant qu'il n'appuie pas, le jeu attend : c'est la façon la plus simple de faire une pause. Par défaut, c'est le premier téléphone connecté ; on le change dans les réglages ou dans Menu, Téléphones.
- **Avance automatique :** une option du menu, coupée par défaut. Les écrans et les votes s'enchaînent seuls, et si une décision traîne, tout le monde peut appuyer.
- **Épreuve du chef :** une épreuve pour une seule personne. Réussie, elle rapporte un éclat de bonus. Ratée, un gage.
- **Expert :** avant la partie, chacun choisit une spécialité loufoque sur son téléphone (les pigeons, le papier toilette, les moustaches…). Le jeu cherche ensuite un expert sur un sujet précis, et lui seul peut répondre. Il peut demander une fois l'avis du groupe. En deux équipes, cela devient le duel d'experts.

Sans téléphones, l'hôte est la personne qui tient la souris.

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
| `src/contenu-pop.js` | Questions drôles et pop culture : quiz, vrai ou faux, estimations, classements |
| `src/contenu-roles.js` | Spécialités des experts et épreuves en solo |
| `src/contenu-epreuves.js` | Questions difficiles, classements, mots à dessiner, réponses acceptées par énigme |
| `src/epreuves.js` | Vérification des réponses écrites, éclats de bonus, tournées, nouvelles épreuves |
| `src/souvenirs.js` | Galerie de dessins, prix, rappels surprises, quiz de la soirée, album |
| `src/communes.js` | Manches communes : enjeux, sabotages, duels, tournée des deux camps, déroulé des parties (`PLAN`) |
| `src/equipes.js` | Mode deux équipes : tours, duels, sabotages, fantômes, alliance ou trahison |
| `src/contenu-perso.js`, `src/perso.js` | Dossiers : questions sur les invités et leurs trois épreuves |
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

Le premier nombre est le niveau : `1` pour facile, `2` ou `3` pour les plus difficiles. Chaque liste explique son format juste au-dessus. `npm test` signale les lignes mal formées.

Si le dépôt est public, les prénoms et anecdotes ajoutés le sont aussi.

### Changer les règles

L'objet `RULES`, au début de `src/game.js`, règle les niveaux de difficulté (cœurs, chronos), la longueur des parties, l'aide des cœurs au combat final et la limite de verres par personne. Le nombre de verres par tournée se règle dans `src/epreuves.js` (`quota`), et les étapes possibles des tournées et des experts dans `DATES`.

## Mettre en ligne

À chaque envoi sur `main`, GitHub Actions lance les tests puis publie le jeu sur GitHub Pages. À activer une seule fois : **Settings → Pages → Source → GitHub Actions**. GitHub Pages n'a pas de serveur : cette version se joue à l'oral, sans les téléphones.

## API et données

Le jeu n'utilise aucune API extérieure. Avec les téléphones, les prénoms et les réponses passent par le Wi-Fi jusqu'à l'ordinateur, restent en mémoire et disparaissent à la fermeture du serveur. Rien n'est envoyé sur Internet.

Sans téléphones, rien ne quitte le navigateur. Les prénoms, la partie en cours et les questions déjà vues restent dans le navigateur (`localStorage`).

## Polices

Anton et Fira Sans, sous licence SIL Open Font License (textes dans `fonts/`).
