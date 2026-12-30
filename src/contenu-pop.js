/* ===== POP CULTURE ET CHOSES IMPROBABLES =====
   Toutes les réponses sont vraies. Environ deux questions de quiz sur trois viennent d'ici (voir quizQ). */
const DROLES = [
[1,"Dans « Le Roi lion », que veut dire « Hakuna matata » ?","Pas de soucis","À table","Vive le roi","Cours plus vite"],
[1,"Quelle pilule Neo choisit-il dans « Matrix » ?","La rouge","La bleue","La verte","L'effervescente"],
[1,"Après quoi court Scrat dans « L'Âge de glace » ?","Un gland","Une noisette","Un glaçon","Un mammouth"],
[1,"Quel plat fait fondre le critique dans « Ratatouille » ?","Une ratatouille","Une soupe à l'oignon","Un pot-au-feu","Un croque-monsieur"],
[1,"Quelle star porte une robe en viande en 2010 ?","Lady Gaga","Madonna","Katy Perry","Björk"],
[1,"Qui joue OSS 117 dans « Le Caire, nid d'espions » ?","Jean Dujardin","Alain Chabat","Franck Dubosc","Gad Elmaleh"],
[1,"Dans quelle série des braqueurs portent-ils un masque de Dalí ?","La casa de papel","Lupin","Narcos","Peaky Blinders"],
[1,"De quelle voie part le Poudlard Express ?","9 ¾","7 ½","13 bis","3,14"],
[1,"Quel jeu fait courir des foules dans les parcs à l'été 2016 ?","Pokémon Go","Candy Crush","Fortnite","Angry Birds"],
[1,"Que voit-on flotter au-dessus de la tête des Sims ?","Un losange vert","Une étoile","Un nuage","Un point d'interrogation"],
[1,"Quelle marque vend la bibliothèque Billy ?","Ikea","Conforama","Lego","Tupperware"],
[1,"Quelle application a un fantôme pour logo ?","Snapchat","Tinder","TikTok","Shazam"],
[1,"Qui chante « …Baby One More Time » en uniforme d'écolière ?","Britney Spears","Christina Aguilera","Shakira","Lorie"],
[1,"Quelle voix revient chaque année avec « All I Want for Christmas Is You » ?","Mariah Carey","Céline Dion","Whitney Houston","Adele"],
[1,"Qui gifle Chris Rock en direct aux Oscars 2022 ?","Will Smith","Jim Carrey","Brad Pitt","Kanye West"],
[1,"Comment Zidane finit-il sa carrière, en finale de la Coupe du monde 2006 ?","Par un coup de tête","Par une panenka","Par un tacle","Par un fou rire"],
[1,"Pourquoi Grumpy Cat est-elle devenue célèbre ?","Son air grognon","Son saut en hauteur","Son miaulement","Son permis de conduire"],
[2,"Quel animal Ross a-t-il au début de « Friends » ?","Un singe","Un furet","Un perroquet","Un iguane"],
[2,"Comment s'appelle le café de « Friends » ?","Central Perk","Coffee Town","Monk's Café","Le Bada Bing"],
[2,"Qu'offre M. Preskovitch dans « Le Père Noël est une ordure » ?","Des doubitchous","Des macarons","Des cornichons","Du caviar"],
[2,"Avec quoi François Pignon fait-il ses maquettes dans « Le Dîner de cons » ?","Des allumettes","Des bouchons","Des spaghettis","Des cure-dents"],
[2,"Quelles sont les armes du tueur de « La Cité de la peur » ?","Une faucille et un marteau","Une pelle et un râteau","Une fourchette et un couteau","Un arc et une flèche"],
[2,"Comment s'appelle le scribe joué par Édouard Baer dans « Mission Cléopâtre » ?","Otis","Numérobis","Amonbofis","Itinéris"],
[2,"Que répond Perceval dans « Kaamelott » quand il n'a pas compris un mot ?","C'est pas faux","Bien envoyé","Quelle histoire","À vos souhaits"],
[2,"Comment se surnomment les héros d'« Un gars, une fille » ?","Loulou et Chouchou","Lapin et Poussin","Titi et Nounours","Bibi et Minou"],
[2,"D'où vient le nom de Stromae ?","De « maestro » en verlan","De son grand-père","D'une rue de Bruxelles","D'une marque de café"],
[2,"Dans quelle ville se passe « Breaking Bad » ?","Albuquerque","Phoenix","Las Vegas","Dallas"],
[2,"Selon Ygritte dans « Game of Thrones », que sait Jon Snow ?","Rien","Tout","Se battre","Mentir"],
[2,"Quelle forme prend le Patronus de Harry Potter ?","Un cerf","Un lion","Une loutre","Un chien"],
[2,"Lequel n'est pas le surnom d'une Spice Girl ?","Crazy","Scary","Posh","Sporty"],
[2,"Quel footballeur mord Chiellini pendant la Coupe du monde 2014 ?","Luis Suárez","Diego Costa","Pepe","Neymar"],
[2,"Combien de dents compte un Petit Beurre LU ?","52","36","64","28"],
[2,"Quel animal descend de son arbre environ une fois par semaine pour faire ses besoins ?","Le paresseux","Le koala","Le lémurien","Le toucan"],
[2,"Avec quoi se bat-on chaque été à Buñol, en Espagne ?","Des tomates","Des oreillers","Des melons","Des poissons"],
[2,"Quelle tarte serait née d'une étourderie en cuisine ?","La tarte Tatin","La tarte au citron","La tropézienne","La tarte au sucre"],
[2,"Pour quel film muet Jean Dujardin reçoit-il un Oscar ?","The Artist","Le Loup de Wall Street","Brice de Nice","Un + une"],
[2,"Que vole Vincenzo Peruggia au Louvre en 1911 ?","La Joconde","La Vénus de Milo","Un sarcophage","Le Régent"],
[2,"Quel pays a perdu une « guerre » contre des émeus en 1932 ?","L'Australie","L'Afrique du Sud","L'Argentine","La Nouvelle-Zélande"],
[2,"Avec quoi gommait-on le crayon avant le caoutchouc ?","De la mie de pain","Du fromage","De la cire d'oreille","Du savon"],
[2,"Dans quel pays le jeu Tetris a-t-il été créé ?","L'Union soviétique","Le Japon","Les États-Unis","La Corée du Sud"],
[3,"À quelle chanteuse la brebis Dolly doit-elle son prénom ?","Dolly Parton","Dolly Bell","Hello Dolly","Dolly Pop"],
[3,"À qui sont les mains qui dessinent Rose dans « Titanic » ?","À James Cameron","À Leonardo DiCaprio","À Steven Spielberg","À un faussaire"],
[3,"Quel cocktail boit sans arrêt le Duc dans « The Big Lebowski » ?","Un White Russian","Un mojito","Un cosmopolitan","Un Bloody Mary"],
[3,"Qui double l'Âne en français dans le premier « Shrek » ?","Med Hondo","Alain Chabat","Franck Dubosc","Éric Judor"],
[3,"Quel est le vrai prénom d'Eminem ?","Marshall","Eddie","Mathew","Curtis"],
[3,"Quel film est annoncé meilleur film par erreur aux Oscars 2017 ?","La La Land","Moonlight","Arrival","Birdman"],
[3,"Quel animal a été maire honoraire de Talkeetna, en Alaska ?","Un chat","Un élan","Un husky","Un ours"],
[3,"Quel animal la garde royale norvégienne a-t-elle fait chevalier ?","Un manchot","Un renne","Un morse","Un labrador"],
[3,"De quoi a peur un hippopotomonstrosesquippedaliophobe ?","Des mots trop longs","Des hippopotames","Des monstres","Des dictées"],
[3,"De quoi a peur un pogonophobe ?","Des barbes","Des Pokémon","Des poneys","Des escaliers"],
[3,"Quel artiste vend une banane scotchée au mur ?","Maurizio Cattelan","Damien Hirst","Banksy","Jeff Koons"],
[3,"Que fait un tableau de Banksy juste après sa vente en 2018 ?","Il se déchiquette","Il prend feu","Il chante","Il disparaît dans le mur"],
[3,"Que veut dire le mot japonais « emoji » ?","Image et caractère","Petit visage","Émotion jolie","Clin d'œil"],
[3,"Combien de temps dure la guerre entre l'Angleterre et Zanzibar, en 1896 ?","Moins d'une heure","Un jour","Une semaine","Cent ans"],
[3,"Quel animal le poète Gérard de Nerval aurait-il promené en laisse ?","Un homard","Un cochon","Une tortue","Un paon"],
[3,"À Lopburi, en Thaïlande, pour qui prépare-t-on un grand buffet chaque année ?","Des singes","Des éléphants","Des chats","Des fantômes"],
[3,"Que lance-t-on pendant le carnaval d'Ivrée, en Italie ?","Des oranges","Des spaghettis","Des œufs","Des olives"],
[3,"Que laissaient les soldats danois et canadiens sur l'île Hans qu'ils se disputaient ?","Une bouteille d'alcool","Un ours en peluche","Une lettre d'insultes","Un nain de jardin"],
[3,"Que trouve-t-on dans la bouteille d'alcool des « Bronzés font du ski » ?","Un crapaud","Une vipère","Un escargot","Une chaussette"]
];
QUIZ.push(...DROLES);
/* tire une question de quiz, avec une préférence pour les plus amusantes */
const quizQ = ok => { const d = Math.random() < .65; return draw(QUIZ, 'quiz', x => ok(x) && DROLES.includes(x) === d); };
TRUEFALSE.push(
["Barbie a un nom de famille.",true,"Elle s'appelle Barbara Millicent Roberts."],
["Dans son premier jeu, Mario s'appelait Jumpman.",true,"C'était dans « Donkey Kong », en 1981."],
["Nintendo existait déjà au XIXe siècle.",true,"L'entreprise naît en 1889 et vend alors des cartes à jouer."],
["Dark Vador dit exactement « Luke, je suis ton père ».",false,"Il répond : « Non, je suis ton père. »"],
["Chewbacca reçoit une médaille à la fin du premier « Star Wars ».",false,"Seuls Luke et Han sont décorés. Quelle injustice."],
["Le coin-coin du canard ne fait pas d'écho.",false,"Il en fait un, simplement difficile à entendre."],
["Le Rubik's Cube a été inventé par un Japonais.",false,"Son inventeur, Ernő Rubik, est hongrois."],
["Ross, de « Friends », s'est marié trois fois.",true,"Avec Carol avant la série, puis Emily et Rachel."],
["En Suisse, on ne peut pas posséder un seul cochon d'Inde.",true,"C'est un animal social : il lui faut au moins un compagnon."],
["Les loutres de mer se tiennent parfois la patte en dormant.",true,"Cela les aide à ne pas dériver chacune de leur côté."],
["Homer Simpson travaille dans une usine de donuts.",false,"Il travaille dans une centrale nucléaire, ce qui est pire."],
["Le film « Titanic » a reçu onze Oscars.",true,"Un record, partagé avec « Ben-Hur » et « Le Retour du roi »."],
["On voit enfin le contenu de la mallette dans « Pulp Fiction ».",false,"On ne voit qu'une lueur dorée."],
["Les Daft Punk se sont séparés en 2021.",true,"Ils l'annoncent dans une vidéo où l'un des robots explose."]
);
ESTIM.push(
["Combien d'épisodes compte la série « Friends » ?",236,"épisodes",50,500,30,1],
["Combien de Pokémon y a-t-il dans la première génération ?",151,"Pokémon",50,500,22,1],
["En quelle année sort le premier « Shrek » ?",2001,"",1985,2015,2,1],
["Combien de pièces compte le Titanic en Lego ?",9090,"pièces",1000,20000,1300,10],
["Combien de minutes dure « Le Retour du roi » au cinéma ?",201,"min",90,360,20,1],
["À quelle vitesse Usain Bolt a-t-il couru en pointe, environ ?",45,"km/h",20,80,5,1],
["Combien de jours dure la grossesse d'une éléphante, environ ?",660,"jours",100,1200,80,5],
["Combien d'œufs une poule pondeuse pond-elle par an, environ ?",300,"œufs",50,700,45,5]
);
ORDERS.push(
["Du film le plus ancien au plus récent",["Retour vers le futur","Jurassic Park","Matrix","Avatar"]],
["Du produit le plus ancien au plus récent",["Le Nokia 3310","Le premier iPhone","Le premier iPad","La première Apple Watch"]],
["De l'application la plus ancienne à la plus récente",["Skype","WhatsApp","Snapchat","Discord"]],
["Du tube le plus ancien au plus récent",["Thriller","Wannabe","Poker Face","Despacito"]],
["Du plus rapide au plus lent",["Un guépard","Une autruche","Usain Bolt","Une tortue"]]
);
/* « Pensez pareil » : une question ouverte où l'on veut écrire la même chose que son équipe */
const PAREIL=["Un animal de la ferme","Une excuse pour partir tôt","Un prénom de chat","Ce qu'on commande au kebab","Une ville où personne ne veut déménager","Un fruit rouge","Un film que tout le monde a vu","Ce qu'on oublie toujours en vacances","Un métier d'enfant","Une chose à ne jamais dire à sa belle-mère","Un sport ennuyeux à la télé","Un plat de cantine","Une phobie","Un super-pouvoir","Une célébrité française","Un légume détesté","Ce qu'on trouve sous un canapé","Un mot qui sent mauvais","Une chanson de fin de soirée","Un objet qu'on perd tout le temps","Une raison d'appeler les pompiers","Un gros mot acceptable","Un cadeau raté","Une boisson de lendemain de fête","Un animal qui ferait un bon président","Une marque de bonbons","Ce qu'on fait pendant une réunion ennuyeuse","Un pays pour disparaître","Une odeur d'enfance","Une chose qui coûte trop cher","Un personnage de dessin animé","Le pire jour de la semaine","Une activité de premier rendez-vous","Un ingrédient interdit sur une pizza","Un bruit insupportable","Une partie du corps drôle"];
/* Galerie : sujets ({P} = une personne présente), prix à remettre, et légendes des dessins qui ressurgissent
   ({A} = l'auteur, {T} = le sujet, {X} = le prix gagné, {P} = la personne dessinée, {I} = l'envahisseur) */
