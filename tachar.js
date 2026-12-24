// Tachar para borrar: un ir y venir del lápiz encima de una palabra (texto o letra a mano) la borra.
const Tachar=(()=>{const LAP=new Set(['lapiz','porta']);
 const caja=P=>P.reduce((a,p)=>[Math.min(a[0],p[0]),Math.min(a[1],p[1]),Math.max(a[2],p[0]),Math.max(a[3],p[1])],[1e9,1e9,-1e9,-1e9]);
 // ¿es un tachón? cuenta las idas y venidas de lado a lado
 function es(P){if(P.length<8)return null;const b=caja(P),w=b[2]-b[0],h=b[3]-b[1];if(w<12||h>w*2.2)return null;const u=Math.max(3,w*.1);let e=P[0][0],d=0,ini=P[0][0],R=[],L=0;
  for(let i=1;i<P.length;i++){const x=P[i][0];L+=Math.hypot(x-P[i-1][0],P[i][1]-P[i-1][1]);if(!d){if(Math.abs(x-ini)>u){d=Math.sign(x-ini);e=x}continue}if((x-e)*d>0)e=x;else if((e-x)*d>u){R.push(Math.abs(e-ini));ini=e;d=-d;e=x}}R.push(Math.abs(e-ini));
  const g=R.filter(r=>r>=w*.45).length,m=R.filter(r=>r>=Math.max(7,w*.2)).length;return L>=w*3&&(g>=5||g>=4&&h<w*.9||m>=7&&g>=1)?b:null}
 const tapa=(a,b,c,d)=>Math.max(0,Math.min(b,d)-Math.max(a,c));
 // de un texto: el pedazo tachado. Si se tachó casi toda una palabra, se va completa
 function parte(o,b){const H=altoR(o),cy=(b[1]+b[3])/2,Q=[];renglonesP(o).forEach(({l,i},j)=>{const y=o.y+(j+.5)*H,al=o.s*.5;if(!l||cy<y-al&&b[3]<y-al*.1||cy>y+al&&b[1]>y+al*.1||tapa(b[1],b[3],y-al,y+al)<Math.min(b[3]-b[1],al*2)*.45)return;medir.font=fuente(o);const X=k=>o.x+medir.measureText(l.slice(0,k)).width;
   for(const m of l.matchAll(/\S+/g)){const a=m.index,n=m[0].length,x0=X(a),x1=X(a+n),c=tapa(x0,x1,b[0],b[2]);if(c<=0)continue;if(c>=(x1-x0)*.6){Q.push([i+a,i+a+n]);continue}let u=-1,v=-1;for(let k=0;k<n;k++){const p=X(a+k),q=X(a+k+1);if(tapa(p,q,b[0],b[2])>=(q-p)*.55){if(u<0)u=k;v=k+1}}if(u>=0)Q.push([i+a+u,i+a+v])}});return Q}
 function quita(o,Q){let r=o;for(const[a,z]of[...Q].reverse()){let i=a,j=z;const t=r.t;if((i===0||/\s/.test(t[i-1]))&&(j===t.length||/\s/.test(t[j]))){if(t[j]===' ')j++;else if(t[i-1]===' ')i--}const v=t.slice(0,i)+t.slice(j);const{B,box,...q}=r,n={...q,t:v};
   // si se borra el comienzo, lo que sigue se queda donde estaba
   if(i===0&&!v.includes('\n')&&v.trim()){medir.font=fuente(r);const d=medir.measureText(t.slice(0,j)).width;n.x=r.x+d;n.w=Math.max(40,r.w-d)}
   const tn=muda(r.tn,t,v);delete n.tn;if(tn)n.tn=tn;r=n}return r.t.trim()?mk(r):null}
 // S: lo que hay en la hoja; o: el trazo que se acaba de hacer. Devuelve los cambios (null = se borra), o nada si no era un tachón
 function mira(S,o){const T=TOOLS[o.k];if(!T||T.mul||T.g!=='Escribir'&&!LAP.has(o.k))return null;const b=es(o.pts);if(!b)return null;const M=new Map,w=b[2]-b[0],cy=(b[1]+b[3])/2;
  for(const x of S)if(x.k==='texto'&&x.box[0]<b[2]&&x.box[2]>b[0]&&x.box[1]<b[3]&&x.box[3]>b[1]){const Q=parte(x,b);if(Q.length)M.set(x,x.res?null:quita(x,Q))}
  const mano=S.filter(x=>TOOLS[x.k]&&!TOOLS[x.k].mul&&!x.g&&x.box[0]<b[2]+2&&x.box[2]>b[0]-2),ink=x=>caja(x.pts),hit=[];
  for(const x of mano){const c=ink(x),a=Math.max(1,c[2]-c[0]),h=c[3]-c[1];if(h>Math.max(120,(b[3]-b[1])*5)||tapa(c[0]-1,c[2]+1,b[0],b[2])<a*.6)continue;if(h<6?tapa(c[1]-3,c[3]+3,b[1],b[3])>0:cy>c[1]+h*.06&&cy<c[3]-h*.06||tapa(c[1],c[3],b[1],b[3])>h*.6)hit.push({x,c})}
  // un subrayado repasado varias veces no es un tachón: lo tachado tiene que ocupar buena parte del ancho
  if(hit.length){const I=hit.map(q=>[q.c[0]-3,q.c[2]+3]).sort((p,q)=>p[0]-q[0]);let s=0,f=-1e9;for(const[p,q]of I){s+=Math.max(0,q-Math.max(p,f));f=Math.max(f,q)}if(s>=w*.4||M.size){for(const q of hit)M.set(q.x,null);
    // y con la palabra se van sus tildes y sus puntos
    const y0=Math.min(...hit.map(q=>q.c[1])),y1=Math.max(...hit.map(q=>q.c[3])),h=y1-y0;for(const x of mano)if(!M.has(x)){const c=ink(x),a=c[2]-c[0],al=c[3]-c[1];if(al<=h*3&&tapa(c[0]-1,c[2]+1,b[0]-2,b[2]+2)>=a*.75&&tapa(c[1],c[3],y0,y1)>=al*.35&&tapa(c[1]-4,c[3]+4,b[1],b[3])>0){M.set(x,null);continue}const mx=(c[0]+c[2])/2,my=(c[1]+c[3])/2;if(Math.max(c[2]-c[0],c[3]-c[1])<h*.45&&mx>b[0]-3&&mx<b[2]+3&&my>y0-h*.5&&my<y1)M.set(x,null)}}}
  return M.size?M:null}
 return{mira,es}})();
