/* Detail meshes from CC0 botanical models. Far canopies use the lightweight campus foliage. */
const botanicalTemplates={},botanicalCells=new Map(),groundCoverCells=new Map();
let botanicalTreeCount=0,botanicalGrass=0;
async function openBotanicalGeometry(item){
 const buf=await (await fetch(item.geo)).body.pipeThrough(new DecompressionStream('gzip')).getReader();
 const shards=[];let total=0;
 for(;;){
  const {done,value}=await buf.read();if(done)break;total+=value.byteLength;shards.push(value);
 }
 const raw=new Uint8Array(total);let cursor=0;
 for(const p of shards){raw.set(p,cursor);cursor+=p.byteLength;}
 const bytes=new DataView(raw.buffer),count=item.size;
 const p=new Float32Array(count*3),normals=new Float32Array(count*3),uv=new Float32Array(count*2);
 const StartUV=count*6,StartN=count*10,StartIndex=count*13;
 const faces=item.bits===2?new Uint16Array(item.index):new Uint32Array(item.index);
 for(let i=0;i<count;i++){
  const u=i*3,v=i*2;
  for(let a=0;a<3;a++){
   p[u+a]=item.origin[a]+bytes.getUint16((u+a)*2,true)/65535*item.deltap[a];
   normals[u+a]=bytes.getInt8(StartN+u+a)/127;
  }
  for(let a=0;a<2;a++)uv[v+a]=item.uv0[a]+bytes.getUint16(StartUV+(v+a)*2,true)/65535*item.uvSize[a];
 }
 for(let i=0;i<faces.length;i++)faces[i]=item.bits===2?bytes.getUint16(StartIndex+i*2,true):bytes.getUint32(StartIndex+i*4,true);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(p,3));
 geo.setAttribute('normal',new T.BufferAttribute(normals,3));
 geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 geo.setIndex(new T.BufferAttribute(faces,1));geo.computeBoundingSphere();
 return geo;
}
const botTextureCache=new Map();
function botanicalTexture(kind){
 if(botTextureCache.has(kind))return botTextureCache.get(kind);
 const size=32,bytes=new Uint8Array(size*size*4);
 const wood=kind==='bark'||kind==='branches',grass=kind==='grass';
 const base=wood?[117,98,75]:grass?[123,153,68]:[107,147,72];
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const i=(y*size+x)*4;
  const grain=((Math.imul(x+1,73)^Math.imul(y+1,43)^Math.imul(x*y+7,13))&31)-15;
  const stripe=wood?Math.sin((x*6+.55*Math.sin(y*Math.PI/8))*Math.PI/16)*10:Math.cos((x-y)*Math.PI/8)*5;
  for(let k=0;k<3;k++)bytes[i+k]=base[k]+grain*.55+stripe;
  bytes[i+3]=255;
 }
 const tex=new T.DataTexture(bytes,size,size);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;
 botTextureCache.set(kind,tex);return tex;
}
async function buildBotanicalParts(items){
 return Promise.all(items.map(async q=>{
  const geometry=await openBotanicalGeometry(q),texture=botanicalTexture(q.name);
  texture.flipY=false;texture.needsUpdate=true;
  const leaves=q.name==='leaves'||q.name==='grass',crop=q.name==='grass';
  const mat=new T.MeshStandardMaterial({color:leaves?'#e4ebe0':'#cec5b6',map:texture,roughness:.88,envMapIntensity:leaves?.56:.72,side:leaves?T.DoubleSide:T.FrontSide});
  if(leaves){
   mat.customProgramCacheKey=()=>crop?'botanical-ground-cover':'botanical-leaf';
   mat.onBeforeCompile=s=>{
    s.uniforms.breeze=foliageWind;s.uniforms.brightDir=skyUniforms.sunDir;
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float breeze;')
     .replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 rooted=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
      float duration=sin(breeze*1.93+rooted.x*.165+rooted.z*.113+position.y*4.0);
      transformed.x+=duration*${crop?'.042':'.0090'}*position.y;
      transformed.z+=duration*${crop?'.019':'.0040'}*position.y;
     `);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 brightDir;')
     .replace('#include <opaque_fragment>',`vec3 wl=normalize((vec4(geometryNormal,0.)*viewMatrix).xyz);
      outgoingLight+=diffuseColor.rgb*pow(max(0.,dot(-wl,brightDir)),2.)*.36;
      #include <opaque_fragment>`);
   };
  }
  if(q.name==='leaves')registerSeasonCanopy(mat,'park');
  if(q.name==='grass')summerHerbs.add(mat);
  return {geometry,mat};
 }));
}
async function prepareBotanicalMeshes(){
 if(!('DecompressionStream' in window))return;
 try{
  const trees=await Promise.all(['island_tree_02','tree_small_02'].map(key=>buildBotanicalParts(PLANT_MODELS[key])));
  const flora=await Promise.all(PLANT_MODELS.grass_medium_02.map(buildBotanicalParts));
  botanicalTemplates.trees=trees;botanicalTemplates.flora=flora;
 }catch(error){console.warn('Botanical models fell back to campus foliage',error);}
}
function botanicalCell(x,z,tiles,unit){
 const a=Math.floor(x/unit),b=Math.floor(z/unit),id=a+':'+b;
 if(!tiles.has(id))tiles.set(id,{x:(a+.5)*unit,z:(b+.5)*unit,models:[],active:false,raw:[]});
 return tiles.get(id);
}
function detailedTree(x,z,height,radius,kind,variation,sat){
 if(!botanicalTemplates.trees||kind==='ginkgo'||kind==='conifer'||botanicalTreeCount>=162)return null;
 const spots=[[-203,325,96],[-207,107,93],[251,102,81],[140,348,100],[311,168,78],[-230,-133,88]];
 if(!spots.some(([a,d,r])=>Math.hypot(x-a,z-d)<r))return null;
 if(variation>.66)return null;
 botanicalTreeCount++;
 const cell=botanicalCell(x,z,botanicalCells,55);
 const tree=variation>.34?1:0,angle=rnd()*TAU;
 const spread=radius/height,ratio=clamp(spread/(tree?.42:.52),.76,1.42);
 foliagePlacement.position.set(x,.034,z);
 foliagePlacement.scale.set(height*ratio,height,height*ratio);
 foliagePlacement.rotation.set(0,angle,0);foliagePlacement.updateMatrix();
 const matrix=foliagePlacement.matrix.clone();
 foliagePlacement.position.set(x,height*.313,z);
 const stem=height*.017+.07;
 foliagePlacement.scale.set(stem,height*.626,stem);
 foliagePlacement.updateMatrix();
 cell.raw.push({type:tree,matrix,tint:sat,stem:foliagePlacement.matrix.clone()});
 return cell;
}
function growGroundCover(){
 if(!botanicalTemplates.flora)return;
 const patches=[
  [-201,341,46,46],[-208,144,53,48],[233,129,68,53],[305,173,48,56],
  [-244,-97,106,19],[68,-95,83,18],[-331,-215,35,48],[158,344,78,44]
 ];
 for(const [x,z,w,h] of patches)for(let i=0;i<320;i++){
  const a=x+(rnd()-.5)*w*2,d=z+(rnd()-.5)*h*2;
  if(nearHard(a,d,.36)||reservedPlantClearance(a,d))continue;
  if(DATA.plazas.some(p=>p.kind!=='grass'&&inPoly(a,d,p.poly)))continue;
  const v=rnd(),size=.75+v*1.48,row=botanicalCell(a,d,groundCoverCells,44);
  foliagePlacement.position.set(a,.014,d);
  foliagePlacement.scale.set(size,size*(.90+rnd()*.30),size);foliagePlacement.rotation.set(0,rnd()*TAU,0);foliagePlacement.updateMatrix();
  row.raw.push({type:Math.floor(rnd()*3),matrix:foliagePlacement.matrix.clone(),tint:new T.Color().setRGB(.75+v*.25,.86+v*.14,.77+v*.20)});
  botanicalGrass++;
 }
}
function buildBotanicalTiles(){
 invalidateFoliageView();
 growGroundCover();
 const trunk=new T.CylinderGeometry(.42,1,1,9);
 const tileSet=(cities,templates,isTree)=>{
  for(const t of cities.values()){
   const materialSet=t.raw;
   for(const [key,model] of templates.entries()){
    const group=materialSet.filter(r=>r.type===key);if(!group.length)continue;
    for(const {geometry,mat} of model){
     const o=new T.InstancedMesh(geometry,mat,group.length);
     o.castShadow=isTree;o.receiveShadow=true;
     group.forEach((q,i)=>{o.setMatrixAt(i,q.matrix);o.setColorAt(i,q.tint);});
     o.computeBoundingSphere();o.visible=false;world.add(o);t.models.push(o);
    }
   }
   if(isTree&&materialSet.length){
    const fallback=new T.InstancedMesh(trunk,M.bark,materialSet.length);
    materialSet.forEach((q,i)=>fallback.setMatrixAt(i,q.stem));
    fallback.castShadow=true;fallback.receiveShadow=true;fallback.computeBoundingSphere();
    t.fallback=fallback;world.add(fallback);
   }
   delete t.raw;
  }
 };
 if(botanicalTemplates.trees)tileSet(botanicalCells,botanicalTemplates.trees,true);
 if(botanicalTemplates.flora)tileSet(groundCoverCells,botanicalTemplates.flora,false);
}
function updateBotanicalLevel(position){
 for(const c of botanicalCells.values()){
  const d=Math.hypot(c.x-position.x,c.z-position.z,Math.max(0,position.y-11));
  c.active=(qualityLevel==='ultra'&&d<111)||(qualityLevel==='high'&&d<61);
  for(const o of c.models)o.visible=c.active;
  if(c.fallback)c.fallback.visible=!c.active;
 }
 for(const c of groundCoverCells.values()){
  const active=qualityLevel!=='basic'&&Math.hypot(c.x-position.x,c.z-position.z,position.y)<(qualityLevel==='ultra'?93:66);
  for(const o of c.models)o.visible=active;
 }
}