const THEMES=["{P} un lundi matin","{P} en super-héros","{P} dans trente ans","{P} quand on lui prend une frite","{P} sur une photo de vacances","{P} en animal","{P} qui danse","{P} en photo de profil","{P} perd au jeu","{P} face à une araignée","L'envahisseur en vacances","L'envahisseur chez le coiffeur","Un cheval, de mémoire","Un vélo, de mémoire","La Joconde après une soirée","Un dragon timide","Le patron idéal","Un pigeon qui a réussi sa vie","Une raclette qui tourne mal","Le pire rendez-vous amoureux","La voiture du futur, version pas chère","Un fantôme en réunion","Un chat coupable","La tour Eiffel fatiguée","Le nouveau logo de ce groupe","Un dinosaure à la plage","Un robot amoureux","La vie sans café"];
const PRIX=["Le plus ressemblant","Le plus inquiétant","À accrocher dans les toilettes","Celui qui mérite des explications","Le futur tatouage du groupe","Le plus beau, contre toute attente","À remettre à la police","Dessiné avec les pieds","Le plus grand talent gâché","Celui qui fera des cauchemars","Digne du Louvre, réserve comprise","Le plus drôle sans le vouloir"];
const CLINS=["Avis de recherche. Toute personne ayant croisé ceci est priée de courir.","Nos experts sont formels : il s'agirait de « {T} ».","Vendu 1,2 million aux enchères. {A} touchera quatre euros.","Le ministère a choisi ce logo. {A} décline toute responsabilité.","{I} a fait imprimer ce dessin sur ses mugs.","Le musée a rendu l'œuvre de {A}, sans explication.","Retrouvé sur un frigo, à Limoges. La famille demande de l'intimité.","Pièce à conviction numéro 7. {A} nie avoir tenu le crayon.","Nouveau timbre officiel. Tirage : un exemplaire, déjà retourné.","Rappel : ceci a gagné le prix « {X} ». Ne l'oublions jamais.","Le prix « {X} » est contesté. {A} demande un recomptage.","{P} a vu ce portrait et souhaite parler à un avocat.","Photo d'identité de {P}, acceptée par erreur en préfecture.","Un enfant de quatre ans revendique ce dessin. {A} refuse de commenter.","Fond d'écran le plus téléchargé chez les envahisseurs.","Carte postale envoyée par {I}. Il pense à vous.","Le test de personnalité de {A} est arrivé. Le voici.","Panneau routier installé ce matin. Déjà douze accidents.","Tatouage gratuit ce soir seulement, modèle unique : « {T} ».","Les archéologues datent cette œuvre de {A} à 40 000 ans.","Affiche du prochain film de {A}. Sortie repoussée, à la demande du public.","Notre service de déminage a examiné ce dessin. Il peut rester."];
