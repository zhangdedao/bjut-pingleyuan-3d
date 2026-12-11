/* Walkable exterior stairs, traced plaza outlines and sports precinct furniture. */
const exteriorLevels=[],landscapeBlockers=[],plantClearings=[];
const stLight=m('#b6ab99',{roughness:.93}),stWarm=m('#877a6b',{roughness:.88}),stInset=m('#59605b',{roughness:.91});
const bronzeTrim=m('#6e6655',{roughness:.68,metalness:.46}),leafDark=m('#4d5835',{roughness:.93});
const netPaint=m('#266544',{roughness:.80,metalness:.22}),trackSteel=m('#606a66',{roughness:.52,metalness:.67});
function registerWalkSteps(x,z,width,depth,angle,height,n){
 const bounds=boxOf([[-width/2,-depth/2],[-width/2,depth/2],[width/2,-depth/2],[width/2,depth/2]].map(([u,v])=>local(x,z,angle,u,v)));
 exteriorLevels.push({x,z,bounds,co:Math.cos(angle),si:Math.sin(angle),width,depth,height,n});
}
function exteriorGrade(x,z){
 let floor=.095;
 for(const t of exteriorLevels){
  if(!intersectRect(t.bounds,x,z,0))continue;
  const dx=x-t.x,dz=z-t.z,u=dx*t.co-dz*t.si,v=dx*t.si+dz*t.co;
  if(Math.abs(u)>t.width*.5||Math.abs(v)>t.depth*.5)continue;
  const step=t.height*Math.ceil(t.n*(.5-v/t.depth))/t.n;
  floor=Math.max(floor,step);
 }
 return floor;
}
function addLandscapeBlock(x,z,w,d,angle=0){
 const points=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([a,b])=>local(x,z,angle,a,b));
 landscapeBlockers.push({bounds:boxOf(points),points});
}
function reservedPlantClearance(x,z){
 return plantClearings.some(p=>intersectRect(p.bounds,x,z)&&ringContains(x,z,p.points));
}
function keepOpen(points){plantClearings.push({bounds:boxOf(points),points});}
function sector(cx,cz,rx,rz,a,d,res=36){
 return Array.from({length:res+1},(_,j)=>{
  const t=lerp(a,d,j/res);
  return [cx+rx*Math.cos(t),cz+rz*Math.sin(t)];
 });
}
function setArc(mat,points,y,w,height=.018){
 for(let i=1;i<points.length;i++)beam(mat,[points[i-1][0],y,points[i-1][1]],[points[i][0],y,points[i][1]],w,height,false);
}
function sceneBed(points,y,edgeMat=M.curb,fill=M.darker){
 newSurface(points,y,fill);
 const line=points.concat([points[0]]);
 setArc(edgeMat,line,y+.052,.23,.10);
 return points;
}
function newSurface(points,y,mat){const o=plate([points],y,mat,4.7);return o;}
function scienceForecourt(){
 const o=DATA.buildings.find(v=>v.id==='320605372'),[loX,,hiX,hiZ]=o.bb,cx=(loX+hiX)/2;
 const cz=hiZ+34.5,rx=54.2,rz=36.3;
 const oval=ellipse(cx,cz,rx,rz,0,128);
 const base=newSurface(oval,.118,M.plaza);base.receiveShadow=true;keepOpen(oval);
 const outerRadius=[1.01,.984,.950,.915,.887];
 for(let i=0;i<outerRadius.length;i++){
  const radius=outerRadius[i];
  const p=sector(cx,cz,rx*radius,rz*radius,Math.PI*.94,Math.PI*2.06,84);
  setArc(i<2?M.pale:i===2?stWarm:M.curb,p,.136+i*.022,i<2?.31:.24,i<2?.117:.097);
 }
 const surrounding=ellipse(cx,cz+6,35.9,21.2,0,116);
 newSurface(surrounding,.142,stLight);
 for(const [r,mat,w] of [[1,stInset,.19],[.96,stInset,.081],[.825,stWarm,.076],[.76,stInset,.113],[.66,stWarm,.076],[.56,stInset,.098],[.45,stWarm,.098],[.28,stInset,.083]]){
  circleline(mat,cx,cz+6,35.9*r,21.2*r,.151,w,0,124);
 }
 for(let j=0;j<40;j++){
  const a=j/40*TAU,cos=Math.cos(a),sin=Math.sin(a);
  const d0=j%5===0?.18:.46;
  beam(stInset,[cx+35.9*cos*d0,.152,cz+6+21.2*sin*d0],[cx+35.9*cos*.98,.152,cz+6+21.2*sin*.98],j%5?.039:.084,.014,false);
 }
 for(let j=0;j<12;j++){
  const t=j/12*TAU, x=cx+Math.cos(t)*40.8,z=cz+6+Math.sin(t)*24.7;
  if(Math.sin(t)>.71)continue;
  const a=-t;
  b(bronzeTrim,x,.158,z,1.95,.019,.80,a,null,false);
  b(stWarm,x,.173,z,1.56,.015,.57,a,null,false);
 }
 const southWalk=[
  [cx-14.4,cz+35.4],[cx+14.4,cz+35.4],[cx+16.2,cz+79.1],[cx-16.2,cz+79.1]
 ];
 newSurface(southWalk,.136,M.plaza);keepOpen(southWalk);
 for(const s of [-1,1]){
  const lx=cx+s*30.7,lz=cz+44.5;
  const edge=sector(lx,lz,15.1,10.4,0,TAU,64).slice(0,-1);
  sceneBed(edge,.166,M.curb,M.darker);
  const arc=sector(lx,lz,13.9,9.28,s===-1?.72:2.5,s===-1?5.6:3.82,56);
  setArc(stWarm,arc,.196,.17,.102);
  for(let i=0;i<arc.length;i+=2){
   const [x,z]=arc[i],r0=.42+rnd()*.26;
   tipShrub(x,z,r0,'box');
  }
  const w=12.6;
  for(let j=0;j<3;j++){
   const zz=cz+24.0+j*14.3;
   bench(cx+s*(w+.56),zz,-s*Math.PI*.50);
   if(j%2===0)lamp(cx+s*(w+2.5),zz+3.4,s*Math.PI*.50,4.8);
  }
  for(let j=0;j<5;j++)bollard(cx+s*(16.3+j*2.66),cz+69.8,true);
 }
 for(const x of [cx-36,cx+36])lamp(x,cz+3,.4,4.45);
}
const clippedBush=new T.IcosahedronGeometry(1,2);
function tipShrub(x,z,sc,style){
 const tint=new T.Color(style==='box'?'#546747':'#778552').multiplyScalar(.73+rnd()*.48);
 instance(clippedBush,leafDark,x,.20+sc*.62,z,sc*1.22,sc*.70,sc*.87,rnd()*TAU,tint);
 for(let j=0;j<(style==='box'?2:6);j++){
  const a=rnd()*TAU,k=sc*(.16+rnd()*.21),ss=sc*(.52+rnd()*.44);
  instance(clippedBush,leafDark,x+Math.cos(a)*ss,.27+sc*.54,z+Math.sin(a)*ss,k*1.21,k*.85,k,a,tint);
 }
}
function sinuousBed(cx,cz,rx,rz,angle,stretch){
 const ring=[];
 for(let i=0;i<64;i++){
  const t=i/64*TAU,f=1+.11*Math.sin(t*2.0+stretch)+.17*Math.cos(t*3.0-.5*stretch);
  ring.push(local(cx,cz,angle,rx*Math.cos(t)*f,rz*Math.sin(t)*f));
 }
 return ring;
}
function libraryLawns(){
 const o=DATA.buildings.find(b=>b.id==='839812059'),[x0,,x1,z1]=o.bb;
 for(const [x,z,w,d,ang,seed] of [[x0-5,z1+18,9.1,13.4,.30,1],[x1+4,z1+28,9.2,19.4,.27,2],[x0-4,z1+48,15.5,9.3,-.46,.7],[x1+5,z1+52,15.3,8.1,.22,3.1]]){
  const pts=sinuousBed(x,z,w,d,ang,seed);
  sceneBed(pts,.127,M.pale,M.darker);
  for(let j=0;j<10;j++){
   const s=(j+.4)/10,t=rnd()*TAU,r=Math.sqrt(s)*.84;
   const [u,v]=local(x,z,ang,w*r*Math.cos(t),d*r*Math.sin(t));
   if(ringContains(u,v,pts)&&!nearHard(u,v,.2))tipShrub(u,v,.58+rnd()*.82,'natural');
  }
 }
 // Dark-to-light strips between the entry forecourt and the north-south walks.
 for(const s of [-1,1]){
  const x=s>0?x1+7.6:x0-7.2;
  const path=[[x,z1-5],[x+s*3.4,z1+7],[x+s*4.66,z1+23],[x+s*.05,z1+35],[x-s*3.2,z1+46]];
  streetStrip(path,2.74,.151,M.plaza,4.2);
  for(let j=0;j<path.length-1;j++){
   const [a,b]=path[j],[c,d]=path[j+1];
   beam(M.pale,[a,.163,b],[c,.163,d],.060,.029,false);
  }
 }
}
function avenueFurniture(){
 const boulevard=DATA.roads.filter(r=>r.name==='银杏大道');
 for(const r of boulevard){
  pointsAlong(r.p,7.25,(x,z,a)=>{
   if(x< -369||x>420)return;
   const rad=r.w*.5+1.98;
   for(const f of [-1,1]){
    const px=x+Math.sin(a)*rad*f,pz=z-Math.cos(a)*rad*f;
    if(nearHard(px,pz,.27))continue;
    const pit=rectangle(px-.84,pz-.75,px+.84,pz+.75);
    sceneBed(pit,.146,M.trim,M.darker);
    for(let j=0;j<3;j++){
     const xx=px+(rnd()-.5)*1.30,zz=pz+(rnd()-.5)*1.17;
     if(rnd()<.62)tipShrub(xx,zz,.23,'box');
    }
   }
  });
  pointsAlong(r.p,44,(x,z,a)=>{
   const px=x+Math.sin(a)*(r.w*.5+3.2),pz=z-Math.cos(a)*(r.w*.5+3.2);
   if(!nearHard(px,pz,.6))bench(px,pz,-a);
  });
 }
}

