/* ===== VALIDATION ÉCRITE ===== */
/* petite distance d'édition, pour pardonner les fautes de frappe */
function lev(a,b){if(Math.abs(a.length-b.length)>2)return 9;let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]}
const STOP=new Set('un une le la les des du de dans sur avec pour par qui que est son sa ses mon ton ta au aux en et ou trop devant avoir etre faire son'.split(' '));
const near=(a,b)=>a===b||(!/\d/.test(a+b)&&Math.min(a.length,b.length)>4&&lev(a,b)<=(b.length>8?2:1));
/* v = ce qui est tapé ; ans = la réponse ; part = proportion de mots importants à retrouver */
function written(v,ans,part=.6,extra){const n=norm(v),a=norm(ans.replace(/\(.*?\)/g,''));if(!n)return false;
 const one=x=>near(n,x)||n.replace(/ /g,'')===x.replace(/ /g,'')||(x.length>3&&n.split(' ').length<=x.split(' ').length+3&&(' '+n+' ').includes(' '+x+' '));
 if(extra)return extra.map(norm).some(one);if(one(a))return true;
 const w=a.split(' ').filter(x=>x.length>2&&!STOP.has(x)),t=n.split(' ');return w.length>1&&w.filter(x=>t.some(y=>near(y,x))).length>=Math.ceil(w.length*part)}
/* enchaîne tout seul après une réponse, sans attendre le chef */
const auto=(c,f,ms=3600)=>{if(conf.auto!==true)return;if(!Tel.live())return;const u=c.uid,go=()=>{if(c.dead||c.over||C!==c||c.uid!==u)return;if(MO.innerHTML||c.paused)return void(c.au=later(go,400));f()};clearTimeout(c.au);c.au=later(go,ms)};

/* ===== BONUS : il faut 3 éclats pour un bonus ===== */
const SHARDS=3;
function gain(){const cap=level().cap;if(G.tokens>=cap){G.frag=0;return' Votre réserve de bonus est déjà pleine.'}G.frag=(G.frag||0)+1;if(G.frag<SHARDS)return` Vous gagnez un éclat de bonus (${G.frag} sur ${SHARDS}).`;G.frag=0;G.tokens++;return' Troisième éclat : vous gagnez un bonus !'}

/* ===== LA TOURNÉE DU GROUPE =====
   Le total est imposé au groupe, jamais à une personne. Chacun répond en secret, 0 est toujours possible,
   le contenu du verre est libre, et une épreuve peut toujours remplacer les verres manquants. */
const GLASS_MAX=2;
const quota=()=>{const n=G.names.length,q=(n<5?2:n<8?3:4);return Math.min(q,G.names.reduce((s,x)=>s+room(x),0))};
const room=n=>Math.max(0,Math.min(GLASS_MAX,RULES.maxDrinksPerPerson-((G.stats[n]||{}).drinks||0)));
function tribute(retry,kept){const need=quota(),I=INVADERS[G.inv];if(need<1)return hub();G.phase='jeu';const live=Tel.live(),left=need-(kept?Object.values(kept).reduce((a,b)=>a+b,0):0);if(!retry){Snd.siren();Scene.talk=2;Scene.shake=.6}
 const what=G.alc?'shooters':'verres mystère',txt=retry?`Il manque encore <span class="who">${left}</span>. Quelqu'un se dévoue, ou en prend un deuxième ?`:`${I.one} barre la route et exige <span class="who">${need} ${what}</span> pour laisser passer le groupe. À vous de vous les répartir.`;
 const info=G.alc?'Personne n\'est obligé, 0 est une réponse normale. Le contenu du verre est libre : alcool, sirop, jus de citron. Zéro alcool pour les conducteurs.':'Sirop, citron, café froid, mélange douteux mais buvable : à vous de composer. Personne n\'est obligé.';
 const swap=btn('Relever une épreuve à la place',()=>swapTribute());
 if(live){plain('La tournée du groupe',`<p class="q">${txt}</p><p class="lead">${info}</p><div id="tl"></div>`,'<span class="row" id="tf"></span>'+swap,'#e8202f');
  Tel.ask({key:'to'+(++uid),type:'choix',direct:1,q:`Combien en prenez-vous ? Le groupe doit en boire ${left}.`,s:'Réponse secrète : la télé ne montre jamais qui a dit 0. '+(G.alc?'Avec ou sans alcool, c\'est votre choix.':''),options:[0,1,2].map(n=>({v:n,t:n?`J'en prends ${n}`:'Pas cette fois'})),done:(_,a)=>share(a,kept,need)});Tel.draw()}
 else{const sel={...(kept||{})};const d=()=>{const t=Object.values(sel).reduce((a,b)=>a+b,0);plain('La tournée du groupe',`<p class="q">${txt}</p><p class="lead">${info} Touchez un prénom pour ajouter un verre.</p><div class="names">${G.names.map(n=>btn(`${esc(n)}${sel[n]?' : '+sel[n]:''}`,()=>{sel[n]=((sel[n]||0)+1)%(room(n)+1);d()},sel[n]?'on':'',room(n)?'':'disabled')).join('')}</div>`,btn(`C'est bu (${t} sur ${need})`,()=>drunk(sel,need),'main',t===need?'':'disabled')+swap,'#e8202f')};d()}}
