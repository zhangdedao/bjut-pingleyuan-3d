'use strict';
const T=THREE, $=id=>document.getElementById(id), V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)), lerp=(a,b,t)=>a+(b-a)*t, TAU=Math.PI*2;
let seed=97532;
function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
const scene=new T.Scene(), camera=new T.PerspectiveCamera(54,innerWidth/innerHeight,.14,6900);
let renderer;
try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',logarithmicDepthBuffer:true});}
catch(error){$('loading').textContent='此浏览器无法启动 WebGL。请在启用硬件加速的桌面浏览器中打开。';throw error;}
$('world').appendChild(renderer.domElement);
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const world=new T.Group(), replay=new T.Group();
scene.add(world,replay);
const fog=new T.FogExp2('#bed0dc',.00032);scene.fog=fog;
const hemi=new T.HemisphereLight('#daeefe','#929b79',2.0);scene.add(hemi);
const sunlight=new T.DirectionalLight('#fff4dd',3.0);sunlight.castShadow=true;scene.add(sunlight,sunlight.target);
Object.assign(sunlight.shadow.camera,{left:-722,right:722,top:645,bottom:-645,near:11,far:2280});
sunlight.shadow.bias=-.00016;sunlight.shadow.normalBias=.39;sunlight.shadow.radius=2;
sunlight.shadow.autoUpdate=false;
const skyUniforms={top:{value:new T.Color('#4f89c4')},horizon:{value:new T.Color('#d6e7ed')},sunTint:{value:new T.Color('#fff1d7')},sunDir:{value:V(-.6,.65,.35)},clock:{value:0},clouds:{value:1},snowCloud:{value:0},panorama:{value:null},panoramaMix:{value:0},dayPhase:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(1900,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyUniforms,fog:false,
vertexShader:`varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
fragmentShader:`varying vec3 v; uniform vec3 top,horizon,sunTint,sunDir;uniform float clock,clouds,panoramaMix,dayPhase,snowCloud;uniform sampler2D panorama;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.0-2.0*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.0),u.x),u.y);}
float fb(vec2 p){return n(p)*.52+n(p*2.01)*.25+n(p*4.07)*.125+n(p*8.11)*.065+n(p*16.2)*.04;}
void main(){vec3 d=normalize(v);float h=max(0.0,d.y);vec3 c=mix(horizon,top,pow(h,.50));float sd=max(0.0,dot(d,sunDir));c+=sunTint*(pow(sd,32.)*.17+smoothstep(.99976,.99994,sd)*3.);
vec2 p=d.xz/max(.18,h)*2.8+vec2(clock*.004,0.);float f=fb(p+vec2(fb(p*.46),0.));float cl=smoothstep(.49,.69,f)*smoothstep(.015,.27,h)*clouds;
c=mix(c,mix(horizon,sunTint,.40)*1.13,cl*.76);
vec2 coords=vec2(atan(d.z,d.x)*.1591549431+.5,asin(clamp(d.y,-1.,1.))*.3183098862+.5);
vec3 realSky=texture2D(panorama,coords).rgb;
realSky=mix(realSky*vec3(.96,1.01,1.09),realSky*vec3(1.31,.81,.56),dayPhase);
realSky=mix(realSky, mix(horizon*vec3(.77,.94,1.27),realSky,.65),1.-smoothstep(.009,.19,d.y));
c=mix(c,realSky,panoramaMix*smoothstep(-.07,.16,d.y));
vec3 cloudTone=mix(horizon,vec3(dot(c,vec3(.2126,.7152,.0722))),.32)*vec3(.91,.96,1.);
c=mix(c,cloudTone,snowCloud*.86);
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));
sky.frustumCulled=false;sky.renderOrder=-100;scene.add(sky);

function texture(base,kind,size=512){
 const c=document.createElement('canvas');c.width=c.height=size;const ctx=c.getContext('2d'), img=ctx.createImageData(size,size);
 const [r,g,b]=base;
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4;
  const low=4*Math.sin(x/size*TAU*3+y/size*TAU*2)+3*Math.sin(y/size*TAU*4-x/size*TAU)+2*Math.sin(x/size*TAU*15)*Math.cos(y/size*TAU*12);
  let q=(rnd()-.5)*(kind==='grass'?32:kind==='asphalt'?28:14)+low;
  if(kind==='grass'&&rnd()<.10)q-=12;
  img.data[i]=r+q;img.data[i+1]=g+q;img.data[i+2]=b+q;img.data[i+3]=255;
 }
 ctx.putImageData(img,0,0);
 if(kind==='paver'||kind==='brick'){
  const rows=kind==='brick'?12:8, cols=kind==='brick'?6:8, wy=size/rows,wx=size/cols;
  for(let y=0;y<rows;y++)for(let x=-1;x<cols;x++){
   const l=x*wx+(kind==='brick'&&y%2?wx/2:0), j=y*wy;
   ctx.fillStyle=rnd()>.55?`rgba(28,36,30,${rnd()*.085})`:`rgba(255,255,240,${rnd()*.15})`;ctx.fillRect(l,j,wx,wy);
   ctx.strokeStyle=kind==='brick'?'rgba(218,209,180,.37)':'rgba(60,63,54,.21)';ctx.lineWidth=kind==='brick'?1.8:2.2;
   ctx.strokeRect(l,j,wx,wy);
  }
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());return t;
}
const m=(color,options={})=>new T.MeshStandardMaterial({color,roughness:.83,...options});
const surf=(rgb,kind)=>{const a=texture(rgb,kind);return m('#ffffff',{map:a,bumpMap:a,bumpScale:kind==='brick'?.085:kind==='grass'?.12:.045});};
const M={
 grass:surf([78,107,52],'grass'), darker:surf([69,97,51],'grass'), city:surf([119,121,103],'paver'),
 paver:surf([169,163,145],'paver'), plaza:surf([179,173,155],'paver'), asphalt:surf([75,81,81],'asphalt'),
 lightAsphalt:surf([99,104,100],'asphalt'), curb:m('#b7b6a8'), white:m('#e5dfca'), lane:m('#dabb73'),
 pale:surf([178,174,159],'paver'), cream:surf([196,188,170],'paver'), ivory:surf([208,205,192],'paver'),
 brick:surf([150,86,66],'brick'), ochre:surf([167,114,83],'brick'), coral:surf([179,97,77],'brick'),
 greenRoof:surf([109,125,109],'paver'), roof:surf([157,155,143],'paver'), gravel:surf([121,119,106],'asphalt'),
 trim:m('#bcb9ac',{roughness:.62}), offwhite:m('#e1dcd1'), frame:m('#3b4a47',{metalness:.55,roughness:.48}),
 carbon:m('#383e45',{roughness:.46,metalness:.42}), dark:m('#253833'), steel:m('#bac3c4',{metalness:.55,roughness:.35}),
 chrome:m('#dfdfd7',{metalness:.55,roughness:.3}), bronze:m('#99402e',{metalness:.26,roughness:.48}),
 tread:m('#bc6555'), treadLite:m('#c97460'), pitch:m('#598649'), pitchA:m('#598149'), pitchB:m('#668f4c'),
 sportBlue:m('#3668a6',{roughness:.84}), sportGreen:m('#369178',{roughness:.85}), sportAqua:m('#47a2a6',{roughness:.85}), sportRed:m('#ad695d'), timber:m('#765843',{roughness:.63}),
 bark:m('#87755b',{roughness:.95}), lamp:m('#fff2c6',{emissive:'#ffc37e',emissiveIntensity:.05}),
 leaf:new T.MeshStandardMaterial({color:'#ffffff',roughness:.86,vertexColors:true,side:T.DoubleSide}),
 blades:m('#9caa5e',{side:T.DoubleSide}), text:m('#f2eace'), dirt:m('#9b8967')
};
// BJUT-P2: shared materials and landmark lighting
const nightEmissiveEntries=[];
function registerNightEmissive(mat,{day,gold,night,rain}){
 mat.emissiveIntensity=day;
 nightEmissiveEntries.push({mat,day,gold,night,rain});
 return mat;
}
const energyWallFinish=m('#b96148',{roughness:.89});
const M_EXTRA={
 dormBayGlass:m('#527b72',{metalness:.28,roughness:.28,side:T.DoubleSide}),
 tentMat:m('#f0efe9',{roughness:.58,side:T.DoubleSide}),
 blueVault:m('#2e6ab4',{metalness:.42,roughness:.36,side:T.DoubleSide}),
 greenGlass:m('#4b8272',{metalness:.48,roughness:.24,transparent:true,opacity:.85,side:T.DoubleSide}),
 canopyGlass:m('#a4c8d3',{transparent:true,opacity:.68,roughness:.21,metalness:.16,depthWrite:false}),
 zhixinRoof:m('#82939a',{metalness:.57,roughness:.32}),
 dormLinkRoof:m('#607c80',{metalness:.48,roughness:.44,side:T.DoubleSide}),
 gableSeam:m('#52778a',{metalness:.54,roughness:.33}),
 dormGable:m('#3f6378',{metalness:.64,roughness:.35,side:T.DoubleSide}),
 diningGlass:m('#b1c9d1',{metalness:.10,roughness:.18,transparent:true,opacity:.61,depthWrite:false}),
 diningSlab:m('#d1d2cc',{side:T.DoubleSide}),
 skylightGlass:m('#8fb8d0',{roughness:.19,metalness:.38,side:T.DoubleSide}),
 pvMat:m('#243f66',{metalness:.58,roughness:.25}),
 directionEnamel:m('#184c3b',{roughness:.57,metalness:.22}),
 monumentGranite:m('#8c8985',{roughness:.77}),
 sundialBronze:m('#88633d',{metalness:.68,roughness:.38}),
 sundialCopper:m('#c08b59',{metalness:.70,roughness:.32,side:T.DoubleSide}),
 sculptureSilver:m('#e4ebed',{metalness:.72,roughness:.28}),
 grayStone:m('#9fa09c',{roughness:.85}),
 whiteFrame:m('#dcdfdb',{metalness:.32,roughness:.47}),
 rustRed:m('#7b2f27',{metalness:.42,roughness:.48}),
 brightRed:m('#a83024',{roughness:.55}),
 podOrange:m('#d8881c',{roughness:.58}),
 podGreen:m('#79a82b',{roughness:.58}),
 podRed:m('#b82a22',{roughness:.58}),
 arenaGalleryWall:m('#908b7d',{roughness:.91}),
 arenaGalleryRoof:m('#c4c2b7',{roughness:.90}),
 scienceCanopy:new T.MeshPhysicalMaterial({color:'#58727d',roughness:.30,metalness:.55,clearcoat:.56,clearcoatRoughness:.31}),
 wallBrick:M.brick,
 railDark:M.carbon,
 goldSign:m('#e5c46a',{metalness:.38,roughness:.54}),
 arenaGlow:registerNightEmissive(m('#758791',{roughness:.68,emissive:'#96d6ff'}),{day:0,gold:.21,night:1.7,rain:.16}),
 arenaWarmGlow:registerNightEmissive(m('#98958a',{roughness:.68,emissive:'#ffebd6'}),{day:0,gold:.21,night:1.7,rain:.15}),
 scienceGlow:registerNightEmissive(m('#88766b',{roughness:.66,emissive:'#ffe0bd'}),{day:0,gold:.19,night:1.5,rain:.11}),
 scienceSignGlow:registerNightEmissive(m('#88665e',{roughness:.66,emissive:'#ff865c'}),{day:0,gold:.16,night:1.5,rain:.09}),
 warmGlow:registerNightEmissive(m('#7c786d',{roughness:.42,metalness:.26,emissive:'#ffc778'}),{day:0,gold:.22,night:1.1,rain:.10}),
 hallGlow:registerNightEmissive(m('#807466',{roughness:.42,metalness:.24,emissive:'#ffc482'}),{day:0,gold:.24,night:1.15,rain:.10}),
 wallWash:registerNightEmissive(m('#8f8370',{roughness:.69,emissive:'#ffd59b'}),{day:0,gold:.17,night:1.35,rain:.12}),
};
const glassM=['#718494','#859496','#7b8e9d','#63737b','#8a9c9d','#829086'].map(color=>m(color,{metalness:.63,roughness:.22}));
const darkGlass=m('#36474e',{metalness:.44,roughness:.33});
const curtains=['#a4a8a0','#bbb3a0','#96958d'].map(color=>m(color,{metalness:.30,roughness:.48}));
const warmGlass=m('#b78b5e',{metalness:.39,roughness:.38});
const windowLit=m('#ffdf9f',{roughness:.36,emissive:'#ffad49',emissiveIntensity:.0});
let reflective=[...glassM,M.chrome,M.steel];
function environment(mode){
 if(qualityLevel==='basic'||!supportsHDR()||contextLost)return;
 const hc=document.createElement('canvas');hc.width=512;hc.height=256;const g=hc.getContext('2d');
 const colors=mode==='night'?['#18345b','#46546c','#191f24']:mode==='gold'?['#6786bc','#f1b98c','#78795e']:mode==='rain'?['#667988','#aebcc7','#6c6f65']:['#538dc5','#d9e9ed','#848969'];
 const grd=g.createLinearGradient(0,0,0,256);grd.addColorStop(0,colors[0]);grd.addColorStop(.51,colors[1]);grd.addColorStop(.53,colors[2]);grd.addColorStop(1,'#5c634f');g.fillStyle=grd;g.fillRect(0,0,512,256);
 if(mode!=='night'){const glow=g.createRadialGradient(166,75,0,166,75,62);glow.addColorStop(0,'#fff4da');glow.addColorStop(1,'#fff3cf00');g.fillStyle=glow;g.fillRect(90,0,160,148);}
 const tex=new T.CanvasTexture(hc);tex.colorSpace=T.SRGBColorSpace;tex.mapping=T.EquirectangularReflectionMapping;
 let pmrem;
 try{
  pmrem=new T.PMREMGenerator(renderer);
  const rt=pmrem.fromEquirectangular(photographedSky&&mode==='day'?photographedSky:tex);
  environment.last?.dispose();environment.last=rt;scene.environment=rt.texture;
 }catch(error){
  environment.last?.dispose();environment.last=null;scene.environment=null;
  console.warn('环境反射不可用，已保留基础光照',error);
 }finally{tex.dispose();pmrem?.dispose();}
 for(const a of reflective){a.envMapIntensity=mode==='night'?1.07:mode==='gold'?.85:.81;}
}

const unitBox=new T.BoxGeometry(1,1,1), unitCylinder=new T.CylinderGeometry(1,1,1,9), unitCone=new T.CylinderGeometry(.24,1,1,8);
const groups=new Map(),roadSurfaces=new WeakMap(), modelMeshes=[], obstacles=[], roadCuts=[], fieldCuts=[];
const dummy=new T.Object3D();
function queueInstance(geo,mat,cast,shade){
 const key=geo.id+':'+mat.id+':'+cast;
 let batch=groups.get(key);
 if(!batch){
  batch={geo,mat,cast,count:0,matrices:new Float32Array(64),colors:null};
  groups.set(key,batch);
 }
 if(batch.count*16===batch.matrices.length){
  const matrices=new Float32Array(batch.matrices.length*2);
  matrices.set(batch.matrices);batch.matrices=matrices;
  if(batch.colors){
   const colors=new Float32Array(batch.colors.length*2);
   colors.set(batch.colors);colors.fill(1,batch.colors.length);batch.colors=colors;
  }
 }
 dummy.matrix.toArray(batch.matrices,batch.count*16);
 if(shade){
  if(!batch.colors)batch.colors=new Float32Array(batch.matrices.length/16*3).fill(1);
  shade.toArray(batch.colors,batch.count*3);
 }
 batch.count++;
}
function instance(geo,mat,x,y,z,sx,sy,sz,angle=0,shade,cast=true){
 dummy.position.set(x,y,z);dummy.rotation.set(0,angle,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();
 queueInstance(geo,mat,cast,shade);
}
function b(mat,x,y,z,sx,sy,sz,ay=0,shade,cast=true){instance(unitBox,mat,x,y,z,sx,sy,sz,ay,shade,cast);}
function rod(mat,x,y,z,r,h,cast=true){instance(unitCylinder,mat,x,y,z,r,h,r,0,null,cast);}
function beam(mat,a,d,w,height=w,cast=true){
 const dx=d[0]-a[0],dy=d[1]-a[1],dz=d[2]-a[2],l=Math.hypot(dx,dy,dz);
 if(l<.02)return;
 if(Math.abs(dy)<.001){b(mat,(a[0]+d[0])/2,a[1],(a[2]+d[2])/2,l,height,w,-Math.atan2(dz,dx),null,cast);return;}
 dummy.position.set((a[0]+d[0])/2,(a[1]+d[1])/2,(a[2]+d[2])/2);dummy.quaternion.setFromUnitVectors(V(1,0,0),V(dx,dy,dz).normalize());dummy.scale.set(l,height,w);dummy.updateMatrix();
 queueInstance(unitBox,mat,cast,null);
}
function emitInstances(){
 for(const [key,{geo,mat,cast,count,matrices,colors}] of groups){
  const mesh=new T.InstancedMesh(geo,mat,0);
  mesh.count=count;mesh.castShadow=cast;mesh.receiveShadow=true;
  const transforms=matrices.length===count*16?matrices:matrices.slice(0,count*16);
  mesh.instanceMatrix=new T.InstancedBufferAttribute(transforms,16);
  if(colors){
   const tints=colors.length===count*3?colors:colors.slice(0,count*3);
   mesh.instanceColor=new T.InstancedBufferAttribute(tints,3);
  }
  mesh.computeBoundingSphere();world.add(mesh);prepareStaticStream(mesh);
  groups.delete(key);
 }
}
function avg(p){return p.reduce((v,q)=>[v[0]+q[0]/p.length,v[1]+q[1]/p.length],[0,0]);}
function boxOf(p){return [Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))];}
function ringContains(x,z,p){
 let inside=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const a=p[i],b=p[j];
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside;
}
const inPoly=(x,z,r)=>ringContains(x,z,r[0])&&!r.slice(1).some(p=>ringContains(x,z,p));
function intersectRect(r,x,z,pad=0){return x>=r[0]-pad&&x<=r[2]+pad&&z>=r[1]-pad&&z<=r[3]+pad;}
function mesh(positions,uv,mat,indices,cast=false){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));if(indices)g.setIndex(indices);
 g.computeVertexNormals();g.computeBoundingSphere();
 const o=new T.Mesh(g,mat);o.castShadow=cast;o.receiveShadow=true;world.add(o);return o;
}
function plate(r,y,mat,tile=6){
 const ns=r.map(p=>p.map(q=>new T.Vector2(q[0],q[1]))), tris=T.ShapeUtils.triangulateShape(ns[0],ns.slice(1));
 const points=r.flat();return mesh(points.flatMap(q=>[q[0],y,q[1]]),points.flatMap(q=>[q[0]/tile,q[1]/tile]),mat,tris.flatMap(([a,d,c])=>[c,d,a]));
}
function pyramidSkylight(cx,cz,hw,hd,baseY,riseRatio=.42){
 const rise=Math.min(hw,hd)*riseRatio,apex=[cx,baseY+rise,cz];
 const c2=[[cx-hw,cz-hd],[cx+hw,cz-hd],[cx+hw,cz+hd],[cx-hw,cz+hd]];
 const c3=c2.map(([x,z])=>[x,baseY,z]);
 const glass=new T.MeshPhysicalMaterial({color:'#7fa0a8',roughness:.16,metalness:.13,clearcoat:.32,transparent:true,opacity:.81,side:T.DoubleSide,forceSinglePass:true});
 const p=[],uv=[],idx=[];
 for(let i=0;i<4;i++){
  const a=c3[i],d=c3[(i+1)%4],k=p.length/3;
  p.push(a[0],a[1],a[2],d[0],d[1],d[2],apex[0],apex[1],apex[2]);
  uv.push(0,0,1,0,.5,1);idx.push(k,k+1,k+2);
 }
 const roof=mesh(p,uv,glass,idx,false);modelMeshes.push(roof);
 for(const a of c3)beam(M.steel,a,apex,.07,.09,false);
 rim(c2,M.steel,baseY,.1,.12);
 return roof;
}
function rim(points,mat,y,width=.22,height=.22){for(let i=0;i<points.length;i++){
 const a=points[i],d=points[(i+1)%points.length];beam(mat,[a[0],y,a[1]],[d[0],y,d[1]],width,height);
}}
function prism(r,y,h,mat,roofMat,cast=true){const p=[],uv=[],idx=[];
 for(const ring of r)for(let i=0;i<ring.length;i++){
  const a=ring[i],d=ring[(i+1)%ring.length],len=Math.hypot(d[0]-a[0],d[1]-a[1]);
  if(len<.08)continue;const k=p.length/3;
  p.push(a[0],y,a[1],d[0],y,d[1],d[0],y+h,d[1],a[0],y+h,a[1]);
  uv.push(0,y/2.5,len/2.5,y/2.5,len/2.5,(y+h)/2.5,0,(y+h)/2.5);
  idx.push(k,k+2,k+1,k,k+3,k+2);
 }
 const result=mesh(p,uv,mat,idx,cast);if(roofMat){const roof=plate(r,y+h,roofMat,6);roof.castShadow=cast;result.userData.roof=roof;}
 return result;
}
function ellipse(x,z,a,d,angle=0,count=96){
 return Array.from({length:count},(_,i)=>{const t=i/count*TAU,xx=a*Math.cos(t),zz=d*Math.sin(t);return [x+xx*Math.cos(angle)-zz*Math.sin(angle),z+xx*Math.sin(angle)+zz*Math.cos(angle)];});
}
function circleline(mat,x,z,rx,rz,y,w=.12,angle=0,steps=64){rim(ellipse(x,z,rx,rz,angle,steps),mat,y,w,.04);}
function sign(text,w,h,x,y,z,angle=0,ink='#eee2c4',back=null){
 const c=document.createElement('canvas');c.width=1024;c.height=192;const ctx=c.getContext('2d');
 if(back){ctx.fillStyle=back;ctx.fillRect(0,0,c.width,c.height);}
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=(text==='北京工业大学'?'100px KaiTi, STKaiti, "Noto Serif CJK SC", "Microsoft YaHei", serif':'700 100px "Noto Sans CJK SC", "Microsoft YaHei", sans-serif');
 ctx.fillStyle=ink;ctx.fillText(text,512,101,995);
 const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=8;
 const o=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.12,side:T.DoubleSide}));
 o.position.set(x,y,z);o.rotation.y=angle;world.add(o);return o;
}
function segmentDistance(x,z,a,d){
 const dx=d[0]-a[0],dz=d[1]-a[1],t=clamp(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1),0,1);
 return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz);
}
function streetStrip(p,w,y,mat,tile=5,road=null){
 const verts=p.flatMap((q,i)=>{
  const a=p[Math.max(0,i-1)],d=p[Math.min(p.length-1,i+1)];
  const joint=road?.trafficMap&&(i===0||i===p.length-1)?roadJointTangents.get(road.trafficMap.way+'/'+q.join(',')):null;
  const tx=joint?joint[0]:d[0]-a[0],tz=joint?joint[1]:d[1]-a[1],n=Math.hypot(tx,tz)||1;
  const dx=-tz*w/(2*n),dz=tx*w/(2*n);
  const surface=typeof y==="function"?y(q[0],q[1]):y;
  return [q[0]+dx,surface,q[1]+dz,q[0]-dx,surface,q[1]-dz];
 });
 const indices=[];for(let i=0;i<p.length-1;i++){let a=i*2;indices.push(a,a+2,a+1,a+1,a+2,a+3);}
 const u=[];for(let i=0;i<verts.length;i+=3)u.push(verts[i]/tile,verts[i+2]/tile);
 const o=mesh(verts,u,mat,indices);o.material.side=T.DoubleSide;
 if(road?.trafficMap&&mat===M.asphalt)o.userData.roadWay=road.trafficMap.way;
 return o;
}
function pointsAlong(p,step,callback){
 let dist=step*.4;
 for(let i=1;i<p.length;i++){
  const a=p[i-1],d=p[i],len=Math.hypot(d[0]-a[0],d[1]-a[1]); if(len<.01)continue;
  while(dist<len){const t=dist/len;callback(lerp(a[0],d[0],t),lerp(a[1],d[1],t),Math.atan2(d[1]-a[1],d[0]-a[0]));dist+=step;}
  dist-=len;
 }
}
function lamp(x,z,angle=0,h=4.9,base=0){
 if(base===0)sceneLampPositions.push([x+Math.cos(angle)*.7,z+Math.sin(angle)*.7,h]);
 rod(M.frame,x,base+h/2,z,.079,h);rod(M.carbon,x,base+.25,z,.16,.5);
 const dx=Math.cos(angle),dz=Math.sin(angle),top=base+h;
 beam(M.frame,[x,top,z],[x+dx*.9,top+.07,z+dz*.9],.085,.07);
 b(M.carbon,x+dx*.82,top+.06,z+dz*.82,.51,.13,.23,-angle);
 b(M.lamp,x+dx*.83,top-.012,z+dz*.83,.40,.044,.17,-angle,undefined,false);
}
function bench(x,z,angle){
 const dx=Math.cos(angle),dz=-Math.sin(angle),nx=-dz,nz=dx;
 for(let j=-1;j<=1;j++)b(M.timber,x+nx*j*.13,.46,z+nz*j*.13,1.84,.055,.105,angle);
 for(let j=0;j<3;j++)b(M.timber,x+nx*.22,.62+j*.105,z+nz*.22,1.84,.081,.05,angle);
 for(const s of [-.58,.58]){b(M.frame,x+dx*s,.23,z+dz*s,.07,.46,.32,angle);b(M.frame,x+dx*s+nx*.22,.60,z+dz*s+nz*.22,.052,.51,.052,angle);}
}
// A linear approach joins the two mapped western ground ways to the common deck.
// The tagged deck outline is mapped. Its height and the 105 m transition are estimates.
const roadJointTangents=new Map();
function prepareRoadJoints(){
 const ends=new Map();
 for(const r of DATA.roads.filter(r=>r.trafficMap)){
  const p=r.p;
  for(const i of [0,p.length-1]){
   const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],len=Math.hypot(b[0]-a[0],b[1]-a[1]);
   const key=r.name+'/'+p[i].join(','),records=ends.get(key)||[];
   records.push({key:r.trafficMap.way+'/'+p[i].join(','),dx:(b[0]-a[0])/len,dz:(b[1]-a[1])/len});
   ends.set(key,records);
  }
 }
 for(const pair of ends.values()){
  if(pair.length!==2)continue;
  const [a,b]=pair,sign=a.dx*b.dx+a.dz*b.dz>=0?1:-1;
  const dx=a.dx+b.dx*sign,dz=a.dz+b.dz*sign;
  roadJointTangents.set(a.key,[dx,dz]);roadJointTangents.set(b.key,[dx*sign,dz*sign]);
 }
}
function roadGradePoints(road) {
 const ramp=road.trafficMap?.ramp;
 if(!ramp)return road.p;
 const p=road.p.slice(),i=ramp===1?0:p.length-1,j=ramp===1?1:p.length-2;
 const a=p[i],b=p[j],t=Math.min(1,105/Math.hypot(b[0]-a[0],b[1]-a[1]));
 if(t<1)p.splice(Math.max(i,j),0,[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]);
 return p;
}
function roadHeightAt(road,x,z) {
 const base=roadSurfaces.get(road)??.13,ramp=road.trafficMap?.ramp;
 if(!ramp)return base;
 const i=ramp===1?0:road.p.length-1,j=ramp===1?1:road.p.length-2,a=road.p[i],b=road.p[j];
 const dx=b[0]-a[0],dz=b[1]-a[1],d=((x-a[0])*dx+(z-a[1])*dz)/(Math.hypot(dx,dz)||1);
 return lerp(4.72,base,clamp(d/105,0,1));
}
function mainRoadMarkings(r,pp) {
 const lanes=vehicleLanes(r),axes=[];
 for(let lane=1;lane<lanes;lane++)axes.push({offset:r.w*(lane/lanes-.5),median:!r.trafficMap.direction&&lane===lanes/2});
 const at=(x,z,a,off,along,dy)=> {
  const u=x-Math.sin(a)*off+Math.cos(a)*along,v=z+Math.cos(a)*off+Math.sin(a)*along;
  return [u,roadHeightAt(r,u,v)+dy,v];
 };
 for(const {offset,median} of axes) {
  if(median) {
   for(let i=1;i<pp.length;i++) {
    const a=pp[i-1],b=pp[i];
    beam(M.lane,[a[0],roadHeightAt(r,...a)+.017,a[1]],[b[0],roadHeightAt(r,...b)+.017,b[1]],.13,.018,false);
   }
  } else pointsAlong(pp,13,(x,z,a)=>beam(paintWhite,at(x,z,a,offset,-2.5,.018),at(x,z,a,offset,2.5,.018),.107,.014,false));
 }
}
function contextualBuilding(o) {
 const [x,z]=avg(o.polygon[0]),tile=cellSet(x,z),meta=o.exterior;
 const palette=meta.type==='apartments'?1:meta.type==='commercial'?4:2;
 if(meta.mall) {
  // OSM footprints enclose the common parking court between C and the A/B wings.
  // Visitor-guide storeys and historical frontage photographs inform this schematic facade.
  const shell=new T.Color('#6d7279');
  tile.walls.walls(o.polygon,o.h,shell,0);
  tile.roofs.polygon(o.polygon,o.h,cityRoofColors[2]);
  const ring=o.polygon[0],side=meta.mall==='C'?1:-1;
  let edge=0,score=0;
  for(let i=0;i<ring.length;i++) {
   const facing=(ring[(i+1)%ring.length][1]-ring[i][1])*side;
   if(facing>score){edge=i;score=facing;}
  }
  const a=ring[edge],b0=ring[(edge+1)%ring.length],dx=b0[0]-a[0],dz=b0[1]-a[1],depth=Math.hypot(dx,dz);
  const u=(a[0]+b0[0])/2,v=(a[1]+b0[1])/2,nx=dz/depth,nz=-dx/depth,angle=Math.atan2(dx,dz);
  b(M.steel,u+nx*.13,o.h*.78,v+nz*.13,.34,o.h*.25,depth*.93,angle,null,false);
  b(glassM[3],u+nx*.28,2.15,v+nz*.28,.38,3.64,depth*.60,angle,null,false);
  b(M.bronze,u+nx*.52,o.h*.65,v+nz*.52,.43,o.h*.35,Math.min(22,depth*.20),angle,null,false);
  sign('燕莎奥特莱斯 '+meta.mall+'座',Math.min(18,depth*.16),2.15,u+nx*.81,o.h*.66,v+nz*.81,Math.atan2(nx,nz),'#fff7dc');
  return;
 }
 tile.walls.walls(o.polygon,o.h,cityColors[palette],(meta.levels||Math.max(1,Math.round(o.h/3.15)))*3.08);
 tile.roofs.polygon(o.polygon,o.h,cityRoofColors[palette]);
}

function buildWestMetroEntry(){
 const o=DATA.metroC,[x,z]=o.point;
 const stone=m('#88857a',{roughness:.92}),clad=m('#b0b2ac',{metalness:.38,roughness:.57});
 const frame=m('#454a4c',{metalness:.58,roughness:.43});
 const glass=m('#77847f',{metalness:.65,roughness:.17});
 const blue=m('#25364a'),mapPanel=m('#e8e3cc');
 // The OSM point anchors the doorway. Photos show the glazed run south of the
 // entrance and a south-facing lift. Only the doorway has a surveyed map point.
 const north=z-5.4,south=z+10.6,d=16,mid=(north+south)/2,w=6.7;
 b(stone,x+w/2,.52,mid,w,1.0,d);
 b(frame,x+w/2,2.58,mid,w,3.14,d);
 b(clad,x+w/2,4.27,mid,w+.30,.27,d+.36);
 b(glass,x-.055,2.55,z+6.15,.14,2.80,8.47,0,null,false);
 for(let zz=z+2.05;zz<south;zz+=1.58)b(frame,x-.146,2.55,zz,.07,2.83,.07,0,null,false);
 for(let level=0;level<5;level++){
  const y=1.19+.61*level;
  b(clad,x-.11,y,z-3.76,.23,.51,3.15);
  b(clad,x+w/2,y,north-.08,w,.51,.17);
 }
 b(M.dark,x-.11,2.22,z,.20,2.98,2.82);
 b(clad,x-.83,4.22,z,1.77,.23,4.2);
 b(blue,x-.24,3.59,z,.26,.48,3.2);
 sign('北工大西门站  C口',3.0,.34,x-.385,3.60,z,-Math.PI/2,'#f6f3e1');
 const tread=.42,rise=.165;
 for(let i=0;i<6;i++){
  const xx=x-2.72+tread*i;
  b(stone,xx,(i+1)*rise/2,z,tread+.018,(i+1)*rise,3.66);
 }
 for(const side of [-1,1]) {
  const zz=z+side*1.86;
  beam(M.steel,[x-2.87,.99,zz],[x-.38,1.98,zz],.058,.058,false);
  for(const i of [0,2,5])rod(M.steel,x-2.72+tread*i,(i+1)*rise+.44,zz,.043,.88,false);
 }
 for(let zz=z+2.0;zz<south;zz+=1.3)rod(M.steel,x-.31,1.55,zz,.032,1.08,false);
 beam(M.steel,[x-.31,2.1,z+2.0],[x-.31,2.1,south],.053,.055,false);
 // Freestanding exit map at the edge of the steps.
 const boardZ=z+3.75;
 b(frame,x-1.14,1.04,boardZ,.19,2.07,1.48);
 b(mapPanel,x-1.25,1.08,boardZ,.042,1.42,1.34,0,null,false);
 sign('C  东南口',1.25,.23,x-1.29,1.91,boardZ,-Math.PI/2,'#efeadd');
 // The lift and ramp use the south side of the same enclosure.
 const liftX=x+3.72;
 b(frame,liftX,2.02,south+.19,3.0,3.83,.38);
 for(const side of [-1,1])b(M.steel,liftX+side*.471,1.53,south+.405,.90,2.46,.08);
 b(blue,liftX,3.35,south+.44,2.95,.43,.10);
 sign('北工大西门站  14号线',2.74,.31,liftX,3.36,south+.51,0,'#f7f0dc');
 b(stone,liftX,.15,south+1.08,2.94,.30,1.72);
 const run=3.60,end=south+1.9+run;
 const ramp=[[liftX-1.42,south+1.9],[liftX+1.42,south+1.9],[liftX+1.42,end],[liftX-1.42,end]];
 mesh(ramp.flatMap(([u,v],i)=>[u,i<2?.31:.065,v]),[0,1,1,1,1,0,0,0],stone,[2,1,0,3,2,0],false);
 for(const s of [-1,1]){
  const xx=liftX+s*1.49;
  beam(M.steel,[xx,1.16,south+1.9],[xx,.92,end],.05,.052,false);
  rod(M.steel,xx,.72,south+1.9,.035,.88,false);rod(M.steel,xx,.49,end,.035,.85,false);
 }
 o.bb=boxOf(o.polygon[0]);obstacles.push(o);
}

// The pitch, running oval and rectangular apron have different outlines.
// Model-space fit to the mapped pitch corners and the north/south site photographs.
const runningLayouts={
 '442375385':{label:'北田径场',centerX:63.62,outerX:44.18,innerX:36.9,upper:-252,lower:-152,northCap:35,southCap:31,lanes:7},
 '442375386':{label:'南田径场',centerX:97.55,outerX:43.10,innerX:35.95,upper:23.3,lower:123.5,northCap:36,southCap:35,lanes:7}
};
const trackPaint={north:m('#bb8b77',{roughness:.99,side:T.DoubleSide}),south:m('#d4b5a6',{roughness:.96,side:T.DoubleSide})};
function ovalAt(layout,offset){
 const half=layout.innerX+offset,margin=layout.outerX-half;
 const pts=[],count=44;
 for(const sign of [-1,1]){
  const base=sign<0?layout.upper:layout.lower,cap=(sign<0?layout.northCap:layout.southCap)-margin;
  for(let i=0;i<=count;i++){
   const a=i*Math.PI/count;
   pts.push([layout.centerX+sign*half*Math.cos(a),base+sign*cap*Math.sin(a)]);
  }
 }
 return pts;
}
function buildRunningSurface(field){
 const l=runningLayouts[field.id];if(!l)return;
 const north=field.id==='442375385',bb=boxOf(field.poly);
 const west=north?bb[0]-6.5:50.55,east=bb[2]+(north?9.5:7.5);
 const n=bb[1]-(north?2.5:5.5),s=bb[3]+(north?2:5.5);
 const apron=[[west,n],[east,n],[east,s],[west,s]];
 plate([apron],.124,north?M.tread:M.sportAqua,5).name=l.label+'外围缓冲区';
 const width=l.outerX-l.innerX;
 plate([ovalAt(l,width)],.146,M.tread,5).name=l.label+'塑胶跑道与端区';
 const pos=[],idx=[],uv=[];
 function ribbon(a,b,width){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.001)return;
  const ox=-dz/len*width*.5,oz=dx/len*width*.5,k=pos.length/3;
  for(const [x,z] of [[a[0]+ox,a[1]+oz],[b[0]+ox,b[1]+oz],[b[0]-ox,b[1]-oz],[a[0]-ox,a[1]-oz]]){
   pos.push(x,.158,z);uv.push(x*.25,z*.25);
  }
  idx.push(k,k+1,k+2,k,k+2,k+3);
 }
 for(let lane=0;lane<=l.lanes;lane++){
  const curve=ovalAt(l,width*lane/l.lanes);
  curve.forEach((p,i)=>ribbon(p,curve[(i+1)%curve.length],north?.060:.070));
 }
 // The north image shows worn curved lane marks around a strong rectangular turf edge.
 // The finish stripes are confined to the western straight, clear of the jump runway.
 const finish=l.lower-2.1,outer=l.centerX-l.outerX;
 ribbon([outer,finish],[outer+width,finish],.1);
 for(let lane=0;lane<l.lanes;lane++){
  const x=outer+lane*width/l.lanes,z=finish-3.3-lane*.63;
  ribbon([x,z],[x+width/l.lanes,z],.08);
 }
 mesh(pos,uv,north?trackPaint.north:trackPaint.south,idx).name=l.label+'弧道与直道分道线';
 fieldCuts.push([boxOf(apron),apron]);
}

