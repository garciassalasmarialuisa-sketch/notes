// Letra recta: busca la línea sobre la que se apoya lo escrito, la endereza y la acomoda al renglón.
// La intensidad (0 a 1) decide hasta dónde llega: el renglón, lo ondulado, cada letra y la inclinación.
const Recta=(()=>{
 const REN={rayas:[114,38],cornell:[152,38],cuadros:[24,24],puntos:[24,24],caligrafia:[140,64]};
 const med=l=>{const s=[...l].sort((a,b)=>a-b);return s[s.length>>1]},sube=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)};
 const escrito=o=>TOOLS[o.k]&&!TOOLS[o.k].mul&&o.box[3]-o.box[1]<170;
 const cj=p=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const q of p){if(q[0]<a)a=q[0];if(q[0]>c)c=q[0];if(q[1]<b)b=q[1];if(q[1]>d)d=q[1]}return[a,b,c,d]};
 // puntos donde el trazo toca abajo
 function apoyos(p){const out=[];if(p.length<3){const b=cj(p);return[[(b[0]+b[2])/2,b[3]]]}for(let i=0;i<p.length;i++){const y=p[i][1];let a=i,b=i;while(a>0&&Math.abs(p[a-1][1]-y)<.01)a--;while(b<p.length-1&&Math.abs(p[b+1][1]-y)<.01)b++;if((a===0||p[a-1][1]<y)&&(b===p.length-1||p[b+1][1]<y))out.push([(p[a][0]+p[b][0])/2,y]);i=b}return out}
 const raya=(p,hm)=>{const b=cj(p);return b[2]-b[0]>hm*2.5&&b[3]-b[1]<hm*.45};
 // alto de la letra: en una palabra pegada cuenta la subida y bajada, no toda la caja
 const alto=o=>{const p=o.pts,h=o.box[3]-o.box[1];if(p.length<20||o.box[2]-o.box[0]<h*.9)return h;const E=[p[0][1]];let s=0;for(let i=1;i<p.length;i++){const y=p[i][1],u=E.at(-1);if(s>=0&&y>u||s<=0&&y<u){E[E.length-1]=y;s=s||Math.sign(y-u)}else if(Math.abs(y-u)>4){E.push(y);s=Math.sign(y-u)}}return E.length<7?h:Math.min(h,1.25*E.slice(1).reduce((a,y,i)=>a+Math.abs(y-E[i]),0)/(E.length-1))};
 // separa en renglones, siguiendo el orden de escritura y la altura
 function filas(l,hm,k){const R=[];for(const o of l){const cx=(o.box[0]+o.box[2])/2,cy=(o.box[1]+o.box[3])/2;let m=null,d=1e9;const an=R.ult;if(k>.45&&an){const a=an.at(-1),ax=(a.box[0]+a.box[2])/2,ay=(a.box[1]+a.box[3])/2;if(cx-ax>hm*.3&&Math.hypot(cx-ax,cy-ay)<hm*(1.4+1.9*k)&&Math.abs(cy-ay)<(cx-ax)*2.2){m=an;d=-1}}for(const r of R){const v=r.reduce((a,z)=>Math.abs((z.box[0]+z.box[2])/2-cx)<Math.abs((a.box[0]+a.box[2])/2-cx)?z:a,r.at(-1)),hu=Math.max(0,o.box[0]-v.box[2],v.box[0]-o.box[2]),q=Math.abs((v.box[1]+v.box[3])/2-cy),lim=hm*1.15+Math.min(hu,hm*3)*.75*k;if(q<lim&&q+hu*.3<d){d=q+hu*.3;m=r}}if(!m)R.push(m=[]);m.push(o);R.ult=m}return R}
 function linea(G,hm,max){const A=G.filter(p=>!raya(p,hm)).flatMap(apoyos);if(!A.length)return null;const xs=A.map(p=>p[0]),x0=Math.min(...xs),x1=Math.max(...xs),tol=hm*.16;let best=null;
  for(let m=x1-x0<hm*2.2?0:-max,fin=-m;m<=fin+1e-9;m+=.008){const R=A.map(([x,y])=>y-m*(x-x0)).sort((a,b)=>a-b);for(let i=0,j=0;i<R.length;i++){while(j<R.length&&R[j]-R[i]<=tol*2)j++;const n=j-i,p=n-Math.abs(m)*1.5;if(!best||p>best.p+1e-9||(p>best.p-1e-9&&R[i]>best.b))best={p,m,b:med(R.slice(i,j)),n}}}
  // si va muy doblado, vale más la dirección general que un pedacito derecho
  if(max>0&&A.length>5&&best.n<A.length*.45){const n=A.length,mx=xs.reduce((a,b)=>a+b)/n,my=A.reduce((a,p)=>a+p[1],0)/n;let u=0,v=0;for(const[x,y]of A){u+=(x-mx)*(y-my);v+=(x-mx)**2}const m=Math.max(-max,Math.min(max,v?u/v:0));return{m,b:my+hm*.15-m*(mx-x0),x0}}
  return{m:best.m,b:best.b,x0}}
 // la curva que sigue lo escrito, sin contar las colas de la g o la p
 function curva(G,hm,Y,k){const A=G.filter(p=>!raya(p,hm)).flatMap(apoyos),x0=Math.min(...A.map(p=>p[0])),x1=Math.max(...A.map(p=>p[0]));if(A.length<4||x1-x0<hm*2.5)return null;const an=hm*(3.2-1.7*k),pas=hm*.5,N=Math.ceil((x1-x0)/pas)+1,ajusta=(x,F,es)=>{let s=0,sx=0,sy=0,sxx=0,sxy=0;for(const[u,v]of A){const d=(u-x)/an;if(Math.abs(d)>3)continue;let w=Math.exp(-d*d/2);if(F){const r=v-F(u);w*=r>es?.02:r<-es*.8?.12:1}s+=w;sx+=w*(u-x);sy+=w*v;sxx+=w*(u-x)**2;sxy+=w*(u-x)*v}if(s<1e-6)return null;const de=s*sxx-sx*sx+s*an*an*.15;return(sy*(sxx+s*an*an*.15/s)-sx*sxy)/de};
  let K=null;const F=x=>{const t=Math.max(0,Math.min(N-1.001,(x-x0)/pas)),i=t|0;return K[i]+(K[i+1]-K[i])*(t-i)};for(const es of[0,.9,.6,.45,.35,.32]){const Z=K&&[...K],Fz=Z&&(x=>{const t=Math.max(0,Math.min(N-1.001,(x-x0)/pas)),i=t|0;return Z[i]+(Z[i+1]-Z[i])*(t-i)});const q=Array.from({length:N},(_,i)=>ajusta(x0+i*pas,Fz,es*hm));for(let i=0;i<N;i++)q[i]??=q[i-1]??Y;K=q}
  if(N<2||Math.max(...K)-Math.min(...K)<hm*.1)return null;const D=x=>(F(x+pas*.6)-F(x-pas*.6))/(pas*1.2),L=[0],q=pas/2,M=Math.ceil((x1-x0)/q);for(let i=0;i<M;i++)L.push(L[i]+Math.hypot(q,F(x0+(i+1)*q)-F(x0+i*q)));const S=x=>x<=x0?x-x0:x>=x0+M*q?L[M]+x-x0-M*q:(()=>{const t=(x-x0)/q,i=t|0;return L[i]+(L[i+1]-L[i])*(t-i)})();return{F,D,S,x0,x1,alarga:L[M]}}
 // cuánto se recuesta una letra (0 = parada), según sus palitos
 function recuesta(ps,h){const l=[];let s=0;for(const p of ps)for(let i=2;i<p.length;i+=2){const dx=p[i][0]-p[i-2][0],dy=p[i][1]-p[i-2][1],n=Math.hypot(dx,dy);if(n>.4&&Math.abs(dy)>Math.abs(dx)*.75){l.push([Math.atan2(dx*-Math.sign(dy),Math.abs(dy)),n]);s+=n}}if(s<h*.55)return null;l.sort((a,b)=>a[0]-b[0]);let a=0;for(const[x,n]of l)if((a+=n)>=s/2)return x;return null}
 const gira=(p,a,cx,cy)=>{const c=Math.cos(a),s=Math.sin(a);return p.map(q=>[cx+(q[0]-cx)*c-(q[1]-cy)*s,cy+(q[0]-cx)*s+(q[1]-cy)*c,q[2],q[3]])},corre=(p,dx,dy)=>p.map(q=>[q[0]+dx,q[1]+dy,q[2],q[3]]);
 const junta=(L,sep)=>{const P=[];for(const g of[...L].sort((a,b)=>cj(a.p)[0]-cj(b.p)[0])){const b=cj(g.p),u=P.at(-1);if(u&&sep(b,u)){u.l.push(g);u.b=[Math.min(u.b[0],b[0]),Math.min(u.b[1],b[1]),Math.max(u.b[2],b[2]),Math.max(u.b[3],b[3])]}else P.push({l:[g],b})}return P};
 let ult=null;
 // l: [{p:puntos}] de un renglón; los cambia y devuelve la altura de la línea
 function renglon(G,hm,k){const fL=Math.min(1,k/.3),fC=sube(.12,.6,k),fG=sube(.35,.85,k),fI=sube(.7,1,k),lista=()=>G.map(g=>g.p);
  const L=linea(lista(),hm,.4+k*1.1);if(!L)return null;const a=Math.atan(L.m)*fL,Y=L.b;if(Math.abs(a)>.002)for(const g of G)g.p=gira(g.p,-a,L.x0,Y);
  let Yb=Y;if(fC>.02)for(let v=0;v<2;v++){const C=curva(lista(),hm,Yb,k);if(!C)break;const f=v?Math.min(1,fC*1.1):fC,xi=C.x0,q=xi+C.alarga>W-14&&C.x1<=W?Math.max(.6,(W-14-xi)/C.alarga):1;for(const g of G)g.p=g.p.map(p=>{let u=p[0];for(let i=0;i<7;i++){const d=Math.max(-2.5,Math.min(2.5,C.D(u)));u+=.6*(p[0]+d*(p[1]-C.F(u))-u)}const d=C.D(u),n=(p[1]-C.F(u))*Math.sqrt(1+d*d)*(Math.abs(d)<.9?1:1),x=xi+C.S(u)*q,y=Yb+(p[1]-C.F(u))*Math.sqrt(1+d*d);void n;return[p[0]+(x-p[0])*f,p[1]+(y-p[1])*f,p[2],p[3]]})}
  // cada palabra se asienta por aparte
  const W1=junta(G,(b,u)=>b[0]-u.b[2]<hm*.5);for(const w of W1){const q=linea(w.l.map(g=>g.p),hm,0);if(q&&Math.abs(q.b-Yb)<hm*(.55+k*.6)&&Math.abs(q.b-Yb)>.4)for(const g of w.l)g.p=corre(g.p,0,(Yb-q.b)*fL)}
  // cada letra: que no quede volteada ni subida o bajada
  if(fG>.02){const T=junta(G,(b,u)=>{const m=Math.min(b[2],u.b[2])-Math.max(b[0],u.b[0]);return m>Math.min(b[2]-b[0],u.b[2]-u.b[0])*.45||(b[2]-b[0]<hm*.3&&b[3]-b[1]<hm*.35&&m>-hm*.1)}).filter(t=>!t.l.every(g=>raya(g.p,hm))),al=t=>t.b[3]-t.b[1],su=T.filter(t=>t.b[2]-t.b[0]<hm*2.3&&al(t)>hm*.4);
   if(su.length>1){const inc=su.map(t=>recuesta(t.l.map(g=>g.p),al(t))),I=inc.filter(x=>x!=null),m=I.length>2?med(I):0;su.forEach((t,i)=>{const d=inc[i];if(d==null)return;let e=d-m;if(Math.abs(e)<.14-.08*fI||Math.abs(e)>1)return;const cx=(t.b[0]+t.b[2])/2,cy=t.b[3];for(const g of t.l)g.p=gira(g.p,-e*fG,cx,cy);t.b=cj(t.l.flatMap(g=>g.p))});
    const ok=su.filter(t=>Math.abs(t.b[3]-Yb)<hm*.35),X=med((ok.length>1?ok:su).map(al));for(const t of su){const h=al(t);let d=Yb-t.b[3];if(h>X*1.3){const e=Yb-X-t.b[1];if(Math.abs(e)<Math.abs(d))d=e}if(Math.abs(d)<hm*.05||Math.abs(d)>hm*1.6)continue;for(const g of t.l)g.p=corre(g.p,0,d*fG)}}}
  if(fI>.02){const m=recuesta(G.map(g=>g.p),hm);if(m!=null&&Math.abs(m)>.08&&Math.abs(m)<.9){const t=Math.tan(m)*fI;for(const g of G)g.p=g.p.map(q=>[q[0]+(q[1]-Yb)*t,q[1],q[2],q[3]])}}
  return Yb}
 // devuelve un Map con cada trazo y cómo queda
 function arregla(l,tpl,pg,k=.6){const S=l.filter(escrito),out=new Map;if(!S.length)return out;const al=S.map(alto).filter(h=>h>7);if(!al.length)return out;const hm=Math.max(12,Math.min(90,med(al)));
  for(const F of filas(S,hm,k)){const G=F.map(o=>({o,p:o.pts}));const Y=renglon(G,hm,k);if(Y==null)continue;
   const R=REN[tpl];let y=Y;if(R)y=R[0]+R[1]*Math.round((Y-R[0])/R[1]);else if(ult&&ult.pg===pg&&Math.abs(ult.y-Y)<hm*.6)y=ult.y;ult={pg,y};const dy=(y-Y)*Math.min(1,k/.25);
   let mov=Math.abs(dy);for(const g of G)for(let i=0;i<g.p.length;i+=3)mov=Math.max(mov,Math.hypot(g.p[i][0]-g.o.pts[i][0],g.p[i][1]-g.o.pts[i][1]));if(mov>.8)for(const g of G)out.set(g.o,trazo(g.o.k,g.o.c,g.o.s,g.o.o,corre(g.p,0,dy),g.o.e))}
  return out}
 // ejemplo para el panel: «mañana» doblada y con una letra volteada
 function muestra(){const arc=(cx,cy,rx,ry,a,b)=>Array.from({length:15},(_,i)=>{const t=a+(b-a)*i/14;return[cx+Math.cos(t)*rx,cy+Math.sin(t)*ry]}),lin=(...P)=>P.flatMap((p,i)=>i?Array.from({length:7},(_,j)=>[P[i-1][0]+(p[0]-P[i-1][0])*(j+1)/7,P[i-1][1]+(p[1]-P[i-1][1])*(j+1)/7]):[p]);
  const n=x=>[...lin([x,-22],[x,0],[x,-14]),...arc(x+8,-14,8,8,Math.PI,2*Math.PI),...lin([x+16,-14],[x+16,0])],o=x=>arc(x+9,-11,9,11,-1.5,4.8),i=x=>lin([x,-22],[x,0]),h=x=>[...lin([x,-42],[x,0],[x,-14]),...arc(x+8,-14,8,8,Math.PI,2*Math.PI),...lin([x+16,-14],[x+16,0])],L=x=>lin([x,-42],[x,0]);
  const a=x=>[...arc(x+9,-11,9,11,0,-6.28),...lin([x+18,-11],[x+18,-22],[x+18,0])],u=x=>[...lin([x,-22],[x,-8]),...arc(x+8,-8,8,8,Math.PI,0),...lin([x+16,-8],[x+16,-22],[x+16,0])],T=[h(0),o(26),L(56),a(66),u(110),n(138),a(166),L(216),u(228),n(256),a(284)],f=x=>Math.sin(x/62)*17+x*.06;return T.map((p,j)=>{const c=cj(p),mx=(c[0]+c[2])/2,a=Math.atan((f(mx+5)-f(mx-5))/10)+(j===5?.5:j===8?-.42:0);return gira(p,a,mx,0).map(q=>[q[0]+30,q[1]+78+f(mx)+(j===3?-9:0),.5,0])})}
 function prueba(k){const G=muestra().map(p=>({p})),Y=renglon(G,22,k);return G.map(g=>corre(g.p,0,78-Y))}
 return{arregla,muestra,prueba}
})();
