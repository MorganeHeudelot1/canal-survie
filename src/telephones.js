/* ===== TÉLÉPHONES : chaque invité répond sur le sien =====
   Une épreuve décrit sa question dans c.tel() ; ce module l'envoie, compte les réponses et décide. */
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/œ/g,'oe').replace(/[^a-z0-9]+/g,' ').trim().replace(/^(un|une|le|la|les|l|des|du|de la|d) /,'');
const Tel={dispo:false,room:null,players:[],cur:null,ans:{},n:Date.now(),base:'',ips:[],idleMsg:null,
 async init(){if(!/^http/.test(location.protocol))return;try{const r=await fetch('/api/infos'),d=await r.json();if(!d.canalSurvie)return;this.dispo=true;this.ips=d.adresses;const local=/^(localhost|127\.|\[::1\])/.test(location.hostname);this.base=local?`http://${d.adresses[0]||'localhost'}:${d.port}`:location.origin;this.local=local;this.port=d.port;await this.open();if($('#qrbox')&&!G?.on&&G)qrBox()}catch(e){}},
 async open(){let o={};try{o=JSON.parse(sessionStorage.getItem('canal-survie-salle'))||{}}catch(e){}const r=await fetch('/api/salle',{method:'POST',body:JSON.stringify(o)}),d=await r.json();this.room=d;try{sessionStorage.setItem('canal-survie-salle',JSON.stringify({code:d.code,cle:d.cle}))}catch(e){}
  this.es?.close();this.es=new EventSource(this.api('flux'));this.es.onmessage=e=>{const m=JSON.parse(e.data);if(m.joueurs)this.list(m.joueurs);if(m.reponse)this.recv(m.reponse)};this.es.onerror=()=>{if(this.es.readyState===2)setTimeout(()=>this.open().then(()=>this.push()).catch(()=>{}),2500)};this.push()},
 api(p){return`/api/tv/${p}?code=${this.room.code}&cle=${this.room.cle}`},
 url(){return`${this.base}/t/${this.room.code}`},
 list(l){this.players=l;if(G){let add=false;for(const p of l){const n=G.names.find(x=>x.toLowerCase()===p.nom.toLowerCase());p.name=n||p.nom;if(!n&&p.la&&G.names.length<RULES.max){G.names.push(p.nom);if(G.on)G.stats[p.nom]=G.stats[p.nom]||{caught:0,drinks:0,picked:0};Scene.cheer=.8;Snd.note(G.names.length%9);add=true}}
   if(add||!G.on){syncPeople();if(!G.on){conf.names=[...G.names];store.set('reglages',conf);G.redraw&&G.redraw()}else save()}}if(!G)l.forEach(p=>p.name=p.nom);qrBox();this.push();this.bar();this.check()},
 here(){return G?this.players.filter(p=>p.la&&G.names.includes(p.name)).map(p=>p.name):[]},
 live(){return this.here().length>=2},
 has(n){return this.here().includes(n)},
 drop(n){const p=this.players.find(p=>p.name===n);if(p){this.players=this.players.filter(q=>q!==p);fetch(this.api('retirer'),{method:'POST',body:JSON.stringify({id:p.id})}).catch(()=>{})}},
 /* ce que voit chaque téléphone */
 push(){if(!this.room)return;clearTimeout(this.tp);this.tp=setTimeout(()=>{const P=PAL[Scene.inv],q=this.cur,wire=(t,k)=>({k,t:t.type,q:t.q,s:t.s,o:t.options?.map(o=>({v:o.v,l:o.l,t:o.t,c:o.c})),min:t.min,max:t.max,pas:t.pas,u:t.u,num:t.num,len:t.len,multi:t.multi,b:t.b,li:t.lines});
   const ecran={theme:{a:P.a,panel:P.panel,ink:P.ink,b:P.b},commun:q&&!q.fini?wire(q,q.key):{t:'info',q:'Regardez la télé !',s:G&&G.on?'La prochaine question arrivera ici.':'La partie va bientôt commencer.'},prive:{},extra:{}};
   if(q&&q.type==='info')ecran.commun=wire(q,q.key);
   const F=!q&&G&&G.fin;
   for(const p of this.players){const n=p.name;if(F&&F.titles[n]){const b=(G.stats[n]||{}).good||0;ecran.prive[p.id]={t:'fin',q:F.win?'Vous êtes sauvés !':'La Terre est envahie',titre:F.titles[n],s:b?`${b} ${b>1?'bonnes réponses':'bonne réponse'} depuis ce téléphone.`:'Merci d\'avoir résisté jusqu\'au bout.'}}if(q&&q.prive&&q.prive[n]&&!q.fini)ecran.prive[p.id]=wire(q.prive[n],q.key);if(q&&!q.fini&&q.pour&&!q.pour.includes(n)&&!ecran.prive[p.id])ecran.prive[p.id]={t:'info',q:'Regardez la télé !',s:'Cette fois, ce sont les autres qui répondent.'};
    if(G&&G.on)ecran.extra[p.id]={mission:G.mission&&G.mission.who===n?G.mission.txt:'',prison:G.caught.includes(n)}}
   fetch(this.api('ecran'),{method:'POST',body:JSON.stringify({n:++this.n,ecran,libres:G?G.names.filter(x=>!this.has(x)):[]})}).catch(()=>{})},40)},
 idle(){if(this.cur){this.cur=null;this.ans={}}this.push()},
 ask(t){if(this.cur&&this.cur.key===t.key)return;this.cur=t;this.ans={};this.push();this.bar()},
 sync(c){const t=!c.over&&!c.paused&&c.tel&&this.live()?c.tel():null;if(c.paused)return;if(t){t.key=c.uid+'-'+t.key;if(this.cur&&this.cur.parent===t.key)return;this.ask(t)}else if(this.cur)this.idle()},
 voters(){const q=this.cur;if(!q)return[];return this.here().filter(n=>(!q.pour||q.pour.includes(n))&&!(q.prive&&q.prive[n]))},
 recv(r){const q=this.cur,p=this.players.find(p=>p.id===r.id);if(!q||!p||q.fini||r.k!==q.key||!G||!G.names.includes(p.name)||MO.innerHTML&&C&&C.paused)return;const n=p.name;
  if(q.prive&&q.prive[n]){q.prive[n].on&&q.prive[n].on(r.v);return}if(q.pour&&!q.pour.includes(n))return;
  if(q.type==='choix'&&!q.options.some(o=>String(o.v)===String(r.v)))return;
  G.stats&&G.stats[n]&&(G.stats[n].said=(G.stats[n].said||0)+1);
  if(q.on)return q.on(n,r.v);const first=!(n in this.ans);this.ans[n]=q.type==='choix'?q.options.find(o=>String(o.v)===String(r.v)).v:r.v;if(first)Snd.note(Object.keys(this.ans).length%9);this.bar();this.check()},
 check(){const q=this.cur;if(!q||q.fini||q.on||!q.done)return;const v=this.voters();if(v.length&&v.every(n=>n in this.ans))q.avis?this.bar():this.decide()},
 /* tout le monde a répondu, ou l'animateur compte les votes */
 tally(){const q=this.cur,m=new Map();for(const[n,v]of Object.entries(this.ans)){const k=q.type==='texte'?norm(v):v;if(!m.has(k))m.set(k,{v,who:[]});m.get(k).who.push(n)}return[...m.values()].sort((a,b)=>b.who.length-a.who.length)},
 decide(){const q=this.cur;if(!q||q.fini||!q.done||!Object.keys(this.ans).length)return false;const l=this.tally(),tie=l.length>1&&l[0].who.length===l[1].who.length&&!q.tous;q.fini=true;q.tie=tie;if(C)C.hold=true;this.push();Snd.jingle();this.draw();
  if(tie&&q.second){later(()=>this.runoff(q,l),2600);return true}if(tie&&!q.egal)return true;const v=q.tous?q.tous(this.ans,l):tie?pick(l.filter(x=>x.who.length===l[0].who.length)).v:l[0].v;const go=()=>{if(this.cur!==q)return;if(MO.innerHTML||(C&&C.paused))return later(go,300);q.done(v,this.ans)};later(go,l.length>1?3200:1900);return true},
 /* égalité entre des réponses écrites : second vote entre les propositions en tête */
 runoff(q,l){if(this.cur!==q)return;if(MO.innerHTML||(C&&C.paused))return void later(()=>this.runoff(q,l),300);const top=l.filter(x=>x.who.length===l[0].who.length).slice(0,8);if(C){C.hold=false;C.left=Math.max(C.left,20)}this.cur={key:q.key+'-2',parent:q.key,type:'choix',q:q.second,s:'Deuxième vote : choisissez parmi les propositions du groupe.',options:top.map(x=>({v:x.v,t:x.v})),list:1,egal:1,done:q.done};this.ans={};this.push();this.draw()},
 draw(){if(C&&$('#cb'))C.draw();else{const t=$('#tl');if(t)t.innerHTML=nb(this.html())}},
 bar(){const q=this.cur,a=Object.keys(this.ans);if(!q||q.type==='info')return;if(!q.on)Scene.hot=a.length?a:null;const e=$('#tn');if(e)e.textContent=this.count();const b=$('#tvb');if(b)b.disabled=!a.length;if(q.avis&&a.length)this.draw()},
 count(){const v=this.voters().length,a=Object.keys(this.ans).length;return a?`${a} ${a>1?'réponses':'réponse'} sur ${v}`:'Répondez sur vos téléphones'},
 lab(v){const o=this.cur.options?.find(o=>o.v===v);return o?(o.l?o.l+'. ':'')+o.t:typeof v==='number'?nf(v)+(this.cur.u?' '+this.cur.u:''):v},
 html(){const q=this.cur;if(!q||q.type==='info'||q.on)return'';const show=q.fini||(q.avis&&this.voters().every(n=>n in this.ans))||q.montre;
  if(!show)return`<div class="row">${q.list?q.options.map(o=>`<span class="say">${esc(o.t)}</span>`).join(''):''}<p class="tn"><i></i><span id="tn">${this.count()}</span></p></div>`;
  const N=Math.max(1,Object.keys(this.ans).length);return`<div class="tally">${this.tally().map(x=>`<div><i style="width:${x.who.length/N*100}%"></i><b>${esc(this.lab(x.v))}</b><span>${x.who.map(esc).join(', ')}</span></div>`).join('')||'<p>Aucune réponse reçue.</p>'}</div>${q.tie&&q.second?'<p class="hint">Égalité ! Deuxième vote dans un instant.</p>':q.tie&&!q.egal?`<p class="hint">Égalité ! ${q.host||"L'animateur tranche."}</p>`:q.tie?'<p class="hint">Égalité ! Le hasard décide.</p>':''}`},
 btn(){const q=this.cur;if(!q||q.fini||q.on||q.avis)return'';if(q.type==='texte'&&!q.done)return q.montre?'':btn('Montrer les propositions',()=>{q.montre=true;this.draw()},'',`id="tvb" ${Object.keys(this.ans).length?'':'disabled'}`);return q.done?btn('Compter les votes',()=>this.decide(),'',`id="tvb" ${Object.keys(this.ans).length?'':'disabled'}`):''},
 /* points individuels, pour les titres de fin */
 score(ok){const out={};for(const[n,v]of Object.entries(this.ans)){const g=ok(v);if(g&&G.stats[n])G.stats[n].good=(G.stats[n].good||0)+1;out[n]={type:'info',q:g?'Bien vu !':'Raté pour cette fois',s:g?'Votre réponse était la bonne.':'La bonne réponse est à la télé.'}}return out}
};
function qrBox(){const q=$('#qrbox');if(!q)return;const on=G&&!G.on&&Tel.dispo&&Tel.room&&G.redraw;q.innerHTML=on?`${qrSvg(Tel.url())}<div><strong>Rejoindre avec son téléphone</strong><span>Même Wi-Fi, sans application.</span><span class="u">${Tel.url().replace(/^https?:\/\//,'')}</span><span>${Tel.players.filter(p=>p.la).length} connectés</span></div>`:''}
function telMenu(){const n=Tel.here().length;modal(`<div class="head"><h2>Téléphones</h2>${Tel.dispo?`<span class="big" style="font-size:1.7rem">${n} ${n>1?'connectés':'connecté'}</span>`:''}</div><div class="body">${Tel.dispo&&Tel.room?`<div class="split" style="grid-template-columns:auto 1fr">${qrSvg(Tel.url())}<div style="display:grid;gap:.7rem"><p class="q">Scannez ce code avec l'appareil photo, sur le même Wi-Fi.</p><p class="lead">Ou tapez dans le navigateur : <span class="who">${Tel.url().replace(/^https?:\/\//,'')}</span></p><p class="lead">Connectés : ${Tel.here().map(esc).join(', ')||'personne pour le moment'}.</p>${Tel.local&&Tel.ips.length>1?`<div><p class="lab">Le code ne marche pas ? Essayez une autre adresse</p><div class="names">${Tel.ips.map(ip=>btn(ip,()=>{Tel.base=`http://${ip}:${Tel.port}`;telMenu()},Tel.base.includes('//'+ip+':')?'on':'')).join('')}</div></div>`:''}</div></div>`:`<p class="q">Les téléphones ont besoin de la version installée sur l'ordinateur.</p><p class="lead">Lancez le jeu avec le fichier « Lancer-le-jeu » du projet : un QR code apparaîtra ici. Sans téléphones, le jeu fonctionne normalement, à l'oral.</p>`}</div><div class="foot">${btn('Retour au menu',menu,'main')}</div>`)}