let courtFenceMat;
function chainLinkTexture(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=128;
 const ctx=canvas.getContext('2d');
 // The opaque grayscale map stores wire coverage independently of green paint.
 // Its mip levels preserve the average coverage when a cell is subpixel.
 ctx.fillStyle='#000';ctx.fillRect(0,0,128,128);
 ctx.strokeStyle='#fff';ctx.lineWidth=3.5;
 ctx.beginPath();
 for(let i=-128;i<=256;i+=32){
  ctx.moveTo(i,0);ctx.lineTo(i+128,128);
  ctx.moveTo(i,0);ctx.lineTo(i-128,128);
 }
 ctx.stroke();
 const tex=new T.CanvasTexture(canvas);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 return tex;
}
function longFence(points,h,sharedFirstPost=false){
 if(!courtFenceMat){
  courtFenceMat=new T.MeshStandardMaterial({color:'#286844',alphaMap:chainLinkTexture(),transparent:true,
   depthWrite:false,side:T.DoubleSide,roughness:.87,metalness:.11});
  courtFenceMat.forceSinglePass=true;
 }
 const positions=[],uv=[],indices=[];
 let distance=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],d=points[i],length=Math.hypot(d[0]-a[0],d[1]-a[1]);
  if(length<.13)continue;
  const sections=Math.ceil(length/3.05);
  for(let j=i===1&&!sharedFirstPost?0:1;j<=sections;j++){
   const t=j/sections,x=lerp(a[0],d[0],t),z=lerp(a[1],d[1],t);
   rod(netPaint,x,h/2+.09,z,.059,h+.08,false);
   b(M.curb,x,.14,z,.21,.20,.21,0,null,false);
  }
  for(const y of [.30,h*.56,h-.065])beam(netPaint,[a[0],y,a[1]],[d[0],y,d[1]],.066,.074,false);
  const n=positions.length/3;
  positions.push(a[0],.23,a[1],d[0],.23,d[1],d[0],h-.07,d[1],a[0],h-.07,a[1]);
  const left=distance/.43,right=(distance+length)/.43,top=(h-.30)/.43;
  uv.push(left,0,right,0,right,top,left,top);
  indices.push(n,n+1,n+2,n,n+2,n+3);
  distance+=length;
 }
 const panel=mesh(positions,uv,courtFenceMat,indices,false);
 panel.name='运动场绿色围网';
}
function courtLighting(x,z,h,angle){
 rod(trackSteel,x,h*.50,z,.16,h);
 rod(trackSteel,x,.67,z,.33,1.34);
 const [p,q]=local(x,z,angle,0,.64);
 beam(trackSteel,[x,h-.25,z],[p,h+.13,q],.14,.18,false);
 const points=[[-1.07,0],[0,0],[1.07,0]];
 for(const [u,v] of points){
  const [a,d]=local(p,q,angle,u,v);
  b(M.frame,a,h+.13,d,.81,.26,.33,angle);
  const [s,t]=local(a,d,angle,0,.19);
  b(M.offwhite,s,h+.102,t,.74,.19,.065,angle,null,false);
  for(let i=-2;i<=2;i++)b(M.lamp,s+i*.10*Math.cos(angle),h+.113,t-i*.10*Math.sin(angle),.056,.081,.067,angle,null,false);
 }
}
function sportsDetails(){
 // 沿南北体育场真实边界设置规整围栏（西侧留给看台通道），并对齐三片集中球场外围栏
 for(const f of DATA.fields.filter(f=>f.type==='track')){
  const [x0,z0,x1,z1]=boxOf(f.poly),isN=f.name==='北体育场';
  const fx0=x0-(isN?6.8:4.8),fz0=z0-(isN?2.8:5.8),fx1=x1+(isN?9.8:7.8),fz1=z1+(isN?2.3:5.8);
  const cx=(fx0+fx1)/2, cz=(fz0+fz1)/2;
  // 体育部运动会侧面实拍可辨认高绿网与多道横梁。西看台前沿保留观赛视线。
  const stand=DATA.buildings.find(o=>o.id===(isN?'m-09':'m-08'));
  const [,roofNorth,,roofSouth]=boxOf(stand.polygon[0]);
  const roofSpan=roofSouth-roofNorth;
  // The mapped southern outline ends at the roof. The open terraces and jumping runway continue beyond it.
  const standNorth=isN?roofNorth:roofNorth-roofSpan*.63,standSouth=isN?roofSouth:roofSouth+roofSpan*.64;
  const fenceHeight=isN?3.15:3.65;
  longFence([[fx0,Math.max(fz0+.8,standNorth-3.2)],[fx0,fz0],[fx1,fz0],[fx1,fz1]],fenceHeight);
  // The south turn shares its corner post and footing with the eastern run.
  longFence([[fx1,fz1],[fx0,fz1],[fx0,Math.min(fz1-.8,standSouth+3.2)]],fenceHeight,!isN);
  for(const side of [-1,1])for(const end of [-1,1])courtLighting(cx+side*((fx1-fx0)/2+2.6),cz+end*(fz1-fz0)*.34,13.3,side*Math.PI*.51);
 }
 const groups=[
  [20.8,195.0,80.6,262.0],
  [109.8,159.0,226.2,233.2],
  [24.4,-82.6,123.2,-25.1]
 ];
 for(const [a,b,c,d] of groups){
  longFence([[a,d],[a,b],[c,b],[c,d]],3.36);
  longFence([[a,d],[(a+c)/2-2.5,d]],3.36);
  longFence([[(a+c)/2+2.5,d],[c,d]],3.36);
  const x=(a+c)/2,z=(b+d)/2;
  for(const side of [-1,1])courtLighting(x+side*((c-a)/2+1.7),z,9.6,side*Math.PI*.51);
 }
}

