// Guardado: primero en la tableta (IndexedDB) y luego en la cuenta (base privada de la página).
const Datos=(()=>{
 let idb=null,mem=new Map,db=null,assets=null,U='',ok=false;const dirty=new Set;let busy=false,timer=0,onEstado=()=>{};
 const abre=new Promise(r=>{try{const q=indexedDB.open(window.BASEDATOS||'apuntes-rosa',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>{idb=q.result;r()};q.onerror=()=>r()}catch{r()}});
 const op=async(m,f)=>{await abre;if(!idb)return null;return new Promise((r,x)=>{const t=idb.transaction('kv',m),q=f(t.objectStore('kv'));t.oncomplete=()=>r(q?.result);t.onerror=t.onabort=()=>x(t.error)})};
 const get=async k=>{await abre;return idb?op('readonly',s=>s.get(k)):mem.get(k)};
 const put=async(k,v)=>{await abre;return idb?op('readwrite',s=>s.put(v,k)):void mem.set(k,v)};
 const todos=async p=>{await abre;if(!idb)return[...mem].filter(([k])=>k.startsWith(p)).map(x=>x[1]);return op('readonly',s=>s.getAll(IDBKeyRange.bound(p,p+'\uffff')))};
 // solo para lo que se puede volver a calcular (lo leído por el buscador)
 const quita=async k=>{if(!k.startsWith('b:'))return;await abre;return idb?op('readwrite',s=>s.delete(k)):void mem.delete(k)};
 const col=n=>db.collection(U+'/lists/'+n);
 const zip=async o=>{const b=new Uint8Array(await new Response(new Blob([JSON.stringify(o)]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());let s='';for(let i=0;i<b.length;i+=8190)s+=btoa(String.fromCharCode(...b.subarray(i,i+8190)));return s};
 const unzip=async s=>{const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0));return JSON.parse(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text())};
 const CH=200000;
 async function subeHoja(id){const r=await get('p:'+id);if(!r)return;const z=await zip(r.ink),n=Math.max(1,Math.ceil(z.length/CH));for(let i=n-1;i>=0;i--)await col('hojas').doc(id+'_'+i).set({m:r.m,n,d:z.slice(i*CH,i*CH+CH)})}
 async function bajaHoja(id){const c=col('hojas'),a=await c.doc(id+'_0').get();if(!a.exists)return null;const{m,n,d}=a.data();let z=d;for(let i=1;i<n;i++){const s=await c.doc(id+'_'+i).get();if(!s.exists||s.data().m!==m)return null;z+=s.data().d}return{m,ink:await unzip(z)}}
 // audio: por pedazos en la base (la cuenta no recibe archivos de sonido); lo demás va como archivo
 const TIPOS=/^(image\/(png|jpeg|gif|webp)|video\/(mp4|webm)|application\/pdf)$/,PZ=150000;
 const b64=b=>{let s='';for(let i=0;i<b.length;i+=8190)s+=btoa(String.fromCharCode(...b.subarray(i,i+8190)));return s};
 async function subePlant(id){let t=await get('t:'+id);if(!t)return;const fija=async d=>{t={...await get('t:'+id),...d};await put('t:'+id,t)};
  if(t.med&&t.blob&&!t.asset&&!t.partes&&!t.solo){if(t.med==='audio'){if(t.blob.size>6291456)await fija({solo:'grande'});else{const u=new Uint8Array(await t.blob.arrayBuffer()),n=Math.ceil(u.length/PZ);for(let i=0;i<n;i++)await col('archivos').doc(id+'_'+i).set({d:b64(u.subarray(i*PZ,i*PZ+PZ))});await fija({partes:n})}}else if(t.blob.size>33554432)await fija({solo:'grande'});else if(!TIPOS.test(t.blob.type))await fija({solo:'tipo'})}
  if(!t.asset&&t.blob&&!t.del&&!t.partes&&!t.solo){if(!assets)throw{code:'sin-archivos'};try{await fija({asset:(await assets.upload(t.blob)).id})}catch(e){if(!t.med||!['unsupported_type','too_large'].includes(e?.code))throw e;await fija({solo:e.code})}}const{blob,...r}=t;await col('plantillas').doc(id).set(r)}
 async function subeCita(id){const c=await get('c:'+id);if(c)await col('pendientes').doc(id).set(c)}
 async function subeGuardado(id){const s=await get('s:'+id);if(s)await col('guardados').doc(id).set(s)}
 async function empuja(){clearTimeout(timer);if(!ok||busy||!dirty.size)return;busy=true;onEstado('subiendo');let mal=null;
  for(const k of[...dirty].sort((a,b)=>(a[0]==='n')-(b[0]==='n'))){const id=k.slice(2);dirty.delete(k);try{if(k[0]==='p')await subeHoja(id);else if(k[0]==='t')await subePlant(id);else if(k[0]==='c')await subeCita(id);else if(k[0]==='s')await subeGuardado(id);else{const n=await get(k);if(n)await col('notas').doc(id).set(n)}}catch(e){dirty.add(k);mal=e;if(['revoked','not_granted'].includes(e?.code)){ok=false;break}if(k[0]==='p')break}}
  busy=false;await put('sucio',[...dirty]).catch(()=>{});onEstado(mal?(mal.code==='quota_exceeded'?'lleno':'pendiente'):'guardado');if(ok&&dirty.size)timer=setTimeout(empuja,mal?30000:1500)}
 return{quita,get,put,todos,hay:()=>ok,persiste:()=>!!idb,
  marca(...k){k.forEach(x=>dirty.add(x));put('sucio',[...dirty]).catch(()=>{});clearTimeout(timer);if(ok)timer=setTimeout(empuja,3500)},empuja,
  estado(f){onEstado=f},
  async hoja(id,m){const l=await get('p:'+id);if(l&&l.m>=m)return l;if(ok){const r=await bajaHoja(id).catch(()=>null);if(r&&(!l||r.m>l.m)){await put('p:'+id,r);return r}}return l?{...l,vieja:l.m<m}:null},
  async archivo(id){const t=await get('t:'+id);if(!t)return null;if(t.blob)return t.blob;if(t.asset){const r=await fetch('/_blob/'+t.asset);if(!r.ok)return null;t.blob=await r.blob()}else if(t.partes&&ok){const L=[];for(let i=0;i<t.partes;i++){const s=await col('archivos').doc(id+'_'+i).get();if(!s.exists)return null;L.push(Uint8Array.from(atob(s.data().d),c=>c.charCodeAt(0)))}t.blob=new Blob(L,{type:t.tipo||'audio/mpeg'})}else return null;await put('t:'+id,t).catch(()=>{});return t.blob},
  async imagen(id){const b=await this.archivo(id);return b?createImageBitmap(b):null},
  async conecta(){for(const k of await get('sucio').catch(()=>[])||[])dirty.add(k);if(!window.claude?.use)return false;const[d,u,a]=await Promise.all(['db','user','assets'].map(n=>claude.use(n).catch(()=>null)));const id=await u?.id?.();if(!d||!id)return false;db=d;assets=a;U='data/users/'+id;ok=true;return true},
  async trae(){if(!ok)return null;const[n,t,c,g]=await Promise.all([col('notas').get(),col('plantillas').get(),col('pendientes').get(),col('guardados').get().catch(()=>null)]);
   if(g){for(const s of g.docs){const r=s.data(),l=await get('s:'+s.id);if(!l||r.m>l.m)await put('s:'+s.id,structuredClone(r));else if(l.m>r.m)dirty.add('s:'+s.id)}if(!g.metadata.fromCache)for(const l of await todos('s:'))if(!g.docs.some(s=>s.id===l.id))dirty.add('s:'+l.id)}
   let cambio=false;for(const s of c.docs){const r=s.data(),l=await get('c:'+s.id);if(!l||r.m>l.m){await put('c:'+s.id,structuredClone(r));cambio=true}else if(l.m>r.m)dirty.add('c:'+s.id)}
   if(!c.metadata.fromCache)for(const l of await todos('c:'))if(!c.docs.some(s=>s.id===l.id))dirty.add('c:'+l.id);
   for(const s of t.docs){const r=s.data(),l=await get('t:'+s.id);if(!l||r.m>l.m)await put('t:'+s.id,{...r,blob:l?.blob})}
   const rem=new Set;
   for(const s of n.docs){const r=structuredClone(s.data()),l=await get('n:'+s.id);rem.add(s.id);
    if(!l||r.m>l.m){for(const p of r.pages||[]){const q=l?.pages.find(x=>x.id===p.id);if(q&&q.m>p.m){Object.assign(p,q);dirty.add('n:'+s.id).add('p:'+p.id)}}await put('n:'+s.id,r);cambio=true}
    else if(l.m>r.m){for(const p of l.pages||[]){const q=r.pages.find(x=>x.id===p.id);if(q&&q.m>p.m)Object.assign(p,q),cambio=true;else if(p.m&&(!q||q.m<p.m))dirty.add('p:'+p.id)}await put('n:'+s.id,l);dirty.add('n:'+s.id)}}
   if(!n.metadata.fromCache)for(const l of await todos('n:'))if(!rem.has(l.id)){dirty.add('n:'+l.id);[...l.pages||[],...l.hojas||[],...l.docp?[l.docp]:[]].forEach(p=>p.m&&dirty.add('p:'+p.id))}
   if(!t.metadata.fromCache)for(const l of await todos('t:'))if(!t.docs.some(s=>s.id===l.id))dirty.add('t:'+l.id);
   empuja();return cambio}}
})();
