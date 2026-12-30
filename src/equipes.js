/* ===== DEUX ÉQUIPES =====
   Chaque équipe a ses cœurs, son chef, ses bonus et sa route. L'équipe qui joue est copiée dans G (play),
   puis rangée (stow) : toutes les règles du mode normal s'appliquent donc à elle sans changement.
   stage() met sur scène d'autres personnes : tout le monde pour un duel, les saboteurs pour un vote. */
const DUO={court:{n:8,txt:'20 à 30 min'},normal:{n:15,txt:'35 min à 1 h'},long:{n:22,txt:'45 min à 1 h 30'}};
const DUO_MIN=6,SAB_MAX=2,PRONOS=2,TEAM_COL=['#ffa62b','#4fd0ff'];
const TEAM_NAMES=[['Castors','Flamants'],['Cornichons','Radis'],['Mouflons','Loutres'],['Boulons','Ressorts'],['Hamsters','Homards']];
const TF=['names','caught','hearts','tokens','frag','tributes','events','expertAt','experts','chef','chefs','mandat','solo','curse','mission','mods','next','step','log','lastSolo','red','perso'];
/* sabotages : ils touchent la prochaine étape de l'équipe visée */
const SABOTAGE={
 slow:['Chrono saboté','Leur prochaine épreuve dure un tiers de temps en moins.','Votre prochaine épreuve durera un tiers de temps en moins.'],
 only:['Bouches cousues','Deux personnes seulement auront le droit de répondre.',''],
 risk:['Route barrée','Il ne leur reste que des chemins risqués.','Il ne vous reste que des chemins risqués.'],
 dark:['Panne de courant','Leur écran sera noir, avec une seule lampe torche.','Votre écran restera noir pendant la prochaine épreuve.'],
 flip:['Télé à l\'envers','Leur prochaine épreuve s\'affiche la tête en bas.','Votre prochaine épreuve s\'affichera la tête en bas. Attention aux nuques.'],
 nuee:['Nuée de parasites','Des envahisseurs se promènent devant leur écran.','Des envahisseurs vont se promener devant votre écran.'],
 muet:['Vœu de silence','Ils n\'ont plus le droit de parler, et c\'est vous qui surveillez.','Interdit de parler pendant la prochaine épreuve. L\'autre équipe vous surveille : chaque mot dénoncé coûte 5 secondes.'],
 prix:['Double peine','S\'ils ratent leur prochaine épreuve, ils perdent un cœur de plus.','Si vous ratez la prochaine épreuve, vous perdez un cœur de plus.'],
 impose:['Épreuve imposée','Peu importe leur chemin : ils tombent sur un casse-tête.','Peu importe votre chemin, un casse-tête vous attend au bout.'],
 vol:['Pickpocket','Vous leur volez leur bonus, ou leurs éclats.','']};
/* on ne propose un vol que s'il y a quelque chose à voler, et on évite de resservir le même coup */
function coups(i){const D=G.duo,t=D.teams[i],vu=(D.vus=D.vus||[[],[]])[i],l=Object.keys(SABOTAGE).filter(k=>(k!=='vol'||t.tokens||t.frag)&&(k!=='muet'||phones(1-i).length>1));let r=l.filter(k=>!vu.includes(k));if(r.length<3){D.vus[i]=[];r=l}return shuf(r).slice(0,3)}
function voler(j){const D=G.duo,o=D.teams[j],b=G.tokens>0,n=b?1:G.frag||0;if(b)G.tokens--;else G.frag=0;if(!o.out){if(b)o.tokens=Math.min(level().cap,(o.tokens||0)+1);else o.frag=Math.min(SHARDS-1,(o.frag||0)+n)}return`${Les(j)} viennent de vous voler ${b?'un bonus':n>1?n+' éclats':'un éclat'}. Vérifiez vos poches.`}
/* effets visibles à l'écran, seulement pendant l'épreuve sabotée */
let nuT=0,flT=0;
function sabUI(){const M=G&&G.on&&G.mods||{},on=!!(C&&C.running&&C.live&&!C.over),now=Date.now();document.body.classList.toggle('flip',on&&(!!M.flip||flT>now));const z=$('#nuee'),v=on&&(M.nuee||nuT>now);if(!v){z&&z.remove();return}if(z)return;const q=document.createElement('canvas');q.width=q.height=150;drawMini(q.getContext('2d'),G.inv,150);const u=q.toDataURL(),ds=intrusDessin(4),e=document.createElement('div');e.id='nuee';e.innerHTML=Array.from({length:8},(_,i)=>`<i style="background-image:url(${i%2&&ds.length?ds[(i>>1)%ds.length]:u});top:${8+i*10.5}%;--d:${(7+rnd(6)).toFixed(1)}s;animation-delay:-${rnd(12).toFixed(1)}s;${i%2?'animation-direction:reverse;':''}"></i>`).join('');document.body.append(e)}
const duo=()=>G&&G.duo,tv_=i=>i===G.duo.cur?G:G.duo.teams[i],les=i=>`<span class="eq${i}">les ${G.duo.teams[i].name}</span>`,Les=i=>`<span class="eq${i}">Les ${G.duo.teams[i].name}</span>`;
const roster=()=>duo()?[0,1].flatMap(i=>tv_(i).names):G.names;
const teamOf=n=>[0,1].find(i=>tv_(i).names.includes(n));
const phones=i=>Tel.players.filter(p=>p.la&&!(C&&C.banc===p.name)&&tv_(i).names.includes(p.name)).map(p=>p.name);

