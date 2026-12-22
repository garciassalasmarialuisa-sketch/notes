// Separa lo principal del fondo con el modelo IS-Net (Apache 2.0). Corre en la tableta; la foto no sale de ella.
import*as ort from'./habla/ort.mjs';import{baja}from'./partes.js';
const u=p=>new URL(p,import.meta.url).href,Z=640;let S=null;
async function abre(avisa){const m=await baja(u('./fondo/'),'fondo','1',avisa),o=await baja(u('./habla/'),'habla3','1',()=>{},['ort']);ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmBinary=await new Response(new Blob([o.ort]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();return ort.InferenceSession.create(m.mod,{executionProviders:['wasm'],graphOptimizationLevel:'all',extra:{session:{disable_quant_qdq:'1'}}})}
// px: foto de 640 x 640 en RGBA. Devuelve qué tanto es de lo principal cada punto (0 a 1).
async function separa(px){const n=Z*Z,x=new Float32Array(3*n);for(let i=0;i<n;i++)for(let c=0;c<3;c++)x[c*n+i]=px[i*4+c]/255-.5;const r=await S.run({[S.inputNames[0]]:new ort.Tensor('float32',x,[1,3,Z,Z])}),y=r[S.outputNames[0]].data;let a=1e9,b=-1e9;for(const v of y){if(v<a)a=v;if(v>b)b=v}const o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=b-a>.2?(y[i]-a)/(b-a):y[i];return o}
let cola=Promise.resolve();
export const atiende=(d,resp)=>cola=cola.then(async()=>{try{S??=await abre(p=>resp({p}));const m=await separa(d.px);resp({id:d.id,m},[m.buffer])}catch(e){resp({id:d.id,error:String(e?.message||e).slice(0,160),baja:!!e?.baja})}});
if(typeof WorkerGlobalScope!=='undefined'){onmessage=e=>atiende(e.data,(m,t)=>postMessage(m,t||[]));postMessage({vivo:1})}
