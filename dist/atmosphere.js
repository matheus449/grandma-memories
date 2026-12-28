'use strict';
// Original score, loaded one scene at a time. Web Audio keeps the score quiet
// underneath the existing recorded dialogue and crossfades without delays.
const roomTracks=['sala','cozinha','tema_jardim','quarto','sotao','banheiro_social','suite','piscina','sala'];
let scoreOverride=null,scoreWanted=null,scoreActive=null,scoreGeneration=0,scoreRetryAt=0,scoreLastKey=null,scoreGestureSeen=false;
const scoreCache=new Map();
function scoreKey(){
 if(!state.sound||state.music===false||document.hidden)return null;
 if(activeScreen==='mainmenu')return 'tema_infancia';
 if(activeScreen==='cinema')return 'tema_infancia';
 if(activeScreen==='memoryscene')return 'tema_memoria';
 if(activeScreen==='dinner')return 'tema_final';
 if(activeScreen==='eventscene')return 'piscina';
 if(activeScreen==='timejump')return 'tema_memoria';
 if(scoreOverride)return scoreOverride;
 if(activeScreen==='album')return 'pausa';
 if(activeScreen==='world'||activeScreen==='phase')return roomTracks[roomIndex]||'jardim';
 return null;
}
function scoreLevel(){return dialogueSession ? .095 : .24}
function scoreContext(){
 try{
  audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended'||audioCtx.state==='interrupted')audioCtx.resume().catch(()=>{});
  return audioCtx;
 }catch{return null}
}
function activateScoreAudio(){scoreGestureSeen=true;if(!state.sound||state.music===false)return;scoreContext();scoreRetryAt=0;syncScore()}
function fadeScoreOut(track){
 if(!track)return;
 if(track.source){const ctx=track.ctx,g=track.gain.gain;try{g.cancelScheduledValues(ctx.currentTime);g.setTargetAtTime(0,ctx.currentTime,.17);track.source.stop(ctx.currentTime+.72)}catch{}}
 if(track.audio){track.audio.pause();track.audio.removeAttribute('src');track.audio.load()}
}
function clearScore(){scoreGeneration++;scoreWanted=null;fadeScoreOut(scoreActive);scoreActive=null;scoreRetryAt=0}
function scoreBuffer(key,ctx){
 if(scoreCache.has(key))return Promise.resolve(scoreCache.get(key));
 return fetch('./music/'+key+'.mp3').then(r=>{if(!r.ok)throw Error('score unavailable');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)).then(buffer=>{
  // Keep at most three decoded tracks to limit memory on mobile.
  scoreCache.delete(key);scoreCache.set(key,buffer);while(scoreCache.size>3)scoreCache.delete(scoreCache.keys().next().value);return buffer
 });
}
function beginScore(key){
 const generation=++scoreGeneration,ctx=scoreContext();scoreWanted=key;
 if(!ctx||ctx.state==='closed'){
  try{const a=new Audio('./music/'+key+'.mp3');a.preload='auto';a.loop=!['final','tema_final'].includes(key);a.volume=scoreLevel()*gmSettings.volume;a.play().then(()=>{if(generation!==scoreGeneration){a.pause();return}fadeScoreOut(scoreActive);scoreActive={key,audio:a};}).catch(()=>{if(generation===scoreGeneration){scoreWanted=null;scoreRetryAt=performance.now()+15000}})}catch{}return;
 }
 scoreBuffer(key,ctx).then(buffer=>{
  if(generation!==scoreGeneration||scoreKey()!==key)return;
  if(ctx.state!=='running'){scoreWanted=null;scoreRetryAt=performance.now()+15000;return}
  const source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=buffer;source.loop=!['final','tema_final'].includes(key);source.connect(gain);gain.connect(gmMasterOutput(ctx));
  gain.gain.setValueAtTime(0,ctx.currentTime);gain.gain.linearRampToValueAtTime(scoreLevel(),ctx.currentTime+.6);
  source.start();fadeScoreOut(scoreActive);scoreActive={key,ctx,source,gain,level:scoreLevel()};
 }).catch(()=>{if(generation===scoreGeneration){scoreWanted=null;scoreRetryAt=performance.now()+20000}});
}
function syncScore(){
 const key=scoreKey();if(key!==scoreLastKey){scoreLastKey=key;scoreRetryAt=0}
 if(!key){if(scoreWanted||scoreActive)clearScore();return}
 if(!scoreGestureSeen&&audioCtx?.state!=='running')return;
 if(key!==scoreWanted&&performance.now()>=scoreRetryAt)beginScore(key);
 const a=scoreActive,l=scoreLevel();
 if(a?.source&&a.level!==l){a.level=l;a.gain.gain.cancelScheduledValues(a.ctx.currentTime);a.gain.gain.setTargetAtTime(l,a.ctx.currentTime,.16)}
 if(a?.audio)a.audio.volume=l*gmSettings.volume;
}
function toggleMusic(){state.music=state.music===false;save();if(state.music)activateScoreAudio();else clearScore();menu()}
document.addEventListener('pointerup',()=>{if(typeof state!=='undefined')activateScoreAudio()});
document.addEventListener('keydown',()=>{if(typeof state!=='undefined')activateScoreAudio()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearScore();else if(typeof state!=='undefined')syncScore()});