/* répartit les verres entre volontaires, en commençant par un chacun */
function share(a,kept,need){const got={...(kept||{})},sum=()=>Object.values(got).reduce((x,y)=>x+y,0);const want=shuf(Object.keys(a)).map(n=>[n,Math.min(+a[n],room(n)-(got[n]||0))]);
 for(let r=0;r<GLASS_MAX;r++)for(const w of want)if(w[1]>0&&sum()<need){got[w[0]]=(got[w[0]]||0)+1;w[1]--}
 if(sum()<need){const m=need-sum();return plain('La tournée du groupe',`<p class="q">Il manque ${m} ${m>1?'verres':'verre'}.</p><p class="lead">Vous pouvez refaire un tour de table, ou relever une épreuve à la place. Ratée, elle coûte un cœur.</p>`,btn('Refaire un tour',()=>tribute(true,got))+btn('Relever une épreuve à la place',()=>swapTribute(),'main'),'#e8202f')}
 const l=Object.entries(got).filter(x=>x[1]);Scene.hot=l.map(x=>x[0]);Snd.pour();plain('À votre santé !',`<div class="glasses">${l.map(([n,k])=>`<div><b>${esc(n)}</b>${GLASS.repeat(k)}</div>`).join('')}</div><p class="lead">Trinquez avec tout le groupe, puis un verre d'eau pour chaque volontaire.</p>`,btn("C'est bu",()=>drunk(got,need),'main'))}
const GLASS='<svg viewBox="0 0 40 50" aria-hidden="true"><path d="M6 5h28l-4 40H10z" fill="#dff6ff" stroke="var(--ink)" stroke-width="4" stroke-linejoin="round"/><path d="M9 18h22l-2.5 24h-17z" fill="var(--a)"/></svg>';
function drunk(got,need){for(const n in got)if(got[n])bump(n,'drinks',got[n]);save();hud();Snd.pour();Scene.cheer=2;const l=Object.keys(got).filter(n=>got[n]);plain('La voie est libre',`<p class="q">${INVADERS[G.inv].one} s'écarte. Merci à ${l.map(n=>`<span class="who">${esc(n)}</span>`).join(', ')}.</p>`,btn('Reprendre la route',hub,'main'))}
function swapTribute(){const k=least(['memo','temoin','code','calc','intrus'].filter(x=>x!==G.last));challenge({kind:k,cat:'enigme',risky:false,lv:2,swap:1,done:(ok,c)=>{if(!ok)G.hearts=Math.max(0,G.hearts-1);save();hud();ok?(Scene.good(),Snd.good()):(Scene.bad(),Snd.bad());plain(ok?'La voie est libre':'L\'ennemi se sert',`<p class="q">${c.msg?esc(c.msg)+' ':''}${ok?'Épreuve réussie : le groupe passe sans boire.':'Épreuve ratée : le groupe perd un cœur.'}</p>`,btn(G.hearts<=0?'Voir la suite':'Reprendre la route',hub,'main'))}})}

