'use strict';
/* A compact WebGL renderer, with actual solid 3D geometry and depth testing. */
const palette={wood:'#9a6748',dark:'#594334',light:'#d8b68a',cream:'#f4e5ca',green:'#7c9874',rose:'#bc8b7e',blue:'#829ba2',gold:'#d5ac56',metal:'#8d9290',white:'#faf1df'};
function rgb(c){return [parseInt(c.slice(1,3),16)/255,parseInt(c.slice(3,5),16)/255,parseInt(c.slice(5,7),16)/255]}
const shade=(c,k)=>rgb(c).map(v=>Math.min(1,v*k));
class Mesh{
 constructor(){this.data=[]}
 tri(a,b,c,color,light=1){let v=Array.isArray(color)?color:shade(color,light);for(let p of [a,b,c])this.data.push(...p,...v)}
 quad(a,b,c,d,col,k){this.tri(a,b,c,col,k);this.tri(a,c,d,col,k)}
 box(x,y,z,w,h,d,col,angle=0){let C=Math.cos(angle),S=Math.sin(angle);let p=(a,b,c)=>[x+a*C+c*S,y+b,z-a*S+c*C];let [a,b,c,e,f,g,i,j]=[p(-w/2,0,-d/2),p(w/2,0,-d/2),p(w/2,0,d/2),p(-w/2,0,d/2),p(-w/2,h,-d/2),p(w/2,h,-d/2),p(w/2,h,d/2),p(-w/2,h,d/2)];this.quad(f,g,i,j,col,1.12);this.quad(e,c,i,j,col,.86);this.quad(b,c,i,g,col,.74);this.quad(a,e,j,f,col,.92);this.quad(a,b,g,f,col,.8);this.quad(a,b,c,e,col,.64)}
 cyl(x,y,z,r,h,col,r2=r,n=12){for(let j=0;j<n;j++){let a=j*2*Math.PI/n,b=(j+1)*2*Math.PI/n;let A=[x+r*Math.cos(a),y,z+r*Math.sin(a)],B=[x+r*Math.cos(b),y,z+r*Math.sin(b)],C=[x+r2*Math.cos(b),y+h,z+r2*Math.sin(b)],D=[x+r2*Math.cos(a),y+h,z+r2*Math.sin(a)];this.quad(A,B,C,D,col,.82+.15*Math.cos(a-1));this.tri([x,y+h,z],D,C,col,1.09);this.tri([x,y,z],A,B,col,.72)}}
 sphere(x,y,z,r,col,sx=1,sy=1,sz=1){const n=14,m=9;let p=(a,b)=>[x+r*sx*Math.sin(a)*Math.cos(b),y+r*sy*Math.cos(a),z+r*sz*Math.sin(a)*Math.sin(b)];for(let i=0;i<m;i++)for(let j=0;j<n;j++){let a=i*Math.PI/m,b=(i+1)*Math.PI/m,c=j*2*Math.PI/n,d=(j+1)*2*Math.PI/n;let k=.78+.23*Math.cos(a)+.10*Math.cos(c-1);this.quad(p(a,c),p(b,c),p(b,d),p(a,d),col,k)}}
 disc(x,y,z,r,col,sy=1){this.cyl(x,y,z,r,.012,col,r,24)}
}
class Renderer{
 constructor(canvas){
 this.canvas=canvas;const gl=canvas.getContext('webgl',{alpha:false,antialias:true,preserveDrawingBuffer:false});if(!gl)throw Error('WebGL unavailable');this.gl=gl;
 const shader=(type,source)=>{let s=gl.createShader(type);gl.shaderSource(s,source);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 const program=(vs,fs)=>{let p=gl.createProgram();gl.attachShader(p,shader(gl.VERTEX_SHADER,vs));gl.attachShader(p,shader(gl.FRAGMENT_SHADER,fs));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p};
 this.program=program(`attribute vec3 pos;attribute vec3 color;varying vec3 c;varying vec3 world;uniform vec3 cam;uniform vec2 scale;uniform float mode;uniform vec3 right;uniform vec3 up;uniform vec3 forward;void main(){vec3 p=pos-cam;world=pos;c=color;if(mode>0.5){float vx=dot(p,right),vy=dot(p,up),d=dot(p,forward);if(mode>1.5)gl_Position=vec4(vx*scale.x,vy*scale.y,d/100.,1.);else gl_Position=vec4(vx*scale.x,vy*scale.y,d*1.002003-.2002003,d);}else{float vy=p.y*.81-p.z*.586;float dep=p.y*.586+p.z*.81;gl_Position=vec4(p.x*scale.x,vy*scale.y,-dep/100.,1.);}}`,
 `precision mediump float;varying vec3 c;varying vec3 world;uniform sampler2D shadowTex;uniform float shadows;uniform vec3 lightCenter;uniform vec3 lightTint;uniform float nightLights;uniform vec3 switchA;uniform vec3 switchB;uniform vec3 switchC;uniform float emission;float rand(vec3 p){return fract(sin(dot(p,vec3(17.13,83.17,41.23)))*4375.19);}void main(){vec3 p=world-lightCenter;vec2 uv=vec2(dot(p,vec3(.76,0.,.65)),dot(p,vec3(.50,.65,-.57)))*.019+.5;float depth=dot(p,vec3(.41,-.76,-.48))*.011+.5;float sh=0.;if(shadows>.5 && uv.x>.005 && uv.x<.995 && uv.y>.005 && uv.y<.995){for(int x=-1;x<=1;x++){for(int y=-1;y<=1;y++){vec2 off=vec2(float(x),float(y))*.002;vec4 v=texture2D(shadowTex,uv+off);float sd=v.r+v.g/255.;sh+=step(sd+.0027,depth);}}sh/=9.;}
 float fine=rand(floor(world*vec3(135.,120.,135.)));float medium=rand(floor(world*vec3(24.,18.,24.)));float grain=0.92+fine*.08+medium*.05;vec3 lit=c*grain;lit*=1.-sh*.30;lit+=vec3(.025,.020,.008)*(1.-sh);vec3 result=lit*lightTint;
 // Warm, local falloff around the actual 3D lamps. Room boundaries
 // contain each pool of light, while the garden keeps cool moonlight.
 {
  vec2 center=floor(world.xz/vec2(12.,10.)+.5)*vec2(12.,10.);
  vec2 q=world.xz-center;
  bool garden=center.x==0. && center.y==10.;
  bool pool=center.x==12. && center.y==-20.;
  bool inside=(center.x==0. && (center.y==0.||center.y==-10.||center.y==-20.)) ||
   (abs(center.x)==12. && center.y==-10.) || (center.x==-12. && center.y==-20.) ||
   (center.x==24. && center.y==-20.);
  if(inside||garden||pool){
   bool outside=garden||pool;
   float setting=-1.;
   if(center.x==0.&&center.y==0.)setting=switchA.x;
   if(center.x==12.&&center.y==-10.)setting=switchA.y;
   if(garden)setting=switchA.z;
   if(center.x==-12.&&center.y==-10.)setting=switchB.x;
   if(center.x==24.&&center.y==-20.)setting=switchB.y;
   if(center.x==0.&&center.y==-20.)setting=switchB.z;
   if(center.x==-12.&&center.y==-20.)setting=switchC.x;
   if(pool)setting=switchC.y;
   if(center.x==0.&&center.y==-10.)setting=switchC.z;
   float lamps=setting<-.5?nightLights:setting;
   float x=outside?4.9:5.25;
   float z=outside?3.65:1.8;
   vec3 a=vec3(q.x+x,world.y-(outside?1.25:1.62),q.y+z);
   vec3 b=vec3(q.x-x,world.y-(outside?1.25:1.62),q.y-z);
   float radius=outside?4.3:6.5;
   float d1=length(a),d2=length(b);
   float localLight=pow(max(0.,1.-d1/radius),1.6)+pow(max(0.,1.-d2/radius),1.6);
   float ambient=inside?.18:0.;
   float strength=clamp(lamps*(ambient+localLight*(outside?.60:.72)),0.,.73);
   result=lit*mix(lightTint,vec3(.91,.84,.71),strength);

  }
 }
 if(emission>.001){vec2 cc=floor(world.xz/vec2(12.,10.)+.5)*vec2(12.,10.);float q=-1.;if(cc.x==0.&&cc.y==0.)q=switchA.x;if(cc.x==12.&&cc.y==-10.)q=switchA.y;if(cc.x==0.&&cc.y==10.)q=switchA.z;if(cc.x==-12.&&cc.y==-10.)q=switchB.x;if(cc.x==24.&&cc.y==-20.)q=switchB.y;if(cc.x==0.&&cc.y==-20.)q=switchB.z;if(cc.x==-12.&&cc.y==-20.)q=switchC.x;if(cc.x==12.&&cc.y==-20.)q=switchC.y;if(cc.x==0.&&cc.y==-10.)q=switchC.z;result=mix(result,mix(c,vec3(.98,.91,.75),.58),q<-.5?nightLights:q);}
 gl_FragColor=vec4(clamp(result,0.,1.),1.);}`);
 this.pos=gl.getAttribLocation(this.program,'pos');this.color=gl.getAttribLocation(this.program,'color');let U=n=>gl.getUniformLocation(this.program,n);
 this.cam=U('cam');this.scale=U('scale');this.mode=U('mode');this.rightU=U('right');this.upU=U('up');this.forwardU=U('forward');this.lightCenterU=U('lightCenter');this.lightTintU=U('lightTint');this.lightTint=[1,1,1];this.nightLightsU=U('nightLights');this.switchA=U('switchA');this.switchB=U('switchB');this.switchC=U('switchC');this.emissionU=U('emission');this.nightLights=0;this.shadowsU=U('shadows');this.shadowTexU=U('shadowTex');gl.enable(gl.DEPTH_TEST);this.dynamic=gl.createBuffer();
 this.cx=0;this.cy=0;this.cz=0;this.range=8;this.bg=[.66,.70,.55];this.perspective=false;this.isometric=false;this.yaw=.785;this.pitch=.65;this.distance=4.8;this.fov=56;this.shadowReady=false;this.whiteTex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.whiteTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 }
 initShadow(){
 const gl=this.gl,compile=(t,s)=>{const v=gl.createShader(t);gl.shaderSource(v,s);gl.compileShader(v);if(!gl.getShaderParameter(v,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(v));return v};
 this.shadowProgram=gl.createProgram();gl.attachShader(this.shadowProgram,compile(gl.VERTEX_SHADER,`attribute vec3 pos;uniform vec3 center;varying float depth;void main(){vec3 p=pos-center;depth=dot(p,vec3(.41,-.76,-.48))*.011+.5;gl_Position=vec4(dot(p,vec3(.76,0.,.65))*.038,dot(p,vec3(.50,.65,-.57))*.038,2.*depth-1.,1.);}`));gl.attachShader(this.shadowProgram,compile(gl.FRAGMENT_SHADER,`precision mediump float;varying float depth;void main(){float b=floor(depth*255.);gl_FragColor=vec4(b/255.,fract(depth*255.),0.,1.);}`));gl.linkProgram(this.shadowProgram);if(!gl.getProgramParameter(this.shadowProgram,gl.LINK_STATUS))throw Error('shadow program');
 this.shadowPos=gl.getAttribLocation(this.shadowProgram,'pos');this.shadowCenter=gl.getUniformLocation(this.shadowProgram,'center');this.shadowTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,this.shadowTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,1024,0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 this.shadowFbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.shadowFbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.shadowTexture,0);let d=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,d);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,1024,1024);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,d);let ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);if(!ok)throw Error('shadow framebuffer');this.shadowReady=true;
 }
 bakeShadows(buffers,base){const g=this.gl;try{if(!this.shadowReady)this.initShadow();this.lightCenter=[base,0,0];g.bindFramebuffer(g.FRAMEBUFFER,this.shadowFbo);g.viewport(0,0,1024,1024);g.clearColor(1,1,1,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.useProgram(this.shadowProgram);g.uniform3f(this.shadowCenter,...this.lightCenter);g.enableVertexAttribArray(this.shadowPos);for(let b of buffers){g.bindBuffer(g.ARRAY_BUFFER,b.b);g.vertexAttribPointer(this.shadowPos,3,g.FLOAT,false,24,0);g.drawArrays(g.TRIANGLES,0,b.count)}g.bindFramebuffer(g.FRAMEBUFFER,null)}catch(e){this.shadowReady=false;g.bindFramebuffer(g.FRAMEBUFFER,null)}}
 resize(){const c=this.canvas,w=Math.max(1,Math.round(c.clientWidth*Math.min(devicePixelRatio||1,1.7))),h=Math.max(1,Math.round(c.clientHeight*Math.min(devicePixelRatio||1,1.7)));if(c.width!==w||c.height!==h){c.width=w;c.height=h}this.gl.viewport(0,0,w,h);this.sy=this.perspective&&!this.isometric?1/Math.tan(this.fov*Math.PI/360):1/this.range;this.sx=this.sy*h/w}
 buffer(mesh){let g=this.gl,b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(mesh.data),g.STATIC_DRAW);return {b,count:mesh.data.length/6}}
 begin(){let g=this.gl;g.bindFramebuffer(g.FRAMEBUFFER,null);this.resize();g.useProgram(this.program);g.clearColor(...this.bg,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);g.uniform3f(this.cam,this.cx,this.cy,this.cz);g.uniform2f(this.scale,this.sx,this.sy);g.uniform1f(this.mode,this.isometric?2:this.perspective?1:0);if(this.perspective){g.uniform3f(this.rightU,...this.right);g.uniform3f(this.upU,...this.up);g.uniform3f(this.forwardU,...this.forward)}g.uniform1f(this.shadowsU,this.shadowReady?1:0);g.uniform3f(this.lightCenterU,...(this.lightCenter||[0,0,0]));g.uniform3f(this.lightTintU,...this.lightTint);g.uniform1f(this.nightLightsU,this.nightLights);let switches=this.houseSwitches||Array(9).fill(-1);g.uniform3f(this.switchA,...switches.slice(0,3));g.uniform3f(this.switchB,...switches.slice(3,6));g.uniform3f(this.switchC,...switches.slice(6,9));g.uniform1f(this.emissionU,0);g.activeTexture(g.TEXTURE0);g.bindTexture(g.TEXTURE_2D,this.shadowReady?this.shadowTexture:this.whiteTex);g.uniform1i(this.shadowTexU,0);g.enableVertexAttribArray(this.pos);g.enableVertexAttribArray(this.color)}
 draw(b){let g=this.gl;g.bindBuffer(g.ARRAY_BUFFER,b.b);g.vertexAttribPointer(this.pos,3,g.FLOAT,false,24,0);g.vertexAttribPointer(this.color,3,g.FLOAT,false,24,12);g.drawArrays(g.TRIANGLES,0,b.count)}
 drawGlow(b){if(!b)return;this.gl.uniform1f(this.emissionU,1);this.draw(b);this.gl.uniform1f(this.emissionU,0)}
 drawDynamic(m){let g=this.gl;g.bindBuffer(g.ARRAY_BUFFER,this.dynamic);g.bufferData(g.ARRAY_BUFFER,new Float32Array(m.data),g.DYNAMIC_DRAW);this.draw({b:this.dynamic,count:m.data.length/6})}
 follow(x,z,yaw,pitch,distance){this.perspective=true;this.isometric=true;this.yaw=yaw;this.pitch=pitch;this.distance=distance;const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch);this.right=[cy,0,-sy];this.up=[-sy*sp,cp,-cy*sp];this.forward=[-sy*cp,-sp,-cy*cp];this.cx=x;this.cy=.55;this.cz=z;this.eyeZ=z+cy*cp*20;this.eyeX=x+sy*cp*20}
 project(x,y,z){let rect=this.canvas.getBoundingClientRect(),dx=x-this.cx,dy=y-this.cy,dz=z-this.cz;if(this.perspective){const dot=v=>dx*v[0]+dy*v[1]+dz*v[2],d=this.isometric?1:dot(this.forward);if(d<=.1)return {x:-10000,y:-10000,visible:false};const nx=dot(this.right)*this.sx/d,ny=dot(this.up)*this.sy/d;return {x:rect.left+(1+nx)*rect.width/2,y:rect.top+(1-ny)*rect.height/2,visible:Math.abs(nx)<1.2&&Math.abs(ny)<1.2}}return {x:rect.left+(1+dx*this.sx)*rect.width/2,y:rect.top+(1-(dy*.81-dz*.586)*this.sy)*rect.height/2,visible:true}}
 ground(sx,sy){let r=this.canvas.getBoundingClientRect(),nx=(sx-r.left)/r.width*2-1,ny=1-(sy-r.top)/r.height*2;if(this.isometric){let p=[this.cx,this.cy,this.cz].map((v,i)=>v+nx/this.sx*this.right[i]+ny/this.sy*this.up[i]),t=-p[1]/this.forward[1];return {x:p[0]+t*this.forward[0],z:p[2]+t*this.forward[2]}}if(this.perspective){let dir=this.forward.map((v,i)=>v+nx/this.sx*this.right[i]+ny/this.sy*this.up[i]);if(dir[1]>=-.018)return null;let t=-this.cy/dir[1];return {x:this.cx+dir[0]*t,z:this.cz+dir[2]*t}}return {x:this.cx+nx/this.sx,z:this.cz+(-this.cy*.81-ny/this.sy)/.586}}
}
function table(m,x,z,w=1.8,d=1.2,y=0,c=palette.wood){m.box(x,y+.82,z,w,.10,d,c);m.box(x,y+.92,z,w+.10,.045,d+.10,'#b68c62');m.box(x,y+.73,z,w-.12,.095,d-.12,'#87654b');for(let a of [-1,1])for(let b of [-1,1]){m.cyl(x+a*(w/2-.15),y,z+b*(d/2-.15),.067,.72,c,.10,10);m.cyl(x+a*(w/2-.15),y+.08,z+b*(d/2-.15),.085,.05,'#ad885e',.085,10)}}
function cabinet(m,x,z,w=1.6,h=1.2,d=.75,c=palette.wood){m.box(x,0,z,w,h,d,c);m.box(x,h,z,w+.12,.1,d+.12,palette.light);for(let i=0;i<2;i++){m.box(x+(i-.5)*w/2,.1,z+d/2+.025,w/2-.07,h-.2,.05,palette.light);m.sphere(x+(i-.5)*.24,h*.48,z+d/2+.09,.055,palette.gold)}}
function chair(m,x,y,z,c=palette.wood){m.box(x,y+.52,z,.72,.12,.72,c);for(let a of [-1,1])for(let b of [-1,1])m.box(x+a*.28,y,z+b*.28,.1,.55,.1,c);m.box(x,y+.65,z-.29,.68,.67,.12,c);m.box(x,y+.69,z-.21,.58,.43,.09,palette.cream)}
function plant(m,x,y,z,c=palette.green){m.cyl(x,y,z,.26,.36,'#b07659',.35);m.cyl(x,y+.36,z,.30,.05,'#65523b');for(let j=0;j<6;j++){let a=j*1.047;m.sphere(x+Math.cos(a)*.24,y+.63+(j%2)*.17,z+Math.sin(a)*.24,.31,c,.72,1.2,.72)}}
function person(m,x,z,shirt='#607c76',hair='#514034',phase=0,moving=false,facing=1){let bob=moving?Math.sin(phase*10)*.022:0,sw=moving?Math.sin(phase*10)*.12:0;const skin='#e4b28b',pants='#405b70';m.sphere(x,.024,z,.35,'#85836d',1,.075,.72);for(let k of [-1,1]){let zz=z+sw*k; m.cyl(x+k*.105,.10,zz,.086,.58,pants,.106,10);m.sphere(x+k*.105,.075,zz+.052,.115,'#4b4037',.77,.60,1.35)}m.sphere(x,.72+bob,z,.27,pants,.87,.45,.62);m.cyl(x,.70+bob,z,.23,.54,shirt,.255,14);m.sphere(x,1.16+bob,z,.24,shirt,1,.45,.72);m.box(x,.72+bob,z+.223,.36,.035,.035,'#c5b48f');
 for(let k of [-1,1]){let zz=z-sw*k*.7;m.sphere(x+k*.26,1.12+bob,z,.11,shirt,.72,1.3,.78);m.cyl(x+k*.28,.81+bob,zz,.061,.32,skin,.075,10);m.sphere(x+k*.28,.77+bob,zz,.075,skin,.8,1.12,.85)}m.cyl(x,1.25+bob,z,.08,.14,skin,.09,12);m.sphere(x,1.45+bob,z,.205,skin,.88,1.16,.90);m.sphere(x,1.565+bob,z-.035,.196,hair,1,.64,1);m.sphere(x-.175,1.45+bob,z,.051,skin,.62,1,.75);m.sphere(x+.175,1.45+bob,z,.051,skin,.62,1,.75);m.box(x-.065,1.47+bob,z+.170,.022,.027,.016,'#493d37');m.box(x+.065,1.47+bob,z+.170,.022,.027,.016,'#493d37');m.sphere(x,1.425+bob,z+.181,.038,skin,.57,.8,1);m.box(x,1.37+bob,z+.173,.066,.016,.012,'#a56d58');m.box(x,1.08+bob,z+.245,.055,.13,.018,'#e2e0c9')}
