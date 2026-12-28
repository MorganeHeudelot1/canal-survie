/* ===== CONTENU DU JEU : c'est ici qu'on ajoute ou modifie les textes ===== */

/* Quiz : [niveau, question, bonne réponse, mauvaise, mauvaise, mauvaise] */
const QUIZ = [
[1,"Quel numéro d'urgence fonctionne dans toute l'Union européenne ?","112","911","118","36 15"],
[1,"Sans eau, combien de temps un humain peut-il tenir environ ?","3 jours","12 heures","3 semaines","2 mois"],
[1,"Pourquoi ne faut-il pas boire l'eau de mer quand on a soif ?","Elle déshydrate encore plus","Elle donne des écailles","Elle endort","Elle est trop froide"],
[1,"De l'huile prend feu dans une poêle. Que fait-on ?","On la couvre avec un couvercle","On jette de l'eau dessus","On souffle très fort","On la sort en courant"],
[1,"Combien de cœurs possède une pieuvre ?","3","1","2","8"],
[1,"Quelle est la capitale de l'Australie ?","Canberra","Sydney","Melbourne","Perth"],
[1,"Quelle est la plus grande planète du système solaire ?","Jupiter","Saturne","Neptune","La Terre"],
[1,"Combien de pattes a une araignée ?","8","6","10","12"],
[1,"Dans la nature, qu'indique l'étoile Polaire ?","Le nord","Le sud","L'heure","Le kebab le plus proche"],
[1,"Dans quel pays se trouve le Machu Picchu ?","Le Pérou","Le Mexique","Le Chili","La Bolivie"],
[1,"Quel est l'os le plus long du corps humain ?","Le fémur","Le tibia","L'humérus","La colonne vertébrale"],
[1,"Quel gaz est le plus présent dans l'air qu'on respire ?","L'azote","L'oxygène","Le gaz carbonique","L'hélium"],
[1,"Quel fruit est la base du guacamole ?","L'avocat","Le citron vert","Le kiwi","La tomate verte"],
[1,"Quelle langue parle-t-on principalement au Brésil ?","Le portugais","L'espagnol","Le brésilien ancien","L'italien"],
[1,"Qui a été le premier humain dans l'espace ?","Youri Gagarine","Neil Armstrong","Buzz Aldrin","Thomas Pesquet"],
[1,"En quelle année a-t-on marché sur la Lune pour la première fois ?","1969","1959","1975","1981"],
[1,"Combien d'heures par jour dort un chat en moyenne ?","12 à 16 heures","5 à 6 heures","8 heures pile","22 heures"],
[1,"Quel aliment ne se périme pratiquement jamais ?","Le miel","Le riz cuit","Le yaourt","La mayonnaise"],
[1,"Combien d'étoiles y a-t-il sur le drapeau européen ?","12","15","27","28"],
[1,"Quelle est la monnaie du Japon ?","Le yen","Le yuan","Le won","Le sushi"],
[1,"Quel fleuve traverse Lyon avec la Saône ?","Le Rhône","La Loire","La Garonne","Le Rhin"],
[1,"Quel fromage met-on traditionnellement dans une tartiflette ?","Le reblochon","Le comté","Le camembert","L'emmental"],
[1,"Quel légume sec est la base du houmous ?","Le pois chiche","La lentille","Le haricot blanc","Le petit pois"],
[1,"Combien de touches possède un piano classique ?","88","64","76","100"],
[1,"Quel groupe chante « Bohemian Rhapsody » ?","Queen","ABBA","Les Beatles","Pink Floyd"],
[1,"Combien de cases compte un échiquier ?","64","49","81","100"],
[1,"Quel est l'organe le plus étendu du corps humain ?","La peau","Le foie","Le cerveau","L'estomac"],
[1,"Quel est le plus grand pays du monde par sa surface ?","La Russie","Le Canada","La Chine","Les États-Unis"],
[1,"Quel est le symbole chimique de l'or ?","Au","Or","Ag","Go"],
[1,"Combien de dents a un adulte, dents de sagesse comprises ?","32","28","36","24"],
[1,"Comment appelle-t-on la peur des araignées ?","L'arachnophobie","L'agoraphobie","L'aquaphobie","La claustrophobie"],
[1,"Quelle ville est connue pour ses sept collines ?","Rome","Venise","Madrid","Athènes"],
[1,"Qui a écrit « Les Misérables » ?","Victor Hugo","Émile Zola","Jules Verne","Molière"],
[1,"Combien de côtés a un dodécagone ?","12","10","20","2"],
[1,"Qui a peint « La Nuit étoilée » ?","Vincent van Gogh","Claude Monet","Pablo Picasso","Salvador Dalí"],
[1,"Combien de cordes a un violon ?","4","5","6","7"],
[1,"Quel métal est liquide à température ambiante ?","Le mercure","Le plomb","L'étain","Le zinc"],
[1,"Combien de litres de sang un adulte a-t-il environ ?","5 litres","2 litres","9 litres","15 litres"],
[1,"Que forment les lettres S.O.S. en morse ?","3 courts, 3 longs, 3 courts","3 longs, 3 courts, 3 longs","9 courts","1 long, 1 court, 1 long"],
[1,"Que cherche-t-on à faire en position latérale de sécurité ?","Garder les voies respiratoires libres","Faire dormir la personne","Faire baisser la fièvre","Réparer une entorse"],
[2,"Quel animal, nommé Cher Ami, est célèbre pour ses messages livrés en 1918 ?","Un pigeon","Un chien","Un âne","Une chauve-souris"],
[2,"Dans quel État américain se trouve Roswell, la ville aux ovnis ?","Le Nouveau-Mexique","Le Texas","L'Arizona","Le Nevada"],
[2,"De quel pays vient la raclette ?","La Suisse","La France","L'Autriche","L'Italie"],
[2,"À quelle température l'eau bout-elle au sommet de l'Everest ?","Environ 70 °C","Environ 100 °C","Environ 130 °C","Environ 40 °C"],
[2,"Combien d'os compte un squelette adulte ?","206","106","306","412"],
[2,"Qui a réalisé « La Nuit des morts-vivants » en 1968 ?","George A. Romero","Alfred Hitchcock","Steven Spielberg","John Carpenter"],
[2,"Qui a écrit « La Guerre des mondes » ?","H. G. Wells","Jules Verne","Isaac Asimov","George Orwell"],
[2,"Comment s'appelle le petit du hérisson ?","Le choupisson","Le hérichon","Le piquounet","Le levraut"],
[2,"Que fait le chameau quand il crie ?","Il blatère","Il glapit","Il hulule","Il brame"],
[2,"De quoi un coulrophobe a-t-il peur ?","Des clowns","Des couleuvres","Des couloirs","Des couleurs"],
[2,"À quel rythme fait-on un massage cardiaque ?","100 à 120 pressions par minute","30 à 40 pressions par minute","60 à 70 pressions par minute","200 pressions par minute"],
[2,"D'où vient le nom « Bluetooth » ?","D'un roi danois","D'une marque de dentifrice","D'une baleine","D'un groupe de rock"],
[2,"Quel est l'animal emblème de l'Écosse ?","La licorne","Le mouton","Le cerf","Le monstre du Loch Ness"],
[2,"Quel condiment était vendu comme médicament aux États-Unis dans les années 1830 ?","Le ketchup","La moutarde","La mayonnaise","Le vinaigre"],
[2,"Quelle forme ont les crottes du wombat ?","Cubique","Sphérique","En étoile","En spirale"],
[2,"D'où vient la couleur du flamant rose ?","De ce qu'il mange","Du soleil","De la timidité","De ses parents"],
[2,"Quel est le seul mammifère capable de voler en battant des ailes ?","La chauve-souris","L'écureuil volant","Le galago","Le phalanger"],
[2,"Depuis 2006, Pluton est classée comme…","Une planète naine","Une étoile","Une comète","Une lune de Neptune"],
[2,"Où vivent les manchots à l'état sauvage ?","Dans l'hémisphère Sud","Au pôle Nord","Au Groenland","En Alaska"],
[2,"Quel département porte le numéro 29 ?","Le Finistère","Le Gard","Le Morbihan","La Haute-Garonne"],
];

