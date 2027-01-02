/* ===== BATTLE ROYALE =====
   Chacun pour soi : l'envahisseur n'épargnera qu'un humain, son héritier. À chaque épreuve, les derniers perdent un cœur.
   Sans cœur, on devient fantôme : on choisit l'épreuve suivante, on piège (ou on protège) un survivant et on parie sur sa chute.
   G.br = {vie, R, r, v:{prénom:cœurs}, f:{prénom:fiche}, morts:[…], pret:{kind,pieges,anges}, fin:{p}, res, abs} */
const BR={court:{R:6,vie:2,txt:'25 min'},normal:{R:9,vie:2,txt:'35 min'},long:{R:14,vie:3,txt:'50 min'}},BR_MIN=4;
const PIEGE_TEL=['flou','envers','nuee'],CONSEIL=40;
const CROWN='<svg viewBox="0 0 100 80" aria-hidden="true"><path d="M8 70 2 18l26 20L50 6l22 32 26-20-6 52z" fill="#ffd23f" stroke="#10131f" stroke-width="6" stroke-linejoin="round"/></svg>';
/* à quatre ou cinq, un cœur de plus : sinon tout est fini en dix minutes */
const nouveauBR=()=>{const vie=BR[conf.len].vie+(G.names.length<6?1:0);return{...BR[conf.len],vie,r:0,v:Object.fromEntries(G.names.map(n=>[n,vie])),f:{},morts:[],abs:{},n0:G.names.length}};
const vies=n=>(G.br.v[n]||0),vivants=()=>G.names.filter(n=>vies(n)>0),fantomes=()=>G.names.filter(n=>!(vies(n)>0));
const fiche=n=>G.br.f[n]=G.br.f[n]||{pieges:0,prises:0,paris:0,anges:0,sauves:0,subis:0,bides:0,cibles:{},armes:{},revenu:0,gagnes:0};
const coeurs=n=>ICON.heart().repeat(Math.max(0,vies(n)));
const liste=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' et '+l[l.length-1];
const jeton=(n,plus='',cl='')=>`<div class="jeton ${cl}">${tete(n)}<b>${esc(n)}</b>${plus?`<span>${plus}</span>`:''}</div>`;

/* pièges actifs sur une personne pendant l'épreuve */
const brPieges=n=>C&&C.running&&!C.over&&C.pg&&C.pg[n]?C.pg[n].map(x=>x.k):[];

/* ---- annonce ---- */
function annonceBR(){const I=INVADERS[G.inv];G.phase='intro';hud();document.body.classList.add('home');Snd.level=2;Scene.wideTo=0;Scene.showPeople=1;syncPeople();ticker();Snd.jingle();Scene.talk=2;Snd.say('Un seul humain sera épargné.');
 show(`<div class="panel"><div class="head" style="background:#e8202f;color:#fff"><h2>Un seul survivra</h2></div><div class="body"><p class="q">${I.one} cherche son héritier suprême. Un seul humain aura la place.</p><ul class="regles3"><li>${ICON.heart()}<span>${G.br.vie} cœurs chacun. Les derniers de chaque épreuve en perdent un.</span></li><li>${GHOST}<span>Plus de cœur ? Vous devenez fantôme : choisissez les épreuves et piégez les vivants.</span></li><li>${CROWN}<span>Les deux derniers s'affrontent pour le trône.</span></li></ul></div><div class="foot">${btn('Que le meilleur gagne',hub,'main')}</div></div>`)}

/* ---- déroulé ---- */
function brHub(){const B=G.br;G.phase='br';Scene.hot=null;Scene.bossTo=0;G.caught=[];
 /* un retardataire entre en vie avant la première épreuve, en fantôme ensuite */
 for(const n of G.names)if(!(n in B.v)){B.v[n]=B.r?0:B.vie;if(B.r)B.morts.unshift(n);else B.n0++}
 B.morts=B.morts.filter(n=>G.names.includes(n)&&!vies(n));G.step=Math.min(B.r,G.total-1);syncPeople();save();hud();Snd.level=2;const V=vivants();
 if(V.length<2)return brFin(V[0]||B.morts[B.morts.length-1]||G.names[0]);
 if(V.length===2&&!B.fin)return duelBR();
 const la=V.filter(Tel.co);if(la.length<2)return plain('On attend les survivants',`<p class="q">Téléphone déconnecté : ${V.filter(n=>!Tel.co(n)).map(esc).join(', ')}.</p><p class="lead">Rallumez l'écran, ou scannez de nouveau le QR code (Menu, puis Téléphones).</p>`,btn('Réessayer',hub,'main'));
 if(!B.pret&&!B.fin&&!B.res&&B.n0>5&&V.length>2&&V.length<=Math.ceil(B.n0/2)&&fantomes().filter(Tel.co).length>2)return resurrection();
 B.pret?epreuveBR():conseil()}

/* combien de cœurs tombent : assez pour finir à l'heure, jamais plus d'un tiers des vivants */
function perdants(){const B=G.br,V=vivants(),reste=V.reduce((s,n)=>s+vies(n),0)-2;return clamp(Math.round(reste/Math.max(1,B.R-B.r)),1,Math.max(1,Math.floor(V.length/3)))}

const POOL_BR=['b_quiz','b_vf','b_estim','b_vite','b_ordre','b_temoin','b_chrono','b_pareil','b_portes','b_pouce','b_reflexe','b_replique','b_replique','b_dessin','b_dessin','b_tribunal','b_tribunal'];
const DUEL_BR=['b_quiz','b_vf','b_estim','b_vite','b_ordre','b_temoin','b_chrono','b_reflexe','b_pouce'];
/* trois épreuves au choix, jamais la même que la dernière */
function troisChoix(){const B=G.br,o=[],base=B.fin?DUEL_BR:POOL_BR;while(o.length<3){const l=base.filter(k=>!o.includes(k)&&k!==B.der&&!o.some(x=>FAMILY[x]===FAMILY[k])&&!(k==='b_dessin'&&B.dess>1)),r=l.length?l:base.filter(k=>!o.includes(k));o.push(least(r))}return o}

