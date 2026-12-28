'use strict';
// Optional activities live alongside restoration rather than replacing it.
const recipes=[
 {id:'bolo',name:'Bolo de milho',emoji:'🍰',ingredients:['Ovos','Milho','Leite','Farinha','Fermento'],mix:'Mistura a massa',heat:52,reward:8},
 {id:'pao',name:'Pão caseiro',emoji:'🍞',ingredients:['Farinha','Fermento','Água','Sal'],mix:'Sova a massa',heat:65,reward:9},
 {id:'biscoito',name:'Biscoitos amanteigados',emoji:'🍪',ingredients:['Manteiga','Açúcar','Farinha','Ovos'],mix:'Amassa e modela',heat:43,reward:7},
 {id:'cuca',name:'Cuca de banana',emoji:'🥧',ingredients:['Farinha','Ovos','Banana','Canela','Açúcar'],mix:'Mistura a cobertura',heat:58,reward:10},
 {id:'geleia',name:'Geleia de morango',emoji:'🍓',ingredients:['Morango','Açúcar','Limão'],mix:'Mexa a panela',heat:37,reward:6},
 {id:'cha',name:'Chá de erva-doce',emoji:'🫖',ingredients:['Água','Erva-doce','Mel'],mix:'Mistura a infusão',heat:72,reward:5}
];
const seedKinds={margarida:{name:'Margaridas',color:'#f6e8bd',duration:140},lavanda:{name:'Lavanda',color:'#b993c7',duration:190},girassol:{name:'Girassóis',color:'#eac252',duration:240}};
const gardenPositions=[[-3.25,14.45],[-2.20,14.45],[2.20,14.45],[3.25,14.45]];
const clues=[
 {id:'fita',room:2,need:'regador',name:'Fita azul',prop:'cartas',hint:'Perto do chão, no canto esquerdo do jardim.',x:-5.35,z:10.4,text:'Uma fita azul envolve um bilhete: “Para abrir o caminho das lembranças, procura o lugar onde o tempo anda devagar.” A vovó marcou o desenho de um relógio.'},
 {id:'foto',room:0,need:'relogio',name:'Fotografia de domingo',prop:'portaretrato',hint:'Ao lado da parede, à esquerda do relógio.',x:-5.35,z:.2,text:'Uma foto mostra a vovó e cinco vizinhos numa mesa comprida. No verso, “A mesa é para quem chegar. Volta à cozinha e procura onde guardávamos as receitas.”'},
 {id:'receita',room:1,need:'batedeira',name:'Receita rabiscada',prop:'cartas',hint:'No canto direito da cozinha, perto do chão.',x:17.35,z:-9.8,text:'Entre as medidas da receita, há um desenho de uma flor de lavanda. Abaixo, a frase: “Até as visitas têm um lugar de carinho nesta casa.”'},
 {id:'laco',room:5,need:'vaso_social',name:'Laço de lavanda',prop:'frasco',hint:'Procura junto à parede direita do banheiro social.',x:5.25,z:-19.8,text:'Um laço perfumado guarda uma data de aniversário. A vovó registrou: “No quarto, há algo que costurei para quem viesse depois.”'},
 {id:'retalho',room:3,need:'colcha',name:'Retalho bordado',prop:'cartas',hint:'No canto esquerdo do quarto, perto da parede.',x:-17.35,z:-9.8,text:'Um retalho traz as iniciais da família e a palavra “acolher”. Num canto, há uma seta apontando para o banheiro da suíte.'},
 {id:'chave',room:6,need:'frasco',name:'Chave de bronze',prop:'relogio',hint:'Junto à parede esquerda da suíte.',x:-17.35,z:-19.8,text:'A chave estava presa a uma etiqueta: “Cada porta aberta deixa entrar um novo domingo. Procura o quintal em que todos se reuniam.”'},
 {id:'convite',room:7,need:'jarra',name:'Convite antigo',prop:'cartas',hint:'No canto direito dos fundos, junto ao muro.',x:17.35,z:-18.2,text:'Um convite para almoço em família traz os cinco nomes dos vizinhos. “Há uma última carta para ti”, escreveu a vovó. “Procura entre as coisas que guardamos no alto.”'},
 {id:'ultima',room:4,need:'cartas',name:'A última carta',prop:'cartas',hint:'No canto esquerdo do sótão, ao lado da parede.',x:18.65,z:-19.8,text:'Meu amor, se chegaste até aqui, entendeste o segredo da casa. Não eram os móveis nem os tesouros: eram as pessoas que passavam por estas portas. Agora, enche-a de novos domingos. Com todo o meu carinho, vovó.'}
];
const weeklyEvents=[
 {dow:2,id:'aniversario',name:'Aniversário da família',emoji:'🎂',room:1,need:'food',line:'O bolo está na mesa. Os vizinhos lembram dos aniversários que a vovó preparava, e cada um conta uma história engraçada da família.'},
 {dow:4,id:'flores',name:'Tarde das flores',emoji:'🌷',room:2,need:'bouquet',line:'As flores que plantaste agora enfeitam a mesa. Os vizinhos trocam mudas e lembram do jardim da vovó.'},
 {dow:6,id:'domingo',name:'Almoço de domingo',emoji:'🍽️',room:1,need:'food',line:'A mesa está posta e o aroma da comida enche a casa. A conversa se prolonga, como nos domingos de antigamente.'}
];
const weekdays=['Segunda','Terça','Quarta','Quinta','Sexta','Sábado','Domingo'];
function normalizeDaily(s){
 s.cooked=Object.fromEntries(recipes.map(r=>[r.id,Math.max(0,Math.floor(Number(s.cooked?.[r.id])||0))]));
 s.food=Object.fromEntries(recipes.map(r=>[r.id,Math.min(99,Math.max(0,Math.floor(Number(s.food?.[r.id])||0)))]));
 s.garden=Array.from({length:4},(_,i)=>{let p=s.garden?.[i];return p&&seedKinds[p.seed]?{seed:p.seed,progress:Math.min(seedKinds[p.seed].duration,Math.max(0,Number(p.progress)||0)),water:Math.min(240,Math.max(0,Number(p.water)||0))}:null});
 s.bouquets=Math.min(999,Math.max(0,Math.floor(Number(s.bouquets)||0)));
 s.pet=s.pet&&['dog','cat'].includes(s.pet.kind)?{kind:s.pet.kind,name:String(s.pet.name|| (s.pet.kind==='dog'?'Caramelo':'Pipoca')).slice(0,22),affection:Math.min(100,Math.max(0,Number(s.pet.affection)||0))}:null;
 s.clues=Array.isArray(s.clues)?[...new Set(s.clues.filter(id=>clues.some(c=>c.id===id)))]:[];
 s.events=Array.isArray(s.events)?[...new Set(s.events.filter(d=>Number.isInteger(d)&&d>0))].slice(-75):[];
 return s;
}
function returnDaily(){tablet('life')}
function dailyButtons(){return '<button onclick="recipeBook()">Receitas da vovó</button><button onclick="gardenBook()">Jardinagem</button><button onclick="petDialog()">Companheiro</button><button onclick="mysteryBook()">Segredos da família</button><button onclick="eventCalendar()">Calendário e festas</button>'}
let cooking=null,cookTimer=null;
function stopCooking(){if(cookTimer)clearInterval(cookTimer);cookTimer=null;cooking=null}
function canCook(){return activeScreen==='world'&&roomIndex===1&&unlocked(1)&&state.tasks[1]>=1}
function recipeBook(){
 stopCooking();const ready=canCook();
 modal('<h2>Caderno de receitas</h2><p>'+(ready?'Escolhe uma receita. Cada prato preparado pode ser levado a uma celebração.':'Vai à cozinha e restaura o fogão para preparar as receitas.')+'</p><div class="daily-list">'+recipes.map(r=>'<article class="daily-row"><span class="daily-emoji">'+r.emoji+'</span><div><b>'+r.name+'</b><small>'+r.ingredients.join(', ')+' · '+(state.food[r.id]||0)+' guardado(s)</small></div><button '+(ready?'onclick="startCooking(\''+r.id+'\')"':'disabled')+'>Preparar</button></article>').join('')+'</div><button onclick="returnDaily()">Voltar ao iTab</button>');
}
function startCooking(id){
 const r=recipes.find(q=>q.id===id);if(!r||!canCook())return;stopCooking();
 const shuffled=[...r.ingredients];for(let i=shuffled.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}
 cooking={r,order:shuffled,index:0,stirs:0,stage:'ingredients',heat:0,dir:1};drawCooking();
}
function drawCooking(){
 if(!cooking)return;const c=cooking,r=c.r;
 let body='';
 if(c.stage==='ingredients')body='<p>Adiciona os ingredientes na ordem do caderno.</p><div class="recipe-order">'+r.ingredients.map((v,i)=>'<span class="'+(i<c.index?'done':i===c.index?'next':'')+'">'+(i<c.index?'✓ ':'')+v+'</span>').join('')+'</div><div class="ingredient-grid">'+c.order.map(v=>'<button '+(r.ingredients.slice(0,c.index).includes(v)?'disabled':'onclick="pickIngredient(\''+v+'\')"')+'>'+v+'</button>').join('')+'</div>';
 if(c.stage==='mix')body='<p>'+r.mix+' até a consistência ficar uniforme.</p><div class="mix-bowl" aria-hidden="true"><span style="transform:rotate('+(c.stirs*39)+'deg)">🥄</span></div><div class="daily-meter"><i style="width:'+(100*c.stirs/12)+'%"></i></div><button class="primary cook-mix" onclick="mixRecipe()">Mexer · '+c.stirs+'/12</button>';
 if(c.stage==='heat')body='<p>Observa a temperatura. Toca em “Retirar” quando o indicador estiver na faixa verde.</p><div class="heat-gauge"><div class="heat-target" style="left:'+(r.heat-12)+'%;width:24%"></div><i id="heatNeedle" style="left:'+c.heat+'%"></i></div><div class="heat-label"><span>Frio</span><span>Ponto certo</span><span>Quente</span></div><button class="primary cook-mix" onclick="finishCooking()">Retirar do fogo</button>';
 modal('<div class="giant">'+r.emoji+'</div><h2>'+r.name+'</h2>'+body+'<button class="quiet" onclick="recipeBook()">Guardar o caderno</button>');
}
function pickIngredient(v){if(cooking?.stage!=='ingredients')return;if(v!==cooking.r.ingredients[cooking.index]){sfx('error');toast('Olha a ordem dos ingredientes.');return}cooking.index++;sfx('pop');if(cooking.index>=cooking.r.ingredients.length)cooking.stage='mix';drawCooking()}
function mixRecipe(){if(cooking?.stage!=='mix')return;cooking.stirs++;sfx('pop');if(cooking.stirs>=12){cooking.stage='heat';drawCooking();cookTimer=setInterval(()=>{if(!cooking||cooking.stage!=='heat'||over.hidden){stopCooking();return}let c=cooking;c.heat+=c.dir*2.4;if(c.heat>=100||c.heat<=0){c.heat=Math.min(100,Math.max(0,c.heat));c.dir*=-1}const needle=$('heatNeedle');if(needle)needle.style.left=c.heat+'%'},42)}else drawCooking()}
function finishCooking(){
 if(cooking?.stage!=='heat')return;const c=cooking,r=c.r;
 if(Math.abs(c.heat-r.heat)>12){sfx('error');toast('Ainda não está no ponto. Tenta na faixa verde.');return}
 const first=!state.cooked[r.id];state.cooked[r.id]++;state.food[r.id]=Math.min(99,state.food[r.id]+1);if(first)state.coins+=r.reward;stopCooking();save();sfx('win');if(first&&firstActivityMemory('recipe:'+r.id,{name:r.name+' com a vovó',room:1,prop:r.id==='cha'?'bule':r.id==='bolo'?'batedeira':'panela'},'Na cozinha, a vovó deixava que eu mexesse os ingredientes e provasse um pouquinho antes de todo mundo. O melhor da receita era preparar tudo com ela.', '+'+r.reward+' pontos'))return;modal('<div class="giant">'+r.emoji+'</div><h2>Que cheiro bom!</h2><p>'+r.name+' ficou pronto e foi guardado para uma visita ou festa.'+(first?' Recebeste '+r.reward+' pontos pela primeira receita.':'')+'</p><div class="actions"><button class="primary" onclick="recipeBook()">Voltar ao caderno</button><button onclick="closeModal()">Voltar à casa</button></div>');
}
function gardenStage(p){if(!p)return 'Vazio';let k=seedKinds[p.seed],f=p.progress/k.duration;return f>=1?'Pronto para colher':f>=.67?'Botões':f>=.25?'Brotando':'Semente plantada'}
function advanceGarden(minutes,rain=false){
 if(!(minutes>0))return;
 for(const p of state.garden){if(!p)continue;if(rain)p.water=240;const grow=rain?minutes:Math.min(minutes,p.water);p.progress=Math.min(seedKinds[p.seed].duration,p.progress+grow);if(!rain)p.water=Math.max(0,p.water-minutes)}
}
function gardenBook(index=-1){
 const here=activeScreen==='world'&&roomIndex===2;
 modal('<h2>Meu jardim</h2><p>Planta, rega e deixa o tempo da casa fazer o resto. A chuva também rega as flores. Buquês podem decorar encontros.</p><p>🌷 '+state.bouquets+' buquê(s) colhido(s)</p><div class="garden-grid">'+state.garden.map((p,i)=>'<button class="plot-card '+(i===index?'selected':'')+'" onclick="gardenPlot('+i+')" '+(!here?'disabled':'')+'><span>'+(p?(p.progress>=seedKinds[p.seed].duration?'🌼':'🌱'):'🪴')+'</span><b>Canteiro '+(i+1)+'</b><small>'+gardenStage(p)+(p&&p.water<=0&&p.progress<seedKinds[p.seed].duration?' · regar':'')+'</small>'+(p?'<div class="daily-meter"><i style="width:'+Math.round(100*p.progress/seedKinds[p.seed].duration)+'%"></i></div>':'')+'</button>').join('')+'</div>'+(!here?'<p>Vai ao jardim para plantar e regar.</p>':'')+'<button onclick="returnDaily()">Voltar ao iTab</button>');
}
function gardenPlot(i){
 if(roomIndex!==2||!Number.isInteger(i)||i<0||i>3)return;let p=state.garden[i];
 modal('<h2>Canteiro '+(i+1)+'</h2>'+(p?'<p>'+seedKinds[p.seed].name+' · '+gardenStage(p)+'</p><div class="daily-meter"><i style="width:'+Math.round(100*p.progress/seedKinds[p.seed].duration)+'%"></i></div><p>Umidade: '+Math.round(p.water/240*100)+'%</p><div class="actions">'+(p.progress>=seedKinds[p.seed].duration?'<button class="primary" onclick="harvestPlot('+i+')">Colher flores</button>':'<button class="primary" onclick="waterPlot('+i+')">Regar</button>')+'</div>':'<p>Escolhe as sementes que desejas plantar.</p><div class="ingredient-grid">'+Object.entries(seedKinds).map(([k,v])=>'<button onclick="plantPlot('+i+',\''+k+'\')">'+v.name+'</button>').join('')+'</div>')+'<button class="quiet" onclick="gardenBook('+i+')">Ver canteiros</button>');
}
function plantPlot(i,seed){if(roomIndex!==2||state.garden[i]!==null||!seedKinds[seed])return;state.garden[i]={seed,progress:0,water:80};save();sfx('pop');gardenPlot(i)}
function waterPlot(i){let p=state.garden[i];if(roomIndex!==2||!p)return;p.water=240;save();sfx('pop');gardenPlot(i)}
function harvestPlot(i){let p=state.garden[i];if(roomIndex!==2||!p||p.progress<seedKinds[p.seed].duration)return;state.garden[i]=null;state.bouquets++;state.coins+=5;save();sfx('win');if(firstActivityMemory('garden:'+p.seed,{name:'Flores da vovó',room:2,prop:'regador'},'Nas manhãs de primavera, a vovó plantava '+seedKinds[p.seed].name.toLowerCase()+' comigo. Ela dizia que uma flor cresce no seu próprio tempo, e nós também.', '+5 pontos · flores colhidas'))return;toast('Flores colhidas · +5 pontos');gardenBook(i)}
function petDialog(){
 let p=state.pet;
 if(!p){modal('<h2>Um novo companheiro</h2><p>Adota um amigo para acompanhar-te pela casa. Ele não exige alimentação nem atrapalha as missões.</p><div class="pet-choices"><button onclick="adoptPet(\'dog\')"><span>🐕</span>Caramelo · cachorro</button><button onclick="adoptPet(\'cat\')"><span>🐈</span>Pipoca · gato</button></div><button onclick="returnDaily()">Voltar ao iTab</button>');return}
 modal('<div class="giant">'+(p.kind==='dog'?'🐕':'🐈')+'</div><h2>'+escapeDaily(p.name)+'</h2><p>Teu companheiro acompanha-te pela mansão.</p><div class="daily-meter"><i style="width:'+p.affection+'%"></i></div><p>Carinho: '+Math.floor(p.affection)+'%</p><div class="actions"><button class="primary" onclick="petAffection()">Fazer carinho</button><button onclick="returnDaily()">Voltar</button></div><label class="pet-name">Nome <input id="petName" maxlength="22" value="'+escapeDaily(p.name)+'"><button onclick="renamePet()">Salvar nome</button></label>');
}
function escapeDaily(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
let petMover=null;
function adoptPet(kind){if(state.pet||!['dog','cat'].includes(kind))return;state.pet={kind,name:kind==='dog'?'Caramelo':'Pipoca',affection:10};petMover=null;save();sfx('pop');petDialog()}
function renamePet(){let v=$('petName')?.value.trim();if(state.pet&&v){state.pet.name=v.slice(0,22);save();petDialog()}}
function petAffection(){if(!state.pet)return;state.pet.affection=Math.min(100,state.pet.affection+5);save();sfx('pop');petDialog()}
function updatePet(dt){
 if(!state.pet){petMover=null;return}
 if(!petMover)petMover={entity:{x:player.x+.55,z:player.z+.55,room:roomIndex},feet:0,walking:false,path:[],repath:0,goal:null,facing:0};
 if(transitioning||!over.hidden)return;
 const e=petMover.entity,distance=Math.hypot(e.x-player.x,e.z-player.z);
 if(distance>27||estateAt(e.x,e.z)<0){Object.assign(e,{x:player.x+.5,z:player.z+.5,room:roomIndex});petMover.path=[];petMover.goal=null}
 if(visitorMove(petMover,player,dt,1.0))petMover.walking=false;
}
function activeClue(){return clues.find(c=>!state.clues.includes(c.id))}
function clueVisible(c){return c&&unlocked(c.room)&&!!state.best[c.need]}
function mysteryBook(){
 const c=activeClue();modal('<h2>Segredos da família</h2><p>'+state.clues.length+' de '+clues.length+' lembranças encontradas.</p>'+(c?'<div class="quote"><b>'+roomTitle(c.room)+'</b><p>'+(clueVisible(c)?c.hint:'Restaura '+objects.find(o=>o.id===c.need).name+' para revelar a próxima pista.')+'</p></div>':'<div class="quote">A última carta foi encontrada. O segredo da vovó era manter a casa aberta para as pessoas.</div>')+'<div class="daily-list">'+clues.filter(q=>state.clues.includes(q.id)).map(q=>'<article class="daily-row"><span class="daily-emoji">✉️</span><div><b>'+q.name+'</b><small>'+q.text+'</small></div></article>').join('')+'</div><button onclick="tablet(\'memories\')">Voltar ao iTab</button>');
}
function findFamilyClue(id){const c=activeClue();if(!c||c.id!==id||!clueVisible(c)||roomIndex!==c.room||Math.hypot(player.x-c.x,player.z-c.z)>2.4)return;state.clues.push(id);state.stars++;save();sfx('win');refreshDailyEntities();if(firstActivityMemory('clue:'+id,{name:c.name,room:c.room,prop:c.prop},c.text,'★ +1 estrela'))return;modal('<div class="giant">✉️</div><h2>'+c.name+'</h2><p class="quote">'+c.text+'</p><p>★ +1 estrela · '+state.clues.length+'/'+clues.length+' segredos</p><div class="actions"><button class="primary" onclick="closeModal()">Continuar</button><button onclick="mysteryBook()">Ler outras pistas</button></div>')}
function todayEvent(day=state.worldDay){return weeklyEvents.find(e=>e.dow===(day-1)%7)}
function eventReady(e){return !!e&&unlocked(e.room)&&state.introduced.length>0&&!state.events.includes(state.worldDay)&&state.worldMinutes>=660&&state.worldMinutes<900&&(e.need==='food'?Object.values(state.food).some(n=>n>0):state.bouquets>0)}
function eventCalendar(){
 const e=todayEvent(),ready=eventReady(e),week=(state.worldDay-1)%7;
 modal('<h2>Calendário da casa</h2><p>Dia '+state.worldDay+' · '+weekdays[week]+'</p>'+(e?'<div class="event-today"><span>'+e.emoji+'</span><div><b>'+e.name+'</b><small>Hoje, 11h–15h · '+roomTitle(e.room)+'</small></div></div><p>'+(state.events.includes(state.worldDay)?'Encontro realizado!':ready?'Está tudo pronto para celebrar.':'Conhece ao menos um vizinho, libera o local e prepara '+(e.need==='food'?'um prato no caderno de receitas':'um buquê no jardim')+'. O encontro acontece das 11h às 15h.')+'</p><button class="primary" '+(ready?'onclick="beginEvent()"':'disabled')+'>Participar do encontro</button>':'<p>Não há encontro hoje. Consulta os próximos dias.</p>')+'<div class="daily-list">'+weeklyEvents.map(e=>{let diff=(e.dow-week+7)%7;return '<div class="daily-row"><span class="daily-emoji">'+e.emoji+'</span><div><b>'+e.name+'</b><small>'+(diff?weekdays[e.dow]+' · em '+diff+' dia(s)':'Hoje')+' · 11h–15h</small></div></div>'}).join('')+'</div><button onclick="returnDaily()">Voltar ao iTab</button>');
}
function beginEvent(){
 const e=todayEvent();if(!eventReady(e)||!renderer)return;
 if(e.need==='food'){const k=Object.keys(state.food).find(k=>state.food[k]>0);state.food[k]--}else state.bouquets--;
 state.events.push(state.worldDay);state.coins+=12;state.introduced.forEach(i=>addFriend(i,1));save();sfx('win');
 beginLifeScene({type:'event',name:e.name,back:'world',step:0,lines:[e.line,'O encontro deixou a casa cheia de alegria. A amizade cresceu e ganhaste 12 pontos.']})
}
// In-world entities and animation. These meshes share the existing 3D renderer.
function refreshDailyEntities(){
 entities=entities.filter(e=>e.kind!=='plot'&&e.kind!=='clue');
 gardenPositions.forEach(([x,z],i)=>entities.push({kind:'plot',index:i,room:2,x,z,height:.65,radius:0,name:'Canteiro '+(i+1)}));
 const c=activeClue();if(clueVisible(c))entities.push({kind:'clue',id:c.id,room:c.room,x:c.x,z:c.z,height:.65,radius:0,name:c.name});
}
function gardenMesh(m,x,z,p){
 m.box(x,.02,z,.73,.09,.63,'#a18d6d');m.box(x,.11,z,.66,.25,.56,'#b07e59');m.box(x,.36,z,.73,.065,.63,'#ca9a6c');m.box(x,.425,z,.59,.025,.45,p?.water>0?'#665a41':'#8a795a');
 if(!p)return;const k=seedKinds[p.seed],f=p.progress/k.duration;
 for(let j=0;j<3;j++){let xx=x+(j-1)*.20,zz=z+(j%2?.075:-.07),h=.08+f*.54;m.cyl(xx,.45,zz,.018,h,'#6e9857',.012,6);if(f>.15){m.sphere(xx-.065,.45+h*.6,zz,.07,'#7f9e61',1.35,.37,.57);m.sphere(xx+.065,.45+h*.72,zz,.07,'#89a567',1.35,.37,.57)}if(f>.65){let r=.05+f*.025;for(let q=0;q<5;q++){let a=q*1.257;m.sphere(xx+Math.cos(a)*r,.45+h,zz+Math.sin(a)*r,r,k.color,1,.43,1)}m.sphere(xx,.46+h,zz,.035,'#b58b47',1,.55,1)}}
}
function petMesh(m,p,kind){
 const e=p.entity,local=new Mesh(),cat=kind==='cat',main=cat?'#bca68d':'#c58d52',light=cat?'#e9ddbd':'#efd0a0',dark=cat?'#807466':'#875531',scale=cat?.78:1,t=p.feet*12;
 local.sphere(0,.34,0,.29,main,.72,.68,1.35);local.sphere(0,.40,.29,.21,main,.95,1.0,.85);
 local.sphere(0,.35,.44,.12,light,.92,.65,1);local.sphere(0,.39,.53,.044,'#544737',1,.8,.6);
 for(const side of [-1,1]){local.sphere(side*.088,.452,.44,.036,'#40382e',.76,1,.65);if(cat){local.cyl(side*.13,.50,.23,.076,.15,dark,.008,7);local.cyl(side*.13,.50,.265,.043,.11,'#d7b0a0',.004,6)}else local.sphere(side*.17,.44,.25,.11,dark,.55,1.4,.72)}
 for(let j=0;j<4;j++){let x=(j%2?1:-1)*.13,z=(j<2?.19:-.22)+(p.walking?Math.sin(t+j*Math.PI/2)*.07:0);local.cyl(x,.065,z,.052,.23,main,.057,8);local.sphere(x,.055,z+.035,.07,light,.75,.57,1.2)}
 const wag=Math.sin(t*.5+performance.now()*.004)*.09;for(let j=0;j<4;j++)local.sphere(wag*j*.8,.40+j*.065,-.35-j*.08,.062-j*.006,main,.82,1.15,1.0);
 local.cyl(0,.31,.27,.16,.04,'#ad6457',.16,12);
 const a=p.facing||0,C=Math.cos(a),S=Math.sin(a);
 for(let i=0;i<local.data.length;i+=6){let x=local.data[i]*scale,z=local.data[i+2]*scale;m.data.push(e.x+x*C+z*S,local.data[i+1]*scale,e.z-x*S+z*C,local.data[i+3],local.data[i+4],local.data[i+5])}
}
const doorAngles=new Map();
function openDoorMeshes(m,dt){
 for(const [a,b] of estateLinks){if(!unlocked(a)||!unlocked(b))continue;const A=estateLayout[a],B=estateLayout[b],x=(A.x+B.x)/2,z=(A.z+B.z)/2,alongZ=A.x!==B.x,key=a+':'+b;
  let near=Math.hypot(player.x-x,player.z-z)<2.65||(visit&&Math.hypot(visit.entity.x-x,visit.entity.z-z)<2.3)||(petMover&&Math.hypot(petMover.entity.x-x,petMover.entity.z-z)<1.8);
  let current=doorAngles.get(key)||0;current+=(Number(!!near)-current)*Math.min(1,dt*7);doorAngles.set(key,current);
  const angle=(alongZ?Math.PI/2:0)+current*Math.PI*.49,hingeX=x-(alongZ?0:1.13),hingeZ=z+(alongZ?1.13:0),cx=hingeX+Math.cos(angle)*1.12,cz=hingeZ-Math.sin(angle)*1.12;
  m.box(cx,.07,cz,2.24,1.66,.14,'#a78158',angle);m.box(cx,.27,cz,1.87,1.20,.18,'#baa080',angle);
  const hx=hingeX+Math.cos(angle)*2.02,hz=hingeZ-Math.sin(angle)*2.02;m.sphere(hx,.92,hz,.07,'#d6b778');
 }
}
function drawDailyWorld(m,dt){
 for(let i=0;i<gardenPositions.length;i++)gardenMesh(m,...gardenPositions[i],state.garden[i]);
 const clue=activeClue();if(clueVisible(clue)){m.box(clue.x,0,clue.z,.55,.32,.47,'#967b58');model(m,clue.prop,clue.x,.36,clue.z,true,.40);m.cyl(clue.x,.045,clue.z,.36,.015,'#d9c17d',.36,20)}
 if(state.pet&&petMover)petMesh(m,petMover,state.pet.kind);
 openDoorMeshes(m,dt);
}
let playerGesture=null,seated=null,gestureToken=0;
function clearDailyMotion(){playerGesture=null;seated=null;petMover=null;doorAngles.clear();gestureToken++}
function animateAction(kind,e,done){
 if(playerGesture||activeScreen!=='world')return false;
 if(seated)standUp();closeModal();walkTarget=null;routePoints=[];
 if(e)facing=Math.atan2(e.x-player.x,e.z-player.z);
 playerGesture={kind,id:e?.id||null,start:performance.now()};const token=++gestureToken;
 setTimeout(()=>{if(token!==gestureToken)return;playerGesture=null;if(activeScreen==='world'&&over.hidden)done()},kind==='carry'?620:520);return true;
}
function sitOn(i,j){
 if(roomIndex!==i||state.tasks[i]<=j||j!==0||![0,2,3].includes(i))return;
 const e=entities.find(e=>e.kind==='task'&&e.room===i&&e.index===j);if(!e)return;
 closeModal();walkTarget=null;routePoints=[];seated={x:e.x,z:e.z+.12,old:{...player},started:performance.now()};player.x=seated.x;player.z=seated.z;facing=0;sfx('pop');
}
function standUp(){if(!seated)return;player={...seated.old};seated=null;cameraReady=false}
function drawPlayer(m,t){
 avatarPerson(m,player.x,player.z,state.avatar||'man',step,moving);
 if(seated){
  const p=Math.min(1,Math.max(0,(t-seated.started)/260));const ease=p*p*(3-2*p);
  for(let i=0;i<m.data.length;i+=6){const y=m.data[i+1],z=m.data[i+2]-player.z;
   const target=y>=.7?y-.12:y*.65+.05;const leg=y<.7?Math.sin(Math.min(1,y/.70)*Math.PI)*.32+.22:0;
   m.data[i+1]=y+(target-y)*ease;m.data[i+2]=player.z+z+leg*ease}
  for(let side of [-1,1]){m.box(player.x+side*.105,.49,player.z+.30,.17,.14,.47,'#405b70');m.cyl(player.x+side*.105,.12,player.z+.51,.078,.41,'#405b70',.09,8);m.sphere(player.x+side*.105,.075,player.z+.59,.10,'#4b4037',.75,.58,1.25)}
 }
 if(playerGesture){
  const g=playerGesture,p=Math.min(1,Math.max(0,(t-g.start)/520)),lift=Math.sin(p*Math.PI*.83),z=player.z+.31+lift*.13;
  for(let side of [-1,1]){m.box(player.x+side*.21,.90+lift*.12,z-.11,.12,.11,.32,'#dfad86');m.sphere(player.x+side*.21,.94+lift*.12,z+.08,.073,'#e4b28b')}
  if(g.kind==='carry'&&g.id)model(m,g.id,player.x,.92+lift*.12,z+.15,true,.33);
  else if(g.kind==='tool'){m.box(player.x+.23,.93+lift*.1,z+.18,.07,.075,.34,'#98724e');m.box(player.x+.23,.92+lift*.1,z+.34,.17,.14,.12,'#a4a8a0')}
  else if(g.kind==='clean'){m.box(player.x,.94,z+.14,.27,.06,.17,'#d8d2a9')}
 }
}
