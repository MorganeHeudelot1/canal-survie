/* ===== AVATARS =====
   Un personnage dessiné en direct, dans le style des envahisseurs : contour encre épais, volumes, grands yeux.
   Fichier partagé par la télé et par la page des téléphones. Un avatar tient en une chaîne : un caractère par catégorie. */
/* rectangle arrondi pour les téléphones d'avant 2022 */
if(!CanvasRenderingContext2D.prototype.roundRect)CanvasRenderingContext2D.prototype.roundRect=function(x,y,w,h,r=0){const l=(Array.isArray(r)?r:[r,r,r,r]).map(v=>Math.min(v,Math.abs(w)/2,Math.abs(h)/2));this.moveTo(x+l[0],y);this.arcTo(x+w,y,x+w,y+h,l[1]);this.arcTo(x+w,y+h,x,y+h,l[2]);this.arcTo(x,y+h,x,y,l[3]);this.arcTo(x,y,x+w,y,l[0]);this.closePath()};
const Avatar=(()=>{
const TAU=Math.PI*2;
const VET=['#ff5a5f','#ffb400','#00c2a8','#4d8dff','#c15cff','#ff7ac6','#9be15d','#ff8c42','#f4f1e6','#39415c'];
/* [clé, nom, options] : une couleur, ou le nom d'un dessin */
const CATS=[
['peau','Peau',['#fbdcc0','#f6cfa8','#e3a97c','#c07f52','#8b5535','#5c3826','#8fd694','#8fb8ff','#ffa3cf','#c9c2dd']],
['tete','Visage',['Rond','Ovale','Carré','Poire','Pointu','Large']],
['yeux','Yeux',['Grands ronds','Endormis','Points','Cils','Énervés','Étoiles','Cœurs','Dépareillés','Spirales','Cyclope','Plissés','Larmoyants']],
['iris','Couleur des yeux',['#4d8dff','#2fae6b','#8a5a2b','#ff6a1a','#c15cff','#e63946','#ffcb2e','#5a6b8c']],
['bouche','Bouche',['Sourire','Grand rire','Dents serrées','Langue tirée','Moue','Dent en moins','Crocs','Sourire en coin','Bisou','Bec','Appareil dentaire','Oh !']],
['pilo','Barbe',['Rien','Moustache','Moustache guidon','Bouc','Grande barbe','Barbe de trois jours','Favoris']],
['cheveux','Cheveux',['Crâne lisse','Court','Mèche','Afro','Crête','Long','Carré','Chignon','Couettes','Pics','Bouclé','Queue de cheval','Trois poils','Nattes']],
['teinte','Couleur des cheveux',['#2b1a12','#6b3b1c','#b5342c','#ff8c42','#f2c14e','#f4f1e6','#8d8d99','#ff7ac6','#4d8dff','#2fd39a','#a35cff']],
['chapeau','Chapeau',['Rien','Passoire','Casserole','Bonnet','Casquette','Couronne','Haut-de-forme','Cône de chantier','Casque viking','Bob','Chapeau de fête','Antennes','Toque','Canard','Diplômé','Paille','Oreilles de chat','Papier toilette']],
['lunettes','Lunettes',['Rien','Rondes','Soleil','Cœurs','Étoiles','Plongée','Monocle','Cache-œil','3D','Masque de nuit']],
['joues','Détails',['Rien','Joues roses','Taches de rousseur','Pansement','Peinture de guerre','Grain de beauté','Suie']],
['haut','Tenue',['T-shirt','Rayures','Salopette','Costume','Capuche','Gilet fluo','Chemise à fleurs','Peignoir','Armure en carton','Super-héros','Marcel','Pull moche']],
['couleur','Couleur de la tenue',VET],
['bas','Pantalon',['#33405e','#1d2233','#6b4a34','#3f7d58','#b23a48','#d9c7a0','#7a5cc9','#e8edf5']],
['pieds','Chaussures',['Baskets','Bottes','Charentaises','Palmes','Chaussettes et claquettes','Santiags']],
['main','En main',['Rien','Louche','Raquette','Part de pizza','Ventouse','Mégaphone','Baguette','Canne à pêche','Café','Poêle','Télécommande','Plante verte']],
];
const N=CATS.length,COUL=new Set(['peau','iris','teinte','couleur','bas']);
const lire=s=>{const o={};CATS.forEach(([k,,l],i)=>{const v=parseInt(String(s||'')[i],36);o[k]=isNaN(v)?0:v%l.length});return o};
const ecrire=o=>CATS.map(([k])=>(o[k]||0).toString(36)).join('');
const valide=s=>typeof s==='string'&&s.length===N&&/^[0-9a-z]+$/.test(s);
/* tirage : les options « rien » sortent assez souvent pour que tout ne se superpose pas */
const hasard=(r=Math.random)=>{const o={};for(const[k,,l]of CATS)o[k]=Math.floor(r()*l.length);if(r()<.55)o.pilo=0;if(r()<.4)o.chapeau=0;if(r()<.6)o.lunettes=0;if(r()<.5)o.joues=0;if(r()<.3)o.main=0;if(r()<.8)o.peau%=6;return ecrire(o)};
const graine=nom=>{let s=[...nom].reduce((a,q)=>a*31+q.charCodeAt(0)|0,77)&0x7ffffff||1;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};for(let i=0;i<4;i++)r();return hasard(r)};
const ton=(h,k)=>{const v=parseInt(h.slice(1),16),f=x=>Math.round(k<0?x*(1+k):x+(255-x)*k);return`rgb(${f(v>>16)},${f(v>>8&255)},${f(v&255)})`};

function dessiner(c,code,t,pose={}){
 const A=typeof code==='string'?lire(code):code,opt=k=>CATS.find(x=>x[0]===k)[2][A[k]],k=pose.ink||'#10131f',ph=pose.ph||0;
 const B=(f,fill,lw=6,st=k)=>{c.beginPath();f(c);if(fill){c.fillStyle=fill;c.fill()}if(lw){c.strokeStyle=st;c.lineWidth=lw;c.lineJoin=c.lineCap='round';c.stroke()}};
 const el=(x,y,a,b=a,r=0)=>c=>c.ellipse(x,y,a,b,r,0,TAU),ln=(...p)=>c=>{c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1])},po=(...p)=>c=>{ln(...p)(c);c.closePath()},re=(x,y,w,h,r=0)=>c=>c.roundRect(x,y,w,h,r);
 const clip=(f,g)=>{c.save();c.beginPath();f(c);c.clip();g();c.restore()};
 const etoile=(x,y,r)=>c=>{for(let i=0;i<10;i++){const q=i%2?r*.5:r,a=-Math.PI/2+i*TAU/10;c[i?'lineTo':'moveTo'](x+Math.cos(a)*q,y+Math.sin(a)*q)}c.closePath()};
 const coeur=(x,y,r)=>c=>{c.moveTo(x,y+r*.95);c.bezierCurveTo(x-r*1.7,y-r*.1,x-r*.75,y-r*1.25,x,y-r*.35);c.bezierCurveTo(x+r*.75,y-r*1.25,x+r*1.7,y-r*.1,x,y+r*.95);c.closePath()};
 const up=pose.cheer,sc=pose.scared,w=pose.walk,b=w?Math.abs(Math.sin(t*9+ph))*7:Math.sin(t*2.4+ph)*1.6,q=w?Math.sin(t*9+ph)*15:0;
 const peau=opt('peau'),omb=ton(peau,-.17),cla=ton(peau,.3),hc=opt('teinte'),hcl=ton(hc,.28),vc=opt('couleur'),vs=ton(vc,-.22),vl=ton(vc,.3),bas=opt('bas');
 c.save();if(sc)c.translate(Math.sin(t*50+ph)*2.5,0);if(up)c.translate(0,-Math.abs(Math.sin(t*7+ph))*30);

 /* --- cape, derrière tout --- */
 const haut=A.haut;
 if(haut===9){const o=Math.sin(t*3+ph)*5;B(c=>{c.moveTo(-20,-76-b);c.quadraticCurveTo(-52,-44,-48-o,-12);c.quadraticCurveTo(-26,-20,-8,-10);c.quadraticCurveTo(14,-20,48-o,-12);c.quadraticCurveTo(50,-46,20,-76-b);c.closePath()},ton(A.couleur===0?'#ffb400':'#ff5a5f',-.05),6)}

 /* --- jambes et chaussures --- */
 for(const d of[-1,1]){const x=d*14,f=x+q*-d;B(ln(x,-36,f,-8),null,19);B(ln(x,-36,f,-8),null,11,bas);
  const P=A.pieds;c.save();c.translate(f,0);c.scale(d,1);
  if(P===0){B(c=>{c.moveTo(-10,-1);c.lineTo(-10,-10);c.quadraticCurveTo(2,-15,8,-9);c.quadraticCurveTo(19,-8,19,-1);c.closePath()},'#ff5a5f',5);B(ln(-8,-2,17,-2),null,4,'#fff')}
  if(P===1){B(c=>{c.moveTo(-9,-20);c.lineTo(8,-20);c.lineTo(9,-11);c.quadraticCurveTo(20,-9,20,-1);c.lineTo(-10,-1);c.closePath()},'#ffcb2e',5);B(ln(-6,-16,5,-16),null,3,'#fff3b0')}
  if(P===2){B(c=>{c.moveTo(-11,-1);c.quadraticCurveTo(-11,-14,4,-13);c.quadraticCurveTo(21,-12,20,-1);c.closePath()},'#a9683f',5);for(const z of[-4,4,12])B(ln(z,-9,z,-4),null,2.5,'#ffd08a');B(el(5,-12,4),'#fff',3)}
  if(P===3)B(c=>{c.moveTo(-9,-9);c.quadraticCurveTo(8,-14,32,-5);c.lineTo(26,-2);c.lineTo(33,0);c.lineTo(-9,0);c.closePath()},'#2fd39a',5);
  if(P===4){B(re(-9,-20,17,19,5),'#fff',5);B(ln(-6,-15,5,-15),null,3,'#e63946');B(re(-11,-5,31,6,3),'#4d8dff',4);B(c=>{c.moveTo(-1,-5);c.quadraticCurveTo(5,-15,12,-5)},null,6,k);B(c=>{c.moveTo(-1,-5);c.quadraticCurveTo(5,-15,12,-5)},null,2.5,'#9cc0ff')}
  if(P===5){B(c=>{c.moveTo(-9,-24);c.lineTo(9,-24);c.lineTo(8,-11);c.quadraticCurveTo(16,-10,26,-4);c.lineTo(8,-1);c.lineTo(-10,-1);c.closePath()},'#8b4a2b',5);B(etoile(0,-16,5),'#ffcb2e',0)}
  c.restore()}

 /* --- objet en main, puis bras --- */
 const by=-72-b,mx=up?-50:sc?-46:-43,my=up?-128:sc?-112:-44+q*.3,nx=up?50:sc?46:43,ny=up?-128:sc?-112:-44-q*.3;
 const objet=()=>{const m=A.main;if(!m)return;c.save();c.translate(nx+2,ny);c.rotate(up?.15+Math.sin(t*7+ph)*.15:.28);
  const manche=(h,col='#a9683f')=>{B(ln(0,8,0,-h),null,11);B(ln(0,8,0,-h),null,5,col)};
  if(m===1){manche(38,'#cfd8e6');B(c=>{c.arc(6,-42,14,0,Math.PI);c.closePath()},'#cfd8e6',5)}
  if(m===2){manche(16);B(el(0,-38,17,22),'#fff',5);clip(el(0,-38,15,20),()=>{for(let i=-3;i<4;i++){B(ln(i*6,-62,i*6,-14),null,1.6,'#8d99b0');B(ln(-20,-38+i*6,20,-38+i*6),null,1.6,'#8d99b0')}});B(el(0,-38,17,22),null,5,'#e63946')}
  if(m===3){B(po(-17,-36,19,-36,1,2),'#ffd23f',5);B(ln(-17,-37,19,-37),null,10);B(ln(-17,-37,19,-37),null,5,'#c9803a');for(const[x,y]of[[-5,-27],[7,-25],[1,-14]])B(el(x,y,4),'#e63946',2)}
  if(m===4){manche(30,'#f0c987');B(c=>{c.moveTo(-15,-30);c.quadraticCurveTo(-13,-50,0,-50);c.quadraticCurveTo(13,-50,15,-30);c.closePath()},'#e63946',5)}
  if(m===5){B(po(-6,-4,-6,-20,24,-34,24,10),'#f4f1e6',5);B(ln(24,-36,24,12),null,8);B(ln(24,-36,24,12),null,3.5,'#ff5a5f')}
  if(m===6){B(re(-8,-58,16,70,8),'#e0a050',5);for(const y of[-46,-32,-18,-4])B(ln(-4,y,4,y-6),null,3,'#fff0c4')}
  if(m===7){B(ln(0,10,16,-66),null,7);B(ln(0,10,16,-66),null,3,'#c98a4b');B(c=>{c.moveTo(16,-66);c.quadraticCurveTo(40,-56,36,-22)},null,2);B(c=>{c.ellipse(37,-14,7,10,0,0,TAU)},'#4d8dff',4);B(el(38,-17,1.6),k,0)}
  if(m===8){B(c=>{c.moveTo(12,-20);c.quadraticCurveTo(26,-20,12,-4)},null,5);B(re(-12,-26,25,29,5),'#fff',5);B(re(-12,-15,25,8),'#ff8c42',0);for(const x of[-4,5])B(c=>{c.moveTo(x,-32);c.quadraticCurveTo(x+5,-38,x,-44-Math.sin(t*3+x)*3)},null,3,'#fff')}
  if(m===9){manche(14,'#39415c');B(el(0,-32,20,20),'#59647f',5);B(el(0,-32,13,13),'#39415c',0);B(el(2,-32,9,8),'#fff',0);B(el(3,-32,4),'#ffcb2e',0)}
  if(m===10){B(re(-8,-34,16,42,5),'#39415c',5);B(el(0,-26,3.4),'#ff5a5f',0);for(const y of[-15,-7])for(const x of[-3,3])B(el(x,y,1.9),'#fff',0)}
  if(m===11){for(const a of[-.7,0,.7]){c.save();c.translate(0,-16);c.rotate(a);B(c=>{c.moveTo(0,0);c.quadraticCurveTo(-11,-18,0,-34);c.quadraticCurveTo(11,-18,0,0)},'#3fae5a',4);c.restore()}B(po(-13,-18,13,-18,9,6,-9,6),'#d9713c',5)}
  c.restore()};
 const manches=haut===10||haut===8?peau:haut===7?vl:haut===2?'#f4f1e6':haut===5?ton('#39415c',.1):vc;
 const bras=(x0,ex,ey)=>{const f=c=>{c.moveTo(x0,by+8);c.quadraticCurveTo(x0*1.75,by+(up||sc?2:22),ex,ey)};B(f,null,18);B(f,null,10,manches);B(el(ex,ey,8),peau,5);if(haut===9||haut===8)B(el(ex,ey,8),haut===9?'#fff':'#c9925a',5)};
 if(!up)objet();
 /* --- buste --- */
 const corps=c=>{c.moveTo(-19,by-4);c.bezierCurveTo(-38,by+4,-34,by+34,-29,-28);c.quadraticCurveTo(0,-22,29,-28);c.bezierCurveTo(34,by+34,38,by+4,19,by-4);c.closePath()};
 bras(-24,mx,my);
 const fond=haut===2?'#f4f1e6':haut===8?'#d9a866':haut===3?ton(vc,-.45):haut===10?'#f4f1e6':haut===5?'#39415c':vc;
 B(corps,fond,6.5);
 clip(corps,()=>{
  if(haut===1)for(let i=0;i<5;i++)B(ln(-40,by+4+i*12,40,by+4+i*12),null,5.5,ton(vc,-.45));
  if(haut===2){B(re(-22,by+20,44,60,4),vc,5);B(ln(-15,by-6,-14,by+22),null,10);B(ln(15,by-6,14,by+22),null,10);B(ln(-15,by-6,-14,by+22),null,5,vc);B(ln(15,by-6,14,by+22),null,5,vc);B(el(-14,by+24,3),'#ffcb2e',2);B(el(14,by+24,3),'#ffcb2e',2);B(re(-9,by+30,18,10,3),vl,3)}
  if(haut===3){B(po(-13,by-8,13,by-8,0,by+26),'#fff',4);B(po(-5,by-2,5,by-2,3,by+5,7,by+24,0,by+31,-7,by+24,-3,by+5),vc,3.5);B(ln(-15,by-6,0,by+28),null,4);B(ln(15,by-6,0,by+28),null,4)}
  if(haut===4){B(re(-14,by+22,28,16,6),vs,4);B(ln(-7,by,-8,by+15),null,3,'#fff');B(ln(7,by,8,by+15),null,3,'#fff')}
  if(haut===5){B(po(-40,by-10,-8,by-10,-5,-20,-40,-20),'#ff8c1a',4);B(po(40,by-10,8,by-10,5,-20,40,-20),'#ff8c1a',4);for(const y of[by+12,by+27]){B(ln(-40,y,-6,y),null,7,'#f6ff6b');B(ln(6,y,40,y),null,7,'#f6ff6b')}}
  if(haut===6){for(const[x,y,z]of[[-18,by+8,0],[14,by+4,1],[-4,by+22,1],[20,by+26,0],[-22,by+32,1]]){for(let i=0;i<5;i++)B(el(x+Math.cos(i*TAU/5)*5,y+Math.sin(i*TAU/5)*5,4),z?'#fff':ton(vc,-.5),0);B(el(x,y,3),'#ffcb2e',0)}B(po(-10,by-8,10,by-8,0,by+8),peau,4)}
  if(haut===7){B(po(-12,by-8,12,by-8,0,by+22),peau,4);B(ln(-14,by-8,0,by+22,-3,-20),null,8,vl);B(ln(14,by-8,0,by+22),null,8,vl);B(ln(-40,by+30,40,by+30),null,11);B(ln(-40,by+30,40,by+30),null,6,vl)}
  if(haut===8){B(ln(-40,by+18,40,by+20),null,3,'#a87840');B(ln(-6,by-6,-4,-20),null,3,'#a87840');B(re(5,by+3,18,9,1),'#efe3b8',2.5);B(ln(-24,by+28,-10,by+31),null,4,k)}
  if(haut===9){B(coeur(0,by+17,12),'#fff',4);B(ln(-40,-32,40,-32),null,9,'#ffcb2e')}
  if(haut===10){B(c=>{c.moveTo(-14,by-10);c.quadraticCurveTo(0,by+20,14,by-10)},peau,4.5);for(const x of[-19,-11,-3,5,13,21])B(ln(x,by+14,x,-20),null,2,'#cfcabb')}
  if(haut===11){B(ln(-40,by+4,40,by+4),null,5,'#fff');for(let i=-2;i<3;i++)B(po(i*14-6,by+11,i*14+6,by+11,i*14,by+3),'#fff',0);B(po(-10,by+32,10,by+32,0,by+14),'#2fae6b',2.5);B(el(0,by+14,3),'#ffcb2e',0)}
  c.globalAlpha=.16;B(c=>{c.moveTo(18,by-10);c.quadraticCurveTo(12,-44,20,-18);c.lineTo(50,-18);c.lineTo(50,by-10);c.closePath()},'#000',0);c.globalAlpha=.25;B(c=>{c.ellipse(-22,by+12,5,13,.25,0,TAU)},'#fff',0);c.globalAlpha=1});
 bras(24,nx,ny);if(up)objet();
 /* foulard aux couleurs de l'équipe */
 if(pose.eq){B(c=>{c.moveTo(-23,by-3);c.quadraticCurveTo(0,by+11,23,by-3);c.lineTo(19,by+6);c.quadraticCurveTo(0,by+17,-19,by+6);c.closePath()},pose.eq,5);B(po(9,by+7,24,by+20,12,by+24),pose.eq,5)}

 /* --- tête --- */
 const hy=-110-b;c.translate(0,hy);c.rotate(up?Math.sin(t*7+ph)*.06:Math.sin(t*1.3+ph)*.02);
 const T=A.tete,[rx,ry]=[[40,37],[35,41],[38,36],[38,38],[38,40],[45,34]][T];
 const crane=T===2?re(-38,-36,76,72,20):T===3?c=>{c.moveTo(0,-38);c.bezierCurveTo(30,-38,30,-12,38,6);c.bezierCurveTo(46,30,24,37,0,37);c.bezierCurveTo(-24,37,-46,30,-38,6);c.bezierCurveTo(-30,-12,-30,-38,0,-38);c.closePath()}:T===4?c=>{c.moveTo(0,-37);c.bezierCurveTo(32,-37,44,-14,38,6);c.quadraticCurveTo(28,30,0,42);c.quadraticCurveTo(-28,30,-38,6);c.bezierCurveTo(-44,-14,-32,-37,0,-37);c.closePath()}:el(0,0,rx,ry);
 const H=A.cheveux,ch=A.chapeau,couvre=ch&&![5,11,14,16,17,13].includes(ch),lw=6.5;
 /* cheveux derrière la tête */
 const arr={3:()=>{for(let i=0;i<11;i++){const a=Math.PI*.86+i*Math.PI*1.28/10;B(el(Math.cos(a)*40,Math.sin(a)*38-6,17),hc,6)}B(el(0,-8,42,40),hc,0)},
  5:()=>{B(c=>{c.moveTo(-40,-14);c.bezierCurveTo(-58,10,-46,36,-54,50);c.quadraticCurveTo(-34,56,-24,44);c.lineTo(24,44);c.quadraticCurveTo(34,56,54,50);c.bezierCurveTo(46,36,58,10,40,-14);c.closePath()},hc,lw)},
  6:()=>B(c=>{c.moveTo(-42,-16);c.quadraticCurveTo(-54,14,-46,34);c.lineTo(46,34);c.quadraticCurveTo(54,14,42,-16);c.closePath()},hc,lw),
  7:()=>{if(!couvre){B(el(0,-50,17,15),hc,lw);B(c=>{c.arc(-3,-52,8,Math.PI,Math.PI*1.7)},null,3.5,hcl)}},
  8:()=>{for(const d of[-1,1]){B(el(d*54,-2+Math.sin(t*3+ph)*2,14,19,d*.35),hc,lw);B(el(d*43,-13,6),'#ff5a5f',4)}},
  10:()=>{for(const[x,y]of[[-40,-10],[-44,10],[-38,26],[40,-10],[44,10],[38,26]])B(el(x,y,12),hc,6)},
  11:()=>{B(c=>{c.moveTo(24,-28);c.bezierCurveTo(66,-44,70,0,56+Math.sin(t*3+ph)*4,34);c.quadraticCurveTo(46,24,44,4);c.closePath()},hc,lw);B(el(37,-22,6),'#ff5a5f',4)},
  13:()=>{for(const d of[-1,1]){for(let i=0;i<4;i++)B(el(d*(43+i),4+i*13,9,8),hc,5);B(el(d*46,56,5),'#ffcb2e',4)}}}[H];arr&&arr();
 /* oreilles */
 for(const d of[-1,1]){B(el(d*(rx+(T===3?-1:0)),4,8,10),peau,6);B(el(d*(rx+1),5,3,5),omb,0)}
 B(crane,peau,lw);
 clip(crane,()=>{c.globalAlpha=.9;B(c=>{c.moveTo(20,-50);c.bezierCurveTo(44,-10,30,22,-14,46);c.lineTo(60,60);c.lineTo(60,-50);c.closePath()},omb,0);c.globalAlpha=.7;B(el(-20,-18,11,8,-.6),cla,0);c.globalAlpha=1});B(crane,null,lw);
 /* détails du visage */
 const J=A.joues;
 if(J===1)for(const d of[-1,1])B(el(d*25,15,8,5.5),'rgba(255,80,110,.55)',0);
 if(J===2)for(const d of[-1,1])for(const[x,y]of[[20,12],[27,15],[21,18],[28,9]])B(el(d*x,y,1.7),ton(peau,-.42),0);
 if(J===3){c.save();c.translate(25,16);c.rotate(-.5);B(re(-11,-4.5,22,9,4),'#f0c08a',3.5);for(const x of[-2.5,2.5])B(el(x,0,1.2),k,0);c.restore()}
 if(J===4)for(const d of[-1,1]){B(ln(d*17,13,d*32,10),null,4.5,'#e63946');B(ln(d*18,20,d*31,17),null,4.5,'#e63946')}
 if(J===5)B(el(19,20,2.4),k,0);
 if(J===6)for(const[x,y,z]of[[-24,14,7],[22,-14,6],[27,18,5]])B(el(x,y,z,z*.6,.4),'rgba(20,20,30,.35)',0);
 /* barbe, sous la bouche */
 const F=A.pilo;
 if(F===5)clip(crane,()=>{c.globalAlpha=.3;B(c=>{c.moveTo(-50,8);c.quadraticCurveTo(-26,16,-14,12);c.quadraticCurveTo(0,8,14,12);c.quadraticCurveTo(26,16,50,8);c.lineTo(50,60);c.lineTo(-50,60);c.closePath()},hc,0);c.globalAlpha=1});
 if(F===4)B(c=>{c.moveTo(-rx+1,2);c.quadraticCurveTo(-26,14,-14,12);c.quadraticCurveTo(0,7,14,12);c.quadraticCurveTo(26,14,rx-1,2);c.bezierCurveTo(rx+3,34,18,58,0,60);c.bezierCurveTo(-18,58,-rx-3,34,-rx+1,2);c.closePath()},hc,6);
 if(F===3)B(c=>{c.moveTo(-10,29);c.quadraticCurveTo(0,24,10,29);c.quadraticCurveTo(9,48,0,50);c.quadraticCurveTo(-9,48,-10,29);c.closePath()},hc,5);
 if(F===6)for(const d of[-1,1])B(c=>{c.moveTo(d*(rx-1),-8);c.quadraticCurveTo(d*(rx-12),4,d*(rx-13),24);c.quadraticCurveTo(d*(rx+2),20,d*(rx+1),-6);c.closePath()},hc,5);
 /* bouche */
 const M=up?1:sc?11:A.bouche,ye=21,rose='#ff6f91',noir='#6d1220';
 if(M===0)B(c=>{c.moveTo(-11,18);c.quadraticCurveTo(0,30,11,18)},null,5);
 if(M===1){const f=c=>{c.moveTo(-15,15);c.quadraticCurveTo(0,20,15,15);c.quadraticCurveTo(13,35,0,35);c.quadraticCurveTo(-13,35,-15,15);c.closePath()};B(f,noir,5);clip(f,()=>{B(re(-14,13,28,7),'#fff',0);B(el(0,34,9,6),rose,0)});B(f,null,5)}
 if(M===2||M===10){const f=re(-15,16,30,13,6);B(f,'#fff',5);clip(f,()=>{for(let i=-2;i<3;i++)B(ln(i*6,14,i*6,32),null,2.2);if(M===10){B(ln(-16,22.5,16,22.5),null,2.4,'#5a6b8c');for(let i=-3;i<3;i++)B(re(i*6+1.2,20,3.8,5,1),'#a9bbd6',0)}else B(ln(-16,22.5,16,22.5),null,2.2)});B(f,null,5)}
 if(M===3){B(c=>{c.moveTo(-1,21);c.lineTo(11,21);c.quadraticCurveTo(12,37,5,37);c.quadraticCurveTo(-2,37,-1,21);c.closePath()},rose,4);B(c=>{c.moveTo(-12,18);c.quadraticCurveTo(0,25,13,18)},null,5)}
 if(M===4)B(c=>{c.moveTo(-10,26);c.quadraticCurveTo(0,17,10,26)},null,5);
 if(M===5||M===6){const f=c=>{c.moveTo(-14,17);c.lineTo(14,17);c.quadraticCurveTo(12,31,0,31);c.quadraticCurveTo(-12,31,-14,17);c.closePath()};B(f,noir,5);clip(f,()=>{if(M===5){B(re(-14,14,11,8),'#fff',0);B(re(3,14,12,8),'#fff',0)}else for(const x of[-8,8])B(po(x-4,16,x+4,16,x,27),'#fff',0)});B(f,null,5)}
 if(M===7)B(c=>{c.moveTo(-9,23);c.quadraticCurveTo(4,26,12,16)},null,5);
 if(M===8){B(coeur(0,23,6.5),'#e63946',4)}
 if(M===9){B(po(-13,17,13,17,0,33),'#e08a1e',5);B(c=>{c.moveTo(-15,17);c.quadraticCurveTo(0,6,15,17);c.quadraticCurveTo(0,24,-15,17);c.closePath()},'#ffb52e',5)}
 if(M===11){B(el(0,24,8,sc?11:9),noir,5);B(el(0,29,4.5,3),rose,0)}
 if(M!==9)B(c=>{c.moveTo(-4,9);c.quadraticCurveTo(1,14,5,8)},null,3.6,ton(peau,-.4));
 if(F===1)B(c=>{c.moveTo(0,12);c.bezierCurveTo(-8,8,-20,12,-20,20);c.quadraticCurveTo(-8,20,0,16);c.quadraticCurveTo(8,20,20,20);c.bezierCurveTo(20,12,8,8,0,12);c.closePath()},hc,4);
 if(F===2){B(c=>{c.moveTo(0,15);c.bezierCurveTo(-12,24,-28,22,-30,9)},null,9.5);B(c=>{c.moveTo(0,15);c.bezierCurveTo(12,24,28,22,30,9)},null,9.5);B(c=>{c.moveTo(0,15);c.bezierCurveTo(-12,24,-28,22,-30,9)},null,4.5,hc);B(c=>{c.moveTo(0,15);c.bezierCurveTo(12,24,28,22,30,9)},null,4.5,hc)}
 /* yeux */
 const Y=A.yeux,ir=opt('iris'),cl=Math.sin(t*.9+ph*3)>.985&&!up,reg=Math.sin(t*.7+ph)*2.4;
 const oeil=(x,y,r,o={})=>{if(cl){B(c=>{c.moveTo(x-r*.8,y);c.quadraticCurveTo(x,y+r*.5,x+r*.8,y)},null,4.5);return}
  const f=el(x,y,r,r*1.06);B(f,'#fff',5);clip(f,()=>{B(el(x+reg,y+1,r*.62),ir,0);B(el(x+reg,y+1,r*.34),k,0);B(el(x+reg-r*.22,y-r*.26,r*.2),'#fff',0);if(o.pau)B(re(x-r-3,y-r*1.4,r*2+6,r*o.pau+r*.4),ton(peau,-.1),0)});if(o.pau)B(ln(x-r,y-r*1+r*o.pau,x+r,y-r+r*o.pau),null,4.5);B(f,null,5)};
 const bro=(x,y,l,a)=>{c.save();c.translate(x,y);c.rotate(a);B(ln(-l,0,l,0),null,5.5,A.cheveux?ton(hc,-.35):k);c.restore()};
 if(Y===9){oeil(0,-6,17);bro(0,-30,15,0)}
 else for(const d of[-1,1]){const x=d*15.5,y=-4;
  if(Y===0){oeil(x,y,11.5);bro(x,-22-(up?3:0),8,d*.12)}
  if(Y===1){oeil(x,y,11,{pau:1});bro(x,-20,8,d*.05)}
  if(Y===2){if(cl)B(ln(x-5,y,x+5,y),null,4.5);else{B(el(x,y,5.4,6.8),k,0);B(el(x-1.6,y-2.4,1.9),'#fff',0)}bro(x,-18,7,d*.15)}
  if(Y===3){oeil(x,y,11);for(const a of[-.9,-.45,0])B(ln(x+d*Math.cos(a)*11,y+Math.sin(a)*11-2,x+d*Math.cos(a)*18,y+Math.sin(a)*17-4),null,4);bro(x,-24,6,d*.2)}
  if(Y===4){oeil(x,y,11,{pau:.55});bro(x,-15,11,d*-.42)}
  if(Y===5)B(etoile(x,y,13),'#ffcb2e',4.5);
  if(Y===6)B(coeur(x,y,10.5),'#ff3d6e',4.5);
  if(Y===7){oeil(x,d<0?y:y+1,d<0?14:8.5);bro(x,d<0?-27:-17,8,d*.25)}
  if(Y===8){B(el(x,y,12),'#fff',5);B(c=>{for(let i=0;i<26;i++){const a=i*.62+t*2,r=i*.37;c[i?'lineTo':'moveTo'](x+Math.cos(a)*r,y+Math.sin(a)*r)}},null,2.6)}
  if(Y===10){B(c=>{c.moveTo(x-9,y+2);c.quadraticCurveTo(x,y-9,x+9,y+2)},null,5.5);bro(x,-20,7,d*.1)}
  if(Y===11){oeil(x,y,12.5);if(!cl){B(el(x+3,y+5,2.8),'#fff',0);B(el(d*24,y+13,3.4,5),'#8fdcff',2.5)}bro(x,-21,8,d*.4)}}
 /* cheveux devant ; un chapeau les écrase */
 const dev={1:()=>B(c=>{c.moveTo(-41,-2);c.bezierCurveTo(-46,-46,46,-46,41,-2);c.quadraticCurveTo(34,-18,26,-20);c.quadraticCurveTo(0,-28,-26,-20);c.quadraticCurveTo(-34,-18,-41,-2);c.closePath()},hc,lw),
  2:()=>B(c=>{c.moveTo(-41,0);c.bezierCurveTo(-50,-44,-6,-58,12,-46);c.bezierCurveTo(44,-44,46,-14,40,0);c.quadraticCurveTo(38,-16,28,-22);c.quadraticCurveTo(0,-8,-20,-24);c.quadraticCurveTo(-34,-18,-41,0);c.closePath()},hc,lw),
  3:()=>B(c=>{c.moveTo(-38,-10);c.bezierCurveTo(-34,-36,34,-36,38,-10);c.quadraticCurveTo(0,-34,-38,-10);c.closePath()},hc,0),
  4:()=>B(c=>{c.moveTo(-13,-26);c.lineTo(-20,-56);c.lineTo(-9,-50);c.lineTo(-5,-68);c.lineTo(4,-54);c.lineTo(15,-66);c.lineTo(14,-48);c.lineTo(24,-50);c.lineTo(13,-24);c.quadraticCurveTo(0,-30,-13,-26);c.closePath()},hc,lw),
  5:()=>B(c=>{c.moveTo(-42,8);c.bezierCurveTo(-50,-50,50,-50,42,8);c.quadraticCurveTo(38,-20,4,-32);c.quadraticCurveTo(-34,-22,-42,8);c.closePath()},hc,lw),
  6:()=>B(c=>{c.moveTo(-43,12);c.bezierCurveTo(-52,-52,52,-52,43,12);c.quadraticCurveTo(40,-12,36,-19);c.lineTo(-36,-19);c.quadraticCurveTo(-40,-12,-43,12);c.closePath()},hc,lw),
  7:()=>B(c=>{c.moveTo(-41,-4);c.bezierCurveTo(-42,-46,42,-46,41,-4);c.quadraticCurveTo(26,-28,0,-28);c.quadraticCurveTo(-26,-28,-41,-4);c.closePath()},hc,lw),
  8:()=>B(c=>{c.moveTo(-41,-4);c.bezierCurveTo(-44,-46,44,-46,41,-4);c.quadraticCurveTo(30,-26,0,-34);c.quadraticCurveTo(-30,-26,-41,-4);c.closePath()},hc,lw),
  9:()=>B(c=>{c.moveTo(-41,-4);c.lineTo(-54,-24);c.lineTo(-38,-26);c.lineTo(-40,-50);c.lineTo(-20,-40);c.lineTo(-10,-62);c.lineTo(4,-43);c.lineTo(22,-60);c.lineTo(25,-38);c.lineTo(46,-44);c.lineTo(39,-24);c.lineTo(54,-18);c.lineTo(41,-4);c.quadraticCurveTo(24,-24,0,-23);c.quadraticCurveTo(-24,-24,-41,-4);c.closePath()},hc,lw),
  10:()=>{for(const[x,y]of[[-34,-24],[-20,-37],[0,-42],[20,-37],[34,-24],[-12,-27],[12,-27]])B(el(x,y,13),hc,5.5);B(el(0,-31,22,9),hc,0)},
  11:()=>B(c=>{c.moveTo(-41,-2);c.bezierCurveTo(-46,-46,46,-46,41,-6);c.quadraticCurveTo(22,-34,-6,-28);c.quadraticCurveTo(-34,-22,-41,-2);c.closePath()},hc,lw),
  12:()=>{for(const[x,a]of[[-9,-.35],[0,0],[9,.4]])B(c=>{c.moveTo(x,-34);c.quadraticCurveTo(x+a*10,-50,x+a*34,-56)},null,5,hc==='#f4f1e6'?'#b9b4a4':hc)},
  13:()=>{B(c=>{c.moveTo(-41,0);c.bezierCurveTo(-46,-48,46,-48,41,0);c.quadraticCurveTo(32,-22,0,-34);c.quadraticCurveTo(-32,-22,-41,0);c.closePath()},hc,lw);B(ln(0,-42,0,-34),null,3,hcl)}}[H];
 if(dev){if(couvre){if(![4,12].includes(H))clip(re(-80,-24,160,90),dev)}else{dev();if([1,2,5,6,7,8,11,13].includes(H)){c.globalAlpha=.75;B(c=>{c.moveTo(-27,-25);c.quadraticCurveTo(-18,-36,-4,-38)},null,4.5,hcl);c.globalAlpha=1}}}
 /* lunettes */
 const G=A.lunettes,verre=(x,f,col)=>{B(f,col,5.5);clip(f,()=>{c.globalAlpha=.5;B(ln(x-8,8,x+6,-18),null,5,'#fff');c.globalAlpha=1});B(f,null,5.5)};
 if(G===1){B(ln(-5,-5,5,-5),null,5);for(const d of[-1,1]){B(el(d*16,-4,14.5),'rgba(255,255,255,.18)',5);B(ln(d*30,-6,d*39,-3),null,5)}}
 if(G===2){B(ln(-39,-10,39,-10),null,6);for(const d of[-1,1])verre(d*16,c=>{c.moveTo(d*2,-12);c.lineTo(d*33,-12);c.quadraticCurveTo(d*32,11,d*17,11);c.quadraticCurveTo(d*5,11,d*2,-12);c.closePath()},'#232a40')}
 if(G===3||G===4){B(ln(-39,-6,39,-6),null,6);for(const d of[-1,1])verre(d*17,G===3?coeur(d*17,-4,14):etoile(d*17,-4,18),G===3?'#ff3d6e':'#ffcb2e')}
 if(G===5){B(ln(-40,-6,40,-6),null,13);B(ln(-40,-6,40,-6),null,6,'#ff8c42');const f=re(-32,-21,64,33,15);B(f,'rgba(150,230,255,.5)',7);B(ln(-20,4,-8,-14),null,4.5,'rgba(255,255,255,.8)');B(f,null,7);B(f,null,2.5,'#ff8c42')}
 if(G===6){B(el(15.5,-4,16),'rgba(255,255,255,.2)',7);B(el(15.5,-4,16),null,3,'#ffcb2e');B(c=>{c.moveTo(29,6);c.quadraticCurveTo(38,26,32,44)},null,3,'#ffcb2e')}
 if(G===7){B(ln(-38,-22,38,0),null,5);B(c=>{c.moveTo(-31,-14);c.quadraticCurveTo(-14,-22,0,-9);c.quadraticCurveTo(-1,11,-16,11);c.quadraticCurveTo(-30,9,-31,-14);c.closePath()},'#1d2233',5)}
 if(G===8){B(ln(-40,-9,40,-9),null,7);B(re(-34,-17,68,26,5),'#fff',5.5);B(re(-28,-12,24,16,3),'#ff3b4e',3);B(re(4,-12,24,16,3),'#35c9ff',3)}
 if(G===9){B(ln(-40,-6,40,-6),null,9);B(c=>{c.moveTo(-34,-15);c.quadraticCurveTo(0,-24,34,-15);c.quadraticCurveTo(36,9,18,10);c.quadraticCurveTo(4,10,0,0);c.quadraticCurveTo(-4,10,-18,10);c.quadraticCurveTo(-36,9,-34,-15);c.closePath()},'#7a5cc9',5.5);for(const d of[-1,1]){B(c=>{c.moveTo(d*8,-3);c.quadraticCurveTo(d*16,5,d*25,-3)},null,4,'#e8dcff')}}
 /* chapeau : origine au bord, sur le front */
 c.translate(0,-22);const bord=(a,col,y=0,h=12)=>{B(re(-a,y-h/2,a*2,h,h/2),col,6)};
 if(ch===1){B(c=>{c.moveTo(-42,2);c.bezierCurveTo(-42,-44,42,-44,42,2);c.closePath()},'#cfd8e6',lw);for(const[x,y]of[[-24,-8],[-10,-10],[5,-10],[20,-8],[-16,-20],[0,-23],[15,-20]])B(el(x,y,2.6),k,0);B(c=>{c.moveTo(-30,-12);c.quadraticCurveTo(-24,-26,-12,-30)},null,4.5,'#fff');bord(48,'#e8edf5',2,10)}
 if(ch===2){B(ln(38,-14,76,-20),null,14);B(ln(38,-14,76,-20),null,7,'#39415c');B(c=>{c.moveTo(-40,2);c.lineTo(-37,-28);c.quadraticCurveTo(0,-36,37,-28);c.lineTo(40,2);c.closePath()},'#e63946',lw);B(ln(-28,-20,-29,-4),null,5,'#ff9aa2');bord(43,'#f4f1e6',2,9)}
 if(ch===3){B(el(0,-44,10),'#fff',5);B(c=>{c.moveTo(-41,2);c.bezierCurveTo(-42,-50,42,-50,41,2);c.closePath()},vc===hc?'#ff5a5f':'#4d8dff',lw);clip(c=>{c.moveTo(-41,2);c.bezierCurveTo(-42,-50,42,-50,41,2);c.closePath()},()=>{B(ln(-50,-18,50,-18),null,6,'#fff');for(let i=-3;i<4;i++)B(po(i*13-6,-9,i*13+6,-9,i*13,-18),'#ffcb2e',0)});bord(44,'#fff',2,14);for(let i=-3;i<4;i++)B(ln(i*12,-2,i*12,6),null,2.4,'#c9d2e3')}
 if(ch===4){B(c=>{c.moveTo(-41,2);c.bezierCurveTo(-42,-44,40,-44,41,0);c.closePath()},'#e63946',lw);B(c=>{c.moveTo(-41,2);c.bezierCurveTo(-30,-10,6,-10,12,0);c.lineTo(12,2);c.closePath()},'#e63946',0);B(c=>{c.moveTo(6,-1);c.quadraticCurveTo(48,-12,68,6);c.quadraticCurveTo(44,10,6,7);c.closePath()},'#b21f30',lw);B(el(2,-31,4),'#fff',3.5);B(el(8,-16,9),'#fff',3.5);B(etoile(8,-16,6),'#ffcb2e',0)}
 if(ch===5){c.translate(0,-8);B(po(-34,4,-38,-34,-18,-16,0,-42,18,-16,38,-34,34,4),'#ffd23f',lw);B(ln(-30,-2,30,-2),null,5,'#fff3b0');for(const[x,y,z]of[[-38,-34,'#ff3d6e'],[0,-42,'#4d8dff'],[38,-34,'#ff3d6e']])B(el(x,y,5.5),z,4.5);for(const x of[-17,0,17])B(el(x,-6,4),x?'#2fd39a':'#ff3d6e',3)}
 if(ch===6){B(c=>{c.moveTo(-28,0);c.lineTo(-32,-54);c.quadraticCurveTo(0,-62,32,-54);c.lineTo(28,0);c.closePath()},'#2b3148',lw);B(ln(-21,-44,-19,-20),null,6,'#59647f');B(ln(-28,-9,28,-9),null,10,'#e63946');bord(50,'#2b3148',1,11)}
 if(ch===7){B(c=>{c.moveTo(-9,-66);c.quadraticCurveTo(0,-72,9,-66);c.lineTo(29,0);c.lineTo(-29,0);c.closePath()},'#ff7a1a',lw);clip(po(-10,-70,10,-70,30,0,-30,0),()=>{B(ln(-40,-20,40,-20),null,11,'#fff');B(ln(-40,-46,40,-46),null,9,'#fff')});B(re(-42,-4,84,11,4),'#ff7a1a',lw)}
 if(ch===8){for(const d of[-1,1])B(c=>{c.moveTo(d*34,-14);c.bezierCurveTo(d*66,-14,d*70,-40,d*58,-58);c.bezierCurveTo(d*56,-38,d*48,-34,d*30,-30);c.closePath()},'#fff6dc',lw);B(c=>{c.moveTo(-42,2);c.bezierCurveTo(-42,-46,42,-46,42,2);c.closePath()},'#9aa8c0',lw);B(ln(0,-32,0,-2),null,9);B(ln(0,-32,0,-2),null,4,'#ffcb2e');bord(45,'#ffcb2e',2,12);for(const x of[-30,-10,10,30])B(el(x,2,2),k,0)}
 if(ch===9){B(c=>{c.moveTo(-31,-4);c.lineTo(-27,-32);c.quadraticCurveTo(0,-40,27,-32);c.lineTo(31,-4);c.closePath()},'#9be15d',lw);B(c=>{c.moveTo(-31,-8);c.lineTo(31,-8);c.quadraticCurveTo(48,-2,56,12);c.quadraticCurveTo(0,-2,-56,12);c.quadraticCurveTo(-48,-2,-31,-8);c.closePath()},'#9be15d',lw);for(const[x,y]of[[-14,-22],[8,-26],[18,-16]])B(el(x,y,4),'#ff5a5f',2.5)}
 if(ch===10){c.rotate(-.12);B(po(-22,-6,22,-6,0,-64),'#c15cff',lw);clip(po(-22,-6,22,-6,0,-64),()=>{for(const[x,y,z]of[[-8,-14,'#ffcb2e'],[8,-20,'#2fd39a'],[-2,-34,'#ff7ac6'],[13,-9,'#fff'],[2,-48,'#ffcb2e']])B(el(x,y,4),z,0)});for(let i=0;i<5;i++)B(ln(0,-64,Math.cos(i*TAU/5)*11,-64+Math.sin(i*TAU/5)*11),null,4,['#ffcb2e','#ff5a5f'][i%2])}
 if(ch===11){c.translate(0,-4);for(const d of[-1,1]){const x=d*(26+Math.sin(t*4+ph+d)*4);B(c=>{c.moveTo(d*16,-2);c.quadraticCurveTo(d*14,-30,x,-42)},null,5.5);B(el(x,-46,9),d<0?'#ff4fb4':'#4dffd2',5);B(el(x-3,-49,2.4),'#fff',0)}B(c=>{c.moveTo(-34,8);c.quadraticCurveTo(0,-22,34,8)},null,7)}
 if(ch===12){for(const[x,y,z]of[[-24,-32,16],[24,-32,16],[0,-42,19]])B(el(x,y,z),'#fff',lw);B(re(-30,-30,60,32,4),'#fff',0);B(ln(-30,-24,-29,0),null,6);B(ln(30,-24,29,0),null,6);for(const x of[-12,2,15])B(ln(x,-26,x*.9,-10),null,3,'#cfd8e6');bord(32,'#fff',0,13)}
 if(ch===13){c.translate(2,-14+Math.sin(t*5+ph)*1.5);B(c=>{c.moveTo(-24,-4);c.quadraticCurveTo(-34,-14,-26,-22);c.quadraticCurveTo(-14,-10,2,-14);c.bezierCurveTo(26,-16,26,10,4,10);c.bezierCurveTo(-14,10,-22,6,-24,-4);c.closePath()},'#ffd92e',lw);B(el(12,-24,14),'#ffd92e',lw);B(po(23,-27,40,-22,23,-17),'#ff8c1a',5);B(el(15,-27,2.8),k,0);B(c=>{c.moveTo(-10,-3);c.quadraticCurveTo(-2,6,7,-3)},null,4)}
 if(ch===14){B(re(-28,-22,56,22,5),'#2b3148',lw);B(po(-54,-24,0,-46,54,-24,0,-6),'#39415c',lw);B(ln(0,-26,36,-18,38,0),null,3.6,'#ffcb2e');B(re(33,-1,10,14,3),'#ffcb2e',3.5)}
 if(ch===15){B(el(0,2,66,11),'#e8bf62',lw);B(c=>{c.moveTo(-31,0);c.bezierCurveTo(-34,-44,34,-44,31,0);c.quadraticCurveTo(0,8,-31,0);c.closePath()},'#f2d27c',lw);B(c=>{c.moveTo(-31,-5);c.quadraticCurveTo(0,4,31,-5)},null,8,'#e63946');for(const x of[-46,-20,20,46])B(ln(x-5,4,x+4,2),null,2.6,'#b98a35')}
 if(ch===16)for(const d of[-1,1]){B(po(d*8,-10,d*36,-2,d*32,-40),hc,lw);B(po(d*17,-11,d*30,-7,d*28,-27),'#ff9ac4',0)}
 if(ch===17){c.translate(0,-12);B(c=>{c.moveTo(18,-16);c.lineTo(36,-16);c.lineTo(38+Math.sin(t*3)*3,22);c.lineTo(20+Math.sin(t*3)*3,20);c.closePath()},'#fff',5);B(c=>{c.moveTo(-25,-22);c.lineTo(-25,8);c.quadraticCurveTo(0,18,25,8);c.lineTo(25,-22);c.closePath()},'#fff',lw);B(el(0,-22,25,9),'#f1f4fa',lw);B(el(0,-22,8,3.4),'#b98a5a',4)}
 c.restore()}

/* hauteur du personnage, chapeau et coiffure compris, pour placer son nom au-dessus */
const sommet=code=>{const A=typeof code==='string'?lire(code):code;return Math.max(152,[0,178,172,186,172,184,196,206,196,172,206,190,196,190,186,176,176,190][A.chapeau],A.chapeau?0:[0,0,0,170,182,0,0,178,0,176,170,0,182,0][A.cheveux])};
/* cadrage d'une vignette : tête seule ou personnage entier */
function vignette(cv,code,o={}){const c=cv.getContext('2d'),s=cv.width;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);if(o.fond){c.fillStyle=o.fond;c.fillRect(0,0,cv.width,cv.height)}const H=sommet(code)-60,z=o.entier?cv.height/212:Math.min(s/108,s*.96/H);c.translate(s/2,o.entier?cv.height*.95:s/2+(60+H/2)*z);c.scale(z,z);dessiner(c,code,o.t===undefined?.6:o.t,{ink:o.ink,eq:o.eq,ph:o.ph||0,cheer:o.cheer})}
return{CATS,COUL,N,sommet,lire,ecrire,valide,hasard,graine,dessiner,vignette}})();
