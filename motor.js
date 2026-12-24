// Motor de tinta: lápices, trazos, texto, cintas y plantillas. Medidas en unidades de hoja (1000 x 1414 = A4).
// medidas de la hoja que se está viendo: 1000 = 21 cm. Cada nota puede tener las suyas.
let W=1000,H=1414;const medida=s=>{[W,H]=s||[1000,1414]};
const MM=1000/210,TAU=Math.PI*2;
const nib=d=>.16+.9*Math.abs(Math.sin(d+Math.PI/4));
// kind: tinta (línea lisa), grano (textura), cerdas (pincel seco), sello (figuras repetidas)
// r(grosor, presión, inclinación, dirección) = radio; a = opacidad; mul = se mezcla sin tapar; capas = varias pasadas
const TOOLS={
 boli:{n:'Lapicero',g:'Escribir',ic:'pen',s:3,c:'#17339b',r:(s,p)=>s*.5*(.75+.45*p)},
 gel:{n:'Lapicero de gel',g:'Escribir',ic:'pen',s:3.5,c:'#e25b86',r:(s,p)=>s*.5*(.92+.2*p)},
 micro:{n:'Micropunta',g:'Escribir',ic:'pen',s:2,c:'#14161c',r:s=>s*.5},
 pluma:{n:'Pluma',g:'Escribir',ic:'nib',s:4.5,c:'#14161c',r:(s,p)=>s*.5*(.22+1.5*p)},
 cali:{n:'Caligrafía',g:'Escribir',ic:'nib',s:10,c:'#5a1a6e',r:(s,p,t,d)=>s*.5*nib(d)*(.75+.5*p)},
 marcador:{n:'Marcador',g:'Escribir',ic:'marker',s:9,c:'#d8262f',r:(s,p)=>s*.5*(.94+.12*p)},
 lettering:{n:'Marcador pincel',g:'Escribir',ic:'brush',s:14,c:'#a4508b',r:(s,p)=>s*.5*(.18+1.5*p**1.7)},
 lapiz:{n:'Lápiz HB',g:'Dibujar',ic:'pencil',s:4,c:'#3a3a3e',kind:'grano',a:.82,den:1.9,z:.45,r:(s,p,t)=>s*.5*(.7+.6*p)*(1+4*t)},
 lapiz6b:{n:'Lápiz 6B',g:'Dibujar',ic:'pencil',s:8,c:'#232327',kind:'grano',a:.9,den:2.4,z:.7,r:(s,p,t)=>s*.5*(.6+.9*p)*(1+3*t)},
 porta:{n:'Portaminas',g:'Dibujar',ic:'pencil',s:2.4,c:'#4a4a50',kind:'grano',a:.9,den:3.6,z:.4,r:s=>s*.5},
 colorin:{n:'Lápiz de color',g:'Dibujar',ic:'pencil',s:7,c:'#e25b86',kind:'grano',a:.62,den:2.6,z:.7,r:(s,p,t)=>s*.5*(.7+.6*p)*(1+3*t)},
 crayon:{n:'Crayón',g:'Dibujar',ic:'crayon',s:16,c:'#f58a1f',kind:'grano',a:.7,den:2.4,z:1.1,r:(s,p)=>s*.5*(.8+.4*p)},
 carbon:{n:'Carboncillo',g:'Dibujar',ic:'crayon',s:22,c:'#2a2a2c',kind:'grano',a:.5,den:2,z:.9,r:(s,p,t)=>s*.5*(.6+.8*p)*(1+1.5*t)},
 tiza:{n:'Pastel seco',g:'Dibujar',ic:'crayon',s:30,c:'#f4a6c0',kind:'grano',a:.5,den:2.4,z:1.4,r:(s,p)=>s*.5*(.8+.4*p)},
 pincel:{n:'Pincel',g:'Pintar',ic:'brush',s:18,c:'#0b7a75',r:(s,p)=>s*.5*(.06+1.8*p**1.4)},
 plano:{n:'Pincel plano',g:'Pintar',ic:'brush',s:30,c:'#1f8fe0',a:.9,r:(s,p,t,d)=>s*.5*nib(d)*(.8+.4*p)},
 seco:{n:'Pincel seco',g:'Pintar',ic:'brush',s:34,c:'#7a4a24',kind:'cerdas',a:.85,r:(s,p)=>s*.5*(.5+.9*p)},
 oleo:{n:'Óleo',g:'Pintar',ic:'brush',s:30,c:'#d8262f',kind:'cerdas',wet:1,capas:c=>[{c,a:.92},{c:'#ffffff',a:.2,f:.7}],r:(s,p)=>s*.5*(.5+.9*p)},
 acuarela:{n:'Acuarela',g:'Pintar',ic:'brush',s:44,c:'#6fa8dc',mul:1,flat:1,capas:c=>[{c,a:.16,f:1},{c,a:.14,f:.86},{c,a:.12,f:.66}],r:(s,p)=>s*.5*(.35+1.1*p)},
 aero:{n:'Aerógrafo',g:'Pintar',ic:'spray',s:60,c:'#a4508b',kind:'grano',gauss:1,a:.5,den:.35,z:1,r:(s,p)=>s*.5*(.7+.5*p)},
 resaltador:{n:'Resaltador',g:'Resaltar',ic:'high',s:28,c:'#ffd800',a:.5,mul:1,flat:1,r:s=>s*.5},
 resalpastel:{n:'Resaltador pastel',g:'Resaltar',ic:'high',s:24,c:'#f9b4cb',a:.75,mul:1,flat:1,r:(s,p,t,d)=>s*.5*(.35+.65*Math.abs(Math.cos(d-.5)))},
 subraya:{n:'Subrayador punteado',g:'Resaltar',ic:'pen',s:5,c:'#e25b86',kind:'sello',f:'punto',gap:4,r:s=>s*.5},
 neon:{n:'Neón',g:'Especiales',ic:'marker',s:8,c:'#ff3fa4',flat:1,capas:c=>[{c,a:.12,f:3},{c,a:.2,f:2},{c,a:.95,f:1},{c:'#ffffff',a:.75,f:.4}],r:(s,p)=>s*.5*(.85+.3*p)},
 brillo:{n:'Brillantina',g:'Especiales',ic:'marker',s:14,c:'#e8a0c4',kind:'grano',den:1.1,z:1.3,capas:c=>[{c,a:.95,f:1},{c:'#ffffff',a:.9,f:1},{c:'#c79a2b',a:.6,f:1}],r:(s,p)=>s*.5*(.8+.4*p)},
 corazon:{n:'Corazones',g:'Especiales',ic:'marker',s:18,c:'#e25b86',kind:'sello',f:'corazon',gap:2.5,r:(s,p)=>s*.5*(.6+.8*p)},
 estrella:{n:'Estrellas',g:'Especiales',ic:'marker',s:18,c:'#f2b632',kind:'sello',f:'estrella',gap:2.7,r:(s,p)=>s*.5*(.6+.8*p)}
};
const capasDe=(T,c,o)=>(T.capas?T.capas(c):[{c,a:T.a||1}]).map(l=>({f:1,...l,a:l.a*(o??1)}));

