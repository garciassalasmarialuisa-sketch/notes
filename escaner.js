// Escáner: busca las cuatro esquinas de la hoja, la endereza y le limpia las sombras.
const Escaner=(()=>{
 const lz=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c},dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const area=P=>{let s=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];s+=p[0]*q[1]-q[0]*p[1]});return s/2};
 const ordena=P=>{const c=[P.reduce((a,p)=>a+p[0],0)/4,P.reduce((a,p)=>a+p[1],0)/4],Q=[...P].sort((a,b)=>Math.atan2(a[1]-c[1],a[0]-c[0])-Math.atan2(b[1]-c[1],b[0]-c[0]));let k=0;Q.forEach((p,i)=>{if(p[0]+p[1]<Q[k][0]+Q[k][1])k=i});return[0,1,2,3].map(i=>Q[(k+i)%4])};
 function casco(P){P.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const m=L=>{const h=[];for(const p of L){while(h.length>1&&(h.at(-1)[0]-h.at(-2)[0])*(p[1]-h.at(-2)[1])-(h.at(-1)[1]-h.at(-2)[1])*(p[0]-h.at(-2)[0])<=0)h.pop();h.push(p)}h.pop();return h};return[...m(P),...m([...P].reverse())]}
 // el cuadrilátero más grande que cabe en el contorno
 function cuatro(H){while(H.length>26){let k=0,m=1e9;H.forEach((p,i)=>{const a=Math.abs(area([H.at(i-1),p,H[(i+1)%H.length]]));if(a<m){m=a;k=i}});H.splice(k,1)}let b=null,ba=0;const n=H.length;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++)for(let l=k+1;l<n;l++){const Q=[H[i],H[j],H[k],H[l]],a=Math.abs(area(Q));if(a>ba){ba=a;b=Q}}return b&&{q:b,a:ba}}
 // esquinas en medidas de la foto, o null si no se ve una hoja clara
 function busca(src){const z=Math.min(1,480/Math.max(src.width,src.height)),c=lz(src.width*z,src.height*z),g=c.getContext('2d',{willReadFrequently:true});g.filter='blur(1.5px)';g.drawImage(src,0,0,c.width,c.height);const w=c.width,h=c.height,n=w*h,d=g.getImageData(0,0,w,h).data;let mejor=null;
  // dos miradas: qué tan clara es, y qué tan clara y sin color
  for(const f of[(r,a,b)=>(r+a+b)/3,(r,a,b)=>Math.max(0,Math.min(r,a,b)*1.25-Math.max(r,a,b)*.25)]){const v=new Uint8Array(n),H=new Float64Array(256);for(let i=0;i<n;i++){v[i]=f(d[i*4],d[i*4+1],d[i*4+2]);H[v[i]]++};
   let tot=0,sb=0,wb=0,mv=-1,T=127;for(let i=0;i<256;i++)tot+=i*H[i];for(let i=0;i<256;i++){wb+=H[i];if(!wb||wb===n)continue;sb+=i*H[i];const mb=sb/wb,mf=(tot-sb)/(n-wb),q=wb*(n-wb)*(mb-mf)**2;if(q>mv){mv=q;T=i}}
   for(const t of[T,T+(255-T)*.25,T*.85]){const vis=new Uint8Array(n);let R=null;for(let i=0;i<n;i++){if(vis[i]||v[i]<=t)continue;const P=[i],L=[];vis[i]=1;while(P.length){const j=P.pop(),x=j%w;L.push(j);if(x&&!vis[j-1]&&v[j-1]>t)vis[j-1]=1,P.push(j-1);if(x<w-1&&!vis[j+1]&&v[j+1]>t)vis[j+1]=1,P.push(j+1);if(j>=w&&!vis[j-w]&&v[j-w]>t)vis[j-w]=1,P.push(j-w);if(j<n-w&&!vis[j+w]&&v[j+w]>t)vis[j+w]=1,P.push(j+w)}if(!R||L.length>R.length)R=L}
    if(!R||R.length<n*.12)continue;const iz={},de={};for(const j of R){const y=j/w|0,x=j%w;if(!(iz[y]<=x))iz[y]=x;if(!(de[y]>=x))de[y]=x}const C=cuatro(casco(Object.keys(iz).flatMap(y=>[[iz[y],+y],[de[y]+1,+y]])));if(!C||C.a<n*.14)continue;let bor=0;for(const p of C.q)if(p[0]<3||p[1]<3||p[0]>w-3||p[1]>h-3)bor++;const ll=R.length/C.a,pts=ll-(bor>2?.35:bor*.04)-(C.a>n*.97?.3:0);if(ll>.72&&(!mejor||pts>mejor.p))mejor={p:pts,q:C.q}}}
  return mejor&&mejor.p>.62?dentro(ordena(mejor.q.map(p=>[p[0]/z,p[1]/z]))):null}
 // un poquito hacia adentro, para que no asome la mesa
 const dentro=Q=>{const x=(Q[0][0]+Q[1][0]+Q[2][0]+Q[3][0])/4,y=(Q[0][1]+Q[1][1]+Q[2][1]+Q[3][1])/4;return Q.map(p=>[p[0]+(x-p[0])*.012,p[1]+(y-p[1])*.012])}
 const todo=c=>{const a=c.width*.04,b=c.height*.04;return[[a,b],[c.width-a,b],[c.width-a,c.height-b],[a,c.height-b]]};
 const vale=Q=>{const s=Q.map((p,i)=>{const a=Q[(i+1)%4],b=Q[(i+2)%4];return(a[0]-p[0])*(b[1]-a[1])-(a[1]-p[1])*(b[0]-a[0])});return s.every(x=>x>0)&&area(Q)>900};
 // la forma verdadera de la hoja (alto/ancho), descontando que la foto esté tomada de lado
 function forma(Q,W,H){const m=(dist(Q[0],Q[3])+dist(Q[1],Q[2]))/(dist(Q[0],Q[1])+dist(Q[3],Q[2])),x=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],d=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],[a,b,e,c]=Q.map(p=>[p[0]-W/2,p[1]-H/2,1]);
  const k2=d(x(a,e),c)/d(x(b,e),c),k3=d(x(a,e),b)/d(x(c,e),b),n2=b.map((v,i)=>k2*v-a[i]),n3=c.map((v,i)=>k3*v-a[i]);if(Math.abs(n2[2])<.02||Math.abs(n3[2])<.02)return m;const f2=-(n2[0]*n3[0]+n2[1]*n3[1])/(n2[2]*n3[2]),L=Math.max(W,H);if(!(f2>L*L*.3&&f2<L*L*9))return m;const l=n=>Math.sqrt((n[0]**2+n[1]**2)/f2+n[2]**2),r=l(n3)/l(n2);return r>m/1.7&&r<m*1.7?r:m}
 // pasa el cuadrilátero a un rectángulo derecho
 // cv: cuánto se sale el medio de cada lado (arriba, derecha, abajo, izquierda) cuando la hoja está doblada
 function endereza(src,Q,cv){let w=Math.max(dist(Q[0],Q[1]),dist(Q[3],Q[2])),h=Math.max(dist(Q[0],Q[3]),dist(Q[1],Q[2]));const r=forma(Q,src.width,src.height);if(h/w>r)w=h/r;else h=w*r;for(const p of[1.4142,1.2941,.7071,.7727])if(Math.abs(r/p-1)<.09)h=w*p;const z=Math.min(1.5,1700/Math.max(w,h));w=Math.round(w*z);h=Math.round(h*z);
  const[a,b,c,d]=Q,sx=a[0]-b[0]+c[0]-d[0],sy=a[1]-b[1]+c[1]-d[1],x1=b[0]-c[0],x2=d[0]-c[0],y1=b[1]-c[1],y2=d[1]-c[1],de=x1*y2-x2*y1,G=(sx*y2-x2*sy)/de,K=(x1*sy-sx*y1)/de,A=b[0]-a[0]+G*b[0],B=d[0]-a[0]+K*d[0],D=b[1]-a[1]+G*b[1],E=d[1]-a[1]+K*d[1];
  const W=src.width,H=src.height,S=src.getContext('2d',{willReadFrequently:true}).getImageData(0,0,W,H).data,o=lz(w,h),g=o.getContext('2d',{willReadFrequently:true}),I=g.createImageData(w,h),O=I.data;
  const cu=cv?.some(p=>p[0]||p[1]),lado=(n,P,R,of,f)=>{const X=new Float32Array(n),Y=new Float32Array(n),l=dist(P,R)||1;for(let i=0;i<n;i++){const[u,v]=f((i+.5)/n),q=G*u+K*v+1,s=Math.min(1,dist([(A*u+B*v+a[0])/q,(D*u+E*v+a[1])/q],P)/l),t=4*s*(1-s);X[i]=of[0]*t;Y[i]=of[1]*t}return[X,Y]};
  const ar=cu&&lado(w,a,b,cv[0],t=>[t,0]),dr=cu&&lado(h,b,c,cv[1],t=>[1,t]),ab=cu&&lado(w,d,c,cv[2],t=>[t,1]),iz=cu&&lado(h,a,d,cv[3],t=>[0,t]);
  for(let y=0,k=0;y<h;y++){const v=(y+.5)/h;for(let x=0;x<w;x++,k+=4){const u=(x+.5)/w,q=G*u+K*v+1;let X=(A*u+B*v+a[0])/q-.5,Y=(D*u+E*v+a[1])/q-.5;if(cu){X+=ar[0][x]*(1-v)+ab[0][x]*v+iz[0][y]*(1-u)+dr[0][y]*u;Y+=ar[1][x]*(1-v)+ab[1][x]*v+iz[1][y]*(1-u)+dr[1][y]*u}X=X<0?0:X>W-1.01?W-1.01:X;Y=Y<0?0:Y>H-1.01?H-1.01:Y;const i=X|0,j=Y|0,fx=X-i,fy=Y-j,p=(j*W+i)*4,m=(1-fx)*(1-fy),n=fx*(1-fy),r=(1-fx)*fy,s=fx*fy;for(let t=0;t<3;t++)O[k+t]=S[p+t]*m+S[p+4+t]*n+S[p+W*4+t]*r+S[p+W*4+4+t]*s;O[k+3]=255}}
  g.putImageData(I,0,0);return o}
 // quita sombras comparando cada punto con el color del papel que lo rodea
 function limpia(src,modo,f=60){const w=src.width,h=src.height,o=lz(w,h),g=o.getContext('2d',{willReadFrequently:true});g.drawImage(src,0,0);if(modo==='foto')return o;
  const z=Math.min(1,150/Math.max(w,h)),p=lz(w*z,h*z),q=p.getContext('2d',{willReadFrequently:true}),a=p.width,b=p.height;q.drawImage(src,0,0,a,b);const P=q.getImageData(0,0,a,b);
  // el papel: lo más claro de los alrededores, dos pasadas, y suavizado
  for(let ch=0;ch<3;ch++){let v=new Uint8Array(a*b);for(let i=0;i<a*b;i++)v[i]=P.data[i*4+ch];const R=5;for(const ho of[1,0]){const u=new Uint8Array(a*b);for(let y=0;y<b;y++)for(let x=0;x<a;x++){let m=0;for(let k=-R;k<=R;k++){const X=ho?x+k:x,Y=ho?y:y+k;if(X<0||Y<0||X>=a||Y>=b)continue;const t=v[Y*a+X];if(t>m)m=t}u[y*a+x]=m}v=u}for(let i=0;i<a*b;i++)P.data[i*4+ch]=v[i]}
  q.putImageData(P,0,0);const t=lz(w,h),k=t.getContext('2d',{willReadFrequently:true});k.imageSmoothingQuality='high';const s=lz(a,b),sg=s.getContext('2d');sg.drawImage(p,0,0);sg.filter='blur(4px)';sg.drawImage(p,0,0);k.drawImage(s,0,0,w,h);
  const F=k.getImageData(0,0,w,h).data,I=g.getImageData(0,0,w,h),O=I.data,bl=.97-f/100*.2,ne=.12+f/100*.28;
  for(let i=0;i<O.length;i+=4){const r=Math.min(1,O[i]/Math.max(40,F[i])),e=Math.min(1,O[i+1]/Math.max(40,F[i+1])),c=Math.min(1,O[i+2]/Math.max(40,F[i+2]));
   if(modo==='color'){const l=r*.3+e*.59+c*.11,m=Math.max(0,Math.min(1,(l-ne)/(bl-ne))),cr=Math.max(r,e,c)-Math.min(r,e,c),sat=1.25*Math.max(0,Math.min(1,(cr-.05)/.09));O[i]=255*Math.max(0,Math.min(1,m+(r-l)*sat));O[i+1]=255*Math.max(0,Math.min(1,m+(e-l)*sat));O[i+2]=255*Math.max(0,Math.min(1,m+(c-l)*sat))}
   else{const l=r*.3+e*.59+c*.11;let m;if(modo==='gris')m=Math.max(0,Math.min(1,(l-ne)/(bl-ne)));else{const u=.62+f/100*-.12+.22;m=Math.max(0,Math.min(1,(l-u+.05)/.1))}O[i]=O[i+1]=O[i+2]=255*m}}
  g.putImageData(I,0,0);return o}
 return{busca,forma,todo,vale,endereza,limpia}
})();
