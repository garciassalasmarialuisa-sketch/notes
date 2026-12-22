// Lo que cambia cuando la aplicación vive por su cuenta: va antes que los demás archivos.
window.APARTE=true;document.documentElement.classList.add('aparte');
// descargas del navegador, con la misma forma que espera la aplicación
window.claude={use:async n=>n==='downloads'?{async save({filename,data}){const u=URL.createObjectURL(data instanceof Blob?data:new Blob([data])),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),120000)}}:null};
const Aparte=(()=>{let ins=null,espera=null,cerradas=new Set;const $=i=>document.getElementById(i),h=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();ins=e;ver()});addEventListener('appinstalled',()=>{ins=null;ver()});
 // un solo aviso a la vez, en la pantalla principal
 let act='';async function ver(){if(!window.App)return;const s=App.st,N=(await Datos.todos('n:').catch(()=>[])).filter(n=>!n.del&&!n.carpeta),vieja=N.length&&Date.now()-Math.max(s.copia,Math.min(...N.map(n=>n.c0||n.m)))>7*864e5;
  const cual=espera?'nueva':!s.nombre&&!s.sinnom&&!cerradas.has('nom')?'nom':ins&&!cerradas.has('ins')?'ins':vieja&&!cerradas.has('cop')?'cop':'';if(cual===act)return;act=cual;$('acop')?.remove();if(!cual)return;
  const no=h('button',{className:'b',textContent:'Ahora no',onclick:()=>{cerradas.add(cual);ver()}}),p=t=>h('p',{textContent:t}),w=(...k)=>h('div',{className:'wrap'},...k),si=(t,f)=>h('button',{className:'b p',textContent:t,onclick:f});let K;
  if(cual==='nom'){const i=h('input',{type:'text',maxLength:30,placeholder:'Tu nombre'});i.setAttribute('aria-label','Tu nombre');const ok=()=>{const v=i.value.trim();if(!v)return i.focus();s.nombre=v;App.ajustes();$('nombre').value=v;Inicio.pinta();ver()};i.onkeydown=e=>{if(e.key==='Enter')ok()};K=[p('¿Cómo te llamas?'),i,w(si('Listo',ok),no)]}
  if(cual==='ins')K=[p('Ponme en la pantalla de tu tableta, con mi propio ícono.'),w(si('Instalar',async()=>{const e=ins;ins=null;await e.prompt();ver()}),no)];
  if(cual==='cop')K=[p('Hace más de una semana que no guardas una copia de tus apuntes.'),w(si('Guardar copia',async()=>{if(await Copia.guarda())cerradas.add('cop')}),no)];
  if(cual==='nueva')K=[p('Hay una versión nueva de la aplicación.'),w(si('Actualizar',async()=>{await App.guarda();espera.postMessage('ya')}))];
  $('bub').after(h('div',{id:'acop'},...K))}
 // trabajar sin internet
 async function sw(){if(!('serviceWorker'in navigator))return;const habia=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(habia)location.reload()});const r=await navigator.serviceWorker.register('sw.js',{updateViaCache:'none'});const mira=()=>{if(r.waiting&&navigator.serviceWorker.controller){espera=r.waiting;ver()}};mira();r.addEventListener('updatefound',()=>r.installing?.addEventListener('statechange',mira));document.addEventListener('visibilitychange',()=>{if(!document.hidden)r.update().catch(()=>{})})}
 function arma(){const s=App.st;s.corrige=false;$('mate').parentElement.firstElementChild.textContent='Resolver operaciones al escribir = en los documentos';s.tra.on=false;if(s.tool==='atexto')s.tool='boli';$('hablac').parentElement.firstElementChild.textContent='Baozi me felicita con voz';$('subetx').accept='audio/*,video/*,application/pdf';document.querySelector('#bmenu [data-m=transcribe]').textContent='Pasar a texto un audio, video o PDF';
  try{const t=sessionStorage.getItem('copia-dice');if(t){sessionStorage.removeItem('copia-dice');App.say(t,6000)}}catch{}
  // que el navegador no borre los apuntes para liberar espacio
  navigator.storage?.persist?.().catch(()=>{});setTimeout(ver,600);sw().catch(e=>console.warn('sin internet no',e))}
 return{arma,ver}})();
