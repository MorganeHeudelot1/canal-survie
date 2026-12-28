/* ===== CONTENU, SUITE : événements et nouvelles épreuves ===== */

/* Vrai ou faux : [affirmation, vrai ?, explication] */
const TRUEFALSE = [
["Les bananes sont très légèrement radioactives.",true,"Elles contiennent du potassium. Aucun danger, bien sûr."],
["La Grande Muraille de Chine se voit à l'œil nu depuis la Lune.",false,"Elle est bien trop étroite."],
["Sur Vénus, un jour dure plus longtemps qu'une année.",true,"243 jours terrestres pour tourner sur elle-même, 225 pour faire le tour du Soleil."],
["Un poisson rouge oublie tout au bout de trois secondes.",false,"Il peut se souvenir pendant des mois."],
["Les humains n'utilisent que 10 % de leur cerveau.",false,"On l'utilise en entier, même ce soir."],
["La tour Eiffel est un peu plus haute en été qu'en hiver.",true,"Le métal se dilate avec la chaleur."],
["Les chauves-souris sont aveugles.",false,"Elles voient, et certaines voient même très bien."],
["Sous leur fourrure, les ours polaires ont la peau noire.",true,"Leurs poils, eux, sont transparents."],
["La foudre ne tombe jamais deux fois au même endroit.",false,"La tour Eiffel la reçoit plusieurs fois par an."],
["Les pieuvres ont le sang bleu.",true,"Il contient du cuivre au lieu du fer."],
["L'autruche met la tête dans le sable quand elle a peur.",false,"Elle préfère courir, très vite."],
["Il y a de la glace d'eau sur Mars.",true,"On en trouve notamment aux pôles."],
["Les requins existaient avant les arbres.",true,"Ils ont plusieurs dizaines de millions d'années d'avance."],
["Le son va plus vite dans l'eau que dans l'air.",true,"Plus de quatre fois plus vite."],
["Cléopâtre a vécu plus près du premier pas sur la Lune que de la construction de la grande pyramide.",true,"La pyramide avait déjà environ 2 500 ans."],
["Le kiwi, l'oiseau, est un excellent voleur.",false,"Il ne vole pas du tout."],
["Le Groenland est plus grand que l'Afrique.",false,"L'Afrique est environ 14 fois plus grande. Les cartes trompent."],
["Pour un botaniste, la tomate est un fruit.",true,"Comme la courgette et l'aubergine."],
["Il a déjà neigé dans le Sahara.",true,"C'est rare, mais cela arrive."],
["Se raser fait repousser les poils plus épais.",false,"C'est une illusion : la pointe coupée paraît plus dure."],
["Il y a plus d'arbres sur Terre que d'étoiles dans la Voie lactée.",true,"Environ 3 000 milliards d'arbres."],
["En altitude, l'eau bout à une température plus basse.",true,"La pression de l'air y est plus faible."],
["Les dauphins dorment avec une moitié du cerveau à la fois.",true,"L'autre moitié surveille et pense à respirer."],
["Un litre d'eau de mer pèse plus lourd qu'un litre d'eau douce.",true,"À cause du sel."],
["Vu depuis l'espace, le Soleil est jaune vif.",false,"Il est blanc. C'est notre atmosphère qui le jaunit."],
["Les ongles continuent de pousser après la mort.",false,"C'est la peau qui se rétracte."],
["La France est le pays qui a le plus de fuseaux horaires.",true,"Douze, grâce aux territoires d'outre-mer."],
["Monaco est plus grand que Central Park.",false,"Le parc new-yorkais est nettement plus grand."],
["Le chocolat blanc contient de la pâte de cacao.",false,"Seulement du beurre de cacao."],
["Le Vatican est le plus petit État du monde.",true,"Moins d'un demi-kilomètre carré."],
["Les homards sont immortels.",false,"Ils grandissent longtemps, mais finissent par mourir."],
["Napoléon était minuscule pour son époque.",false,"Avec près de 1,69 m, il était plutôt dans la moyenne."],
];