/* ---- le conseil des fantômes : une épreuve votée ensemble, puis un piège ou une protection chacun ---- */
function conseil(){const B=G.br,choix=B.fin&&Object.values(B.fin.p).every(x=>x===1)&&fantomes().filter(Tel.co).length>1?['b_plaidoyer']:troisChoix(),F=fantomes().filter(Tel.co),V=vivants().filter(Tel.co),vote={},coup={},t0=performance.now();let fini=false;
 const conclure=()=>{if(fini||G.phase!=='br'||!G.on)return;fini=true;const r=rank(Object.fromEntries(Object.entries(vote).filter(([,k])=>choix.includes(k))));const pieges={},anges={};
  for(const n in coup){const{k,v}=coup[n];if(!v)continue;if(k==='ange'){(anges[v]=anges[v]||[]).push(n);fiche(n).anges++}else{(pieges[v]=pieges[v]||[]).push({k,n});const f=fiche(n);f.pieges++;f.cibles[v]=(f.cibles[v]||0)+1;f.armes[k]=(f.armes[k]||0)+1}}
  /* une protection annule un piège */
  const pare={};for(const v in anges)for(const n of anges[v]){const p=(pieges[v]||[]).pop();if(p){(pare[v]=pare[v]||[]).push(n)}}
  for(const v in pieges)fiche(v).subis+=pieges[v].length;
  B.pret={kind:r.length?r[0][0]:choix[0],voix:r.length?r[0][1]:0,pieges,anges,pare};Tel.idle();hub()};
 if(!F.length)return conclure();
 const poses=v=>Object.values(coup).filter(x=>x.v===v&&x.k!=='ange').length,offre=Object.fromEntries(F.map(n=>[n,shuf(Object.keys(PIEGES)).slice(0,4)])),prive={},pret=()=>F.every(n=>!Tel.has(n)||coup[n]&&coup[n].fait);
 const poser=(n,w)=>{prive[n]=w;Tel.push()},attend={type:'info',q:'C\'est noté',s:'Les autres fantômes complotent encore.'},fait=n=>{coup[n]={...coup[n],fait:1};poser(n,attend);Snd.note(3);const e=$('#gn');if(e)e.textContent=F.filter(x=>coup[x]&&coup[x].fait).length;if(pret())conclure()};
 const garde=(w,f)=>({...w,on:x=>{if(fini||MO.innerHTML)return;const o=w.options.find(o=>String(o.v)===String(x));if(o)f(o.v)}});
 const cible=(n,k)=>{const l=k==='ange'?V:V.filter(v=>poses(v)<2);if(!l.length)return fait(n);poser(n,garde({type:'choix',q:k==='ange'?'Qui protégez-vous ?':`${PIEGES[k][0]} : pour qui ?`,s:k==='ange'?'Un piège posé sur cette personne sera annulé.':'La victime ne saura pas que c\'est vous, sauf si elle perd un cœur.',options:l.map(v=>({v,t:`${v}, ${vies(v)} ${vies(v)>1?'cœurs':'cœur'}`}))},v=>{if(k!=='ange'&&poses(v)>1)return cible(n,k);coup[n]={k,v};fait(n)}))};
 const arme=n=>poser(n,garde({type:'choix',q:'Votre pouvoir de fantôme',s:'Piégez quelqu\'un, ou protégez-le.',options:[...offre[n].map(k=>({v:k,t:PIEGES[k][0]})),{v:'ange',t:'Protéger quelqu\'un'}]},k=>cible(n,k)));
 for(const n of F)if(choix.length>1)prive[n]=garde({type:'choix',q:'Quelle épreuve pour les survivants ?',s:'Les fantômes votent, la plus demandée gagne.',options:choix.map(k=>({v:k,t:TITLE[k]}))},k=>{vote[n]=k;arme(n)});
 show(`<div class="panel"><div class="head"><h2>Le conseil des fantômes</h2><span class="time" id="gt">${CONSEIL}</span></div><div class="body"><div class="choix3">${choix.map(k=>`<div>${TITLE[k]}</div>`).join('')}</div><p class="q">${choix.length>1?'Ils choisissent votre prochaine épreuve, et vous tendent des pièges.':'Une manche partout. Les fantômes vont juger les deux finalistes.'}</p><div class="jetons">${F.map(n=>jeton(n,'','fant')).join('')}</div><p class="lead"><span class="who" id="gn">0</span> sur ${F.length} ont comploté</p></div><div class="foot">${btn('Ne plus attendre',()=>conclure(),'quiet')}</div></div>`);
 Tel.ask({key:'cf'+(++uid),type:'info',q:'Les fantômes complotent…',s:'Profitez de vos derniers instants de calme.',prive});if(choix.length<2)F.forEach(arme);
 let reste=CONSEIL;const tic=()=>{if(fini)return;if(MO.innerHTML)return void later(tic,500);if(--reste<=0)return conclure();const e=$('#gt');if(e)e.textContent=reste;later(tic,1000)};later(tic,1000)}

/* ---- une épreuve : o.br vaut 1 (manche), 2 (duel final) ou 3 (résurrection) ---- */
function epreuveBR(){const B=G.br,p=B.pret,V=vivants(),gens=V.filter(Tel.co),k=perdants();B.der=p.kind;if(p.kind==='b_dessin')B.dess=(B.dess||0)+1;Scene.go(PLACES[Math.floor(rnd(PLACES.length))],()=>{});
 challenge({kind:p.kind,cat:'quiz',lv:2,risky:false,br:B.fin?2:1,gens,perte:k,titre:B.fin?`Duel final : ${TITLE[p.kind].toLowerCase()}`:TITLE[p.kind],enjeu:B.fin?`<span class="g">${Object.entries(B.fin.p).map(([n,x])=>`${esc(n)} ${x}`).join(', ')}. Deux manches pour le trône</span>`:`<span class="k">${k>1?`Les ${k} derniers perdent`:'Le dernier perd'} un cœur</span>`,done:(_,c)=>suiteBR(c)})}
function resurrection(){const B=G.br,F=fantomes().filter(Tel.co);B.res=1;save();Snd.siren();Scene.shake=.8;
 challenge({kind:least(['b_quiz','b_vf','b_vite','b_pouce','b_reflexe','b_chrono']),cat:'quiz',lv:2,risky:false,br:3,gens:F,perte:0,titre:'La résurrection',enjeu:'<span class="g">Le meilleur fantôme revient avec un cœur</span>',done:(_,c)=>{const n=ordreBR(c)[0];if(!n||!G.names.includes(n))return hub();B.v[n]=1;B.morts=B.morts.filter(x=>x!==n);fiche(n).revenu=1;syncPeople();save();hud();Snd.good();Scene.good();Scene.confetti();
  show(`<div class="panel"><div class="body"><h1 class="verdict" style="color:var(--ok)">${esc(n)} revient !</h1><div class="jetons gros">${jeton(n,coeurs(n))}</div><p class="q">Un cœur, une seconde chance, et des comptes à régler.</p></div><div class="foot">${btn('Continuer',hub,'main')}</div></div>`)}})}
