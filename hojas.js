// Barra de hojas: miniaturas a un lado para saltar a cualquiera, al escribir y al solo leer.
const Hojas=(()=>{
 const $=i=>document.getElementById(i),B=()=>$('bhoj'),abierta=()=>!B().hidden,angosta=()=>innerWidth<=700,lee=()=>Lectura.abierta;
 let ids='',D=[],F=null,ob=null,cola=[],va=false,tn=0,M=new Map;
 const doc=()=>App.note?.tipo==='doc',cual=()=>lee()?Lectura.i:App.note.pages.indexOf(App.page),sello=p=>[p.m,p.tpl,p.pc].join('|');
 const lista=()=>doc()?Array.from({length:F?.n||1},(_,j)=>'d'+j):App.note.pages.map(p=>p.id);
 function rehace(L){tn++;ob?.disconnect();cola=[];const V=$('hlis'),pr=F.prop;for(const k of M.keys())if(!L.includes(k))M.delete(k);
  D=L.map((id,j)=>{const b=document.createElement('button'),i=document.createElement('i'),s=document.createElement('span');i.style.aspectRatio='1/'+pr;s.textContent=j+1;b.append(i,s);b.dataset.j=j;b.setAttribute('aria-label','Ir a la hoja '+(j+1));b._id=id;const m=M.get(id);if(m)i.append(m.c);return b});V.replaceChildren(...D);
  ob=new IntersectionObserver(E=>{for(const e of E){e.target._v=e.isIntersecting;if(e.isIntersecting)pide(e.target)}},{root:V,rootMargin:'300px 0px'});D.forEach(b=>ob.observe(b))}
 function pide(b){if(!cola.includes(b))cola.push(b);if(!va)turno()}
 // de a una, para no estorbarle al lápiz
 async function turno(){va=true;try{while(cola.length&&abierta()){const b=cola.shift(),t=tn;if(!b._v||!b.isConnected||!App.note)continue;const p=doc()?null:App.note.pages[+b.dataset.j],s=p?sello(p):'doc';if(M.get(b._id)?.s===s)continue;while(App.ocupado&&abierta())await new Promise(r=>setTimeout(r,250));if(t!==tn||!App.note)continue;
   let c=null;try{c=p?await App.mini(p):await F.hoja(+b.dataset.j)}catch(e){console.warn('mini',e)}if(!c||t!==tn)continue;if(!p){const m=document.createElement('canvas');m.width=300;m.height=300*F.prop;m.getContext('2d').drawImage(c,0,0,m.width,m.height);c=m}M.set(b._id,{s,c});b.firstChild.replaceChildren(c);await new Promise(r=>setTimeout(r,12))}}finally{va=false}}
 // pone al día la lista y señala la hoja donde se está
 function marca(){if(!B()||!abierta())return;if(!App.note||doc()&&!lee())return cierra();const L=lista(),k=App.note.id+(lee()?'l':'e')+L.join();let nuevo=false;if(k!==ids){ids=k;rehace(L);nuevo=true}const i=cual();$('htot').textContent='de '+L.length;D.forEach((b,j)=>{const si=j===i;if(si===(b.getAttribute('aria-current')==='true'))return;if(si){b.setAttribute('aria-current','true');centra(b,nuevo)}else b.removeAttribute('aria-current')})}
 function centra(b,ya){const V=$('hlis'),r=b.getBoundingClientRect(),v=V.getBoundingClientRect();if(!ya&&r.top>=v.top&&r.bottom<=v.bottom)return;V.scrollTop+=r.top-v.top-(v.height-r.height)/2}
 function fresca(){if(abierta()&&App.note&&!doc())D.forEach(b=>b._v&&pide(b))}
 async function abre(){App.panel();if(!App.note)return;if(!doc())await App.guarda();if(!App.note)return;F=App.laminas();ids='';$('hnum').value='';if(doc())M.clear();B().hidden=false;document.body.classList.add('conhojas');marca();botones()}
 function cierra(){if(!abierta())return;B().hidden=true;document.body.classList.remove('conhojas');ob?.disconnect();cola=[];ids='';D=[];$('hlis').replaceChildren();botones()}
 const botones=()=>{for(const i of['hver','lhoj'])$(i).setAttribute('aria-expanded',abierta())},alterna=()=>abierta()?cierra():abre();
 function ir(j){if(!App.note)return;if(lee())Lectura.va(j);else App.irA(j);if(angosta())cierra()}
 function escrita(){const i=$('hnum'),n=parseInt(i.value,10),N=D.length;if(!(n>=1&&n<=N)){App.say(N===1?'Este apunte tiene una sola hoja':`Escribe un número del 1 al ${N}`);return i.select()}i.value='';i.blur();ir(n-1)}
 function arma(){for(const i of['hver','num','lhoj','lnum'])$(i).onclick=alterna;$('hcie').onclick=cierra;$('hlis').onclick=e=>{const b=e.target.closest('button');if(b)ir(+b.dataset.j)};$('hir').onclick=escrita;$('hnum').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();escrita()}e.stopPropagation()}}
 return{arma,marca,fresca,cierra,abre,get abierta(){return abierta()}}
})();
