/* Offline high-resolution materials and a depth-aware finishing pass. */
const photoTextures = {};
let photographedSky = null;

function loadPhotoTexture(url, srgb){
 return new Promise((resolve,reject)=>{
  const image=new Image();
  image.onload=()=>{
   const t=new T.Texture(image);
   t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;
   t.wrapS=t.wrapT=T.RepeatWrapping;
   t.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());
   t.needsUpdate=true;resolve(t);
  };
  image.onerror=reject;image.src=url;
 });
}
async function loadCampusAssets(){
 const jobs=[

  ['地表遮罩',prepareTerrain],
  ['植物细节',prepareBotanicalMeshes]
 ];
 const results=await Promise.allSettled(jobs.map(([,load])=>Promise.resolve().then(load)));
 results.forEach((result,i)=>{
  if(result.status==='rejected')console.warn(jobs[i][0]+'加载失败，已采用基础外观',result.reason);
 });
}
async function getVisualAssets(){
 const files=Object.entries(EMBEDDED).filter(([key])=>key!=='sky');
 await Promise.all(files.map(async ([name,maps])=>{
  const entries=await Promise.allSettled(Object.entries(maps).map(async ([key,url])=>[key,await loadPhotoTexture(url,key==='d'||key==='sign')]));
  photoTextures[name]=Object.fromEntries(entries.filter(x=>x.status==='fulfilled').map(x=>x.value));
 }));
 if(EMBEDDED.sky && supportsHDR()){
  try{
   const bytes=await (await fetch(EMBEDDED.sky)).arrayBuffer();
   const parsed=new LocalRGBELoader().setDataType(T.FloatType).parse(bytes);
   const {width,height,data}=parsed,values=new Uint16Array(data.length),shift=Math.round(.31*width),half=T.DataUtils.toHalfFloat;
   for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const a=(j*width+i)*4,b=(j*width+((i-shift+width)%width))*4;
    for(let k=0;k<3;k++)values[a+k]=half(Math.min(10,data[b+k]*.89));
    values[a+3]=15360;
   }
   photographedSky=new T.DataTexture(values,width,height,T.RGBAFormat,T.HalfFloatType);
   photographedSky.colorSpace=T.LinearSRGBColorSpace;photographedSky.mapping=T.EquirectangularReflectionMapping;
   photographedSky.minFilter=photographedSky.magFilter=T.LinearFilter;photographedSky.flipY=true;
   photographedSky.wrapS=T.RepeatWrapping;photographedSky.needsUpdate=true;
  }catch(error){console.warn('Sky panorama unavailable',error);}
 }
}
const surfaceRoughnessStage='#include <roughnessmap_fragment>';
const surfaceAfterRoughness='/* campus surface after roughness */';
function attachSurface(mat, key,{tint='#ffffff',scale=1,normal=.58,rough=.90,macro=0,wall=0,floor=0,worldScale=0,seams=0}={}){
 const {d,n,r}=photoTextures[key]||{};
 if(!d)return;
 if(mat.map)mat.map.dispose();
 mat.map=d;
 mat.bumpMap=null;
 mat.normalMap=n||null;mat.normalScale.set(normal,normal);
 mat.roughnessMap=r||null;mat.roughness=rough;mat.color.set(tint);
 mat.customProgramCacheKey=()=>['bjut-surface',scale,macro,wall,floor,worldScale,seams].join('/');
 mat.onBeforeCompile=(shader)=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 campusSurfacePos;')
    .replace('#include <worldpos_vertex>',`#include <worldpos_vertex>
    vec4 pGlobal=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    pGlobal=instanceMatrix*pGlobal;
    #endif
    campusSurfacePos=(modelMatrix*pGlobal).xyz;`);
  const f=x=>Number(x).toFixed(4);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
  varying vec3 campusSurfacePos;
  float groundRandom(vec2 pos){return fract(sin(dot(pos,vec2(79.13,167.81)))*427.889);}
  float softNoise(vec2 pos){vec2 i=floor(pos),u=fract(pos);u=u*u*(3.-2.*u);return mix(mix(groundRandom(i),groundRandom(i+vec2(1.,0.)),u.x),mix(groundRandom(i+vec2(0.,1.)),groundRandom(i+1.),u.x),u.y);}
  `);
  let roughnessStage=surfaceRoughnessStage;
  if(scale!==1||worldScale){
   const mapped=(uv)=>worldScale?'(campusSurfacePos.xz * '+f(worldScale)+')':'('+uv+' * '+f(scale)+')';
   shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#define vMapUvScaled ${mapped('vMapUv')}
    #ifdef USE_MAP
    vec4 cMapped=texture2D(map, vMapUvScaled);
    diffuseColor *= cMapped;
    #endif`);
   if(n)shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replaceAll('vNormalMapUv',mapped('vNormalMapUv')));
   if(r)roughnessStage=T.ShaderChunk.roughnessmap_fragment.replaceAll('vRoughnessMapUv',mapped('vRoughnessMapUv'));
  }
  shader.fragmentShader=shader.fragmentShader.replace(surfaceRoughnessStage,roughnessStage+'\n'+surfaceAfterRoughness);
  const colorStage=scale===1&&!worldScale?'#include <map_fragment>':'diffuseColor *= cMapped;\n    #endif';
  shader.fragmentShader=shader.fragmentShader.replace(colorStage,`${colorStage}
  vec3 ps=campusSurfacePos;
  float dMacro=softNoise(ps.xz*.074)*.66+softNoise(ps.xz*.188)*.34;
  float dDetail=softNoise(ps.xz*.753);
  diffuseColor.rgb *= 1. + ${f(macro)}*(dMacro-.49)+${f(macro*.37)}*(dDetail-.49);
  float damp=(1.-smoothstep(.12,2.4,ps.y))*(.3+softNoise(ps.xz*.35)*.7);
  float runoff=softNoise(vec2((ps.x+ps.z)*1.36,ps.y*.12))*softNoise(ps.xz*.080);
  diffuseColor.rgb *= 1.-${f(wall)}*(damp*.68+runoff*.31);
  float paving=softNoise(ps.xz*.008+6.3);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.90,.95,.83),${f(floor)}*paving);
  `);
  if(key==='asphalt'&&worldScale){
   shader.fragmentShader=shader.fragmentShader.replace(surfaceAfterRoughness,`
    vec2 road=campusSurfacePos.xz;
    vec2 repairGrid=vec2(road.x+road.y*.39,road.y-road.x*.28)*.24;
    vec2 cell=floor(repairGrid);
    vec2 border=min(fract(repairGrid),1.-fract(repairGrid));
    float mended=smoothstep(.015,.025,min(border.x,border.y)+softNoise(road*4.)*.016);
    float patched=step(.79,groundRandom(cell+17.));
    diffuseColor.rgb*=1.-patched*(.08+.11*groundRandom(cell))*(.55+.45*mended);
    vec2 crackGrid=vec2(road.x+road.y*.20,road.y-road.x*.044)*.082;
    float crackDist=abs(fract(crackGrid.y+softNoise(road*.147)*.060)-.50);
    float crackAA=fwidth(crackDist);
    float crack=(1.-smoothstep(.001,.0023+crackAA,crackDist))*(1.-smoothstep(.004,.016,crackAA));
    crack*=smoothstep(.31,.69,softNoise(crackGrid*3.))*.36;
    diffuseColor.rgb*=1.-crack;
    roughnessFactor=mix(roughnessFactor,.88,patched*mended*.43);
    ${surfaceAfterRoughness}
   `);
  }
  if(seams){
   shader.fragmentShader=shader.fragmentShader.replace(surfaceAfterRoughness,`
    vec2 stoneGrid=campusSurfacePos.xz*vec2(${f(1/seams)},${f(1.56/seams)});
    stoneGrid.x+=mod(floor(stoneGrid.y),2.)*.5;
    vec2 seamDist=abs(fract(stoneGrid+.5)-.5);
    vec2 seamAA=fwidth(stoneGrid);
    vec2 grout=(1.-smoothstep(vec2(.004),vec2(.012)+seamAA,seamDist))*(1.-smoothstep(vec2(.08),vec2(.45),seamAA));
    float mortar=max(grout.x,grout.y);
    diffuseColor.rgb*=1.-.28*mortar+(.026+.023*softNoise(stoneGrid*.14))*(groundRandom(floor(stoneGrid))-.49);
    roughnessFactor=mix(roughnessFactor,.99,mortar*.37);
    ${surfaceAfterRoughness}
   `);
  }
 };
 mat.needsUpdate=true;
}
function upgradeSurfaces(){
 attachSurface(M.grass,'grass',{tint:'#abc680',scale:1.14,macro:.75,floor:.47,normal:.83});
 attachSurface(M.darker,'park',{tint:'#a0ae71',macro:.58,floor:.38,normal:.69});
 attachSurface(M.city,'roof',{tint:'#9e9e8e',macro:.60,normal:.66});
 attachSurface(M.paver,'plaza',{tint:'#dfdfdf',scale:1.2,macro:.19,normal:.44,seams:.57});
 attachSurface(M.plaza,'plaza',{tint:'#e6e2dd',scale:.8,macro:.22,normal:.48,seams:1.03});
 attachSurface(M.asphalt,'asphalt',{tint:'#9a9ea0',worldScale:.22,macro:.22,normal:.66,rough:.94});
 attachSurface(M.lightAsphalt,'asphalt',{tint:'#a5a8a1',worldScale:.22,macro:.16,normal:.64});
 attachSurface(M.pale,'stone',{tint:'#d0d0cd',scale:1.35,wall:.39,normal:.42});
 attachSurface(M.cream,'stone',{tint:'#dbd3c1',scale:1.34,wall:.32,normal:.36});
 attachSurface(M.ivory,'roof',{tint:'#e7e5df',scale:.89,wall:.19,normal:.34});
 attachSurface(M.curb,'roof',{tint:'#b3b2a5',scale:1.12,wall:.25,normal:.74});
 attachSurface(M.trim,'roof',{tint:'#a7aaa1',scale:1.35,normal:.60});
 for(const [mat,tint] of [[M.brick,'#b58f81'],[M.ochre,'#c59e82'],[M.coral,'#c18d77']]){
  attachSurface(mat,'redwall',{tint,scale:1.22,normal:.69,wall:.4});
 }
 attachSurface(M.greenRoof,'roof',{tint:'#7d8a7e',scale:1.26,macro:.26,normal:.67});
 attachSurface(M.roof,'roof',{tint:'#b9b6ad',scale:1.16,macro:.43,normal:.73});
 attachSurface(M.gravel,'asphalt',{tint:'#a6a190',scale:1.25,macro:.24,normal:.75});
 attachSurface(M.tread,'tartan',{tint:'#d87870',scale:2,macro:.27,normal:.48});
 attachSurface(M.treadLite,'tartan',{tint:'#df8577',scale:2,macro:.31,normal:.51});
 for(const [mat,tint] of [[M.pitch,'#809e57'],[M.pitchA,'#86a65d'],[M.pitchB,'#92b065']]){
  attachSurface(mat,'grass',{tint,scale:1.5,macro:.26,normal:.58});
 }
 attachSurface(M.bark,'bark',{tint:'#b0a287',scale:1.22,normal:.90,wall:.14});
 attachSurface(whiteClad,'roof',{tint:'#e2e3df',scale:1.70,normal:.38,wall:.14});
 if(photographedSky){
  skyUniforms.panorama.value=photographedSky;
  skyUniforms.panoramaMix.value=.91;
 }
}
const finishCamera=new T.OrthographicCamera(-1,1,1,-1,0,1),finishScene=new T.Scene();
const finishUniforms={
 picture:{value:null},sceneDepth:{value:null},inverseProjection:{value:new T.Matrix4()},
 pixel:{value:new T.Vector2()},logDepthRange:{value:0},amount:{value:.87},exposure:{value:1},time:{value:0},mode:{value:0}
};
const finishPass=new T.ShaderMaterial({
 uniforms:finishUniforms,depthTest:false,depthWrite:false,
 vertexShader:`varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`
 varying vec2 vUv;
 uniform sampler2D picture,sceneDepth;
 uniform mat4 inverseProjection;
 uniform vec2 pixel;
 uniform float amount,exposure,time,mode,logDepthRange;
 vec3 positionAt(vec2 uv,float z){
   if(logDepthRange>0.){
    vec4 ray=inverseProjection*vec4(uv*2.-1.,1.,1.);
    return ray.xyz/(-ray.z)*(exp2(z*logDepthRange)-1.);
   }
   vec4 pp=inverseProjection*vec4(uv*2.-1.,z*2.-1.,1.);
   return pp.xyz/pp.w;
  }
 vec3 at(vec2 uv){return positionAt(uv,texture2D(sceneDepth,uv).r);}
 float luma(vec3 a){return dot(a,vec3(.2126,.7152,.0722));}
 float rng(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 vec3 tone(vec3 x){return (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);}
 vec3 displayColor(vec3 linear){
  vec3 c=tone(max(vec3(0.),linear)*exposure);
  return mix(c*12.92,1.055*pow(clamp(c,0.,1.),vec3(1./2.4))-.055,step(vec3(.0031308),c));
 }
 void main(){
  vec2 uv=vUv;
  vec3 color=texture2D(picture,uv).rgb;
  float z=texture2D(sceneDepth,uv).r;
  if(z<.99999){
   vec3 p=positionAt(uv,z),pr=at(uv+vec2(pixel.x,0.)),pd=at(uv+vec2(0.,pixel.y)),pl=at(uv-vec2(pixel.x,0.)),pu=at(uv-vec2(0.,pixel.y));
   vec3 dx=abs(pr.z-p.z)<abs(pl.z-p.z)?pr-p:p-pl;
   vec3 dy=abs(pd.z-p.z)<abs(pu.z-p.z)?pd-p:p-pu;
   vec3 norm=normalize(cross(dx,dy));
   float radius=clamp(-p.z*.018,.7,5.);
   float pixRadius=clamp(radius/max(.18,-p.z)/max(.00024,pixel.y)*.58,2.,22.);
   float rotation=6.2831853*rng(gl_FragCoord.xy),occ=0.;
   for(int i=0;i<12;i++){
    float ii=float(i),dist=sqrt((ii+.75)/12.),a=rotation+ii*2.399963;
    vec2 off=vec2(cos(a),sin(a))*dist*pixRadius*pixel;
    vec3 v=at(clamp(uv+off,.001,.999))-p;
    float ln=length(v);
    occ+=max(0.,dot(norm,v)/max(.001,ln)-.09)*(1.-smoothstep(radius*.32,radius*2.4,ln));
   }
   color*=1.-min(.46,occ*.174*amount);
  }
  vec3 c=displayColor(color);
  vec3 nw=displayColor(texture2D(picture,uv+pixel*vec2(-1.,1.)).rgb),ne=displayColor(texture2D(picture,uv+pixel*vec2(1.,1.)).rgb);
  vec3 sw=displayColor(texture2D(picture,uv+pixel*vec2(-1.,-1.)).rgb),se=displayColor(texture2D(picture,uv-pixel*vec2(-1.,1.)).rgb);
  float lmin=min(luma(c),min(min(luma(nw),luma(ne)),min(luma(sw),luma(se))));
  float lmax=max(luma(c),max(max(luma(nw),luma(ne)),max(luma(sw),luma(se))));
  float edge=smoothstep(.070,.35,lmax-lmin);
  c=mix(c,clamp((nw+ne+sw+se)*.25,c-.13,c+.13),edge*.27);
  float bright=max(max(color.r,color.g),color.b);
  if(mode>.5&&bright>1.05){
   vec3 bloom=vec3(0.);
   for(int i=0;i<6;i++){
    float a=float(i)*1.0471976;
    bloom+=max(vec3(0.),texture2D(picture,uv+pixel*vec2(cos(a),sin(a))*8.).rgb-vec3(1.));
   }
   c+=min(vec3(.075),bloom*.0075);
  }
  float vig=1.-.065*smoothstep(.30,1.12,length((uv-.5)*vec2(1.44,1.22)));
  c*=vig;
  c+=vec3((rng(gl_FragCoord.xy)-.5)*.005);
  gl_FragColor=vec4(clamp(c,0.,1.),1.);
 }`
});
finishScene.add(new T.Mesh(new T.PlaneGeometry(2,2),finishPass));

const occlusionUniforms={
 sceneDepth:finishUniforms.sceneDepth,inverseProjection:finishUniforms.inverseProjection,
 pixel:finishUniforms.pixel,amount:finishUniforms.amount,logDepthRange:finishUniforms.logDepthRange
};
const highFinishUniforms={...finishUniforms,halfOcclusion:{value:null},occlusionSize:{value:new T.Vector2()}};
const occlusionPass=new T.ShaderMaterial({uniforms:occlusionUniforms,depthWrite:false,depthTest:false,
 toneMapped:false,vertexShader:finishPass.vertexShader,fragmentShader:`varying vec2 vUv;
 uniform sampler2D sceneDepth;
 uniform mat4 inverseProjection;
 uniform vec2 pixel;
 uniform float logDepthRange,amount;
 vec3 positionAt(vec2 uv,float z){
   if(logDepthRange>0.){
    vec4 ray=inverseProjection*vec4(uv*2.-1.,1.,1.);
    return ray.xyz/(-ray.z)*(exp2(z*logDepthRange)-1.);
   }
   vec4 pp=inverseProjection*vec4(uv*2.-1.,z*2.-1.,1.);
   return pp.xyz/pp.w;
  }
 vec3 at(vec2 uv){return positionAt(uv,texture2D(sceneDepth,uv).r);}

 float rng(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}

 void main(){
  vec2 uv=vUv;
  float z=texture2D(sceneDepth,uv).r;
  if(z>=.99999){gl_FragColor=vec4(1.,0.,0.,1.);return;}
   vec3 p=positionAt(uv,z),pr=at(uv+vec2(pixel.x,0.)),pd=at(uv+vec2(0.,pixel.y)),pl=at(uv-vec2(pixel.x,0.)),pu=at(uv-vec2(0.,pixel.y));
   vec3 dx=abs(pr.z-p.z)<abs(pl.z-p.z)?pr-p:p-pl;
   vec3 dy=abs(pd.z-p.z)<abs(pu.z-p.z)?pd-p:p-pu;
   vec3 norm=normalize(cross(dx,dy));
   float radius=clamp(-p.z*.018,.7,5.);
   float pixRadius=clamp(radius/max(.18,-p.z)/max(.00024,pixel.y)*.58,2.,22.);
   float rotation=6.2831853*rng(gl_FragCoord.xy),occ=0.;
   for(int i=0;i<12;i++){
    float ii=float(i),dist=sqrt((ii+.75)/12.),a=rotation+ii*2.399963;
    vec2 off=vec2(cos(a),sin(a))*dist*pixRadius*pixel;
    vec3 v=at(clamp(uv+off,.001,.999))-p;
    float ln=length(v);
    occ+=max(0.,dot(norm,v)/max(.001,ln)-.09)*(1.-smoothstep(radius*.32,radius*2.4,ln));
   }

  gl_FragColor=vec4(1.-min(.46,occ*.174*amount),max(0.,-p.z),0.,1.);
 }`});
const highFinishPass=new T.ShaderMaterial({uniforms:highFinishUniforms,depthWrite:false,depthTest:false,
 vertexShader:finishPass.vertexShader,fragmentShader:`
 varying vec2 vUv;
 uniform sampler2D picture,sceneDepth;
 uniform mat4 inverseProjection;
 uniform vec2 pixel;
 uniform float amount,exposure,time,mode,logDepthRange;
 vec3 positionAt(vec2 uv,float z){
   if(logDepthRange>0.){
    vec4 ray=inverseProjection*vec4(uv*2.-1.,1.,1.);
    return ray.xyz/(-ray.z)*(exp2(z*logDepthRange)-1.);
   }
   vec4 pp=inverseProjection*vec4(uv*2.-1.,z*2.-1.,1.);
   return pp.xyz/pp.w;
  }
 vec3 at(vec2 uv){return positionAt(uv,texture2D(sceneDepth,uv).r);}
 float luma(vec3 a){return dot(a,vec3(.2126,.7152,.0722));}
 float rng(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
 vec3 tone(vec3 x){return (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);}
 vec3 displayColor(vec3 linear){
  vec3 c=tone(max(vec3(0.),linear)*exposure);
  return mix(c*12.92,1.055*pow(clamp(c,0.,1.),vec3(1./2.4))-.055,step(vec3(.0031308),c));
 }

 uniform sampler2D halfOcclusion;
 uniform vec2 occlusionSize;
 // Work with linear eye depth. A sample on the other side of a silhouette
 // must not darken a narrow fence, roof edge or tree branch in front of it.
 float resolveOcclusion(vec2 uv,float eyeDepth){
  vec2 cell=uv*occlusionSize-.5;
  vec2 base=floor(cell),fraction=fract(cell);
  float total=0.,value=0.;
  float tolerance=max(.075,eyeDepth*.004);
  for(int y=0;y<2;y++)for(int x=0;x<2;x++){
   vec2 offset=vec2(float(x),float(y));
   // This WebGL2-only, single-level nearest RG target is sampled by integer texel.
   ivec2 grid=clamp(ivec2(base)+ivec2(x,y),ivec2(0),ivec2(occlusionSize)-1);
   vec2 sampleAO=texelFetch(halfOcclusion,grid,0).rg;
   vec2 bilinear=mix(1.-fraction,fraction,offset);
   float accept=1.-smoothstep(tolerance,tolerance*3.,abs(eyeDepth-sampleAO.g));
   float weight=bilinear.x*bilinear.y*accept*step(.0001,sampleAO.g);
   value+=sampleAO.r*weight;
   total+=weight;
  }
  return total>.0001?value/total:1.;
 }
 void main(){
  vec2 uv=vUv;
  vec3 color=texture2D(picture,uv).rgb;
  float z=texture2D(sceneDepth,uv).r;
  if(z<.99999)color*=resolveOcclusion(uv,-positionAt(uv,z).z);
  vec3 c=displayColor(color);
  vec3 nw=displayColor(texture2D(picture,uv+pixel*vec2(-1.,1.)).rgb),ne=displayColor(texture2D(picture,uv+pixel*vec2(1.,1.)).rgb);
  vec3 sw=displayColor(texture2D(picture,uv+pixel*vec2(-1.,-1.)).rgb),se=displayColor(texture2D(picture,uv-pixel*vec2(-1.,1.)).rgb);
  float lmin=min(luma(c),min(min(luma(nw),luma(ne)),min(luma(sw),luma(se))));
  float lmax=max(luma(c),max(max(luma(nw),luma(ne)),max(luma(sw),luma(se))));
  float edge=smoothstep(.070,.35,lmax-lmin);
  c=mix(c,clamp((nw+ne+sw+se)*.25,c-.13,c+.13),edge*.27);
  float bright=max(max(color.r,color.g),color.b);
  if(mode>.5&&bright>1.05){
   vec3 bloom=vec3(0.);
   for(int i=0;i<6;i++){
    float a=float(i)*1.0471976;
    bloom+=max(vec3(0.),texture2D(picture,uv+pixel*vec2(cos(a),sin(a))*8.).rgb-vec3(1.));
   }
   c+=min(vec3(.075),bloom*.0075);
  }
  float vig=1.-.065*smoothstep(.30,1.12,length((uv-.5)*vec2(1.44,1.22)));
  c*=vig;
  c+=vec3((rng(gl_FragCoord.xy)-.5)*.005);
  gl_FragColor=vec4(clamp(c,0.,1.),1.);
 }`});
const occlusionScene=new T.Scene(),highFinishScene=new T.Scene();
const screenGeometry=finishScene.children[0].geometry;
occlusionScene.add(new T.Mesh(screenGeometry,occlusionPass));
highFinishScene.add(new T.Mesh(screenGeometry,highFinishPass));
let occlusionTarget=null;
function releaseOcclusionTarget(){
 occlusionTarget?.dispose();occlusionTarget=null;
 highFinishUniforms.halfOcclusion.value=null;
}
function renderHighOcclusion(w,h,output){
 const lowW=Math.max(1,Math.ceil(w/2)),lowH=Math.max(1,Math.ceil(h/2));
 if(!occlusionTarget){
  occlusionTarget=new T.WebGLRenderTarget(lowW,lowH,{type:T.HalfFloatType,format:T.RGFormat,
   minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthBuffer:false,stencilBuffer:false,generateMipmaps:false});
  occlusionTarget.texture.name='半分辨率环境遮蔽与线性深度';
 }else if(occlusionTarget.width!==lowW||occlusionTarget.height!==lowH)occlusionTarget.setSize(lowW,lowH);
 highFinishUniforms.occlusionSize.value.set(lowW,lowH);
 highFinishUniforms.halfOcclusion.value=occlusionTarget.texture;
 renderer.setRenderTarget(occlusionTarget);renderer.render(occlusionScene,finishCamera);
 renderer.setRenderTarget(output);renderer.render(highFinishScene,finishCamera);
}

let finishTarget=null;
const finishSize=new T.Vector2();
function releaseFinishTarget(){
 releaseOcclusionTarget();
 releaseMotionFrame();
 if(!finishTarget)return;
 finishTarget.dispose();finishTarget=null;
 finishUniforms.picture.value=null;finishUniforms.sceneDepth.value=null;
}
function drawCampus(){
 try{renderCampus();return true;}
 catch(error){
  if(contextLost)return false;
  renderer.setRenderTarget(null);
  if(qualityLevel!=='basic'){
   console.warn('高级画面绘制失败，已切换为兼容画质',error);
   setQuality('basic');$('quality').value='basic';
   try{renderCampus();showToast('已切换为兼容画质');return true;}catch(retry){error=retry;}
  }
  console.error('兼容画质绘制失败',error);stopCampusFrame();
  showRenderRecovery('三维画面绘制失败。');return false;
 }
}
function renderCampus(){renderMotionCampus();}
function renderFullCampus(output=null){
 if(controlsEnabled){updateFoliage(camera.position);updateCampusStreams(renderer.shadowMap.enabled&&renderer.shadowMap.needsUpdate); }
 if(qualityLevel==='basic'||!supportsHDR()){
  renderer.setRenderTarget(output);renderer.render(scene,camera);return;
 }
 const size=renderer.getDrawingBufferSize(finishSize),w=output?.width||size.x,h=output?.height||size.y;
 if(!finishTarget){
  const depth=new T.DepthTexture(w,h,T.UnsignedIntType);
  finishTarget=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthTexture:depth,samples:0});
 }
 if(w!==finishTarget.width||h!==finishTarget.height)finishTarget.setSize(w,h);
 finishUniforms.picture.value=finishTarget.texture;finishUniforms.sceneDepth.value=finishTarget.depthTexture;
 finishUniforms.inverseProjection.value.copy(camera.projectionMatrixInverse);
 finishUniforms.logDepthRange.value=renderer.capabilities.logarithmicDepthBuffer?Math.log2(camera.far+1):0;
 finishUniforms.pixel.value.set(1/w,1/h);finishUniforms.amount.value=qualityLevel==='ultra'?1.02:.72;
 finishUniforms.exposure.value=renderer.toneMappingExposure;finishUniforms.time.value=elapsed;finishUniforms.mode.value=lightMode==='day'?0:1;
 renderer.setRenderTarget(finishTarget);renderer.render(scene,camera);
 if(qualityLevel==='high'){renderHighOcclusion(w,h,output);return;}
 if(occlusionTarget)releaseOcclusionTarget();
 renderer.setRenderTarget(output);renderer.render(finishScene,finishCamera);
}
