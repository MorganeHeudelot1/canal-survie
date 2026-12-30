/* ===== SOUVENIRS =====
   Ce que les invités créent pendant la partie revient plus tard, là où on ne l'attend pas.
   G.album : dessins ; G.memo : ce qui s'est dit ou voté, pour le quiz de la soirée. */
const alleger=S=>S.map(s=>s.map(p=>p.map(Math.round)).filter((p,i,l)=>!i||p[0]!==l[i-1][0]||p[1]!==l[i-1][1]));
const lireTrait=v=>String(v).slice(1).split(';').map(p=>p.split(',').map(Number)).filter(p=>p.length===2&&p.every(z=>z>=0&&z<=100));
/* un dessin vaut le coup d'être gardé s'il y a un minimum de trait */
const assez=S=>S.reduce((a,s)=>a+s.length,0)>3;
function garder(n,th,S,prix,sujet){if(!G||!assez(S))return;const l=G.album=G.album||[];l.push({n,th,s:alleger(S),prix,sujet,j:G.nch||0,vu:0});if(l.length>24)l.splice(Math.max(0,l.findIndex(x=>!x.prix)),1)}
const IMG=new Map();
function image(d,w=460){const k=d.n+d.th+d.s.length+w;if(IMG.has(k))return IMG.get(k);const h=Math.round(w*.7),q=document.createElement('canvas');q.width=w;q.height=h;const g=q.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,w,h);g.lineCap=g.lineJoin='round';g.lineWidth=w/52;g.strokeStyle='#10131f';for(const s of d.s){g.beginPath();s.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x*w/100,y*h/100));if(s.length===1)g.lineTo(s[0][0]*w/100+.1,s[0][1]*h/100);g.stroke()}const u=q.toDataURL();IMG.set(k,u);return u}
/* une question pour plus tard ; jamais sur les verres, ni sur qui a refusé quoi */
const memo=(q,good,opts)=>{if(G)(G.memo=G.memo||[]).push({q,good,opts})};

