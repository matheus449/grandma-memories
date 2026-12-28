'use strict';
// The second balance is furniture points, kept compatible with older saves.
const furnitureCatalog=[
 {id:1,name:'Aparador claro',price:45,need:4,color:'#d7bf95',emoji:'🪵'},
 {id:2,name:'Banco rústico',price:55,need:4,color:'#8b9977',emoji:'🪑'},
 {id:3,name:'Poltrona de leitura',price:85,need:5,color:'#a88c83',emoji:'🛋️'},
 {id:4,name:'Estante artesanal',price:100,need:5,color:'#a1734f',emoji:'📚'},
 {id:5,name:'Cadeira de balanço',price:130,need:6,color:'#bc986a',emoji:'🪑'},
 {id:6,name:'Mesa lateral',price:150,need:6,color:'#c9af87',emoji:'🪵'},
 {id:7,name:'Baú de lembranças',price:180,need:7,color:'#89674f',emoji:'🧳'},
 {id:8,name:'Vitrine de porcelanas',price:220,need:8,color:'#c3c6a7',emoji:'🗄️'}
];
function normalizeRefinement(s){
 s.furnitureOwned=Array.from({length:8},(_,i)=>{
  let a=Array.isArray(s.furnitureOwned?.[i])?s.furnitureOwned[i].filter(n=>Number.isInteger(n)&&n>=1&&n<=8):[];
  if(s.designs?.[i]?.furniture>0)a.push(s.designs[i].furniture);return [...new Set(a)];
 });
 s.activityMemories=Array.isArray(s.activityMemories)?[...new Set(s.activityMemories.filter(x=>typeof x==='string'))]:[];
 if(!s.furnitureEconomy){
  const value={aguaMorna:15,poMagico:25,pausaTempo:20,esponjaTurbo:30,escudoFragil:20,regadorMagico:25,lampiao:30,pilhaExtra:20};
  const refund=Object.entries(value).reduce((sum,[k,v])=>sum+Math.max(0,Math.floor(Number(s.inv?.[k])||0))*v,0)+(s.album?150:0)+(s.glove?120:0);
  s.coins=(Number(s.coins)||0)+refund;s.furnitureEconomy=1;
 }
 s.inv={};s.album=false;s.glove=false;return s;
}
function completedRooms(){return rooms.filter((_,i)=>roomComplete(i)).length}
function unlockedRooms(){return rooms.filter((_,i)=>unlocked(i)).length}
function furnitureOpen(){return completedRooms()>=3}
function furnitureShop(i=-1){
 const ready=completedRooms(),available=unlockedRooms(),eligible=rooms.map((r,j)=>({r,j})).filter(({j})=>roomComplete(j));
 if(!furnitureOpen()){modal('<h2>Loja de móveis</h2><p>Ao terminar três cômodos, será disponibilizado um catálogo de móveis para personalizar a casa.</p><div class="daily-meter"><i style="width:'+ready/3*100+'%"></i></div><p>'+ready+'/3 cômodos restaurados</p><button onclick="tablet(\'life\')">Voltar</button>');return}
 if(!eligible.some(x=>x.j===i))i=roomComplete(roomIndex)&&roomIndex<8?roomIndex:eligible[0].j;
 const title=knowsVisitor(1)?'Loja de móveis · Dona Marta':'Loja de móveis';
 modal('<h2>'+title+'</h2><p>● <b>'+state.coins+'</b> pontos · '+available+' cômodos liberados</p><label class="furniture-target">Cômodo <select onchange="furnitureShop(Number(this.value))">'+eligible.map(({r,j})=>'<option value="'+j+'" '+(j===i?'selected':'')+'>'+r[0]+'</option>').join('')+'</select></label><div class="daily-list furniture-list">'+furnitureCatalog.map(f=>{
  const owned=state.furnitureOwned[i].includes(f.id),selected=state.designs[i].furniture===f.id,locked=available<f.need;
  return '<article class="daily-row"><span class="daily-emoji" style="background:'+f.color+'44">'+f.emoji+'</span><div><b>'+f.name+'</b><small>'+(selected?'Instalado':owned?'Comprado':locked?'🔒 '+f.need+' cômodos liberados':'● '+f.price+' pontos')+'</small></div><button '+(selected||(!owned&&(locked||state.coins<f.price))?'disabled':'onclick="buyFurniture('+i+','+f.id+')"')+'>'+(selected?'Instalado':owned?'Instalar':locked?'Bloqueado':'Comprar')+'</button></article>'
 }).join('')+'</div><div class="actions"><button class="primary" onclick="closeModal()">Ver casa</button><button onclick="tablet(\'life\')">Voltar</button></div>');
}
function buyFurniture(i,id){
 const f=furnitureCatalog.find(q=>q.id===id);if(!f||!furnitureOpen()||!roomComplete(i)||i<0||i>=8)return;
 const owned=state.furnitureOwned[i].includes(id);
 if(!owned){if(unlockedRooms()<f.need||state.coins<f.price)return;state.coins-=f.price;state.furnitureOwned[i].push(id)}
 state.designs[i].furniture=id;save();photoCache.clear();if(renderer)rebuild();sfx('pop');furnitureShop(i);
}
function furnitureButton(){return '<button onclick="furnitureShop()">Loja de móveis'+(furnitureOpen()?'':' · 🔒')+'</button>'}
// Different surfaces require different force; most delicate pieces must be
// cleaned with a gentle stroke, while stubborn stains require stronger work.
const fragileHigh=new Set(['xicara','portaretrato','espelho','espelho_social','frasco','cartas','album','vaso','vaso_social','violino']);
const fragileMedium=new Set(['bule','batedeira','abajur','boneca','relogio_cuco','saboneteira','jarra','lanterna']);
const gentleItems=new Set([...fragileHigh,'colcha','boneca','abajur','sapatinho','saboneteira','portaretrato']);
const strongItems=new Set(['panela','fogao','banheira','churrasqueira','pia_social','regador','banco','cadeira_piscina']);
const forceNames=['Suave','Normal','Forte'];
function cleanProfile(o){
 const fragile=fragileHigh.has(o.id)?3:fragileMedium.has(o.id)?2:o.fragile?1:0;
 const force=gentleItems.has(o.id)?0:strongItems.has(o.id)?2:1;
 const safe=fragile>=3?0:fragile===2?Math.max(1,force):fragile===1?Math.max(1,force):2;
 return {fragile,force,safe,maxErrors:fragile===3?1:fragile===2?2:fragile===1?3:0,threshold:fragile===3?62:fragile===2?102:135};
}
function cleanRate(o,tool,force){
 const p=cleanProfile(o),delta=force-p.force;
 let rate=delta===0?1:delta<0?(delta===-2?.20:.42):1.05;
 if(tool===1)rate*=o.dirt==='gordura'?.68:1.12;
 if(tool===2)rate*=o.dirt==='grudada'?1.6:.88;
 if(tool===3)rate*=p.fragile?1.24:1.04;
 return rate;
}
function forceRisk(o,tool,force,inSensitive,dist){
 const p=cleanProfile(o);if(!p.fragile)return 0;
 const unsafe=Math.max(0,force-p.safe);
 const concentrated=inSensitive?(force===0?.15:force===1?.62:1.28):0;
 const abrasive=tool===2&&p.fragile>=2?.40:0;
 return (unsafe*1.15+concentrated+abrasive)*Math.max(4,Math.min(28,dist))*(tool===3?.45:1);
}
function memoryDescriptor(id){
 const o=objects.find(x=>x.id===id);if(!o)return null;
 return memoryScenes[id]||{name:'Lembrança · '+o.name,room:o.room,prop:o.id,line:''};
}
function firstActivityMemory(key,scene,text,award=''){
 if(state.activityMemories.includes(key)||!renderer)return false;
 state.activityMemories.push(key);save();beginLifeScene({type:'memory',scene,back:'world',step:0,lines:[text],award,auto:true});return true;
}
