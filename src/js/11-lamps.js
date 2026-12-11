const sceneLampPositions=[];
const bridgeLampPositions=[];
let lampPools=null,wetMirror=null;
const weatherClock={value:0};
const lampIntensity={value:0};
const sceneExtent=[-578,-487,642,463];
function groundAtlas(size,draw){
 const c=document.createElement('canvas');c.width=size;c.height=Math.round(size*(sceneExtent[3]-sceneExtent[1])/(sceneExtent[2]-sceneExtent[0]));
 const g=c.getContext('2d');
 const px=(x,z)=>[(x-sceneExtent[0])/(sceneExtent[2]-sceneExtent[0])*c.width,(z-sceneExtent[1])/(sceneExtent[3]-sceneExtent[1])*c.height];
 draw(g,px,c);
 const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=8;
 return t;
}
function wetGroundMask(){
 return groundAtlas(1536,(g,px,c)=>{
  g.fillStyle='#000';g.fillRect(0,0,c.width,c.height);
  function fill(r,color){
   g.beginPath();g.fillStyle=color;
   r.forEach(p=>p.forEach(([x,z],i)=>{const a=px(x,z);if(i)g.lineTo(...a);else g.moveTo(...a);}));
   g.fill('evenodd');
  }
  for(const p of DATA.plazas)if(p.kind!=='grass')fill(p.poly,'#a9a9a9');
  g.lineCap='round';g.lineJoin='round';
  for(const r of DATA.roads){
   if(r.bridge||!r.camp)continue;
   g.strokeStyle=r.w>4.3?'#ffffff':'#666666';
   g.lineWidth=r.w*.93*c.width/(sceneExtent[2]-sceneExtent[0]);
   g.beginPath();r.p.forEach(([x,z],i)=>{const a=px(x,z);if(i)g.lineTo(...a);else g.moveTo(...a);});g.stroke();
  }
  for(const f of DATA.fields)fill([f.poly],'#000');
  fill([DATA.water],'#000');
  for(const o of DATA.buildings)fill(o.polygon,'#000');
 });
}
function bridgeLightingPools(){
 const geometry=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
 const material=new T.ShaderMaterial({
  uniforms:{strength:lampIntensity},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>

   varying vec2 vUv;
   void main(){
    vUv=uv;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.0);
   
#include <logdepthbuf_vertex>
}`,
  fragmentShader:`#include <logdepthbuf_pars_fragment>

   varying vec2 vUv;
   uniform float strength;
   void main(){
#include <logdepthbuf_fragment>

    float falloff=1.0-smoothstep(0.14,1.0,length(vUv*2.0-1.0));
    gl_FragColor=vec4(vec3(.68,.46,.24),falloff*strength*.30);
   }`
 });
 const pools=new T.InstancedMesh(geometry,material,bridgeLampPositions.length);
 for(const [i,light] of bridgeLampPositions.entries()){
  dummy.position.set(light.poolX,light.y+.005,light.poolZ);
  dummy.rotation.set(0,-light.angle,0);
  dummy.scale.set(19,1,light.width);
  dummy.updateMatrix();
  pools.setMatrixAt(i,dummy.matrix);
 }
 pools.instanceMatrix.needsUpdate=true;
 pools.computeBoundingSphere();
 pools.renderOrder=3;
 return pools;
}
function lightingPools(){
 const map=groundAtlas(1536,(g,px,c)=>{
  g.clearRect(0,0,c.width,c.height);
  g.globalCompositeOperation='lighter';
  for(const [x,z,h] of sceneLampPositions){
   if(h<1.5||h>10)continue;
   const [a,d]=px(x,z),r=(h*1.28+1.20)*c.width/(sceneExtent[2]-sceneExtent[0]);
   const gr=g.createRadialGradient(a,d,.26,a,d,r);
   gr.addColorStop(0,'rgba(255,202,142,.57)');gr.addColorStop(.39,'rgba(255,197,115,.38)');
   gr.addColorStop(.72,'rgba(255,188,102,.12)');gr.addColorStop(1,'rgba(255,174,78,0)');
   g.fillStyle=gr;g.fillRect(a-r,d-r,r*2,r*2);
  }
 });
 const mat=new T.ShaderMaterial({
  uniforms:{glow:{value:map},strength:lampIntensity},
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
#include <logdepthbuf_vertex>
}`,
  fragmentShader:`#include <logdepthbuf_pars_fragment>
varying vec2 vUv;uniform sampler2D glow;uniform float strength;
   void main(){
#include <logdepthbuf_fragment>

    vec4 g=texture2D(glow,vUv);
    gl_FragColor=vec4(vec3(.57,.35,.17)*g.a,strength);
   }`
 });
 const [a,b0,c,d]=sceneExtent;
 const o=new T.Mesh(new T.PlaneGeometry(c-a,d-b0),mat);
 o.position.set((a+c)/2,.186,(b0+d)/2);o.rotation.x=-Math.PI/2;
 o.renderOrder=3;
 const pools=new T.Group();
 pools.add(o);
 if(bridgeLampPositions.length)pools.add(bridgeLightingPools());
 pools.visible=false;world.add(pools);return pools;
}
function createPuddlePlane(){
 const [a,b0,c,d]=sceneExtent;
 const geom=new T.PlaneGeometry(c-a,d-b0,1,1);
 const sh={
  uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},
   rainMask:{value:wetGroundMask()},weatherClock,hasPicture:{value:0}},
  vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