function stow(){const D=G.duo;if(D.cur!=null)TF.forEach(k=>D.teams[D.cur][k]=G[k]);D.cur=null}
function play(i){stow();G.duo.cur=i;TF.forEach(k=>G[k]=G.duo.teams[i][k]);syncPeople();hud()}
function stage(names,chef){stow();G.names=[...names];G.caught=[];G.chef=chef||null;G.curse=G.mission=null;G.mods={};syncPeople();hud();curseUI();darkUI()}
const everyone=()=>{stow();stage(roster(),G.duo.teams[G.duo.round%2].chef||G.duo.teams[0].chef)};
/* arrivées et départs en cours de partie */
function addGuest(n){if(duo()){const i=tv_(0).names.length<=tv_(1).names.length?0:1;tv_(i).names.push(n);if(G.duo.cur==null&&!G.names.includes(n))G.names.push(n)}else G.names.push(n)}
function dropGuest(n){if(duo())for(const i of[0,1]){const t=tv_(i);t.names=t.names.filter(x=>x!==n);t.caught=t.caught.filter(x=>x!==n);if(t.chef===n)t.chef=null}G.names=G.names.filter(x=>x!==n);G.caught=G.caught.filter(x=>x!==n)}
const canDrop=n=>duo()?tv_(teamOf(n)).names.length>3:G.names.length>RULES.min;

/* ---- composition des équipes ---- */
function newDuo(){const nm=pick(TEAM_NAMES),n=DUO[conf.len].n;G.duo={teams:[0,1].map(i=>({...Object.fromEntries(TF.map(k=>[k,Array.isArray(G[k])?[...G[k]]:G[k]])),names:[],caught:[],chefs:[],experts:[],log:[],mods:{},...programme(conf.len),name:nm[i],col:TEAM_COL[i],sab:0,prono:0,out:false})),cur:null,round:0,first:Math.random()<.5?0:1,dueled:-1,msg:'',plan:[...PLAN[conf.len]],mises:mises([...PLAN[conf.len]].filter(x=>x==='C').length),faits:[],galAt:pick([1,2])};mixTeams()}
/* les experts et les chefs s'affrontent en manche commune : un tour d'équipe se résume à un chemin et une épreuve */
function programme(){return{tributes:[],perso:[],events:[],expertAt:[],soloAt:null}}
function mixTeams(){const l=shuf(roster().length?roster():G.names),h=Math.ceil(l.length/2);G.duo.teams[0].names=l.slice(0,h);G.duo.teams[1].names=l.slice(h);G.names=l}
function formTeams(){const D=G.duo,T=D.teams;G.phase='roulette';Scene.side=0;Scene.wideTo=0;Scene.showPeople=1;syncPeople();hud();const ok=T.every(t=>t.names.length>2);
 show(`<div class="panel"><div class="head"><h2>Deux équipes de survivants</h2></div><div class="body"><p class="lead">Touchez un prénom pour le changer d'équipe.</p><div class="camps">${T.map((t,i)=>`<div class="camp c${i}"><h2>Les ${t.name}</h2><div class="names">${t.names.map(n=>btn(esc(n),()=>{t.names=t.names.filter(x=>x!==n);T[1-i].names.push(n);formTeams()})).join('')}</div></div>`).join('')}</div></div><div class="foot">${btn('Équipes prêtes',roulette,'main',ok?'':'disabled')}${btn('Mélanger',()=>{mixTeams();Snd.note(3);formTeams()})}${ok?'':'<span>Il faut au moins 3 personnes par équipe.</span>'}</div></div>`,1)}

