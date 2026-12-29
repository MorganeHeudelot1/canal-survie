/* ===== DÉCORS ET PERSONNAGES (dessinés en direct, sans image) ===== */
const TAU=Math.PI*2, rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=a=>a[Math.floor(Math.random()*a.length)];
const lerp=(a,b,k)=>a+(b-a)*k, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function seeded(s){return()=>{s=(s*16807)%2147483647;return s/2147483647}}
const calmMotion=matchMedia('(prefers-reduced-motion:reduce)').matches;

const PAL={
 pigeon:{sky:['#0d3b36','#3f9a62','#f6e27a'],far:'#2f7f5b',mid:'#125043',near:'#07251f',ink:'#041a16',lit:'#fff1a0',ray:'#fff6b0',a:'#ffcb2e',b:'#c86bff',panel:'#0a332c',fog:'#f6e27a'},
 alien:{sky:['#0b0538','#5a23c0','#ff5fc8'],far:'#7a2fc9',mid:'#34148a',near:'#130645',ink:'#0b0330',lit:'#7dffe0',ray:'#ff9be4',a:'#4dffd2',b:'#ff4fb4',panel:'#1c0a5c',fog:'#ff5fc8'},
 toast:{sky:['#3a0714','#c22a2f','#ffbd6e'],far:'#a52a33',mid:'#5c0f20',near:'#25050f',ink:'#1a0209',lit:'#ffe08a',ray:'#ffd79a',a:'#ffb52e',b:'#5fe3ff',panel:'#4a0b1a',fog:'#ffbd6e'},
 raclette:{sky:['#0c1f5c','#2b78d6','#c9f0ff'],far:'#2a63b8',mid:'#143a80',near:'#081a40',ink:'#051230',lit:'#ffe57a',ray:'#ffffff',a:'#ffd92e',b:'#ff6f52',panel:'#0e2a68',fog:'#c9f0ff'},
};
const BODY=['#ff5a5f','#ffb400','#00c2a8','#4d8dff','#c15cff','#ff7ac6','#9be15d','#ff8c42','#3ddcff','#f4e285'];
const SKIN=['#f6cfa8','#e3a97c','#c07f52','#8b5535','#fbdcc0'];
const HAIR=['#2b1a12','#6b3b1c','#d9a441','#b5342c','#1c1c28','#8d8d99'];

/* petit outil : tracer + remplir + contour encre */
function P(c,fn,fill,ink,lw=9){c.beginPath();fn(c);if(fill){c.fillStyle=fill;c.fill()}if(ink){c.strokeStyle=ink;c.lineWidth=lw;c.lineJoin='round';c.lineCap='round';c.stroke()}}
const E=(x,y,rx,ry=rx,r=0,a=0,b=TAU)=>c=>c.ellipse(x,y,rx,ry,r,a,b);
const R=(x,y,w,h,r=0)=>c=>c.roundRect(x,y,w,h,r);
const L=(...p)=>c=>{c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])};
const Gon=(...p)=>c=>{L(...p)(c);c.closePath()};

function eye(c,x,y,r,s,o={}){ // o: iris, white
  const bl=s.blink?0.08:1;
  P(c,E(x,y,r,r*bl),o.white||'#fff',s.ink,8);
  if(bl===1){const lx=s.look*r*.32,ly=r*.15;
    if(o.iris)P(c,E(x+lx,y+ly,r*.66),o.iris);
    P(c,E(x+lx*1.15,y+ly,r*.36),s.ink);P(c,E(x+lx-r*.2,y-r*.2,r*.16),'#fff');}
  // sourcil : colère ou panique
  const m=s.mood;const dir=o.side||0;
  if(!o.nobrow)P(c,L(x-r*1.05,y-r*(1.12+dir*.35*(m<0?1:-1)),x+r*1.05,y-r*(1.12-dir*.35*(m<0?1:-1))),null,s.ink,r*.34);
}

