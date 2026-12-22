// La ropita de Baozi: gorros, ropa y adornos, cada uno con su color. Se dibuja encima del animalito en toda la aplicación.
const Traje=(()=>{
 const $=i=>document.getElementById(i),o=(c,k=18)=>`style="fill:color-mix(in oklab,${c},#3a1022 ${k}%)"`,l=(c,k=35)=>`style="fill:color-mix(in oklab,${c},#fff ${k}%)"`,ra=(c,w=2.2,k=22)=>`fill="none" style="stroke:color-mix(in oklab,${c},#3a1022 ${k}%)" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
 const estre=(x,y,r)=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return d+'z'},cora=(x,y,s)=>`M${x} ${y+s*.9}C${x-s*1.7} ${y-s*.2} ${x-s*.7} ${y-s*1.2} ${x} ${y-s*.35}C${x+s*.7} ${y-s*1.2} ${x+s*1.7} ${y-s*.2} ${x} ${y+s*.9}z`;
 const flor=(x,y,r,c,m='#ffd84d')=>[0,1,2,3,4].map(i=>{const a=-Math.PI/2+i*Math.PI*.4;return`<circle cx="${(x+Math.cos(a)*r).toFixed(1)}" cy="${(y+Math.sin(a)*r).toFixed(1)}" r="${(r*.78).toFixed(1)}" fill="${c}"/>`}).join('')+`<circle cx="${x}" cy="${y}" r="${(r*.62).toFixed(1)}" fill="${m}"/>`;
 const lazo=(x,y,s,c)=>`<path d="M${x} ${y}c${-s*.5} ${-s*.8} ${-s*1.7} ${-s*1} ${-s*1.8} ${-s*.3}v${s*.6}c${s*.1} ${s*.7} ${s*1.3} ${s*.5} ${s*1.8} ${-s*.3}zM${x} ${y}c${s*.5} ${-s*.8} ${s*1.7} ${-s*1} ${s*1.8} ${-s*.3}v${s*.6}c${-s*.1} ${s*.7} ${-s*1.3} ${s*.5} ${-s*1.8} ${-s*.3}z" fill="${c}"/><rect x="${x-s*.36}" y="${y-s*.42}" width="${s*.72}" height="${s*.84}" rx="${s*.28}" ${o(c)}/>`;
 // la parte de abajo del cuerpo, desde donde empieza la ropa
 const CU='M9.500 84C28 96 92 96 110.500 84C106 100 87 105.500 60 105.500S14 100 9.500 84z';
 const CAB={
  fiesta:['Gorrito de fiesta',c=>`<path d="M60-13L82 31Q60 41 38 31z" fill="${c}"/><path d="M52 3l15 7M46 15l28 11M40 27l12 8" ${`fill="none" style="stroke:color-mix(in oklab,${c},#fff 65%)" stroke-width="4"`}/><circle cx="60" cy="-13" r="6.500" ${l(c,60)}/>`],
  lana:['Gorro de lana',c=>`<path d="M27 38C28 6 92 6 93 38z" fill="${c}"/><path d="M44 17v18M60 13v22M76 17v18" ${ra(c,2.4,14)}/><rect x="23" y="31" width="74" height="13" rx="6.500" ${l(c,45)}/><circle cx="60" cy="8" r="9" ${l(c,60)}/>`],
  gorra:['Gorra',c=>`<path d="M30 37C30 8 90 8 90 37z" fill="${c}"/><path d="M28 36Q60 26 92 36Q116 37 113 45Q88 40 28 40z" ${o(c)}/><circle cx="60" cy="15" r="3" ${o(c)}/><path d="${estre(58,27,6)}" fill="#fff"/>`],
  navidad:['Gorro navideño',c=>`<path d="M28 36C32 6 66-8 98 20Q88 18 86 36z" fill="${c}"/><path d="M84 20Q86 26 86 34" ${ra(c,2)}/><rect x="22" y="30" width="74" height="13" rx="6.500" fill="#fff"/><circle cx="99" cy="23" r="7.500" fill="#fff"/>`],
  corona:['Corona',c=>`<path d="M34 36L30 8l15 13L60 1l15 20L90 8l-4 28Q60 43 34 36z" fill="${c}"/><path d="M35 32Q60 39 85 32" ${ra(c,3,16)}/><circle cx="30" cy="8" r="3.500" fill="#fff"/><circle cx="60" cy="1" r="4" fill="#fff"/><circle cx="90" cy="8" r="3.500" fill="#fff"/><path d="${cora(60,26,5)}" fill="#ff5c93"/>`],
  mono:['Moño',c=>lazo(60,20,15,c)],
  cinti:['Cintillo de flores',c=>`<path d="M19 45Q60 4 101 45" ${ra('#8fce9b',4,8)}/>${flor(33,30,5.5,c)}${flor(60,22,6.5,c)}${flor(87,30,5.5,c)}`],
  orejas:['Cintillo de conejo',c=>`<path d="M44 26C30-2 34-22 43-22S56 0 54 24zM76 26C90-2 86-22 77-22S64 0 66 24z" fill="${c}"/><path d="M46 18C38-2 40-14 43-14S51 0 50 17zM74 18C82-2 80-14 77-14S69 0 70 17z" ${l(c,60)}/><path d="M20 44Q60 6 100 44" ${ra(c,4.5,12)}/>`],
  boina:['Boina',c=>`<path d="M22 31C20 8 84 0 98 22C103 34 84 37 60 37S24 40 22 31z" fill="${c}"/><path d="M30 34Q60 41 90 33" ${ra(c,4,20)}/><path d="M62 9q0-6 4-8" ${ra(c,3.500,20)}/>`],
  grado:['Birrete',c=>`<path d="M36 22v14Q60 46 84 36V22z" ${o(c,26)}/><path d="M60 0L108 18L60 35L12 18z" fill="${c}"/><path d="M60 17Q88 20 95 25v15" fill="none" stroke="#f5b82e" stroke-width="2.600" stroke-linecap="round"/><path d="M95 38l-4 12h8z" fill="#f5b82e"/>`],
  chef:['Gorro de chef',c=>`<path d="M36 24C16 22 22-4 41 1C46-14 74-14 79 1C98-4 104 22 84 24z" fill="#fff" stroke="#e7d5dc" stroke-width="1.500"/><path d="M36 22Q60 28 84 22V36Q60 43 36 36z" fill="${c}"/>`],
  bruja:['Sombrero mágico',c=>`<path d="M38 32C44 10 56-6 78-14C72 0 78 16 82 32z" fill="${c}"/><path d="M39 28Q60 35 81 28v7Q60 41 38 35z" ${l(c,55)}/><ellipse cx="60" cy="36" rx="42" ry="7" ${o(c)}/><path d="M39 27Q60 34 81 27l1 7Q60 41 38 34z" ${l(c,55)}/><path d="${estre(58,12,5)}" fill="#ffd84d"/>`]};
 const CUE={
  camiseta:['Camiseta de rayas',c=>`<path d="${CU}" fill="#fff"/><path d="M13 91Q60 105 107 91M22 98.500Q60 108 98 98.500" fill="none" stroke="${c}" stroke-width="4.200"/><path d="M9.500 84C28 96 92 96 110.500 84" fill="none" stroke="${c}" stroke-width="3.500" stroke-linecap="round"/>`],
  sueter:['Suéter con corazón',c=>`<path d="${CU}" fill="${c}"/><path d="M9.500 84C28 96 92 96 110.500 84" ${ra(c,5,16)}/><path d="${cora(60,99,5)}" fill="#fff"/>`],
  overol:['Overol',c=>`<path d="${CU}" fill="${c}"/><path d="M26 91L20 80M94 91l6-11" ${ra(c,6,10)}/><circle cx="26" cy="92" r="3" fill="#ffd84d"/><circle cx="94" cy="92" r="3" fill="#ffd84d"/><path d="M50 94h20v5q-10 6-20 0z" ${l(c,28)}/>`],
  bufanda:['Bufanda',c=>`<path d="M9 82C30 95 90 95 111 82l1 8C92 103 28 103 8 90z" fill="${c}"/><path d="M76 93l15-2 4 18q-8 3-15 1z" ${o(c,12)}/><path d="M25 89l-2 8M43 93l-1 7M61 94v7" ${ra(c,2.500,16)}/><path d="M81 104l14-2" ${`fill="none" style="stroke:color-mix(in oklab,${c},#fff 55%)" stroke-width="3"`}/>`],
  tutu:['Tutú',c=>`<path d="M10 86Q60 98 110 86L118 99Q112 107 104 102Q97 110 88 104Q80 111 71 105Q60 112 49 105Q40 111 32 104Q23 110 16 102Q8 107 2 99z" ${l(c,30)}/><path d="M10 86Q60 98 110 86L112 93Q60 105 8 93z" fill="${c}"/>${lazo(60,96,6,c)}`],
  capa:['Capa de héroe',c=>`<path d="M10 82Q-8 96-4 110Q8 104 18 108L24 92zM110 82Q128 96 124 110Q112 104 102 108L96 92z" fill="${c}"/><path d="M10 82Q60 100 110 82" ${ra(c,5,8)}/><circle cx="60" cy="93" r="5.500" fill="#ffd84d"/><path d="${estre(60,93,3.6)}" fill="#fff"/>`],
  uniforme:['Uniforme escolar',c=>`<path d="${CU}" fill="${c}"/><path d="M34 90L60 94L50 104zM86 90L60 94L70 104z" fill="#fff"/><path d="M60 94l5 5-5 9-5-9z" fill="#e0446e"/>`],
  pijama:['Pijama',c=>`<path d="${CU}" ${l(c,45)}/><path d="${estre(28,96,4)}${estre(47,100,3.4)}${estre(74,100,3.4)}${estre(92,96,4)}" fill="${c}"/><path d="M9.500 84C28 96 92 96 110.500 84" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="98" r="2" fill="${c}"/>`]};
 const ACC={
  gafas:['Gafas',c=>`<g fill="#ffffff40" stroke="${c}" stroke-width="3.200"><circle cx="41" cy="67" r="12.500"/><circle cx="79" cy="67" r="12.500"/><path d="M53.500 66q6.500-4 13 0M28.500 65l-14-4M91.500 65l14-4" fill="none" stroke-linecap="round"/></g>`],
  sol:['Gafas de sol',c=>`<path d="M26 58h29q1 18-13 18T26 58zM65 58h29q-2 18-16 18T65 58z" fill="${c}"/><path d="M14 60l12-1h68l12 1" fill="none" stroke="${c}" stroke-width="3.600" stroke-linecap="round"/><path d="M32 62l7 8M71 62l7 8" stroke="#ffffff80" stroke-width="3" stroke-linecap="round"/>`],
  corbatin:['Corbatín',c=>lazo(60,94,9,c)],
  collar:['Collar de perlas',c=>[14,24,35,47.5,60,72.500,85,96,106].map((x,i)=>`<circle cx="${x}" cy="${(83+11*(1-((x-60)/50)**2)).toFixed(1)}" r="4" fill="${i===4?c:'#fff'}" stroke="#e8c9d4" stroke-width="1"/>`).join('')],
  flor:['Florecita',c=>flor(97,42,6.5,c)],
  audi:['Audífonos',c=>`<path d="M12 66C8 8 112 8 108 66" ${ra(c,5,14)}/><rect x="2" y="56" width="14" height="25" rx="7" fill="${c}"/><rect x="104" y="56" width="14" height="25" rx="7" fill="${c}"/>`],
  bigote:['Bigotito',c=>`<path d="M60 74c-4-5-12-3-15 1-2 2-5 2-7 0 2 8 17 9 22 2 5 7 20 6 22-2-2 2-5 2-7 0-3-4-11-6-15-1z" fill="${c}"/>`]};
 const G={cab:['Gorritos y cintillos',CAB],cue:['Ropita',CUE],acc:['Adornos',ACC]},hex=c=>/^#[0-9a-f]{6}$/i.test(c)?c:'#d9487a',tr=()=>App.st.traje,limpio=s=>{const r={};for(const k in G){const v=s?.[k];r[k]=Object.hasOwn(G[k][1],v)?v:'';r['c'+k]=hex(s?.['c'+k])}return r};
 // la ropa va debajo de los adornos y el gorro encima de todo
 const svg=s=>{s=limpio(s);return['cue','acc','cab'].map(k=>s[k]?G[k][1][s[k]][1](s['c'+k]):'').join('')};
 function pinta(){const h=svg(tr());document.querySelectorAll('[data-baozi] .traje').forEach(g=>{g.innerHTML=h})}
 let ta='cab';const pone=d=>{App.st.traje=limpio({...tr(),...d});App.ajustes();panel();pinta()};
 const boton=(t,on,f,...k)=>{const b=document.createElement('button');b.setAttribute('aria-pressed',on);b.append(...k,t);b.onclick=f;return b};
 const muneco=s=>{const d=document.createElement('div');d.className='mu';d.innerHTML=BAOZI_SVG.replace('<g class="traje"></g>',()=>`<g class="traje">${svg(s)}</g>`);return d};
 function panel(){const s=tr();$('trv').innerHTML=BAOZI_SVG;$('trt').replaceChildren(...Object.entries(G).map(([k,[n]])=>{const b=boton(n,k===ta,()=>{ta=k;panel()});b.className='b';return b}));
  $('trg').replaceChildren(boton('Sin nada',!s[ta],()=>pone({[ta]:''}),muneco({})),...Object.entries(G[ta][1]).map(([k,[n]])=>boton(n,s[ta]===k,()=>pone({[ta]:k}),muneco({[ta]:k,['c'+ta]:s['c'+ta]}))));
  $('trcf').hidden=!s[ta];$('trc').replaceChildren(...['#d9487a','#ff8fb1','#d8262f','#f58a1f','#ffc933','#5bbf7a','#4aa8d8','#4450d8','#8a5fd1','#7a4a24','#3a3a3e','#ffffff'].map(c=>{const b=document.createElement('button');b.className='sw';b.style.setProperty('--c',c);b.setAttribute('aria-label','Color '+c);b.setAttribute('aria-pressed',s['c'+ta]===c);b.append(document.createElement('i'));b.onclick=()=>pone({['c'+ta]:c});return b}));$('trx').value=s['c'+ta];pinta()}
 function arma(){App.st.traje=limpio(tr());App.CONF.pTraje={snap:()=>JSON.stringify(tr()),vuelve:v=>{App.st.traje=limpio(JSON.parse(v));App.ajustes();pinta()}};
  $('vestir').onclick=()=>{App.panel('pTraje');panel();$('pTraje').scrollTop=0};$('trx').onchange=e=>pone({['c'+ta]:e.target.value});$('trn').onclick=()=>pone({cab:'',cue:'',acc:''});pinta()}
 return{arma,pinta,svg,G}})();