/* ---- déroulé : chacun son tour, puis un duel ---- */
function duoHub(){const D=duo();if(!D||D.fin)return false;D.side=null;
 if(D.cur!=null){if(G.hearts<=0){fallen(D.cur);return true}if(G.step<=D.round)return false;
  if(G.curse&&G.step>=G.curse.end){curseEnd();return true}if(G.mission&&!G.names.includes(G.mission.who))G.mission=null;if(G.mission&&G.step>=G.mission.end){missionEnd();return true}stow()}
 G.phase='duo';const T=D.teams,k=T.findIndex(t=>!t.out&&t.hearts<=0);if(k>=0){fallen(k);return true}if(T[0].out&&T[1].out){everyone();finish(false);return true}
 if(!D.cap){capitaines();return true}
 for(;;){if(D.round>=G.total){finale();return true}const P=D.plan[D.round]||'C';
  if(P==='S'){const i=[D.first,1-D.first].find(i=>!T[i].out&&T[i].step<=D.round);if(i!=null){handoff(i);return true}}
  else if(D.dueled!==D.round){P==='T'?tourneeDuo():duel();return true}
  D.round++;if(P==='S')D.first=1-D.first}}
/* avant le tour d'une équipe, l'autre peut la saboter ; une équipe de fantômes sabote à chaque fois */
function handoff(i){const D=G.duo,j=1-i,o=D.teams[j];if(!o.out&&!o.sab)return turn(i,null);stage(o.names,o.chef);save();G.phase='duo';Snd.siren();
 const l=coups(i),use=k=>{const ok=k in SABOTAGE;if(ok&&!o.out)o.sab--;turn(i,ok?k:null)},opts=[...l.map(k=>({v:k,t:SABOTAGE[k][0]})),...(o.out?[]:[{v:'non',t:'Garder le sabotage pour plus tard'}])];
 show(`<div class="panel"><div class="head"><h2>${o.out?'Les fantômes complotent':'Sabotage !'}</h2></div><div class="body"><p class="q">${Les(j)} préparent un mauvais coup contre ${les(i)}.</p><div class="sabs">${l.map(k=>`<p><b>${SABOTAGE[k][0]}</b>${SABOTAGE[k][1]}</p>`).join('')}</div><div id="tl"></div></div><div class="foot" id="tf"></div></div>`,1);
 Tel.ask({key:'sab'+(++uid),type:'choix',egal:1,q:`Quel sabotage contre les ${D.teams[i].name} ?`,s:o.out?'Votre équipe est tombée, mais vous pouvez encore leur gâcher la vie.':'La majorité décide.',options:opts,done:use});Tel.draw()}
function turn(i,k){const D=G.duo,j=1-i,m=D.msg;D.msg='';play(i);G.phase='duo';let vol='';if(k){(D.vus=D.vus||[[],[]])[i].push(k);k==='only'?G.mods.only=team(2):k==='vol'?vol=voler(j):G.mods[k]=1}hud();save();Snd.jingle();if(k){Snd.boom();Scene.shake=.7}Scene.cheer=1;
 show(`<div class="panel"><div class="head"><h2>Au tour des ${D.teams[i].name}</h2></div><div class="body">${k?`<p class="word">${SABOTAGE[k][0]}</p><p class="q">${k==='vol'?vol:k==='only'?`Seules ces deux personnes pourront répondre : ${(G.mods.only||[]).map(n=>`<span class="who">${esc(n)}</span>`).join(' et ')}.`:SABOTAGE[k][2]}</p>`:`<p class="q">Étape ${G.step+1} sur ${G.total}. ${G.hearts>1?`Il vous reste ${G.hearts} cœurs.`:'C\'est votre dernier cœur !'}</p>`}${m?`<p class="lead">${m}</p>`:''}<p class="lead">${D.teams[j].out?`${Les(j)} vous hantent. Bon courage.`:`${Les(j)}, vous jouez aussi : les mêmes questions arrivent sur vos téléphones, et il y a un éclat à voler.`}</p></div><div class="foot">${btn('En route',hub,'main')}</div></div>`,1)}