/* Rébus : [symboles, réponse, indice] */
const REBUS = [
["🦁👑","Le Roi lion","Un film avec beaucoup de savane."],["🚢🧊💔","Titanic","Un film de trois heures et une planche trop petite."],["🦖🌴🚙","Jurassic Park","Le parc a eu un léger souci de clôture."],["🕷️👨","Spider-Man","Un super-héros qui colle."],["❄️👸⛄","La Reine des neiges","Les parents ne supportent plus la chanson."],["🐀👨‍🍳🥘","Ratatouille","Un film et un plat."],["🦈🌊😱","Les Dents de la mer","Deux notes de musique suffisent à le reconnaître."],["🔍🐠🌊","Le Monde de Nemo","Un père poisson très inquiet."],["💊🕶️💻","Matrix","Pilule bleue ou rouge ?"],["⚡👓🧙","Harry Potter","Il a une cicatrice."],["👽🚲🌕","E.T.","Il veut téléphoner."],["🏴‍☠️🌴🦜","Pirates des Caraïbes","Un capitaine à la démarche étrange."],["🎈🤡😨","Ça","Un titre de deux lettres."],["🍫🏭🎩","Charlie et la chocolaterie","Il faut un ticket d'or."],["👻🚫🔫","SOS Fantômes","Qui allez-vous appeler ?"],
["🐺🗣️","Quand on parle du loup…","Une expression."],["🐔🦷📅","Quand les poules auront des dents","Une expression qui veut dire jamais."],["🥕🥕🔥","Les carottes sont cuites","Une expression : c'est fini."],["👅➡️🐱","Donner sa langue au chat","Une expression pour qui abandonne."],["⬇️🍎🍎🍎","Tomber dans les pommes","Une expression : il faut s'asseoir."],["💊🐴","Un remède de cheval","Une expression très médicale."],["🐜🐜🦵","Avoir des fourmis dans les jambes","Une expression pour qui reste assis longtemps."],["🌕🍯","Une lune de miel","Un voyage à deux."],["💶🐻","Vendre la peau de l'ours","Une expression sur les gens trop pressés."],["❤️⚡","Avoir le coup de foudre","Une expression très romantique."],["🧈💶🧈","Vouloir le beurre et l'argent du beurre","Une expression pour les gourmands."],["🐘🏺🏬","Un éléphant dans un magasin de porcelaine","Une expression pour les maladroits."],["🌧️🐸","Il pleut, il mouille…","Une comptine."],["👀🍽️⬅️🤏","Avoir les yeux plus gros que le ventre","Une expression de buffet à volonté."],["🐟🌊🥤","Noyer le poisson","Une expression pour qui évite la question."],
];

/* « Qui de vous ? » : tout le monde montre quelqu'un du doigt */
const WHO = ["serait capturé en premier ?","oublierait les provisions dans le bunker ?","négocierait avec l'ennemi ?","deviendrait chef sans que personne ne vote ?","survivrait le plus longtemps seul ?","parlerait pendant la mission silencieuse ?","adopterait un envahisseur comme animal de compagnie ?","mangerait toutes les réserves la première nuit ?","dormirait pendant l'attaque ?","se perdrait avec une carte et une boussole ?","ferait un discours beaucoup trop long ?","aurait déjà un sac de survie prêt chez soi ?","rirait au pire moment ?","demanderait s'il y a du wifi dans l'abri ?","sauverait tout le monde sans le faire exprès ?","prendrait un selfie avec le monstre ?","arriverait en retard à l'évacuation ?","apprendrait la langue des envahisseurs ?","organiserait une fête dans le bunker ?","casserait la seule radio ?","aurait un plan… et un deuxième plan ?","pleurerait devant un coucher de soleil ?","crierait le plus fort ?","troquerait un ami contre une pizza ?"];

/* Listes : [thème, objectif facile, objectif risqué] */
const LISTS = [["choses qu'on trouve dans une cuisine",15,20],["animaux qui vivent dans l'eau",10,14],["pays d'Europe",14,19],["fromages",10,14],["films avec un méchant célèbre",7,10],["objets qui tiennent dans une poche",12,17],["choses rouges",12,16],["métiers en uniforme",9,13],["sports qui se jouent avec une balle ou un ballon",9,12],["fruits",14,18],["raisons d'arriver en retard",9,13],["choses à emporter sur une île déserte",12,16],["prénoms qui commencent par M",14,19],["marques de voitures",12,16],["choses qui font du bruit la nuit",9,13],["plats avec des pommes de terre",8,11],["capitales du monde",13,18],["super-héros",9,13],["mots qui riment avec « mutant »",7,10],["instruments de musique",13,18],["choses qu'on dit à un chien",8,11],["chanteurs et chanteuses français",12,16],["excuses pour ne pas faire la vaisselle",8,11],["villes françaises de plus de deux syllabes",9,13]];

