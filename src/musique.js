/* ===== LA MUSIQUE =====
   Dix morceaux de styles différents, joués par de petits instruments de synthèse.
   La mélodie de chaque morceau est recomposée à chaque passage : on n'entend jamais deux fois exactement la même chose.
   L'arrangement suit le jeu : complet en balade, basse et rythme légers quand le groupe réfléchit, tension en fin de chrono. */

/* accords : demi-tons au-dessus de la tonique, puis la couleur */
const COULEURS={M:[0,4,7],m:[0,3,7],M7:[0,4,7,11],m7:[0,3,7,10],D7:[0,4,7,10],m6:[0,3,7,9],S6:[0,4,7,9],m9:[0,3,10,14],o:[0,3,6,9],P:[0,7,12]};
const GAMMES={maj:[0,2,4,5,7,9,11],min:[0,2,3,5,7,8,10],dor:[0,2,3,5,7,9,10],har:[0,2,3,5,7,8,11],phr:[0,1,3,5,7,8,10],mix:[0,2,4,5,7,9,10]};
/* o : oscillateurs [forme, rapport, volume, désaccord] ; lp : filtre [départ, arrivée, durée] ; a attaque ; s tenue (0 = son pincé) ; r fin ; e écho ; w réverbération */
const INST={
 flute:{o:[['sine',1,1,0],['triangle',2,.1,0]],a:.05,s:.8,r:.12,vib:5,w:.3,v:.9},
 vibra:{o:[['sine',1,1,0],['sine',4,.16,0]],a:.004,s:0,dec:1.3,w:.35,v:.95},
 marimba:{o:[['sine',1,1,0],['sine',3.9,.22,0]],a:.003,s:0,dec:.34,w:.2,v:1.15},
 piano:{o:[['triangle',1,.8,0],['sine',2,.3,3],['sawtooth',1,.12,-4]],lp:[3200,900,.5],a:.004,s:0,dec:.8,w:.15,v:.8},
 clavier:{o:[['sine',1,1,0],['sine',2,.25,4],['sine',7,.05,0]],a:.004,s:0,dec:1.1,w:.2,v:.9},
 clavinet:{o:[['square',1,.5,0],['sawtooth',1,.4,6]],lp:[2600,500,.14],a:.003,s:0,dec:.2,w:.08,v:.7},
 guitare:{o:[['triangle',1,.8,0],['sawtooth',1,.25,5]],lp:[2400,700,.25],a:.004,s:0,dec:.5,w:.2,v:.8},
 twang:{o:[['sawtooth',1,.6,0],['square',1,.25,7]],lp:[2800,900,.5],a:.004,s:0,dec:.9,vib:5.5,e:.3,w:.25,v:.62},
 clarinette:{o:[['square',1,.55,0],['sine',1,.5,0]],lp:[1300,1500,.2],a:.03,s:.8,r:.08,vib:5,w:.2,v:.62},
 cuivres:{o:[['sawtooth',1,.45,-7],['sawtooth',1,.45,7]],lp:[600,2300,.07],a:.02,s:.7,r:.09,w:.18,v:.55},
 orgue:{o:[['sine',1,.7,0],['sine',2,.4,0],['sine',3,.22,0]],a:.008,s:.9,r:.05,w:.15,v:.55},
 melodica:{o:[['square',1,.4,-4],['sawtooth',1,.3,4]],lp:[1700,1400,.3],a:.04,s:.85,r:.1,vib:4.5,e:.35,w:.2,v:.55},
 accordeon:{o:[['sawtooth',1,.33,-9],['sawtooth',1,.33,9],['square',1,.15,0]],lp:[1900,1700,.2],a:.03,s:.85,r:.07,w:.15,v:.5},
 cordes:{o:[['sawtooth',1,.33,-11],['sawtooth',1,.33,11],['sawtooth',2,.12,0]],lp:[900,1700,.4],a:.16,s:.9,r:.3,w:.4,v:.4},
 nappe:{o:[['triangle',1,.6,-6],['triangle',1,.6,6]],lp:[700,1000,.8],a:.35,s:.9,r:.5,w:.45,v:.5},
 basse:{o:[['triangle',1,1,0],['sine',1,.6,0],['sawtooth',1,.18,0]],lp:[900,320,.2],a:.006,s:.55,r:.06,v:1},
 contrebasse:{o:[['triangle',1,1,0],['sine',2,.2,0]],lp:[800,260,.25],a:.006,s:0,dec:.55,v:1.15},
 bassesaw:{o:[['sawtooth',1,.55,-5],['sawtooth',1,.4,5],['sine',1,.6,0]],lp:[1300,350,.16],a:.004,s:.5,r:.05,v:.85}
};
/* rythmes de mélodie sur deux mesures : x attaque, - tenue, . silence */
const RYTHMES={
 droit:['x---x-x---x-x-------x-x-x---....','x-x-x---x---....x-x-x---x-------','....x-x-x-x-x---....x-x-x---x---','x-----x-x---....x-----x-x---....'],
 syncope:['x--x--x---x-....x--x--x-x-------','..x--x-x--x-....x-x--x----------','x--x-x--....x--xx--x--x-....x---','x-x-..x--x-x....x--x------------'],
 swing:['x---x-x-x---x---x-x-x---........','..x-x---x-x-x---..x-x---x-------','x-------x-x-x---x---x-------....','x-x-x-x-x-------..x-x-x-x---....'],
 long:['x-------x---x---x-----------....','x-----------x---x-------x-------','x---x---x-------x---------------'],
 galop:['x---x-x-x---x-x-x-------x-------','x-x-x---x-x-x---x---x---x-------','x-----x-x---x---x-----------....']
};
/* form : i intro, A et B thèmes, S improvisation, c respiration sans batterie ; huit mesures chacun */
const MORCEAUX=[
 {vol:0.72,fort:1,n:'Bossa du bunker',ou:'accueil',bpm:128,ton:60,g:'maj',A:'0M7 9m7 2m7 7D7 4m7 9D7 2m7 7D7',B:'5M7 5m6 0M7 9D7 2m7 7D7 0S6 0S6',form:'iABAScB',ry:'syncope',lead:['flute','vibra'],comp:'guitare',cp:['x..x..x...x..x..','..x..x..x..x....'],cd:2,pad:'nappe',bas:'contrebasse',b:[[0,0,5],[6,2,2],[8,2,5],[14,0,2]],dr:{rim:'x..x..x...x..x..',sh:'x.o.x.o.x.o.x.o.',k:'x.....x.x.....x.'}},
 {vol:0.95,fort:1,n:"Salon d'attente",ou:'accueil',bpm:92,ton:57,g:'dor',sw:[2,.3],A:'0m7 5D7 0m7 5D7 3M7 8D7 7D7 7D7',B:'5m7 10D7 3M7 8M7 2o 7D7 0m7 7D7',form:'iABSAcB',ry:'swing',lead:['vibra','clarinette'],comp:'clavier',cp:['....x.....x.....','x.....x.........'],cd:3,bas:'contrebasse',marche:1,dr:{h:'x...x.x.x...x.x.',rim:'....x.......x...',k:'o.......o.......'}},
 {vol:1.05,fort:1.35,n:'Funk du parking',ou:'jeu',bpm:102,ton:57,g:'dor',A:'0m7 0m7 5D7 5D7 0m7 0m7 5D7 7m7',B:'8M7 10D7 0m7 0m7 8M7 10D7 5D7 7D7',form:'iAABScAB',ry:'syncope',lead:['cuivres','clavier'],comp:'clavinet',cp:['..x..x....x..x..','..x...x...x...x.'],cd:1,bas:'basse',b:[[0,0,2],[3,0,1],[6,3,2],[10,2,1],[11,3,1],[14,0,1]],dr:{k:'x.....x...x.....',s:'....X..o.o..X..o',h:'x.x.x.x.x.x.x.x.'}},
 {vol:0.9,fort:1.4,n:'Disco des décombres',ou:'jeu',bpm:114,ton:57,g:'min',A:'0m7 5m7 10D7 3M7 8M7 2o 7D7 7D7',B:'5m7 5m7 0m7 0m7 5m7 5m7 7D7 7D7',form:'iABAcSB',ry:'droit',lead:['cordes','clavier'],comp:'guitare',cp:['..x...x...x...x.','..x.x...x.x...x.'],cd:1,pad:'cordes',bas:'basse',b:[[0,0,2],[2,3,1],[4,0,2],[6,3,1],[8,0,2],[10,3,1],[12,0,2],[14,3,1]],dr:{k:'X...X...X...X...',s:'....x.......x...',o:'..x...x...x...x.'}},
 {vol:0.92,fort:1.6,n:'Agent double zéro',ou:'jeu',bpm:126,ton:52,g:'har',A:'0m 0m 8M 7D7 0m 0m 5m 7D7',B:'5m 5m 0m 0m 8M 3M 2o 7D7',form:'iABScA',ry:'droit',lead:['twang','cuivres'],comp:'guitare',cp:['....x.......x...','..x...x...x...x.'],cd:1,bas:'basse',b:[[0,0,2],[4,0,2],[6,2,2],[8,3,2],[12,2,2],[14,1,2]],dr:{k:'x.....x.x.......',s:'....x..x....x...',h:'x.x.x.x.x.x.x.x.',tom:'..............x.'}},
 {vol:0.95,fort:1.3,n:'Reggae sans courant',ou:'jeu',bpm:76,ton:60,g:'mix',sw:[1,.18],A:'0M 0M 10M 5M 0M 0M 10M 5M',B:'9m 9m 5M 5M 9m 9m 5M 7M',form:'iABSAB',ry:'syncope',lead:['melodica','orgue'],comp:'orgue',cp:['....x.......x...','....x.x.....x.x.'],cd:1,bas:'basse',b:[[0,0,3],[4,1,2],[6,2,3],[11,2,1],[12,1,2],[14,0,2]],dr:{k:'........X.......',rim:'........x..o....',h:'x.o.x.o.x.o.x.oo'}},
 {vol:1.15,fort:1,n:'Swing de la cave',ou:'jeu',bpm:116,ton:55,g:'har',sw:[1,.22],A:'0m6 0m6 7D7 7D7 7D7 7D7 0m6 0m6',B:'5m6 5m6 0m6 0m6 2D7 2D7 7D7 7D7',form:'iABAScA',ry:'syncope',lead:['clarinette','piano'],comp:'piano',cp:['....x.......x...','....x.x.....x..x'],cd:1,bas:'contrebasse',b:[[0,0,4],[8,2,4]],dr:{k:'x...x...x...x...',s:'....x.......x..o',h:'x..xx..xx..xx..x'}},
 {vol:1.15,fort:1.35,n:'Cumbia des conserves',ou:'jeu',bpm:94,ton:57,g:'har',A:'0m 0m 7D7 7D7 7D7 7D7 0m 0m',B:'5m 5m 0m 0m 7D7 7D7 0m 0m',form:'iABSAcB',ry:'droit',lead:['marimba','accordeon'],comp:'accordeon',cp:['..x...x...x...x.','..xx..x...xx..x.'],cd:1,bas:'basse',b:[[0,0,3],[8,1,2],[12,2,2]],dr:{k:'x.......x.......',gu:'x.oox.oox.oox.oo',cg:'..x...xx..x...xx',rim:'...x..x....x..x.'}},
 {vol:1,fort:1.5,n:'Marche du monstre',ou:'boss',bpm:138,ton:50,g:'phr',A:'0m 0m 1M 1M 0m 0m 10m 1M',B:'5m 5m 0m 0m 8M 8M 1M 7D7',form:'ABSAcB',ry:'galop',lead:['cuivres','cordes'],comp:'bassesaw',cp:['x.......x.......','x...............'],cd:4,pad:'cordes',bas:'bassesaw',b:[[0,0,1],[2,0,1],[3,0,1],[4,0,1],[6,0,1],[7,0,1],[8,0,1],[10,0,1],[11,0,1],[12,2,1],[14,1,1]],dr:{k:'X..xX..xX..xX..x',s:'....X.......X...',h:'x.x.x.x.x.x.x.x.'}},
 {vol:1,fort:1.4,n:'Dernier service',ou:'boss',bpm:148,ton:52,g:'har',A:'0m 8M 5m 7D7 0m 8M 2o 7D7',B:'8M 10M 0m 0m 8M 10M 7D7 7D7',form:'ABASB',ry:'long',lead:['cordes','twang'],comp:'cuivres',cp:['x..x..x...x.....','x.....x.....x...'],cd:1,pad:'nappe',bas:'bassesaw',b:[[0,0,2],[2,3,1],[4,0,2],[6,3,1],[8,0,2],[10,3,1],[12,2,2],[14,1,1]],dr:{k:'X...X...X...X...',s:'....X.......X..o',tom:'..........x.xx.x',h:'..x...x...x...x.'}}
];
const Mus={mode:'normale',m:null,pas:0,ou:'',garde:{},file:{},next:0,
 VOL:{normale:1,discrete:.42,coupee:0},
 gain(){return .24*this.VOL[this.mode]},
 regler(m){this.mode=m;const c=Snd.ctx;if(c)Snd.mus.gain.setTargetAtTime(this.gain(),c.currentTime,.08)},
 /* la musique s'efface pendant que le présentateur parle */
 baisser(oui){const c=Snd.ctx;if(c&&Snd.mus)Snd.mus.gain.setTargetAtTime(this.gain()*(oui?.3:1),c.currentTime,oui?.08:.4)},
 salle(c){if(this.c===c)return;this.c=c;const n=Math.floor(c.sampleRate*1.4),b=c.createBuffer(2,n,c.sampleRate);for(let q=0;q<2;q++){const d=b.getChannelData(q);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}
  this.rev=c.createConvolver();this.rev.buffer=b;const g=c.createGain();g.gain.value=.5;this.rev.connect(g);g.connect(Snd.mus);
  this.echo=c.createDelay(1);this.echo.delayTime.value=.33;const f=c.createGain();f.gain.value=.3;this.echo.connect(f);f.connect(this.echo);this.echo.connect(Snd.mus)},
 /* une note ou un accord d'un instrument : l'accord partage filtre et enveloppe, pour ménager les petits ordinateurs */
 jouer(nom,t,ns,d,v){const c=Snd.ctx,I=INST[nom],g=c.createGain(),fin=I.s?t+d+I.r:t+I.dec;v*=I.v*this.m.M.vol;ns=[].concat(ns);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+I.a);if(I.s){g.gain.setTargetAtTime(v*I.s,t+I.a,.08);g.gain.setTargetAtTime(.0001,Math.max(t+I.a,t+d),I.r/3)}else g.gain.exponentialRampToValueAtTime(.0001,fin);
  let e=g;if(I.lp){const l=c.createBiquadFilter();l.type='lowpass';l.Q.value=1;l.frequency.setValueAtTime(I.lp[0],t);l.frequency.exponentialRampToValueAtTime(I.lp[1],t+I.lp[2]);l.connect(g);e=l}
  let vb=null;if(I.vib&&d>.22){vb=c.createOscillator();vb.frequency.value=I.vib;const a=c.createGain();a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(9,t+.3);vb.connect(a);vb.g=a;vb.start(t);vb.stop(fin+.05)}
  for(const[ty,r,vo,de]of I.o){const a=c.createGain();a.gain.value=vo;a.connect(e);for(const n of ns){const o=c.createOscillator();o.type=ty;o.frequency.value=440*Math.pow(2,(n-69)/12)*r;o.detune.value=de;o.connect(a);if(vb)vb.g.connect(o.detune);o.start(t);o.stop(fin+.05)}}
  g.connect(Snd.mus);if(I.w){const a=c.createGain();a.gain.value=I.w;g.connect(a);a.connect(this.rev)}if(I.e){const a=c.createGain();a.gain.value=I.e;g.connect(a);a.connect(this.echo)}},
 frappe(k,t,v){v*=this.m.M.vol;const T=(f,d,o)=>Snd.tone(f,d,{at:t,type:'sine',mus:1,...o,v:o.v*v}),N=(d,o)=>Snd.noise(d,{at:t,mus:1,...o,v:o.v*v});
  if(k==='k')T(125,.2,{to:44,v:.62});else if(k==='s'){N(.15,{type:'bandpass',f:2100,v:.5});T(195,.1,{to:150,type:'triangle',v:.25})}
  else if(k==='h')N(.04,{f:7800,v:.3});else if(k==='o')N(.16,{f:7200,v:.26});else if(k==='sh')N(.05,{type:'bandpass',f:6200,v:.34});
  else if(k==='rim'){T(1650,.03,{type:'triangle',v:.2});N(.02,{type:'bandpass',f:2600,v:.18})}else if(k==='cg')T(250,.13,{to:205,v:.34});else if(k==='tom')T(150,.26,{to:82,v:.5});else if(k==='gu')N(.06,{type:'bandpass',f:4300,v:.32})},
 /* prochain morceau : tout le répertoire passe avant qu'un titre revienne, même d'une soirée à l'autre */
 choisir(ou){let f=this.file[ou];if(!f){try{f=(JSON.parse(localStorage.getItem('canal-survie-disques'))||{})[ou]}catch(e){}f=(Array.isArray(f)?f:[]).filter(i=>MORCEAUX[i]&&MORCEAUX[i].ou===ou)}
  if(!f.length){f=MORCEAUX.map((m,i)=>i).filter(i=>MORCEAUX[i].ou===ou);for(let i=f.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[f[i],f[j]]=[f[j],f[i]]}const d=this.joues||[];f.sort((a,b)=>d.indexOf(a)-d.indexOf(b))}
  const i=f.shift();this.joues=[...(this.joues||[]).filter(x=>x!==i),i].slice(-3);this.file[ou]=f;try{localStorage.setItem('canal-survie-disques',JSON.stringify(this.file))}catch(e){}return MORCEAUX[i]},
 accords:(M,l)=>M[l].split(' ').map(x=>{const[,r,q]=/^(\d+)(.+)$/.exec(x);return{r:M.ton+ +r,n:COULEURS[q]}}),
 /* un thème de huit mesures : une idée, l'idée variée, une réponse, une conclusion */
 theme(M,ac,haut){const R=RYTHMES[M.ry],P=()=>R[Math.floor(Math.random()*R.length)],g=GAMMES[M.g],note=i=>M.ton+12*Math.floor(i/7)+g[(i%7+7)%7],idee=()=>{const r=P(),l=[];let c=Math.floor(Math.random()*4);for(let s=0;s<32;s++)if(r[s]==='x'){let d=1;while(r[s+d]==='-')d++;c+=[-2,-1,-1,1,1,2,3,-3][Math.floor(Math.random()*8)];c=Math.max(-2,Math.min(7,c));l.push({s,d,c})}return l};
  const a=idee(),b=idee(),va=a.map((x,i)=>i<a.length/2?x:{...x,c:x.c+(Math.random()<.5?1:-1)}),l=[];
  [a,va,b,a].forEach((id,p)=>id.forEach((x,i)=>{const s=p*32+x.s,A=ac[Math.floor(s/16)%ac.length];let n=note(x.c+(haut?2:0));const fort=x.s%4===0||x.d>=3,der=p===3&&i===id.length-1;
   if(fort||der){let m=99;for(let o=-24;o<=24;o+=12)for(const q of(der?[A.n[0]]:A.n)){const z=A.r+q+o;if(Math.abs(z-n)<Math.abs(m-n))m=z}n=m}l[s]={n,d:der?Math.max(x.d,6):x.d}}));return l},
 composer(M){const A=this.accords(M,'A'),B=this.accords(M,'B');const t={A:this.theme(M,A,0),B:this.theme(M,B,1)};
  /* accords enchaînés au plus près, pour que l'accompagnement ne saute pas partout */
  const lier=l=>{let av=[57,60,64,67];return l.map(a=>{const v=a.n.slice(-3).concat(a.n.length>3?[a.n[0]]:[]).map((q,i)=>{let z=a.r+q;while(z<57)z+=12;while(z>72)z-=12;return z}).sort((x,y)=>x-y);return av=v})};
  const v={A:lier(A),B:lier(B)};
  return{M,suite:[...M.form].map((k,i)=>{const p=k==='B'||k==='c'&&i%2?'B':'A',ac=p==='A'?A:B;return{k,ac,vo:v[p],th:k==='S'?this.theme(M,ac,1):k==='i'||k==='c'?[]:t[p],ld:M.lead[k==='B'||k==='S'?1:0],cp:M.cp[(k==='B'||k==='S')?1:0]}})}},
 tick(){const c=Snd.ctx;if(!c)return;const now=c.currentTime,lv=Snd.level;if(!lv||this.mode==='coupee'||Snd.muted)return void(this.next=now+.05);this.salle(c);
  /* chaque moment du jeu garde son disque : après le chef ou un détour par l'accueil, le morceau reprend où il en était */
  const ou=lv===1?'accueil':lv===5?'boss':'jeu';if(this.ou!==ou){if(this.m)this.garde[this.ou]=[this.m,this.pas];[this.m,this.pas]=this.garde[ou]||[this.composer(this.choisir(ou)),0];this.ou=ou;this.next=now+.08}
  if(this.next<now)this.next=now+.03;
  while(this.next<now+.2){const M=this.m.M,sp=60/M.bpm/4*(lv===4?.94:1);this.un(M,this.m.suite[Math.floor(this.pas/128)],this.pas%128,this.next,sp,lv);this.pas++;this.next+=sp;
   /* fin du morceau : quelques secondes de silence, puis un autre style */
   if(this.pas>=this.m.suite.length*128){this.m=this.composer(this.choisir(ou));this.pas=0;this.next+=3.5;break}}},
 /* pour la bande-annonce : deux morceaux entraînants, sans leur introduction */
 film(){this.ou='';this.m=null;this.garde={};for(const n of['Disco des décombres','Marche du monstre']){const M=MORCEAUX.find(m=>m.n===n);this.garde[M.ou]=[this.composer(M),M.form[0]==='i'?128:0]}},
 un(M,S,p,t,sp,lv){const q=p%16,b=Math.floor(p/16),a=S.ac[b%S.ac.length],vo=S.vo[b%S.vo.length],calme=lv===3,tens=lv===4,hum=()=>.88+Math.random()*.24;
  if(M.sw&&(M.sw[0]===2?q%4===2:q%2===1))t+=sp*M.sw[0]*M.sw[1]*2;
  const dernier=S===this.m.suite.at(-1)&&b===7;
  /* batterie : allégée quand on réfléchit, absente pendant les respirations */
  if(S.k!=='c'||tens)for(const k in M.dr){const x=M.dr[k][q];if(x==='.'||dernier&&q>0)continue;if(S.k==='i'&&b<4&&(k==='s'||k==='k')&&!tens)continue;if(calme&&(k==='s'||k==='tom'||k==='o'||k==='k'&&q%8))continue;if(x==='o'&&Math.random()<.35)continue;this.frappe(k,t,(x==='X'?1.1:x==='o'?.4:.85)*hum()*(calme?.5:1))}
  if(!calme&&S.k!=='c'&&!dernier&&b===7&&q>=12&&M.dr.s)this.frappe(q%2?'s':'tom',t,.35+(q-12)*.12);
  if(tens&&q%4===0)this.frappe('rim',t,.9);
  /* basse */
  const deg=[a.r,a.r+(a.n[1]||4),a.r+(a.n[2]||7),a.r+12],gra=n=>{while(n>50)n-=12;while(n<34)n+=12;return n},base=gra(a.r);
  if(dernier){if(!q){this.jouer(M.bas,t,base,sp*8,.28);this.jouer(M.comp==='bassesaw'?'cordes':M.comp,t,vo,sp*8,.12)}}
  else if(M.marche){if(q%4===0){const su=S.ac[(b+1)%S.ac.length],l=[base,base+(deg[1]-a.r),base+(deg[2]-a.r),gra(su.r)+(Math.random()<.5?1:-1)];this.jouer(M.bas,t,l[q/4],sp*3.6,.3*(calme?.8:1)*hum())}}
  else if(S.k!=='c'||q===0){for(const[s,d,l]of M.b)if(s===q){if(calme&&M.b.length>6&&q%8)continue;this.jouer(M.bas,t,base+(deg[d]-a.r),sp*(S.k==='c'?12:l*.92),.21*(calme?.8:1)*hum())}}
  /* accords */
  if(!dernier&&!(S.k==='i'&&b<2)){if(S.k==='c'||calme&&M.ou==='jeu'){if(q===0)this.jouer(S.k==='c'&&!calme?(M.pad||'nappe'):'nappe',t,vo,sp*15,calme?.085:.1)}
   else{if(S.cp[q]==='x')this.jouer(M.comp,t,M.comp==='bassesaw'?vo.map(n=>n-12):vo,sp*M.cd*.9,(M.comp==='bassesaw'?.05:.13)*hum());if(M.pad&&q===0&&S.k!=='i')this.jouer(M.pad,t,vo,sp*15,.05)}}
  /* mélodie : jamais pendant une épreuve, pour laisser le groupe s'entendre */
  if(!calme&&!tens&&!dernier){const n=S.th[p];if(n){let z=n.n;while(z<65)z+=12;while(z>88)z-=12;this.jouer(S.ld,t,z,sp*n.d*.9,.4*(M.fort||1)*hum())}}
 }};