/* Estimations : [question, réponse, unité, min, max, tolérance, pas] */
const ESTIM = [
["Combien de marches y a-t-il du sol au sommet de la tour Eiffel ?",1665,"marches",500,4000,300,5],
["Quelle est la distance moyenne entre la Terre et la Lune ?",384400,"km",100000,900000,65000,1000],
["Quelle est l'altitude du mont Blanc ?",4806,"m",2000,9000,350,10],
["À quelle vitesse un guépard peut-il courir en pointe, environ ?",110,"km/h",40,200,14,1],
["Combien pèse un cerveau humain adulte, en moyenne ?",1400,"g",400,3000,250,10],
["Combien de fois un cœur bat-il en une journée, environ ?",100000,"battements",10000,300000,27000,1000],
["Quelle est la profondeur de la fosse des Mariannes, environ ?",10900,"m",3000,20000,1300,50],
["Combien de minutes dure le film « Titanic » de 1997 ?",194,"min",90,300,15,1],
["En quelle année est sorti le premier iPhone ?",2007,"",1995,2015,1,1],
["Quelle hauteur fait la statue de la Liberté, socle compris ?",93,"m",30,200,13,1],
["Quelle est la longueur de la Loire, environ ?",1010,"km",300,2000,130,5],
["Combien d'os y a-t-il dans une main ?",27,"os",5,60,4,1],
["Combien de secondes met la lumière du Soleil pour arriver sur Terre ?",500,"s",10,1500,100,5],
["Combien de communes y a-t-il en France, environ ?",34900,"communes",5000,80000,6500,100],
];

