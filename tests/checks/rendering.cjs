'use strict';
const assert=require('node:assert/strict');
const {createSceneTestEnvironment}=require('./scene-env.cjs');
const {run,ctx,document,errors,warnings,pending,kv,els,scripts}=createSceneTestEnvironment(process.argv[2]);
async function test(){
 assert.equal(run("initialQuality('garbage')"),'high');
 assert.equal(run("navigator.deviceMemory=4;initialQuality(null)"),'basic');
 assert.equal(run("initialQuality('ultra')"),'ultra');
 assert.equal(run("localStorage.setItem('bjut-quality','high');initialQuality(null)"),'high');
 kv.clear();
 assert.equal(run("navigator.deviceMemory=8;renderer.hdr=false;initialQuality(null)"),'basic');
 run("renderer.hdr=true;setQuality('high');renderCampus();");
 assert.equal(run("renderer.w*renderer.h"),3686400);
 assert.equal(run("sunlight.shadow.mapSize.x"),2048);
 assert.equal(run("finishUniforms.logDepthRange.value"),Math.log2(6901));
 assert.equal(run("finishTarget.width"),2560);
 assert.equal(run("setQuality('basic');finishTarget===null&&finishUniforms.picture.value===null&&!renderer.shadowMap.enabled"),true);
 assert.ok(run("renderer.w*renderer.h")<=1555200);
 assert.equal(run("renderer.hist=[];renderCampus();renderer.hist.length"),1);
 assert.equal(run(`[.15,1,23.9,650,1200,6000].every(m=>{
  const ray=new T.Vector4(.48,-.41,1,1).applyMatrix4(camera.projectionMatrixInverse);
  const depth=Math.log2(1+m)/Math.log2(camera.far+1);
  const point=new T.Vector3(ray.x,ray.y,ray.z).divideScalar(-ray.z).multiplyScalar(2**(depth*Math.log2(camera.far+1))-1);
  const projection=point.clone().applyMatrix4(camera.projectionMatrix);
  return Math.abs(projection.x-.48)<1e-9&&Math.abs(projection.y+.41)<1e-9&&Math.abs(point.z+m)<1e-8;
 })`),true);
 assert.match(run('finishPass.fragmentShader'),/exp2\(z\*logDepthRange\)-1\./);
 assert.equal(run(`(()=>{
  setQuality('high');const actual=T.PMREMGenerator;
  try{T.PMREMGenerator=class{constructor(){throw new Error('injected PMREM failure');}};environment('day');}
  finally{T.PMREMGenerator=actual;}
  const render=renderer.render;let count=0;
  try{
   renderer.render=function(...args){if(!count++)throw new Error('injected HDR draw failure');render.apply(this,args);};
   return drawCampus()&&qualityLevel==='basic'&&count===2&&renderer.target===null;
  }finally{renderer.render=render;}
 })()`),true);
 assert.doesNotThrow(()=>run("surveyedTerrain=new T.Texture();applyTerrainLayers(M.grass);surveyedTerrain=null;"));
 assert.ok(!Object.hasOwn(document,'fonts'));
 pending.clear();ctx.navigator.deviceMemory=2;
 await run('init()');
 assert.equal(document.body.dataset.ready,'true','offline fallback failed: '+errors.join(' '));
 assert.ok(warnings.some(s=>s.includes('地表遮罩')));
 assert.equal(run('qualityLevel'),'basic');
 assert.equal(pending.size,1);
 assert.ok(run(`(()=>{
  const target=[];
  world.traverse(o=>{const m=o.material;if(m?.isShaderMaterial&&m.vertexShader.includes('logdepthbuf_pars_vertex'))target.push(m);});
  const bridge=bridgeLightingPools();target.push(bridge.material);
  return target.length>=4&&target.every(m=>[m.fragmentShader,m.vertexShader].every((s,i)=>{
   const chunks=[...s.matchAll(/#include <([^>]+)>/g)].map(x=>x[1]);
   return chunks.every(k=>typeof T.ShaderChunk[k]==='string')&&chunks.includes(i?'logdepthbuf_vertex':'logdepthbuf_fragment');
  }));
 })()`));
 const canvas=run('renderer.domElement');let prevented=false;
 canvas.fire('webglcontextlost',{preventDefault(){prevented=true;}});
 assert.ok(prevented);assert.equal(pending.size,0);
 assert.match(els.get('loading').children[1].href,/time=night&spot=south&quality=basic/);
 assert.equal(els.get('loading').hidden,false);
 document.hidden=true;
 canvas.fire('webglcontextrestored');
 assert.equal(pending.size,0);
 assert.equal(els.get('loading').hidden,true);
 document.hidden=false;document.fire('visibilitychange');document.fire('visibilitychange');
 assert.equal(pending.size,1);
 document.hidden=true;document.fire('visibilitychange');assert.equal(pending.size,0);
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({scripts:scripts.length,fullWorldReady:true,allImagesFailed:true,fontsApiMissing:true,contextRestore:true,hdrRetry:true,pmremFallback:true,frameLoopUnique:true,shadowHigh:2048,high4KPixels:3686400,depthSamples:6,customDepthShaders:4,worldObjects:run('world.children.length')}));
}
test().catch(e=>{console.error(e);process.exitCode=1;});
