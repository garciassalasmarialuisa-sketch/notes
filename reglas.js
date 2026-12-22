// Reglas: regla, transportador, escuadra y cartabón. Medidas en píxeles de pantalla, con el centro en 0,0.
const Reg=(()=>{
 const N={regla:'Regla',trans:'Transportador',esc:'Escuadra',cart:'Cartabón'},RA=215,arc=Array.from({length:61},(_,i)=>[-Math.cos(i*Math.PI/60)*RA,-Math.sin(i*Math.PI/60)*RA]);
 // P: contorno; g: agarre para girar; t: dónde va el número del ángulo; e: bordes rectos [desde, hasta]
 const R={regla:{P:[[-310,-46],[310,-46],[310,46],[-310,46]],g:[278,0],t:[0,16],e:[[[-298,-46],[310,-46]],[[-298,46],[310,46]]]},
  esc:{P:[[-128,128],[-128,-254],[254,128]],g:[-94,94],t:[0,6],e:[[[-128,128],[-128,-254]],[[-128,128],[254,128]],[[-128,-254],[254,128]]]},
  cart:{P:[[-140,90],[-140,-160],[293,90]],g:[-106,56],t:[2,14],e:[[[-140,90],[-140,-160]],[[-140,90],[293,90]],[[-140,-160],[293,90]]]},
  trans:{P:[...arc,[RA,26],[-RA,26]],g:[0,-62],t:[0,-104],e:[]}};
 const de=t=>R[t]||R.regla,seg=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/(x*x+y*y)));return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y)};
 const dentro=(p,t)=>{const P=de(t).P;let c=false;for(let i=0,j=P.length-1;i<P.length;j=i++)if((P[i][1]>p[1])!==(P[j][1]>p[1])&&p[0]<(P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0])c=!c;return c};
 // borde más cercano: d negativo = por dentro
 function borde(p,t){const P=de(t).P;let m=1e9,k=0;P.forEach((a,i)=>{const d=seg(p,a,P[(i+1)%P.length]);if(d<m){m=d;k=i}});return{d:dentro(p,t)?-m:m,k,arco:t==='trans'&&k<60}}
 // el punto llevado al borde, corrido hacia afuera
 function punto(p,s,off,t){if(s.arco){let g=Math.atan2(p[1],p[0]);if(g>0)g=p[0]<0?Math.PI:0;return[Math.cos(g)*(RA+off),Math.sin(g)*(RA+off)]}const P=de(t).P,a=P[s.k],b=P[(s.k+1)%P.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/l,y=(b[1]-a[1])/l,q=(p[0]-a[0])*x+(p[1]-a[1])*y,c=P.reduce((m,v)=>[m[0]+v[0]/P.length,m[1]+v[1]/P.length],[0,0]);let nx=y,ny=-x;if((c[0]-a[0])*nx+(c[1]-a[1])*ny>0){nx=-nx;ny=-ny}return[a[0]+x*q+nx*off,a[1]+y*q+ny*off]}
 const mango=(p,t)=>{const g=de(t).g;return Math.hypot(p[0]-g[0],p[1]-g[1])<30},giro=t=>{const g=de(t).g;return Math.atan2(g[1],g[0])};
 function svg(t,mm,c){const r=de(t),xs=r.P.map(p=>p[0]),ys=r.P.map(p=>p[1]),ox=2-Math.min(...xs),oy=2-Math.min(...ys),w=Math.max(...xs)+ox+2,h=Math.max(...ys)+oy+2,X=p=>`${(p[0]+ox).toFixed(1)} ${(p[1]+oy).toFixed(1)}`,ti=c?'#3a2a32':'var(--soft)';let m='',n='';
  if(t==='trans'){for(let g=0;g<=180;g++){const a=-g*Math.PI/180,k=g%10?g%5?7:12:18,p=q=>[Math.cos(a)*q,Math.sin(a)*q];m+=`M${X(p(RA-1))}L${X(p(RA-k))}`;if(g%10===0){const u=p(RA-30);n+=`<text x="${u[0]+ox}" y="${u[1]+oy+4}" text-anchor="middle" font-size="12">${g}</text>`;if(g%30===0)m+=`M${X(p(RA-44))}L${X(p(30))}`}}m+=`M${X([-RA,0])}L${X([RA,0])}M${X([0,-9])}L${X([0,9])}`}
  else for(const[a,b]of r.e){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),x=(b[0]-a[0])/l,y=(b[1]-a[1])/l,ce=t==='regla'?[0,0]:[0,0];let u=-y,v=x;if((ce[0]-a[0])*u+(ce[1]-a[1])*v<0){u=-u;v=-v}const pa=mm<2.2?5:1,ca=mm*10<26?5:1,hip=t!=='regla'&&a!==r.e[0][0]&&(a[0]!==r.P[0][0]||a[1]!==r.P[0][1]);
   for(let i=0;i*mm<l-10;i+=pa){const d=i*mm,k=i%10?i%5?8:12:18;if(!hip&&t!=='regla'&&d<16&&i)continue;m+=`M${X([a[0]+x*d,a[1]+y*d])}L${X([a[0]+x*d+u*k,a[1]+y*d+v*k])}`}
   if(t==='regla'?a[1]<0:!hip)for(let i=ca;i*10*mm<l-(t==='regla'?60:64);i+=ca){const d=i*10*mm;if(t!=='regla'&&Math.hypot(a[0]+x*d+u*28-r.g[0],a[1]+y*d+v*28-r.g[1])<28)continue;n+=`<text x="${a[0]+x*d+u*28+ox}" y="${a[1]+y*d+v*28+oy+4}" text-anchor="middle" font-size="13">${i}</text>`}}
  let hu='';if(t==='esc'||t==='cart'){const z=.36,G=r.P.reduce((q,p)=>[q[0]+p[0]/3,q[1]+p[1]/3],[0,0]);hu=`<path d="M${r.P.map(p=>X([G[0]+(p[0]-G[0])*z,G[1]+(p[1]-G[1])*z])).join('L')}Z" fill="#fff" fill-opacity=".55" stroke="${c||'var(--fu)'}" stroke-linejoin="round"/>`}
  const[gx,gy]=[r.g[0]+ox,r.g[1]+oy];
  return{w,h,ox,oy,html:`<path d="M${r.P.map(X).join('L')}Z" fill="${c||'var(--bar)'}" fill-opacity="${c?.42:.85}" stroke="${c||'var(--fu)'}" stroke-width="2" stroke-linejoin="round"/>${hu}<path d="${m}" stroke="${ti}" fill="none"/><g fill="${ti}" font-weight="700">${n}</g><circle cx="${gx}" cy="${gy}" r="17" fill="${c?'#3a2a32':'var(--fu)'}"/><path d="M${gx-7} ${gy+2}a7 7 0 1 1 3 5m-4-1 4 1 1-4" fill="none" stroke="#fff" stroke-width="2"/><text id="ang" x="${r.t[0]+ox}" y="${r.t[1]+oy}" text-anchor="middle" font-size="16" font-weight="700" fill="${c?'#2b1c24':'var(--ink)'}"></text>`}}
 return{N,borde,punto,mango,giro,svg}
})();

