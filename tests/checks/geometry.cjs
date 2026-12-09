'use strict';
const {createSceneTestEnvironment}=require('./scene-env.cjs');
const {ctx,run:exec}=createSceneTestEnvironment(process.argv[2]);
Object.assign(ctx,{fetch,DecompressionStream});
ctx.window.DecompressionStream=DecompressionStream;
ctx.Image=class{set src(url){queueMicrotask(()=>this.onload());}};
(async()=>{
 await exec('loadCampusAssets()');
 exec('upgradeSurfaces();prepareSurfaceMixing();buildWorld();');
 const info=exec(`(()=>{
  const geometries=new Set(),matrices=[],ids=new Set(modelMeshes.map(o=>o.userData.place));
  world.traverse(o=>{if(o.geometry)geometries.add(o.geometry);if(o.isInstancedMesh)matrices.push(o.instanceMatrix);});
  for(const g of geometries){
   for(const attr of Object.values(g.attributes))if(!attr.array.every(Number.isFinite))throw Error('Invalid '+g.uuid);
   if(g.index&&!g.index.array.every(k=>k<g.attributes.position.count))throw Error('Invalid index '+g.uuid);
  }
  for(const m of matrices)if(!m.array.every(Number.isFinite))throw Error('Invalid instance transform');
  return {campusBuildings:campusBuildings.length,locations:locations.size,geometryBuffers:geometries.size,instanceMeshes:matrices.length,allInstanceSlots:matrices.reduce((n,m)=>n+m.count,0),unpickable:campusBuildings.filter(b=>!ids.has(b.id)).map(b=>[b.id,b.name]),worldObjects:world.children.length,plants:!!botanicalTemplates.trees,terrain:!!surveyedTerrain};
 })()`);
 console.log(JSON.stringify(info));
})().catch(err=>{console.error(err);process.exitCode=1;});