/* colonnes et largeur, pour que toutes les rangées tiennent en hauteur */
const cadre=n=>{const k=n<5?n:n<7?3:n<9?4:n<11?5:n<13?6:7;return`grid-template-columns:repeat(${k},1fr);width:min(100%,${Math.round(k/Math.ceil(n/k)*66)}vh);margin:0 auto`};
/* ---- la galerie : tout le monde dessine, puis le groupe remet deux prix ---- */
function galerie(c,camps){const P=pick(Tel.here()),th=draw(THEMES,'themes').replaceAll('{P}',P),perso=th.includes(P),X=[];while(X.length<2){const x=draw(PRIX,'prix');if(!X.includes(x))X.push(x)}const S={};let L=[],i=0,res=null;const gagne=[];c.fixe=1;c.nobonus=true;c.time=55;c.ph='dessine';c.pts=[0,0];
 c.rule=`Tout le monde dessine la même chose, en 55 secondes. Les dessins sont exposés <b>sans les noms</b>, puis vous remettez deux prix.${camps?' Chaque voix reçue rapporte à votre camp.':' Pour réussir, un dessin doit rassembler au moins 30 % des voix.'} Attention : ce que vous dessinez pourra être retenu contre vous.`;c.startLabel='À vos crayons';
 const expo=()=>{if(c.ph!=='dessine')return;L=shuf(Object.keys(S).filter(n=>assez(S[n])));if(L.length<2){c.win=-1;return c.end(false,'Pas assez de dessins. Les murs du musée restent vides.')}Snd.jingle();stepTo(c,'vote',22)};
 const juge=a=>{if(res)return;const r=rank(a),n=Math.max(1,Object.keys(a).length);res={r,w:r.length?r[0][0]:null,k:r.length?r[0][1]:0,n};if(camps)for(const v of Object.values(a)){const t=teamOf(v);if(t!=null)c.pts[t]++}if(res.w){gagne.push(res);(S[res.w].prix=S[res.w].prix||[]).push(X[i]);credit(res.w);file(res.w,`prix « ${X[i].toLowerCase()} » pour un dessin`)}Scene.hot=res.w?[res.w]:null;Scene.cheer=1.6;Snd.good();c.hold=true;c.draw();auto(c,next,6500)};
 const next=()=>{if(!res)return;res=null;Scene.hot=null;if(++i<2)return stepTo(c,'vote',22);for(const n of[...L].sort((a,b)=>!!S[a].prix-!!S[b].prix))garder(n,th,S[n],S[n].prix&&S[n].prix[0],perso?P:null);c.win=winner(c.pts);c.end(gagne.some(x=>x.k>=2&&x.k/x.n>=.3),camps?`${c.pts[0]} voix à ${c.pts[1]}.`:'')};
 c.timeout=()=>c.ph==='dessine'?expo():juge({...Tel.ans});
 c.tel=()=>c.ph==='dessine'?{key:'g',type:'dessin',q:`Dessinez : ${th}`,s:'Pas de lettres. Personne ne saura que c\'est vous… pour l\'instant.',b:['J\'ai fini'],on:(n,v)=>{v=String(v);if(v==='~!'){S[n]=[];return}if(v[0]==='~'){const s=lireTrait(v);S[n]=S[n]||[];if(s.length&&S[n].length<1500)S[n].push(s);return}const q=Tel.cur;q.prive=q.prive||{};q.prive[n]={type:'info',q:'C\'est dans la boîte',s:'Regardez les autres souffrir.'};Snd.tock();Tel.push();const e=$('#gn');if(e)e.textContent=Object.keys(q.prive).length;if(!Tel.voters().length)expo()}}:res?{key:'r'+i,type:'info',q:res.w?`Prix remis à ${res.w}`:'Personne n\'a voté',s:'Un discours, peut-être ?'}:{key:'v'+i,type:'choix',direct:1,sansSoi:1,q:X[i],s:'Quel dessin mérite ce prix ? Votre propre dessin n\'est pas dans la liste.',options:L.map((n,k)=>({v:n,t:`Dessin ${k+1}`})),done:(_,a)=>juge(a)};
 const im=n=>image({n,th,s:S[n]});
 c.view=()=>c.ph==='dessine'?`<p class="lead">Dessinez sur votre téléphone :</p><p class="word" style="font-size:3.4rem">${esc(th)}</p><p class="q"><span id="gn">0</span> sur ${Tel.here().length} ont fini</p>`:`${camps&&res?board(c):''}${res?`<p class="lead">${esc(th)}</p>`:''}${res?`<p class="q">Prix « ${esc(X[i])} »</p>${res.w?`<div class="laureat"><img src="${im(res.w)}" alt=""><div><b>${esc(res.w)}</b><span>${res.k} ${res.k>1?'voix':'voix'} sur ${res.n}</span></div></div>`:'<p class="lead">Aucune voix. Le jury est en grève.</p>'}`:`<p class="q">Prix « ${esc(X[i])} » : quel dessin ?</p><div class="expo" style="${cadre(L.length)}">${L.map((n,k)=>`<div><img src="${im(n)}" alt="Dessin ${k+1}"><b>${k+1}</b></div>`).join('')}</div>`}`;
 c.acts=()=>res?btn(i?'Voir le résultat':'Prix suivant',next,'main'):''}

/* ---- le quiz de la soirée : toutes les réponses se sont passées dans la pièce ---- */
function questionsSoir(){const R=roster(),noms=n=>shuf([n,...shuf(R.filter(x=>x!==n)).slice(0,3)]).map(x=>({v:x,t:x})),l=[],A=(G.album||[]).filter(d=>R.includes(d.n)),html=d=>`<div class="piece"><img src="${image(d)}" alt=""></div>`;
 for(const d of shuf(A).slice(0,2))l.push({q:'Qui a dessiné ça ?',html:html(d),good:d.n,opts:noms(d.n),d:1});
 const M=shuf(A.filter(d=>d.prix))[0];if(M)l.push({q:'Quel prix ce dessin a-t-il gagné ?',html:html(M),good:M.prix,opts:shuf([M.prix,...shuf(PRIX.filter(x=>x!==M.prix)).slice(0,3)]).map(x=>({v:x,t:x})),d:1});
 for(const m of shuf(G.memo||[])){if(!m.opts&&!R.includes(m.good))continue;l.push({q:m.q,good:m.good,opts:m.opts||noms(m.good)})}
 const D=shuf(l.filter(x=>x.d)),E=l.filter(x=>!x.d),out=[];while(out.length<4&&(D.length||E.length)){if(E.length)out.push(E.shift());if(out.length<4&&D.length)out.push(D.shift())}return out}