varying vec2 baseUv;varying vec3 worldPoint;uniform mat4 textureMatrix;varying vec4 reflectedUV;
  void main(){baseUv=uv;vec4 p=vec4(position,1.);worldPoint=(modelMatrix*p).xyz;reflectedUV=textureMatrix*p;gl_Position=projectionMatrix*modelViewMatrix*p;
#include <logdepthbuf_vertex>
}`,
  fragmentShader:`#include <logdepthbuf_pars_fragment>

   varying vec2 baseUv; varying vec3 worldPoint; varying vec4 reflectedUV;
   uniform sampler2D tDiffuse,rainMask;uniform float weatherClock,hasPicture;
   float rnd(vec2 p){return fract(sin(dot(p,vec2(116.87,734.93)))*43758.775);}
   float n(vec2 p){vec2 f=fract(p),i=floor(p),u=f*f*(3.-2.*f);return mix(mix(rnd(i),rnd(i+vec2(1.,0.)),u.x),mix(rnd(i+vec2(0.,1.)),rnd(i+vec2(1.,1.)),u.x),u.y);}
   void main(){
#include <logdepthbuf_fragment>

    float road=texture2D(rainMask,baseUv).r;
    if(road<.32)discard;
    vec2 p=worldPoint.xz;
    float puddle=n(p*vec2(.55,.21))*.62+n(p*.148)*.27+n(p*1.6)*.11;
    float depth=smoothstep(.58,.72,puddle)*smoothstep(.28,.86,road);
    if(depth<.065)discard;
    vec3 v=normalize(cameraPosition-worldPoint);
    float f=pow(1.-max(0.,v.y),2.80);
    vec2 d=vec2(sin(p.x*10.9+p.y*1.7+weatherClock*2.25),cos(p.y*11.6+p.x*1.8-weatherClock*2.48));
    vec2 uv=clamp(reflectedUV.xy/reflectedUV.w+d*.00068,.001,.999);
    vec3 result=vec3(.16,.21,.26);
    if(hasPicture>.5)result=mix(result,texture2D(tDiffuse,uv).rgb,.94);
    result*=1.01+d.x*.011;
    gl_FragColor=vec4(result,depth*(.42+f*.54));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 };
 let previous=-10000,p=V(Infinity,0,0);
 const water=new CourseReflector(geom,{
  shader:sh,textureWidth:1024,textureHeight:1024,multisample:0,clipBias:.0017,
  shouldRender(r,cam){
   const fine=cam.position.y<110&&qualityLevel!=='basic'&&supportsHDR();
   water.material.uniforms.hasPicture.value=fine?1:0;
   const now=performance.now(),same=p.distanceToSquared(cam.position)<.00014;
   if(!fine||now-previous<125||(same&&now-previous<640))return false;
   p.copy(cam.position);previous=now;
   return true;
  }
 });
 water.position.set((a+c)/2,.171,(b0+d)/2);water.rotation.x=-Math.PI/2;
 water.visible=false;water.material.transparent=true;water.material.depthWrite=false;water.renderOrder=5;
 water.material.uniforms.weatherClock=weatherClock;
 world.add(water);return water;
}
function buildSceneWeather(){
 lampPools=lightingPools();wetMirror=createPuddlePlane();
}
// BJUT identifies ginkgo as its campus tree and describes the east-west avenue's autumn colour.
// https://www.bjut.edu.cn/dxwh/xhxs.htm
// The admissions photo gallery includes a snow-covered playing field ("操场雪景").
// https://admissions.bjut.edu.cn/xysh/bgdyx/xydt.htm
const seasonNames={spring:'春季',summer:'夏季',autumn:'秋季',winter:'冬季'};
const seasonGinkgos=[],seasonCanopies=new Set(),summerHerbs=new Set();
const litterSeasonMat=M.leaf.clone();
let standStepMat=null;
function stadiumStepFinish(){
 if(!standStepMat){
  standStepMat=M.pale.clone();
  standStepMat.onBeforeCompile=M.pale.onBeforeCompile;
  const key=M.pale.customProgramCacheKey();standStepMat.customProgramCacheKey=()=>key;
  standStepMat.name='露天看台踏步';
 }
 return standStepMat;
}
litterSeasonMat.name='银杏大道 · 秋季地面落叶';
const seasonSnow={value:0},seasonDormancy={value:0},seasonGold={value:0},seasonNewLeaf={value:0};
const seasonalScene={season:'summer',snow:'settled',initialized:false,leaves:null,flakes:null,bounds:null,clock:{value:0},height:{value:800},snowEye:{value:new T.Vector3()}};
const seasonalViewport=new T.Vector2();
const seasonMotionPreference=matchMedia('(prefers-reduced-motion: reduce)');

