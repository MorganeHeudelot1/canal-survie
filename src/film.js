/* ===== LA BANDE-ANNONCE =====
   Un film d'une minute joué par le moteur du jeu : vrais décors, vrais personnages, vraie musique. Aucun fichier vidéo.
   Tout ce que dit la voix est aussi écrit à l'écran, le film se comprend donc sans le son. */
const Film={on:false,pause:false,i:0,t:0,h:0,faits:0,
 GENS:['Morgane','Karim','Josiane','Tom','Inès','Marcel','Zoé'],
 tel(nom,corps,cls=''){return`<div class="ftel ${cls}"><div class="fh"><span>Canal Survie</span><span>${nom}</span>${tete(nom)}</div><div class="fc">${corps}</div></div>`},
 choix:(q,l,on)=>`<p class="fq">${q}</p>${l.map((x,i)=>`<div class="fb ${i===on?'on':''}"><b>${'ABCD'[i]}</b>${x}</div>`).join('')}`,
 mot(m,tel){$('#ff').innerHTML=nb(`<h1 class="ft geant">${m}</h1>${tel}`);this.zap()},
 zap(){const z=$('#fz');z.style.animation='none';z.offsetWidth;z.style.animation='';Snd.noise(.16,{type:'bandpass',f:2600,v:.22})},
 plan(){const F=this,S=Scene,gens=n=>F.GENS.slice(0,n).map((x,i)=>Object.assign(makePerson(x,i),{x:null}));
  const env=(k,txt)=>()=>{S.setInv(k);S.laser=0;S.talk=1.6;$('#ff').innerHTML=nb(`<h1 class="ft">${txt}</h1>`);F.camera('pousse');F.zap();Snd.tone(90,.5,{to:45,type:'sine',v:.6})};
  return[
  {d:5.4,lv:0,dit:'Flash spécial. La ville est envahie.',html:`<div class="fflash">Flash spécial</div><h1 class="ft" style="animation-delay:1.5s">La ville<br>est envahie.</h1>`,
   debut(){Object.assign(S,{hideInv:1,showPeople:0,place:null,oldPlace:null});S.setInv('toast');Snd.siren()},
   cues:[[1.5,()=>{F.monte=1;S.shake=1;S.talk=2;Snd.boom()}],[3,()=>{S.shake=.8;S.laser=1;Snd.boom()}]]},
  {d:7.6,lv:2,dit:'Par des pigeons mutants, des aliens fêtards, un grille-pain furieux, ou une raclette vivante.',debut(){S.hideInv=0;env('pigeon','Par des pigeons<br>mutants.')()},
   cues:[[1.9,env('alien','Des aliens<br>fêtards.')],[3.8,env('toast','Un grille-pain<br>furieux.')],[5.7,env('raclette','Une raclette<br>vivante.')]]},
  {d:6.6,lv:2,dit:"Le dernier espoir de l'humanité, c'est votre groupe. On est mal.",html:`<h1 class="ft haut">Le dernier espoir<br>de l'humanité ? Vous.</h1><p class="fs" style="animation-delay:3.4s">On est mal.</p>`,
   debut(){S.setInv('pigeon');S.people=gens(7);S.showPeople=1;S.go(PLACES.find(p=>p[2]==='wheel'))},cues:[[4.2,()=>{S.scare=2;S.mood=-1;S.talk=1.5;S.shake=.5}]]},
  {d:7.6,lv:2,dit:"Pas besoin de manette, chacun joue avec son téléphone. On scanne, on crée son personnage, et c'est parti.",html:()=>`<h1 class="ft haut">Votre téléphone<br>est la manette.</h1><p class="fs" style="animation-delay:1.6s">On scanne, on crée son personnage, c'est parti.</p><div class="ftrio">${F.tel('Zoé',`<p class="fq">Votre personnage</p><div class="ftetes">${['Zoé','Karim','Marcel','Inès'].map(n=>tete(n)).join('')}</div><div class="fb go">C'est moi !</div>`)}${F.tel('Karim',F.choix("Après quoi court Scrat dans « L'Âge de glace » ?",['Un glaçon','Une noisette','Un gland','Un mammouth'],2))}</div>`,
   debut(){S.setInv('alien');S.hideInv=1;S.place=null;S.showPeople=0},cues:[[1.6,()=>Snd.note(4)],[2.6,()=>Snd.note(7)]]},
  {d:11,lv:2,debut(){S.setInv('raclette');F.mot('Répondez.',F.tel('Tom',F.choix("Qui joue OSS 117 dans « Le Caire, nid d'espions » ?",['Alain Chabat','Jean Dujardin','Franck Dubosc','Gad Elmaleh'],1)));Snd.say('Répondez.')},
   cues:[[2.2,()=>{S.setInv('pigeon');F.mot('Mimez.',F.tel('Marcel','<p class="fq">Faites deviner, sans un mot</p><div class="fgros">Un flamant rose</div>'));Snd.say('Mimez.')}],
    [4.4,()=>{S.setInv('toast');F.mot('Dessinez.',F.tel('Josiane','<p class="fq">Dessinez : un chat amoureux</p><svg class="fd" viewBox="0 0 200 170" fill="none" stroke="#1a0209" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M52 78 46 26 80 50Q100 42 122 50L156 24 150 80Q156 142 100 144 44 142 52 78"/><path pathLength="1" style="animation-delay:.7s" d="M76 84q6-12 12 0M114 84q6-12 12 0M94 104l7 7 7-7M101 111q-9 13-18 3M101 111q9 13 18 3"/><path pathLength="1" style="animation-delay:1.1s" stroke="#ff4a55" d="M176 70q-15-15-15-24 8-11 15 1 7-12 15-1 0 9-15 24"/></svg>'));Snd.say('Dessinez.')}],
    [6.6,()=>{S.setInv('alien');F.mot('Mentez.',F.tel('Inès','<p class="fq">« La fois où j\'ai rencontré une célébrité »</p><div class="fgros">Inventez tout !</div><p class="fp">Le groupe devra deviner si c\'est vrai.</p>'));Snd.say('Mentez.')}],
    [8.8,()=>{S.setInv('raclette');F.mot('Balancez.',F.tel('Morgane',`<p class="fq">Qui deviendrait président de la République sur un malentendu ?</p>${['Karim','Josiane','Tom'].map((n,i)=>`<div class="fb ${i===1?'on':''}">${tete(n)}${n}</div>`).join('')}`));Snd.say('Balancez vos amis.')}]]},
  {d:7.4,lv:4,dit:'Une erreur, un cœur en moins. Ou un ami en cage.',html:()=>`<h1 class="ft haut">Une erreur,<br>un cœur en moins.</h1><div class="fcoeurs">${[0,1,2,3].map(i=>`<span class="${i>1?'perdu':''}" style="animation-delay:${i===3?1.2:2.2}s">${ICON.heart('#ff4a55')}</span>`).join('')}</div><h1 class="ft bas" style="animation-delay:3.6s">Ou un ami en cage.</h1>`,
   debut(){S.setInv('pigeon');S.hideInv=0;S.people=gens(6);S.people.forEach((p,i)=>p.x=80+i*125);S.showPeople=1;S.place=null},cues:[[1.2,()=>{S.bad();Snd.bad()}],[2.2,()=>{S.bad();Snd.boom()}],[3.6,()=>{S.caught=[S.people.splice(2,1)[0]];S.scare=3;S.shake=1;Snd.grab()}]]},
  {d:8.6,lv:2,dit:'Jouez tous ensemble. Ou en deux équipes, avec des coups bas.',html:()=>`<h1 class="ft haut" id="fe">Tous ensemble.</h1><div id="fe2"></div>`,
   debut(){S.setInv('toast');S.caught=[];S.hideInv=1;S.people=gens(6);S.people.forEach((p,i)=>p.x=80+i*125);S.cheer=2.4},
   cues:[[2.4,()=>{$('#fe').innerHTML='Ou <span style="color:#ffa62b">équipe</span><br>contre <span style="color:#4fd0ff">équipe</span>.';S.people.forEach((p,i)=>p.col=TEAM_COL[i<3?0:1]);S.scare=0;F.zap()}],[4.6,()=>{$('#fe2').innerHTML=nb(`<p class="fs">Sabotage : tout à l'envers !</p>${F.tel('Karim',F.choix('Quelle star porte une robe en viande en 2010 ?',['Madonna','Lady Gaga','Katy Perry','Björk'],-1),'envers')}`);Snd.tone(700,.7,{to:120,type:'sawtooth',v:.16});S.scare=2}]]},
  {d:7.6,lv:5,dit:"Battez le chef des envahisseurs, et l'hélicoptère viendra vous chercher. Peut-être.",html:`<h1 class="ft haut">Battez le chef.</h1><h1 class="ft bas" style="animation-delay:3.2s">L'hélicoptère arrive.</h1><p class="fs sous" style="animation-delay:4.8s">Peut-être.</p>`,
   debut(){S.setInv('raclette');Object.assign(S,{hideInv:0,place:null,bossTo:1,talk:3,shake:1,laser:1});S.people.forEach(p=>p.col=null);Snd.boom()},cues:[[1.6,()=>{S.shake=1;S.laser=1;Snd.boom()}],[3.2,()=>{S.heliTo=1;S.moodT=4;S.mood=1;S.hurt=1;Snd.jingle()}]]},
  {d:1e9,lv:2,dit:'Canal Survie. Il ne manque plus que vous.',html:()=>`<div class="ffin"><h1 class="ft geant">Canal<br>Survie</h1><p class="fs" style="animation-delay:.9s">Il ne manque plus que vous.</p><p class="fi" style="animation-delay:1.4s"><span>De ${RULES.min} à ${RULES.max} invités</span><span>De 20 min à 1 h 40</span><span>Un téléphone chacun</span></p><div class="row fi" style="animation-delay:1.8s">${Tel.dispo?btn('Nouvelle partie',()=>F.stop(setup),'main'):''}${btn('Revoir',()=>F.lancer())}${btn("Retour à l'accueil",()=>F.stop())}</div></div>`,
   debut(){S.setInv('pigeon');Object.assign(S,{bossTo:0,boss:0,heliTo:1,hideInv:1});S.people=gens(0);S.showPeople=0;S.good();Snd.good();$('#fbar').hidden=true}}]},
 camera(c){cv.className='';cv.offsetWidth;cv.className=c},
 lancer(){this.stop(()=>{},1);clearT();modal('');Snd.init();document.body.classList.add('film');this.on=true;this.pause=false;
  /* les quatre décors sont préparés avant, pour que les plans s'enchaînent sans à-coup */
  for(const k in PAL)Scene.setInv(k);
  const e=document.createElement('div');e.id='film';e.innerHTML=`<div id="ff"></div><div id="fz"></div><div id="fbar"><i></i>${btn('Pause',()=>this.basculer(),'','id="fpause"')}${btn('Quitter',()=>this.stop())}</div>`;document.body.append(e);
  Mus.film();this.P=this.plan();this.total=this.P.slice(0,-1).reduce((a,p)=>a+p.d,0);this.aller(0);this.last=performance.now();this.h=setInterval(()=>this.tick(),40)},
 aller(i){const p=this.P[i];this.i=i;this.t=0;this.faits=0;this.monte=0;this.camera('');Snd.level=p.lv;$('#ff').innerHTML=p.html?nb(typeof p.html==='function'?p.html():p.html):'';if(i)this.zap();p.debut();if(p.dit)Snd.say(p.dit)},
 tick(){const n=performance.now(),d=Math.min(.25,(n-this.last)/1000);this.last=n;if(this.pause)return;const p=this.P[this.i];this.t+=d;
  if(this.monte&&Scene.hideInv>0)Scene.hideInv=Math.max(0,Scene.hideInv-d*1.6);
  while(p.cues&&p.cues[this.faits]&&this.t>=p.cues[this.faits][0])p.cues[this.faits++][1]();
  $('#fbar i').style.width=Math.min(100,(this.P.slice(0,this.i).reduce((a,q)=>a+q.d,0)+Math.min(this.t,p.d))/this.total*100)+'%';
  /* une voix lente peut finir sa phrase, mais jamais bloquer le film */
  if(this.t>=p.d&&(this.t>p.d+2.5||!this.parle()))this.aller(this.i+1)},
 parle(){try{return!Snd.muted&&Snd.voice&&speechSynthesis.speaking}catch(e){return false}},
 basculer(){if(!this.on||this.i===this.P.length-1)return;this.pause=!this.pause;Scene.pause=this.pause;document.body.classList.toggle('fpause',this.pause);$('#fpause').textContent=this.pause?'Lecture':'Pause';Snd.level=this.pause?0:this.P[this.i].lv;try{speechSynthesis[this.pause?'pause':'resume']()}catch(e){}},
 stop(suite,vide){clearInterval(this.h);const etait=this.on;this.on=false;this.pause=false;Scene.pause=false;$('#film')?.remove();document.body.classList.remove('film','fpause');cv.className='';if(etait)try{speechSynthesis.resume();speechSynthesis.cancel()}catch(e){}
  Object.assign(Scene,{people:[],caught:[],place:null,oldPlace:null,cb:null,walk:0,boss:0,bossTo:0,wide:0,wideTo:0,heli:0,heliTo:0,hideInv:0,shake:0,laser:0,flash:0,scare:0,cheer:0,talk:0,hurt:0,parts:[]});if(vide)return;title();suite&&suite()}
};
/* pendant le film, les touches ne doivent pas atteindre l'écran caché derrière */
document.addEventListener('keydown',e=>{if(!Film.on)return;const k=e.key.toLowerCase();if(k==='f'||k==='m'||k==='tab')return;const fin=Film.i===Film.P.length-1,b=document.activeElement&&document.activeElement.matches('#film button');
 e.stopImmediatePropagation();if(e.repeat)return e.preventDefault();if(k==='escape'){e.preventDefault();return Film.stop()}if((k===' '||k==='enter')&&b)return;e.preventDefault();if(k===' '||k==='p'||k==='enter'){if(fin)$('#film .main')?.click();else Film.basculer()}},true);