// Casillas de una tabla para pintarles el fondo: se tocan las que se quieran y se escoge el color.
function Celdas(id,datos,cambia){const $=i=>document.getElementById(i),h=$(id);h.innerHTML='<p>Toca las casillas que quieras pintar. Con las flechas escoges una fila o una columna completa.</p><div class="cg"></div><div class="pal"></div><div class="wrap"><button class="b qc">Quitar color</button><label class="b otro"><span>Otro color</span><input type="color" value="#f7a8c0"></label></div>';
 let S=new Set,hecho=false;const g=h.querySelector('.cg'),pal=h.querySelector('.pal');pal.innerHTML=App.paleta();
 const pinta=c=>{const d=datos();if(!d)return;if(!S.size)return App.say('Toca primero las casillas que quieres pintar');const b={...d.bg};for(const k of S){if(c)b[k]=c;else if(d.en&&k.startsWith('0,'))b[k]='no';else delete b[k]}hecho=true;cambia(b);ver()};
 pal.onclick=e=>{const b=e.target.closest('[data-c]');if(b)pinta(b.dataset.c)};h.querySelector('.qc').onclick=()=>pinta('');h.querySelector('input').onchange=e=>pinta(e.target.value);
 g.onclick=e=>{const b=e.target.closest('button'),d=datos();if(!b||!d)return;if(hecho){S.clear();hecho=false}const[r,c]=b.dataset.k.split(',').map(Number),L=[];for(let i=0;i<d.f;i++)for(let j=0;j<d.c;j++)if((r<0||r===i)&&(c<0||c===j))L.push(i+','+j);const ya=L.every(k=>S.has(k));for(const k of L)ya?S.delete(k):S.add(k);ver()};
 function ver(){const d=datos();if(!d)return;for(const k of S){const[r,c]=k.split(',');if(r>=d.f||c>=d.c)S.delete(k)}g.style.gridTemplateColumns=`34px repeat(${d.c},minmax(0,1fr))`;const o={en:d.en,c:d.col,bg:d.bg},B=(k,t,l,q)=>`<button data-k="${k}" class="${q}" aria-label="${l}">${t}</button>`;let t=B('-1,-1','▦','Toda la tabla','fl');for(let j=0;j<d.c;j++)t+=B('-1,'+j,'▾','Columna '+(j+1),'fl');for(let i=0;i<d.f;i++){t+=B(i+',-1','▸','Fila '+(i+1),'fl');for(let j=0;j<d.c;j++)t+=B(i+','+j,'',`Fila ${i+1}, columna ${j+1}`,'')}const sc=g.scrollTop;g.innerHTML=t;for(const b of g.children){if(b.className)continue;const k=b.dataset.k,[r,c]=k.split(',').map(Number);b.setAttribute('aria-pressed',S.has(k));b.style.background=Tabla.fondo(o,r,c)||'#fff'}g.scrollTop=sc}
 return{ver,limpia(){S.clear();hecho=false}}}
