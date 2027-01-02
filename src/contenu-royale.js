/* ===== CONTENU DU BATTLE ROYALE ===== Ajouter toujours à la fin des listes. */

/* Le tribunal : les plus cités perdent un cœur */
const TRIBUNAL=["se ferait manger en premier dans un film de zombies","tiendrait le moins longtemps sans téléphone","oublierait de fermer la porte du bunker","mangerait toutes les réserves dès la première nuit","négocierait avec l'ennemi contre un café","se perdrait en allant chercher de l'eau","vendrait le groupe contre une part de pizza","ferait tomber la torche au pire moment","se plaindrait du confort de l'abri","réveillerait les monstres en éternuant","proposerait de se séparer pour aller plus vite","adopterait le monstre en pensant bien faire","s'endormirait pendant son tour de garde","ferait brûler le dernier repas","partirait avec la voiture en oubliant tout le monde","lirait la carte à l'envers","ferait une blague pendant l'attaque","survivrait uniquement par chance","prendrait trois valises pour fuir","demanderait le code du wifi dans la grotte","se battrait avec une tente pendant deux heures","dirait « ça va aller » juste avant la catastrophe","appuierait sur le bouton rouge pour voir","ferait confiance au premier inconnu","chanterait pendant qu'on se cache","trahirait tout le monde avec le sourire"];

/* Pièges des fantômes : [nom, ce que lit la victime]. Les quatre premiers agissent sur le téléphone. */
const PIEGES={
 flou:['Écran flou','Votre écran est flou.'],
 envers:['Écran à l\'envers','Votre écran est à l\'envers.'],
 nuee:['Bestioles','Des bestioles se promènent sur votre écran.'],
 gel:['Doigts gelés','Votre téléphone gèle 5 secondes à chaque question.'],
 main:['Mauvaise main','Jouez avec votre mauvaise main.'],
 bras:['Statue','Gardez un bras levé jusqu\'à la fin.'],
 oeil:['Œil de pirate','Gardez un œil fermé jusqu\'à la fin.']};

/* Titre de qui a surtout utilisé un piège */
const TITRES_PIEGE={flou:'Opticien de l\'enfer',envers:'Roi du monde à l\'envers',nuee:'Éleveur de bestioles',gel:'Bonhomme de neige',main:'Gaucher contrarié',bras:'Sculpteur de statues',oeil:'Capitaine pirate'};

/* Titres de repli, quand rien de remarquable n'a été mesuré */
const TITRES_BR=["Esprit en vacances","Bruit dans le grenier","Fantôme à mi-temps","Drap de rechange","Courant d'air officiel","Ombre de passage","Touriste de l'au-delà","Poussière sous le tapis","Apparition discrète","Spectre en rodage","Silhouette au fond du couloir","Porte qui grince","Souvenir ému","Figurant du cimetière","Ectoplasme polyvalent","Hôte du placard","Écho lointain","Lampe qui clignote","Rideau qui bouge","Chaise vide"];