/* ===== NOUVELLES ÉPREUVES ===== */
/* suite de questions à choix : items = [{q, html, opts:[{v,t}], good, pour, sinon, avant}] */
/* quiz et vrai ou faux : il ne suffit plus que quelques personnes sachent, il faut une vraie part du groupe */
const RATE='trop tard',PART=()=>({detente:'un tiers',normal:'la moitié',feroce:'60 %',cauchemar:'les deux tiers'})[G.level||conf.level];
function crowd(a,good,majority){const n=Math.max(1,Tel.voters().length),need=Math.max(majority?Math.floor(n/2)+1:1,Math.ceil(n*level().foule)),k=Object.values(a).filter(good).length;return{ok:k>=need,txt:`${k} ${k>1?'bonnes réponses':'bonne réponse'} sur ${n}, il en fallait ${need}.`}}
function mcq(c,items,need){let i=0,sel=null;const log=[],lose=items.length-need;c.log=log;c.items=items;c.getHint=()=>{const o=items[i].opts.filter(x=>x.v!==items[i].good);items[i].cut=shuf(o).slice(0,Math.max(1,o.length-1)).map(x=>x.v);return'des mauvaises réponses ont disparu.'};
 const next=()=>{if(sel===null)return;const g=log.filter(Boolean).length;if(g>=need)return c.end(true);if(log.length-g>lose)return c.end(false);i++;c.i=i;sel=null;if(c.pq)c.left=c.time;c.hold=false;c.hint='';c.onNext&&c.onNext(i);c.draw()};c.i=0;
 c.pick=v=>{if(sel!==null)return;c.qn=1;const it=items[i];c.info=Tel.score(x=>x===it.good);c.heros=Tel.heros;sel=v;c.hold=true;const g=v===it.good;log.push(g);g?(Snd.good(),Scene.cheer=1.2):(Snd.bad(),Scene.talk=1.2);c.draw();auto(c,next)};
 const left=()=>items[i].opts.filter(o=>!(items[i].cut||[]).includes(o.v));
 c.ask=()=>sel!==null?{key:'r'+i,type:'info',q:'Réponse : '+items[i].opts.find(o=>o.v===items[i].good).t,s:'Regardez la télé.',prive:c.info}:{key:'q'+i+'-'+(items[i].cut||[]).length,type:'choix',q:items[i].q,pour:items[i].pour,sinon:items[i].sinon,options:left().map((o,k)=>({v:o.v,t:o.t})),done:c.pick};
 c.timeout=()=>c.pq?c.pick(RATE):c.end(false,'Temps écoulé.');
 c.ui=()=>{c.answer=items[i].opts.findIndex(o=>o.v===items[i].good);return`<div class="pips">${items.map((_,k)=>`<i class="${log[k]===undefined?'':log[k]?'g':'k'}"></i>`).join('')}</div>${items[i].html||''}<p class="q">${esc(items[i].q)}</p><div class="opts">${items[i].opts.map((o,k)=>btn(`<b>${'ABCD'[k]}</b>${esc(o.t)}`,()=>c.pick(o.v),sel===null?'':o.v===items[i].good?'good':o.v===sel?'wrong':'',sel!==null||!left().includes(o)?'disabled':'')).join('')}</div>${sel===null?'':heros(c)}`};
 c.acts=()=>sel===null?'':btn('Suite',next,'main')}

