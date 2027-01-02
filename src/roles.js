/* ===== RÔLES : hôte, experts, épreuves en solo =====
   L'hôte est désigné avant la partie et ne change plus (voir pilote.js). */
const others=n=>G.names.filter(x=>x!==n);
/* ceux qui n'ont pas encore eu le rôle passent d'abord */
const fresh=done=>{const f=free(),l=f.filter(n=>!(done||[]).includes(n));return l.length?l:f};
const bump=(n,k,v=1)=>{const s=G.stats[n];if(s)s[k]=(s[k]||0)+v};

/* qui tient la télécommande : avant la partie, l'hôte choisi ou le premier téléphone connecté ; ensuite, toujours la même personne */
Tel.remote=function(){if(G&&G.on&&G.hote)return G.hote;const l=this.la();return l.includes(conf.hote)?conf.hote:l[0]};
Tel.commands=function(){const m=!!MO.innerHTML,l=[...document.querySelectorAll(Film.on?'#film button':m?'#modal button':G&&!G.on&&$('.lobby')?'#ui .foot .main':'#ui .foot button, #ui .hero .row button')].filter(b=>!b.disabled).map(b=>({t:b.textContent.replace(/\s+/g,' ').trim(),on:b.classList.contains('on'),m:b.classList.contains('main'),b}));
 if(!m&&C&&C.running&&!C.paused&&!C.hold&&!C.nochrono)l.push({t:'Pause',b:{click(){if(C){C.paused=true;C.draw()}}}});if(!m&&Pilote.actif()&&!Pilote.stop&&Pilote.sig&&Pilote.sig.classList)l.push({t:'Attendre un peu',b:{click(){Pilote.attendre()}}});return l.filter((x,i)=>x.t&&l.findIndex(y=>y.t===x.t)===i).slice(0,30)};

/* vote du groupe pour choisir une personne */
function vote({titre,texte,q,noms,cb,col}){if(noms.length===1)return cb(noms[0]);G.phase='vote';
 show(`<div class="panel"><div class="head" ${col?`style="background:${col};color:#fff"`:''}><h2>${titre}</h2></div><div class="body"><p class="q">${texte}</p><div id="tl"></div></div><div class="foot" id="tf"></div></div>`,1);
 Tel.ask({key:'v'+(++uid),type:'choix',q,s:'Vote secret. Vous ne pouvez pas voter pour vous.',sansSoi:1,egal:1,options:noms.map(n=>({v:n,t:n})),done:cb});Tel.draw()}

/* grand portrait animé */
function portrait(n,titre,texte,foot,mode){Snd.good();Scene.confetti();Scene.hot=[n];
 show(`<div class="panel"><div class="body star"><canvas id="po" width="420" height="470" aria-hidden="true"></canvas><div><h1>${esc(n)}</h1><p class="word">${titre}</p><p class="lead">${texte}</p></div></div><div class="foot">${foot}</div></div>`,1);
 const q=$('#po'),c=q.getContext('2d'),P=PAL[G.inv],s={...(G.sprites[n]||makePerson(n,0))};if(mode==='expert')s.av={...Avatar.lire(s.av),chapeau:14};let t0=performance.now();
 const f=t=>{if(!q.isConnected)return;const k=(t-t0)/1000;c.setTransform(1,0,0,1,0,0);c.fillStyle=P.sky[1];c.fillRect(0,0,420,470);c.save();c.translate(210,250);c.rotate(calmMotion?0:k*.25);c.fillStyle=P.sky[2];for(let i=0;i<12;i++){c.rotate(TAU/12);c.beginPath();c.moveTo(0,0);c.lineTo(500,-62);c.lineTo(500,62);c.fill()}c.restore();c.fillStyle=P.near;c.beginPath();c.ellipse(210,452,190,34,0,0,TAU);c.fill();c.save();c.translate(210,442);c.scale(1.95,1.95);drawPerson(c,s,k,{ink:P.ink,cheer:!calmMotion&&k<2.6});c.restore();requestAnimationFrame(f)};requestAnimationFrame(f)}

/* ---- épreuve en solo ---- */
function solo(){save();const n=team(1)[0];Snd.siren();
 plain('Seul contre tous',`<p class="q"><span class="who">${esc(n)}</span>, c'est le moment de briller. Une épreuve pour une seule personne.</p><p class="lead">Réussie, elle rend un cœur au groupe. Ratée, un simple gage. On peut aussi envoyer quelqu'un d'autre.</p>`,btn('J\'y vais',()=>soloGo(n),'main')+btn('J\'envoie quelqu\'un',()=>plain('Qui prend la place ?',`<p class="q">${esc(n)} choisit une personne de confiance.</p>`,free().filter(x=>x!==n).map(x=>btn(esc(x),()=>soloGo(x))).join('')+btn('Finalement, j\'y vais',()=>soloGo(n),'quiet'))))}
function soloGo(n){G.phase='jeu';mark([n]);const k=least(['solo','solo','chrono','calc','temoin','estim','vrai','ordre'].filter(k=>k!==G.lastSolo));G.lastSolo=k;
 challenge({kind:k,cat:'quiz',risky:false,lv:1,seul:[n],solo:1,titre:`${n} en solo`,done:(ok,c)=>{if(ok)bump(n,'solo');soloEnd(n,ok,c)}})}
/* réussite : un cœur et un portrait ; échec : un gage, jamais de cœur perdu */
function soloEnd(n,ok,c){const w=ok&&G.hearts<maxH()?(G.hearts++,' Le groupe regagne un cœur.'):'';save();hud();const m=c.msg?esc(c.msg)+' ':'';
  if(ok){Scene.good();portrait(n,'l\'a fait !',m+w,btn('Reprendre la route',hub,'main'))}
  else{Snd.bad();plain('Ça ne passe pas',`<p class="q">${m}<span class="who">${esc(n)}</span> ${draw(FORFEITS,'gage2')}</p><p class="lead">Aucun cœur perdu : l'honneur est presque sauf.</p>`,btn('Gage accompli',hub,'main'))}}