/* le classement d'une épreuve : les points, puis la vitesse, puis le hasard */
function ordreBR(c){const h=c.hz=c.hz||Object.fromEntries(c.o.gens.map(n=>[n,Math.random()]));return c.o.gens.filter(n=>G.names.includes(n)).sort((a,b)=>c.sc[b]-c.sc[a]||c.vit[a]-c.vit[b]||h[a]-h[b])}
function zoneRouge(c){const l=ordreBR(c),k=c.o.br===1?Math.min(c.o.perte,l.length-1):0;return new Set(k?l.slice(-k):[])}

/* ---- après l'épreuve ---- */
function suiteBR(c){const B=G.br,o=ordreBR(c),p=B.pret||{pieges:{},anges:{},pare:{}},dit=[];B.pret=null;if(o.length)fiche(o[0]).gagnes++;
 if(c.o.br===2){if(o.length<2)return hub();const[w,l]=o;B.fin.p[w]=(B.fin.p[w]||0)+1;for(const n in c.paris||{})if(c.paris[n]===w)fiche(n).paris++;for(const x of p.pieges[l]||[])fiche(x.n).prises++;for(const x of p.pieges[w]||[])fiche(x.n).bides++;const fini=B.fin.p[w]>1;if(fini){B.v[l]=0;B.morts.push(l)}save();hud();syncPeople();Scene.cheer=2;Snd.good();Snd.boom();
  return show(`<div class="panel"><div class="body"><h1 class="verdict" style="color:var(--ok)">${fini?`${esc(w)} l'emporte !`:`Manche pour ${esc(w)}`}</h1><div class="duelbr">${[w,l].map(n=>jeton(n,`${B.fin.p[n]||0} sur 2`,n===w?'or':'')).join('<i>contre</i>')}</div>${c.msg?`<p class="lead">${esc(c.msg)}</p>`:''}${phrasePieges([l],p)}</div><div class="foot">${btn(fini?'Voir le couronnement':'Manche suivante',hub,'main')}</div></div>`)}
 const V=vivants(),k=c.o.perte;let perd=[];
 /* téléphone perdu : on passe une épreuve sans risque, pas deux */
 for(const n of V)if(!c.o.gens.includes(n)){B.abs[n]=(B.abs[n]||0)+1;if(B.abs[n]>1)perd.push(n)}else B.abs[n]=0;
 perd=[...perd,...o.slice(Math.max(1,o.length-Math.max(0,k-perd.length))).reverse()];
 /* il reste toujours au moins deux vivants pour le duel final */
 let morts=perd.filter(n=>vies(n)<2);const trop=morts.length-(V.length-2);if(trop>0){const s=morts.slice(-trop);perd=perd.filter(n=>!s.includes(n));morts=morts.filter(n=>!s.includes(n))}
 for(const n of perd)B.v[n]--;const ancien=B.morts.length;B.morts.push(...morts);B.r++;
 for(const v in p.pieges)for(const x of p.pieges[v])fiche(x.n)[perd.includes(v)?'prises':'bides']++;for(const v in p.anges)for(const n of p.anges[v])if(!perd.includes(v))fiche(n).sauves++;for(const n in c.paris||{})if(perd.includes(c.paris[n]))fiche(n).paris++;
 const voyants=Object.keys(c.paris||{}).filter(n=>perd.includes(c.paris[n]));syncPeople();save();hud();if(morts.length){Scene.bad();Snd.bad();Snd.boom();Scene.shake=1}else{Snd.bad();Scene.talk=2}if(B.r%3===0)ticker();
 const t=morts.length?`${liste(morts.map(esc))} ${morts.length>1?'nous quittent':'nous quitte'}`:perd.length?`${liste(perd.map(esc))} ${perd.length>1?'perdent':'perd'} un cœur`:'Tout le monde survit';Snd.say(t);
 show(`<div class="panel"><div class="body"><h1 class="verdict ${t.length>26?'long':''}" style="color:var(--ko)">${t}</h1><div class="jetons gros">${perd.map(n=>vies(n)?jeton(n,coeurs(n)):jeton(n,'devient fantôme','fant')).join('')}</div>${c.msg?`<p class="lead">${esc(c.msg)}</p>`:''}${phrasePieges(perd,p)}${voyants.length?`<p class="lead">${liste(voyants.slice(0,4).map(n=>`<span class="who">${esc(n)}</span>`))} ${voyants.length>1?'l\'avaient prédit':'l\'avait prédit'}.</p>`:''}${morts.length&&!ancien?'<p class="lead">Les fantômes choisissent maintenant les épreuves, et peuvent vous piéger.</p>':''}${morts.length&&G.alc?'<p class="lead">Un verre à leur mémoire, pour qui en a envie.</p>':''}</div><div class="foot">${btn('Continuer',hub,'main')}</div></div>`)}
/* avant l'épreuve : qui est piégé, et comment */
const avisPieges=c=>{const p=(G.br.pret||{}),l=c.o.br===3?[]:Object.entries(p.pieges||{}).filter(([,x])=>x.length),s=c.o.br===3?[]:Object.entries(p.pare||{});return l.length||s.length?`<div class="pieges">${l.map(([v,x])=>`<p>${tete(v)}<b>${esc(v)}</b>${x.map(y=>PIEGES[y.k][0].toLowerCase()).join(', ')}</p>`).join('')}${s.map(([v])=>`<p class="ok">${tete(v)}<b>${esc(v)}</b>sous protection</p>`).join('')}</div>`:''};
const phrasePieges=(l,p)=>{const x=l.flatMap(v=>(p.pieges[v]||[]).map(y=>`${PIEGES[y.k][0].toLowerCase()} de <span class="who">${esc(y.n)}</span> pour ${esc(v)}`));return x.length?`<p class="q">Piège réussi : ${x.slice(0,3).join(', ')}.</p>`:''};

/* ---- les deux derniers ---- */
function duelBR(){const B=G.br,[a,b]=vivants();B.fin={p:{[a]:0,[b]:0}};B.pret=null;save();Snd.siren();Scene.shake=1;Scene.talk=2;Snd.level=5;
 show(`<div class="panel"><div class="head" style="background:#e8202f;color:#fff"><h2>Duel pour le trône</h2></div><div class="body"><div class="duelbr">${jeton(a)}<i>contre</i>${jeton(b)}</div><p class="q">Deux manches gagnantes. Les cœurs ne comptent plus.</p><p class="lead">Les fantômes choisissent chaque épreuve. À une manche partout, c'est leur vote qui désigne l'héritier.</p></div><div class="foot">${btn('Que le duel commence',hub,'main')}</div></div>`)}

/* ---- outils des épreuves ---- */
function debutBR(c,s){c.fixe=1;c.nobonus=true;c.time=s;c.rendus=new Set();c.sc=Object.fromEntries(c.o.gens.map(n=>[n,0]));c.vit=Object.fromEntries(c.o.gens.map(n=>[n,0]));c.paris={};c.pg=c.o.br===3?{}:(G.br&&G.br.pret||{}).pieges||{}}
/* pendant que les vivants jouent, chaque fantôme parie une fois */
function parier(c,t){if(c.o.br===3)return t;const F=fantomes().filter(n=>Tel.co(n)&&!(n in c.paris)),l=c.o.gens;for(const n of F)t.prive[n]={type:'choix',q:c.o.br===2?'Qui va gagner cette manche ?':'Qui va perdre un cœur ?',s:'Un pari par épreuve. Les meilleurs voyants auront leur titre.',options:l.map(v=>({v,t:v})),on:v=>{if(C!==c||c.over||!l.includes(v)||n in c.paris)return;c.paris[n]=v;const q=Tel.cur;if(q&&q.prive)q.prive[n]={type:'info',q:`Vous pariez sur ${v}`,s:'Réponse à la fin de l\'épreuve.'};Tel.push()}};return t}
const bonne=(w,v)=>{if(w.type==='choix'){const o=w.options.find(o=>String(o.v)===String(v));return o?o.v:undefined}if(w.type==='tri')return/^(?=.*A)(?=.*B)(?=.*C)(?=.*D)[ABCD]{4}$/.test(v)?v:undefined;if(w.type==='stop')return clamp(+v||0,0,60000);return v};
/* où en est chacun ; en rouge, ceux qui perdraient un cœur si tout s'arrêtait là */
const rangs=(c,f=x=>x)=>{const z=zoneRouge(c),l=ordreBR(c);return`<div class="rangs ${l.length>8?'serre':l.length<3?'deux':''}">${l.map(n=>jeton(n,String(f(c.sc[n],n)),z.has(n)?'rouge':'')).join('')}</div>`};
/* une série de questions : tache(i,n) décrit, bilan(i,V) donne les points ; V = {prénom:{v,t}} */
function serie(c,o){debutBR(c,o.s);let i=0,res=false,V={},t0=0,g={};
 const fin=()=>{if(res||c.over||c.dead)return;res=true;g=o.bilan(i,V);for(const n of c.o.gens){c.sc[n]+=g[n]||0;c.vit[n]+=o.vit?o.vit(i,n,V[n]):V[n]?V[n].t:99999;if(g[n]>0&&!o.social)credit(n)}c.hold=true;Snd.good();c.draw();auto(c,suite,5200)},suite=()=>{if(!res)return;if(++i>=o.n)return c.end(true);res=false;V={};t0=0;etape(c,'q',o.s)};
 c.timeout=fin;c.tel=()=>{if(res)return{key:'r'+i,type:'info',q:o.sol?o.sol(i,V):'Regardez la télé !',s:'Le classement est à la télé.',prive:Object.fromEntries(c.o.gens.map(n=>[n,{type:'info',q:o.sol?o.sol(i,V):'Regardez la télé !',s:o.pt?o.pt(g[n]||0):g[n]>0?`+ ${g[n]} ${g[n]>1?'points':'point'}`:'Pas de point cette fois.'}]))};
  t0=t0||performance.now();return parier(c,atelier(c,'q'+i,c.o.gens,n=>o.tache(i,n),(n,v)=>{const x=bonne(o.tache(i,n),v);if(x===undefined||o.juste&&!o.juste(i,x))return false;V[n]={v:x,t:performance.now()-t0};return true},fin,'Les autres répondent encore.'))};
 c.view=()=>`${o.n>1?pips(Array(i).fill(true),o.n):''}${o.vue(i,res,V)}${res?rangs(c,o.unite):avance(c)}`;c.acts=()=>res?btn(i<o.n-1?'Suite':'Voir qui tombe',suite,'main'):passer_(c);return{i:()=>i}}
const plusProche=(c,V,ecart)=>{const e=Object.keys(V).map(n=>[n,ecart(V[n].v)]);return Object.fromEntries(e.map(([n,d])=>[n,e.filter(x=>x[1]>d).length+1]))};
const optsTV=(l,good)=>`<div class="opts ${l.length<3?'duo':''}">${l.map((o,k)=>`<button disabled class="${good===undefined?'':o.v===good?'good':''}" style="opacity:1"><b>${'ABCD'[k]}</b>${esc(o.t)}</button>`).join('')}</div>`;
/* vote de tout le monde, fantômes compris ; en finale, seuls les fantômes votent */
const voteBR=(c,q,s,l,fin)=>{const F=fantomes().filter(Tel.co),seul=c.o.br===2&&F.length;return{key:'v',type:'choix',direct:1,sansSoi:1,...(seul?{pour:F,sinon:'Les fantômes décident de votre sort.'}:{}),q,s,options:l,done:(_,a)=>fin(a)}};
const compter=(c,a,signe=1)=>{for(const v of Object.values(a))if(v in c.sc)c.sc[v]+=signe};

/* ---- les épreuves ---- */
const KIND8={
 b_quiz(c){const Q=[];while(Q.length<4){const q=quizQ(x=>x[0]>1);if(!Q.some(y=>y.q===q))Q.push({q,o:shuf(q.slice(2)).map(t=>({v:t,t}))})}c.rule='Quatre questions, chacun pour soi. À égalité, le plus rapide est devant.';
  serie(c,{n:4,s:20,tache:i=>({type:'choix',q:Q[i].q[1],options:Q[i].o}),bilan:(i,V)=>Object.fromEntries(Object.entries(V).map(([n,x])=>[n,x.v===Q[i].q[2]?1:0])),sol:i=>Q[i].q[2],vue:(i,r)=>`<p class="q">${esc(Q[i].q[1])}</p>${optsTV(Q[i].o,r?Q[i].q[2]:undefined)}`})},
 b_vf(c){const Q=choisirN(TRUEFALSE,'vf',5),O=[{v:true,t:'Vrai'},{v:false,t:'Faux'}];c.rule='Cinq affirmations. Vrai ou faux ? À égalité, le plus rapide est devant.';
  serie(c,{n:5,s:15,tache:i=>({type:'choix',q:Q[i][0],options:O}),bilan:(i,V)=>Object.fromEntries(Object.entries(V).map(([n,x])=>[n,x.v===Q[i][1]?1:0])),sol:i=>Q[i][1]?'C\'était vrai':'C\'était faux',vue:(i,r)=>`<p class="q">${esc(Q[i][0])}</p>${optsTV(O,r?Q[i][1]:undefined)}`})},
 b_estim(c){const Q=choisirN(ESTIM,'estim',2);c.rule='Deux nombres à deviner. Plus vous êtes près de la réponse, plus vous marquez.';
  serie(c,{n:2,s:28,tache:i=>({type:'nombre',q:Q[i][0],min:Q[i][3],max:Q[i][4],pas:Q[i][6],u:Q[i][2]}),bilan:(i,V)=>plusProche(c,V,v=>Math.abs(v-Q[i][1])),sol:i=>`${nf(Q[i][1])} ${Q[i][2]}`,vue:(i,r,V)=>`<p class="q">${esc(Q[i][0])}</p>${r?`<p class="ans">${nf(Q[i][1])} ${Q[i][2]}</p>${(b=>b?`<p class="lead">Le plus près : <span class="who">${esc(b[0])}</span>, ${nf(b[1].v)}</p>`:'')(Object.entries(V).sort((a,b)=>Math.abs(a[1].v-Q[i][1])-Math.abs(b[1].v-Q[i][1]))[0])}`:''}`})},
 b_vite(c){const Q=Array.from({length:3},(_,k)=>{if(k%2){const x=draw(REBUS,'rebus');return{h:`<p class="emo">${x[0]}</p>`,a:x[1],q:'Quel est ce rébus ?',ok:v=>written(v,x[1])}}const w=draw(WORDS,'words',x=>x[0]>1&&x[1].length<10)[1];let y;do y=shuf([...w]).join('');while(y===w);return{h:`<div class="tiles">${[...y].map(l=>`<b>${l}</b>`).join('')}</div>`,a:w,q:[...y].join(' '),ok:v=>bonMot(v,w)}});c.rule='Deux mots mélangés et un rébus. Trouvez, et trouvez vite : les plus rapides marquent plus.';
  serie(c,{n:3,s:35,tache:i=>({type:'texte',multi:1,q:Q[i].q,s:'Autant d\'essais que vous voulez.'}),juste:(i,v)=>Q[i].ok(v),bilan:(i,V)=>Object.fromEntries(Object.entries(V).sort((a,b)=>a[1].t-b[1].t).map(([n],k)=>[n,k<1?3:k<Math.ceil(c.o.gens.length/2)?2:1])),sol:i=>Q[i].a,vue:(i,r)=>`${Q[i].h}${r?`<p class="ans">${esc(Q[i].a)}</p>`:''}`})},
 b_ordre(c){const W=choisirN(ORDERS,'orders',2).map(([q,l])=>{let m;do m=shuf([0,1,2,3]);while(m.every((x,k)=>x===k));return{q,l,o:m.map((x,k)=>({v:'ABCD'[k],l:'ABCD'[k],t:l[x]})),good:[0,1,2,3].map(p=>'ABCD'[m.indexOf(p)]).join('')}});c.rule='Deux listes à remettre dans l\'ordre. Un point par élément bien placé.';
  serie(c,{n:2,s:40,tache:i=>({type:'tri',q:W[i].q,s:'Touchez les éléments dans le bon ordre.',options:W[i].o}),bilan:(i,V)=>Object.fromEntries(Object.entries(V).map(([n,x])=>[n,[...x.v].filter((y,k)=>y===W[i].good[k]).length])),sol:i=>W[i].l.join(', '),vue:(i,r)=>`<p class="q">${esc(W[i].q)}</p>${r?`<p class="ans" style="font-size:1.6rem">${W[i].l.map(esc).join(', puis ')}</p>`:optsTV(W[i].o)}`})},
 b_temoin(c){const t={lv:2,o:{}};KIND.temoin(t);const Q=t.items.slice(0,3),sc=t.view().replace(/^<p.*?<\/p>/,'');let n=8,voir=true;c.rule='Une scène s\'affiche 8 secondes. Ensuite, trois questions de mémoire.';c.startLabel='Montrer la scène';
  serie(c,{n:Q.length,s:18,tache:i=>({type:'choix',q:Q[i].q,options:Q[i].opts}),bilan:(i,V)=>Object.fromEntries(Object.entries(V).map(([m,x])=>[m,x.v===Q[i].good?1:0])),sol:i=>Q[i].opts.find(o=>o.v===Q[i].good).t,vue:(i,r)=>`<p class="q">${esc(Q[i].q)}</p>${optsTV(Q[i].opts,r?Q[i].good:undefined)}`});
  const v=c.view,q=c.tel,a=c.acts;c.view=()=>voir?`<p class="lead">Observez bien. Encore ${n}…</p>${sc}`:v();c.tel=()=>voir?{key:'w',type:'info',q:'Regardez la télé !',s:'Retenez tout : objets, couleurs, nombres.'}:q();c.acts=()=>voir?'':a();
  c.prep=()=>{c.go();c.hold=true;c.draw();const f=()=>{if(c.dead)return;if(MO.innerHTML)return later(f,300);if(--n<=0){voir=false;c.hold=false;return c.draw()}Snd.tock();c.draw();later(f,1000)};later(f,1000)}},
 b_chrono(c){const T=shuf([6,7,8,9,10,11]).slice(0,2);c.rule='Comptez dans votre tête et appuyez au bon moment. Le plus près marque le plus. Gêner les autres est permis, sans les toucher.';c.startLabel='Top !';
  const fmt=v=>(v/1000).toFixed(1).replace('.',',')+' s',ec=(i,v)=>Math.abs(v-T[i]*1000);
  serie(c,{n:2,s:26,vit:(i,n,x)=>x?ec(i,x.v):99999,tache:i=>({type:'stop',q:`Arrêtez-vous à ${T[i]} secondes`}),bilan:(i,V)=>plusProche(c,V,v=>ec(i,v)),sol:i=>`Il fallait ${T[i]} secondes`,vue:(i,r,V)=>`<p class="word" style="font-size:4.4rem">${T[i]} secondes</p>${r?`<p class="lead">${Object.entries(V).sort((a,b)=>ec(i,a[1].v)-ec(i,b[1].v)).slice(0,5).map(([n,x])=>`<span class="who">${esc(n)}</span> ${fmt(x.v)}`).join(', ')}</p>`:''}`})},
 b_pareil(c){const Q=choisirN(PAREIL,'pareil',3);c.rule='Écrivez la même chose que les autres, sans vous concerter. Un point par personne qui pense comme vous.';
  serie(c,{n:3,s:25,social:1,tache:i=>({type:'texte',auto:1,max:40,q:Q[i],s:'Le plus évident possible.'}),bilan:(i,V)=>{const o={};for(const a in V)o[a]=Object.keys(V).filter(b=>b!==a&&(norm(V[a].v)===norm(V[b].v)||near(norm(V[a].v),norm(V[b].v)))).length;return o},sol:i=>Q[i],vue:(i,r,V)=>`<p class="q">${esc(Q[i])}</p>${r?`<div class="names small">${Object.entries(V).map(([n,x])=>`<span class="say">${esc(x.v)} <small>${esc(n)}</small></span>`).join('')}</div>`:''}`})},
 /* les fantômes piègent une porte, les vivants évitent la foule */
 b_portes(c){const P=['Rouge','Bleue','Verte','Jaune'],K=['#e8202f','#2f7fe8','#25b765','#ffd23f'],M=c.o.gens.length;let G_={},piege=null,pi=-1;c.rule='Une porte est piégée par les fantômes : zéro point. Derrière les autres, moins vous êtes nombreux, plus vous marquez.';
  const o=P.map((t,k)=>({v:k,t,c:K[k]})),s=serie(c,{n:2,s:20,social:1,tache:()=>({type:'choix',q:'Quelle porte ouvrez-vous ?',s:'Une est piégée. Évitez aussi la foule.',options:o}),bilan:(i,V)=>{const r=rank(G_);piege=r.length?+r[0][0]:Math.floor(rnd(4));pi=i;G_={};const u={};for(const n in V)u[n]=V[n].v===piege?0:M+1-Object.values(V).filter(x=>x.v===V[n].v).length;return u},sol:()=>`La porte ${P[piege].toLowerCase()} était piégée`,vue:(i,r,V)=>`<div class="portes">${P.map((t,k)=>`<div class="${r&&k===piege?'boum':''}" style="--p:${K[k]}"><i></i>${r?`<span>${Object.keys(V).filter(n=>V[n].v===k).map(n=>tete(n)).join('')}</span>${k===piege?'<b>Piège !</b>':''}`:`<b>${t}</b>`}</div>`).join('')}</div>`});
  const q=c.tel;c.tel=()=>{const t=q();if(c.o.br!==3&&t.key==='q'+s.i())for(const n of fantomes().filter(Tel.co))t.prive[n]={type:'choix',q:'Quelle porte piégez-vous ?',s:'Le plus de votes l\'emporte. Visez là où ils iront.',options:o,on:v=>{if(C!==c||c.over||c.hold||!(+v in P))return;G_[n]=+v;const z=Tel.cur;if(z&&z.prive)z.prive[n]={type:'info',q:`Porte ${P[+v].toLowerCase()} : piège posé`,s:'Regardez la télé.'};Tel.push()}};return t}},
 b_pouce(c){debutBR(c,14);c.rule='Tapez le plus vite possible pendant 12 secondes. C\'est tout.';c.startLabel='Échauffez vos pouces';let fini=false;
  const fin=()=>{if(fini)return;fini=true;c.hold=true;Snd.good();c.draw();auto(c,()=>c.end(true),5000)};c.timeout=fin;
  c.tel=()=>fini?{key:'r',type:'info',q:'Lâchez tout !',s:'Le classement est à la télé.'}:parier(c,{key:'c',type:'carte',feu:1,pour:c.o.gens,sinon:'Regardez-les transpirer.',q:'Tapez !',b:['Tap !'],prive:{},on:n=>{if(!c.hold&&!c.over&&n in c.sc)c.sc[n]++}});
  c.view=()=>fini?rangs(c):'<p class="word" style="font-size:5rem">Tapez !</p><p class="lead">Plus vite que ça.</p>';c.acts=()=>fini?btn('Voir qui tombe',()=>c.end(true),'main'):''},
 b_reflexe(c){const I=k=>{const q=document.createElement('canvas');q.width=q.height=300;drawMini(q.getContext('2d'),k,300);return`<img src="${q.toDataURL()}" alt="">`},N=12,P=1.5,cible=I(G.inv),leurres=[...intrusDessin(3).map(u=>`<img src="${u}" alt="">`),...Object.keys(PAL).filter(k=>k!==G.inv).map(I),...shuf([0,1,2,3,4,5,6,7,8]).slice(0,3).map(sym)];let seq;do seq=Array.from({length:N},()=>Math.random()<.5);while(seq.filter(Boolean).length<5||seq.filter(Boolean).length>7);const img=seq.map(x=>x?cible:pick(leurres)),tap={};let e=0,i=-1,t0=0,fini=false;
  debutBR(c,Math.ceil(1.5+N*P));c.rule=`Tapez quand vous voyez <b>${INVADERS[G.inv].one}</b>, et seulement lui. Une erreur coûte un point.`;
  const fin=()=>{if(fini)return;fini=true;c.hold=true;Snd.good();c.draw();auto(c,()=>c.end(true),5000)};c.timeout=fin;c.onTick=d=>{if(c.hold)return;e+=d;const j=Math.min(N,Math.floor((e-1.5)/P));if(j!==i&&j>=0){i=j;t0=performance.now();if(i<N)Snd.tock();c.draw()}};
  c.tel=()=>fini?{key:'r',type:'info',q:'Stop !',s:'Le classement est à la télé.'}:parier(c,{key:'f',type:'carte',feu:1,pour:c.o.gens,sinon:'Regardez-les paniquer.',q:'Visez l\'envahisseur !',s:'Tapez seulement quand il apparaît à la télé.',b:['Feu !'],prive:{},on:n=>{if(c.hold||i<0||i>=N||tap[n]===i||!(n in c.sc))return;tap[n]=i;if(seq[i]){c.sc[n]++;c.vit[n]+=performance.now()-t0;credit(n);Snd.note(5)}else{c.sc[n]--;Snd.tone(110,.12,{type:'sawtooth',v:.2})}}});
  c.view=()=>fini?rangs(c):`<div class="cible">${i<0?'<p class="word">Prêts ?</p>':i>=N?'<p class="word">Stop !</p>':img[i]}</div>`;c.acts=()=>fini?btn('Voir qui tombe',()=>c.end(true),'main'):''},
 b_replique(c){const Q=draw(REPLIQUES,'repliques').replaceAll('{A}',pick(c.o.gens));c.rule='Complétez la phrase le plus drôlement possible. Tout le monde vote, fantômes compris. Les réponses les moins aimées sont en danger.';c.startLabel='À vos plumes';
  creationBR(c,{s:45,tache:()=>({type:'texte',auto:1,max:70,q:Q,s:'Votre nom ne s\'affiche qu\'après le vote.'}),sur:(E,n,v)=>{const t=propre(v,70);if(!t)return false;E[n]=t;return true},titre:`<p class="q" style="font-size:2.1rem">${esc(Q)}</p>`,q:'Quelle est la meilleure réplique ?',opt:(E,n)=>E[n],carte:(E,l,r)=>`<div class="repl ${l.length>8?'serre':''}">${(r?ordreBR(c).filter(n=>l.includes(n)).slice(0,5):l).map(n=>`<p>${esc(E[n])}${r?` <small>${esc(n)}, ${c.sc[n]} voix</small>`:''}</p>`).join('')}</div>`,bravo:(n,E)=>memo(`Qui a écrit : « ${E[n]} » ?`,n)})},
 b_dessin(c){const Q=draw(SCENES,'scenes');c.rule='Tout le monde dessine la même scène, puis tout le monde vote, fantômes compris. Les dessins les moins aimés sont en danger.';c.startLabel='À vos crayons';
  creationBR(c,{s:60,tache:()=>crayon(`Dessinez : ${Q}`,'Le beau ne compte pas, le drôle oui.'),sur:(E,n,v)=>croque(E,n,v),bon:(E,n)=>Trait.assez(E[n]),titre:`<p class="q">${esc(Q)}</p>`,q:'Quel est le meilleur dessin ?',opt:(E,n,k)=>`Dessin ${k+1}`,carte:(E,l,r)=>`<div class="expo" style="${cadre(l.length)}">${l.map((n,k)=>`<div><img src="${image({n,th:Q,s:E[n]})}" alt="Dessin ${k+1}"><b>${r?`${esc(n)}, ${c.sc[n]}`:k+1}</b></div>`).join('')}</div>`,bravo:(n,E)=>{for(const x in E)garder(x,Q,E[x])}})},
 b_tribunal(c){const Q=choisirN(TRIBUNAL,'tribunal',2);debutBR(c,20);let i=0,res=null;c.rule='« Qui de nous… ? » Votez en secret, fantômes compris. Les plus cités sont en danger.';
  const juge=a=>{if(res)return;const r=rank(a);res={r,n:Math.max(1,Object.keys(a).length)};compter(c,a,-1);if(r.length){file(r[0][0],`la personne qui ${Q[i]}`);memo(`« Qui de nous ${Q[i]} ? » Qui avez-vous désigné ?`,r[0][0])}fete(c,false);auto(c,suite,6000)},suite=()=>{if(!res)return;if(++i>1)return c.end(true);res=null;etape(c,'v'+i,20)};
  c.timeout=()=>juge({...Tel.ans});c.tel=()=>res?{key:'r'+i,type:'info',q:'Regardez la télé !',s:'Le verdict est tombé.'}:{...voteBR(c,`Qui de nous ${Q[i]} ?`,'Vote secret. On ne vote pas pour soi.',c.o.gens.map(n=>({v:n,t:n})),juge),key:'v'+i};
  c.view=()=>`${pips(Array(i).fill(true),2)}<p class="q">Qui de nous ${Q[i]} ?</p>${res?rangs(c,x=>x?-x+' voix':'0 voix'):''}`;c.acts=()=>res?btn(i?'Voir qui tombe':'Question suivante',suite,'main'):''},
 /* duel final, une manche partout : 30 secondes chacun, et les fantômes choisissent l'héritier */
 b_plaidoyer(c){const A=shuf(c.o.gens);debutBR(c,30);let i=0,res=false;c.ph='p0';c.actifs=[A[0]];c.rule='30 secondes chacun pour convaincre les fantômes. Ils votent ensuite pour l\'héritier suprême. Souvenirs, promesses, excuses : tout est permis.';c.startLabel='La parole est à la défense';
  const suite=()=>{if(++i<2){c.actifs=[A[i]];etape(c,'p'+i,30);Scene.hot=[A[i]];return}c.actifs=null;etape(c,'vote',25)},juge=a=>{if(res)return;res=true;compter(c,a);if(c.sc[A[0]]===c.sc[A[1]])c.msg='Égalité : l\'envahisseur a tranché.';Scene.hot=[ordreBR(c)[0]];fete(c,true)};
  c.timeout=()=>c.ph==='vote'?juge({...Tel.ans}):suite();
  c.tel=()=>res?{key:'r',type:'info',q:'Les fantômes ont parlé',s:'Regardez la télé.'}:c.ph==='vote'?voteBR(c,'Qui mérite le trône ?','Vote secret, et définitif.',A.map(n=>({v:n,t:n})),juge):{...speak(c,A[i],'Pourquoi vous, et pas l\'autre ?',['J\'ai fini'],suite),s:'30 secondes pour séduire les fantômes.'};
  c.view=()=>res?rangs(c,x=>x+' voix'):c.ph==='vote'?`<div class="duelbr">${A.map(n=>jeton(n)).join('<i>ou</i>')}</div><p class="q">Les fantômes votent.</p>`:`<div class="jetons gros">${jeton(A[i])}</div><p class="q">Pourquoi ${esc(A[i])} mérite le trône ?</p>`;
  c.acts=()=>res?btn('Voir le verdict',()=>c.end(true,c.msg),'main'):c.ph==='vote'?'':btn('Terminé',suite,'main')}
};
/* écrire ou dessiner, puis voter : rien rendu, rien à espérer */
function creationBR(c,o){debutBR(c,o.s);c.ph='fait';const E={};let l=[],res=false;const bon=o.bon||((E,n)=>!!E[n]);
 const expo=()=>{if(c.ph!=='fait')return;l=shuf(c.o.gens.filter(n=>E[n]&&bon(E,n)));for(const n of c.o.gens)if(!l.includes(n)){c.sc[n]=-1;c.vit[n]=99999}if(l.length<2||c.o.br===1&&l.length<2)return c.end(true,'Presque personne n\'a rien rendu.');Snd.jingle();etape(c,'vote',28)},juge=a=>{if(res)return;res=true;compter(c,a);const g=ordreBR(c)[0];if(c.sc[g]>0){credit(g);o.bravo(g,E)}Scene.hot=[g];fete(c,true)};
 const t0=()=>c.t0=c.t0||performance.now();c.timeout=()=>c.ph==='fait'?expo():juge({...Tel.ans});
 c.tel=()=>{if(res)return{key:'r',type:'info',q:'Regardez la télé !',s:'Le classement est à la télé.'};if(c.ph!=='fait')return voteBR(c,o.q,'On ne vote pas pour soi.',l.map((n,k)=>({v:n,t:o.opt(E,n,k)})),juge);t0();return parier(c,atelier(c,'f',c.o.gens,o.tache,(n,v)=>{if(!o.sur(E,n,v))return false;c.vit[n]=performance.now()-c.t0;return true},expo,'Les autres créent encore.'))};
 c.view=()=>`${o.titre}${c.ph==='fait'?avance(c):o.carte(E,l,res)}${res?rangs(c,x=>x<0?'rien':x+' voix'):''}`;c.acts=()=>res?btn('Voir qui tombe',()=>c.end(true),'main'):c.ph==='fait'?passer_(c):''}
Object.assign(FAMILY,{b_quiz:'culture',b_vf:'culture',b_estim:'nombre',b_vite:'lettres',b_ordre:'culture',b_temoin:'oeil',b_chrono:'nombre',b_pareil:'plume',b_portes:'hasard',b_pouce:'geste',b_reflexe:'geste',b_replique:'plume',b_dessin:'dessin',b_tribunal:'vote',b_plaidoyer:'vote'});

/* ---- couronnement : chacun repart avec un titre, mort ou vif ---- */
function titresBR(w,ordre){const T={},S={},libre=()=>ordre.filter(n=>!T[n]),pl=(k,a,b=a+'s')=>`${k} ${k>1?b:a}`,don=(f,t,s,min=1)=>{const l=libre().filter(n=>f(fiche(n),n)>=min).sort((a,b)=>f(fiche(b),b)-f(fiche(a),a));if(l.length){T[l[0]]=t;S[l[0]]=s(fiche(l[0]),l[0])}},fav=x=>Object.entries(x.cibles).sort((a,b)=>b[1]-a[1])[0]||['',0];
 T[w]='Héritier suprême';S[w]=fiche(w).revenu?'Revenu d\'entre les morts pour prendre le trône':`${pl(fiche(w).gagnes,'épreuve gagnée','épreuves gagnées')}`;
 don(x=>x.prises,'Terreur des vivants',x=>`${pl(x.prises,'cœur arraché','cœurs arrachés')} grâce à ses pièges`,2);
 don(x=>x.paris,'Voyant de l\'au-delà',x=>`${pl(x.paris,'pari gagné','paris gagnés')} depuis l\'au-delà`,2);
 don(x=>x.sauves,'Ange gardien',x=>`${pl(x.sauves,'vie protégée','vies protégées')}`,2);
 don(x=>fav(x)[1],'Rancune éternelle',x=>`${fav(x)[1]} pièges pour ${fav(x)[0]}`,2);
 don(x=>x.revenu,'Aller-retour express',()=>'Mort, revenu, et mort encore');
 if(ordre[1]&&!T[ordre[1]]){T[ordre[1]]='À un cheveu du trône';S[ordre[1]]='Dernier adversaire de '+w}
 don(x=>x.prises,'Poltergeist confirmé',x=>`${pl(x.prises,'cœur arraché','cœurs arrachés')}`);
 don(x=>x.subis,'Aimant à pièges',x=>`${pl(x.subis,'piège subi','pièges subis')}`,3);
 don(x=>x.bides,'Courant d\'air',x=>`${pl(x.bides,'piège posé','pièges posés')}, aucune victime`,2);
 don(x=>x.sauves,'Bonne fée',x=>`${pl(x.sauves,'vie protégée','vies protégées')}`);don(x=>x.paris,'Petit devin',()=>'1 pari gagné');
 /* le piège préféré de chaque fantôme, un titre par piège */
 for(const k of shuf(Object.keys(PIEGES)))don(x=>{const m=Math.max(0,...Object.values(x.armes));return m&&x.armes[k]===m?m:0},TITRES_PIEGE[k],x=>`${x.armes[k]} × « ${PIEGES[k][0].toLowerCase()} »`);
 don(x=>x.subis,'Victime officielle',x=>pl(x.subis,'piège subi','pièges subis'),2);
 {const p=ordre[ordre.length-1];if(!T[p]){T[p]='Doyen des fantômes';S[p]='Le premier à passer de l\'autre côté'}}
 don(x=>x.gagnes,'Étoile filante',x=>pl(x.gagnes,'épreuve gagnée','épreuves gagnées'));
 const R=shuf(TITRES_BR);libre().forEach((n,i)=>{const x=fiche(n);T[n]=R[i%R.length];S[n]=x.pieges?pl(x.pieges,'piège posé','pièges posés'):x.anges?pl(x.anges,'protection'):'N\'a dérangé personne'});return{T,S}}
function classementBR(w){const B=G.br,l=[w,...[...B.morts].reverse().filter(n=>n!==w)];return[...new Set([...l,...G.names])].filter(n=>G.names.includes(n))}
/* le fantôme le plus utile : un piège réussi vaut deux, un pari ou une protection un */
const roiFantome=(w)=>{const s=n=>{const x=fiche(n);return x.prises*2+x.paris+x.sauves},l=G.names.filter(n=>n!==w).sort((a,b)=>s(b)-s(a));return l.length&&s(l[0])>0?l[0]:null};
function brFin(w){const B=G.br,I=INVADERS[G.inv],ordre=classementBR(w),{T,S}=titresBR(w,ordre),f=roiFantome(w);G.on=false;G.step=G.total;Tel.idle();store.set('types',G.kinds);store.set('partie',null);clearT();sabUI();G.caught=[];B.roi=w;syncPeople();Scene.hot=null;Scene.bossTo=0;Scene.place=Scene.oldPlace=null;Scene.side=1;Snd.level=2;Scene.good();Snd.good();Snd.say(`${w} devient l'héritier suprême.`);
 G.fin={win:true,titles:T,q:Object.fromEntries(ordre.map((n,i)=>[n,i?`${i+1}e sur ${ordre.length}`:'Le trône est à vous !'])),s:S};hud();
 show(`<div class="panel fin"><div class="body"><div class="sacre">${CROWN}${tete(w)}<div><h1 class="verdict" style="color:var(--a)">${esc(w)}</h1><p class="q">Héritier suprême, seul humain épargné par ${I.one}.</p></div></div>${f?`<p class="lead">Fantôme suprême : <span class="who">${esc(f)}</span>, ${T[f][0].toLowerCase()+T[f].slice(1)}.</p>`:''}<div class="credits ${ordre.length>13?'many huge':ordre.length>7?'many':''}">${ordre.slice(1).map((n,i)=>`<div>${tete(n)}<span><b>${i+2}. ${esc(n)}</b>${T[n]}<small>${esc(S[n])}</small></span></div>`).join('')}</div></div><div class="foot">${btn('Rejouer avec le même groupe',()=>{halt();start()},'main')}${(G.album||[]).length?btn('Voir l\'album',album):''}${btn('Accueil',title,'quiet')}</div></div>`,1);ajuste();
 const party=n=>{if(!G||G.on)return;Scene.confetti();Scene.cheer=3;if(n)later(()=>party(n-1),1600)};later(()=>party(6),500)}
