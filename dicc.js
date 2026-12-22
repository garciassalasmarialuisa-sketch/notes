// Diccionario de español guardado en la aplicación: revisa al instante y sin internet.
const Dicc=(()=>{
 const AB='^abcdefghijklmnopqrstuvwxyzáéíóúüñ',N={};[...AB].forEach((c,i)=>N[c]=i);let E=null,q=null;
 const carga=()=>q??=fetch('dic/es.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(b=>{E=new Uint32Array(b);return true}).catch(e=>{q=null;return false});
 // cada arista: destino<<8 | última<<7 | fin<<6 | letra
 const paso=(i,c)=>{if(!i)return 0;for(;;i++){const e=E[i];if((e&63)===c)return e;if(e&128)return 0}};
 const anda=(i,w)=>{let e=0;for(const ch of w){const c=N[ch];if(c===undefined)return 0;e=paso(i,c);if(!e)return 0;i=e>>>8}return e};
 const esta=w=>!!(anda(1,w)&64),hay=w=>{w=w.toLowerCase();return esta(w)||esta('^'+w)||MAS.has(w)};
 const SIN={á:'a',é:'e',í:'i',ó:'o',ú:'u',ü:'u',ñ:'n'},pela=c=>SIN[c]||c;
 const PAR=new Set;for(const g of['bv','sz','sc','cz','gj','yl','mn','kc','kq','cq','iy','xs','xj','wg'])PAR.add(g),PAR.add(g[1]+g[0]);
 const cambio=(a,b)=>a===b?0:pela(a)===pela(b)?.35:PAR.has(pela(a)+pela(b))?.55:1;
 // las palabras más parecidas, de menor a mayor diferencia
 function parecidas(w,max=1.15){w=w.toLowerCase();const n=w.length,out=new Map,W=[...w];if(!E||n<2||n>28)return[];
  const pon=(p,c)=>{if(c<=max&&!(out.get(p)<=c))out.set(p,c)};
  const baja=(i,p,F,F0,ant)=>{if(!i)return;for(;;i++){const e=E[i],ch=AB[e&63];if(ch==='^'&&!p){baja(e>>>8,'^',F,null,'');if(e&128)break;continue}
    const G=new Float32Array(n+1);G[0]=F[0]+(ch==='h'?.45:ch===ant?.6:1);let m=G[0];for(let k=1;k<=n;k++){const c=W[k-1];let v=F[k-1]+cambio(c,ch);const bo=G[k-1]+(c==='h'?.45:c===W[k-2]?.6:1),me=F[k]+(ch==='h'?.45:ch===ant?.6:1);if(bo<v)v=bo;if(me<v)v=me;if(F0&&k>1&&c===ant&&W[k-2]===ch){const t=F0[k-2]+.8;if(t<v)v=t}G[k]=v;if(v<m)m=v}
    const q=p+ch;if(e&64)pon(q.replace('^',''),G[n]+(q[0]==='^'?.3:0));if(m<=max)baja(e>>>8,q,G,F,ch);if(e&128)break}};
  const F=new Float32Array(n+1);for(let k=1;k<=n;k++)F[k]=F[k-1]+(W[k-1]==='h'?.45:W[k-1]===W[k-2]?.6:1);baja(1,'',F,null,'');
  // entre iguales, primero la que conserva el largo y el comienzo
  const nota=(p,c)=>c+Math.abs(p.length-n)*.04+(pela(p[0])!==pela(W[0])&&!(p[0]==='h'||W[0]==='h')?.25:0)-(DIA.has(p)?.35:0);
  return[...out].map(([p,c])=>[p,c,nota(p,c)]).sort((a,b)=>a[2]-b[2]).slice(0,6)}
 // términos de estudio y palabras de uso diario que el diccionario no trae
 const MAS=new Set('glía glías astrocito astrocitos oligodendrocito oligodendrocitos microglía neuroplasticidad neurociencia neurociencias neurotransmisor neurotransmisores hipocampo amígdala dopamina dopaminérgico dopaminérgica serotonina serotoninérgico glutamato gabaérgico colinérgico noradrenalina acetilcolina oxitocina cortisol mielina sinaptogénesis neurogénesis somatosensorial prefrontal orbitofrontal parahipocampal electroencefalograma metacognición metacognitivo psicoeducación conductismo cognitivismo constructivismo socioemocional socioemocionales online internet link links quiz quices app apps web blog chat email emails wifi whatsapp instagram youtube tiktok google smartphone tablet podcast software hardware feedback test tests estrés burnout ranking marketing parcial parciales ribosoma ribosomas lisosoma lisosomas mitocondrial eucariota eucariotas procariota procariotas exocitosis endocitosis fagocitosis fotosistema tilacoide tilacoides estequiometría covalente covalentes isótopo isótopos biomolécula biomoléculas nucleótido nucleótidos aminoácido aminoácidos polipéptido polipéptidos microbiota biodiversidad ecosistémico globalización posmodernidad covid'.split(' '));
 // entre varias posibles gana la de uso diario
 const DIA=new Set('había hacer haber hacia hasta célula células ayudar transporte desarrollo yendo huevo hombre hombres estuvo estuve tuvo tuve que también después además porque qué cómo cuándo dónde así aquí allí ahí ahora entonces hoy ayer mañana escuela colegio clase tarea examen decisión ocasión necesario necesaria importante excelente energía proceso sistema función cuerpo cerebro memoria aprendizaje ejemplo ejercicio problema solución historia ciencia química física biología matemáticas lenguaje sociedad cultura persona personas gente mundo vida agua tierra aire animales plantas trabajo empezar comenzar escribir leer estudiar explicar conocer saber poder querer decir llevar llegar haya halla valla vaya hizo quiso puso dijo vino iba íbamos estaba estábamos podía tenía conciencia conocimiento comportamiento emociones pensamiento'.split(' '));
 const FIJAS={qeu:'que',aser:'hacer',ase:'hace',asia:'hacia',avia:'había',avía:'había',llendo:'yendo',guebo:'huevo',iva:'iba',ay:'hay',haiga:'haya',nadien:'nadie',dijistes:'dijiste',hicistes:'hiciste',fuistes:'fuiste',vistes:'viste'};
 const COMO={q:'que',k:'que',xq:'porque',pq:'porque',xk:'porque',tmb:'también',tb:'también'};
 const forma=(b,m)=>m===m.toUpperCase()&&m.length>1?b.toUpperCase():/^\p{Lu}/u.test(m)?b[0].toUpperCase()+b.slice(1):b;
 // mira una palabra: null si está bien (o si es nombre, sigla o de otro idioma) y si no, cómo se escribe
 function mira(m,ini=true){if(!E)return null;const w=m.toLowerCase();if(w.length<2||!/^[a-záéíóúüñ]+$/.test(w)||COMO[w]||hay(w))return null;if(m.length<=5&&m===m.toUpperCase())return null;
  const F=FIJAS[w];if(F)return{mal:m,ops:[forma(F,m)],c:.3};
  const mx=w.length>6?1.5:1.15;let L=parecidas(w,mx);for(const[a,b]of[['ll','y'],['y','ll'],['gue','hue'],['cs','x'],['x','cc']])if(w.includes(a))L.push(...parecidas(w.replace(a,b),mx-.4).map(x=>[x[0],x[1]+.4,x[2]+.4]));const V=new Set;L=L.sort((a,b)=>a[2]-b[2]).filter(x=>!V.has(x[0])&&V.add(x[0]));if(!L.length)return null;if(/^\p{Lu}/u.test(m)&&!ini&&L[0][1]>.4)return null;if(L[0][1]>(w.length<4?.6:w.length>6?1.5:1.05))return null;const t=L.filter(x=>x[2]<=L[0][2]+.5).slice(0,3);return{mal:m,ops:t.map(x=>forma(x[0],m)),c:L[0][1]-(DIA.has(L[0][0])?.3:0)}}
 // todas las de un texto, con su lugar. Un párrafo casi todo desconocido está en otro idioma.
 function revisa(t){const P=[...t.matchAll(/[\p{L}\p{M}]+/gu)].filter(m=>!/[\w.@/:-]*[\d@/_][\w.@/:-]*/.test(t.slice(Math.max(0,m.index-1),m.index+m[0].length+1))),out=[];let raras=0;for(const m of P){if(m[0].length>2&&!hay(m[0]))raras++;const a=t.slice(0,m.index).trimEnd(),x=mira(m[0],!a||/[.!?¡¿:\n•-]$/.test(a)||/\n\s*$/.test(t.slice(0,m.index)));if(x)out.push({...x,i:m.index,j:m.index+m[0].length})}
  return P.length>4&&raras>P.length*.4?[]:out}
 return{carga,hay,mira,revisa,parecidas,get lista(){return!!E}}
})();
