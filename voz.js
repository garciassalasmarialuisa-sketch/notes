// Pasa a texto el sonido de un audio o video, dentro de la tableta: el archivo no sale de ella.
const Voz=(()=>{
 let w=null,listo=null,usos=0,zz=0;
 const nuevo=()=>{w=new Worker(new URL('voz/obrero.js',document.baseURI),{type:'module'});return w};
 async function sonido(blob){const x=new OfflineAudioContext(1,16000,16000),b=await x.decodeAudioData(await blob.arrayBuffer()),n=b.numberOfChannels,o=new Float32Array(b.length);for(let c=0;c<n;c++){const d=b.getChannelData(c);for(let i=0;i<d.length;i++)o[i]+=d[i]/n}return o}
 // corta en pedazos de hasta 28 s buscando el momento más callado, para no partir palabras
 function trozos(a){const S=16000,out=[];let i=0;while(i<a.length){let f=i+28*S;if(f>=a.length)f=a.length;else{let m=1e9,k=f;for(let j=f-6*S;j<f;j+=800){let s=0;for(let q=j;q<j+1600&&q<a.length;q+=4)s+=a[q]*a[q];if(s<m){m=s;k=j+800}}f=k}let s=0;for(let q=i;q<f;q+=8)s+=a[q]*a[q];out.push([i,f,Math.sqrt(s/((f-i)/8))]);i=f}return out}
 // al terminar se suelta el oído, que también ocupa mucha memoria
 async function pasa(...a){usos++;clearTimeout(zz);try{return await pasa1(...a)}finally{if(!--usos)zz=setTimeout(()=>{if(!usos&&w){w.terminate();w=null;listo=null}},30000)}}
 async function pasa1(blob,{idioma='spanish',estado=()=>{},texto=()=>{},signal}={}){
  estado('Escuchando el archivo…');let a;try{a=await sonido(blob)}catch{throw{code:'sonido'}}if(signal?.aborted)throw{code:'cancelled'};
  const T=trozos(a),W=w||nuevo(),partes=[];const pide=(m,tr)=>new Promise((r,x)=>{const fin=()=>signal?.removeEventListener('abort',corta),corta=()=>{W.terminate();w=null;listo=null;fin();x({code:'cancelled',text:partes.join(' ')})};signal?.addEventListener('abort',corta);
    W.onmessage=({data:d})=>{if(d.p!=null)return estado(`Preparando el oído de Baozi: ${d.p} %. Solo es la primera vez.`);fin();d.error?x({code:'voz',message:d.error}):r(d.t)};W.onerror=e=>{w=null;listo=null;fin();x({code:'voz',message:e.message})};W.postMessage(m,tr)});
  if(!listo){estado('Preparando el oído de Baozi…');await pide({carga:1});listo=true}
  for(let i=0;i<T.length;i++){const[u,v,r]=T[i];estado(`Transcribiendo… ${Math.round(i/T.length*100)} %`);if(r<.0025)continue;const c=a.slice(u,v),t=(await pide({a:c,idioma},[c.buffer]))?.trim();if(t&&!/^[\[(♪].*[\])♪]$/.test(t)){partes.push(t);texto(partes.join(' '))}}
  return partes.join(' ')}
 return{pasa,trozos,sonido}
})();