// tipos de línea: código guardado → [nombre, figura, separación]
const LINEAS={'':['Continua'],r:['Rayitas'],R:['Rayas largas'],d:['Raya y punto'],p:['Puntos'],o:['Circulitos','aro',2.9],c:['Corazones','corazon',2.6],f:['Flores','flor',2.7],s:['Estrellas','estrella',2.7],h:['Hojitas','hoja',2.2],m:['Mariposas','mariposa',3],l:['Lunas','luna',2.7],g:['Gotas','gota',2.6],k:['Rombos','rombo',2.5],t:['Triángulos','tri',2.6],x:['Equis','equis',2.7],b:['Brillitos','brillo',2.7]};
class Builder{
 constructor(k,size,c,o,seed,e){this.T=TOOLS[k];this.e=e||'';this.fig=!!LINEAS[e]?.[1];if(e==='p')this.T={...this.T,f:'punto',gap:3.4};else if(this.fig)this.T={...this.T,f:LINEAS[e][1],gap:LINEAS[e][2]||2.7,kind:'sello'};this.kind=e==='p'||this.fig?'sello':this.T.kind||'tinta';this.size=size;this.L=capasDe(this.T,c,o).map(l=>({...l,full:new Path2D,chunk:new Path2D}));
  this.n=0;this.seed=seed||1;this.carry=0;this.dist=0;this.dir=0;this.flat=this.T.flat||((o??1)<1&&this.kind==='tinta')||(this.kind==='tinta'&&(this.T.a||1)<1);
  if(this.kind==='cerdas')this.B=Array.from({length:Math.max(8,Math.min(26,Math.round(size*.7)))},(_,i,)=>({q:this.rnd(),f:.02+this.rnd()*.09,h:this.rnd()*TAU,w:.7+this.rnd()*.8}))}
 rnd(){this.seed=(this.seed*48271)%2147483647;return this.seed/2147483647}
 blob(l,a,b){
  const ar=Math.max(.3,a.r*l.f),br=Math.max(.3,b.r*l.f),dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);
  for(const P of[l.full,l.chunk]){P.moveTo(b.x+br,b.y);P.arc(b.x,b.y,br,0,7);P.closePath();
   if(d>.01){const nx=dy/d,ny=-dx/d;P.moveTo(a.x+nx*ar,a.y+ny*ar);P.lineTo(b.x+nx*br,b.y+ny*br);P.lineTo(b.x-nx*br,b.y-ny*br);P.lineTo(a.x-nx*ar,a.y-ny*ar);P.closePath()}}
 }
 grano(l,a,b,p){
  const T=this.T,d=Math.hypot(b.x-a.x,b.y-a.y),R=b.r,cov=Math.max(d,.4)*R*2*(.18+p)*T.den/(T.z*T.z*2.2)*(T.gauss?.5:R>5?.6:1);
  l.k=(l.k||0)+cov;let n=Math.min(500,Math.floor(l.k));l.k-=Math.floor(l.k);
  while(n-->0){const f=this.rnd(),g=this.rnd()*TAU,q=(T.gauss?(this.rnd()+this.rnd()+this.rnd())/3*1.7*this.rnd()**.4:Math.sqrt(this.rnd()))*R,z=T.z*(1+this.rnd()*1.4),
   x=a.x+(b.x-a.x)*f+Math.cos(g)*q-z/2,y=a.y+(b.y-a.y)*f+Math.sin(g)*q-z/2;l.full.rect(x,y,z,z);l.chunk.rect(x,y,z,z)}
 }
 cerdas(l,a,b,p){
  const d=Math.hypot(b.x-a.x,b.y-a.y);if(d<.01)return;const nx=-(b.y-a.y)/d,ny=(b.x-a.x)/d,N=this.B.length;if(l===this.L[0])this.dist+=d;
  this.B.forEach((c,i)=>{if(l.f<1&&i%3)return;if(!this.T.wet&&Math.sin(this.dist*c.f+c.h)*.5+.5>.42+p*.65)return;
   const o=((i+.5)/N*2-1)+(c.q-.5)*.12,w=b.r/N*c.w*(this.T.wet?1.5:1.05)*l.f,u=a.nx??nx,v=a.ny??ny;
   const q=[a.x+u*(a.r*o-w),a.y+v*(a.r*o-w),b.x+nx*(b.r*o-w),b.y+ny*(b.r*o-w),b.x+nx*(b.r*o+w),b.y+ny*(b.r*o+w),a.x+u*(a.r*o+w),a.y+v*(a.r*o+w)];
   for(const P of[l.full,l.chunk]){P.moveTo(q[0],q[1]);P.lineTo(q[2],q[3]);P.lineTo(q[4],q[5]);P.lineTo(q[6],q[7]);P.closePath()}});
  b.nx=nx;b.ny=ny;
 }
 sello(l,a,b){
  l.d=(l.d||0)+Math.hypot(b.x-a.x,b.y-a.y);const R0=this.fig?3.5+b.r*1.5:b.r;if(l.puso&&l.d<R0*this.T.gap)return;l.puso=1;l.d=0;l.nn=(l.nn||0)+1;const{x,y}=b,r=Math.max(.3,R0*l.f),f=this.T.f,poli=(P,q)=>q.forEach(([u,v],i)=>P[i?'lineTo':'moveTo'](x+u*r,y+v*r));
  for(const P of[l.full,l.chunk]){
   if(f==='punto'){P.moveTo(x+r,y);P.arc(x,y,r,0,7)}
   else if(f==='corazon'){P.moveTo(x,y+r);P.bezierCurveTo(x-r*1.7,y-r*.1,x-r*.8,y-r*1.3,x,y-r*.45);P.bezierCurveTo(x+r*.8,y-r*1.3,x+r*1.7,y-r*.1,x,y+r)}
   else if(f==='flor'){for(let i=0;i<5;i++){const g=i*TAU/5-Math.PI/2,u=x+Math.cos(g)*r*.62,v=y+Math.sin(g)*r*.62;P.moveTo(u+r*.4,v);P.arc(u,v,r*.4,0,TAU);P.closePath()}P.moveTo(x+r*.2,y);P.arc(x,y,r*.2,0,TAU,true)}
   else if(f==='aro'){P.moveTo(x+r*.8,y);P.arc(x,y,r*.8,0,TAU);P.closePath();P.moveTo(x+r*.5,y);P.arc(x,y,r*.5,0,TAU,true)}
   else if(f==='hoja'){const g=this.dir+(l.nn%2?-.8:.8),c=Math.cos(g)*r*1.5,s=Math.sin(g)*r*1.5;P.moveTo(x,y);P.quadraticCurveTo(x+c*.5-s*.42,y+s*.5+c*.42,x+c,y+s);P.quadraticCurveTo(x+c*.5+s*.42,y+s*.5-c*.42,x,y)}
   else if(f==='mariposa'){for(const z of[-1,1]){P.moveTo(x,y);P.bezierCurveTo(x+z*r*.3,y-r*1.1,x+z*r*1.3,y-r*1.1,x+z*r*1.05,y-r*.15);P.bezierCurveTo(x+z*r*.9,y+r*.1,x+z*r*.5,y+r*.1,x,y);P.bezierCurveTo(x+z*r*.6,y+r*.1,x+z*r*1.05,y+r*.5,x+z*r*.6,y+r*.85);P.bezierCurveTo(x+z*r*.25,y+r*.95,x+z*r*.1,y+r*.4,x,y);P.closePath()}}
   else if(f==='luna'){P.moveTo(x+r*.35,y-r*.9);P.bezierCurveTo(x-r*1.35,y-r*.85,x-r*1.35,y+r*.85,x+r*.35,y+r*.9);P.bezierCurveTo(x-r*.45,y+r*.45,x-r*.45,y-r*.45,x+r*.35,y-r*.9)}
   else if(f==='gota'){P.moveTo(x,y-r);P.bezierCurveTo(x+r*.35,y-r*.3,x+r*.75,y,x+r*.7,y+r*.35);P.bezierCurveTo(x+r*.65,y+r*1.15,x-r*.65,y+r*1.15,x-r*.7,y+r*.35);P.bezierCurveTo(x-r*.75,y,x-r*.35,y-r*.3,x,y-r)}
   else if(f==='rombo')poli(P,[[0,-1],[.72,0],[0,1],[-.72,0]]);else if(f==='tri')poli(P,[[0,-.9],[.9,.7],[-.9,.7]]);
   else if(f==='equis')poli(P,[[-.85,-.55],[-.55,-.85],[0,-.3],[.55,-.85],[.85,-.55],[.3,0],[.85,.55],[.55,.85],[0,.3],[-.55,.85],[-.85,.55],[-.3,0]]);
   else if(f==='brillo'){const h=r*1.15,w=r*.85;P.moveTo(x,y-h);P.quadraticCurveTo(x+r*.12,y-r*.12,x+w,y);P.quadraticCurveTo(x+r*.12,y+r*.12,x,y+h);P.quadraticCurveTo(x-r*.12,y+r*.12,x-w,y);P.quadraticCurveTo(x-r*.12,y-r*.12,x,y-h)}
   else for(let i=0;i<=10;i++){const g=i*Math.PI/5-Math.PI/2,q=i%2?r*.45:r;P[i?'lineTo':'moveTo'](x+Math.cos(g)*q,y+Math.sin(g)*q)}
   P.closePath()}
 }
 emit(x,y,p,t){let r=Math.max(.35,this.T.r(this.size,p,t,this.dir));const a=this.last;if(a)r=a.r+(r-a.r)*.4;const b={x,y,r};
  if(this.e==='r'||this.e==='R'||this.e==='d'){const p=6+r*5.5,L=this.e==='R'?p*2.2:p,h=p*.75+(this.e==='d'?p*.75+r:0);this.dd=(this.dd||0)+(a?Math.hypot(x-a.x,y-a.y):0);const q=this.dd%(L+h);if(q>L&&!(this.e==='d'&&q>L+p*.75&&q<L+p*.75+r*.7)){this.last=b;return}}
  for(const l of this.L)this.kind==='tinta'?this.blob(l,a||b,b):this[this.kind](l,a||b,b,p);this.last=b}
 add(q){this.n++;const o=this.p1;if(!o){this.p1=this.mid=q;if(this.kind==='tinta')this.emit(...q);else this.last={x:q[0],y:q[1],r:Math.max(.35,this.T.r(this.size,q[2],q[3],0))};return}
  if(Math.hypot(q[0]-o[0],q[1]-o[1])>.2)this.dir=Math.atan2(q[1]-o[1],q[0]-o[0]);
  const m=q.map((v,i)=>(v+o[i])/2);this.curve(this.mid,o,m);this.mid=m;this.p1=q}
 curve(a,c,b){const l=Math.hypot(c[0]-a[0],c[1]-a[1])+Math.hypot(b[0]-c[0],b[1]-c[1]),n=Math.min(this.e?500:40,Math.max(1,Math.ceil(l/Math.max(1,this.last.r*.6))));
  for(let i=1;i<=n;i++){const t=i/n,u=1-t;this.emit(...a.map((v,j)=>u*u*v+2*u*t*c[j]+t*t*b[j]))}}
 end(){if(this.n>1||this.kind!=='tinta')this.emit(...this.p1);return this}
 paint(g,parte){for(const l of this.L){g.fillStyle=l.c;g.globalAlpha=l.a;g.fill(l[parte])}g.globalAlpha=1;for(const l of this.L)l.chunk=new Path2D}
 punta(more){const T={full:new Path2D,chunk:new Path2D,f:1};let a=this.last;const b=[a.x,a.y,a.x,a.y,a.r];
  for(const q of[this.p1,...more]){const c={x:q[0],y:q[1],r:a.r};this.blob(T,a,c);a=c;b[0]=Math.min(b[0],c.x);b[1]=Math.min(b[1],c.y);b[2]=Math.max(b[2],c.x);b[3]=Math.max(b[3],c.y)}return{P:T.full,b}}
}

