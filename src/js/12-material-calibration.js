/* Architectural material calibration and local reflection probes. */
const reflections=new Map();
const probeSites={
 science:{position:[-201.9,17.2,285.5],radius:144,color:'#778995'},
 library:{position:[-202,9.8,121.3],radius:122,color:'#7d8b93'},
 arena:{position:[150,8.5,383],radius:151,color:'#536672'},
 art:{position:[247,11.7,96.8],radius:101,color:'#626a70'}
};
let probeQueued=false;
function glassMaterial(name,index){
 if(!name)return glassM[index];
 if(!reflections.has(name))reflections.set(name,{name,materials:[],texture:null,captured:false});
 const entry=reflections.get(name);
 if(!entry.materials[index]){
  const palette=['#83949b','#74828b','#718b94','#627581','#809197','#7d928a'];
  const color=new T.Color(probeSites[name].color).lerp(new T.Color(palette[index]),.39);
  const mixRough=[.19,.21,.20,.25,.21,.23];
  const mat=new T.MeshPhysicalMaterial({color,metalness:.57,roughness:mixRough[index],clearcoat:.53,clearcoatRoughness:.24,envMapIntensity:.84});
  mat.name=name+' exterior glazing';
  entry.materials[index]=mat;
 }
 return entry.materials[index];
}
function clearReflections(){
 for(const q of reflections.values()){
  if(!q.captured&&!q.texture)continue;
  for(const a of q.materials){if(!a)continue;a.envMap=null;a.envMapIntensity=.84;a.needsUpdate=true;}
  q.texture?.dispose();q.texture=null;q.captured=false;
 }
}
function updateLocalReflections(p){
 if(sunHourCustomized||moveVelocity.lengthSq()>1.5||pointer.down||travel||cinemaTour.active)return;
 if(probeQueued||qualityLevel==='basic'||p.y>117||!supportsHDR())return;
 const near=[...reflections.values()].filter(v=>!v.captured).map(q=>({q,d:p.distanceTo(V(...probeSites[q.name].position))}))
  .filter(({q,d})=>d<probeSites[q.name].radius).sort((a,b)=>a.d-b.d)[0];
 if(!near)return;
 probeQueued=true;
 const expected=lightMode;
 const capture=()=>{
  probeQueued=false;
  if(contextLost||document.hidden||sunHourCustomized||moveVelocity.lengthSq()>1.5||pointer.down||travel||cinemaTour.active||qualityLevel==='basic'||expected!==lightMode)return;
  const q=near.q;if(q.captured)return;
  const site=probeSites[q.name];
  if(camera.position.distanceTo(V(...site.position))>site.radius*1.12)return;
  q.captured=true;
  // Reflections are captured into a small linear HDR cube and filtered for rough glass.
  const target=new T.WebGLCubeRenderTarget(96,{type:T.HalfFloatType,generateMipmaps:false,minFilter:T.LinearFilter});
  const cube=new T.CubeCamera(.58,1540,target);
  cube.position.set(...site.position);
  const savedSky=sky.position.clone(),ret=renderer.getRenderTarget();
  const hidden=world.children.filter(o=>o.isReflector&&o.visible);
  hidden.forEach(o=>o.visible=false);
  sky.position.copy(cube.position);
  const wasUpdate=renderer.shadowMap.autoUpdate,wasNeeded=renderer.shadowMap.needsUpdate;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;
  try{
   updateCampusStreams(true);cube.update(renderer,scene);
   const maker=new T.PMREMGenerator(renderer);
   try{q.texture=maker.fromCubemap(target.texture);}finally{maker.dispose();}
   for(const a of q.materials){
    if(!a)continue;a.envMap=q.texture.texture;a.envMapIntensity=lightMode==='night'?.71:.77;a.needsUpdate=true;
   }
  }catch(error){console.warn('Local glass reflection fallback:',error.message);}
  finally{
   renderer.setRenderTarget(ret);sky.position.copy(savedSky);
   hidden.forEach(o=>o.visible=true);
   renderer.shadowMap.autoUpdate=wasUpdate;renderer.shadowMap.needsUpdate=wasNeeded;
   target.dispose();
  }
 };
 if(window.requestIdleCallback)requestIdleCallback(capture,{timeout:3600});
 else setTimeout(capture,120);
}
function taperedCurtainWall(x,z,w,h,rows){
 const columns=30,pane=w/columns,level=(h-4.4)/rows,base=2.1;
 const arc=(s)=>z+1.52+1.92*(1-s*s);
 const center=(i)=>x-w*.5+i*pane;
 for(let c=0;c<columns;c++){
  const x0=center(c),x1=center(c+1),z0=arc(c/columns*2-1),z1=arc((c+1)/columns*2-1);
  const n=Math.hypot(x1-x0,z1-z0),az=-Math.atan2(z1-z0,x1-x0),xx=(x0+x1)/2,zz=(z0+z1)/2;
  for(let r=0;r<rows;r++){
   const y=base+level*(r+.5);
   const g=r>1&&rnd()<.029?windowLit:glassMaterial('science',(c+2*r)%6);
   b(g,xx,y,zz,n-.068,level-.088,.16,az,null,false);
   // A dark sightline at the bottom of each glazed floor represents slab and sill depth.
   b(M.frame,xx,y-level*.441,zz+.098,n-.053,.074,.043,az,null,false);
   if(r%3===0)b(M.carbon,xx,y-level*.391,zz+.076,n-.073,.038,.068,az,null,false);
  }
  b(M.steel,x0,h*.49,z0+.094,.092,h-2.46,.57,az,null,false);
 }
 for(let bay=0;bay<8;bay++){
  const u=(bay+.5)/8,px=x+(u-.5)*w,pz=arc(u*2-1);
  const foot=5.2,top=h+(bay%3===1?1.1:.45);
  b(M.frame,px,(top+foot)/2,pz+.32,w*.025,top-foot,.77,0,null,false);
  for(let r=2;r<rows;r++){
   const y=base+level*r;
   b(M.steel,px+w*.023,y,pz+.37,w*.024,.52,.15,0,null,false);
  }
 }
 const line=Array.from({length:columns+1},(_,i)=>[center(i),arc(i/columns*2-1)]);
 for(const y of [2.13,h-2.2,h-.55]){
  const t=y===h-.55?M.brick:M.frame;
  setArc(t,line,y,y===h-.55?.47:.20,y===h-.55?1.07:.17);
 }
}
function scienceEntryCanopy(cx,z,w){
 const canopy=M_EXTRA.scienceCanopy;
 const rows=8,k=9,half=w*.35;
 for(let j=-k;j<=k;j++){
  const x=cx+j*half/k,dist=.6+(1-(j/k)**2)*1.92;
  const A=[x,4.72,z-1.53],B=[x,3.59,z+7.20];
  beam(M.steel,A,B,.11,.134);
  beam(M.carbon,[x,5.14,z-.51],[x,3.59,z+6.62],.056,.073,false);
  for(let l=0;l<rows;l++){
   const p=(l+.52)/rows;
   if(j<k)b(canopy,x+half/(2*k),lerp(A[1],B[1],p)+.017,lerp(A[2],B[2],p),half/k-.046,.044,(B[2]-A[2])/rows-.035,0,null,false);
  }
 }
 for(const z0 of [z-.62,z+3.15,z+6.95]){
  const y=lerp(4.72,3.59,(z0-z+1.53)/8.73);
  b(M.steel,cx,y,z0,w*.71,.102,.11,0,null,false);
 }
 for(const x of [cx-w*.279,cx+w*.278]){
  rod(M.steel,x,1.79,z+6.74,.091,3.60);
  rod(M.carbon,x,.146,z+6.74,.209,.168);
 }
 // 5组倒V形醒目斜拉钢杆结构（自4层幕墙悬拉至大雨篷前缘）
 for(let v=-2;v<=2;v++){
  const vx=cx+v*w*.12, top=[vx,14.4,z+2.2], left=[vx-w*.055,3.7,z+7.05], right=[vx+w*.055,3.7,z+7.05];
  beam(M.chrome,top,left,.10,.10);
  beam(M.chrome,top,right,.10,.10);
 }
}
function arenaGalleries(o,get,angle,base,main){
 const outside=M_EXTRA.arenaGalleryWall,roofStone=M_EXTRA.arenaGalleryRoof;
 const n=main?40:21;
 const edges=main?[[.075,.29],[.51,.71],[.95,1.20]]:[[.19,.38],[.73,.96]];
 for(const [side,far] of edges){
  let prev=null;
  const innerEdge=[],outsideEdge=[];
  for(let i=0;i<=n;i++){
   const u=lerp(side,far,i/n)*TAU;
   const inner=get(u,.981,base-.025),outer=get(u,main?1.126:1.171,base-.025);
   innerEdge.push([inner[0],inner[2]]);outsideEdge.push([outer[0],outer[2]]);
   if(prev){
    const d=prev[1];
    beam(M.chrome,[d[0],base+.94,d[2]],[outer[0],base+.94,outer[2]],.052,.052,false);
    beam(M.steel,[d[0],base+.55,d[2]],[outer[0],base+.55,outer[2]],.031,.035,false);
    if(i%3===0){
     rod(M.chrome,outer[0],base+.46,outer[2],.037,.94,false);
     if(main&&i%6===0)b(outside,outer[0],base-.52,outer[2],1.42,1.04,1.48,-u-angle);
    }
   }
   prev=[inner,outer];
  }
  prism([[...outsideEdge,...innerEdge.reverse()]],Math.max(0,base-.34),.29,roofStone,roofStone,false);
 }
}
