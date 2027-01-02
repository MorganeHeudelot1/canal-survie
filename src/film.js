/* ===== LA BANDE-ANNONCE =====
   Cinquante secondes jouées par le moteur du jeu : vrais décors, vrais personnages, vraie musique. Aucun fichier vidéo.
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
 ecrit(h){$('#ff').innerHTML=nb(h)},
 mot(m,tel,g){this.ecrit(`<h1 class="ft geant ${g?'dr':''}">${m}</h1>${tel}`);this.zap();Snd.say(m)},
 /* un seul éclair blanc de temps en temps, des volets de couleur le reste du temps */
 zap(blanc){const z=$('#fz');z.className=blanc?'':'v'+(this.nz++%3);z.style.animation='none';z.offsetWidth;z.style.animation='';Snd.noise(.16,{type:'bandpass',f:2600,v:.22})},
 vedette(n,triste){const c=document.createElement('canvas');c.width=800;c.height=860;Avatar.vignette(c,this.code(n),{ink:PAL[Scene.inv].ink,entier:true,cheer:!triste});return c.toDataURL()},
 plan(){const F=this,S=Scene,T=F.T,N=F.GENS.length,gens=n=>F.GENS.slice(0,n).map((x,i)=>Object.assign(makePerson(x,i),{x:80+i*125,av:F.code(x)}));
  const env=(k,txt)=>()=>{S.setInv(k);S.laser=0;S.talk=1;S.shake=.5;F.ecrit(`<h1 class="ft geant">${txt}</h1>`);F.camera('pousse');F.zap();Snd.tone(90,.5,{to:45,type:'sine',v:.6})};
  const TRAITS=['Aucun plan.','Déjà au buffet.','Parle aux pigeons.','Beaucoup trop de confiance.','A oublié ses clés.'];
  const perso=i=>()=>{const n=F.qui(i);S.setInv(['alien','toast','pigeon','raclette'][i%4]);F.ecrit(`<img class="fperso ${i%2?'g':''}" src="${F.vedette(n)}" alt=""><h1 class="ft geant ${i%2?'dr':''}">${esc(n)}</h1><p class="fs trait ${i%2?'dr':''}">${TRAITS[i%TRAITS.length]}</p>`);F.zap();Snd.note(2+i);Snd.say(n)};
  const tombe=k=>()=>{const v=S.people.filter(p=>!p.fant),p=v[v.length-1];if(!p||v.length<2)return;p.fant=true;S.shake=.35;const c=$('#fc_');if(c){c.textContent=v.length-1;c.style.animation='none';c.offsetWidth;c.style.animation=''}Snd.tone(620-k*55,.4,{to:110,type:'sawtooth',v:.15})};
  const PL=[
  {n:6,lv:0,dit:'On interrompt votre soirée.',html:`<div class="fneige"></div><h1 class="ft geant">On interrompt<br>votre soirée.</h1>`,
   debut(){Object.assign(S,{hideInv:1,showPeople:0,place:null,oldPlace:null});S.setInv('toast');Snd.siren();Snd.noise(1.9,{f:3000,v:.12})},
   cues:[[4,()=>{F.monte=1;S.shake=1;S.talk=2;S.laser=1;F.ecrit('<h1 class="ft geant">Désolé.</h1>');F.zap(1);F.camera('pousse');Snd.boom();Snd.level=2;$('#film').classList.add('rythme')}]]},
  {n:8,lv:2,dit:'Pigeons mutants. Aliens fêtards. Grille-pain furieux. Raclette vivante.',debut(){S.hideInv=0;env('pigeon','Pigeons<br>mutants')()},
   cues:[[2,env('alien','Aliens<br>fêtards')],[4,env('toast','Grille-pain<br>furieux')],[6,env('raclette','Raclette<br>vivante')]]},
  {n:13,lv:2,debut(){S.hideInv=1;perso(0)()},cues:[[2,perso(1)],[4,perso(2)],[6,perso(3)],[8,()=>{S.setInv('pigeon');S.hideInv=0;S.people=gens(7);S.showPeople=1;S.cheer=1;F.ecrit('<h1 class="ft haut">L\'humanité<br>compte sur vous.</h1>');F.zap();Snd.say('L\'humanité compte sur vous.')}],[11,()=>{S.cheer=0;S.scare=2;S.talk=1.5;S.laser=1;S.shake=.8;F.ecrit('<h1 class="ft geant">On est mal.</h1>');F.zap(1);Snd.boom();Snd.say('On est mal.')}]]},
  {n:18,lv:2,debut(){S.showPeople=0;S.hideInv=1;S.setInv('raclette');F.mot('Répondez.',F.tel(F.qui(3),F.choix("Qui joue OSS 117 dans « Le Caire, nid d'espions » ?",['Alain Chabat','Jean Dujardin','Franck Dubosc','Gad Elmaleh'],1)))},
   cues:[[3,()=>{S.setInv('toast');F.mot('Dessinez.',F.tel(F.qui(2),'<p class="fq">Dessinez : un chat amoureux</p><svg class="fd" viewBox="0 0 200 170" fill="none" stroke="#1a0209" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" stroke="#ff8a1f" d="M52 78 46 26 80 50Q100 42 122 50L156 24 150 80Q156 142 100 144 44 142 52 78"/><path pathLength="1" style="animation-delay:.35s" d="M76 84q6-12 12 0M114 84q6-12 12 0M94 104l7 7 7-7M101 111q-9 13-18 3M101 111q9 13 18 3"/><path pathLength="1" style="animation-delay:.55s" stroke="#ff4a55" d="M176 70q-15-15-15-24 8-11 15 1 7-12 15-1 0 9-15 24"/></svg><p class="fbulle">Un extincteur ?</p>','g'),1)}],
    [6,()=>{S.setInv('alien');F.mot('Mentez.',F.tel(F.qui(4),'<p class="fq">« La fois où j\'ai rencontré une célébrité »</p><div class="fgros">Inventez tout !</div>'))}],
    [9,()=>{S.setInv('pigeon');F.mot('Accusez.',F.tel(F.qui(0),`<p class="fq">Qui de nous se ferait manger en premier ?</p>${[1,5,3].map((k,i)=>`<div class="fb ${i===1?'on':''}">${tete(F.qui(k))}${esc(F.qui(k))}</div>`).join('')}`,'g'),1)}],
    [12,()=>{S.setInv('raclette');F.mot('Tapez.',F.tel(F.qui(1),'<p class="fq">Plus vite que ça !</p><div class="fstop">Tap !</div>'));[0,1,2,3,4,5].forEach(k=>Snd.tone(300+k*70,.06,{in:k*.13,v:.16}))}],
    [15,()=>{S.setInv('toast');F.mot('Trahissez.',F.tel(F.qui(3),'<p class="fq">Que faites-vous de l\'autre équipe ?</p><div class="fb">Alliance</div><div class="fb on">Trahison</div><p class="fp">Personne ne verra votre vote.</p>','g'),1)}]]},
  {n:7,lv:2,dit:'Raté.',html:()=>`<h1 class="ft geant rouge">Raté.</h1><div class="fcoeurs">${[0,1,2,3].map(i=>`<span class="${i>1?'perdu':''}" style="animation-delay:${i===3?.5:1}s">${ICON.heart('#ff4a55')}</span>`).join('')}</div>`,
   debut(){S.setInv('pigeon');S.hideInv=0;S.people=gens(6);S.showPeople=1;S.place=null;S.bad();Snd.bad()},
   cues:[[3,()=>{const k=S.people.splice(Math.min(2,S.people.length-1),1)[0];S.caught=[k];S.scare=3;S.shake=1;F.ecrit(`<h1 class="ft haut">${esc(k.name)}<br>part en cage.</h1>`);F.zap(1);Snd.grab();Snd.say(k.name+' part en cage.')}]]},
  {n:5,lv:2,dit:'Jouez tous ensemble.',html:'<h1 class="ft haut">Tous<br>ensemble.</h1>',debut(){S.setInv('raclette');S.caught=[];S.people=gens(7);S.scare=0;S.cheer=3;S.talk=2;S.confetti();Snd.good()}},
  {n:7,lv:2,dit:'Ou équipe contre équipe.',html:'<h1 class="ft haut">Ou <span style="color:#ffa62b">équipe</span><br>contre <span style="color:#4fd0ff">équipe</span>.</h1>',debut(){S.setInv('alien');S.hideInv=1;S.people.forEach((p,i)=>p.col=TEAM_COL[i%2]);S.cheer=1.5},
   cues:[[3,()=>{F.ecrit(`<h1 class="ft geant">Sabotage !</h1>${F.tel(F.qui(1),F.choix('Quelle star porte une robe en viande en 2010 ?',['Madonna','Lady Gaga','Katy Perry','Björk'],-1),'envers')}`);F.zap(1);Snd.tone(700,.7,{to:120,type:'sawtooth',v:.16});S.scare=2;Snd.say('Sabotage !')}]]},
  {n:17,lv:2,dit:'Ou chacun pour soi.',html:'<div class="fflash">Battle Royale</div><h1 class="ft haut br">Un seul<br>survivra.</h1><b class="fcompte" id="fc_"></b>',
   debut(){S.setInv('toast');S.hideInv=0;S.people=gens(7);S.scare=3;S.talk=2;S.shake=.6;$('#fc_').textContent=N;Snd.boom()},
   cues:[...Array.from({length:6},(_,k)=>[2.5+k,tombe(k)]),[9,()=>{F.ecrit(`<h1 class="ft haut">Les fantômes<br>se vengent.</h1>${F.tel(F.qui(N-1),`<p class="fq">Écran à l'envers : pour qui ?</p>${[0,1,2].map((k,i)=>`<div class="fb ${i===0?'on':''}">${tete(F.qui(k))}${esc(F.qui(k))}</div>`).join('')}`)}`);S.hideInv=1;F.zap();Snd.tone(520,1.1,{to:90,type:'sawtooth',v:.14});Snd.say('Les fantômes se vengent.')}],
    [13,()=>{S.people.forEach((p,i)=>{p.fant=i>0;p.roi=!i});S.hideInv=1;S.cheer=3;S.scare=0;S.confetti();F.ecrit(`<div class="fperso"><img src="${F.vedette(F.qui(0))}" alt=""><i style="bottom:${(4+Avatar.sommet(F.code(F.qui(0)))/2.12).toFixed(1)}%">${CROWN}</i></div><h1 class="ft geant">${esc(F.qui(0))}</h1><p class="fs trait">Héritier suprême.</p>`);F.zap(1);Snd.good();Snd.say('Un seul héritier.')}]]},
  {n:12,lv:5,dit:'Et à la fin, lui.',html:'<h1 class="ft haut">Et à la fin…<br>lui.</h1>',
   debut(){S.setInv('raclette');S.people=gens(7);Object.assign(S,{hideInv:0,place:null,bossTo:1,talk:3,shake:1,laser:1,scare:2});Snd.boom()},
   cues:[[3,()=>{S.shake=1;S.laser=1;Snd.boom()}],[5,()=>{S.shake=1;S.laser=1;Snd.boom()}],[7,()=>{S.heliTo=1;S.mood=1;S.moodT=4;S.hurt=1;S.cheer=3;S.confetti();F.ecrit('<h1 class="ft haut">L\'hélico<br>est là !</h1>');F.zap(1);Snd.jingle();Snd.say('L\'hélico est là !')}]]},
  /* la musique coupe net, le temps d'une gêne */
  {n:5,lv:0,html:()=>`<img class="fperso" src="${F.vedette(F.qui(N-1),true)}" alt=""><h1 class="ft haut">On a oublié<br>${esc(F.qui(N-1))}.</h1>`,debut(){S.setInv('pigeon');Object.assign(S,{bossTo:0,boss:0,heliTo:0,heli:0,hideInv:1,showPeople:0,cheer:0,scare:0});$('#film').classList.remove('rythme');Snd.tone(300,.7,{to:60,type:'sawtooth',v:.2,lp:900});Snd.say(`On a oublié ${F.qui(N-1)}.`)}},
  {n:1e6,lv:2,dit:'Canal Survie. À vous de jouer.',html:()=>`<div class="ffin"><h1 class="ft geant">Canal<br>Survie</h1><p class="fs" style="animation-delay:.5s">À vous de jouer.</p><p class="fi" style="animation-delay:.9s"><span>De ${RULES.min} à ${RULES.max} invités</span><span>Trois modes</span><span>De 25 min à 1 h 30</span></p><div class="row fi" style="animation-delay:1.1s">${F.salon?btn('On joue !',()=>F.stop(),'main'):Tel.dispo?btn('Nouvelle partie',()=>F.stop(setup),'main'):''}${btn('Revoir',()=>F.lancer())}${F.salon?'':btn("Retour à l'accueil",()=>F.stop())}</div></div>`,
   debut(){S.setInv('pigeon');Object.assign(S,{bossTo:0,boss:0,heliTo:1,hideInv:1,scare:0});S.people=[];S.showPeople=0;S.good();Snd.good();$('#fbar').hidden=true;$('#film').classList.add('rythme');if(F.salon)Tel.push()}}];
  return PL.map(p=>({...p,d:p.n*T,cues:(p.cues||[]).map(([b,f])=>[b*T,f])}))},
 /* ce que les invités lancent depuis leur téléphone */
 JETS:{'🍅 Tomate':'tomate','👏 Bravo':'bravo','❤️ Amour':'amour','😂 Rire':'rire'},
 lance(n,v){const k=this.JETS[v],z=$('#fjets');const m=performance.now();/* le film doit rester visible : un lancer toutes les 0,6 s par personne, neuf à l'écran */if(!k||!z||!this.on||this.pause||m-(this.der[n]||-9e9)<600||z.children.length>8)return;this.der[n]=m;const e=document.createElement('div');e.className='jet '+k;e.style.cssText=`left:${(8+rnd(80)).toFixed(1)}%;top:${(k==='tomate'?10+rnd(62):70).toFixed(1)}%;--r:${Math.round(rnd(360))}deg`;
  e.innerHTML=`${k==='tomate'?'<svg viewBox="0 0 120 120"><path d="M60 14c9 0 11 12 20 14s18-7 23 1-5 15-2 24 15 12 13 22-15 7-21 15 1 20-8 24-14-9-24-9-16 13-25 9-1-17-8-25-20-5-22-14 12-13 14-22-10-17-5-25 15 0 24-3 12-11 21-11z" fill="#e8202f" stroke="#10131f" stroke-width="5"/><circle cx="48" cy="50" r="9" fill="#ff8a7a"/><circle cx="74" cy="70" r="6" fill="#ffd23f"/><circle cx="56" cy="78" r="5" fill="#ffd23f"/></svg>':`<b>${v.split(' ')[0]}</b>`}<span>${esc(n)}</span>`;z.append(e);setTimeout(()=>e.remove(),2600);
  k==='tomate'?(Snd.noise(.18,{type:'lowpass',f:900,v:.5}),Scene.shake=Math.max(Scene.shake,.25)):Snd.note(4+Math.floor(rnd(4)))},
 camera(c){cv.className='';cv.offsetWidth;cv.className=c},
 lancer(){const salon=this.on?this.salon:G&&!G.on&&G.redraw?{spec:G.spec}:null;this.stop(()=>{},1);this.salon=salon;if(!salon)G=null;clearT();modal('');Snd.init();document.body.classList.add('film');this.on=true;this.pause=false;this.nz=0;this.der={};Scene.side=0;Scene.hot=null;this.casting();
  /* les quatre décors sont préparés avant, pour que les plans s'enchaînent sans à-coup */
  for(const k in PAL)Scene.setInv(k);
  const e=document.createElement('div');e.id='film';e.style.setProperty('--t',this.T+'s');e.innerHTML=`<div id="ff"></div><div id="fz"></div><div id="fjets" aria-hidden="true"></div><div id="fbar"><i></i>${salon&&Tel.la().length?'<span id="fappel">🍅 Lancez-en depuis vos téléphones</span>':''}${btn('Pause',()=>this.basculer(),'','id="fpause"')}${btn('Quitter',()=>this.stop())}</div>`;document.body.append(e);
  if(salon){Tel.cur=null;Tel.ask({key:'film'+(++uid),type:'carte',pad:1,q:'Réagissez !',s:'Vos lancers arrivent en direct à la télé.',b:Object.keys(this.JETS),on:(n,v)=>this.lance(n,v)})}
  Mus.film();this.P=this.plan();this.total=this.P.slice(0,-1).reduce((a,p)=>a+p.d,0);this.aller(0);this.last=performance.now();this.h=setInterval(()=>this.tick(),40)},
 aller(i){const p=this.P[i];this.i=i;this.t=0;this.faits=0;this.monte=0;this.camera('');Snd.level=p.lv;$('#ff').innerHTML=p.html?nb(typeof p.html==='function'?p.html():p.html):'';if(i)this.zap();p.debut();if(p.dit)Snd.say(p.dit)},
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