const KIND2={
 /* témoin oculaire : observer une scène, puis répondre de mémoire */
 temoin(c){const strict=level().strict,cols=[['rouge','#ff4a55'],['bleu','#4d8dff'],['jaune','#ffd23f'],['vert','#2fd06f']],N=strict?21:14,types=shuf([0,1,2,3,4,5,6,7,8]).slice(0,5),absent=shuf([0,1,2,3,4,5,6,7,8].filter(x=>!types.includes(x)));
  const cells=Array.from({length:N},()=>({s:pick(types),c:Math.floor(rnd(4))}));const cap=i=>SYM[i][0][0].toUpperCase()+SYM[i][0].slice(1),cnt=f=>cells.filter(f).length,num=n=>{const s=new Set([n]);while(s.size<4)s.add(Math.max(0,n+Math.floor(rnd(-3,4))));return[...s].sort((a,b)=>a-b).map(v=>({v,t:String(v)}))};
  const [a,b]=shuf(types),k=Math.floor(rnd(4)),pres=types.filter(t=>cnt(x=>x.s===t)>0),w=pick([0,N/(strict?3:2)-1]),cor=cells[w];
  const Q=shuf([{q:`Combien de fois voyait-on l'objet « ${SYM[a][0]} » ?`,good:cnt(x=>x.s===a),opts:num(cnt(x=>x.s===a))},{q:`Combien de cases étaient de couleur ${['rouge','bleue','jaune','verte'][k]} ?`,good:cnt(x=>x.c===k),opts:num(cnt(x=>x.c===k))},{q:'Quel objet n\'était pas dans la scène ?',good:absent[0],opts:shuf([absent[0],...shuf(pres).slice(0,3)]).map(v=>({v,t:cap(v)}))},{q:`Quel objet se trouvait dans le coin en haut à ${w?'droite':'gauche'} ?`,good:cor.s,opts:shuf([cor.s,...shuf([0,1,2,3,4,5,6,7,8].filter(x=>x!==cor.s)).slice(0,3)]).map(v=>({v,t:cap(v)}))}]).slice(0,strict?4:3);
  mcq(c,Q,strict?3:2);c.pq=13;const see=strict?8:9;c.rule=`Une scène de ${N} cases s'affiche pendant ${see} secondes. Observez tout, puis répondez de mémoire.`;c.startLabel='Montrer la scène';let show_=true,n=see;
  const base=c.ui;c.view=()=>show_?`<p class="lead">Observez bien. Encore ${n}…</p><div class="scene" style="grid-template-columns:repeat(${N/(strict?3:2)},1fr)">${cells.map(x=>`<div style="background:${cols[x.c][1]}">${sym(x.s)}</div>`).join('')}</div>`:base();
  c.tel=()=>show_?{key:'w',type:'info',q:'Regardez la télé !',s:'Retenez tout : objets, couleurs, nombres.'}:c.ask();const acts=c.acts;c.acts=()=>show_?'':acts();
  c.prep=()=>{c.go();c.hold=true;c.nobonus=true;c.draw();const t=()=>{if(c.dead)return;if(MO.innerHTML)return later(t,300);if(--n<=0){show_=false;c.hold=false;c.nobonus=false;return c.draw()}Snd.tock();c.draw();later(t,1000)};later(t,1000)}},

 /* le bon ordre : classer quatre éléments */
 ordre(c){const strict=level().strict,W=[];while(W.length<3){const x=draw(ORDERS,'orders');if(!W.includes(x))W.push(x)}let i=0,sel=null,seq='';const log=[],need=2;let mix;const set=()=>{do mix=shuf([0,1,2,3]);while(mix.every((x,k)=>x===k));c.answer=[0,1,2,3].map(p=>'ABCD'[mix.indexOf(p)]).join('')};set();
  c.pq=26;c.rule='Trois listes à remettre dans l\'ordre. Il en faut deux parfaites.';c.getHint=()=>`en premier, il y a « ${W[i][1][0]} ».`;c.timeout=()=>c.pick(RATE);
  const next=()=>{if(sel===null)return;const g=log.filter(Boolean).length;if(g>=need)return c.end(true);if(log.length-g>1)return c.end(false);i++;sel=null;seq='';set();c.left=c.time;c.hold=false;c.hint='';c.draw()};
  c.pick=v=>{if(sel!==null)return;sel=v;c.qn=1;c.hold=true;c.info=Tel.score(x=>x===c.answer);c.heros=Tel.heros;const g=v===c.answer;log.push(g);g?Snd.good():Snd.bad();if(g)Scene.cheer=1.2;c.draw();auto(c,next,4600)};
  c.tel=()=>sel!==null?{key:'r'+i,type:'info',q:'Le bon ordre : '+c.answer,s:W[i][1].join(', puis '),prive:c.info}:{key:'o'+i,type:'tri',second:'Quel ordre propose-t-on ?',q:W[i][0],s:'Touchez les éléments dans le bon ordre.',options:mix.map((x,k)=>({v:'ABCD'[k],l:'ABCD'[k],t:W[i][1][x]})),done:c.pick};
  c.view=()=>`<div class="pips">${W.map((_,k)=>`<i class="${log[k]===undefined?'':log[k]?'g':'k'}"></i>`).join('')}</div><p class="q">${W[i][0]}</p><div class="opts">${mix.map((x,k)=>{const L='ABCD'[k],p=sel!==null?c.answer.indexOf(L)+1:seq.indexOf(L)+1;return btn(`<b>${L}</b>${W[i][1][x]}${p?`<em class="rank">${p}</em>`:''}`,()=>{if(Tel.live()||seq.includes(L))return;seq+=L;if(seq.length===4)c.pick(seq);else c.draw()},sel===null?'':sel===c.answer?'good':'wrong',sel!==null?'disabled':'')}).join('')}</div>${sel===null?'':`<p class="ans">Le bon ordre : ${c.answer}${sel===c.answer?'':`. Vous aviez répondu ${esc(sel)}`}.</p>`+heros(c)}`;
  c.acts=()=>sel!==null?btn('Suite',next,'main'):Tel.live()?'':btn('Recommencer la liste',()=>{seq='';c.draw()},'quiet')},

 /* un seul indice : les indices identiques s'annulent */
 indice(c){const A=(c.T=team(1))[0],n=3,need=2;let i=0,ph=1,w=draw(CLUEWORDS,'clues'),clues=[],res=null,given='';const log=[];const strict=level().strict;c.time=strict?125:125;c.rule=`<span class="who">${esc(A)}</span> doit deviner trois mots. Tous les autres reçoivent le mot et écrivent un seul indice, en secret. Attention : les indices identiques s'annulent ! Il faut deux mots sur trois.`;
  c.getHint=()=>`le mot commence par « ${w[0]} » et compte ${w.length} lettres.`;c.timeout=()=>c.end(false,`Le mot était ${w}.`);
  const next=()=>{if(res===null)return;const g=log.filter(Boolean).length;if(g>=need)return c.end(true);if(log.length-g>n-need)return c.end(false);i++;ph=1;w=draw(CLUEWORDS,'clues');clues=[];res=null;c.hold=false;c.hint='';c.draw()};
  const collect=a=>{const l=Object.entries(a).map(([q,v])=>({q,v:String(v).trim(),k:norm(v)}));l.forEach(x=>{const W=norm(w);x.x=!x.k||x.k.includes(' ')||near(x.k,W)||x.k.includes(W)||(W.includes(x.k)&&x.k.length>3)||l.some(y=>y!==x&&near(y.k,x.k))});clues=l;ph=2;c.hold=false;c.draw()};
  c.guess=v=>{const g=written(v,w,1);res=g;given=v;log.push(g);c.hold=true;if(g){credit(A);clues.filter(x=>!x.x).forEach(x=>credit(x.q))}g?(Snd.good(),Scene.cheer=1.4):Snd.bad();c.draw();auto(c,next,4200)};
  c.tel=()=>res!==null?{key:'r'+i,type:'info',q:`Le mot était ${w}`,s:res?`Bien joué, ${A} !`:'Raté cette fois.'}:ph===1?{key:'i'+i,type:'texte',direct:1,q:`Un seul mot pour faire deviner : ${w}`,s:`Ni le mot, ni un mot de la même famille. Si un autre écrit pareil, les deux indices disparaissent.`,pour:others(A),sinon:'Le groupe vous prépare des indices. Patience !',done:(_,a)=>collect(a)}:{key:'g'+i,type:'texte',q:'Quel est le mot ?',s:clues.filter(x=>!x.x).map(x=>x.v).join(', ')||'Aucun indice n\'a survécu… Tentez votre chance !',pour:[A],sinon:`${A} réfléchit. Pas un mot !`,direct:1,done:(_,a)=>c.guess(Object.values(a)[0])};
  c.view=()=>`<div class="pips">${[0,1,2].map(k=>`<i class="${log[k]===undefined?'':log[k]?'g':'k'}"></i>`).join('')}</div>${ph===1?`<p class="q">Le groupe écrit ses indices pour <span class="who">${esc(A)}</span>.</p><p class="lead">Un seul mot chacun. Les doublons disparaîtront.</p>`:`<p class="q">${res===null?`À <span class="who">${esc(A)}</span> de deviner !`:res?'Trouvé !':`Raté : « ${esc(given)} »`}</p><div class="names">${clues.map(x=>`<span class="say ${x.x?'dead':''}">${x.x&&res===null?'indice annulé':esc(x.v)} <small>${esc(x.q)}</small></span>`).join('')}</div>${res===null?'':`<p class="ans">Le mot était ${w}.</p>`}`}`;
  c.acts=()=>res===null?'':btn('Suite',next,'main')},

 /* dans la tête de… : une personne répond en secret, le groupe devine */
 tete(c){const strict=level().strict,A=(c.T=team(1))[0],n=strict?4:3,need=strict?3:2,W=[];while(W.length<n){const x=draw(MIND,'mind');if(!W.includes(x))W.push(x)}const f=s=>s.replaceAll('{A}',A);
  mcq(c,W.map(([q,o])=>({q:f(q),opts:o.map(t=>({v:t,t})),good:null,pour:others(A),sinon:'Le groupe essaie de vous deviner.'})),need);let ans=null;const ask=c.ask,ui=c.ui,ac=c.acts;
  c.pq=16;c.timeout=()=>{if(ans===null){ans=pick(W[c.i][1]);c.items[c.i].good=ans;c.hold=false;c.left=c.time;c.draw()}else c.pick(RATE)};c.rule=`Connaissez-vous vraiment <span class="who">${esc(A)}</span> ? ${esc(A)} répond en secret, puis le groupe doit deviner sa réponse. ${need} sur ${n} pour réussir.`;c.onNext=()=>{ans=null};
  c.tel=()=>ans===null?{key:'s'+c.i,type:'choix',direct:1,q:'Répondez pour vous : '+f(W[c.i][0]),s:'Soyez sincère, le groupe va essayer de deviner.',pour:[A],sinon:`${A} répond d'abord en secret.`,options:W[c.i][1].map(t=>({v:t,t})),done:(_,a)=>{ans=Object.values(a)[0];c.items[c.i].good=ans;c.hold=false;c.left=c.time;c.draw()}}:ask();
  c.view=()=>ans===null?`<div class="pips">${W.map((_,k)=>`<i class="${c.log[k]===undefined?'':c.log[k]?'g':'k'}"></i>`).join('')}</div><p class="q">${esc(f(W[c.i][0]))}</p><p class="lead"><span class="who">${esc(A)}</span> répond en secret sur son téléphone…</p>`:ui();c.acts=()=>ans===null?'':ac();c.nobonus=true},

 /* le dessin : une personne dessine sur son téléphone, les autres écrivent */
 dessin(c){const strict=level().strict,A=(c.T=team(1))[0],n=strict?3:2;let f=0,w=draw(DRAWWORDS,'draws'),S=[];c.time=strict?95:90;c.feed=[];c.rule=`<span class="who">${esc(A)}</span> dessine avec le doigt sur son téléphone, sans lettres ni chiffres. Le dessin apparaît à la télé et les autres écrivent leurs réponses. Il faut trouver ${n} mots.`;c.getHint=()=>`le mot commence par « ${w[0]} » et compte ${w.length} lettres.`;c.timeout=()=>c.end(false,`Le mot était ${w}.`);
  const nw=()=>{w=draw(DRAWWORDS,'draws');S=[];c.feed=[];c.hint=''};c.strokes=()=>S;
  const seg=(q,s)=>{q.lineCap=q.lineJoin='round';q.lineWidth=9;q.strokeStyle='#10131f';q.beginPath();s.forEach(([x,y],i)=>q[i?'lineTo':'moveTo'](x*4.6,y*3.2));if(s.length===1)q.lineTo(s[0][0]*4.6+.1,s[0][1]*3.2);q.stroke()};
  c.after=()=>{const q=$('#dz');if(q)S.forEach(s=>seg(q.getContext('2d'),s))};
  const on=v=>{v=String(v);if(v==='~!'){S=[];const q=$('#dz');q&&q.getContext('2d').clearRect(0,0,460,320)}else if(v[0]==='~'){const s=v.slice(1).split(';').map(p=>p.split(',').map(Number)).filter(p=>p.length===2&&p.every(z=>z>=0&&z<=100));if(s.length&&S.length<4000){S.push(s);const q=$('#dz');q&&seg(q.getContext('2d'),s)}}else if(v.startsWith('Passer')){c.left-=8;nw();c.draw()}};
  c.tel=()=>({key:'d'+f+w,type:'texte',multi:1,q:`Que dessine ${A} ?`,s:'Écrivez autant de propositions que vous voulez.',on:(q,v)=>{if(written(v,w,1)){credit(q);credit(A);f++;Snd.good();Scene.cheer=1.2;Scene.hot=[q];if(f===n)return c.end(true,`Le dernier mot, ${w}, a été trouvé par ${q}.`);nw();return c.draw()}c.feed.unshift([q,v]);c.draw()},prive:{[A]:{type:'dessin',q:`Dessinez : ${w}`,s:'Pas de lettres, pas de chiffres.',b:['Passer (8 s)'],on}}});
  c.view=()=>`<div class="split" style="grid-template-columns:auto 1fr"><canvas id="dz" width="460" height="320"></canvas><div style="display:grid;gap:.8rem;align-content:start"><div class="pips">${Array.from({length:n},(_,i)=>`<i class="${i<f?'g':''}"></i>`).join('')}</div><p class="q">Que dessine <span class="who">${esc(A)}</span> ?</p>${feed(c)}</div></div>`;c.acts=()=>''},

 /* le code en morceaux : chacun a un nombre, personne ne parle */
 fragments(c){const strict=level().strict,P=shuf(Tel.here()).slice(0,8),v=P.map(()=>1+Math.floor(rnd(strict?14:9))),D=strict?Math.floor(rnd(P.length)):-1,sum=v.reduce((a,b)=>a+b,0)*(D>=0?2:1);let on=true;c.answer=String(sum);c.time=strict?70:80;
  c.rule=`Chaque téléphone cache un nombre. Sans parler et sans montrer son écran, trouvez ensemble le total.${D>=0?' Quelqu\'un détient aussi une consigne spéciale.':''} Gestes, mimes et grimaces autorisés !`;c.nobonus=true;
  c.submit=x=>+x===sum?c.end(true,`Le total était bien ${sum}.`):c.end(false,`Vous avez répondu ${x}. Le total était ${sum} : ${v.join(' + ')}${D>=0?', le tout multiplié par 2':''}.`);c.timeout=()=>c.end(false,`Le total était ${sum}.`);
  c.tel=()=>({key:'f',type:'texte',num:1,second:'Quel total propose-t-on ?',q:'Quel est le total ?',s:'Silence absolu ! Le nombre le plus donné sera vérifié.',done:x=>c.submit(String(x).replace(/\D/g,'')),secret:Object.fromEntries(P.map((n,i)=>[n,`${v[i]}${i===D?', et doublez le total de tout le monde':''}`]))});
  c.view=()=>`<p class="q">Silence ! Chacun transmet son nombre avec les mains.</p><div class="names">${P.map(n=>`<span class="say">${esc(n)} : ?</span>`).join('')}</div>`;c.acts=()=>''}
};