// ---------- objetos de la hoja ----------
const FONTS={Nunito:'Redonda',Quicksand:'Suave',Comfortaa:'Burbuja',Poppins:'Moderna',Lora:'De libro','Playfair Display':'Elegante','Patrick Hand':'Manuscrita',Caveat:'Cursiva rápida','Dancing Script':'Cursiva linda',Pacifico:'Pincel','Indie Flower':'Cuaderno',Gaegu:'Coreana tierna','Shadows Into Light':'Diario','Amatic SC':'Delgada alta',Fredoka:'Gordita','Baloo 2':'Globo','Architects Daughter':'Arquitecto','Permanent Marker':'Marcador','Special Elite':'Máquina de escribir',Satisfy:'Firma',Schoolbell:'De colegio','Gochi Hand':'Traviesa',Kalam:'Letra suelta',Handlee:'Letra clara','Coming Soon':'Infantil',Delius:'Historieta',Itim:'Dulce',Mali:'Tierna',Sniglet:'Bombón',Cookie:'Repostera',Sacramento:'Firma fina','Great Vibes':'Invitación'};
const IMGS=new Map;
const medir=document.createElement('canvas').getContext('2d');
const fuente=o=>`${o.f==='Nunito'?600:400} ${o.s}px "${o.f}",system-ui,sans-serif`;
function renglones(o){medir.font=fuente(o);const out=[];for(const par of o.t.split('\n')){let l='';for(const w of par.split(' ')){const n=l?l+' '+w:w;if(l&&medir.measureText(n).width>o.w){out.push(l);l=w}else l=n}out.push(l)}return out}
// alto del renglón: el normal, o el de la plantilla cuando el texto se acomodó a ella (o.lh)
const altoR=o=>o.lh||o.s*1.3;
// tramos de otro color o grosor dentro de un texto: o.tn=[[desde,hasta,color,grosor],...]; o.gr = grosor de todo
function renglonesP(o){const L=renglones(o),out=[];let i=0,k=0;for(const par of o.t.split('\n')){let fin=i+par.length;do{const l=L[k++]??'';out.push({l,i});i+=l.length+1}while(i<=fin&&k<L.length&&par.length);i=fin+1}return out}
function tramos(o,l,i){const f=i+l.length,out=[];let p=i;for(const[a,b,c,z]of o.tn||[]){const x=Math.max(a,p),y=Math.min(b,f);if(x>=y)continue;if(x>p)out.push([p,x,o.c,o.gr]);out.push([x,y,c||o.c,z??o.gr]);p=y}if(p<f)out.push([p,f,o.c,o.gr]);return out.map(([a,b,c,z])=>[a-i,b-i,c,z])}
function ponTramo(o,a,b,c,z){const T=[],vie=(o.tn||[]).filter(t=>t[1]>t[0]);let p=a;const mete=(x,y,k,q)=>{if(x>=y)return;const u=T.at(-1);u&&u[1]===x&&u[2]===k&&u[3]===q?u[1]=y:T.push([x,y,k,q])};for(const t of vie)if(t[0]<a)mete(t[0],Math.min(t[1],a),t[2],t[3]);
 for(const t of vie){const x=Math.max(t[0],a),y=Math.min(t[1],b);if(x>=y)continue;mete(p,x,c??null,z??null);mete(x,y,c??t[2],z??t[3]);p=y}mete(p,b,c??null,z??null);for(const t of vie)if(t[1]>b)mete(Math.max(t[0],b),t[1],t[2],t[3]);
 const{B,box,tn,...n}=o,u=T.length===1&&T[0];if(u&&!o.t.slice(0,u[0]).trim()&&!o.t.slice(u[1]).trim()){if(u[2])n.c=u[2];if(u[3]!=null)n.gr=u[3]}else n.tn=T;return mk(n)}
