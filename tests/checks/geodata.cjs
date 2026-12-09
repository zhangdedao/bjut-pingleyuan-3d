'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');

// node verify-data.cjs [entry.html] [repository root]
const entry = process.argv[2] || path.join(__dirname,'..','BJUT_Pingleyuan_3D_optimized.html');
const project = process.argv[3] || path.dirname(entry);
const html = fs.readFileSync(entry,'utf8');
const DATA = JSON.parse(html.match(/<script>const DATA=(.*);<\/script>/)[1]);
const buildings = DATA.buildings.filter(b=>b.zone!=='city');
const pick = (a,b) => {
  const start=html.indexOf(a),end=html.indexOf(b,start);
  assert.ok(start!==-1 && end>start,a);
  return html.slice(start,end);
};
const ctx = vm.createContext({DATA,campusBuildings:buildings});
vm.runInContext(pick('function campusFootprints(){','function downloadSceneFile('),ctx);
vm.runInContext(pick('function buildingMeta(o){','function choose('),ctx);
const footprint = () => JSON.parse(vm.runInContext('JSON.stringify(campusFootprints())',ctx));
const asBuilt = footprint();
assert.equal(asBuilt.type,'FeatureCollection');
assert.equal(new Set(asBuilt.features.map(b=>b.id)).size,buildings.length);
assert.equal(asBuilt.features.length,buildings.length);
assert.equal(buildings.length,87);
const area = ring => ring.slice(0,-1).reduce((sum,p,i)=>{
  const q=ring[i+1],o=ring[0];
  return sum+(p[0]-o[0])*(q[1]-o[1])-(q[0]-o[0])*(p[1]-o[1]);
},0);
for(const feature of asBuilt.features){
  assert.equal(feature.geometry.type,'Polygon');
  for(const [i,r] of feature.geometry.coordinates.entries()){
    assert.ok(r.length>=4);
    assert.deepEqual(r.at(-1),r[0]);
    assert.ok((i===0?1:-1)*area(r)>0);
    assert.ok(r.every(([lon,lat])=>lon>116.45&&lon<116.5&&lat>39.85&&lat<39.90));
  }
  assert.ok(['documented','estimate'].includes(feature.properties.height_kind));
}
function attributes(tag){
  return Object.fromEntries(Array.from(tag.matchAll(/([\w:]+)="([^"]*)"/g),m=>[m[1],m[2]]));
}
const summaries=[];
for(const name of ['osm_api_export','osm_api_export_wide']){
  const xml=fs.readFileSync(path.join(project,'tests','fixtures','osm',name+'.xml'),'utf8');
  const nodes=new Map(Array.from(xml.matchAll(/<node\s[^>]+>/g),m=>{
    const a=attributes(m[0]);return [a.id,[Number(a.lon),Number(a.lat)]];
  }));
  const ways=new Map(Array.from(xml.matchAll(/<way\s([^>]+)>([\s\S]*?)<\/way>/g),m=>{
    const refs=Array.from(m[2].matchAll(/<nd ref="([^"]+)"/g),nd=>nodes.get(nd[1]));
    assert.ok(refs.every(Boolean));
    return [attributes(m[1]).id,{refs,levels:Number(m[2].match(/k="building:levels" v="(\d+)"/)?.[1]||0)}];
  }));
  let checked=0,vertices=0,maxResidual=0;
  for(const f of asBuilt.features.filter(f=>f.properties.osm_way)){
    const w=ways.get(f.id);
    assert.ok(w,f.id);
    assert.equal(w.levels,f.properties.osm_levels||0);
    for(const [lon,lat] of f.geometry.coordinates[0].slice(0,-1)){
      const deviation=Math.min(...w.refs.map(([x,y])=>Math.hypot((x-lon)*85400,(y-lat)*111034)));
      assert.ok(deviation<.009,'OSM coordinate mismatch '+f.id+' '+deviation);
      maxResidual=Math.max(maxResidual,deviation);vertices++;
    }
    checked++;
  }
  summaries.push({name,matchedWays:checked,matchedVertices:vertices,maxSourceResidualMillimetres:Number((maxResidual*1000).toFixed(2))});
}
// The 3D builders normalize winding at startup. Either representation must yield identical geometry.
for(const b of buildings)b.polygon=b.polygon.map(r=>r.slice().reverse());
assert.deepEqual(footprint(),asBuilt);
assert.equal(asBuilt.features.filter(f=>f.properties.height_kind==='documented').length,6);
assert.match(vm.runInContext("buildingMeta(campusBuildings.find(b=>b.id==='320605372'))",ctx),/62\.5 m.*13 层.*15 层/);
for(const id of ['442376589','442376594']){
  assert.match(vm.runInContext('buildingMeta(campusBuildings.find(b=>b.id==="'+id+'"))',ctx),/7 层.*OSM 标注 9 层/);
}
const result={features:asBuilt.features.length,courtyards:asBuilt.features.reduce((n,f)=>n+f.geometry.coordinates.length-1,0),documented:6,osm:summaries};
console.log(JSON.stringify(result));
