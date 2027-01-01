/* ===== DESSINER =====
   Partagé par la télé et les téléphones. Un trait : {c: couleur, w: épaisseur, d: 1 si c'est un nouveau trait, p: points en %}. */
const Trait={
 COUL:['#10131f','#8a8f9c','#8b5a2b','#e8202f','#ff8a1f','#ffd23f','#2fae5f','#37b6ff','#2b4bd8','#8e44d6','#ff6fb0','#f2c39a','#ffffff'],
 NOMS:['Noir','Gris','Marron','Rouge','Orange','Jaune','Vert','Bleu clair','Bleu','Violet','Rose','Beige'],
 GOMME:12,TAILLE:[.009,.02,.045],
 lire(v){const m=/^~(?:(\d{1,2})\.(\d)\.([01])\|)?(.*)$/s.exec(String(v));if(!m)return null;const p=m[4].split(';').map(x=>x.split(',').map(Number)).filter(q=>q.length===2&&q.every(z=>z>=0&&z<=100));return p.length?{c:Math.min(12,+(m[1]||0)),w:Math.min(2,+(m[2]??1)),d:+(m[3]??1),p}:null},
 /* applique un message du téléphone au dessin : renvoie le nouveau trait, ou 'tout' s'il faut tout redessiner */
 recevoir(S,v){v=String(v);if(v==='~!'){S.length=0;return'tout'}if(v==='~<'){while(S.length){if(S.pop().d)break}return'tout'}if(v[0]!=='~'||S.length>3000)return null;const s=this.lire(v);if(s)S.push(s);return s},
 tracer(g,s,W,H){g.lineCap=g.lineJoin='round';g.lineWidth=Math.max(1.2,this.TAILLE[s.w]*(s.c===this.GOMME?2:1)*W*(s.z||1));g.strokeStyle=this.COUL[s.c];g.beginPath();s.p.forEach(([x,y],i)=>g[i?'lineTo':'moveTo'](x*W/100,y*H/100));if(s.p.length===1)g.lineTo(s.p[0][0]*W/100+.1,s.p[0][1]*H/100);g.stroke()},
 toile(g,S,W,H){g.fillStyle='#fff';g.fillRect(0,0,W,H);for(const s of S)this.tracer(g,s,W,H)},
 /* même dessin, moins de points : les morceaux d'un même trait sont recollés */
 alleger(S){const l=[];for(const s of S){const p=s.p.map(q=>q.map(Math.round)),d=l[l.length-1];if(d&&!s.d&&d.c===s.c&&d.w===s.w)d.p.push(...p);else l.push({...s,p})}for(const s of l)s.p=s.p.filter((q,i,a)=>!i||q[0]!==a[i-1][0]||q[1]!==a[i-1][1]);return l},
 assez:S=>!!S&&S.reduce((a,s)=>a+(s.c===12?0:s.p.length),0)>3
};