function beijingSeason(date=new Date()){
 const month=Number(new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Shanghai',month:'numeric'}).format(date));
 return month===12||month<=2?'winter':month<=5?'spring':month<=8?'summer':'autumn';
}
function registerSeasonCanopy(mat,type){
 const previous=mat.onBeforeCompile,key=mat.customProgramCacheKey(),isGinkgo=type==='ginkgo';
 mat.customProgramCacheKey=()=>key+'/season-'+(isGinkgo?'ginkgo':'broadleaf');
 mat.onBeforeCompile=function(s,r){
  previous.call(this,s,r);
  s.uniforms.leafGold=seasonGold;s.uniforms.leafFlush=seasonNewLeaf;
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float leafGold,leafFlush;')
   .replace('#include <color_fragment>',`#include <color_fragment>
    float leafValue=dot(diffuseColor.rgb,vec3(.27,.64,.09));
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.13,1.19,.87),leafFlush);
    diffuseColor.rgb=mix(diffuseColor.rgb,leafValue*${isGinkgo?'vec3(2.70,1.60,.15)':'vec3(1.65,1.06,.50)'},leafGold);
   `);
 };
 seasonCanopies.add(mat);mat.needsUpdate=true;
}

function allowSnowCover(mat,coverage,grass=false){
 const old=mat.onBeforeCompile,key=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>key+'/settled-snow-'+coverage+'-'+grass;
 mat.onBeforeCompile=function(s,r){
  old.call(this,s,r);
  s.uniforms.campusSnow=seasonSnow;
  s.uniforms.campusDormancy=seasonDormancy;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 snowMapXZ; varying float snowFacing;')
   .replace('#include <project_vertex>',`
    vec4 snowP=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     snowP=instanceMatrix*snowP;
    #endif
    snowMapXZ=(modelMatrix*snowP).xz;
    snowFacing=normalize((vec4(transformedNormal,0.)*viewMatrix).xyz).y;
    #include <project_vertex>`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
    uniform float campusSnow,campusDormancy;
    varying vec2 snowMapXZ; varying float snowFacing;
    float snowHash(vec2 p){
     vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);
     return fract((q.x+q.y)*q.z);
    }
    float snowField(vec2 p){
     vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(snowHash(i),snowHash(i+vec2(1.,0.)),f.x),
                mix(snowHash(i+vec2(0.,1.)),snowHash(i+vec2(1.)),f.x),f.y);
    }`)
   .replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
    ${grass?'float dryGrass=dot(diffuseColor.rgb,vec3(.29,.61,.10));diffuseColor.rgb=mix(diffuseColor.rgb,dryGrass*vec3(1.45,1.10,.63),campusDormancy*.74);':''}
    float snowTop=gl_FrontFacing?snowFacing:-snowFacing;
    if(campusSnow>.01 && snowTop>.36){
     float drift=.63*snowField(snowMapXZ*.17)+.37*snowField(snowMapXZ*.63+5.82);
     float coverage=smoothstep(.56-${coverage.toFixed(3)}*.49,.81-${coverage.toFixed(3)}*.49,drift);
     float cover=campusSnow*smoothstep(.36,.90,snowTop)*coverage*${Math.min(.98,.44+coverage*.56).toFixed(3)};
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.76,.84,.91)*(.91+.14*drift),cover);
     metalnessFactor*=1.-cover;
     roughnessFactor=mix(roughnessFactor,.94,cover);
    }`);
 };
 mat.needsUpdate=true;
}

