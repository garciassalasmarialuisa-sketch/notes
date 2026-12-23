// Plantillas de formato de títulos: f letra, s tamaño, c color, g grosor, e espacio entre renglones, d espacio después
const TITULOS=(()=>{const E=(...L)=>Object.fromEntries(['t1','t2','t3','n'].map((k,i)=>{const[f,s,c,g,e,d]=L[i];return[k,{f,s,c,g,e,d}]}));return{
 rosa:{n:'Rosada',e:E(['Pacifico',50,'#d9487a',0,1.15,22],['Baloo 2',40,'#e25b86',2,1,14],['Nunito',32,'#8a3a58',2,1,10],['Nunito',27,'#14161c',0,1,12])},
 word:{n:'Como Word',e:E(['Poppins',50,'#1f4e9e',0,1,20],['Poppins',38,'#2e74b5',0,1,14],['Poppins',30,'#1f3864',1,1,10],['Nunito',26,'#14161c',0,1,12])},
 elegante:{n:'Elegante',e:E(['Playfair Display',52,'#6b2340',1,1,22],['Playfair Display',38,'#a05570',0,1,14],['Lora',30,'#6b2340',1,1,10],['Lora',26,'#2b2b30',0,1,12])},
 mano:{n:'A mano',e:E(['Caveat',62,'#17339b',2,1,20],['Patrick Hand',42,'#d9487a',0,1,14],['Patrick Hand',34,'#17339b',0,1,10],['Patrick Hand',30,'#14161c',0,1,12])},
 dulce:{n:'Dulce',e:E(['Sniglet',48,'#8a5fd1',0,1,22],['Fredoka',38,'#e07aa8',1,1,14],['Fredoka',31,'#2f9c95',0,1,10],['Quicksand',27,'#2b2b30',1,1,12])},
 colegio:{n:'De colegio',e:E(['Schoolbell',56,'#c62f3b',2,1,20],['Schoolbell',42,'#17339b',1,1,14],['Kalam',31,'#2e7d4f',0,1,10],['Kalam',27,'#14161c',0,1,12])}}})();