// A full game day lasts roughly ten minutes of active play, and pauses in menus.
const lightStops=[
 [0,[.37,.43,.57],[.115,.145,.23]],
 [300,[.38,.44,.60],[.14,.18,.27]],
 [390,[.87,.76,.69],[.36,.37,.36]],
 [510,[1.05,.96,.85],[.51,.59,.40]],
 [720,[1.04,1.04,1.00],[.52,.64,.43]],
 [960,[.98,.94,.86],[.56,.60,.39]],
 [1110,[.54,.57,.68],[.22,.26,.33]],
 [1230,[.37,.43,.57],[.13,.17,.25]],
 [1440,[.37,.43,.57],[.115,.145,.23]]
];
function lightAt(minutes){
 const m=((minutes%1440)+1440)%1440;let i=1;while(i<lightStops.length-1&&m>lightStops[i][0])i++;
 const a=lightStops[i-1],b=lightStops[i],u=(m-a[0])/(b[0]-a[0]),t=u*u*(3-2*u),lerp=(x,y)=>x.map((v,k)=>v+(y[k]-v)*t);
 return {tint:lerp(a[1],b[1]),bg:lerp(a[2],b[2])};
}
let clockSave=0,clockDisplayed='';
function updateDayClock(dt){
 if(state.introSeen&&['world','phase'].includes(activeScreen)&&over.hidden&&!transitioning&&!document.hidden){advanceGarden(dt*2.4,weatherAt(state.worldDay,state.worldMinutes)==='rain');const total=state.worldMinutes+dt*2.4;if(total>=1440)state.worldDay++;state.worldMinutes=total%1440;}
 const m=Math.floor(state.worldMinutes),h=Math.floor(m/60),min=m%60,part=h>=6&&h<12?'Manhã':h>=12&&h<18?'Tarde':'Noite',label=(part==='Manhã'?'☀':part==='Tarde'?'☀':'☾')+' '+String(h).padStart(2,'0')+':'+String(min).padStart(2,'0')+' · '+part+' '+({rain:'☂',fog:'≋',cloud:'☁',clear:''}[weatherAt(state.worldDay,m)]);
 if(label!==clockDisplayed){clockDisplayed=label;const clock=$('dayClock');if(clock)clock.textContent=label}
 if(state.introSeen&&over.hidden&&['world','phase'].includes(activeScreen)){clockSave+=dt;if(clockSave>=12){clockSave=0;save()}}
}
function lampLevel(minutes){
 const m=((minutes%1440)+1440)%1440;
 // Lights ease on between 17:30 and 19:00, off between 05:30 and 07:00.
 const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
 return m<420?1-ease((m-330)/90):ease((m-1050)/90);
}
function applyDayLight(renderer){const v=lightAt(state.worldMinutes);renderer.lightTint=v.tint;renderer.bg=v.bg;renderer.nightLights=lampLevel(state.worldMinutes);renderer.houseSwitches=state.houseControls.map(c=>c.light==='on'?1:c.light==='off'?0:-1)}

