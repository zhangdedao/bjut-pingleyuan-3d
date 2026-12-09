const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(process.argv[2], 'utf8');
const data = JSON.parse(html.match(/<script>const DATA=(.*);<\/script>/)[1]);
const input = data.buildings.filter(b => b.profile === 'arena');
assert.equal(input.length, 2);
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)];
scripts.forEach(s => new vm.Script(s[1]));
const context = vm.createContext({input, assert, console});
vm.runInContext(scripts[0][1], context);
function declaration(first, last) {
 const p = html.indexOf('function ' + first + '(');
 assert.ok(p >= 0);
 const end = html.indexOf('function ' + last + '(', p);
 assert.ok(end > p);
 return html.slice(p, end);
}
const definitions = declaration('arenaRoofSection','library') + declaration('metalShell','stairRails') + declaration('mesh','plate');
vm.runInContext(`
const T=THREE, world=new T.Group(),TAU=2*Math.PI;
const reflective=[],modelMeshes=[],M={},M_EXTRA={};
const noop=()=>{};
const glazedPanel=noop,prism=noop,ellipse=noop,sign=noop,stepPlaza=noop,stairRails=noop,arenaGalleries=noop,rod=noop;
const beam=(_m,p,q,w,h)=>assert.ok([...p,...q,w,h].every(Number.isFinite));
const b=(_m,x,y,z,w,h,d)=>{assert.ok([x,y,z,w,h,d].every(Number.isFinite));assert.ok(w>0&&h>0&&d>0);};
const lerp=(a,b,t)=>a+(b-a)*t;
const boxOf=p=>[Math.min(...p.map(k=>k[0])),Math.min(...p.map(k=>k[1])),Math.max(...p.map(k=>k[0])),Math.max(...p.map(k=>k[1]))];
` + definitions, context);
vm.runInContext(`
const near=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,a+' vs '+b);
for(const o of input){
 arena(o);
 const roof=modelMeshes[modelMeshes.length-1],wall=modelMeshes[modelMeshes.length-2];
 assert.equal(roof.userData.place,o.id);
 const section=arenaRoofSection(o),geom=roof.geometry,p=geom.attributes.position,uv=geom.attributes.uv;
 const main=o.id==='438877647',segments=main?192:120;
 const x=[],z=[],ys=[];
 for(let i=0;i<p.count;i++){
  x.push(uv.getX(i));z.push(uv.getY(i));ys.push(p.getY(i));
  near(p.getY(i),section.height(Math.hypot(x[i],z[i])));
 }
 near(Math.max(...x)-Math.min(...x),main?141:62.272);
 near(Math.max(...z)-Math.min(...z),main?105:46.52);
 near(Math.max(...ys),main?27.1:15.5);
 assert.ok(Math.max(...ys.slice(-segments))-Math.min(...ys.slice(-segments))>2);
 for(let i=0;i<geom.index.count;i+=3){
  const [a,b,c]=[0,1,2].map(k=>new T.Vector3().fromBufferAttribute(p,geom.index.getX(i+k)));
  assert.ok(b.sub(a).cross(c.sub(a)).y>.00001,'degenerate/downward facing roof');
 }
 if(main){
  for(let i=0;i<segments;i++){
   const k=1+21*segments+i;
   near(Math.hypot(x[k],z[k]),46.5);near(p.getY(0)-p.getY(k),9.3);
  }
 }
 const wp=wall.geometry.attributes.position;
 for(let k=1;k<wp.count;k+=2){
  assert.ok(wp.getY(k)>wp.getY(k-1));
  near(wp.getY(k)+.13,section.height(Math.hypot(wp.getX(k)-p.getX(0),wp.getZ(k)-p.getZ(0))));
 }
 const shader={...T.ShaderLib.standard};
 roof.material.onBeforeCompile(shader);
 assert.ok(shader.fragmentShader.includes(main?'smoothstep(.035,.048,sector)':'float skylight=0.'));
 assert.ok(shader.vertexShader.includes('roofOffset=uv;'));
 console.log(o.name, 'vertices',p.count,'triangles',geom.index.count/3,'outer eaves',Math.min(...ys.slice(-segments)).toFixed(2),Math.max(...ys.slice(-segments)).toFixed(2));
}
`, context);
