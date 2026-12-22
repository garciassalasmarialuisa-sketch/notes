// Figuras: las que se escogen para dibujar y las que se reconocen al dibujarlas a mano.
const Figuras=(()=>{
 const D=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),largo=P=>{let s=0;for(let i=1;i<P.length;i++)s+=D(P[i-1],P[i]);return s};
 const bb=P=>{let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of P){a=Math.min(a,p[0]);b=Math.min(b,p[1]);c=Math.max(c,p[0]);d=Math.max(d,p[1])}return[a,b,c,d]};
 // n puntos repartidos a la misma distancia
 function rem(P,n){const L=largo(P)/(n-1)||1e-6,o=[[P[0][0],P[0][1]]];let d=0,a=P[0];for(let i=1;i<P.length;i++){const b=P[i];let q=D(a,b);while(q>0&&d+q>=L&&o.length<n){const t=(L-d)/q;a=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];o.push(a);q=D(a,b);d=0}d+=q;a=b}while(o.length<n)o.push([P.at(-1)[0],P.at(-1)[1]]);return o}
 const gira=(P,a,c)=>{const k=Math.cos(a),s=Math.sin(a);return P.map(p=>[c[0]+(p[0]-c[0])*k-(p[1]-c[1])*s,c[1]+(p[0]-c[0])*s+(p[1]-c[1])*k])};
 const norma=P=>{const[a,b,c,d]=bb(P),w=Math.max(c-a,1e-6),h=Math.max(d-b,1e-6);return P.map(p=>[(p[0]-a)/w,(p[1]-b)/h])};
 const arco=(f,n)=>Array.from({length:n+1},(_,i)=>f(i/n)),poli=(n,r2,m=1)=>arco(t=>{const i=Math.round(t*n*m),r=i%m?r2:1,g=i*TAU/n/m-Math.PI/2;return[Math.cos(g)*r,Math.sin(g)*r]},n*m);
 // forma: puntos en un cuadro de 1 x 1; e = tiene esquinas (se dibuja con puntas)
 const F={};const pon=(k,n,P,e)=>F[k]={n,P:norma(P),e};
 pon('elipse','Círculo',arco(t=>[Math.cos(t*TAU-Math.PI/2),Math.sin(t*TAU-Math.PI/2)],72));
 pon('rect','Rectángulo',[[0,0],[1,0],[1,1],[0,1],[0,0]],1);pon('tri','Triángulo',[[.5,0],[1,1],[0,1],[.5,0]],1);pon('rombo','Rombo',[[.5,0],[1,.5],[.5,1],[0,.5],[.5,0]],1);
 pon('penta','Pentágono',poli(5,1),1);pon('hexa','Hexágono',[[.25,0],[.75,0],[1,.5],[.75,1],[.25,1],[0,.5],[.25,0]],1);pon('estrella','Estrella',poli(5,.42,2),1);
 {const q=t=>{t*=TAU;return[16*Math.sin(t)**3,-(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))]};pon('corazon','Corazón',arco(q,96));F.corazon.pico=[0,48]}
 pon('gota','Gota',arco(t=>{t*=TAU;return[Math.sin(t)*Math.abs(Math.sin(t/2))**1.6,-Math.cos(t)*1.05]},72));F.gota.pico=[0];
 {const a=arco(t=>{const g=(52+256*t)*Math.PI/180;return[Math.cos(g),-Math.sin(g)]},48),u=a[0],c=[.62,0],r=D(u,c),g0=Math.atan2(-u[1],u[0]-c[0]),b=arco(t=>{const g=-g0+(2*g0-TAU)*t;return[c[0]+Math.cos(g)*r,-Math.sin(g)*r]},36);pon('luna','Luna',[...a,...b.slice(1)]);F.luna.pico=[0,48]}
 {const C=[[.2,.66,.18],[.36,.4,.24],[.62,.36,.22],[.82,.62,.19],[.5,.66,.22]],o=[.5,.62],P=[],R=[];for(let i=0;i<=150;i++){const g=i/150*TAU,x=Math.cos(g),y=Math.sin(g);let m=0,k=0;C.forEach(([a,b,r],j)=>{const u=a-o[0],v=b-o[1],p=u*x+v*y,q=r*r-(u*u+v*v-p*p);if(q>0&&p+Math.sqrt(q)>m){m=p+Math.sqrt(q);k=j}});if(y>0&&(m*y>.2||Math.abs(x*.2/y)<.36)){m=.2/y;k=9}P.push([o[0]+x*m,o[1]+y*m]);R.push(k)}pon('nube','Nube',P);F.nube.pico=R.map((k,i)=>i&&k!==R[i-1]?i:-1).filter(i=>i>0)}
 const ex=P=>P.map(p=>[p[0],p[1],.5,0]);
 // tramos rectos con las puntas bien marcadas
 const recto=V=>{const o=[];for(let i=1;i<V.length;i++){const a=V[i-1],b=V[i],n=Math.max(1,Math.ceil(D(a,b)/40));for(let k=0;k<=n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return ex(o)};
 const conPicos=(P,I)=>{if(!I)return ex(P);const s=new Set(I);return ex(P.flatMap((p,i)=>s.has(i)?[p,p]:[p]))};
 const saca=(k,P)=>F[k].e?recto(P):conPicos(P,F[k].pico);
 const de=(k,a,b)=>{const x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]),w=Math.abs(a[0]-b[0]),h=Math.abs(a[1]-b[1]);return saca(k,F[k].P.map(p=>[x+p[0]*w,y+p[1]*h]))};

 // ---- reconocer ----
 function rdp(P,eps){const k=[0,P.length-1],va=(a,b)=>{let m=0,j=-1;const A=P[a],B=P[b],l=D(A,B);for(let i=a+1;i<b;i++){const q=P[i],d=l<1e-6?D(q,A):Math.abs((B[0]-A[0])*(A[1]-q[1])-(A[0]-q[0])*(B[1]-A[1]))/l;if(d>m){m=d;j=i}}if(m>eps){k.push(j);va(a,j);va(j,b)}};va(0,P.length-1);return k.sort((a,b)=>a-b)}
 const dir=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]),dif=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));
 const alaRecta=(p,a,b)=>{const l=D(a,b)||1e-6;return Math.abs((b[0]-a[0])*(a[1]-p[1])-(a[0]-p[0])*(b[1]-a[1]))/l};
 // recta que mejor sigue unos puntos
 function ajusta(P){const c=[0,0];for(const p of P){c[0]+=p[0]/P.length;c[1]+=p[1]/P.length}let xx=0,xy=0,yy=0;for(const p of P){const x=p[0]-c[0],y=p[1]-c[1];xx+=x*x;xy+=x*y;yy+=y*y}const g=.5*Math.atan2(2*xy,xx-yy);return{c,g}}
 const cruce=(a,b)=>{const x=Math.cos(a.g),y=Math.sin(a.g),u=Math.cos(b.g),v=Math.sin(b.g),k=x*v-y*u;if(Math.abs(k)<.12)return null;const t=((b.c[0]-a.c[0])*v-(b.c[1]-a.c[1])*u)/k;return[a.c[0]+x*t,a.c[1]+y*t]};
 // quita el temblor sin aplanar las curvas
 function suave(P,cer,it=90){let Q=P.map(p=>[...p]);const n=Q.length,paso=k=>{Q=Q.map((p,i)=>{if(!cer&&(i===0||i===n-1))return p;const a=Q[(i-1+n)%n],b=Q[(i+1)%n];return[p[0]+k*((a[0]+b[0])/2-p[0]),p[1]+k*((a[1]+b[1])/2-p[1])]})};for(let i=0;i<it;i++){paso(.5);paso(-.52)}return Q}
 // esquinas de una línea cerrada
 function esquinas(R,dg){const n=R.length,c=[0,1].map(k=>R.reduce((a,p)=>a+p[k],0)/n);let j=0;R.forEach((p,i)=>{if(D(p,c)>D(R[j],c))j=i});const Q=[...R.slice(j),...R.slice(0,j+1)];let I=rdp(Q,dg*.05).slice(0,-1);
  for(let v=1;v;){v=0;for(let i=0;i<I.length&&I.length>3;i++){const a=I[i],b=I[(i+1)%I.length],s=(b-a+n)%n;if(D(Q[a],Q[b])<dg*.13||s<n*.045){const u=t=>dif(dir(Q[I[(t-1+I.length)%I.length]],Q[I[t]])-dir(Q[I[t]],Q[I[(t+1)%I.length]])),k=(i+1)%I.length;I.splice(u(i)<u(k)?i:k,1);v=1;break}}}
  const m=I.length,L=[];let er=0,mx=0;for(let i=0;i<m;i++){const a=I[i],b=I[(i+1)%m],s=(b-a+n)%n,t=[];for(let k=Math.round(s*.14);k<=s*.86;k++)t.push(Q[(a+k)%n]);if(t.length<2)return null;const f=ajusta(t);let e=0;for(const p of t){const d=Math.abs((p[0]-f.c[0])*Math.sin(f.g)-(p[1]-f.c[1])*Math.cos(f.g));e+=d;mx=Math.max(mx,d)}er+=e/t.length;L.push(f)}
  const V=[];for(let i=0;i<m;i++){const x=cruce(L[(i-1+m)%m],L[i]);if(!x||D(x,Q[I[i]])>dg*.2)return null;V.push(x)}return{V,er:er/m/dg,mx:mx/dg}}
 function cuadri(V){const n=V.map((p,i)=>dir(p,V[(i+1)%4])),an=V.map((_,i)=>dif(n[i]-n[(i+3)%4])*180/Math.PI),c=[0,1].map(k=>V.reduce((a,p)=>a+p[k],0)/4),l=V.map((p,i)=>D(p,V[(i+1)%4]));
  const[a0,b0,u0,v0]=bb(V),lm0=Math.max(...l);if(Math.min(...l)/lm0>.76&&[[(a0+u0)/2,b0],[u0,(b0+v0)/2],[(a0+u0)/2,v0],[a0,(b0+v0)/2]].every(s=>V.some(p=>D(p,s)<lm0*.2))){const S=[[(a0+u0)/2,b0],[u0,(b0+v0)/2],[(a0+u0)/2,v0],[a0,(b0+v0)/2]];return{t:'rombo',P:recto([...S,S[0]])}}
  if(an.every(a=>Math.abs(a-90)<24)){let x=0,y=0;n.forEach((g,i)=>{x+=Math.cos(4*g)*l[i];y+=Math.sin(4*g)*l[i]});let g=Math.atan2(y,x)/4;if(Math.abs(g)<.17)g=0;const Q=gira(V,-g,c),H=[0,1].map(k=>{const s=Q.map(p=>p[k]).sort((a,b)=>a-b);return[(s[0]+s[1])/2,(s[2]+s[3])/2]});let[[a,b],[d,e]]=H,w=b-a,h=e-d,cu=Math.min(w,h)/Math.max(w,h)>.9;if(cu){const z=(w+h)/4,X=(a+b)/2,Y=(d+e)/2;a=X-z;b=X+z;d=Y-z;e=Y+z}return{t:cu?'cuadrado':'rectángulo',P:recto(gira([[a,d],[b,d],[b,e],[a,e],[a,d]],g,c))}}
  // lados casi horizontales o verticales quedan derechos
  const Q=V.map(p=>[...p]);n.forEach((g,i)=>{const p=Q[i],q=Q[(i+1)%4];if(Math.abs(Math.sin(g))<.13)p[1]=q[1]=(p[1]+q[1])/2;else if(Math.abs(Math.cos(g))<.13)p[0]=q[0]=(p[0]+q[0])/2});return{t:'cuadrilátero',P:recto([...Q,Q[0]])}}
 function triang(V){const Q=V.map(p=>[...p]);for(let i=0;i<3;i++){const p=Q[i],q=Q[(i+1)%3],o=Q[(i+2)%3],g=dir(p,q);if(Math.abs(Math.sin(g))<.2){p[1]=q[1]=(p[1]+q[1])/2;const m=(p[0]+q[0])/2,w=Math.abs(p[0]-q[0]);if(Math.abs(o[0]-m)<w*.14)o[0]=m;else if(Math.abs(o[0]-p[0])<w*.12)o[0]=p[0];else if(Math.abs(o[0]-q[0])<w*.12)o[0]=q[0];break}}return{t:'triángulo',P:recto([...Q,Q[0]])}}
 const M={};const molde=k=>M[k]??=norma(rem(F[k].P,65).slice(0,64));
 const GIROS={elipse:[0,15,30,45,60,75,90,105,120,135,150,165],corazon:[0,-12,12,-24,24],estrella:[0,-12,12,-24,24,36],nube:[0,-10,10],penta:[0,-12,12,-24,24,36],hexa:[0,-12,12,30],gota:Array.from({length:12},(_,i)=>i*30),luna:Array.from({length:12},(_,i)=>i*30)};
 function parecido(A,B){const n=64;let m=1e9;for(const s of[1,-1])for(let k=0;k<n;k+=2){let d=0;for(let i=0;i<n&&d<m;i++){const b=B[((k+s*i)%n+n)%n];d+=Math.hypot(A[i][0]-b[0],A[i][1]-b[1])}if(d<m)m=d}return m/n}
 // entradas hacia adentro (como la del corazón o las de la estrella)
 function entradas(R){const n=R.length,S=suave(R,1,8);let ar=0;for(let i=0;i<n;i++)ar+=S[i][0]*S[(i+1)%n][1]-S[(i+1)%n][0]*S[i][1];const sg=Math.sign(ar),w=Math.round(n*.035),t=S.map((p,i)=>{const a=S[(i-w+n)%n],b=S[(i+w)%n],d=dir(p,b)-dir(a,p);return-sg*Math.atan2(Math.sin(d),Math.cos(d))});let c=0;for(let i=0;i<n;i++)if(t[i]>.6){let mx=1;for(let k=-w;k<=w;k++)if(t[(i+k+n)%n]>t[i]||(t[(i+k+n)%n]===t[i]&&k<0))mx=0;c+=mx}return c}
 function cerrada(P){ // recorta lo que se pasó al cerrar
  const n=P.length,z=Math.max(1,Math.floor(n*.16));let bi=0,bj=n-1,m=1e9;for(let i=0;i<z;i++)for(let j=n-z;j<n;j++){const d=D(P[i],P[j])+(i+n-1-j)*.02;if(d<m){m=d;bi=i;bj=j}}P=P.slice(bi,bj+1);
  const R=rem([...P,P[0]],161).slice(0,160),[a,b,u,v]=bb(R),w=u-a,h=v-b,dg=Math.hypot(w,h),c=[(a+u)/2,(b+v)/2],E=esquinas(R,dg),en=entradas(R);
  if(E&&en<2&&E.er<.017&&E.mx<.055){if(E.V.length===3)return triang(E.V);if(E.V.length===4)return cuadri(E.V)}
  let mj=null;for(const k in GIROS){const pen=k==='elipse'?en*.03:k==='nube'?Math.max(0,2-en)*.05:k==='estrella'?Math.max(0,4-en)*.03:k==='corazon'?(en?0:.03)+Math.max(0,en-2)*.03:k==='penta'||k==='hexa'?(E&&E.V.length===(k==='penta'?5:6)&&E.er<.02?-.004:.05)+en*.03:.006+Math.max(0,en-1)*.03;
   for(const g of GIROS[k]){const r=g*Math.PI/180,A=norma(rem(gira([...R,R[0]],-r,c),65).slice(0,64)),s=parecido(A,molde(k))*(1+.0012*Math.min(g,180-g<0?360-g:g))+pen;if(!mj||s<mj.s-1e-4)mj={s,k,r}}}
  if(mj&&mj.s<.1){const Q=gira(R,-mj.r,c);let[x,y,x2,y2]=bb(Q),t=F[mj.k].n.toLowerCase();const q=Math.min(x2-x,y2-y)/Math.max(x2-x,y2-y);if(mj.k==='elipse'?q>.86:['estrella','penta'].includes(mj.k)&&q>.8){const z=(x2-x+y2-y)/4,X=(x+x2)/2,Y=(y+y2)/2;x=X-z;x2=X+z;y=Y-z;y2=Y+z}else if(mj.k==='elipse')t='óvalo';return{t,P:saca(mj.k,gira(F[mj.k].P.map(p=>[x+p[0]*(x2-x),y+p[1]*(y2-y)]),mj.r,c))}}
  const S=suave(R,1,70);return{t:'curva',P:ex([...S,S[0],S[1]])}}
 // línea abierta: recta, quebrada o con curvas
 function linea(P){const L=largo(P),A=P[0],B=P.at(-1),cu=D(A,B),R=rem(P,Math.round(Math.max(60,Math.min(260,L/4)))),dg=Math.hypot(...(([a,b,c,d])=>[c-a,d-b])(bb(R)));
  if(cu&&L/cu<1.13&&Math.max(...R.map(p=>alaRecta(p,A,B)))<cu*.075){const g=dir(A,B),r=Math.round(g/(Math.PI/4))*Math.PI/4;const q=Math.abs(g-r)<.1?r:g;return{t:'línea',V:[A,[A[0]+Math.cos(q)*cu,A[1]+Math.sin(q)*cu]]}}
  const I=rdp(R,dg*.035),n=R.length,w=Math.max(2,Math.round(n*.025));if(I.length>2&&I.length<16){let ok=true;for(let i=1;i<I.length-1&&ok;i++){const k=I[i],to=dif(dir(R[I[i-1]],R[k])-dir(R[k],R[I[i+1]])),ce=dif(dir(R[Math.max(0,k-w)],R[k])-dir(R[k],R[Math.min(n-1,k+w)]));if(ce<to*.8||to<.35)ok=false}
   for(let i=1;i<I.length&&ok;i++){let e=0,c=0;for(let k=I[i-1];k<=I[i];k++){e+=alaRecta(R[k],R[I[i-1]],R[I[i]]);c++}if(e/c>Math.max(dg*.014,D(R[I[i-1]],R[I[i]])*.035))ok=false}if(ok)return{t:'línea quebrada',V:I.map(i=>R[i])}}
  return{t:'curva',C:suave(R,0,110)}}
 const aPts=l=>l.V?recto(l.V):ex(l.C);
 function conPunta(l,fin,h){const Q=l.V?l.V:l.C,P=fin?Q:[...Q].reverse(),B=P.at(-1);let i=P.length-2;while(i>0&&D(P[i],B)<h*.9)i--;const g=dir(P[i],B),z=t=>[B[0]-Math.cos(g+t)*h,B[1]-Math.sin(g+t)*h],k=l.V?recto(P):ex(P);return[...k,...ex([B,B]),...recto([B,z(.5)]),...recto([z(.5),B]),...recto([B,z(-.5)])]}
 const tamP=(L,d)=>Math.max(16,Math.min(54,L*.2,Math.max(d,L*.1)));
 // flecha hecha de un solo trazo: llega a la punta y se devuelve
 function flechaUno(P){const L=largo(P),R=rem(P,180),I=rdp(R,L*.022);for(let i=1;i<I.length-1;i++){const k=I[i],re=(179-k)/179;if(re>.5||re<.05)continue;const w=6,g=dif(dir(R[Math.max(0,k-w)],R[k])-dir(R[k],R[Math.min(179,k+w)]));if(g<1.75)continue;const col=R.slice(k),lm=L*(1-re),r=Math.max(...col.map(p=>D(p,R[k])));if(r>lm*.42)return null;const a=dir(R[Math.max(0,k-12)],R[k]),x=col.map(p=>-(p[0]-R[k][0])*Math.sin(a)+(p[1]-R[k][1])*Math.cos(a));if(Math.max(...x)<r*.18||Math.min(...x)>-r*.18)return null;const l=linea(R.slice(0,k+1));return{t:'flecha',P:conPunta(l,1,tamP(lm,r))}}return null}
 // flecha en varios trazos: una línea y la punta aparte
 function flechaVarios(L){if(L.length<2||L.length>3)return null;const S=[...L].sort((a,b)=>largo(b)-largo(a)),m=S[0],lm=largo(m);for(const fin of[1,0]){const B=fin?m.at(-1):m[0],o=S.slice(1);let r=0,ok=true;for(const q of o){const d=Math.min(...q.map(p=>D(p,B))),x=Math.max(...q.map(p=>D(p,B)));r=Math.max(r,x);if(d>lm*.14||x>lm*.45||largo(q)<lm*.05)ok=false}if(!ok)continue;const C=fin?m:[...m].reverse(),R=rem(C,60),a=dir(R[52],R[59]),x=o.flat().map(p=>-(p[0]-B[0])*Math.sin(a)+(p[1]-B[1])*Math.cos(a));if(Math.max(...x)<r*.2||Math.min(...x)>-r*.2)continue;return{t:'flecha',P:conPunta(linea(m),fin,tamP(lm,r))}}return null}
 function une(L){const S=[...L].sort((a,b)=>largo(b)-largo(a));let c=S.shift();while(S.length){let m=1e9,k=0,v;S.forEach((q,i)=>{const t=[[c.at(-1),q[0],0],[c.at(-1),q.at(-1),1],[c[0],q.at(-1),2],[c[0],q[0],3]];for(const[a,b,w]of t){const d=D(a,b);if(d<m){m=d;k=i;v=w}}});const q=S[k];if(m>Math.max(14,largo(q)*.24))return null;const r=[...q].reverse();c=v===0?[...c,...q]:v===1?[...c,...r]:v===2?[...q,...c]:[...r,...c];S.splice(k,1)}return c}
 const seCierra=P=>{const L=largo(P),n=P.length,z=Math.max(1,Math.floor(n*.12));let m=1e9;for(let i=0;i<z;i++)for(let j=n-z;j<n;j++)m=Math.min(m,D(P[i],P[j]));const[a,b,c,d]=bb(P);return m<Math.hypot(c-a,d-b)*.19&&m<L*.1&&Math.min(c-a,d-b)>Math.max(c-a,d-b)*.12};
 // L: trazos (listas de puntos). Devuelve [{i:[índices],t:nombre,P:puntos}]
 function reconoce(L){const X=L.map((P,i)=>({i,P:P.map(p=>[p[0],p[1]])})).filter(x=>{const[a,b,c,d]=bb(x.P);return x.P.length>2&&Math.hypot(c-a,d-b)>(L.length>1?10:36)});if(!X.length)return[];const uno=x=>{const r=seCierra(x.P)?cerrada(x.P):flechaUno(x.P)||(l=>({t:l.t,P:aPts(l)}))(linea(x.P));return{i:[x.i],...r}};
  if(X.length>1){const P=X.map(x=>x.P),I=X.map(x=>x.i),c=X.length<9&&une(P);if(c&&seCierra(c))return[{i:I,...cerrada(c)}];const f=flechaVarios(P);if(f)return[{i:I,...f}]}return X.map(uno)}
 // ¿la línea vuelve a donde empezó? (para rellenarla)
 const cerro=o=>{const P=o.pts,[a,b,c,d]=o.box;return P.length>5&&D(P[0],P.at(-1))<Math.hypot(c-a,d-b)*.14};
 return{F,de,reconoce,cerro}
})();