// al corregir el texto, cada tramo se queda con sus palabras
function muda(tn,a,b){if(!tn)return;let p=0,q=0;const m=Math.min(a.length,b.length);while(p<m&&a[p]===b[p])p++;while(q<m-p&&a[a.length-1-q]===b[b.length-1-q])q++;const d=b.length-a.length,f=x=>x<=p?x:x>=a.length-q?x+d:p,ini=x=>x>=a.length-q&&x>=p?x+d:f(x),r=tn.map(t=>[ini(t[0]),f(t[1]),t[2],t[3]]).filter(t=>t[1]>t[0]);return r.length?r:undefined}
function pintaTexto(g,o){g.font=fuente(o);g.textBaseline='middle';g.lineJoin='round';const h=altoR(o),pon=(t,x,y,c,z)=>{g.fillStyle=c;g.fillText(t,x,y);if(z>0){g.strokeStyle=c;g.lineWidth=o.s*z*.012;g.strokeText(t,x,y)}};
 if(!o.tn)renglones(o).forEach((l,i)=>pon(l,o.x,o.y+(i+.5)*h,o.c,o.gr));else renglonesP(o).forEach(({l,i},j)=>{for(const[a,b,c,z]of tramos(o,l,i))pon(l.slice(a,b),o.x+g.measureText(l.slice(0,a)).width,o.y+(j+.5)*h,c,z)});g.textBaseline='alphabetic'}
// medidas de una letra: alto de la l, de la Á, de la g, y lo que baja la línea base desde el centro
const letraM=f=>{medir.font=fuente({f,s:100});const d=t=>medir.measureText(t),m=medir.textBaseline;const l=d('l').actualBoundingBoxAscent,A=d('Áb').actualBoundingBoxAscent,g=d('gpq').actualBoundingBoxDescent;medir.textBaseline='middle';const b=d('H').actualBoundingBoxDescent;medir.textBaseline=m;return{l:l/100||.7,A:A/100||.8,g:g/100||.2,b:b/100}};
// acomoda un texto a los renglones o cuadros: Y1 = donde apoya el primer renglón, hl = alto de la letra, sep = distancia entre renglones
const RENG={rayas:[114,38],cornell:[152,38],cuadros:[24,24],puntos:[24,24],caligrafia:[140,64,40],tareas:[166,52,40]};
function alRenglon(o,tpl,Y1,hl,sep){const R=RENG[tpl];if(!R)return null;const[y0,p,al=p]=R,k=clamp2(1,4,Math.floor(hl/al+.35)),n=Math.max(k,sep?Math.round(sep/p):k),M=letraM(o.f),z=al+(k-1)*p,s=Math.min(.74*z/M.l,1.1*z/(M.A+M.g)),lh=n*p,base=y0+Math.max(0,Math.round((Y1-y0)/p))*p-Math.max(1.5,z*.06);return{s,lh,y:base-M.b*s-lh/2}}
const clamp2=(a,b,x)=>Math.max(a,Math.min(b,x));
function caja(o){
 if(o.k==='img'||o.k==='med'||o.k==='graf')return o.box=[o.x,o.y,o.x+o.w,o.y+o.h];
 if(o.k==='stk'){const c=Math.abs(Math.cos(o.a||0)),s=Math.abs(Math.sin(o.a||0)),w=(o.w*c+o.h*s)/2,h=(o.w*s+o.h*c)/2,x=o.x+o.w/2,y=o.y+o.h/2;return o.box=[x-w,y-h,x+w,y+h]}
 if(o.k==='vin')return o.box=[o.x,o.y,o.x+o.w,o.y+o.w];if(o.k==='tabla')return Tabla.caja(o);
 if(o.k==='texto'){const r=renglones(o);return o.box=[o.x,o.y,o.x+Math.max(20,...r.map(l=>medir.measureText(l).width)),o.y+r.length*altoR(o)]}
 let a=1e9,b=1e9,d=-1e9,e=-1e9;for(const p of o.pts){a=Math.min(a,p[0]);b=Math.min(b,p[1]);d=Math.max(d,p[0]);e=Math.max(e,p[1])}return o.box=[a,b,d,e]}
