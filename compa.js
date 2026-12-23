// Apuntes compartidos: varias personas escriben en el mismo apunte.
// El punto de encuentro es una Realtime Database de Firebase; se habla con ella por su dirección. Solo deja pasar a las cuentas invitadas.
// Cada trazo es una pieza con nombre propio (sale de su contenido). Se comparan tres listas: la de esta tableta, la de internet
// y la última en que las dos coincidieron. Con eso se sabe quién agregó y quién borró, aunque alguien haya estado sin internet.
const Compa=(()=>{
 const $=i=>document.getElementById(i),h=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k.filter(x=>x!=null&&x!==''));return e},BASE='apuntes-e77d7-default-rtdb.firebaseio.com',LS='apuntes-salas',LQ='apuntes-quien',ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};
 const azar=n=>{const A='ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789',o=[];while(o.length<n)for(const x of crypto.getRandomValues(new Uint8Array(n)))if(x<A.length*4&&o.length<n)o.push(A[x%A.length]);return o.join('')};
 let yo=ls(LQ);if(!yo){yo=azar(10);ls(LQ,yo)}
 const raiz=c=>`https://${c.b}/salas/${c.s}`;
 // la entrada de la cuenta va solo a nuestra base, nunca a otra dirección
 const con=(u,t)=>t&&u.startsWith('https://'+BASE+'/')?u+(u.includes('?')?'&':'?')+'auth='+t:u,au=async u=>con(u,await Cuenta.token()),ya=u=>con(u,Cuenta.ya);
 const pide=async(u,o={})=>{const r=await fetch(await au(u),o);if(!r.ok){const t=(await r.text().catch(()=>'')).slice(0,400);throw Object.assign(new Error('fb '+r.status+' '+t),{code:[402,423,429,507].includes(r.status)||/quota|limit|exceed|billing|disabled|deactivat|paused/i.test(t)?'lleno':r.status===401||r.status===403?'reglas':'red'})}return r.status===204?null:r.json()};
 // no contestó: ¿es el internet de aquí, o es la base la que no atiende?
 const internet=async()=>{if(!navigator.onLine)return false;try{return(await fetch('manifest.webmanifest?z='+Date.now(),{method:'HEAD',cache:'no-store'})).ok}catch{return false}};
 const causa=async e=>e?.code&&e.code!=='red'?e.code:await internet()?'caida':'red';
 const NOP={lleno:'Se acabó el espacio gratis de Firebase, que es donde se juntan los apuntes compartidos. Por eso ahora no es posible hacer apuntes compartidos.',muchos:'Hay demasiadas personas conectadas a la vez en los apuntes compartidos. Intenta otra vez en unos minutos.',caida:'El servicio que junta los apuntes compartidos no responde. Puede ser una falla corta, o que se haya acabado su espacio gratis. Intenta otra vez más tarde.'},SIGUE=' Todo lo que escribas se guarda en este equipo, y se juntará solo cuando se pueda.';
 let dicho='';async function noSePuede(q,s){if(dicho===q)return;dicho=q;while(App.ocupado)await new Promise(r=>setTimeout(r,300));if(S===s&&S&&!S.vivo)dialogo('No se puede compartir por ahora',NOP[q]+SIGUE)}

 // ---------- el nombre de cada pieza ----------
 const cyr=(s,x)=>{let a=0xdeadbeef^x,b=0x41c6ce57^x;for(let i=0;i<s.length;i++){const c=s.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(4294967296*(2097151&b)+(a>>>0)).toString(36)};
 const orden=v=>Array.isArray(v)?v.map(orden):v&&typeof v==='object'?Object.fromEntries(Object.keys(v).sort().filter(k=>v[k]!==undefined).map(k=>[k,orden(v[k])])):v;
 const KV=new WeakMap,ZD=new WeakMap; // pieza → {k,v}; pieza → orden
 const cual=o=>{let r=KV.get(o);if(!r){let c=compacta([o])[0];if(!Array.isArray(c)){const{off,...x}=c;c=x}const v=JSON.stringify(orden(c));r={k:cyr(v,1)+cyr(v,2),v};KV.set(o,r)}return r};
 const nombres=L=>{const M=new Map,n={};for(const o of L){const k=cual(o).k;n[k]=(n[k]||0)+1;M.set(n[k]>1?k+'~'+n[k]:k,o)}return M};
 const abreP=v=>{try{return expande([JSON.parse(v)])[0]||null}catch{return null}};
 // números de orden: los que ya van subiendo se quedan; a los demás se les busca un lugar entre sus vecinos
 function zetas(z){const n=z.length,P=[],an=Array(n).fill(-1);for(let i=0;i<n;i++){if(z[i]==null)continue;let a=0,b=P.length;while(a<b){const m=a+b>>1;z[P[m]]<=z[i]?a=m+1:b=m}an[i]=a?P[a-1]:-1;P[a]=i}
  const fijo=new Set;for(let i=P.length?P[P.length-1]:-1;i>=0;i=an[i])fijo.add(i);const R=[];let ant=null;for(let i=0;i<n;i++){if(fijo.has(i)){ant=z[i];continue}let j=i;while(j<n&&!fijo.has(j))j++;const m=j-i,s=j<n?z[j]:null,a=ant??(s!=null?s-1000:null),ini=s!=null?a:Math.max(Date.now()+Math.random(),(a??0)+1),paso=s!=null?(s-a)/(m+1):.01;for(let q=0;q<m;q++)R.push([i+q,ini+paso*(q+1)]);ant=R[R.length-1][1];i=j-1}return R}

 // ---------- estado del apunte abierto ----------
 let nt=null,S=null; // S={c,R,B,env,es,vivo,...}
 const jefe=()=>!!nt?.comp?.d,modo=()=>S?.R?.info?.modo||nt?.comp?.modo||'e',mira=()=>!!nt?.comp&&!jefe()&&modo()==='l';
 const puede=r=>jefe()||!r||r.u===yo;
 const guardaB=()=>{if(!S)return;clearTimeout(S.tB);const s=S,id=nt.id;S.tB=setTimeout(async()=>{s.tB=0;const x=structuredClone({s:s.c.s,o:s.B.o,h:s.B.h,i:s.B.i});await App.compa.guarda();if(S===s)await Datos.put('x:'+id,x).catch(()=>{})},1200)};
 async function entra(n){sale();nt=n;const c=n.comp,s=S={c,R:null,B:{o:{},h:{},i:null},env:new Map,arch:new Map,gente:new Map,turno:0,mal:0};pinta();const x=await Datos.get('x:'+n.id).catch(()=>null);if(S!==s)return;if(x?.s===c.s)s.B={o:x.o||{},h:x.h||{},i:x.i||null};if(c.modo)n.comp.modo=c.modo;conecta(s)}
 function sale(olvida){const s=S;if(!s){nt=null;return}clearTimeout(s.tm);clearTimeout(s.tR);clearInterval(s.lat);s.es?.close();if(s.R?.info)fetch(ya(raiz(s.c)+`/gente/${yo}.json?print=silent`),{method:'DELETE',keepalive:true}).catch(()=>{});clearTimeout(s.tB);if(!olvida){Datos.put('x:'+nt.id,{s:s.c.s,o:s.B.o,h:s.B.h,i:s.B.i}).catch(()=>{})}S=null;nt=null;pinta()}
 async function conecta(s){if(S!==s)return;s.es?.close();clearTimeout(s.tR);const vez=s.vez=(s.vez||0)+1;let u;try{u=await au(raiz(s.c)+'.json')}catch{if(S===s&&s.vez===vez)corta(s,'');return}if(S!==s||s.vez!==vez)return;const es=s.es=new EventSource(u);s.oido=Date.now();
  const llega=e=>{if(S!==s||s.es!==es)return;s.oido=Date.now();let m;try{m=JSON.parse(e.data)}catch{return}if(!m)return;const toda=m.path==='/'&&e.type==='put';
   if(e.type==='put')pon(s,m.path,m.data,toda);else for(const k in m.data)pon(s,(m.path==='/'?'':m.path)+'/'+k,m.data[k]);
   if(!s.R?.info)return s.R&&s.vivo||toda?acabo(s):0;if(toda||!s.vivo){s.vivo=true;s.mal=0;s.por=dicho='';s.todas=true;latido(s)}pinta();pronto(0)};
  es.addEventListener('put',llega);es.addEventListener('patch',llega);es.addEventListener('keep-alive',()=>{s.oido=Date.now()});es.addEventListener('cancel',()=>s.es===es&&corta(s,'reglas'));es.addEventListener('auth_revoked',()=>s.es===es&&corta(s,''));
  es.onerror=()=>{if(S!==s||s.es!==es)return;corta(s,'');if(s.mal>1)averigua(s)};
  clearInterval(s.lat);s.lat=setInterval(()=>{if(S!==s||document.hidden)return;if(s.vivo&&Date.now()-s.oido>75e3)return corta(s,'');latido(s);pinta()},25e3)}
 async function averigua(s){let q='muchos';try{await pide(raiz(s.c)+'/info/v.json')}catch(e){q=await causa(e)}if(S!==s||s.vivo)return;if(q==='muchos'&&s.mal<4||q==='caida'&&s.mal<4)return;if(NOP[q]){s.por=q;clearTimeout(s.tR);s.tR=setTimeout(()=>{if(S===s&&!s.vivo&&!document.hidden)conecta(s)},q==='lleno'?6e5:6e4);pinta();noSePuede(q,s)}else if(q==='reglas'){s.por=q;pinta()}}
 function averigua2(s){s.por='lleno';clearTimeout(s.tR);s.tR=setTimeout(()=>{if(S===s&&!document.hidden)conecta(s)},6e5);pinta();noSePuede('lleno',s)}
 function corta(s,por){if(S!==s)return;s.es?.close();s.vivo=false;s.por=por||(NOP[s.por]?s.por:'');clearTimeout(s.tR);s.tR=setTimeout(()=>{if(!document.hidden&&navigator.onLine)conecta(s)},Math.min(3e4,1500*2**s.mal++));pinta()}
 // guarda en R lo que llegó: R es una copia de lo que hay en internet
 function pon(s,ruta,v,toda){const P=ruta.split('/').filter(Boolean);if(!P.length){s.R=v||{};s.nuevoR=true;if(v?.gente)for(const k in v.gente)oye(s,k,v.gente[k],true);return}
  s.R??={};let q=s.R;for(let i=0;i<P.length-1;i++)q=q[P[i]]&&typeof q[P[i]]==='object'?q[P[i]]:q[P[i]]={};const u=P[P.length-1];if(v==null)delete q[u];else q[u]=v;
  if(P[0]==='gente'){if(P[1])oye(s,P[1],s.R.gente?.[P[1]]);else if(!v)s.gente.clear();return}
  if(P[0]==='o'){if(P[1])(s.toco??=new Set).add(P[1]);else s.todas=true;if(P[2]&&P.length===3){const b=s.env.get(P[1]+'/'+P[2]);if(b){s.env.delete(P[1]+'/'+P[2]);const B=s.B.o[P[1]]??={};if(v)B[P[2]]=v.z;else delete B[P[2]]}}}}
 const oye=(s,k,g,ini)=>{if(k===yo)return;if(!g)s.gente.delete(k);else if(!ini||Math.abs(Date.now()-g.t)<9e4)s.gente.set(k,{...g,v:Date.now()})};
 const presentes=()=>{if(!S?.vivo)return[];for(const[k,g]of S.gente)if(Date.now()-g.v>7e4)S.gente.delete(k);return[...S.gente].map(([k,g])=>({k,i:g.i,n:String(g.n||'Alguien').slice(0,30),p:g.p}))};
 function latido(s){if(S!==s||!s.R?.info)return;s.pg=App.page?.id||'';pide(raiz(s.c)+`/gente/${yo}.json?print=silent`,{method:'PUT',body:JSON.stringify({i:Cuenta.uid,n:App.st.nombre||(jefe()?'Quien compartió':'Alguien'),t:{'.sv':'timestamp'},p:s.pg})}).catch(()=>{})}
 async function acabo(s){if(S!==s)return;const n=nt;if(s.nueva&&Date.now()-s.nueva<2e4&&!s.vivo)return;s.R=null;sale();delete n.comp;await App.guardaNota(n);quita(n.id);App.say(`«${n.t}» ya no se comparte. Tu copia se queda aquí.`,6000);pinta()}

 // ---------- juntar ----------
 let tJ=0;const pronto=ms=>{clearTimeout(tJ);tJ=setTimeout(junta,ms)};
 let va=false,otra=false;
 async function junta(){if(va){otra=true;return}const s=S,n=nt;if(!s?.R?.info||!s.vivo||n.tipo==='doc')return;va=true;otra=false;
  try{const env={};info(s,n);if(!await hojas(s,n,env)){pronto(300);return}const T=s.todas?n.pages:n.pages.filter(p=>p===App.page||s.toco?.has(p.id)||s.sucias?.has(p.id));s.todas=false;const falta=new Set;s.toco=null;s.sucias=null;
   for(const p of[...T]){if(S!==s)return;if(!await hoja(s,n,p,env))falta.add(p.id)}
   if(falta.size){s.toco=new Set([...s.toco||[],...falta]);pronto(350)}guardaB();await envia(s,env)}
  catch(e){console.warn('compartir',e?.code||e);if(S===s){s.todas=true;if(['reglas','lleno','red'].includes(e?.code)||e instanceof TypeError){corta(s,e.code==='reglas'?'reglas':'');if(e.code==='lleno')averigua2(s)}else pronto(4000)}}
  finally{va=false;if(otra&&S)pronto(60)}}
 function info(s,n){const i=s.R.info,b=s.B.i||{};if(jefe()){const P={};if(n.t!==i.t)P.t=n.t;if(JSON.stringify(n.sz||null)!==JSON.stringify(i.sz||null))P.sz=n.sz||null;if(Object.keys(P).length&&Date.now()-(s.tI||0)>3e3){s.tI=Date.now();pide(raiz(s.c)+'/info.json?print=silent',{method:'PATCH',body:JSON.stringify(P)}).catch(()=>{});setTimeout(()=>pronto(0),3200)}}
  else{let c=false;if(i.t&&i.t!==b.t&&i.t!==n.t){n.t=String(i.t).slice(0,120);c=true}const z=Array.isArray(i.sz)&&i.sz.length===2&&i.sz.every(x=>x>=200&&x<=6000)?i.sz:null;if(JSON.stringify(z)!==JSON.stringify(n.sz||null)){if(z)n.sz=z;else delete n.sz;c=true;if(App.note===n)setTimeout(()=>App.note===n&&App.abre(n,n.pages.indexOf(App.page)),50)}
   if(n.comp.modo!==i.modo){const ya=n.comp.modo;n.comp.modo=i.modo;c=true;if(ya)App.say(i.modo==='l'?'Ahora solo puedes mirar este apunte.':'Ya puedes escribir en este apunte.',5000)}if(c)App.guardaNota(n)}
  s.B.i={t:i.t}}
 async function hojas(s,n,env){const R=s.R.hojas||{},B=s.B.h,L=n.pages,ids=new Set(L.map(p=>p.id)),que=p=>(p.tpl||'')+'|'+(p.pc||''),ok=r=>typeof r?.tpl==='string'&&typeof r.pc==='string';let c=false;
  // las que alguien quitó, y las que quitamos aquí
  const fuera=[];for(const p of L)if(!R[p.id]&&B[p.id]!=null&&!s.env.has('h/'+p.id))fuera.push(p);
  for(const id in R)if(!ids.has(id)&&B[id]!=null&&ok(R[id])){if(puede(R[id])&&!mira()){if(!fresco(s,'h/'+id)){env['hojas/'+id]=null;env['o/'+id]=null;s.env.set('h/'+id,Date.now())}}else{App.say('Esa hoja la agregó otra persona: solo la puede quitar quien la puso.',5000);delete B[id]}}
  const nuevas=[];for(const id in R)if(!ids.has(id)&&B[id]==null&&ok(R[id])&&/^[\w-]{1,40}$/.test(id))nuevas.push(id);
  if(fuera.length&&App.compa.ocupada())return false;
  for(const id of nuevas){await trae(s,R[id].tpl);const p={id,m:0,tpl:R[id].tpl,pc:R[id].pc};ZD.set(p,R[id].z);let i=L.length;while(i&&(ZD.get(L[i-1])??R[L[i-1].id]?.z??Infinity)>R[id].z)i--;L.splice(i,0,p);B[id]=que(p);(s.toco??=new Set).add(id);c=true}
  if(S!==s)return false;
  if(fuera.length&&L.length>fuera.length){const act=fuera.includes(App.page),i=L.indexOf(App.page);for(const p of fuera){L.splice(L.indexOf(p),1);delete B[p.id];delete s.B.o[p.id]}c=true;if(act&&App.note===n){await App.compa.suelta();await App.abre(n,Math.max(0,Math.min(L.length-1,i-1)));App.say('La hoja donde estabas la quitó otra persona.',4000)}}
  // plantilla, color y orden
  for(const p of L){const r=R[p.id],a=que(p);if(!r){if(!mira()&&!fresco(s,'h/'+p.id)){await sube(s,p.tpl);env['hojas/'+p.id]={tpl:p.tpl,pc:p.pc,u:yo,z:0};s.env.set('h/'+p.id,Date.now())}continue}
   s.env.delete('h/'+p.id);const b=que(r);if(a!==b){if(B[p.id]===b&&!mira()){if(!fresco(s,'q/'+p.id)){await sube(s,p.tpl);env[`hojas/${p.id}/tpl`]=p.tpl;env[`hojas/${p.id}/pc`]=p.pc;s.env.set('q/'+p.id,Date.now())}continue}if(ok(r)){await trae(s,r.tpl);p.tpl=r.tpl;p.pc=r.pc;c=true;App.compa.papel(p)}}else s.env.delete('q/'+p.id);B[p.id]=b;
   if(ZD.get(p)!==r.z&&ZD.has(p))s.reord=true;ZD.set(p,r.z)}
  if(s.reord&&!App.compa.ocupada()){s.reord=false;const o=[...L].sort((a,b)=>(ZD.get(a)??Infinity)-(ZD.get(b)??Infinity));if(o.some((p,i)=>p!==L[i])){L.splice(0,L.length,...o);c=true;App.compa.orden()}}
  for(const[i,z]of zetas(L.map(p=>env['hojas/'+p.id]?null:ZD.get(p)??null))){const p=L[i];ZD.set(p,z);if(env['hojas/'+p.id])env['hojas/'+p.id].z=z;else if(R[p.id]&&!mira())env[`hojas/${p.id}/z`]=z}
  if(c){await App.guardaNota(n);App.compa.nav()}return true}
 const fresco=(s,k)=>Date.now()-(s.env.get(k)||0)<1e4;
 async function hoja(s,n,p,env){const R=s.R.o?.[p.id]||{},B=s.B.o[p.id]??={},L=await App.compa.lee(p);if(!L||S!==s)return S!==s;const N=nombres(L),quita=new Set,mete=[],vol=[],id=p.id;
  for(const k in R){const r=R[k];if(typeof r?.v!=='string'||typeof r.z!=='number')continue;const o=N.get(k);
   if(o){if(ZD.get(o)==null||B[k]==null)ZD.set(o,r.z);else if(B[k]!==r.z&&ZD.get(o)!==r.z){vol.push([k,B[k],o,ZD.get(o)]);quita.add(o);ZD.set(o,r.z);mete.push(o)}B[k]=r.z;s.env.delete(id+'/'+k);continue}
   if(B[k]!=null&&puede(r)&&!mira()){if(!fresco(s,id+'/'+k)){env[`o/${id}/${k}`]=null;s.env.set(id+'/'+k,Date.now())}continue}
   const x=abreP(r.v);if(!x)continue;KV.set(x,{k:k.split('~')[0],v:r.v});ZD.set(x,r.z);mete.push(x);vol.push([k,B[k]]);B[k]=r.z}
  const suben=[];for(const[k,o]of N){if(R[k])continue;if(B[k]!=null){if(!s.env.has(id+'/'+k))quita.add(o);else if(!fresco(s,id+'/'+k))delete B[k];continue}
   if(o.k==='med'){if(!s.med){s.med=1;App.say('Los audios, videos y archivos PDF pegados no se comparten todavía. Lo demás sí.',6000)}continue}if(!mira()&&!fresco(s,id+'/'+k))suben.push([k,o])}
  for(const k in B)if(!R[k]&&!N.has(k)&&!s.env.has(id+'/'+k))delete B[k];
  if(quita.size||mete.length){for(const o of mete)if(o.k==='img'&&o.id)await trae(s,'u:'+o.id);if(S!==s)return true;mete.sort((a,b)=>ZD.get(a)-ZD.get(b));
   const f=l=>{const r=quita.size?l.filter(o=>!quita.has(o)):[...l];for(const o of mete){const z=ZD.get(o);let i=r.length;while(i&&(ZD.get(r[i-1])??Infinity)>z)i--;r.splice(i,0,o)}return r};
   if(!await App.compa.pon(p,f,quita,mete)){for(const[k,b,o,z]of vol){if(b==null)delete B[k];else B[k]=b;if(o)ZD.set(o,z)}return false}}
  if(!mira()){const F=quita.size||mete.length?await App.compa.lee(p):L;if(F){const M=nombres(F),ks=[...M.keys()],Zs=zetas(ks.map(k=>ZD.get(M.get(k))??null)),set=new Map(suben);for(const[i,z]of Zs){const k=ks[i],o=M.get(k);if(set.has(k)){ZD.set(o,z)}else if(R[k]&&B[k]!=null){ZD.set(o,z);env[`o/${id}/${k}/z`]=z;B[k]=z}}
    for(const[k,o]of suben){if(o.k==='img'&&o.id&&!await sube(s,'u:'+o.id))continue;env[`o/${id}/${k}`]={v:cual(o).v,z:ZD.get(o)??Date.now(),u:yo};s.env.set(id+'/'+k,Date.now())}}}
  return true}
 async function envia(s,env){const K=Object.keys(env);if(!K.length||S!==s)return;let P={},t=0;const va=async()=>{if(!t)return;const b=JSON.stringify(P);P={};t=0;await pide(raiz(s.c)+'.json?print=silent',{method:'PATCH',body:b})};
  try{for(const k of K){P[k]=env[k];t+=k.length+(env[k]?.v?.length||20)+60;if(t>9e5)await va()}await va();s.ult=Date.now();setTimeout(()=>{if(S===s&&s.env.size){s.todas=true;pronto(0)}},10500)}
  catch(e){for(const k of K){const m=/^(?:o\/)?(hojas\/)?([^/]+)(?:\/(.+))?$/.exec(k);s.env.delete(m[1]?'h/'+m[2]:m[2]+'/'+m[3]);s.env.delete('q/'+m[2])}throw e}}

 // ---------- fotos y plantillas: van aparte, para no bajarlas cada vez ----------
 const TOPE=6e6,rutaA=(s,id)=>`https://${s.c.b}/salas/${s.c.s}_a/${id}.json`;
 const a64=b=>new Promise((r,x)=>{const f=new FileReader;f.onload=()=>r(f.result.slice(f.result.indexOf(',')+1));f.onerror=x;f.readAsDataURL(b)});
 async function sube(s,t){if(!t?.startsWith?.('u:'))return true;const id=t.slice(2);if(s.arch.has(id))return s.arch.get(id);const blob=await Datos.archivo(id).catch(()=>null),r=await Datos.get('t:'+id);if(!blob||!r)return false;if(blob.size>TOPE){s.arch.set(id,false);App.say('Una foto pesa demasiado para compartirla. Se queda solo en tu tableta.',5000);return false}
  const ya=await pide(rutaA(s,id).replace('.json','/y.json'));if(!ya)await pide(rutaA(s,id)+'?print=silent',{method:'PUT',body:JSON.stringify({y:blob.type,d:await a64(blob),n:r.n||'',img:!!r.img,...(typeof r.lin==='string'?{lin:r.lin}:{})})});s.arch.set(id,true);return true}
 async function trae(s,t){if(!t?.startsWith?.('u:'))return;const id=t.slice(2);if(!/^[\w-]{1,40}$/.test(id)||await Datos.get('t:'+id))return;const a=await pide(rutaA(s,id)).catch(()=>null);if(!a?.d||!/^image\/(png|jpeg|webp|gif)$/.test(a.y))return;const blob=new Blob([Uint8Array.from(atob(a.d),c=>c.charCodeAt(0))],{type:a.y});await Datos.put('t:'+id,{id,n:String(a.n||'').slice(0,80),...(a.img?{img:true}:{}),...(typeof a.lin==='string'?{lin:a.lin}:{}),m:Date.now(),blob});Datos.marca('t:'+id)}

 // ---------- lo que avisa la aplicación ----------
 // antes de aceptar un cambio: quien no compartió el apunte solo borra o cambia lo suyo
 let avT=0;const avisa=t=>{if(Date.now()-avT>2500){avT=Date.now();App.say(t,4000)}};
 function deja(antes,luego){if(!S||jefe())return luego;if(mira()){avisa('En este apunte solo puedes mirar.');return null}const R=S.R?.o?.[App.page?.id];if(!R)return luego;const Q=new Set(luego),va=antes.filter(o=>!Q.has(o));if(!va.length)return luego;const N=nombres(antes),de=new Map([...N].map(([k,o])=>[o,k])),aj=new Set(va.filter(o=>{const r=R[de.get(o)];return r&&r.u!==yo}));if(!aj.size)return luego;
  avisa('Eso lo escribió otra persona. Solo puedes borrar o cambiar lo tuyo.');const A=new Set(antes);if(luego.some(o=>!A.has(o)))return null;const r=antes.filter(o=>Q.has(o)||aj.has(o));return r.length===antes.length?null:r}
 const cambio=()=>{if(S)pronto(15)};
 // lo que escribieron los demás en la hoja abierta: el borrador y el cambio de tono de un invitado no lo tocan
 function ajenos(){if(!S||jefe())return null;const R=S.R?.o?.[App.page?.id];if(!R)return null;const A=new Set;for(const[k,o]of nombres(App.strokes))if(R[k]&&R[k].u!==yo)A.add(o);return A}
 {const m0=Datos.marca;Datos.marca=(...k)=>{m0.apply(Datos,k);if(!S)return;for(const x of k)if(x[0]==='p')(S.sucias??=new Set).add(x.slice(2));if(k.some(x=>x==='n:'+nt.id||x[0]==='p'))pronto(120)}}
 // al abrir o cerrar un apunte
 function ronda(){const n=App.note,c=n?.comp&&n.tipo!=='doc'&&!n.del?n:null;if(c!==nt){if(c)entra(c);else sale()}else if(S?.vivo&&S.pg!==(App.page?.id||'')){latido(S)}}

 // ---------- compartir y dejar de compartir ----------
 const salas=()=>{try{return JSON.parse(ls(LS))||{}}catch{return{}}},quita=id=>{const L=salas();delete L[id];ls(LS,JSON.stringify(L))};
 const MAL={reglas:'No tienes entrada a este apunte. Habla con quien lo compartió, y revisa que tu cuenta siga invitada.',red:'No me pude conectar. Revisa el internet e intenta otra vez.',...NOP};
 async function comparte(){const n=App.note,b=BASE;if(!n)return;await App.guarda();if(n.tmp)await App.fija();const c={b,s:azar(28),d:1};
  await pide(raiz(c)+'/info.json?print=silent',{method:'PUT',body:JSON.stringify({t:n.t,modo:'e',v:1,...(n.sz?{sz:n.sz}:{})})});n.comp=c;ls(LS,JSON.stringify({...salas(),[n.id]:{b,s:c.s}}));await Datos.put('x:'+n.id,null);await App.guardaNota(n);if(App.note===n)await entra(n)}
 const borraSala=async c=>{await pide(raiz(c)+'.json?print=silent',{method:'DELETE'});await pide(raiz(c)+'_a.json?print=silent',{method:'DELETE'}).catch(()=>{})};
 async function termina(){const n=nt||App.note,c=n?.comp;if(!c)return;if(c.d)await borraSala(c);if(S)S.R=S.c===c&&c.d?null:S.R;sale();delete n.comp;await App.guardaNota(n);quita(n.id)}
 // los apuntes compartidos que se borraron también se borran de internet
 async function borraTodo(){sale();for(const[id,c]of Object.entries(salas())){await borraSala(c);quita(id);const n=App.notes.find(n=>n.id===id);if(n?.comp){delete n.comp;await App.guardaNota(n)}}}
 async function limpia(){if(!Cuenta.adentro())return;for(const[id,c]of Object.entries(salas())){const n=await Datos.get('n:'+id);if(n?.del)await borraSala(c).then(()=>quita(id)).catch(()=>{})}}
 const enlace=c=>location.origin+location.pathname+`#sala=${c.b}~${c.s}`;

 // ---------- entrar con un enlace ----------
 async function llega(){const m=/^#sala=([a-z0-9.-]+)~([A-Za-z0-9]{20,40})$/.exec(location.hash);if(!m)return;history.replaceState(null,'',location.pathname+location.search);if(m[1]!==BASE)return App.say('Ese enlace no es de un apunte compartido.',5000);if(!Cuenta.adentro())return dialogo('Entra con tu cuenta','Para abrir un apunte compartido necesitas entrar. Después toca otra vez el enlace que te mandaron.','','Entrar',async()=>{setTimeout(Cuenta.entra);return true});
  const c={b:m[1],s:m[2]},ya=App.notes.find(n=>!n.del&&!n.tmp&&n.comp?.s===c.s);if(ya){if(Inicio.conCandado(ya.id))return App.say('Ya tienes ese apunte, pero está con candado. Ábrelo desde el inicio.',6000);return App.abre(ya,0)}
  let i,H;try{i=await pide(raiz(c)+'/info.json');H=await pide(raiz(c)+'/hojas.json')}catch(e){return dialogo('No pude abrir el apunte',MAL[await causa(e)]||MAL.red)}if(!i)return dialogo('Este apunte ya no se comparte','Pídele a quien te lo mandó un enlace nuevo.');
  const t=String(i.t||'Apunte compartido').slice(0,120),nom=h('input',{type:'text',maxLength:30,value:App.st.nombre||'',placeholder:'Tu nombre'});nom.setAttribute('aria-label','Tu nombre');
  dialogo('Te invitaron a un apunte',`«${t}». ${i.modo==='l'?'Puedes mirarlo.':'Puedes escribir en él. Lo que escribas lo verán los demás.'} ¿Con qué nombre te ven?`,nom,'Entrar',async()=>{const v=nom.value.trim();if(!v){nom.focus();return false}if(v!==App.st.nombre){App.st.nombre=v;App.ajustes();if($('nombre'))$('nombre').value=v}
   const n=App.notaNueva('','');delete n.tmp;n.t=t;n.comp={...c,modo:i.modo};if(Array.isArray(i.sz)&&i.sz.length===2)n.sz=i.sz;else delete n.sz;const s={c,arch:new Map},L=Object.entries(H||{}).filter(([k,p])=>/^[\w-]{1,40}$/.test(k)&&typeof p?.tpl==='string'&&typeof p.pc==='string').sort((a,b)=>a[1].z-b[1].z);
   if(L.length){for(const[,p]of L)await trae(s,p.tpl);n.pages=L.map(([id,p])=>({id,m:0,tpl:p.tpl,pc:p.pc}))}else n.pages.length=1;
   // las hojas ya se conocen: si después falta alguna es porque la quitaron
   await Datos.put('x:'+n.id,{s:c.s,o:{},h:L.length?Object.fromEntries(n.pages.map(p=>[p.id,p.tpl+'|'+p.pc])):{[n.pages[0].id]:'nueva'},i:null});App.notes.push(n);await App.guardaNota(n);await App.abre(n,0);return true})}
 function dialogo(t,p,campo,si,f){$('cdlg')?.remove();const d=h('dialog',{id:'cdlg'}),ci=()=>{d.close();d.remove()},w=h('div',{className:'wrap'},h('button',{className:'b',type:'button',textContent:si?'Ahora no':'Entendido',onclick:ci})),q=h('p',{textContent:p});if(si)w.append(h('button',{className:'b p',textContent:si}));const fo=h('form',{onsubmit:async e=>{e.preventDefault();if(!si)return ci();const b=w.lastChild;b.disabled=true;b.textContent='Un momento…';try{if(await f())return ci()}catch(e){console.warn(e);q.textContent=MAL.red}b.disabled=false;b.textContent=si}},h('h2',{textContent:t}),q,campo||'',w);d.append(fo);document.body.append(d);d.showModal();campo?.focus()}

 // ---------- el panel y las personas ----------
 let ocup=false,ver='';
 async function haz(b,f){if(ocup)return;ocup=true;b.disabled=true;try{await f()}catch(e){console.warn('compartir',e);const q=await causa(e),t=$('cot');if(NOP[q]){if(t)t.textContent='';dialogo('No se puede compartir por ahora',NOP[q]+' Tu apunte sigue guardado en este equipo.')}else if(t)t.textContent=MAL[q]||MAL.red}finally{ocup=false;b.disabled=false}}
 function panel(){const C=$('cocu');if(!C||$('pComp').hidden)return;const n=App.note,c=n?.comp,v=[n?.id,!!c,c?.s,S?.R?.info?.modo,Cuenta.adentro(),Object.keys(S?.R?.fuera||{})].join();const p=(t,x={})=>h('p',{textContent:t,...x}),bt=(t,f,pr)=>{const x=h('button',{className:'b'+(pr?' p':''),textContent:t});x.onclick=()=>f(x);return x};
  if(v!==ver){ver=v;const t=p('',{id:'cot'});t.setAttribute('role','status');
   if(!n)C.replaceChildren(p('Abre un apunte para compartirlo.'));
   else if(!Cuenta.adentro())C.replaceChildren(p('Para escribir con alguien necesitas entrar con tu cuenta.'),h('div',{className:'wrap'},bt('Entrar',()=>{App.panel();Cuenta.entra()},true)));
   else if(n.tipo==='doc')C.replaceChildren(p('Por ahora se comparten los apuntes con hojas. Los documentos tipo Word, todavía no.'));
   else if(!c&&(Candado.tiene(n)||App.compa.guardada(n)))C.replaceChildren(p('Este apunte tiene candado, o está en una carpeta con candado. Quítaselo para poder compartirlo.'));
   else if(!c)C.replaceChildren(p('Crea un enlace y mándaselo a quien quieras. Escriben en este apunte al mismo tiempo, y cada quien borra solo lo suyo. Tú puedes borrar todo.'),h('div',{className:'wrap'},bt('Compartir este apunte',x=>haz(x,async()=>{t.textContent='Creando el enlace…';await comparte();ver='';panel()}),true)),t,h('small',{textContent:'Este apunte se guardará también en internet (Firebase) mientras lo compartas. Solo entra quien tenga el enlace y una cuenta invitada a la aplicación.'}));
   else if(c.d){const u=enlace(c),q=h('div',{id:'coq',hidden:true}),mo=(v,x)=>{const y=bt(x,z=>haz(z,async()=>{await pide(raiz(c)+'/info/modo.json?print=silent',{method:'PUT',body:JSON.stringify(v)});if(S?.R?.info)S.R.info.modo=v;ver='';panel()}));y.setAttribute('aria-pressed',(S?.R?.info?.modo||'e')===v);return y};
    const fin=bt('Dejar de compartir',x=>{if(!x.dataset.s){x.dataset.s=1;x.textContent='¿Seguro? Toca otra vez';setTimeout(()=>{delete x.dataset.s;x.textContent='Dejar de compartir'},4000);return}haz(x,async()=>{await termina();ver='';panel();App.say('Listo, ya no se comparte. Cada quien se queda con su copia.',5000)})});
    C.replaceChildren(p('',{id:'coe'}),h('div',{className:'wrap'},navigator.share?bt('Mandar el enlace',()=>navigator.share({title:n.t,text:`Escribe conmigo en «${n.t}»`,url:u}).catch(()=>{}),true):'',bt('Copiar el enlace',async()=>{try{await navigator.clipboard.writeText(u);App.say('Enlace copiado. Pégalo en un mensaje.',3500)}catch{t.textContent=u}},!navigator.share),bt('Código QR',()=>qr(q,u))),q,t,h('h3',{textContent:'Los demás pueden'}),h('div',{className:'wrap',id:'comod'},mo('e','Escribir'),mo('l','Solo mirar')),h('h3',{textContent:'Quién está aquí'}),h('div',{className:'wrap',id:'cog'}),...sacadas(c,x=>haz(x.b,x.f)),h('div',{className:'wrap'},fin))}
   else{const fin=bt('Salir del apunte compartido',x=>{if(!x.dataset.s){x.dataset.s=1;x.textContent='¿Salir? Te quedas con la copia. Toca otra vez';setTimeout(()=>{delete x.dataset.s;x.textContent='Salir del apunte compartido'},4000);return}haz(x,async()=>{await termina();ver='';panel();App.say('Saliste. Tu copia se queda aquí.',4000)})});C.replaceChildren(p('',{id:'coe'}),t,h('h3',{textContent:'Quién está aquí'}),h('div',{className:'wrap',id:'cog'}),h('div',{className:'wrap'},fin))}}
  if($('coe'))$('coe').textContent=dice()+(n?.comp?.d&&Candado.tiene(n)?' Ojo: el candado no protege lo que ya compartiste.':'');if($('cog')){const G=presentes();$('cog').replaceChildren(...(G.length?G.flatMap(g=>[chapa(g),...(n?.comp?.d&&g.i&&g.i!==Cuenta.uid?[saca(n.comp,g)]:[])]):[p(S?.vivo?'Por ahora solo tú.':'Todavía no se sabe.')]))}}
 const dice=()=>!S?'':S.vivo?mira()?'Conectado. Puedes mirar, no escribir.':'Conectado. Lo que escriben sale aquí en un momento.':S.por&&MAL[S.por]?MAL[S.por]+(NOP[S.por]?SIGUE:''):navigator.onLine?'Conectando…':'Sin internet. Puedes seguir escribiendo: se junta cuando vuelva.';
 // quien compartió puede sacar a una persona, y volver a dejarla entrar
 function saca(c,g){const b=h('button',{className:'b',textContent:'Sacar a '+g.n});b.onclick=()=>{if(b.dataset.s)return haz(b,async()=>{await pide(raiz(c)+`/fuera/${g.i}.json?print=silent`,{method:'PUT',body:JSON.stringify(g.n)});await pide(raiz(c)+`/gente/${g.k}.json?print=silent`,{method:'DELETE'});App.say(g.n+' ya no puede entrar a este apunte.',4500)});b.dataset.s=1;b.textContent='¿Sacar a '+g.n+'? Toca otra vez'};return b}
 function sacadas(c,z){const F=Object.entries(S?.R?.fuera||{});return F.length?[h('h3',{textContent:'Personas que sacaste'}),h('div',{className:'wrap'},...F.map(([u,n])=>{const b=h('button',{className:'b',textContent:`Dejar entrar a ${String(n).slice(0,30)}`});b.onclick=()=>z({b,f:()=>pide(raiz(c)+`/fuera/${u}.json?print=silent`,{method:'DELETE'})});return b}))]:[]}
 const tono=k=>parseInt(cyr(k,3).slice(0,6),36)%360;
 function chapa(g){const i=nt.pages.findIndex(p=>p.id===g.p),b=h('button',{className:'b cch'},h('i',{textContent:g.n[0].toUpperCase()}),h('span',{textContent:g.n+(i>=0?` · hoja ${i+1}`:'')}));b.firstChild.style.background=`hsl(${tono(g.k)} 70% 82%)`;b.onclick=()=>{const j=nt?.pages.findIndex(p=>p.id===g.p);if(j>=0){App.panel();App.vuelveA(j)}};return b}
 async function qr(q,u){if(!q.hidden){q.hidden=true;return}if(!window.qrcode)await new Promise((r,x)=>document.head.append(h('script',{src:'qr.js',onload:r,onerror:x})));const c=qrcode(0,'M');c.addData(u);c.make();q.innerHTML=c.createSvgTag({cellSize:5,margin:12,scalable:true});q.hidden=false}
 function pinta(){const e=$('cog0');if(!e)return;const G=presentes();e.hidden=!nt;$('comp')?.classList.toggle('on',!!nt);if(nt){e.className=S?.vivo?'viva':'';e.replaceChildren(...G.slice(0,4).map(g=>{const i=h('i',{textContent:g.n[0].toUpperCase()});i.style.background=`hsl(${tono(g.k)} 70% 82%)`;return i}),h('span',{textContent:!S?.vivo?(NOP[S?.por]?'Sin compartir por ahora':navigator.onLine?'Conectando…':'Sin internet'):G.length===1?G[0].n+' está aquí':G.length?`${G.length} personas aquí`:'Compartido'}));e.setAttribute('aria-label','Apunte compartido: '+e.textContent)}panel()}
 function abreP2(){if($('pComp').hidden)ver='';App.panel('pComp');panel();$('pComp').scrollTop=0}
 function arma(){const s=h('section',{className:'pop',id:'pComp',hidden:true},h('div',{className:'top'},h('h2',{textContent:'Escribir con alguien'}),h('button',{className:'t',textContent:'✕',ariaLabel:'Cerrar',onclick:()=>App.panel()})),h('div',{id:'cocu'}));$('pNotas').after(s);App.PANS.push('pComp');
  const b=h('button',{className:'t',id:'comp',ariaLabel:'Escribir con alguien',onclick:()=>$('pComp').hidden?abreP2():App.panel()});b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2.500 20c0-3.600 2.900-6 6.500-6s6.500 2.400 6.500 6M16 4.300a3.500 3.500 0 0 1 0 6.500M18 14.500c2.200.8 3.500 2.800 3.500 5.500"/></svg>';$('ajusta').before(b);$('pNotas').querySelector('.top').after(h('button',{className:'b p',id:'compb',textContent:'Escribir con alguien',onclick:abreP2}));const re=App.recarga;App.recarga=async()=>{sale(true);for(const n of await Datos.todos('n:'))if(n?.comp)await Datos.put('x:'+n.id,null);return re.call(App)};
  const g=h('button',{id:'cog0',hidden:true,onclick:abreP2});$('vista').append(g);
  setInterval(ronda,350);Cuenta.listo.then(()=>setTimeout(()=>llega().catch(e=>console.warn('entrar',e)),900));addEventListener('hashchange',()=>llega().catch(()=>{}));
  const vuelve=()=>{if(S&&!document.hidden&&navigator.onLine&&(!S.vivo||Date.now()-S.oido>4e4)){S.mal=NOP[S.por]?1:0;conecta(S)}};addEventListener('online',vuelve);addEventListener('offline',()=>S&&corta(S,''));document.addEventListener('visibilitychange',()=>{if(!document.hidden)vuelve()});addEventListener('pagehide',()=>{if(S)fetch(ya(raiz(S.c)+`/gente/${yo}.json?print=silent`),{method:'DELETE',keepalive:true}).catch(()=>{})});setTimeout(()=>limpia().catch(()=>{}),4000)}
 return{arma,borraTodo,cambio,ajenos,deja,mira,zetas,nombres,get S(){return S}}})();
window.Compa=Compa;
