// Candado: carpetas y apuntes que piden un PIN de 4 números. En la nota queda pin = {s, h, p}: nunca el PIN, solo su huella.
const Candado=(()=>{
 const $=i=>document.getElementById(i),abiertos=new Set,LI='apuntes-intentos',SVG='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round"/><rect x="4.500" y="10.500" width="15" height="10.500" rx="3" fill="currentColor"/><circle cx="12" cy="15.500" r="1.700" fill="#fff"/></svg>';
 const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''),bin=s=>Uint8Array.from(s.match(/../g)||[],x=>parseInt(x,16));
 const huella=async(pin,s)=>hex(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:bin(s),iterations:150000},await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']),256));
 const tiene=n=>!!n?.pin?.h,cerrado=n=>tiene(n)&&!abiertos.has(n.id);
 let v='',fin=null,modo='',uno='',item=null,ocupa=false,tic=0;
 const inten=()=>{try{return JSON.parse(localStorage.getItem(LI))||{n:0,t:0}}catch{return{n:0,t:0}}},falta=()=>{const i=inten();return i.n>=5?Math.ceil((i.t+Math.min(300,30*2**(i.n-5))*1000-Date.now())/1000):0};
 const dice=(t,s='')=>{$('pint').textContent=t;$('pinm').textContent=s},puntos=()=>{[...$('pinp').children].forEach((e,i)=>e.classList.toggle('si',i<v.length));$('pinp').setAttribute('aria-label',v.length+' de 4 números')};
 function espera(){clearTimeout(tic);const f=modo==='abre'?falta():0;$('pin').classList.toggle('quieto',f>0);if(f>0){$('pinm').textContent=`Muchos intentos. Espera ${f} segundos.`;tic=setTimeout(espera,1000)}else if(/^Muchos/.test($('pinm').textContent))$('pinm').textContent=''}
 function muestra(m,n,t,s){return new Promise(r=>{fin?.(null);fin=r;modo=m;item=n;v=uno='';dice(t,s);$('pinpis').hidden=true;$('pinph').hidden=m==='abre';$('pinh').value='';$('pin').hidden=false;puntos();espera();$('pin').focus({preventScroll:true})})}
 function cierra(x){clearTimeout(tic);$('pin').hidden=true;v=uno='';const f=fin;fin=null;f?.(x)}
 const mal=()=>{$('pinp').classList.remove('mal');void $('pinp').offsetWidth;$('pinp').classList.add('mal')};
 async function tecla(d){if(ocupa||$('pin').hidden||$('pin').classList.contains('quieto'))return;if(d==='x'){v=v.slice(0,-1);return puntos()}if(v.length>3)return;v+=d;puntos();if(v.length<4)return;ocupa=true;const yo=fin;try{const p=v;await new Promise(r=>setTimeout(r,120));
   if(modo==='abre'){const h=await huella(p,item.pin.s);if(yo!==fin)return;if(h===item.pin.h){localStorage.removeItem(LI);return cierra(true)}const i=inten();localStorage.setItem(LI,JSON.stringify({n:i.n+1,t:Date.now()}));v='';puntos();mal();$('pinm').textContent='Ese no es el PIN.';$('pinpis').hidden=!item.pin.p;espera();return}
   if(!uno){uno=p;v='';puntos();dice('Escríbelo otra vez','Para estar seguros.');return}
   if(uno!==p){uno=v='';puntos();mal();dice('Escoge un PIN de 4 números','No quedaron iguales. Empieza otra vez.');return}
   const s=hex(crypto.getRandomValues(new Uint8Array(16))),pi=$('pinh').value.trim().slice(0,60);cierra({s,h:await huella(p,s),...(pi?{p:pi}:{})})}catch(e){console.warn('candado',e);cierra(null);App.say('No pude revisar el PIN. Intenta otra vez.')}finally{ocupa=false}}
 const que=n=>n.carpeta?'carpeta':n.tipo==='doc'?'documento':'apunte';
 function arma(){$('pini').innerHTML=SVG;$('pinp').replaceChildren(...[0,1,2,3].map(()=>document.createElement('i')));
  $('pink').replaceChildren(...['1','2','3','4','5','6','7','8','9','','0','x'].map(d=>{const b=document.createElement('button');if(!d){b.hidden=true;const s=document.createElement('span');return s}b.type='button';b.textContent=d==='x'?'⌫':d;b.dataset.d=d;if(d==='x')b.setAttribute('aria-label','Borrar un número');return b}));
  $('pink').onclick=e=>{const b=e.target.closest('button');if(b)tecla(b.dataset.d)};$('pinx').onclick=()=>cierra(null);$('pinpis').onclick=()=>{$('pinm').textContent='Pista: '+item.pin.p};
  addEventListener('keydown',e=>{if($('pin').hidden)return;if(e.target===$('pinh')){if(e.key==='Escape')cierra(null);e.stopPropagation();return}if(/^\d$/.test(e.key))tecla(e.key);else if(e.key==='Backspace')tecla('x');else if(e.key==='Escape')cierra(null);else if(e.key==='Tab')return;else if(e.key==='Enter'&&e.target.closest?.('#pin button'))return;e.preventDefault();e.stopPropagation()},true)}
 return{arma,SVG,tiene,cerrado,que,
  // pide el PIN y dice si es el correcto
  pide:n=>muestra('abre',n,'PIN de «'+n.t+'»','').then(x=>x===true),
  nuevo:n=>muestra('nuevo',n,'Escoge un PIN de 4 números','No se puede recuperar si se olvida. Abajo puedes dejarte una pista.'),
  abre:n=>abiertos.add(n.id),
  // solo quedan abiertas las carpetas donde se está
  deja(ids){for(const i of abiertos)if(!ids.includes(i))abiertos.delete(i)},
  cierra:()=>{abiertos.clear();if(!$('pin').hidden)cierra(null)}}
})();
