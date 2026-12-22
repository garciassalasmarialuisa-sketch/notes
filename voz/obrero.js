// Corre aparte para no congelar la hoja. Modelo Whisper (OpenAI) con Transformers.js; todo sale de los archivos de la app.
import{pipeline,env}from'./transformers.min.js';
const aqui=new URL('./',import.meta.url).href;
env.allowRemoteModels=false;env.allowLocalModels=true;env.localModelPath=aqui;env.useBrowserCache=false;env.backends.onnx.wasm.wasmPaths=aqui;env.backends.onnx.wasm.proxy=false;
// los archivos grandes van partidos: lista.json dice en cuántas partes
let lista=null,bajado=0;const avisa=n=>{bajado+=n;postMessage({p:Math.min(99,Math.round(bajado/lista.total*100))})};
// y quedan guardados en la tableta para no bajarlos otra vez; si no hay espacio, se bajan de nuevo
const base=new Promise(r=>{try{const q=indexedDB.open('apuntes-voz',1);q.onupgradeneeded=()=>q.result.createObjectStore('w');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const kv=async(m,f)=>{const d=await base;if(!d)return null;return new Promise(r=>{try{const t=d.transaction('w',m),q=f(t.objectStore('w'));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>r(null)}catch{r(null)}})};
env.useCustomCache=true;env.customCache={async match(k){const f=String(k).split('/whisper/')[1];if(!f)return;lista??=await(await fetch(aqui+'whisper/lista.json')).json();const n=lista.partes[f];if(!n)return;const L=[];for(let i=0;i<n;i++){const c=await kv('readonly',s=>s.get(f+i));if(c){L.push(c);avisa(c.size);continue}const desde=L.length,r=await fetch(`${aqui}whisper/${f}.${i}.bin`);if(!r.ok)throw new Error('Falta '+f);const e=r.body.getReader();for(;;){const{done,value}=await e.read();if(done)break;L.push(value);avisa(value.length)}const p=new Blob(L.splice(desde));L.push(p);await kv('readwrite',s=>s.put(p,f+i))}const b=new Blob(L);return new Response(b,{headers:{'content-length':b.size}})},async put(){}};
let asr=null;
// el motor va comprimido; se guarda así y se abre al usarlo
async function motor(){const k='motor/1',g=await kv('readonly',s=>s.get(k));let b=g;if(!b){const r=await fetch(aqui+'motor.gz.bin');if(!r.ok)throw new Error('Falta el motor');b=await r.blob()}const a=await new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();if(!g)await kv('readwrite',s=>s.put(b,k));env.backends.onnx.wasm.wasmBinary=a}
onmessage=async({data:d})=>{try{if(!asr)await motor();asr??=await pipeline('automatic-speech-recognition','whisper',{dtype:'q8',device:'wasm'});if(d.carga)return postMessage({t:''});
 const r=await asr(d.a,{...(d.idioma?{language:d.idioma}:{}),task:'transcribe',no_repeat_ngram_size:6});postMessage({t:r.text})}catch(e){postMessage({error:String(e?.message||e)})}};
