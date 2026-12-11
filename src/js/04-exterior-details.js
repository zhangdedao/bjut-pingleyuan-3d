/* Exterior details modeled from campus photographs and the surveyed layout. */
function metalShell(main){
 const mat=new T.MeshStandardMaterial({color:'#c9cdcb',metalness:.62,roughness:.39,side:T.DoubleSide});
 mat.customProgramCacheKey=()=>main?'arena-shell-main':'arena-shell-practice';
 mat.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 roofOffset;')
   .replace('#include <begin_vertex>','#include <begin_vertex>\nroofOffset=uv;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
  varying vec2 roofOffset;
  float roofJoint(float x, float width){
   float aa=max(fwidth(x),.001);
   return (1.-smoothstep(width,width+aa,abs(fract(x+.5)-.5)))*(1.-smoothstep(.35,1.,aa));
  }`);
  s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  float radius=length(roofOffset);
  float az=atan(roofOffset.y,roofOffset.x+.00001)/6.2831853;
  float rib=roofJoint(az*${main?'342.':'204.'},.022)*smoothstep(2.,6.,radius);
  float seam=roofJoint(radius*.52,.024);
  float sector=fract(az*6.+.25);
  float skylight=${main?'smoothstep(13.,13.3,radius)*(1.-smoothstep(19.2,19.5,radius))*smoothstep(.035,.048,sector)*(1.-smoothstep(.952,.965,sector))':'0.'};
  float outerGlass=${main?'smoothstep(47.4,48.,radius)':'smoothstep(.93,.97,length(roofOffset/vec2(26.6,20.1)))'};
  float panes=max(skylight,outerGlass);
  float bars=max(roofJoint(az*${main?'144.':'88.'},.045),roofJoint(radius*.7,.045));
  vec3 metal=diffuseColor.rgb*(1.-.14*rib-.08*seam);
  vec3 glass=mix(diffuseColor.rgb*vec3(.29,.38,.40),diffuseColor.rgb*.79,bars*.83);
  diffuseColor.rgb=mix(metal,glass,panes);
  roughnessFactor=mix(roughnessFactor,.23+.15*bars,panes);
  `);
 };
 return mat;
}
function stairRails(x,z,w,d,h,a){
 for(const side of [-1,1]){
  const s=w*.44*side;
  const [x0,z0]=local(x,z,a,s,d/2),[x1,z1]=local(x,z,a,s,-d/2);
  for(const k of [.59,1.02])beam(M.chrome,[x0,k,z0],[x1,k+h,z1],.055,.054,false);
  for(let t=0;t<=1.01;t+=.1428){
   const i=lerp(x0,x1,t),j=lerp(z0,z1,t),y=h*t;
   rod(M.steel,i,y+.5,j,.036,1.04,false);
  }
 }
}
function plantBed(cx,cz,rx,rz,kind='flowers'){
 const rimP=ellipse(cx,cz,rx,rz,0,76),inner=ellipse(cx,cz,rx-.22,rz-.22,0,76);
 plate([rimP],.156,M.cream,3);plate([inner],.169,M.darker,4);
 rim(rimP,M.curb,.140,.17,.16);
 const red=new T.Color('#aa6852'),white=new T.Color('#e5d7b1'),green=new T.Color('#7a934a');
 for(let i=0;i<Math.floor(rx*rz*8);i++){
  const a=rnd()*TAU,d=Math.sqrt(rnd()),x=cx+(rx-.21)*d*Math.cos(a),z=cz+(rz-.21)*d*Math.sin(a);
  const k=.23+rnd()*.33,mid=rnd()>.55;
  instance(newFoliage.petals,M.leaf,x,.17+k*.42,z,k,k*.76,k,rnd()*TAU,kind==='green'?green:mid?red:white,false);
 }
}
function grassLitter(){
 const points=[],colors=[],gcolor=new T.Color();
 for(let i=0;i<79;i++){
  const a=rnd()*TAU,d=Math.sqrt(rnd())*.92,x=Math.sin(a)*d,z=Math.cos(a)*d;
  const h=.17+rnd()*.43,w=.013+rnd()*.043,u=Math.cos(a)*w,v=-Math.sin(a)*w,tip=(rnd()-.40)*.26;
  const p=[[x-u,0,z-v],[x+u,0,z+v],[x+u*.36+tip*.29,h*.71,z+v*.36+tip*.29],[x-u*.36+tip*.29,h*.71,z-v*.36+tip*.29],[x+tip,h,z+tip*.63]];
  gcolor.setHSL(.195+rnd()*.070,.37+rnd()*.29,.21+rnd()*.20,T.SRGBColorSpace);
  for(const j of [0,1,2,0,2,3,3,2,4]){
   points.push(...p[j]);
   const f=.58+p[j][1]*.64;colors.push(gcolor.r*f,gcolor.g*f,gcolor.b*f);
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.computeVertexNormals();g.computeBoundingSphere();
 const zones=[[-202,345,48,39],[119,343,72,37],[309,170,54,42],[-211,135,46,37],[-10,-95,100,20],[-196,-100,135,16]];
 const clearPlazas=DATA.plazas.filter(p=>p.kind!=='grass');
 for(const [cx,cz,rx,rz] of zones){
  for(let i=0;i<290;i++){
   const x=cx+(rnd()-.5)*rx*2,z=cz+(rnd()-.5)*rz*2;
   if(nearHard(x,z,.5)||clearPlazas.some(p=>inPoly(x,z,p.poly)))continue;
   const k=Math.pow(rnd(),.6)*1.3;
   instance(g,M.leaf,x,.04,z,k+.18,.44+rnd()*.40,k+.18,rnd()*TAU,null,false);
  }
 }
}
const bollardMat=m('#626a62',{roughness:.52,metalness:.52}), drainMat=m('#434843',{roughness:.77,metalness:.62}),paintWhite=m('#c4c5b7',{roughness:.84});
function bollard(x,z,light=false){
 rod(bollardMat,x,.42,z,.073,.83);
 rod(M.trim,x,.08,z,.117,.13);
 if(light)rod(M.lamp,x,.69,z,.077,.09,false);else rod(M.chrome,x,.68,z,.074,.043,false);
}
function streetFinishes(){
 // Tactile paving, iron service covers and drainage grilles at walking scale.
 for(const r of DATA.roads.filter(r=>r.camp&&r.w>5.5&&r.p.length>1)){
  pointsAlong(r.p,32,(x,z,a)=>{
   const sgn=rnd()>.5?1:-1,dx=Math.sin(a)*sgn,dz=-Math.cos(a)*sgn;
   const x1=x+dx*(r.w*.49),z1=z+dz*(r.w*.49);
   const frontage=obstacles.some(o=>intersectRect(o.bb,x1,z1)&&inPoly(x1,z1,o.polygon));
   if(frontage)return;
   b(M.frame,x1,.14,z1,.54,.018,.27,-a,null,false);
   for(let i=-4;i<=4;i++)b(M.trim,x1+Math.cos(a)*i*.054,.155,z1+Math.sin(a)*i*.054,.014,.016,.24,-a,null,false);
   if(rnd()>.43){
    const [xx,zz]=[x-dx*.34,z-dz*.34];
    rod(drainMat,xx,.133,zz,.30,.029,false);
    for(let i=-3;i<=3;i++)b(M.trim,xx+i*.045,.151,zz,.011,.007,Math.sqrt(.26**2-(i*.047)**2)*1.8,0,null,false);
   }
  });
 }
 for(const [x,z,a,w] of [[-348,-96,0,6.2],[-250,-95,0,6.5],[13,-94,Math.PI/2,6.9],[-126,188,Math.PI/2,6.5],[-208,395,0,6.4]]){
  for(let i=-4;i<=4;i++){
   const [xx,zz]=local(x,z,a,i*w/8,0);
   b(paintWhite,xx,.157,zz,w/14,.007,3.1,a,undefined,false);
  }
 }
}
function avenueLeafLitter(){
 const geo=new T.BufferGeometry();
 const points=[[0,.003,-.49],[.47,.005,-.05],[.40,.085,.42],[.20,.012,.52],[.02,.021,.32],[-.22,.015,.53],[-.43,.074,.35],[-.47,.009,-.02],[0,.031,.07],[.032,.004,-.76]];
 geo.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
 geo.setAttribute('color',new T.Float32BufferAttribute(points.flatMap((_,i)=>i===8?[.73,.74,.60]:i===9?[.54,.46,.26]:[1,1,.89]),3));
 geo.setIndex([8,1,0,8,2,1,8,3,2,8,4,3,8,5,4,8,6,5,8,7,6,8,0,7,9,0,1]);
 geo.computeVertexNormals();
 const palette=['#dac354','#c79a37','#aaa048','#e2bd46','#897447','#c5a647','#c9aa4d'].map(x=>new T.Color(x));
 let randomSeed=2581772;
 const random=()=>{randomSeed=(Math.imul(randomSeed,1664525)+1013904223)>>>0;return randomSeed/4294967296;};
 for(const road of DATA.roads.filter(r=>r.name==='银杏大道'&&r.camp&&!r.bridge)){
  const y=roadSurfaces.get(road);
  pointsAlong(road.p,1.12,(x,z,a)=>{
   const along=[Math.cos(a),Math.sin(a)],cross=[Math.sin(a),-Math.cos(a)];
   for(const side of [-1,1]){
    const density=.35+.57*(Math.sin(x*.19+z*.22)**2);
    const n=5+Math.round(density*21);
    for(let j=0;j<n;j++){
     const width=road.w*.5-.13-Math.pow(random(),2.9)*(j===0?2.6:.91);
     const offset=(random()-.5)*1.06,u=x+offset*along[0]+cross[0]*width*side,d=z+offset*along[1]+cross[1]*width*side;
     const sc=.047+random()*.071;
     const color=palette[Math.floor(random()*palette.length)];
     instance(geo,litterSeasonMat,u,y+.0038+random()*.002,d,sc,sc*(.54+random()*.62),sc,random()*TAU,color,false);
    }
   }
  });
 }
}
function stoneSeatsAround(x,z,rx,rz){
 for(const arc of [[.08,.70],[1.65,2.54],[3.23,4.03],[4.76,5.68]]){
  let last=null;
  for(let i=0;i<=16;i++){
   const a=lerp(arc[0],arc[1],i/16),p=[x+rx*Math.cos(a),.43,z+rz*Math.sin(a)];
   if(last){beam(M.cream,last,p,.50,.41);beam(M.ivory,[last[0],.661,last[2]],[p[0],.661,p[2]],.61,.095);}
   last=p;
  }
 }
}
function campusWaterEdge(){
 const p=DATA.water,[x,z]=avg(p),bb=boxOf(p),rx=(bb[2]-bb[0])*.54,rz=(bb[3]-bb[1])*.54;
 const pebble=new T.IcosahedronGeometry(1,1);
 for(let j=0;j<1190;j++){
  const a=rnd()*TAU,dx=rx+.36+rnd()*1.8,dz=rz+.32+rnd()*1.8;
  const r=.085+rnd()*.17,u=x+Math.cos(a)*dx,w=z+Math.sin(a)*dz;
  if(ringContains(u,w,p))continue;
  const c=new T.Color().setHSL(.10+rnd()*.085,.12+rnd()*.16,.43+rnd()*.23,T.SRGBColorSpace);
  instance(pebble,M.offwhite,u,.20+rnd()*.075,w,r*(1+rnd()*.5),r*.58,r*.78,a,c,false);
 }
 for(const p0 of [-1,1]){
  const x0=x+rx*1.28*p0,z0=z+rz*.78;
  bench(x0,z0,p0*.34);lamp(x0+p0*.7,z0+3.96,p0*.22,3.87);
 }
}
function libraryLandscape(){
 const o=DATA.buildings.find(x=>x.id==='839812059'),[x0,z0,x1,z1]=o.bb,cx=(x0+x1)/2,w=x1-x0;
 // The irregular sunken forecourt is framed by sloped stone walls in the campus reference.
 const front=[[[x0-12,z1+3],[x0+2,z1-1],[x0+15,z1+5],[cx-13,z1+14],[cx-17,z1+34],[x0-10,z1+23]]];
 plate(front,.144,M.plaza,4.2);
 for(const s of [-1,1]){
  const x=cx+s*w*.31;
  beam(M.ivory,[x,1.33,z1+1.5],[x+s*8,.16,z1+21.7],.42,.43);
  beam(M.steel,[x+s*.81,1.97,z1+1.6],[x+s*8.81,.89,z1+21.7],.053,.050,false);
  for(let t=.06;t<1;t+=.14)rod(M.steel,x+s*(.81+8*t),1.61-1.18*t,z1+1.6+20.1*t,.032,.74,false);
  for(let t=0;t<5;t++)bollard(x+s*(t+1)*2.05,z1+24.2,true);
  plantBed(cx+s*31,z1+38,6.1,2.1,'green');
 }
 for(let t=-2;t<=2;t++){
  const x=cx+t*2.35;rod(M.chrome,x,2.7,z1+23,.040,5.40,false);
 }
}
function dressCampus(){
 streetFinishes();grassLitter();campusWaterEdge();libraryLandscape();avenueLeafLitter();
 const arena=DATA.buildings.find(x=>x.id==='438877647');
 const [loX,,hiX,hiZ]=arena.bb,mid=(loX+hiX)/2;
 for(const [a,c,w,l] of [[loX-9,hiZ-12,9,5],[mid-24,hiZ+12,9,3.5],[mid+17,hiZ+13,7.7,3.4],[hiX-3,hiZ+4,8.4,3.5]]){
  plantBed(a,c,w,l,'green');
 }
 for(const [a,c] of [[loX+3,hiZ+8],[mid-6,hiZ+14],[hiX+13,hiZ-2],[hiX+33,hiZ-12]]){
  lamp(a,c,-Math.PI/3,4.6);bench(a-1.7,c+2.4,.08);
 }
 const x=-202,z=305;
 stoneSeatsAround(x,z,35.7,17.1);
 for(const s of [-1,1]){
  plantBed(x+s*30.7,z+26,8.4,3.20);
  plantBed(x+s*25.0,z+66,7.5,2.4,'green');
  for(let j=0;j<4;j++)bollard(x+s*(11.2+j*2.88),z+87,true);
 }
}
function verticalLabel(text,x,y,z){
 const c=document.createElement('canvas');c.width=100;c.height=480;const g=c.getContext('2d');
 g.fillStyle='#323d3b';g.font='700 71px "Noto Sans CJK SC","Microsoft YaHei",sans-serif';g.textAlign='center';g.textBaseline='middle';
 [...text].forEach((letter,i)=>g.fillText(letter,49,53+i*90));
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const o=new T.Mesh(new T.PlaneGeometry(1.56,7.7),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.15}));
 o.position.set(x,y,z);world.add(o);
}
function makeFlag(which){
 const c=document.createElement('canvas');c.width=480;c.height=320;const g=c.getContext('2d');
 g.fillStyle=which===0?'#b12a28':which<0?'#edece2':'#3a688b';g.fillRect(0,0,480,320);
 if(which===0){
  function star(x,y,outer,angle0){
   g.fillStyle='#efc654';g.beginPath();
   for(let i=0;i<10;i++){
    const a=angle0+i*Math.PI/5,r=i%2?outer*.381:outer;
    const u=x+r*Math.cos(a),v=y+r*Math.sin(a);if(i===0)g.moveTo(u,v);else g.lineTo(u,v);
   }
   g.closePath();g.fill();
  }
  star(80,80,47,-Math.PI/2);
  for(const [x,y] of [[160,33],[190,64],[190,105],[160,136]])star(x,y,15,Math.atan2(80-y,80-x));
 }else{
  g.strokeStyle=which<0?'#426a80':'#f0ece3';g.fillStyle=g.strokeStyle;g.lineWidth=9;
  g.beginPath();g.arc(238,162,65,0,TAU);g.stroke();g.textAlign='center';g.font='700 31px sans-serif';g.fillText('BJUT',238,173);
 }
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
 return m('#ffffff',{map:t,side:T.DoubleSide,roughness:.94});
}
const roadTraffic=[],trafficParts=[];
function roundedVehicle(sections){
 const pn=[],idx=[],geometry=new T.BufferGeometry();
 for(const [z,top,bot,half] of sections){
  for(const [k,f] of [[-.84,0],[.84,0],[1,.21],[.88,.88],[.60,1],[-.60,1],[-.88,.88],[-1,.21]])
   pn.push(k*half,lerp(bot,top,f),z);
 }
 for(let i=0;i<sections.length-1;i++)for(let j=0;j<8;j++){
  const a=i*8+j,b=i*8+(j+1)%8,c=a+8,d=b+8;
  idx.push(a,b,c,b,d,c);
 }
 for(let j=1;j<7;j++){
  const n=(sections.length-1)*8;
  idx.push(0,j+1,j,n,n+j,n+j+1);
 }
 geometry.setAttribute('position',new T.Float32BufferAttribute(pn,3));geometry.setIndex(idx);geometry.computeVertexNormals();geometry.computeBoundingSphere();
 return geometry;
}
// Geometries follow OSM way order; connected, directed fragments share one vehicle path.
function trafficChains() {
 const edges=[];
 for(const road of DATA.roads) {
  if(!road.trafficMap)continue;
  const {direction,sourceOrder}=road.trafficMap;
  for(const sign of direction?[direction]:[1,-1]) {
   const points=sign*sourceOrder===1?road.p:road.p.slice().reverse();
   edges.push({road,sign,points,from:points[0].join(','),to:points.at(-1).join(',')});
  }
 }
 const joins=(a,b)=>a.road!==b.road&&a.road.name===b.road.name&&a.to===b.from;
 const forward=new Map();
 for(const edge of edges) {
  const next=edges.filter(other=>joins(edge,other));
  if(next.length===1&&edges.filter(other=>joins(other,next[0])).length===1)forward.set(edge,next[0]);
 }
 const previous=new Set(forward.values()),visited=new Set(),chains=[];
 for(const start of [...edges.filter(e=>!previous.has(e)),...edges]) {
  if(visited.has(start))continue;
  const chain=[];
  for(let e=start;e&&!visited.has(e);e=forward.get(e)) {
   visited.add(e);chain.push(e);
  }
  chains.push(chain);
 }
 return chains;
}
function vehicleLanes(road) {
 // Width-only estimates are used to place traffic when a mapper did not specify lanes.
 return road.trafficMap.lanes||Math.max(road.trafficMap.direction?1:2,Math.round(road.w/3.35));
}
function buildVehiclePath(chain,laneNumber) {
 const points=[];
 for(const edge of chain) {
  const {road}=edge,lanes=vehicleLanes(road),lane=-road.w/2+road.w*(laneNumber+.5)/lanes;
  const profile=roadGradePoints(road);
  const p=edge.points[0]===road.p[0]?profile:profile.slice().reverse();
  for(let i=0;i<p.length;i++) {
   const at=p[i],last=points.at(-1),y=roadHeightAt(road,at[0],at[1]);
   if(last&&last.x===at[0]&&last.z===at[1]) {
    if(Math.abs(lane)<Math.abs(last.lane))last.lane=lane;
    last.y=(last.y+y)/2;
   } else points.push({x:at[0],z:at[1],lane,y});
  }
 }
 const legs=[];let length=0;
 for(let i=0;i<points.length;i++) {
  const p=points[i],a=points[Math.max(i-1,0)],b=points[Math.min(i+1,points.length-1)];
  const n=Math.hypot(b.x-a.x,b.z-a.z)||1;
  p.u=p.x+(b.z-a.z)/n*p.lane;p.v=p.z-(b.x-a.x)/n*p.lane;
  if(i===0)continue;
  const prior=points[i-1],dx=p.u-prior.u,dz=p.v-prior.v,len=Math.hypot(dx,dz);
  if(len<.01)continue;
  legs.push({x:prior.u,z:prior.v,y:prior.y,dx,dz,dy:p.y-prior.y,len,at:length,angle:Math.atan2(dx,dz)});
  length+=len;
 }
 return {legs,length};
}
function createTraffic() {
 for(const chain of trafficChains()) {
  const lanes=Math.min(3,...chain.map(({road})=>road.trafficMap.direction?vehicleLanes(road):Math.max(1,Math.floor(vehicleLanes(road)/2))));
  for(let lane=0;lane<lanes;lane++) {
   const path=buildVehiclePath(chain,lane),interval=chain[0].road.type==='trunk'?140:190;
   if(path.length<45)continue;
   const count=Math.max(1,Math.round(path.length/interval)),speed=9+lane*1.6+rnd();
   for(let i=0;i<count;i++)roadTraffic.push({...path,chain,lane,start:path.length*(i+rnd()*.21)/count,speed,leg:0});
  }
 }
 const hull=roundedVehicle([[-2.15,.67,.31,.89],[-1.60,.81,.27,.931],[.98,.78,.26,.94],[2.18,.64,.33,.88]]);
 const top=roundedVehicle([[-1.35,.77,.71,.85],[-.51,1.37,.70,.705],[.66,1.35,.70,.74],[1.28,.78,.70,.82]]);
 const tyre=new T.CylinderGeometry(.31,.31,.24,14);tyre.rotateZ(Math.PI/2);
 const wheel=new T.CylinderGeometry(.167,.167,.249,14);wheel.rotateZ(Math.PI/2);
 const bodyMat=m('#ffffff',{roughness:.36,metalness:.49,side:T.DoubleSide});
 const roofMat=m('#3d4d56',{roughness:.25,metalness:.69,side:T.DoubleSide});
 const rubber=m('#22221f',{roughness:.89});
 const party=['#d3d4cf','#415363','#3c3b38','#b6b2a8','#9b514d','#e0d8ca','#2f484d'];
 const bounds=new T.Box3();
 for(const car of roadTraffic)for(const leg of car.legs) {
  bounds.expandByPoint(new T.Vector3(leg.x,leg.y,leg.z));
  bounds.expandByPoint(new T.Vector3(leg.x+leg.dx,leg.y+leg.dy,leg.z+leg.dz));
 }
 bounds.expandByScalar(3);
 function addPart(geo,material,tint=false) {
  const o=new T.InstancedMesh(geo,material,roadTraffic.length);
  if(trafficParts.length)o.instanceMatrix=trafficParts[0].o.instanceMatrix;
  else o.instanceMatrix.setUsage(T.DynamicDrawUsage);
  o.boundingBox=bounds;o.boundingSphere=bounds.getBoundingSphere(new T.Sphere());
  o.receiveShadow=true;
  if(tint)for(let i=0;i<roadTraffic.length;i++)o.setColorAt(i,new T.Color(party[i%party.length]));
  world.add(o);trafficParts.push({o});
 }
 function copies(geo,placements,scale=[1,1,1]) {
  const base=geo.index?geo.toNonIndexed():geo.clone();
  const positions=[],normals=[];
  for(const p of placements) {
   const g=base.clone().scale(...scale).translate(...p);
   positions.push(...g.attributes.position.array);normals.push(...g.attributes.normal.array);g.dispose();
  }
  base.dispose();
  const result=new T.BufferGeometry();
  result.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  result.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
  return result;
 }
 const tyres=[],hubs=[],front=[],rear=[];
 for(const side of [-1,1]) {
  for(const end of [-1,1]){tyres.push([side*.854,.31,end*1.31]);hubs.push([side*.870,.31,end*1.31]);}
  front.push([side*.65,.565,2.166]);rear.push([side*.63,.569,-2.12]);
 }
 addPart(hull,bodyMat,true);addPart(top,roofMat);
 addPart(copies(tyre,tyres),rubber);addPart(copies(wheel,hubs),M.steel);
 addPart(copies(unitBox,front,[.34,.124,.102]),M.offwhite);
 addPart(copies(unitBox,rear,[.37,.106,.098]),M.bronze);
 tyre.dispose();wheel.dispose();
 updateTraffic(0);
}
const trafficMatrix=new T.Object3D();
function updateTraffic(time) {
 if(!trafficParts.length)return;
 const batch=trafficParts[0].o;
 for(let i=0;i<roadTraffic.length;i++) {
  const car=roadTraffic[i],d=2.5+(car.start+time*car.speed)%(car.length-5);
  let seg=car.legs[car.leg];
  if(d<seg.at){car.leg=0;seg=car.legs[0];}
  while(d>=seg.at+seg.len&&car.leg+1<car.legs.length)seg=car.legs[++car.leg];
  const f=(d-seg.at)/seg.len;
  trafficMatrix.position.set(seg.x+seg.dx*f,seg.y+seg.dy*f,seg.z+seg.dz*f);
  trafficMatrix.rotation.set(-Math.atan2(seg.dy,seg.len),seg.angle,0,'YXZ');
  trafficMatrix.updateMatrix();batch.setMatrixAt(i,trafficMatrix.matrix);
 }
 batch.instanceMatrix.needsUpdate=true;
}