const SOLO_RULE={quiz:(n,c)=>`Trois questions pour <span class="who">${n}</span>, deux bonnes réponses pour réussir.${c.o.joker?' Une fois, l\'avis du groupe peut être demandé. Sinon, silence !':' Le groupe ne souffle pas !'}`,ordre:n=>`Trois listes à remettre dans l'ordre, sans aide. <span class="who">${n}</span> doit en réussir deux.`,temoin:n=>`Une scène s'affiche quelques secondes. <span class="who">${n}</span> observe, puis répond de mémoire, sans aide.`,vrai:n=>`Six affirmations pour <span class="who">${n}</span>, quatre bonnes réponses pour réussir. Le groupe ne souffle pas !`,estim:n=>`<span class="who">${n}</span> estime un nombre, sans aide. Il faut être assez proche.`,calc:n=>`Chaque objet cache un nombre. <span class="who">${n}</span> trouve le résultat de la dernière ligne, avec 2 essais.`,chrono:(n,c)=>`<span class="who">${n}</span> compte dans sa tête, sans montre, et arrête le chrono au bout de ${c.goal} secondes. Trois essais, une petite marge.`};

/* ---- les experts ---- */
function expert(){G.experts=G.experts||[];G.spec=G.spec||{};let el=fresh(G.experts);if(el.length===free().length)G.experts=[];
 const mine=EXPERTS.map((e,i)=>i).filter(i=>el.some(n=>G.spec[n]===e_(i))&&!(G.themes||[]).includes(i));
 const e=mine.length&&Math.random()<.8?EXPERTS[pick(mine)]:draw(EXPERTS,'loufoque',x=>!(G.themes||[]).includes(EXPERTS.indexOf(x))),th=e[0];G.themes=[...(G.themes||[]),EXPERTS.indexOf(e)].slice(-10);
 const own=el.filter(n=>G.spec[n]===th),noms=own.length?own:el;
 vote({titre:'On cherche un expert',texte:`Un problème très pointu, et parfaitement inutile, bloque la route. Spécialité demandée : <span class="who">${th}</span>. ${own.length>1?'Plusieurs personnes s\'en disent capables.':own.length?'':'Qui s\'y connaît le mieux, ou le moins mal ?'}`,q:`Qui est l'expert ? Spécialité : ${bas(th)}`,noms,cb:n=>{G.experts.push(n);const quiz=G.xp=!G.xp;save();
  portrait(n,'est l\'expert',`Spécialité : <span class="who">${bas(th)}</span>.${own.includes(n)?' Un talent revendiqué avant la partie, il faut assumer.':''} ${quiz?'Personne d\'autre ne peut répondre.':'Il ou elle donne un exposé éclair, et le groupe doit deviner de quoi il est question.'}`,quiz?btn('Passer l\'examen',()=>challenge({kind:'quiz',cat:'quiz',risky:false,lv:1,seul:[n],solo:1,joker:1,titre:`Expert : ${bas(th)}`,qs:shuf(e.slice(1)).slice(0,3).map(q=>[1,...q]),done:(ok,c)=>{if(ok){bump(n,'expert');G.stats[n].theme=th}soloEnd(n,ok,c)}}),'main'):btn('Commencer l\'exposé',()=>challenge({kind:'taboo',cat:'defi',risky:false,lv:1,solo:1,qui:n,mots:shuf(EXPOSES[th]),titre:`Exposé : ${bas(th)}`,done:(ok,c)=>{if(ok){bump(n,'expert');G.stats[n].theme=th}soloEnd(n,ok,c)}}),'main'),'expert')}})}
const bas=t=>t[0].toLowerCase()+t.slice(1);
const e_=i=>EXPERTS[i][0];
/* avant la partie, chacun annonce sa spécialité sur son téléphone */
function askSpec(){if(!Tel.room||!G||G.on)return;G.spec=G.spec||{};Tel.ask({key:'spec',type:'choix',q:'Votre spécialité ?',s:'Personne n\'y connaît rien, c\'est fait exprès. Vous pourriez être nommé expert pendant la partie.',options:EXPERTS.map(e=>({v:e[0],t:e[0]})),on:(n,v)=>{G.spec[n]=v;Scene.cheer=.6}})}

/* titres de fin tirés de ce que chacun a vraiment fait */
function awards(){const st=G.stats,T={},give=(k,f)=>{G.names.filter(n=>!T[n]&&(st[n][k]||0)>0).sort((a,b)=>st[b][k]-st[a][k]).slice(0,k==='expert'||k==='solo'?20:1).forEach((n,i)=>T[n]=f(n,i))};
 give('good',()=>'Cerveau du groupe');give('expert',n=>`Référence mondiale : ${bas(st[n].theme)}`);give('solo',(n,i)=>['Héros en solo','Une armée à soi tout seul','Seul contre tous'][i%3]);give('caught',()=>TITLES.captured);give('drinks',()=>TITLES.drinks);give('picked',()=>TITLES.picked);const r=shuf(TITLES.rest);G.names.forEach(n=>{if(!T[n])T[n]=r.pop()});return T}
const star=()=>{const s=n=>{const x=G.stats[n];return(x.good||0)+3*(x.solo||0)+3*(x.expert||0)};const l=[...G.names].sort((a,b)=>s(b)-s(a));return s(l[0])?l[0]:null};
