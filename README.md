# Canal Survie

Un jeu de survie à projeter sur la télé pendant une soirée, tous ensemble, en équipes ou chacun pour soi. La Terre est envahie par quelque chose de ridicule, et les invités forment le dernier groupe encore debout.

![Écran d'accueil de Canal Survie](docs/accueil.png)

- De 3 à 20 invités, avec un hôte qui joue comme les autres et lance la suite
- 4 envahisseurs, 43 types d'épreuves, 15 épreuves de Battle Royale, 27 manches à deux équipes et des surprises en route
- Trois modes : ensemble, deux équipes rivales qui peuvent s'allier ou se trahir, ou Battle Royale
- Parties de 25 minutes à 1 h 30, en détente, corsé, féroce ou cauchemar
- Des tournées imposées au groupe, jamais à une personne, avec ou sans alcool
- Un avatar à composer sur son téléphone, parmi des milliards de combinaisons
- Un téléphone par personne, sans compte ni application : le jeu vérifie les réponses écrites

## Jouer

Chaque invité a besoin de son téléphone. L'ordinateur branché à la télé fait tourner le jeu et relie les téléphones.

Le fichier `COMMENT-JOUER.txt` donne les étapes en version courte, à transmettre à qui veut jouer chez soi.

1. Installer [Node.js](https://nodejs.org) 20 ou plus récent, une seule fois. Sous Windows, le lanceur propose de le faire.
2. Relier l'ordinateur à la télé en HDMI.
3. Sous Windows, double-cliquer sur `Lancer-le-jeu.bat`. Sur Mac, sur `Lancer-sur-Mac.command`. Sur Linux, lancer `npm start`, puis ouvrir l'adresse affichée dans Chrome. Le numéro de version est visible en bas de l'accueil.
4. Si le pare-feu Windows pose la question, autoriser Node.js sur les réseaux privés.
5. Choisir « Nouvelle partie » : un QR code apparaît. Chacun le scanne, entre son prénom et compose son avatar. `F` met la télé en plein écran.

Pour présenter le jeu aux invités, attendre qu'ils soient connectés, puis toucher « Vidéo » en bas des réglages : cette bande-annonce de 50 secondes met alors en scène leurs avatars et leurs prénoms (dès 4 invités), et chacun peut lancer des tomates à la télé depuis son téléphone. Elle se voit aussi depuis l'accueil (Règles et vidéo), avec des figurants. Elle est jouée par le moteur du jeu (`src/film.js`), avec pause et sortie à tout moment.

La page publiée sur internet et le fichier `dist/index.html` ouvert seul ne lancent pas de partie : ils expliquent seulement comment démarrer.

L'ordinateur et les téléphones doivent être sur le même Wi-Fi. Internet n'est pas nécessaire. Certains Wi-Fi « invités » empêchent les appareils de communiquer : dans ce cas, utiliser le Wi-Fi principal ou un partage de connexion.

**La musique :** dix morceaux de styles différents (bossa, funk, disco, reggae, swing, cumbia…), dont la mélodie est recomposée à chaque passage. Elle s'efface pendant les épreuves. Menu > Son et options > Musique : normale, discrète ou coupée, les bruitages restent.

**Sécurité :** le serveur ne répond que sur le réseau local, tant que la fenêtre noire est ouverte. Jouez sur un Wi-Fi de confiance, n'ouvrez pas ce port sur internet depuis votre box, et fermez la fenêtre après la partie. Aucune donnée n'est envoyée ailleurs.

**En cas de souci pendant la partie**

| Problème | Solution |
| --- | --- |
| Une épreuve bloque ou ne plaît pas | Menu > Passer cette étape, sans gain ni perte |
| La page de la télé a été fermée ou rechargée | Rouvrir la même adresse, puis « Reprendre la partie » |
| La fenêtre noire a été fermée | Relancer `Lancer-le-jeu.bat` : les téléphones reviennent seuls |
| Un téléphone n'ouvre pas la page | Vérifier le Wi-Fi, couper les données mobiles et le VPN, autoriser Node.js dans le pare-feu |
| Un invité a perdu sa page | Rescanner le QR code, entrer le même prénom, puis « C'est moi, je reprends ma place » |
| Un retardataire arrive | Menu > Téléphones, il scanne le QR code |

Les votes deviennent secrets, puis s'affichent à la télé avec les prénoms. La majorité décide, et le hasard tranche les égalités. Les votes sur un défi réussi ou raté restent anonymes. Pour le coffre et le calcul, une égalité lance un second vote entre les propositions. À la fin, chacun reçoit son titre sur son téléphone. 

**Un téléphone perdu :** batterie vide ou écran verrouillé, le jeu continue tant que la suite ne dépend pas de cette personne. Sinon, il se met en pause, affiche le QR code et repart tout seul à son retour. On peut aussi choisir quelqu'un d'autre. Les retardataires scannent le QR code du menu, même en pleine partie.

### Les avatars

Seize réglages : peau, visage, yeux, bouche, barbe, cheveux, chapeau, lunettes, tenue, chaussures, objet en main… Le personnage apparaît à la télé pendant qu'on le compose, et le téléphone le garde pour la prochaine soirée. À deux équipes, un foulard porte la couleur du camp. Tout est dessiné dans `src/avatar.js` : ajouter une option, c'est ajouter un nom dans la liste et son dessin.

### Qui valide les épreuves ?

Personne n'a de bouton « Réussi », pas même l'hôte.

- **Énigmes, rébus, zooms, codes :** chacun écrit sa réponse, le jeu vérifie la plus donnée. Les petites fautes de frappe passent.
- **Mimes, mots interdits, dessins :** la première bonne réponse écrite compte.
- **Défis physiques :** le jeu ne peut pas les voir. Les invités qui ne participent pas votent anonymement, et il faut deux tiers de « Réussi ».

### Les dossiers : le jeu parle de vous

Au moins une à trois fois par partie selon la durée, le groupe tombe sur un dossier. Les réponses sont les invités eux-mêmes, donc aucune partie ne se ressemble.

- **Le grand déballage :** trois questions « Qui de nous… ? » en vote secret. La personne la plus citée passe à la barre et raconte une anecdote, avec un joker si elle préfère passer.
- **Vérité ou mytho :** une personne raconte une histoire vraie ou inventée, le groupe doit la démasquer.
- **Qui a écrit ça ? :** chacun complète une phrase en secret, puis il faut retrouver les auteurs.

### Entre amis

Dix épreuves dont le groupe est le sujet. Elles tombent dans toutes les parties, et toutes existent aussi en version deux équipes. Avec la case **Spécial entre amis**, à cocher au lancement, elles occupent environ deux tiers de la partie : moins d'énigmes et de quiz, plus de dessins, d'anecdotes et de votes.

- **Le téléphone dessiné :** une phrase, un dessin, une description, un dessin… La télé dévoile comment l'idée s'est perdue en route.
- **Le faussaire :** tout le monde dessine le même mot, sauf une personne qui ne connaît que le thème et qui bluffe.
- **Le portrait secret :** chacun dessine un invité tiré au sort, les autres devinent qui c'est.
- **La créature :** chacun dessine un morceau sans voir les autres, puis le groupe la baptise.
- **L'anecdote anonyme :** chacun écrit une histoire vraie, on cherche à qui elle est, puis la personne raconte tout.
- **Deux vérités, un mensonge :** à préparer sur son téléphone, puis le groupe cherche le faux.
- **Combien d'entre nous ? :** « Avez-vous déjà… ? » en secret, puis on devine le total. La télé ne montre jamais qui a dit oui.
- **La meilleure réplique :** une phrase à compléter, un vote sans les noms.
- **Le miroir :** « Qui de nous… ? », puis chacun parie s'il sera la personne la plus citée.
- **Le procès :** un accusé désigné par le groupe, 30 secondes de défense, un verdict.

L'outil de dessin propose douze couleurs, trois épaisseurs, une gomme, « Annuler » et « Tout effacer ». Les textes se modifient dans `src/contenu-amis.js`.

Le bandeau d'infos et les titres de fin reprennent ce que le groupe a voté. Les questions se modifient dans `src/contenu-perso.js`.

### Ce qui met la pression

- **Un chrono par question :** environ 13 secondes au quiz et 10 au vrai ou faux en Corsé, moins ensuite. Une question sans réponse est perdue, mais l'épreuve continue.
- **Une vraie part du groupe doit trouver :** un tiers en Détente, la moitié en Corsé, 60 % en Féroce, deux tiers en Cauchemar. Ne pas répondre compte comme une erreur.
- **Le moins bon est capturé** quand une épreuve risquée de connaissances ou de mémoire est ratée.
- **La prison :** la personne capturée ne parle plus et ne participe plus aux défis ni aux attaques. Elle répond encore aux énigmes et aux quiz sur son téléphone, dessine, et vote sur les défis des autres. Le groupe peut tenter de la libérer à l'étape suivante. À deux équipes, il n'y a pas de prison.

Chaque épreuve affiche sa règle et un exemple avant le chrono. Les exemples se modifient dans `src/exemples.js`.

### Les tournées du groupe

Une à trois fois par partie, l'envahisseur exige 2, 3 ou 4 verres selon le nombre d'invités. Chacun répond en secret 0, 1 ou 2, et la télé ne montre jamais qui a dit 0. Le contenu du verre est libre : alcool, sirop, soda, citron. S'il manque des verres, une épreuve les remplace. Une personne prend au plus 2 verres par tournée et 3 par partie. Pas d'alcool pour les conducteurs ni les mineurs.

### Le joker

Un joker donne un indice ou du temps en plus. Le groupe n'en garde jamais plus d'un, et il est rare : quelques chemins risqués l'annoncent (un en partie courte, deux en normale, trois en longue), et une mission secrète ou certains dilemmes peuvent en rapporter. Si le groupe en a déjà un, il regagne un cœur à la place.

### Jouer en deux équipes

À partir de 6 invités, choisir « Deux équipes » dans les réglages. Le tirage est au hasard, et on peut toucher un prénom pour le changer de camp.

- **Manches communes :** l'essentiel de la partie. Les deux camps jouent la même épreuve en même temps, avec un enjeu annoncé : un cœur en moins pour les perdants, ou un sabotage pour les gagnants. Il existe 27 manches, plus la galerie et le quiz de la soirée : quiz, estimations, tir à la corde, mimes face à face, duel d'experts, duel des chefs, et les dix épreuves entre amis.
- **Tours d'équipe :** une fois en partie courte, deux en normale, trois en longue. Une équipe passe une épreuve, et l'autre reçoit les mêmes questions sur ses téléphones. Si elle fait mieux, elle gagne un joker.
- **Tournée des deux camps :** un sabotage pour chaque équipe qui boit sa part. Refuser ne coûte rien.
- **Sabotages :** une seule liste de six. Doigts gelés, lunettes sales, tout à l'envers, nuée de bestioles, banc de touche et double peine. Une équipe en garde deux au maximum, et les lance pendant l'annonce d'une manche ou avant un tour adverse.
- **Sprint final :** pendant les trois premiers quarts de la partie, les deux derniers cœurs d'une équipe sont protégés, donc personne n'est éliminé. Ensuite, chaque manche perdue coûte un cœur, et la toute dernière en coûte deux.
- **Élimination :** une équipe sans cœur devient fantôme. Elle continue de jouer les manches communes du côté de l'envahisseur, sabote l'autre équipe et hante ses épreuves.
- **Fin :** si les deux équipes survivent, elles votent en secret. Deux alliances mènent à un combat final commun. Une trahison lance un duel, avec un point d'avance pour les traîtres. Le perdant devient fantôme, le gagnant affronte seul l'envahisseur.

### Le Battle Royale

À partir de 4 invités, choisir « Battle Royale ». L'envahisseur n'épargnera qu'un seul humain : son héritier suprême.

- **Chacun pour soi :** à chaque épreuve, les derniers du classement perdent un cœur. À égalité, le plus rapide est sauvé. Le nombre de perdants s'ajuste tout seul pour finir à l'heure.
- **Les fantômes :** sans cœur, on devient fantôme, et on joue toujours. Avant chaque épreuve, les fantômes votent pour la choisir parmi trois, puis chacun pose un piège (écran flou, écran à l'envers, doigts gelés, mauvaise main…) ou protège quelqu'un. Deux pièges au plus par personne. Pendant l'épreuve, ils parient sur la prochaine chute, et ils votent dans les concours de dessin et de répliques.
- **La résurrection :** une fois par partie, à partir de 6 invités, le meilleur fantôme revient avec un cœur.
- **Le duel :** les deux derniers s'affrontent en deux manches gagnantes. À une manche partout, chacun plaide 30 secondes et les fantômes élisent l'héritier.
- **Les titres :** tout le monde repart avec un titre tiré de ce qu'il a fait (« Terreur des vivants : 3 cœurs arrachés grâce à ses pièges », « Ange gardien », « Rancune éternelle »…), et le fantôme le plus utile devient fantôme suprême.

Un retardataire entre directement en fantôme. Les règles sont dans `src/royale.js`, les textes dans `src/contenu-royale.js`.

### La galerie et les souvenirs

Une fois en début de partie, tout le monde dessine le même sujet (« Karim un lundi matin », « Un cheval, de mémoire »). Les dessins sont exposés sans les noms, puis le groupe remet deux prix. Ces dessins ressurgissent ensuite sans prévenir : fausses informations à côté de l'écran, leurres dans les réflexes, parasites, drapeau du chef final. Vers la fin, le quiz de la soirée pose des questions sur ce qui a été dessiné, voté, raconté et écrit. L'album complet s'ouvre depuis l'écran de fin. Tout reste sur l'ordinateur qui fait tourner le jeu.

Sujets, prix et légendes : `THEMES`, `PRIX` et `CLINS` dans `src/contenu-pop.js`.

### L'hôte, les experts et les solos

- **Hôte :** il joue aussi, mais lui seul a la télécommande. Tant qu'il n'appuie pas, le jeu attend : c'est la façon la plus simple de faire une pause. On le désigne avant de lancer la partie (par défaut, le premier téléphone connecté), et il ne change plus. Si son téléphone lâche, le jeu l'attend, ou continue à la souris.
- **Avance automatique :** une option du menu (Son et options), coupée par défaut. Les écrans et les votes s'enchaînent seuls, et si une décision traîne, tout le monde peut appuyer.
- **Seul contre tous :** une épreuve pour une seule personne. Réussie, elle rend un cœur au groupe. Ratée, un gage.
- **Expert :** avant la partie, chacun choisit une spécialité loufoque sur son téléphone (les pigeons, le papier toilette, les moustaches…). Le jeu cherche ensuite un expert sur un sujet précis, et lui seul peut répondre. Il peut demander une fois l'avis du groupe. En deux équipes, cela devient le duel d'experts.

| Touche | Action |
| --- | --- |
| `Espace` | Valider le bouton principal |
| `F` | Plein écran |
| `P` | Mettre le chrono en pause |
| `M` | Couper le son |

## Développer

Il faut [Node.js](https://nodejs.org) 20 ou plus récent. Le jeu lui-même n'a aucune dépendance.

```bash
npm start              # jeu et téléphones, recharger la page après une modification
npm run build          # crée dist/index.html et dist/telephone.html
npm test               # vérifie les questions et le serveur
```

Pour faire jouer des parties entières à des invités simulés :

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
| `src/epreuves.js` | Vérification des réponses écrites, joker, tournées, nouvelles épreuves |
| `src/souvenirs.js` | Galerie de dessins, prix, rappels surprises, quiz de la soirée, album |
| `src/communes.js` | Manches communes : enjeux, sabotages, duels, tournée des deux camps, déroulé des parties (`PLAN`) |
| `src/contenu-royale.js`, `src/royale.js` | Battle Royale : épreuves individuelles, fantômes, duel et titres |
| `src/equipes.js` | Mode deux équipes : tours, duels, sabotages, fantômes, alliance ou trahison |
| `src/contenu-amis.js`, `src/amis.js` | Les dix épreuves entre amis et leurs textes |
| `src/dessin.js` | Outil de dessin partagé par la télé et les téléphones |
| `src/contenu-perso.js`, `src/perso.js` | Dossiers : questions sur les invités et leurs trois épreuves |
| `src/roles.js` | Télécommande de l'hôte, experts, solos, titres de fin |
| `src/pilote.js` | Avance automatique et choix de l'hôte |
| `src/exemples.js` | L'exemple affiché avant chaque épreuve |
| `src/film.js` | Bande-annonce et lancers de tomates |
| `src/game.js` | Règles, écrans, épreuves |
| `src/avatar.js` | Avatars, partagés par la télé et les téléphones |
| `src/telephones.js`, `src/telephone.html` | Votes côté télé, page affichée sur les téléphones |
| `scripts/serveur.mjs` | Serveur local qui relie la télé et les téléphones |
| `src/art.js` | Décors, envahisseurs et survivants dessinés sur canvas |
| `src/audio.js`, `src/musique.js` | Bruitages et musique synthétisés |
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

À chaque envoi sur `main`, GitHub Actions lance les tests puis publie le jeu sur GitHub Pages. À activer une seule fois : **Settings → Pages → Source → GitHub Actions**. GitHub Pages n'a pas de serveur pour relier les téléphones : la page en ligne montre la vidéo et les règles, et explique comment lancer le jeu chez soi. Relancer les tests d'une ancienne version ne la remet pas en ligne.

## API et données

Le jeu n'utilise aucune API extérieure. Avec les téléphones, les prénoms et les réponses passent par le Wi-Fi jusqu'à l'ordinateur, restent en mémoire et disparaissent à la fermeture du serveur. Rien n'est envoyé sur Internet.

Rien ne sort de votre réseau : les réponses passent des téléphones à votre ordinateur. Les prénoms, la partie en cours et les questions déjà vues restent dans le navigateur (`localStorage`).

## Polices

Anton et Fira Sans, sous licence SIL Open Font License (textes dans `fonts/`).
