'use strict';
// Life around the estate: day count, weather, friendships, decor and memories.
const neighbors=[
 {intro:'Sou o Antônio, vizinho aqui da frente. Tua avó e eu dividíamos o café e as novidades da rua. Ela sempre tinha uma história nova para contar.',stories:['A tua avó deixava um pedaço de bolo separado para mim, mesmo quando eu dizia que já tinha almoçado.','Quando faltava luz, a gente sentava na varanda e contava histórias até o bairro sossegar.','Um dia ela me ensinou a fazer café sem pressa. Até hoje lembro dela quando sinto aquele cheiro.']},
 {intro:'Sou a Marta. A tua avó me conhecia desde que comecei a trabalhar com móveis. A gente conversava muito sobre a casa. Ela tinha um ótimo gosto para as coisas antigas.',stories:['Ela nunca jogava fora um móvel só porque tinha um risquinho. Dizia que até os riscos contavam histórias.','A mesa da cozinha foi escolhida para caber mais uma cadeira, mesmo sem saber quem viria.','Uma vez trocamos a cor de um armário e rimos tanto que quase esquecemos de terminar.']},
 {intro:'Eu sou o Téo, paisagista. Aprendi muito sobre plantas com a tua avó. O jardim era o nosso assunto preferido.',stories:['Ela me ensinou a esperar a flor abrir, em vez de ficar mexendo na terra toda hora.','Quando os sabiás apareciam, ela parava o que estava fazendo só para ouvi-los.','Dividimos mudas de margaridas por toda a rua. Ainda tem flores dela no jardim de muita gente.']},
 {intro:'Sou o Carlos, eletricista. Eu cuidava das luzes da casa da tua avó, e ela sempre me oferecia um café. É bom ver alguém da família de volta.',stories:['Ela tinha o costume de deixar uma lâmpada acesa para quem chegava de noite.','Uma vez consertei o rádio dela e passamos a tarde ouvindo histórias em vez de música.','Ela dizia que casa arrumada era bom, mas casa com gente era ainda melhor.']},
 {intro:'Sou o Zé, marceneiro. A tua avó trazia as peças antigas para eu consertar. Tenho um carinho enorme por esta casa. Trabalhei em muitos móveis que ainda estão aqui.',stories:['O baú do sótão foi feito para guardar cobertores, mas ela encheu de cartas e lembranças.','Ela me pediu para conservar uma marca de lápis numa tábua. Era a altura de uma criança.','Tua avó sempre dizia que o melhor trabalho era aquele que alguém faria durar mais uma geração.']}
];
const decorChoices={
 wall:{name:'Acabamento',labels:['Original','Verde sálvia','Rosa antigo'],colors:['#d9c6a5','#aabea0','#d5acaa']},
 furniture:{name:'Móvel de apoio',labels:['Madeira clássica','Aparador claro','Banco rústico','Poltrona de leitura','Estante artesanal','Cadeira de balanço','Mesa lateral','Baú de lembranças','Vitrine de porcelanas'],colors:['#986b4a','#d7bf95','#8b9977','#a88c83','#a1734f','#bc986a','#c9af87','#89674f','#c3c6a7']},
 plant:{name:'Plantas',labels:['Folhagem','Lavanda','Margaridas'],colors:['#789460','#a58bb9','#f2d17b']},
 ornament:{name:'Decoração',labels:['Paisagem','Relógio vintage','Cerâmica'],colors:['#9eae91','#c49559','#bb8670']}
};
const memoryScenes={
 bule:{name:'Um chá de domingo',room:0,prop:'bule',line:'Na sala, a chuva batia na janela. A espera pelo chá parecia a melhor parte do domingo.'},
 geladeira:{name:'Recadinhos na cozinha',room:1,prop:'xicara',line:'Entre o café e as compras, havia sempre um recadinho esperando por nós.'},
 regador:{name:'As flores da vovó',room:2,prop:'regador',line:'No jardim, cada muda tinha uma história. Aprendi a cuidar delas olhando a vovó.'},
 colcha:{name:'Retalhos de domingo',room:3,prop:'colcha',line:'Sentávamos juntos enquanto a vovó juntava os retalhos. Ela dizia que nada precisava ser desperdiçado.'},
 cartas:{name:'O que fica de nós',room:4,prop:'cartas',line:'No sótão, as cartas esperavam pelo futuro. Cada envelope guardava um pouco de carinho.'},
 espelho_social:{name:'Antes das visitas',room:5,prop:'vaso_social',line:'Antes de abrir a porta, ela ajeitava as flores e conferia se tudo estava acolhedor.'},
 frasco:{name:'Cheiro de lavanda',room:6,prop:'frasco',line:'O cheiro da lavanda atravessava a casa. Era um dos jeitos de saber que estávamos em casa.'},
 jarra:{name:'O primeiro verão',room:7,prop:'jarra',line:'A limonada gelada e os risos no quintal faziam os domingos parecerem intermináveis.'}
};
function normalLife(s){
 s.worldDay=Number.isInteger(s.worldDay)&&s.worldDay>0?Math.min(s.worldDay,999999):1;
 s.friendship=Array.from({length:5},(_,i)=>Math.min(12,Math.max(0,Math.floor(Number(s.friendship?.[i])||0))));
 s.designs=Array.from({length:8},(_,i)=>Object.fromEntries(Object.keys(decorChoices).map(k=>[k,Math.min(decorChoices[k].labels.length-1,Math.max(0,Math.floor(Number(s.designs?.[i]?.[k])||0)))])));
 s.dinnerSeen=!!s.dinnerSeen;
 return normalizeEstatePlus(normalizeRefinement(normalizeDaily(s)));
}
function addFriend(n,amount=1){state.friendship[n]=Math.min(12,(state.friendship[n]||0)+amount)}
function friendRank(n){let p=state.friendship[n]||0;return p>=9?'Amizade da família':p>=5?'Boa amizade':p>=2?'Conhecido':'Primeiro encontro'}
function neighborStory(n){let p=state.friendship[n]||0;return p>=2?neighbors[n].stories[p>=9?2:p>=5?1:0]:''}
function allRestored(){return rooms.every((_,i)=>roomComplete(i))}
function weatherAt(day,minutes){
 const d=(day-1)%4,m=((minutes%1440)+1440)%1440;
 if(d===1&&m<540||d===3&&m<480)return 'fog';
 if(d===0&&m>=690&&m<955||d===2&&m>=540&&m<1060||d===3&&m>=960&&m<1170)return 'rain';
 if(d===1&&m>=720&&m<1140||d===0&&m>=955&&m<1110)return 'cloud';
 return 'clear';
}
const weatherNames={clear:'Tempo aberto',rain:'Chuva',fog:'Neblina',cloud:'Nublado'};
let weatherVisual='',weatherSound=null,weatherSoundKey='',weatherDrawAt=0,birdDue=0;
let rainDrops=Array.from({length:85},(_,i)=>({x:((i*71)%997)/997,y:((i*137)%997)/997,s:.55+((i*37)%100)/100}));
function renderWeather(t,dt){
 const w=weatherAt(state.worldDay,state.worldMinutes),visible=activeScreen==='world'&&(roomIndex===2||roomIndex===7||overview),key=visible?w:'clear',canvas=$('weatherCanvas'),fog=$('weatherFog');
 if(weatherVisual!==key){weatherVisual=key;canvas.hidden=key!=='rain';fog.hidden=key!=='fog';world.classList.toggle('weather-cloudy',visible&&w==='cloud')}
 if(key==='rain'&&t-weatherDrawAt>=32){
  const elapsed=Math.min(.1,(t-weatherDrawAt)/1000||dt);weatherDrawAt=t;
  const width=Math.max(1,Math.round(canvas.clientWidth*.75)),height=Math.max(1,Math.round(canvas.clientHeight*.75));
  if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height}
  const ctx=canvas.getContext('2d');if(!ctx)return;ctx.clearRect(0,0,width,height);ctx.strokeStyle='rgba(206,226,225,.36)';ctx.lineWidth=.8;ctx.beginPath();
  for(const p of rainDrops){p.y=(p.y+elapsed*p.s*.9)%1;p.x=(p.x+elapsed*p.s*.14)%1;const x=p.x*width,y=p.y*height;ctx.moveTo(x,y);ctx.lineTo(x-5*p.s,y-15*p.s)}ctx.stroke();
 }
 updateWeatherSound(w,visible,dt);
}
function stopWeather(){if(weatherSound){try{weatherSound.source.stop();weatherSound.source.disconnect()}catch{}weatherSound=null}weatherSoundKey=''}
function updateWeatherSound(w,outside,dt){
 const enabled=state.sound&&state.introSeen&&activeScreen==='world'&&over.hidden&&!document.hidden&&audioCtx?.state==='running';
 if(!enabled){stopWeather();return}
 const key=w==='rain'?'rain':outside?'wind':'';
 if(key!==weatherSoundKey){stopWeather();weatherSoundKey=key;
  if(key)try{const ctx=audioCtx,buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);let last=0;for(let j=0;j<data.length;j++){last=.96*last+.04*(Math.random()*2-1);data[j]=key==='rain'?(.74*(Math.random()*2-1)+last*.6):last*2}
   const source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=key==='rain'?(outside?2400:850):420;const gain=ctx.createGain();gain.gain.value=key==='rain'?(outside?.065:.023):.055;source.connect(filter);filter.connect(gain);gain.connect(gmMasterOutput(ctx));source.start();weatherSound={source,filter,gain}
  }catch{}
 }else if(weatherSound&&key==='rain'){weatherSound.filter.frequency.setTargetAtTime(outside?2400:850,audioCtx.currentTime,.3);weatherSound.gain.gain.setTargetAtTime(outside?.065:.023,audioCtx.currentTime,.3)}
 birdDue-=dt;if(outside&&w!=='rain'&&state.worldMinutes>=360&&state.worldMinutes<1080&&birdDue<=0){birdDue=6+Math.random()*9;try{const ctx=audioCtx,o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;o.type='sine';o.frequency.setValueAtTime(1500+Math.random()*500,t);o.frequency.linearRampToValueAtTime(2300,t+.07);o.frequency.linearRampToValueAtTime(1700,t+.18);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.009,t+.035);g.gain.exponentialRampToValueAtTime(.0001,t+.20);o.connect(g);g.connect(gmMasterOutput(ctx));o.start(t);o.stop(t+.22)}catch{}}
}
function weatherLight(renderer){let w=weatherAt(state.worldDay,state.worldMinutes);if(w==='clear')return;const c=w==='rain'?[.68,.76,.84]:w==='fog'?[.83,.86,.86]:[.84,.88,.92],sky=w==='rain'?[.36,.42,.47]:[.62,.65,.63];renderer.lightTint=renderer.lightTint.map((v,i)=>v*c[i]);const day=1-renderer.nightLights;renderer.bg=renderer.bg.map((v,i)=>v*(1-day*.48)+sky[i]*day*.48)}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWeather()});
function restDialog(){
 if(!unlocked(3)||roomIndex!==3||state.tasks[3]<1)return;
 modal('<h2>Descansar</h2><p>Uma noite de sono e um novo dia. O progresso da casa será mantido.</p><div class="actions"><button class="primary" onclick="sleepUntilMorning()">Dormir até 8h</button><button onclick="closeModal()">Continuar acordado</button></div>');
}
function sleepUntilMorning(){
 if(!unlocked(3)||roomIndex!==3||state.tasks[3]<1)return;closeModal();walkTarget=null;routePoints=[];transitioning=true;stopWeather();const screen=$('transition');$('transitionFloor').textContent='Uma noite de descanso';$('transitionRoom').textContent='Dia '+(state.worldDay+1)+' · 08:00';screen.hidden=false;screen.classList.remove('fade-out');screen.classList.add('fade-in');
 setTimeout(()=>{advanceGarden(1440-state.worldMinutes+480,false);state.worldDay++;state.worldMinutes=480;save();updateDayClock(0);screen.classList.remove('fade-in');screen.classList.add('fade-out');setTimeout(()=>{screen.hidden=true;transitioning=false},520)},900);
}
function lifeTab(i){
 const room=rooms[i],complete=roomComplete(i),finished=allRestored();
 return '<div class="life-day"><b>Dia '+state.worldDay+' · '+weatherNames[weatherAt(state.worldDay,state.worldMinutes)]+'</b><small>Visitas das 9h às 17h</small></div><div class="life-actions"><button onclick="photoAlbum()">Álbum de fotos</button><button onclick="friendAlbum()">Vizinhos e histórias</button><button onclick="decorDialog('+i+')" '+(!complete?'disabled':'')+'>Personalizar '+room[0]+'</button>'+(i===3&&roomIndex===3&&state.tasks[3]>=1?'<button onclick="restDialog()">Descansar até amanhã</button>':'')+(finished?'<button class="primary" onclick="showDinner()">Jantar da família</button>':'')+furnitureButton()+dailyButtons()+'</div>'+(!complete?'<p class="tablet-tip">Conclui o cômodo para escolher a decoração e registrar o antes e depois.</p>':'')+'<p class="tablet-tip">As memórias da infância estão no álbum de memórias.</p>';
}
function friendAlbum(){
 modal('<h2>Vizinhos e histórias</h2><div class="friend-list">'+neighbors.map((n,i)=>{const known=knowsVisitor(i),p=state.friendship[i]||0;return '<article><div class="friend-head"><span class="friend-icon">'+(known?rooms[i][4]:'?')+'</span><div><b>'+(known?rooms[i][2]:'Ainda não apresentado')+'</b><small>'+(known?friendRank(i)+' · '+neighborRoutine(i):'Atende à campainha para conhecer')+'</small></div></div>'+(known?'<p><b>'+neighborSkills[i][0]+'</b>'+(p>=2?' · '+neighborSkills[i][1]:'')+'</p>'+techniqueButton(i)+'<div class="friend-meter"><i style="width:'+Math.round(p/12*100)+'%"></i></div>'+n.stories.map((story,j)=>p>=[2,5,9][j]?'<p>'+story+'</p>':'<p class="locked-story">Uma história será revelada com a amizade.</p>').join(''):'')+'</article>'}).join('')+'</div><button class="quiet" onclick="tablet(\'life\')">Voltar ao iTab</button>');
}
function decorDialog(i){
 if(!roomComplete(i))return;const d=state.designs[i],owned=[0,...state.furnitureOwned[i]];
 modal('<h2>'+roomTitle(i)+'</h2><p>Escolhe os detalhes da casa. Os móveis adquiridos podem ser instalados novamente sem custo.</p><div class="decor-options">'+Object.entries(decorChoices).map(([k,v])=>'<section><h3>'+v.name+'</h3><div>'+v.labels.map((label,j)=>k==='furniture'&&!owned.includes(j)?'':'<button class="decor-choice '+(d[k]===j?'selected':'')+'" onclick="chooseDecor('+i+',\''+k+'\','+j+')" aria-pressed="'+(d[k]===j)+'"><span style="background:'+v.colors[j]+'"></span>'+label+'</button>').join('')+'</div>'+(k==='furniture'?'<button class="quiet" onclick="furnitureShop('+i+')">Ver catálogo de móveis</button>':'')+'</section>').join('')+'</div><div class="actions"><button class="primary" onclick="closeModal()">Ver resultado na casa</button><button onclick="tablet(\'life\')">Voltar</button></div>');
}
function chooseDecor(i,k,n){
 if(!roomComplete(i)||!decorChoices[k]||!Number.isInteger(n)||n<0||n>=decorChoices[k].labels.length)return;
 if(k==='furniture'&&n&&!state.furnitureOwned[i].includes(n)){furnitureShop(i);return}
 state.designs[i][k]=n;save();photoCache.clear();if(renderer)rebuild();sfx('pop');decorDialog(i)
}
// Authentic snapshots from the same room geometry and current design, compared
// against the original unclean state. Regenerated on demand, no large saves.
let photoRenderer=null,photoCanvas=null;const photoCache=new Map();
function renderRoomPhoto(i,after){
 const key=i+'|'+after+'|'+(after?JSON.stringify(state.designs[i]):'original');
 if(photoCache.has(key))return photoCache.get(key);
 try{
  if(!photoRenderer){photoCanvas=document.createElement('canvas');photoCanvas.className='offscreen-photo';photoCanvas.width=1000;photoCanvas.height=650;document.body.appendChild(photoCanvas);photoRenderer=new Renderer(photoCanvas)}
  const r=photoRenderer,mesh=new Mesh(),center=estateLayout[i],photoState=after?state:{...state,best:{},tasks:Array(8).fill(0),designs:Array(8).fill(null),sentimental:{}};
  estateRoom(mesh,i,center,photoState,[]);r.bg=[.61,.65,.50];r.range=5.9;r.follow(center.x,center.z,.74,.70,5);r.cy=.6;r.lightTint=[1.02,1,.91];r.nightLights=0;r.begin();let b=r.buffer(mesh);r.draw(b);
  const gl=r.gl,W=photoCanvas.width,H=photoCanvas.height,raw=new Uint8Array(W*H*4);gl.readPixels(0,0,W,H,gl.RGBA,gl.UNSIGNED_BYTE,raw);r.disposeBuffer(b);
  const output=document.createElement('canvas');output.width=W;output.height=H;const ctx=output.getContext('2d'),frame=ctx.createImageData(W,H);
  for(let y=0;y<H;y++)frame.data.set(raw.subarray((H-1-y)*W*4,(H-y)*W*4),y*W*4);ctx.putImageData(frame,0,0);
  const url=output.toDataURL('image/jpeg',.87);photoCache.set(key,url);if(photoCache.size>20)photoCache.delete(photoCache.keys().next().value);return url;
 }catch{try{const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=650;const mesh=new Mesh(),photoState=after?state:{...state,best:{},tasks:Array(8).fill(0),designs:Array(8).fill(null),sentimental:{}};estateRoom(mesh,i,estateLayout[i],photoState,[]);paintTriangles(canvas,projectedTriangles(mesh,.74,.70),undefined,.07);const url=canvas.toDataURL('image/jpeg',.9);photoCache.set(key,url);return url}catch{return null}}
}
function photoAlbum(){
 modal('<h2>Álbum da casa</h2><p>Compare cada ambiente com a versão original. As fotos restauradas refletem a decoração que escolheste.</p><div class="photo-room-list">'+rooms.map((r,i)=>'<button '+(!unlocked(i)?'disabled':'onclick="photoCompare('+i+')"')+'><span>'+r[1]+'</span><b>'+r[0]+'</b><small>'+(roomComplete(i)?'Antes e depois':unlocked(i)?'Foto original':'Bloqueado')+'</small></button>').join('')+'</div><button class="quiet" onclick="tablet(\'memories\')">Voltar ao iTab</button>');
}
function photoCompare(i){
 if(!unlocked(i)||i===8)return;const complete=roomComplete(i),before=renderRoomPhoto(i,false),after=complete?renderRoomPhoto(i,true):null,prev=rooms.map((_,j)=>j).filter(j=>unlocked(j)),idx=prev.indexOf(i);
 const img=(url,label,cls='')=>url?'<img class="'+cls+'" src="'+url+'" alt="'+label+' de '+roomTitle(i)+'">':'<div class="photo-unavailable">Não foi possível renderizar a foto neste dispositivo.</div>';
 modal('<div class="photo-view-head"><button class="quiet small" onclick="photoAlbum()">Álbum</button><h2>'+roomTitle(i)+'</h2><button class="quiet small" onclick="closeModal()">✕</button></div><div class="photo-stage" id="photoStage">'+img(before,'Antes')+(after?'<div class="photo-after" id="photoAfter">'+img(after,'Depois')+'</div><div class="photo-divider" id="photoDivider"></div><span class="photo-tag before">Antes</span><span class="photo-tag after">Depois</span>':'')+'</div>'+(after?'<label class="photo-range">Antes <input type="range" min="0" max="100" value="50" oninput="photoSlide(this.value)" aria-label="Comparar antes e depois"> Depois</label>':'<p>Restaura todos os objetos e tarefas para registrar o depois.</p>')+'<div class="photo-tools"><button '+(idx<=0?'disabled':'onclick="photoCompare('+prev[idx-1]+')"')+'>Anterior</button><button onclick="photoZoom()">Zoom</button>'+(after?'<button onclick="downloadRoomPhoto('+i+')">Salvar foto</button>':'')+'<button '+(idx===prev.length-1?'disabled':'onclick="photoCompare('+prev[idx+1]+')"')+'>Próxima</button></div><p class="photo-date">'+(complete?(state.roomDates[i]?'Restaurado no dia '+state.roomDates[i]:'Cômodo restaurado'):'Foto original')+'</p>');over.querySelector('.modal')?.classList.add('photo-full');
}
function photoSlide(n){$('photoAfter').style.clipPath='inset(0 0 0 '+n+'%)';$('photoDivider').style.left=n+'%'}
function photoZoom(){$('photoStage').classList.toggle('zoomed')}
function downloadRoomPhoto(i){const url=renderRoomPhoto(i,true);if(!url||!roomComplete(i))return;const a=document.createElement('a');a.href=url;a.download='heranca-'+i+'-restaurado.jpg';a.click()}
// Animated childhood vignettes and the family's final gathering.
let lifeScene=null,lifeToken=0,lifeSceneBuffer=null;
let memoryTimer=null;
function sceneMemoryButton(id){return memoryDescriptor(id)?'<button class="quiet small" onclick="startMemoryScene(\''+id+'\')">Ver lembrança da infância</button>':''}
function startMemoryScene(id,options={}){
 const s=memoryDescriptor(id),o=objects.find(x=>x.id===id);if(!s||!o||!state.best[id])return;
 const back=activeScreen==='album'?'album':'world',lines=s.line?[s.line,o.memory]:[o.memory];
 beginLifeScene({type:'memory',id,scene:s,back,step:0,lines,auto:!!options.auto,result:options.result||null});
}
function showDinner(){
 if(!allRestored())return;
 beginLifeScene({type:'dinner',back:'world',step:0,lines:[
 'A casa abriu as janelas de novo. Na mesa posta, cada cadeira esperava alguém que também guardava uma lembrança da vovó.',
 'Juntos, os vizinhos brindaram às histórias que nunca deixaram esta casa. O jardim estava cuidado, as luzes acesas e o cheiro do jantar preenchia a varanda.',
 'Naquela tarde, percebi que não precisava deixar o passado intacto para honrar a vovó. Podia abrir a porta, preparar outro bolo e começar a escrever as minhas próprias lembranças.',
 DIALOGUES.vovo_final.text
 ]});
}
function beginLifeScene(scene){
 if(!renderer)return;stopPhase();stopAllRecorded();stopWeather();closeModal();app.hidden=true;worldUI.hidden=true;$('objective').hidden=true;activeScreen=scene.type==='dinner'?'dinner':scene.type==='event'?'eventscene':'memoryscene';document.body.classList.add('cinematic');document.body.classList.toggle('nostalgic-memory',scene.type==='memory');$('lifeCinema').hidden=false;lifeScene=scene;const token=++lifeToken;
 if(lifeSceneBuffer)renderer.disposeBuffer(lifeSceneBuffer);
 lifeSceneBuffer=renderer.buffer(buildLifeScene(scene));lifeSceneCaption();syncScore();requestAnimationFrame(t=>renderLifeScene(t,token));
}
function buildLifeScene(scene){
 const m=new Mesh(),dinner=scene.type==='dinner'||scene.type==='event',out=dinner||[2,7].includes(scene.scene?.room);
 m.box(0,-.1,0,13,.10,10,out?'#87a263':'#c9a680');
 for(let z=-3;z<4;z+=.6)for(let x=-4.8;x<5;x+=.63)m.box(x,.012,z,.60,.025,.57,out?['#bdb698','#cbc1a3','#adab8e'][Math.floor(seeded(x*47+z)*3)]:['#bc936b','#caa780','#d2b58d'][Math.floor(seeded(x*31+z)*3)]);
 if(out){for(let x of [-4.1,4.1]){tree(m,x,-2.3,1.25,Math.abs(x)*5,0);flowerBed(m,x,-.5,1.2,2.8,Math.abs(x)*12);bush(m,x,2.7,.62,3)}m.box(0,0,-3.8,10,.55,.20,'#d5c9aa');}
 else{
  const color=['#d7c8aa','#daceaf','#c6c7a5','#d3b4ad','#b79b7e','#c9d2c1','#c6ceba','#ccc5a7'][scene.scene.room];
  m.box(0,0,-3.05,9,2.8,.23,color);for(let x of [-2.4,2.4]){m.box(x,1.1,-2.89,1.65,1.22,.11,'#efe4cb');m.box(x,1.2,-2.80,1.43,1,.03,'#a8c6c1');m.box(x,1.2,-2.77,.07,1,.06,'#e5d4b7');m.box(x,1.65,-2.76,1.43,.06,.06,'#e5d4b7');plant(m,x,0,-1.9)}
  richRug(m,0,.5,4.5,2.5,'#a57967');
 }
 if(dinner){
  table(m,0,-.2,3.7,1.6);m.box(0,.97,-.2,3.75,.045,1.65,'#dfcbaa');m.box(0,1.015,-.2,3.5,.02,.64,'#bb8977');
  for(let a of [-1.25,-.02,1.25])for(let z of [-.62,.29]){m.cyl(a,1.04,z,.23,.025,'#f0e4cc',.23,16);m.cyl(a,1.065,z,.14,.025,'#bc9a6d',.14,16);m.box(a+.3,1.04,z,.035,.03,.28,'#8d8e7b');m.cyl(a-.34,1.05,z,.065,.19,'#b6c3b2',.09,10)}
  for(let a of [-1.1,0,1.1]){m.cyl(a,1.06,-.17,.09,.16,'#a39967',.07);m.sphere(a,1.28,-.17,.09,'#f4ce80',.25,1.25,.25)}
  for(let x of [-3.3,3.3]){m.cyl(x,0,1.9,.07,1.5,'#695c4a',.05);m.cyl(x,1.5,1.9,.18,.24,'#efd197',.16);m.cyl(x,1.74,1.9,.24,.09,'#82664b',.12)}
 }else{const prop=scene.scene.prop;if(bigItems.has(prop)){model(m,prop,0,.04,-.85,true,.72)}else{table(m,0,-.65,1.8,1.04);model(m,prop,0,1.0,-.65,true,.79)}}
 return m;
}
function lifeSceneCaption(){
 if(!lifeScene)return;const s=lifeScene,step=s.step;if(memoryTimer)clearTimeout(memoryTimer);memoryTimer=null;
 $('lifeTitle').textContent=s.type==='dinner'?'O jantar na mansão':s.type==='event'?s.name:s.scene.name;
 $('lifeSpeaker').textContent=s.type==='event'?'Celebração':s.type==='memory'?'Uma lembrança':'Vovó';$('lifeStep').textContent=(step+1)+' / '+s.lines.length;$('lifeText').textContent=s.lines[step];$('lifeNext').textContent=step===s.lines.length-1?(s.type==='dinner'?'Voltar para casa':'Voltar'):'Continuar';
 stopDialogue();
 if(s.type==='memory'&&s.auto){const token=lifeToken;memoryTimer=setTimeout(()=>{if(token===lifeToken&&lifeScene===s)advanceLifeScene()},Math.max(8500,readingTime(s.lines[step])+4000))}
 if(step===s.lines.length-1&&s.type==='dinner')playDialogue(['vovo_final'],{show:text=>{$('lifeText').textContent=text},clear:()=>{}});
}
function advanceLifeScene(){if(!lifeScene)return;if(lifeScene.step+1>=lifeScene.lines.length){endLifeScene();return}lifeScene.step++;lifeSceneCaption()}
function endLifeScene(){
 if(!lifeScene)return;if(memoryTimer)clearTimeout(memoryTimer);memoryTimer=null;const s=lifeScene;lifeToken++;lifeScene=null;stopDialogue();$('lifeCinema').hidden=true;document.body.classList.remove('cinematic','nostalgic-memory');if(lifeSceneBuffer&&renderer){renderer.disposeBuffer(lifeSceneBuffer);lifeSceneBuffer=null}
 if(s.type==='dinner'){state.dinnerSeen=true;save()}
 if(s.result){showCleanResult(s.result)}else if(s.back==='album')album();else home();if(s.award)toast(s.award);cameraReady=false;syncScore()
}
function renderLifeScene(t,token){
 if(!lifeScene||token!==lifeToken)return;
 const dinner=lifeScene.type==='dinner'||lifeScene.type==='event',r=renderer,compact=innerWidth<640;r.range=dinner?(compact?3.6:3.15):(compact?2.55:2.30)+(r.mode==='Canvas compatibilidade'?0:Math.sin(t*.00020)*.12);r.follow(.03,-.15,.18+(r.mode==='Canvas compatibilidade'?0:Math.sin(t*.00019)*.15),.39+(r.mode==='Canvas compatibilidade'?0:Math.sin(t*.00015)*.025),5);r.cy=.92;r.bg=lifeScene.type==='dinner'?[.28,.30,.29]:[.65,.69,.50];r.lightTint=lifeScene.type==='dinner'?[.91,.77,.59]:[1.05,.99,.84];r.nightLights=0;r.houseSwitches=null;const shadow=r.shadowReady;r.shadowReady=false;r.begin();r.draw(lifeSceneBuffer);const m=new Mesh();
 if(dinner){
  const guests=[[-1.47,-1.42],[-.02,-1.52],[1.47,-1.42],[-2.35,.45],[2.34,.45]];
  guests.forEach(([x,z],i)=>{if(lifeScene.type==='event'&&!state.introduced.includes(i))return;person(m,x,z,['#8d9a77','#a68082','#7b9274','#8b9aaa','#95856a'][i],i===0||i===4?'#c9c3b9':'#5e4838',t/1000,false)});
  avatarPerson(m,0,1.15,state.avatar,t/1000,false);
  // A softly lit empty place remembers the grandmother.
  chair(m,0,0,-2.15,'#ae9570');
 }else{cinemaActor(m,-.95+.07*Math.sin(t*.0012),.25,'grandma',.42+.12*Math.sin(t*.0017),1.03,t,false,memoryGesturePose(lifeScene.scene.prop,t));cinemaActor(m,.90+.055*Math.sin(t*.0016),.52,state.avatar,-.48+.13*Math.sin(t*.0015),.68,t,false,memoryGesturePose(lifeScene.scene.prop,t,true))}
 r.drawDynamic(m);r.shadowReady=shadow;requestAnimationFrame(t=>renderLifeScene(t,token))
}
