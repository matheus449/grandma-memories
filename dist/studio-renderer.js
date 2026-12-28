'use strict';
/* Adapter: keeps the simulation's geometry, collision space, camera coordinates
   and all minigame interfaces unchanged, but uses Three.js / WebGL2 for rendering. */
const LegacyRenderer = Renderer;
LegacyRenderer.prototype.disposeBuffer=function(buffer){if(buffer?.b)this.gl.deleteBuffer(buffer.b)};
let studioQuality='auto';
try{const q=localStorage.getItem('gm-studio-quality');if(['auto','high','low'].includes(q))studioQuality=q}catch{}
const studioTouch=()=>innerWidth<800||matchMedia('(pointer:coarse)').matches;
const studioLow=()=>studioQuality==='low'||(studioQuality==='auto'&&studioTouch());
const studioLinear=new Float32Array(4097);
for(let i=0;i<=4096;i++){const v=i/4096;studioLinear[i]=v<=.04045?v/12.92:((v+.055)/1.055)**2.4}
function studioColor(v){return studioLinear[Math.round(Math.min(1,Math.max(0,v))*4096)]}
class StudioRenderer {
 constructor(canvas){
  const T=window.GMThree;this.T=T;this.canvas=canvas;
  const context=canvas.getContext('webgl2',{alpha:false,antialias:!studioLow(),preserveDrawingBuffer:canvas.id!=='world'});
  if(!context)throw Error('WebGL2 indisponível');
  this.gl=context;this.web=new T.WebGLRenderer({canvas,context,antialias:true,alpha:false,powerPreference:'high-performance'});
  this.web.outputColorSpace=T.SRGBColorSpace;this.web.toneMapping=T.ACESFilmicToneMapping;this.web.toneMappingExposure=1.12;
  this.web.shadowMap.enabled=true;this.web.shadowMap.type=T.PCFSoftShadowMap;this.web.shadowMap.autoUpdate=false;
  this.scene=new T.Scene();this.camera=new T.OrthographicCamera(-10,10,10,-10,.1,180);
  this.group=new T.Group();this.scene.add(this.group);
  this.sky=new T.HemisphereLight(0xfff8e8,0xa19b82,2.05);this.scene.add(this.sky);
  this.sun=new T.DirectionalLight(0xfff0d6,2.4);this.sun.position.set(-15,34,18);this.sun.target.position.set(5,0,-5);this.scene.add(this.sun,this.sun.target);
  this.sun.shadow.camera.left=-34;this.sun.shadow.camera.right=34;this.sun.shadow.camera.top=30;this.sun.shadow.camera.bottom=-30;
  this.sun.shadow.camera.near=.5;this.sun.shadow.camera.far=100;this.sun.shadow.mapSize.set(studioLow()?2048:4096,studioLow()?2048:4096);this.sun.shadow.normalBias=.025;this.sun.shadow.bias=-.0002;this.sun.shadow.radius=3;
  this.fill=new T.DirectionalLight(0xe2edff,.35);this.fill.position.set(14,18,-15);this.scene.add(this.fill);
  this.lamps=[new T.PointLight(0xffd6a0,0,9,1.55),new T.PointLight(0xffd6a0,0,9,1.55)];this.scene.add(...this.lamps);
  this.material=new T.MeshStandardMaterial({vertexColors:true,roughness:.87,metalness:.025,side:T.DoubleSide});
  // World-space noise preserves material detail as the camera moves. Smooth
  // multiscale grain, linear color, light and shadow are computed on the GPU.
  this.material.onBeforeCompile=shader=>{
   shader.uniforms.gmDetail={value:studioLow()?0:1};this.detailUniform=shader.uniforms.gmDetail;
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 gmLocalPosition;')
    .replace('#include <begin_vertex>','#include <begin_vertex>\ngmLocalPosition=position;');
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 gmLocalPosition;
 uniform float gmDetail;
 float gmHash(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float gmNoise(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(gmHash(i),gmHash(i+vec3(1,0,0)),f.x),mix(gmHash(i+vec3(0,1,0)),gmHash(i+vec3(1,1,0)),f.x),f.y),mix(mix(gmHash(i+vec3(0,0,1)),gmHash(i+vec3(1,0,1)),f.x),mix(gmHash(i+vec3(0,1,1)),gmHash(i+vec3(1,1,1)),f.x),f.y),f.z);}
 `).replace('#include <color_fragment>',`#include <color_fragment>
 vec3 pos=gmLocalPosition;
 float broad=gmNoise(pos*7.0)-.5;
 float detail=0.;float grain=0.;if(gmDetail>.5){detail=gmNoise(pos*62.0)-.5;grain=gmNoise(pos*vec3(42.,8.,4.))-.5;}
 float warm=smoothstep(.015,.14,diffuseColor.r-diffuseColor.b);
 diffuseColor.rgb*=1.0+broad*.09+detail*.038+warm*grain*.045;
 `);
  };
  this.glowMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide,emissive:0xffd0a0,emissiveIntensity:0});
  this.dynamicMesh=new T.Mesh(new T.BufferGeometry(),this.material);this.dynamicMesh.castShadow=false;this.dynamicMesh.receiveShadow=true;this.dynamicMesh.frustumCulled=false;
  this.dynamicCap=0;this.dynamicMesh.geometry.setDrawRange(0,0);
  // Soft contact oval supplements the static shadow map for the moving avatar.
  const c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d'),g=ctx.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(65,49,37,.40)');g.addColorStop(.55,'rgba(65,49,37,.20)');g.addColorStop(1,'rgba(65,49,37,0)');ctx.fillStyle=g;ctx.fillRect(0,0,64,64);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;this.contact=new T.Mesh(new T.PlaneGeometry(1.18,.76),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:.82,polygonOffset:true,polygonOffsetFactor:-1}));this.contact.rotation.x=-Math.PI/2;this.contact.position.y=.087;this.contact.renderOrder=2;
  this.cx=0;this.cy=0;this.cz=0;this.range=8;this.bg=[.66,.70,.55];this.perspective=false;this.isometric=false;this.yaw=.785;this.pitch=.65;this.distance=4.8;this.fov=56;this.shadowReady=false;this.lightTint=[1,1,1];this.nightLights=0;
  this.world=canvas.id==='world';this.pendingShadow=true;this.quality='';this.mode='Three.js WebGL2';
 }
 getGeometry(mesh,dynamic=false){
  const T=this.T,n=mesh.data.length/6;
  if(!dynamic)return this.staticGeometry(mesh);

  const geo=this.dynamicMesh.geometry;
  if(n>this.dynamicCap||!geo.getAttribute('position')){
   this.dynamicCap=Math.max(256,Math.ceil(n*1.35));const capacity=this.dynamicCap*3;
   const newGeo=new T.BufferGeometry();for(const attr of ['position','color','normal'])newGeo.setAttribute(attr,new T.BufferAttribute(new Float32Array(capacity),3).setUsage(T.DynamicDrawUsage));
   geo.dispose();this.dynamicMesh.geometry=newGeo;
  }
  const d=this.dynamicMesh.geometry,pa=d.getAttribute('position'),ca=d.getAttribute('color'),na=d.getAttribute('normal');
  this.populate(mesh.data,pa.array,ca.array,n);
  // Normals only for the active vertices, not the spare capacity.
  const p=pa.array,N=na.array;
  for(let k=0;k<n*3;k+=9){let ax=p[k+3]-p[k],ay=p[k+4]-p[k+1],az=p[k+5]-p[k+2],bx=p[k+6]-p[k],by=p[k+7]-p[k+1],bz=p[k+8]-p[k+2],x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx,l=Math.hypot(x,y,z)||1;for(let j=0;j<9;j+=3){N[k+j]=x/l;N[k+j+1]=y/l;N[k+j+2]=z/l}}
  for(const a of [pa,ca,na]){a.clearUpdateRanges();a.addUpdateRange(0,n*3);a.needsUpdate=true}
  d.setDrawRange(0,n);return d;
 }
 // Weld vertices that share material and compatible surface directions.
 // Rounded furniture gains continuous normals while sharp trim stays crisp.
 staticGeometry(mesh){
  const T=this.T,data=mesh.data,positions=[],colors=[],normals=[],indices=[],groups=new Map(),cosLimit=.68;
  for(let k=0;k<data.length;k+=18){
   const ax=data[k+6]-data[k],ay=data[k+7]-data[k+1],az=data[k+8]-data[k+2],bx=data[k+12]-data[k],by=data[k+13]-data[k+1],bz=data[k+14]-data[k+2];
   let nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=Math.hypot(nx,ny,nz);if(l<1e-10)continue;nx/=l;ny/=l;nz/=l;
   for(let j=k;j<k+18;j+=6){
    const key=[Math.round(data[j]*10000),Math.round(data[j+1]*10000),Math.round(data[j+2]*10000),Math.round(data[j+3]*255),Math.round(data[j+4]*255),Math.round(data[j+5]*255)].join(',');
    let group=groups.get(key),idx=-1;
    if(group){for(const i of group){const q=i*3,mag=Math.hypot(normals[q],normals[q+1],normals[q+2]);if(mag&&(normals[q]*nx+normals[q+1]*ny+normals[q+2]*nz)/mag>=cosLimit){idx=i;break}}}
    else{group=[];groups.set(key,group)}
    if(idx<0){idx=positions.length/3;group.push(idx);positions.push(data[j],data[j+1],data[j+2]);colors.push(studioColor(data[j+3]),studioColor(data[j+4]),studioColor(data[j+5]));normals.push(nx,ny,nz)}
    else{const q=idx*3;normals[q]+=nx;normals[q+1]+=ny;normals[q+2]+=nz}
    indices.push(idx);
   }
  }
  for(let i=0;i<normals.length;i+=3){const l=Math.hypot(normals[i],normals[i+1],normals[i+2])||1;normals[i]/=l;normals[i+1]/=l;normals[i+2]/=l}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));geo.setIndex(indices);geo.computeBoundingSphere();return geo;
 }
 releasePreview(){if(this.world)return;this.dynamicMesh.geometry.dispose();this.material.dispose();this.glowMaterial.dispose();this.contact.geometry.dispose();this.contact.material.map.dispose();this.contact.material.dispose();this.web.dispose()}
 populate(data,p,c,n){for(let k=0,j=0;k<n*6;k+=6,j+=3){p[j]=data[k];p[j+1]=data[k+1];p[j+2]=data[k+2];c[j]=studioColor(data[k+3]);c[j+1]=studioColor(data[k+4]);c[j+2]=studioColor(data[k+5])}}
 buffer(mesh){const geo=this.getGeometry(mesh),o=new this.T.Mesh(geo,this.material);o.castShadow=true;o.receiveShadow=true;return {b:geo,count:mesh.data.length/6,o}}
 disposeBuffer(b){if(!b)return;b.o?.removeFromParent();b.b?.dispose()}
 bakeShadows(buffers,base){this.shadowReady=true;this.pendingShadow=true}
 resize(){
  const low=studioLow(),dpr=Math.min(devicePixelRatio||1,low?1.2:1.65),w=Math.max(1,Math.round(this.canvas.clientWidth||this.canvas.width||1)),h=Math.max(1,Math.round(this.canvas.clientHeight||this.canvas.height||1));
  if(this.w!==w||this.h!==h||this.dpr!==dpr){this.web.setPixelRatio(dpr);this.web.setSize(w,h,false);this.w=w;this.h=h;this.dpr=dpr;}
  const q=low?'low':'high';if(this.detailUniform)this.detailUniform.value=low?0:1;if(this.quality!==q){this.quality=q;const size=low?2048:4096;if(this.sun.shadow.mapSize.x!==size){this.sun.shadow.map?.dispose();this.sun.shadow.map=null;this.sun.shadow.mapSize.set(size,size)}this.pendingShadow=true}
  this.sy=1/this.range;this.sx=this.sy*h/w;
 }
 begin(){
  const T=this.T;this.resize();this.group.clear();
  const r=this.range,a=this.w/this.h,c=this.camera;c.left=-r*a;c.right=r*a;c.top=r;c.bottom=-r;c.near=.1;c.far=180;
  const v=this.isometric?this.forward:[0,-.586,-.81];c.position.set(this.cx-v[0]*60,this.cy-v[1]*60,this.cz-v[2]*60);c.up.set(0,1,0);c.lookAt(this.cx,this.cy,this.cz);c.updateProjectionMatrix();
  const t=this.lightTint||[1,1,1],night=this.nightLights||0;
  this.scene.background=new T.Color().setRGB(...this.bg,T.SRGBColorSpace);
  this.sun.intensity=(2.05-1.80*night)*Math.max(.45,(t[0]+t[1]+t[2])/3);
  this.sun.color.setRGB(Math.min(1,t[0]),Math.min(1,t[1]*.93),Math.min(1,t[2]*.79),T.SRGBColorSpace);
  this.sky.intensity=1.32-night*.72;this.sky.color.setRGB(.83+night*.05,.86+night*.01,1,T.SRGBColorSpace);this.sky.groundColor.set('#b7a78d');
  this.fill.intensity=.32-night*.17;this.sun.castShadow=!!this.shadowReady;
  const room=this.world&&typeof roomIndex!=='undefined'&&typeof estateLayout!=='undefined'?estateLayout[roomIndex]:null;
  const setting=this.houseSwitches?.[typeof roomIndex!=='undefined'?roomIndex:0],power=setting>=0?setting:night;
  for(let i=0;i<2;i++){const l=this.lamps[i],d=i?1:-1,out=typeof roomIndex!=='undefined'&&(roomIndex===2||roomIndex===7);l.position.set((room?.x||0)+d*(out?4.9:5.25),out?1.26:1.66,(room?.z||0)+d*(out?3.65:1.8));l.intensity=room?power*(out?7:10):0;}
  this.glowMaterial.emissiveIntensity=night*.7;
 }
 draw(buffer){if(!buffer?.o)return;buffer.o.material=this.material;this.group.add(buffer.o);if(!this.world)this.render()}
 drawGlow(buffer){if(!buffer?.o)return;buffer.o.material=this.glowMaterial;buffer.o.castShadow=false;this.group.add(buffer.o)}
 drawDynamic(mesh){this.getGeometry(mesh,true);this.group.add(this.dynamicMesh);if(this.world&&typeof activeScreen!=='undefined'&&activeScreen==='world'){this.contact.position.set(player.x,.09,player.z);this.group.add(this.contact)}this.render()}
 render(){if(this.pendingShadow&&this.shadowReady){this.web.shadowMap.needsUpdate=true;this.pendingShadow=false}this.web.render(this.scene,this.camera)}
}
StudioRenderer.prototype.follow=LegacyRenderer.prototype.follow;
StudioRenderer.prototype.project=LegacyRenderer.prototype.project;
StudioRenderer.prototype.ground=LegacyRenderer.prototype.ground;
if(window.GMThree){
 let supported=false;try{const c=document.createElement('canvas'),g=c.getContext('webgl2');supported=!!g;g?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
 if(supported)Renderer=StudioRenderer;
}
/* CPU-only renderer for browsers where WebGL is disabled. Geometry and camera
   stay 3D and interactive; the cached painter is deliberately economical.
   The accelerated Three.js renderer remains the recommended path. */
let studioBufferId=0;
class CanvasStudioRenderer{
 constructor(canvas){
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});if(!this.ctx)throw Error('Canvas indisponível');this.world=canvas.id==='world';
  this.cx=0;this.cy=0;this.cz=0;this.range=8;this.bg=[.66,.70,.55];this.perspective=false;this.isometric=false;this.yaw=.785;this.pitch=.65;this.distance=4.8;this.fov=56;this.shadowReady=false;this.lightTint=[1,1,1];this.nightLights=0;
  this.cache=document.createElement('canvas');this.cacheCtx=this.cache.getContext('2d',{alpha:false});this.mode='Canvas compatibilidade';this.lastCache=null;
  this.gl={RGBA:0x1908,UNSIGNED_BYTE:0x1401,readPixels:(x,y,w,h,format,type,out)=>{let d=this.ctx.getImageData(x,y,w,h).data;for(let j=0;j<h;j++)out.set(d.subarray((h-j-1)*w*4,(h-j)*w*4),j*w*4)}};
 }
 buffer(mesh){const d=new Float32Array(mesh.data);let min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let k=0;k<d.length;k+=6)for(let j=0;j<3;j++){min[j]=Math.min(min[j],d[k+j]);max[j]=Math.max(max[j],d[k+j])}return {b:d,count:d.length/6,id:++studioBufferId,min,max}}
 disposeBuffer(b){if(b)this.lastCache=null}
 bakeShadows(){this.lastCache=null;this.shadowReady=true}
 resize(){const w=Math.max(1,Math.round(this.canvas.clientWidth||this.canvas.width||1)),h=Math.max(1,Math.round(this.canvas.clientHeight||this.canvas.height||1));if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;this.lastCache=null}this.w=w;this.h=h;this.sy=1/this.range;this.sx=this.sy*h/w;this.rvec=this.isometric?this.right:[1,0,0];this.uvec=this.isometric?this.up:[0,.81,-.586];this.fvec=this.isometric?this.forward:[0,-.586,-.81];this.scalePx=h/(2*this.range)}
 begin(){this.resize();this.list=[]}
 draw(b){if(!b?.b)return;this.list.push(b);if(!this.world)this.render()}
 drawGlow(b){if(b?.b){b.glow=true;this.list.push(b)}}
 drawDynamic(m){this.render(m?.data)}
 projection(x,y,z,cx=this.cx,cy=this.cy,cz=this.cz){const dx=x-cx,dy=y-cy,dz=z-cz,s=this.scalePx;return [(dx*this.rvec[0]+dy*this.rvec[1]+dz*this.rvec[2])*s,-(dx*this.uvec[0]+dy*this.uvec[1]+dz*this.uvec[2])*s,dx*this.fvec[0]+dy*this.fvec[1]+dz*this.fvec[2]]}
 compile(buffers,cx,cy,cz,W,H){
  const width=W/2,height=H/2,tri=[],r=this.rvec,u=this.uvec,f=this.fvec,s=this.scalePx,t=this.lightTint||[1,1,1],light=[-.42,.80,.40],night=this.nightLights||0;
  for(const b of buffers){
   if(b.min&&Number.isFinite(b.min[0])){const corner=[];for(let x of [b.min[0],b.max[0]])for(let y of [b.min[1],b.max[1]])for(let z of [b.min[2],b.max[2]])corner.push(this.projection(x,y,z,cx,cy,cz));if(corner.every(p=>p[0]<-width-1)||corner.every(p=>p[0]>width+1)||corner.every(p=>p[1]<-height-1)||corner.every(p=>p[1]>height+1))continue}
   const d=b.b;for(let k=0;k<d.length;k+=18){
    const ax=d[k]-cx,ay=d[k+1]-cy,az=d[k+2]-cz,bx=d[k+6]-cx,by=d[k+7]-cy,bz=d[k+8]-cz,dx=d[k+12]-cx,dy=d[k+13]-cy,dz=d[k+14]-cz;
    let x1=(ax*r[0]+ay*r[1]+az*r[2])*s+width,x2=(bx*r[0]+by*r[1]+bz*r[2])*s+width,x3=(dx*r[0]+dy*r[1]+dz*r[2])*s+width;
    if(Math.max(x1,x2,x3)<-.5||Math.min(x1,x2,x3)>W+.5)continue;
    let y1=height-(ax*u[0]+ay*u[1]+az*u[2])*s,y2=height-(bx*u[0]+by*u[1]+bz*u[2])*s,y3=height-(dx*u[0]+dy*u[1]+dz*u[2])*s;
    if(Math.max(y1,y2,y3)<-.5||Math.min(y1,y2,y3)>H+.5)continue;
    const area=Math.abs((x2-x1)*(y3-y1)-(x3-x1)*(y2-y1));if(area<.17)continue;
    const ux=bx-ax,uy=by-ay,uz=bz-az,vx=dx-ax,vy=dy-ay,vz=dz-az,Nx=uy*vz-uz*vy,Ny=uz*vx-ux*vz,Nz=ux*vy-uy*vx,L=Math.hypot(Nx,Ny,Nz)||1;
    const front=Nx*f[0]+Ny*f[1]+Nz*f[2]<0?1:-1;const shade=.77+.26*Math.max(0,front*(Nx*light[0]+Ny*light[1]+Nz*light[2])/L);
    let gain=0,emission=0;
    if(this.world&&typeof estateLayout!=='undefined'&&(night>.025||this.houseSwitches?.some(v=>v>0))){
     const X=(d[k]+d[k+6]+d[k+12])/3,Z=(d[k+2]+d[k+8]+d[k+14])/3,Y=(d[k+1]+d[k+7]+d[k+13])/3;
     const i=estateLayout.findIndex(c=>Math.abs(X-c.x)<6.03&&Math.abs(Z-c.z)<5.03);
     if(i>=0){const c=estateLayout[i],out=i===2||i===7,setting=this.houseSwitches?.[i],power=setting>=0?setting:night;
      const lx=out?4.9:5.25,lz=out?3.65:1.8,ly=out?1.26:1.66;
      for(const sign of [-1,1]){const ds=(X-c.x-sign*lx)**2+(Z-c.z-sign*lz)**2+(Y-ly)**2;gain+=power*(out?.88:1.04)*Math.max(0,1-ds/24)**2/(1+ds*.39)}
      if(b.glow)emission=power*.82;
     }
    }
    const channel=(v,tint,boost,emit)=>Math.round(Math.min(1,v*shade*(tint+gain*boost)*(1-emission)+emit*emission)*255);
    const rr=channel(d[k+3],t[0],1,1),gg=channel(d[k+4],t[1],.81,.82),bb=channel(d[k+5],t[2],.51,.50);
    const depth=((ax+bx+dx)*f[0]+(ay+by+dy)*f[1]+(az+bz+dz)*f[2])/3;
    const d1=ax*f[0]+ay*f[1]+az*f[2],d2=bx*f[0]+by*f[1]+bz*f[2],d3=dx*f[0]+dy*f[1]+dz*f[2];
    tri.push([depth,x1,y1,x2,y2,x3,y3,(rr<<16)|(gg<<8)|bb,d1,d2,d3]);
   }
  }
  return tri;
 }
 paint(ctx,tri,depthFrom=null,offsetX=0,offsetY=0){
  let W=ctx.canvas.width,H=ctx.canvas.height,X=0,Y=0;
  if(depthFrom&&tri.length){let minX=W,minY=H,maxX=0,maxY=0;for(const a of tri){minX=Math.min(minX,a[1],a[3],a[5]);minY=Math.min(minY,a[2],a[4],a[6]);maxX=Math.max(maxX,a[1],a[3],a[5]);maxY=Math.max(maxY,a[2],a[4],a[6])}X=Math.max(0,Math.floor(minX));Y=Math.max(0,Math.floor(minY));W=Math.min(W,Math.ceil(maxX)+1)-X;H=Math.min(H,Math.ceil(maxY)+1)-Y;if(W<=0||H<=0)return null;offsetX+=X;offsetY+=Y}
  // Software depth rasterizer: exact triangle occlusion, including large
  // foundations and close overlapping furniture. Static scene is cached.
  const image=ctx.getImageData(X,Y,W,H),pixels=new Uint32Array(image.data.buffer),depth=new Float32Array(W*H);depth.fill(Infinity);
  if(depthFrom){const {depth:prev,w,h}=depthFrom;for(let y=0;y<H;y++){const py=y+offsetY;if(py>=0&&py<h){const x0=Math.max(0,-offsetX),x1=Math.min(W,w-offsetX);if(x1>x0)depth.set(prev.subarray(py*w+x0+offsetX,py*w+x1+offsetX),y*W+x0)}}}
  for(const a of tri){
   const x1=a[1]-X,y1=a[2]-Y,x2=a[3]-X,y2=a[4]-Y,x3=a[5]-X,y3=a[6]-Y,p=a[8],q=a[9],r=a[10];
   const xa=Math.max(0,Math.floor(Math.min(x1,x2,x3))),xb=Math.min(W-1,Math.ceil(Math.max(x1,x2,x3))),ya=Math.max(0,Math.floor(Math.min(y1,y2,y3))),yb=Math.min(H-1,Math.ceil(Math.max(y1,y2,y3)));
   const denom=(y2-y3)*(x1-x3)+(x3-x2)*(y1-y3);if(Math.abs(denom)<1e-8||xa>xb||ya>yb)continue;
   const wa=(y2-y3)/denom,wb=(x3-x2)/denom,va=(y3-y1)/denom,vb=(x1-x3)/denom;
   const packed=(0xff000000|((a[7]&255)<<16)|(a[7]&0xff00)|((a[7]>>16)&255))>>>0;
   for(let y=ya;y<=yb;y++){
    let u=wa*(xa+.5-x3)+wb*(y+.5-y3),v=va*(xa+.5-x3)+vb*(y+.5-y3),idx=y*W+xa;
    for(let x=xa;x<=xb;x++,idx++,u+=wa,v+=va){if(u<-.0001||v<-.0001||u+v>1.0001)continue;const z=u*p+v*q+(1-u-v)*r;if(z<depth[idx]){depth[idx]=z;pixels[idx]=packed}}
   }
  }
  ctx.putImageData(image,X,Y);return {depth,w:W,h:H};
 }
 background(ctx,W,H){ctx.fillStyle='rgb('+this.bg.map(v=>Math.round(Math.min(1,v)*255)).join(',')+')';ctx.fillRect(0,0,W,H)}
 render(dynamic){
  const pad=this.world?180:0,ctx=this.ctx,W=this.w,H=this.h,c=this.lastCache;
  const signature=this.list.map(b=>b.id).join(',')+'|'+[this.range.toFixed(3),this.yaw.toFixed(3),this.pitch.toFixed(3),...this.bg.map(v=>v.toFixed(2)),...this.lightTint.map(v=>v.toFixed(2)),(this.nightLights||0).toFixed(2),...(this.houseSwitches||[]),W,H].join('/');
  const shift=c?this.projection(c.cx,c.cy,c.cz,this.cx,this.cy,this.cz):[0,0,0];
  if(!c||signature!==c.signature||Math.abs(shift[0])>pad*.76||Math.abs(shift[1])>pad*.76||!this.world){
   this.cache.width=W+pad*2;this.cache.height=H+pad*2;
   this.background(this.cacheCtx,this.cache.width,this.cache.height);
   const raster=this.paint(this.cacheCtx,this.compile(this.list,this.cx,this.cy,this.cz,this.cache.width,this.cache.height));
   this.lastCache={signature,cx:this.cx,cy:this.cy,cz:this.cz,raster};this.background(ctx,W,H);ctx.drawImage(this.cache,-pad,-pad);
  }else{this.background(ctx,W,H);ctx.drawImage(this.cache,-pad+shift[0],-pad+shift[1])}
  if(dynamic?.length){if(this.world&&typeof activeScreen!=='undefined'&&activeScreen==='world'){const p=this.projection(player.x,.08,player.z);ctx.fillStyle='rgba(46,39,29,.20)';ctx.beginPath();ctx.ellipse(W/2+p[0],H/2+p[1],this.scalePx*.4,this.scalePx*.16,0,0,Math.PI*2);ctx.fill()}const dtris=this.compile([{b:dynamic}],this.cx,this.cy,this.cz,W,H);const cache=this.lastCache,delta=this.projection(cache.cx,cache.cy,cache.cz,this.cx,this.cy,this.cz);for(const a of dtris){a[8]-=delta[2];a[9]-=delta[2];a[10]-=delta[2]}this.paint(ctx,dtris,cache.raster,Math.round(pad-delta[0]),Math.round(pad-delta[1]))}
 }
}
CanvasStudioRenderer.prototype.follow=LegacyRenderer.prototype.follow;
CanvasStudioRenderer.prototype.project=LegacyRenderer.prototype.project;
CanvasStudioRenderer.prototype.ground=LegacyRenderer.prototype.ground;
if(Renderer===LegacyRenderer){
 let supported=false;try{let c=document.createElement('canvas'),g=c.getContext('webgl');supported=!!g;g?.getExtension('WEBGL_lose_context')?.loseContext()}catch{}
 if(!supported)Renderer=CanvasStudioRenderer;
}
