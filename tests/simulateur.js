// Une horloge virtuelle : une partie d'une demi-heure se joue en quelques secondes.
(()=>{let now=0,id=1;const q=new Map();const add=(f,ms,rep)=>{const i=id++;q.set(i,{f,at:now+Math.max(1,+ms||0),rep,i});return i};
window.__real=window.setTimeout.bind(window);
window.setTimeout=(f,ms,...a)=>add(()=>f(...a),ms);window.setInterval=(f,ms)=>add(f,ms,Math.max(1,ms));window.clearTimeout=window.clearInterval=i=>{q.delete(i)};
window.requestAnimationFrame=f=>add(()=>f(now),50);performance.now=()=>now;
window.__adv=ms=>{const end=now+ms;for(;;){let b=null;for(const t of q.values())if(t.at<=end&&(!b||t.at<b.at||t.at===b.at&&t.i<b.i))b=t;if(!b)break;now=Math.max(now,b.at);if(b.rep)b.at=now+b.rep;else q.delete(b.i);b.f()}now=end};window.__now=()=>now})();

/* Exécuté dans la page : des invités simulés répondent sur de faux téléphones, à une vitesse humaine. */
window.jouerParties=async cfg=>{
 const R=Math.random,U=(a,b)=>a+R()*(b-a),LN=(m,s)=>m*Math.exp(s*(Math.sqrt(-2*Math.log(R()||1e-9))*Math.cos(6.283*R()))),P=l=>l[Math.floor(R()*l.length)];
 for(const k of Object.keys(Snd))if(typeof Snd[k]==='function')Snd[k]=()=>{};Scene.frame=()=>{};Scene.go=(pl,cb)=>{Scene.cb=cb;setTimeout(()=>{Scene.cb=null;cb()},3100)};
 const N='Léa,Karim,Jules,Sofia,Tom,Inès,Maxime,Zoé,Paul,Nora,Yanis,Alex'.split(',').concat('Rose,Hugo,Emma,Louis,Jade,Adam,Chloé,Bob'.split(',')).slice(0,cfg.n),skill=Object.fromEntries(N.map(n=>[n,U(-.12,.12)]));
 if(cfg.noms)N.splice(0,N.length,...cfg.noms);Tel.dispo=true;Tel.room={code:'ABCD',cle:'x'};Tel.base='http://192.168.1.10:5173';Tel.players=N.map((x,i)=>({id:i,name:x,nom:x,la:true}));Tel.push=()=>{};conf.auto=false;conf.hote=N[0];
 const PERF=new Set(['code','calc','memo','intrus','anagram','rebus','zoom','bombe','mime','taboo','maze','liste','chrono','tele','challenge','rescue','solo','dessin','fragments','riddle','d_dessin','d_mime','d_liste','d_reflexe']);
 const PS={code:.55,calc:.7,memo:.55,intrus:.7,anagram:.65,rebus:.75,zoom:.7,bombe:.65,mime:.65,taboo:.65,maze:.65,liste:.7,chrono:.55,tele:.5,challenge:.72,rescue:.6,solo:.7,dessin:.65,fragments:.5,riddle:.5};
 const know=(q,k)=>{const x=QUIZ.find(y=>y[1]===q);if(x)return DROLES.includes(x)?[0,.85,.64,.45][x[0]]:[0,.88,.58,.4][x[0]];return{vrai:.68,d_vf:.68,temoin:.52,ordre:.45,tete:.48}[k]||.5};
 const words=()=>UI.textContent.trim().split(/\s+/).length;
 window.__chaos=[];if(cfg.noms)N.splice(0,N.length,...cfg.noms);N.forEach(n=>skill[n]??=0);const out=[];let gagnes=0;{const g0=gain;gain=()=>{const a=G.tokens,r=g0();if(G.tokens>a)gagnes++;return r}}
 for(let g=0;g<cfg.games;g++){
  __chaos.length=0;Tel.players=N.map((x,i)=>({id:i,name:x,nom:x,la:true}));conf.hote=N[0];conf.names=[...N];conf.len=cfg.len;conf.level=cfg.level;conf.alc=!!cfg.alc;conf.duo=!!cfg.duo;conf.amis=!!cfg.amis;conf.br=!!cfg.br;clearT();setup();clearT();start();const texteFaux=new Set();
  const t0=__now(),plans=new Map(),done=new Set(),kinds=[],over={},g0=gagnes,J=[0,0];let chute=null,lastUI='',safety=0,finT=0,etat='';
  const send=(n,v,k)=>{if(!Tel.co(n))return;/* invité malveillant : ce que le serveur laisserait passer, texte ou nombre */if(cfg.pieges&&R()<.35){/* une réponse refusée est retentée, comme le ferait une vraie personne */const vrai=v,q0=Tel.cur;setTimeout(()=>{if(Tel.cur===q0&&q0&&!q0.fini&&!(n in Tel.ans))Tel.recv({id:N.indexOf(n),k:k||q0.key,v:vrai})},2000);v=['<x-mal>a</x-mal>','<img src=x onerror=1>','"><x-mal>','constructor','__proto__',1e308,-1,'','~<x-mal>;1,2','~1e999,3;4,5'][Math.floor(R()*10)]}Tel.recv({id:N.indexOf(n),k:k||(Tel.cur&&Tel.cur.key),v})};
  const at=(key,s,f)=>{if(!plans.has(key))plans.set(key,{at:__now()+s*1000,f})};
  while(safety++<40000){
   __adv(250);const now=__now();
   if(G.fin||(!G.on&&G.duo&&G.duo.end)){if(!finT)finT=now;if(now-finT>1000)break;continue}
   const c=C,q=Tel.cur,openQ=q&&!q.fini&&q.type!=='info',run=c&&c.running&&!c.over,k=c&&c.o.kind;
   const html=UI.innerHTML,uiSig=UI.textContent.replace(/\d+/g,'').slice(0,120)+(c?c.uid:'')+(c&&c.hold?'H':'');
   const newScreen=uiSig!==lastUI;if(newScreen){lastUI=uiSig;for(const x of[...plans.keys()])if(x[0]==='B')plans.delete(x)}
   // --- humains
   if(MO.innerHTML){at('M'+MO.textContent.length,U(4,8),()=>{const m=[...MO.querySelectorAll('button')].filter(x=>!/Retour|Annuler|Arrêter|Quitter|quitter|Recommencer|réglages/.test(x.textContent));m.length?P(m).click():modal('')})}
   else{
    if(run&&PERF.has(k)&&!c.hold&&!(q&&q.jury&&k==='liste'&&c.items&&c.items.length)){at('P'+c.uid,0,()=>{const ok=R()<(PS[k]||.6),wrong=['code','calc','bombe','memo','riddle','fragments','chrono'].includes(k);if(k[1]==='_')c.win=R()<.5?0:1;const d=k==='d_liste'?c.time+U(6,14):k==='d_reflexe'?c.time:k==='d_dessin'||k==='d_mime'?U(2,3.6)*U(20,36):k==='challenge'||k==='solo'||k==='rescue'?c.time*U(.55,.95)+5:k==='tele'?U(35,55):ok?c.time*U(.35,.95):wrong?c.time*U(.5,1):1e6;at('Q'+c.uid,d,()=>{if(C===c&&!c.over){if(k==='liste')c.o._j=1;c.end(ok)}})})}
    else if(run&&PERF.has(k)&&c.hold&&c.left<=0){at('Z'+c.uid,U(3,6),()=>{if(C===c&&!c.over)c.end(R()<.3)})}
    else if(k==='d_chefs'&&run&&!c.hold&&q&&q.prive){Object.keys(q.prive).forEach(n=>at('X'+q.key+n,LN(9,.2),()=>{if(Tel.cur===q)q.prive[n].on(U(5500,12000))}))}
    /* ateliers privés : chacun dessine, écrit ou choisit de son côté */
    else if((run&&(k in KIND7||k in KIND8)||G.br&&!c)&&q&&q.prive&&Object.values(q.prive).some(x=>x.type!=='info')){for(const n in q.prive){const w=q.prive[n],K='W'+q.key+n+(c?'':w.q);if(w.type==='info'||done.has(K))continue;done.add(K);if(R()<.04)continue;const mot=k==='b_vite'&&w.type==='texte'&&(REBUS.find(x=>x[0]===document.querySelector('.emo')?.textContent)?.[1]||WORDS.map(x=>x[1]).find(y=>[...y].sort().join('')===w.q.split(' ').sort().join('')));if(mot&&R()<.25)continue;at(K,w.type==='stop'?LN(9,.2):w.type==='tri'?LN(15,.3):w.type==='nombre'?LN(10,.35):mot?LN(15,.5):!c?U(3,9):w.type==='dessin'?c.time*U(.45,1.1):w.type==='textes'?U(35,80):w.type==='texte'?c.time*U(.3,1):U(5,16),()=>{if(Tel.cur!==q)return;if(w.type==='dessin'){for(let i=0;i<12;i++)send(n,`~${Math.floor(R()*13)}.${i%3}.1|`+[1,2,3,4,5].map(()=>U(5,95).toFixed(1)+','+U(5,95).toFixed(1)).join(';'));send(n,'~<');send(n,'J\'ai fini')}else if(mot)send(n,mot);else if(w.type==='stop')send(n,U(5000,12000));else if(w.type==='tri')send(n,P(['ABCD','BADC','CADB','DCBA']));else if(w.type==='nombre')send(n,Math.round(w.min+(w.max-w.min)*U(.05,.6)));else send(n,w.type==='textes'?'J\'ai vécu un an dans un phare en Bretagne\nJe déteste profondément le fromage de chèvre\nJ\'ai gagné un concours de cri de mouette':w.type==='choix'?P(w.options).v:P(['Une vache qui danse sur une table de billard','Mon oncle','J\'ai dormi dans une gare parce que j\'avais confondu les deux villes du même nom, à six cents kilomètres','Un chat déguisé en facteur']).slice(0,(w.max||60)-3)+Math.floor(R()*99))})}}
    else if(/galerie/.test(k||'')&&run&&c.ph==='dessine'&&q&&q.type==='dessin'){Tel.voters().forEach(n=>{const K='G'+q.key+n;if(done.has(K))return;done.add(K);at(K,U(28,58),()=>{if(Tel.cur!==q)return;send(n,'~10,10;50,50;70,20;30,60;20,80');if(Tel.cur===q)send(n,"J'ai fini")})})}
    else if(k==='d_mytho'&&run&&c.ph==='choix'&&q&&q.prive){Object.keys(q.prive).forEach(n=>at('X'+q.key+n,U(7,16),()=>{if(Tel.cur===q)q.prive[n].on(P(['0v','1f','2f']))}))}
    else if(openQ&&(q.done||q.on)&&!(run&&PERF.has(k)&&!q.jury)){
     const V=[...Tel.voters(),...Object.keys(q.prive||{})];
     if(q.type==='carte'&&q.feu){for(const n of V)if(R()<(k==="d_corde"||k==='b_pouce'?.9:.12)){if(/^sw/.test(q.key)){const b=[...document.querySelectorAll('.swarm button:not(.hit) span')].some(s=>s.textContent===n);if(!b||R()<.3){continue}}send(n,'x')}}
     else if(k==='d_vite'){const e=document.querySelector('.emo'),K='V'+q.key;if(!done.has(K)){done.add(K);const best=V.map(n=>[LN(e?16:20,.6)/(R()<.55?1:.25),n]).sort((a,b)=>a[0]-b[0])[0];at(K,best[0],()=>{const w=e?REBUS.find(x=>x[0]===e.textContent)?.[1]:WORDS.map(x=>x[1]).find(w=>[...w].sort().join('')===q.q.split(' ').sort().join(''));;if(Tel.cur===q)send(best[1],w)})}}
     else for(const n of V){const K='A'+q.key+n;if(done.has(K))continue;done.add(K);const nw=(q.q+' '+(q.s||'')).split(/\s+/).length+(q.options||[]).map(o=>o.t).join(' ').split(/\s+/).length*.4;
      let d=q.type==='carte'?U(22,55):q.type==='texte'?LN(13,.4):q.type==='nombre'?LN(10,.35):q.type==='tri'?LN(14,.3):q.type==='dessin'?20:1.2+Math.min(nw,45)*.2+LN(2.2,.5);if(R()<.04)d+=U(5,18);
      const ans=()=>{if(Tel.cur!==q||q.fini)return;let v;if(q.type==='carte')v=q.b.find(x=>/fini/.test(x))||q.b[0];else if(q.type==='texte'){const m=/deviner : (.+)$/.exec(q.q);if(m){window.__w=m[1];v=P(['truc','grand','rond','animal','bruit','ville','peur','fête','rouge','nuit','froid','drôle','vieux','manger','rapide','maison'])}else if(/Quel est le mot/.test(q.q))v=R()<.6?window.__w:'bidule';else v=P(['Un chat déguisé','Rien du tout','Mon ex','Une raclette à minuit','Un train raté'])+Math.floor(R()*99)}
       else if(q.type==='nombre'){const x=ESTIM.find(e=>e[0]===q.q);v=x?Math.round(Math.max(x[3],Math.min(x[4],x[1]*Math.exp(U(-.45,.45))))):Math.round(q.min+(q.max-q.min)*U(.2,.7))}
       else if(q.type==='tri')v=R()<know('', 'ordre')+skill[n]?c.answer:'BADC';
       else{let o=q.options.filter(o=>!(q.sansSoi&&o.v===n)&&!(q.camp&&teamOf(o.v)!==teamOf(n))),good;if(run&&c.answer!==undefined&&!/^(dossier|mytho|auteur|dilemma)$/.test(k)&&!/-2$/.test(q.key)){if(k==='vrai')good=c.answer;else if(typeof c.answer==='number')good=(o.find(x=>x.l==='ABCD'[c.answer])||q.options[c.answer]||{}).v}
        if(good!==undefined&&o.some(x=>x.v===good)){v=R()<know(q.q,k)+skill[n]?good:P(o).v}else if(q.sansSoi){const fav=o[[...q.q].reduce((a,x)=>a+x.charCodeAt(0),0)%o.length];v=R()<.42?fav.v:P(o).v}else if(/^pa/.test(q.key))v=R()<.45?'t':'a';else if(/^t[od]/.test(q.key))v=R()<.45?0:R()<.8?1:2;else v=P(o).v}
       send(n,v)};
      at(K,d,ans)}
     // l'hôte compte les votes si ça traîne : non simulé
    }
    if(G.duo&&G.duo.side){const s=G.duo.side,L=phones(s.i);if(s.t==='miroir'){if(run&&q&&!q.fini&&q.type!=='info'&&!q.parent&&!(q.pour&&q.pour.length===1))L.forEach(n=>{const K='I'+q.key+n;if(done.has(K))return;done.add(K);at(K,LN(7,.4),()=>{if(c.bon){const m=s.rep[q.key]=s.rep[q.key]||{};m[n]=R()<.55}})})}else if(s.t==='choix'){if(run)L.forEach(n=>{const K='S'+s.k+n;if(done.has(K))return;done.add(K);at(K,LN(5,.4),()=>{Tel.recv({id:N.indexOf(n),k:s.k,v:R()<.6?'1':'0'})})})}else L.forEach(n=>{if(run&&R()<.75){Tel.recv({id:N.indexOf(n),k:s.k,v:'x'})}})}
    /* des téléphones muets : l'hôte finit par compter les votes reçus */
    if(cfg.pieges){const b=$('#tvb');if(b&&!b.disabled&&Tel.cur&&performance.now()-(Tel.cur.t0||0)>45e3&&!MO.innerHTML)b.click()}
    if(!openQ||(c&&!c.running)){const F=[...UI.querySelectorAll('.foot button,.hero .row button,.path')].filter(b=>!b.disabled&&!/Retour|Accueil|Quitter|Compter|Relancer|Jouer le joker|Mélanger|Retirer|Passer \(/.test(b.textContent)&&!b.closest('#curse'));
     if(F.length&&!(run&&!c.hold&&k!=='dilemma')&&!Scene.cb){const w=words(),phys=/bu$/.test(F[0].textContent.trim())?U(30,55):/gage/i.test(F.map(b=>b.textContent).join())?U(12,30):0;
      const d=run?U(4,9):phys||Math.min(34,3+w*.32)*U(.9,1.6);at('B',d,()=>{const m=F.filter(b=>b.classList.contains('main'));const b=m.length&&R()<.9?m[0]:P(F);if(b.isConnected)b.click()})}}
   }
   for(const[x,p]of[...plans])if(now>=p.at){plans.delete(x);p.f()}
   if(run&&!c.hold&&!c.nobonus&&!MO.innerHTML&&G.tokens&&c.left<c.time*.4&&R()<.03)joker(c);
   // --- chaos : coupures, départs, retards, page rechargée, étape passée
   if(cfg.chaos&&G&&G.on){const r=R();
    if(r<.004){const p=P(Tel.players);p.la=false;__chaos.push([now+U(3,40)*1000,p])}
    for(const x of[...__chaos])if(now>=x[0]){x[1].la=true;__chaos.splice(__chaos.indexOf(x),1);Tel.list(Tel.players)}
    if(r>.9996&&roster().length>4){const n=P(roster());if(canDrop(n)){dropGuest(n);Tel.players=Tel.players.filter(p=>p.name!==n);syncPeople()}}
    if(r>.9992&&r<.9995&&roster().length<18){const n='Tard'+N.length;N.push(n);skill[n]=0;Tel.players.push({id:N.length-1,name:n,nom:n,la:true});Tel.list(Tel.players)}
    if(r>.998&&r<.999&&!['roulette','intro'].includes(G.phase)){cfg.passes=(cfg.passes||0)+1;passer()}
    else if(r>.997&&r<.998&&!['roulette','intro'].includes(G.phase)){const s=JSON.parse(localStorage.getItem('canal-survie-partie'));if(s&&s.on&&s.inv){cfg.recharges=(cfg.recharges||0)+1;Tel.idle();halt();G=null;title();resume(s)}}}
   // --- contrôles
   if(newScreen){const m=/\bundefined\b|\bNaN\b|\[object|\bnull\b/.exec(UI.textContent+MO.textContent);if(m)texteFaux.add(m[0]+' : '+UI.textContent.slice(0,160));if(document.querySelector('x-mal,[onerror]'))texteFaux.add('balise injectée : '+(document.querySelector('x-mal,[onerror]').parentElement.outerHTML.slice(0,300)))}
   const bd=UI.querySelector('.body');if(newScreen&&bd&&innerWidth>700&&bd.scrollHeight>bd.clientHeight+3)over[(UI.querySelector('h2,h1')||{}).textContent+(c?' ('+k+')':'')]=`${bd.scrollHeight-bd.clientHeight} px, zoom ${bd.style.zoom||1}, ${bd.textContent.slice(0,300)}`;
   if(G.on&&(G.hearts<0||G.hearts>G.max||G.tokens<0||isNaN(G.hearts)))etat=JSON.stringify([G.hearts,G.max,G.tokens]);
   if(chute==null&&G.duo&&!G.duo.fin&&G.duo.teams.some(t=>t.out))chute=G.duo.round/G.total;
   if(G.tokens>1)etat='trop de jokers';if(G.duo&&G.on)[0,1].forEach(i=>{const x=tv_(i).tokens;if(x>(J[i]||0))gagnes++;J[i]=x});
   if(run&&kinds[kinds.length-1]?.u!==c.uid)kinds.push({u:c.uid,k})
  }
  out.push({br:G.br&&{r:G.br.r,res:G.br.res,revenus:G.names.filter(n=>fiche(n).revenu).length,titres:G.fin&&G.names.map(n=>G.fin.titles[n]),manque:G.fin?G.names.filter(n=>!G.fin.titles[n]||!G.fin.s[n]||!G.fin.q[n]).length:0,vivants:vivants().length,morts:G.br.morts.length,duel:G.br.fin&&Object.values(G.br.fin.p)},textes:[...texteFaux],passes:cfg.passes,recharges:cfg.recharges,fini:!!(G.fin||G.duo&&G.duo.end),min:(finT-t0)/60000,win:G.fin&&G.fin.win,jokers:gagnes-g0,coeurs:G.hearts,chute,fin:G.duo&&G.duo.end,out:G.duo&&G.duo.teams.map(t=>t.out),boss:G.boss&&[G.boss.win,G.boss.lose,...(G.boss.k||[])],kinds:kinds.map(x=>x.k),over,etat,bloque:safety>=40000?UI.textContent.slice(0,200)+' | '+(C&&C.o.kind)+' | '+JSON.stringify(Tel.cur&&{k:Tel.cur.key,t:Tel.cur.type,a:Tel.ans}):''});
  await new Promise(r=>__real(r,0));title()}
 return out};
