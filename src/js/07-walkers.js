/* Anonymous, illustrative walkers at ordinary campus scale. */
const pedestrianParts={},walkers=[];
const clothesTones=['#4b626f','#8c7661','#6d7660','#b5a79e','#36505c','#886b62','#535458','#aeb0a7','#636458'];
const legTones=['#444c51','#6e6b63','#333b43','#565e61','#848171'];
const skinTones=['#ad8571','#c49a82','#8f6757','#b88d79'];
const walkerPose=new T.Object3D(),walkerUp=V(0,1,0),walkerLine=V(),walkerOrigin=V(),walkerA=V(),walkerB=V(),walkerUnit=V();
const walkingRoutes=[
 [[-332,-101],[-291,-101],[-253,-101],[-210,-101],[-176,-100],[-123,-100]],
 [[-321,-89],[-287,-89],[-252,-89],[-197,-89],[-164,-88],[-120,-88]],
 [[-228,378],[-226,356],[-229,337],[-235,318],[-239,298]],
 [[-187,374],[-188,350],[-179,324],[-174,307],[-175,284]],
 [[-255,150],[-223,150],[-196,150],[-161,150]],
 [[219,119],[241,123],[270,132],[291,121],[309,117]],
 [[166,368],[186,360],[213,354],[247,343]],
 [[399,146],[382,145],[361,143],[345,141],[333,137]],
 [[-346.9,-243],[-346.8,-221],[-346.7,-189],[-346.7,-147]]
];
function makePedestrianPath(points){
 const legs=[];let length=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],d=points[i],len=Math.hypot(d[0]-a[0],d[1]-a[1]);
  legs.push({a,d,len,extent:length});length+=len;
 }
 return {legs,length};
}
function createPedestrians(){
 walkingRoutes.map(makePedestrianPath).forEach((route,i)=>{
  const cnt=i<2?5:3;
  for(let j=0;j<cnt;j++){
   const start=route.length*(j+.31+rnd()*.51)/cnt;
   const skin=new T.Color(skinTones[(i+j)%skinTones.length]);
   const shirt=new T.Color(clothesTones[(i*3+j)%clothesTones.length]);
   const pants=new T.Color(legTones[(i+j*3)%legTones.length]);
   walkers.push({route,start,pace:.75+rnd()*.48,phase:rnd()*TAU,scale:.87+rnd()*.21,
    skin,shirt,pants,bag:j%3!==1,dir:(i+j)%2?-1:1,offset:(j%2?1:-1)*(.39+rnd()*.34)});
  }
 });
 const sphere=new T.SphereGeometry(1,12,8),limb=new T.CylinderGeometry(.86,1,1,10,1);
 const jacket=new T.CylinderGeometry(1.13,.91,1,12,4);
 const softFabric=m('#ffffff',{roughness:.93,envMapIntensity:.44});
 const leather=m('#252929',{roughness:.88,envMapIntensity:.32});
 const hair=m('#302923',{roughness:.94});
 const bodySkin=m('#ffffff',{roughness:.83,envMapIntensity:.41});
 function part(key,geo,mat,color=null){
  const o=new T.InstancedMesh(geo,mat,walkers.length);
  o.instanceMatrix.setUsage(T.DynamicDrawUsage);
  o.frustumCulled=false;o.castShadow=false;o.receiveShadow=true;
  if(color)walkers.forEach((w,i)=>o.setColorAt(i,w[color]));
  pedestrianParts[key]=o;world.add(o);
 }
 part('chest',jacket,softFabric,'shirt');
 part('shoulders',sphere,softFabric,'shirt');
 part('hips',sphere,softFabric,'pants');
 part('head',sphere,bodySkin,'skin');part('hair',sphere,hair);
 part('backpack',sphere,leather);
 for(const s of ['L','R']){
  part(s+'upper',limb,softFabric,'pants');part(s+'lower',limb,softFabric,'pants');
  part(s+'arm',limb,softFabric,'shirt');part(s+'forearm',limb,softFabric,'shirt');part(s+'hand',sphere,bodySkin,'skin');
  part(s+'shoe',sphere,leather);
 }
 const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
 const gr=g.createRadialGradient(32,32,1,32,32,30);gr.addColorStop(0,'#22281b6b');gr.addColorStop(.63,'#25282035');gr.addColorStop(1,'#22261d00');
 g.fillStyle=gr;g.fillRect(0,0,64,64);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
 const plane=new T.PlaneGeometry(1,1);plane.rotateX(-Math.PI/2);
 part('contact',plane,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-3}));
 updatePedestrians(0);
}
function updatePedestrians(time){
 walkers.forEach((w,i)=>{
  const {route,scale}=w,whole=route.length*2;
  const pathProgress=((w.start+time*w.pace*w.dir)%whole+whole)%whole;
  const forward=pathProgress<route.length,along=forward?pathProgress:whole-pathProgress;
  const leg=route.legs.find(l=>along>=l.extent&&along<l.extent+l.len)||route.legs.at(-1);
  const f=(along-leg.extent)/leg.len;
  const a=lerp(leg.a[0],leg.d[0],f),z=lerp(leg.a[1],leg.d[1],f);
  const direction=Math.atan2(leg.d[0]-leg.a[0],leg.d[1]-leg.a[1])+((w.dir===1)===forward?0:Math.PI);
  const sn=Math.sin(direction),cs=Math.cos(direction);
  const x=a+w.offset*cs,zz=z-w.offset*sn;
  const floor=exteriorGrade(x,zz),gait=time*(w.pace*5.7+1.38)+w.phase,bob=.018*Math.sin(gait*2);
  const position=(out,u,y,v)=>out.set(x+scale*(cs*u+sn*v),floor+scale*y,zz+scale*(-sn*u+cs*v));
  function place(key,u,y,v,sx,sy,sz){
   position(walkerPose.position,u,y,v);walkerPose.rotation.set(0,direction,0);
   walkerPose.scale.set(scale*sx,scale*sy,scale*sz);walkerPose.updateMatrix();
   pedestrianParts[key].setMatrixAt(i,walkerPose.matrix);
  }
  function segment(key,start,end,r){
   walkerLine.copy(end).sub(start);
   walkerOrigin.copy(start).addScaledVector(walkerLine,.5);
   walkerPose.position.copy(walkerOrigin);
   walkerPose.quaternion.setFromUnitVectors(walkerUp,walkerUnit.copy(walkerLine).normalize());
   walkerPose.scale.set(r*scale,walkerLine.length()+.025,r*scale*.88);
   walkerPose.updateMatrix();pedestrianParts[key].setMatrixAt(i,walkerPose.matrix);
  }
  place('chest',0,1.16+bob,0,.183,.444,.105);
  place('shoulders',0,1.360+bob,0,.190,.075,.106);
  place('hips',0,.879+bob,0,.166,.119,.100);
  place('head',0,1.552+bob,.025,.110,.134,.101);
  place('hair',0,1.616+bob,.008,.112,.091,.102);
  place('backpack',0,1.167+bob,-.108,w.bag?.146:0,w.bag?.185:0,w.bag?.090:0);
  place('contact',0,.109,0,.79,1,.83);
  for(const [key,s] of [['L',-1],['R',1]]){
   const wave=Math.sin(gait+s*Math.PI*.50);
   const lift=Math.max(0,Math.cos(gait+s*Math.PI*.50))*.095;
   const foot=.274*wave,knee=.146*wave+.044;
   const hand=.172*wave;
   segment(key+'upper',position(walkerA,s*.089,.89+bob,0),position(walkerB,s*.094,.488+lift*.39,knee),.075);
   segment(key+'lower',position(walkerA,s*.094,.488+lift*.39,knee),position(walkerB,s*.096,.121+lift,foot),.055);
   place(key+'shoe',s*.096,.062+lift,foot+.062,.062,.061,.140);
   segment(key+'arm',position(walkerA,s*.193,1.36+bob,0),position(walkerB,s*.228,1.123+bob,-hand*.43),.054);
   segment(key+'forearm',position(walkerA,s*.228,1.123+bob,-hand*.43),position(walkerB,s*.225,.919+bob,-hand),.042);
   place(key+'hand',s*.224,.896+bob,-hand,.036,.049,.036);
  }
 });
 for(const o of Object.values(pedestrianParts))o.instanceMatrix.needsUpdate=true;
}