function fallen(i){const D=G.duo,t=D.teams[i];stow();t.out=true;t.caught=[];t.curse=t.mission=null;D.msg='';stage(t.names,t.chef);G.phase='duo';save();Scene.bad();Snd.boom();const last=D.teams[1-i].out;
 show(`<div class="panel"><div class="body"><h1 class="verdict" style="color:var(--ko)">Équipe éliminée</h1><p class="q">${Les(i)} n'ont plus de cœurs.</p><p class="lead">${last?'Il ne reste plus personne pour défendre la Terre.':`Ils deviennent des fantômes au service de l'envahisseur. Leur but : que ${les(1-i)} tombent aussi. Un sabotage avant chaque étape, et un bouton pour hanter les épreuves.`}</p>${GHOST}</div><div class="foot">${btn(last?'Voir la fin':'Hanter la partie',hub,'main')}</div></div>`,1)}

/* ---- ce que voient et font les téléphones de l'équipe qui ne joue pas ---- */
function duoSide(n){const D=G.duo,i=teamOf(n);if(i==null)return{t:'info',q:'Regardez la télé !'};const s=D.side;if(s&&s.i===i&&s.t==='miroir')return miroir(n,s);if(s&&s.i===i)return{k:s.k,t:s.t,q:s.q,s:s.s,o:s.o,b:s.b,feu:s.feu};
 return D.teams[i].out?{t:'info',q:'Vous êtes un fantôme',s:'Votre bouton pour hanter apparaît pendant les épreuves.'}:{t:'info',q:`Au tour des ${D.teams[1-i].name}`,s:'Regardez la télé. Vous rejouez juste après.'}}
function duoRecv(n,r){const s=G.duo.side,i=teamOf(n);if(s&&s.i===i&&s.t==='miroir')return miroirRecv(n,s,r);if(!s||s.i!==i||r.k!==s.k||MO.innerHTML||!C||C.over)return;
 if(s.t==='choix'){if(C.running&&(C.qn||C.left<C.time*.5)||!['1','0'].includes(String(r.v)))return;s.votes[n]=String(r.v)}
 else if(s.muet){if(!C.running||C.hold||C.paused||s.used>3)return;const t=performance.now();s.qui=s.qui.filter(x=>x[0]!==n&&t-x[1]<6000);s.qui.push([n,t]);if(s.qui.length>=Math.max(1,Math.ceil(phones(i).length/2))){s.qui=[];s.used++;haunt('Ils ont parlé !')}}
 else if(C.running&&!C.hold&&!C.paused&&s.used<2){s.n++;const need=12*Math.max(1,phones(i).length)*(s.used+1);const g=$('#haunt i');if(g)g.style.width=Math.min(100,s.n/need*100)+'%';if(s.n>=need){s.n=0;s.used++;haunt('',s.used>1)}}}
const GHOST='<svg class="gh" viewBox="0 0 100 110" aria-hidden="true"><path d="M10 104V48C10 22 28 6 50 6s40 16 40 42v56l-13-12-13 12-14-12-14 12-13-12z" fill="#eafcff" stroke="var(--ink)" stroke-width="6" stroke-linejoin="round"/><ellipse cx="36" cy="46" rx="7" ry="11" fill="var(--ink)"/><ellipse cx="64" cy="46" rx="7" ry="11" fill="var(--ink)"/><ellipse cx="50" cy="70" rx="9" ry="12" fill="var(--ink)"/></svg>';
function haunt(mot,fort){Snd.tone(520,1.1,{to:90,type:'sawtooth',v:.16});Scene.shake=1;if(!C.nochrono)C.left=Math.max(4,C.left-5);if(fort){if(Math.random()<.5)flT=Date.now()+9000;else nuT=Date.now()+12000;sabUI();setTimeout(sabUI,9200);setTimeout(sabUI,12200)}const e=document.createElement('div');e.className='spook';e.innerHTML=GHOST+`<b>${mot?mot+' ':''}${C.nochrono?'':'- 5 s'}</b>`;document.body.append(e);setTimeout(()=>e.remove(),2600)}
/* appelé au lancement de chaque épreuve */
function duoOpen(o){const D=duo();$('#haunt')?.remove();if(!D||D.cur==null||o.duel){if(D)D.side=null;return}const j=1-D.cur,a=D.teams[D.cur].name;D.side=null;if(!phones(j).length)return;
 if(D.teams[j].out){D.side={i:j,k:'gh'+uid,t:'carte',feu:1,q:`Hantez les ${a} !`,s:'Tapez tous ensemble : jauge pleine, ils perdent 5 secondes. La deuxième fois, leur écran se dérègle.',b:['Hanter !'],n:0,used:0};const e=document.createElement('div');e.id='haunt';e.innerHTML='<span>Hantise</span><div><i></i></div>';document.body.append(e)}
 else if(G.mods&&G.mods.muet&&!o.boss&&!o.solo&&!o.swap&&o.kind!=='rescue')D.side={i:j,k:'mu'+uid,t:'carte',feu:1,muet:1,q:`Silence imposé aux ${a} !`,s:'Quelqu\'un parle ? Dénoncez-le : si la moitié de votre équipe appuie en même temps, ils perdent 5 secondes.',b:['Ils ont parlé !'],qui:[],used:0};
 else if(!o.boss&&!o.solo&&!o.swap&&MIROIR.includes(o.kind))D.side={i:j,k:'mi'+uid,t:'miroir',rep:{}};
 else if(!o.boss&&!o.solo&&!o.swap&&!['dilemma','rescue'].includes(o.kind))D.side={i:j,k:'pr'+uid,t:'choix',q:`Les ${a} vont-ils réussir ?`,s:`Pariez vite, avant la moitié du premier chrono. ${PRONOS} bons pronostics d'équipe donnent un sabotage.`,o:[{v:'1',t:'Oui, ils vont y arriver'},{v:'0',t:'Non, ils vont se rater'}],votes:{}}}
function duoClose(ok){const D=duo();$('#haunt')?.remove();if(!D||!D.side)return;const s=D.side;D.side=null;if(s.t==='miroir')return miroirFin(s,ok);if(s.t!=='choix')return;const v=Object.values(s.votes),y=v.filter(x=>x==='1').length,no=v.length-y;if(!v.length)return;const t=D.teams[s.i];
 if(y===no){D.msg=`Pronostic : votre équipe s'est partagée en deux, il ne compte pas.`;return}
 if((y>no)!==!!ok){D.msg='Pronostic raté.';return}
 for(const n in s.votes)if((s.votes[n]==='1')===!!ok)credit(n);if(++t.prono>=PRONOS){t.prono=0;const f=t.sab<SAB_MAX;if(f)t.sab++;D.msg=f?`Encore un pronostic juste : ${Les(s.i)} gagnent un sabotage.`:'Pronostic juste, mais la réserve de sabotages est pleine.'}else D.msg=`Pronostic juste ! Encore un et ${les(s.i)} gagnent un sabotage.`}

/* ---- duels ---- */
const board=(c,f=x=>x)=>`<div class="board">${[0,1].map(i=>`<div class="camp c${i}"><h2>${G.duo.teams[i].name}</h2><b>${f(c.pts[i],i)}</b></div>`).join('')}</div>`;
const winner=p=>p[0]===p[1]?-1:p[0]>p[1]?0:1;
/* questions notées sur la part de bonnes réponses : une équipe plus nombreuse n'est pas avantagée */
function percent(c,items,secs){c.pts=[0,0];let i=0,res=null,vu='';c.nobonus=true;c.time=secs;const N=items.length,part=(it,l,a)=>{const v=l.filter(n=>n in a).map(n=>a[n]);return l.length?it.note?it.note(v,l.length):Math.round(v.filter(x=>x===it.good).length/l.length*100):0};
 const settle=a=>{if(res)return;const it=items[i];res=[0,1].map(t=>it.poids?it.poids(t,a):part(it,phones(t),a));c.info=it.note?null:Tel.score(x=>x===it.good);c.pts=c.pts.map((x,t)=>x+res[t]);vu=it.apres?it.apres(a):'';c.hold=true;Snd.good();c.draw();auto(c,next,4400)},next=()=>{if(!res)return;if(++i===N){c.win=winner(c.pts);return c.end(true,`${c.pts[0]} points à ${c.pts[1]}.${c.mot?c.mot():''}`)}res=null;Scene.hot=null;c.left=c.time;c.hold=false;c.draw()};
 const rep=it=>it.rep||(it.note?'':it.opts.find(o=>o.v===it.good).t);
 c.timeout=()=>settle({...Tel.ans});c.tel=()=>{const it=items[i];return res?{key:'r'+i,type:'info',q:it.note?`${res[0]} % contre ${res[1]} %`:'Réponse : '+rep(it),s:'Regardez la télé.',prive:c.info||undefined}:{key:'q'+i,type:it.libre?'texte':it.tri?'tri':'choix',direct:1,sansSoi:it.soi,q:it.q,s:it.tri?'Touchez les éléments dans le bon ordre.':it.libre?'Un mot ou deux, le plus évident possible.':it.soi?'Vote secret. On ne vote pas pour soi.':undefined,options:it.opts,done:(_,a)=>settle(a)}};
 c.view=()=>{const it=items[i];c.answer=it.tri||it.note?it.good:it.opts.findIndex(o=>o.v===it.good);return`${board(c,(x,t)=>res?`${x} <small>+ ${res[t]}</small>`:x)}<p class="q">${esc(it.q)}</p>${it.html&&!res?it.html:''}${it.nu?'':`<div class="opts ${it.opts.length<3?'duo':''}">${it.opts.map((o,k)=>`<button disabled class="${!res||it.tri?'':o.v===it.good?'good':''}" style="opacity:1"><b>${'ABCD'[k]}</b>${esc(o.t)}</button>`).join('')}</div>`}${res?`${vu}${it.rep?`<p class="ans" style="font-size:1.5rem">${esc(it.rep[0].toUpperCase()+it.rep.slice(1))}</p>`:''}`:''}`};c.acts=()=>res?btn(i<N-1?'Question suivante':'Voir le résultat',next,'main'):''}

const KIND3={
 d_quiz(c){const Q=[];while(Q.length<5){const q=quizQ(x=>x[0]>1);if(!Q.includes(q))Q.push(q)}c.rule='Cinq questions pour tout le monde. Chacun répond seul : c\'est la part de bonnes réponses de l\'équipe qui compte.';percent(c,Q.map(q=>({q:q[1],good:q[2],opts:shuf(q.slice(2)).map(t=>({v:t,t}))})),26)},
 d_vf(c){const Q=[];while(Q.length<6){const q=draw(TRUEFALSE,'vf');if(!Q.includes(q))Q.push(q)}c.rule='Six affirmations, chacun vote seul. C\'est la part de bonnes réponses de l\'équipe qui compte.';percent(c,Q.map(q=>({q:q[0],good:q[1],opts:[{v:true,t:'Vrai'},{v:false,t:'Faux'}]})),20)},
 d_estim(c){const Q=[];while(Q.length<3){const q=draw(ESTIM,'estim');if(!Q.includes(q))Q.push(q)}c.pts=[0,0];c.nobonus=true;c.time=42;c.rule='Trois nombres à deviner. On retient la réponse du milieu de chaque équipe, et la plus proche marque le point.';let i=0,r=null;const mid=l=>{l=l.map(Number).sort((a,b)=>a-b);return l.length?l[Math.floor((l.length-1)/2)]:null};
  const settle=a=>{if(r)return;const v=[0,1].map(t=>mid(phones(t).filter(n=>n in a).map(n=>a[n]))),d=v.map(x=>x==null?Infinity:Math.abs(x-Q[i][1]));r={v,w:d[0]===d[1]?-1:d[0]<d[1]?0:1};if(r.w>=0)c.pts[r.w]++;c.hold=true;Snd.good();c.draw();auto(c,next,5200)},next=()=>{if(!r)return;i++;if(i===3||Math.max(...c.pts)===2){c.win=winner(c.pts);return c.end(true,`${c.pts[0]} à ${c.pts[1]}.`)}r=null;c.left=c.time;c.hold=false;c.draw()};
  c.timeout=()=>settle({...Tel.ans});c.tel=()=>{const[q,val,u,mn,mx,,st]=Q[i];return r?{key:'r'+i,type:'info',q:`La réponse : ${nf(val)} ${u}`,s:r.w<0?'Égalité.':`Point pour les ${G.duo.teams[r.w].name}.`}:{key:'n'+i,type:'nombre',direct:1,q,min:mn,max:mx,pas:st,u,done:(_,a)=>settle(a)}};
  c.view=()=>`${board(c)}<p class="q">${Q[i][0]}</p>${r?`<p class="ans">${nf(Q[i][1])} ${Q[i][2]}</p><p class="hint">${[0,1].map(t=>`${G.duo.teams[t].name} : ${r.v[t]==null?'pas de réponse':nf(r.v[t])}`).join(', ')}.</p>`:''}`;c.acts=()=>r?btn('Suite',next,'main'):''},
 /* le premier qui écrit la bonne réponse marque pour son équipe */
 d_vite(c){const fin=c.o.final,need=fin?3:2,max=fin?9:5;c.pts=[0,0];if(fin&&c.o.adv!=null)c.pts[c.o.adv]=1;c.nobonus=true;c.time=48;c.rule=`Mots mélangés et rébus. La première personne qui écrit la bonne réponse marque un point pour son camp. Il en faut ${need}.${fin&&c.o.adv!=null?` ${Les(c.o.adv)} attaquent par surprise et partent avec un point d'avance.`:''}`;
  let i=0,it,r=null;const mk=()=>{if(i%2){const x=draw(REBUS,'rebus');it={h:`<p class="emo">${x[0]}</p>`,a:x[1],q:'Quel est ce rébus ?',ok:v=>written(v,x[1])}}else{const w=draw(WORDS,'words',x=>x[0]>1&&x[1].length<10)[1];let y;do y=shuf([...w]).join('');while(y===w);it={h:`<div class="tiles">${[...y].map(l=>`<b>${l}</b>`).join('')}</div>`,a:w,q:[...y].join(' '),ok:v=>bonMot(v,w)}}};mk();
  const got=(t,n)=>{if(r)return;r={t,n};if(t>=0){c.pts[t]++;if(n)credit(n);Snd.good();Scene.cheer=1.4;if(n)Scene.hot=[n]}else Snd.bad();c.hold=true;c.draw();auto(c,next,3600)},next=()=>{if(!r)return;i++;if(Math.max(...c.pts)>=need||i>=max){c.win=winner(c.pts);return c.end(true,`${c.pts[0]} à ${c.pts[1]}.`)}r=null;mk();Scene.hot=null;c.left=c.time;c.hold=false;c.draw()};
  c.timeout=()=>got(-1);c.tel=()=>r?{key:'r'+i,type:'info',q:it.a,s:r.n?`Trouvé par ${r.n} !`:'Personne n\'a trouvé.'}:{key:'v'+i,type:'texte',multi:1,q:it.q,s:'Vite ! La première bonne réponse marque.',on:(n,v)=>{if(it.ok(v))got(teamOf(n),n)}};
  c.view=()=>`${board(c,x=>`${x} / ${need}`)}${it.h}${r?`<p class="ans">${it.a}</p><p class="hint">${r.t<0?'Personne ne marque.':`${r.n?esc(r.n)+' marque':'Point'} pour les ${G.duo.teams[r.t].name} !`}</p>`:''}`;
  c.acts=()=>r?btn('Suite',next,'main'):''},
 /* tir à la corde : la force est la moyenne de l'équipe */
 d_corde(c){c.pts=[0,0];c.nobonus=true;c.time=26;c.rule='Tapez le plus vite possible sur votre téléphone pour tirer la corde. C\'est la moyenne de l\'équipe qui compte.';c.taps=[0,0];const LIM=22,size=[0,1].map(t=>Math.max(1,phones(t).length)),pos=()=>c.taps[1]/size[1]-c.taps[0]/size[0],fin=()=>{const p=pos();c.win=p===0?-1:p<0?0:1;c.end(true,p===0?'':'La corde a rendu son verdict.')};
  c.timeout=fin;c.tel=()=>({key:'c',type:'carte',feu:1,q:'Tirez !',s:'Tapez le plus vite possible.',b:['Tirer !'],on:n=>{const t=teamOf(n);if(t!=null&&!c.hold)c.taps[t]++}});c.onTick=()=>{const p=clamp(pos()/LIM,-1,1),e=$('#knot');if(e)e.style.left=50+p*42+'%';if(Math.abs(pos())>=LIM)fin()};
  c.view=()=>`<div class="tug"><b class="eq0">${G.duo.teams[0].name}</b><b class="eq1">${G.duo.teams[1].name}</b><div><i id="knot"></i></div></div><p class="q">Tirez, tirez, tirez !</p>`;c.acts=()=>''}
};

/* ---- la fin : alliance ou trahison ---- */
function finale(){const D=G.duo,T=D.teams,al=[0,1].filter(i=>!T[i].out);if(al.length===1){const i=al[0];play(i);D.fin=1;G.mods={};G.curse=G.mission=null;save();return bossIntro()}
 everyone();G.phase='duo';save();Snd.siren();Scene.talk=2;
 show(`<div class="panel"><div class="head"><h2>Alliance ou trahison ?</h2></div><div class="body"><p class="q">Deux équipes ont survécu. ${INVADERS[G.inv].one} vous attend.</p><div class="sabs"><p><b>Deux alliances</b>Vous l'affrontez ensemble et vous gagnez ensemble.</p><p><b>Une seule trahison</b>Les traîtres attaquent par surprise, avec un point d'avance dans le duel.</p><p><b>Deux trahisons</b>Duel à égalité. Dans les deux cas, les perdants finissent fantômes et les gagnants volent un cœur.</p></div><p class="lead">Parlez-vous, promettez, mentez. Le vote est secret.</p></div><div class="foot">${btn('Passer au vote',pact,'main')}</div></div>`,1)}
function pact(){const D=G.duo,T=D.teams;plain('Vote secret','<p class="q">Alliance ou trahison ? Chaque équipe suit sa majorité. En cas d\'égalité, elle reste loyale.</p><div id="tl"></div>','<span class="row" id="tf"></span>');
  Tel.ask({key:'pa'+(++uid),type:'choix',direct:1,q:'Que faites-vous de l\'autre équipe ?',s:'Personne ne verra votre vote. Votre équipe suit sa majorité.',options:[{v:'a',t:'Alliance : on se bat ensemble'},{v:'t',t:'Trahison : on les attaque'}],done:(_,a)=>reveal([0,1].map(i=>{const l=T[i].names.filter(n=>n in a);return l.filter(n=>a[n]==='t').length>l.length/2}))});Tel.draw()}
function reveal(v){const D=G.duo,T=D.teams;let n=0;Snd.level=0;const card=(i,on)=>`<div class="camp c${i}"><h2>Les ${T[i].name}</h2><b class="pv">${on?(v[i]?'Trahison !':'Alliance'):'…'}</b></div>`;
 const d=()=>{const all=n>1,both=v[0]&&v[1],one=v[0]!==v[1],tr=v[0]?0:1;show(`<div class="panel"><div class="head"><h2>Le verdict</h2></div><div class="body"><div class="board">${card(0,n>0)}${card(1,all)}</div>${all?`<p class="q">${both?'Tout le monde a trahi tout le monde. Magnifique.':one?`${Les(tr)} attaquent par surprise !`:'Vous avez tenu parole. L\'envahisseur n\'avait pas prévu ça.'}</p>`:''}</div><div class="foot">${all?btn(both||one?'Que le duel commence':'Au combat, ensemble',()=>both||one?duel({final:1,adv:one?tr:null}):ally(),'main'):''}</div></div>`,1);if(n<2)later(()=>{n++;v[n-1]?(Snd.boom(),Scene.shake=1,Scene.talk=2):Snd.good();d()},1700)};d()}
function ally(){const D=G.duo,T=D.teams;stow();D.ally=1;D.fin=1;G.hearts=Math.max(T[0].hearts,T[1].hearts);G.tokens=Math.max(T[0].tokens,T[1].tokens);G.frag=0;G.log=[];stage(roster(),T[0].chef);G.step=G.total;Scene.confetti();save();bossIntro()}
function duelFinal(w,adv){const D=G.duo,T=D.teams;if(w<0){if(D.lastDuel!=='d_corde')return duel({final:1,adv,kind:'d_corde'});w=Math.random()<.5?0:1}const l=1-w;T[l].out=true;T[l].caught=[];T[w].hearts=Math.min(maxH(),T[w].hearts+1);G.phase='duo';D.round=G.total;save();hud();Snd.boom();Scene.shake=1;
 show(`<div class="panel"><div class="body"><h1 class="verdict eq${w}">Les ${T[w].name} l'emportent</h1><p class="q">${adv==null?`${Les(l)} sont éliminés.`:adv===w?`La trahison a payé. ${Les(l)} sont éliminés.`:`Les traîtres se sont fait avoir ! ${Les(l)} sont éliminés.`}</p><p class="lead">${Les(w)} volent un cœur et affrontent seuls ${INVADERS[G.inv].one}. ${Les(l)} deviennent des fantômes, bien décidés à les faire perdre.</p></div><div class="foot">${btn('Vers le combat final',hub,'main')}</div></div>`,1)}
/* textes de l'écran de fin ; tout le monde revient à l'affiche */
function duoEnd(win){const D=G.duo;stow();const T=D.teams,al=[0,1].filter(i=>!T[i].out),gh=[0,1].filter(i=>T[i].out),score=T.map((t,i)=>['eq'+i,`Les ${t.name}`,t.log.filter(Boolean).length,t.log.length]);G.names=roster();G.caught=[];G.log=T.flatMap(t=>t.log);D.end={win,ally:!!D.ally,al,gh};
 return{t:win?(D.ally?'Sauvés ensemble !':`Les ${T[al[0]].name} s'échappent !`):gh.length===1?'Les fantômes gagnent !':'Terre envahie',score,more:win?(D.ally?'':` ${Les(gh[0])} regardent l'hélicoptère partir sans eux.`):gh.length===1?` ${Les(gh[0])} ont eu leur vengeance.`:''}}
function duoFin(n){const e=G.duo.end,i=teamOf(n),g=e.gh.includes(i);return e.win?(g?'Ils sont partis sans vous':'Vous êtes sauvés !'):g&&e.gh.length===1?'Vengeance réussie !':'La Terre est envahie'}