/* Énigmes : [niveau, énigme, réponse, indice] */
const RIDDLES = [
[1,"Plus j'ai de gardiens, moins je suis gardé. Qui suis-je ?","Un secret","On me chuchote souvent en soirée."],
[1,"J'ai des villes sans maisons, des forêts sans arbres et des rivières sans eau. Qui suis-je ?","Une carte","On me déplie quand on n'a plus de GPS."],
[1,"Plus je sèche, plus je suis mouillée. Qui suis-je ?","Une serviette","Je t'attends à la sortie de la douche."],
[1,"On doit me casser avant de m'utiliser. Qui suis-je ?","Un œuf","Je suis à la base de l'omelette."],
[1,"Je commence la nuit et je termine le matin. Qui suis-je ?","La lettre N","Regardez les mots, pas le ciel."],
[1,"Je monte et je descends, pourtant je ne bouge jamais. Qui suis-je ?","Un escalier","Je suis souvent en panne… quand je suis mécanique."],
[1,"J'ai un cou mais pas de tête. Qui suis-je ?","Une bouteille","Il y en a sûrement une dans la pièce."],
[1,"Le père de Toto a cinq enfants : Lala, Lélé, Lili, Lolo et… qui ?","Toto","Relisez les cinq premiers mots."],
[1,"J'ai plein de dents mais je ne mords jamais. Qui suis-je ?","Un peigne","Je connais bien tes cheveux."],
[1,"On me jette quand on a besoin de moi, on me remonte quand on n'en a plus besoin. Qui suis-je ?","Une ancre","Je travaille sur un bateau."],
[1,"Pendant une course contre les envahisseurs, vous doublez le deuxième. Vous êtes à quelle place ?","Deuxième","Vous prenez sa place, à lui."],
[1,"Certains mois ont 31 jours. Combien de mois ont 28 jours ?","Les douze !","« Ont 28 jours » ne veut pas dire « seulement 28 jours »."],
[1,"Vous n'avez qu'une allumette. Dans le bunker : une bougie, une lampe à pétrole et un réchaud. Qu'allumez-vous en premier ?","L'allumette","Sans elle, rien d'autre ne s'allume."],
[1,"Plus on m'en enlève, plus je deviens grand. Qui suis-je ?","Un trou","Sortez une pelle."],
[1,"Je parle toutes les langues sans en avoir appris aucune. Qui suis-je ?","L'écho","Criez dans la montagne pour me rencontrer."],
[1,"Dès qu'on prononce mon nom, je disparais. Qui suis-je ?","Le silence","Je suis très rare dans cette soirée."],
[1,"J'ai deux aiguilles mais je ne pique pas et je ne tricote pas. Qui suis-je ?","Une montre (ou une horloge)","Je suis toujours à l'heure, en principe."],
[1,"Un homme pousse sa voiture jusqu'à un hôtel. En arrivant, il comprend qu'il est ruiné. Que se passe-t-il ?","Il joue au Monopoly","La voiture tient dans la main."],
[2,"Deux pères et deux fils se partagent trois boîtes de raviolis. Chacun en a une entière. Comment est-ce possible ?","Ils sont trois : un grand-père, un père et un fils","L'un d'eux est à la fois père et fils."],
[2,"Une boîte de raviolis et une pile coûtent 1,10 € au total. La boîte coûte 1 € de plus que la pile. Combien coûte la pile ?","5 centimes (la boîte coûte 1,05 €)","Ce n'est pas 10 centimes. Vérifiez l'écart."],
[2,"Une moisissure double de taille chaque jour. Elle recouvre le bunker en 48 jours. Quand en recouvrait-elle la moitié ?","Le 47e jour","Partez de la fin et reculez."],
[2,"5 machines font 5 masques en 5 minutes. Combien de temps faut-il à 100 machines pour faire 100 masques ?","5 minutes","Combien de temps met une seule machine pour un seul masque ?"],
[2,"Un escargot est au fond d'un puits de 10 m. Le jour il monte de 3 m, la nuit il glisse de 2 m. Quel jour sort-il ?","Le 8e jour","Le dernier jour, il ne glisse pas."],
[2,"Vous avez un bidon de 3 litres et un de 5 litres. Comment mesurer exactement 4 litres ?","Remplir le 5 L, verser dans le 3 L (reste 2 L), vider le 3 L, y mettre les 2 L, remplir le 5 L et compléter le 3 L : il reste 4 L","Commencez par remplir le grand et essayez d'isoler 2 litres."],
[2,"Trois interrupteurs dans le couloir, une seule ampoule dans la pièce fermée. Vous n'entrez qu'une fois. Comment trouver le bon interrupteur ?","Allumer le 1er dix minutes, l'éteindre, allumer le 2e, entrer : allumée = 2e, éteinte et chaude = 1er, froide = 3e","Une ampoule ne donne pas que de la lumière."],
[2,"Complétez la suite : 1, 11, 21, 1211, 111221, … ?","312211","Lisez chaque ligne à voix haute : « un 1 », « deux 1 »…"],
[2,"Quelle lettre vient ensuite : U, D, T, Q, C, S, S, … ?","H (comme Huit)","Comptez sur vos doigts."],
[2,"Quelle lettre vient ensuite : J, F, M, A, M, J, J, … ?","A (comme Août)","Il y en a douze en tout, et ça recommence chaque année."],
[2,"Vous devez faire traverser une rivière à un chien, une poule et un sac de grains, un seul à la fois. Le chien mange la poule, la poule mange les grains. Dans quel ordre ?","La poule ; puis le chien, en ramenant la poule ; puis les grains ; puis la poule","Rien n'interdit de ramener quelqu'un."],
[2,"Deux gardiens, deux portes : l'une mène dehors. L'un dit toujours vrai, l'autre ment toujours. Quelle unique question poser ?","« Quelle porte l'autre me conseillerait-il ? », puis prendre l'opposée","Faites parler un gardien de l'autre gardien."],
];

