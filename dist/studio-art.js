'use strict';
/* Original art direction: hand-crafted stone, patinated enamel, timber,
   soft botanical silhouettes, and the Blender-authored hero pieces. */
const gmArtCache=new Map();
function gmArt(m,id,x,y,z,s=1,clean=true){
 const encoded=typeof GMStudioModels!=='undefined'&&GMStudioModels[id];if(!encoded)return false;
 let data=gmArtCache.get(id);
 if(!data){const b=atob(encoded),a=new Uint8Array(b.length);for(let k=0;k<b.length;k++)a[k]=b.charCodeAt(k);data=new Float32Array(a.buffer);gmArtCache.set(id,data)}
 for(let k=0;k<data.length;k+=6){const d=clean?1:.86; m.data.push(x+data[k]*s,y+data[k+1]*s,z+data[k+2]*s,data[k+3]*d+(1-d)*.44,data[k+4]*d+(1-d)*.38,data[k+5]*d+(1-d)*.27)}
 return true;
}
const gmR=(seed)=>seeded(seed);
function gmBevel(m,x,y,z,w,h,d,c,b=.035,a=0){
 if(Math.min(w,h,d)<.035){m.box(x,y,z,w,h,d,c,a);return}
 b=Math.min(b,w*.22,h*.24,d*.22);
 const C=Math.cos(a),S=Math.sin(a),ring=(yy,ww,dd,cut)=>[[-ww+cut,-dd],[ww-cut,-dd],[ww,-dd+cut],[ww,dd-cut],[ww-cut,dd],[-ww+cut,dd],[-ww,dd-cut],[-ww,-dd+cut]].map(([u,v])=>[x+u*C+v*S,y+yy,z-u*S+v*C]);
 const R=[ring(0,w/2-b*.45,d/2-b*.45,b*.5),ring(b,w/2,d/2,b),ring(h-b,w/2,d/2,b),ring(h,w/2-b*.45,d/2-b*.45,b*.5)];
 for(let j=0;j<3;j++)for(let i=0;i<8;i++)m.quad(R[j][i],R[j][(i+1)%8],R[j+1][(i+1)%8],R[j+1][i],c,j===2?1.025:.98);
 for(let i=0;i<8;i++){m.tri([x,y+h,z],R[3][i],R[3][(i+1)%8],c,1.03);m.tri([x,y,z],R[0][(i+1)%8],R[0][i],c,.92)}
}
function gmTube(m,a,b,r,c,r2=r,n=8){
 const d=b.map((v,i)=>v-a[i]),l=Math.hypot(...d);if(l<.0001)return;const v=d.map(q=>q/l),ref=Math.abs(v[1])>.95?[1,0,0]:[0,1,0],u=[v[1]*ref[2]-v[2]*ref[1],v[2]*ref[0]-v[0]*ref[2],v[0]*ref[1]-v[1]*ref[0]],lu=Math.hypot(...u)||1;for(let i=0;i<3;i++)u[i]/=lu;const w=[v[1]*u[2]-v[2]*u[1],v[2]*u[0]-v[0]*u[2],v[0]*u[1]-v[1]*u[0]],p=(center,rad,t)=>center.map((q,i)=>q+rad*(u[i]*Math.cos(t)+w[i]*Math.sin(t)));
 for(let j=0;j<n;j++){let t=j*2*Math.PI/n,k=(j+1)*2*Math.PI/n;m.quad(p(a,r,t),p(a,r,k),p(b,r2,k),p(b,r2,t),c,.95);m.tri(a,p(a,r,k),p(a,r,t),c,.90);m.tri(b,p(b,r2,t),p(b,r2,k),c,1.01)}
}
function gmCurve(m,points,r,c,n=7){for(let i=1;i<points.length;i++)gmTube(m,points[i-1],points[i],r,c,r,n)}
function gmLeaf(m,x,y,z,len,width,angle,rise,col){
 const dx=Math.cos(angle),dz=Math.sin(angle),nx=-dz*width,nz=dx*width,base=[x,y,z],mid=[x+dx*len*.54,y+rise*.72+.045,z+dz*len*.54],end=[x+dx*len,y+rise,z+dz*len],l=[mid[0]+nx,mid[1]-.018,mid[2]+nz],r=[mid[0]-nx,mid[1]-.018,mid[2]-nz];
 m.tri(base,l,mid,col,.94);m.tri(base,mid,r,col,1.04);m.tri(mid,l,end,col,.94);m.tri(mid,end,r,col,1.04);
}
function gmGrass(m,x,z,seed,scale=1,y=.067){
 const colors=['#5d7d42','#77954c','#99aa5c','#697b40'];
 for(let j=0;j<5;j++){
  const a=gmR(seed+j*3)*Math.PI*2,h=(.09+gmR(seed+17+j)*.13)*scale,dx=Math.cos(a),dz=Math.sin(a),w=.021*scale;
  const p=[x+dx*.06*scale,y,z+dz*.06*scale],q=[p[0]+dx*h*.6,y+h*.68,p[2]+dz*h*.6],tip=[p[0]+dx*h,y+h,p[2]+dz*h];
  m.tri([p[0]-dz*w,p[1],p[2]+dx*w],[p[0]+dz*w,p[1],p[2]-dx*w],q,colors[j%4]);m.tri(q,[q[0]+dz*w*.45,q[1]-.015,q[2]-dx*w*.45],tip,colors[(j+1)%4]);
 }
}
function gmFlower(m,x,y,z,h,c,seed){
 const bend=(gmR(seed)-.5)*.07;gmTube(m,[x,y,z],[x+bend,y+h,z],.012,'#557a42',.008,5);
 gmLeaf(m,x,y+h*.35,z,.13,.048,seed*2.4,.07,'#6d984e');gmLeaf(m,x,y+h*.55,z,.11,.039,seed*2.4+2.5,.04,'#8aa65e');
 const X=x+bend,Y=y+h,r=.054+gmR(seed+2)*.024,n=5+(seed%2);
 for(let k=0;k<n;k++){let a=k*2*Math.PI/n,dx=Math.cos(a),dz=Math.sin(a),cx=X+dx*r,cz=z+dz*r;m.quad([X,Y,z],[cx-dz*r*.45,Y+.025,cz+dx*r*.45],[X+dx*r*1.6,Y+.008,z+dz*r*1.6],[cx+dz*r*.45,Y+.025,cz-dx*r*.45],c,1.03)}
 m.cyl(X,Y,z,r*.44,.023,'#d9a94e',r*.34,8);
}
const oldFloor=floorDetail;
floorDetail=function(m,i,base){
 if(i===2||i===7){
  m.box(base,.013,0,11.84,.018,9.84,'#888a6b');
  const tones=['#c7bda2','#b8b399','#d2c6a8','#b7b09b','#c2b79d'];
  for(let row=0;row<17;row++)for(let col=0;col<20;col++){
   const xx=base-5.66+col*.594,zz=-4.65+row*.579,seed=i*955+row*31+col;
   const t=tones[Math.floor(gmR(seed)*tones.length)],r=gmR(seed+14);
   m.box(xx,.032+(r-.5)*.007,zz,.572,.025,.553,t);
   if(r<.14){for(let j=0;j<2;j++)gmGrass(m,xx+.29,zz+(j-.5)*.21,seed+j,.74)}
  }
  // Natural pockets of moss and small weeds grow through a handful of joints.
  if(i===2)for(let j=0;j<23;j++){const x=base+(gmR(j*19+83)-.5)*10.8,z=(gmR(j*13+45)-.5)*8.95;if(Math.abs(x-base)<1.6&&Math.abs(z)<1.2)continue;for(let k=0;k<5;k++)gmGrass(m,x+(gmR(j*83+k)-.5)*.26,z+(gmR(j*41+k)-.5)*.22,j*20+k,1.0,.06)}
 }else oldFloor(m,i,base);
};
table=function(m,x,z,w=1.8,d=1.2,y=0,c='#a17148'){
 const dark=colorMix(c,'#4e382b',.25),light=colorMix(c,'#e5c59b',.22);
 gmBevel(m,x,y+.81,z,w+.06,.11,d+.06,c,.028);
 const n=Math.max(3,Math.round(d/.22));for(let k=0;k<n;k++){let zz=z-d/2+(k+.5)*d/n;gmBevel(m,x,y+.92,zz,w,.034,d/n-.012,k%3===0?light:c,.009)}
 for(let a of [-1,1])for(let b of [-1,1]){let X=x+a*(w/2-.13),Z=z+b*(d/2-.13);gmBevel(m,X,y+.03,Z,.105,.78,.105,dark,.017);gmBevel(m,X,y+.10,Z,.13,.085,.13,c,.012)}
 for(let b of [-1,1])gmBevel(m,x,y+.70,z+b*(d/2-.08),w-.13,.13,.085,dark,.012);
 for(let a of [-1,1])gmBevel(m,x+a*(w/2-.07),y+.70,z,.08,.13,d-.17,dark,.012);
};
cabinet=function(m,x,z,w=1.6,h=1.2,d=.75,c=palette.wood){
 const dark=colorMix(c,'#6c4e34',.20),trim=colorMix(c,'#e7be8a',.25);
 gmBevel(m,x,.045,z,w,h-.025,d,c,.035);gmBevel(m,x,h,z,w+.12,.09,d+.10,trim,.024);
 gmBevel(m,x,.065,z+d/2,w+.02,.08,.07,dark,.014);
 for(let a of [-1,1]){let X=x+a*w*.245;gmBevel(m,X,.18,z+d/2+.025,w*.46,h-.28,.067,dark,.017);gmBevel(m,X,.225,z+d/2+.067,w*.38,h-.37,.029,trim,.012);gmBevel(m,X,.27,z+d/2+.09,w*.31,h-.46,.017,c,.008);m.sphere(x+a*.12,h*.48,z+d/2+.12,.035,'#c2a365',1,1,.76)}
 for(let a of [-1,1])for(let b of [-1,1])gmBevel(m,x+a*(w/2-.11),0,z+b*(d/2-.11),.13,.11,.13,dark,.012);
};
chair=function(m,x,y,z,c=palette.wood){
 const light=colorMix(c,'#d9b78e',.22),dark=colorMix(c,'#715337',.22);
 gmBevel(m,x,y+.51,z,.74,.12,.70,light,.04);
 for(let a of [-1,1])for(let b of [-1,1])gmTube(m,[x+a*.27,y+.52,z+b*.25],[x+a*.31,y+.025,z+b*.29],.052,dark,.037,9);
 for(let a of [-1,1])gmTube(m,[x+a*.29,y+.57,z-.26],[x+a*.32,y+1.28,z-.34],.05,c,.055,8);
 gmBevel(m,x,y+1.17,z-.34,.73,.13,.11,c,.024);
 for(let a of [-.19,0,.19])gmBevel(m,x+a,y+.69,z-.32,.09,.49,.07,light,.02);
 gmBevel(m,x,y+.62,z,.65,.065,.61,'#c6b89b',.033);
};
tallPlant=function(m,x,y,z,seed=0){
 const terracotta=['#b78360','#bca18a','#a6aa8e'][Math.abs(Math.floor(seed))%3];
 m.cyl(x,y,z,.23,.08,terracotta,.27,20);m.cyl(x,y+.08,z,.26,.38,terracotta,.32,20);m.cyl(x,y+.46,z,.345,.07,colorMix(terracotta,'#e8caa0',.28),.345,20);m.cyl(x,y+.53,z,.29,.014,'#66533b',.29,20);
 for(let j=0;j<12;j++){let a=j*2.399+seed,L=.31+gmR(seed+j)*.26,h=.18+gmR(seed+j*11)*.65;gmLeaf(m,x,y+.53,z,L,.095+j%3*.02,a,h,['#4e794a','#60894d','#7c9c59','#96ac6b'][j%4])}
};
plant=function(m,x,y,z,c=palette.green){tallPlant(m,x,y,z,Math.floor((x+z)*13))};
bush=function(m,x,z,s=.6,seed=0,y=0){
 const cols=['#517b43','#6a8d48','#82a256','#9db367'];
 m.sphere(x,y+s*.33,z,s*.7,cols[0],1,.63,.85);
 for(let j=0;j<7;j++){let a=j*2.399+seed,r=s*(.24+gmR(seed+j)*.32),X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,H=y+s*(.42+gmR(seed+j*2)*.35);m.sphere(X,H,Z,s*.34,cols[j%4],1,.75,.94);
  for(let k=0;k<3;k++)gmLeaf(m,X,H+s*.15,Z,s*.28,s*.12,a+k*2.1,s*.10,cols[(j+k+1)%4]);
 }
};
flowerBed=function(m,x,z,w,d,seed=0,raised=true){
 if(raised){gmBevel(m,x,.018,z,w+.16,.13,d+.16,'#c5bdaa',.034);m.box(x,.15,z,w,.06,d,'#73694c')}else m.box(x,.065,z,w,.026,d,'#72684a');
 const n=Math.max(4,Math.round(w*d*14)),colors=['#e4bd66','#ece2bb','#d39b87','#af9acf','#e2ac56'];
 for(let j=0;j<n;j++){const xx=x+(gmR(seed+j*3)-.5)*w*.9,zz=z+(gmR(seed+j*3+1)-.5)*d*.88,h=.14+gmR(seed+j*3+2)*.20;gmFlower(m,xx,raised?.22:.09,zz,h,colors[(j+Math.floor(seed))%colors.length],j+Math.abs(Math.floor(seed)));if(j%2===0)gmGrass(m,xx+.1,zz,j+seed,.7,raised?.22:.085)}
};
function gmIvy(m,x,z,h,dir,seed){
 let y=.06,pts=[[x,y,z]];
 for(let j=1;j<=7;j++){const off=(gmR(seed+j)*.20-.1),v=j/7;pts.push([x+(dir==='z'?off:Math.sin(j*1.1)*.025),y+v*h,z+(dir==='x'?off:Math.sin(j*1.1)*.025)])}
 gmCurve(m,pts,.012,'#5d7040',5);
 for(let j=1;j<pts.length;j++){const p=pts[j];gmLeaf(m,p[0],p[1],p[2],.17,.076,j*2.4+seed,.11,['#61864e','#789b57','#9aac69'][j%3]);gmLeaf(m,p[0],p[1],p[2],.15,.06,j*2.4+seed+2.2,-.075,'#63854a')}
}
const gmOldModel=model;
model=function(m,id,x,y,z,clean=true,scale=1){
 if(gmArt(m,id,x,y,z,scale,clean)){
  return;
 }
 gmOldModel(m,id,x,y,z,clean,scale);
 // Carefully placed fittings, book pages and surface detail build on the
 // distinct legacy silhouettes without altering their interaction bounds.
 const B=(dx,dy,dz,w,h,d,c)=>gmBevel(m,x+dx*scale,y+dy*scale,z+dz*scale,w*scale,h*scale,d*scale,c,.012*scale);
 if(id==='radio'){for(let j=0;j<6;j++)for(let k=0;k<4;k++)m.sphere(x+(-.39+j*.066)*scale,y+(.22+k*.058)*scale,z+.285*scale,.009*scale,'#6b5a44',1,1,.3);B(.27,.47,.278,.27,.026,.026,'#c8ae7a')}
 if(id==='portaretrato'){for(let a of [-1,1])B(a*.33,.10,.105,.052,.78,.025,'#bd9b68');B(0,.78,.12,.63,.045,.028,'#d3b88d')}
 if(id==='geladeira'){B(-.43,1.12,.52,.09,.43,.075,'#c1c3b5');B(-.43,.22,.52,.09,.46,.075,'#c1c3b5');B(.24,1.55,.49,.20,.025,.025,'#bb9468')}
 if(id==='bau'){for(let a of [-1,1])B(a*.46,.10,.46,.045,.65,.035,'#a68b58');B(0,.47,.50,.17,.18,.028,'#c5a363')}
 if(id==='album'){for(let j=0;j<9;j++)B(0,.075+j*.012,.382,.72,.005,.018,'#c7ad87')}
 if(id==='espelho'||id==='espelho_social'){B(0,.12,.13,.64,.034,.036,'#d9c6a1')}
};
const gmOldTask=taskModel;
taskModel=function(m,i,j,x,z,done){
 if(i===2&&j===3&&gmArt(m,'swing',x,0,z,1,done))return;
 if(i===0&&j===0){const c=done?'#8f9f78':'#a19d84',dark=colorMix(c,'#6f735c',.24);gmBevel(m,x,.08,z,2.05,.30,.92,'#9e7754',.055);gmBevel(m,x,.36,z,1.75,.28,.87,c,.10);for(let a of [-1,1])gmBevel(m,x+a*.43,.63,z-.28,.81,.55,.24,c,.10);for(let a of [-.92,.92])gmBevel(m,x+a,.36,z,.25,.48,.89,dark,.08);for(let a of [-.49,.49]){let r=a<0?'#c28f80':'#e3d0aa';gmBevel(m,x+a,.69,z-.08,.42,.32,.23,r,.08)}for(let a of [-1,1])for(let b of [-1,1])gmBevel(m,x+a*.88,0,z+b*.32,.11,.12,.11,'#735139',.014);return}
 gmOldTask(m,i,j,x,z,done);
};
const gmOldRoom=estateRoom;
estateRoom=function(dst,i,center,state,entities){
 gmOldRoom(dst,i,center,state,entities);
 const m=new Mesh();
 // Contact-sensitive decoration lives at the perimeter, never in walkways.
 if(i===2){
  for(let j=0;j<7;j++){let xx=-5.65+j*1.81;gmIvy(m,xx,4.84,.57,'z',j+24);if(j%2===0)bush(m,xx,4.55,.29,j+7,0)}
  for(let j=0;j<5;j++){let zz=-3.8+j*1.8;gmIvy(m,-5.82,zz,.60,'x',j+38)}
  for(let j=0;j<12;j++){const x=-4.8+gmR(j*19)*9.5,z=-4.15+gmR(j*25)*8.2;if(Math.abs(x)<1.4&&Math.abs(z)<1.3)continue;gmGrass(m,x,z,j+404,.8)}
 }else if(i===7){
  for(let j=0;j<7;j++)gmIvy(m,-5.78,-3.8+j*1.2,.60,'x',j+12);
 }else{
  // Thin carved molding and tidy floor skirting reinforce the architectural scale.
  for(let a of [-1,1]){m.box(a*5.86,.04,0,.07,.105,9.6,'#d0bda1');m.box(a*5.83,.16,0,.035,.035,9.6,'#b9a383')}
  for(let a of [-1,1])for(let j=0;j<5;j++){let xx=a*(1.55+j*.75);m.box(xx,.705,-4.86,.56,.045,.045,'#eadac0')}
 }
 translateInto(dst,m,center.x,center.z);
};
const gmOldGround=estateGround;
estateGround=function(m){
 gmOldGround(m);
 // Original lawn landscaping: stepping stones and clusters of blades, not a flat green plane.
 for(let j=0;j<40;j++){const x=-24+j*1.42,z=18.9+Math.sin(j*.31)*.36;gmBevel(m,x,-.36,z,1.25,.075,.86,'#c6c2ae',.03)}
 for(let j=0;j<245;j++){const x=6+(gmR(j*3+11)-.5)*59,z=-5+(gmR(j*7+88)-.5)*49;if(Math.abs(x-2)<20.8&&Math.abs(z+5)<20.8)continue;gmGrass(m,x,z,j+1900,.95,-.36)}
};
person=function(m,x,z,shirt='#607c76',hair='#514034',phase=0,moving=false,f=1){
 const skin='#e3b28d',pants='#465867',shoe='#4d443d',collar=colorMix(shirt,'#e2d9b9',.27);
 const cycle=phase*9.7,bob=moving?Math.abs(Math.sin(cycle))*.016:Math.sin(phase*2)*.004;
 // Articulated thighs, shins and arms, with subtle body sway.
 for(const side of [-1,1]){
  const swing=moving?Math.sin(cycle)*side:0,hip=[x+side*.11,.69+bob,z],knee=[x+side*.115,.39+Math.max(0,swing)*.055,z+swing*.11],ankle=[x+side*.12,.12+Math.max(0,-swing)*.095,z+swing*.19];
  gmTube(m,hip,knee,.095,pants,.077,12);gmTube(m,knee,ankle,.077,pants,.068,12);
  m.sphere(ankle[0],ankle[1]-.044,ankle[2]+.05,.11,shoe,.80,.52,1.35);
  gmBevel(m,ankle[0],ankle[1]-.093,ankle[2]+.035,.17,.032,.24,'#786b56',.012);
 }
 m.sphere(x,.70+bob,z,.235,pants,.93,.44,.65);
 m.sphere(x,.95+bob,z,.267,shirt,.87,1.21,.67);
 m.sphere(x,1.17+bob,z,.24,shirt,.99,.55,.74);
 m.cyl(x,1.225+bob,z,.091,.055,collar,.105,16);
 m.cyl(x,1.27+bob,z,.078,.090,skin,.084,14);
 for(const side of [-1,1]){
  const sw=moving?-Math.sin(cycle)*side:0;
  const reach=(f&&typeof f==='object'&&f.side===side)?f.reach:0;
  const shoulder=[x+side*.235,1.14+bob,z],elbow=[x+side*(.282-reach*.06),.96+bob+reach*.09,z+sw*.075+reach*.16],wrist=[x+side*(.278-reach*.15),.80+bob+reach*.28,z+sw*.20+reach*.35];
  gmTube(m,shoulder,elbow,.094,shirt,.074,10);gmTube(m,elbow,wrist,.062,skin,.046,10);m.sphere(...wrist,.061,skin,.82,1.14,.78);
 }
 m.sphere(x,1.445+bob,z,.208,skin,.91,1.13,.91);
 for(const a of [-1,1])m.sphere(x+a*.178,1.435+bob,z,.050,skin,.66,1,.75);
 m.sphere(x,1.568+bob,z-.033,.200,hair,1,.66,1);
 m.sphere(x-.10,1.62+bob,z+.015,.136,colorMix(hair,'#b78b5d',.10),1,.64,.94);
 m.sphere(x+.11,1.585+bob,z-.065,.129,hair,.83,.75,1);
 for(const a of [-1,1]){
   m.sphere(x+a*.062,1.475+bob,z+.169,.023,'#4f4033',.82,1.12,.42);
   m.sphere(x+a*.059,1.482+bob,z+.186,.006,'#f1e0cc',.8,1,.45);
   gmTube(m,[x+a*.038,1.514+bob,z+.172],[x+a*.088,1.520+bob,z+.156],.009,hair,.007,5);
 }
 m.sphere(x,1.426+bob,z+.18,.034,skin,.64,.81,1);m.box(x,1.379+bob,z+.171,.049,.013,.012,'#a36c59');
 // Pocket seam and collar brighten the garment at the actual game scale.
 gmBevel(m,x-.09,.99+bob,z+.139,.090,.083,.024,colorMix(shirt,'#f1dcb8',.13),.006);
};
function studioFountainWater(m,t){
 const x=-.5,z=9.48,base=.93,water='#a7d9d8',highlight='#d6edf0';
 for(let j=0;j<5;j++){const a=j*2*Math.PI/5,points=[];for(let k=0;k<=8;k++){let u=k/8,rr=.52*u;points.push([x+Math.cos(a)*rr,base+Math.sin(Math.PI*u)*.51-u*.44,z+Math.sin(a)*rr]);}
  for(let k=1;k<points.length;k++)gmTube(m,points[k-1],points[k],.008+(k%2)*.002,water,.007,5);
  const u=(t*.00048+j*.21)%1,rr=.52*u;m.sphere(x+Math.cos(a)*rr,base+Math.sin(Math.PI*u)*.51-u*.44,z+Math.sin(a)*rr,.022,highlight,.8,1.3,.8);
 }
 for(let j=0;j<3;j++){const r=.12+((t*.00018+j/3)%1)*.46;for(let k=0;k<26;k++){let a=k*2*Math.PI/26,b=(k+1)*2*Math.PI/26;const y=.487;m.quad([x+r*Math.cos(a),y,z+r*Math.sin(a)],[x+r*Math.cos(b),y,z+r*Math.sin(b)],[x+(r+.012)*Math.cos(b),y,z+(r+.012)*Math.sin(b)],[x+(r+.012)*Math.cos(a),y,z+(r+.012)*Math.sin(a)],j%2?water:highlight)}}
}

