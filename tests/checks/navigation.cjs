const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const file = process.argv[2];
if (!file) throw new Error('Usage: node test.cjs <campus.html>');
const html = fs.readFileSync(file, 'utf8');
const noop = () => {};
class Surface {
  constructor() {
    this.listeners = new Map();
    this.attrs = {};
    this.children = [];
    this.style = {};
    this.dataset = {};
    this.value = '';
    this.width = 420;
    this.height = 358;
    this.tags = new Set();
    this.classList = {
      contains: k => this.tags.has(k),
      add: k => this.tags.add(k),
      remove: k => this.tags.delete(k),
      toggle: (k, yes = !this.tags.has(k)) => {
        if (yes) this.tags.add(k); else this.tags.delete(k);
        return yes;
      }
    };
  }
  get childElementCount() { return this.children.length; }
  append(...items) { this.children.push(...items); }
  appendChild(item) { this.append(item); }
  replaceChildren(...items) { this.children = items; }
  setAttribute(k, v) { this.attrs[k] = String(v); }
  querySelectorAll() { return this.buttons || []; }
  closest() { return null; }
  getBoundingClientRect() { return {left:21,top:42,width:210,height:179}; }
  setPointerCapture() {}
  releasePointerCapture() {}
  addEventListener(k, f) { if (!this.listeners.has(k)) this.listeners.set(k, []); this.listeners.get(k).push(f); }
  dispatch(type, details = {}) {
    const event = {type,target:this,preventDefault(){this.defaultPrevented = true;},stopPropagation(){this.stopped = true;},...details};
    for (const fn of this.listeners.get(type) || []) fn(event);
    return event;
  }
  getContext() {
    if (this.context) return this.context;
    let matrix = [1,0,0,1,0,0];
    const stack = [];
    const ctx = {
      arcs: [],
      save(){stack.push(matrix.slice());},
      restore(){matrix = stack.pop();},
      translate(x, y){const [a,b,c,d,e,f] = matrix; matrix=[a,b,c,d,e+x*a+y*c,f+x*b+y*d];},
      rotate(t){const [a,b,c,d,e,f]=matrix,co=Math.cos(t),si=Math.sin(t);matrix=[a*co+c*si,b*co+d*si,-a*si+c*co,-b*si+d*co,e,f];},
      arc(x,y,r){const [a,b,c,d,e,f]=matrix;this.arcs.push([a*x+c*y+e,b*x+d*y+f,r]);},
      createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
      getImageData:(_x,_y,w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
      createLinearGradient:()=>({addColorStop:noop}),
      createRadialGradient:()=>({addColorStop:noop}),
      measureText:()=>({width:100}),
    };
    this.context = new Proxy(ctx,{get:(obj,k)=>k in obj?obj[k]:noop});
    return this.context;
  }
}
const document = new Surface(), window = new Surface(), elements = new Map();
document.documentElement = new Surface();
document.body = new Surface();
document.createElement = () => new Surface();
document.createTextNode = text => text;
document.getElementById = (id) => { if(!elements.has(id)) elements.set(id,new Surface()); return elements.get(id); };
document.querySelector = () => null;
const presets=[...html.matchAll(/<button data-camera="([^"]+)"/g)].map(m=>Object.assign(new Surface(),{dataset:{camera:m[1]}}));
document.querySelectorAll = selector => selector === '#views-dialog [data-camera]' ? presets : [];
const pad = document.getElementById('touch-controls');
pad.buttons = [...html.matchAll(/<button data-key="([^"]+)"/g)].map(m=>Object.assign(new Surface(),{dataset:{key:m[1]}}));
const context = vm.createContext({document,window,self:{},console,assert,performance,Element:Surface,Intl,
 innerWidth:1280,innerHeight:768,addEventListener:noop,URLSearchParams,
 matchMedia:()=>({matches:false}),requestAnimationFrame:noop,setTimeout:noop,clearTimeout:noop,
 navigator:{deviceMemory:8},location:{search:''}});
const run = src => vm.runInContext(src,context,{timeout:60000});
const scripts = [...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)];
for (const [i, m] of scripts.entries()) {
  new vm.Script(m[1],{filename:'inline-'+i}).runInContext(context,{timeout:15000});
  if (i===0) run(`THREE.WebGLRenderer=class {
   constructor(){this.domElement=document.createElement('canvas');this.shadowMap={};this.capabilities={getMaxAnisotropy:()=>16};}
  };`);
}
module.exports = {run, context};
if (require.main === module) {
const angleCases = [-2.7,-Math.PI/2,0,.55,Math.PI/2,2.95];
context.angleCases = angleCases;
run(`
 controlsEnabled=true;
 assert.ok(Math.abs(mp(100,0)[0]-mp(0,0)[0]-(mp(0,100)[1]-mp(0,0)[1]))<1e-9);
 const central=locations.get('839812059');
 selectId=central.id;
 for(const up of [false,true]){
  for(const angle of angleCases){
   mode='fly';headingUp=up;
   camera.position.set(central.point[0]+45,29,central.point[1]+10);
   camera.rotation.set(.2,angle,0,'YXZ');
   mc.arcs.length=0;updateMap();
   // Use the canvas transform observed while drawing the 6.5px landmark marker.
   const shown=mc.arcs.find(a=>a[2]===6.5);assert.ok(shown);
   assert.ok(shown[0]>=0&&shown[0]<mw&&shown[1]>=0&&shown[1]<mh);
   camera.position.x+=15;camera.rotation.y+=.3;
   const rect=navMap.getBoundingClientRect();
   navMap.dispatch('click',{clientX:rect.left+shown[0]*rect.width/mw,clientY:rect.top+shown[1]*rect.height/mh});
   assert.ok(Math.hypot(flySpot.x-central.point[0],flySpot.z-central.point[1])<1e-8);
  }
 }
 headingUp=false;mode='walk';selectId=null;updateMap();
 const waterBounds=boxOf(DATA.water);
 let lakePt;
 for(let x=waterBounds[0]+1;!lakePt&&x<waterBounds[2];x+=1)for(let z=waterBounds[1]+1;z<waterBounds[3];z+=1){
  if(ringContains(x,z,DATA.water)){lakePt=[x,z];break;}
 }
 const lakePx=mp(...lakePt);
 assert.ok(blocked(...lakePt));
 const origin=flySpot.clone();
 navMap.dispatch('click',{clientX:21+lakePx[0]/2,clientY:42+lakePx[1]/2});
 assert.ok(flySpot.equals(origin));assert.ok($('toast').textContent.includes('无法步行'));
 const go=url=>applyLaunchLocation(new URLSearchParams(url));
 mode='orbit';selectId=null;assert.equal(go('view=walk'),true);assert.equal(mode,'walk');
 assert.equal(go('view=fly&spot=839812059'),true);assert.equal(mode,'fly');assert.equal(selectId,'839812059');
 const current=flySpot.clone();assert.equal(go('camera=unknown&view=constructor&time=__proto__'),false);
 assert.ok(current.equals(flySpot));assert.equal(selectId,'839812059');assert.equal(mode,'fly');
 assert.equal(go('camera=gate'),true);assert.equal(mode,'walk');
 modeControl('fly');
 const upButton=$('touch-controls').buttons.find(b=>b.dataset.key==='Space');
 const downButton=$('touch-controls').buttons.find(b=>b.dataset.key==='KeyC');
 upButton.dispatch('pointerdown',{pointerId:11});assert.ok(movementKey('Space'));
 const before=flySpot.y;updateCamera(.06);assert.ok(flySpot.y>before);
 window.dispatch('keydown',{code:'Space'});upButton.dispatch('lostpointercapture',{pointerId:11});
 assert.ok(movementKey('Space'));window.dispatch('keyup',{code:'Space'});assert.ok(!movementKey('Space'));
 downButton.dispatch('pointerdown',{pointerId:12});downButton.dispatch('pointerdown',{pointerId:13});
 downButton.dispatch('pointerup',{pointerId:12});assert.ok(movementKey('KeyC'));
 const high=flySpot.y;for(let i=0;i<8;i++)updateCamera(.06);assert.ok(flySpot.y<high);
 window.dispatch('keydown',{code:'KeyW'});document.hidden=true;document.dispatch('visibilitychange');
 assert.ok(!movementKey('KeyW')&&!movementKey('KeyC'));assert.equal(moveVelocity.lengthSq(),0);document.hidden=false;
 const nativeSpace=window.dispatch('keydown',{code:'Space',target:{closest:q=>q==='button,a[href]'}});
 assert.ok(!nativeSpace.defaultPrevented&&!movementKey('Space'));
 const modified=window.dispatch('keydown',{code:'KeyW',ctrlKey:true});
 assert.ok(!modified.defaultPrevented&&!movementKey('KeyW'));
 cinemaTour.active=true;cinemaTour.u=.35;cinemaTour.paused=true;
 const startU=cinemaTour.u;
 const slider=$('cinema-track-wrap');
 let evt=slider.dispatch('keydown',{key:'ArrowRight'});
 assert.ok(evt.defaultPrevented&&evt.stopped);assert.ok(Math.abs(cinemaTour.u-startU-5/cinemaTour.duration)<1e-9);
 slider.dispatch('keydown',{key:'End'});assert.equal(cinemaTour.u,1);
 slider.dispatch('keydown',{key:'Home'});assert.equal(cinemaTour.u,0);
 const pauseBefore=cinemaTour.paused;
 window.dispatch('keydown',{code:'Space',repeat:true});assert.equal(cinemaTour.paused,pauseBefore);cinemaTour.active=false;
 assert.equal(computeWalkRoute([0,0],[0,0]).minutes,0);
 const fake={access:[0],nodes:[{point:lakePt}]};
 assert.equal(snapNavEndpoint(lakePt,fake),null);
`);
console.log('Passed 12 drawn-landmark pick round trips, metric scale, blocked-water click, launch links, multitouch, flight altitude, input lifecycle, cinema keyboard and unreachable endpoints.');
run(`
 // Navigation only needs footprint collision data from the building pass.
 for(const b of DATA.buildings){
  b.bb=boxOf(b.polygon[0]);
  if(b.profile!=='stand'&&b.id!=='1214956494')obstacles.push(b);
 }
 const from=getWalkSpawn(locations.get('south'));
 const to=getWalkSpawn(locations.get('839812059'));
 const route=computeWalkRoute(from,to);
 assert.ok(route&&route.distance>100);
 assert.ok(navDistance(from,route.points[0])<.021);
 assert.ok(navDistance(to,route.points.at(-1))<.021);
 const westRoute=computeWalkRoute(from,getWalkSpawn(locations.get('1047352414')));
 assert.ok(westRoute&&westRoute.heights.some(h=>h>5));
 console.log('Route sampling with model footprints',JSON.stringify({southLibraryMetres:Math.round(route.distance),southWestMetres:Math.round(westRoute.distance),nodes:navGraph.nodes.length}));
`);
if(run("typeof bridgeSurface==='function'")){
 run(`
  let groundEdges=0;
  for(const [i,a] of navGraph.nodes.entries()){
   if(a.height!==0)continue;
   for(const [j] of a.edges){
    const b=navGraph.nodes[j];if(j>=i||b.height!==0)continue;
    assert.ok(navConnectorClear(a.point,b.point),'Ground edge blocked: '+i+' -> '+j);groundEdges++;
   }
  }
  function walkSegment(x1,z1){
   const x0=flySpot.x,z0=flySpot.z,n=Math.ceil(Math.hypot(x1-x0,z1-z0)/.12);
   for(let i=1;i<=n;i++){
    stepWalker(lerp(x0,x1,i/n),lerp(z0,z1,i/n));
    assert.ok(Math.hypot(flySpot.x-lerp(x0,x1,i/n),flySpot.z-lerp(z0,z1,i/n))<1e-8);
   }
  }
  for(const bridgeZ of campusFootbridges){
   const s=bridgeShape,w=s.west-s.stairWidth/2,e=s.east+s.stairWidth/2,ground=exteriorGrade(w,bridgeZ+23);
   placeWalker(w,bridgeZ+23);
   walkSegment(w,bridgeZ);assert.ok(walkFloorHeight>5);
   walkSegment((w+e)/2,bridgeZ);assert.equal(walkFloorHeight,s.deckY+s.deckThickness/2);
   const deck=flySpot.clone();stepWalker(flySpot.x,bridgeZ+4);assert.ok(flySpot.equals(deck));
   walkSegment(e,bridgeZ);walkSegment(e,bridgeZ+23);assert.equal(walkFloorHeight,ground);
   placeWalker((w+e)/2,bridgeZ+6);walkSegment((w+e)/2,bridgeZ-6);assert.equal(walkFloorHeight,ground);
  }
  console.log('Checked all '+groundEdges+' ground edges and ascended, crossed and descended both footbridges; ground-level passage verified under each deck.');
 `);
}
}