const mk=o=>{caja(o);return o};
// x: g = es una figura, fi/fa = relleno y su opacidad, z = capa escogida con Posición
const extraDe=o=>{const x={};for(const k of['g','fi','fa','z'])if(o?.[k]!=null&&o[k]!=='')x[k]=o[k];return x};
const trazo=(k,c,s,o,pts,e,x)=>mk({k,c,s,o,pts,e:e||'',...extraDe(x)});
// capas: 0 fotos, stickers y tablas; 1 lo escrito; 2 cintas
const capaNat=o=>o.k==='img'||o.k==='med'||o.k==='stk'||o.k==='tabla'||o.k==='graf'?0:o.k==='cinta'?2:1,capaDe=o=>o.k!=='cinta'&&(o.z===0||o.z===1)?o.z:capaNat(o);
const built=o=>{if(!o.B){const b=new Builder(o.k,o.s,o.c,o.o,1+Math.abs(Math.round(o.pts[0][0]*977+o.pts[0][1]*31)),o.e);o.pts.forEach(p=>b.add(p));o.B=b.end()}return o.B};
function dibuja(g,o){
 if(o.k==='med')return tarjeta(g,o);if(o.k==='stk')return Stk.pinta(g,o);if(o.k==='vin')return Vin.pinta(g,o);if(o.k==='tabla')return Tabla.pinta(g,o);if(o.k==='graf')return Graf.pinta(g,o);
 if(o.k==='img'){const i=IMGS.get(o.id);if(i)g.drawImage(i,o.x,o.y,o.w,o.h);else{g.fillStyle='#fdebf1';g.fillRect(o.x,o.y,o.w,o.h);g.strokeStyle='#f2b5c8';g.strokeRect(o.x,o.y,o.w,o.h)}return}
 if(o.k==='texto')return pintaTexto(g,o);
 if(o.k==='cinta')return cinta(g,o);
 if(o.fi){g.save();g.globalAlpha=o.fa??1;g.fillStyle=o.fi;g.beginPath();for(const p of o.pts)g.lineTo(p[0],p[1]);g.closePath();g.fill();g.restore()}
 g.globalCompositeOperation=TOOLS[o.k].mul?'multiply':'source-over';built(o).paint(g,'full');g.globalCompositeOperation='source-over'}