// Students report food collection at the main campus gates. Dimensions, cabinet
// finishes and positions within each gate forecourt are illustrative.
const mealLockerSites={west:[-375.9,-244.6,Math.PI/2],south:[-223.7,383.8,0],
                      north:[-89.0,-445.1,Math.PI],east:[141.8,-306.6,-Math.PI/2]};
function mealLockers(){
 const frame=m('#48595a',{roughness:.74}),door=m('#e6e3d7',{roughness:.76}),trim=m('#bb883b',{roughness:.70});
 for(const [id,[x,z,angle]] of Object.entries(mealLockerSites)){
  const at=(u,v)=>local(x,z,angle,u,v);
  const part=(mat,u,y,v,w,h,d)=>{const [px,pz]=at(u,v);b(mat,px,y,pz,w,h,d,angle,null,false);};
  // A level forecourt lets visitors stand clear of the gate traffic while opening a door.
  part(M.paver,0,.092,.92,5.05,.18,2.95);
  part(M.curb,0,.11,0,4.32,.22,1.16);
  part(frame,0,1.12,0,4.02,1.82,.72);
  part(trim,0,2.08,.04,4.15,.17,.92);
  const width=.412;
  for(let col=0;col<9;col++){
   const u=(col-4)*.438;
   if(col===4){
    part(door,u,1.10,.367,width,1.62,.038);
    part(M.carbon,u,1.33,.40,.29,.38,.035);
    part(M.frame,u,1.03,.40,.10,.06,.04);
    continue;
   }
   for(let row=0;row<4;row++){
    const y=.53+row*.392;
    part(door,u,y,.367,width,.367,.035);
    part(frame,u+.145,y+.053,.393,.045,.095,.022);
   }
  }
  const [sx,sz]=at(0,.512);
  const label=sign('取餐柜 · 示意',1.48,.23,sx,2.08,sz,angle,'#fff7e2');
  label.name=DATA.gates.find(g=>g.id===id).name+'取餐柜（示意）';label.userData.place=id;modelMeshes.push(label);
  addLandscapeBlock(x,z,4.32,1.16,angle);
  keepOpen([[-2.5,-.72],[2.5,-.72],[2.5,1.5],[-2.5,1.5]].map(([u,v])=>at(u,v)));
 }
}
function campusGroundDetails(){
 mealLockers();
 scienceForecourt();libraryLawns();avenueFurniture();sportsDetails();artsCourtyard();
 const g=DATA.gates.find(o=>o.id==='south');
 const [x,z]=g.p;addLandscapeBlock(x,z-3.42,17.9,2.14,0);
 for(const s of [-1,1])addLandscapeBlock(x+s*14,z,4.04,4.04,0);
 keepOpen(rectangle(220,87,252,107));
 keepOpen(rectangle(-144,374,-10,414));
 keepOpen(rectangle(-328,104,-310,114));
 // 清除快递站院落、南北看台、南北操场及三大球场区内部错误穿模树木
 keepOpen(rectangle(-41.5,-276.0,-7.0,-216.5));
 keepOpen(rectangle(-9.5,-284.5,14.5,-136.5));
 keepOpen(rectangle(24.5,27.0,52.5,95.5));
 keepOpen(rectangle(16.0,-291.0,119.5,-119.5));
 keepOpen(rectangle(50.5,-18.5,147.0,161.5));
 keepOpen(rectangle(20.0,194.5,81.5,262.5));
 keepOpen(rectangle(109.0,158.5,227.0,233.5));
 keepOpen(rectangle(24.0,-83.0,123.5,-24.5));
}

