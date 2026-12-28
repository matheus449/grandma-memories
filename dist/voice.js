'use strict';
// Exclusive dialogue channel, independent from the existing movement and cleaning effects.
let dialogueSession=null, preparedMemory=null;
// Prepare only the item currently being cleaned, not the entire voice library.
// The context is resumed from a real pointer gesture, so the completion event
// can start a buffer immediately even when it happens during pointermove.
function unlockMemoryVoice(){
 if(!state.sound)return null;
 try {
  audioCtx ||= new (window.AudioContext||window.webkitAudioContext)();
  if(audioCtx.state==='suspended'||audioCtx.state==='interrupted')audioCtx.resume().catch(()=>{});
  return audioCtx;
 }catch{return null}
}
function clearPreparedMemory(){
 const p=preparedMemory;preparedMemory=null;
 if(!p)return;
 p.abort?.abort();
 if(p.audio){p.audio.pause();p.audio.removeAttribute('src');p.audio.load()}
}
function leadingQuietOffset(buffer){
 // Skip only a quiet lead-in; retain 60 ms of natural pre-roll.
 const frame=Math.max(1,Math.round(buffer.sampleRate*.02)),limit=Math.min(buffer.length,Math.floor(buffer.sampleRate*6));
 const channels=Array.from({length:buffer.numberOfChannels},(_,i)=>buffer.getChannelData(i));
 for(let start=0;start+frame<=limit;start+=frame){
  let total=0;for(const channel of channels)for(let k=start;k<start+frame;k++)total+=channel[k]*channel[k];
  if(Math.sqrt(total/(frame*channels.length))>.003)return Math.max(0,start/buffer.sampleRate-.06);
 }
 return 0;
}
function prepareMemoryVoice(id){
 const row=DIALOGUES[id];
 if(!state.sound||!row?.file)return;
 const ctx=unlockMemoryVoice();
 if(preparedMemory?.id===id)return;
 clearPreparedMemory();
 const p={id,ctx,buffer:null,offset:0,audio:null,abort:null};preparedMemory=p;
 const url='./audio/'+row.file;
 // A preloaded media element is the fallback if decoding or Web Audio is unavailable.
 try{p.audio=new Audio(url);p.audio.preload='auto';p.audio.volume=.95*gmSettings.volume;p.audio.load()}catch{}
 if(ctx&&typeof fetch==='function'){
  const abort=new AbortController();p.abort=abort;
  fetch(url,{signal:abort.signal}).then(r=>{if(!r.ok)throw Error('voice');return r.arrayBuffer()})
   .then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{if(preparedMemory===p){p.buffer=buffer;p.offset=leadingQuietOffset(buffer)}}).catch(()=>{});
 }
}
function stopDialogue(){
 const s=dialogueSession;dialogueSession=null;
 if(!s)return;
 clearTimeout(s.timer);
 if(s.bufferSource){s.bufferSource.onended=null;try{s.bufferSource.stop();s.bufferSource.disconnect()}catch{}s.bufferSource=null}
 if(s.audio){s.audio.onplaying=s.audio.onended=s.audio.onerror=s.audio.onwaiting=null;s.audio.pause();s.audio.removeAttribute('src');s.audio.load();s.audio=null}
 s.clear();
}
function readingTime(text){return Math.max(2300,Math.min(22000,900+text.trim().split(/\s+/).length*410))}
function playDialogue(ids,{show,clear,done=()=>{}}){
 stopDialogue();
 const s={ids:[...ids],index:0,audio:null,bufferSource:null,timer:null,show,clear,done,fallback:null};
 dialogueSession=s;
 const live=()=>dialogueSession===s;
 const release=()=>{
  clearTimeout(s.timer);
  if(s.bufferSource){s.bufferSource.onended=null;try{s.bufferSource.stop();s.bufferSource.disconnect()}catch{}s.bufferSource=null}
  if(s.audio){s.audio.onplaying=s.audio.onended=s.audio.onerror=s.audio.onwaiting=null;s.audio.pause();s.audio.removeAttribute('src');s.audio.load();s.audio=null}
 };
 function next(){
  if(!live())return;
  release();clear();s.fallback=null;
  if(s.index>=s.ids.length){dialogueSession=null;done();return}
  const id=s.ids[s.index++],row=DIALOGUES[id];
  if(!row){next();return}
  let reading=false;
  const finish=()=>{if(!live())return;s.fallback=null;release();clear();s.timer=setTimeout(next,130)};
  const fallback=()=>{
   if(!live()||reading)return;
   reading=true;release();show(row.text,id);s.timer=setTimeout(finish,readingTime(row.text));
  };
  s.fallback=fallback;
  if(!state.sound||/^(antonio|marta|teo|carlos|ze)_/.test(id)||!row.file||typeof Audio==='undefined'){fallback();return}
  try{
   const p=preparedMemory?.id===id?preparedMemory:null;
   if(p?.buffer&&p.ctx?.state==='running'){
    const source=p.ctx.createBufferSource();source.buffer=p.buffer;source.connect(gmMasterOutput(p.ctx));s.bufferSource=source;
    source.onended=()=>{if(live()&&s.bufferSource===source)finish()};
    source.start(0,p.offset);show(row.text,id);
    s.timer=setTimeout(fallback,Math.max(15000,(p.buffer.duration-p.offset)*1000+12000));
    return;
   }
   const a=p?.audio||new Audio('./audio/'+row.file);
   if(p?.audio){p.audio=null} // transfer ownership to the active dialogue
   s.audio=a;a.preload='auto';a.volume=.95*gmSettings.volume;
   a.onplaying=()=>{if(!live()||s.audio!==a)return;clearTimeout(s.timer);show(row.text,id);s.timer=setTimeout(fallback,Math.max(15000,(Number.isFinite(a.duration)?a.duration*1000:20000)+12000))};
   a.onended=()=>{if(live()&&s.audio===a)finish()};
   a.onerror=()=>{if(live()&&s.audio===a)fallback()};
   a.onwaiting=()=>{if(live()&&s.audio===a){clearTimeout(s.timer);s.timer=setTimeout(fallback,10000)}};
   s.timer=setTimeout(fallback,10000);
   const playback=a.play();if(playback&&typeof playback.catch==='function')playback.catch(()=>{if(live()&&s.audio===a)fallback()});
  }catch{fallback()}
 }
 next();
}
function muteDialogue(){dialogueSession?.fallback?.()}
function voiceSlot(){return memoryPortraitMarkup()+'<div class="quote dialogue-caption" id="modalVoiceCaption" role="status" aria-live="polite"></div><button class="small voice-replay" id="modalVoiceReplay" type="button">Ouvir novamente</button>'}
function playModalVoices(ids){
 const el=document.getElementById('modalVoiceCaption'),replay=document.getElementById('modalVoiceReplay');
 if(!el||!replay)return;
 const portrait=el.parentElement.querySelector('[data-memory-portrait]');const run=()=>playDialogue(ids,{show:(text,id)=>{el.textContent=text;if(id.startsWith('vovo_'))showMemoryPortrait(portrait)},clear:()=>{el.textContent='';stopMemoryPortrait()}});
 replay.onclick=run;run();
}
function playAlbumVoice(id){
 const el=document.getElementById('albumVoiceCaption');if(!el||!DIALOGUES[id])return;
 if(!el.querySelector('[data-memory-portrait]'))el.innerHTML=memoryPortraitMarkup()+'<span class="album-voice-text"></span>';
 const portrait=el.querySelector('[data-memory-portrait]'),caption=el.querySelector('.album-voice-text');
 playDialogue([id],{show:(text,key)=>{caption.textContent=text;el.hidden=false;if(key.startsWith('vovo_'))showMemoryPortrait(portrait)},clear:()=>{caption.textContent='';el.hidden=true;stopMemoryPortrait()}});
}
function showFinalVoice(){
 modal('<h2>A mansão está restaurada!</h2>'+voiceSlot()+'<div class="actions"><button class="primary" onclick="closeModal()">Continuar explorando</button><button onclick="album()">Álbum</button></div>');
 scoreOverride='final';playModalVoices(['vovo_final']);syncScore();
}