const ICO={audio:'M9 18V6l10-2v12M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M19 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0',video:'M8 5l11 7-11 7z',pdf:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5'};
function tarjeta(g,o){const{x,y,w,h}=o,i=o.p&&IMGS.get(o.p),z=o.t==='audio'?h/84:o.t==='pdf'?w/200:w/440,pie=o.t==='pdf'&&i?64*z:0;g.save();g.beginPath();g.roundRect(x,y,w,h,14*z);g.fillStyle='#fff0f5';g.fill();
 const corta=(t,m)=>{if(g.measureText(t).width<=m)return t;while(t&&g.measureText(t+'…').width>m)t=t.slice(0,-1);return t+'…'},icono=(cx,cy,r)=>{g.fillStyle='#e77fa3';g.beginPath();g.arc(cx,cy,r,0,7);g.fill();g.save();g.translate(cx-r*.6,cy-r*.6);g.scale(r/20,r/20);g.strokeStyle='#fff';g.lineWidth=2.2;g.lineJoin=g.lineCap='round';g.stroke(new Path2D(ICO[o.t]));g.restore()};
 g.textBaseline='middle';const F=(p,q)=>g.font=`${p} ${q*z}px Nunito,system-ui,sans-serif`;
 if(i){g.save();g.clip();g.drawImage(i,x,y,w,h-pie);g.restore();if(o.t==='video'){icono(x+w/2,y+h/2,34*z);F(700,17);const t=o.d||'video',a=g.measureText(t).width;g.fillStyle='#4a1a2ecc';g.beginPath();g.roundRect(x+w-a-26*z,y+h-36*z,a+16*z,26*z,8*z);g.fill();g.fillStyle='#fff';g.fillText(t,x+w-a-18*z,y+h-22*z)}
  else{g.fillStyle='#fff0f5';g.beginPath();g.roundRect(x,y+h-pie,w,pie,[0,0,14*z,14*z]);g.fill();g.fillStyle='#6b2340';F(700,16);g.fillText(corta(o.n,w-20*z),x+10*z,y+h-pie+21*z);g.fillStyle='#97506b';F(600,14);g.fillText('PDF, '+o.d,x+10*z,y+h-pie+44*z)}}
 else{const r=Math.min(28*z,h*.36);icono(x+14*z+r,y+h/2,r);g.fillStyle='#6b2340';F(700,19);g.fillText(corta(o.n,w-r*2-42*z),x+r*2+28*z,y+h/2-13*z);g.fillStyle='#97506b';F(600,16);g.fillText([{audio:'Audio',video:'Video',pdf:'PDF'}[o.t],o.d].filter(Boolean).join(', '),x+r*2+28*z,y+h/2+14*z)}
 g.beginPath();g.roundRect(x,y,w,h,14*z);g.strokeStyle='#f2a5bf';g.lineWidth=2*z;g.stroke();g.restore()}
// cinta para tapar: o.p diseño, o.fo borde, o.a opacidad, o.off destapada
const CPAT={liso:'Lisa',rayas:'Rayas',puntos:'Puntos',cuadros:'Cuadros',corazones:'Corazones',flores:'Flores',estrellas:'Estrellas',ondas:'Olas',moños:'Moñitos'},CFORMA={zig:'Dentada',recta:'Recta',redonda:'Redonda',onda:'Nube',rasgada:'Rasgada',lados:'Recta, lados rasgados',bande:'Banderín'},CMEZ={mitad:'Una arriba y otra abajo',lados:'Mitad y mitad',franja:'Franja en el centro',bloques:'Por cuadros',diag:'En diagonal',degra:'Se van mezclando'};
const claro=c=>{const[r,g,b]=[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));return r*.3+g*.59+b*.11>226};
function bordeCinta(g,o,L,h){const s=o.s,f=o.fo||'zig';g.beginPath();
 if(f==='recta')return g.rect(0,-h,L,s);if(f==='redonda')return g.roundRect(-h*.35,-h,L+h*.7,s,Math.min(h,26));
 if(f==='onda'){const n=Math.max(1,Math.round(L/Math.max(16,Math.min(34,s*.7)))),z=L/n,m=Math.max(1,Math.round(s/z)),w=s/m;g.moveTo(0,-h);for(let i=0;i<n;i++)g.quadraticCurveTo((i+.5)*z,-h-z*.45,(i+1)*z,-h);for(let i=0;i<m;i++)g.quadraticCurveTo(L+w*.45,-h+(i+.5)*w,L,-h+(i+1)*w);for(let i=n;i>0;i--)g.quadraticCurveTo((i-.5)*z,h+z*.45,(i-1)*z,h);for(let i=m;i>0;i--)g.quadraticCurveTo(-w*.45,-h+(i-.5)*w,0,-h+(i-1)*w);return g.closePath()}
 if(f==='bande'){const q=Math.min(h*.75,L*.2);g.moveTo(0,-h);g.lineTo(L,-h);g.lineTo(L-q,0);g.lineTo(L,h);g.lineTo(0,h);g.lineTo(q,0);return g.closePath()}
 if(f==='lados'){let q=1+Math.round(Math.abs(L*7+s));const r=()=>(q=q*48271%2147483647)/2147483647-.5,n=Math.max(5,Math.round(s/6));g.moveTo(0,-h);g.lineTo(L,-h);for(let i=1;i<n;i++)g.lineTo(L-3+r()*9,-h+i/n*s);g.lineTo(L,h);g.lineTo(0,h);for(let i=n-1;i>0;i--)g.lineTo(3+r()*9,-h+i/n*s);return g.closePath()}
 if(f==='rasgada'){let q=1+Math.round(Math.abs(L*7+s));const r=()=>(q=q*48271%2147483647)/2147483647-.5,n=Math.max(2,Math.round(L/9));g.moveTo(0,-h);for(let i=1;i<=n;i++)g.lineTo(i/n*L,-h+r()*5);for(let i=1;i<6;i++)g.lineTo(L+r()*10,-h+i/6*s);for(let i=n;i>=0;i--)g.lineTo(i/n*L,h+r()*5);for(let i=5;i>0;i--)g.lineTo(r()*10,-h+i/6*s);return g.closePath()}
 const n=Math.max(3,Math.round(s/6)),z=s/n;g.moveTo(0,-h);g.lineTo(L,-h);for(let i=0;i<n;i++){g.lineTo(L-3,-h+(i+.5)*z);g.lineTo(L,-h+(i+1)*z)}g.lineTo(0,h);for(let i=n;i>0;i--){g.lineTo(3,-h+(i-.5)*z);g.lineTo(0,-h+(i-1)*z)}g.closePath()}
// segundo color de la cinta: o.c2, y o.m dice cómo se reparten
function otroTono(g,o,L,h){const s=o.s,m=CMEZ[o.m]?o.m:'mitad',X=-s,A=L+2*s,Y=-h-s*.5,B=s*2;g.save();g.fillStyle=o.c2;
 if(m==='mitad')g.fillRect(X,0,A,B);else if(m==='lados')g.fillRect(L/2,Y,A,B);else if(m==='franja')g.fillRect(X,-s*.17,A,s*.34);
 else if(m==='bloques'){const n=Math.max(2,Math.round(L/s/2)*2),z=L/n;for(let i=1;i<n;i+=2)g.fillRect(i*z,Y,i===n-1?A:z,B)}
 else if(m==='diag'){const z=s*.7;g.beginPath();for(let x=-s*2;x<L+s*2;x+=z*2){g.moveTo(x,h+2);g.lineTo(x+z,h+2);g.lineTo(x+z+s,-h-2);g.lineTo(x+s,-h-2);g.closePath()}g.fill()}
 else{const d=g.createLinearGradient(L*.1,0,L*.9,0);d.addColorStop(0,o.c2+'00');d.addColorStop(1,o.c2);g.fillStyle=d;g.fillRect(X,Y,A,B)}g.restore()}
