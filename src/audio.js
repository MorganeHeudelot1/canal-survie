/* ===== SONS ET MUSIQUE (synthétisés en direct) ===== */
const Snd={ctx:null,muted:false,voice:true,vol:1,level:0,
 init(){if(this.ctx)return;try{this.ctx=new(window.AudioContext||webkitAudioContext)();const c=this.ctx;this.out=c.createGain();this.out.gain.value=this.muted?0:.8*this.vol;const l=c.createDynamicsCompressor();this.out.connect(l);l.connect(c.destination);this.mus=c.createGain();this.mus.gain.value=Mus.gain();this.mus.connect(this.out);const b=c.createBuffer(1,c.sampleRate,c.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;this.nb=b;setInterval(()=>this.tick(),60)}catch(e){this.ctx=null}},
 mute(m){this.muted=m;if(this.ctx)this.out.gain.value=m?0:.8*this.vol;if(m)try{speechSynthesis.cancel()}catch(e){}},
 tone(f,d,o={}){if(!this.ctx)return;const c=this.ctx,t=o.at||c.currentTime+(o.in||0),q=c.createOscillator(),g=c.createGain();q.type=o.type||'square';q.frequency.setValueAtTime(f,t);if(o.to)q.frequency.exponentialRampToValueAtTime(o.to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(o.v||.15,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);let n=g;if(o.lp){const l=c.createBiquadFilter();l.type='lowpass';l.frequency.value=o.lp;l.Q.value=6;g.connect(l);n=l}q.connect(g);n.connect(o.mus?this.mus:this.out);q.start(t);q.stop(t+d+.05)},
 noise(d,o={}){if(!this.ctx)return;const c=this.ctx,t=o.at||c.currentTime+(o.in||0),q=c.createBufferSource(),g=c.createGain(),l=c.createBiquadFilter();q.buffer=this.nb;q.loop=true;l.type=o.type||'highpass';l.frequency.setValueAtTime(o.f||6000,t);if(o.fto)l.frequency.exponentialRampToValueAtTime(o.fto,t+d);g.gain.setValueAtTime(o.v||.1,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);q.connect(l);l.connect(g);g.connect(o.mus?this.mus:this.out);q.start(t);q.stop(t+d+.05)},
 /* niveaux : 0 silence, 1 accueil, 2 balade, 3 épreuve, 4 fin de chrono, 5 boss ; la musique est dans musique.js */
 tick(){Mus.tick()},
 click(){this.tone(520,.07,{to:760,v:.12})},tock(){this.tone(900,.05,{v:.13})},
 jingle(){[392,523,659,784].forEach((f,i)=>this.tone(f,.3,{in:i*.11,type:'triangle',v:.3}));this.tone(196,.7,{v:.12,lp:900})},
 good(){[523,659,784,1047,1319].forEach((f,i)=>this.tone(f,.34,{in:i*.08,v:.17}));this.noise(.7,{in:.3,f:5000,v:.1})},
 bad(){[330,294,247,165].forEach((f,i)=>this.tone(f,.42,{in:i*.17,type:'sawtooth',v:.2,lp:1200}));this.noise(.6,{type:'lowpass',f:400,v:.5})},
 grab(){this.tone(1400,1.1,{to:90,type:'sawtooth',v:.2,lp:2400});this.noise(.9,{type:'bandpass',f:3000,fto:200,v:.4})},
 boom(){this.tone(110,1.1,{to:28,type:'sine',v:.8});this.noise(.8,{type:'lowpass',f:700,fto:60,v:.7})},
 siren(){for(let i=0;i<3;i++){this.tone(480,.42,{in:i*.84,to:920,type:'sawtooth',v:.09,lp:1800});this.tone(920,.42,{in:i*.84+.42,to:480,type:'sawtooth',v:.09,lp:1800})}},
 pour(){for(let i=0;i<3;i++)[700,1000,1500].forEach((f,j)=>this.tone(f+i*120,.12,{in:i*.28+j*.05,type:'sine',v:.2}))},
 note(i){this.tone([262,294,330,392,440,523,587,659,784][i],.34,{type:'triangle',v:.34})},
 say(txt){if(!this.voice||this.muted)return;try{const v=speechSynthesis.getVoices().filter(v=>/^fr/i.test(v.lang));if(!v.length)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt);u.voice=v.find(x=>/natural|google|premium|enhanced/i.test(x.name))||v[0];u.lang='fr-FR';u.rate=1.06;u.volume=this.vol;Mus.baisser(true);clearTimeout(this.vt);const fini=()=>{clearTimeout(this.vt);Mus.baisser(false)};u.onend=u.onerror=fini;this.vt=setTimeout(fini,1500+txt.length*110);speechSynthesis.speak(u)}catch(e){}}
};
try{speechSynthesis.getVoices()}catch(e){}