// Turf outlines come from OSM ways 36945955 and 442375389. Their markings and
// alternating transverse strips are visible in the two local aerial enlargements.
// Mark dimensions follow IFAB Law 1. Portable goals are schematic, not surveyed.
const stadiumPitches=new Map();
const footballTurfY=.208;
function pitchFootprint(field){
 // Both mapped quadrilaterals run NW, SW, SE, NE in east/south coordinates.
 const [nw,sw,se,ne]=field.poly,center=avg(field.poly);
 const d=Math.hypot(sw[0]+se[0]-nw[0]-ne[0],sw[1]+se[1]-nw[1]-ne[1]);
 const forward=[(sw[0]+se[0]-nw[0]-ne[0])/d,(sw[1]+se[1]-nw[1]-ne[1])/d],right=[forward[1],-forward[0]];
 const sourceWidth=(Math.hypot(nw[0]-ne[0],nw[1]-ne[1])+Math.hypot(sw[0]-se[0],sw[1]-se[1]))/2;
 const sourceLength=(Math.hypot(nw[0]-sw[0],nw[1]-sw[1])+Math.hypot(ne[0]-se[0],ne[1]-se[1]))/2;
 const width=Math.min(68,sourceWidth-2),length=Math.min(105,sourceLength-2);
 const local=([x,z])=>[(x-center[0])*right[0]+(z-center[1])*right[1],(x-center[0])*forward[0]+(z-center[1])*forward[1]];
 const world=(x,z)=>[center[0]+right[0]*x+forward[0]*z,center[1]+right[1]*x+forward[1]*z];
 const turf=field.poly.map(p=>{const [x,z]=local(p);return [x*(1-1/sourceWidth),z*(1-1/sourceLength)];});
 return {id:field.id,center,right,forward,sourceWidth,sourceLength,width,length,turf,world,goals:[]};
}
function footballSurface(pitch) {
 const mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.94,side:T.DoubleSide});
 mat.extensions={derivatives:true};
 mat.name='足球草坪与场线';
 mat.customProgramCacheKey=()=>'football-grass-markings-v2';
 mat.onBeforeCompile=s=>{
  s.uniforms.pitchHalf={value:new T.Vector2(pitch.width/2,pitch.length/2)};
  s.uniforms.pitchSnow=seasonSnow;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 pitchMetres;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\npitchMetres=uv;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
   varying vec2 pitchMetres;
   uniform vec2 pitchHalf;
   uniform float pitchSnow;
   float soccerRect(vec2 p,vec2 halfSize){
    vec2 q=abs(p)-halfSize;
    return abs(length(max(q,0.))+min(max(q.x,q.y),0.));
   }
   float paintDistance(vec2 p){
    vec2 q=abs(p),toEnd=vec2(p.x,pitchHalf.y-q.y);
    float edge=soccerRect(p,pitchHalf);
    if(abs(p.x)<=pitchHalf.x)edge=min(edge,abs(p.y));
    edge=min(edge,abs(length(p)-9.15));
    edge=min(edge,max(0.,length(p)-.16));
    // Each rectangle shares one edge with the goal line.
    edge=min(edge,soccerRect(toEnd-vec2(0.,8.25),vec2(20.16,8.25)));
    edge=min(edge,soccerRect(toEnd-vec2(0.,2.75),vec2(9.16,2.75)));
    edge=min(edge,max(0.,length(toEnd-vec2(0.,11.))-.15));
    if(toEnd.y>=16.5)edge=min(edge,abs(length(toEnd-vec2(0.,11.))-9.15));
    if(q.x<=pitchHalf.x&&q.y<=pitchHalf.y)edge=min(edge,abs(length(q-pitchHalf)-1.));
    return edge;
   }
   float fieldNoise(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    vec4 n=fract(sin(dot(i,vec2(37.81,71.26))+vec4(0.,37.81,71.26,109.07))*4521.27);
    return mix(mix(n.x,n.y,f.x),mix(n.z,n.w,f.x),f.y);
   }`)
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=pitchMetres;
    float footprint=max(fwidth(p.x),fwidth(p.y));
    float wave=cos((p.y+pitchHalf.y)*3.14159265/(2.*pitchHalf.y/24.));
    float bands=smoothstep(-.065,.065,wave);
    vec3 grass=mix(vec3(.055,.181,.051),vec3(.133,.313,.079),bands);
    float detail=fieldNoise(p*29.);
    grass*=.93+.095*fieldNoise(p*.57)+.065*(detail-.5)*(1.-smoothstep(.035,.22,footprint));
    // Settled snow remains visible on the pitch. Clearer strips alongside the
    // paint make the footprint legible in the default winter view.
    float distanceToPaint=paintDistance(p);
    float drift=.72*fieldNoise(p*.099)+.28*fieldNoise(p*.39);
    float snow=pitchSnow*smoothstep(.29,.78,drift)*.89;
    snow*=mix(.37,1.,smoothstep(.16,.72,distanceToPaint));
    vec3 base=mix(grass,vec3(.77,.84,.88)*(.89+.10*drift),snow);
    // Retain physical 12cm stripes at walking distance and integrate subpixel
    // stripes over the fragment at overview distances to avoid flicker.
    float aa=clamp(footprint*.65,.012,2.6),radius=max(.060,min(footprint*.36,.53));
    float paint=1.-smoothstep(max(0.,radius-aa*.45),radius+aa*.65,distanceToPaint);
    diffuseColor.rgb=mix(base,vec3(.92,.935,.85),paint);
   `);
 };
 const vertices=[],uv=[];
 for(const [u,v] of pitch.turf){const [x,z]=pitch.world(u,v);vertices.push(x,footballTurfY,z);uv.push(u,v);}
 const turf=mesh(vertices,uv,mat,[0,1,2,0,2,3],false);turf.name='足球内场 '+pitch.id;
 turf.userData.pitch={width:pitch.width,length:pitch.length,osm:pitch.id};
 return turf;
}
let stadiumGoalAssets;
function goalAssets(){
 if(stadiumGoalAssets)return stadiumGoalAssets;
 const white=m('#f3f2e7',{roughness:.53,metalness:.22});
 const strands=new T.MeshBasicMaterial({color:'#d8d9c9',side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true});
 strands.extensions={derivatives:true};
 strands.name='足球门绳网';
 strands.customProgramCacheKey=()=>'football-three-sided-net-v2';
 strands.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 netCells;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nnetCells=uv;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 netCells;')
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec2 width=max(fwidth(netCells),vec2(.001));
    vec2 d=abs(fract(netCells+.5)-.5);
    vec2 line=1.-smoothstep(vec2(.029)-min(width*.50,vec2(.029)),vec2(.029)+width*.50,d);
    // Once many strands occupy a pixel, preserve their average coverage. A
    // fixed alphaTest would discard the whole rear and side panels at a distance.
    line=mix(line,vec2(.079),smoothstep(vec2(.47),vec2(1.15),width));
    float coverage=1.-(1.-line.x)*(1.-line.y);
    diffuseColor.a=coverage*.89;
   `);
 };
 const front=3.72,barY=2.50,rearFloor=2.05,rearTop=1.12;
 const rodPositions=[],rodIndices=[];
 function tube(a,b,r){
  const start=rodPositions.length/3,aa=new T.Vector3(...a),bb=new T.Vector3(...b);
  const axis=bb.clone().sub(aa).normalize(),cross=new T.Vector3(0,1,0);
  if(Math.abs(axis.y)>.9)cross.set(1,0,0);
  const u=axis.clone().cross(cross).normalize(),v=axis.clone().cross(u),sides=12;
  for(const p of [aa,bb])for(let i=0;i<sides;i++){
   const theta=i*2*Math.PI/sides,q=p.clone().addScaledVector(u,r*Math.cos(theta)).addScaledVector(v,r*Math.sin(theta));
   rodPositions.push(q.x,q.y,q.z);
  }
  for(let i=0;i<sides;i++){const j=(i+1)%sides;rodIndices.push(start+i,start+j,start+sides+i,start+j,start+sides+j,start+sides+i);}
 }
 for(const side of [-1,1]){
  const x=front*side;
  tube([x,0,0],[x,barY,0],.060);
  tube([x,barY,0],[x,2.32,rearTop],.040);
  tube([x,2.32,rearTop],[x,.065,rearFloor],.041);
  tube([x,.065,0],[x,.065,rearFloor],.048);
 }
 tube([-front,barY,0],[front,barY,0],.060);
 tube([-front,2.32,rearTop],[front,2.32,rearTop],.029);
 tube([-front,.065,rearFloor],[front,.065,rearFloor],.045);
 const frame=new T.BufferGeometry();frame.setAttribute('position',new T.Float32BufferAttribute(rodPositions,3));frame.setIndex(rodIndices);frame.computeVertexNormals();frame.computeBoundingSphere();
 const positions=[],uv=[],indices=[];
 function panel(a,b,c,d,w,h) {
  const i=positions.length/3;
  positions.push(...a,...b,...c,...d);uv.push(0,0,w/.125,0,w/.125,h/.125,0,h/.125);
  indices.push(i,i+1,i+2,i,i+2,i+3);
 }
 for(const s of [-1,1])panel([s*front,.085,0],[s*front,.085,rearFloor],[s*front,2.31,rearTop],[s*front,2.48,0],rearFloor,2.42);
 panel([-front,.085,rearFloor],[front,.085,rearFloor],[front,2.31,rearTop],[-front,2.31,rearTop],front*2,2.41);
 panel([-front,2.48,0],[front,2.48,0],[front,2.31,rearTop],[-front,2.31,rearTop],front*2,rearTop);
 const net=new T.BufferGeometry();
 net.setAttribute('position',new T.Float32BufferAttribute(positions,3));net.setAttribute('uv',new T.Float32BufferAttribute(uv,2));net.setIndex(indices);net.computeVertexNormals();net.computeBoundingSphere();
 return stadiumGoalAssets={white,strands,frame,net};
}
function pitchGoal(pitch,x,z,angle,training=false){
 const assets=goalAssets(),origin=pitch.world(x,z),yaw=Math.atan2(pitch.forward[0],pitch.forward[1])+angle;
 const name=training?'训练球门':'比赛球门';
 for(const [geo,mat,label] of [[assets.frame,assets.white,'门框'],[assets.net,assets.strands,'绳网']]){
  const mesh=new T.Mesh(geo,mat);mesh.position.set(origin[0],footballTurfY,origin[1]);mesh.rotation.y=yaw;
  if(training)mesh.scale.set(.47,.74,.67);
  mesh.name=pitch.id+' '+name+label;mesh.castShadow=label==='门框';mesh.receiveShadow=label==='门框';
  world.add(mesh);
 }
 pitch.goals.push({origin,yaw,training});
}
function buildFootballPitch(field){
 const p=pitchFootprint(field);
 p.mesh=footballSurface(p);stadiumPitches.set(field.id,p);
 for(const sign of [-1,1])pitchGoal(p,0,sign*p.length/2,sign>0?0:Math.PI);
 // The north-field enlargement shows portable practice goals placed along both touchlines.
 if(field.id==='36945955')for(const side of [-1,1])for(const end of [-1,1]){
  pitchGoal(p,side*(p.width/2+.18),end*p.length*.265,side*Math.PI/2,true);
 }
}

function buildGround(){
 plate([[[-6600,-6600],[6600,-6600],[6600,6600],[-6600,6600]]],-.095,M.city,14);
 for(const r of [...DATA.boundary,...DATA.west])plate(r,-.024,M.grass,7);
 // The earlier narrow forecourt lies wholly inside the second paved record.
 // Preserve geodata and routing; partition only the rendered ground material.
 const chuxin=DATA.plazas.map((p,i)=>({p,i})).filter(({p})=>p.name==='初心广场');
 const largest=chuxin.reduce((v,e)=>{const bb=boxOf(e.p.poly[0]);const area=(bb[2]-bb[0])*(bb[3]-bb[1]);return !v||area>v.area?{...e,area}:v;},null);
 // Web Mercator orthophoto and Baidu satellite: inset tree-obscured west and
 // south limits; keep the small observed pad on the east edge ungrass’ed.
 const lawn=[[-194.4,-264.9],[-144.9,-264.9],[-144.9,-234.6],[-149.8,-234.6],
             [-149.8,-227.0],[-144.9,-227.0],[-144.9,-199.0],[-194.4,-199.0]];
 DATA.plazas.forEach((p,i)=>{
  const mat=p.kind==='grass'?M.darker:p.kind==='parking'?M.lightAsphalt:M.plaza,y=.011+i*.00045;
  if(p.name==='初心广场'&&largest){
   if(i!==largest.i&&p.poly[0].every(v=>inPoly(v[0],v[1],largest.p.poly)))return;
   if(i===largest.i){
    const forecourt=plate([...p.poly,lawn.slice().reverse()],y,M.plaza,5);
    forecourt.name='初心广场 · 保留的硬质铺装';
    const turf=plate([lawn],y,M.darker,6);
    turf.name='初心广场 · 俯视核验草坪';return;
   }
  }
  plate(p.poly,y,mat,p.kind==='grass'?6:5);
 });
 DATA.roads.sort((a,d)=>+(a.bridge)-+(d.bridge)||a.w-d.w);
 prepareRoadJoints();
 const shuanglongJoints=new Map();
 for(const r of DATA.roads.filter(r=>r.bridge&&r.name==='双龙路')){
  for(const end of [r.p[0],r.p[r.p.length-1]]){
   const key=end.join(','),joint=shuanglongJoints.get(key);
   shuanglongJoints.set(key,{width:Math.min(r.w,joint?.width??r.w),count:(joint?.count??0)+1});
  }
 }
 DATA.roads.forEach((r,i)=>{
  const ped=['steps','path','footway','pedestrian','cycleway'].includes(r.type),large=!r.camp&&r.w>=6.5;
  const isShuanglong=r.bridge&&r.name==='双龙路';
  const y=r.bridge?(isShuanglong?4.72:4.62+(i%13)*.013):ped?.057+(i%20)*.0012:r.trafficMap?.137:.102+(i%23)*.0026;
  roadSurfaces.set(r,y);
  const pp=roadGradePoints(r),rise=r.trafficMap?.ramp;
  if(ped&&r.w<5)streetStrip(pp,r.w,y,M.paver,4);
  else{
   streetStrip(pp,r.w+(r.camp?2.1:1.5),rise?(x,z)=>roadHeightAt(r,x,z)-.027:y-.027,r.camp?M.paver:M.lightAsphalt,5,r);
   streetStrip(pp,r.w,rise?(x,z)=>roadHeightAt(r,x,z):y,M.asphalt,6,r);
   if(r.camp)for(let k=1;k<pp.length;k++){
    const a=pp[k-1],d=pp[k],len=Math.hypot(d[0]-a[0],d[1]-a[1]);if(len<1)continue;
    const rx=(d[1]-a[1])/len*r.w/2,rz=-(d[0]-a[0])/len*r.w/2;
    for(const s of [-1,1])beam(M.curb,[a[0]+rx*s,y+.08,a[1]+rz*s],[d[0]+rx*s,y+.08,d[1]+rz*s],.15,.11,false);
   }
  }
  for(let j=1;j<pp.length;j++)roadCuts.push([pp[j-1],pp[j],r.w*.5+(ped?.15:.75)]);
  if(r.trafficMap)mainRoadMarkings(r,pp);
  else if(large||r.name==='银杏大道')pointsAlong(pp,large?13:9,(x,z,a)=>{
   b(large?paintWhite:M.lane,x,y+.013,z,large?6:2.8,.015,.11,-a,undefined,false);
   if(r.w>9){const ox=Math.sin(a)*r.w*.43,oz=-Math.cos(a)*r.w*.43;for(const s of [-1,1])b(paintWhite,x+s*ox,y+.008,z+s*oz,10,.012,.097,-a,undefined,false);}
  });
  if(r.bridge){
   const capH=.52,pierH=y-.30-capH,spread=Math.min(r.w*.28,2.15);
   pointsAlong(pp,31,(x,z,a)=>{
    for(const s of [-1,1])rod(M.trim,x-s*Math.sin(a)*spread,pierH/2,z+s*Math.cos(a)*spread,Math.min(.49,r.w*.12),pierH);
    b(M.trim,x,pierH+capH/2,z,2.05,capH,r.w*.86+.35,-a);
   });
   const path=pp.map(([x,z])=>[x,z,r.w]);
   if(isShuanglong&&path.length>1){
    // Taper the wider section to meet the adjacent barrier at each surveyed endpoint.
    for(const [end,near] of [[0,1],[path.length-1,path.length-2]].reverse()){
     const p=path[end],q=path[near],joint=shuanglongJoints.get(p.slice(0,2).join(','));
     if(joint?.count!==2||joint.width===r.w)continue;
     const t=Math.min(.45,5/Math.hypot(q[0]-p[0],q[1]-p[1]));
     p[2]=joint.width;
     path.splice(Math.max(end,near),0,[lerp(p[0],q[0],t),lerp(p[1],q[1],t),r.w]);
    }
   }
   for(let j=1;j<pp.length;j++){
    const [ax,az]=pp[j-1],[dx,dz]=pp[j];
    beam(M.trim,[ax,y-.19,az],[dx,y-.19,dz],r.w+.20,.32,false);
   }
   for(const s of [-1,1]){
    const edge=path.map(([x,z,w],j)=>{
     const a=path[Math.max(0,j-1)],d=path[Math.min(path.length-1,j+1)];
     const dx=d[0]-a[0],dz=d[1]-a[1];
     const offset=s*(w*.5-.15)/(Math.hypot(dx,dz)||1);
     return [x-offset*dz,z+offset*dx];
    });
    for(let j=1;j<edge.length;j++){
     const [ax,az]=edge[j-1],[dx,dz]=edge[j],len=Math.hypot(dx-ax,dz-az);
     if(len<.02)continue;
     const a=-Math.atan2(dz-az,dx-ax),x=(ax+dx)/2,z=(az+dz)/2;
     b(M.pale,x,y+.51,z,len+.12,1.02,.34,a,null,false);
     b(M.steel,x,y+1.26,z,len+.12,.075,.082,a,null,false);
    }
    pointsAlong(edge,2.75,(x,z,a)=>b(M.steel,x,y+1.13,z,.052,.27,.054,-a,null,false));
   }
   pointsAlong(pp,28,(x,z,a)=>{
    const angle=a-Math.PI/2,dx=Math.cos(angle),dz=Math.sin(angle);
    const inset=Math.max(.10,r.w*.5-.54),lx=x-dx*inset,lz=z-dz*inset;
    if(bridgeLampPositions.some(light=>Math.hypot(light.x-lx,light.z-lz)<9))return;
    lamp(lx,lz,angle,4.9,y);
    bridgeLampPositions.push({x:lx,z:lz,y,angle:a,poolX:x-dx*r.w*.09,poolZ:z-dz*r.w*.09,width:r.w*.79});
   });
  }
 });
 // 统一运动区青绿外围缓冲底垫，消除单块地面贴合拼接时的 Z-fighting 闪烁
 for(const [ax,az,bx,bz,mat] of [
  [21.2,195.5,80.2,261.5,M.sportGreen],
  [110.2,159.5,225.8,232.8,M.sportGreen],
  [24.8,-82.2,122.8,-25.5,M.sportGreen]
 ]){
  plate([[[ax,az],[bx,az],[bx,bz],[ax,bz]]],.124,mat,5);
 }
 // 北区半排人造草缓冲底（z: -82.2..-59.5，匹配航拍草绿区）
 plate([[[24.8,-82.2],[122.8,-82.2],[122.8,-59.5],[24.8,-59.5]]],.136,M.pitchB,5);
 DATA.fields.forEach((f,i)=>{
  if(f.poly.length<3)return;const bb=boxOf(f.poly),cx=(bb[0]+bb[2])/2,cz=(bb[1]+bb[3])/2,w=bb[2]-bb[0],d=bb[3]-bb[1];
  const isBall=f.type==='soccer',isTrack=f.type==='track';
  if(isTrack){
   buildRunningSurface(f);return;
  }else if(isBall){
   buildFootballPitch(f);
  }else{
   const cy=f.type==='badminton'?.154:.156;
   const cMat=f.type==='badminton'?M.sportGreen:M.sportBlue;
   plate([f.poly],cy,cMat,5);
   const alongZ=d>w, a=alongZ?0:Math.PI/2;
   const X=(t,k)=>[cx+t*Math.cos(a)-k*Math.sin(a),cy+.018,cz+t*Math.sin(a)+k*Math.cos(a)];
   const sw=(alongZ?w:d)*.41,sd=(alongZ?d:w)*.44;
   if(sw<1||sd<1)return;
   function stripe(x,z,u,v){beam(M.white,X(x,z),X(u,v),.065,.018,false);}
   for(const s of [-1,1]){stripe(-sw,s*sd,sw,s*sd);stripe(s*sw,-sd,s*sw,sd);}
   stripe(-sw,0,sw,0);
   if(f.type==='basketball'){
    circleline(M.white,cx,cz,Math.min(sw*.58,1.8),Math.min(sw*.58,1.8),cy+.017,.066);
    for(const s of [-1,1]){
     const [xx,,zz]=X(0,s*(sd+.28));rod(M.steel,xx,1.6,zz,.065,3.15);
     b(M.offwhite,xx,3.1,zz,1.2,.64,.08,a,null,false);
     const [ex,,ez]=X(0,s*(sd-.35));circleline(M.bronze,ex,ez,.23,.23,2.99,.06,0,16);
     const ww=sw*.36,dd=sd*.35;stripe(-ww,s*(sd-dd),ww,s*(sd-dd));for(const t of [-1,1])stripe(t*ww,s*sd,t*ww,s*(sd-dd));
    }
   }else{
    for(const s of [-1,1]){stripe(-sw,s*sd*.53,sw,s*sd*.53);stripe(s*sw*.75,-sd,s*sw*.75,sd);const [xx,,zz]=X(s*sw,0);rod(M.frame,xx,.6,zz,.041,1.2);}
    const a0=X(-sw,0),d0=X(sw,0);beam(M.offwhite,[a0[0],1.02,a0[2]],[d0[0],1.02,d0[2]],.03,.04,false);
   }
  }
  fieldCuts.push([boxOf(f.poly),f.poly]);
 });
}
const facadeStyles={
 classic:[M.pale,M.greenRoof,M.cream,3.18,2.30,.66,.54],
 service:[M.cream,M.roof,M.trim,3.10,2.30,.60,.54],
 faculty:[M.ochre,M.roof,M.offwhite,3.48,2.35,.74,.57],
 dorm:[M.cream,M.greenRoof,M.offwhite,3.02,2.85,.73,.64],
 four:[M.coral,M.roof,M.offwhite,3.83,2.75,.68,.58],
 info:[M.pale,M.greenRoof,M.ivory,3.28,2.44,.70,.54],
 hotel:[M.cream,M.roof,M.steel,3.60,2.3,.71,.66],
 curve:[M.pale,M.greenRoof,M.ivory,3.60,2.38,.84,.57],
 science:[M.brick,M.roof,M.ochre,3.59,2.02,.68,.63],
 humanities:[M.coral,M.greenRoof,M.cream,3.52,2.78,.73,.70],
 art:[M.carbon,M.roof,M.offwhite,4.05,2.80,.59,.63],
 dining:[M.ochre,M.roof,M.offwhite,4.25,3.12,.82,.65],
 library:[M.ivory,M.roof,M.ivory,4.28,2.4,.82,.70],
 hall:[M.ivory,M.roof,M.pale,4.2,3.1,.80,.69],
 pool:[M.pale,M.steel,M.ivory,4.8,4.2,.80,.62],
 indoor:[M.pale,M.roof,M.ivory,4.65,3.55,.81,.68],
 student:[M.pale,M.greenRoof,M.ivory,4.05,2.88,.77,.58],
 research:[M.pale,M.greenRoof,M.ivory,3.80,2.45,.81,.69]
};
function roofDetails(poly,y,profile,complexity=1,rngOnly=false){
 const bb=boxOf(poly[0]),w=bb[2]-bb[0],d=bb[3]-bb[1];if(w<6||d<5)return;
 const cnt=clamp(Math.floor(w*d/155*complexity),1,30),cx=(bb[0]+bb[2])/2,cz=(bb[1]+bb[3])/2;
 for(let j=0,shown=0;j<cnt*4&&shown<cnt;j++){
  const x=lerp(bb[0]+1.7,bb[2]-1.7,rnd()),z=lerp(bb[1]+1.7,bb[3]-1.7,rnd());
  const full=j<3&&w>18&&d>15,wx=full?1.7+rnd()*2.1:.65+rnd()*1.55,dz=full?1.5+rnd()*1.9:.57+rnd()*1.15;
  if(![[x-wx,z-dz],[x+wx,z+dz],[x-wx,z+dz],[x+wx,z-dz]].every(([a,c])=>inPoly(a,c,poly)))continue;
  const sy=full?.75+rnd()*.62:.36+rnd()*.46;
  if(rngOnly){shown++;continue;}
  b(full?M.pale:M.trim,x,y+sy*.5,z,wx,sy,dz);
  b(M.steel,x,y+sy+.055,z,wx+.10,.11,dz+.10);
  if(full){for(let k=0;k<5;k++)b(M.frame,x,y+sy*.64,z+dz/2+.019,wx*.76,.027,.028);b(M.frame,x,y+sy+.15,z,wx*.58,.038,dz*.52);}
  shown++;
 }
 if(!rngOnly&&['classic','dorm','curve'].includes(profile)&&inPoly(cx,cz,poly)){
  if(w>d*2.3)for(let x=bb[0]+4;x<bb[2]-4;x+=4.5)if(inPoly(x,cz,poly))b(M.steel,x,y+.23,cz,.74,.42,1.2);
 }
}
function stepPlaza(x,z,y,width,depth,angle=0,steps=8,mat=M.cream){
 registerWalkSteps(x,z,width,depth,angle,y,steps);
 for(let i=0;i<steps;i++){
  const q=i/steps,dd=depth*(1-q),h=y*(i+1)/steps;
  b(mat,x+Math.sin(angle)*(dd-depth)/2,h/2,z+Math.cos(angle)*(dd-depth)/2,width,h,dd,angle);
 }
}
function glazedPanel(x1,z1,x2,z2,y,h,settings={}){
 const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz);if(len<2||h<.28)return;
 const ux=dx/len,uz=dz/len,angle=-Math.atan2(dz,dx),n=Math.max(1,Math.round(len/(settings.bay||1.85))),bay=len/n;
 const levels=Math.max(1,Math.round(h/(settings.floor||3.55))),step=h/levels;
 for(let j=0;j<n;j++){
  const d=bay*(j+.5),x=x1+ux*d,z=z1+uz*d;
  for(let f=0;f<levels;f++){
   const k=(j+f+3)%glassM.length,roll=rnd();
   const mat=settings.material||(roll<.033&&levels>2?windowLit:roll<.089?darkGlass:glassMaterial(settings.probe,k));
   const width=bay-.051,midY=y+(f+.5)*step;
   if(settings.glow){
    const inset=Math.min(settings.glowWidth,bay*.32),split=(width-inset)/2;
    b(mat,x-ux*inset/2,midY,z-uz*inset/2,width-inset,step-.073,.115,angle,null,false);
    b(settings.glow,x+ux*split,midY,z+uz*split,inset,step-.14,.101,angle,null,false);
   }else b(mat,x,midY,z,width,step-.073,.115,angle,null,false);
   if(roll>.86&&levels>2){
    const a=d-.21*bay,u=x1+ux*a+uz*.064,v=z1+uz*a-ux*.064;
    b(curtains[k%3],u,y+(f+.66)*step,v,bay*.38,step*.410,.036,angle,null,false);
   }
  }
  b(settings.fin||M.steel,x-ux*bay*.487,y+h/2,z-uz*bay*.487,settings.finW||.075,h+.10,settings.depth||.33,angle,null,false);
 }
 for(let f=0;f<=levels;f++){
  const height=y+f*step;
  beam(M.frame,[x1,height,z1],[x2,height,z2],.18,.102,false);
 }
}
function facade(o,style,opts={}){
 const [body,top,trim,floor,bay,ratio,vert]=style,r=o.polygon,h=o.h;
 const main=prism(r,0,h,body,top);main.userData.place=o.id;main.userData.roof.userData.place=o.id;modelMeshes.push(main,main.userData.roof);
 const floors=o.levels||Math.max(1,Math.round(h/floor)),step=(h-(opts.parapet??.75))/floors;
 for(const ring of r){
  for(let i=0;i<ring.length;i++){
   const a=ring[i],d=ring[(i+1)%ring.length],dx=d[0]-a[0],dz=d[1]-a[1],l=Math.hypot(dx,dz);
   if(l<1.35)continue;
   const ux=dx/l,uz=dz/l,nx=uz,nz=-ux,angle=-Math.atan2(dz,dx);
   const pos=(t,m)=>[a[0]+ux*t+nx*m,a[1]+uz*t+nz*m];
   if(l>2.4){
    for(const [yy,ww] of [[.29,.31],[h-.16,.30]]){
     const p=pos(.05,.07),q=pos(l-.05,.07);beam(trim,[p[0],yy,p[1]],[q[0],yy,q[1]],ww,.29,true);
    }
    if(['four','hotel','curve','art','research','humanities','science'].includes(o.profile)){
     for(let f=1;f<=floors;f++){
      const zc=f*step-.13,p=pos(.02,.1),q=pos(l-.02,.1);
      beam(o.profile==='science'?M.ochre:trim,[p[0],zc,p[1]],[q[0],zc,q[1]],.27,.17,false);
     }
    }
   }
   if(l<2.6)continue;
   const n=Math.max(1,Math.round((l-.50)/bay)),ww=(l-.49)/n,wh=step*vert;
   const skip=opts.skip?.(a,d,nx,nz,l)??false;if(skip)continue;
   for(let j=0;j<n;j++){
    const u=.245+(j+.5)*ww;
    const center=pos(u,.079),depth=pos(u,.131),inner=pos(u,.165);
    const wide=ww*ratio;
    for(let f=0;f<floors;f++){
     const anyDoor=f===0&&l>11&&j===Math.floor(n/2)&&i%3!==2;
     const y=f*step+(anyDoor?1.10:step*.53);
     const wh0=anyDoor?2.18:wh*(.93+rnd()*.09);
     b(M.frame,center[0],y,center[1],wide+.18,wh0+.15,.16,angle,null,false);
     const chance=rnd(),pool=(i+j+f+Math.floor(rnd()*3))%glassM.length;
     const g=chance<.049&&f>0?windowLit:chance<.17?darkGlass:chance<.22?warmGlass:glassM[pool];
     const authored=['four','dorm','science','research','hotel'].includes(o.profile);
     if(f===0&&anyDoor){
      const doorH=wh0*.74,transomH=wh0-doorH;
      b(M.bronze,depth[0],y-(wh0-doorH)/2,depth[1],wide*.82,doorH,.11,angle,null,false);
      if(transomH>.12)b(darkGlass,depth[0],y+doorH/2+transomH/2,depth[1],wide*.82,transomH,.1,angle,null,false);
     }else{
      b(g,depth[0],y,depth[1],wide,wh0,.105,angle,null,false);
     }
     if(authored&&rnd()<.21){
      const [ix,iz]=pos(u+(rnd()>.49?.27:-.27)*wide,.192);
      const ch=wh0*(rnd()>.35?.90:.44);
      b(curtains[(j+f)%3],ix,y+(wh0-ch)*.47,iz,wide*(.23+rnd()*.21),ch,.025,angle,null,false);
     }
     if(f===0&&anyDoor){
      const [ix,iz]=pos(u,.57);
      b(M.frame,ix,.09,iz,wide+.47,.17,.98,angle,null,false);
      const [px,pz]=pos(u,.259);
      b(M.chrome,px,y-.07,pz,.21,.043,.043,angle,null,false);
      const [cx2,cz2]=pos(u,1.3);
      b(M.steel,cx2,y+wh0/2+.45,cz2,wide+1.3,.12,1.5,angle,null,false);
      const [lx,lz]=pos(u,.98);
      b(M.cream,lx,.17,lz,wide+.6,.1,.92,angle,null,false);
     }
     if(wide>1.15)b(M.frame,inner[0],y,inner[1],.043,wh0,.055,angle,null,false);
     if(wh0>1.75)b(M.frame,inner[0],y+.17,inner[1],wide,.048,.051,angle,null,false);
     if(!['curve','library','art','hall'].includes(o.profile))b(trim,inner[0],y-wh0/2-.048,inner[1],wide+.18,.083,.24,angle,null,false);
     if(o.profile==='dorm'&&f>0&&rnd()<.22){
      const a=pos(u+wide*.48,.32);b(M.offwhite,a[0],y-.55,a[1],.62,.43,.37,angle);
      const c=pos(u+wide*.48,.53);b(M.frame,c[0],y-.55,c[1],.38,.23,.027,angle,null,false);
     }
    }
    if(o.profile==='four'&&j%3===0){const [x,z]=pos(u+wide*.60,.13);b(M.ivory,x,h*.5,z,.24,h-.6,.39,angle);}
   }
   if(i%2===0&&l>4){const [x,z]=pos(.18,.18);b(trim,x,h*.50,z,.24,h-.1,.28,angle,null,false);}
  }
 }
 rim(r[0],top,h+.19,.27,.41);
 if(!opts.noRoof)roofDetails(r,h,o.profile,1);
 return main;
}
function arenaRoofSection(o){
 const main=o.id==='438877647',spec=o.roofSection;
 const rx=spec.length/2,rz=spec.width/2;
 const radius=main?o.roofSpan/2:rz;
 const rise=main?spec.rise:5; // The practice hall's rise is visually estimated.
 const sphere=(radius*radius+rise*rise)/(2*rise);
 const slope=radius/(sphere-rise);
 const edgeRadius=a=>Math.hypot(rx*Math.cos(a),rz*Math.sin(a));
 // The central cap meets the cantilever without a crease. Exterior slopes are approximations.
 function height(r){
  if(r>radius)return o.h-rise-(r-radius)*slope;
  return o.h-r*r/(sphere+Math.sqrt(sphere*sphere-r*r));
 }
 return {rx,rz,radius,edgeRadius,height};
}

function arenaRoofMesh(o,section,get,main){
 const seg=main?192:120,nr=34,core=22;
 const pos=[...get(0,0,o.h)],uv=[0,0],idx=[];
 for(let j=1;j<=nr;j++){
  for(let i=0;i<seg;i++){
   const a=i*TAU/seg,end=section.edgeRadius(a);
   let r=end*j/nr;
   if(main)r=j<=core?section.radius*j/core:lerp(section.radius,end,(j-core)/(nr-core));
   const s=r/end;
   pos.push(...get(a,s,section.height(r)));
   uv.push(s*section.rx*Math.cos(a),s*section.rz*Math.sin(a));
   const here=1+(j-1)*seg+i,next=1+(j-1)*seg+(i+1)%seg;
   if(j===1)idx.push(0,next,here);
   else idx.push(here-seg,next,here,here-seg,next-seg,next);
  }
 }
 const material=metalShell(main);
 reflective.push(material);
 const roof=mesh(pos,uv,material,idx,true);
 roof.userData.place=o.id;
 modelMeshes.push(roof);
}

function arena(o){
 const p=o.polygon[0],bb=boxOf(p),cx=(bb[0]+bb[2])/2,cz=(bb[1]+bb[3])/2;
 let xx=0,zz=0,xz=0;for(const [x,z] of p){xx+=(x-cx)**2;zz+=(z-cz)**2;xz+=(x-cx)*(z-cz);}
 const angle=.5*Math.atan2(2*xz,xx-zz),co=Math.cos(angle),si=Math.sin(angle);
 const main=o.id==='438877647',base=main?4.65:2.7;
 const section=arenaRoofSection(o),{rx,rz}=section;
 const yAt=(a,s)=>section.height(s*section.edgeRadius(a));
 const get=(a,s,y)=>[cx+s*(rx*Math.cos(a)*co-rz*Math.sin(a)*si),y,cz+s*(rx*Math.cos(a)*si+rz*Math.sin(a)*co)];
 const skirt=ellipse(cx,cz,rx*1.018,rz*1.025,angle,112);
 prism([skirt],0,base,M.pale,M.paver);
 const wallPos=[],wallUV=[],wallIndices=[];
 const count=main?96:64;
 for(let j=0;j<count;j++){
  const a=j*TAU/count,k=2*j,next=2*((j+1)%count);
  wallPos.push(...get(a,.913,base),...get(a,.913,yAt(a,.913)-.13));
  wallUV.push(j/count,0,j/count,1);
  wallIndices.push(k,k+1,next,k+1,next+1,next);
 }
 const face=mesh(wallPos,wallUV,M.carbon,wallIndices,true);
 face.userData.place=o.id;modelMeshes.push(face);
 arenaRoofMesh(o,section,get,main);
 const roofPoint=(a,s,offset)=>get(a,s,yAt(a,s)+offset);
 // Rolled fascia, gutters and closely spaced short outriggers beneath the edge.
 for(const r of [1.003,.988,.970])for(let j=0;j<144;j++){
  const a=j/144*TAU,d=(j+1)/144*TAU;
  beam(r===1.003?M.chrome:M.steel,roofPoint(a,r,-.10),roofPoint(d,r,-.10),r===1.003?.25:.14,.27,false);
 }
 for(let start=0;start<144;start+=3){
  const glow=start%12===9?M_EXTRA.arenaWarmGlow:M_EXTRA.arenaGlow;
  for(let i=0;i<3;i++){
   const a=(start+i+(i===0?.22:0))/144*TAU,d=(start+i+1-(i===2?.22:0))/144*TAU;
   beam(glow,roofPoint(a,.986,-.36),roofPoint(d,.986,-.36),.105,.072,false);
  }
 }
 for(let j=0;j<(main?112:72);j++){
  const a=j/(main?112:72)*TAU;
  beam(M.frame,roofPoint(a,.927,-.44),roofPoint(a,1.004,-.21),.14,.20,false);
 }
 for(let j=0;j<(main?96:64);j++){
  const n=main?96:64,a=j/n*TAU,d=(j+1)/n*TAU;
  const eave=Math.min(yAt(a,.918),yAt(d,.918))-.25;
  const p=get(a,.918,0),q=get(d,.918,0);glazedPanel(p[0],p[2],q[0],q[2],base+.37,eave-base-.15,{bay:3,depth:.45,fin:M.carbon,floor:4,probe:'arena'});
  const c=get(a,.949,0);const top=yAt(a,.949)-.3;b(M.chrome,c[0],(base+top)*.5,c[2],.22,top-base,.41,-a-angle);
   if(j%2===0){
    const g=get(a,1,0);b(M.lamp,g[0],yAt(a,1)-.40,g[2],.48,.22,.35,-a-angle,null,false);
   }
   if(main&&j%6===2){
    const y=lerp(base,eave,.74),p=get(a,.929,y),q=get(d,.929,y);
    const span=Math.hypot(q[0]-p[0],q[2]-p[2])*.75;
    const rotation=-Math.atan2(q[2]-p[2],q[0]-p[0]),x=(p[0]+q[0])/2,z=(p[2]+q[2])/2;
    b(M.carbon,x,y,z,span,1.48,.13,rotation,null,false);
    for(let l=-5;l<=5;l++)b(M.steel,x,y+l*.12,z,span,.035,.20,rotation,null,false);
   }
  if(main&&j%8===0){
   const p=get(a,1.04,0),d=get(a,1.14,0);
   const x=(p[0]+d[0])/2,z=(p[2]+d[2])/2,rotation=-a+Math.PI/2-angle;
   stepPlaza(x,z,base,8.0,11.5,rotation,23,M.pale);
   stairRails(x,z,8.0,11.2,base,rotation);
  }
 }
 arenaGalleries(o,get,angle,base,main);
 if(main){
  const front=get(Math.PI*.52,.945,0);sign('奥 林 匹 克 体 育 馆',38,3.8,front[0],base+4.4,front[2]+1,.05,'#e6eadf');
  // 主馆东北部与热身馆西南部之间的空中封闭连桥
  const ba=[183.5,296.5],bb=[209.5,284.5],blen=Math.hypot(bb[0]-ba[0],bb[1]-ba[1]);
  const bx=(ba[0]+bb[0])/2,bz=(ba[1]+bb[1])/2,bang=-Math.atan2(bb[1]-ba[1],bb[0]-ba[0]);
  b(M.pale,bx,5.05,bz,blen,.52,7.2,bang);
  b(M.steel,bx,9.65,bz,blen+.6,.56,7.6,bang);
  for(const s of [-1,1]){
   const ox=Math.sin(bang)*s*3.45,oz=Math.cos(bang)*s*3.45;
   glazedPanel(ba[0]+ox,ba[1]+oz,bb[0]+ox,bb[1]+oz,5.32,4.1,{bay:2.4,floor:4.1,fin:M.carbon,depth:.22});
   for(const t of [.26,.74]){
    const px=lerp(ba[0],bb[0],t)+ox*.82,pz=lerp(ba[1],bb[1],t)+oz*.82;
    rod(M.pale,px,2.45,pz,.34,4.9);
   }
  }
 }
}
function library(o){
 const [x0,z0,x1,z1]=boxOf(o.polygon[0]),cx=(x0+x1)/2,cz=(z0+z1)/2,w=x1-x0,h=o.h;
 const shell=facade(o,facadeStyles.library,{noRoof:true,skip:(a,d,nx,nz,l)=>l>25});
 shell.material.side=T.DoubleSide;
 for(const s of [-1,1]){
  const z=s>0?z1:z0,mx=s>0?x0+w*.30:x0+w*.13,hTop=h-1.65,angle=s>0?0:Math.PI;
  b(M.ivory,cx,h-.74,z+s*1.05,w+.55,1.46,4.65);
  b(M.ivory,x0+w*.09,h*.49,z+s*1.21,w*.18,h*.98,3.64);
  b(M.ivory,x1-w*.068,h*.49,z+s*1.12,w*.128,h*.98,3.55);
  const glazedEnd=x1-w*.085,lo=w*.20;
  b(M.carbon,(mx+glazedEnd)/2,(hTop+5.9)/2,z+s*.56,glazedEnd-mx,hTop-5.9,1.30);
  glazedPanel(mx,z+s*1.55,glazedEnd,z+s*1.55,4.65,h-6.45,{bay:1.64,floor:4.55,fin:M.carbon,depth:.36,finW:.095,probe:'library',glow:M_EXTRA.warmGlow,glowWidth:.20});
  // The south entrance photo shows deep light-colored stone fins over the right-hand glazing.
  const finStart=s>0?x0+w*.48:mx+lo;
  for(let x=finStart;x<glazedEnd-.32;x+=1.56){
   const depth=s>0?1.05+.46*(x-finStart)/(glazedEnd-finStart):.83;
   b(whiteClad,x,(hTop+5.55)/2,z+s*(1.62+depth/2),.32,hTop-5.55,depth);
  }
  for(let j=0;j<10;j++){
   const y=6.42+j*.34;
   b(M.trim,x1-w*.246,y,z+s*2.18,w*.34,.112,.37);
  }
  b(M.ivory,x1-w*.245,4.95,z+s*3.85,w*.355,1.59,5.0);
  b(M.pale,x1-w*.245,4.12,z+s*4.39,w*.355,.38,5.43);
  const [dp,dq]=[cx-w*.195,cx+w*.057];
  glazedPanel(dp,z+s*2.14,dq,z+s*2.14,.30,4.46,{bay:1.89,fin:M.steel,floor:2.9,probe:'library'});
  stepPlaza(cx-w*.075,z+s*9,4.55,w*.36,18.2,angle,25,M.ivory);
  stairRails(cx-w*.075,z+s*9,w*.34,17.8,4.55,angle);
  if(s>0){
   verticalLabel('逸夫图书馆',x0+w*.10,h*.66,z+3.10);
   const english=sign('YIFU LIBRARY',9.2,1.65,x0+w*.077,h*.66,z+3.10,0,'#323d3b');
   english.rotation.z=-Math.PI/2;
   const ventBase=5.5,ventTop=h-1.55,ventX=x0+w*.178,ventWidth=w*.108;
   b(M.carbon,ventX,(ventBase+ventTop)/2,z+2.59,ventWidth,ventTop-ventBase,.13);
   for(let y=ventBase+.17;y<ventTop;y+=.35)b(M.pale,ventX,y,z+2.70,ventWidth,.065,.12,0,null,false);
  }else sign('逸夫图书馆',13,1.7,x0+w*.23,10.5,z-3.15,angle,'#272e2b');
 }
 for(const s of [-1,1]){
  const x=s>0?x1:x0;
  glazedPanel(x+s*.35,z0+13,x+s*.35,z1-13,4.2,h-6.6,{bay:1.58,floor:4.4,fin:M.frame,depth:.45,finW:.12,probe:'library',glow:M_EXTRA.warmGlow,glowWidth:.20});
  for(let z=z0+13.8;z<z1-13.2;z+=1.58){
   b(whiteClad,x+s*.86,(4.2+h-2.4)/2,z,1.28,h-6.6,.34,0,null,false);
  }
  b(M.cream,x+s*.6,1.63,cz,2.34,3.22,z1-z0);
 }
  // Roof glazing bounds were read from library_overlay.jpg and checked against the campus photograph.
  const roofDepth=z1-z0;
  for(const [left,north,right,south] of [[.300,.450,.695,.713],[.422,.181,.757,.289],[.762,.181,.810,.228],[.302,.254,.396,.414]]){
   const x=x0+(left+right)*w/2,z=z0+(north+south)*roofDepth/2;
   const ww=(right-left)*w,dd=(south-north)*roofDepth;
  b(M.frame,x,h+.37,z,ww+.30,.74,dd+.35);
  for(let i=-ww/2;i<ww/2;i+=2.04){
   for(let j=-dd/2;j<dd/2;j+=2.62){
    const ww0=Math.min(ww/2-i,2.04),dd0=Math.min(dd/2-j,2.62);
    b(glassM[(Math.abs(Math.round(i+j)))%3],x+i+ww0/2,h+.84,z+j+dd0/2,ww0-.072,.17,dd0-.076,0,null,false);
   }
   b(M.steel,x+i,h+.95,z,.083,.13,dd,0,null,false);
  }
  for(let i=-dd*.5;i<dd*.51;i+=2.62)b(M.chrome,x,h+.99,z+i,ww,.082,.091,0,null,false);
 }
 // Four pairs of roof enclosures are visible from the south. The parapets
 // surround dark equipment or service recesses; their heights are photo estimates.
 const rimWidth=.26;
 for(const [n,s] of [[.031,.121],[.231,.321],[.446,.539],[.664,.763]]){
  for(const [l,r] of [[.145,.255],[.770,.876]]){
   const x=x0+(l+r)*w/2,z=z0+(n+s)*roofDepth/2,ww=(r-l)*w,dd=(s-n)*roofDepth;
   const height=2.65;
   b(rubberRoof,x,h+.07,z,ww-.23,.14,dd-.23,0,null,false);
   for(const side of [-1,1]){
    b(whiteClad,x+side*(ww-rimWidth)/2,h+height/2,z,rimWidth,height,dd);
    b(whiteClad,x,h+height/2,z+side*(dd-rimWidth)/2,ww-2*rimWidth,height,rimWidth);
   }
   const ventWidth=ww*.71,ventDepth=dd*.40;
   b(M.frame,x,h+.49,z+dd*.12,ventWidth,.82,ventDepth);
   for(let k=-2;k<=2;k++)b(M.trim,x,h+.94,z+dd*.12+k*ventDepth/6,ventWidth-.15,.12,.09,0,null,false);
  }
 }
}
function science(o){
 const [x0,z0,x1,z1]=boxOf(o.polygon[0]),w=x1-x0,cx=(x0+x1)/2;
 // 工程资料给出室内外高差 0.6 m、二层层高 4.8 m、其余层高 3.9 m。
 const floorBase=f=>.6+f*3.9+(f>=2?.9:0);
 const mainH=floorBase(o.levels),podiumH=16.0;
 // 北侧低层体量及局部高区的平面边界按影像近似。
 const southRect=rectangle(x0,234.7,x1,z1);
 const northRect=rectangle(-234.2,z0,-178.0,236.5);
 const southObj={...o,polygon:[southRect],h:mainH,levels:o.levels};
 const northObj={...o,polygon:[northRect],h:podiumH,levels:4};
 facade(southObj,facadeStyles.science,{noRoof:true,skip:(a,d,nx,nz,l)=>l>w*.78&&nz>.75});
 recessedFacade(northObj,facadeStyles.science,{body:M.brick,top:M.roof});
 for(const s of [-1,1]){
  const x=cx+s*w*.355,p=x-w*.115,q=x+w*.115;
  b(M.brick,x,mainH*.465,z1-.36,w*.286,mainH*.93,2.5);
  b(M.brick,x,mainH*.935,z1-.36,w*.294,.62,2.6);
  // 首层石材基座与高窗柱廊
  b(M.pale,x,2.3,z1+.35,w*.288,4.6,1.35);
  for(let j=0;j<5;j++){
   const xx=lerp(p,q,(j+.5)/5);
   b(M.frame,xx,2.4,z1+1.04,2.85,3.2,.18,0,null,false);
   b(darkGlass,xx,2.4,z1+1.14,2.55,2.95,.14,0,null,false);
   // 二层标志性镂空红砖方格通风花格带
   b(M.carbon,xx,6.9,z1+.95,2.75,2.35,.22,0,null,false);
   for(let gx=-1;gx<=1;gx++)b(M.brick,xx+gx*.78,6.9,z1+1.10,.22,2.35,.24,0,null,false);
   for(let gy=-1;gy<=1;gy++)b(M.brick,xx,6.9+gy*.65,z1+1.10,2.75,.20,.24,0,null,false);
   for(let f=2;f<o.levels;f++){
    const yy=floorBase(f)+1.95;
    b(M.frame,xx,yy,z1+.89,2.82,2.24,.20,0,null,false);
    b(glassM[(f+j)%5],xx-0.64,yy,z1+1.04,1.18,1.98,.16,0,null,false);
    b(glassM[(f+j+1)%5],xx+0.64,yy,z1+1.04,1.18,1.98,.16,0,null,false);
    b(M.ochre,xx,yy-.99,z1+1.15,2.72,.10,.27,0,null,false);
    b(M.frame,xx,yy,z1+1.15,.12,2.04,.06,0,null,false);
   }
  }
 }
 const pw=w*.47;
 b(M.carbon,cx,mainH*.50,z1+.06,pw,mainH,2.1);
 taperedCurtainWall(cx,z1,pw,mainH,o.levels);
 // 局部两层退台位于主楼屋面。工程资料确定层数与檐高，平面范围按实拍近似。
 const crownW=w*.76,crownDepth=(z1-234.7)*.62;
 const crown=rectangle(cx-crownW/2,z1-crownDepth,cx+crownW/2,z1-.55);
 registerCampusShell(o,prism([crown],mainH,o.h-mainH,M.brick,M.roof));
 for(let level=o.levels;level<o.localLevels;level++){
  const y=floorBase(level)+1.95;
  for(let col=-8;col<=8;col++){
   const x=cx+col*crownW/18.5;
   b(M.frame,x,y,z1-.46,1.72,2.62,.16,0,null,false);
   b(glassM[(col+8)%5],x,y,z1-.36,1.49,2.40,.09,0,null,false);
  }
 }
 const northFaceZ=234.7;
 glazedPanel(cx+pw*.50,northFaceZ-.18,cx-pw*.50,northFaceZ-.18,podiumH+.1,mainH-podiumH,{bay:2.4,floor:3.9,fin:M.frame,depth:.2});
 // 顶部深褐格栅设备层与红字“北京工业大学”
 const crestW=pw*1.06,crestY=o.h-1.65;
 b(M.carbon,cx,crestY,z1-.8,crestW,2.6,5.8);
 for(let i=-20;i<=20;i++)b(M.bronze,cx+i*crestW/42,crestY,z1+2.18,.14,2.55,.22,0,null,false);
 sign('北京工业大学',27,4.1,cx,crestY-.1,z1+2.68,0,'#b83a2d');
 b(M_EXTRA.scienceSignGlow,cx,crestY-1.68,z1+2.72,26.5,.076,.115,0,null,false);
 // 顶部标志性双层微拱银灰钢格栅飞翼
 const wingSpan=w*.70, wingSeg=28;
 // Slender roof supports tie the top grille back to the raised facade.
 for(let i=-6;i<=6;i++){
  const t=i/6,xx=cx+t*wingSpan*.5,top=o.h+.15+(1-t*t)*1.45;
  beam(M.steel,[xx,o.h-.18,z1-4.4],[xx,top,z1-5.2],.16,.18);
 }
 for(const [dy,dzF,dzB] of [[o.h+.15,4.1,-5.2],[o.h+.95,3.5,-4.4]]){
  let prevF=null,prevB=null;
  for(let i=0;i<=wingSeg;i++){
   const t=i/wingSeg*2-1, xx=cx+t*wingSpan*.5, arch=(1-t*t)*1.45;
   const pf=[xx,dy+arch,z1+dzF], pb=[xx,dy+arch,z1+dzB];
   if(prevF){
    beam(M.steel,prevF,pf,.24,.18);
    beam(M.steel,prevB,pb,.24,.18);
     beam(M_EXTRA.scienceGlow,[prevF[0],prevF[1]-.135,prevF[2]],[pf[0],pf[1]-.135,pf[2]],.10,.082,false);
     beam(M_EXTRA.scienceGlow,[prevB[0],prevB[1]-.135,prevB[2]],[pb[0],pb[1]-.135,pb[2]],.10,.082,false);
   }
   if(i%2===0)beam(M.steel,pb,pf,.13,.16,false);
   prevF=pf;prevB=pb;
  }
 }
 roofDetails([crown],o.h,'science',.35);
 const front=z1+7;
 stepPlaza(cx,front,1.5,w*.43,12.4,0,12);
 scienceEntryCanopy(cx,z1,w*.60);
 // 日新广场北缘中轴三根主旗杆（国旗+两面校旗）
 for(const s of [-1,0,1]){
  const fx=cx+s*4.2, fz=z1+18.5;
  rod(M.chrome,fx,6.75,fz,.085,13.5);
  rod(M.pale,fx,.35,fz,.32,.70);
  const flag=new T.PlaneGeometry(2.35,1.52,24,12),m0=makeFlag(s);
  const obj=new T.Mesh(flag,m0);obj.position.set(fx+1.18,12.55,fz);obj.castShadow=true;world.add(obj);animFlags.push(obj);
 }
}
function humanities(o){
 const [x0,z0,x1,z1]=boxOf(o.polygon[0]),w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,h=o.h;
 recessedFacade(o,facadeStyles.humanities,{body:M.coral,top:M.darker,equipment:false,openEdge:(a,d0,nx,nz,l)=>l>w*.62&&nz>.75});
 // 生态绿色屋顶下沉0.25m避开女儿墙与弧梁共面闪烁
 plate([rectangle(x0+.45,z0+.45,x1-.45,z1-.45)],h-.24,M.darker,5);
 // 东西两侧厚重红砖实墙翼（高出屋面0.45m收口，与顶部弧梁闭合）
 for(const s of [-1,1]){
  const wx=cx+s*w*.425, ww=w*.152;
  b(M.coral,wx,(h+.45)*.5,z1+.35,ww,h+.45,4.2);
  for(const ox of [-1.1,1.1])b(glassM[1],wx+ox,h*.54,z1+2.48,.65,h*.68,.12,0,null,false);
 }
 // 真正的通高架空黑花岗岩门厅：仅保留天花顶板、两侧暗色壁柱及深退幕墙
 const hallW=w*.70;
 b(M.carbon,cx,7.9,z1-2.2,hallW,.65,6.2);
 for(const s of [-1,1])b(M.carbon,cx+s*hallW*.44,h*.38,z1-.1,hallW*.11,h*.76,4.2);
 glazedPanel(cx-hallW*.36,z1-4.8,cx+hallW*.36,z1-4.8,.45,7.2,{bay:2.55,fin:M.frame,floor:3.6});
 // 独立挺拔的门厅白色大圆柱（清晰立于架空前庭中）
 rod(M.ivory,cx-w*.065,4.1,z1-.55,.82,8.2);
 // 上部干挂浅灰石材主立面与3层成组窄竖条窗
 const upY=8.2, upH=h-upY-1.2;
 b(M.ivory,cx,upY+upH*.5,z1-.15,w*.56,upH,2.4);
 for(const rowY of [upY+2.4, upY+6.6, upY+10.8]){
  if(rowY>h-2.3)continue;
  for(const grp of [-18,-6,6,18])for(const k of [-1,0,1]){
   b(darkGlass,cx+grp+k*1.9,rowY,z1+1.08,.76,2.85,.14,0,null,false);
  }
 }
 // 顶部跨度全宽的赤陶红砖弧形大横梁（略高于屋面）+ 6根斜向拉梁
 const arcSeg=36;
 for(let i=0;i<=arcSeg;i++){
  const t=i/arcSeg,x=cx+(t-.5)*w,zz=z1+2.4+(1-4*(t-.5)**2)*4.4,yy=h-.55+(1-4*(t-.5)**2)*1.6;
  if(i>0){
   const r=(i-1)/arcSeg,px=cx+(r-.5)*w,pz=z1+2.4+(1-4*(r-.5)**2)*4.4,py=h-.55+(1-4*(r-.5)**2)*1.6;
   beam(M.coral,[px,py,pz],[x,yy,zz],2.2,2.1);
  }
 }
 for(let j=0;j<6;j++){
  const t=(j+.8)/6.6,x=cx+(t-.5)*w*.72,zz=z1+2.4+(1-4*(t-.5)**2)*4.4,yy=h-.55+(1-4*(t-.5)**2)*1.6;
  beam(M.coral,[x,yy-.2,zz],[x,h-1.8,z1+.1],.78,.95);
 }
 // 屋顶西半蓝色网格玻璃天窗与东半红砖斜切采光庭院
 const skyX=cx-w*.18,skyZ=cz+2,skyW=w*.23,skyD=d*.42;
 b(M.frame,skyX,h+.45,skyZ,skyW+.5,.9,skyD+.5);
 for(let i=-skyW/2;i<skyW/2;i+=2.2)for(let j=-skyD/2;j<skyD/2;j+=2.2){
  b(glassM[0],skyX+i+1.1,h+.95,skyZ+j+1.1,2.05,.18,2.05,0,null,false);
 }
 const eastC=cx+w*.16;
 b(M.coral,eastC,h+.75,cz+2,w*.26,1.5,d*.46);
 b(M.carbon,eastC,h+.80,cz+2,w*.22,1.56,d*.36);
 for(let x=eastC-w*.10;x<=eastC+w*.10;x+=1.8)b(M.bronze,x,h+1.52,cz+2,.28,.45,d*.36,0,null,false);
 stepPlaza(cx,z1+7.5,1.25,w*.76,13.5,0,10);
 sign('人 文 楼',10.5,2.4,cx,6.2,z1+1.55);
}
const southStandSeat=m('#64add4',{roughness:.80});
// The source footprint follows the white canopy. The uncovered terraces extend
// beyond both ends in the registered field image and in the athletics photographs.
function southFieldStand(o,frame){
 const {x0,x1,z0,z1}=frame,w=x1-x0,length=z1-z0,mid=(z0+z1)/2;
 const rear=x0+w*.15,front=x0+w*.79;
 const north=z0-length*.63,south=z1+length*.64;
 const floor=stadiumStepFinish(),red=m('#8d3c35',{roughness:.83});
 const rows=13,tread=(front-rear)/rows,rise=.365;
 const rowX=j=>front-(j+.5)*tread;
 const rowY=j=>1.43+(j+1)*rise;
 const sideDoors=[mid-length*.67,mid+length*.67],doorWidth=2.72;
 const centerSpan=length*.57,centerA=mid-centerSpan/2,centerB=mid+centerSpan/2;
 const aisleOffsets=[-.5,-1/6,1/6,.5];
 const aisles=aisleOffsets.map(k=>mid+k*centerSpan);
 for(const side of [-1,1])for(const u of [.42,.82,.99])aisles.push(mid+side*length*u);
 const label=(object,name)=>{
  object.name=name;object.userData.place=o.id;modelMeshes.push(object);return object;
 };
 const top=(j,from,to)=>{
  if(to<=from)return;
  const x=rowX(j),y=rowY(j),z=(from+to)/2,span=to-from;
  b(floor,x,y-.11,z,tread+.011,.22,span,0,null,false);
  b(floor,x+tread/2-.075,y-rise/2-.009,z,.15,rise+.018,span,0,null,false);
 };
 const rail=(a,b0)=>{
  for(const h of [.48,.95])beam(M.chrome,[a[0],a[1]+h,a[2]],[b0[0],b0[1]+h,b0[2]],.045,.047,false);
  const n=Math.max(1,Math.ceil(Math.hypot(b0[0]-a[0],b0[2]-a[2])/2.5));
  for(let i=0;i<=n;i++){
   const t=i/n;
   rod(M.chrome,lerp(a[0],b0[0],t),lerp(a[1],b0[1],t)+.485,lerp(a[2],b0[2],t),.032,.97,false);
  }
 };
 // Recessing the ground floor retains the row of shaded openings seen below
 // the front parapet. The deck surface and risers have separate profiles.
 const bed=[rectangle(rear-.30,north,front+.68,south)];
 label(plate(bed,.24,M.pale),'南看台 · 两翼与中央席区');
 // Spring 2015, Chunhua Road. Recess panes inside the wall. The surveyed
 // images cover a local run, so the elevation outside this section stays solid.
 const centralBack=18.20,wallHeight=6.18;
 const wallStrip=(za,zb,lo,hi)=>{
  if(zb>za&&hi>lo)b(red,rear+.21,(lo+hi)/2,(za+zb)/2,.40,hi-lo,zb-za);
 };
 wallStrip(north,mid-centralBack/2,0,wallHeight);
 wallStrip(mid+centralBack/2,south,0,wallHeight);
 const doorRun=9.60,doorH=2.60,square=.61,squareY=4.74;
 for(const side of [-1,1]){
  const a=mid+side*centralBack/2,d=mid+side*doorRun/2;
  wallStrip(Math.min(a,d),Math.max(a,d),0,doorH);
 }
 // Slim mullions and a common transom divide the shaded, glazed door bank.
 b(M.frame,rear+.21,doorH/2,mid,.13,doorH,doorRun,0,null,false);
 b(glassM[1],rear+.122,doorH/2,mid,.042,doorH-.12,doorRun-.10,0,null,false);
 for(let j=0;j<=8;j++)b(M.steel,rear+.080,doorH/2,mid+doorRun*(j/8-.5),.07,doorH,.062,0,null,false);
 b(M.steel,rear+.079,2.11,mid,.07,.075,doorRun,0,null,false);
 wallStrip(mid-centralBack/2,mid+centralBack/2,doorH,squareY-square/2);
 wallStrip(mid-centralBack/2,mid+centralBack/2,squareY+square/2,wallHeight);
 let cursor=mid-centralBack/2;
 for(let i=-3;i<=3;i++){
  const z=mid+i*2.31;
  wallStrip(cursor,z-square/2,squareY-square/2,squareY+square/2);
  b(M.frame,rear+.215,squareY,z,.11,square,square,0,null,false);
  b(darkGlass,rear+.148,squareY,z,.035,square-.085,square-.085,0,null,false);
  cursor=z+square/2;
 }
 wallStrip(cursor,mid+centralBack/2,squareY-square/2,squareY+square/2);
 b(M.steel,rear-.77,2.92,mid,1.62,.13,doorRun+2.2);
 for(const along of [-4.4,-1.45,1.45,4.4])
  beam(M.chrome,[rear-1.47,3.00,mid+along],[rear+.01,3.72,mid+along],.045,.045,false);
 b(red,rear+.15,6.30,mid,.56,.46,south-north);
 b(M.trim,rear+.15,6.57,mid,.61,.095,south-north);
 b(M.darker,front-1.02,.71,mid,.16,1.36,south-north-.60,0,null,false);
 for(let z=north+.5;z<south-.6;z+=5.5){
  b(red,front-.18,.81,z,.47,1.54,.46);
  b(darkGlass,front-.90,.72,z+2.31,.12,1.13,3.44,0,null,false);
 }
 b(red,front+.19,1.37,mid,.72,.38,south-north);
 b(floor,front+.22,1.60,mid,.80,.12,south-north);
 for(const z of [north,south]){
  // Solid raked red end walls with a narrow coping follow the stepped deck.
  const points=[[front+.38,.20,z],[rear-.16,.20,z],[rear-.16,6.47,z],[front+.38,1.67,z]];
  const tri=z===north?[0,1,2,0,2,3]:[0,2,1,0,3,2];
  label(mesh(points.flat(),[0,0,3,0,3,1,0,.3],red,tri,true),'南看台 · 红色端墙');
  beam(red,[front+.38,1.72,z],[rear-.16,6.52,z],.30,.24,true);
 }
 for(let j=0;j<rows;j++){
  if(j<2||j>7){top(j,north,south);}
  else{
   let from=north;
   for(const z of sideDoors){
    top(j,from,z-doorWidth/2);from=z+doorWidth/2;
    // The stairs descend into an actual opening cut in the terraces.
    const y=Math.max(.30,rowY(2)-(j-2)*.285);
    b(M.darker,rowX(j),y-.095,z,tread+.01,.19,doorWidth,0,null,false);
    for(const side of [-1,1])
     b(red,rowX(j),(y+rowY(j)+.47)/2,z+side*doorWidth/2,tread+.018,rowY(j)+.47-y,.19);
   }
   top(j,from,south);
  }
  for(const z of aisles){
   if(z<north+.65||z>south-.65)continue;
   // Half-steps provide a walkable-scale aisle between the deeper seating treads.
   b(M.tread,rowX(j)+tread*.25,rowY(j)+rise*.24,z,tread*.48,rise*.48,.98,0,null,false);
  }
  if(j>8||j<1)continue;
  for(let z=centerA+.54;z<centerB-.35;z+=.63){
   if(aisles.some(a=>Math.abs(a-z)<.75))continue;
   const x=rowX(j),y=rowY(j);
   b(southStandSeat,x,y+.14,z,.45,.14,.54,0,null,false);
   b(southStandSeat,x-.19,y+.33,z,.085,.36,.53,0,null,false);
  }
 }
 // Guardrails run between landings. Only the aisles have raking handrails.
 for(const z of aisles){
  if(z<north+1.6||z>south-1.6)continue;
  for(let j=1;j<rows-2;j+=3)
   rail([rowX(j),rowY(j),z+.48],[rowX(j+2),rowY(j+2),z+.48]);
 }
 for(const [a,bb] of [[north,centerA-.9],[centerA+.9,centerB-.9],[centerB+.9,south]])
  rail([front+.41,1.66,a],[front+.41,1.66,bb]);
 for(const z of sideDoors){
  b(M.darker,rowX(7)-tread*.46,rowY(7)-.87,z,.15,1.72,doorWidth-.14,0,null,false);
  for(const side of [-1,1])rail([rowX(2),rowY(2)+.44,z+side*doorWidth*.53],[rowX(7),rowY(7)+.44,z+side*doorWidth*.53]);
 }
 // A permanent glazed room and a continuous observation landing sit behind the
 // three blocks of blue seats. Event-specific banners are omitted.
 const houseFront=rowX(10)+.10,houseRear=rear-.55,houseLength=centerSpan+1.65;
 const deckY=rowY(9)+.14,roomBase=deckY+.13,roomH=2.42;
 b(floor,(houseFront+houseRear)/2+.42,deckY-.15,mid,houseFront-houseRear+1.96,.30,houseLength+.8);
 b(red,(houseFront+houseRear)/2,roomBase+roomH*.49,mid,houseFront-houseRear,roomH,houseLength);
 const bays=8,bay=houseLength/bays;
 for(let i=0;i<bays;i++){
  const z=mid-houseLength/2+(i+.5)*bay;
  b(darkGlass,houseFront+.026,roomBase+1.13,z,.070,1.75,bay-.30,0,null,false);
  b(M.chrome,houseFront+.071,roomBase+1.15,z,.047,1.74,.065,0,null,false);
 }
 b(red,houseFront+.08,roomBase+roomH-.08,mid,.34,.36,houseLength+.35);
 b(M.trim,(houseFront+houseRear)/2,roomBase+roomH+.17,mid,houseFront-houseRear+.50,.14,houseLength+.58);
 rail([houseFront+1.17,deckY,centerA+.56],[houseFront+1.17,deckY,centerB-.56]);
 // The 2023 and 2026 meets both show this raised platform with stairs at
 // opposite ends. Rebuild the deck without baking in a particular year's backdrop.
 const daisX=front+1.78,daisHalf=5.20;
 // A shadow gap under the podium is visible from the track. Support
 // spacing is approximate and the two existing stair flights share the deck.
 b(red,daisX,1.47,mid,2.61,.25,daisHalf*2);
 for(const x of [daisX-.99,daisX+.96])for(const z of [mid-daisHalf+.33,mid,mid+daisHalf-.33])
  b(red,x,.68,z,.28,1.36,.32);
 b(floor,daisX,1.65,mid,2.83,.11,daisHalf*2+.22);
 for(const side of [-1,1]){
  for(let j=0;j<8;j++){
   const h=1.66*(1-j/8),z=mid+side*(daisHalf+.24+j*.38);
   b(floor,daisX,h/2,z,2.55,h,.40,0,null,false);
  }
  rail([daisX-1.22,1.68,mid+side*daisHalf],[daisX-1.22,.23,mid+side*(daisHalf+3.03)]);
 }
 keepOpen(rectangle(rear-.7,north-.6,front+.7,south+.6));
 for(const [a,bb] of [[north,z0],[z1,south]])
  addLandscapeBlock((front+rear)/2,(a+bb)/2,front-rear,bb-a);
 // Two independent Chunhua Road panorama positions (2015-04) show these
 // exterior stairs descending south against the west/red wall. Dimensions,
 // riser counts and along-wall offset are visual estimates, not a survey.
 // Do not create a bath entrance, door or navigation connection here.
 southStandRearFlights(o,rear+.03,lerp(z1,south,.67),wallHeight);
 const canopy=southStandCanopy(x0,x1-.025,z0,z1);
 label(canopy,'南看台 · 连续五峰张拉膜');
}

function southStandRearFlights(o,wallX,toeZ,wallHeight){
 const depth=2.1,inX=wallX,outX=wallX-depth,lo=.22,mid=2.00,hi=wallHeight-.08;
 const lowN=10,highN=22,tread=.305,landing=1.46;
 const midS=toeZ-lowN*tread,midN=midS-landing,topZ=midN-highN*tread;
 const mat=stadiumStepFinish(),p=[],uv=[],ix=[];
 const quad=(a,b,c,d)=>{const i=p.length/3;p.push(...a,...b,...c,...d);uv.push(0,0,1,0,1,1,0,1);ix.push(i,i+1,i+2,i,i+2,i+3);};
 const treadPanel=(a,zEnd,h)=>{
  quad([outX,h,a],[outX,h,zEnd],[inX,h,zEnd],[inX,h,a]);
 };
 const stairs=(z,a,n,lower,upper)=>{
  const dy=(upper-lower)/n;
  for(let j=0;j<n;j++){
   const south=z-j*tread,north=south-tread,h=lower+(j+1)*dy;
   treadPanel(north,south,h);
   quad([outX,h-dy,south],[inX,h-dy,south],[inX,h,south],[outX,h,south]);
  }
  for(const x of [outX,inX])beam(mat,[x,lower-.10,z],[x,upper-.10,a],.13,.20);
  beam(mat,[(inX+outX)/2,lower-.18,z],[(inX+outX)/2,upper-.18,a],depth-.12,.20);
 };
 stairs(toeZ,midS,lowN,lo,mid);treadPanel(midN,midS,mid);
 b(mat,(inX+outX)/2,mid-.15,(midN+midS)/2,depth,.26,landing);
 stairs(midN,topZ,highN,mid,hi);treadPanel(topZ-1.04,topZ,hi);
 b(mat,(inX+outX)/2,hi-.16,topZ-.52,depth,.28,1.04);
 const shell=mesh(p,uv,mat,ix,true);shell.name='南看台 · 春华路外梯与平台';shell.userData.place=o.id;modelMeshes.push(shell);
 // Thin horizontal guard rails and posts on the street side, not a solid parapet.
 const x=outX+.09,path=[[toeZ,lo],[midS,mid],[midN,mid],[topZ,hi],[topZ-1.04,hi]];
 for(let i=1;i<path.length;i++){
  const [za,ya]=path[i-1],[zb,yb]=path[i],k=Math.max(1,Math.ceil((za-zb)/1.7));
  for(const rh of [.38,.68,.96])beam(M.chrome,[x,ya+rh,za],[x,yb+rh,zb],.04,.04,false);
  for(let j=0;j<k;j++) {const t=j/k;rod(M.chrome,x,lerp(ya,yb,t)+.50,lerp(za,zb,t),.032,1.0,false);}
 }
 rod(M.chrome,x,hi+.50,topZ-1.04,.032,1.0,false);
}

function southStandCanopy(x0,x1,z0,z1){
 const w=x1-x0,span=z1-z0,bays=5,bay=span/bays,mastU=.32;
 const position=[],uv=[],indices=[],cols=26,rows=bays*20;
 const mastX=x0+w*mastU;
 // A single shared grid spans the whole canopy. Its higher points are between
 // the masts; both the support line and the scalloped fascia remain continuous.
 function surface(u,v){
  const cycle=v*bays,phase=cycle-Math.floor(cycle);
  const along=Math.abs(phase-.5)*2,across=Math.abs(u-mastU)/(u<mastU?mastU:1-mastU);
  const distance=Math.hypot(across*.96,along);
  const high=3.82*Math.pow(Math.max(0,1-distance/1.19),2.05);
  const scallop=Math.sin(phase*Math.PI)**2;
  const back=x0+w*.031*scallop,front=x1-w*.031*scallop;
  const y=8.83+.67*across+.21*u+high+.14*scallop;
  return [lerp(back,front,u),y,lerp(z0,z1,v)];
 }
 function truss(a,b0,width){beam(M.steel,a,b0,width,width,false);}
 const below=(p,h)=>[p[0],p[1]-h,p[2]];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const u=i/cols,v=j/rows;
  position.push(...surface(u,v));uv.push(u*3,v*7);
  if(i<cols&&j<rows){
   const k=j*(cols+1)+i;
   indices.push(k,k+cols+1,k+1,k+1,k+cols+1,k+cols+2);
  }
 }
 const skin=mesh(position,uv,M_EXTRA.tentMat,indices,true);
 for(let j=0;j<=bays;j++){
  const v=j/bays,zc=lerp(z0,z1,v);
  rod(M.offwhite,mastX,(5.55+17.30)/2,zc,.14,17.30-5.55,true);
  rod(M.steel,mastX,17.27,zc,.18,.09,false);
  for(const side of [-1,1]){
   if(j+side*.5<0||j+side*.5>bays)continue;
   const peak=surface(mastU,(j+side*.5)/bays);
   truss([mastX,16.96,zc],[peak[0],peak[1]+.12,peak[2]],.044);
  }
  for(const end of [0,1]){
   let prev=surface(mastU,v),prevBottom=[mastX,7.06,zc];
   for(let k=1;k<=5;k++){
    const t=k/5,p=surface(lerp(mastU,end,t),v),bottom=below(p,lerp(1.82,.20,t));
    truss(below(prev,.10),below(p,.10),.13);
    truss(prevBottom,bottom,.14);truss(prevBottom,below(p,.10),.085);
    prev=p;prevBottom=bottom;
   }
  }
 }
 for(const u of [.01,.96]){
  for(let k=0;k<bays*6;k++){
   const a=surface(u,k/(bays*6)),b0=surface(u,(k+1)/(bays*6));
   truss(below(a,.11),below(b0,.11),.124);
   truss(below(a,.71),below(b0,.71),.112);
   truss(below(a,k%2?.11:.71),below(b0,k%2?.71:.11),.078);
  }
 }
 return skin;
}
function stand(o){
 const [x0,z0,x1,z1]=boxOf(o.polygon[0]),w=x1-x0,d=z1-z0,x=(x0+x1)/2,z=(z0+z1)/2;
 const base=plate(o.polygon,.20,M.pale);base.userData.place=o.id;modelMeshes.push(base);
 if(o.id==='m-08'){
  southFieldStand(o,{x0,z0,x1,z1});
 }else{
  // The central blue fascia is continuous above covered seating; both wing tiers are exposed.
  // Height, aisle count, bay spacing and depth are illustrative (not survey dimensions).
  const mid=(z0+z1)/2,half=d*.23,wingA=mid-half,wingB=mid+half;
  const terrace=stadiumStepFinish(),clay=new T.Color('#b07d72'),blue=m('#456b86',{roughness:.76});
  const rear=x0+.85,front=x1-.65,rows=8,tread=(front-rear)/rows;
  for(let j=0;j<rows;j++){
   const height=.30+(j+1)*.35,sx=front-(j+.5)*tread;
   b(terrace,sx,height/2,mid,tread+.008,height,d-2,0,clay);
   // Pale landings break the red-brown terraces, rising perpendicular to the touchline.
   for(const frac of [-.39,-.24,.24,.39]){
    const zz=mid+d*frac;b(terrace,sx,height+.024,zz,tread,.048,1.42,0,null,false);
    b(terrace,sx+tread*.25,height+.09,zz,tread*.5,.14,1.42,0,null,false);
   }
  }
  const ledgeX=rear+w*.37,roofW=w*.77,underside=5.48;
  b(M.offwhite,ledgeX,underside+.13,mid,roofW,.26,half*2);
  for(const sx of [ledgeX-roofW/2,ledgeX+roofW/2])b(blue,sx,underside+.11,mid,.12,.45,half*2+.16);
  for(const zz of [wingA,wingB])b(blue,ledgeX,underside+.11,zz,roofW+.12,.45,.13);
  // North end: a visible open lattice, drawn schematically, not surveyed.
  if(o.id==='m-09'){
   const zEnd=wingA+.16,a=ledgeX-roofW*.47,d=ledgeX+roofW*.47;
   const top=underside-.11,low=top-roofW*.045;
   const p=(i,y)=>[a+(d-a)*i/4,y,zEnd];
   beam(M.steel,p(0,low),p(4,low),.10,.10,false);
   for(let i=0;i<4;i++)beam(M.steel,p(i,i%2?top:low),p(i+1,i%2?low:top),.085,.085,false);
   for(const i of [0,4])beam(M.steel,p(i,low),p(i,top),.085,.085,false);
  }
  for(let k=0;k<=5;k++){
   const zz=wingA+1.4+(half*2-2.8)*k/5;
   for(const sx of [rear+.55,ledgeX+roofW*.43]){
    const j=Math.min(rows-1,Math.floor((front-sx)/tread)),base=.30+(j+1)*.35;
    b(M.steel,sx,(underside+base)/2,zz,.19,underside-base,.20);
   }
  }
 }
}
function auditorium(o){
 // 大礼堂：主立面面向正西（初心广场大草坪）
 const [x0,z0,x1,z1]=o.bb,w=x1-x0,d=z1-z0,cz=(z0+z1)/2,h=o.h;
 const bodyPoly=[rectangle(x0+2.8,z0,x1,z1)];
 const shell=recessedFacade({...o,polygon:bodyPoly},facadeStyles.hall,{body:M.pale,top:M.roof,openEdge:(a,d0,nx)=>nx<-.7});
 shell.userData.place=o.id;
 // 西侧基座大平台与踏步
 b(M.pale,x0-.8,.68,cz,6.2,1.35,d+3.2);
 stepPlaza(x0-4.9,cz,1.35,d+1.2,4.4,Math.PI/2,6,M.cream);
 // 西立面白色巨型“门”字形铝板方框
 const frameMat=M.ivory;
 b(frameMat,x0+.45,h*.5,z0+2.1,2.8,h,4.2);
 b(frameMat,x0+.45,h*.5,z1-2.1,2.8,h,4.2);
 b(frameMat,x0+.45,h-1.45,cz,2.8,2.9,d);
 // 铝板分格缝线
 for(let y=2.2;y<h;y+=2.2)for(const zz of [z0+2.1,z1-2.1])b(M.frame,x0-.96,y,zz,.04,0.05,4.2,0,null,false);
 for(let y=h-2.9;y<=h;y+=1.45)b(M.frame,x0-.96,y,cz,.04,.05,d,0,null,false);
 for(let zz=z0;zz<=z1;zz+=3.1)b(M.frame,x0-.96,h-1.45,zz,.04,2.9,.05,0,null,false);
 // Continuous upper glazing; lower corner bays are open in both plaza photographs.
 const inW=d-8.4;
 b(M.carbon,x0+.75,11.6,cz,2.1,2.9,inW);
 glazedPanel(x0-.32,z0+4.2,x0-.32,z1-4.2,10.2,2.8,{bay:2.6,floor:2.8,fin:M.frame,depth:.22,glow:M_EXTRA.hallGlow,glowWidth:.50});
 // The old full-span lower pane was two rows of randomly tinted glass. Preserve
 // the PRNG state rather than changing unrelated campus vegetation and traffic.
 for(let i=0;i<2*Math.max(1,Math.round(inW/2.6));i++)rnd();
 const floor=1.35,lintel=10.16,fill=lintel-floor;
 // Measured as fractions of the two visible outer west-frame edges in the
 // near-frontal campus photo. Do not treat the bands as survey dimensions.
 const pierFractions=[.19,.315,.435,.555,.68,.805];
 const piers=pierFractions.map(t=>z0+t*d),pw=.84,gx=x0+2.1;
 for(const zz of piers)b(frameMat,x0+1.2,(floor+lintel)/2,zz,1.05,fill,pw);
 for(let i=0;i<5;i++){
  const left=piers[i]+pw/2,right=piers[i+1]-pw/2,mid=(left+right)/2,span=right-left;
  const sidelight=i===0||i===4,doorHead=floor+2.75;
  // Flanking full-height gridded windows and the three recessed entry bays.
  b(sidelight?glassM[1]:darkGlass,gx,(floor+lintel)/2,mid,.095,fill-.05,span-.02,0,null,false);
  for(const z of [left+.06,mid,right-.06])b(M.frame,gx-.10,(floor+lintel)/2,z,.11,fill,.077,0,null,false);
  if(sidelight){
   for(let j=1;j<9;j++)b(M.frame,gx-.10,floor+fill*j/9,mid,.115,.065,span,0,null,false);
  }else{
   for(const y of [doorHead,lintel-.64])b(M.frame,gx-.115,y,mid,.15,.125,span,0,null,false);
   for(const q of [.16,.84]){
    b(M.frame,gx-.12,(floor+doorHead)/2,left+q*span,.105,doorHead-floor,.065,0,null,false);
   }
  }
 }
 // 东端舞台塔微高体量与主礼堂标志
 b(M.pale,x1-8,h+1.0,cz,14,2.0,d-3);
 // The west header is a blank gridded metal band in the two exterior photographs.
 // 礼堂西侧草坪旗杆
 const fx=x0-14.5,fz=cz-3.8;
 rod(M.chrome,fx,6.2,fz,.075,12.4);
 rod(M.pale,fx,.3,fz,.26,.6);
 const flag=new T.PlaneGeometry(2.1,1.35,24,12),m0=makeFlag(0);
 const obj=new T.Mesh(flag,m0);obj.position.set(fx+1.05,11.55,fz);obj.castShadow=true;world.add(obj);animFlags.push(obj);
}
function expressStation(o){
 // 游泳馆北侧校园快递站（菜鸟驿站 / 近邻宝智能快递柜群，依据 stadium_area_zoom 航拍 1:1 复原）
 const [x0,z0,x1,z1]=o.bb,w=x1-x0,cx=(x0+x1)/2;
 const floor=plate([rectangle(x0+.2,z0+.2,x1-.2,z1-.2)],.145,M.lightAsphalt,5);
 floor.userData.place=o.id;modelMeshes.push(floor);
 // 院落东西及北侧轻型金属围栏（南侧与东侧主通道留取件出口）
 longFence([[x0+.3,z1-.8],[x0+.3,z0+.3],[x1-.3,z0+.3],[x1-.3,z0+24]],1.45);
 // 中北区 5 排带雨篷智能快递柜长棚（自 z=-270 至 z=-232 等距排布）
 const shedW=w-5.0, shedD=3.3, shedH=3.15;
 for(let r=0;r<5;r++){
  const sz=z0+5.2+r*8.9;
  addLandscapeBlock(cx-.4,sz,shedW,shedD);
  // 深灰立柱与双坡微斜遮雨棚顶
  for(const dx of [-shedW*.46,0,shedW*.46])for(const dz of [-shedD*.38,shedD*.38]){
   rod(M.carbon,cx-.4+dx,shedH*.5,sz+dz,.065,shedH);
  }
  b(M.pale,cx-.4,shedH+.08,sz,shedW+.7,.14,shedD+.85);
  b(M.trim,cx-.4,shedH+.22,sz,shedW+.3,.16,shedD*.68);
  // 棚下双面智能快递柜（白灰柜体 + 深蓝与亮橙格口 + 触屏区）
  for(let g=0;g<4;g++){
   const lx=cx-.4-shedW*.36+g*(shedW*.24);
   b(M.offwhite,lx,1.18,sz,4.4,2.05,.92);
   for(const face of [-1,1]){
    const colorMat=g%2===0?M_EXTRA.sportBlue||M.sportBlue:M_EXTRA.podOrange;
    b(colorMat,lx-1.05,1.20,sz+face*.48,1.75,1.82,.04,0,null,false);
    b(M.sportBlue,lx+1.05,1.20,sz+face*.48,1.75,1.82,.04,0,null,false);
    b(M.carbon,lx,1.35,sz+face*.50,.48,.75,.05,0,null,false);
   }
  }
  // 快递包装箱绿色回收筐
  b(M.sportGreen,cx+shedW*.48+1.0,.52,sz,.95,.88,1.15);
 }
 // 南端快递人工收发服务驿站（紧邻游泳馆北广场）
 const kioskZ=z1-7.5, kw=w*.68, kd=6.2, kh=3.55;
 addLandscapeBlock(cx-.8,kioskZ,kw,kd);
 const kiosk=prism([rectangle(cx-.8-kw*.5,kioskZ-kd*.5,cx-.8+kw*.5,kioskZ+kd*.5)],0,kh,M.pale,M.pale);
 kiosk.userData.place=o.id;modelMeshes.push(kiosk);
 b(M.carbon,cx-.8,kh+.18,kioskZ,kw+.8,.28,kd+.9);
 glazedPanel(cx-.8-kw*.38,kioskZ+kd*.5+.04,cx-.8+kw*.38,kioskZ+kd*.5+.04,.45,2.35,{bay:2.0,floor:2.35,fin:M.frame});
 sign('校园快递服务中心',Math.min(11,kw*.66),1.05,cx-.8,kh-.48,kioskZ+kd*.5+.20,0,'#1c4f82');
 // 驿站南门前电动快递三轮车
 for(let c=0;c<3;c++){
  const tx=cx-6.0+c*5.6, tz=z1-1.6;
  b(c===1?M_EXTRA.podOrange:M.sportBlue,tx,.92,tz,2.1,1.08,1.12);
  b(M.carbon,tx+1.25,.82,tz,.58,1.24,.78);
  for(const [wx,wz] of [[-.7,-.56],[-.7,.56],[1.25,0]])rod(M.carbon,tx+wx,.26,tz+wz,.24,.22,false);
 }
}
function natatorium(o){
 // 游泳馆：下部浅灰墙体+高窗带，上部蔚蓝色大跨度弧形金属拱顶
 const [x0,z0,x1,z1]=o.bb,w=x1-x0,d=z1-z0,cx=(x0+x1)/2,cz=(z0+z1)/2,eave=8.6,ridge=o.h;
 const body=prism(o.polygon,0,eave,M.ivory,null);
 body.userData.place=o.id;modelMeshes.push(body);
 for(const s of [-1,1]){
  const zz=s>0?z1:z0;
  glazedPanel(x0+4,zz+s*.12,x1-4,zz+s*.12,3.4,4.0,{bay:3.1,floor:4.0,fin:M.steel,depth:.24});
  for(let x=x0+4;x<=x1-3.5;x+=6.2)b(M.pale,x,eave*.5,zz+s*.28,.75,eave,.55);
 }
 // 蔚蓝色圆弧拱形屋顶
 const seg=28,pos=[],uv=[],idx=[];
 for(let j=0;j<=1;j++)for(let i=0;i<=seg;i++){
  const t=i/seg,u=t*2-1,z=lerp(z0-.9,z1+.9,t),x=j===0?x0-.9:x1+.9;
  const y=eave+(ridge-eave)*Math.sqrt(Math.max(0,1-u*u));
  pos.push(x,y,z);uv.push(j,t);
  if(j===0&&i<seg){const k=i;idx.push(k,k+seg+1,k+seg+2,k,k+seg+2,k+1);}
 }
 const blueVault=M_EXTRA.blueVault;
 const roof=mesh(pos,uv,blueVault,idx,true);
 roof.userData.place=o.id;modelMeshes.push(roof);
 // 拱顶金属肋条与东西白色半圆弧山墙
 for(let x=x0;x<=x1+.1;x+=4.8){
  for(let i=0;i<seg;i++){
   const t0=i/seg,t1=(i+1)/seg,u0=t0*2-1,u1=t1*2-1;
   const y0=eave+(ridge-eave)*Math.sqrt(Math.max(0,1-u0*u0))+.08;
   const y1=eave+(ridge-eave)*Math.sqrt(Math.max(0,1-u1*u1))+.08;
   beam(M.steel,[x,y0,lerp(z0-.8,z1+.8,t0)],[x,y1,lerp(z0-.8,z1+.8,t1)],.12,.14,false);
  }
 }
 for(const s of [-1,1]){
  const ex=s>0?x1:x0,gp=[],guv=[],gidx=[];
  gp.push(ex,eave,cz);guv.push(.5,0);
  for(let i=0;i<=seg;i++){
   const t=i/seg,u=t*2-1,z=lerp(z0,z1,t),y=eave+(ridge-eave)*Math.sqrt(Math.max(0,1-u*u));
   gp.push(ex,y,z);guv.push(t,1);
   if(i<seg)gidx.push(0,s>0?i+1:i+2,s>0?i+2:i+1);
  }
  const gable=mesh(gp,guv,M.ivory,gidx,true);gable.userData.place=o.id;modelMeshes.push(gable);
  b(glassM[2],ex+s*.15,eave+2.0,cz,.24,3.4,d*.46,0,null,false);
 }
 sign('游 泳 馆',11,1.9,cx,2.5,z1+.85,0,'#f3d9af');
}
// Elevations use metres along the facade, increasing to the right of an observer outside.
function informationElevation(o,edge,height,openings,label,tileRepeat=2.5){
 const {start,end,nx,nz,length}=edge,angle=Math.atan2(nx,nz);
 const cx=(start[0]+end[0])/2,cz=(start[1]+end[1])/2;
 const pos=(u,y,d)=>[cx+nz*u+nx*d,y,cz-nx*u+nz*d];
 const wall=new T.Shape();
 wall.moveTo(-length/2,0);wall.lineTo(length/2,0);wall.lineTo(length/2,height);wall.lineTo(-length/2,height);wall.closePath();
 const bronze=facadeBatch(),panes=facadeBatch(),uv=[0,0,1,0,1,1,0,1];
 function box(mat,u,y,d,w,h,t){
  const [x,,z]=pos(u,y,d);b(mat,x,y,z,w,h,t,angle,null,false);
 }
 for(const q of openings){
  const [u,y,w,h,type]=q,hole=new T.Path();
  if(type==='round'){
   const r=w/2;
   hole.absarc(u,y,r,0,Math.PI*2,true);
   for(let k=0;k<28;k++){
    const point=(k,r,depth)=>pos(u+r*Math.cos(k*Math.PI/14),y+r*Math.sin(k*Math.PI/14),depth);
    bronze.add([point(k,r-.078,-.045),point(k+1,r-.078,-.045),point(k+1,r+.035,.034),point(k,r+.035,.034)],uv);
    panes.add([pos(u,y,-.11),point(k+1,r-.062,-.11),point(k,r-.062,-.11),pos(u,y,-.11)],uv);
   }
  }else{
   const l=u-w/2,r=u+w/2,lo=y-h/2,hi=y+h/2;
   hole.moveTo(l,lo);hole.lineTo(l,hi);hole.lineTo(r,hi);hole.lineTo(r,lo);hole.closePath();
   box(M.frame,u,y,-.235,w+.10,h+.10,.20);
   box(type==='ribbon'?glassM[0]:glassM[3],u,y,-.118,w-.11,h-.11,.035);
   const divisions=type==='door'?2:type==='ribbon'?Math.round(w/1.18):Math.max(1,Math.round(w/1.30));
   for(let j=1;j<divisions;j++)box(M.frame,l+w*j/divisions,y,-.081,.052,h,.048);
   if(type==='east-window'){
    const rail=hi-h*.27;
    box(M.frame,u,rail,-.071,w-.08,.066,.065);
    box(M.frame,u,(lo+rail)/2,-.071,.060,rail-lo,.065);
   }
   if(type==='stair'){
    for(let j=1;j<5;j++)box(M.frame,u,lo+h*j/5,-.078,w,.037,.048);
   }
   if(type==='door')for(const s of [-1,1])box(M.steel,u+s*.09,y-.16,-.044,.033,.41,.061);
   if(type==='door'||type==='stair')box(M.pale,u,lo-.067,.035,w+.16,.12,.31);
  }
  wall.holes.push(hole);
 }
 const geometry=new T.ExtrudeGeometry(wall,{depth:.18,bevelEnabled:false,curveSegments:14});
 const vertices=geometry.getAttribute('position'),coords=geometry.getAttribute('uv');
 for(let i=0;i<coords.count;i++)coords.setXY(i,vertices.getX(i)/tileRepeat,vertices.getY(i)/tileRepeat);
 const face=new T.Mesh(geometry,M.ivory);
 face.rotation.y=angle;face.position.set(cx-nx*.18,0,cz-nz*.18);
 face.castShadow=true;face.receiveShadow=true;face.name=label;face.userData.place=o.id;
 world.add(face);modelMeshes.push(face);
 bronze.insert(M.ochre,o.id,false);panes.insert(glassM[3],o.id,false);
}
function informationWestSign(edge,height){
 const canvas=document.createElement('canvas');canvas.width=448;canvas.height=650;
 const ctx=canvas.getContext('2d');
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#c5a367';
 ctx.font='bold 129px "Microsoft YaHei", sans-serif';
 [...'信息楼'].forEach((c,i)=>ctx.fillText(c,318,105+193*i));
 function english(phrase,x){
  ctx.save();ctx.translate(x,305);ctx.rotate(Math.PI/2);ctx.font='bold 57px Arial, sans-serif';
  ctx.fillText(phrase,0,0,546);ctx.restore();
 }
 english('INFORMATION',156);english('TECHNOLOGY BLDG.',85);
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const sign=new T.Mesh(new T.PlaneGeometry(4.2,6.1),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.13}));
 const u=edge.length*.34,cx=(edge.start[0]+edge.end[0])/2,cz=(edge.start[1]+edge.end[1])/2;
 sign.position.set(cx+edge.nz*u+edge.nx*.042,height*.754,cz-edge.nx*u+edge.nz*.042);
 sign.rotation.y=Math.atan2(edge.nx,edge.nz);sign.name='信息楼 · 西立面南端中英文楼名';
 sign.userData.place='442376462';world.add(sign);modelMeshes.push(sign);
}
function informationByZ(edge,from,to){
 const [a,d]=[edge.start,edge.end],at=z=>[a[0]+(d[0]-a[0])*(z-a[1])/(d[1]-a[1]),z];
 const start=at(from),end=at(to);
 return {...edge,start,end,length:Math.hypot(end[0]-start[0],end[1]-start[1])};
}
function informationMain(o,edges){
 const h=o.h*5/6;
 const west=edges.find(e=>e.nx<-.98&&e.length>80),court=edges.find(e=>e.nx>.98&&e.length>50);
 const [north,south]=[court.start[1],court.end[1]].sort((a,b)=>a-b);
 const [z0,z1]=[west.start[1],west.end[1]].sort((a,b)=>a-b);
 recessedFacade({...o,h,levels:5},facadeStyles.info,{body:M.ivory,top:M.greenRoof,equipment:false,doors:false,
  openEdge:(a,d,nx,nz,len)=>(nx<-.98&&len>80)||(nx>.98&&len>50)});
 for(const [lo,hi,isSouth] of [[z0,north,false],[south,z1,true]]){
  const end=informationByZ(west,lo,hi),openings=[],span=end.length;
  for(let f=1;f<5;f++){
   const y=(f+.54)*h/5;
   openings.push([isSouth?-.042*span:-.16*span,y,1.66,1.66,'round'],
    [isSouth?-.318*span:.19*span,y,3.85,1.54,'window']);
  }
  informationElevation(o,end,h,openings,'信息楼 · 西立面'+(isSouth?'南端':'北端'));
  if(isSouth)informationWestSign(end,h);
 }
 const mid=informationByZ(west,north,south),tall=o.h,westOpen=[];
 for(let f=0;f<6;f++){
  const y=(f+.55)*tall/6;
  for(const s of [-1,1]){
   if(f>0)westOpen.push([s*mid.length*.449,y,1.38,1.38,'round']);
   const ribbonWidth=f===0?mid.length*.290:mid.length*.322;
   westOpen.push([s*mid.length*.232,y,ribbonWidth,1.56,'ribbon']);
  }
  if(f===5)westOpen.push([0,y,2.60,2.60,'round']);
 }
 for(const u of [-2.15,0,2.15])westOpen.push([u,1.62,1.94,2.98,'door']);
 informationElevation(o,mid,tall,westOpen,'信息楼 · 西正门及横向窗带');
 const courtOpen=[];
 const count=10;
 for(let f=0;f<6;f++){
  for(let j=0;j<count;j++){
   const u=(j+.5-count/2)*court.length/count;
   courtOpen.push([u,(f+.54)*tall/6,j===2||j===7?1.45:3.75,1.68,'window']);
  }
 }
 informationElevation(o,court,tall,courtOpen,'信息楼 · 院内西翼六排窗');
 // Only the link between the two five-storey ends rises an additional storey.
 const at=(edge,z)=>informationByZ(edge,z,z).start;
 const crown=[at(west,north),at(court,north),at(court,south),at(west,south)];
 const roof=plate([crown],tall,M.greenRoof,6);
 roof.userData.place=o.id;roof.name='信息楼 · 西翼高屋面';modelMeshes.push(roof);
 for(const i of [0,2]){
  const a=crown[i],d=crown[i+1],dx=d[0]-a[0],dz=d[1]-a[1];
  b(M.ivory,(a[0]+d[0])/2,h+(tall-h)/2,(a[1]+d[1])/2,Math.hypot(dx,dz),tall-h,.20,-Math.atan2(dz,dx));
 }
 rim(crown,M.ivory,tall+.10,.23,.24);
}
function informationEast(o,edges){
 const h=o.h,front=campusFront(edges,1,0),end=campusFront(edges,0,1),east=[],south=[];
 recessedFacade(o,facadeStyles.info,{body:M.ivory,top:M.greenRoof,equipment:false,doors:false,
  openEdge:(a,d,nx,nz)=>nx>.98||nz>.98});
 for(let f=0;f<3;f++){
  const y=(f+.56)*h/3;
  for(const s of [-1,1]){
   const southernUpper=s<0&&f>0,count=southernUpper?5:4;
   for(let j=0;j<count;j++){
    const u=s*front.length*(.104+j*(southernUpper?.083:.097));
    if(f===0&&j===0)east.push([u,1.70,1.69,2.84,'door']);
    else east.push([u,y,1.86,1.91,f>0?'east-window':'window']);
   }
  }
  for(let j=0;j<4;j++)south.push([(j-1.5)*end.length*.19,y,1.91,1.90,'window']);
 }
 east.push([0,h*.652,2.09,h*.405,'stair']);
 informationElevation(o,front,h,east,'信息楼东 · 东立面中央竖窗与双入口',.90);
 informationElevation(o,end,h,south,'信息楼东 · 南端四列窗');
 const cx=(front.start[0]+front.end[0])/2,cz=(front.start[1]+front.end[1])/2;
 const angle=Math.atan2(front.nx,front.nz);
 const at=(u,d)=>[cx+front.nz*u+front.nx*d,cz-front.nx*u+front.nz*d];
 const trim=(mat,u,y,d,width,height,depth,cast=false)=>{
  const [x,z]=at(u,d);b(mat,x,y,z,width,height,depth,angle,null,cast);
 };
 // The road photo and the facade photograph show two separate canopies and
 // one landing. Keep its top flush with both 0.28 m model thresholds.
 for(const sign of [-1,1]){
  const u=sign*front.length*.104;
  trim(M.offwhite,u,3.29,.57,2.95,.17,1.23,true);
  trim(M.trim,u,3.25,1.18,2.99,.095,.075);
  const [x,z]=at(sign*front.length*.283,.14);
  rod(M.trim,x,h*.497,z,.068,h*.976,false);
 }
 for(let j=0;j<3;j++){
  const height=.28*(j+1)/3,depth=1.92-j*.34;
  trim(M.pale,0,height/2,depth/2-.04,front.length*.40,height,depth);
 }
 const sy=h*.652,sh=h*.405,sw=2.09;
 for(const side of [-1,1]){
  trim(M.offwhite,side*(sw/2+.075),sy,.075,.15,sh+.28,.23,true);
  trim(M.offwhite,0,sy+side*(sh/2+.066),.095,sw+.30,.132,.29,true);
 }
}
function infoBuilding(o){
 const edges=campusFacadeEdges(o.polygon[0]);
 if(o.id==='442376449'){informationEast(o,edges);return;}
 if(o.id==='442376462'){
  informationMain(o,edges);
  // U形中庭中央椭圆大草坪与环形道路
  const icx=-303.5,icz=57.2;
  plate([ellipse(icx,icz,21.5,24.5,0,48)],.125,M.lightAsphalt,5);
  plate([ellipse(icx,icz,15.2,17.8,0,48)],.152,M.grass,6);
  rim(ellipse(icx,icz,15.2,17.8,0,48),M.curb,.14,.26,.20);
  // 北翼和南翼面向中庭入口玻璃雨篷
  for(const zz of [28.5,85.8]){
   const s=zz<50?1:-1;
   b(M.steel,icx-4,3.4,zz+s*1.8,7.6,.18,3.6);
   b(glassM[1],icx-4,3.52,zz+s*1.8,7.2,.08,3.2,0,null,false);
  }
 }
}
function econBuilding(o){
 const [x0,z0,x1,z1]=o.bb,w=x1-x0,d=z1-z0,h=o.h;
 // Relative to the visible wings in parking_check.jpg, not shifted ground coordinates.
 const cx=x0+.585*w,cz=z0+.48*d;
 const hw=.15*w,hd=.19*d,gw=.086*w,gd=.105*d;
 const oct=(x,z,cut)=>[[-x+cut,-z],[x-cut,-z],[x,-z+cut],[x,z-cut],[x-cut,z],
  [-x+cut,z],[-x,z-cut],[-x,-z+cut]].map(([a,b])=>[cx+a,cz+b]);
 const surround=oct(hw,hd,2.7),glass=oct(gw,gd,1.0);
 const body={...o,polygon:[o.polygon[0],surround.slice().reverse()]};
 recessedFacade(body,facadeStyles.faculty,{body:M.ivory,top:M.greenRoof,equipment:false,openEdge:a=>surround.includes(a)});
 const low=h+.16,top=h+.88,roof=[],idx=[];
 for(let i=0;i<8;i++){
  const j=(i+1)%8,k=i*4;
  const a=surround[i],d=surround[j],b=glass[i],c=glass[j];
  roof.push(a[0],low,a[1],d[0],low,d[1],c[0],top,c[1],b[0],top,b[1]);
  idx.push(k,k+2,k+1,k,k+3,k+2);
 }
 registerCampusShell(o,mesh(roof,null,M.offwhite,idx,true));
 const cap=plate([glass],top+.025,M_EXTRA.greenGlass);registerCampusShell(o,cap);
 rim(glass,M.steel,top+.04,.09,.08);
 for(let j=-4;j<=4;j++)beam(M.steel,[cx+j*gw/5,top+.07,cz-gd],[cx+j*gw/5,top+.07,cz+gd],.055,.075,false);
 for(let j=-3;j<=3;j++)beam(M.steel,[cx-gw,top+.07,cz+j*gd/4],[cx+gw,top+.07,cz+j*gd/4],.055,.075,false);
 // White open galleries, red fascias and the square floor motif from the school atrium photograph.
 const pit=rectangle(cx-gw-.44,cz-gd-.44,cx+gw+.44,cz+gd+.44);
 const courtyard=[surround,pit.slice().reverse()];
 registerCampusShell(o,prism([surround.slice().reverse()],.1,h-.1,M.ivory,null));
 registerCampusShell(o,plate([surround],.16,M_EXTRA.grayStone));
 const motif=[[0,-4.2],[4.2,0],[0,4.2],[-4.2,0]].map(([x,z])=>[cx+x,cz+z]);
 rim(motif,M_EXTRA.rustRed,.19,.48,.04);
 rim(rectangle(cx-2.2,cz-2.2,cx+2.2,cz+2.2),M.carbon,.19,.18,.04);
 for(let level=1;level<o.levels;level++){
  const y=h*level/o.levels;
  registerCampusShell(o,prism(courtyard,y-.20,.20,M.offwhite,M.cream));
  rim(pit,M_EXTRA.rustRed,y-.04,.13,.14);rim(pit,M.steel,y+.92,.072,.07);
  for(let i=0;i<4;i++){
   const a=pit[i],b0=pit[(i+1)%4],n=Math.ceil(Math.hypot(b0[0]-a[0],b0[1]-a[1])/2.3);
   for(let j=0;j<n;j++)rod(M.steel,lerp(a[0],b0[0],j/n),y+.45,lerp(a[1],b0[1],j/n),.034,.90,false);
  }
 }
 const east=campusFront(campusFacadeEdges(o.polygon[0]),1,0),label=avg([east.start,east.end]);
 sign('经 管 楼',10,1.8,label[0]+.28,4.6,label[1],east.angle,'#2c3833');
}
function hotelUpperPlan(o){
 const [x0,z0,x1,z1]=o.bb,w=x1-x0,d=z1-z0;
 // Upper outline traced proportionally against the two podium wings; roof pixels
 // are displaced by parallax. Keep the ground survey untouched.
 const localPoints=[[.11,.38],[.84,.38],[.84,.62],[.36,.62],[.36,.95],[.11,.95]];
 return localPoints.map(([u,v])=>[x0+u*w,z0+v*d]);
}
function jianguoHotel(o){
 const [x0,z0,x1,z1]=o.bb,w=x1-x0,d=z1-z0;
 const outer=o.polygon[0],tower=hotelUpperPlan(o),podiumH=o.hotelSection.podium.reduce((total,v)=>total+v,0);
 const atriumX=x0+.56*w,atriumZ=z0+.765*d;
 const halfW=8.6,halfD=5.2;
 const atrium=rectangle(atriumX-halfW,atriumZ-halfD,atriumX+halfW,atriumZ+halfD);
 const podium={...o,h:podiumH,levels:3,polygon:[outer,tower.slice().reverse(),atrium.slice().reverse()]};
 recessedFacade(podium,facadeStyles.hotel,{body:M_EXTRA.grayStone,top:M.roof,equipment:false,doors:false,
  floorEdges:[0,5.4,10.4,podiumH],openEdge:a=>tower.includes(a)||atrium.includes(a)});
 const top={...o,polygon:[tower],levels:o.levels-3};
 const levels=Array.from({length:top.levels+1},(_,i)=>podiumH+i*o.hotelSection.guest);
 recessedFacade(top,facadeStyles.hotel,{body:M.brick,top:M.roof,equipment:false,doors:false,baseY:podiumH,floorEdges:levels});
 // Dark tiled end piers and glazed vertical joints break up the guest-room wings.
 const [west,back]=tower[0],[east]=tower[1],insideZ=tower[2][1],returnX=tower[3][0],front=tower[4][1];
 const th=o.h-podiumH;
 for(const [x,z,width,depth] of [[west+.30,front-.10,1.05,.48],[returnX-.30,front-.10,.94,.48],
  [east-.14,back+.4,.46,1.12],[east-.14,insideZ-.4,.46,1.12]]){
  b(M.carbon,x,podiumH+th/2,z,width,th,depth,0);
 }
 const glassX=returnX+6,glassWidth=6.4;
 glazedPanel(glassX-glassWidth/2,insideZ+.15,glassX+glassWidth/2,insideZ+.15,podiumH+.3,th-.7,
  {bay:1.6,floor:o.hotelSection.guest,material:glassM[2],fin:M.carbon});
 rim(tower,M.carbon,o.h+.18,.32,.40);
 // A shallow gridded roof light above the lobby; the glass sizes are image estimates.
 registerCampusShell(o,prism([atrium.slice().reverse()],.16,podiumH-.16,M.cream,null));
 const floor=plate([atrium],.14,M.paver);registerCampusShell(o,floor);
 const lantern=plate([atrium],podiumH+.30,M_EXTRA.greenGlass);registerCampusShell(o,lantern);
 for(let col=-4;col<=4;col++)beam(M.steel,[atriumX+col*1.75,podiumH+.36,atriumZ-halfD],[atriumX+col*1.75,podiumH+.36,atriumZ+halfD],.09,.12,false);
 for(let row=-2;row<=2;row++)beam(M.steel,[atriumX-halfW,podiumH+.36,atriumZ+row*1.75],[atriumX+halfW,podiumH+.36,atriumZ+row*1.75],.09,.12,false);
 rim(atrium,M.trim,podiumH+.35,.15,.20);
 // Use the surveyed face normals to seat each entrance at its own facade.
 const edges=campusFacadeEdges(outer);
 for(const [ex,ez,span,depth,main] of [[0,1,22.4,8.4,true],[1,0,8.0,2.4,false]]){
  const edge=campusFront(edges,ex,ez),mid=avg([edge.start,edge.end]);
  const at=(u,v)=>local(mid[0],mid[1],edge.angle,u,v);
  const a=at(-span/2,.20),b0=at(span/2,.20);
  glazedPanel(...a,...b0,.18,4.82,{bay:2.05,floor:4.82,fin:M.chrome,depth:.22});
  const lip=main?4.7:3.95;
  const corners=[at(-span/2,.20),at(span/2,.20),at(span/2,depth-1.1),
   at(span*.39,depth),at(-span*.39,depth),at(-span/2,depth-1.1)].reverse();
  const cover=plate([corners],lip,main?M_EXTRA.canopyGlass:M.steel);
  registerCampusShell(o,cover);rim(corners,M.steel,lip-.05,.19,.21);
  for(const s of [-1,1]){
   const pt=at(s*span*.38,depth-.7);rod(M_EXTRA.grayStone,pt[0],lip*.5,pt[1],main?.32:.16,lip);
  }
  if(main){
   for(let j=-4;j<=4;j++){
    const p=at(j*span/10,.25),q=at(j*span/10,depth-.45);
    beam(M.steel,[p[0],lip-.10,p[1]],[q[0],lip-.10,q[1]],.13,.19,false);
   }
   const mark=at(0,.40);
   sign('工大建国饭店',15.8,1.56,mark[0],7.42,mark[1],edge.angle,'#e4d8c4');
   sign('GRAND GONGDA JIANGUO HOTEL',17.4,.65,mark[0],6.13,mark[1],edge.angle,'#e4d8c4');
  }else{
   for(let j=0;j<7;j++){
    const pt=at(0,.23);
    b(M.steel,pt[0],7.15+j*.34,pt[1],span+4,.09,.33,edge.angle);
   }
  }
 }
}
function threeRedFlags(o){
 // 三面红旗（城建楼、软件楼、实训楼）：S形红砖面砖立面 + 白色飘带檐口 + 生态绿屋顶与设备带
 recessedFacade(o,facadeStyles.curve,{body:M.coral,top:M.darker,equipment:false});
 const h=o.h, r=o.polygon[0];
 rim(r,M.ivory,h+.52,.65,1.05);
 const bb=boxOf(r),cx=(bb[0]+bb[2])/2,cz=(bb[1]+bb[3])/2;
 for(let x=bb[0]+10;x<bb[2]-8;x+=12){
  if(inPoly(x,cz,o.polygon))modeledRoofPlant(x,cz,h,0,4.6);
 }
 sign(o.name,12,2.1,cx,4.8,bb[3]+.95,0,'#f2e2c8');
}
function registerCampusShell(o,shell){
 for(const part of [shell,shell.userData.roof].filter(Boolean)){
  part.userData.place=o.id;
  modelMeshes.push(part);
 }
 return shell;
}
function campusFacadeEdges(ring){
 return ring.map((start,i)=>{
  const end=ring[(i+1)%ring.length],dx=end[0]-start[0],dz=end[1]-start[1];
  const length=Math.hypot(dx,dz),angle=Math.PI-Math.atan2(dz,dx);
  return {start,end,length,angle,nx:Math.sin(angle),nz:Math.cos(angle)};
 }).filter(edge=>edge.length>.12);
}
function campusFront(edges,nx,nz){
 return edges.filter(e=>e.nx*nx+e.nz*nz>.85).reduce((longest,e)=>!longest||e.length>longest.length?e:longest,null);
}
function campusEntryCanopy(edge,text,width,depth,y){
 const x=(edge.start[0]+edge.end[0])/2,z=(edge.start[1]+edge.end[1])/2,angle=edge.angle;
 const at=(u,v)=>local(x,z,angle,u,v);
 const put=(mat,u,v,yy,w,h,d)=>{const [px,pz]=at(u,v);b(mat,px,yy,pz,w,h,d,angle);};
 const bays=Math.max(3,Math.ceil(width/2.6)),bay=width/bays;
 const glass=M_EXTRA.canopyGlass;
 for(let i=0;i<bays;i++)put(glass,-width/2+(i+.5)*bay,depth/2,y,bay-.045,.075,depth-.16);
 for(let i=0;i<=bays;i++)put(M.steel,-width/2+i*bay,depth/2,y-.08,.12,.22,depth);
 for(const v of [.08,depth-.08])put(M.steel,0,v,y-.06,width+.15,.27,.16);
 for(const u of [-width*.44,width*.44]){
  const [px,pz]=at(u,depth-.35);
  rod(M.steel,px,(y-.12)/2,pz,.13,y-.12);
 }
 if(text){
  const [sx,sz]=at(0,depth-.02);
  put(M.frame,0,depth-.12,y+.38,width,.80,.16);
  sign(text,width*.88,.87,sx,y+.39,sz,angle,'#fff7e8');
 }
}
function zhixinYuan(o){
 recessedFacade(o,facadeStyles.faculty,{body:M.cream,top:M.roof,equipment:false});
 // 报告厅沿西侧突出体量的南端伸出，微拱屋顶自两侧檐口向中间升起。
 const x=-132.4,z=59.6,w=19.6,d=12.8,eave=7.8,rise=1.7;
 const outline=rectangle(x-w/2,z-d/2,x+w/2,z+d/2);
 registerCampusShell(o,prism([outline],0,eave,M.ivory,null));
 const profile=Array.from({length:17},(_,i)=>{
  const u=i/16;
  return [x+(u-.5)*w,eave+rise*Math.sin(Math.PI*u)];
 });
 const vertices=profile.flatMap(([px,y])=>[[px,y,z-d/2],[px,y,z+d/2]]),panels=[];
 for(let i=0;i<16;i++){
  const k=i*2;
  panels.push(k,k+1,k+3,k,k+3,k+2);
 }
 const metal=M_EXTRA.zhixinRoof;
 registerCampusShell(o,mesh(vertices.flat(),null,metal,panels,true));
 for(const [pz,dir] of [[z-d/2,-1],[z+d/2,1]]){
  const ends=profile.flatMap(([px,y])=>[[px,eave,pz],[px,y,pz]]),faces=[];
  for(let i=0;i<16;i++){
   const k=i*2;
   const triangles=[k,k+2,k+3,k,k+3,k+1];
   faces.push(...(dir===1?triangles:triangles.reverse()));
   beam(M.trim,ends[k+1],ends[k+3],.14,.12);
  }
  registerCampusShell(o,mesh(ends.flat(),null,M.offwhite,faces,true));
 }
 for(let i=1;i<=3;i++)b(M.pale,x,i*.115,z+d/2+1.95-i*.42,w*.78,i*.23,4.3-i*.83);
 const entryZ=z+d/2+.12;
 glazedPanel(x-6.25,entryZ,x+6.25,entryZ,.70,3.40,{bay:2.5,floor:3.4});
 campusEntryCanopy({start:[x-w/2,entryZ],end:[x+w/2,entryZ],angle:0},'知 新 园',14.4,3.65,4.6);
}
function zhiyanLou(o){
 recessedFacade(o,facadeStyles.research,{body:M.pale,top:M.darker,equipment:false});
 const [x0,z0,x1,z1]=o.bb,h=o.h;
 const faces=campusFacadeEdges(o.polygon[0]);
 for(const edge of [campusFront(faces,1,0),campusFront(faces,0,1)]){
  for(let u=5;u<edge.length-4;u+=7){
   const ratio=u/edge.length;
   const x=lerp(edge.start[0],edge.end[0],ratio)+edge.nx*.19;
   const z=lerp(edge.start[1],edge.end[1],ratio)+edge.nz*.19;
   b(darkGlass,x,h*.51,z,2.25,h-2.9,.24,edge.angle,null,false);
   for(const k of [-1,1]){
    const [px,pz]=local(x,z,edge.angle,k*1.10,.15);
    b(M.steel,px,h*.51,pz,.105,h-2.7,.12,edge.angle,null,false);
   }
   for(let floor=1;floor<o.levels;floor++)b(M.frame,x,h*floor/o.levels,z,2.25,.058,.29,edge.angle,null,false);
  }
 }
 registerCampusShell(o,prism([rectangle(x0+5,z0+5,x1-5,z0+21)],h,2.6,M.pale,M.roof));
 registerCampusShell(o,prism([rectangle(x0+8,z0+7,x1-12,z0+15)],h+2.6,2.1,M.ivory,M.greenRoof));
 for(const xx of [x0+8,x1-7])modeledRoofPlant(xx,z1-10,h,0,4.1);
 campusEntryCanopy(campusFront(faces,0,1),'智 研 楼',15.2,4.3,4.8);
}
function jichuLou(o){
 const [,,,floor,bay]=facadeStyles.classic;
 const top=M.greenRoof;
 facade(o,[M.pale,top,M.offwhite,floor,bay,.86,.61],{noRoof:true});
 const ring=o.polygon[0],h=o.h,[x0,z0,x1,z1]=o.bb;
 for(let i=1;i<o.levels;i++)rim(ring,M.offwhite,(h-.75)*i/o.levels-.08,.53,.23);
 rim(ring,M.ivory,h+.43,.37,.86);
 registerCampusShell(o,prism([rectangle(x0+5.1,z0+6,x1-5.3,z0+17)],h,3.15,M.pale,M.roof));
 modeledRoofPlant(x0+7,z1-8,h,0,4.6);
 const face=campusFront(campusFacadeEdges(ring),1,0);
 const x=(face.start[0]+face.end[0])/2+.42,z=(face.start[1]+face.end[1])/2;
 b(M.carbon,x-.22,4.6,z,10.4,1.92,.36,face.angle);
 sign('基 础 楼',10,1.85,x,4.6,z,face.angle,'#fff6df');
}
// 2022-12 photos taken from Xidawang Road are evidence for the exposed upper east face only.
// Preserve the D1 height, surveyed plan, roof, ground-level canopies, all paths and other elevations.
function jidianEastUpper(o,east){
 const frame=dormEvidenceFrame(east),w=east.length,L=w*.5,h=o.h;
 const out=.31,apron=M.pale,ledge=M.cream;
 const panel=(name,mat,l,r,b,t,offset)=>dormEvidencePanel(o,frame,name,mat,l,r,b,t,offset);
 const rail=(mat,l,r,y,d,dep,ht)=>frame.box(mat,(l+r)*.5,y,d,r-l,ht,dep,true);
 const light=M.ivory,balconyEdge=M.trim;
 const glass=darkGlass.clone();
 glass.color.set('#52717b');glass.roughness=.29;
 panel('机电楼 · 临街上层实体基板',apron,-L,L,7.97,h-.12,out);
 const towerEnd=-L+6.45,windowStart=towerEnd+1.08,windowEnd=L-1.35;
 const sillY=[8.45,12.06,15.67],bays=13;
 let bayW=(windowEnd-windowStart)/bays;
 for(const y of sillY){
  // The cantilevered sill connects a row of bays; thin pale piers sit in front of recessed windows.
  rail(ledge,windowStart-.30,windowEnd+.3,y+.13,.69,.79,.25);
  rail(balconyEdge,windowStart-.30,windowEnd+.3,y+.235,1.00,.17,.075);
  const low=y+.56,high=y+2.95,mid=(low+high)*.50;
  for(let i=0;i<bays;i++){
   const u=windowStart+i*bayW,end=u+bayW;
   const l=u+.31,r=end-.30,len=r-l;
   frame.box(M.frame,(l+r)/2,mid,.403,len,2.47,.095,false);
   for(const q of [-1,1])frame.box(glass,(l+r)/2+q*len*.24,mid,.461,len*.452,2.20,.041,false);
   frame.box(M.frame,(l+r)/2,mid+.60,.498,len,.084,.048,false);
   frame.box(light,u,y+1.72,.71,.34,3.02,.69,true);
  }
  frame.box(light,windowEnd,y+1.72,.71,.34,3.02,.69,true);
  rail(ledge,windowStart-.30,windowEnd+.30,y+3.26,.61,.69,.17);
 }
 // Three tall slit-window lines on the south end, visibly distinct from the repeated bays.
 for(const u of [-L+2.29,-L+3.42,-L+4.55]){
  frame.box(light,u-.39,(h+8.21)*.5,.61,.24,h-8.66,.56,true);
  for(const y of sillY){
   frame.box(M.frame,u,y+1.69,.388,.60,2.72,.105,false);
   frame.box(glass,u,y+1.69,.454,.45,2.48,.052,false);
   frame.box(M.frame,u,y+2.19,.493,.53,.11,.048,false);
  }
 }
 frame.box(light,-L+4.99,(h+8.21)*.5,.61,.24,h-8.66,.56,true);
 rail(ledge,windowStart-.34,windowEnd+.34,19.11,.76,.96,.36);
}
// D4: two visible storeys below the north wing's flat roof in the 2022-12 street panoramas.
// The surveyed OSM footprint and the D2 high wing stay fixed. Height is a visual model value.
const jidianLowRoofHeight=8.55;
function jidianWingPolygons(ring){
 const a=ring[3],b=ring[4],c=ring[6],d=ring[7];
 // Extend the existing eastern setback line until it meets the surveyed west edge.
 const cross=(p,q)=>p[0]*q[1]-p[1]*q[0],ab=[b[0]-a[0],b[1]-a[1]];
 const cd=[d[0]-c[0],d[1]-c[1]],ac=[a[0]-c[0],a[1]-c[1]];
 const t=cross(ac,ab)/cross(cd,ab);
 const join=[lerp(c[0],d[0],t),lerp(c[1],d[1],t)];
 return {high:[...ring.slice(0,5),join,...ring.slice(7)],low:[...ring.slice(4,7),join],join,corner:b};
}
function jidianLou(o){
 // The default facade consumes a shared PRNG stream. Keep other buildings, plants and traffic unchanged.
 const saved=seed;
 recessedFacade(o,facadeStyles.research,{equipment:false,advanceOnly:true});
 const following=seed;seed=saved;
 const edges=campusFacadeEdges(o.polygon[0]),roadFace=campusFront(edges,1,0);
 const {high,low,join,corner}=jidianWingPolygons(o.polygon[0]);
 const seam=(a,d)=>(a===join&&d===corner)||(d===join&&a===corner);
 const lowFace=campusFront(campusFacadeEdges(low),1,0);
 const lowStreet=(a,d)=>a===lowFace.start&&d===lowFace.end;
 const highRoof=recessedFacade({...o,polygon:[high]},facadeStyles.research,{
  body:M.pale,top:M.darker,equipment:false,openEdge:seam
 });
 highRoof.name='机电楼 · 南高翼屋面';
 const lowRoof=recessedFacade({...o,polygon:[low],h:jidianLowRoofHeight,levels:2},facadeStyles.research,{
  body:M.pale,top:M.roof,equipment:false,doors:false,
  openEdge:(a,d)=>seam(a,d)||lowStreet(a,d)
 });
 lowRoof.name='机电楼 · 北低翼屋面';
 const highJoin=campusFacadeEdges(high).find(e=>seam(e.start,e.end));
 const joinFrame=dormEvidenceFrame(highJoin),halfJoin=highJoin.length/2;
 dormEvidencePanel(o,joinFrame,'机电楼 · 高翼外露北山墙',M.pale,-halfJoin,halfJoin,jidianLowRoofHeight,o.h);
 jidianNorthStreet(o,lowFace);
 campusEntryCanopy(campusFront(edges,-1,0),null,10.8,3.3,3.9);
 campusEntryCanopy(roadFace,'机 电 楼',15.1,4.1,4.5);
 jidianEastUpper(o,roadFace);
 for(const [x,z] of [[-488,-271],[-452,-286]])modeledRoofPlant(x,z,o.h,0,4.15);
 seed=following;
}
function jidianNorthStreet(o,edge){
 // On this east-facing edge, local +u points north (negative world z). The north end has fewer, wider windows.
 const f=dormEvidenceFrame(edge),half=edge.length/2,h=jidianLowRoofHeight;
 const concrete=M.pale,finish=M.trim,clad=facadeBatch();
 const skin=(l,r,lo,hi)=>{
  if(r-l<.015||hi-lo<.015)return;
  clad.add([f.at(l,lo),f.at(l,hi),f.at(r,hi),f.at(r,lo)],[l/2.5,lo/2.5,l/2.5,hi/2.5,r/2.5,hi/2.5,r/2.5,lo/2.5]);
 };
 const mixed=[.079,.175,.261,.358,.445,.525,.608,.695,.781,.865,.946];
 const glazed=darkGlass;
 const rows=[[.88,3.19,7],[4.53,7.18,11]];
 let prevY=0;
 for(const [lo,hi,count] of rows){
  skin(-half,half,prevY,lo);
  const centers=count===11?mixed:[.084,.212,.341,.493,.644,.791,.921];
  let from=-half;
  for(let i=centers.length-1;i>=0;i--){
   const q=centers[i];
   const u=(.50-q)*edge.length;
   const w=count===11?(i<3?2.03:1.76):(i<2?2.54:2.02);
   const l=u-w/2,r=u+w/2,mid=(lo+hi)*.5;
   skin(from,l,lo,hi);from=r;
   f.box(M.frame,u,mid,-.111,w,hi-lo,.14,false);
   f.box(glazed,u,mid,-.019,w-.16,hi-lo-.16,.036,false);
   f.box(M.frame,u,mid+.28,.024,w,.078,.052,false);
   if(i>=2||count===7)f.box(M.frame,u,mid,.025,.067,hi-lo-.13,.048,false);
   f.box(finish,u,lo-.065,.085,w+.17,.108,.35,true);
  }
  skin(from,half,lo,hi);prevY=hi;
 }
 skin(-half,half,prevY,h);
 clad.insert(concrete,o.id,true);
 f.box(finish,0,h-.34,.095,edge.length,.16,.31,true);
 f.box(finish,0,3.92,.045,edge.length,.092,.24,false);
 for(const q of [.045,.335])f.box(M.cream,(.50-q)*edge.length,(h+.08)/2,.12,.12,h-.13,.13,false);
 const [vx,,vz]=f.at(half*.70,h,-1.52);
 rod(M.trim,vx,h+.34,vz,.23,.68);
}
function campusSouthBalconies(o,levels,step,depth){
 for(const face of campusFacadeEdges(o.polygon[0])){
  if(face.nz<.84||face.length<9)continue;
  const {angle,length,start,end,nx,nz}=face;
  const x=(start[0]+end[0])/2,z=(start[1]+end[1])/2;
  for(let i=1;i<levels;i++){
   const y=i*step-.10;
   b(M.offwhite,x+nx*.54,y,z+nz*.54,length-.95,.23,depth,angle);
   b(M.steel,x+nx*(.51+depth/2),y+.91,z+nz*(.51+depth/2),length-1.04,.067,.08,angle,null,false);
   for(let u=-length/2+1;u<length/2-.6;u+=2.45){
    const [px,pz]=local(x,z,angle,u,.50+depth/2);
    b(M.steel,px,y+.50,pz,.052,.86,.055,angle,null,false);
   }
  }
 }
}
function dorm1011(o){
 const height=o.bodyHeight, floors=o.southWingLevels, step=height/floors;
 const ring=o.polygon[0], edges=campusFacadeEdges(ring);
 const south=campusFront(edges,0,1),north=campusFront(edges,0,-1);
 const shell=recessedFacade({...o,h:height,levels:floors},facadeStyles.dorm,{body:M.pale,top:M.roof,equipment:false,blind:(a,d,nx,nz,len)=>len>100});
 shell.name='10、11号楼 · 主翼与三座露天天井';
 // 俯视图可区分四个半圆向内伸入端部天井。弧面玻璃沿曲线连续铺设。
 for(const hole of o.polygon.slice(1)){
  const glazing=facadeBatch();
  for(let i=0;i<hole.length;i++){
   const a=hole[i],d=hole[(i+1)%hole.length],len=Math.hypot(d[0]-a[0],d[1]-a[1]);
   if(len>2.9)continue;
   const nx=(d[1]-a[1])/len*.055,nz=(a[0]-d[0])/len*.055;
   const p=[a[0]+nx,a[1]+nz],q=[d[0]+nx,d[1]+nz];
   glazing.add([[p[0],.45,p[1]],[q[0],.45,q[1]],[q[0],height-.35,q[1]],[p[0],height-.35,p[1]]],[0,0,1,0,1,1,0,1]);
   b(M.frame,p[0],height*.5,p[1],.072,height-.80,.072,0,null,false);
   for(let f=1;f<floors;f++)beam(M.frame,[p[0],step*f,p[1]],[q[0],step*f,q[1]],.09,.09,false);
  }
  glazing.insert(M_EXTRA.dormBayGlass,o.id,true);
 }
 // 2019年校方仰视照片中的玻璃凸窗由分间窗台截断，房间外没有通长的开敞阳台。
 for(const edge of [north,south]){
  const west=edge.start[0]<edge.end[0]?edge.start:edge.end;
  const east=west===edge.start?edge.end:edge.start;
  const len=edge.length, ux=(east[0]-west[0])/len,uz=(east[1]-west[1])/len;
  const at=(u,v)=>[west[0]+ux*u+edge.nx*v,west[1]+uz*u+edge.nz*v];
  const cores=[.035,.318,.696,.966];
  for(let bay=0;bay<40;bay++){
   const d=(bay+.5)*len/40;
   if(cores.some(t=>Math.abs(t*len-d)<3.65))continue;
   const [x,z]=at(d,.47);
   b(M_EXTRA.dormBayGlass,x,height/2+.24,z,2.68,height-.50,.95,edge.angle,null,false);
   for(let f=1;f<=floors;f++){
    const [px,pz]=at(d,.53);
    b(M.offwhite,px,f*step-.12,pz,2.84,.23,1.15,edge.angle);
    const [tx,tz]=at(d,.974);
    b(M.frame,tx,(f-.5)*step,tz,.055,step-.29,.065,edge.angle,null,false);
   }
  }
  // 拦杆只在外侧檐线出现，楼梯间与端部比主翼高。
  for(const y of [height+.31,height+.66,height+.94]){
   const [p,q]=at(.5,.1),[r,s]=at(len-.5,.1);
   beam(M.steel,[p,y,q],[r,y,s],.055,.055,false);
  }
  for(let u=1;u<len-1;u+=3.8){
   const [x,z]=at(u,.1);b(M.steel,x,height+.45,z,.06,.94,.06,edge.angle,null,false);
  }
  for(const t of cores){
   const [x,z]=at(t*len,-.45);
   const positions=[],indices=[],cap=[];
   const point=(a)=>[x+ux*2.55*Math.sin(a)+edge.nx*2.25*Math.cos(a),z+uz*2.55*Math.sin(a)+edge.nz*2.25*Math.cos(a)];
   for(let i=0;i<=10;i++){
    const p=point(-Math.PI/2+i*Math.PI/10);
    cap.push(p);positions.push(p[0],.30,p[1],p[0],o.h-.60,p[1]);
    if(i<10){const n=i*2;indices.push(n,n+1,n+2,n+2,n+1,n+3);}
    if(i%2===0)b(M.frame,p[0],(o.h-.3)/2,p[1],.075,o.h-.85,.075,0,null,false);
   }
   const drum=registerCampusShell(o,mesh(positions,null,M_EXTRA.dormBayGlass,indices,true));
   drum.name='10、11号楼 · 弧面采光梯筒';
   const a=cap.reduce((v,p,i)=>{const q=cap[(i+1)%cap.length];return v+p[0]*q[1]-q[0]*p[1];},0);
   if(a<0)cap.reverse();
   registerCampusShell(o,prism([cap],o.h-.59,.59,M.offwhite,M.roof));
   for(let y=step/2;y<o.h-.8;y+=step/2){
    for(let i=0;i<cap.length-1;i++){const p=cap[i],q=cap[i+1];beam(M.frame,[p[0],y,p[1]],[q[0],y,q[1]],.06,.065,false);}
   }
   const [bx,bz]=at(t*len,-1.82);
   const housing=registerCampusShell(o,prism([rectangle(bx-2.5,bz-1.55,bx+2.5,bz+1.55)],height,o.h-height-.23,M.pale,M.roof));
   housing.name='10、11号楼 · 局部高出屋顶的梯间';
  }
 }
}

function oldDorm(o){
 const [x0,z0,x1,z1]=o.bb,split=o.polygon[0].length>4;
 const upper=split
  ? [rectangle(x0+2,z1-16.3,x0+65.2,z1-.95),rectangle(x1-55.4,z0+1.0,x1-1,z0+13.6)]
  : [rectangle(x0+1.0,z0+2.6,x1-4.5,z1-2.1)];
 const rise=Math.max(...upper.map(r=>{const b=boxOf(r);return (b[3]-b[1]+.68)*.24;}));
 const h=o.h-rise-.10, step=h/o.levels;
 const main=recessedFacade({...o,h:h-step,levels:o.levels-1},facadeStyles.dorm,{body:M.pale,top:M.roof,equipment:false});
 main.name=o.name+' · 加层以下主体';
 for(const outline of upper){
  const [west,north,east,south]=boxOf(outline);
  const shell=registerCampusShell(o,prism([outline],h-step,step,M.ivory,M.roof));
  shell.name=o.name+' · 后加顶层';
  for(const [z,dir] of [[north,-1],[south,1]]){
   const bays=Math.floor((east-west-1.5)/3.0);
   for(let i=0;i<bays;i++){
    const x=west+(i+.5)*(east-west)/bays;
    b(M.frame,x,h-step*.51,z+dir*.07,1.55,1.78,.12,0,null,false);
    b(darkGlass,x,h-step*.51,z+dir*.145,1.40,1.63,.05,0,null,false);
    b(M.offwhite,x,h-step*.51,z+dir*.17,.054,1.65,.035,0,null,false);
   }
  }
  campusGableRoof(o,rectangle(west-.22,north-.34,east+.22,south+.34),h+.05,M.greenRoof);
 }
 if(!split){
  // 航拍显示3、4号东端短矩形附体，檐线与长坡顶错开。
  const p=rectangle(x1-7.8,z0+1.6,x1-.55,z1-1.55);
  registerCampusShell(o,prism([p],h-step,step*.78,M.pale,M.greenRoof)).name=o.name+' · 东端短体';
  return;
 }
 // 1、2号西端局部弧面，主体立面仍为普通分窗。弧面外廊在速写上止于加层以下。
 const x=x0+3.7,z=z1-.65,rad=3.35,profile=[];
 for(let i=0;i<=14;i++){const a=i*Math.PI/14;profile.push([x+rad*Math.cos(a),z+rad*Math.sin(a)]);}
 const curvedFloors=o.levels-2;
 const shell=registerCampusShell(o,prism([profile],0,curvedFloors*step,M.pale,M.greenRoof));
 shell.name=o.name+' · 西端弧面';
 for(let f=0;f<curvedFloors;f++)for(let i=0;i<profile.length-1;i++){
  const p=profile[i],q=profile[i+1],ww=Math.hypot(q[0]-p[0],q[1]-p[1]);
  const a=(i+.5)*Math.PI/14,xx=(p[0]+q[0])*.5+.045*Math.cos(a),zz=(p[1]+q[1])*.5+.045*Math.sin(a);
  b(M_EXTRA.dormBayGlass,xx,(f+.57)*step,zz,ww-.048,step*.49,.08,-Math.atan2(q[1]-p[1],q[0]-p[0]),null,false);
 }
}

function campusGableRoof(o,outline,y,metal){
 const [x0,z0,x1,z1]=boxOf(outline),mid=(z0+z1)/2,rise=(z1-z0)*.24;
 const vertices=[[x0,y,z0],[x1,y,z0],[x0,y,z1],[x1,y,z1],[x0,y+rise,mid],[x1,y+rise,mid]];
 // 两片坡面与东西山墙。檐口的挡水边和顺坡金属立缝跟随同一组顶点。
 registerCampusShell(o,mesh(vertices.flat(),null,metal,[0,4,5,0,5,1,4,2,3,4,3,5,0,2,4,1,5,3],true));
 const seam=M_EXTRA.gableSeam;
 for(let x=x0+.55;x<x1;x+=1.65){
  const peak=[x,y+rise+.035,mid];
  for(const z of [z0,z1])beam(seam,[x,y+.035,z],peak,.036,.052,false);
 }
 for(const [a,d] of [[0,1],[2,3],[4,5]])beam(seam,vertices[a],vertices[d],.13,.16);
}
function diningHall(o){
 const glass=M_EXTRA.diningGlass;
 const edges=campusFacadeEdges(o.polygon[0]),h=o.h;
 recessedFacade(o,facadeStyles.dining,{body:M.ivory,top:M.roof,equipment:false,openEdge:(a,d,nx,nz,len)=>len>=5});
 plate(o.polygon,.17,M.plaza,5);
 plate(o.polygon,h/2,M.cream,5);
 const slabMaterial=M_EXTRA.diningSlab;
 plate(o.polygon,h/2-.24,slabMaterial,5);
 for(const edge of edges){
  if(edge.length<5)continue;
  const {start,end,nx,nz,angle}=edge;
  glazedPanel(start[0]+nx*.06,start[1]+nz*.06,end[0]+nx*.06,end[1]+nz*.06,.37,h-.77,{
   bay:2.7,floor:(h-.77)/2,fin:M.steel,depth:.28,material:glass
  });
  b(M.ivory,start[0],h/2,start[1],.62,h,.62,angle);
 }
 rim(o.polygon[0],M.offwhite,h/2,.31,.24);
 rim(o.polygon[0],M.ivory,h-.15,.32,.43);
 campusEntryCanopy(campusFront(edges,0,1),o.name,o.id==='442376441'?24:20,5.2,4.35);
 if(o.id==='442376464')campusRoofSkylight(o,-114,156.8,h,14.8,5.9);
}
function campusRoofSkylight(o,x,z,y,width,depth){
 const x0=x-width/2,x1=x+width/2,z0=z-depth/2,z1=z+depth/2,rise=Math.min(1.28,depth*.25);
 const outline=rectangle(x0,z0,x1,z1);
 registerCampusShell(o,prism([outline],y,.20,M.offwhite,null));
 const eave=y+.20,peak=eave+rise;
 const vertices=[[x0,eave,z0],[x1,eave,z0],[x0,eave,z1],[x1,eave,z1],[x0,peak,z],[x1,peak,z]];
 const glass=M_EXTRA.skylightGlass;
 registerCampusShell(o,mesh(vertices.flat(),null,glass,[0,4,5,0,5,1,4,2,3,4,3,5,0,2,4,1,5,3],false));
 rim(outline,M.offwhite,eave,.16,.14);
 beam(M.offwhite,vertices[4],vertices[5],.14,.14);
 const bays=Math.ceil(width/2);
 for(let i=0;i<=bays;i++){
  const xx=lerp(x0,x1,i/bays);
  for(const zz of [z0,z1])beam(M.offwhite,[xx,eave,zz],[xx,peak,z],.097,.13,false);
 }
}
function academicCourtyardAndSkylights(o){
 recessedFacade(o,facadeStyles.classic,{body:M.pale,top:M.roof,equipment:false});
 if(o.id==='543815691'){
  for(const z of [-163.1,-151.1])campusRoofSkylight(o,-134.5,z,o.h,52,4.2);
  return;
 }
 // 材料楼的庭院是外环朝南的凹口。
 const garden=[[-324.3,-154.4],[-237.9,-153.5],[-238.3,-119.5],[-324.7,-119.3]];
 plate([garden],.135,M.darker,5);
 rim(garden,M.curb,.17,.16,.16);
 const path=Array.from({length:33},(_,i)=>{
  const t=i/32;
  return [lerp(-320,-242,t),-135.6+5.7*Math.sin(t*Math.PI*2)];
 });
 streetStrip(path,2.15,.202,M.paver,2.15);
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i],[px,pz]=path[i-1],angle=Math.atan2(x-px,z-pz);
  b(M.trim,x,.211,z,2.12,.021,.049,angle,null,false);
 }
 for(const [x,z] of [[-313,-143],[-300,-146],[-284,-125],[-269,-147],[-249,-126]]){
  sceneBed(ellipse(x,z,2.8,1.95,0,20),.192,M.curb,M.grass);
  tipShrub(x,z,.77,'natural');
 }
}
function studentAtriumRoof(o,ring){
 const center=avg(ring),[x0,z0,x1,z1]=boxOf(ring);
 // north_area_zoom.jpg shows a pale hipped surround and a smaller glazed cap.
 // Ratios are read from the photograph. The vertical rise remains a model estimate.
 const top=o.h,apronRise=2.8;
 const inner=ring.map(([x,z])=>[lerp(center[0],x,.50),lerp(center[1],z,.61)]);
 const skirt=[],glass=[],indices=[];
 const peak=[center[0],top+Math.min(x1-x0,z1-z0)*.21,center[1]];
 const raised=(point,y)=>[point[0],y,point[1]];
 const blend=(p,q,t)=>p.map((v,k)=>lerp(v,q[k],t));
 for(let i=0;i<ring.length;i++){
  const next=(i+1)%ring.length;
  const a=raised(inner[i],top+apronRise),b=raised(inner[next],top+apronRise);
  const n=4*i;
  skirt.push(...raised(ring[i],top),...raised(ring[next],top),...b,...a);
  indices.push(n,n+1,n+2,n,n+2,n+3);
  glass.push(...a,...b,...peak);
  beam(M.steel,a,b,.10,.12,false);beam(M.steel,a,peak,.11,.13,false);
  for(let j=1;j<6;j++){
   const s=j/6;
   beam(M.steel,blend(a,peak,s),blend(b,peak,s),.045,.05,false);
   beam(M.steel,blend(a,b,s),blend(peak,b,s),.041,.047,false);
   beam(M.steel,blend(b,a,s),blend(peak,a,s),.041,.047,false);
  }
 }
 registerCampusShell(o,mesh(skirt,null,M.pale,indices,true));
 registerCampusShell(o,mesh(glass,null,M_EXTRA.greenGlass,null,true));
}
// The field photographs show the north elevations and the east end walls.
// Local q increases away from the wall, so recesses stay inside the surveyed outline.
function dorm12CornerPlan(o){
 const ring=o.polygon[0];
 const edges=campusFacadeEdges(ring);
 const south=campusFront(edges,0,1),west=campusFront(edges,-1,0);
 const [northWest,start]=[west.start,west.end].sort((a,b)=>a[1]-b[1]);
 const [finish,east]=[south.start,south.end].sort((a,b)=>a[0]-b[0]);
 const unit=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);return [dx/l,dz/l];};
 const westAxis=unit(northWest,start),southAxis=unit(finish,east);
 const p1=start.map((v,i)=>v+.552285*(finish[1]-start[1])*westAxis[i]);
 const p2=finish.map((v,i)=>v-.552285*(finish[0]-start[0])*southAxis[i]);
 // Match the tangents of the two surveyed straight walls at the ends of the arc.
 function point(t,y,offset=0){
  const s=1-t;
  const p=start.map((v,i)=>s*s*s*v+3*s*s*t*p1[i]+3*s*t*t*p2[i]+t*t*t*finish[i]);
  const v=start.map((a,i)=>s*s*(p1[i]-a)+2*s*t*(p2[i]-p1[i])+t*t*(finish[i]-p2[i]));
  const l=Math.hypot(...v);
  return [p[0]-offset*v[1]/l,y,p[1]+offset*v[0]/l];
 }
 return {point,west,northWest,start,finish,
  cut:(a,d)=>Math.max(a[0],d[0])<=finish[0]+.012};
}
function dorm12Corner(o,plan){
 const h=o.h,step=h/o.levels,p=plan.point,recess=1.36;
 const groups=new Map();
 function quad(name,mat,a,b,c,d,normal){
  if(!groups.has(name))groups.set(name,{mat,pos:[],uv:[],index:[]});
  const g=groups.get(name),i=g.pos.length/3;
  const x=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
  const y=new T.Vector3().fromArray(c).sub(new T.Vector3().fromArray(a));
  const forward=x.cross(y).dot(new T.Vector3(...normal))>0;
  g.pos.push(...a,...b,...c,...d);
  const du=Math.hypot(...b.map((v,i)=>v-a[i]))/2.5,dv=Math.hypot(...d.map((v,i)=>v-a[i]))/2.5;
  g.uv.push(0,0,du,0,du,dv,0,dv);
  g.index.push(...(forward?[i,i+1,i+2,i,i+2,i+3]:[i,i+2,i+1,i,i+3,i+2]));
 }
 const out=(t)=>{const a=p(t,0),b=p(t,0,1);return [b[0]-a[0],0,b[2]-a[2]];};
 function spans(t0,t1,draw){
  const segments=Math.max(1,Math.ceil((t1-t0)*18));
  for(let j=0;j<segments;j++)draw(t0+(t1-t0)*j/segments,t0+(t1-t0)*(j+1)/segments);
 }
 function arc(name,mat,t0,t1,y0,y1,q,facing=1){
  spans(t0,t1,(a,b)=>quad(name,mat,p(a,y0,q),p(b,y0,q),p(b,y1,q),p(a,y1,q),out((a+b)/2).map(v=>v*facing)));
 }
 function ledge(name,mat,t0,t1,y,q0,q1,up=1){
  spans(t0,t1,(a,b)=>quad(name,mat,p(a,y,q0),p(b,y,q0),p(b,y,q1),p(a,y,q1),[0,up,0]));
 }
 function cross(name,mat,t,lo,hi,y0,y1,side){
  const n=out(t);
  quad(name,mat,p(t,y0,lo),p(t,y0,hi),p(t,y1,hi),p(t,y1,lo),[n[2]*side,0,-n[0]*side]);
 }
 function band(name,mat,t0,t1,lo,hi,y0,y1){
  arc(name,mat,t0,t1,y0,y1,hi);
  arc(name,mat,t0,t1,y0,y1,lo,-1);
  ledge(name,mat,t0,t1,y1,lo,hi);ledge(name,mat,t0,t1,y0,lo,hi,-1);
  cross(name,mat,t0,lo,hi,y0,y1,-1);cross(name,mat,t1,lo,hi,y0,y1,1);
 }
 // Rebuild the straight west end with narrow openings above ground level.
 const [a,d]=[plan.northWest,plan.start],len=plan.west.length,wallNormal=out(0);
 const endPoint=(u,y,q=0)=>[a[0]+(d[0]-a[0])*u/len+wallNormal[0]*q,y,a[1]+(d[1]-a[1])*u/len+wallNormal[2]*q];
 function endFace(mat,name,l,r,y0,y1,q=0){
  quad(name,mat,endPoint(l,y0,q),endPoint(r,y0,q),endPoint(r,y1,q),endPoint(l,y1,q),wallNormal);
 }
 const left=len*.43-.41,right=left+.82,wall='西端山墙',windows='山墙窄窗';
 endFace(M.ivory,wall,0,len,0,step);
 for(let f=1;f<o.levels;f++){
  const y=f*step,bottom=y+.79,top=y+2.32;
  endFace(M.ivory,wall,0,left,y,y+step);endFace(M.ivory,wall,right,len,y,y+step);
  endFace(M.ivory,wall,left,right,y,bottom);endFace(M.ivory,wall,left,right,top,y+step);
  endFace(M.frame,windows,left,right,bottom,top,-.17);
  endFace(darkGlass,'山墙窄窗内面',left+.045,right-.045,bottom+.065,top-.065,-.156);
  const ax=[(d[0]-a[0])/len,0,(d[1]-a[1])/len];
  for(const u of [left,right]){
   quad(wall,M.ivory,endPoint(u,bottom),endPoint(u,bottom,-.18),endPoint(u,top,-.18),endPoint(u,top),ax.map(v=>v*(u===left?1:-1)));
  }
  for(const y of [bottom,top]){
   quad(wall,M.ivory,endPoint(left,y),endPoint(right,y),endPoint(right,y,-.18),endPoint(left,y,-.18),[0,y===bottom?1:-1,0]);
  }
 }
 // The lobby closes at its inner wall. Glazing sits behind the outer stair nosing.
 const lobby=M_EXTRA.diningGlass.clone();lobby.opacity=.48;lobby.side=T.DoubleSide;
 const canopy=M_EXTRA.canopyGlass.clone();canopy.opacity=.47;canopy.side=T.DoubleSide;
 const glass='弧形门厅玻璃',frame='门厅金属分格',stairs='弧形入口台阶',inside='门厅内墙';
 for(let j=0;j<3;j++){
  const outer=1.10-j*.38,inner=outer-.38,top=.135*(j+1);
  band(stairs,M.pale,0,1,inner,outer,0,top);
 }
 ledge(stairs,M.pale,0,1,.405,-2.23,-.04);
 arc(inside,M.ivory,0,1,.385,step-.13,-2.22);
 for(const t of [0,1])cross(inside,M.ivory,t,-2.24,0,.385,step-.12,t===0?1:-1);
 arc(glass,lobby,0,1,.41,step-.19,-.25);
 band(frame,M.frame,0,1,-.31,-.209,2.28,2.34);
 for(let j=0;j<=8;j++){
  const t=j/8,lo=Math.max(0,t-.0043),hi=Math.min(1,t+.0043);
  band(frame,M.frame,lo,hi,-.32,-.20,.405,step-.14);
 }
 for(const t of [.489,.511])band(frame,M.steel,t-.002,t+.002,-.206,-.14,1.13,1.51);
 const cover='透明外挑弧雨篷',metal='雨篷金属框',coverHeight=2.76;
 ledge(cover,canopy,0,1,coverHeight,-.25,1.48);
 band(metal,M.steel,0,1,1.43,1.50,coverHeight-.07,coverHeight+.025);
 for(let j=0;j<=7;j++){
  const t=j/7;ledge(metal,M.steel,Math.max(0,t-.0044),Math.min(1,t+.0044),coverHeight+.009,-.28,1.48);
 }
 // Independent annular floor plates, parapets and inner glazing leave open air between.
 const slab='五层阳台楼板',back='退进的阳台后墙',pane='阳台后窗',rail='阳台局部水平栏杆',parapet='浅色弧板栏杆';
 for(let f=1;f<o.levels;f++){
  const y=step*f;
  band(slab,M.pale,0,1,-recess-.06,.11,y-.15,y+.06);
  for(const [lo,hi] of [[0,.47],[.68,1]])band(parapet,M.offwhite,lo,hi,-.095,.036,y+.06,y+.91);
  for(const dh of [.36,.64,.90])band(rail,M.steel,.47,.68,-.067,-.018,y+dh,y+dh+.043);
  for(const t of [.475,.675])band(rail,M.steel,t-.004,t+.004,-.068,-.015,y+.06,y+.946);
  for(const [lo,hi] of [[0,.5],[.5,1]]){
   const l=lo+.078,r=hi-.076,y0=y+.25,y1=y+step-.40;
   arc(back,M.ivory,lo,l,y+.055,y+step-.14,-recess);
   arc(back,M.ivory,r,hi,y+.055,y+step-.14,-recess);
   arc(back,M.ivory,l,r,y+.055,y0,-recess);arc(back,M.ivory,l,r,y1,y+step-.14,-recess);
   arc(pane,darkGlass,l,r,y0,y1,-recess-.045);
   arc('阳台后窗框',M.frame,(l+r)/2-.004,(l+r)/2+.004,y0,y1,-recess-.028);
  }
  for(const t of [0,.50,1]){
   const lo=Math.max(0,t-.010),hi=Math.min(1,t+.010);
   band('阳台浅色分隔墙',M.ivory,lo,hi,-recess,.006,y+.055,y+step-.14);
  }
 }
 band('圆角檐口底面',M.ivory,0,1,-recess-.05,.052,h-.16,h+.04);
 for(const [name,g] of groups){
  const part=mesh(g.pos,g.uv,g.mat,g.index,!g.mat.transparent);
  part.name=o.name+' · '+name;part.userData.place=o.id;modelMeshes.push(part);
 }
}
function photographedDorm(o){
 const formerApartment=o.id==='442376457',floorCount=o.levels||Math.round(o.h/3.02);
 const h=formerApartment?o.h:o.h-1.22;
 const westCorner=formerApartment?dorm12CornerPlan(o):null;
 const roof=recessedFacade({...o,h,levels:floorCount},facadeStyles.dorm,{
  body:M.ivory,top:M.greenRoof,equipment:false,
  openEdge:(a,d,nx,nz,len)=>(len>9&&(nz<-.92||nx>.92))||Boolean(westCorner&&westCorner.cut(a,d))
 });
 roof.name=o.name+' · 航片屋面';
 if(westCorner)dorm12Corner(o,westCorner);
 const batches=new Map();
 function quad(mat,a,b,c,d,normal){
  if(!batches.has(mat))batches.set(mat,{pos:[],uv:[],index:[]});
  const g=batches.get(mat),i=g.pos.length/3;
  const ab=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
  const ac=new T.Vector3().fromArray(c).sub(new T.Vector3().fromArray(a));
  const front=ab.cross(ac).dot(new T.Vector3(...normal))>0;
  for(const p of [a,b,c,d])g.pos.push(...p);
  g.uv.push(0,0,1,0,1,1,0,1);
  g.index.push(...(front?[i,i+1,i+2,i,i+2,i+3]:[i,i+2,i+1,i,i+3,i+2]));
 }
 for(const [i,a] of o.polygon[0].entries()){
  const d=o.polygon[0][(i+1)%o.polygon[0].length],dx=d[0]-a[0],dz=d[1]-a[1],len=Math.hypot(dx,dz);
  if(len<9)continue;
  const ux=dx/len,uz=dz/len,nx=uz,nz=-ux;
  const p=(x,y,q)=>[a[0]+ux*x+nx*q,y,a[1]+uz*x+nz*q];
  const face=(mat,x0,x1,y0,y1,q)=>quad(mat,p(x0,y0,q),p(x1,y0,q),p(x1,y1,q),p(x0,y1,q),[nx,0,nz]);
  const reveal=(x,y0,y1,depth,dir)=>quad(M.pale,p(x,y0,0),p(x,y1,0),p(x,y1,-depth),p(x,y0,-depth),[ux*dir,0,uz*dir]);
  const shelf=(mat,x0,x1,y,q0,q1,up)=>quad(mat,p(x0,y,q0),p(x1,y,q0),p(x1,y,q1),p(x0,y,q1),[0,up,0]);
  const north=nz<-.92,east=nx>.92,south=nz>.92;
  if(north||east){
   const bands=east?[[len*.47,len*.57,false]]:formerApartment?[[len*.055,len*.945,true]]:
    [[len*.025,len*.354,true],[len*.377,len*.623,false],[len*.646,len*.975,true]];
   const step=(h-.58)/floorCount;
   for(let f=0;f<floorCount;f++){
    const y=.19+f*step;
    let last=0;
    for(const [start,end,ribbon] of bands){
     if(start>last)face(M.ivory,last,start,y,y+step,0);
     const n=ribbon?1:east?1:Math.max(2,Math.round((end-start)/2.7));
     const pitch=(end-start)/n;
     for(let bay=0;bay<n;bay++){
      const x0=start+(bay+(ribbon?0:.18))*pitch,x1=start+(bay+(ribbon?1:.82))*pitch;
      const bottom=y+step*(ribbon?.30:.25),top=y+step*(ribbon?.88:.83),depth=ribbon?(formerApartment?.76:.29):.20;
      if(!ribbon){face(M.ivory,start+bay*pitch,x0,y,y+step,0);face(M.ivory,x1,start+(bay+1)*pitch,y,y+step,0);}
      face(M.ivory,x0,x1,y,bottom,0);face(M.ivory,x0,x1,top,y+step,0);
      face(darkGlass,x0,x1,bottom,top,-depth);
      shelf(M.offwhite,x0,x1,bottom,-depth,0,1);shelf(M.pale,x0,x1,top,-depth,0,-1);
      reveal(x0,bottom,top,depth,1);reveal(x1,bottom,top,depth,-1);
      if(ribbon){
       const bays=Math.max(1,Math.round((x1-x0)/2.9));
       for(let j=1;j<bays;j++){
        const mid=x0+j*(x1-x0)/bays;
        face(M.frame,mid-.052,mid+.052,bottom,top,-depth+.024);
        if(formerApartment&&j%2===0){
         face(M.ivory,mid-.10,mid+.10,bottom,top,0);
         reveal(mid+.10,bottom,top,depth,1);reveal(mid-.10,bottom,top,depth,-1);
        }
       }
      }
     }
     last=end;
    }
    if(last<len)face(M.ivory,last,len,y,y+step,0);
   }
   face(M.ivory,0,len,0,.19,0);face(M.ivory,0,len,h-.39,h,0);
  }
  if(!formerApartment&&(north||south)){
   // Paired wings have short red-brown sloping panels separated by light concrete fins.
   const spans=[[.02,.36],[.64,.98]];
   for(const [lo,hi] of spans)for(let k=0;k<3;k++){
    const start=len*(lo+(hi-lo)*k/3),end=len*(lo+(hi-lo)*(k+1)/3);
    const outer=.12,inner=-1.73,foot=h+.11,peak=h+1.22;
    for(const [t0,t1,mat] of [[start,start+.20,M.offwhite],[start+.20,end-.20,M.brick],[end-.20,end,M.offwhite]]){
     quad(mat,p(t0,foot,outer),p(t1,foot,outer),p(t1,peak,inner),p(t0,peak,inner),[nx*.5,1,nz*.5]);
    }
    face(M.offwhite,start,end,h,foot,outer);
   }
  }
 }
 if(!formerApartment){
  const [w,n,e,s]=o.bb,span=e-w,depth=s-n;
  // The roofs have two pale strips flanking the central green roof section.
  for(const [left,right] of [[.223,.399],[.608,.782]]){
   const strip=plate([rectangle(w+span*left,n+depth*.08,w+span*right,s-depth*.08)],h+.07,M.pale);
   registerCampusShell(o,strip).name=o.name+' · 中部浅色屋面';
  }
 }else{
  // Two rows of small marks are visible on the roof. Equipment type is unresolved.
  const [w,n,e,s]=o.bb;
  for(const row of [.40,.60])for(let j=0;j<12;j++){
   const x=w+(e-w)*(.11+.073*j),z=n+(s-n)*row;
   b(M.trim,x,h+.13,z,.46,.26,.40,0,null,false);
  }
 }
 for(const [mat,g] of batches){
  const shell=registerCampusShell(o,mesh(g.pos,g.uv,mat,g.index,true));
  shell.name=o.name+(mat===darkGlass?' · 实拍窗带内面':mat===M.brick?' · 分段红褐坡檐':' · 实拍端墙及檐口');
 }
}
function beiyanDormFacade(o){
 const roof=recessedFacade(o,facadeStyles.dorm,{
  top:M.greenRoof,equipment:false,doors:false,
  openEdge:(_a,_b,nx,nz)=>nx<-.92||nz<-.92
 });
 const edges=campusFacadeEdges(o.polygon[0]),h=o.h;
 const levels=o.levels||Math.round(h/facadeStyles.dorm[3]),step=h/levels;
 for(const west of [true,false]){
  const edge=west?campusFront(edges,-1,0):campusFront(edges,0,-1);
  const {start,end,length,angle,nx,nz}=edge,mid=length/2;
  const ux=(end[0]-start[0])/length,uz=(end[1]-start[1])/length;
  const p=(t,y,q=0)=>[start[0]+ux*t+nx*q,y,start[1]+uz*t+nz*q];
  const panels=new Map();
  function quad(material,corners,uv){
   if(!panels.has(material))panels.set(material,facadeBatch());
   panels.get(material).add(corners,uv);
  }
  function face(mat,a,d,low,high,q=0){
   if(d<=a||high<=low)return;
   quad(mat,[p(a,low,q),p(d,low,q),p(d,high,q),p(a,high,q)],
    [a/2.5,low/2.5,d/2.5,low/2.5,d/2.5,high/2.5,a/2.5,high/2.5]);
  }
  function part(mat,t,y,q,w,height,depth){
   const [x,,z]=p(t,y,q);b(mat,x,y,z,w,height,depth,angle,null,false);
  }
  const liningUV=[0,0,1,0,1,1,0,1];
  function opening(t,w,lo,hi,door){
   const a=t-w/2,d=t+w/2,depth=door?.28:.19;
   quad(M.pale,[p(a,lo,0),p(a,lo,-depth),p(a,hi,-depth),p(a,hi,0)],liningUV);
   quad(M.pale,[p(d,lo,-depth),p(d,lo,0),p(d,hi,0),p(d,hi,-depth)],liningUV);
   quad(M.trim,[p(a,lo,0),p(d,lo,0),p(d,lo,-depth),p(a,lo,-depth)],liningUV);
   quad(M.pale,[p(a,hi,-depth),p(d,hi,-depth),p(d,hi,0),p(a,hi,0)],liningUV);
   const frame=door?M.chrome:M.frame;
   face(door?glassM[3]:glassM[1],a,d,lo,hi,-depth);
   const slots=door?4:w>1.32?2:1;
   for(let j=0;j<=slots;j++)part(frame,a+j*w/slots,(lo+hi)/2,-depth+.035,.052,hi-lo,.055);
   for(const y of [lo+.025,hi-.025,hi-(door?.46:.27)])part(frame,t,y,-depth+.042,w,.05,.07);
   if(door)for(const offset of [-.10,.10])part(M.chrome,t+offset,lo+1.07,-depth+.12,.035,.39,.045);
  }
  function row(mat,left,right,y0,y1,bottom,top,windows,isDoor=false){
   let prev=left;
   for(const [t,w] of windows){
    const lo=t-w/2,hi=t+w/2;
    face(mat,prev,lo,y0,y1);face(mat,lo,hi,y0,bottom);face(mat,lo,hi,top,y1);
    opening(t,w,bottom,top,isDoor);prev=hi;
   }
   face(mat,prev,right,y0,y1);
  }
  if(west){
   // Ground photograph fixes the entrance axis and the narrow opening above it.
   // Continue the upper rhythm within the existing estimated building height.
   const sill=.84,head=3.53,doorWidth=3.52,firstTop=5.48;
   face(M.pale,0,length,0,.48);
   row(M.brick,0,length,.48,firstTop,sill,head,[[mid,doorWidth]],true);
   let low=firstTop;
   for(let level=2;level<levels;level++){
    const top=level===levels-1?h:(level+1)*step-.45;
    row(M.brick,0,length,low,top,low+.56,Math.min(low+2.03,top-.25),[[mid,.96]]);
    low=top;
   }
   for(const side of [-1,1])part(M.cream,mid+side*(doorWidth/2+.21),(head+sill)/2,.09,.42,head-sill,.50);
   part(M.cream,mid,head+.12,.09,doorWidth+.84,.24,.50);
   const risers=6,rise=sill/risers,tread=.35,landing=.65;
   part(M.pale,mid,sill/2,landing/2,4.65,sill,landing);
   for(let j=0;j<risers;j++){
    const t=(j+.5)/risers,y=sill-j*rise,q=landing+(j+.5)*tread,width=4.65+.95*t;
    part(M.pale,mid,y/2,q,width,y,tread+.005);
    for(const side of [-1,1])part(M.carbon,mid+side*(width/2+.13),(y+.47)/2,q,.26,y+.47,tread+.008);
   }
   for(const side of [-1,1])part(M.carbon,mid+side*2.47,(sill+.47)/2,landing/2,.26,sill+.47,landing);
   // Curved metal fascia with an opaque soffit.
   const section=[[.02,4.03],[1.55,4.03],[1.52,3.93],[1.43,3.81],[1.24,3.72],[.02,3.72]];
   const half=2.92,pts=[],indices=[];
   for(const t of [mid-half,mid+half])for(const [q,y] of section)pts.push(...p(t,y,q));
   const n=section.length;
   for(let j=0;j<n;j++){
    const k=(j+1)%n;indices.push(j,j+n,k+n,j,k+n,k);
   }
   for(let j=1;j<n-1;j++)indices.push(0,j,j+1,n,n+j+1,n+j);
   const canopy=registerCampusShell(o,mesh(pts,null,M.steel.clone(),indices,true));
   canopy.material.side=T.DoubleSide;canopy.name='14号楼 · 西端金属雨篷';
   const q=.22;
   part(M.sportBlue,mid,4.77,q,5.36,1.47,.14);
   const board=(text,right,y,width,height)=>{
    const [x,,z]=p(mid-right,y,q+.082);
    const label=sign(text,width,height,x,y,z,angle,'#ffffff');label.name='14号楼门头 · '+text;
    // The shared label canvas is 1024 by 192. Trim its transparent margins
    // so each short line occupies its own panel at the proportions in the photo.
    const uv=label.geometry.attributes.uv,span=(text.length*100+16)/1024;
    for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-.5)*span,.49+(uv.getY(i)-.5)*.69);
    uv.needsUpdate=true;
    registerCampusShell(o,label);
   };
   board('北研楼',-.04,4.88,2.27,.79);
   board('学生',1.82,5.04,1.06,.51);board('公寓',1.82,4.59,1.06,.51);
   board('北京工业大学',-1.91,5.00,1.16,.25);board('后勤服务集团',-1.91,4.66,1.16,.25);
  }else{
   // North runs west-to-east in the oriented polygon. Dimensions and the
   // repetitions outside the visible corner are model estimates.
   const westEnd=length*.22;
   // The two dated-unknown ground views delimit a light/brick/light sequence.
   // Positions use the existing bay grid, not surveyed door thresholds.
   const count=Math.round((length-westEnd)/3.3),bay=(length-westEnd)/count;
   const brick0=Math.round(count*.53),brick1=brick0+2;
   const service=new Set([Math.round(count*.30),Math.round(count*.80)]);
   const along=j=>westEnd+(j+.5)*bay,doorW=1.12;
   let plinth=0;
   for(const j of service){
    const t=along(j);face(M.pale,plinth,t-doorW/2,0,.43);plinth=t+doorW/2;
   }
   face(M.pale,plinth,length,0,.43);
   for(let f=0;f<levels;f++){
    const y=f*step,y0=f?y:.43,bottom=y+1.05,top=y+2.44;
    const paired=[];
    for(let j=0;j<3;j++){
     const t=westEnd*(j+.5)/3;
     paired.push([t-.83,1.38],[t+.83,1.38]);
     face(M.cream,t-.105,t+.105,bottom,top,.014);
     if(f>0&&(f+j)%3===0){
      part(M.offwhite,t+1.63,bottom-.28,.25,.62,.42,.41);
      part(M.frame,t+1.63,bottom-.28,.467,.46,.27,.035);
     }
    }
    row(M.brick,0,westEnd,y0,y+step,bottom,top,paired);
    for(let j=0;j<count;j++){
     const a=westEnd+j*bay,d=a+bay,t=along(j);
     const mat=j>=brick0&&j<brick1?M.brick:M.ivory;
     if(f===0&&service.has(j)){
      const lo=t-doorW/2,hi=t+doorW/2,head=2.10;
      face(mat,a,lo,y0,step);face(mat,hi,d,y0,step);face(mat,lo,hi,head,step);
      quad(M.trim,[p(lo,.04,0),p(lo,.04,-.10),p(lo,head,-.10),p(lo,head,0)],liningUV);
      quad(M.trim,[p(hi,.04,-.10),p(hi,.04,0),p(hi,head,0),p(hi,head,-.10)],liningUV);
      quad(M.pale,[p(lo,head,-.10),p(hi,head,-.10),p(hi,head,0),p(lo,head,0)],liningUV);
      face(M.carbon,lo,hi,.04,head,-.10);
      part(M.pale,t,head+.14,.36,1.91,.17,.79);
     }else{
      row(mat,a,d,y0,y+step,bottom,top,[[t,1.53]]);
      // Only the two ground windows next to the photographed eastern side door.
      if(f===0&&Math.abs(j-Math.round(count*.80))===1){
       const hw=.70,hh=(top-bottom)/2-.07,cy=(bottom+top)/2;
       for(const slope of [-1,1])for(let k=-5;k<=5;k++){
        const q=k*.27,x1=Math.max(-hw,slope>0?-hh-q:q-hh),x2=Math.min(hw,slope>0?hh-q:q+hh);
        if(x2-x1<.04)continue;
        const y1=cy+slope*x1+q,y2=cy+slope*x2+q,t0=.013;
        quad(M.trim,[p(t+x1,y1-t0,-.075),p(t+x2,y2-t0,-.075),p(t+x2,y2+t0,-.075),p(t+x1,y1+t0,-.075)],liningUV);
       }
       part(M.pale,t,bottom-.053,.077,1.69,.106,.215);
      }
     }
    }
    for(let j=0;j<3;j++){
     const t=westEnd*(j+.5)/3;
     face(M.cream,t-1.50,t+1.50,top+.10,top+.39,.014);
    }
   }
  }
  for(const [mat,batch] of panels)batch.insert(mat,o.id,true);
 }
 return roof;
}
function dorm13WestGable(o){
 // The short building beside the north field; only the west elevation is replaced.
 const roof=recessedFacade(o,facadeStyles.dorm,{top:M.greenRoof,equipment:false,
  replaceEvidenceRange:(a,d,nx,nz,len)=>nx<-.98?[0,len]:null});
 const w=campusFront(campusFacadeEdges(o.polygon[0]),-1,0),p=dormEvidenceFrame(w);
 const half=w.length/2,H=o.h,W=w.length*.275,portal=W*.48,door=portal*.66;
 const deck=.63,canopy=H*.275,low=canopy+.32,high=H*.959;
 const pink=m('#c79e8e'),reveal=m('#ab8a76'),screen=M.offwhite;
 const panel=(label,material,l,r,y0,y1,v=0)=>dormEvidencePanel(o,p,'13号楼 · '+label,material,l,r,y0,y1,v);
 const box=(mat,u,y,v,width,height,depth)=>p.box(mat,u,y,v,width,height,depth,false);
 // Separate recessed entrance and lattice void from the unfenestrated side panels.
 panel('西山墙北侧暖色实墙',pink,-half,-W/2,0,H);
 panel('西山墙南侧暖色实墙',pink,W/2,half,0,H);
 panel('西墙上沿',pink,-W/2,W/2,high,H);
 panel('门框左侧',pink,-W/2,-portal,0,low);
 panel('门框右侧',pink,portal,W/2,0,low);
 panel('西端门厅后壁',reveal,-portal,portal,deck,low,-.39);
 box(M.frame,0,(deck+canopy-.20)/2,-.32,door*2,canopy-.20-deck,.10);
 for(const side of [-1,1])box(glassM[3],side*door*.48,(deck+canopy-.23)/2,-.259,door*.88,canopy-.30-deck,.026);
 box(M.frame,0,canopy-.87,-.226,door*2,.075,.059);
 for(const side of [-1,1])box(reveal,side*(door+.21),(deck+canopy)/2,-.04,.40,canopy-deck,.69);
 box(M.pale,0,canopy-.11,.76,W*1.11,.22,1.67);
 for(const u of [-.41,-.14,.14,.41])box(reveal,u*W,canopy-.31,.65,.12,.17,1.50);
 const steps=4;
 for(let j=0;j<steps;j++){
  const rise=deck*(steps-j)/steps,far=1.43+j*.34;
  box(M.pale,0,rise/2,far/2,W*1.06,rise,far);
 }
 // A sloping side rail is visible on the right of the photograph; do not connect it to navigation.
 const u0=W*.49,u1=W*1.24,h1=.15,v0=.23,v1=1.40;
 const slab=[p.at(u0,deck,v0),p.at(u1,h1,v0),p.at(u1,h1,v1),p.at(u0,deck,v1),p.at(u0,0,v1),p.at(u1,0,v1)];
 const ramp=registerCampusShell(o,mesh(slab.flat(),[0,0,1,0,1,1,0,1,0,0,1,0],M.pale,[0,2,1,0,3,2,4,5,2,4,2,3],false));
 ramp.name='13号楼 · 西入口侧斜面可见段';
 const rails=[p.at(W*.49,deck+.88,1.36),p.at(W*1.24,h1+.88,1.36)];
 beam(M.steel,rails[0],rails[1],.053,.057,false);
 for(const t of [0,.5,1]){
  const u=W*(.49+.75*t),v=1.36,y=deck*(1-t)+h1*t;
  box(M.steel,u,y+.43,v,.055,.86,.055);
 }
 // One continuous light frame and alternating vertical/horizontal open blocks.
 panel('花格后方暗部',M.dark,-W/2,W/2,low,high,-.27);
 const frame=W*.074;
 for(const side of [-1,1])box(screen,side*(W-frame)/2,(low+high)/2,.035,frame,high-low,.27);
 box(screen,0,low+.10,.035,W,.20,.27);box(screen,0,high-.10,.035,W,.20,.27);
 const inner=W-2*frame,l=-inner/2,bottom=low+.17,top=high-.17,cols=6,rows=16,cw=inner/cols,ch=(top-bottom)/rows;
 for(let j=0;j<=cols;j++)box(screen,l+j*cw,(top+bottom)/2,-.010,.077,top-bottom,.17);
 for(let i=0;i<=rows;i++)box(screen,0,bottom+i*ch,-.010,inner,.063,.17);
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const u=l+(j+.5)*cw,y=bottom+(i+.5)*ch;
  if((i+j)%2===0)box(screen,u,y,-.012,.081,ch,.17);
  else box(screen,u,y,-.012,cw,.067,.17);
 }
 return roof;
}
function northDormRoof(o){
 const shorter=o.id==='852324685';
 const [w,n,e,s]=o.bb,span=e-w,depth=s-n;
 const main=o.id==='852324686'?beiyanDormFacade(o):dorm13WestGable(o);
 main.name=o.name+' · 航片屋面';
 const footprints=shorter?[[.13,.47,.23,.85],[.82,.45,.92,.81]]:
  [[.22,.035,.29,.61],[.72,.035,.79,.60]];
 for(const [x0,z0,x1,z1] of footprints){
  const rect=rectangle(w+span*x0,n+depth*z0,w+span*x1,n+depth*z1);
  const shape=registerCampusShell(o,prism([rect],o.h,.52,M.pale,M.greenRoof));
  shape.name=o.name+' · 航片屋面凸起';
  shape.userData.roof.name=o.name+' · 航片屋面凸起顶面';
 }
}

// Photographs establish entrance form, not dimensions. Surveyed main footprints stay untouched.
function dormEvidenceFrame(edge,along=.5){
 const x=lerp(edge.start[0],edge.end[0],along),z=lerp(edge.start[1],edge.end[1],along);
 const at=(u,y,v=0)=>{const q=local(x,z,edge.angle,u,v);return [q[0],y,q[1]];};
 const box=(mat,u,y,v,w,h,d,cast=true)=>{
  const [px,,pz]=at(u,y,v);b(mat,px,y,pz,w,h,d,edge.angle,null,cast);
 };
 return {at,box,edge,angle:edge.angle};
}
function dormEvidencePanel(o,frame,label,mat,l,r,low,high,v=0){
 const p=frame.at;const a=p(l,low,v),b=p(r,low,v),c=p(r,high,v),d=p(l,high,v);
 const m=mesh([...a,...b,...c,...d],[l/2.5,low/2.5,r/2.5,low/2.5,r/2.5,high/2.5,l/2.5,high/2.5],mat,[0,1,2,0,2,3],true);
 registerCampusShell(o,m).name=label;
}
function dormEvidenceCapsule(o,frame,name,rx,depth,y,height,material,u=0,v=0){
 const pts=Array.from({length:25},(_,i)=>{const a=i*Math.PI/24,[x,,z]=frame.at(u+rx*Math.cos(a),0,v+depth*Math.sin(a));return [x,z];});

 const body=registerCampusShell(o,prism([pts],y,height,material,material));
 body.name=name;return body;
}
function dormEvidenceSign(o,frame,name,width,height,u,y,v){
 const [x,,z]=frame.at(u,y,v);const m=sign(name,width,height,x,y,z,frame.angle,'#fff','#185998');
 m.name=name;m.userData.place=o.id;
}
function dormEvidenceWindow(frame,u,y,w,h,v){
 frame.box(M.frame,u,y,v,w,h,.085,false);
 for(const k of [-1,1])frame.box(darkGlass,u+k*w*.245,y,v+.050,w*.44,h-.11,.035,false);
}
function dorm9Evidence(o){
 const front=campusFront(campusFacadeEdges(o.polygon[0]),-1,0);
 const p=dormEvidenceFrame(front,.365),lx=front.length*.365,rx=front.length*.635; // local +u follows south
 const mask=(a,d,nx)=>nx<-.93;
 recessedFacade(o,facadeStyles.dorm,{replaceEvidenceRange:(...q)=>mask(...q)?[0,q[4]]:null});
 const H=o.h;
 // Keep the original west wall as the background; recessed-looking panels use a separate exterior skin.
 dormEvidencePanel(o,p,'9号楼 · 西侧浅色墙体',M.ivory,-rx,lx,0,H);
 const archGlass=M_EXTRA.dormBayGlass.clone();archGlass.side=T.DoubleSide;archGlass.transparent=false;
 const arcAt=(a,y,fade=1)=>p.at(4.02*Math.sin(a),y,2.36*Math.cos(a)*fade-.17);
 for(let j=0;j<3;j++)
  dormEvidenceCapsule(o,p,'9号楼 · 弧形阶梯 '+(j+1),4.96-j*.31,3.51-j*.35,0,.135*(j+1),deepSill);
 for(const [name,y,h,w,d] of [['一层弧形挑檐',2.66,1.02,4.30,2.82],['二层弧形挑檐',5.64,.79,4.33,2.88]]){
  dormEvidenceCapsule(o,p,'9号楼 · '+name,w,d,y,h,M.cream);
 }
 for(const [y0,y1] of [[.405,2.68],[3.67,5.66]]){
  const verts=[],uv=[],indices=[];
  for(let i=0;i<=24;i++){
   const u=-Math.PI*.49+i/24*Math.PI*.98;
   verts.push(...arcAt(u,y0),...arcAt(u,y1));uv.push(i/24,0,i/24,1);
   if(i<24)indices.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
   if(i%3===0)beam(M.frame,arcAt(u,y0,1.02),arcAt(u,y1,1.02),.087,.085,false);
  }
  registerCampusShell(o,mesh(verts,uv,archGlass,indices,false)).name='9号楼 · 玻璃弧面与门扇';
  for(const a of [-.72,.39]){
   const [x,,z]=arcAt(a,y0,1.22);rod(M.cream,x,(y0+y1)/2,z,.27,y1-y0);
  }
  for(const a of [-.17,.0,.17]){
   const [x,,z]=arcAt(a,y0,1.02);rod(M.steel,x,y0+1.15,z,.027,.28,false);
  }
 }
 dormEvidenceSign(o,p,'9 学生公寓',2.89,.68,.0,3.20,2.86);
 for(const y of [1.58,4.57,7.60,10.47,13.36,16.15]){
  for(let u=-rx+2.1;u<lx-1.16;u+=2.54)if(Math.abs(u)>4.62)
   dormEvidenceWindow(p,u,y,Math.abs(u)>13?.76:1.69,1.38,.054);
  if(y<7)continue;
  for(let i=-2;i<=2;i++)dormEvidenceWindow(p,i*1.48,y,1.39,1.29,.31);
  p.box(M.cream,0,y-.82,.17,7.71,.29,.44);
 }
}
function dorm8RoundPane(o,frame,label,center,y,r){
 const p=frame.at,verts=[],uv=[],idx=[];
 verts.push(...p(center,y,.085));uv.push(.5,.5);
 for(let i=0;i<28;i++){
  const a=i/28*TAU;
  verts.push(...p(center+r*Math.cos(a),y+r*Math.sin(a),.085));uv.push((1+Math.cos(a))/2,(1+Math.sin(a))/2);
  idx.push(0,i+1,(i+1)%28+1);
  const b=(i+1)/28*TAU;
  beam(M.pale,p(center+(r+.055)*Math.cos(a),y+(r+.055)*Math.sin(a),.11),p(center+(r+.055)*Math.cos(b),y+(r+.055)*Math.sin(b),.11),.10,.10,false);
 }
 registerCampusShell(o,mesh(verts,uv,darkGlass,idx,false)).name=label;
 frame.box(M.frame,center,y,.13,.06,2*r,.075,false);
}
function dorm8Evidence(o){
 const edges=campusFacadeEdges(o.polygon[0]),west=campusFront(edges,-1,0),south=campusFront(edges,0,1);
 const w=dormEvidenceFrame(west),s=dormEvidenceFrame(south),W=west.length/2,S=south.length/2,hood=16.2;
 recessedFacade(o,facadeStyles.dorm,{replaceEvidenceRange:(a,d,nx,nz,len)=>
  nx<-.93?[0,len]:nz>.93?[len-hood,len]:null});
 dormEvidencePanel(o,w,'8号楼 · 浅色西山墙',M.ivory,-W,W,0,o.h);
 const sw=-S;
 dormEvidencePanel(o,s,'8号楼 · 南立面西段',M.ivory,sw,sw+hood,0,o.h);
 const stone=M.cream;
 dormEvidencePanel(o,w,'8号楼 · 入口石材包角',stone,W-3.64,W,0,5.66,.045);
 dormEvidencePanel(o,s,'8号楼 · 入口石材墙段',stone,sw,sw+hood,0,5.66,.054);
 dorm8RoundPane(o,w,'8号楼 · 西山墙下圆窗',W-1.78,1.48,.64);
 dorm8RoundPane(o,w,'8号楼 · 西山墙上圆窗',W-1.78,4.12,.64);
 for(const y of [1.45,4.26,7.58,10.65,13.75,16.08]){
  for(const u of [-W+2.02,-.34])dormEvidenceWindow(w,u,y,.90,1.31,.042);
 }
 for(let y=.47;y<5.45;y+=.53){
  w.box(M.pale,W-1.82,y,.061,3.59,.018,.04,false);
  s.box(M.pale,sw+hood*.5,y,.069,hood-.02,.018,.048,false);
 }
 for(let row=0;row<10;row++){
  const y=.205+row*.53;
  for(let i=0;i<3;i++){
   const u=W-3.02+i+(row%2)*.48; if(u<W-.02)w.box(M.pale,u,y,.068,.017,.51,.027,false);
  }
  for(let u=sw+.77+(row%2)*.60;u<sw+hood-.18;u+=1.31)s.box(M.pale,u,y,.080,.017,.51,.027,false);
 }
 const u=sw+5.45;
 s.box(M.frame,u,1.65,.16,3.11,2.70,.21,false);
 for(const q of [-.99,0,.99]){
  s.box(darkGlass,u+q,1.61,.286,.89,2.42,.062,false);
  s.box(M.steel,u+q+.19,1.44,.34,.038,.29,.046,false);
 }
 for(let j=0;j<3;j++)s.box(deepSill,u,.047+j*.105,.63-.115*j,3.98-.12*j,.103+j*.212,1.39-.23*j);
 // Photographs show a shallow open steel lattice, not an opaque flat canopy.
 for(const v of [.16,1.39])beam(M.steel,s.at(u-1.99,3.42,v),s.at(u+1.99,3.42,v),.066,.066,false);
 for(let i=0;i<=8;i++){
  const x=u-1.99+i*.4975;
  beam(M.steel,s.at(x,3.42,.16),s.at(x,3.42,1.39),.054,.054,false);
  beam(M.steel,s.at(x,4.15,.105),s.at(x,3.42,1.39),.046,.046,false);
  if(i<8)beam(M.steel,s.at(x,3.42,1.39),s.at(x+.4975,4.15,.105),.046,.046,false);
 }
 const beamMat=M.offwhite;
 for(const y of [5.84,8.74,11.64,14.55,17.29]){
  s.box(beamMat,sw+hood*.5,y,.39,hood,.38,.86);
 }
 for(const y of [7.25,10.16,13.06,15.98]){
  for(let j=0;j<8;j++)dormEvidenceWindow(s,sw+.99+j*2.01,y,1.86,1.54,.73);
 }
 w.box(stone,W-1.77,5.85,.44,3.69,.38,.87);
 w.box(M.ivory,W-1.77,7.16,.30,3.69,2.27,.68);
 for(const u of [W-2.69,W-.92])dormEvidenceWindow(w,u,7.235,1.58,1.74,.65);
 dormEvidenceSign(o,w,'8 学生公寓',2.91,.65,W-5.23,2.91,.11);
}

// Model only verified massing: satellite/vector courtyard, and the 2016/2022 east road frontage.
// Approximate elevations, not surveyed. Preserve the surveyed external boundary.
const internationalStreetRoof=12.55;
function internationalDormSections(o){
 const ring=o.polygon[0],hole=o.polygon[1],x=-447.3,z=-434.2;
 const byX=ring.slice().sort((p,q)=>q[0]-p[0]);
 const [south,north]=byX.slice(0,2).sort((p,q)=>q[1]-p[1]);
 const southWest=ring.find(a=>a[0]<-500&&a[1]>-400);
 const longer=(points,from,to)=>{
  const paths=[1,-1].map(step=>{
   const a=[from],i0=points.indexOf(from),n=points.length;
   for(let j=1;j<n;j++){const v=points[(i0+j*step+n)%n];a.push(v);if(v===to)break;}
   return a;
  });
  return paths.sort((a,b)=>b.length-a.length)[0];
 };
 const outerRest=longer(ring,north,southWest).slice(1,-1);
 const seamS=[x,lerp(southWest[1],south[1],(x-southWest[0])/(south[0]-southWest[0]))];
 const seamN=[x,z],roadBreak=[lerp(south[0],north[0],(z-south[1])/(north[1]-south[1])),z];
 const insideN=hole.find(a=>a[0]===x&&a[1]<-420),insideS=hole.find(a=>a[0]===x&&a[1]>-420);
 const path=longer(hole,insideS,insideN);
 const orient=p=>p.reduce((sum,a,i)=>{const b=p[(i+1)%p.length];return sum+a[0]*b[1]-a[1]*b[0];},0)>0?p:p.reverse();
 return {
  high:orient([southWest,seamS,...path,seamN,roadBreak,north,...outerRest]),
  low:orient([seamS,south,roadBreak,seamN,insideN,insideS]),
  east:(a,b,p,q)=>(a===p&&b===q)||(b===p&&a===q),
  north,south,roadBreak,seamN,seamS,insideN,insideS
 };
}
function internationalDorm(o){
 const old={...o,polygon:[o.polygon[0]]};
 const begin=seed;
 recessedFacade(old,facadeStyles.dorm,{equipment:false,advanceOnly:true});
 roofDetails(old.polygon,o.h,o.profile,.69,true);
 const following=seed;seed=begin;
 const s=internationalDormSections(o),match=(a,b,p,q)=>s.east(a,b,p,q);
 const towerFace=(a,b)=>match(a,b,s.roadBreak,s.north);
 const galleryFace=(a,b)=>match(a,b,s.south,s.roadBreak);
 const northShare=(a,b)=>match(a,b,s.seamN,s.insideN);
 const southShare=(a,b)=>match(a,b,s.seamS,s.insideS);
 const crossShare=(a,b)=>match(a,b,s.seamN,s.roadBreak);
 const high=recessedFacade({...o,polygon:[s.high]},facadeStyles.dorm,{body:M.pale,top:M.roof,equipment:false,openEdge:towerFace});
 high.name='留学生公寓 · 北塔与南北屋面';
 const low=recessedFacade({...o,polygon:[s.low],h:internationalStreetRoof,levels:3},facadeStyles.dorm,{
  body:M.pale,top:M.roof,equipment:false,doors:false,
  openEdge:(a,b)=>galleryFace(a,b)||northShare(a,b)||southShare(a,b)||crossShare(a,b)
 });
 low.name='留学生公寓 · 东侧低柱廊屋面';
 const flank=campusFacadeEdges(s.low).find(e=>galleryFace(e.start,e.end));
 const tower=campusFacadeEdges(s.high).find(e=>towerFace(e.start,e.end));
 internationalRoadColonnade(o,flank);
 internationalEntryTower(o,tower);
 seed=following;
}
function internationalRoadColonnade(o,edge){
 const f=dormEvidenceFrame(edge),W=edge.length,H=internationalStreetRoof,bays=11,step=W/bays,max=W*.5;
 const pale=M.ivory,glass=M_EXTRA.dormBayGlass;
 // Face toward the street is a grid of tall pale posts, with the glazing set behind it.
 dormEvidencePanel(o,f,'留学生公寓 · 柱廊后墙',M.pale,-max,max,0,H,-1.42);
 f.box(M.trim,0,.34,-.55,W,.52,1.67,true);
 for(const y of [.65,4.55,8.45,H-.19])f.box(pale,0,y,-.55,W,.30,1.65,true);
 for(let i=0;i<=bays;i++){
  const u=-max+.09+i*(W-.18)/bays;
  f.box(pale,u,H*.5,.15,i===0||i===bays?.30:.24,H-.43,.38,true);
 }
 for(let i=0;i<bays;i++){
  const u=(i+.5)*step-max;
  for(const y of [2.51,6.50,10.39]){
   f.box(M.frame,u,y,-1.34,step*.79,2.52,.14,false);
   for(const s of [-1,1])f.box(glass,u+s*step*.182,y,-1.24,step*.337,2.35,.085,false);
   f.box(M.frame,u,y+.49,-1.16,step*.71,.07,.077,false);
  }
 }
 for(const y of [1.62,5.42,9.31]){
  f.box(M.steel,0,y,-.012,W-.23,.066,.087,false);
  for(let i=0;i<bays*6;i++)f.box(M.steel,-max+.27+i*(W-.52)/(bays*6-1),y-.45,-.016,.034,.87,.043,false);
 }
}
function internationalEntryTower(o,edge){
 const f=dormEvidenceFrame(edge),W=edge.length,L=W*.5,H=o.h;
 dormEvidencePanel(o,f,'留学生公寓 · 东侧北端标识塔',M.pale,-L,L,0,H,0);
 for(const y of [5.2,8.08,10.95,13.82,16.69])for(let j=0;j<3;j++){
  const u=L-W*(.335+j*.145);
  dormEvidenceWindow(f,u,y,W*.104,y<6?1.07:1.65,.115);
 }
 for(const y of [6.22,9.15,12.03,14.89,17.73])f.box(M.trim,0,y,.033,W-.12,.043,.09,false);
 const signX=L-W*.155;
 // The lettering is on the northern side of the east-facing tower.
 for(const [i,glyph] of [...'留学生公寓'].entries()){
  const [x,y,z]=f.at(signX,16.36-i*1.63,.13);
  const tag=sign(glyph,1.37,1.38,x,y,z,f.angle,'#c8a657');
  tag.material.map.repeat.set(.15,.79);tag.material.map.offset.set(.425,.105);
  tag.name='留学生公寓 · 金色竖字 '+glyph;tag.userData.place=o.id;
 }
 const bandW=W*.92,u=-.01;
 f.box(M.trim,u,4.12,.64,bandW,.44,1.47,true);
 f.box(M.dark??M.steel,u,.37,.55,bandW,.38,1.17,true);
 for(let i=0;i<6;i++){
  const q=(i-2.5)*bandW/6;
  f.box(M.frame,u+q,2.14,.64,bandW/6-.025,3.24,.15,false);
  f.box(M_EXTRA.dormBayGlass,u+q,2.14,.735,bandW/6-.15,3.03,.060,false);
 }
}

function campusBuilding(o){
 // Longitude / latitude became east / south, so orient facade rings in the render plane.
 o.polygon=o.polygon.map((ring,i)=>{
  const area=ring.reduce((a,[x,z],j)=>{const [u,v]=ring[(j+1)%ring.length];return a+x*v-u*z;},0);
  return (area>0)===(i===0)?ring:ring.slice().reverse();
 });
 const bb=boxOf(o.polygon[0]);o.bb=bb;
 if(o.profile!=='stand'&&o.id!=='1214956494')obstacles.push(o);
 if(o.positionOnly){
  // Keep the original walk-network reservation. These overlapping records do not establish two buildings.
  // Consume the original facade/roof random draws so other campus features keep their appearance.
  recessedFacade(o,facadeStyles[o.profile],{advanceOnly:true});
  roofDetails(o.polygon,o.h,o.profile,.69,true);
  const mat=new T.MeshBasicMaterial({visible:false,side:T.DoubleSide});
  const marker=plate(o.polygon,.035,mat);marker.receiveShadow=false;
  marker.name=o.name+' · 仅候选定位';marker.userData.mapOnly=true;marker.userData.place=o.id;modelMeshes.push(marker);
  return;
 }
 if(o.profile==='arena'){arena(o);return;}
 if(o.profile==='science'){science(o);return;}
 if(o.profile==='library'){library(o);return;}
 if(o.profile==='humanities'){humanities(o);return;}
 if(o.id==='543940625'){campusHospital(o);return;}
 if(o.id==='543815681'){auditorium(o);return;}
 if(o.id==='543815680'){natatorium(o);return;}
 if(o.id==='1214956494'){expressStation(o);return;}
 if(o.id==='442376462'||o.id==='442376449'){infoBuilding(o);return;}
 if(o.id==='442376435'){econBuilding(o);return;}
 if(o.id==='442376459'){jianguoHotel(o);return;}
 if(o.profile==='curve'){threeRedFlags(o);return;}
 if(o.profile==='stand'){stand(o);return;}
 if(o.id==='1047336482'){
  // This OSM label overlaps the photographed open southern seating. The former
  // default faculty extrusion obscured the terraces. Its stand-alone height,
  // entrance, and relationship to enclosed rooms are not established.
  recessedFacade(o,facadeStyles.faculty,{advanceOnly:true});
  roofDetails(o.polygon,o.h,o.profile,.69,true);
  const mat=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide});
  const pick=plate(o.polygon,.035,mat);
  pick.name='南区浴室 · 仅地图定位（非建筑实体）';
  pick.userData.mapOnly=true;pick.userData.place=o.id;modelMeshes.push(pick);
  return;
 }
 if(o.id==='442376447'){thirdTeaching(o);return;}
 if(o.id==='442376594'){fourthTeaching(o);return;}
 if(o.profile==='four'){academicResearchWing(o);return;}
 if(o.profile==='art'){artBlock(o);return;}
 if(o.id==='442376433'){zhixinYuan(o);return;}
 if(o.id==='1051762780'){zhiyanLou(o);return;}
 if(o.id==='839812063'){jichuLou(o);return;}
 if(o.id==='1047352414'){jidianLou(o);return;}
 if(o.id==='1318101659'){internationalDorm(o);return;}
 if(o.id==='442376445'){dorm8Evidence(o);return;}
 if(o.id==='442376455'){dorm9Evidence(o);return;}
 if(['442376457','442376453','442376443'].includes(o.id)){photographedDorm(o);return;}
 if(['852324685','852324686'].includes(o.id)){northDormRoof(o);return;}
 if(o.id==='543940615'){dorm1011(o);return;}
 if(['1047352421','839812060','543940618','543940619'].includes(o.id)){oldDorm(o);return;}
 if(o.id==='442376441'||o.id==='442376464'){diningHall(o);return;}
 if(o.id==='543815690'||o.id==='543815691'){academicCourtyardAndSkylights(o);return;}
 if(o.profile==='context'){contextualBuilding(o);return;}
 const style=facadeStyles[o.profile]||facadeStyles.classic;
 if(o.id==='839812061'&&o.polygon.length>1){
  facade(o,style);
  studentAtriumRoof(o,o.polygon[1]);
  // 东侧屋面6排深蓝倾斜光伏太阳能板阵列
  const pvMat=M_EXTRA.pvMat;
  for(let row=0;row<6;row++){
   const pz=lerp(bb[1]+14,bb[3]-14,row/5);
   b(pvMat,bb[2]-9.5,o.h+.75,pz,9.5,.09,2.2,0,null,false);
   b(M.steel,bb[2]-9.5,o.h+.35,pz+.6,9.2,.65,.12,0,null,false);
  }
 }else if(o.id==='543815688'){
  recessedFacade(o,style,{body:M.brick,top:M.roof});
 }else if(o.id==='1047352408'){
  // Energy Building: two mapped public street views show warm red rendered walls,
  // not the default pale finish. Roof, openings, footprint and height stay unchanged.
  recessedFacade(o,style,{body:energyWallFinish});
 }else if(openFacadeProfiles.has(o.profile)){
  recessedFacade(o,style);
  if(o.id==='1047352415'){
   // 西区建工西楼南侧实验大厅屋顶5道锯齿/拱形采光天窗
   for(let i=0;i<5;i++){
    const sx=-508+i*12.5, sz=-127.5;
    b(M.pale,sx,o.h+.65,sz,4.4,1.3,13.5);
    b(glassM[2],sx+1.4,o.h+1.35,sz,1.8,.25,13.0,0,null,false);
   }
  }
 }
 else facade(o,style);
 if(['hall','student','info','research','dining','pool'].includes(o.profile)){
  const [x0,z0,x1,z1]=bb,x=(x0+x1)/2,w=x1-x0,z=z1+.25;
  if(o.profile==='hall'||o.profile==='student'){
   const w2=w*.66;
   b(M.carbon,x,5.2,z+.38,w2,9.5,1.3);
   glazedPanel(x-w2/2,z+1.05,x+w2/2,z+1.05,.40,9.5,{bay:2.56,fin:M.steel,depth:.44,floor:3.35});
   for(let j=-3;j<=3;j++)b(M.ivory,x+w2/7*j,3.1,z+1.5,.38,6.2,.46);
   b(M.ivory,x,6.2,z+2.5,w2+.42,.44,3.35);
   stepPlaza(x,z+4,.85,w2*.82,7,0,6);
  }
  if(o.zone!=='city'&&!o.id.startsWith('m-'))sign(o.name,Math.min(w*.72,19),2.0,x,4.25,z+(o.profile==='hall'||o.profile==='student'?1.37:1.14),0,'#f3d9af');
 }
}
const lakeUniforms={time:{value:0},sun:{value:skyUniforms.sunDir.value},skyC:{value:skyUniforms.top.value},horizonC:{value:skyUniforms.horizon.value}};
function waterFeature(){
 const p=DATA.water,bb=boxOf(p),[x,z]=avg(p),rx=(bb[2]-bb[0])/2,rz=(bb[3]-bb[1])/2;
 const outline=ellipse(x,z,rx+1.45,rz+1.45,0,100);
 prism([outline],-.02,.31,M.pale,M.plaza);
 const reflectionUniforms={...lakeUniforms,color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},reflectMix:{value:0}};
 const shader={uniforms:reflectionUniforms,
  vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
uniform mat4 textureMatrix;varying vec4 qUv;varying vec3 wp;void main(){vec4 lp=vec4(position,1.);wp=(modelMatrix*lp).xyz;qUv=textureMatrix*lp;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
#include <logdepthbuf_vertex>
}`,
  fragmentShader:`#include <logdepthbuf_pars_fragment>
varying vec3 wp;varying vec4 qUv; uniform float time,reflectMix;uniform sampler2D tDiffuse;uniform vec3 sun,skyC,horizonC;
void main(){
#include <logdepthbuf_fragment>

 vec3 viewV=normalize(cameraPosition-wp);vec2 t=wp.xz;
 float w1=sin(t.x*1.63+t.y*.65+time*1.47),w2=sin(t.x*3.21-t.y*2.71-time*2.12),w3=sin(t.x*.56+t.y*.93-time*.90),w4=sin(t.x*5.5+t.y*4.+time*2.62);
 vec3 N=normalize(vec3(.055*(w1+w3)+.012*w4,1.,.04*(w2+w3)-.016*w4));
 float fre=pow(1.-max(dot(viewV,N),0.),4.);
 vec3 reflectV=reflect(-viewV,N);
 vec3 reflected=mix(horizonC,skyC,smoothstep(.07,.65,reflectV.y));
 float bank=smoothstep(.04,.28,reflectV.y+sin(reflectV.x*92.0)*.025+sin(reflectV.z*63.0)*.04);
 reflected=mix(vec3(.085,.145,.09),reflected,bank);
 if(reflectMix>.01){
  vec2 coord=qUv.xy/qUv.w+vec2(w1+w3,w2+w4)*.0036;
  vec3 mirrored=texture2D(tDiffuse,clamp(coord,.003,.997)).rgb;
  reflected=mix(reflected,mirrored,reflectMix*.82);
 }
 float spark=pow(max(dot(reflectV,sun),0.),94.)*.48;
 vec3 col=mix(vec3(.045,.135,.104)+vec3(.018,.031,.018)*(w1+w3)*.17,reflected,.25+fre*.68)+vec3(1.,.75,.43)*spark;
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`};
 const shape=new T.Shape(p.map(([a,d])=>new T.Vector2(a-x,z-d)));
 let reflectionTime=-Infinity,enabledReflection=false;
 const lake=new CourseReflector(new T.ShapeGeometry(shape),{
  shader,textureWidth:1024,textureHeight:1024,multisample:2,clipBias:.002,
  shouldRender(r,cam){
   const distance=cam.position.distanceTo(lake.position);
   enabledReflection=qualityLevel!=='basic'&&supportsHDR()&&distance<175&&cam.position.y>.65;
   lake.material.uniforms.reflectMix.value=enabledReflection?clamp(1-(distance-95)/80,0,1):0;
   const now=performance.now();
   if(!enabledReflection||now-reflectionTime<(qualityLevel==='ultra'?55:95))return false;
   reflectionTime=now;return true;
  }
 });
 lake.rotation.x=-Math.PI/2;lake.position.set(x,.328,z);lake.userData.place='567888874';world.add(lake);modelMeshes.push(lake);
 for(const name of Object.keys(lakeUniforms))lake.material.uniforms[name]=lakeUniforms[name];
 rim(p,M.pale,.35,.34,.28);
 circleline(M.ivory,x,z,rx+2.23,rz+2.23,.204,.28);
 circleline(M.curb,x,z,rx+5.2,rz+5.2,.152,.21);
 circleline(M.curb,x,z,rx+7.6,rz+7.6,.137,.21);
 for(let f=0;f<4;f++){
  const e=ellipse(x+rx*.29,z,rx*.63-f*1.45,rz*.74-f*1.45,0,74).slice(4,39);
  for(let i=1;i<e.length;i++)beam(M.ivory,[e[i-1][0],.40+f*.1,e[i-1][1]],[e[i][0],.40+f*.1,e[i][1]],.54,.18);
 }
 for(const a of [.45,2.34,3.34,5.81]){
  bench(x+(rx+6.2)*Math.cos(a),z+(rz+6.2)*Math.sin(a),-a+Math.PI/2);
  lamp(x+(rx+10)*Math.cos(a),z+(rz+10)*Math.sin(a),a+Math.PI,3.1);
 }
 // 湖西岸伸入水面的木质亲水栈桥与观景平台
 const px=284.5,pz=166.5;
 b(M.timber,px+4.2,.52,pz,11.0,.18,4.6);
 b(M.timber,px+9.2,.54,pz,4.8,.20,7.8);
 for(const dx of [0,4.5,9.0,11.2])for(const dz of [-2.1,2.1])rod(M.steel,px+dx,.28,pz+dz,.08,.56,false);
 fieldCuts.push([boxOf(outline),outline]);
}
const local=(x,z,angle,u,v)=>[x+Math.cos(angle)*u+Math.sin(angle)*v,z-Math.sin(angle)*u+Math.cos(angle)*v];
const gateData=[];
// The two historical street views look east. With this gate's render angle,
// positive u points south and positive v points toward the street.
function westClockPortal(g,loc,put){
 const facade=m('#c6c0ad',{roughness:.89}),cutStone=m('#dfdac9',{roughness:.83});
 const baseStone=m('#9e9a8e',{roughness:.92});
 const selected=(item,name)=>{
  item.name='西门 · '+name;item.userData.place=g.id;modelMeshes.push(item);return item;
 };
 function stone(name,u,v,width,depth,height,mat,base=0){
  const [x,z]=loc(u,v);
  const geometry=new T.BoxGeometry(width,height,depth);
  const item=new T.Mesh(geometry,mat);
  item.position.set(x,base+height*.5,z);item.rotation.y=g.angle;
  item.castShadow=true;item.receiveShadow=true;world.add(item);
  return selected(item,name);
 }
 const block=(u,v,w,d)=>{const [x,z]=loc(u,v);addLandscapeBlock(x,z,w,d,g.angle);};
 function wall(name,left,right,height,v){
  const center=(left+right)/2,width=right-left,depth=.69;
  stone(name,center,v,width,depth,height,facade);
  put(baseStone,center,.18,v,width+.05,.31,depth+.10);
  put(cutStone,center,height+.07,v,width+.12,.14,depth+.13);
  block(center,v,width,depth);
 }
 wall('北翼题名墙',-15.05,-8.05,2.47,.19);
 wall('人行口南侧短墙',-5.35,-3.95,1.65,.19);
 wall('南翼石墙',8.88,15.05,1.95,-.04);
 for(const u of [-13.78,-8.46])put(cutStone,u,2.75,.26,.16,.64,.28);
 put(cutStone,-11.12,3.37,.27,6.20,1.02,.38);
 const [tx,tz]=loc(-11.12,.477);
 selected(sign('北京工业大学',5.75,.75,tx,3.38,tz,g.angle,'#403c35'),'书法题名');

 const towerU=7.45,towerV=-.06;
 stone('钟楼基座',towerU,towerV,3.12,3.06,.53,baseStone);
 stone('钟楼塔身',towerU,towerV,2.90,2.84,5.50,facade,.53);
 stone('钟楼上段',towerU,towerV,3.12,3.04,2.66,cutStone,6.03);
 put(baseStone,towerU,6.04,towerV,3.15,.085,3.08);
 put(cutStone,towerU,8.81,towerV,3.32,.24,3.23);
 block(towerU,towerV,3.12,3.06);
 // Shallow cladding joints belong to the tower surfaces. Their size is approximate.
 for(const y of [1.44,2.40,3.36,4.32,5.28]){
  put(baseStone,towerU,y,towerV+1.422,2.84,.025,.013);
  put(baseStone,towerU-1.452,y,towerV,.013,.025,2.78);
 }
 const face=document.createElement('canvas');face.width=face.height=256;
 const ctx=face.getContext('2d'),cx=128;
 ctx.fillStyle='#9b9b91';ctx.fillRect(0,0,256,256);
 ctx.fillStyle='#35423e';ctx.fillRect(7,7,242,242);
 const disc=(r,color)=>{ctx.beginPath();ctx.arc(cx,cx,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();};
 disc(111,'#35423e');
 for(let i=0;i<60;i++){
  const angle=i*Math.PI/30,r=i%5===0?90:100;
  ctx.strokeStyle='#e9e8d8';ctx.lineWidth=i%5===0?4:1.4;
  ctx.beginPath();ctx.moveTo(cx+Math.sin(angle)*r,cx-Math.cos(angle)*r);
  ctx.lineTo(cx+Math.sin(angle)*106,cx-Math.cos(angle)*106);ctx.stroke();
 }
 function hand(angle,length,width){
  ctx.strokeStyle='#fff9e2';ctx.lineWidth=width;ctx.lineCap='round';ctx.beginPath();
  ctx.moveTo(cx-Math.sin(angle)*7,cx+Math.cos(angle)*7);
  ctx.lineTo(cx+Math.sin(angle)*length,cx-Math.cos(angle)*length);ctx.stroke();
 }
 hand(-.93,60,8);hand(1.0,86,4);disc(7,'#d4d3bd');
 const faceTexture=new T.CanvasTexture(face);faceTexture.colorSpace=T.SRGBColorSpace;faceTexture.anisotropy=4;
 const faceMat=new T.MeshStandardMaterial({map:faceTexture,roughness:.71});
 const dialGeometry=new T.PlaneGeometry(2.02,2.02);
 for(const [name,u,v,angle] of [
  ['朝西钟盘',towerU,towerV+1.534,g.angle],['朝北钟盘',towerU-1.574,towerV,g.angle-Math.PI/2]
 ]){
  const [x,z]=loc(u,v),item=new T.Mesh(dialGeometry,faceMat);
  item.position.set(x,7.41,z);item.rotation.y=angle;item.receiveShadow=true;
  world.add(item);selected(item,name);
 }

 // Low, independent sidewalk panels leave both gaps visible from the street.
 function railing(left,right,v){
  const span=right-left,sets=Math.max(1,Math.round(span/2.15)),pitch=span/sets;
  for(let j=0;j<sets;j++){
   const a=left+j*pitch+.075,b=left+(j+1)*pitch-.075,mid=(a+b)/2;
   for(const u of [a,b])put(M.steel,u,.51,v,.072,.96,.072);
   for(const y of [.24,.89])put(M.steel,mid,y,v,b-a,.051,.051);
   for(let k=1;k<=4;k++)put(M.chrome,a+(b-a)*k/5,.57,v,.029,.64,.029);
  }
  block((left+right)/2,v,span,.15);
 }
 railing(-14.55,-8.54,2.77);railing(9.38,14.61,2.58);
}

// Historical rectified view from the road looking west: negative u is SOUTH (left).
// No roof spans the road. Sizes are visual estimates, not measured dimensions.
function eastStreetPortal(g,loc,put){
 const joint=m('#88847c',{roughness:.88}),grey=m('#b9b4a9',{roughness:.86}),light=m('#c7bba5',{roughness:.86});
 const block=(u,v,w,d)=>{const [x,z]=loc(u,v);addLandscapeBlock(x,z,w,d,g.angle);};
 // The mapped guard building occupies x=139.13..157.40, z=-289.35..-279.74.
 // Register the stone at its street-facing corner, not inside its volume.
 const u=-3.75,v=10.42,w=1.95,d=1.15,h=5.35;
 put(grey,u,h/2,v,w,h,d);block(u,v,w,d);
 for(let y=.85;y<h;y+=.88)put(joint,u,y,v+d/2+.006,w-.07,.018,.019);
 const cv=document.createElement('canvas');cv.width=256;cv.height=768;const ct=cv.getContext('2d');
 ct.fillStyle='#34312e';ct.textAlign='center';ct.textBaseline='middle';ct.font='bold 77px "Noto Serif CJK SC","Microsoft YaHei",serif';
 Array.from('北京工业大学').forEach((ch,i)=>ct.fillText(ch,150,65+i*104));
 ct.save();ct.translate(62,342);ct.rotate(-Math.PI/2);ct.font='25px sans-serif';ct.fillText('BEIJING UNIVERSITY OF TECHNOLOGY',0,0,575);ct.restore();
 const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
 const panel=new T.Mesh(new T.PlaneGeometry(1.58,4.48),new T.MeshBasicMaterial({map:tx,transparent:true,alphaTest:.15}));
 const [sx,sz]=loc(u,v+d/2+.023);panel.position.set(sx,2.78,sz);panel.rotation.y=g.angle;panel.name='东门 · 竖向校名';panel.userData.place=g.id;world.add(panel);modelMeshes.push(panel);
 const guard=7.15,back=-1.64;
 put(light,guard,.62,back,3.75,1.24,2.0);
 put(glassM[1],guard,1.87,back,3.7,1.26,1.98);
 for(const col of [-1.82,0,1.82])put(M.frame,guard+col,1.86,back+1.0,.08,1.26,.10);
 put(light,guard,2.99,-.3,4.50,.67,4.93);
 for(const col of [-1.99,1.99])put(light,guard+col,1.34,1.73,.35,2.68,.43);
 block(guard,back,3.75,2.0);
}

function campusPortal(g,loc,put){
 if(g.id==='east'){eastStreetPortal(g,loc,put);return;}
 if(g.id==='west'){westClockPortal(g,loc,put);return;}
 const west=g.id==='west',north=g.id==='north';
 const spacing=west?11:north?8.4:7.5,across=spacing*2+4.5;
 const pierWidth=west?3.45:2.9,pierHeight=west?5.72:5.42,canopyY=pierHeight+.46;
 for(const side of [-1,1]){
  const u=side*spacing;
  put(M.pale,u,pierHeight/2,0,pierWidth,pierHeight,3.45);
  if(north){
   put(M.brick,u,2.85,1.42,pierWidth-.5,4.45,.65);
   put(M.brick,u,2.85,-1.42,pierWidth-.5,4.45,.65);
  }
  put(M.trim,u,.24,0,pierWidth+.46,.48,3.83);
  put(M.ivory,u,pierHeight-.13,0,pierWidth+.43,.31,3.85);
 }
 put(M.offwhite,0,canopyY,-.05,across,.33,6.55);
 for(const v of [-3.1,3.05])put(M.steel,0,canopyY-.24,v,across,.28,.23);
 for(let u=-across/2+.35;u<across/2;u+=2.4)put(M.offwhite,u,canopyY-.27,-.05,.14,.26,6.25);
 put(M.frame,0,canopyY+.68,2.91,Math.min(across-1,17.8),1.05,.24);
 const [sx,sz]=loc(0,3.05);
 sign('北京工业大学 '+g.name,Math.min(across-2,17.25),1.13,sx,canopyY+.68,sz,g.angle,'#fff6dd');

 const boothU=spacing-1.16,boothV=-4.5;
 put(M.pale,boothU,.63,boothV,2.65,1.26,2.45);
 put(glassM[1],boothU,1.87,boothV,2.61,1.22,2.41);
 for(const u of [-1.28,1.28])for(const v of [-1.17,1.17])put(M.frame,boothU+u,1.87,boothV+v,.115,1.27,.11);
 put(M.ivory,boothU,2.57,boothV,2.98,.21,2.74);

 // 两侧道闸采用起杆姿态，给车道保留净空。
 for(const side of [-1,1]){
  const u=side*(spacing-2.02),v=-2.9;
  put(M.trim,u,.13,v,.71,.26,.69);
  put(M.frame,u,.64,v,.47,1.02,.51);
  const [px,pz]=loc(u,v);
  rod(M.bronze,px,1.20,pz,.12,.13,false);
  const arm=t=>{const [x,z]=loc(u-side*.40*t,v);return [x,1.08+3.35*t,z];};
  for(let i=0;i<8;i++)beam(i%2?M.offwhite:M.bronze,arm(i/8),arm((i+1)/8),.10,.115,false);
 }
}
function wallSegmentDistance(a,b,c,d){
 const rx=b[0]-a[0],rz=b[1]-a[1],sx=d[0]-c[0],sz=d[1]-c[1];
 const det=rx*sz-rz*sx;
 if(Math.abs(det)>1e-9){
  const dx=c[0]-a[0],dz=c[1]-a[1];
  const t=(dx*sz-dz*sx)/det,u=(dx*rz-dz*rx)/det;
  if(t>=0&&t<=1&&u>=0&&u<=1)return 0;
 }
 return Math.min(segmentDistance(...a,c,d),segmentDistance(...b,c,d),
                 segmentDistance(...c,a,b),segmentDistance(...d,a,b));
}

function buildCampusPerimeterWall(){
 // A road following a boundary does not cut out the entire length of railing.
 // Compute crossings on full boundary edges; carry the interval into each panel.
 const picketPaint=M_EXTRA.railDark.clone();picketPaint.side=T.DoubleSide;
 const gateGaps=DATA.gates.map(g=>({point:g.p,radius:g.id==='south'?19:g.id==='west'?15:12.5}));
 const metro=DATA.buildings.filter(o=>o.name.includes('地铁出入口'));
 for(const [polygons,base] of [[DATA.boundary,M_EXTRA.wallBrick],[DATA.west,M.pale]]){
  for(const [ring] of polygons){
   for(let i=0;i<ring.length;i++){
    const a=ring[i],d=ring[(i+1)%ring.length],dx=d[0]-a[0],dz=d[1]-a[1],length=Math.hypot(dx,dz);
    if(length<.10)continue;
    const ux=dx/length,uz=dz/length,at=s=>[a[0]+s*ux,a[1]+s*uz];
    const angle=-Math.atan2(uz,ux),corridors=[];
    for(const [p,q,width] of roadCuts){
     const vx=q[0]-p[0],vz=q[1]-p[1],roadLength=Math.hypot(vx,vz),det=ux*vz-uz*vx;
     if(roadLength<.1||Math.abs(det)/roadLength<.34)continue;
     const rx=p[0]-a[0],rz=p[1]-a[1],s=(rx*vz-rz*vx)/det,t=(rx*uz-rz*ux)/det;
     if(t<-.6/roadLength||t>1+.6/roadLength)continue;
     const margin=(width+.72)*roadLength/Math.abs(det);
     if(s+margin>0&&s-margin<length)corridors.push([s-margin,s+margin]);
    }
    for(const {point:[x,z],radius} of gateGaps){
     const rx=x-a[0],rz=z-a[1],dist=Math.abs(rx*uz-rz*ux);
     if(dist>=radius)continue;
     const center=rx*ux+rz*uz,pad=Math.sqrt(radius*radius-dist*dist);
     corridors.push([center-pad,center+pad]);
    }
    for(const o of metro){
     const [x,z]=o.point;
     if(wallSegmentDistance(a,d,[x,z],[x-30,z])<(o.bb[3]-o.bb[1])*.5+4){
      const s=(x-a[0])*ux+(z-a[1])*uz,pad=(o.bb[3]-o.bb[1])*.5+4;
      corridors.push([Math.min(s,s-30*ux)-pad,Math.max(s,s-30*ux)+pad]);
     }
    }
    const intervals=[];
    let cursor=0;
    for(const [lo,hi] of corridors.sort((p,q)=>p[0]-q[0])){
     if(hi<=cursor||lo>=length)continue;
     if(lo>cursor+.15)intervals.push([cursor,lo]);
     cursor=Math.min(length,Math.max(cursor,hi));
    }
    if(cursor<length-.15)intervals.push([cursor,length]);
    for(const [lo,hi] of intervals){
     const bays=Math.max(1,Math.round((hi-lo)/5.6)),step=(hi-lo)/bays;
     const pa=at(lo),pb=at(hi);
     beam(base,[pa[0],.33,pa[1]],[pb[0],.33,pb[1]],.36,.66,false);
     beam(M.trim,[pa[0],.67,pa[1]],[pb[0],.67,pb[1]],.43,.095,false);
     for(const y of [.93,2.03])beam(M_EXTRA.railDark,[pa[0],y,pa[1]],[pb[0],y,pb[1]],.068,.072,false);
     for(let j=0;j<=bays;j++){
      const [x,z]=at(lo+step*j);
      b(M.pale,x,1.06,z,.46,2.12,.46,angle,null,false);
      b(M.trim,x,2.15,z,.54,.10,.54,angle,null,false);
     }
     // Two crossed faces retain bar thickness at grazing angles. Chunked buffers
     // avoid a separately transformed six-faced cube for every picket.
     const bars=Math.ceil((hi-lo)/.185);
     for(let k=0;k<bars;k+=240){
      const pos=[],indices=[];
      for(let n=k;n<Math.min(k+240,bars);n++){
       const [x,z]=at(lo+(hi-lo)*(n+.5)/bars);
       for(const [vx,vz] of [[ux*.023,uz*.023],[-uz*.021,ux*.021]]){
        const id=pos.length/3;
        pos.push(x-vx,.72,z-vz,x+vx,.72,z+vz,x+vx,2.13,z+vz,x-vx,2.13,z-vz);
        indices.push(id,id+1,id+2,id,id+2,id+3);
       }
      }
      const pickets=mesh(pos,null,picketPaint,indices,false);
      pickets.name='校园边界竖栏';
     }
    }
   }
  }
 }
}
function campusDirectionSign(text,x,z,angle,width){
 const at=(u,v)=>local(x,z,angle,u,v);
 for(const u of [-width*.38,width*.38]){
  const [px,pz]=at(u,0);
  rod(M.frame,px,1.25,pz,.075,2.50);
  b(M.pale,px,.14,pz,.34,.28,.34,angle);
 }
 const enamel=M_EXTRA.directionEnamel;
 b(enamel,x,2.42,z,width,1.05,.13,angle);
 const [fx,fz]=at(0,.075),[rx,rz]=at(0,-.075);
 sign(text,width-.12,.98,fx,2.42,fz,angle,'#fffdf3');
 // 背面从相反来向阅读，箭头随视角反转。
 const reversed=text.replace(/[←→↑↓]/g,c=>({'←':'→','→':'←','↑':'↓','↓':'↑'})[c]);
 sign(reversed,width-.12,.98,rx,2.42,rz,angle+Math.PI,'#fffdf3');
 keepOpen(ellipse(x,z,width*.75,1.65,-angle,20));
}
function buildCampusMonuments(){
 const granite=M_EXTRA.monumentGranite;
 const bronze=M_EXTRA.sundialBronze;
 const copper=M_EXTRA.sundialCopper;
 const x=-205.8,z=311.5;
 for(const [radius,base,height] of [[3.95,.15,.23],[3.27,.38,.21],[2.57,.59,.20]]){
  prism([ellipse(x,z,radius,radius,0,64)],base,height,granite,M.pale);
 }
 b(granite,x,1.14,z,1.1,.70,1.28);
 const tilt=.81,y=3.15,radius=2.42,C=Math.cos(tilt),S=Math.sin(tilt);
 const dial=new T.Mesh(new T.CylinderGeometry(radius,radius,.16,72),bronze);
 dial.position.set(x,y,z);dial.rotation.x=tilt;dial.castShadow=true;dial.receiveShadow=true;world.add(dial);
 const at=(u,v,h=.119)=>[x+u,y-v*S+h*C,z+v*C+h*S];
 for(let i=0;i<72;i++){
  const a=i*TAU/72,dx=Math.cos(a),dz=Math.sin(a);
  const from=i%6===0?radius-.35:radius-.19;
  beam(copper,at(dx*from,dz*from),at(dx*(radius-.07),dz*(radius-.07)),i%6===0?.063:.024,.046,false);
 }
 mesh([at(-.14,-1.36),at(.49,1.35),at(.49,1.35,1.43)].flat(),null,copper,[0,1,2],true);
 keepOpen(ellipse(x,z,5.8,5.8,0,32));

 const sx=242,sz=342;
 const silver=M_EXTRA.sculptureSilver;
 b(granite,sx,.38,sz,4.35,.56,2.22,.69);
 b(M.pale,sx,.73,sz,3.84,.16,1.88,.69);
 for(const direction of [-1,1]){
  const curve=new T.CatmullRomCurve3(Array.from({length:32},(_,i)=>{
   const t=TAU*i/32,u=Math.cos(t),v=Math.sin(t);
   return new T.Vector3(sx+direction*.55+u*1.72+direction*v*.54,3.08+v*2.22,sz+direction*u*.89+v*.38);
  }),true);
  const loop=new T.Mesh(new T.TubeGeometry(curve,80,.16,10,true),silver);
  loop.castShadow=true;loop.receiveShadow=true;world.add(loop);
 }
 for(const side of [-1,1])beam(silver,[sx+side*1.12,.81,sz],[sx+side*.9,1.26,sz+side*.37],.24,.18);
 keepOpen(ellipse(sx,sz,4.2,3.3,.69,24));

 for(const args of [
  ['日新广场 ↑',-187.0,382.6,0,4.6],
  ['逸夫图书馆 ↑',-194.2,-100.9,Math.PI,5.25],
  ['图书馆入口 ↑',-209.5,122.8,0,5.05],
  ['奥林匹克体育馆 ↑',196.8,374.4,.60,6.6],
  ['礼堂 →',-131.5,-205.1,0,4.1],
  ['校本部 ↑',-375.1,-218.4,-Math.PI/2,4.45]
 ])campusDirectionSign(...args);
}
function gate(g){
 const [x,z]=g.p,a=g.angle;const loc=(u,v)=>local(x,z,a,u,v);
 const put=(mat,u,h,v,w,d,p)=>{const [xx,zz]=loc(u,v);b(mat,xx,h,zz,w,d,p,a);};
 if(g.id!=='south'){
  campusPortal(g,loc,put);
  gateData.push([x,z]);
  return;
 }
 const size=14;
 for(const side of [-1,1]){
  const u=side*10;
  const [x0,z0]=loc(u,.8),[x1,z1]=loc(u+side*2.1,9.4);
  for(const y of [.22,1.08])beam(M.chrome,[x0,y,z0],[x1,y,z1],.056,.055,false);
  for(let j=0;j<=18;j++){
   const t=j/18;
   b(j%6?M.steel:M.chrome,lerp(x0,x1,t),.61,lerp(z0,z1,t),j%6?.037:.068,1.01,.046,a,null,false);
  }
 }
 for(const s of [-1,1]){
  put(M.ivory,s*size,2,0,4,4.0,4.0);
  put(M.pale,s*size,4.15,0,4.32,.35,4.38);
  put(M.trim,s*size,.32,0,4.26,.58,4.28);
 put(M.carbon,s*(size-3.0),.40,1.23,1.50,.80,1.51);
 put(glassM[1],s*(size-3.0),1.52,1.23,1.44,1.44,1.45);
 put(M.frame,s*(size-3.0),2.30,1.23,1.65,.14,1.65);
 for(const u of [-.71,.71])for(const v of [-.71,.71])put(M.chrome,s*(size-3.0)+u,1.50,1.23+v,.057,1.48,.057);
 const [px,pz]=loc(s*(size-5.4),3.08);rod(M.steel,px,1.28,pz,.047,2.56);
 instance(unitCone,M.sportBlue,px,2.68,pz,.96,.33,.96,a+.38,null,true);
  const w=4.2;
  for(let j=0;j<11;j++){
   const i=s*(size-2.0-w*j/10);
   put(M.chrome,i,.63,1.2,.046,1.15,.043);
   if(j===0||j===10)put(M.frame,i,.66,1.2,.086,1.22,.083);
  }
  for(const h of [.10,1.17])put(M.chrome,s*(size-2-w/2),h,1.2,w,.066,.058);
 }
 put(M.asphalt,0,.071,1.1,34.4,.15,31.5);
 put(M.paver,0,.105,-16.6,32.8,.21,7.4);
 for(const t of [-1,1]){
  put(M.curb,t*16.5,.14,0,1.75,.24,28);
  put(M.lane,t*7.6,.163,3.4,.10,.025,7.16);
 }
 for(let u=-5.0;u<=5.1;u+=1.25){
  const [x0,z0]=loc(u-2.8,5.4),[x1,z1]=loc(u+2.8,10.9);
  beam(M.lane,[x0,.167,z0],[x1,.167,z1],.055,.012,false);
 }
 put(M.ivory,0,.94,-3.42,17.8,1.68,1.95);
 put(M.trim,0,.22,-3.28,18.42,.21,2.45);
 const [sx,sz]=loc(0,-2.40);sign('北京工业大学',15.2,1.42,sx,1.03,sz,a,'#312420','#00000000');
 const [mx,mz]=loc(0,-4.45);sign('不息为体，日新为道',15.2,1.34,mx,1.03,mz,a+Math.PI,'#e5c46a','#00000000');
 for(const v of [-2.07,-4.56]){
  put(v< -3?M_EXTRA.goldSign:M.trim,0,.328,v,15.4,.065,.15);
  put(M_EXTRA.wallWash,0,.365,v,15.15,.025,.075);
 }
 for(let u=-8.9;u<=8.9;u+=.26){
  const [fx,fz]=loc(u,-1.99);
  instance(newFoliage.petals,M.leaf,fx,.22,fz,.47,.53,.42,0,new T.Color().setHSL(.015+rnd()*.034,.55,.52),false);
 }
 for(let i=-5;i<=5;i++){
  const [u,v]=loc(i*1.87,8.5);b(paintWhite,u,.1485,v,.73,.006,4.55,a,undefined,false);
 }
 // 南门岗亭与进出通道标线（主旗杆组已准确设于日新广场北缘科学楼正前）
 const [gx,gz]=loc(-2.6,1.2);b(M.pale,gx,1.25,gz,2.2,2.5,2.2,a);b(glassM[1],gx,1.55,gz,2.28,1.1,2.28,a,null,false);
 gateData.push([x,z]);
}
const animFlags=[];
function bike(x,z,angle,color){
 const at=(u,y,v)=>{const [a,d]=local(x,z,angle,u,v);return [a,y,d];};
 for(const s of [-1,1]){
  const n=24;
  for(let i=0;i<n;i++){
   const u=i/n*TAU,v=(i+1)/n*TAU;
   beam(M.carbon,at(s*.57+Math.cos(u)*.31,.35+Math.sin(u)*.31,0),at(s*.57+Math.cos(v)*.31,.35+Math.sin(v)*.31,0),.036,.032,false);
   beam(M.steel,at(s*.57+Math.cos(u)*.286,.35+Math.sin(u)*.286,0),at(s*.57+Math.cos(v)*.286,.35+Math.sin(v)*.286,0),.021,.012,false);
   if(i%2===0)beam(M.steel,at(s*.57,.35,i%4===0?-.029:.029),at(s*.57+Math.cos(u)*.281,.35+Math.sin(u)*.281,0),.005,.005,false);
  }
  beam(M.frame,at(s*.57,.35,-.048),at(s*.57,.35,.048),.047,.047,false);
 }
 for(const [p,q] of [[[ -.57,.35,0],[-.30,.96,0]],[[-.30,.96,0],[.38,.88,0]],[[.38,.88,0],[.57,.35,0]],[[-.57,.35,0],[0,.38,0]],[[0,.38,0],[-.30,.96,0]],[[0,.38,0],[.38,.88,0]],[[.38,.88,0],[.43,1.04,0]]])beam(color,at(...p),at(...q),.048,.057,false);
 beam(M.carbon,at(.43,1.04,-.25),at(.43,1.04,.25),.047,.047,false);
 const s=at(-.30,.99,0);b(M.carbon,s[0],s[1],s[2],.27,.08,.15,angle,null,false);
 beam(M.steel,at(-.32,.83,0),at(-.30,.96,0),.029,.029,false);
 beam(M.frame,at(-.57,.35,.046),at(.0,.37,.046),.022,.021,false);
 beam(M.frame,at(-.57,.27,.046),at(.0,.29,.046),.018,.016,false);
 beam(M.chrome,at(.02,.36,-.13),at(.02,.36,.13),.024,.021,false);
 for(const side of [-1,1]){
  const p=at(side*.075,.36+side*.054,side*.16);
  b(M.carbon,p[0],p[1],p[2],.105,.031,.092,angle,null,false);
 }
}
const carColors=['#d7d8cb','#3a535a','#895248','#969791','#233849','#d8d5cf','#475450'].map(c=>m(c,{metalness:.22,roughness:.42}));
function car(x,z,a,index){
 const at=(u,v)=>local(x,z,a,u,v);
 b(carColors[index%7],x,.53,z,1.84,.64,4.25,a);
 const top=at(0,.03);b(M.carbon,top[0],1.075,top[1],1.57,.64,2.12,a);
 b(carColors[index%7],top[0],1.41,top[1],1.47,.12,1.96,a);
 for(const s of [-1,1])for(const k of [-1,1]){
  const [u,v]=at(s*.88,k*1.33);b(M.carbon,u,.35,v,.26,.62,.62,a);
  const [j,h]=at(s*.61,k*2.12);b(k<0?M.bronze:M.offwhite,j,.66,h,.34,.12,.095,a);
 }
}
function nearHard(x,z,extra=0){
 if(obstacles.some(o=>intersectRect(o.bb,x,z,extra)&& (inPoly(x,z,o.polygon)||(extra>0&&o.polygon[0].some((a,i)=>segmentDistance(x,z,a,o.polygon[0][(i+1)%o.polygon[0].length])<extra)))))return true;
 if(roadCuts.some(([a,d,w])=>x>=Math.min(a[0],d[0])-w-extra&&x<=Math.max(a[0],d[0])+w+extra&&z>=Math.min(a[1],d[1])-w-extra&&z<=Math.max(a[1],d[1])+w+extra&&segmentDistance(x,z,a,d)<w+extra))return true;
 if(fieldCuts.some(([bb,p])=>intersectRect(bb,x,z)&&ringContains(x,z,p)))return true;
 if(gateData.some(([a,d])=>Math.hypot(x-a,z-d)<9.2))return true;
 return false;
}
function furnish(){
 for(const lot of DATA.plazas.filter(p=>p.kind==='parking')){
  const a=lot.angle;
  for(let i=0;i<lot.bays.length;i++) {
   const [x,z]=lot.bays[i],line=local(x,z,a,-1.33,0);
   b(M.white,line[0],.055,line[1],.073,.014,5.35,a,null,false);
   if(i%4===1)car(x,z,a+(i%3?0:Math.PI),i);
  }
 }
 for(const r of DATA.roads.filter(a=>a.camp&&a.w>5&&!a.bridge&&a.p.length>1)){
  pointsAlong(r.p,23,(x,z,a)=>{
   let u=x+Math.sin(a)*(r.w*.5+1.4),v=z-Math.cos(a)*(r.w*.5+1.4);
   if(obstacles.some(o=>intersectRect(o.bb,u,v)&&inPoly(u,v,o.polygon)))return;
   lamp(u,v,a+Math.PI/2);
   if(rnd()<.3){u+=Math.sin(a)*1.65;v-=Math.cos(a)*1.65;bench(u,v,-a);}
  });
 }
 const positions=[[-205,123],[-49,-28],[-180,292],[115,147],[-275,-62],[155,234]];
 for(const [x,z] of positions)for(let j=0;j<11;j++){
  const xx=x+j*.88;if(nearHard(xx,z,.1))continue;
  if(rnd()<.78)bike(xx,z,.1+Math.PI/2, j%4?M.sportBlue:M.lane);
 }

}

const newFoliage={};
function branchGather(){
 const trunkGeo=new T.CylinderGeometry(.56,1,1,9);
 const items=[],dummy=new T.Object3D(),p0=V(),p1=V();
 return {
  add(a,d,radius){p0.set(...a);p1.set(...d);const dir=p1.clone().sub(p0);dummy.position.copy(p0).lerp(p1,.5);dummy.quaternion.setFromUnitVectors(V(0,1,0),dir.clone().normalize());dummy.scale.set(radius,dir.length(),radius);dummy.updateMatrix();items.push(dummy.matrix.clone());},
  attach(){const trees=new T.InstancedMesh(trunkGeo,M.bark,items.length);items.forEach((matrix,i)=>trees.setMatrixAt(i,matrix));trees.castShadow=true;trees.receiveShadow=true;trees.computeBoundingSphere();world.add(trees);prepareStaticStream(trees);}
 };
}
function buildFoliagePrimitive(type,detail=2){
 const p=[],col=[];
 const c=new T.Color(),soft=['ginkgo','park','court','conifer'].includes(type);
 const rot=rnd()*TAU;
 const clusters=detail===2?(type==='conifer'?31:39):22, leafCount=detail===2?(type==='conifer'?20:26):10;
 function addLeaf(x,y,z,r,a,g,hue,sat,value){
  const ca=Math.cos(a)*r,sa=Math.sin(a)*r,cb=Math.cos(g)*r*.65,sb=Math.sin(g)*r*.51;
  const v=[[x-ca,y-.19*r,z-sa],[x+sb,y+cb,z-sb],[x+ca,y+.19*r,z+sa],[x-sb,y-cb,z+sb],[x,y+r*.21,z]];
  c.setHSL(hue,sat,value,T.SRGBColorSpace);
  for(const s of [0,1,4,1,2,4,2,3,4,3,0,4]){p.push(...v[s]);col.push(c.r,c.g,c.b);}
 }
 for(let i=0;i<(soft?clusters:9);i++){
  const t=i*2.399963+rot,yy=(i+.3)/clusters,angle=t+.36*rnd();
  const rr=type==='conifer'?(1.13-yy)*.83:Math.sqrt(1-(yy*2-1)**2)*(.49+rnd()*.34);
  const ar=Math.cos(angle)*rr,az=Math.sin(angle)*rr,ay=(yy-.5)*(type==='conifer'?2.08:1.45);
  for(let j=0;j<(soft?leafCount:11);j++){
   const a=rnd()*TAU,k=rnd()*2-1,len=Math.cbrt(rnd())*(soft?.30:.48),m=Math.sqrt(1-k*k)*len;
   const x=ar+Math.cos(a)*m,y=ay+k*len,z=az+Math.sin(a)*m;
   const g=(type==='ginkgo'?.21:type==='conifer'?.263:.238)+(rnd()-.5)*.051;
   addLeaf(x,y,z,(soft?(detail===2?.11:.23):.12)+rnd()*(type==='conifer'?.115:.125),rnd()*TAU,rnd()*TAU,soft?g:.016+rnd()*.049,soft?.38+rnd()*.26:.76,.25+rnd()*.30);
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals();geo.computeBoundingSphere();return geo;
}
newFoliage.petals=buildFoliagePrimitive('flower');
const trees=[],foliageTiles=new Map(),foliageVariants={},foliagePlacement=new T.Object3D();
function foliageInstance(type,variant,x,y,z,sx,sy,sz,angle,color,hero){
 const tx=Math.floor(x/105),tz=Math.floor(z/105),id=tx+':'+tz+'/'+type+variant+(hero?'@'+hero.x+':'+hero.z:'');
 if(!foliageTiles.has(id))foliageTiles.set(id,{x:(tx+.5)*105,z:(tz+.5)*105,type,variant,hero,items:[]});
 foliagePlacement.position.set(x,y,z);foliagePlacement.rotation.set(0,angle,0);foliagePlacement.scale.set(sx,sy,sz);foliagePlacement.updateMatrix();
 foliageTiles.get(id).items.push([foliagePlacement.matrix.clone(),color]);
}
// LOD visibility is a pure function of the eye and quality between plant rebuilds.
const foliageView={eye:V(),rotation:new T.Quaternion(),projection:new T.Matrix4(),quality:null};
function invalidateFoliageView(){foliageView.quality=null;}
function makeFoliageTiles(){
 invalidateFoliageView();
 for(const t of foliageTiles.values()){
  t.models=foliageVariants[t.type][t.variant].map(geo=>{
   const mat=foliageMat(t.type),m0=new T.InstancedMesh(geo,mat,t.items.length);
   m0.castShadow=true;m0.receiveShadow=true;
   m0.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:mat.map,alphaTest:.39,side:T.DoubleSide});
   t.items.forEach(([matrix,color],i)=>{m0.setMatrixAt(i,matrix);m0.setColorAt(i,color);});
   m0.computeBoundingSphere();world.add(m0);return m0;
  });
  delete t.items;
 }
}
function updateFoliage(position){
 const v=foliageView;
 if(v.quality===qualityLevel&&v.eye.equals(position)&&v.rotation.equals(camera.quaternion)&&v.projection.equals(camera.projectionMatrix))return;
 updateBotanicalLevel(position);
 for(const t of foliageTiles.values()){
  const d=Math.hypot(t.x-position.x,t.z-position.z,Math.max(0,position.y-9));
  const i=qualityLevel==='ultra'&&d<156?2:d<(qualityLevel==='basic'?123:300)?1:0;
  t.models.forEach((m0,n)=>{m0.visible=n===i&&!t.hero?.active;});
 }
 v.eye.copy(position);v.rotation.copy(camera.quaternion);v.projection.copy(camera.projectionMatrix);v.quality=qualityLevel;
}
function landscape(){
 for(const k of ['ginkgo','park','court','conifer'])foliageVariants[k]=Array.from({length:3},()=>[0,1,2].map(lod=>branchCards(k,lod)));
 const branch=branchGather(), cells=new Map();
 const index=(x,z)=>[Math.floor(x/5.05),Math.floor(z/5.05)];
 function plant(x,z,kind,observedRadius=0,broadleaf=false){
  if(nearHard(x,z,.78)||reservedPlantClearance(x,z))return;
  if(DATA.plazas.some(p=>p.kind!=='grass'&&inPoly(x,z,p.poly))&&rnd()<.95)return;
  const [cx,cz]=index(x,z);
  for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++)if((cells.get((cx+j)+':'+(cz+k))||[]).some(([a,d])=>Math.hypot(a-x,d-z)<4.75))return;
  const key=cx+':'+cz;if(!cells.has(key))cells.set(key,[]);cells.get(key).push([x,z]);
  const conifer=rnd()<.17&&!broadleaf&&(kind==='park'||kind==='court'),k=conifer?'conifer':kind;
  const uniform=kind==='ginkgo'&&rnd()<.63;
  const randomHeight=uniform?7.1+rnd()*4.9:4.4+Math.pow(rnd(),.80)*8.25;
  const tall=observedRadius?clamp(observedRadius*2.12+2.9,5.8,15.4)*(.96+rnd()*.12):randomHeight;
  const typical=tall*(conifer?.29:uniform?.30:.35)*(rnd()*.39+.76);
  const radius=observedRadius?lerp(typical,Math.min(5.5,observedRadius*1.15),.51):typical;
  const variant=Math.floor(rnd()*3);
  const sat=new T.Color().setRGB(.75+rnd()*.34,.80+rnd()*.29,.73+rnd()*.26);
  const real=detailedTree(x,z,tall,radius,k,rnd(),sat);
  const leanx=(rnd()-.5)*tall*.17,leanz=(rnd()-.5)*tall*.15,baseR=.11+tall*.017;
  if(!real){
  branch.add([x,.04,z],[x+leanx*.36,tall*.35,z+leanz*.35],baseR);
  branch.add([x+leanx*.36,tall*.349,z+leanz*.35],[x+leanx*.76,tall*.64,z+leanz*.80],baseR*.62);
  branch.add([x+leanx*.76,tall*.638,z+leanz*.80],[x+leanx,tall*.92,z+leanz],baseR*.29);
  for(let j=0;j<6;j++){
   const a=j*2.399963+rnd()*.69,rr=radius*(.41+rnd()*.30);
   const y=tall*(.31+j*.035),dy=tall*(.14+rnd()*.16),xx=x+Math.cos(a)*rr,zz=z+Math.sin(a)*rr;
   const d0=[x+leanx*y/tall,y,z+leanz*y/tall],d1=[lerp(x,xx,.60),y+dy*.53,lerp(z,zz,.60)];
   const thick=radius*(.022+rnd()*.017);
   branch.add(d0,d1,thick);branch.add(d1,[xx,y+dy,zz],thick*.53);
  }
  }
  for(let j=0;j<2;j++){
   const a=rnd()*TAU,rr=j===0?.29:.39,ratio=conifer?.38:.34;
   foliageInstance(k,variant,x+leanx*.66+Math.cos(a)*radius*rr,tall*(j===0?.73:.89),z+leanz*.66+Math.sin(a)*radius*rr,radius*(j===0?1:.60),tall*ratio*(j===0?1:.72),radius*(j===0?1.02:.60),a,sat,real);
  }
  if(k==='ginkgo' && Math.abs(z+95)<16)seasonGinkgos.push([x,z,radius,tall]);
  trees.push([x,z,radius,tall]);
 }

 // 比照运动会地面实拍和 stadium_area_zoom.jpg，仅在跑道边线外与西看台背后的带状地块补树。
 // 保留现有建筑、道路、运动面和生长间距检测。点位与冠径为近似值。
 const savedPlantSeed=seed;
 for(const [x,z0,z1,spacing,radius] of [
  [149.7,-8,143,9.3,2.9],[21.8,4,149,10.1,3.2],[122.8,-281,-139,10.7,2.8]
 ]){
  for(let z=z0,i=0;z<=z1;z+=spacing,i++){
   const shift=Math.sin(i*2.15)*.80;
   plant(x+shift,z+shift*.55,'park',radius+Math.cos(i*.86)*.42,true);
  }
 }
 for(let x=64,i=0;x<=138;x+=9.6,i++)plant(x,-22.2+Math.cos(i)*.45,'park',2.7,true);
 seed=savedPlantSeed;
 for(const [x,z,r] of TERRAIN_SURVEY.canopies)plant(x,z,Math.abs(z+95)<12?'ginkgo':'park',r);
 for(const [poly,d,kind0] of DATA.zones){
  const bb=boxOf(poly), n=Math.floor((bb[2]-bb[0])*(bb[3]-bb[1])*d*.61),k=kind0==='lawn'?'court':kind0;
  for(let i=0;i<n;i++){
   const x=lerp(bb[0],bb[2],rnd()),z=lerp(bb[1],bb[3],rnd());if(ringContains(x,z,poly))plant(x,z,k);
  }
 }
 for(const r of DATA.roads.filter(r=>r.camp&&r.w>=5.4&&!['西区入口','四教北路'].includes(r.name))){
  pointsAlong(r.p,r.name==='银杏大道'?6.9:10.8,(x,z,a)=>{
   for(const s of [-1,1]){const d=r.w*.5+(r.name==='银杏大道'?3.1:2.5);plant(x+Math.sin(a)*d*s,z-Math.cos(a)*d*s,r.name==='银杏大道'?'ginkgo':'court');}
  });
 }
 for(let i=0;i<1400;i++){
  const x=lerp(-535,648,rnd()),z=lerp(-485,468,rnd());
  if(![...DATA.boundary,...DATA.west].some(r=>inPoly(x,z,r))||DATA.plazas.some(p=>p.kind!=='grass'&&inPoly(x,z,p.poly)))continue;
  if(rnd()<.38)plant(x,z,'park');
 }
 branch.attach();makeFoliageTiles();buildBotanicalTiles();
 for(const p of DATA.plazas.filter(p=>p.kind==='grass')){
  const bb=boxOf(p.poly[0]);
  for(let i=0;i<320;i++){
   const x=lerp(bb[0],bb[2],rnd()),z=lerp(bb[1],bb[3],rnd());
   if(!inPoly(x,z,p.poly)||nearHard(x,z,.08))continue;
   if(i%8===0)instance(newFoliage.petals,M.leaf,x,.22,z,.45,.30,.49,rnd()*TAU,undefined,false);
   if(i%11===0)instance(newFoliage.petals,M.leaf,x,.16,z,.46,.30,.48,rnd()*TAU,undefined,false);
  }
 }
}
function ambientGround(){
 const extent=[-682,-555,725,578],c=document.createElement('canvas');c.width=1536;c.height=1240;
 const ctx=c.getContext('2d'),ax=x=>(x-extent[0])/(extent[2]-extent[0])*c.width,az=z=>(z-extent[1])/(extent[3]-extent[1])*c.height;
 ctx.shadowColor='#17221dcc';ctx.shadowBlur=12;ctx.fillStyle='#1219145c';
 for(const o of obstacles){
  if(o.positionOnly)continue;
  ctx.beginPath();for(const ring of o.polygon){ring.forEach(([x,z],i)=>{if(i)ctx.lineTo(ax(x),az(z));else ctx.moveTo(ax(x),az(z));});ctx.closePath();}
  ctx.fill('evenodd');
 }
 ctx.shadowBlur=0;
 for(const [x,z,r] of trees){
  const px=ax(x),pz=az(z),sz=r*2.22,gr=ctx.createRadialGradient(px,pz,0,px,pz,sz);
  gr.addColorStop(0,'#17241958');gr.addColorStop(.42,'#17241931');gr.addColorStop(1,'#17241900');
  ctx.fillStyle=gr;ctx.fillRect(px-sz,pz-sz,2*sz,2*sz);
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;
 const m0=new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,opacity:.76,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
 const o=new T.Mesh(new T.PlaneGeometry(extent[2]-extent[0],extent[3]-extent[1]),m0);
 o.rotation.x=-Math.PI/2;o.position.set((extent[2]+extent[0])/2,.074,(extent[3]+extent[1])/2);o.renderOrder=2;world.add(o);
}

let lightMode='day',qualityLevel='ultra';
const lightSet={
 day:{top:'#4a8bc2',horizon:'#d7e8ec',tint:'#fff2d4',sun:[-.612,.667,.425],color:'#fff0da',intensity:3.10,hemi:['#d0e3ff','#867e63',.60],fog:'#becdd3',density:.00026,exposure:1.08,lamp:.02,windows:.02,clouds:.83},
 gold:{top:'#6b8abe',horizon:'#efb99b',tint:'#ffd9a0',sun:[-.81,.36,.50],color:'#ffd3a0',intensity:3.24,hemi:['#aec5ee','#8c7e65',.74],fog:'#d1b9aa',density:.00037,exposure:1.03,lamp:.65,windows:1.0,clouds:.72},
 rain:{top:'#788b9b',horizon:'#9eaab3',tint:'#edf1f3',sun:[-.51,.80,.64],color:'#dbe5ed',intensity:.53,hemi:['#d2e3f4','#777762',1.02],fog:'#a1adb5',density:.00043,exposure:1.08,lamp:.16,windows:.14,clouds:1.04},
 night:{top:'#1e3157',horizon:'#4d607a',tint:'#c3d7f6',sun:[-.18,.49,.85],color:'#98b4e3',intensity:.55,hemi:['#7799cb','#515847',.72],fog:'#3d5068',density:.00057,exposure:.96,lamp:3.4,windows:2.1,clouds:.34}
};
const accentLights=[];
function applyLight(mode){
 if(mode!==lightMode)clearReflections();
 lightMode=mode;const l=lightSet[mode];
 skyUniforms.top.value.set(l.top);skyUniforms.horizon.value.set(l.horizon);skyUniforms.sunTint.value.set(l.tint);skyUniforms.sunDir.value.set(...l.sun).normalize();
 skyUniforms.clouds.value=l.clouds;
 skyUniforms.panoramaMix.value=photographedSky?(mode==='night'||mode==='rain'?.0:mode==='gold'?.70:.93):0;
 skyUniforms.dayPhase.value=mode==='gold'?1:0;
 sunlight.color.set(l.color);sunlight.intensity=l.intensity;sunlight.position.copy(V(...l.sun).normalize().multiplyScalar(1020));
 hemi.color.set(l.hemi[0]);hemi.groundColor.set(l.hemi[1]);hemi.intensity=l.hemi[2];
 fog.color.set(l.fog);fog.density=l.density;renderer.toneMappingExposure=l.exposure;shadowFraming.span=-1;
 M.lamp.emissiveIntensity=l.lamp;windowLit.emissiveIntensity=l.windows;
 for(const entry of nightEmissiveEntries)entry.mat.emissiveIntensity=entry[mode];
 cityNight.value=mode==='night'?.8:mode==='gold'?.16:0;
 lampIntensity.value=mode==='night'?.85:mode==='gold'?.20:0;
 if(lampPools)lampPools.visible=lampIntensity.value>.001;
 updateSceneWeather(mode);
 windowLit.color.set(mode==='night'?'#b8865d':mode==='gold'?'#788087':'#647789');
 for(const p of accentLights){p.intensity=mode==='night'?p.userData.strength:mode==='gold'?p.userData.strength*.13:0;p.visible=p.intensity>.001;}
 environment(mode);sunlight.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;
}
function supportsHDR(){
 return renderer.capabilities.isWebGL2 && renderer.extensions.has('EXT_color_buffer_float');
}
const qualityNames=['basic','high','ultra'];
function initialQuality(query){
 if(qualityNames.includes(query))return query;
 try{
  const saved=localStorage.getItem('bjut-quality');
  if(qualityNames.includes(saved))return saved;
 }catch{}
 const ram=navigator.deviceMemory,cores=navigator.hardwareConcurrency;
 return !supportsHDR() || (ram>0&&ram<=4) || (cores>0&&cores<=4) ? 'basic' : 'high';
}
function resizeCampus(){
 const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight);
 const scaleLimit={basic:1,high:1.45,ultra:2}[qualityLevel];
 const pixelBudget={basic:1555200,high:3686400,ultra:8294400}[qualityLevel];
 const ratio=Math.min(devicePixelRatio||1,scaleLimit,Math.sqrt(pixelBudget/(w*h)),renderer.capabilities.maxTextureSize/Math.max(w,h));
 camera.aspect=w/h;camera.updateProjectionMatrix();
 renderer.setDrawingBufferSize(w,h,ratio);
 renderer.domElement.style.width=w+'px';renderer.domElement.style.height=h+'px';
}
function setQuality(quality){
 invalidateFoliageView();
 const old=qualityLevel;
 qualityLevel=quality;renderer.shadowMap.enabled=quality!=='basic';
 const size=Math.min(quality==='ultra'?4096:2048,renderer.capabilities.maxTextureSize);
 if(sunlight.shadow.mapSize.x!==size||quality==='basic'){
  sunlight.shadow.map?.dispose();sunlight.shadow.map=null;sunlight.shadow.mapSize.set(size,size);
 }
 if(quality==='basic'){
  releaseFinishTarget();clearReflections();
  if(environment.last){scene.environment=null;environment.last.dispose();environment.last=null;}
 }else if(old==='basic'&&controlsEnabled&&!contextLost){environment(lightMode);}
 resizeCampus();sunlight.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;
}
const shadowFraming={span:-1,cellX:null,cellZ:null};
function placeShadows(cam,aim){
 if(qualityLevel==='basic')return;
 const span=cam.position.y>460?722:cam.position.y>230?460:cam.position.y>115?310:cam.position.y>42?235:153;
 const cell=span===722?160:span===153?25:55;
 const x=span===722?0:Math.round(aim.x/cell)*cell;
 const z=span===722?0:Math.round(aim.z/cell)*cell;
 if(shadowFraming.span===span&&shadowFraming.cellX===x&&shadowFraming.cellZ===z)return;
 Object.assign(shadowFraming,{span,cellX:x,cellZ:z});
 sunlight.target.position.set(x,0,z);
 sunlight.position.copy(skyUniforms.sunDir.value).multiplyScalar(1020).add(sunlight.target.position);
 Object.assign(sunlight.shadow.camera,{left:-span,right:span,top:span,bottom:-span});
 sunlight.shadow.camera.updateProjectionMatrix();
 sunlight.shadow.normalBias=span===722?.46:span>=300?.31:.17;
 sunlight.target.updateMatrixWorld();
 sunlight.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;
}
function setAccents(){
 const lights=[
  [-203,6,384,560,'#ffc783'],[-205,8,104,830,'#ffe1af'],
  [-202,8,275,820,'#ffbf87'],[148,8,353,970,'#ccdefa'],[227,7,307,785,'#dce9ff'],
  [304,4,168,370,'#ade4d4'],[-45,5,-217,510,'#ffcb99'],
  [91,7.5,379,550,'#c7e3ff',45],[54,7,338,535,'#ffe6cf',45],
  [263,4.7,278,250,'#c7e3ff',32],[248,4.6,254,245,'#ffe6cf',32]
 ];
 const south=DATA.gates.find(g=>g.id==='south');
 if(south){
  for(const v of [-1.43,-5.40]){
   const [x,z]=local(...south.p,south.angle,0,v);
   lights.push([x,.61,z,33,'#ffcf9c',13]);
  }
 }
 for(const [x,y,z,str,color,range=65] of lights){
  const p=new T.PointLight(color,0,range,2);
  p.userData.strength=str;p.position.set(x,y,z);scene.add(p);accentLights.push(p);
 }
}
const campusFootbridges=[-276.8,194];
const bridgeShape={
 west:-431.5,east:-388.5,deckY:5.5,deckThickness:.48,deckWidth:4.2,
 stairLength:22,stairWidth:2.2,stairCount:16,stairBottom:.18,stairThickness:.22
};
const stairCenterHeight=i=>lerp(bridgeShape.deckY,bridgeShape.stairBottom,(i+.5)/bridgeShape.stairCount);
// The December 2022 panoramas resolve both branches of the WEST approach.
// This model preserves the pre-existing OSM south stair and shows the separate ramp descending north.
// Plan extents/grades are estimates for the campus viewer, not a survey or an accessibility rating.
const westNorthRamp={x:bridgeShape.west-1.1,z:campusFootbridges[0],length:77.2,width:2.2,apron:2.25,yTop:bridgeShape.deckY+bridgeShape.deckThickness/2,yToe:.112};
function westNorthRampY(d){
 const r=westNorthRamp;
 return lerp(r.yTop,r.yToe,clamp((d-r.apron)/(r.length-r.apron),0,1));
}
function westNorthRampSurface(x,z){
 const r=westNorthRamp,d=r.z-z;
 if(Math.abs(x-r.x)>r.width/2+.005||d<-.005||d>r.length)return null;
 return westNorthRampY(d);
}
function buildWestNorthRamp(){
 const r=westNorthRamp,span=bridgeShape.deckWidth,top=r.yTop,thick=.38;
 const G=new Map();
 const left=r.x-r.width/2,right=r.x+r.width/2;
 const rp=(x,d,dy=0)=>[x,westNorthRampY(d)+dy,r.z-d];
 const add=(name,mat,a,b,c,d)=>{
  if(!G.has(name))G.set(name,{mat,p:[],uv:[],idx:[]});
  const row=G.get(name),i=row.p.length/3;
  row.p.push(...a,...b,...c,...d);
  const w=Math.hypot(...b.map((v,j)=>v-a[j]))/3,h=Math.hypot(...d.map((v,j)=>v-a[j]))/3;
  row.uv.push(0,0,w,0,w,h,0,h);row.idx.push(i,i+1,i+2,i,i+2,i+3);
 };
 // Join the existing deck and south stair at their western landing without changing their elevations.
 b(M.pale,r.x,top-.185,r.z+.02,r.width,.37,span+.02);
 const slices=[2.10,r.apron,r.length];
 for(let i=1;i<slices.length;i++){
  const a=slices[i-1],d=slices[i];
  const low=x=>-.026-Math.min(thick,Math.max(.076,westNorthRampY(x)-.045));
  add('北向坡道顶板',deepSill,rp(left,a),rp(right,a),rp(right,d),rp(left,d));
  add('北向坡道腹板',M.steel,rp(left,a,low(a)),rp(left,d,low(d)),rp(right,d,low(d)),rp(right,a,low(a)));
  add('北向坡道西封边',M.steel,rp(left,a),rp(left,d),rp(left,d,low(d)),rp(left,a,low(a)));
  add('北向坡道东封边',M.steel,rp(right,d),rp(right,a),rp(right,a,low(a)),rp(right,d,low(d)));
 }
 for(const [name,g] of G){
  const obj=mesh(g.p,g.uv,g.mat,g.idx,true);
  obj.name='西大望路 · '+name;obj.userData.bridge='west-north-approach';
 }
 const railX=[left+.08,right-.08];
 for(const x of railX){
  for(const y of [.11,1.10]){
   beam(M.steel,rp(x,2.08,y),rp(x,r.apron+.1,y),.055,.055,false);
   beam(M.steel,rp(x,r.apron+.1,y),rp(x,r.length-.27,y),.055,.055,false);
  }
  for(let d=2.3;d<r.length-.2;d+=.35)
   rod(M.steel,x,westNorthRampY(d)+.59,r.z-d,d%2.8<.35?.027:.016,.99,false);
 }
 for(const d of [5,25,47,64]){
  const clear=westNorthRampY(d)-thick-.09;
  rod(M.pale,r.x,.09+clear/2,r.z-d,.31,clear,true);
  b(M.pale,r.x,westNorthRampY(d)-thick-.08,r.z-d,.87,.22,.72);
 }
}
function bridgeSurface(x,z){
 const ramp=westNorthRampSurface(x,z);
 if(ramp!==null)return ramp;
 const eastern=eastDeckAt(x,z);if(eastern!==null)return eastern;
 const s=bridgeShape;
 if(x<s.west-s.stairWidth||x>s.east+s.stairWidth)return null;
 for(const bridgeZ of campusFootbridges){
  const along=z-bridgeZ;
  if(x>=s.west&&x<=s.east&&Math.abs(along)<=s.deckWidth/2)return s.deckY+s.deckThickness/2;
  if(along<0||along>s.stairLength||x>s.west&&x<s.east)continue;
  const index=Math.min(s.stairCount-1,Math.floor(along*s.stairCount/s.stairLength));
  return stairCenterHeight(index)+s.stairThickness/2;
 }
 return null;
}
function buildCampusFootbridges(){
 // 跨西大望路两座过街人行天桥（按OSM真实人行路径坐标架设，不阻挡行车）
 for(const zPos of campusFootbridges){
  const {west:xW,east:xE,deckY:h,deckWidth:bw}=bridgeShape,len=xE-xW,cx=(xW+xE)/2;
  b(M.pale,cx,h,zPos,len,bridgeShape.deckThickness,bw);
  for(const s of [-1,1]){
   const rz=zPos+s*(bw*.48);
   b(M.steel,cx,h+.68,rz,len,.08,.08,0,null,false);
   b(M.frame,cx,h+1.12,rz,len,.07,.07,0,null,false);
   for(let x=xW;x<=xE;x+=2.2)rod(M.steel,x,h+.65,rz,.035,1.0,false);
  }
  // 东西人行道及中央隔离带桥墩（避开东西主车道）
  for(const px of [xW+1.2,-411.0,xE-1.2])for(const s of [-1,1])rod(M.pale,px,h*.48,zPos+s*1.2,.28,h*.96);
  // 东西两侧贴路沿落地的上下行梯道
  for(const [tx,dir] of [[xW,-1],[xE,1]]){
   const {stairCount:steps,stairLength,stairWidth,stairThickness}=bridgeShape,szStart=zPos,szEnd=zPos+stairLength;
   for(let i=0;i<steps;i++){
    const t=(i+.5)/steps, yy=stairCenterHeight(i), zz=lerp(szStart,szEnd,t);
    b(M.cream,tx+dir*stairWidth/2,yy,zz,stairWidth,stairThickness,stairLength/steps+.15);
   }
   beam(M.steel,[tx+dir*2.2,h+1.0,szStart],[tx+dir*2.2,1.15,szEnd],.06,.06,false);
   beam(M.steel,[tx,h+1.0,szStart],[tx,1.15,szEnd],.06,.06,false);
  }
 }
}
function buildSouthJumpPit(){
 // The BJUT sports department's 49th games composite shows the pit and red approach
 // in front of the west stand. The stadium aerial shows a narrow independent strip
 // between that stand and the west straight. Its exact endpoints are approximate.
 const pit={x:52.5,z:96.7,width:2.9,length:8.6,approach:40.5,lane:1.22,boardFromPit:1.8};
 const near=pit.z-pit.length/2,far=pit.z+pit.length/2;
 const takeoff=near-pit.boardFromPit,start=takeoff-pit.approach,edge=.085;
 const apron=.124,finish=apron+.015;
 const layout={...pit,near,far,start,takeoff,finish,edge};
 world.userData.southJumpPit=layout;

 // Use one finite texture for the whole pit so rake marks and grain never form a tiled grid.
 // The small landing depression is centimetre-scale and vanishes smoothly at the edging.
 const tw=256,th=512,texels=new Uint8Array(tw*th*4);
 let random=17621;
 for(let j=0;j<th;j++)for(let i=0;i<tw;i++){
  random=(Math.imul(random,1664525)+1013904223)>>>0;
  const grain=(random/4294967296-.5)*30;
  const broad=2.4*Math.sin(i*.039+j*.018)+2*Math.sin(i*.052-j*.043);
  const rake=2.7*Math.sin(j*.78+i*.047+1.65*Math.sin(i*.036)+.8*Math.sin(j*.028));
  const n=grain+broad+rake,k=(j*tw+i)*4;
  texels[k]=204+n;texels[k+1]=176+n*.94;texels[k+2]=133+n*.82;texels[k+3]=255;
 }
 const grainMap=new T.DataTexture(texels,tw,th,T.RGBAFormat);
 grainMap.colorSpace=T.SRGBColorSpace;
 grainMap.magFilter=T.LinearFilter;grainMap.minFilter=T.LinearMipmapLinearFilter;
 grainMap.generateMipmaps=true;grainMap.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 grainMap.needsUpdate=true;
 const sand=new T.MeshStandardMaterial({map:grainMap,bumpMap:grainMap,bumpScale:.007,roughness:.99});
 sand.name='南田径场 · 浅色细沙';
 const surface=new T.PlaneGeometry(pit.width,pit.length,15,44);
 surface.rotateX(-Math.PI/2);
 const points=surface.attributes.position;
 for(let i=0;i<points.count;i++){
  const x=points.getX(i),z=points.getZ(i);
  const blend=Math.min(1,Math.max(0,(pit.width/2-Math.abs(x))/.25),Math.max(0,(pit.length/2-Math.abs(z))/.4));
  const landing=Math.exp(-((x+.18)**2/.24+(z+.28)**2/.66));
  const relief=.0029*Math.sin(4.7*x+.92*z)*Math.cos(3.1*z)-.006-landing*.0037;
  points.setY(i,finish+relief*blend);
 }
 surface.computeVertexNormals();
 const sandBed=new T.Mesh(surface,sand);
 sandBed.name='南田径场 · 跳远沙坑';sandBed.position.set(pit.x,0,pit.z);sandBed.receiveShadow=true;
 world.add(sandBed);

 // Coplanar features share edges; the board fills a cut-out in the rubber surface.
 // Both the take-off board and the soft inner lip finish level with the sand's edge.
 const pos=[],col=[],indices=[];
 const red=new T.Color('#ad5d4b'),paint=new T.Color('#eee8d6'),board=new T.Color('#f8f3df'),border=new T.Color('#574d41');
 function strip(x0,z0,x1,z1,color,height=finish){
  const i=pos.length/3;
  pos.push(pit.x+x0,height,z0,pit.x+x0,height,z1,pit.x+x1,height,z1,pit.x+x1,height,z0);
  for(let n=0;n<4;n++)col.push(color.r,color.g,color.b);
  indices.push(i,i+1,i+2,i,i+2,i+3);
 }
 const laneHalf=pit.lane/2,mark=.05,shoulder=.14;
 strip(-laneHalf,start,laneHalf,takeoff-.20,red);
 strip(-laneHalf,takeoff-.20,laneHalf,takeoff,board);
 strip(-laneHalf,takeoff,laneHalf,near-edge,red);
 for(const side of [-1,1]){
  const a=side*laneHalf,b=side*(laneHalf+mark),c=side*(laneHalf+mark+shoulder);
  strip(Math.min(a,b),start,Math.max(a,b),near-edge,paint);
  strip(Math.min(b,c),start,Math.max(b,c),near-edge,red);
 }
 const half=pit.width/2;
 strip(-half-edge,near-edge,half+edge,near,border);
 strip(-half-edge,far,half+edge,far+edge,border);
 strip(-half-edge,near,-half,far,border);strip(half,near,half+edge,far,border);
 const rubber=new T.MeshStandardMaterial({vertexColors:true,roughness:.94});
 rubber.name='南田径场 · 助跑道与齐平起跳板';
 const runway=mesh(pos,null,rubber,indices);
 runway.name='南田径场 · 跳远助跑道';runway.geometry.setAttribute('color',new T.Float32BufferAttribute(col,3));
 runway.userData.southJump=true;
 if(typeof allowSnowCover==='function'){allowSnowCover(sand,.47);allowSnowCover(rubber,.32);}
}
function buildWorld(){
 buildGround();
 buildSouthJumpPit();
 DATA.buildings.forEach(campusBuilding);
 buildWestMetroEntry();
 buildAcademicLinks();
 buildCampusFootbridges();
 buildWestNorthRamp();
 const gateAngles={west:-Math.PI/2,east:Math.PI/2,southeast:.55,westwest:Math.PI/2};
 const realGate=DATA.gates.map(g=>({...g,angle:gateAngles[g.id]??g.angle}));
 realGate.forEach(gate);
 buildCampusPerimeterWall();
 waterFeature();furnish();campusGroundDetails();buildCampusMonuments();landscape();dressCampus();ambientGround();buildMappedCity();buildSceneWeather();emitInstances();createTraffic();createPedestrians();setAccents();prepareCanopyDraws();prepareStaticMeshes();
}