function cinta(g,o){
 const[a,b]=o.pts,L=Math.max(4,Math.hypot(b[0]-a[0],b[1]-a[1])),h=o.s/2;g.save();g.translate(a[0],a[1]);g.rotate(Math.atan2(b[1]-a[1],b[0]-a[0]));bordeCinta(g,o,L,h);
 if(o.off){g.globalAlpha=.16;g.fillStyle=o.c;g.fill();g.globalAlpha=.8;g.setLineDash([7,5]);g.lineWidth=1.5;g.strokeStyle=claro(o.c)?'#b9aab0':o.c;g.stroke()}
 else{g.globalAlpha=o.a??1;g.fillStyle=o.c;g.fill();const cl=claro(o.c);if(cl){g.strokeStyle='#00000026';g.lineWidth=1.2;g.stroke()}g.clip();if(o.c2)otroTono(g,o,L,h);g.fillStyle=g.strokeStyle=cl?'#d58aa455':'#ffffff90';
  if(o.p==='rayas'){g.lineWidth=6;g.beginPath();for(let x=-o.s-20;x<L+o.s;x+=18){g.moveTo(x,h);g.lineTo(x+o.s,-h)}g.stroke()}
  else if(o.p==='cuadros'){for(let x=-16;x<L+16;x+=16)g.fillRect(x,-h-9,8,o.s+18);for(let y=-h-8;y<h+9;y+=16)g.fillRect(-16,y,L+32,8)}
  else if(o.p==='ondas'){g.lineWidth=3;g.beginPath();for(let y=-h+4;y<h+8;y+=12){g.moveTo(-20,y);for(let x=-20;x<L+20;x+=20){g.quadraticCurveTo(x+5,y-7,x+10,y);g.quadraticCurveTo(x+15,y+7,x+20,y)}}g.stroke()}
  else if(o.p&&o.p!=='liso'){const pt=o.p==='puntos',P=pt?12:24;g.beginPath();for(let x=P/2,i=0;x<L+P;x+=P,i++)for(let y=-h+(i%2?P*.5:P);y<h+P*.5;y+=P)(pt?(x,y)=>{g.moveTo(x+2.8,y);g.arc(x,y,2.8,0,7)}:
    o.p==='corazones'?(x,y)=>{g.moveTo(x,y+7);g.bezierCurveTo(x-12,y-1,x-5,y-9,x,y-3);g.bezierCurveTo(x+5,y-9,x+12,y-1,x,y+7)}:
    o.p==='estrellas'?(x,y)=>{for(let k=0;k<=10;k++){const t=k*Math.PI/5-Math.PI/2,r=k%2?3.4:7.5;g[k?'lineTo':'moveTo'](x+Math.cos(t)*r,y+Math.sin(t)*r)}}:
    o.p==='flores'?(x,y)=>{for(let k=0;k<5;k++){const t=k*TAU/5,u=x+Math.cos(t)*4.6,w=y+Math.sin(t)*4.6;g.moveTo(u+3.2,w);g.arc(u,w,3.2,0,7)}}:
    (x,y)=>{g.moveTo(x,y);g.bezierCurveTo(x-4,y-7,x-11,y-6,x-10,y);g.bezierCurveTo(x-11,y+6,x-4,y+7,x,y);g.bezierCurveTo(x+4,y-7,x+11,y-6,x+10,y);g.bezierCurveTo(x+11,y+6,x+4,y+7,x,y)})(x,y);g.fill()}}
 g.restore()}
// renglones (o palabras) escritos en la hoja, para taparlos todos de una vez
// pedidos cortos: en la aplicación instalada van al modelo más rápido
const LIGERO={charla:window.APARTE?{rapido:'charla',carrera:1300}:{effort:'low'},rapido:window.APARTE?{rapido:true,carrera:1000}:{effort:'low'},letra:window.APARTE?{rapido:true,carrera:1000}:{effort:'low'},medio:window.APARTE?{limite:10000,carrera:2500}:{},lee:window.APARTE?{limite:12000,nitida:true}:{},lee2:window.APARTE?{nitida:true,rapido:true,carrera:2500}:{}};
function pedazos(l,pal){const out=[],H1=[];for(const o of l){
  if(o.k==='tabla'){o.t.forEach((f,r)=>f.forEach((t,c)=>{const[x,y]=Tabla.zona(o,r,c);Tabla.lin(o,r,c).forEach((q,i)=>{medir.font=fuente(o);const mete=(t,X)=>{if(t.trim())out.push(Object.assign([X,y+5+(i+.5)*o.s*1.3,medir.measureText(t.trimEnd()).width,o.s*1.15],{os:[o]}))};if(!pal)mete(q,x+8);else for(const m of q.matchAll(/\S+/g))mete(m[0],x+8+medir.measureText(q.slice(0,m.index)).width)})}));continue}
  if(o.k==='texto')renglones(o).forEach((r,i)=>{const y=o.y+(i+.5)*altoR(o);medir.font=fuente(o);const mete=(t,x)=>{if(t.trim())out.push(Object.assign([x,y,medir.measureText(t.trimEnd()).width,o.s*1.22],{os:[o]}))};if(!pal)mete(r,o.x);else for(const m of r.matchAll(/\S+/g))mete(m[0],o.x+medir.measureText(r.slice(0,m.index)).width)});
  else if(TOOLS[o.k]&&!TOOLS[o.k].mul&&!o.fi&&!o.g&&o.box[3]-o.box[1]<170&&!(o.box[2]-o.box[0]>420&&o.box[3]-o.box[1]<14))H1.push(Object.assign([...o.box],{os:[o]}))}
 if(H1.length){const al=H1.map(b=>b[3]-b[1]).filter(x=>x>7).sort((a,b)=>a-b),hm=Math.max(16,Math.min(90,al[al.length>>1]||20)),R=[];
  for(const b of[...H1].sort((a,b)=>(b[3]-b[1])-(a[3]-a[1]))){const cy=(b[1]+b[3])/2,r=R.filter(r=>Math.abs(r.cy-cy)<Math.max(hm*.85,16)).sort((p,q)=>Math.abs(p.cy-cy)-Math.abs(q.cy-cy))[0];if(r){r.l.push(b);if(b[3]-b[1]>hm*.5){r.cy=(r.cy*r.n+cy)/(r.n+1);r.n++}}else R.push({cy,n:1,l:[b]})}
  for(const r of R){let g=null;const fin=()=>g&&out.push(Object.assign([g[0]-3,(g[1]+g[3])/2,g[2]-g[0]+6,Math.max(18,g[3]-g[1]+10)],{os:g.os}));for(const b of r.l.sort((a,b)=>a[0]-b[0])){if(g&&b[0]-g[2]<(pal?hm*.55:hm*4))g=Object.assign([g[0],Math.min(g[1],b[1]),Math.max(g[2],b[2]),Math.max(g[3],b[3])],{os:[...g.os,...b.os]});else{fin();g=Object.assign([...b],{os:b.os})}}fin()}}
 return out}
const mover=(o,dx,dy,z=1,cx=0,cy=0)=>{const X=x=>cx+(x-cx)*z+dx,Y=y=>cy+(y-cy)*z+dy,{B,box,...n}=o;
 if(o.k==='img'||o.k==='med'||o.k==='stk'||o.k==='graf')Object.assign(n,{x:X(o.x),y:Y(o.y),w:o.w*z,h:o.h*z});else if(o.k==='vin')Object.assign(n,{x:X(o.x),y:Y(o.y),w:o.w*z});else if(o.k==='tabla')Object.assign(n,{x:X(o.x),y:Y(o.y),s:o.s*z,cs:o.cs.map(a=>a*z),rs:o.rs.map(a=>a*z)});else if(o.k==='texto')Object.assign(n,{x:X(o.x),y:Y(o.y),w:o.w*z,s:o.s*z,...(o.lh?{lh:o.lh*z}:{})});else{n.pts=o.pts.map(p=>[X(p[0]),Y(p[1]),p[2],p[3]]);n.s=o.s*z}return mk(n)};