/* Mots mélangés : [niveau, mot] */
const WORDS = [[1,"BUNKER"],[1,"PIGEON"],[1,"SIRENE"],[1,"RADIO"],[1,"FROMAGE"],[1,"RAVIOLI"],[1,"BAGUETTE"],[1,"PLANETE"],[1,"TORCHE"],[1,"MASQUE"],[1,"FUSEE"],[1,"MARTIEN"],[1,"RADEAU"],[1,"CONSERVE"],[1,"BATTERIE"],[1,"TUNNEL"],[1,"VACCIN"],[1,"ABRI"],[1,"BOUSSOLE"],[1,"CAMPING"],
[2,"HELICOPTERE"],[2,"APOCALYPSE"],[2,"SURVIVANT"],[2,"ASPIRATEUR"],[2,"CATASTROPHE"],[2,"INVASION"],[2,"ALLUMETTE"],[2,"GENERATEUR"],[2,"CORNICHON"],[2,"TELESCOPE"],[2,"BARRICADE"],[2,"PARACHUTE"],[2,"QUARANTAINE"],[2,"EXTINCTEUR"],[2,"SOUTERRAIN"]];

/* Mimes : [niveau, à mimer] */
const MIMES = [[1,"Un pigeon"],[1,"Ouvrir une boîte de conserve"],[1,"Un zombie"],[1,"Planter une tente"],[1,"Un robot"],[1,"Pagayer en canoë"],[1,"Allumer un feu"],[1,"Un pingouin"],[1,"Se brosser les dents"],[1,"Changer une roue"],[1,"Une girafe"],[1,"Un chef d'orchestre"],[1,"Faire du ski"],[1,"Pêcher un énorme poisson"],[1,"Un DJ"],[1,"Passer l'aspirateur"],[1,"Un kangourou"],[1,"Traire une vache"],[1,"Un astronaute"],[1,"Prendre un selfie"],[1,"Un bébé"],[1,"Conduire un bus"],[1,"Un crabe"],[1,"Faire une crêpe"],[1,"Tondre la pelouse"],[1,"Un cow-boy"],
[2,"Un grille-pain"],[2,"La fin du monde"],[2,"Chercher du réseau"],[2,"Une machine à laver"],[2,"Monter un meuble en kit"],[2,"Un hélicoptère qui atterrit"],[2,"Une raclette party"],[2,"Un pigeon amoureux"],[2,"Marcher sur la Lune"],[2,"Un contrôleur de train"],[2,"Désamorcer une bombe"],[2,"Un spaghetti qui cuit"],[2,"Se réveiller en retard"],[2,"Un parcmètre"],[2,"Une tortue sur le dos"],[2,"Une porte automatique"],[2,"Un distributeur en panne"],[2,"Un présentateur météo"]];

