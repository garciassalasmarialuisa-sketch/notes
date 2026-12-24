// Lee letra a mano dentro de la tableta con PP-OCRv5 (PaddleOCR, licencia Apache 2.0). Lo escrito no sale de ella.
import*as ort from'./voz/habla/ort.mjs';
const u=p=>new URL(p,import.meta.url).href,AL=48,VER='letra/1',MOT='letra/ort1';let S=null,C=null;
const base=new Promise(r=>{try{const q=indexedDB.open('apuntes-voz',1);q.onupgradeneeded=()=>q.result.createObjectStore('w');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const kv=async(m,f)=>{const d=await base;if(!d)return null;return new Promise(r=>{try{const t=d.transaction('w',m),q=f(t.objectStore('w'));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>r(null)}catch{r(null)}})};
const infla=b=>new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
const trae=async(k,f)=>{let g=await kv('readonly',s=>s.get(k));if(!(g?.size>1e6)){const r=await fetch(u(f));if(!r.ok)throw new Error(f+' '+r.status);g=await r.blob();if(g.size<1e6)throw new Error(f+' incompleto');await kv('readwrite',s=>s.put(g,k))}return infla(g)};
async function abre(){ const[m,l,o]=await Promise.all([trae(VER,'lector-letra.bin'),fetch(u('lector-letras.json')).then(r=>r.json()),trae(MOT,'lector-motor.bin')]);C=['',...l,' '];ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmBinary=o;return ort.InferenceSession.create(new Uint8Array(m),{executionProviders:['wasm'],graphOptimizationLevel:'all',logSeverityLevel:3})}
// px: un renglón de 48 de alto en RGBA. Devuelve el texto, qué tan segura es cada letra y en qué punto del ancho va
async function lee({px,w}){const n=AL*w,x=new Float32Array(3*n);for(let i=0;i<n;i++)for(let c=0;c<3;c++)x[c*n+i]=px[i*4+2-c]/127.5-1;const r=await S.run({[S.inputNames[0]]:new ort.Tensor('float32',x,[1,3,AL,w])}),y=r[S.outputNames[0]],[,T,K]=y.dims,d=y.data;let t='',an=0;const s=[],en=[];
 for(let i=0;i<T;i++){let k=0,m=-1;for(let j=0,o=i*K;j<K;j++)if(d[o+j]>m){m=d[o+j];k=j}if(k&&k!==an&&C[k]){for(const c of C[k]){t+=c;s.push(m);en.push((i+.5)/T)}}an=k}return{t,s,en}}
let cola=Promise.resolve();onmessage=({data:d})=>{cola=cola.then(async()=>{try{S??=await abre();const t0=performance.now(),r=d.L?[]:null;if(r)for(const l of d.L)r.push(await lee(l));postMessage({id:d.id,r,ms:performance.now()-t0})}catch(e){postMessage({id:d.id,error:String(e?.message||e).slice(0,160)})}})};postMessage({vivo:1});