function model(m,id,x,y,z,clean=true,scale=1){let w=palette.wood,l=palette.light,d=palette.dark,g=palette.green,b=palette.blue,r=palette.rose,c=palette.cream,a=palette.gold,metal=palette.metal;const B=(dx,dy,dz,W,H,D,C)=>m.box(x+dx*scale,y+dy*scale,z+dz*scale,W*scale,H*scale,D*scale,C),CY=(dx,dy,dz,R,H,C,R2=R)=>m.cyl(x+dx*scale,y+dy*scale,z+dz*scale,R*scale,H*scale,C,R2*scale),S=(dx,dy,dz,R,C,sx=1,sy=1,sz=1)=>m.sphere(x+dx*scale,y+dy*scale,z+dz*scale,R*scale,C,sx,sy,sz);
 switch(id){
 case 'relogio':B(0,0,0,.72,.12,.45,w);B(0,.12,0,.58,.65,.30,w);S(0,.82,0,.37,w,1,1,.5);B(0,.66,.18,.43,.43,.035,c);B(0,.80,.21,.04,.18,.025,d);B(.07,.76,.21,.16,.035,.025,d);break;
 case 'cadeira':chair(m,x,y,z,w);break;
 case 'bule':S(0,.30,0,.38,'#b7b4ab',1,.75,1);CY(0,.52,0,.28,.09,c);S(0,.64,0,.08,w);m.box(x+.36*scale,y+.24*scale,z,.37*scale,.12*scale,.14*scale,c,-.2);B(-.42,.24,0,.12,.3,.14,c);B(-.30,.43,0,.26,.10,.14,c);break;
 case 'radio':B(0,0,0,1,.63,.46,w);B(-.22,.13,.25,.42,.34,.03,'#cbb996');for(let j=0;j<4;j++)B(-.22,.17+j*.065,.28,.32,.018,.02,d);B(.26,.38,.25,.25,.12,.03,c);S(.26,.17,.27,.07,d,1,1,.38);B(.36,.63,-.1,.04,.49,.04,metal);break;
 case 'portaretrato':B(0,0,0,.75,.08,.3,w);B(0,.08,0,.7,.86,.13,w);B(0,.18,.08,.56,.66,.02,c);B(0,.31,.10,.38,.43,.015,b);S(-.10,.56,.12,.10,'#e6bb91',1,1,.18);S(.1,.58,.12,.10,'#e6bb91',1,1,.18);B(0,.33,.12,.33,.15,.025,g);break;
 case 'panela':CY(0,.02,0,.41,.39,metal);CY(0,.41,0,.45,.055,c);S(0,.51,0,.07,d);B(-.53,.21,0,.35,.11,.18,d);B(.53,.21,0,.35,.11,.18,d);break;
 case 'xicara':CY(0,.015,0,.38,.045,c);CY(0,.06,0,.21,.38,c,.27);CY(0,.43,0,.22,.012,'#644a38');B(.30,.19,0,.12,.22,.12,c);B(.23,.38,0,.17,.07,.1,c);break;
 case 'fogao':B(0,0,0,1.35,1,.85,'#ebe2d0');B(0,.15,.45,1.04,.57,.05,'#4f5655');B(0,.65,.49,.81,.07,.09,metal);for(let a1 of [-.34,.34])for(let z1 of [-.23,.23])CY(a1,1,z1,.19,.045,d);for(let i=0;i<4;i++)S(-.41+i*.27,.89,.48,.055,d,1,1,.5);break;
 case 'geladeira':B(0,0,0,1.2,2.05,.89,'#dfebdb');B(0,.78,.47,1.11,.04,.07,metal);B(-.45,1.13,.51,.065,.46,.06,metal);B(-.45,.25,.51,.065,.39,.06,metal);B(.24,1.53,.482,.23,.25,.02,'#efd690');break;
 case 'batedeira':B(0,0,0,.86,.10,.57,r);B(-.29,.10,0,.26,.78,.34,r);B(0,.80,0,.83,.22,.40,r);CY(.23,.12,0,.33,.39,metal,.42);B(.29,.49,0,.055,.32,.055,metal);break;
 case 'banco':B(0,.52,0,1.6,.15,.62,w);for(let k of [-.6,.6]){B(k,0,0,.18,.54,.46,d);B(k,.62,-.26,.11,.56,.12,w)}B(0,.85,-.26,1.57,.20,.12,w);B(0,1.12,-.26,1.57,.17,.12,w);break;
 case 'regador':CY(0,.02,0,.37,.52,g);CY(0,.54,0,.36,.06,g);B(.34,.22,0,.55,.14,.15,g);B(.62,.29,0,.18,.2,.18,g);B(-.40,.21,0,.10,.36,.14,g);B(-.28,.47,0,.31,.1,.14,g);break;
 case 'bicicleta':for(let j of [-.57,.57]){S(j,.4,0,.42,d,1,1,.17);S(j,.4,.02,.31,c,1,1,.12);S(j,.4,.05,.08,metal,1,1,.4)}B(0,.42,0,.92,.075,.12,r);B(0,.72,0,.57,.08,.12,r);B(-.33,.49,0,.12,.46,.12,r);B(.42,.40,0,.11,.65,.12,metal);B(-.33,.95,0,.28,.075,.22,d);B(.42,1.02,0,.40,.07,.12,d);break;
 case 'varal':B(-.65,0,0,.10,1.52,.10,w);B(.65,0,0,.10,1.52,.10,w);B(0,1.42,0,1.40,.045,.045,c);B(-.29,.90,0,.45,.5,.045,c);B(.27,.76,0,.44,.64,.045,b);break;
 case 'vaso':CY(0,0,0,.23,.15,'#bd7a5e',.36);CY(0,.15,0,.36,.39,'#bd7a5e',.44);CY(0,.54,0,.44,.26,'#bd7a5e',.22);CY(0,.8,0,.22,.08,l,.26);CY(0,.88,0,.22,.012,d);break;
 case 'colcha':B(0,0,0,1.25,.16,.9,c);for(let j=0;j<4;j++)for(let k=0;k<3;k++)B(-.45+j*.30,.16,-.3+k*.3,.29,.04,.29,[r,c,b,g][(j+k)%4]);break;
 case 'abajur':CY(0,0,0,.28,.10,w);CY(0,.1,0,.055,.56,w);CY(0,.62,0,.42,.37,'#e3c693',.23);CY(0,.99,0,.23,.03,c);break;
 case 'espelho':B(0,0,0,.75,.10,.35,w);B(0,.1,0,.78,1.18,.15,w);B(0,.20,.09,.62,.98,.03,'#b9d5d5');B(-.18,.47,.11,.06,.52,.01,'#e6f3e9');break;
 case 'boneca':S(0,.35,0,.29,r,.93,1.15,.8);S(0,.78,0,.23,'#e8b68d');S(0,.90,-.03,.22,w,1,.63,1);S(-.31,.40,0,.105,'#e8b68d',.65,1.35,.7);S(.31,.40,0,.105,'#e8b68d',.65,1.35,.7);B(-.13,.02,.05,.16,.23,.2,'#f3dec1');B(.13,.02,.05,.16,.23,.2,'#f3dec1');break;
 case 'disqueteira':B(0,0,0,.86,.38,.62,'#9da9a6');B(0,.38,0,.81,.08,.59,'#b3c1bc');for(let j=0;j<4;j++)B(0,.10+j*.075,.32,.68,.025,.02,d);B(.29,.42,.08,.12,.015,.25,c);break;
 case 'bau':B(0,0,0,1.36,.62,.82,w);B(0,.62,0,1.40,.24,.85,l);for(let j of [-.48,.48])B(j,.10,.43,.14,.74,.04,d);B(0,.51,.46,.17,.19,.055,a);break;
 case 'violino':S(0,.21,0,.41,w,.82,.57,.55);S(0,.50,0,.30,w,.8,.57,.5);B(0,.59,0,.12,.44,.12,d);S(0,1.04,0,.12,w);B(0,.18,.24,.045,.66,.025,'#f4d9a2');B(.48,.02,0,.045,1.05,.045,d);break;
 case 'album':B(0,0,0,.92,.13,.78,d);B(0,.13,0,.87,.07,.70,c);B(0,.20,0,.92,.055,.78,g);B(-.30,.255,0,.09,.012,.63,a);B(.08,.255,.05,.40,.012,.28,c);break;
 case 'relogio_cuco':B(0,0,0,.61,.67,.38,w);m.box(x,y+.69*scale,z,.81*scale,.16*scale,.45*scale,d);B(0,.85,0,.40,.18,.32,d);B(0,.32,.205,.36,.35,.025,c);B(0,.47,.232,.032,.13,.02,d);B(0,.12,.21,.12,.10,.03,a);break;
 case 'cartas':B(0,0,0,.84,.075,.60,'#d3b88a');B(0,.075,0,.72,.035,.53,c);B(0,.11,0,.65,.03,.47,'#fff4dd');B(0,.14,0,.18,.02,.14,r);break;
 case 'espelho_social':B(0,0,0,.24,.1,.22,w);S(0,.65,0,.46,'#9a815a',.83,1.30,.20);S(0,.65,.09,.40,'#b6d3d4',.83,1.30,.09);B(-.12,.37,.13,.045,.61,.01,'#e0eeea');break;
 case 'pia_social':B(0,0,0,.72,.81,.49,'#b0a89b');B(0,.81,0,.91,.12,.65,c);S(0,.93,0,.38,'#eee6d2',1,.23,.75);S(0,.96,0,.25,'#a8b9b4',1,.09,.66);CY(0,1.0,-.23,.045,.27,metal);B(0,1.23,-.10,.07,.06,.28,metal);break;
 case 'saboneteira':CY(0,0,0,.34,.055,'#c4b6a3',.37);B(0,.06,0,.47,.13,.28,'#c4a9cb');B(0,.193,0,.18,.01,.12,'#e7cde5');break;
 case 'cesto_social':CY(0,0,0,.34,.10,w,.40);CY(0,.10,0,.40,.65,'#c5a36d',.45);CY(0,.75,0,.45,.06,'#a28559');for(let y=.16;y<.74;y+=.11)CY(0,y,0,.43,.028,'#a98b5a',.43);B(0,.77,0,.53,.11,.46,c);break;
 case 'vaso_social':CY(0,0,0,.22,.09,'#b08d73');CY(0,.09,0,.27,.37,'#c0a4a0',.18);for(let j=0;j<5;j++){let a=j*2.4;let X=Math.cos(a)*.17,Z=Math.sin(a)*.17;CY(X,.40,Z,.012,.32,g);S(X,.75,Z,.13,['#cf8796','#e9cca4','#d89b78'][j%3],.86,1.1,.75)}break;
 case 'banheira':B(0,.08,0,1.6,.48,.92,'#d9e4d8');B(0,.55,0,1.73,.13,1.02,c);B(0,.685,0,1.43,.018,.72,'#97b8ae');B(-.69,.64,-.27,.12,.22,.12,metal);B(-.57,.84,-.27,.24,.06,.09,metal);for(let x1 of [-.57,.57])for(let z1 of [-.26,.26])B(x1,0,z1,.13,.10,.13,w);break;
 case 'frasco':B(0,0,0,.47,.48,.34,'#c9a8b2');B(0,.48,0,.29,.10,.22,a);B(0,.58,0,.30,.18,.23,metal);B(0,.13,.178,.30,.25,.016,c);break;
 case 'toalheiro':B(-.46,0,0,.10,1.18,.12,metal);B(.46,0,0,.10,1.18,.12,metal);B(0,1.10,0,.99,.08,.08,metal);B(-.20,.57,.03,.37,.57,.08,'#d1c0aa');B(.22,.65,.03,.36,.48,.08,'#91aead');break;
 case 'armario_suite':B(0,0,0,.89,1.32,.57,'#b49e82');B(0,1.32,0,.95,.08,.63,l);for(let q of [-1,1]){B(q*.22,.08,.30,.40,1.17,.055,c);S(q*.07,.67,.36,.045,a,1,1,.6)}break;
 case 'sapatinho':for(let q of [-1,1]){S(q*.18,.09,0,.19,'#ba8b85',.70,.44,1.45);S(q*.18,.16,.10,.16,'#dcc5b7',.70,.46,.83)}break;
 case 'boia':for(let j=0;j<20;j++){let th=j*Math.PI/10;S(Math.cos(th)*.36,.12,Math.sin(th)*.36,.15,j%5<2?'#d4916d':'#efe0bd',1,.75,1)}break;
 case 'churrasqueira':B(0,0,0,1.40,.78,.81,'#b79676');B(0,.76,0,1.48,.14,.85,'#d4c0a0');B(0,.90,0,1.30,.10,.70,'#504c40');for(let j=0;j<8;j++)B(-.51+j*.145,1.0,0,.03,.036,.65,metal);B(0,1.06,-.29,1.46,.78,.15,'#b89a7d');B(0,1.82,-.29,1.46,.13,.59,'#b89a7d');B(0,1.95,-.29,.43,.38,.37,'#a27e61');break;
 case 'jarra':CY(0,0,0,.27,.09,'#aad0bb');CY(0,.09,0,.29,.55,'#b5d3b8',.24);CY(0,.64,0,.24,.03,'#e0c87e',.26);B(.29,.34,0,.10,.38,.12,'#b3cdbd');B(.21,.57,0,.19,.09,.12,'#b3cdbd');break;
 case 'cadeira_piscina':B(0,.20,.0,.66,.13,1.37,'#ad855e');B(0,.34,.17,.58,.10,.99,'#d1b484');B(0,.44,-.48,.58,.42,.16,'#cdb98e');for(let q of [-1,1])for(let zz of [-.48,.48])B(q*.24,0,zz,.10,.25,.10,w);for(let j=0;j<5;j++)B(0,.45,.48-j*.21,.50,.025,.07,'#e4e3cd');break;
 case 'lanterna':B(0,0,0,.42,.09,.36,w);B(0,.09,0,.34,.61,.30,'#d8bd79');for(let q of [-1,1])for(let zz of [-1,1])B(q*.16,.09,zz*.14,.045,.65,.045,w);B(0,.70,0,.47,.13,.41,w);CY(0,.83,0,.08,.13,w);break;

 }
 // Inlaid fittings, bevels and hand-crafted details on the restoration objects.
 if(id==='relogio'){for(let q=0;q<12;q++){let a=q*Math.PI/6;B(Math.sin(a)*.155,.84+Math.cos(a)*.155,.217,.026,.026,.018,'#8d7552')}B(0,.11,.0,.65,.04,.48,l)}
 if(id==='radio'){for(let q=0;q<5;q++)B(-.22,.17+q*.058,.292,.30,.011,.011,'#b69c72');B(0,.57,0,.93,.025,.44,l)}
 if(id==='cadeira'){m.box(x,y+.64,z,.62,.045,.61,'#b5a58c');m.box(x,y+1.29,z-.29,.74,.08,.15,l)}
 if(id==='bule'){CY(0,.03,0,.25,.04,'#a89c83');CY(0,.55,0,.25,.025,'#c3b49c')}
 if(id==='portaretrato'){B(0,.88,0,.77,.065,.16,l);B(0,.08,0,.77,.055,.16,l);for(let q of [-1,1])B(q*.34,.15,0,.045,.69,.17,l)}
 if(id==='geladeira'){B(0,2.02,0,1.16,.055,.89,'#eaf0db');B(0,.02,0,1.22,.055,.93,'#aab2a3');B(.30,1.88,.46,.28,.034,.025,'#acb7a3')}
 if(id==='fogao'){B(0,.045,.0,1.38,.07,.88,'#9dafa5');B(0,.71,.447,1.20,.048,.038,'#babbb0')}
 if(id==='batedeira'){B(-.27,.89,.0,.12,.055,.23,'#d6a99b')}
 if(id==='banco'){for(let j=0;j<4;j++)B(0,.668,-.24+j*.16,1.58,.024,.125,l);B(0,1.25,-.26,1.62,.065,.13,l)}
 if(id==='vaso'){CY(0,.17,0,.36,.04,'#d5a57c',.37);CY(0,.48,0,.43,.035,'#c69a70',.44);CY(0,.84,0,.22,.025,'#ddb78a')}
 if(id==='abajur'){CY(0,.62,0,.43,.045,'#bd9d71',.43);CY(0,.96,0,.240,.04,'#e7d2a0',.24)}
 if(id==='bau'){for(let q of [-.48,.48]){B(q,.42,.453,.03,.035,.04,'#d9b574');B(q,.18,.453,.03,.035,.04,'#d9b574')}B(0,.79,0,1.41,.04,.87,'#c49a66')}
 if(id==='violino'){for(let q of [-.045,-.015,.015,.045])B(q,.24,.263,.010,.67,.010,'#ebd6af');B(0,.32,.275,.25,.045,.04,'#bfa07a')}
 if(id==='album'){B(.05,.286,.04,.31,.007,.18,'#a5ad87');B(0,.07,.37,.86,.015,.014,'#d4c3a5')}
 if(!clean){for(let i=0;i<5;i++){let dx=((i*17%7)-3)*.12, dz=.18+(i%2)*.09;S(dx,.23+(i%3)*.19,dz,.07,'#8b765c',1,.5,.45)}}
}
function rug(m,x,z,w,d,c='#b78c7c'){m.box(x,.025,z,w,.028,d,c);m.box(x,.057,z,w-.22,.012,d-.22,'#e7d7b7');m.box(x,.070,z,w-.45,.010,d-.45,c);for(let i=-1;i<=1;i++)m.box(x+i*w*.26,.082,z,.065,.01,d-.65,'#e7d7b7')}
function windowFrame(m,x,z,w=2.15){m.box(x,1.1,z,w,1.6,.09,'#765a42');m.box(x,1.22,z+.06,w-.18,1.34,.035,'#b5d8d4');m.box(x,1.83,z+.10,w-.12,.07,.05,'#f2e5ca');m.box(x,1.22,z+.10,.07,1.36,.05,'#f2e5ca');m.box(x,1.09,z+.13,w+.2,.12,.26,'#f0d9b5');m.box(x-w/2-.13,1.08,z+.15,.20,1.72,.20,'#af8a78');m.box(x+w/2+.13,1.08,z+.15,.20,1.72,.20,'#af8a78')}
function taskModel(m,i,j,x,z,done){let w=palette.wood,l=palette.light,g=done?'#93ad7a':'#9b927b',r=done?'#bc9080':'#9a8675',c=done?'#ede3cf':'#b8ae99',d=palette.dark;
 switch(i*4+j){
 case 0:m.box(x,0,z,2.12,.38,.96,w);m.box(x,.38,z,1.82,.27,.89,g);m.box(x,.63,z-.39,1.88,.59,.21,g);for(let k of [-.96,.96])m.box(x+k,.34,z,.21,.55,.94,g);m.box(x-.48,.68,z-.12,.42,.34,.22,r);m.box(x+.48,.68,z-.12,.42,.34,.22,c);break;
 case 1:m.box(x,0,z,1.36,1.72,.42,w);for(let k of [.18,.65,1.1,1.57])m.box(x,k,z+.035,1.18,.06,.42,l);for(let k=0;k<6;k++)m.box(x-.43+(k%3)*.3,.25+Math.floor(k/3)*.46,z+.17,.18,.30,.24,[r,g,c][k%3]);break;
 case 2:m.cyl(x,0,z,.30,.1,w);m.cyl(x,.1,z,.05,1.24,w);m.cyl(x,1.32,z,.41,.44,done?'#f2d08a':'#958b7c',.20);break;
 case 3:rug(m,x,z,1.9,1.28,done?'#bc8677':'#a99d84');break;
 case 4:model(m,'fogao',x,0,z,done,.8);break;
 case 5:cabinet(m,x,z,1.3,.98,.74,w);m.box(x,1.08,z,.95,.08,.55,palette.metal);m.box(x,1.13,z,.64,.04,.39,'#687b79');m.cyl(x,1.14,z-.24,.04,.4,palette.metal);m.box(x,1.49,z-.11,.09,.065,.28,palette.metal);break;
 case 6:cabinet(m,x,z,1.4,1.63,.57,done?l:w);break;
 case 7:table(m,x,z,1.58,1.10);for(let a of [-.43,.43])m.cyl(x+a,.98,z,.22,.035,c);m.cyl(x,.98,z,.11,.20,g);m.sphere(x,1.25,z,.17,r);break;
 case 8:model(m,'banco',x,0,z,done,.82);break;
 case 9:for(let k=-2;k<=2;k++)m.box(x+k*.32,0,z,.18,.83,.13,done?c:w);m.box(x,.24,z,1.60,.12,.15,done?c:w);m.box(x,.60,z,1.60,.12,.15,done?c:w);break;
 case 10:for(let k=-1;k<=1;k++){plant(m,x+k*.49,0,z,done?'#719b61':'#a09978');if(done)m.sphere(x+k*.49,.95,z,.17,['#dcad7c','#d59c9e','#f4dda0'][k+1])}break;
 case 11:for(let a of [-.66,.66])m.box(x+a,0,z,.11,1.73,.11,w);m.box(x,1.72,z,1.47,.12,.14,w);for(let a of [-.32,.32])m.box(x+a,.55,z,.043,1.17,.043,c);m.box(x,.47,z,.83,.13,.43,done?l:w);break;
 case 12:m.box(x,0,z,1.55,.28,1.18,w);m.box(x,.28,z,1.45,.27,1.05,c);m.box(x,.55,z-.40,1.37,.50,.12,w);m.box(x,.55,z+.21,1.45,.09,.59,g);m.box(x,.55,z-.27,.56,.16,.35,c);break;
 case 13:table(m,x,z,.9,.68);model(m,'abajur',x,.96,z,done,.75);break;
 case 14:m.box(x,0,z,.74,1.05,.25,w);m.box(x,.54,z+.14,.28,.25,.03,c);m.box(x-.055,.62,z+.18,.038,.07,.02,d);m.box(x+.055,.62,z+.18,.038,.07,.02,d);break;
 case 15:m.box(x,0,z,.13,1.24,.13,w);m.box(x,.71,z,.92,.68,.12,w);m.box(x,.80,z+.07,.72,.50,.03,done?'#acc7b1':'#b5aa96');m.box(x,.84,z+.10,.64,.19,.025,g);m.sphere(x-.21,1.12,z+.11,.10,'#eacb82',1,1,.2);break;
 case 16:model(m,'bau',x,0,z,done,.95);break;
 case 17:table(m,x,z,1.10,.78);model(m,'violino',x,.95,z,done,.75);break;
 case 18:table(m,x,z,1.30,.84);model(m,'album',x,.95,z,done,.95);break;
 case 19:table(m,x,z,1.14,.77);model(m,'cartas',x,.95,z,done,1.1);break;
 case 20:m.box(x,0,z,1.25,.95,.15,'#b9c5b7');for(let a=0;a<5;a++)for(let b=0;b<4;b++)m.box(x-.49+a*.245,.11+b*.20,z+.09,.225,.18,.035,done?'#e1e4ce':'#b4baa1');break;
 case 21:model(m,'pia_social',x,0,z,done,.85);break;
 case 22:m.cyl(x,0,z,.27,.45,'#d3dfd4',.38);m.sphere(x,.48,z,.34,'#e6e7d9',1,.26,1);m.box(x,.46,z-.26,.44,.48,.19,'#d7dfd3');break;
 case 23:model(m,'toalheiro',x,0,z,done,.85);break;
 case 24:model(m,'banheira',x,0,z,done,.85);break;
 case 25:m.box(x,0,z,.92,.10,.86,'#d3d7c7');m.box(x,.10,z-.38,.97,1.47,.08,'#a8c6c5');m.cyl(x,.14,z-.31,.035,1.42,palette.metal);m.box(x,1.54,z-.12,.07,.06,.38,palette.metal);m.cyl(x,1.48,z+.06,.16,.05,palette.metal);break;
 case 26:m.box(x,0,z,.85,.95,.25,palette.wood);for(let y of [.17,.52,.91])m.box(x,y,z,.83,.075,.37,done?palette.light:palette.wood);break;
 case 27:richRug(m,x,z,1.4,1.05,done?'#84aaa1':'#9a9a84');break;
 case 28:model(m,'cadeira_piscina',x,0,z,done,.85);break;
 case 29:m.box(x,0,z,.78,.40,.67,'#789493');m.cyl(x,.15,z+.36,.17,.10,palette.metal);m.box(x,.40,z,.30,.26,.24,'#b2b49a');break;
 case 30:model(m,'churrasqueira',x,0,z,done,.76);break;
 case 31:table(m,x,z,1.55,1.1);for(let q of [-1,1])m.cyl(x+q*.43,.98,z,.22,.034,done?'#eee8d5':'#c0b99e');model(m,'jarra',x,.97,z,done,.76);break;

 }
}
function roomGeometry(m,i,base,state,entities,back=m){const outdoor=i===2;const floor=['#d0af87','#bfc2ab','#90a574','#c9ad91','#b59676'][i];const wall=['#e6d5b8','#e3e1c8','#b6b69d','#e7cfbf','#cfbd9e'][i];m.box(base,-.42,0,12,.41,10,'#806c52');m.box(base,-.06,0,11.9,.06,9.9,floor);floorDetail(m,i,base); if(outdoor){for(let a=0;a<12;a++)for(let b=0;b<10;b++)if((a*17+b*11)%7===0)m.box(base-5.5+a,.004,-4.5+b,.50,.025,.35,'#aab681');for(let z=-4;z<=4;z++)m.box(base,.018,z,1.4,.035,.82,'#bdac85')}else{for(let j=0;j<12;j++)m.box(base-5.5+j,.002,0,.018,.016,9.8,'#9f846a');for(let j=0;j<15;j++){let x=base-5.55+(j%12);m.box(x,.004,-3.9+(j*3)%8,.94,.017,.018,'#a98b6d')}}
 if(!outdoor){back.box(base,0,-5,12,2.85,.27,wall);back.box(base,.08,-4.83,11.9,.12,.11,'#9c8267');back.box(base,2.72,-4.82,11.9,.13,.13,'#bf9e7c');windowFrame(back,base-2.6,-4.83,2.0);windowFrame(back,base+2.6,-4.83,2.0);back.box(base,1.25,-4.8,.85,.95,.12,palette.wood);back.box(base,1.35,-4.72,.68,.74,.04,'#a5b9a2');back.sphere(base,1.7,-4.70,.15,'#e4bd78',1,1,.15)}
 // Cutaway side walls keep the character visible, while door openings connect every room.
 for(let side of [-1,1]){let x=base+side*5.92;for(let z of [-3.45,3.45])m.box(x,0,z,.22,outdoor?.65:.58,2.9,outdoor?'#c5bda1':wall);m.box(x,.57,-3.45,.29,.09,2.9,'#a58c6d');m.box(x,.57,3.45,.29,.09,2.9,'#a58c6d')}

 for(const side of [-1,1]){const dest=i+side;if(dest<0||dest>4)continue;const x=base+side*5.83,locked=!unlocked(dest),stairs=(i===2&&dest===3)||(i===3&&dest!==3)||(i===4&&dest===3);for(let z of [-1.11,1.11])m.box(x,0,z,.27,2.22,.23,'#8d6949');m.box(x,2.1,0,.28,.22,2.35,'#8d6949');m.box(x,.01,0,.55,.055,2.12,'#d1ac77');if(locked){m.box(x-side*.10,0,0,.17,2.1,1.96,'#9b7c59');m.box(x-side*.20,.21,0,.04,1.64,1.58,'#b99771');m.sphere(x-side*.23,1.0,.69,.075,palette.gold)}else if(stairs){for(let k=0;k<4;k++)m.box(x-side*.82+side*k*.23,.01,0,.24,.12*(k+1),1.8,'#ab855b')}entities.push({kind:'portal',room:i,dest,x:base+side*5.07,z:0,height:1.8,name:dest===3&&i===2?'Escada para o quarto':dest===4?'Escada para o sótão':i===4?'Descer ao quarto':i===3&&dest===2?'Descer ao térreo':rooms[dest][0],radius:0})}
 const positions=[[-4.1,-3.05],[-1.75,-3.35],[.95,-3.2],[3.65,-2.8],[-4.05,2.9]];
 const smallSet=new Set(['relogio','bule','radio','portaretrato','panela','xicara','batedeira','regador','vaso','colcha','abajur','espelho','boneca','disqueteira','violino','album','relogio_cuco','cartas']);
 objects.filter(o=>o.room===i).forEach((o,j)=>{let [dx,z]=positions[j],x=base+dx,small=smallSet.has(o.id);if(small)table(m,x,z,1.34,.96,0,i===1?'#b9a88d':'#996f4d');let big=['geladeira','fogao','bicicleta','varal','bau','banco'].includes(o.id),scale=big?1.18:small?.92:1;model(m,o.id,x,small?.96:0,z,!!state.best[o.id],scale);entities.push({kind:'object',id:o.id,room:i,x,z,height:small?2.1:big?2.1:1.45,name:o.name,radius:big?.85:.65})});
 const tasks=[[-1.5,3.2],[1.0,3.1],[3.65,3.0],[4.2,.95]];
 tasks.forEach(([dx,z],j)=>{let x=base+dx;taskModel(m,i,j,x,z,state.tasks[i]>j);entities.push({kind:'task',index:j,room:i,x,z,height:1.7,name:rooms[i][7][j],radius:j===3?.45:.70})});
 environmentArt(m,back,i,base,entities,state);
}
/* Original mansion art: stone detailing, ornamental woodwork and garden planting. */
function seeded(n){let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function colorMix(a,b,t){let A=rgb(a),B=rgb(b);return '#'+A.map((v,i)=>Math.round((v+(B[i]-v)*t)*255).toString(16).padStart(2,'0')).join('')}
function floorDetail(m,i,base){
 if(i===2||i===7){m.box(base,.013,0,11.82,.025,9.82,'#a6a58a');for(let z=-4.65,row=0;z<4.90;z+=.48,row++){for(let x=-5.63,col=0;x<5.78;x+=.54,col++){let xx=base+x+((row%2)*.13);if(xx>base+5.80)continue;let v=seeded(row*31+col+22),c=colorMix('#aba98f','#d0c5a5',v);m.box(xx,.039,z,.51,.025,.445,c)}}
 }else if(i===1||i===5||i===6){for(let x=0;x<15;x++)for(let z=0;z<13;z++){let c=(x+z)%2?'#d9c5a1':'#a1a98e';m.box(base-5.6+x*.79,.037,-4.56+z*.76,.768,.02,.735,colorMix(c,'#ede1c5',seeded(x*20+z)*.13))}}
 else{let colors=i===4?['#92714f','#b58b61','#bf986d']:i===3?['#b99374','#c9a384','#d3b090']:['#b58a5e','#c99e71','#d9b589'];for(let x=0;x<21;x++){let xx=base-5.68+x*.566;for(let z=0;z<5;z++){let zz=-4.00+z*2+(x%2?.11:-.11);let c=colors[Math.floor(seeded(x*19+z)*3)];m.box(xx,.035,Math.max(-4.01,Math.min(4.01,zz)),.548,.017,1.97,c);for(let j=0;j<2;j++){let ox=(seeded(x*47+z*5+j)-.5)*.35;m.box(xx+ox,.054,zz,.014,.003,1.7,colorMix(c,'#6b563c',.14));}}}}
}
function tallPlant(m,x,y,z,seed=0){m.cyl(x,y,z,.25,.10,'#9b7b56',.29,18);m.cyl(x,y+.1,z,.29,.38,'#b48d62',.34,18);m.cyl(x,y+.45,z,.37,.08,'#d3b189',.37,18);m.cyl(x,y+.53,z,.29,.02,'#65513a',.29,18);for(let j=0;j<9;j++){let a=j*2.4+seed,h=.58+seeded(j+seed)*.35,l=.17+seeded(j*5+seed)*.22;x+=0;let X=x+Math.cos(a)*l,Z=z+Math.sin(a)*l;m.sphere(X,y+h,Z,.23,['#4e783d','#668944','#799b50','#9aaf61'][j%4],.7,1.65,.65)}}
function bush(m,x,z,s=.6,seed=0,y=0){let cols=['#56763b','#6c8e47','#8fa858','#819a48','#a6b569'];m.sphere(x,y+s*.33,z,s*.77,cols[0],1,.68,.92);for(let j=0;j<6;j++){let a=j*2.399+seed,r=s*(.22+seeded(seed+j)*.32);m.sphere(x+Math.cos(a)*r,y+s*(.30+seeded(j*2+seed)*.28),z+Math.sin(a)*r,s*.42,cols[(j+seed)%cols.length|0],1,.84,1)}}
function flowerBed(m,x,z,w,d,seed=0,raised=true){if(raised){m.box(x,.015,z,w+.17,.14,d+.17,'#bbb89c');m.box(x,.155,z,w,.07,d,'#776b47')}else m.box(x,.065,z,w,.026,d,'#777553');for(let j=0;j<Math.round(w*d*12);j++){let xx=x+(seeded(seed+j*3)-.5)*w*.93,zz=z+(seeded(seed+j*3+1)-.5)*d*.92,h=.13+seeded(seed+j*3+2)*.16;let yy=raised?.22:.09;m.cyl(xx,yy,zz,.018,h,'#5b7e36',.013,5);m.sphere(xx,yy+h,zz,.055,['#e4ab5e','#f3d574','#d58e79','#e7d9ac'][j%4],1.1,.65,1.1);if(j%3===0)m.sphere(xx+.06,yy+.045,zz,.075,'#77904a',1.25,.45,.7)}}
function tree(m,x,z,s=1,seed=0,y=-.3){m.cyl(x,y,z,.19*s,1.55*s,'#79664a',.13*s,12);for(let j=0;j<5;j++){let a=j*2.399;let xx=x+Math.cos(a)*s*.45,zz=z+Math.sin(a)*s*.45;m.sphere(xx,y+(1.52+seeded(seed+j)*.55)*s,zz,.62*s,['#557742','#658a46','#76964d','#8aa85a','#a2b873'][j],1,.88,1)}m.sphere(x,y+2.1*s,z,.66*s,'#88a65a',1,.82,1);for(let q=0;q<5;q++){let a=q*2.4;let xx=x+Math.cos(a)*s*.65,zz=z+Math.sin(a)*s*.65;m.sphere(xx,y+(1.65+seeded(seed+q+8)*.5)*s,zz,.35*s,['#718b4e','#9ab363','#abc471'][q%3],1,.8,1)}}
function stonePost(m,x,z,h=.95){m.box(x,0,z,.31,.12,.31,'#aaab91');m.box(x,.12,z,.255,h-.23,.255,'#dddbc3');m.box(x,h-.12,z,.32,.10,.32,'#c5c3aa');m.box(x,h-.02,z,.35,.07,.35,'#e3dec5')}
function balustrade(m,x1,z1,x2,z2){let dx=x2-x1,dz=z2-z1,L=Math.hypot(dx,dz),a=Math.atan2(-dz,dx),midX=(x1+x2)/2,midZ=(z1+z2)/2;m.box(midX,.005,midZ,L,.135,.24,'#adb09a',a);m.box(midX,.14,midZ,L,.075,.19,'#dadbc3',a);m.box(midX,.76,midZ,L,.10,.25,'#c5c4ae',a);m.box(midX,.86,midZ,L,.045,.32,'#e4dfca',a);let n=Math.ceil(L/.31);for(let k=1;k<n;k++){let x=x1+dx*k/n,z=z1+dz*k/n;m.cyl(x,.21,z,.068,.10,'#e0deca',.088,8);m.cyl(x,.31,z,.088,.17,'#c6c8b1',.043,10);m.cyl(x,.48,z,.043,.17,'#e0dfc6',.076,10);m.cyl(x,.65,z,.076,.11,'#d2d2b8',.063,10)}stonePost(m,x1,z1);stonePost(m,x2,z2)}
function stoneSteps(m,x,z,dir=1){for(let k=0;k<4;k++)m.box(x,-.32+k*.08,z+dir*(k-1.5)*.23,1.8,.09,1.05-k*.12,'#c4c0a8')}
function wallDetails(m,i,base){let panel=['#b8bda1','#d4cdb5','#c9c7aa','#d7b9af','#b89c79'][i],trim=['#d7c5a3','#e0d8bd','#d5d6bd','#e8d1c1','#d4bda0'][i];for(let j=0;j<12;j++){let x=base-5.5+j;m.box(x,.16,-4.82,.93,.70,.045,panel);m.box(x,.27,-4.784,.72,.45,.025,trim);m.box(x,.32,-4.758,.63,.36,.024,panel);m.box(x,.91,-4.78,.965,.055,.05,trim)}
 for(let z of [0]){m.box(base,1.02,-4.79,11.85,.075,.10,trim);m.box(base,2.57,-4.78,11.8,.10,.10,trim);m.box(base,2.69,-4.72,11.9,.085,.22,'#e8d7b8')}
 for(let x of [base-5.63,base-.65,base+.65,base+5.63]){m.box(x,.08,-4.66,.26,2.55,.26,trim);m.box(x,.08,-4.64,.38,.13,.34,'#c0aa8d');m.box(x,2.47,-4.62,.35,.16,.35,'#e5d3b3')}
 for(let x of [base-2.6,base+2.6]){let glass='#8db8b3';m.box(x,1.2,-4.67,1.65,1.31,.027,glass);m.box(x,1.19,-4.64,.065,1.34,.04,'#e9dfc8');for(let y of [1.62,2.07])m.box(x,y,-4.64,1.65,.058,.04,'#e9dfc8');m.box(x,2.51,-4.64,1.87,.08,.09,'#e0c6a2');m.box(x,1.10,-4.58,2.04,.09,.24,'#e9d4b7');for(let q of [-1,1]){m.box(x+q*.84,1.12,-4.55,.21,1.54,.13,i===3?'#b78985':'#b8aa87');m.box(x+q*.84,1.92,-4.45,.22,.055,.14,'#d7b97b')}}
 if(i===4){for(let x of [-4.5,-2.2,2.2,4.5])m.box(base+x,.12,-4.48,.14,2.49,.19,'#876d51');m.box(base,2.35,-4.48,11.6,.14,.21,'#8d6d4f')}
}
function richRug(m,x,z,w,d,c){m.box(x,.075,z,w,.023,d,c);m.box(x,.099,z,w-.12,.012,d-.12,'#dec29a');m.box(x,.111,z,w-.27,.009,d-.27,c);for(let i=-2;i<=2;i++){m.box(x+i*w*.15,.124,z,.11,.008,d*.70,'#d8b68b');for(let j of [-1,1])m.box(x+i*w*.15,.127,z+j*d*.31,.18,.008,.18,'#e2cba5',Math.PI/4)}for(let j=0;j<14;j++){m.box(x-w/2+.05+j*w/14,.09,z+d/2+.04,.033,.015,.12,'#c4b08c');m.box(x-w/2+.05+j*w/14,.09,z-d/2-.04,.033,.015,.12,'#c4b08c')}}
function environmentArt(m,back,i,base,entities,state){
 let outside=i===2; // the grounds surround each cutaway room
 m.box(base,-.53,0,23,.10,20,'#758d53');m.box(base,-.46,0,13.1,.16,11.0,'#a4a28d');m.box(base,-.30,0,12.6,.13,10.5,'#d1c9ad');
 for(let j=0;j<34;j++){let xx=base-10.6+seeded(j*5+15)*21.2,zz=-9+seeded(j*5+18)*18;if(Math.abs(xx-base)<6.6&&Math.abs(zz)<5.7)continue;let v=.12+seeded(j+2)*.27;m.box(xx,-.418,zz,v,.01,v*.6,['#9cac71','#5f8047','#8da361'][j%3])}
 for(let x of [-8.4,8.5]){for(let j=0;j<4;j++)bush(m,base+x,-5.5+j*2.9,.55,j+(x>0?3:0),-.39);tree(m,base+x,-6.8,1.25,x>0?4:8,-.39)}
 for(let z of [-7.0,6.1]){for(let j=0;j<6;j++)m.box(base-4.65+j*1.86,-.42,z,1.75,.05,.85,'#b9baa0')}
 if(outside){
  // An original garden courtyard with a small octagonal birdbath and asymmetrical flower borders.
  balustrade(m,base-5.88,-4.86,base-1.10,-4.86);balustrade(m,base+1.10,-4.86,base+5.88,-4.86);
  balustrade(m,base-5.86,4.88,base-1.2,4.88);balustrade(m,base+1.2,4.88,base+5.86,4.88);
  for(let side of [-1,1]){balustrade(m,base+side*5.88,-4.86,base+side*5.88,-1.2);balustrade(m,base+side*5.88,1.2,base+side*5.88,4.86)}
  stoneSteps(m,base,5.37,1);
  flowerBed(m,base-4.3,4.46,2.1,.55,27);flowerBed(m,base+2.25,-4.48,1.4,.48,17);flowerBed(m,base+4.55,4.44,1.9,.55,46);
  for(let x of [-5.25,5.2]){bush(m,base+x,-4.2,.46,x>0?2:4);bush(m,base+x,4.1,.46,x>0?3:6)}
  let fx=base-.5,fz=-.48;m.cyl(fx,.05,fz,.85,.11,'#a8a58c',.85,16);m.cyl(fx,.16,fz,.73,.12,'#c7c4aa',.73,16);m.cyl(fx,.28,fz,.60,.36,'#b7b7a1',.78,16);m.cyl(fx,.61,fz,.76,.08,'#dfddc1',.76,16);m.cyl(fx,.693,fz,.61,.012,'#7eaaa1',.61,20);m.cyl(fx,.70,fz,.10,.22,'#a1a48e',.075,12);m.sphere(fx,.97,fz,.12,'#d5d5b9',1,.75,1);entities.push({kind:'decor',room:i,x:fx,z:fz,radius:.82,height:1});
  for(let j=0;j<58;j++){let x=base+(seeded(j*3+5)-.5)*10.7,z=(seeded(j*3+6)-.5)*8.4;if(Math.hypot(x-fx,z-fz)<1.0)continue;let restored=state.tasks[i]>=3;if(restored&&j%3)continue;let c=['#c18b52','#a27f42','#ad9d58','#8c754c'][j%4];m.box(x,.075,z,.08+seeded(j+3)*.07,.018,.045,c,j*.7)}
  // A detached historic pavilion beyond the courtyard, distinct from the room's walkable space.
  back.box(base, -.38,-6.25,8.7,2.75,.46,'#c4ad81');back.box(base,2.38,-6.25,9.0,.19,.74,'#e7d6b1');back.box(base,2.57,-6.25,8.9,.30,.67,'#b58c69');
  for(let x of [-3.6,-1.8,1.8,3.6]){back.box(base+x,-.28,-5.88,.22,2.60,.26,'#e2d5b5');back.box(base+x,-.28,-5.86,.39,.15,.40,'#d1c0a1');back.box(base+x,2.18,-5.88,.38,.18,.40,'#dcceaf')}
  for(let x of [-2.7,2.7])windowFrame(back,base+x,-5.91,1.45);back.box(base,.02,-5.91,1.48,2.23,.075,'#7e755d');back.box(base,.17,-5.83,1.17,1.83,.025,'#9f9877');
 }else{
  wallDetails(back,i,base);
  richRug(m,base,0,i===1?2.3:3.05,i===1?1.3:2.10,['#a57562','#9ea78d','#9cae71','#b08a89','#927459'][i]);
  tallPlant(m,base-5.05,0,-4.00,i+1);tallPlant(m,base+5.00,0,4.10,i+4);
  // Trim on the cutaway foundation, with small classic pilasters.
  for(let x of [-5.77,5.77]){m.box(base+x,.01,0,.21,.13,9.72,'#bca68a');m.box(base+x,.14,0,.12,.045,9.65,'#e1caac')}
  for(let j=0;j<10;j++){let x=base-5.38+j*1.19;m.box(x,-.01,4.88,.85,.31,.13,'#c0a98c');m.box(x,.07,4.96,.68,.15,.025,'#dcc3a4')}
  m.box(base,.30,4.94,11.9,.075,.24,'#e3c9a5');
  if(i===0){m.box(base-5.15,.01,1.27,.42,.61,.62,'#a87955');m.cyl(base-5.15,.62,1.27,.25,.05,'#d8c298');m.sphere(base-5.15,.78,1.27,.12,'#c2ae8e');}
  if(i===1){for(let x of [-5.0,4.9]){m.box(base+x,0,-.95,.50,.96,.70,'#b5ad99');m.box(base+x,.95,-.95,.58,.07,.75,'#dad4ba')}}
  if(i===4){for(let x of [-5.0,4.9]){m.box(base+x,0,-1.9,.55,.45,.50,'#a78a63');m.box(base+x,.45,-1.9,.59,.07,.54,'#c0a076')}}
  for(let j=0;j<20;j++){if(state.tasks[i]>=3&&j%2)continue;let x=base+(seeded(j*5+2)-.5)*10.6,z=(seeded(j*5+3)-.5)*8.7;if(Math.abs(x-base)<1.75&&Math.abs(z)<1.2)continue;m.box(x,.06,z,.075,.007,.04,'#a69576',j*.9)}
 }
}
/* The estate is a continuous original cutaway plan, with shared doorways. */
function translateInto(dst,src,x,z){for(let k=0;k<src.data.length;k+=6)dst.data.push(src.data[k]+x,src.data[k+1],src.data[k+2]+z,src.data[k+3],src.data[k+4],src.data[k+5])}
function estateRoom(dst,i,center,state,entities){
 const m=new Mesh(),local=[],outdoor=i===2||i===7,design=state.designs?.[i],decorated=state.tasks[i]===4&&objects.filter(o=>o.room===i).every(o=>state.best[o.id]>0);let wall=['#e1cdb0','#dad8b6','#c3c4aa','#e1c2b6','#bda58a','#d4ddd1','#d4dbcd','#c4c3a6'][i];
 if(decorated&&design?.wall)wall=['#d9c6a5','#aabea0','#d5acaa'][design.wall];
 m.box(0,-.35,0,12,.35,10,'#967f61');m.box(0,-.07,0,11.96,.07,9.96,outdoor?'#a9ae92':'#c9ac82');floorDetail(m,i,0);
 const positions=i===2?[[-4.1,-3.2],[-2.0,-3.0],[2.2,-3.0],[4.05,-2.8],[-4.05,2.9]]:i===7?[[-4.3,-3.4],[3.7,-3.25],[4.05,-.35],[-4.15,3.15],[3.8,2.45]]:[[-4.1,-3.05],[-1.75,-3.35],[.95,-3.2],[3.65,-2.8],[-4.05,2.9]];
 const small=new Set(['relogio','bule','radio','portaretrato','panela','xicara','batedeira','regador','vaso','colcha','abajur','espelho','boneca','disqueteira','violino','album','relogio_cuco','cartas','espelho_social','saboneteira','vaso_social','frasco','sapatinho','jarra','lanterna','boia']);
 objects.filter(o=>o.room===i).forEach((o,j)=>{let [x,z]=positions[j],onTable=small.has(o.id),big=['geladeira','fogao','bicicleta','varal','bau','banco','banheira','churrasqueira','cadeira_piscina'].includes(o.id);if(onTable)table(m,x,z,1.18,.87,0,i===1||i===5||i===6?'#b8a98f':'#996f4d');model(m,o.id,x,onTable?.97:0,z,!!state.best[o.id],big?1.13:onTable?.91:1);local.push({kind:'object',id:o.id,room:i,x,z,height:onTable?2.1:big?1.9:1.45,name:o.name,radius:big?.83:.62})});
 const tasks=i===7?[[-3.9,1.1],[.9,3.35],[4.2,3.7],[1.9,-3.65]]:[[-1.5,3.2],[1.0,3.1],[3.65,3.0],[4.2,.95]];
 tasks.forEach(([x,z],j)=>{taskModel(m,i,j,x,z,state.tasks[i]>j);local.push({kind:'task',index:j,room:i,x,z,height:1.7,name:rooms[i][7][j],radius:j===3?.45:.70})});
 estateWalls(m,i,center,local,wall,outdoor);
 if(i===0||i===3||i===4){richRug(m,0,0,3.05,2.05,['#a57562','#b08a89','#927459'][i===0?0:i===3?1:2]);tallPlant(m,-5.0,0,4.0,i+2);if(!decorated)tallPlant(m,5.0,0,-4.0,i+6)}
 if(i===1){richRug(m,0,0,2.2,1.5,'#a4a88c');cabinet(m,-5.03,-.8,.65,.9,.60,'#c5c6aa')}
 if(i===5||i===6){richRug(m,0,0,1.85,1.15,'#91aaa2');m.box(-5.1,0,-.85,.72,.80,.72,'#c8d0bb');m.box(-5.1,.8,-.85,.76,.07,.76,'#e4e1cc');if(!decorated)tallPlant(m,5.0,0,-4.2,i+3);for(let k=-1;k<=1;k++)m.box(-4.9,.15+k*.02,1.15+k*.21,.18,.045,.32,'#c9d3c5')}
 if(i===2){flowerBed(m,-4.1,4.35,2.3,.52,12);flowerBed(m,4.0,-4.35,2.3,.50,35);for(let x of [-5.0,5.0])bush(m,x,4.1,.43,5);let fx=-.5,fz=-.52;if(typeof gmArt==='function'&&gmArt(m,'fountain',fx,0,fz,1,true)){}else{m.cyl(fx,.05,fz,.90,.15,'#b8bba9',.88,24);m.cyl(fx,.20,fz,.74,.47,'#c3bda8',.76,24);m.cyl(fx,.69,fz,.62,.022,'#76a7a2',.62,24);m.cyl(fx,.72,fz,.09,.25,'#c9c4a7');}local.push({kind:'decor',room:i,x:fx,z:fz,radius:.86,height:1});}
 if(i===7){
  // Rectangular pool, lap lanes, coping, deck and an open outdoor kitchen.
  let px=-.65,pz=-.7;m.box(px,.057,pz,5.0,.045,3.15,'#d6d8c2');m.box(px,.105,pz,4.68,.04,2.83,'#88b8b8');for(let j=0;j<10;j++){m.box(px-2.09+j*.46,.147,pz,.035,.006,2.66,'#9fc7c3');m.box(px-2.1+j*.45,.15,pz-.63+(j%3)*.58,.30,.007,.032,'#c4dcd0',.12)}
  for(let k of [-1,1]){m.box(px+k*2.46,.09,pz,.22,.14,3.18,'#e1ddc5');m.box(px,.09,pz+k*1.47,4.8,.14,.22,'#e1ddc5')}
  for(let k of [-1,1]){m.cyl(px+2.40,0,pz+k*.27,.041,.70,palette.metal);m.box(px+2.24,.67,pz+k*.27,.40,.08,.08,palette.metal);m.cyl(px+2.08,.14,pz+k*.27,.038,.53,palette.metal)}
  local.push({kind:'decor',room:i,x:px,z:pz,radius:0,rect:{w:2.5,d:1.6},height:.15});
  for(let x of [3.0,5.2])m.box(x,0,-4.35,.13,1.8,.13,'#9f805c');m.box(4.1,1.78,-4.35,2.35,.15,.18,'#a98863');for(let j=0;j<7;j++)m.box(3.1+j*.32,1.91,-4.25,.15,.09,.78,'#c0a17a');flowerBed(m,0,4.4,1.2,.45,12);tallPlant(m,5.1,0,4.3,7);
 }
 if(i===4){for(let j=0;j<3;j++)m.box(0,.02+j*.12,4.20-j*.24,1.60,.15,1.10,'#b08961');local.push({kind:'stairs',room:4,dest:8,x:0,z:4.0,height:1.4,name:'Descer ao corredor',radius:0})}
 // Individual architecture and potted details, kept behind the usable spaces.
 if(!outdoor&&center.z===-10){for(let q of [-1,1]){let x=q*2.6;m.box(x,.72,-4.83,1.82,.85,.10,'#987d5e');m.box(x,.80,-4.73,1.62,.69,.03,'#a4cdca');m.box(x,.80,-4.69,.055,.69,.03,'#e7d7b5');m.box(x,1.13,-4.69,1.62,.045,.03,'#e7d7b5')}}
 let done=objects.filter(o=>o.room===i&&state.best[o.id]).length+(state.tasks[i]||0);
 if(!decorated){for(let k=0;k<Math.max(0,9-done)*2;k++){let xx=(seeded(k*4+i*31)-.5)*8.2,zz=(seeded(k*7+i*19+3)-.5)*7.3; if(Math.abs(xx)<1.0&&Math.abs(zz)<1.1)continue;let rr=.09+seeded(k+7)*.15;m.cyl(xx,.023,zz,rr,.009,outdoor?'#9d9369':'#ab987a',rr,7);}}
 if(decorated&&design){decorateEstateRoom(m,design,i,outdoor,local);if(!outdoor){m.cyl(-4.85,.90,-.85,.16,.23,'#c1a786',.12,12);for(let k=0;k<5;k++){let xx=-4.85+(k-2)*.07;m.cyl(xx,1.12,-.85,.016,.23,'#78946c');m.sphere(xx,1.39,-.85,.075,k%2?'#e6d8a1':'#d1b2ab')}}}
 for(const o of objects.filter(o=>o.room===i&&state.sentimental?.[o.id]==='preserved')){let j=objects.filter(q=>q.room===i).indexOf(o),[xx,zz]=positions[j];m.box(xx+.18,small.has(o.id)?1.04:.42,zz+.23,.14,.025,.035,'#8c705c')}
 
 translateInto(dst,m,center.x,center.z);for(let e of local){e.x+=center.x;e.z+=center.z;entities.push(e)}
}
// Interchangeable furnishings, flowers and keepsakes; positioned at walls.
function decorateEstateRoom(m,d,i,outdoor,entities){
 const x=-5.15,z=1.45;
 if(d.furniture===0)cabinet(m,x,z,.65,.68,.78,'#986b4a');
 else if(d.furniture===1)table(m,x,z,.70,.85,0,'#d7bf95');
 else if(d.furniture===2){m.box(x,.4,z,.68,.12,.84,'#8b9977');for(let q of [-1,1])m.box(x,.02,z+q*.32,.51,.40,.13,'#8e7251')}
 else if(d.furniture===3){m.box(x,.05,z,.72,.40,.75,'#94765b');m.box(x,.43,z,.70,.20,.71,'#a88c83');m.box(x,.58,z-.30,.71,.57,.19,'#a88c83');for(let q of [-1,1])m.box(x+q*.31,.45,z,.14,.32,.72,'#aa8d7f')}
 else if(d.furniture===4){m.box(x,.03,z,.68,1.45,.58,'#a1734f');for(let q of [.23,.64,1.05]){m.box(x,q,z+.07,.61,.05,.56,'#d0b38c');for(let k=0;k<3;k++)m.box(x-.19+k*.19,q+.055,z+.12,.14,.27,.30,['#8b9b82','#a88a80','#c9b68d'][k])}}
 else if(d.furniture===5){chair(m,x,0,z,'#bc986a');for(let q of [-1,1])m.box(x+q*.28,.02,z,.10,.085,.94,'#9b7757')}
 else if(d.furniture===6){m.cyl(x,.02,z,.19,.07,'#9a7d5f',.20);m.cyl(x,.09,z,.08,.58,'#9a7d5f',.12);m.cyl(x,.67,z,.35,.09,'#c9af87',.35,20)}
 else if(d.furniture===7){model(m,'bau',x,0,z,true,.55)}
 else if(d.furniture===8){m.box(x,0,z,.72,1.36,.62,'#9fae90');m.box(x,.12,z+.34,.63,1.14,.05,'#c4d0c1');for(let k=0;k<3;k++){m.box(x,.20+k*.34,z+.37,.62,.04,.05,'#f1e5cb');m.cyl(x,.25+k*.34,z+.405,.12,.07,'#f4e8d0',.13,10)}}
 entities.push({kind:'decor',room:i,x,z,radius:.40,height:.9});
 const px=5.12,pz=-4.20,c=['#789460','#a58bb9','#f2d17b'][d.plant];
 m.cyl(px,0,pz,.23,.43,'#b48b68',.28,14);
 for(let j=0;j<6;j++){let a=j*1.047,xx=px+Math.cos(a)*.19,zz=pz+Math.sin(a)*.19,h=.66+(j%3)*.10;m.cyl(xx,.43,zz,.021,h-.43,'#6b8a53',.016,6);m.sphere(xx,h,zz,d.plant===0?.16:.085,c,.8,d.plant===0?1.3:.65,.8);if(d.plant===2)m.sphere(xx,h+.04,zz,.035,'#bd9257')}
 const ox=2.6,oz=-4.55;
 if(d.ornament===0){m.box(ox,0,oz,.06,.75,.06,'#9f7b52');m.box(ox,.68,oz,1.02,.68,.12,'#98734f');m.box(ox,.75,oz+.075,.86,.54,.04,'#c5d2b3');m.box(ox,.77,oz+.105,.84,.19,.02,'#8ba66d');m.sphere(ox+.22,1.12,oz+.11,.09,'#e9cf83',1,1,.15)}
 else if(d.ornament===1){m.box(ox,0,oz,.08,.77,.08,'#a17e54');m.sphere(ox,1,oz,.34,'#b18a57',1,1,.25);m.sphere(ox,1,oz+.08,.27,'#f0e3c6',1,1,.13);m.box(ox,1,oz+.122,.025,.15,.025,'#6b5543');m.box(ox+.065,.99,oz+.125,.13,.025,.025,'#6b5543')}
 else{m.box(ox,0,oz,.63,.54,.44,'#a88a6c');m.cyl(ox,.54,oz,.18,.31,'#ba897b',.23);m.cyl(ox,.85,oz,.23,.20,'#c79b89',.12)}
 entities.push({kind:'decor',room:i,x:ox,z:oz,radius:.35,height:1.3});
}
function estateConnected(i,j){return estateLinks.some(([a,b])=>(a===i&&b===j)||(a===j&&b===i))}
function estateWalls(m,i,center,local,wall,outdoor){
 for(let side of [-1,1])for(let axis of ['x','z']){
  let other=estateLayout.findIndex(c=>axis==='x'?c.x===center.x+side*12&&c.z===center.z:c.z===center.z+side*10&&c.x===center.x);
  let physical=other>=0&&estateConnected(i,other);if(other>=0&&i>other){if(physical)local.push({kind:'portal',room:i,dest:other,x:axis==='x'?side*5.03:0,z:axis==='z'?side*4.14:0,height:1.45,name:roomTitle(other),radius:0});continue}
  let ext=other<0,len=axis==='x'?10:12,edge=axis==='x'?6:5,gap=physical?2.5:0,seg=(len-gap)/2,h=outdoor?.76:ext&&side<0?1.47:.68,tone=wall;
  for(let sign of [-1,1]){let along=sign*(gap/2+seg/2),x=axis==='x'?side*edge:along,z=axis==='x'?along:side*edge;m.box(x,0,z,axis==='x'?.19:seg,h,axis==='x'?seg:.19,tone);m.box(x,h,z,axis==='x'?.28:seg,.09,axis==='x'?seg:.28,'#e3d4b8');if(!outdoor)for(let k=0;k<Math.floor(seg/.85);k++){let off=along-seg/2+.45+k*.85,xx=axis==='x'?side*edge:off,zz=axis==='x'?off:side*edge;m.box(xx,.16,zz,axis==='x'?.24:.60,.28,axis==='x'?.60:.24,'#baa58b')}}
  if(physical){let x=axis==='x'?side*edge:0,z=axis==='z'?side*edge:0,locked=!unlocked(i)||!unlocked(other);m.box(x,.036,z,axis==='x'?.56:2.4,.045,axis==='x'?2.4:.56,'#c0a47d');for(let q of [-1,1]){let xx=x+(axis==='z'?q*1.22:0),zz=z+(axis==='x'?q*1.22:0);m.box(xx,0,zz,.22,1.78,.22,'#ac9472');m.box(xx,1.74,zz,.29,.13,.29,'#e1cbab')}m.box(x,1.82,z,axis==='x'?.30:2.65,.12,axis==='x'?2.65:.30,'#d1b18b');
   if(locked){m.box(x,.07,z,axis==='x'?.18:2.18,1.68,axis==='x'?2.18:.18,'#96704c');for(let q of [-.62,.62]){let xx=x+(axis==='z'?q:0),zz=z+(axis==='x'?q:0);m.box(xx,.25,zz,axis==='x'?.24:.78,1.12,axis==='x'?.78:.24,'#bc9469')}m.sphere(x+(axis==='x'?.15:.76),1.0,z+(axis==='z'?.15:.76),.078,'#e5c36f')}
   local.push({kind:'portal',room:i,dest:other,x:axis==='x'?side*5.03:0,z:axis==='z'?side*4.14:0,height:1.45,name:roomTitle(other),radius:0})
  }
 }
}
function estateHall(dst,center,state,entities){
 const m=new Mesh(),local=[];m.box(0,-.35,0,12,.35,10,'#917c60');m.box(0,-.06,0,11.96,.06,9.96,'#c4ad88');floorDetail(m,0,0);richRug(m,0,0,2.15,5.3,'#a97e68');estateWalls(m,8,center,local,'#dccbad',false);
 // Staircase is a separate, believable access to the original attic, rather than a bathroom passage.
 let x=-3.8,z=3.0;for(let j=0;j<6;j++){m.box(x,.05+j*.17,z-j*.27,1.35,.20,1.35,'#a47b54');m.box(x,.22+j*.17,z-j*.27,1.44,.055,1.38,'#d0ab7c')}for(let side of [-1,1]){for(let q=0;q<4;q++)m.box(x+side*.72,.10+q*.23,z-q*.40,.075,.75,.075,'#b08a63');m.box(x+side*.72,.75,z-.55,.10,.09,2.3,'#c9a479')}
 local.push({kind:'stairs',room:8,dest:4,x:-3.8,z:3.84,height:1.7,name:'Escada para o sótão',radius:.60});tallPlant(m,4.85,0,3.8,7);tallPlant(m,-4.85,0,-3.8,9);
 translateInto(dst,m,center.x,center.z);for(let e of local){e.x+=center.x;e.z+=center.z;entities.push(e)}
}
// Permanent lamps are real 3D fixtures, not UI overlays. The glass and
// fabric mesh is drawn separately so it can become luminous at dusk.
function estateLighting(layout){
 const base=new Mesh(),glow=new Mesh();
 layout.forEach((center,i)=>{
  const outside=i===2||i===7;
  for(const sign of [-1,1]){
   const x=center.x+sign*(outside?4.9:5.25),z=center.z+sign*(outside?3.65:1.8);
   if(outside){
    base.cyl(x,.025,z,.23,.10,'#857a65',.19,12);
    base.cyl(x,.125,z,.075,.92,'#4d554b',.045,12);
    base.cyl(x,1.03,z,.17,.10,'#635f4e',.19,12);
    glow.cyl(x,1.13,z,.135,.24,'#e8c080',.135,12);
    for(let k=0;k<4;k++){const a=k*Math.PI/2;base.box(x+Math.cos(a)*.147,1.12,z+Math.sin(a)*.147,.033,.27,.033,'#4c5145')}
    base.cyl(x,1.37,z,.21,.10,'#4c5145',.095,12);base.sphere(x,1.49,z,.065,'#8d7b53');
   }else{
    base.cyl(x,.02,z,.20,.075,'#806149',.17,12);
    base.cyl(x,.095,z,.036,1.38,'#9f764b',.026,10);
    base.cyl(x,1.43,z,.11,.075,'#ba9c66',.13,12);
    glow.cyl(x,1.505,z,.29,.29,'#e7c68d',.17,18);
    base.cyl(x,1.495,z,.30,.025,'#92704e',.30,18);
    base.cyl(x,1.79,z,.176,.025,'#a68554',.176,18);
    base.sphere(x,1.842,z,.045,'#b89a65');
   }
  }
 });
 return {base,glow};
}
function estateGround(m){m.box(6,-.54,-5,62,.16,53,'#718c4c');m.box(2,-.37,-5,41,.13,41.0,'#c1b99d');for(let i=0;i<27;i++){let x=-25+i*1.78,z=17.4;m.box(x,-.35,z,1.64,.05,1.26,'#c8c4ab')}for(let j=0;j<140;j++){let x=6+(seeded(j*4+2)-.5)*59,z=-5+(seeded(j*4+4)-.5)*50;if(Math.abs(x-2)<20.5&&Math.abs(z+5)<20.5)continue;let s=.12+seeded(j+4)*.22;m.box(x,-.365,z,s,.014,s*.65,['#849f59','#a6b46b','#648443'][j%3])}for(let j=0;j<7;j++){let x=-21+j*7.8;tree(m,x,-28.0,1.25,j+1,-.36);bush(m,x,18,.56,j+1,-.36)}for(let side of [-1,1])for(let j=0;j<7;j++)bush(m,6+side*28,-24+j*6,.69,j+3,-.33)}

// The same avatar proportions apply to exploration and to the childhood flashback.
function avatarPerson(m,x,z,avatar,phase=0,moving=false,pose=null){const female=avatar==='woman',hair=female?'#50382d':'#624a37',shirt=female?'#a5706c':'#709083';person(m,x,z,shirt,hair,phase,moving,pose);const bob=moving?Math.sin(phase*10)*.022:0;if(female){m.sphere(x,1.52+bob,z-.09,.207,hair,.96,1.00,.85);m.sphere(x,1.34+bob,z-.14,.17,hair,.88,1.45,.75);m.sphere(x-.15,1.42+bob,z+.04,.072,hair,.7,1.9,.8);m.sphere(x+.15,1.42+bob,z+.04,.072,hair,.7,1.9,.8);m.sphere(x,1.22+bob,z-.21,.10,hair,.8,1.4,.7)}}
function cinemaActor(m,x,z,kind,angle,scale,t,talking=false,pose=null){const a=new Mesh();let bob=Math.sin(t*.003)*.009;if(kind==='grandma'){person(a,0,0,'#9d7b9a','#c5bdb3',0,false,pose);a.sphere(0,1.54,-.07,.20,'#c5bdb3',1,.85,.88);a.sphere(0,1.62,-.19,.115,'#bab3aa',.95,1,.9);a.cyl(0,.45,0,.29,.42,'#7b675f',.22,14);a.box(0,.86,.225,.27,.29,.035,'#e6d6ba');a.box(0,1.02,.25,.055,.13,.028,'#a7865b');for(let k of [-1,1]){a.box(k*.067,1.455,.187,.10,.055,.012,'#897568');a.box(k*.067,1.463,.199,.076,.039,.008,'#d1c8b9')}a.box(0,1.47,.20,.04,.014,.012,'#897568')}else avatarPerson(a,0,0,kind,0,false,pose);if(talking)a.sphere(0,1.376,.179,.033,'#955d50',1,.22+Math.abs(Math.sin(t*.013))*.45,.32);const c=Math.cos(angle),s=Math.sin(angle);for(let i=0;i<a.data.length;i+=6){let u=a.data[i]*scale,v=a.data[i+2]*scale;m.data.push(x+u*c+v*s,a.data[i+1]*scale+bob,z-u*s+v*c,a.data[i+3],a.data[i+4],a.data[i+5])}}