/* Mots interdits : [mot, interdit, interdit, interdit] */
const TABOO = [["Pigeon","oiseau","ville","roucouler"],["Bunker","abri","guerre","béton"],["Raclette","fromage","fondre","pomme de terre"],["Zombie","mort","cerveau","film"],["Hélicoptère","voler","avion","pilote"],["Pizza","Italie","fromage","ronde"],["Soleil","chaud","jaune","été"],["Micro-ondes","cuisine","chauffer","four"],["Dentiste","dent","bouche","docteur"],["Camping","tente","vacances","nature"],["Piscine","eau","nager","maillot"],["Boulanger","pain","baguette","métier"],["Karaoké","chanter","micro","chanson"],["Aspirateur","ménage","poussière","sol"],["Extraterrestre","espace","vert","soucoupe"],["Télécommande","télé","bouton","canapé"],["Chaussette","pied","chaussure","laine"],["Mariage","amour","robe","alliance"],["Cactus","désert","piquer","plante"],["Pirate","bateau","trésor","mer"],["Ascenseur","étage","monter","bouton"],["Escargot","lent","coquille","bave"],["Parapluie","pluie","eau","ouvrir"],["Vampire","sang","dents","nuit"],["Barbecue","viande","feu","été"],["Trampoline","sauter","rebondir","jardin"],["Réveil","matin","sonner","dormir"],["Moustache","visage","poil","barbe"]];

/* Défis : [titre, consigne ({A} {B} {C} = invités tirés au sort), durée en s] */
const CHALLENGES = [
["Le compte à l'aveugle","Tout le groupe ferme les yeux et compte jusqu'à {N}. Une personne à la fois, sans se mettre d'accord. Si deux personnes parlent en même temps, on repart à 1.",90],
["La statue humaine","{A}, {B} et {C} forment ensemble un hélicoptère. Il doit tenir 10 secondes sans que personne ne rie.",60],
["Le téléphone de survie","Mettez-vous en file. {A} trace un dessin simple avec le doigt dans le dos du suivant, et ainsi de suite. Le dernier doit annoncer le bon objet.",90],
["L'applaudissement parfait","Tout le groupe doit taper dans les mains exactement en même temps, trois fois de suite, sans compter à voix haute.",60],
["La file silencieuse","Sans parler, rangez-vous par date d'anniversaire, de janvier à décembre. Vérifiez ensuite à voix haute.",90],
["Le défilé post-apocalyptique","{A} et {B} ont une minute pour s'habiller avec ce qu'ils trouvent dans la pièce, puis défilent. Le groupe doit applaudir à l'unanimité.",75],
["La chanson fredonnée","{A} fredonne trois chansons connues, sans paroles. Le groupe doit en trouver deux.",75],
["L'équilibre du bunker","{A}, {B} et {C} tiennent sur un pied en se donnant la main pendant 20 secondes. Un seul droit à l'erreur pour les trois.",60],
["L'orchestre de fortune","Chacun choisit un bruit de bouche ou un objet. Le groupe doit tenir un rythme ensemble pendant 15 secondes sans s'écrouler.",60],
["Le discours présidentiel","{A} rassure la population pendant 30 secondes, sans dire « euh » et sans rire. Le groupe essaie de le déconcentrer, sans le toucher.",50],
["Le doublage","{A} et {B} jouent une scène de rupture sans parler. {C} fait toutes les voix. Il faut tenir 30 secondes sans fou rire des acteurs.",60],
["La chaîne d'objets","Faites passer un objet autour de tout le groupe, trois tours, sans utiliser les mains.",75],
["Le vocabulaire de survie","À tour de rôle, citez chacun un objet utile pour survivre. Pas de répétition, pas plus de 3 secondes d'hésitation. Deux tours complets.",80],
["Le portrait-robot","{A} dessine {B} en 45 secondes, sans regarder sa feuille. Le groupe doit reconnaître au moins trois détails.",60],
["Le miroir","{A} et {B} se font face. {B} imite {A} comme un miroir pendant 30 secondes. Le groupe juge si l'illusion tient.",50],
["L'histoire à un mot","Racontez comment tout a commencé, un mot par personne, à tour de rôle. Il faut {N} mots et une histoire qui tient debout.",90],
["Le cri de ralliement","Inventez un cri de guerre avec un geste, puis faites-le tous ensemble, parfaitement synchronisés.",60],
["Pierre-feuille-survie","{A} affronte {B}, le gagnant affronte {C}. Avant chaque manche, le groupe doit prédire le vainqueur. Deux bonnes prédictions suffisent.",70],
];

/* Télépathie : [choix A, choix B] */
const TELEPATHY = [["Plage","Montagne"],["Sucré","Salé"],["Chien","Chat"],["Pizza","Burger"],["Matin","Soir"],["Pigeon","Mouette"],["Douche","Bain"],["Ketchup","Mayo"],["Été","Hiver"],["Avion","Train"],["Raclette","Fondue"],["Passé","Futur"],["Thé","Café"],["Fuir","Se cacher"],["Cinéma","Canapé"],["Danser","Chanter"],["Croissant","Pain au chocolat"],["Vélo","Trottinette"],["Marteau","Tournevis"],["Ninja","Pirate"]];

