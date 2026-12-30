/* ===== DOSSIERS PERSONNELS : tout ce qui fait parler les invités d'eux-mêmes =====
   DOSSIERS : [casier, question, relance]. Le casier s'affiche derrière le prénom élu, la relance lance l'anecdote. */
const DOSSIERS = [
["a fait rater le casse du siècle","Si on organisait le casse du siècle, qui ferait foirer tout le plan en éternuant ou en laissant sa carte de fidélité sur place ?","Racontez la fois où vous avez tout fait rater pour un détail ridicule."],
["chef du bloc en 48 heures","Qui deviendrait chef du bloc en 48 heures de prison, en faisant du troc de cigarettes et de soupe ?","Racontez votre meilleure négociation."],
["prêt à manger des yeux de mouton","Qui accepterait de manger un truc immonde à la télé, juste pour ne pas perdre ?","Quelle est la pire chose que vous ayez mangée ?"],
["a toujours raison au restaurant","À qui laisseriez-vous choisir le restaurant, sans aucun droit de regard ?","Racontez votre meilleur ou votre pire souvenir de restaurant."],
["mène une double vie","Si l'un de nous menait une double vie d'agent secret ou de trafiquant de trucs improbables, ce serait qui ?","Racontez quelque chose que personne ici ne sait sur vous."],
["garde à vue stupide à l'étranger","Qui a le plus de chances de finir en garde à vue complètement stupide pendant des vacances à l'étranger ?","Racontez votre pire galère de vacances."],
["pire avocat du groupe","Qui serait le pire avocat possible, celui qui nous ferait prendre 20 ans ferme pour une blague ?","Racontez une blague tombée au pire moment."],
["avocat officiel du groupe","Qui serait le meilleur avocat pour nous sortir d'affaire face au juge ?","Racontez la fois où votre baratin vous a sauvé la mise."],
["vend des cailloux énergétiques","Si on était tous ruinés, qui monterait une arnaque en ligne douteuse et gagnerait de l'argent avec ?","Vendez-nous un caillou énergétique, puis avouez votre pire achat."],
["talent caché, 100 000 abonnés","Qui écrit un roman en secret, est champion d'un sport obscur ou tient un compte suivi par 100 000 personnes ?","Quel est votre talent le plus inutile ?"],
["abandon à Koh-Lanta en 6 heures","Qui abandonnerait Koh-Lanta au bout de 6 heures, faute d'oreiller, de café et de réseau ?","Racontez votre pire nuit loin de votre lit."],
["dernier survivant face aux zombies","En cas d'attaque de zombies, qui serait le dernier à survivre parmi nous ?","Racontez une situation où vous avez gardé votre sang-froid."],
["coach de vie du ravisseur","Si on était pris en otage, qui finirait par donner au ravisseur des conseils sur sa vie sentimentale ?","Racontez la conversation la plus étrange que vous ayez eue avec un inconnu."],
["marié à Las Vegas, avec un lama","Qui reviendrait de vacances marié sur un coup de tête à Las Vegas, ou avec un lama ?","Quelle est votre décision la plus impulsive ?"],
["alien infiltré depuis le début","S'il y avait un alien déguisé en humain dans cette pièce, ce serait qui ?","Avouez une habitude que les autres trouvent bizarre."],
["plus riche du groupe dans 10 ans","Dans 10 ans, qui sera la personne la plus riche du groupe ?","Quel a été votre tout premier boulot ?"],
["valise déjà prête","Qui pourrait tout plaquer pour partir vivre à l'étranger ?","Où partiriez-vous demain, et qu'est-ce qui vous retient ?"],
["mail pro à 3 heures du matin","Qui enverrait un mail professionnel à 3 heures du matin, après deux verres ?","Racontez votre pire message envoyé à la mauvaise personne."],
["démission en chanson","Qui démissionnerait de la façon la plus spectaculaire ?","Racontez votre pire journée de travail."],
["micro resté allumé","Qui a déjà oublié de couper son micro en réunion au pire moment possible ?","Racontez votre plus grand moment de solitude au travail."],
["arrive quand tout le monde part","Qui arriverait en retard à son propre mariage ?","Racontez votre pire retard, et l'excuse que vous avez donnée."],
["groupe de discussion en feu","Qui a le plus de messages non lus et prétend toujours n'avoir rien vu ?","À qui n'avez-vous jamais répondu, et pourquoi ?"],
["influence depuis ses toilettes","Qui pourrait devenir une star d'Internet par accident ?","Quelle vidéo de vous ne devrait jamais ressortir ?"],
["secte, 12 adeptes","Qui pourrait fonder une secte sans s'en rendre compte ?","De quoi avez-vous déjà réussi à convaincre quelqu'un, à tort ?"],
["pleure devant les publicités","Qui pleure devant les publicités et prétend avoir une poussière dans l'œil ?","Quel film ou quelle chanson vous fait craquer à chaque fois ?"],
["perdu sur un parking","Qui se perdrait avec un GPS, une carte et un guide ?","Racontez la fois où vous vous êtes le plus perdu."],
["président par erreur","Qui deviendrait président de la République sur un malentendu ?","Votre première loi, et une anecdote qui explique pourquoi."],
["parle à ses plantes","Qui a donné un prénom à son aspirateur, à sa voiture ou à ses plantes ?","À quel objet ridicule tenez-vous vraiment ?"],
["karaoké, trois rappels","Qui refuse le karaoké, puis ne rend plus jamais le micro ?","Racontez votre soirée la plus mémorable, en version tout public."],
["budget parti en brunch","Qui gagne bien sa vie et finit pourtant le mois à découvert ?","Quel est votre achat le plus injustifiable ?"],
["applaudit à l'atterrissage","Qui applaudit quand l'avion atterrit ?","Racontez votre voyage le plus chaotique."],
["trahirait pour un croissant","Qui vendrait le groupe entier contre un bon petit-déjeuner ?","Racontez une petite trahison jamais avouée."],
["poisson d'avril du siècle","Qui prépare des blagues trop longtemps à l'avance ?","Racontez votre meilleure blague, ou celle qui a mal tourné."],
["date catastrophique","Qui aurait les rendez-vous galants les plus improbables à raconter ?","Racontez un premier rendez-vous étrange, le vôtre ou celui d'un ami."],
["mensonge sur le CV","Qui a écrit « anglais courant » sur son CV avec beaucoup d'optimisme ?","Qu'avez-vous déjà prétendu savoir faire ?"],
["bagarre contre un pigeon","Qui perdrait une bagarre contre une oie ?","Racontez votre rencontre la plus absurde avec un animal."],
["photo de classe compromettante","Qui avait la pire coupe de cheveux au collège ?","Décrivez votre pire look, sans rien cacher."],
["bricole avec du scotch","Qui réparerait une fuite d'eau avec du scotch et beaucoup de confiance ?","Racontez votre pire catastrophe domestique."]
];
/* MYTHOS : thèmes d'histoires, vraies ou inventées */
const MYTHOS = ["Ma rencontre avec une célébrité","La pire excuse que j'aie donnée au travail","Ma plus grosse bêtise d'enfant","Le jour où j'ai failli me faire renvoyer","Mon plus beau coup de chance","Un voyage qui a très mal tourné","L'objet le plus étrange que j'aie volé, trouvé ou gardé","Ma pire honte en public","Un record dont je suis fier","La fois où je me suis fait passer pour quelqu'un d'autre","Ce que j'ai fait de plus courageux","Mon pire entretien d'embauche","Le cadeau le plus raté de ma vie","Un secret que j'ai gardé beaucoup trop longtemps","La fois où la police m'a parlé","Mon accident le plus ridicule","Le mensonge qui est allé trop loin","Ma pire colocation","Un métier que j'ai exercé très brièvement","La fois où je me suis endormi au pire endroit","Mon plat le plus catastrophique","Une coïncidence impossible à croire","Mon passage à la télé, à la radio ou dans le journal","Ce que j'ai cru jusqu'à un âge gênant","La chose la plus chère que j'aie cassée","Mon plus long trajet pour une raison idiote"];
/* AVEUX : débuts de phrases à compléter par écrit, puis à attribuer à leur auteur */
const AVEUX = ["Mon pire achat, c'est…","Je n'avouerai jamais à mon patron que…","Mon talent le plus inutile, c'est…","Enfant, j'étais persuadé que…","La chanson que j'écoute en cachette, c'est…","Mon excuse préférée pour annuler une soirée, c'est…","Le dernier truc que j'ai cherché sur Internet, c'est…","Si j'étais invisible une heure, je…","Ma peur la plus ridicule, c'est…","Le surnom que je préférerais oublier, c'est…","Avec un million d'euros, la première bêtise que je ferais, c'est…","Mon plat honteux préféré, c'est…","Ce qui m'énerve sans aucune raison, c'est…","Le métier que je voulais faire à 8 ans, c'est…","Je suis capable de me disputer pendant une heure à propos de…","Mon rituel bizarre du matin, c'est…","La règle que j'enfreins tout le temps, c'est…","Mon pire look, c'était…","Je fais semblant d'aimer…","La dernière fois que j'ai menti, c'était pour…","Si on fouille mon sac ou ma chambre, on trouve…","Ma série ou émission honteuse, c'est…","Mon super-pouvoir en réunion, c'est…","Ce que je fais quand personne ne regarde, c'est…","Le pire conseil que j'aie suivi, c'est…","Pour me faire craquer, il suffit de…","La chose que je n'ai jamais rendue, c'est…","Je serais célèbre pour…"];