function artsCourtyard(){
 const beds=[
  [[196,105],[201,80],[207,66],[210,81],[208,96],[201,111]],
  [[247,116],[259,107],[272,109],[282,118],[274,126],[257,127]],
  [[295,106],[304,103],[309,109],[306,122],[296,122],[289,118]],
  [[206,66],[213,43],[216,27],[211,36],[203,54],[202,64]],
  [[289,31],[300,23],[313,23],[319,29],[317,36],[304,36],[295,43]]
 ];
 for(const [i,p] of beds.entries()){
  sceneBed(p,.161,i%2?M.trim:M.pale,M.darker);
  const [ax,az,bx,bz]=boxOf(p);
  for(let j=0;j<25;j++){
   const x=lerp(ax,bx,rnd()),z=lerp(az,bz,rnd());
   if(ringContains(x,z,p))tipShrub(x,z,.23+rnd()*.40,'natural');
  }
 }
 for(const [x,z,w,l,a] of [[204,57,11,2.65,.29],[249,107,10.4,2.4,-.12],[278,117,7.9,2.25,.37]]){
  const pts=rectangle(-w/2,-l/2,w/2,l/2).map(([u,v])=>local(x,z,a,u,v));
  sceneBed(pts,.197,M.curb,M.gravel);
  const aa=local(x,z,a,-w/2,0),bb=local(x,z,a,w/2,0);
  beam(M.cream,[aa[0],.36,aa[1]],[bb[0],.36,bb[1]],.73,.31);
  for(let i=1;i<=3;i++){
   const [u,v]=local(x,z,a,(i-2)*w*.25,l*.47);bench(u,v,a);
  }
 }
 for(const [x,z] of [[225,103],[280,113],[296,112],[217,69]])lamp(x,z,.14,4.1);
}