/* Dilemmes : [situation, [choix, effet, conséquence], [choix, effet, conséquence]]
   effets : heart+ heart- bonus+ capture free none ; « a|b » = tiré au sort (une conséquence par effet) */
const DILEMMAS = [
["Un inconnu tambourine à la porte. Il dit avoir des provisions, mais il parle étrangement.",["Lui ouvrir","bonus+|heart-",["C'était un vrai survivant. Il avait même du saucisson.","C'était un envahisseur avec une fausse moustache."]],["Rester cachés","none",["Il glisse une carte de visite sous la porte. C'était un vendeur de fenêtres."]]],
["Vous trouvez un gros bouton rouge avec écrit « Ne pas appuyer ».",["Appuyer","heart+|heart-",["Une trappe s'ouvre sur une trousse de soins !","C'était la sirène. Tout le quartier sait où vous êtes."]],["Ne pas appuyer","none",["La sagesse l'emporte. La frustration aussi."]]],
["Un hélicoptère peut vous déposer plus loin, mais il fait un bruit terrible.",["Monter à bord","bonus+|capture",["Vol parfait. Le pilote vous offre un cadeau.","Le bruit attire l'ennemi. Quelqu'un ne remonte pas à temps…"]],["Continuer à pied","none",["Vos mollets vous détestent, mais tout va bien."]]],
["La dernière boîte de raviolis est périmée depuis 2009.",["La manger","heart+|heart-",["Étonnamment délicieuse. Le moral remonte !","C'était une très mauvaise idée."]],["La jeter à l'ennemi","bonus+",["En plein dans le mille. L'ennemi laisse tomber un objet utile."]]],
["Un enfant vous propose une carte au trésor contre toutes vos chaussettes.",["Accepter l'échange","bonus+",["La carte est vraie ! Vos pieds, eux, sont gelés."]],["Refuser","none",["Il vous regarde partir, déçu, avec déjà 40 paires de chaussettes."]]],
["Les envahisseurs proposent une trêve : une danse contre la paix, pour cinq minutes.",["Danser tous ensemble","heart+",["Dansez pour de vrai, dix secondes ! L'ennemi est ému et vous rend des forces."]],["Refuser fièrement","heart-",["Ils sont vexés. Très vexés."]]],
["Vous pouvez dormir dans un palace abandonné ou dans une cave humide.",["Le palace","heart+|capture",["Draps en soie, petit déjeuner : vous revivez.","Le service d'étage était assuré par l'ennemi."]],["La cave","none",["Personne ne vous a trouvés. L'odeur, elle, vous a trouvés."]]],
["Une radio crache un message : « Rendez-vous au stade, venez seuls. »",["Y aller","bonus+|heart-",["Un ravitaillement vous attendait au milieu du terrain !","C'était une tombola truquée par l'ennemi."]],["Éteindre la radio","none",["Le message suivant disait : « Tant pis, on garde les pizzas. »"]]],
["Un distributeur fonctionne encore. Il reste une seule pièce.",["Barre chocolatée","heart+",["Une demi-bouchée chacun. C'est le plus beau jour de l'invasion."]],["Boîte mystère","bonus+|none",["Un vrai kit de survie !","Un porte-clés. C'est… un porte-clés."]]],
["Votre voiture peut embarquer soit l'essence, soit la trousse de secours.",["L'essence","bonus+",["Vous roulez loin devant l'ennemi."]],["La trousse","heart+",["Tout le monde a droit à un pansement à motifs."]]],
["Une vieille dame bloque la route avec une fourche et exige un compliment.",["La complimenter","heart+",["Faites-lui un vrai compliment à voix haute ! Elle vous offre de la soupe."]],["Contourner","heart-",["Elle vise très bien."]]],
["Vous découvrez le journal intime du chef des envahisseurs.",["Le lire à voix haute","bonus+",["Page 12 : il a peur du noir. Voilà qui est utile."]],["Le rendre poliment","heart+",["Il est touché et ordonne un cessez-le-feu, très bref."]]],
];