/* ===== VARIÉTÉ =====
   Deux épreuves de la même famille ne se suivent pas, et un seul quiz classique par partie. */
const FAMILY={quiz:'culture',vrai:'culture',estim:'culture',ordre:'culture',liste:'culture',d_quiz:'culture',d_vf:'culture',d_estim:'culture',riddle:'mot',rebus:'mot',zoom:'mot',anagram:'mot',d_vite:'mot',code:'nombre',calc:'nombre',fragments:'nombre',bombe:'nombre',memo:'mémoire',temoin:'mémoire',intrus:'mémoire',mime:'deviner',taboo:'deviner',dessin:'deviner',indice:'deviner',dossier:'perso',mytho:'perso',auteur:'perso',tete:'perso'};
const QUIZ_MAX=1;
const fits=l=>{let a=l.filter(k=>k!=='quiz'||(G.quizN||0)<QUIZ_MAX);if(!a.length)a=l;const b=a.filter(k=>!FAMILY[k]||FAMILY[k]!==G.fam);return b.length?b:a};
/* parmi les épreuves possibles, la moins jouée passe d'abord */
const least=l=>fits([...new Set(l)]).map(k=>[k,(G.kinds[k]||0)+Math.random()*.9-(l.filter(x=>x===k).length-1)*.5]).sort((a,b)=>a[1]-b[1])[0][0];
function track(o){if(!G.on)return;G.kinds[o.kind]=(G.kinds[o.kind]||0)+1;G.fam=FAMILY[o.kind]||'';if(o.kind==='quiz'&&!o.qs)G.quizN=(G.quizN||0)+1}
/* calendrier tiré au sort : une fourchette d'étapes par rendez-vous, jamais deux le même jour */
const DATES={2:{t:[[1,1]],e:[],p:[[0,1]]},4:{t:[[1,3]],e:[[1,3]],p:[[1,3]]},6:{t:[[1,4]],e:[[2,5]],p:[[1,4]]},10:{t:[[2,5],[6,9]],e:[[1,4],[5,9]],p:[[1,3],[5,8]]},16:{t:[[2,5],[6,10],[11,15]],e:[[1,4],[5,8],[9,11],[12,15]],p:[[1,4],[6,9],[11,14]]}};
function calendar(n){const D=DATES[n]||DATES[6],used=[],put=([a,b])=>{const l=Array.from({length:b-a+1},(_,i)=>a+i).filter(x=>!used.includes(x));const x=l.length?pick(l):a;used.push(x);return x};return{tributes:D.t.map(put).sort((a,b)=>a-b),expertAt:D.e.map(put).sort((a,b)=>a-b),perso:D.p.map(put).sort((a,b)=>a-b)}}
/* l'épreuve du chef tombe n'importe quand pendant son mandat */
function soloDate(){const a=G.step+1,b=Math.min(G.total-1,G.mandat-1);if(a>b)return null;const l=Array.from({length:b-a+1},(_,i)=>a+i),f=l.filter(x=>!(G.tributes||[]).includes(x)&&!(G.expertAt||[]).includes(x));return pick(f.length?f:l)}
