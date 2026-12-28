'use strict';
// Draw the same solid meshes as the mansion in a small 2D portrait / puzzle image.
// A painter's projection avoids allocating additional WebGL contexts.
function projectedTriangles(mesh,yaw=.48,pitch=.42,filter=null){
 const cy=Math.cos(yaw),sy=Math.sin(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch),tri=[];
 const a=mesh.data;
 for(let i=0;i<a.length;i+=18){
  const pts=[];let depth=0;
  for(let j=0;j<3;j++){const k=i+j*6,x=a[k],y=a[k+1],z=a[k+2];pts.push([x*cy-z*sy, -x*sy*sp+y*cp-z*cy*sp]);depth+=-x*sy*cp-y*sp-z*cy*cp}
  if(filter&&!filter(a[i+1],a[i+7],a[i+13]))continue;
  tri.push({pts,depth,color:'rgb('+[a[i+3],a[i+4],a[i+5]].map(n=>Math.round(Math.max(0,Math.min(1,n))*255)).join(',')+')'});
 }
 tri.sort((a,b)=>b.depth-a.depth);return tri;
}
function meshBounds(tri){let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;for(const t of tri)for(const [x,y] of t.pts){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}return{x0,x1,y0,y1}}
function paintTriangles(canvas,tri,bounds=meshBounds(tri),padding=.06){
 const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);
 const scale=Math.min(w*(1-2*padding)/Math.max(.001,bounds.x1-bounds.x0),h*(1-2*padding)/Math.max(.001,bounds.y1-bounds.y0)),mx=(bounds.x0+bounds.x1)/2,my=(bounds.y0+bounds.y1)/2;
 for(const t of tri){ctx.beginPath();t.pts.forEach(([x,y],i)=>{const X=w/2+(x-mx)*scale,Y=h/2-(y-my)*scale;i?ctx.lineTo(X,Y):ctx.moveTo(X,Y)});ctx.closePath();ctx.fillStyle=t.color;ctx.strokeStyle=t.color;ctx.lineWidth=.45;ctx.fill();ctx.stroke()}
}
let grandmaFrames=null,portraitTimer=null,portraitHost=null;
function grandmaPortraitFrames(){
 if(grandmaFrames)return grandmaFrames;
 grandmaFrames=[0,115,205].map((t,k)=>{const m=new Mesh();cinemaActor(m,0,0,'grandma',0,1,t,k>0);const tri=projectedTriangles(m,.05,.02,(a,b,c)=>Math.min(a,b,c)>1.08);const canvas=document.createElement('canvas');canvas.width=160;canvas.height=160;paintTriangles(canvas,tri,{x0:-.36,x1:.36,y0:1.08,y1:1.8},.02);return canvas});
 return grandmaFrames;
}
function stopMemoryPortrait(){clearInterval(portraitTimer);portraitTimer=null;if(portraitHost)portraitHost.hidden=true;portraitHost=null}
function showMemoryPortrait(host){
 if(!host)return;
 if(portraitHost===host)return;
 stopMemoryPortrait();portraitHost=host;host.hidden=false;
 const canvas=host.querySelector('canvas'),frames=grandmaPortraitFrames(),ctx=canvas.getContext('2d');let step=0;
 function draw(){const f=frames[state.sound?([0,1,2,1,0,2][step++%6]):0];ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(f,0,0,canvas.width,canvas.height)}
 draw();portraitTimer=setInterval(draw,145);
}
function memoryPortraitMarkup(){return '<div class="memory-portrait" data-memory-portrait hidden><canvas width="160" height="160" aria-hidden="true"></canvas><span>Vovó</span></div>'}
function restorationArt(room,index){
 const m=new Mesh();taskModel(m,room,index,0,0,true);
 const tri=projectedTriangles(m,.51,.39),b=meshBounds(tri),ratio=Math.max(.67,Math.min(1.75,(b.x1-b.x0)/(b.y1-b.y0)));
 const canvas=document.createElement('canvas');canvas.width=Math.round(440*ratio);canvas.height=440;paintTriangles(canvas,tri,b,.035);return canvas;
}
// Shared zigzag borders create matching broken fragments, not sliding numbers.
function fragmentPolygon(col,row,cols,rows,w,h){
 const x=col*w/cols,y=row*h/rows,cw=w/cols,ch=h/rows;
 function edge(a,b,inside,sign){const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy),n=[-dy/len,dx/len],amp=Math.min(cw,ch)*.15*sign;return inside?[[a[0]+dx/3,a[1]+dy/3],[a[0]+dx*.5+n[0]*amp,a[1]+dy*.5+n[1]*amp],[a[0]+dx*2/3,a[1]+dy*2/3],b]:[b]}
 const a=[x,y],b=[x+cw,y],c=[x+cw,y+ch],d=[x,y+ch];
 // Adjacent edges use opposite polarity and mirrored 1/3, 1/2, 2/3 points.
 const horizontal=(p,q,inside,sign)=>edge(p,q,inside,sign);
 return [a,...horizontal(a,b,row>0,(col+row)%2?1:-1),...edge(b,c,col<cols-1,(col+row)%2?1:-1),...horizontal(c,d,row<rows-1,(col+row)%2?1:-1),...edge(d,a,col>0,(col+row)%2?1:-1)];
}
function polygonPath(ctx,polygon){ctx.beginPath();polygon.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function drawFragment(ctx,puzzle,id,outline=true){
 const polygon=puzzle.polygons[id];ctx.save();polygonPath(ctx,polygon);ctx.clip();ctx.fillStyle='#eee3ce';ctx.fillRect(0,0,puzzle.art.width,puzzle.art.height);ctx.drawImage(puzzle.art,0,0);ctx.restore();
 if(outline){polygonPath(ctx,polygon);ctx.strokeStyle='#786b55';ctx.lineWidth=1.3;ctx.stroke()}
}
function makeAssembly(room,index){
 const art=restorationArt(room,index),cols=art.width/art.height<.85?2:3,rows=cols===2?3:([3,4,6,7].includes(room)&&art.width/art.height<1.35?3:2),total=cols*rows;
 const order=Array.from({length:total},(_,i)=>i);for(let i=total-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}
 return {art,cols,rows,total,order,placed:Array(total).fill(false),selected:null,polygons:order.map((_,i)=>fragmentPolygon(i%cols,Math.floor(i/cols),cols,rows,art.width,art.height))};
}

function renderAssembly(){
 const r=repair,p=r?.assembly;if(!p)return;
 modal('<div class="repair assembly-repair"><div class="repair-heading"><div><small>RESTAURAÇÃO</small><h2>'+r.name+'</h2></div><button class="quiet small" onclick="exitRepair()">Sair ✕</button></div><p>Encaixa os fragmentos no lugar certo para reconstruir o objeto. Toca numa peça e no encaixe, ou arrasta a peça.</p><div class="assembly-layout"><div class="assembly-target"><div class="assembly-board" id="assemblyBoard"><canvas id="assemblyCanvas" aria-hidden="true"></canvas><div id="assemblySlots"></div></div></div><div class="assembly-side"><b>Peças soltas</b><div class="assembly-tray" id="assemblyTray"></div><button class="small quiet" onclick="resetRepair()">Recomeçar</button></div></div><div class="repair-status"><span id="repairCount"></span><span>★ '+rooms[r.room][8][r.index]+' ao concluir</span></div><div class="bar"><i id="repairProgress" style="width:0%"></i></div><button id="repairDone" class="primary repair-done" disabled onclick="finishRepair()">Concluir restauração</button></div>');
 over.querySelector('.modal')?.classList.add('repair-modal','assembly-modal');
 const board=$('assemblyBoard'),slots=$('assemblySlots');board.style.aspectRatio=p.art.width+'/'+p.art.height;board.style.setProperty('--art-ratio',String(p.art.width/p.art.height));
 slots.style.gridTemplateColumns='repeat('+p.cols+',1fr)';slots.style.gridTemplateRows='repeat('+p.rows+',1fr)';
 slots.innerHTML=p.placed.map((_,id)=>'<button type="button" class="assembly-slot" data-slot="'+id+'" aria-label="Encaixe '+(id+1)+'" onclick="placeAssembly('+id+')"></button>').join('');
 const out=$('assemblyCanvas');out.width=p.art.width;out.height=p.art.height;renderAssemblyTray();refreshAssembly();
}
function renderAssemblyTray(){
 const p=repair?.assembly,tray=$('assemblyTray');if(!p||!tray)return;
 tray.innerHTML='';
 for(const id of p.order){
  if(p.placed[id])continue;
  const polygon=p.polygons[id],xs=polygon.map(v=>v[0]),ys=polygon.map(v=>v[1]),x=Math.floor(Math.min(...xs)),y=Math.floor(Math.min(...ys)),w=Math.ceil(Math.max(...xs))-x,h=Math.ceil(Math.max(...ys))-y;
  const canvas=document.createElement('canvas');canvas.width=w+4;canvas.height=h+4;const ctx=canvas.getContext('2d');ctx.translate(-x+2,-y+2);drawFragment(ctx,p,id);
  const button=document.createElement('button');button.type='button';button.className='assembly-piece';button.dataset.piece=id;button.setAttribute('aria-label','Selecionar fragmento '+(id+1));button.append(canvas);
  button.onclick=()=>selectAssembly(id);
  button.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;selectAssembly(id);button.setPointerCapture(e.pointerId)});
  button.addEventListener('pointerup',e=>{const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-slot]');if(target)placeAssembly(Number(target.dataset.slot))});
  tray.append(button);
 }
}
function selectAssembly(id){
 const p=repair?.assembly;if(!p||p.placed[id]||repair.completed)return;
 p.selected=id;for(const b of $('assemblyTray').querySelectorAll('button')){const active=Number(b.dataset.piece)===id;b.classList.toggle('selected',active);b.setAttribute('aria-pressed',String(active))}
}
function placeAssembly(id){
 const p=repair?.assembly;if(!p||repair.completed||p.placed[id]||p.selected===null)return;
 if(id!==p.selected){sfx('error');const slot=$('assemblySlots').children[id];slot?.classList.add('wrong');setTimeout(()=>slot?.classList.remove('wrong'),310);return}
 p.placed[id]=true;p.selected=null;repair.moves++;sfx('pop');renderAssemblyTray();refreshAssembly();
}
function refreshAssembly(){
 const r=repair,p=r?.assembly;if(!p)return;
 const canvas=$('assemblyCanvas'),ctx=canvas.getContext('2d');ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#f8f2e5';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.globalAlpha=.14;ctx.drawImage(p.art,0,0);ctx.globalAlpha=1;
 for(let i=0;i<p.total;i++){if(p.placed[i])drawFragment(ctx,p,i,true);else{polygonPath(ctx,p.polygons[i]);ctx.setLineDash([5,5]);ctx.strokeStyle='#bcb09b';ctx.lineWidth=1.2;ctx.stroke();ctx.setLineDash([])}const slot=$('assemblySlots').children[i];slot.disabled=p.placed[i];slot.classList.toggle('placed',p.placed[i])}
 const n=p.placed.filter(Boolean).length,complete=n===p.total,was=r.completed;r.completed=complete;
 $('repairCount').textContent=n+'/'+p.total+' peças encaixadas';$('repairProgress').style.width=(n/p.total*100)+'%';$('repairDone').disabled=!complete;
 if(complete){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#f8f2e5';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(p.art,0,0);$('repairDone').textContent='Concluir restauração ✓';if(!was)sfx('win')}
}