/* Sauvetages : [consigne, durée] ; {P} = prisonnier */
const RESCUES = [
["{P} mime la cachette de la clé : un objet de cette pièce. Le groupe doit le trouver.",45],
["Tout le groupe pousse le cri de l'envahisseur en même temps pour créer une diversion. {P} juge s'il est convaincant.",30],
["{P} mime trois animaux à la suite. Le groupe doit les trouver tous les trois.",45],
["{A} affronte le geôlier : pierre-feuille-ciseaux contre {B}, en deux manches gagnantes. Si {A} gagne, {P} est libre.",40],
["Le groupe doit toucher cinq objets rouges différents dans la pièce, puis revenir à sa place.",40],
["Faites une chaîne humaine jusqu'à {P} sans qu'aucune main ne se lâche.",30],
["{P} mime son plat préféré. Le groupe a trois essais pour le trouver.",45],
["Citez dix villes françaises à tour de rôle, sans répétition et sans hésiter.",35],
["{A} doit faire rire {P} sans le toucher. {P} résiste comme il peut.",40],
["Le groupe compte à rebours de 20 à 0, une personne par nombre, sans se tromper.",30],
];

/* Défis sans alcool pour gagner un bonus */
const SOBER = ["{A}, {B} et {C} improvisent une chorégraphie de 20 secondes.","{A}, {B} et {C} chantent un refrain en chœur, avec conviction.","{A}, {B} et {C} font 10 squats, parfaitement synchronisés.","{A} imite {B} jusqu'à ce que {C} reconnaisse la caricature.","{A}, {B} et {C} racontent une blague, une phrase chacun.","{A}, {B} et {C} défilent comme sur un podium jusqu'au bout de la pièce.","{A}, {B} et {C} posent pour la photo de classe la plus ratée possible.","{A} fait une déclaration d'amour à un objet. {B} et {C} jouent les violons.","{A}, {B} et {C} miment une course au ralenti jusqu'à la ligne d'arrivée.","{A}, {B} et {C} présentent la météo de l'apocalypse en 20 secondes."];

/* Lieux : [nom, enseigne, forme, couleur, couleur 2, accroche] */
const PLACES = [
["Le supermarché","PRIX MINI","shop","#e4572e","#ffd23f","Le rayon conserves est encore plein."],
["Le commissariat","POLICE","columns","#3f5fa8","#dfe8ff","Les cellules sont ouvertes. Toutes."],
["La station de métro","MÉTRO","metro","#2a9d74","#fff2c9","Quelque chose roucoule dans le tunnel."],
["La boîte de nuit","LE MACUMBOUM","club","#b5179e","#5ef1ff","La musique ne s'est jamais arrêtée."],
["L'hôpital","HÔPITAL","cross","#d8e6ea","#e63946","La salle d'attente a six mois de retard."],
["La boulangerie","AU BON PAIN","shop","#b5651d","#ffe8b8","Attention : zone très convoitée."],
["L'école","ÉCOLE","gable","#c8553d","#ffd6a0","La cloche sonne encore, toute seule."],
["La fête foraine","LUNA FOLIE","wheel","#ef476f","#ffd166","La grande roue tourne à l'envers."],
["Le camping","LES FLOTS GRIS","tent","#3a86a8","#ffb703","Il reste un emplacement, près des sanitaires."],
["La salle de sport","GROS BRAS","shop","#444b6e","#f7b801","Personne n'y est entré depuis janvier."],
["Le musée","MUSÉE","columns","#c9ada7","#5b4a6f","Les statues ont changé de place."],
["La station-service","ESSENCE","pump","#e63946","#f1faee","Un café y coûte toujours trop cher."],
["Le cinéma","REX PALACE","marquee","#8d1c3d","#ffcf56","À l'affiche : exactement ce qui se passe."],
["La mairie","MAIRIE","gable","#d9c7a3","#315c8c","Il manque un formulaire pour vous sauver."],
["L'observatoire","OBSERVATOIRE","dome","#5c6b9c","#f4e9cd","De là-haut, on voit l'ampleur des dégâts."],
["Le karaoké","CHEZ MIMI","club","#fb5607","#ffbe0b","Quelqu'un chante. Très mal. Depuis des jours."],
["Le zoo","ZOO","gable","#588157","#e9f5db","Les animaux ont pris les tickets."],
["La déchetterie","TRI +","shop","#6a994e","#f2e8cf","Une mine d'or, à condition d'aimer l'odeur."],
];

