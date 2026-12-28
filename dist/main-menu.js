'use strict';
const gmSettings={volume:1,particles:!window.matchMedia('(prefers-reduced-motion: reduce)').matches};
try{const saved=JSON.parse(localStorage.getItem('grandma-menu-settings'));if(saved){if(Number.isFinite(saved.volume))gmSettings.volume=Math.max(0,Math.min(1,saved.volume));if(typeof saved.particles==='boolean')gmSettings.particles=saved.particles}}catch{}
const gmMasters=new Map();
function gmMasterOutput(ctx){let master=gmMasters.get(ctx);if(!master){master=ctx.createGain();master.gain.value=gmSettings.volume;master.connect(ctx.destination);gmMasters.set(ctx,master)}return master}
function gmSaveSettings(){try{localStorage.setItem('grandma-menu-settings',JSON.stringify(gmSettings))}catch{}}
function gmSetVolume(value){gmSettings.volume=Math.max(0,Math.min(1,Number(value)));gmSaveSettings();for(const [ctx,g] of gmMasters){if(ctx.state!=='closed')g.gain.setTargetAtTime(gmSettings.volume,ctx.currentTime,.04)}for(const [key,a] of Object.entries(recordings))a.volume=soundVolume[key]*gmSettings.volume;if(preparedMemory?.audio)preparedMemory.audio.volume=.95*gmSettings.volume;if(dialogueSession?.audio)dialogueSession.audio.volume=.95*gmSettings.volume;if(scoreActive?.audio)scoreActive.audio.volume=scoreLevel()*gmSettings.volume}
let gmBooted=false,gmBusy=false,gmParticleFrame=0,gmLast=0;
const gm=$id=>document.getElementById($id);
const gmHasSave=()=>Boolean(state.avatar||state.introSeen||state.clears||Object.keys(state.best||{}).length||state.tasks?.some(Boolean));
function gmRefresh(){
 const saved=gmHasSave();
 gm('gmBtnPlay').textContent=saved?'Novo jogo':'Jogar';
 gm('gmBtnContinue').disabled=!saved;
 gm('gmBtnContinue').title=saved?'Continuar a partida salva':'Ainda não há uma partida salva';
 gm('gmBtnPlay').classList.toggle('gm-btn-primary',!saved);gm('gmBtnPlay').classList.toggle('gm-btn-secondary',saved);
 gm('gmBtnContinue').classList.toggle('gm-btn-primary',saved);gm('gmBtnContinue').classList.toggle('gm-btn-secondary',!saved);
 gm('gmIconSoundOn').style.display=state.sound?'block':'none';gm('gmIconSoundOff').style.display=state.sound?'none':'block';
 gm('gmBtnSound').setAttribute('aria-pressed',String(state.sound));gm('gmBtnSound').title=state.sound?'Desligar som':'Ligar som';
 gm('gmVolumeRange').value=Math.round(gmSettings.volume*100);gm('gmParticlesToggle').checked=gmSettings.particles;gm('gmMusicToggle').checked=state.music!==false;
}
function gmSetInert(on){for(const el of document.body.children){if(!el.id?.startsWith('gm')&&el.tagName!=='SCRIPT')el.inert=on}}
function gmDialog(id,open){const el=gm(id);el.classList.toggle('gm-open',open);gm('gmMenuOverlay').inert=open;if(open)el.querySelector('button,input')?.focus();else (id==='gmConfirmModal'?gm('gmBtnPlay'):gm('gmBtnOptions')).focus()}
function gmEnter(newGame){
 if(gmBusy||(!newGame&&!gmHasSave()))return;
 gmBusy=true;gmDialog('gmConfirmModal',false);gmDialog('gmOptionsModal',false);
 activateScoreAudio();sfx('pop');
 const el=gm('gmMenuOverlay');el.classList.add('gm-exiting');el.inert=true;
 const start=()=>{
  el.hidden=true;el.classList.remove('gm-exiting');el.inert=false;gmSetInert(false);gmBusy=false;
  cancelAnimationFrame(gmParticleFrame);gmParticleFrame=0;
  if(newGame){
   if(gmBooted){resetGame();GMAnalytics.begin(true);return}
   try{localStorage.removeItem('vovo-welcome-3d')}catch{}
   const sound=state.sound,music=state.music;state=fresh();state.sound=sound;state.music=music;save();
  }
  if(!gmBooted){init();gmBooted=!!renderer;if(!gmBooted){activeScreen='world';clearScore();return}}
  else {home();if(!state.avatar)chooseAvatar(true);else if(!state.introSeen)showIntro();else welcomeGuide()}
  GMAnalytics.begin(newGame);
 };
 setTimeout(start,window.matchMedia('(prefers-reduced-motion: reduce)').matches?0:650);
}
function gmShow(){
 if(gmBusy)return;
 GMAnalytics.end();
 if(gmBooted){if(seated)standUp();state.pos={...player};save();stopPhase();repair=null;stopAllRecorded();stopWeather();clearPreparedMemory();keys={};joy={x:0,z:0};walkTarget=null;routePoints=[];pointer=null;}closeModal();$('toast').style.display='none';
 activeScreen='mainmenu';gmSetInert(true);
 const el=gm('gmMenuOverlay');el.hidden=false;el.inert=false;el.classList.remove('gm-exiting');gmRefresh();gmResize();gmAnimate();syncScore();
}
window.GrandmaMenu={show:gmShow};
const gmParticles=Array.from({length:28},()=>({x:Math.random(),y:Math.random(),r:1.2+Math.random()*2.2,vy:.00018+Math.random()*.00035,vx:(Math.random()-.5)*.0002,phase:Math.random()*Math.PI*2}));
function gmResize(){const c=gm('gmParticles');c.width=innerWidth;c.height=innerHeight}
function gmAnimate(t=performance.now()){
 if(gm('gmMenuOverlay').hidden){gmParticleFrame=0;return}
 if(gmParticleFrame===0)gmLast=t;
 const c=gm('gmParticles'),ctx=c.getContext('2d'),delta=Math.min(3,Math.max(0,(t-gmLast)/16.67));gmLast=t;
 if(ctx){ctx.clearRect(0,0,c.width,c.height);if(gmSettings.particles){for(const p of gmParticles){p.y-=p.vy*delta;p.x+=p.vx*delta;if(p.y<-.05){p.y=1.05;p.x=Math.random()}ctx.beginPath();ctx.arc(p.x*c.width,p.y*c.height,p.r,0,Math.PI*2);ctx.fillStyle='rgba(224,178,84,'+(.18+.28*(.5+.5*Math.sin(t*.0018+p.phase)))+')';ctx.fill()}}}
 if(!gmBooted)syncScore();gmParticleFrame=requestAnimationFrame(gmAnimate);
}
function setupGrandmaMenu(){
 gm('gmBtnPlay').onclick=()=>gmHasSave()?gmDialog('gmConfirmModal',true):gmEnter(true);
 gm('gmBtnContinue').onclick=()=>gmEnter(false);
 gm('gmBtnOptions').onclick=()=>{sfx('pop');gmDialog('gmOptionsModal',true)};
 gm('gmBtnCloseOptions').onclick=()=>gmDialog('gmOptionsModal',false);
 gm('gmCancelNew').onclick=()=>gmDialog('gmConfirmModal',false);
 gm('gmConfirmNew').onclick=()=>gmEnter(true);
 for(const id of ['gmConfirmModal','gmOptionsModal'])gm(id).onclick=e=>{if(e.target===gm(id))gmDialog(id,false)};
 gm('gmBtnSound').onclick=()=>{toggleSound();gmRefresh();if(state.sound)activateScoreAudio()};
 gm('gmVolumeRange').oninput=e=>gmSetVolume(Number(e.target.value)/100);
 gm('gmParticlesToggle').onchange=e=>{gmSettings.particles=e.target.checked;gmSaveSettings()};
 gm('gmMusicToggle').onchange=e=>{state.music=e.target.checked;save();if(state.music)activateScoreAudio();else clearScore()};
 const fs=gm('gmBtnFullscreen');fs.hidden=!document.fullscreenEnabled;
 fs.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{fs.hidden=true}};
 document.addEventListener('fullscreenchange',()=>{fs.setAttribute('aria-pressed',String(!!document.fullscreenElement));fs.title=document.fullscreenElement?'Sair da tela cheia':'Tela cheia'});
 document.addEventListener('keydown',e=>{if(activeScreen==='mainmenu'&&e.key==='Escape'){for(const id of ['gmConfirmModal','gmOptionsModal'])if(gm(id).classList.contains('gm-open'))gmDialog(id,false)}});
 window.addEventListener('resize',gmResize);
 gmShow();GMAnalytics.setup();
}
