// Google Drive y Google Calendar: por un programita que vive en la cuenta de Google de cada persona (Apps Script).
// La aplicación solo guarda su enlace y una clave que ella misma inventó; nunca ve la contraseña de Google.
const CODIGO=clave=>`// Apuntes rosa: guarda la copia de los apuntes en este Drive y conecta el calendario.
var CLAVE = '${clave}';
var P = PropertiesService.getScriptProperties();

function doGet() { return ContentService.createTextOutput('Apuntes rosa está conectado. Copia el enlace de esta página y pégalo en la aplicación.'); }
function doPost(e) {
  var r, L = LockService.getScriptLock();
  try {
    var p = JSON.parse(e.postData.contents);
    if (p.clave !== CLAVE) throw new Error('clave');
    if (!ACC.hasOwnProperty(p.a)) throw new Error('viejo');
    L.waitLock(60000);
    r = ACC[p.a](p); r.ok = true;
  } catch (x) { r = { ok: false, e: String(x && x.message || x) }; }
  finally { try { L.releaseLock(); } catch (x) {} }
  return ContentService.createTextOutput(JSON.stringify(r)).setMimeType(ContentService.MimeType.JSON);
}
function abre_(prop, nombre, en) {
  var id = P.getProperty(prop), f = null;
  if (id) try { f = DriveApp.getFolderById(id); if (f.isTrashed()) f = null; } catch (x) { f = null; }
  if (!f) { f = en ? en.createFolder(nombre) : DriveApp.createFolder(nombre); P.setProperty(prop, f.getId()); }
  return f;
}
function carpeta_() { return abre_('carpeta', 'Apuntes rosa'); }
function datos_() { return abre_('datos', 'Copia de la aplicación (no borrar)', carpeta_()); }
function busca_(d, n) { var q = d.getFilesByName(n); return q.hasNext() ? q.next() : null; }
function bota_(id) { if (id) try { DriveApp.getFileById(id).setTrashed(true); } catch (x) {} }
function txt_(s) { return Utilities.newBlob(Utilities.base64Decode(s)).getDataAsString('UTF-8'); }

var ACC = {
  hola: function (p) {
    var c = carpeta_(), d = datos_(), t = 'Este enlace vuelve a conectar la aplicación con este Drive. Cópialo completo y pégalo en Ajustes, Conectar con Google. No se lo des a nadie.\\n\\n' + p.url + '#' + CLAVE, n = 'Enlace para conectar otra tableta.txt', f = busca_(c, n);
    if (f) f.setContent(t); else c.createFile(n, t);
    return { carpeta: c.getUrl(), datos: d.getId() };
  },
  lista: function () {
    var q = datos_().getFiles(), L = [];
    while (q.hasNext()) { var f = q.next(); L.push([f.getName(), f.getDescription() || '']); }
    return { L: L, datos: datos_().getId() };
  },
  sube: function (p) {
    var d = datos_(), n = 0;
    p.f.forEach(function (x) {
      var f = busca_(d, x.n);
      if (f && Number(f.getDescription() || 0) > Number(x.m)) return;
      if (x.t === 'json') { var s = txt_(x.b); if (f) f.setContent(s); else f = d.createFile(x.n, s, 'text/plain'); }
      else { if (f) f.setTrashed(true); f = d.createFile(Utilities.newBlob(Utilities.base64Decode(x.b), 'application/octet-stream', x.n)); }
      f.setDescription(String(x.m)); n++;
    });
    return { n: n, datos: d.getId() };
  },
  baja: function (p) {
    var d = datos_(), r = {}, z = 0;
    p.n.forEach(function (n) {
      if (z > 5000000) return;
      var f = busca_(d, n); if (!f) { r[n] = null; return; }
      var b = f.getBlob().getBytes(); z += b.length; r[n] = Utilities.base64Encode(b);
    });
    return { f: r };
  },
  pdf: function (p) {
    var c = carpeta_(), k = 'pdf_' + p.id, viejo = P.getProperty(k);
    if (p.b) {
      (p.ruta || []).forEach(function (n) { var q = c.getFoldersByName(n); c = q.hasNext() ? q.next() : c.createFolder(n); });
      P.setProperty(k, c.createFile(Utilities.newBlob(Utilities.base64Decode(p.b), 'application/pdf', p.n + '.pdf')).getId());
    } else P.deleteProperty(k);
    bota_(viejo);
    return {};
  },
  cal: function (p) {
    var C = CalendarApp.getDefaultCalendar(), g = {}, mal = [];
    var hora = function (d, h) { return Utilities.parseDate(d + ' ' + h, p.tz, 'yyyy-MM-dd HH:mm'); };
    var dia = function (d) { return new Date(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8), 12); };
    p.mios.forEach(function (c) {
      try {
        var v = null; if (c.g) try { v = C.getEventById(c.g); } catch (x) {}
        if (c.del) { if (v) v.deleteEvent(); g[c.id] = ''; return; }
        var a = c.h ? hora(c.d, c.h) : null, dura = v && !v.isAllDayEvent() ? v.getEndTime() - v.getStartTime() : 3600000;
        if (!v) v = a ? C.createEvent(c.t, a, new Date(a.getTime() + dura)) : C.createAllDayEvent(c.t, dia(c.d));
        else { v.setTitle(c.t); if (a) v.setTime(a, new Date(a.getTime() + dura)); else v.setAllDayDate(dia(c.d)); }
        g[c.id] = v.getId();
      } catch (x) { mal.push(c.id); }
    });
    var L = C.getEvents(hora(p.desde, '00:00'), hora(p.hasta, '23:59')), Z = Session.getScriptTimeZone();
    return { g: g, mal: mal, todo: L.length <= 600, ev: L.slice(0, 600).map(function (v) {
      var t = v.isAllDayEvent(), o = { g: v.getId(), t: v.getTitle() || 'Sin título', d: t ? Utilities.formatDate(v.getAllDayStartDate(), Z, 'yyyy-MM-dd') : Utilities.formatDate(v.getStartTime(), p.tz, 'yyyy-MM-dd'), h: t ? '' : Utilities.formatDate(v.getStartTime(), p.tz, 'HH:mm') };
      if (t) o.f = Utilities.formatDate(new Date(v.getAllDayEndDate().getTime() - 43200000), Z, 'yyyy-MM-dd');
      return o;
    }) };
  }
};
`;
const Nube=(()=>{
 const $=i=>document.getElementById(i),h=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e},LN='apuntes-nube',LE='apuntes-nube-enlace',azar=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>x.toString(16).padStart(2,'0')).join('');
 // u: enlace, k: clave, id: esta tableta, h: qué versión de cada cosa ya está en Drive, p: PDF subidos, c: actividades ya enviadas
 let S={u:'',k:'',id:azar(6),h:{},p:{},c:{},drive:true,pdf:true,cal:true,ult:0,car:'',dat:''};try{Object.assign(S,JSON.parse(localStorage.getItem(LN))||{})}catch{}
 const fija=()=>{try{localStorage.setItem(LN,JSON.stringify(S))}catch(e){console.warn('nube',e)}},si=()=>!!S.u,U=/^https:\/\/script\.google\.com\/(?:a\/(?:macros\/)?[^/]+\/(?:macros\/)?|macros\/)(?:u\/\d+\/)?s\/[\w-]+\/exec$/;
 async function llama(a,d={},u=S.u,k=S.k){let r;try{r=await fetch(u,{method:'POST',body:JSON.stringify({a,clave:k,...d}),redirect:'follow',credentials:'omit'})}catch{throw{code:navigator.onLine?'cerrado':'red'}}let j;try{j=await r.json()}catch{throw{code:'cerrado'}}if(!j.ok)throw{code:j.e==='clave'?'clave':/quota|storage|espacio|cuota/i.test(j.e)?'lleno':/permission|authoriz|permiso|autoriz/i.test(j.e)?'permiso':'falla',det:j.e};return j}
 const DICE={red:'No hay internet. Sigo apenas vuelva.',cerrado:'Google no me dejó entrar. Revisa que en «Quién tiene acceso» diga «Cualquier persona».',clave:'La clave no coincide. Vuelve a copiar el código y haz una implementación nueva.',lleno:'Tu Drive está lleno, o ya se usó mucho hoy. Lo intento más tarde.',permiso:'Falta darle permiso en Google. Repite el paso de autorizar.',falla:'Google no pudo hacerlo. Lo intento más tarde.'},motivo=e=>DICE[e?.code]||DICE.falla;
 const b64=b=>new Promise((r,x)=>{const f=new FileReader;f.onload=()=>r(f.result.slice(f.result.indexOf(',')+1));f.onerror=()=>x(f.error);f.readAsDataURL(b)}),bin=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const lleva=e=>{const p=e.closest('.pop');p.scrollTop+=e.getBoundingClientRect().top-p.getBoundingClientRect().top-14};
 const PZ=6e6,hojasDe=n=>[...n.pages||[],...n.hojas||[],...n.docp?[n.docp]:[]].filter(p=>p.m),nHoja=i=>`hoja-${i}.json`,nArch=(i,j)=>`archivo-${i}.${j}`,nInd=()=>`apuntes-${S.id}.json`,corta=async s=>azarDe(await crypto.subtle.digest('SHA-1',new TextEncoder().encode(s))),azarDe=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
 const dice=t=>{if($('nuest'))$('nuest').textContent=t},cuando=t=>new Date(t).toLocaleString('es-CO',{weekday:'long',day:'numeric',month:'long',hour:'numeric',minute:'2-digit'});
 // ---------- subir a Drive ----------
 let sube=null,otra=false,tS=0,fallas=0,mal='';
 async function nueva(id){if(id&&S.dat!==id){S.dat=id;S.h={};S.p={};fija();return true}}
 function subir(aviso){if(sube){otra=true;return sube}return sube=(async()=>{try{await App.guarda();await copia(aviso);mal='';fallas=0;S.ult=Date.now();App.st.copia=S.ult;App.ajustes();fija();if(S.pdf)await pdfs(aviso);return true}catch(e){console.warn('nube',e?.code,e?.det||e);mal=motivo(e);fallas++;return false}finally{sube=null;pinta();if(otra){otra=false;pronto()}else if(mal)pronto(Math.min(36e5,6e4*2**fallas))}})()}
 async function copia(aviso){const T0=(await Datos.todos('n:')),N=T0.filter(n=>!n.del&&!n.tmp),C=await Datos.todos('c:'),GU=await Datos.todos('s:'),T=(await Datos.todos('t:')),cola=[];
  for(const n of N)for(const p of hojasDe(n))if((S.h[nHoja(p.id)]||0)<p.m)cola.push({k:'p',id:p.id,n:nHoja(p.id),m:p.m});
  const M=[];for(const t of T){if(t.del)continue;const{blob,asset,partes,solo,...r}=t;if(!blob)continue;r.tipo_=blob.type;r.np=Math.max(1,Math.ceil(blob.size/PZ));M.push(r);for(let j=0;j<r.np;j++)if(!S.h[nArch(t.id,j)])cola.push({k:'t',id:t.id,j,n:nArch(t.id,j),m:1})}
  const tot=cola.length;let i=0,F=[],z=0,V=[];const manda=async()=>{if(!F.length)return;const r=await llama('sube',{f:F});if(await nueva(r.datos))throw{code:'falla',det:'carpeta nueva'};for(const[n,m]of V)S.h[n]=m;fija();F=[];V=[];z=0};
  for(const q of cola){if(!si()||!S.drive)return;if(aviso||tot>8)dice(`Subiendo a Drive: ${Math.round(i/tot*100)} %…`);i++;let b,m=q.m;if(q.k==='p'){const r=await Datos.get('p:'+q.id);if(!r)continue;m=r.m;b=new Blob([JSON.stringify({m:r.m,ink:r.ink})])}else{const t=await Datos.get('t:'+q.id);if(!t?.blob)continue;b=t.blob.slice(q.j*PZ,(q.j+1)*PZ)}
   if(z&&z+b.size>PZ)await manda();F.push({n:q.n,m,t:q.k==='p'?'json':'bin',b:await b64(b)});V.push([q.n,m]);z+=b.size;if(F.length>=10||z>=PZ)await manda()}
  await manda();
  const ind=JSON.stringify({app:'apuntes-rosa',v:1,notas:N,citas:C.filter(c=>!c.del),guardados:GU.filter(s=>!s.del),archivos:M,borradas:[...T0,...C,...GU].filter(n=>n.del).map(n=>[n.id,n.m]),ajustes:App.st}),x=await corta(ind.replace(/"copia":\d+/,''));if(S.h.ind!==x){const m=Date.now();const r=await llama('sube',{f:[{n:nInd(),m,t:'json',b:await b64(new Blob([ind]))}]});if(await nueva(r.datos))throw{code:'falla',det:'carpeta nueva'};S.h.ind=x;fija()}}
 // un PDF por apunte, para verlo desde cualquier parte. Los que tienen candado no salen en PDF
 async function pdfs(aviso){const N=(await Datos.todos('n:')),D=new Map(N.map(n=>[n.id,n])),ruta=n=>{const r=[];let c=D.get(n.dir);while(c&&!c.del&&!r.includes(c)){r.unshift(c);c=D.get(c.dir)}return r};
  for(const n of N){if(n.carpeta||n.tmp||App.note||!S.pdf||!si())continue;const R=ruta(n),fuera=n.del||Candado.tiene(n)||R.some(Candado.tiene),p=S.p[n.id],clave=n.t+'|'+R.map(c=>c.t).join('/');if(fuera){if(p){await llama('pdf',{id:n.id});delete S.p[n.id];fija()}continue}
   const v=Math.max(0,...n.pages.map(p=>p.m));if(!v||p&&p[0]>=v&&p[2]===clave||p&&!aviso&&Date.now()-p[1]<9e5)continue;let b=null;try{b=await App.armaPdf(n,()=>!App.note)}catch(e){console.warn('pdf',e);continue}if(!b)return;if(b.size>3e7)continue;dice('Subiendo a Drive el PDF de «'+n.t+'»…');await llama('pdf',{id:n.id,n:App.limpio(n.t).slice(0,80),ruta:R.map(c=>App.limpio(c.t).slice(0,60)),b:await b64(b)});S.p[n.id]=[v,Date.now(),clave];fija()}}
 const pronto=(ms=45000)=>{clearTimeout(tS);if(si()&&S.drive)tS=setTimeout(()=>{if(document.hidden||!navigator.onLine)return;subir()},ms)};
 // ---------- traer de Drive ----------
 async function traer(){if(sube)await sube;const b=$('nutrae');b.disabled=true;try{dice('Buscando en tu Drive…');await App.guarda();const{L,datos}=await llama('lista');S.dat=datos;const I=L.map(x=>x[0]).filter(n=>/^apuntes-\w+\.json$/.test(n)),hay=new Map(L);if(!I.length){dice('En tu Drive todavía no hay una copia.');return}
   const D={app:'apuntes-rosa',v:1,notas:[],citas:[],guardados:[],archivos:[],ajustes:null},mapa={notas:new Map,citas:new Map,guardados:new Map,archivos:new Map},bor=new Map;let ma=0;
   for(const n of I){const{f}=await llama('baja',{n:[n]});let d;try{d=JSON.parse(new TextDecoder().decode(bin(f[n])))}catch{continue}for(const k in mapa)for(const x of d[k]||[]){const l=mapa[k].get(x.id);if(!l||(x.m||0)>(l.m||0))mapa[k].set(x.id,x)}for(const[i,m]of d.borradas||[])bor.set(i,Math.max(m||0,bor.get(i)||0));if(+hay.get(n)>ma){ma=+hay.get(n);D.ajustes=d.ajustes}}
   for(const k in mapa)D[k]=[...mapa[k].values()].filter(x=>!(bor.get(x.id)>=(x.m||0)));
   const orden=D.notas.flatMap(hojasDe).map(p=>nHoja(p.id)).filter(n=>hay.has(n)),C=new Map,pide=async n=>{if(!C.has(n)){const i=orden.indexOf(n),G=i<0?[n]:orden.slice(i,i+12);const{f}=await llama('baja',{n:G});for(const g in f)C.set(g,f[g])}const v=C.get(n);C.delete(n);return v?bin(v):null};
   const A=new Map(D.archivos.map(t=>[t.id,t.np||1])),Z={tiene:x=>x.startsWith('hojas/')&&hay.has(nHoja(x.slice(6,-5))),async saca(x,tipo){if(x==='apuntes.json')return new Blob([JSON.stringify(D)]);if(x.startsWith('hojas/')){const n=nHoja(x.slice(6,-5));if(!hay.has(n))return null;const u=await pide(n);return u&&new Blob([u])}const id=x.slice(9),P=[];for(let j=0;j<(A.get(id)||1);j++){const n=nArch(id,j);if(!hay.has(n))return null;const u=await pide(n);if(!u)return null;P.push(u)}return new Blob(P,{type:tipo})}};
   for(const[n,m]of L)if(!/^apuntes-/.test(n))S.h[n]=+m||1;fija();const r=await Copia.recupera(Z);dice(r?$('copt').textContent:'No pude traer todo. Lo que ya tenías sigue igual. Intenta otra vez.')}
  catch(e){console.warn('traer',e?.code,e?.det||e);dice(motivo(e))}finally{b.disabled=false}}
 // ---------- calendario ----------
 const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,mas=(s,n)=>{const d=new Date(+s.slice(0,4),s.slice(5,7)-1,+s.slice(8)+n);return iso(d)},firma=c=>[c.t,c.d,c.h||'',c.ok?1:0,c.del?1:0].join('|'),tit=c=>(c.ok?'✓ ':'')+c.t;
 let cal=null,tC=0,ultC=0;
 function calendario(){if(cal){clearTimeout(tC);tC=setTimeout(calendario,3000);return cal}return cal=(async()=>{try{const hoy=iso(new Date),desde=mas(hoy,-31),hasta=mas(hoy,365),L=await Inicio.citas(),env=new Map;
   for(const c of L){const f=firma(c),v=S.c[c.id];if(c.g?v&&v!==f:!c.del&&!c.ok&&c.d>=desde&&v!==f)env.set(c.id,f)}
   const r=await llama('cal',{tz:Intl.DateTimeFormat().resolvedOptions().timeZone||'America/Bogota',desde,hasta,mios:L.filter(c=>env.has(c.id)).map(c=>({id:c.id,g:c.g||'',t:tit(c),d:c.d,h:c.h||'',del:!!c.del}))}),E=new Map(r.ev.map(e=>[e.g,e]));
   for(const c of await Inicio.citas()){const id=c.id;if(id in r.g){S.c[id]=env.get(id);if(c.g!==r.g[id]){c.g=r.g[id];if(!c.g)delete c.g;await Inicio.fijaCita(c)}if(c.g)E.delete(c.g);continue}
    if(!c.g||c.del)continue;const e=E.get(c.g);if(e){E.delete(c.g);if(r.mal.includes(id)||S.c[id]&&S.c[id]!==firma(c))continue;const t=e.t.replace(/^✓ /,'');if(t!==c.t||e.d!==c.d||e.h!==(c.h||'')){Object.assign(c,{t:t.slice(0,120),d:e.d,h:e.h,m:Date.now()});await Inicio.fijaCita(c)}S.c[id]=firma(c)}
    else if(r.todo&&c.d>=desde&&c.d<=hasta&&S.c[id]===firma(c)){Object.assign(c,{del:true,m:Date.now()});await Inicio.fijaCita(c);S.c[id]=firma(c)}}
   const X=[];for(const e of E.values()){let d=e.d;for(let i=0;i<15;i++){X.push({id:'g'+X.length,goo:1,t:e.t,d,h:e.h,...(i&&d>hoy?{sig:1}:{})});if(!e.f||d>=e.f)break;d=mas(d,1)}}
   ultC=Date.now();fija();await Datos.put('google',X);Inicio.externos(X);calMal='';return true}catch(e){console.warn('calendario',e?.code,e?.det||e);calMal=motivo(e);return false}finally{cal=null;pinta()}})()}
 let calMal='';const prontoC=(ms=4000)=>{clearTimeout(tC);if(si()&&S.cal)tC=setTimeout(()=>navigator.onLine&&calendario(),ms)};
 // ---------- pantalla ----------
 function pinta(){const on=si();if(!$('nuest'))return;$('nucon').hidden=on;if(!on)$('nucod').hidden=true;$('nusi').hidden=!on;$('nud').checked=S.drive;$('nup').checked=S.pdf;$('nuc').checked=S.cal;$('nupf').hidden=!S.drive;$('nuver').href=/^https:\/\/drive\.google\.com\//.test(S.car)?S.car:'https://drive.google.com';
  if(!sube)dice(!on?'':[S.drive?mal||(S.ult?'✓ Tus apuntes están en Drive. Última vez: '+cuando(S.ult):'Todavía no he subido nada.'):'Drive está apagado.',S.cal?calMal?'Calendario: '+calMal:ultC?'✓ Calendario conectado.':'':''].filter(Boolean).join(' '));
  const n=$('nube');if(n&&on&&S.drive&&!App.note)n.textContent=mal?'Drive: '+mal:S.ult?'En Drive: '+cuando(S.ult):'Conectado con Google.'}
 async function conecta(){const i=$('nuk'),t=$('nut'),b=$('nub');const m=/^(\S+?)(?:#([0-9a-f]{32}))?$/.exec(i.value.trim().replace(/^.*?(https:)/s,'$1'));if(!m||!U.test(m[1])){t.textContent=/\/dev\b/.test(i.value)?'Ese es el enlace de prueba. Usa el que termina en /exec.':'Ese no es el enlace. Empieza por https://script.google.com y termina en /exec.';return}
  b.disabled=true;t.textContent='Probando…';const k=m[2]||borra();try{const r=await llama('hola',{url:m[1]},m[1],k);const id=S.id;S={...S,u:m[1],k,id,h:{},p:{},c:{},car:r.carpeta,dat:r.datos,ult:0};mal=calMal='';i.value='';t.textContent='';
    const l=await llama('lista').catch(()=>null);let hay=0;if(l){for(const[n,v]of l.L){if(/^apuntes-/.test(n))hay++;else S.h[n]=+v||1}}fija();App.panel('pCfg');pinta();lleva($('nuh'));App.say('¡Listo! Ya estoy conectado con Google',4000);await calendario();const vacia=!(await Datos.todos('n:')).some(n=>!n.del&&!n.tmp);if(hay&&vacia){dice('En tu Drive hay una copia. Toca «Traer de Drive» para recuperarla.')}else await subir(true)}
  catch(e){console.warn('conectar',e?.code,e?.det||e);t.textContent=e?.code==='red'?'No hay internet. Revísalo e intenta otra vez.':motivo(e)}finally{b.disabled=false}}
 // la clave del código se conserva hasta conectar, para que copiarlo dos veces no la cambie
 const borra=()=>{let k='';try{k=localStorage.getItem(LE)||'';if(!/^[0-9a-f]{32}$/.test(k))localStorage.setItem(LE,k=azar(16))}catch{k||=azar(16)}return k};
 async function copiaCod(){const t=CODIGO(borra());let ok=false;try{await navigator.clipboard.writeText(t);ok=true}catch{const a=h('textarea',{value:t});a.style.cssText='position:fixed;opacity:0';$('pNube').append(a);a.select();ok=document.execCommand('copy');a.remove()}$('nucop').textContent=ok?'✓ Código copiado':'No se pudo copiar';setTimeout(()=>$('nucop').textContent='Copiar el código',4000)}
 // el código QR lleva a esta misma página con el enlace después de #, que nunca sale del equipo
 async function qr(){const c=$('nucod');if(!c.hidden){c.hidden=true;return}if(!window.qrcode)await new Promise((r,x)=>document.head.append(h('script',{src:'qr.js',onload:r,onerror:x})));const q=qrcode(0,'M');q.addData(location.origin+location.pathname+'#nube='+S.u.slice(8)+'~'+S.k);q.make();const n=q.getModuleCount(),e=6,l=h('canvas',{width:(n+8)*e,height:(n+8)*e}),x=l.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,l.width,l.height);x.fillStyle='#000';for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(q.isDark(i,j))x.fillRect((j+4)*e,(i+4)*e,e,e);l.setAttribute('role','img');l.setAttribute('aria-label','Código QR para conectar otro equipo');c.replaceChildren(h('p',{textContent:'En la tableta, abre la cámara, apunta a este código y toca el enlace que sale. Después toca Conectar.'}),l,h('small',{textContent:'No le mandes foto de este código a nadie: abre tu copia y tu calendario.'}));c.hidden=false;lleva(c)}
 function llega(){const m=/^#nube=(script\.google\.com\/[^~]+)~([0-9a-f]{32})$/.exec(location.hash);if(!m)return;history.replaceState(null,'',location.pathname+location.search);if(si()&&S.u==='https://'+m[1]&&S.k===m[2])return App.say('Este equipo ya está conectado');App.panel('pNube');$('nuk').value='https://'+m[1]+'#'+m[2];$('nut').textContent='Ya puse tu enlace. Toca Conectar solo si el código lo sacaste tú de tu otro equipo.';lleva($('nub'))}
 function arma(){const li=(...k)=>h('li',{},...k),b=t=>h('b',{textContent:t}),ch=(id,t,s,f)=>h('label',{className:'f',id:id+'f'},h('span',{textContent:t}),h('input',{type:'checkbox',id,onchange:e=>f(e.target.checked)}),h('small',{textContent:s}));
  const x=h('button',{className:'t',textContent:'✕',onclick:()=>App.panel('pCfg')});x.setAttribute('aria-label','Cerrar');const i=h('input',{type:'text',id:'nuk',placeholder:'https://script.google.com/…/exec',autocomplete:'off'});i.setAttribute('aria-label','Enlace de la aplicación web');
  const p=h('section',{className:'pop',id:'pNube',hidden:true},h('div',{className:'top'},h('h2',{textContent:'Conectar con Google'}),x),h('p',{textContent:'Se hace una sola vez. Es más fácil abriendo esta aplicación en un computador: al final te doy un código para pasarlo a la tableta con la cámara. Crea un programita en tu propia cuenta de Google que guarda los apuntes en tu Drive y habla con tu calendario.'}),
   h('ol',{},li('Copia el código. ',h('div',{className:'wrap'},h('button',{className:'b',id:'nucop',textContent:'Copiar el código',onclick:copiaCod}))),li('Abre ',h('a',{href:'https://script.google.com/home/projects/create',target:'_blank',rel:'noopener',textContent:'un proyecto nuevo de Google'}),'. Borra lo que trae, pega el código y toca el disquete para guardar.'),li('Arriba, toca ',b('Implementar'),' y ',b('Nueva implementación'),'. En la ruedita escoge ',b('Aplicación web'),'.'),li('En «Ejecutar como» deja ',b('Yo'),'. En «Quién tiene acceso» escoge ',b('Cualquier persona'),'. Toca ',b('Implementar'),'.'),li('Toca ',b('Autorizar acceso'),' y escoge tu cuenta. Google avisa que no conoce la aplicación, porque es tuya: toca ',b('Configuración avanzada'),', luego ',b('Ir al proyecto'),' y ',b('Permitir'),'.'),li('Copia el enlace de ',b('Aplicación web'),', el que termina en /exec, y pégalo aquí.')),i,h('div',{className:'wrap'},h('button',{className:'b p',id:'nub',textContent:'Conectar',onclick:conecta})),h('p',{id:'nut',role:'status'}),h('small',{textContent:'¿Ya lo conectaste en otro equipo? Allá toca «Conectar otro equipo» y escanea el código. O en tu Drive, en la carpeta Apuntes rosa, hay un archivo llamado «Enlace para conectar otra tableta». Copia ese enlace y pégalo aquí. No se lo des a nadie: quien lo tenga puede ver tu copia y tu calendario.'}));
  $('pCfg').after(p);App.PANS.push('pNube');
  const S1=h('div',{id:'nusi',hidden:true},ch('nud','Subir mis apuntes a Drive','Se suben solos un ratico después de escribir, cuando hay internet.',v=>{S.drive=v;fija();pinta();if(v)subir(true)}),ch('nup','También en PDF','Un PDF por apunte, para abrirlo desde cualquier parte. Los que tienen candado no salen en PDF.',v=>{S.pdf=v;fija();if(v)pronto(1000)}),ch('nuc','Conectar Google Calendar','Tus actividades salen en Google y las de Google salen aquí.',v=>{S.cal=v;fija();if(v)calendario();else{Datos.put('google',[]);Inicio.externos([]);calMal='';pinta()}}),h('div',{className:'wrap'},h('button',{className:'b',id:'nuya',textContent:'Subir ahora',onclick:async()=>{if(S.cal)calendario();if(S.drive)await subir(true);else App.say('Primero prende «Subir mis apuntes a Drive»')}}),h('button',{className:'b',id:'nutrae',textContent:'Traer de Drive',onclick:traer}),h('button',{className:'b',id:'nuqr',textContent:'Conectar otro equipo',onclick:qr}),h('a',{className:'b',id:'nuver',target:'_blank',rel:'noopener',textContent:'Ver mi carpeta'})),h('div',{id:'nucod',hidden:true}),h('div',{className:'wrap'},h('button',{className:'b',id:'nuno',textContent:'Desconectar',onclick:e=>{if(e.target.textContent==='Desconectar'){e.target.textContent='¿Desconectar de verdad?';return}e.target.textContent='Desconectar';clearTimeout(tS);clearTimeout(tC);S={...S,u:'',k:'',h:{},p:{},c:{},ult:0,car:'',dat:''};mal=calMal='';fija();Datos.put('google',[]);Inicio.externos([]);pinta();App.say('Desconectado. Lo que ya estaba en tu Drive sigue ahí.',4000)}})));
  $('copt').after(h('h3',{id:'nuh',textContent:'Google Drive y Calendario'}),h('p',{id:'nuest',role:'status'}),h('div',{className:'wrap',id:'nucon'},h('button',{className:'b p',id:'nuab',textContent:'Conectar con Google',onclick:()=>{$('nut').textContent='';App.panel('pNube');$('pNube').scrollTop=0}})),S1);
  // cada vez que algo se guarda, se avisa
  const m=Datos.marca;Datos.marca=(...k)=>{m(...k);if(!si())return;if(k.some(x=>x[0]==='c'))prontoC();pronto()};
  Datos.get('google').then(L=>{if(L?.length&&S.cal&&si())Inicio.externos(L)});setTimeout(pinta,1500);pinta();const vuelve=()=>{if(!si())return;pronto(3000);if(S.cal&&Date.now()-ultC>3e5)prontoC(1500)};vuelve();setTimeout(llega,900);addEventListener('hashchange',llega);addEventListener('online',vuelve);document.addEventListener('visibilitychange',()=>{if(!document.hidden)vuelve()});$('casa')?.addEventListener('click',()=>pronto(5000))}
 return{arma,subir,calendario,traer,CODIGO,get estado(){return S}}
})();