function seasonalPoints(isSnow){
 const positions=[],phases=[];
 let state=isSnow?1385989:827713;
 const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 function point(x,y,z){positions.push(x,y,z);phases.push(random(),random(),random());}
 if(isSnow){
  for(let i=0;i<1024;i++)point(random()*40,random()*18,random()*40);
 }else{
  for(const [x,z,r,h] of seasonGinkgos){
   for(let i=0;i<6;i++){
    const a=random()*Math.PI*2,rad=Math.sqrt(random())*r;
    point(x+Math.cos(a)*rad,h*(.50+.34*random()),z+Math.sin(a)*rad);
   }
  }
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geom.setAttribute('fallSeed',new T.Float32BufferAttribute(phases,3));
 const mat=new T.ShaderMaterial({
  uniforms:{t:seasonalScene.clock,eye:seasonalScene.snowEye,viewportHeight:seasonalScene.height},
  transparent:true,depthWrite:false,toneMapped:false,
  vertexShader:`#include <common>
   #include <logdepthbuf_pars_vertex>
   attribute vec3 fallSeed;
   uniform float t,viewportHeight;uniform vec3 eye;
   varying float seed,spin,fade;
   void main(){
    vec3 p=position;seed=fallSeed.x;spin=fallSeed.y*6.283+t*(.42+fallSeed.z*.60);
    ${isSnow?`
     float y=mod(p.y-t*(.87+fallSeed.z*1.23)-eye.y,18.);
     p.xz=eye.xz+mod(p.xz+vec2(t*.47+sin(spin)*.35,t*.17+cos(spin)*.22)-eye.xz+20.,40.)-20.;
     p.y=eye.y-7.+y;
     float radius=.037+fallSeed.x*.042;
     fade=smoothstep(.2,1.6,y)*smoothstep(.1,1.8,18.-y)*smoothstep(.13,.35,p.y);
    `:`
     float f=fract(t*(.074+.049*fallSeed.z)+fallSeed.y);
     p.x+=sin(spin*1.53)*.35+f*1.5;p.z+=cos(spin)*.43;
     p.y=.17+position.y*(1.-f);
     float radius=.075+fallSeed.x*.077;
     fade=smoothstep(0.,.12,f)*(1.-smoothstep(.91,1.,f));
    `}
    vec4 mv=modelViewMatrix*vec4(p,1.);
    fade*=1.-smoothstep(${isSnow?'14.,21.':'30.,66.'},-mv.z);
    gl_Position=projectionMatrix*mv;
    gl_PointSize=clamp(radius*viewportHeight*projectionMatrix[1][1]*.5/max(.15,-mv.z),1.,24.);
    #include <logdepthbuf_vertex>
   }`,
  fragmentShader:`
   #include <common>
   #include <logdepthbuf_pars_fragment>
   varying float seed,spin,fade;
   void main(){
    #include <logdepthbuf_fragment>
    vec2 p=gl_PointCoord*2.-1.;
    ${isSnow?`float opacity=(1.-smoothstep(.12,.92,length(p)))*(.58+.26*seed)*fade;
     vec3 rgb=vec3(.88,.93,1.);`:`
     p=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*p;
     p.x/=max(.30,abs(sin(spin*.71)));
     float leaf=max(length(p)-.91,abs(p.x)*.83-p.y-.26);
     float opacity=(1.-smoothstep(-.14,.08,leaf))*fade;
     vec3 rgb=mix(vec3(.48,.26,.055),vec3(.92,.69,.16),seed);`}
    if(opacity<.04)discard;
    gl_FragColor=vec4(rgb,opacity);
    #include <colorspace_fragment>
   }`
 });
 const obj=new T.Points(geom,mat);
 obj.name=isSnow?'模拟降雪':'银杏大道 · 落叶';obj.visible=false;obj.frustumCulled=false;obj.renderOrder=6;
 world.add(obj);return obj;
}

function seasonAnimationActive(){
 if(!seasonalScene.initialized||seasonMotionPreference.matches)return false;
 if(seasonalScene.season==='winter')return seasonalScene.snow==='falling';
 if(seasonalScene.season!=='autumn'||!seasonalScene.bounds)return false;
 const {x,y,z}=camera.position,b=seasonalScene.bounds;
 return y<60 && x>b[0]-50 && x<b[2]+50 && z>b[1]-50 && z<b[3]+50;
}
function updateSeasonParticles(t){
 if(!seasonalScene.initialized)return;
 const active=seasonAnimationActive();
 seasonalScene.leaves.visible=active && seasonalScene.season==='autumn';
 seasonalScene.flakes.visible=active && seasonalScene.season==='winter';
 if(!active)return;
 seasonalScene.clock.value=t;
 seasonalScene.snowEye.value.copy(camera.position);
 renderer.getDrawingBufferSize(seasonalViewport);
 seasonalScene.height.value=seasonalViewport.y;
}
function normalizedSnow(v){return v==='0'?'clear':v==='1'?'falling':['clear','settled','falling'].includes(v)?v:'settled';}
function savedSeasonOption(key,fallback){try{return localStorage.getItem(key)||fallback;}catch{return fallback;}}
function changeCampusSeason(choice,snow,save=false){
 invalidateFoliageView();
 const selection=Object.hasOwn(seasonNames,choice)?choice:'auto';
 const k=selection==='auto'?beijingSeason():selection;
 seasonalScene.season=k;seasonalScene.snow=normalizedSnow(snow);
 skyUniforms.snowCloud.value=k==='winter'&&seasonalScene.snow==='falling'?1:0;
 const winter=k==='winter';
 seasonSnow.value=winter&&seasonalScene.snow!=='clear'?1:0;
 seasonGold.value=k==='autumn'?1:0;seasonNewLeaf.value=k==='spring'?1:0;
 seasonDormancy.value=winter?1:k==='autumn'?.29:0;
 for(const m of seasonCanopies)m.visible=!winter;
 for(const m of summerHerbs)m.visible=!winter;
 M.leaf.visible=!winter;litterSeasonMat.visible=k==='autumn';
 $('campus-season').value=selection;$('campus-snow').value=seasonalScene.snow;$('campus-snow').disabled=!winter;
 $('season-quick').value=selection;
 $('quick-calendar').textContent='当季 · '+seasonNames[beijingSeason()];
 $('calendar-season').textContent='随北京月份（'+seasonNames[beijingSeason()]+'）';
 if(save){try{localStorage.setItem('bjut-season',selection);localStorage.setItem('bjut-winter-snow',seasonalScene.snow);}catch{}}
 updateSeasonParticles(elapsed);updateSceneWeather(lightMode);
 sunlight.shadow.needsUpdate=true;renderer.shadowMap.needsUpdate=true;clearReflections();requestCampusFrame();
}
function prepareCampusSeasons(url){
 if(seasonalScene.initialized)return;
 for(const [mat,coverage,grass] of [
  [M.grass,.91,true],[M.darker,.93,true],[M.city,.35],[M.pitch,.95],[M.pitchA,.95],[M.pitchB,.95],
  [M.tread,.18],[M.treadLite,.24],[M.sportBlue,.58],[M.sportGreen,.58],[M.sportAqua,.58],[M.sportRed,.58],
  [southStandSeat,.58],[stadiumStepFinish(),.81],[M.roof,.77],[M.greenRoof,.77],[M.gravel,.80],[cityRoof,.55],[M_EXTRA.zhixinRoof,.70],[M_EXTRA.dormLinkRoof,.63],
  [M_EXTRA.dormGable,.67],[M_EXTRA.arenaGalleryRoof,.82],[M_EXTRA.blueVault,.58],[M_EXTRA.tentMat,.64]
 ])allowSnowCover(mat,coverage,grass);
 seasonalScene.leaves=seasonalPoints(false);seasonalScene.flakes=seasonalPoints(true);
 for(const [x,z] of seasonGinkgos){
  const b=seasonalScene.bounds||[x,z,x,z];
  b[0]=Math.min(b[0],x);b[1]=Math.min(b[1],z);b[2]=Math.max(b[2],x);b[3]=Math.max(b[3],z);seasonalScene.bounds=b;
 }
 seasonalScene.initialized=true;
 const onChange=()=>changeCampusSeason($('campus-season').value,$('campus-snow').value,true);
 $('season-quick').addEventListener('change',e=>changeCampusSeason(e.target.value,$('campus-snow').value,e.target.value==='auto'));
 $('campus-season').addEventListener('change',onChange);
 $('campus-snow').addEventListener('change',e=>{
  changeCampusSeason($('campus-season').value,e.target.value);
  try{localStorage.setItem('bjut-winter-snow',seasonalScene.snow);}catch{}
 });
 seasonMotionPreference.addEventListener?.('change',()=>{updateSeasonParticles(elapsed);requestCampusFrame();});
 changeCampusSeason(url.get('season')||savedSeasonOption('bjut-season','auto'),url.get('snow')||savedSeasonOption('bjut-winter-snow','falling'));
}
function updateSceneWeather(mode){
 const wet=mode==='rain'&&seasonSnow.value===0;
 terrainWetness.value=wet?1:0;
 if(wetMirror)wetMirror.visible=wet;
}