// Reuse articulated pose geometry; moving actors no longer rebuild every
// rounded body part from scratch on each frame. Bounded cache avoids growth.
const gmPoseCache=new Map(),gmBuildActor=person;
person=function(m,x,z,shirt='#607c76',hair='#514034',phase=0,moving=false,pose=null){
 const cycle=moving?9.7:2,steps=moving?32:18,period=Math.PI*2;
 const tick=Math.round(((phase*cycle%period+period)%period)/period*steps)%steps;
 const reach=pose&&typeof pose==='object'?Math.round(pose.reach*24)/24:0,side=pose&&typeof pose==='object'?pose.side:0;
 const key=[shirt,hair,moving?1:0,tick,reach,side].join('|');
 let packed=gmPoseCache.get(key);
 if(!packed){const a=new Mesh();gmBuildActor(a,0,0,shirt,hair,tick/steps*period/cycle,moving,side?{reach,side}:null);packed=new Float32Array(a.data);gmPoseCache.set(key,packed);if(gmPoseCache.size>110)gmPoseCache.delete(gmPoseCache.keys().next().value)}
 else{gmPoseCache.delete(key);gmPoseCache.set(key,packed)}
 for(let i=0;i<packed.length;i+=6)m.data.push(x+packed[i],packed[i+1],z+packed[i+2],packed[i+3],packed[i+4],packed[i+5]);
};