/* Chaque envahisseur : origine en bas au centre, environ 720 de haut */
const DRAW={
 pigeon(c,t,s){
  const k=s.ink,b=Math.sin(t*2.2)*10,flap=Math.sin(t*3)*.12+(s.mood>0?.35:0),hx=-30+Math.sin(t*4.4)*14;
  // queue
  P(c,Gon(120,-160,420,-60,440,-140,400,-200,170,-280),'#4a5a78',k);
  // aile arrière
  c.save();c.translate(170,-330+b);c.rotate(-.5-flap*2);P(c,c=>{c.moveTo(0,-60);c.quadraticCurveTo(210,-170,330,-60);c.lineTo(270,-40);c.lineTo(300,10);c.lineTo(230,15);c.lineTo(240,60);c.quadraticCurveTo(90,110,0,60);c.closePath()},'#566a8f',k);c.restore();
  // corps
  P(c,c=>{c.moveTo(-60,-520+b);c.bezierCurveTo(-330,-430,-330,-20,-60,0);c.lineTo(160,0);c.bezierCurveTo(330,-60,300,-420,90,-510+b);c.closePath()},'#8ea3c9',k,11);
  P(c,E(-90,-190,150,190,.1),'#c3d0ea');
  // cou irisé
  c.save();c.beginPath();c.moveTo(hx-88,-640+b);c.bezierCurveTo(-190,-520,-210,-430,-190,-370);c.quadraticCurveTo(0,-290,175,-380);c.bezierCurveTo(170,-480,hx+120,-560,hx+92,-640+b);c.closePath();c.clip();
  ['#2fd39a','#1fb5a8','#7d5bd6','#b04fd0','#7d5bd6','#2fd39a'].forEach((q,i)=>{for(let j=-5;j<7;j++)P(c,E(j*52+(i%2)*26,-640+i*56,40,48),q,k,4)});
  c.restore();
  P(c,c=>{c.moveTo(hx-88,-640+b);c.bezierCurveTo(-190,-520,-210,-430,-190,-370);c.quadraticCurveTo(0,-290,175,-380);c.bezierCurveTo(170,-480,hx+120,-560,hx+92,-640+b)},null,k,11);
  // aile avant
  c.save();c.translate(120,-330+b);c.rotate(.1-flap);P(c,c=>{c.moveTo(-40,-60);c.quadraticCurveTo(150,-110,210,120);c.lineTo(150,110);c.lineTo(160,200);c.lineTo(90,170);c.lineTo(80,250);c.quadraticCurveTo(-70,130,-40,-60);c.closePath()},'#6d82ad',k,11);P(c,L(20,40,120,90,40,90,110,150),null,'#3c4a6b',12);c.restore();
  // tête
  c.save();c.translate(hx,-660+b);
  P(c,E(0,0,118,108),'#8ea3c9',k,11);
  const o=s.open*34;
  P(c,Gon(-92,30+o*.4,-215,58+o,-80,74+o),'#e08a1e',k);
  P(c,Gon(-96,-8,-250,34,-92,52),'#ffb52e',k);P(c,E(-100,-6,34,22,-.3),'#fff',k,7);
  eye(c,-48,-34,46,s,{iris:'#ff6a1a',side:1});eye(c,52,-30,46,s,{iris:'#ff6a1a',side:-1});eye(c,4,-92,27,s,{iris:'#ff2e63',nobrow:1});
  // couronne de baguettes
  for(let i=-2;i<3;i++){c.save();c.translate(i*34,-112);c.rotate(i*.2);P(c,R(-15,-92,30,100,15),'#e0a050',k,7);P(c,L(-8,-66,8,-76),null,'#fff0c4',6);P(c,L(-8,-40,8,-50),null,'#fff0c4',6);c.restore()}
  P(c,R(-88,-128,176,34,10),'#ffd23f',k,8);[-50,0,50].forEach(x=>P(c,E(x,-111,9),'#ff3d6e'));
  c.restore();
 },
 alien(c,t,s){
  const k=s.ink,beat=Math.abs(Math.sin(t*3.6)),b=-beat*18;
  // bras qui dansent
  [[-1,Math.sin(t*3.6)],[1,Math.sin(t*3.6+1.4)]].forEach(([d,q])=>{const ex=d*(330+q*20),ey=-520-q*70;
   P(c,c=>{c.moveTo(d*120,-220);c.bezierCurveTo(d*300,-160,d*340,-330,ex,ey)},null,k,74);P(c,c=>{c.moveTo(d*120,-220);c.bezierCurveTo(d*300,-160,d*340,-330,ex,ey)},null,'#3fd07a',54);
   [-.6,0,.6].forEach(a=>{c.save();c.translate(ex,ey);c.rotate(a+d*.15);P(c,R(-13,-78,26,80,13),'#3fd07a',k,8);P(c,E(0,-72,15),'#b9ffcf',k,6);c.restore()});P(c,E(ex,ey,36),'#3fd07a',k,8);P(c,E(ex,ey+4,24),'#3fd07a')});
  // corps, chemise
  P(c,c=>{c.moveTo(-150,0);c.bezierCurveTo(-190,-170,-150,-300,0,-310);c.bezierCurveTo(150,-300,190,-170,150,0);c.closePath()},'#ff4fb4',k,11);
  c.save();c.beginPath();c.moveTo(-150,0);c.bezierCurveTo(-190,-170,-150,-300,0,-310);c.bezierCurveTo(150,-300,190,-170,150,0);c.clip();[[-100,-90,'#ffe14d'],[90,-160,'#5ef1ff'],[-60,-220,'#5ef1ff'],[110,-50,'#ffe14d'],[-120,-10,'#5ef1ff']].forEach(([x,y,q])=>{for(let i=0;i<5;i++)P(c,E(x+Math.cos(i*TAU/5)*20,y+Math.sin(i*TAU/5)*20,14),q)});c.restore();
  P(c,Gon(-46,-300,46,-300,0,-170),'#3fd07a',k,8);
  // médaillon
  P(c,c=>{c.moveTo(-60,-290);c.quadraticCurveTo(0,-120,60,-290)},null,'#ffd23f',10);P(c,E(0,-190,34),'#ffd23f',k,8);P(c,L(-12,-206,12,-206,-12,-174,12,-174),null,k,8);
  c.save();c.translate(Math.sin(t*3.6)*16,b);c.rotate(Math.sin(t*3.6)*.06);
  // antennes boules à facettes
  [-1,1].forEach(d=>{const x=d*140,y=-790+Math.sin(t*5+d)*10;P(c,c=>{c.moveTo(d*70,-640);c.quadraticCurveTo(d*80,-740,x,y)},null,k,18);
   P(c,E(x,y,46),'#cfe8ff',k,8);c.save();c.beginPath();c.arc(x,y,42,0,TAU);c.clip();for(let i=-3;i<4;i++)for(let j=-3;j<4;j++){c.fillStyle=['#ff4fb4','#5ef1ff','#fff','#ffe14d','#a56bff'][Math.abs(i*3+j*5+Math.floor(t*5))%5];c.fillRect(x+i*14+1,y+j*14+1,11,11)}c.restore()});
  // tête
  P(c,c=>{c.moveTo(0,-270);c.bezierCurveTo(-110,-280,-270,-460,-230,-580);c.bezierCurveTo(-190,-700,190,-700,230,-580);c.bezierCurveTo(270,-460,110,-280,0,-270);c.closePath()},'#4fe08a',k,12);
  P(c,E(-110,-610,56,26,-.4),'#a9ffc9');
  // lunettes étoile
  const star=(x,y,r)=>c=>{for(let i=0;i<10;i++){const q=i%2?r*.52:r,a=-Math.PI/2+i*TAU/10;c[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath()};
  P(c,L(-60,-500,60,-500),null,k,24);[-108,108].forEach(x=>{P(c,star(x,-490,106),'#ff4fb4',k,12);P(c,star(x,-490,72),'#2a0a5e');P(c,L(x-30,-476,x+8,-522),null,'#fff',10)});
  if(s.mood<0){P(c,L(-190,-600,-70,-580),null,k,18);P(c,L(190,-600,70,-580),null,k,18)}
  // bouche
  const o=14+s.open*44;P(c,c=>{c.moveTo(-64,-376);c.quadraticCurveTo(0,-376+o*2.2,64,-376);c.quadraticCurveTo(0,-360,-64,-376);c.closePath()},'#7a0f4f',k,9);
  c.restore();
 },
 toast(c,t,s){
  const k=s.ink,j=Math.sin(t*9)*(s.mood<0?7:2);c.save();c.translate(j,0);
  // bras câbles
  [-1,1].forEach(d=>{const q=Math.sin(t*2+d)*40,ex=d*400,ey=-430-q;const p=c=>{c.moveTo(d*220,-240);c.bezierCurveTo(d*430,-140,d*300,-360,ex,ey)};P(c,p,null,k,52);P(c,p,null,'#2f3650',34);
   c.save();c.translate(ex,ey);c.rotate(d*.25);P(c,R(-42,-60,84,70,16),'#e8edf5',k,9);P(c,L(-20,-60,-20,-108),null,k,22);P(c,L(20,-60,20,-108),null,k,22);P(c,L(-20,-62,-20,-104),null,'#ffd23f',11);P(c,L(20,-62,20,-104),null,'#ffd23f',11);c.restore()});
  // tartines
  [-92,92].forEach((x,i)=>{const y=-560-Math.max(0,Math.sin(t*1.7+i*1.6))*150;c.save();c.translate(x,y);c.rotate(Math.sin(t*2+i)*.08);
   P(c,c=>{c.moveTo(-70,130);c.lineTo(-70,-10);c.bezierCurveTo(-120,-90,120,-90,70,-10);c.lineTo(70,130);c.closePath()},'#b9722d',k,10);P(c,c=>{c.moveTo(-50,130);c.lineTo(-50,0);c.bezierCurveTo(-90,-62,90,-62,50,0);c.lineTo(50,130);c.closePath()},'#f3c069');
   P(c,E(-20,10,8),k);P(c,E(20,10,8),k);P(c,E(0,38,10,12),k);c.restore()});
  // corps
  P(c,c=>{c.moveTo(-270,0);c.lineTo(-270,-420);c.quadraticCurveTo(-270,-520,-170,-520);c.lineTo(170,-520);c.quadraticCurveTo(270,-520,270,-420);c.lineTo(270,0);c.closePath()},'#d5deea',k,13);
  P(c,c=>{c.moveTo(-250,-30);c.lineTo(-250,-415);c.quadraticCurveTo(-250,-500,-170,-500);c.lineTo(-120,-500);c.quadraticCurveTo(-190,-480,-190,-400);c.lineTo(-190,-30);c.closePath()},'#fff');
  P(c,c=>{c.moveTo(262,-10);c.lineTo(262,-415);c.quadraticCurveTo(262,-512,170,-512);c.lineTo(150,-512);c.quadraticCurveTo(200,-480,200,-400);c.lineTo(200,-10);c.closePath()},'#9fb0c6');
  P(c,R(-180,-532,170,26,13),'#2a0a10',k,8);P(c,R(14,-532,170,26,13),'#2a0a10',k,8);P(c,R(-168,-526,146,12,6),'#ff5a1f');P(c,R(26,-526,146,12,6),'#ff5a1f');
  // écran visage
  P(c,R(-186,-440,372,210,34),'#1c0a18',k,10);
  const g=s.mood>0?'#5fe3ff':'#ff4b2b';const sq=s.blink?.1:1;
  [-1,1].forEach(d=>{const x=d*92+s.look*10;P(c,Gon(x-56,-352-46*sq*(d<0?1:.35)*(s.mood>0?.6:1),x+56,-352-46*sq*(d<0?.35:1)*(s.mood>0?.6:1),x+46,-352+34*sq,x-46,-352+34*sq),g);if(!s.blink)P(c,E(x+s.look*14,-352,14),'#1c0a18')});
  c.strokeStyle=g;c.lineWidth=12;c.beginPath();for(let i=0;i<=12;i++)c[i?'lineTo':'moveTo'](-96+i*16,-272+(i%2?1:-1)*(5+s.open*20));c.stroke();
  // manette et bouton
  P(c,R(-70,-196,140,28,14),'#8293ab',k,7);P(c,R(-40+Math.sin(t*1.7)*24,-206,52,48,12),'#e63946',k,8);
  P(c,E(0,-90,50),'#e63946',k,10);c.save();c.translate(0,-90);c.rotate(t*.8);P(c,L(0,0,0,-34),null,'#fff',11);c.restore();
  c.restore();
 },
 raclette(c,t,s){
  const k=s.ink,b=Math.sin(t*2)*8;
  // bras coulants
  [-1,1].forEach(d=>{const q=Math.sin(t*1.8+d)*40,ex=d*370,ey=-400-q;const p=c=>{c.moveTo(d*170,-230);c.bezierCurveTo(d*350,-120,d*380,-250,ex,ey)};P(c,p,null,k,96);P(c,p,null,'#ffc72e',74);
   c.save();c.translate(ex,ey-40);c.rotate(d*.2+q*.004);
   if(d<0){P(c,L(0,40,0,-60),null,k,26);P(c,L(0,40,0,-60),null,'#dfe6f2',12);P(c,Gon(-46,-60,46,-60,46,-90,-46,-90),'#dfe6f2',k,8);[-34,0,34].forEach(x=>{P(c,L(x,-90,x,-160),null,k,20);P(c,L(x,-90,x,-156),null,'#dfe6f2',8)})}
   else{P(c,E(0,-30,74,56,.2),'#d9a866',k,10);[[-30,-46],[20,-20],[34,-52],[-8,-14]].forEach(([x,y])=>P(c,E(x,y,6),'#8a5a2b'))}
   c.restore()});
  // masse fondue
  P(c,c=>{c.moveTo(-330,0);c.bezierCurveTo(-300,-70,-260,-60,-250,-200);c.bezierCurveTo(-280,-420,-250,-560+b,0,-570+b);c.bezierCurveTo(250,-560+b,280,-420,250,-200);c.bezierCurveTo(260,-60,310,-80,340,0);c.closePath()},'#ffd23f',k,13);
  P(c,c=>{c.moveTo(-215,-150);c.bezierCurveTo(-250,-400,-210,-510+b,-60,-540+b);c.bezierCurveTo(-170,-480,-190,-380,-165,-150);c.closePath()},'#fff0a0');
  // croûte
  P(c,c=>{c.moveTo(-236,-470+b);c.bezierCurveTo(-180,-690+b,180,-690+b,236,-470+b);c.bezierCurveTo(130,-560+b,-130,-560+b,-236,-470+b);c.closePath()},'#c9692c',k,12);P(c,c=>{c.moveTo(-170,-560+b);c.quadraticCurveTo(0,-660+b,120,-600+b)},null,'#eb9a56',12);
  // coulures
  [[-150,60],[-60,110],[60,70],[150,120]].forEach(([x,h],i)=>{const y=h+Math.sin(t*1.5+i)*26;P(c,c=>{c.moveTo(x-26,-520+b+Math.abs(x)*.16);c.lineTo(x-20,-500+y);c.arc(x,-500+y,20,Math.PI,0,true);c.lineTo(x+26,-520+b+Math.abs(x)*.16)},'#ffe06a',k,7)});
  // cornes-cornichons
  [-1,1].forEach(d=>{c.save();c.translate(d*150,-610+b);c.rotate(d*.5);P(c,c=>{c.moveTo(-30,30);c.bezierCurveTo(-50,-60,-10,-150,d*30,-150);c.bezierCurveTo(50,-100,40,-40,30,30);c.closePath()},'#5fa83a',k,10);[[-8,-20],[12,-60],[-4,-90]].forEach(([x,y])=>P(c,E(x,y,7),'#a7dd6b'));c.restore()});
  eye(c,-88,-350+b,58,s,{iris:'#e63946',side:1});eye(c,88,-350+b,58,s,{iris:'#e63946',side:-1});
  // cils
  // bouche
  const o=30+s.open*70;P(c,c=>{c.moveTo(-130,-250);c.quadraticCurveTo(0,-220,130,-250);c.quadraticCurveTo(110,-250+o*1.7,0,-250+o*1.8);c.quadraticCurveTo(-110,-250+o*1.7,-130,-250);c.closePath()},'#8c1c1c',k,11);
  [-70,-10,56].forEach((x,i)=>P(c,c=>{c.moveTo(x-9,-238);c.quadraticCurveTo(x,-250+o,x+9,-238)},'#ffd23f'));
  [[-190,-120,22],[160,-150,28],[40,-70,20],[-90,-50,16],[210,-60,14]].forEach(([x,y,r])=>{P(c,E(x,y,r,r*.8),'#e5a61c')});
 }
};
const HEIGHTS={pigeon:890,alien:850,toast:760,raclette:770};

/* Petit envahisseur pour les grilles « trouver l'intrus » */
function drawMini(c,inv,w,odd){const k=PAL[inv].ink;c.save();c.translate(w/2,w*.96);const z=w/HEIGHTS[inv]*.92;c.scale(z,z);
 const s={ink:k,look:odd==='look'?1:-1,mood:odd==='mood'?1:-1,blink:odd==='blink',open:odd==='open'?1:.1};if(odd==='flip')c.scale(-1,1);DRAW[inv](c,1.2,s);c.restore()}

/* Survivants : origine aux pieds, 150 de haut */
function drawPerson(c,p,t,pose){
 const k=pose.ink,w=pose.walk,ph=p.ph,b=w?Math.abs(Math.sin(t*9+ph))*9:Math.sin(t*2.4+ph)*2,q=w?Math.sin(t*9+ph)*18:0,up=pose.cheer,sc=pose.scared;
 if(sc)c.translate(Math.sin(t*50+ph)*3,0);if(up)c.translate(0,-Math.abs(Math.sin(t*7+ph))*34);
 P(c,L(-13,-46,-13+q,-4),null,k,19);P(c,L(13,-46,13-q,-4),null,k,19);P(c,L(-13,-46,-13+q,-4),null,'#33405e',10);P(c,L(13,-46,13-q,-4),null,'#33405e',10);
 const ay=up?-128:sc?-116:-52+q*.3;
 P(c,L(-28,-82,-46,ay),null,k,18);P(c,L(28,-82,46,up||sc?ay:-52-q*.3),null,k,18);P(c,L(-28,-82,-46,ay),null,p.col,9);P(c,L(28,-82,46,up||sc?ay:-52-q*.3),null,p.col,9);
 P(c,R(-31,-100-b,62,62,22),p.col,k,7);P(c,R(-31,-66-b,62,12),'rgba(0,0,0,.2)');
 const hy=-126-b;P(c,E(0,hy,32,30),p.skin,k,7);
 // cheveux et accessoire
 const h=p.hair;P(c,c=>{c.arc(0,hy-2,31,Math.PI*1.02,Math.PI*1.98);c.quadraticCurveTo(8,hy-16,-10,hy-10);c.closePath()},h,k,5);
 switch(p.crown?4:p.hat){
  case 0:P(c,c=>{c.arc(0,hy-10,35,Math.PI,0);c.closePath()},'#c9d3e0',k,6);[[-14,-24],[4,-30],[18,-20],[-4,-18]].forEach(([x,y])=>P(c,E(x,hy+y,3.4),k));P(c,L(-42,hy-10,42,hy-10),null,k,8);break;
  case 1:P(c,R(-33,hy-20,66,13,4),'#ff3d6e',k,5);P(c,Gon(30,hy-16,56,hy-28,52,hy-4),'#ff3d6e',k,5);break;
  case 2:P(c,c=>{c.arc(0,hy-10,34,Math.PI,0);c.closePath()},'#ffd23f',k,6);P(c,E(0,hy-28,11),'#fff',k,5);P(c,L(-38,hy-10,38,hy-10),null,k,8);break;
  case 3:P(c,c=>{c.arc(0,hy-8,33,Math.PI,0);c.closePath()},'#5fe3ff',k,6);P(c,R(-34,hy-16,68,12,5),'#fff',k,5);P(c,E(0,hy-44,10),'#fff',k,5);break;
  case 4:P(c,Gon(-26,hy-24,-30,hy-62,-10,hy-42,0,hy-68,10,hy-42,30,hy-62,26,hy-24),'#ffd23f',k,6);break;
  case 5:P(c,E(-24,hy-26,15),h,k,5);P(c,E(24,hy-26,15),h,k,5);break;
  case 7:P(c,R(-24,hy-34,48,20,4),'#2b2f55',k,6);P(c,Gon(-46,hy-42,0,hy-60,46,hy-42,0,hy-24),'#2b2f55',k,6);P(c,L(0,hy-42,36,hy-34,36,hy-14),null,'#ffd23f',5);break;
  case 6:P(c,c=>{c.moveTo(-30,hy-18);c.lineTo(0,hy-78);c.lineTo(30,hy-18);c.closePath()},'#ff8c42',k,6);P(c,L(-20,hy-36,20,hy-36),null,'#fff',9);break;
 }
 if(p.gog){P(c,E(-12,hy,12),'#bdf3ff',k,5);P(c,E(12,hy,12),'#bdf3ff',k,5)}
 const ey=hy+1;[-12,12].forEach(x=>{if(sc)P(c,E(x,ey,7),'#fff',k,3);P(c,E(x,ey,sc?3:4.4),k)});
 if(up)P(c,c=>{c.arc(0,hy+9,11,0,Math.PI);c.closePath()},'#8c1c1c',k,4);else if(sc)P(c,E(0,hy+16,6,8),'#8c1c1c',k,4);else P(c,c=>c.arc(0,hy+7,9,.3,Math.PI-.3),null,k,4.5);
}
function makePerson(name,i){const r=seeded([...name].reduce((a,q)=>a*31+q.charCodeAt(0)|0,7+i*97)&0x7ffffff||1);for(let j=0;j<4;j++)r();
 return{name,col:BODY[i%BODY.length],skin:SKIN[Math.floor(r()*5)],hair:HAIR[Math.floor(r()*6)],hat:i%8===7?9:(i*3)%7,gog:r()<.2,ph:r()*9,x:null}}

/* Lieux : origine au sol, au centre, environ 480 × 330 */
function drawPlace(c,pl,t,k){
 const[,sign,kind,a,b]=pl;const win=(x,y,w,h,on=1)=>{P(c,R(x,y,w,h,4),on?'#ffe9a0':'#1a2238',k,7);P(c,L(x+w/2,y,x+w/2,y+h),null,k,5)};
 const door=(x,w=70,h=110,q='#2a2036')=>{P(c,R(x-w/2,-h,w,h,[10,10,0,0]),q,k,8);P(c,E(x+w/2-16,-h/2,5),'#ffd23f')};
 const board=(x,y,w,h,bg,fg)=>{P(c,R(x-w/2,y,w,h,8),bg,k,9);c.fillStyle=fg;c.textAlign='center';c.textBaseline='middle';let f=h*.7;c.font=`${f}px Anton,Impact,sans-serif`;const m=c.measureText(sign).width;if(m>w-28){f*=(w-28)/m;c.font=`${f}px Anton,Impact,sans-serif`}c.fillText(sign,x,y+h/2+f*.04)};
 const crack=(x,y)=>P(c,L(x,y,x+16,y+26,x+2,y+44,x+20,y+74),null,k,5);
 if(kind==='shop'){P(c,R(-230,-250,460,250),a,k,12);board(0,-320,420,84,b,k);for(let i=0;i<8;i++)P(c,c=>{const x=-240+i*60;c.moveTo(x,-222);c.lineTo(x+60,-222);c.lineTo(x+60,-168);c.arc(x+30,-168,30,0,Math.PI);c.closePath()},i%2?'#fff':b,k,7);win(-205,-126,120,90);win(85,-126,120,90,0);door(0,90,126);P(c,L(90,-120,190,-44),null,k,6);crack(200,-160)}
 if(kind==='columns'){P(c,R(-230,-220,460,220),a,k,12);P(c,Gon(-262,-220,0,-350,262,-220),b,k,12);P(c,E(0,-268,28),a,k,8);[-190,-105,105,190].forEach(x=>{P(c,R(x-20,-140,40,140),'#fff',k,8);P(c,L(x-6,-124,x-6,-16),null,'#c4cbd8',6)});door(0,96,132);board(0,-212,330,62,k,b);P(c,R(-250,-16,500,20,4),b,k,8)}
 if(kind==='metro'){P(c,R(-200,-130,400,130,10),a,k,12);P(c,R(-150,-100,300,100),'#0c1420',k,8);for(let i=0;i<5;i++)P(c,R(-150+i*14,-20-i*17,300-i*28,17),`rgb(${70-i*11},${82-i*12},${108-i*14})`);[-180,180].forEach(x=>{P(c,L(x,-130,x,-250),null,k,22);P(c,L(x,-130,x,-250),null,a,10);P(c,E(x,-266,30),'#fff3b0',k,8)});board(0,-330,330,90,b,k);P(c,L(-120,-240,-120,-130),null,k,12);P(c,L(120,-240,120,-130),null,k,12);P(c,E(-44,-58,8),'#ff6a1a');P(c,E(-16,-58,8),'#ff6a1a')}
 if(kind==='club'){P(c,R(-220,-280,440,280),k==='#0b0330'?'#2a1166':'#20123f',k,12);for(let i=0;i<9;i++){c.globalAlpha=.55+.45*Math.sin(t*6+i);P(c,E(-192+i*48,-262,10),i%2?a:b);c.globalAlpha=1}board(0,-232,380,96,a,b);door(0,110,120,a);[-150,150].forEach((x,i)=>{P(c,R(x-38,-112,76,112,8),'#0f0a20',k,8);P(c,E(x,-38,26+Math.sin(t*12)*3),b,k,6);P(c,E(x,-86,14),a,k,5)})}
 if(kind==='cross'){P(c,R(-220,-300,440,300),a,k,12);for(let y=0;y<2;y++)for(let x=0;x<4;x++)win(-196+x*104,-214+y*82,80,56,(x+y)%3);P(c,R(-60,-380,120,120,14),b,k,10);P(c,L(0,-352,0,-288),null,'#fff',26);P(c,L(-32,-320,32,-320),null,'#fff',26);board(0,-262,300,44,'#fff',b);door(0,120,70,'#9fd3e6')}
 if(kind==='gable'){P(c,R(-230,-210,460,210),a,k,12);P(c,Gon(-258,-210,0,-330,258,-210),b,k,12);P(c,R(-46,-390,92,150,6),a,k,10);P(c,Gon(-60,-390,0,-450,60,-390),b,k,10);P(c,E(0,-340,30),'#fff',k,8);P(c,L(0,-340,0,-360),null,k,6);P(c,L(0,-340,14,-334),null,k,6);board(0,-228,330,62,'#fff',k);[-200,-120,64,144].forEach((x,i)=>win(x,-136,58,74,i!==2));door(0,86,124);crack(-226,-190)}
 if(kind==='wheel'){c.save();c.translate(-40,-220);P(c,L(-90,220,0,0,90,220),null,k,22);P(c,L(-90,220,0,0,90,220),null,b,10);c.rotate(-t*.35);for(let i=0;i<8;i++){const q=i*TAU/8;P(c,L(0,0,Math.cos(q)*165,Math.sin(q)*165),null,k,9)}P(c,E(0,0,165),null,k,18);P(c,E(0,0,165),null,b,7);for(let i=0;i<8;i++){const q=i*TAU/8;c.save();c.translate(Math.cos(q)*165,Math.sin(q)*165);c.rotate(t*.35);P(c,c=>{c.arc(0,4,26,0,Math.PI);c.closePath()},BODY[i],k,7);P(c,L(-26,4,0,-24,26,4),null,k,6);c.restore()}c.restore();P(c,Gon(110,-120,180,-200,250,-120),a,k,9);P(c,R(120,-120,120,120),b,k,9);board(110,-86,240,60,a,'#fff')}
 if(kind==='tent'){P(c,Gon(-250,0,-120,-200,10,0),a,k,12);P(c,Gon(-160,0,-120,-200,-80,0),k);P(c,Gon(30,0,140,-160,250,0),b,k,12);P(c,Gon(105,0,140,-160,175,0),k);board(0,-330,360,84,'#fff',a);P(c,L(-130,-246,-130,-190),null,k,14);P(c,L(130,-246,130,-160),null,k,14);for(let i=0;i<3;i++)P(c,c=>{const y=-50-Math.sin(t*9+i)*14;c.moveTo(-8+i*12,-4);c.quadraticCurveTo(-4+i*12,y,6+i*12,-4)},['#ff5a1f','#ffd23f','#ff8c1a'][i])}
 if(kind==='pump'){P(c,R(-250,-300,500,74,10),a,k,12);c.fillStyle=b;c.font='52px Anton,Impact,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(sign,0,-260);[-200,190].forEach(x=>P(c,R(x-12,-226,24,226),b,k,9));P(c,R(-40,-150,190,150),'#fff',k,10);win(-20,-126,90,70);door(116,50,100);[-130].forEach(x=>{P(c,R(x-36,-140,72,140,10),a,k,9);P(c,R(x-22,-124,44,34,4),'#0f1a2a',k,5);P(c,c=>{c.moveTo(x+36,-100);c.bezierCurveTo(x+80,-100,x+30,-20,x+66,-60)},null,k,9)})}
 if(kind==='marquee'){P(c,R(-220,-330,440,330),a,k,12);P(c,R(-34,-420,68,190,10),b,k,10);for(let i=0;i<5;i++){c.globalAlpha=.5+.5*Math.sin(t*7+i);P(c,E(0,-398+i*36,11),'#fff');c.globalAlpha=1}P(c,Gon(-250,-230,250,-230,228,-130,-228,-130),'#fff',k,12);c.fillStyle=k;c.font='70px Anton,Impact,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(sign,0,-178);[-150,150].forEach(x=>{P(c,R(x-36,-112,72,96,4),b,k,7);P(c,E(x,-72,18),a)});door(-34,62,112);door(34,62,112)}
 if(kind==='dome'){P(c,R(-190,-170,380,170),a,k,12);P(c,c=>{c.arc(0,-170,170,Math.PI,0);c.closePath()},b,k,12);P(c,c=>{c.moveTo(-26,-170);c.lineTo(-40,-336);c.quadraticCurveTo(0,-346,40,-336);c.lineTo(26,-170);c.closePath()},'#0f1530',k,8);c.save();c.translate(0,-250);c.rotate(-.7);P(c,R(-22,-150,44,170,8),'#dfe6f2',k,9);P(c,R(-28,-166,56,26,6),a,k,8);c.restore();board(0,-160,340,60,k,b);door(0,84,92);win(-160,-86,60,54);win(100,-86,60,54,0)}
}

function drawHeli(c,t,k){P(c,L(60,-60,250,-92),null,k,44);P(c,L(60,-60,250,-92),null,'#ff6b2c',26);P(c,Gon(226,-150,262,-150,266,-80,236,-80),'#ff6b2c',k,8);P(c,E(0,-60,120,74),'#ff6b2c',k,11);P(c,c=>{c.ellipse(-44,-66,62,50,0,Math.PI*.55,Math.PI*1.62);c.closePath()},'#bdf3ff',k,8);P(c,R(-4,-84,74,34,6),'#fff',k,6);P(c,L(33,-78,33,-56),null,'#e63946',9);P(c,L(22,-67,44,-67),null,'#e63946',9);P(c,L(-90,34,100,34),null,k,14);P(c,L(-50,10,-56,34),null,k,9);P(c,L(50,10,56,34),null,k,9);P(c,L(0,-132,0,-160),null,k,14);const w=240*Math.abs(Math.cos(t*22))+30;P(c,L(-w,-162,w,-162),null,k,12);P(c,E(250,-116,34*Math.abs(Math.cos(t*30))+5,34),null,k,6)}

/* ===== SCÈNE ===== */
const cv=document.getElementById('scene'),X=cv.getContext('2d');
const Scene={inv:'pigeon',weather:'none',people:[],caught:[],place:null,oldPlace:null,placeK:1,cam:0,walk:0,mood:-1,moodT:0,cheer:0,scare:0,shake:0,flash:0,boss:0,bossTo:0,heli:0,heliTo:0,laser:0,parts:[],hideInv:0,t:0,talk:0,hurt:0,talkers:null,wide:0,wideTo:0,showPeople:0,side:0,
 resize(){const d=Math.min(devicePixelRatio||1,1.25);this.W=innerWidth;this.H=innerHeight;let w=this.W*d,h=this.H*d;const m=Math.min(1,1920/w);cv.width=w*m;cv.height=h*m;this.k=cv.width/this.W;this.u=this.H/1000;this.build()},
 setInv(i){if(this.inv!==i||!this.layers){this.inv=i;this.build()}const p=PAL[i],s=document.documentElement.style;for(const q of['a','b','panel','ink','near','mid','lit'])s.setProperty('--'+q,p[q]);s.setProperty('--sky',p.sky[1])},
 cache:{},build(){if(!this.W)return;const p=PAL[this.inv],u=this.u*this.k,ck=this.inv+u;if(this.cache[ck])return void(this.layers=this.cache[ck]);this.layers=[['far',p.far,190,430,70,150,11],['mid',p.mid,120,330,90,190,29]].map(([n,col,h0,h1,w0,w1,seed])=>{
   const o=document.createElement('canvas');o.width=Math.ceil(2600*u);o.height=Math.ceil(560*u);const c=o.getContext('2d');c.scale(u,u);const r=seeded(seed*7919);let x=0;
   while(x<2600){let w=lerp(w0,w1,r());if(2600-x-w<w0)w=2600-x;const h=lerp(h0,h1,r()),y=560-h;c.fillStyle=col;c.beginPath();const kind=r();
     if(kind<.3){c.moveTo(x,560);c.lineTo(x,y+20);c.lineTo(x+w*.25,y+44);c.lineTo(x+w*.42,y+6);c.lineTo(x+w*.66,y+54);c.lineTo(x+w,y+14);c.lineTo(x+w,560)}
     else if(kind<.45){c.moveTo(x,560);c.lineTo(x,y+40);c.lineTo(x+w/2,y-20);c.lineTo(x+w,y+40);c.lineTo(x+w,560)}else c.rect(x,y,w,h);c.fill();
     if(kind>.8){c.fillRect(x+w*.5-3,y-60,6,60);c.fillRect(x+w*.3,y-14,w*.4,14)}
     for(let yy=y+66;yy<540;yy+=30)for(let xx=x+14;xx<x+w-20;xx+=26){const q=r();if(q<.2){c.globalAlpha=n==='far'?.38:.85;c.fillStyle=p.lit;c.fillRect(xx,yy,12,16);c.globalAlpha=1}else if(q<.5){c.fillStyle='rgba(0,0,0,.14)';c.fillRect(xx,yy,12,16)}}
     x+=w}
   return o});if(Object.keys(this.cache).length>8)this.cache={};this.cache[ck]=this.layers},
 burst(n,x,y,cols,v=1){for(let i=0;i<n;i++)this.parts.push({x,y,vx:rnd(-420,420)*v,vy:rnd(-780,-120)*v,g:900,r:rnd(7,17),a:rnd(TAU),va:rnd(-9,9),c:pick(cols),l:rnd(1.4,2.8),k:0})},
 confetti(){const w=this.W/this.u;for(let i=0;i<4;i++)this.burst(calmMotion?8:34,w*(i+.5)/4,620,BODY)},
 good(){this.mood=1;this.moodT=3.2;this.cheer=3;this.hurt=1;this.confetti()},
 bad(){this.mood=-1;this.talk=2.4;this.scare=2.6;this.shake=1;this.flash=.6;this.laser=1},
 go(place,cb){this.oldPlace=this.place;this.place=place;this.placeK=0;this.walk=3.1;this.cb=cb},
 invPos(){const w=this.W/this.u,n=w<900;return{x:lerp(n?w*.5:w*.8,w*.5,this.wide),y:lerp(850,905,this.boss)+(this.hideInv*900),z:lerp(.74,.95,this.boss)*lerp(1,1.04,this.wide)*(n&&w<700?.62:1)}},
 frame(now){const S=this,dt=Math.min(.05,(now-(S.last||now))/1000);S.last=now;S.t+=dt;const t=S.t,c=X,u=S.u*S.k,p=PAL[S.inv],W=S.W/S.u,H=1000;
  for(const q of['cheer','scare','walk','talk','laser'])S[q]=Math.max(0,S[q]-dt);S.shake=Math.max(0,S.shake-dt*1.4);S.flash=Math.max(0,S.flash-dt*1.6);S.hurt=Math.max(0,S.hurt-dt*1.6);
  if(S.moodT>0&&(S.moodT-=dt)<=0)S.mood=-1;
  S.boss=lerp(S.boss,S.bossTo,1-Math.exp(-dt*2));S.wide=lerp(S.wide,S.wideTo,1-Math.exp(-dt*3));S.heli=lerp(S.heli,S.heliTo,1-Math.exp(-dt*1.2));
  if(S.walk>0){const v=Math.min(1,S.walk*1.4);S.cam+=dt*430*v;S.placeK=Math.min(1,1-Math.pow(S.walk/3.1,1.6))}else{S.placeK=1;if(S.cb){const f=S.cb;S.cb=null;f()}}
  c.setTransform(u,0,0,u,0,0);
  const sk=calmMotion?0:S.shake*S.shake*18;c.translate(Math.sin(t*61)*sk,Math.cos(t*53)*sk);
  // ciel
  const g=c.createLinearGradient(0,0,0,900);p.sky.forEach((q,i)=>g.addColorStop([0,.48,.92][i],q));c.fillStyle=g;c.fillRect(-30,-30,W+60,H+60);
  const I=S.invPos();
  // rayons d'affiche
  c.save();c.translate(I.x,560);c.rotate(calmMotion?0:t*.035);c.fillStyle=p.ray;c.globalAlpha=.13;for(let i=0;i<14;i++){c.rotate(TAU/14);c.beginPath();c.moveTo(0,0);c.lineTo(2400,-250);c.lineTo(2400,250);c.closePath();c.fill()}c.restore();
  c.globalAlpha=.5;P(c,E(I.x,560,400),p.ray);c.globalAlpha=.35;P(c,E(I.x,560,500),p.ray);c.globalAlpha=1;
  // nuages
  c.fillStyle=p.sky[0];for(let i=0;i<7;i++){const x=((i*430+t*(9+i*2)-S.cam*.05)%(W+700)+W+700)%(W+700)-350,y=60+(i*83)%250,z=.7+(i%3)*.35;c.globalAlpha=.28;c.beginPath();c.ellipse(x,y,170*z,30*z,0,0,TAU);c.ellipse(x-50*z,y-22*z,70*z,34*z,0,0,TAU);c.ellipse(x+40*z,y-30*z,90*z,44*z,0,0,TAU);c.fill()}c.globalAlpha=1;
  // projecteurs
  if(S.inv==='alien'||S.boss>.5){for(let i=0;i<5;i++){c.save();c.translate(W*(i+.5)/5,900);c.rotate(Math.sin(t*.9+i*1.7)*.5);c.globalAlpha=.16;c.fillStyle=[p.a,p.b][i%2];c.beginPath();c.moveTo(-10,0);c.lineTo(-110,-1100);c.lineTo(110,-1100);c.lineTo(10,0);c.fill();c.restore()}}
  const layer=(o,sp,y)=>{const w=2600,off=((S.cam*sp)%w+w)%w;for(let x=-off;x<W+20;x+=w)c.drawImage(o,x,y,w+1,560)};
  layer(S.layers[0],.18,340);
  // fumées
  for(let i=0;i<4;i++){const x=((i*640+200-S.cam*.18)%(W+400)+W+400)%(W+400)-200;for(let j=0;j<7;j++){const q=(t*.12+j/7+i*.2)%1;c.globalAlpha=.26*(1-q);P(c,E(x+q*90+Math.sin(q*5+i)*20,640-q*360,18+q*52),p.ink)}}c.globalAlpha=1;
  const drawInv=()=>{const st={ink:p.ink,mood:S.mood,blink:(t%3.7)<.13,look:-.6+Math.sin(t*.7)*.5,open:S.talk>0?Math.abs(Math.sin(t*11)):S.mood<0?.12+Math.sin(t)*.1:.5};
   c.save();c.translate(I.x+(S.hurt>0?Math.sin(t*46)*14*S.hurt:0),I.y);c.scale(I.z,I.z*(1+Math.sin(t*2)*.008));DRAW[S.inv](c,t,st);c.restore();
   if(S.laser>0&&!calmMotion){const hx=I.x-40*I.z,hy=I.y-(HEIGHTS[S.inv]-230)*I.z;c.globalAlpha=S.laser;[p.b,'#fff'].forEach((q,i)=>P(c,L(hx,hy,W*(.1+.5*(1-S.laser)),900),null,q,i?10:34));c.globalAlpha=1}
   S.caught.forEach((q,i)=>{const x=I.x+(i?1:-1)*lerp(290,330,S.boss)*(W<700?.6:1),y=I.y-600*I.z;c.save();c.translate(x,y-40);c.rotate(Math.sin(t*1.8+i)*.14);P(c,L(0,-900,0,-30),null,p.ink,7);P(c,R(-58,-20,116,16,8),'#ffd23f',p.ink,7);c.save();c.translate(0,156);c.scale(.95,.95);drawPerson(c,q,t,{ink:p.ink,scared:1});c.restore();P(c,R(-62,150,124,18,8),'#ffd23f',p.ink,7);for(let b=-52;b<=52;b+=26)P(c,L(b,-6,b,152),null,p.ink,8);S.tag(c,q.name,0,196,'#fff',p.ink);c.restore()})};
  if(S.boss<.5)drawInv();
  layer(S.layers[1],.45,S.boss>.5?375+S.boss*60:375);
  if(S.boss>=.5)drawInv();
  // brume
  const f=c.createLinearGradient(0,640,0,905);f.addColorStop(0,'rgba(0,0,0,0)');f.addColorStop(1,p.near);c.fillStyle=f;c.globalAlpha=.75;c.fillRect(-30,640,W+60,270);c.globalAlpha=1;
  // rue
  c.fillStyle=p.near;c.fillRect(-30,888,W+60,140);c.fillStyle=p.mid;c.fillRect(-30,888,W+60,9);
  for(let i=0;i<14;i++){const w=W+400,x=((i*(w/14)-S.cam)%w+w)%w-200;c.fillStyle=p.a;c.globalAlpha=.55;c.beginPath();c.moveTo(x,948);c.lineTo(x+70,948);c.lineTo(x+58,958);c.lineTo(x-12,958);c.fill();c.globalAlpha=1}
  // lampadaires
  for(let i=0;i<4;i++){const w=W+700,x=((i*(w/4)+120-S.cam)%w+w)%w-300;c.save();c.translate(x,892);if(i%2)c.rotate(.13);P(c,L(0,0,0,-250,46,-268),null,p.ink,11);if(!(i%2)||Math.sin(t*20)>0){c.globalAlpha=.9;P(c,E(56,-266,14,8),p.lit);c.globalAlpha=1}c.restore()}
  // lieu
  if(!S.wideTo){const px=W<900?W*.78:W*.835,z=W<900?.55:.86;const put=(pl,x)=>{c.save();c.translate(x,892);c.scale(z,z);drawPlace(c,pl,t,p.ink);c.restore()};
   if(S.oldPlace&&S.placeK<.98)put(S.oldPlace,px-S.placeK*W*1.3);if(S.place&&!(S.boss>.5))put(S.place,px+(1-S.placeK)*W*1.1)}
  // hélico
  if(S.heli>.01){const x=lerp(-400,W<900?W*.5:W*.81,S.heli),y=lerp(150,430,S.heli)+Math.sin(t*2)*14;c.save();c.translate(x,y);c.scale(-1.25,1.25);c.rotate(-.06);drawHeli(c,t,p.ink);c.restore()}
  // survivants
  if(S.showPeople){const n=S.people.length,x0=60,x1=W<900?W-60:S.wideTo?W-90:W*.64,st=n>1?Math.min(125,(x1-x0)/(n-1)):0,base=S.wideTo?W/2-st*(n-1)/2:x0+20,z=n>14?.78:n>9?.88:1;
   const tags=[];const ord=S.people.map((q,i)=>[q,i]);if(S.side)ord.reverse();ord.forEach(([q,i])=>{let tx=base+i*st,ty=0;if(S.side&&W>=900){const c0=Math.min(7,n),row=Math.floor(i/7),k=Math.min(7,n-row*7),sp=Math.min(98,W*.36/7);tx=W*.81+(i%7-(k-1)/2)*sp;ty=-row*86+(i%7%2)*14;}q.x=q.x===null?-80-i*30:lerp(q.x,tx,1-Math.exp(-dt*3));const y=S.side&&W>=900?934+ty:932+(i%2)*(n>7?20:8);c.save();c.translate(q.x,y);c.scale(z,z);c.globalAlpha=.3;P(c,E(0,2,40,8),'#000');c.globalAlpha=1;drawPerson(c,q,t,{ink:p.ink,walk:S.walk>0||Math.abs(q.x-tx)>6,cheer:S.cheer>0,scared:S.scare>0});c.restore();tags.push([q,q.x,y-(166+(S.cheer>0?30:0)+(st<84&&!S.side?(i%3)*30:0))*z])});
   tags.forEach(([q,x,y])=>S.tag(c,q.name,x,y,S.hot&&S.hot.includes(q.name)?p.a:q.col||'#fff',p.ink))}
  // ambiance qui tombe
  if(!calmMotion&&S.parts.length<46&&Math.random()<.2)S.parts.push({x:rnd(W),y:-20,vx:rnd(-40,20),vy:rnd(50,110),g:0,r:rnd(6,13),a:rnd(TAU),va:rnd(-2,2),l:14,k:1,c:S.inv});
  S.parts=S.parts.filter(q=>{q.l-=dt;q.vy+=q.g*dt;q.x+=(q.vx+(q.k?Math.sin(t*2+q.a)*50:0))*dt;q.y+=q.vy*dt;q.a+=q.va*dt;c.save();c.translate(q.x,q.y);c.rotate(q.a);
   if(!q.k){c.fillStyle=q.c;c.fillRect(-q.r/2,-q.r/3,q.r,q.r*.66)}
   else if(q.c==='pigeon'){P(c,E(0,0,q.r*1.7,q.r*.5),'#dfe8fa');P(c,L(-q.r*2,0,q.r*1.4,0),null,'#7388b0',1.5)}
   else if(q.c==='alien'){P(c,Gon(0,-q.r,q.r*.3,-q.r*.3,q.r,0,q.r*.3,q.r*.3,0,q.r,-q.r*.3,q.r*.3,-q.r,0,-q.r*.3,-q.r*.3),p.a)}
   else if(q.c==='toast'){P(c,E(0,0,q.r*.35),'#ffd23f')}else P(c,c=>{c.rotate(-q.a);c.moveTo(0,-q.r*1.6);c.quadraticCurveTo(q.r,q.r*.6,0,q.r*.7);c.quadraticCurveTo(-q.r,q.r*.6,0,-q.r*1.6)},'#ffd23f');
   c.restore();return q.l>0&&q.y<1040});
  // météo
  if(S.weather==='rain'||S.weather==='storm'){c.strokeStyle='rgba(225,240,255,.4)';c.lineWidth=3;c.beginPath();for(let i=0;i<110;i++){const v=900+i%7*90,y=(i*137+t*v)%1080-40,x=((i*211-t*v*.22)%(W+100)+W+100)%(W+100)-30;c.moveTo(x,y);c.lineTo(x-9,y+40)}c.stroke();
   if(S.weather==='storm'&&!calmMotion){const q=t%6.5;if(q<.34){c.globalAlpha=(q<.1||q>.18?.32:0);c.fillStyle='#fff';c.fillRect(-30,-30,W+60,H+60);c.globalAlpha=1;const r=seeded(Math.floor(t/6.5)*77+9);let x=W*(.1+r()*.45),y=0;c.beginPath();c.moveTo(x,y);while(y<560){x+=(r()-.5)*110;y+=50+r()*50;c.lineTo(x,y)}c.strokeStyle='#fff';c.lineWidth=9;c.stroke()}}}
  if(S.weather==='ash')for(let i=0;i<60;i++){const y=(i*97+t*(40+i%5*14))%1040-20,x=((i*173+Math.sin(t+i)*40)%W+W)%W;c.globalAlpha=.5;P(c,E(x,y,3+i%4),'#e9e4ef')}c.globalAlpha=1;
  if(S.weather==='meteor')for(let i=0;i<5;i++){const q=(t*.35+i*.37)%1.6;if(q<1){const x=W*(.95-i*.17)-q*620,y=q*760-60;const g=c.createLinearGradient(x,y,x+190,y-235);g.addColorStop(0,'#ffb03a');g.addColorStop(1,'rgba(255,90,40,0)');P(c,Gon(x-12,y-10,x+190,y-235,x+14,y+10),g);P(c,E(x,y,17),'#fff3c4','#ff7a1f',7)}}
  if(S.flash>0){c.globalAlpha=S.flash*.5;c.fillStyle=S.mood>0?p.a:'#ff1f3d';c.fillRect(-30,-30,W+60,H+60);c.globalAlpha=1}
  requestAnimationFrame(n=>S.frame(n))},
 tag(c,name,x,y,bg,ink){const s=name.length>11?name.slice(0,10)+'…':name;c.font='700 21px "Fira Sans",sans-serif';c.textAlign='center';c.textBaseline='middle';const w=c.measureText(s).width+18;c.fillStyle=ink;c.beginPath();c.roundRect(x-w/2-3,y-16,w+6,34,8);c.fill();c.fillStyle=bg;c.beginPath();c.roundRect(x-w/2,y-13,w,28,6);c.fill();c.fillStyle=ink;c.fillText(s,x,y+2)}
};
