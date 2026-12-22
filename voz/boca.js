// La voz de Baozi: modelo Supertonic 3 (Supertone, licencia OpenRAIL-M, ver habla/LICENCIA.txt) con ONNX Runtime. Corre en la tableta; el texto no sale de ella.
import*as ort from'./habla/ort.mjs';
import{baja,olvida}from'./partes.js';
const aqui=new URL('./habla/',import.meta.url).href;let S=null;
const infla=async b=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
async function abre(avisa){const B=await baja(aqui,'habla3','1',avisa);const saca=async k=>{const r=await infla(B[k]);delete B[k];return r};ort.env.wasm.numThreads=1;ort.env.wasm.proxy=false;ort.env.wasm.wasmBinary=(await saca('ort')).buffer;const o={executionProviders:['wasm']},R={};for(const k of['dp','te','ve','vo'])R[k]=await ort.InferenceSession.create(await saca(k),o);
 const r={...R,U:new Int32Array((await saca('letras')).buffer),V:new Float32Array((await saca('voces')).buffer)};olvida('boca/');return r}
const T=(t,d,s)=>new ort.Tensor(t,d,s),uno=(s,r)=>r[s.outputNames[0]];
// lo cancelado se suelta entre paso y paso
let fuera=0;const respira=()=>new Promise(r=>{const c=new MessageChannel;c.port1.onmessage=()=>{c.port1.close();r()};c.port2.postMessage(0)});
async function sonido({id,t,v=1,vel=1,pasos=5,lang='es'}){const{dp,te,ve,vo,U,V}=S,n=[...`<${lang}>${t.normalize('NFKD')}</${lang}>`].map(c=>U[c.codePointAt(0)]).filter(x=>x>=0),L=n.length,ids=T('int64',BigInt64Array.from(n,BigInt),[1,L]),tm=T('float32',new Float32Array(L).fill(1),[1,1,L]),st=T('float32',V.slice(v*12800,(v+1)*12800),[1,50,256]),sd=T('float32',V.slice(128000+v*128,128128+v*128),[1,8,16]);
 const D=uno(dp,await dp.run({text_ids:ids,style_dp:sd,text_mask:tm})).data[0]/vel,emb=uno(te,await te.run({text_ids:ids,style_ttl:st,text_mask:tm})),N=Math.max(1,Math.ceil(D*44100/3072));let x=new Float32Array(144*N);for(let i=0;i<x.length;i++)x[i]=Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2831853*Math.random());
 const lm=T('float32',new Float32Array(N).fill(1),[1,1,N]),tot=T('float32',new Float32Array([pasos]),[1]);for(let s=0;s<pasos;s++){await respira();if(id&&id===fuera)throw new Error('cancelado');x=uno(ve,await ve.run({noisy_latent:T('float32',x,[1,144,N]),text_emb:emb,style_ttl:st,latent_mask:lm,text_mask:tm,current_step:T('float32',new Float32Array([s]),[1]),total_step:tot})).data}
 return uno(vo,await vo.run({latent:T('float32',x,[1,144,N])})).data.slice(0,Math.floor(D*44100))}
const F=441; // pedacitos de 10 ms
// mismo volumen en todas las frases, para que no suba y baje
function nivela(w){let p=0,s=0,k=0;for(let i=0;i<w.length;i++){const a=Math.abs(w[i]);if(a>p)p=a;if(a>.02){s+=a*a;k++}}if(p<.01)return 0;const g=Math.min(.89/p,Math.max(.5,Math.min(3,.165/Math.sqrt(s/Math.max(1,k)))));for(let i=0;i<w.length;i++)w[i]*=g;return k*g}
const picos=(w,u=.009)=>{const V=[];for(let i=0;i<Math.floor(w.length/F);i++){let m=0;for(let j=i*F;j<i*F+F;j++){const a=Math.abs(w[j]);if(a>m)m=a}V.push(m>u)}return V};
async function dice(d){const t0=performance.now(),letras=(d.t.match(/[\p{L}\p{N}]/gu)||[]).length;let w=await sonido(d);nivela(w);
 // si se tragó palabras (quedó casi callada, o con un hueco largo en la mitad), lo intenta otra vez y deja la mejor
 const nota=w=>{const V=picos(w,.035);let a=V.indexOf(true),b=V.lastIndexOf(true),h=0,k=0,s=0;if(a<0)return 99;for(let i=a;i<=b;i++)if(V[i]){s++;k=0}else h=Math.max(h,++k);const q=s*.01*d.vel/letras;return(q<.029?1+(.029-q)*50:0)+(h>110||h>70&&q<.045?1+h/200:0)};
 const t1=performance.now()-t0,n0=letras>3?nota(w):0;let n=n0,rep=0;// una sola repetición (dos si es rápido), para no dejar a nadie esperando
 for(;rep<(t1<1500?2:1)&&n>(t1<4000?.15:.8);rep++){const o=await sonido({...d,pasos:Math.max(5,d.pasos)});nivela(o);const m=nota(o);if(m<n){w=o;n=m}}
 return{w:junta(w),ms:performance.now()-t0,rep}}
// recorta los silencios largos sin tocar las letras suaves, y une los pedazos sin chasquidos
function junta(w){const V=picos(w),n=V.length,Q=picos(w,.02);let a=V.indexOf(true),b=V.lastIndexOf(true);if(a<0)return w.slice(0,F);a=Math.max(0,a-5);b=Math.min(n-1,b+9);const Z=[];let i=a,ini=a;while(i<=b){if(Q[i]){i++;continue}let j=i;while(j<=b&&!Q[j])j++;if(j-i>30&&j<=b){Z.push([ini,i+13]);ini=j-9}i=j}Z.push([ini,b+1]);
 const o=new Float32Array(Z.reduce((s,z)=>s+(z[1]-z[0])*F,0));let k=0;for(const[u,v]of Z){const p=w.slice(u*F,v*F),m=Math.min(220,p.length>>1);for(let q=0;q<m;q++){p[q]*=q/m;p[p.length-1-q]*=q/m}o.set(p,k);k+=p.length}return o}
let cola=Promise.resolve();
export const atiende=(d,resp)=>d.op==='corta'?void(fuera=d.id):cola=cola.then(async()=>{try{S??=await abre(p=>resp({p}));if(d.op==='carga')return resp({id:d.id,ok:1});const r=await dice(d);resp({id:d.id,...r},[r.w.buffer])}catch(e){resp({id:d.id,error:String(e?.message||e).slice(0,160),baja:!!e?.baja})}});
if(typeof WorkerGlobalScope!=='undefined'){onmessage=e=>atiende(e.data,(m,t)=>postMessage(m,t||[]));postMessage({vivo:1})}
