/* ===== PILOTE AUTOMATIQUE =====
   Option coupée par défaut (menu) : sinon, l'hôte lance chaque suite et peut laisser le jeu en attente.
   Une fois activé, la partie ne dépend plus de personne : les écrans à un seul bouton passent tout seuls,
   les votes se dépouillent tout seuls, et une décision qui traîne ouvre la télécommande à tout le monde. */
const Pilote={vite:1,relais:false,sig:'',t0:0,stop:false,btn:null,
 RELAIS:20,
 actif(){return conf.auto===true&&!!(G&&G.on)&&Tel.live()},
 /* temps de lecture : plus l'écran est long, plus on attend ; les gages et les défis physiques demandent de la place */
 duree(b){const t=UI.textContent;if(/gage/i.test(b.textContent)||C&&!C.running&&['challenge','solo'].includes(C.o.kind))return 20;return clamp(3.5+t.split(/\s+/).length*.24,6,15)},
 /* le seul bouton évident de l'écran, jamais un bouton qui engage quelqu'un (boire, se porter volontaire) */
 cible(){if(C&&(C.running||C.over))return null;const l=[...UI.querySelectorAll('.foot button')].filter(b=>!b.classList.contains('quiet'));if(l.length!==1||l[0].disabled||!l[0].classList.contains('main')||/bu$|J'y vais|Équipes prêtes/.test(l[0].textContent.trim()))return null;return UI.querySelector('.names button, .opts button:not([disabled]), .path')?null:l[0]},
 /* un vote sans chrono : en dehors d'une épreuve, ou quand le temps de l'épreuve est fini */
 vote(){const q=Tel.cur;return q&&!q.fini&&q.done&&q.type!=='info'&&(!C||!C.running||C.nochrono||C.left<=0)&&!(C&&C.nochrono&&q.jury&&!Object.keys(Tel.ans).length)?q:null},
 partage(on){if(this.relais!==on){this.relais=on;Tel.push()}},
 tick(){const now=performance.now()/1000*this.vite;if(!this.actif()||MO.innerHTML||(C&&C.paused)||Scene.cb){this.sig='';this.partage(false);return}
  const q=this.vote(),b=q?null:this.cible(),sig=q?'v'+q.key:b?b:C&&C.running&&!C.nochrono&&C.left>0&&!C.hold?'jeu':'a'+UI.textContent.length;
  if(sig!==this.sig){this.sig=sig;this.t0=now;this.stop=false;this.partage(false);if(b){this.d=this.duree(b);b.classList.add('auto');b.style.setProperty('--d',this.d/this.vite+'s');Tel.push()}return}
  const s=now-this.t0;if(sig==='jeu'||this.stop)return;
  if(b){if(s>=this.d){this.sig='';b.click()}return}
  if(q){const n=Object.keys(Tel.ans).length,chef=q.pour&&q.pour.length===1&&/-2$/.test(q.key);
   if(chef&&!n&&s>12){q.fini=true;q.done(pick(q.options).v,{});return}
   if(n&&s>=(q.jury?35:/Tournée|verre/i.test(UI.textContent)?35:22)){this.sig='';Tel.decide()}return}
  if(s>this.RELAIS)this.partage(true)},
 attendre(){this.stop=true;if(this.sig.classList){this.sig.classList.remove('auto')}Tel.push()}};
/* ===== HÔTE =====
   Une personne qui joue comme les autres et garde la télécommande toute la partie. Par défaut, le premier téléphone connecté. */
function hostPick(back){const l=Tel.players.filter(p=>p.la&&p.name).map(p=>p.name),h=Tel.remote();modal(`<div class="head"><h2>Qui est l'hôte ?</h2></div><div class="body"><p class="lead">L'hôte joue comme tout le monde, mais son téléphone est le seul à lancer la suite. Choisissez quelqu'un de fiable jusqu'au bout de la soirée.</p><div class="names">${l.map(n=>btn(esc(n),()=>{conf.hote=n;store.set('reglages',conf);Snd.good();Tel.push();back()},n===h?'on':'')).join('')}</div></div><div class="foot">${btn('Garder cet hôte',back,'main')}</div>`)}
setInterval(()=>{try{Pilote.tick()}catch(e){console.error(e)}},250);
