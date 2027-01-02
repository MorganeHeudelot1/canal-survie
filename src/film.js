/* ===== LA BANDE-ANNONCE =====
   Une minute jouée par le moteur du jeu : vrais décors, vrais personnages, vraie musique. Aucun fichier vidéo.
   Le montage suit le tempo du morceau : un plan dure un nombre entier de temps. Lancée depuis le salon, elle met en scène
   les invités connectés, qui peuvent lancer des tomates à la télé depuis leur téléphone.
   Tout ce que dit la voix est aussi écrit à l'écran, le film se comprend donc sans le son. */
const Film={on:false,pause:false,i:0,t:0,h:0,faits:0,salon:null,nz:0,
 T:60/114,FIGURANTS:['Morgane','Karim','Josiane','Tom','Inès','Marcel','Zoé'],GENS:[],
 /* à partir de quatre invités, le film ne montre qu'eux ; sinon des figurants complètent */
 casting(){const l=G&&!G.on?shuf(G.names):[];this.GENS=l.length>3?l.slice(0,7):[...l,...this.FIGURANTS.filter(n=>!l.includes(n))].slice(0,7)},
 qui(i){return this.GENS[i%this.GENS.length]},
 code(n){return(G&&G.sprites&&G.sprites[n]||{}).av||avatarDe(n)},
 tel(nom,corps,cls=''){return`<div class="ftel ${cls}"><div class="fh"><span>Canal Survie</span><span>${esc(nom)}</span>${tete(nom)}</div><div class="fc">${corps}</div></div>`},
 choix:(q,l,on)=>`<p class="fq">${q}</p>${l.map((x,i)=>`<div class="fb ${i===on?'on':''}"><b>${'ABCD'[i]}</b>${x}</div>`).join('')}`,
 ecrit(h){$('#fv').innerHTML=nb(h)},
 /* la phrase reste en place, seule l'image change : on a le temps de lire */
 titre(tag,t,sub=''){$('#ftx').innerHTML=nb(`${tag?`<div class="ftag">${tag}</div>`:''}<h1>${t}</h1>${sub?`<p>${sub}</p>`:''}`)},
 dire(tag,t,sub){this.titre(tag,t,sub);Snd.say(t.replace(/<[^>]+>/g,' ')+(sub?' '+sub:''))},
 /* un seul éclair blanc de temps en temps, des volets de couleur le reste du temps */
 zap(blanc){const z=$('#fz');z.className=blanc?'':'v'+(this.nz++%3);z.style.animation='none';z.offsetWidth;z.style.animation='';Snd.noise(.16,{type:'bandpass',f:2600,v:.22})},
 vedette(n,triste){const c=document.createElement('canvas');c.width=800;c.height=860;Avatar.vignette(c,this.code(n),{ink:PAL[Scene.inv].ink,entier:true,cheer:!triste});return c.toDataURL()},
 plan(){const F=this,S=Scene,T=F.T,N=F.GENS.length,gens=n=>F.GENS.slice(0,n).map((x,i)=>Object.assign(makePerson(x,i),{x:80+i*125,av:F.code(x)}));
  const env=k=>()=>{S.setInv(k);S.talk=1;S.shake=.5;Snd.tone(90,.5,{to:45,type:'sine',v:.6})};
  const TRAITS=['Aucun plan','Déjà au buffet','Parle aux pigeons','A oublié ses clés'];
  const perso=i=>()=>{const n=F.qui(i);F.ecrit(`<img class="fperso" src="${F.vedette(n)}" alt=""><p class="fnom"><b>${esc(n)}</b>${TRAITS[i]}</p>`);Snd.note(2+i)};
  const tombe=k=>()=>{const v=S.people.filter(p=>!p.fant),p=v[v.length-1];if(!p||v.length<2)return;p.fant=true;S.shake=.35;const c=$('#fc_');if(c){c.textContent=v.length-1;c.style.animation='none';c.offsetWidth;c.style.animation=''}Snd.tone(620-k*55,.4,{to:110,type:'sawtooth',v:.15})};
  /* les questions montrées existent toutes dans le jeu, ou lui ressemblent : elles parlent des invités */
  const QU=`${esc(F.qui(1))} dit avoir fui un rendez-vous par la fenêtre.`,OP=['Vérité','Mytho'];
  const tele_=bon=>`<div class="ftv"><span>La télé</span>${F.choix(QU,OP,-1).replace(/<div class="fb ">(<b>B)/,`<div class="fb ${bon?'juste':''}">$1`)}</div>`;
  const noms_=(l,on)=>l.map((k,i)=>`<div class="fb ${i===on?'on':''}">${tete(F.qui(k))}${esc(F.qui(k))}</div>`).join('');
  const epreuve=(nom,corps)=>()=>{F.ecrit(`<p class="fquoi">${nom}</p>${F.tel(F.qui(3),corps)}`);Snd.note(5);Snd.noise(.12,{type:'bandpass',f:2600,v:.18})};
  const coeurs_=n=>`<div class="fcoeurs">${[0,1,2,3].map(i=>`<span class="${i>=n?'perdu':''}" style="animation-delay:.5s">${ICON.heart('#ff4a55')}</span>`).join('')}</div>`;
  /* chaque plan dit une seule chose ; lu sans le son, le texte à l'écran doit suffire à comprendre le jeu */
  const PL=[
  {n:10,lv:2,debut(){Object.assign(S,{hideInv:0,showPeople:0,place:null,oldPlace:null});$('#film').classList.add('rythme');F.dire('L\'histoire','Un envahisseur ridicule<br>attaque la ville.','Il change à chaque partie.');env('toast')();S.laser=1;Snd.boom()},
   cues:[[2.5,env('pigeon')],[5,env('alien')],[7.5,env('raclette')]]},
  {n:9,lv:2,debut(){S.hideInv=1;S.setInv('alien');F.dire('L\'histoire','Les derniers survivants,<br>c\'est vous.');perso(0)()},cues:[[2.25,perso(1)],[4.5,perso(2)],[6.75,perso(3)]]},
  {n:23,lv:2,debut(){S.hideInv=1;S.setInv('raclette');F.dire('Comment on joue','La télé pose une question.');F.ecrit(tele_())},
   cues:[[5,()=>{F.dire('Comment on joue','Chacun répond<br>sur son téléphone.');F.ecrit(tele_()+F.tel(F.qui(3),F.choix(QU,OP,1)));Snd.noise(.16,{type:'bandpass',f:2600,v:.2})}],
    [11,()=>{F.dire('Comment on joue','Mensonge démasqué ?<br>La partie avance.');F.ecrit(tele_(1)+F.tel(F.qui(3),'<div class="fgros juste_">Bien vu !</div>','pose'));Snd.good()}],
    [16.5,()=>{F.dire('Comment on joue','Raté ? Le groupe<br>perd un cœur.','À zéro cœur, c\'est perdu.');S.setInv('pigeon');S.hideInv=0;S.talk=2;S.shake=.8;F.ecrit(coeurs_(3));Snd.bad()}]]},
  {n:22,lv:2,debut(){S.hideInv=1;S.setInv('toast');F.dire('Les épreuves','Et les questions,<br>c\'est sur vous.');epreuve('Accusez',`<p class="fq">Qui se remettrait avec son ex après un seul verre ?</p>${noms_([1,0,2],1)}`)()},
   cues:[[5.5,epreuve('Avouez','<p class="fq">Avez-vous déjà espionné le profil d\'un ex en pleine nuit ?</p><div class="fb on">Oui</div><div class="fb">Non</div><p class="fp">La télé ne montre que le total.</p>')],
    [11,epreuve('Dessinez',`<p class="fq">Dessinez : ${esc(F.qui(2))}, un lundi matin</p><svg class="fd" viewBox="0 0 200 170" fill="none" stroke="#1a0209" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M58 66Q54 148 100 150 146 148 142 66"/><path pathLength="1" style="animation-delay:.25s" stroke="#ff8a1f" d="M52 70 42 34 66 52 70 18 90 46 106 12 116 46 142 20 138 54 164 40 148 72"/><path pathLength="1" style="animation-delay:.5s" d="M72 86h20M108 86h20M84 126q16-12 32 0"/><path pathLength="1" style="animation-delay:.7s" stroke="#8a4fd0" d="M72 97q10 9 20 0M108 97q10 9 20 0"/></svg>`)],
    [16.5,epreuve('Osez','<p class="fq">Le message le plus gênant à envoyer à son patron par erreur : …</p><div class="fgros">« Tu dors ? »</div><p class="fp">La réponse la plus drôle gagne.</p>')]]},
  {n:15,lv:2,debut(){S.setInv('raclette');S.hideInv=0;S.people=gens(7);S.showPeople=1;S.cheer=2.5;F.ecrit('');F.dire('Mode 1 sur 3 : Ensemble','Tout le groupe<br>contre l\'envahisseur.');Snd.jingle()},
   cues:[[7,()=>{S.cheer=0;S.bossTo=1;S.laser=1;S.shake=1;S.talk=2;Snd.boom();F.dire('Mode 1 sur 3 : Ensemble','Battez-le à la fin,<br>et l\'hélico vous sauve.')}],[10.5,()=>{S.heliTo=1;S.mood=1;S.moodT=4;S.hurt=1;S.cheer=3;S.confetti();Snd.good()}]]},
  {n:14,lv:2,debut(){Object.assign(S,{bossTo:0,boss:0,heliTo:0,heli:0,hideInv:1,cheer:1.5});S.setInv('alien');S.people=gens(7);S.people.forEach((p,i)=>p.col=TEAM_COL[i%2]);F.dire('Mode 2 sur 3 : Deux équipes','<span style="color:#ffa62b">Une équipe</span> affronte<br><span style="color:#4fd0ff">l\'autre</span>.');Snd.jingle()},
   cues:[[6,()=>{F.dire('Mode 2 sur 3 : Deux équipes','Gagnez une manche,<br>sabotez les autres.','Ici, leur écran passe à l\'envers.');F.ecrit(F.tel(F.qui(1),`<p class="fq">À qui faut-il confisquer le téléphone après minuit ?</p>${noms_([0,2,3],-1)}`,'envers'));Snd.tone(700,.7,{to:120,type:'sawtooth',v:.16});S.scare=2}]]},
  {n:24,lv:2,debut(){S.setInv('toast');S.hideInv=0;S.people=gens(7);S.scare=0;S.talk=2;S.shake=.6;F.dire('Mode 3 sur 3 : Battle Royale','Chacun pour soi :<br>les derniers sont éliminés.');F.ecrit(`<b class="fcompte" id="fc_">${N}</b>`);Snd.boom()},
   cues:[...Array.from({length:6},(_,k)=>[3+k,tombe(k)]),[10,()=>{S.hideInv=1;F.dire('Mode 3 sur 3 : Battle Royale','Les éliminés deviennent<br>des fantômes.','Ils piègent ceux qui restent.');F.ecrit(F.tel(F.qui(N-1),`<p class="fq">Vengeance ! Qui piégez-vous ?</p>${[0,1,2].map((k,i)=>`<div class="fb ${i===0?'on':''}">${tete(F.qui(k))}${esc(F.qui(k))}</div>`).join('')}`));Snd.tone(520,1.1,{to:90,type:'sawtooth',v:.14})}],
    [17.5,()=>{const n=F.qui(0);S.people.forEach((p,i)=>{p.fant=i>0;p.roi=!i});S.cheer=3;S.confetti();F.dire('Mode 3 sur 3 : Battle Royale','Le dernier en vie<br>gagne la partie.');F.ecrit(`<div class="fperso"><img src="${F.vedette(n)}" alt=""><i style="bottom:${Math.min(83,4+Avatar.sommet(F.code(n))/2.12).toFixed(1)}%">${CROWN}</i></div>`);Snd.good()}]]},
  {n:1e6,lv:2,dit:'Canal Survie. Prenez votre téléphone, on commence.',debut(){S.setInv('pigeon');Object.assign(S,{bossTo:0,boss:0,heliTo:1,hideInv:1,scare:0});S.people=[];S.showPeople=0;S.good();Snd.good();$('#fbar').hidden=true;$('#ftx').innerHTML='';F.ecrit(`<div class="ffin"><h1 class="ft geant">Canal<br>Survie</h1><p class="fs" style="animation-delay:.5s">Prenez votre téléphone, on commence.</p><p class="fi" style="animation-delay:.9s"><span>De ${RULES.min} à ${RULES.max} invités</span><span>De 25 min à 1 h 30</span><span>Un téléphone chacun</span></p><div class="row fi" style="animation-delay:1.1s">${F.salon?btn('On joue !',()=>F.stop(),'main'):Tel.dispo?btn('Nouvelle partie',()=>F.stop(setup),'main'):''}${btn('Revoir',()=>F.lancer())}${F.salon?'':btn("Retour à l'accueil",()=>F.stop())}</div></div>`);if(F.salon)Tel.push()}}];
  return PL.map(p=>({...p,d:p.n*T,cues:(p.cues||[]).map(([b,f])=>[b*T,f])}))},
 /* ce que les invités lancent depuis leur téléphone */
 JETS:{'🍅 Tomate':'tomate','👏 Bravo':'bravo','❤️ Amour':'amour','😂 Rire':'rire'},
 lance(n,v){const k=this.JETS[v],z=$('#fjets');const m=performance.now();/* le film doit rester visible : un lancer toutes les 0,6 s par personne, neuf à l'écran */if(!k||!z||!this.on||this.pause||m-(this.der[n]||-9e9)<600||z.children.length>8)return;this.der[n]=m;const e=document.createElement('div');e.className='jet '+k;e.style.cssText=`left:${(12+rnd(78)).toFixed(1)}%;top:${(k==='tomate'?44+rnd(38):72).toFixed(1)}%;--r:${Math.round(rnd(360))}deg`;
  e.innerHTML=`${k==='tomate'?'<svg viewBox="0 0 120 120"><path d="M60 14c9 0 11 12 20 14s18-7 23 1-5 15-2 24 15 12 13 22-15 7-21 15 1 20-8 24-14-9-24-9-16 13-25 9-1-17-8-25-20-5-22-14 12-13 14-22-10-17-5-25 15 0 24-3 12-11 21-11z" fill="#e8202f" stroke="#10131f" stroke-width="5"/><circle cx="48" cy="50" r="9" fill="#ff8a7a"/><circle cx="74" cy="70" r="6" fill="#ffd23f"/><circle cx="56" cy="78" r="5" fill="#ffd23f"/></svg>':`<b>${v.split(' ')[0]}</b>`}<span>${esc(n)}</span>`;z.append(e);setTimeout(()=>e.remove(),2600);
  k==='tomate'?(Snd.noise(.18,{type:'lowpass',f:900,v:.5}),Scene.shake=Math.max(Scene.shake,.25)):Snd.note(4+Math.floor(rnd(4)))},
 camera(c){cv.className='';cv.offsetWidth;cv.className=c},
 lancer(){const salon=this.on?this.salon:G&&!G.on&&G.redraw?{spec:G.spec}:null;this.stop(()=>{},1);this.salon=salon;if(!salon)G=null;clearT();modal('');Snd.init();document.body.classList.add('film');this.on=true;this.pause=false;this.nz=0;this.der={};Scene.side=0;Scene.hot=null;this.casting();
  /* les quatre décors sont préparés avant, pour que les plans s'enchaînent sans à-coup */
  for(const k in PAL)Scene.setInv(k);
  const e=document.createElement('div');e.id='film';e.style.setProperty('--t',this.T+'s');e.innerHTML=`<div id="ff"><div id="fv"></div><div id="ftx"></div></div><div id="fz"></div><div id="fjets" aria-hidden="true"></div><div id="fbar"><i></i>${salon&&Tel.la().length?'<span id="fappel">🍅 Réagissez depuis vos téléphones</span>':''}${btn('Pause',()=>this.basculer(),'','id="fpause"')}${btn('Quitter',()=>this.stop())}</div>`;document.body.append(e);
  if(salon){Tel.cur=null;Tel.ask({key:'film'+(++uid),type:'carte',pad:1,q:'Réagissez !',s:'Vos lancers arrivent en direct à la télé.',b:Object.keys(this.JETS),on:(n,v)=>this.lance(n,v)})}
  Mus.film();this.P=this.plan();this.total=this.P.slice(0,-1).reduce((a,p)=>a+p.d,0);this.aller(0);this.last=performance.now();this.h=setInterval(()=>this.tick(),40)},
 aller(i){const p=this.P[i];this.i=i;this.t=0;this.faits=0;this.monte=0;this.camera('');Snd.level=p.lv;$('#fv').innerHTML='';if(i)this.zap();p.debut();if(p.dit)Snd.say(p.dit)},
 tick(){const n=performance.now(),d=Math.min(.25,(n-this.last)/1000);this.last=n;if(this.pause)return;const p=this.P[this.i];this.t+=d;
  if(this.monte&&Scene.hideInv>0)Scene.hideInv=Math.max(0,Scene.hideInv-d*1.6);
  while(p.cues&&p.cues[this.faits]&&this.t>=p.cues[this.faits][0])p.cues[this.faits++][1]();
  $('#fbar i').style.width=Math.min(100,(this.P.slice(0,this.i).reduce((a,q)=>a+q.d,0)+Math.min(this.t,p.d))/this.total*100)+'%';
  /* le reste du temps écoulé passe au plan suivant : le montage ne se décale pas de la musique */
  if(this.t>=p.d){const reste=this.t-p.d;this.aller(this.i+1);this.t=reste}},
 basculer(){if(!this.on||this.i===this.P.length-1)return;this.pause=!this.pause;Scene.pause=this.pause;document.body.classList.toggle('fpause',this.pause);$('#fpause').textContent=this.pause?'Lecture':'Pause';Snd.level=this.pause?0:this.P[this.i].lv;try{speechSynthesis[this.pause?'pause':'resume']()}catch(e){}},
 stop(suite,vide){clearInterval(this.h);const etait=this.on;this.on=false;this.pause=false;Scene.pause=false;$('#film')?.remove();document.body.classList.remove('film','fpause');cv.className='';if(etait)try{speechSynthesis.resume();speechSynthesis.cancel()}catch(e){}
  Object.assign(Scene,{people:[],caught:[],place:null,oldPlace:null,cb:null,walk:0,boss:0,bossTo:0,wide:0,wideTo:0,heli:0,heliTo:0,hideInv:0,shake:0,laser:0,flash:0,scare:0,cheer:0,talk:0,hurt:0,parts:[]});if(vide)return;const sal=this.salon;this.salon=null;if(sal){Tel.idle();setup();G.spec=sal.spec||{};return}title();suite&&suite()}
};
/* pendant le film, les touches ne doivent pas atteindre l'écran caché derrière */
document.addEventListener('keydown',e=>{if(!Film.on)return;const k=e.key.toLowerCase();if(k==='f'||k==='m'||k==='tab')return;const fin=Film.i===Film.P.length-1,b=document.activeElement&&document.activeElement.matches('#film button');
 e.stopImmediatePropagation();if(e.repeat)return e.preventDefault();if(k==='escape'){e.preventDefault();return Film.stop()}if((k===' '||k==='enter')&&b)return;e.preventDefault();if(k===' '||k==='p'||k==='enter'){if(fin)$('#film .main')?.click();else Film.basculer()}},true);
