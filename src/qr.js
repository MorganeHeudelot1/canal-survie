/* ===== QR CODE (octets, correction M, versions 1 à 6) ===== */
function qrMatrix(txt){
 const data=[...new TextEncoder().encode(txt)],V=[0,[1,16,10],[1,28,16],[1,44,26],[2,32,18],[2,43,24],[4,27,16]];
 const v=[1,2,3,4,5,6].find(i=>V[i][0]*V[i][1]>=data.length+2);if(!v)return null;
 const [nb,dl,el]=V[v],cap=nb*dl,bits=[];const put=(x,n)=>{for(let i=n-1;i>=0;i--)bits.push(x>>i&1)};
 put(4,4);put(data.length,8);data.forEach(b=>put(b,8));for(let i=0;i<4&&bits.length<cap*8;i++)bits.push(0);while(bits.length%8)bits.push(0);
 const cw=[];for(let i=0;i<bits.length;i+=8)cw.push(parseInt(bits.slice(i,i+8).join(''),2));for(let p=0;cw.length<cap;p++)cw.push(p%2?17:236);
 // correction Reed-Solomon dans GF(256)
 const ex=[],lg=[];let x=1;for(let i=0;i<255;i++){ex[i]=x;lg[x]=i;x<<=1;if(x>255)x^=285}const mul=(a,b)=>a&&b?ex[(lg[a]+lg[b])%255]:0;
 let g=[1];for(let i=0;i<el;i++){const n=Array(g.length+1).fill(0);g.forEach((c,j)=>{n[j]^=c;n[j+1]^=mul(c,ex[i])});g=n}
 const bl=[],ec=[];for(let b=0;b<nb;b++){const d=cw.slice(b*dl,b*dl+dl),r=[...d,...Array(el).fill(0)];for(let i=0;i<dl;i++){const c=r[i];if(c)g.forEach((q,j)=>r[i+j]^=mul(q,c))}bl.push(d);ec.push(r.slice(dl))}
 const out=[];for(let i=0;i<dl;i++)bl.forEach(b=>out.push(b[i]));for(let i=0;i<el;i++)ec.forEach(b=>out.push(b[i]));
 const S=17+4*v,M=Array.from({length:S},()=>Array(S).fill(null)),F=Array.from({length:S},()=>Array(S).fill(false));
 const set=(r,c,q)=>{if(r>=0&&c>=0&&r<S&&c<S){M[r][c]=q;F[r][c]=true}};
 for(const[r0,c0]of[[0,0],[0,S-7],[S-7,0]])for(let r=-1;r<8;r++)for(let c=-1;c<8;c++){const m=Math.max(Math.abs(r-3),Math.abs(c-3));set(r0+r,c0+c,+(m!==2&&m<4))}
 if(v>1){const a=S-7;for(let r=-2;r<3;r++)for(let c=-2;c<3;c++)set(a+r,a+c,+(Math.max(Math.abs(r),Math.abs(c))!==1))}
 for(let i=8;i<S-8;i++){set(6,i,+(i%2===0));set(i,6,+(i%2===0))}
 for(let i=0;i<9;i++){if(!F[8][i])set(8,i,0);if(!F[i][8])set(i,8,0);if(i<8){set(8,S-1-i,0);set(S-1-i,8,0)}}set(S-8,8,1);
 let k=0,up=true;for(let c=S-1;c>0;c-=2){if(c===6)c--;for(let i=0;i<S;i++){const r=up?S-1-i:i;for(const cc of[c,c-1])if(!F[r][cc]){M[r][cc]=k<out.length*8?out[k>>3]>>(7-k%8)&1:0;k++}}up=!up}
 const mk=[(r,c)=>(r+c)%2,(r)=>r%2,(r,c)=>c%3,(r,c)=>(r+c)%3,(r,c)=>(Math.floor(r/2)+Math.floor(c/3))%2,(r,c)=>r*c%2+r*c%3,(r,c)=>(r*c%2+r*c%3)%2,(r,c)=>((r+c)%2+r*c%3)%2];
 let best=null,bs=1e9;for(let m=0;m<8;m++){const T=M.map((l,r)=>l.map((q,c)=>F[r][c]?q:q^+(mk[m](r,c)===0)));
  let f=m,d=f<<10;for(let i=14;i>9;i--)if(d>>i&1)d^=1335<<(i-10);f=(f<<10|d)^21522;const b=i=>f>>i&1; // niveau M = 00
  for(let i=0;i<6;i++)T[i][8]=b(i);T[7][8]=b(6);T[8][8]=b(7);T[8][7]=b(8);for(let i=9;i<15;i++)T[8][14-i]=b(i);for(let i=0;i<8;i++)T[8][S-1-i]=b(i);for(let i=8;i<15;i++)T[S-15+i][8]=b(i);
  let s=0,dark=0;for(const A of[T,T[0].map((_,c)=>T.map(l=>l[c]))])for(const l of A){let n=1;for(let i=1;i<=S;i++)if(l[i]===l[i-1])n++;else{if(n>4)s+=n-2;n=1}const j=l.join('');for(const pt of['10111010000','00001011101'])for(let i=j.indexOf(pt);i>=0;i=j.indexOf(pt,i+1))s+=40}
  for(let r=0;r<S;r++)for(let c=0;c<S;c++){dark+=T[r][c];if(r&&c&&T[r][c]===T[r-1][c]&&T[r][c]===T[r][c-1]&&T[r][c]===T[r-1][c-1])s+=3}s+=Math.floor(Math.abs(dark/S/S*20-10))*10;if(s<bs){bs=s;best=T}}
 return best}
function qrSvg(txt){const M=qrMatrix(txt);if(!M)return'';const S=M.length;let d='';M.forEach((l,r)=>l.forEach((q,c)=>{if(q)d+=`M${c+4} ${r+4}h1v1h-1z`}));return`<svg class="qr" viewBox="0 0 ${S+8} ${S+8}" role="img" aria-label="QR code pour rejoindre la partie"><rect width="${S+8}" height="${S+8}" fill="#fff"/><path d="${d}" fill="#000" shape-rendering="crispEdges"/></svg>`}
