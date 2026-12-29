/* ===== SONS ET MUSIQUE (synthétisés en direct) ===== */
const Snd={ctx:null,muted:false,voice:true,vol:1,level:0,step:0,next:0,
 init(){if(this.ctx)return;try{this.ctx=new(window.AudioContext||webkitAudioContext)();const c=this.ctx;this.out=c.createGain();this.out.gain.value=this.muted?0:.8*this.vol;const l=c.createDynamicsCompressor();this.out.connect(l);l.connect(c.destination);this.mus=c.createGain();this.mus.gain.value=.34;this.mus.connect(this.out);const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=b;this.next=c.currentTime+.1;setInterval(()=>this.tick(),60)}catch(e){this.ctx=null}},
 mute(m){this.muted=m;if(this.ctx)this.out.gain.value=m?0:.8*this.vol;if(m)try{speechSynthesis.cancel()}catch(e){}},
 tone(f,d,o={}){if(!this.ctx)return;const c=this.ctx,t=o.at||c.currentTime+(o.in||0),q=c.createOscillator(),g=c.createGain();q.type=o.type||'square';q.frequency.setValueAtTime(f,t);if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v||.15,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);let n=g;if(o.lp){const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;l.Q.value=6;g.connect(l);n=l}q.connect(g);n.connect(o.mus?this.mus:this.out);q.start(t);q.stop(t+d+.05)},
 noise(d,o={}){if(!this.ctx)return;const c=this.ctx,t=o.at||c.currentTime+(o.in||0),q=c.createBufferSource(),g=c.createGain(),l=c.createBiquadFilter();q.buffer=this.nb;q.loop=true;l.type=o.type||'highpass';l.frequency.setValueAtTime(o.f||6000,t);if(o.fto)l.frequency.exponentialRampToValueAtTime(o.fto,t+d);g.gain.setValueAtTime(o.v||.1,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);q.connect(l);l.connect(g);g.connect(o.mus?this.mus:this.out);q.start(t);q.stop(t+d+.05)},
 /* niveaux : 0 silence, 1 accueil, 2 balade, 3 épreuve, 4 fin de chrono, 5 boss */
 tick(){const c=this.ctx;if(!c||!this.level)return void(this.next=c?c.currentTime+.05:0);const M={pigeon:[45,[0,3,5,7,10]],alien:[43,[0,3,7,10,12]],toast:[41,[0,1,5,6,8]],raclette:[46,[0,4,5,7,9]]}[Scene.inv],lv=this.level,bpm=[0,92,104,118,142,136][lv],sp=60/bpm/4;if(this.next<c.currentTime)this.next=c.currentTime+.03;
  while(this.next<c.currentTime+.18){const s=this.step%64,t=this.next,q=s%16,ch=[0,0,-4,-2][Math.floor(s/16)],f=n=>440*Math.pow(2,(n-69)/12);
   if(q%4===0&&(lv>1||q===0))this.tone(130,.16,{at:t,type:'sine',to:42,v:.7,mus:1});if(q%8===4&&lv>1)this.noise(.13,{at:t,f:1800,v:.28,mus:1});if(lv>1&&q%2===(lv>3?0:0))this.noise(.035,{at:t,v:q%4===2?.2:.09,mus:1});if(lv>3)this.noise(.02,{at:t,v:.06,mus:1});
   if([0,3,6,8,11,14].includes(q))this.tone(f(M[0]+ch-(q===14?-3:0)),.2,{at:t,type:'sawtooth',v:.42,lp:lv>3?900:500,mus:1});
   const e=(s*7+Math.floor(s/16)*3)%5;if(lv>=2?q%2===0:q%4===0)this.tone(f(M[0]+24+ch+M[1][e]+(lv>3?12:0)),.13,{at:t,type:Scene.inv==='alien'?'square':'triangle',v:lv>=3?.13:.17,lp:2600,mus:1});
   if(q===0&&lv!==4)[0,M[1][1],7].forEach(n=>this.tone(f(M[0]+12+ch+n),sp*14,{at:t,type:'sawtooth',v:.05,lp:800,mus:1}));
   this.step++;this.next+=sp}},
 click(){this.tone(520,.07,{to:760,v:.12})},tock(){this.tone(900,.05,{v:.13})},
 jingle(){[392,523,659,784].forEach((f,i)=>this.tone(f,.3,{in:i*.11,type:'triangle',v:.3}));this.tone(196,.7,{v:.12,lp:900})},
 good(){[523,659,784,1047,1319].forEach((f,i)=>this.tone(f,.34,{in:i*.08,v:.17}));this.noise(.7,{in:.3,f:5000,v:.1})},
 bad(){[330,294,247,165].forEach((f,i)=>this.tone(f,.42,{in:i*.17,type:'sawtooth',v:.2,lp:1200}));this.noise(.6,{type:'lowpass',f:400,v:.5})},
 grab(){this.tone(1400,1.1,{to:90,type:'sawtooth',v:.2,lp:2400});this.noise(.9,{type:'bandpass',f:3000,fto:200,v:.4})},
 boom(){this.tone(110,1.1,{to:28,type:'sine',v:.8});this.noise(.8,{type:'lowpass',f:700,fto:60,v:.7})},
 siren(){for(let i=0;i<3;i++){this.tone(480,.42,{in:i*.84,to:920,type:'sawtooth',v:.09,lp:1800});this.tone(920,.42,{in:i*.84+.42,to:480,type:'sawtooth',v:.09,lp:1800})}},
 pour(){for(let i=0;i<3;i++)[700,1000,1500].forEach((f,j)=>this.tone(f+i*120,.12,{in:i*.28+j*.05,type:'sine',v:.2}))},
 note(i){this.tone([262,294,330,392,440,523,587,659,784][i],.34,{type:'triangle',v:.34})},
 say(txt){if(!this.voice||this.muted)return;try{const v=speechSynthesis.getVoices().filter(v=>/^fr/i.test(v.lang));if(!v.length)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.voice=v.find(x=>/natural|google|premium|enhanced/i.test(x.name))||v[0];u.lang='fr-FR';u.rate=1.06;u.volume=this.vol;speechSynthesis.speak(u)}catch(e){}}
};
try{speechSynthesis.getVoices()}catch(e){}