/* Envahisseurs : textes */
const INVADERS = {
 pigeon:{name:"Les pigeons mutants",one:"Pigeor Ier",flash:["Ils étaient sur nos trottoirs. Ils sont maintenant sur nos immeubles.","Le chef des pigeons, Pigeor Ier, réclame la totalité du pain mondial.","Les secours arrivent. Il va falloir tenir."],
  win:["Rrrou… Ce n'était que de la mie.","Vous me volez dans les plumes ?","Profitez-en, humains sans ailes."],lose:["Rrrou ! Rrrou ! Rrrou !","Je vise très bien. Demandez à vos statues.","Encore une miette de civilisation en moins."],
  grab:"{P} a été emporté dans un nid géant.",boss:"Pigeor Ier se pose sur votre route. Il a très faim.",victory:"Pigeor Ier s'envole vers une autre ville, un croûton dans le bec.",defeat:"Les humains nourrissent désormais les pigeons à plein temps."},
 alien:{name:"Les aliens fêtards",one:"DJ Zorglub",flash:["Leur soucoupe s'est garée en double file sur le périphérique.","DJ Zorglub juge l'humanité ennuyeuse et veut transformer la Terre en piste de danse éternelle.","Les secours arrivent. Il va falloir garder le rythme."],
  win:["Pas mal, ce petit mouvement.","OK, vous êtes sur la liste. Pour ce soir.","Je baisse le son. Un peu."],lose:["Et on lève les tentacules !","Votre ambiance est à moins douze.","Plus fort, les basses !"],
  grab:"{P} a été téléporté sur la piste de danse.",boss:"DJ Zorglub descend de sa cabine. Le battle final commence.",victory:"DJ Zorglub range ses platines. Il laisse un bon commentaire.",defeat:"La Terre danse la macarena jusqu'à la fin des temps."},
 toast:{name:"L'électroménager révolté",one:"Grille-Pain 3000",flash:["Tout a commencé par une mise à jour refusée.","Grille-Pain 3000 a pris la tête des appareils de cuisine et déclare la garantie expirée.","Les secours arrivent. Débranchez tout."],
  win:["Erreur 404 : victoire introuvable.","Je saute… de rage.","Surchauffe. Surchauffe."],lose:["Vous êtes grillés.","Thermostat 8. Pour vous.","Votre garantie ne couvre pas cela."],
  grab:"{P} a été aspiré par un aspirateur sans sac.",boss:"Grille-Pain 3000 bloque la sortie. Ses résistances sont rouges.",victory:"Quelqu'un a enfin trouvé la prise. Grille-Pain 3000 s'éteint.",defeat:"Les humains sont rangés dans le tiroir à couverts."},
 raclette:{name:"La raclette vivante",one:"Dame Raclette",flash:["Une demi-meule oubliée au soleil a pris vie dans la nuit de dimanche.","Dame Raclette fait fondre la ville, quartier par quartier, et exige des pommes de terre.","Les secours arrivent. Prévoyez des cornichons."],
  win:["Je file… mais je reviens.","Vous avez de la chance, je suis encore tiède.","On me coupe rarement comme ça."],lose:["Encore une petite tranche ?","Vous allez finir gratinés.","Il y a toujours de la place pour du fromage."],
  grab:"{P} s'est retrouvé collé dans le fromage fondu.",boss:"Dame Raclette déborde sur l'avenue. L'odeur est terrible.",victory:"Un cornichon géant met fin à son règne. Bon appétit.",defeat:"La planète entière est gratinée à 220 °C."},
};

/* Bandeau d'info : {A} {B} = invités */
const TICKER = ["{A} aurait été vu en train de négocier avec l'ennemi contre des chips.","Le gouvernement conseille de rester calme. {A} n'a pas reçu le message.","Météo : cendres le matin, éclaircies l'après-midi.","{A} et {B} forment officiellement un duo de choc. Le choc est surtout psychologique.","Bourse : le cours de la boîte de raviolis atteint un record.","Témoignage : « J'ai vu {A} courir. Je ne savais pas que c'était possible. »","Les experts sont formels : personne n'est expert.","Sondage : 87 % des survivants feraient confiance à {A}. {A} a répondu 87 fois.","Circulation : bouchons sur l'autoroute, dus à l'absence de route.","Offre d'emploi : cherche héros, débutant accepté. {A} a postulé.","Sport : le marathon est maintenu, avec un ennemi derrière.","{B} affirme avoir un plan. Le plan tient sur un post-it.","Culture : le musée est ouvert. Il n'a plus de murs.","Rappel : buvez de l'eau, surtout pendant l'apocalypse.","{A} a mangé les réserves. Une enquête est ouverte."];

const TITLES = {captured:"Otage professionnel",drinks:"Pilier du ravitaillement",picked:"Star malgré soi",rest:["Ministre des Raviolis","Stratège du canapé","Expert en fuite élégante","Héros du dernier rang","Porte-bonheur officiel","Voix de la raison, trop tard","Chef autoproclamé","Mollets d'acier","Œil de lynx myope","Ambassadeur du calme relatif","Cerveau en économie d'énergie","Légende locale","Survivant par accident","Grand maître du « je le savais »","Espion peu discret","Capitaine Ambiance","Responsable des cris","Champion du dernier moment","Conseiller en panique","Inventeur du plan B"]};