/* Règles maudites : valables deux étapes */
const CURSES = [["Le « oui » est interdit","Personne n'a le droit de dire « oui »."],["Le « non » est interdit","Personne n'a le droit de dire « non »."],["Vouvoiement obligatoire","Tout le monde se vouvoie, comme au château."],["Prénoms interdits","Personne ne doit prononcer le prénom d'un invité."],["Mains occupées","Interdit de croiser les bras ou de mettre les mains dans les poches."],["Accent du bout du monde","Chaque réponse officielle se donne avec un accent, au choix."],["Fin de phrase","Toute réponse officielle se termine par « mon capitaine »."],["Pas de téléphone","Quiconque touche son téléphone est en infraction."],["Chuchotement","L'ennemi écoute : pendant les épreuves, on chuchote."],["Coude à coude","Pendant les épreuves, chacun doit toucher l'épaule ou le coude d'un voisin."],["Le mot tabou","Le mot « pigeon » est interdit. L'animateur aussi est concerné."],["Applaudissements","À chaque bonne réponse, tout le monde applaudit. Un oubli et c'est l'infraction."]];

/* Gages pour les infractions */
const FORFEITS = ["imite l'envahisseur pendant 10 secondes.","parle comme un présentateur du journal jusqu'à la prochaine étape.","fait un compliment sincère à chaque personne de la pièce.","danse seul pendant 10 secondes, sans musique.","raconte sa pire honte en une phrase.","garde un objet en équilibre sur la tête pendant une minute.","chante la prochaine réponse du groupe.","fait la statue jusqu'à la prochaine question.","présente la météo de l'apocalypse.","invente un slogan pour vendre des raviolis périmés.","fait le bruit de l'hélicoptère pendant 10 secondes.","change de place avec la personne de son choix."];

/* Missions secrètes */
const MISSIONS = ["Faire dire le mot « raviolis » à quelqu'un.","Obtenir une poignée de main de deux personnes.","Faire regarder le plafond à au moins deux personnes.","Réussir à faire chanter quelqu'un, même trois notes.","Échanger ta place avec un autre invité.","Faire répéter la même phrase deux fois à quelqu'un.","Faire rire quelqu'un en parlant très sérieusement.","Placer le mot « hélicoptère » dans trois phrases.","Obtenir que quelqu'un t'apporte à boire, de l'eau par exemple.","Lancer un applaudissement que le groupe suit.","Faire deviner ton signe du zodiaque à quelqu'un.","Recevoir un compliment sans le demander."];

/* Événements : id, titre, texte, météo */
const EVENTS = [
["colis","Largage surprise","Une caisse parachutée s'écrase devant vous. Elle fait tic-tac, mais c'est peut-être une montre.","rain"],
["panne","Panne de courant","Toute la ville s'éteint. Une seule lampe torche fonctionne encore : la souris de l'animateur.","storm"],
["attaque","Attaque éclair","Un essaim fonce sur vous ! Le groupe guide l'animateur, qui clique sur chaque ennemi.","meteor"],
["maudit","Règle maudite","L'ennemi brouille les esprits. Une règle s'impose à tous pendant deux étapes.","ash"],
["mission","Mission secrète","Un message codé arrive pour une seule personne.","rain"],
["marchand","Le marchand ambulant","Un homme sort d'un buisson avec un manteau rempli de choses douteuses.","none"],
["pari","Pari avec l'ennemi","L'envahisseur s'ennuie. Il vous propose un pari sur la prochaine épreuve.","storm"],
["voix","Porte-parole","La radio ne laisse passer qu'une seule voix.","ash"],
["brume","Brouillard toxique","Il faut faire vite : le chrono de la prochaine épreuve est réduit d'un quart. En cas de réussite, un bonus vous attend.","ash"],
["souris","Changement de chef","La souris change de main.","none"],
["photo","Dernière photo avant la fin","Une photographe insiste : tout le monde prend la pose la plus héroïque possible.","none"],
["chaises","Tremblement de terre","Le sol bouge ! Tout le monde doit changer de place avant la fin du compte à rebours.","meteor"],
["maudit","Règle maudite","Une onde étrange traverse la ville. Une règle s'impose à tous pendant deux étapes.","storm"],
];

