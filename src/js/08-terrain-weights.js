/* Terrain material weights from the registered aerial reference. */
let surveyedTerrain=null;
const terrainWetness={value:0};
const terrainMaskBounds=new T.Vector4(...TERRAIN_SURVEY.bounds);
async function prepareTerrain(){
 const [x0,z0,x1,z1]=TERRAIN_SURVEY.bounds;
 const paths=DATA.plazas.map(p=>{
  const d=p.poly.map(r=>r.length?'M'+r.map(v=>v.join(' ')).join('L')+'Z':'').join('');
  return '<path fill="'+(p.kind==='parking'?'#aaa':'#fff')+'" fill-rule="evenodd" d="'+d+'"/>';
 }).join('');
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="512" height="800" preserveAspectRatio="none" viewBox="'+[x0,z0,x1-x0,z1-z0].join(' ')+'"><rect x="'+x0+'" y="'+z0+'" width="'+(x1-x0)+'" height="'+(z1-z0)+'" fill="black"/>'+paths+'</svg>';
 surveyedTerrain=await loadPhotoTexture('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg),false);
 surveyedTerrain.wrapS=surveyedTerrain.wrapT=T.ClampToEdgeWrapping;
}
function applyTerrainLayers(mat, city=false){
 if(!surveyedTerrain)return;
 const prior=mat.onBeforeCompile,cache=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>cache+'/vector-ground-'+(city?'city':'campus');
 mat.onBeforeCompile=shader=>{
  prior.call(mat,shader);
  shader.uniforms.localGroundMask={value:surveyedTerrain};shader.uniforms.localGroundBounds={value:terrainMaskBounds};shader.uniforms.terrainWetness=terrainWetness;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 campusGroundXZ;')
   .replace('#include <project_vertex>',`#include <project_vertex>
    vec4 p=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    p=instanceMatrix*p;
    #endif
    campusGroundXZ=(modelMatrix*p).xz;`);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 campusGroundXZ;uniform sampler2D localGroundMask;uniform vec4 localGroundBounds;uniform float terrainWetness;')
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    vec2 uvLocal=(campusGroundXZ-localGroundBounds.xy)/(localGroundBounds.zw-localGroundBounds.xy);
    float mask=texture2D(localGroundMask,vec2(uvLocal.x,1.-uvLocal.y)).r;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.36,.32),mask*.10);
    diffuseColor.rgb*=mix(1.,.78,terrainWetness);roughnessFactor*=mix(1.,.81,terrainWetness);`);
 };
 mat.needsUpdate=true;
}
const dampMaterials=new Set();
function makeRainSensitive(mat,amount){
 const old=mat.onBeforeCompile,cache=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>cache+'/rain-'+amount;
 mat.onBeforeCompile=shader=>{
  old.call(mat,shader);
  shader.uniforms.terrainWetness=terrainWetness;
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float terrainWetness;');
  const stage=shader.fragmentShader.includes(surfaceAfterRoughness)?surfaceAfterRoughness:surfaceRoughnessStage;
  shader.fragmentShader=shader.fragmentShader.replace(stage,`${stage}
  float dampW=terrainWetness*${amount.toFixed(3)};
  diffuseColor.rgb*=mix(1.,.61,dampW);roughnessFactor*=mix(1.,.44,dampW);
  `);
  if(amount>.65)shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
  metalnessFactor+=terrainWetness*.19;
  `);
 };
 mat.needsUpdate=true;dampMaterials.add(mat);
}
function prepareSurfaceMixing(){
 applyTerrainLayers(M.grass);
 applyTerrainLayers(M.city,true);
 for(const [mat,w] of [[M.asphalt,.92],[M.paver,.68],[M.plaza,.72],[M.tread,.61],[M.lightAsphalt,.79],[M.curb,.36],[M.ivory,.27],[M.brick,.22]])makeRainSensitive(mat,w);
}