const compacta=l=>l.map(o=>!TOOLS[o.k]?(({B,box,...n})=>n)(o):[o.k,o.c,o.s,o.o??1,o.pts.flatMap(p=>[+p[0].toFixed(1),+p[1].toFixed(1),+p[2].toFixed(2),+p[3].toFixed(2)]),...(Object.keys(extraDe(o)).length?[o.e||'',extraDe(o)]:o.e?[o.e]:[])]);
const expande=l=>(Array.isArray(l)?l:[]).flatMap(a=>{try{if(!Array.isArray(a))return[mk({...a})];if(!TOOLS[a[0]])return[];const p=[];for(let i=0;i+3<a[4].length;i+=4)p.push(a[4].slice(i,i+4));return p.length?[trazo(a[0],a[1],a[2],a[3],p,a[5],a[6])]:[]}catch{return[]}});

// ---------- plantillas ----------
const TPL={blanca:'En blanco',rayas:'Rayada',cuadros:'Cuadriculada',puntos:'Punteada',cornell:'Cornell',caligrafia:'Caligrafía',musica:'Pentagrama',iso:'Isométrica',semana:'Semana',tareas:'Lista de tareas',guia:'Con ejercicios'};
const PASO={rayas:38,cuadros:24,puntos:24,cornell:38,caligrafia:64};
function papel(g,t,color,img){
 g.fillStyle=color||'#fff';g.fillRect(0,0,W,H);if(img){if(img.fijo)g.drawImage(img,0,0,1000,1000*img.height/img.width);else{const z=Math.min(W/img.width,H/img.height),a=img.width*z,b=img.height*z,ll=Math.abs(a/W-1)<.03&&Math.abs(b/H-1)<.03;ll?g.drawImage(img,0,0,W,H):g.drawImage(img,(W-a)/2,(H-b)/2,a,b)}return}
 const ln='#c5dbe8',pk='#f3a9c0';g.strokeStyle=ln;g.lineWidth=1;g.beginPath();
 const h=(y,a=0,b=W)=>{g.moveTo(a,y);g.lineTo(b,y)},v=(x,a=0,b=H)=>{g.moveTo(x,a);g.lineTo(x,b)},go=(c=ln,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke();g.beginPath()},tx=(s,x,y,z=20)=>{g.fillStyle='#8d4a63';g.font=`700 ${z}px Nunito,system-ui,sans-serif`;g.fillText(s,x,y)},bx=(x,y,w,q)=>{g.beginPath();g.roundRect(x,y,w,q,12)};
 if(t==='rayas'){for(let y=114;y<H-30;y+=38)h(y);go();v(100);go(pk)}
 else if(t==='cuadros'){for(let y=24;y<H;y+=24)h(y);for(let x=20;x<W;x+=24)v(x);go()}
 else if(t==='puntos'){g.fillStyle='#a9c0cc';for(let y=24;y<H;y+=24)for(let x=20;x<W;x+=24)g.fillRect(x-1,y-1,2,2)}
 else if(t==='cornell'){const f=H-274;for(let y=152;y<f-10;y+=38)h(y,290,W-40);go();h(114);h(f);v(270,114,f);go(pk,2);tx('Tema',40,70);tx('Ideas clave',40,150);tx('Resumen',40,f+40)}
 else if(t==='caligrafia'){for(let y=100;y<H-60;y+=64){h(y,40,W-40);h(y+40,40,W-40)}go();g.setLineDash([6,6]);for(let y=120;y<H-60;y+=64)h(y,40,W-40);go(pk);g.setLineDash([])}
 else if(t==='musica'){for(let y=90;y<H-90;y+=130)for(let i=0;i<5;i++)h(y+i*14,50,W-50);go('#8aa0ab')}
 else if(t==='iso'){const k=Math.tan(Math.PI/6);for(let y=-W*k;y<H+W*k;y+=28){g.moveTo(0,y);g.lineTo(W,y+W*k);g.moveTo(0,y);g.lineTo(W,y-W*k)}for(let x=0;x<W;x+=14/k)v(x);go()}
 else if(t==='semana'){['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo','Notas'].forEach((d,i)=>{const an=(W-60)/2,al=(H-134)/4,x=40+i%2*an,y=110+(i>>1)*al;bx(x,y,an-20,al-20);go(pk,2);tx(d,x+18,y+34)});tx('Semana del',40,74,26)}
 else if(t==='tareas'){tx('Pendientes',60,86,32);for(let y=120;y<H-60;y+=52){bx(60,y+10,28,28);go(pk,2);h(y+46,110,W-60);go()}}
 else if(t==='guia'){for(const y of[115,170,225,318,346,374])h(y,50,950);go();tx('Escribe una frase con tu letra normal, apoyando la mano',50,58);tx('Letra pequeña, como en clase',50,282);tx('Sigue la línea apretando cada vez más',50,434);g.beginPath();g.moveTo(60,490);g.lineTo(940,462);g.lineTo(940,518);g.closePath();go();tx('Espirales y zigzag, bien rápido',50,590);bx(50,606,430,250);go();tx('Sombrea con el lápiz acostado',520,590);bx(520,606,430,250);go();tx('Resalta estas palabras',50,916);g.fillStyle='#22343b';g.font='400 34px Nunito,system-ui,sans-serif';g.fillText('La letra debe seguir leyéndose debajo del color',50,966);tx('Tu firma y un dibujo libre',50,1034);bx(50,1050,900,320);go()}
}
function hojaCompleta(g,lista,meta,img,destapa){papel(g,meta.tpl,meta.pc,img);g.save();g.beginPath();g.rect(0,0,W,H);g.clip();for(const c of[0,1,2])for(const o of lista)if(capaDe(o)===c)dibuja(g,destapa&&c===2?{...o,off:true}:o);g.restore()}
// toBlob espera a que el navegador esté desocupado y, con animaciones en pantalla, puede tardar mucho: se hace de una vez.
HTMLCanvasElement.prototype.toBlob=function(f,t='image/png',q){const[a,b]=this.toDataURL(t,q).split(','),s=atob(b||''),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const r=u.length?new Blob([u],{type:a.slice(5,a.indexOf(';'))}):null;setTimeout(()=>f(r))};