CHALLENGES.push(
["Le tableau vivant","{N} personnes, une seule image : reconstituez une scène de naufrage. Tenez la pose 10 secondes, avec au moins une personne qui joue l'iceberg.",60],
["Le traducteur","{A} fait un discours dans une langue inventée. {B} traduit phrase par phrase, avec beaucoup d'assurance. Il faut tenir cinq phrases.",70],
["Le journal télévisé","{A} présente les infos pendant que {B}, caché derrière, fait ses gestes avec ses bras. Tenez 30 secondes.",60],
["Le bruit mystère","Tout le monde ferme les yeux. {A} fait trois bruits avec des objets de la pièce. Le groupe doit en reconnaître deux.",75],
["L'alphabet de l'urgence","À tour de rôle, citez un objet de la pièce ou de la maison pour chaque lettre, de A à M, dans l'ordre.",75],
["Le portrait chinois","Le groupe choisit un invité pendant que {A} se bouche les oreilles. {A} trouve qui c'est en cinq questions du type « si c'était un animal ? ».",90],
["La pub douteuse","{A} et {B} vendent un objet ordinaire comme l'arme ultime contre l'invasion. Le groupe décide s'il achète.",60],
["Le rembobinage","{A} mime une scène de dix secondes. {B} doit la refaire entièrement à l'envers.",60],
["La vague","Faites une ola de gauche à droite puis de droite à gauche, sans le moindre raté, trois fois de suite.",50],
["Le mot de passe","{A} et {B} disent un mot au hasard en même temps. Ils recommencent à partir de ces deux mots jusqu'à dire le même. Dix essais au maximum.",90],
["Le détective","{A} observe le groupe, puis se retourne. Trois personnes changent un détail de leur tenue. {A} doit en trouver deux.",90],
["La berceuse de l'ennemi","Improvisez une berceuse pour endormir l'envahisseur, un vers par personne. Il faut quatre vers et une mélodie.",80]);
DILEMMAS.push(
["Un robot aspirateur propose de vous rejoindre. Il jure qu'il a changé.",["L'accueillir","bonus+|heart-",["Il connaît tous les passages secrets sous les canapés.","Il a aspiré vos provisions pendant la nuit."]],["Le débrancher","none",["Il murmure « je comprends » et s'éteint."]]],
["Deux tunnels. Du premier sort une odeur de crêpes, du second un silence total.",["Les crêpes","heart+|capture",["C'étaient vraiment des crêpes. Quel monde merveilleux.","C'était un piège. Un piège délicieux."]],["Le silence","bonus+|none",["Le tunnel mène à une réserve oubliée.","Le tunnel mène… à l'entrée du tunnel."]]],
["Un vieux pont de singe, ou un détour de deux jours ?",["Le pont","bonus+|heart-",["Vous passez comme des artistes de cirque.","Une planche cède. Votre dignité aussi."]],["Le détour","none",["Deux jours à chanter la même chanson."]]],
["Un chat vous fixe. Il porte une médaille « Général ».",["Lui obéir","bonus+",["Il vous conduit à une cachette, puis exige des caresses."]],["L'ignorer","heart-",["On n'ignore pas un général."]]],
["Une fusée peut emmener une seule valise : les jeux de société ou les couvertures ?",["Les jeux","heart+",["Le moral est excellent. Vous avez froid, mais vous riez."]],["Les couvertures","heart+",["Une nuit au chaud, enfin. Personne ne parle, tout le monde ronfle."]]],
["L'ennemi organise un concours de talents avec un vrai jury.",["Participer","bonus+|heart-",["Standing ovation ! Vous repartez avec le trophée.","Le jury buzze au bout de quatre secondes."]],["Saboter la scène","heart+|capture",["La scène s'effondre, l'ennemi aussi.","Quelqu'un reste coincé sous le rideau."]]],
["Vous captez une émission où quelqu'un donne votre position en direct.",["Couper l'antenne","heart+",["Le signal disparaît. Vous respirez."]],["Passer à la télé","bonus+|heart-",["Le public vous adore et vous envoie des vivres.","Vos parents regardaient. L'ennemi aussi."]]],
["Un bouton d'ascenseur indique « -12 ». Le bâtiment n'a pas de sous-sol.",["Descendre","bonus+|capture",["Un bunker de luxe, abandonné, avec minibar à jus de fruits.","L'ascenseur remonte. Pas tout le monde dedans."]],["Prendre l'escalier","none",["Raisonnable. Terriblement raisonnable."]]]);
RESCUES.push(
["{A} et {B} portent un objet jusqu'à {P} en le tenant seulement avec leurs deux index.",40],["Le groupe chante « Joyeux anniversaire » à {P}, chacun ne chantant qu'un seul mot à tour de rôle.",40],["{P} mime un film. Le groupe doit trouver le titre.",50],["{A} imite trois invités. {P} doit reconnaître au moins deux imitations en les montrant du doigt.",50],["Tout le groupe retient son rire pendant 15 secondes pendant que {P} fait des grimaces.",35],["Trouvez en moins de 40 secondes cinq objets dont le nom commence par la même lettre.",40]);
