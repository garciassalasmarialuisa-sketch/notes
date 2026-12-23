// La voz propia de Baozi: pide el sonido a voz/boca.js y lo va tocando pedacito a pedacito.
const Propia=(()=>{
 const MEM=(()=>{try{return JSON.parse(localStorage.getItem('habla-ritmo'))||{}}catch{return{}}})();let ctx=null,w=null,w2=null,aparte=false,rt=MEM.rt||0,listo=false,n=0,pasos=MEM.pasos===4?4:5,roto=0,cargando=null,sal=null,suenan=[],aviso=()=>{},turno=0,pct=0;const pid=new Map;
 const SABE=/^(es|en|pt|fr|ko|it|de|ja)/;
 // el navegador solo deja sonar después de un toque: cada toque despierta el sonido
 const despierta=()=>{try{if(!ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;ctx=new C;sal=ctx.createDynamicsCompressor();sal.threshold.value=-10;sal.ratio.value=4;sal.connect(ctx.destination)}if(ctx.state!=='running')ctx.resume?.().catch(()=>{})}catch{}};
 for(const e of['pointerdown','pointerup','click','keydown'])addEventListener(e,despierta,true);
 const tiene=()=>new Promise(r=>{try{const q=indexedDB.open('apuntes-voz',1);q.onupgradeneeded=()=>q.result.createObjectStore('w');q.onerror=()=>r(false);q.onsuccess=()=>{const g=q.result.transaction('w').objectStore('w').get('habla3/lista');g.onsuccess=()=>{r(!!g.result);q.result.close()};g.onerror=()=>r(false)}}catch{r(false)}});
 const llega=m=>{if(m.p!=null){pct=m.p;return aviso(m.p)}const q=pid.get(m.id);if(!q)return;pid.delete(m.id);m.error?q[1](Object.assign(new Error(m.error),{code:m.baja?'descarga':'propia',det:m.error})):q[0](m)};
 const F=()=>new URL('voz/boca.js',document.baseURI).href;
 const uno=muere=>new Promise((r,x)=>{const k=new Worker(F(),{type:'module'}),t=setTimeout(()=>{k.terminate();x(new Error('sin respuesta'))},window.APARTE?40000:12000),mios=new Set;k.onmessage=()=>{clearTimeout(t);k.onmessage=e=>{if(e.data.id)mios.delete(e.data.id);llega(e.data)};k.onerror=e=>{const er=Object.assign(new Error(e.message||'se cerró'),{code:'propia'});er.det=er.message;for(const i of mios){pid.get(i)?.[1](er);pid.delete(i)}muere()};r({libre:true,manda:d=>{if(d.op!=='corta')mios.add(d.id);k.postMessage(d)},fin:()=>k.terminate()})};k.onerror=e=>{clearTimeout(t);k.terminate();x(new Error(e.message||'no abrió'))}});
 async function obrero(){if(w)return w;try{w=await uno(()=>{w=null;listo=false});aparte=true}
  catch(e){console.warn('voz aparte',e?.message);if(window.APARTE)throw Object.assign(new Error(e.message),{code:'propia',det:e.message}); // hacerla en la misma página la congelaría
   try{const m=await import(F());w={libre:true,manda:d=>m.atiende(d,llega)}}catch(e2){throw Object.assign(new Error(e2.message),{code:'descarga',det:e2.message})}}return w}
 // en tabletas lentas trabajan dos a la vez, para que no se quede callada entre frase y frase
 let abre2=null;const segundo=()=>{if(window.APARTE||w2||abre2||!aparte||!listo||rt<.45||navigator.deviceMemory<4)return;abre2=uno(()=>{w2=null}).then(async k=>{await en(k,{op:'carga'});await en(k,{op:'dice',t:'Hola.',v:1,vel:1,pasos:4,lang:'es'}).catch(()=>{});w2=k}).catch(e=>console.warn('segunda voz',e?.message)).finally(()=>abre2=w2?null:1)};
 // la voz ocupa muchísima memoria (cerca de 700 MB): si no se está usando se suelta, para que la aplicación no se trabe
 let descanso=0;const suelta1=()=>{if(!window.APARTE||!w?.fin||cargando||prisa||fila.length||suenan.length||pid.size)return false;w.fin();w=null;listo=false;hechas.clear();return true},reposo=(ms=40000)=>{clearTimeout(descanso);descanso=setTimeout(()=>{if(w&&!suelta1())reposo(5000)},ms)};
 document.addEventListener('visibilitychange',()=>{if(w)reposo(document.hidden?1500:40000)});
 let prisa=0,apura=null; // si ya hay algo por decir, no se espera a la segunda voz
 const en=(k,d)=>new Promise((r,x)=>{k.va=d.id=++n;pid.set(d.id,[r,x]);k.manda(d)}),pide=async d=>en(await obrero(),d);
 // deja el modelo listo; la primera vez lo baja
 function prepara(){reposo();if(listo)return Promise.resolve();return cargando??=pide({op:'carga'}).then(async()=>{ // mide qué tan rápida es la tableta y, si hace falta, llama a la segunda antes de hablar
   if(!rt)try{const r=await en(w,{op:'dice',t:'Hola, aquí estoy para estudiar.',v:1,vel:1,pasos,lang:'es'});rt=r.ms/1000/(r.w.length/44100)}catch{}listo=true;roto=0;segundo();if(abre2?.then&&!prisa)await Promise.race([abre2,new Promise(r=>setTimeout(r,9000)),new Promise(r=>apura=r)]);aviso(100)},e=>{roto=Date.now();throw e}).finally(()=>cargando=null)}
 // ---- números y signos en palabras ----
 const U='cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'.split(' '),D='treinta cuarenta cincuenta sesenta setenta ochenta noventa'.split(' '),C='ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos'.split(' ');
 const un=s=>s.replace(/veintiuno$/,'veintiún').replace(/uno$/,'un');
 function num(x){x=Math.floor(x);if(x<30)return U[x];if(x<100)return D[(x/10|0)-3]+(x%10?' y '+U[x%10]:'');if(x===100)return'cien';if(x<1000)return C[(x/100|0)-1]+(x%100?' '+num(x%100):'');if(x<1e6){const m=x/1000|0;return(m>1?un(num(m))+' ':'')+'mil'+(x%1000?' '+num(x%1000):'')}if(x<1e12){const m=Math.floor(x/1e6),r=x%1e6;return(m>1?un(num(m))+' millones':'un millón')+(r?' '+num(r):'')}return String(x)}
 const dig=s=>[...s].map(c=>U[+c]).join(' ');
 function palabras(t){return t
  .replace(/\b(\d{1,2}):(\d{2})\b/g,(_,h,m)=>num(+h)+(+m?(m[0]==='0'?' y cero ':' y ')+num(+m):' en punto')).replace(/\ba\.\s?m\./gi,'de la mañana').replace(/\bp\.\s?m\./gi,'de la tarde')
  .replace(/\d{1,3}(?:\.\d{3})+(?!\d)/g,s=>s.replace(/\./g,'')).replace(/\$\s?(\d+)/g,'$1 pesos')
  .replace(/(\d+)[,.](\d{1,6})(?!\d)/g,(_,a,b)=>(a.length<13?num(+a):dig(a))+' coma '+(b[0]==='0'||b.length>3?dig(b):num(+b)))
  .replace(/(\d)\s*(?:[x×*])\s*(?=\d)/g,'$1 por ').replace(/(\d)\s*[÷/]\s*(?=\d)/g,'$1 sobre ').replace(/(\d)\s*[+]\s*(?=\d)/g,'$1 más ').replace(/(\d)\s*[−–-]\s*(?=\d)/g,'$1 menos ')
  .replace(/\d+/g,s=>s.length>12||s.length>1&&s[0]==='0'?dig(s):num(+s))
  .replace(/%/g,' por ciento').replace(/=/g,' igual a ').replace(/\+/g,' más ').replace(/²/g,' al cuadrado').replace(/³/g,' al cubo').replace(/°\s?C\b/g,' grados').replace(/°/g,' grados').replace(/&/g,' y ').replace(/→|⇒/g,', ')}
 // abreviaturas, unidades y siglas: dichas como las diría una persona
 const LET={A:'a',B:'be',C:'ce',D:'de',E:'e',F:'efe',G:'ge',H:'hache',I:'i',J:'jota',K:'ka',L:'ele',M:'eme',N:'ene','Ñ':'eñe',O:'o',P:'pe',Q:'cu',R:'erre',S:'ese',T:'te',U:'u',V:'uve',W:'doble u',X:'equis',Y:'ye',Z:'zeta'},deletrea=s=>[...s].map(c=>LET[c]||(/\d/.test(c)?U[+c]:c)).join(' '),
  UNI={cm:'centímetros',mm:'milímetros',km:'kilómetros',kg:'kilogramos',mg:'miligramos',ml:'mililitros',mL:'mililitros',m:'metros',g:'gramos',L:'litros',l:'litros',h:'horas',min:'minutos',s:'segundos',ms:'milisegundos',Hz:'hercios',mV:'milivoltios'};
 function humano(t){return t.replace(/\bp\.\s?ej\.?/gi,'por ejemplo').replace(/\betc\.(?=\s*$|\s+[A-ZÁÉÍÓÚ¿¡])/g,'etcétera.').replace(/\betc(?![\p{L}\p{N}])\.?/gu,'etcétera').replace(/\bpor ej\.?(?!\p{L})/giu,'por ejemplo').replace(/\by\/o\b/g,'o').replace(/(\d)\s?([xyz])(?![\p{L}\d])/gu,(_,d,l)=>d+' '+LET[l.toUpperCase()]).replace(/\bDra\./g,'Doctora').replace(/\bDr\./g,'Doctor').replace(/\b[Pp][áa]g\./g,'página').replace(/\b[Nn]\.?[°º]\s?(?=\d)/g,'número ').replace(/\bvs\b\.?/gi,'contra').replace(/\ba\.\s?C\./g,'antes de Cristo').replace(/\bd\.\s?C\./g,'después de Cristo').replace(/\bEE\.?\s?UU\.?/g,'Estados Unidos')
  .replace(/(\d)\s?(cm|mm|km|kg|mg|ml|mL|ms|mV|Hz|min|m|g|L|l|h|s)(?![\p{L}\d/])/gu,(_,d,u)=>d+' '+UNI[u]).replace(/₀|₁|₂|₃|₄|₅|₆|₇|₈|₉/g,c=>c.charCodeAt(0)-8320)
  .replace(/\b(ADN|ARN|ATP|DNA|RNA|GPS|PDF|USB|TV|(?=[A-Z]*\d)[A-Z]{1,3}\d[A-Z\d]{0,4}|[BCDFGHJKLMNPQRSTVWXZ]{2,5})\b/g,(s)=>/^[IVXLCDM]+$/.test(s)?s:deletrea(s)).replace(/\p{Lu}{5,}/gu,s=>s.toLowerCase())}
 // lo que ya venía escrito al lado del signo no se dice dos veces: «$5.000 pesos», «es igual a = 2»
 const sinEco=t=>t.replace(/\s+/g,' ').replace(/(?<!\p{L})(pesos|grados|por ciento|igual a|más|menos|de la mañana|de la tarde|en punto|al cuadrado|al cubo|por ejemplo|etcétera|número|página|centímetros|milímetros|kilómetros|kilogramos|miligramos|mililitros|metros|gramos|litros|horas|minutos|segundos)(?:[ ,.]+\1)+(?!\p{L})/giu,'$1').replace(/de la tarde de la noche/g,'de la noche');
 function limpia(t,l){t=t.replace(/\s+[–—-]+\s+|[–—]/g,', ').replace(/_|#|`|\*/g,' ');if(l==='es')t=sinEco(palabras(humano(t))).replace(/Baozi/g,'Baosi').replace(/(\p{L})\/(?=\p{L})/gu,'$1 o ');t=t.replace(/[“”«»"]/g,'').replace(/[()\[\]{}]/g,', ').replace(/[•·|~<>\\]/g,' ').replace(/\p{Extended_Pictographic}/gu,'').replace(/\s*,(\s*,)+/g,',').replace(/\s+/g,' ').replace(/\s+([,.;:!?])/g,'$1').replace(/,(?=[.;:!?])/g,'').trim().replace(/^[,\s]+|[,\s]+$/g,'');return/[.!?…,;:]$/.test(t)?t:t+','}
 // corta lo que suena y deja lo que ya estaba preparado para el texto nuevo
 const suelta=(P=[])=>{for(const k of[w,w2])if(k?.f&&!P.includes(k.f.t))k.manda({op:'corta',id:k.va})};
 function corta(P=[]){turno++;suelta(P);for(const f of fila)if(P.includes(f.t))f.yo=turno;for(const k of hechas.keys())if(!P.includes(k.slice(k.split('|',4).join('|').length+1)))hechas.delete(k);for(const s of suenan)try{s.stop()}catch{}suenan=[]}
 function calla(){turno++;suelta();hechas.clear();for(const s of suenan)try{s.stop()}catch{}suenan=[]}
 // ---- hacer el sonido: una fila de pedazos y uno o dos trabajando ----
 let fila=[];const hechas=new Map,inicio=new Map,llave=(t,o)=>[o.l,o.voz,o.vel,o.tono,t].join('|');
 function mueveFila(){for(const k of[w,w2]){if(!k?.libre||!fila.length)continue;const f=fila.shift();if(f.yo!==turno){f.x({code:'otra'});mueveFila();return}k.libre=false;k.f=f;const kl=llave(f.t,f.o);inicio.set(kl,performance.now());en(k,{op:'dice',t:limpia(f.t,f.o.l),v:f.o.voz,vel:Math.max(.7,f.o.vel/f.o.tono),pasos:f.t.length<24?5:!suenan.length&&rt>.4?4:pasos,lang:f.o.l}).then(r=>{const du=r.w.length/44100/f.o.tono;if(du>.6){const x=r.ms/1000/du;rt=rt?rt*.6+x*.4:x;const e=rt/(w2?2:1);if(e>.85)pasos=4;else if(e<.7)pasos=5;try{localStorage.setItem('habla-ritmo',JSON.stringify({rt,pasos}))}catch{}segundo()}f.r({...r,du})},f.x).finally(()=>{inicio.delete(kl);k.libre=true;k.f=null;reposo();mueveFila()})}}
 function pideVoz(t,o){const k=llave(t,o);if(!hechas.has(k)){const p=new Promise((r,x)=>fila.push({t,o,r,x,yo:turno}));p.catch(()=>{if(hechas.get(k)===p)hechas.delete(k)});hechas.set(k,p);mueveFila()}return hechas.get(k)}
 const opc=({lang='es',voz=1,tono=1,vel=1})=>({l:lang.slice(0,2).toLowerCase(),voz,tono,vel});
 // mientras Baozi todavía escribe, va preparando el sonido de lo que ya escribió
 function adelanta(P,o){if(!listo||suenan.length)return;for(const t of P.slice(0,3))pideVoz(t,opc(o))}
 // toca los pedazos desde «desde»; devuelve cuando termina de sonar
 async function habla(P,desde,o){const{vivo,suena,abierto=()=>false}=o,q=opc(o);for(const s of suenan)try{s.stop()}catch{}suenan=[];const yo=turno,sigue=()=>vivo()&&yo===turno;despierta();
  if(!ctx)return{i:desde,x:'nada',det:'sin sonido'};if(roto&&Date.now()-roto<20000)return{i:desde,x:'nada',det:'descanso'};
  prisa++;apura?.();try{await prepara().finally(()=>prisa--)}catch(e){return{i:desde,x:e.code==='descarga'?'descarga':'nada',det:e.det||e.message}}if(!sigue())return{i:desde,x:'otra'};
  if(ctx.state!=='running'){await Promise.race([ctx.resume().catch(()=>{}),new Promise(r=>setTimeout(r,900))]);if(ctx.state!=='running')return{i:desde,x:'no_gesture',det:ctx.state}}
  const L=new Map,llena=async i=>{while(i>=P.length&&abierto()&&sigue())await new Promise(z=>setTimeout(z,40));pideHasta(hechos+6);return i<P.length};let cuando=0,hechos=desde,ped=desde;const fin=[],pideHasta=h=>{for(;ped<Math.min(P.length,h);ped++){const i=ped,p=pideVoz(P[i],q).catch(e=>({mal:e}));L.set(i,p);p.then(r=>p.r=r)}};pideHasta(desde+6);
  for(let i=desde;await llena(i);i++){const r=await L.get(i);if(!sigue())return{i,x:'otra'};if(r.mal){await Promise.all(fin);return{i,x:'nada',det:r.mal?.det||r.mal?.message}}
   // calcula cuándo estará listo cada pedazo; si alguno no alcanza a llegar a tiempo, espera un poquito antes de empezar y no en la mitad
   if(i===desde&&P.length>i+1&&rt){const t0=performance.now(),ri=rt*1.2,falta=()=>{const a=performance.now()/1000,ks=[a,...(w2?[a]:[])],H=[];let c=r.du/P[i].length,t=a,peor=0,n=0;for(let j=i;j<Math.min(P.length,i+7);j++){const z=L.get(j)?.r;if(z?.du){H.push([z.du,a]);continue}const du=Math.max(.7,P[j].length*c),ini=inicio.get(llave(P[j],q));if(ini){const f=Math.max(a+.2,ini/1000+du*ri);H.push([du,f]);if(n<ks.length)ks[n++]=f}else{let m=ks[1]<ks[0]?1:0;ks[m]+=du*ri;H.push([du,ks[m]])}}for(const[du,f]of H){peor=Math.max(peor,f-t);t+=du+.12}return peor};
    while(sigue()&&falta()>.25&&performance.now()-t0<2500)await new Promise(z=>setTimeout(z,80));if(!sigue())return{i,x:'otra'}}
   const b=ctx.createBuffer(1,Math.max(1,r.w.length),44100);b.copyToChannel(r.w,0);const s=ctx.createBufferSource();s.buffer=b;s.playbackRate.value=q.tono;s.connect(sal);
   cuando=Math.max(ctx.currentTime+.05,cuando);s.start(cuando);suenan.push(s);hechas.delete(llave(P[i],q));cuando+=b.duration/q.tono+(/[.!?…]\W*$/.test(P[i])?.16:/[,;:]\W*$/.test(P[i])?.07:.02)/q.vel;suena();fin.push(new Promise(z=>{const lim=setTimeout(z,(cuando-ctx.currentTime)*1000+2500);s.onended=()=>{clearTimeout(lim);suenan=suenan.filter(y=>y!==s);hechos=i+1;pideHasta(hechos+6);z()}}));if(!L.has(i+1))pideHasta(i+2)}
  await Promise.all(fin);reposo(document.hidden?1500:40000);return{i:hechos,x:sigue()?'ok':'otra'}}
 return{habla,calla,corta,adelanta,get ritmo(){return{rt,pasos,dos:!!w2}},prepara,tiene,limpia,sabe:l=>SABE.test(l||'es'),despierta,get listo(){return listo},get cargando(){return!!cargando},get pct(){return pct},reintenta(){roto=0},set aviso(f){aviso=f},
  VOCES:[['Mochi',1],['Miel',0],['Lila',2],['Sol',3],['Luna',4],['Coco (más grave)',5],['Kiwi (más grave)',7]]}
})();