const KIND6={
 galerie(c){galerie(c)},d_galerie(c){galerie(c,1)},
 d_souvenir(c){c.rule='Quatre questions sur <b>ce qui s\'est passé ce soir</b>, dans cette pièce. Il fallait suivre. La part de bonnes réponses de chaque équipe fait son score.';percent(c,questionsSoir(),30)},
 souvenir(c){const Q=questionsSoir();mcq(c,Q,Math.max(1,Q.length-1));c.pq=18;c.rule='Des questions sur <b>ce qui s\'est passé ce soir</b>, dans cette pièce. Une seule erreur autorisée. Il fallait suivre.';c.view=c.ui;c.tel=c.ask}
};
/* quand la galerie et le quiz de la soirée tombent-ils ? */
function momentGalerie(cat){if(!G||G.duo||Tel.here().length<3)return null;if(!G.gal&&G.step>0&&(cat==='defi'||cat==='perso')){G.gal=1;return'galerie'}if(!G.souv&&G.step>=G.total*.6&&questionsSoir().length>3){G.souv=1;return'souvenir'}return null}
function mancheSouvenir(){const D=G.duo;if(!duoLive())return null;if(!D.gal&&D.round>=(D.galAt||1)){D.gal=1;return'd_galerie'}if(!D.souv&&D.round>=G.total-3&&questionsSoir().length>3){D.souv=1;return'd_souvenir'}return null}

/* ---- le clin d'œil : un ancien dessin ressurgit à côté de l'écran, sans rien bloquer ---- */
let clinT=0,clinN=0;
function clin(force,texte){const A=(G&&G.on&&G.album||[]),l=A.filter(d=>force||d.j<(G.nch||0));if(!l.length)return;clinN++;if(!force&&(performance.now()-clinT<30000||Math.random()>.35+clinN*.25))return;clinT=performance.now();clinN=0;
 const d=l.map(x=>[x,x.vu*3-(x.prix?1:0)+Math.random()]).sort((a,b)=>a[1]-b[1])[0][0];d.vu++;const t=(texte||draw(CLINS,'clins',x=>(!x.includes('{X}')||!!d.prix)&&(!x.includes('{P}')||!!d.sujet))).replaceAll('{A}',d.n).replaceAll('{T}',d.th).replaceAll('{X}',d.prix||'').replaceAll('{P}',d.sujet||'').replaceAll('{I}',INVADERS[G.inv].one);
 $('#clin')?.remove();const e=document.createElement('div');e.id='clin';e.innerHTML=nb(`<img src="${image(d)}" alt=""><p>${esc(t)}</p>`);setTimeout(()=>{if(!G||!G.on)return;document.body.append(e);Snd.jingle()},force?300:900);setTimeout(()=>e.remove(),force?13000:11000)}
/* un dessin sert de projectile, de leurre ou de parasite quand il y en a un */
const intrusDessin=n=>shuf(G.album||[]).slice(0,n).map(d=>image(d,300));
function album(){const l=[...(G.album||[])].sort((a,b)=>!!b.prix-!!a.prix);modal(`<div class="head"><h2>L'album de la soirée</h2></div><div class="body"><div class="expo" style="grid-template-columns:repeat(${l.length>12?8:l.length>8?6:4},1fr)">${l.map(d=>`<div><img src="${image(d)}" alt=""><small><strong>${esc(d.n)}</strong>, ${esc(d.th[0].toLowerCase()+d.th.slice(1))}${d.prix?`. Prix « ${esc(d.prix)} »`:''}</small></div>`).join('')}</div></div><div class="foot">${btn('Fermer l\'album',()=>modal(''),'main')}</div>`)}
