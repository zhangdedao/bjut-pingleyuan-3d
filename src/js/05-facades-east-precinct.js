/* Facades with modeled wall openings and the eastern academic precinct. */
const recessLiner=m('#878783',{roughness:.88}),deepSill=m('#b4b2a6',{roughness:.75});
const sandstone=m('#b6a38d',{roughness:.93}),artMetal=m('#28282c',{metalness:.60,roughness:.52});
const whiteClad=m('#cfcdc4',{roughness:.81}),rubberRoof=m('#3e4743',{roughness:.97});
const concreteStair=m('#a2a097',{roughness:.88}), stairSteel=m('#64706d',{metalness:.53,roughness:.54});
let facadeOpenings=0;
const openFacadeProfiles=new Set(['classic','dorm','faculty','four','info','service','hotel','curve','research','student','pool','dining']);
const windowStyle={
 classic:{width:.55,height:.51,depth:.21,sill:.15,pattern:4},
 dorm:{width:.66,height:.60,depth:.23,sill:.20,pattern:3},
 faculty:{width:.62,height:.57,depth:.23,sill:.18,pattern:4},
 four:{width:.56,height:.52,depth:.24,sill:.13,pattern:5},
 info:{width:.64,height:.56,depth:.20,sill:.15,pattern:5},
 service:{width:.54,height:.51,depth:.18,sill:.14,pattern:3},
 hotel:{width:.62,height:.66,depth:.21,sill:.18,pattern:5},
 curve:{width:.65,height:.66,depth:.19,sill:.11,pattern:5},
 research:{width:.65,height:.58,depth:.23,sill:.18,pattern:5},
 student:{width:.68,height:.61,depth:.20,sill:.14,pattern:4},
 pool:{width:.65,height:.63,depth:.24,sill:.13,pattern:4},
 dining:{width:.72,height:.62,depth:.16,sill:.12,pattern:4}
};
function facadeBatch(){
 const positions=[],uv=[],indices=[];
 return {
  add(q,tex){
   const i=positions.length/3;
   for(const p of q)positions.push(...p);
   uv.push(...tex);indices.push(i,i+2,i+1,i,i+3,i+2);
  },
  insert(material,place,cast){
   if(!indices.length)return;
   const item=mesh(positions,uv,material,indices,cast);
   item.userData.place=place;modelMeshes.push(item);
  }
 };
}
function fitWindowDoor(p,wx,y,ht,wide,depth,angle,style,f,j,door,salt,suppress=false){
 const roll=rnd();
 if(suppress){if(!door&&roll>.77){rnd();rnd();rnd();}return;}
 const deep=-depth+.036,[x,,z]=p(wx,y,deep);
 const frame=door?M.carbon:M.frame;
 b(frame,x,y,z,wide+.040,ht+.035,.10,angle,null,false);
 const g=roll<.035&&f>0?windowLit:roll<.20?darkGlass:glassM[(f+j+salt)%glassM.length];
 const split=wide>1.2||door,wp=wide-(door?.16:.105);
 for(const side of split?[-1,1]:[0]){
  const [u,,v]=p(wx+side*wp*.25,y,deep+.060);
  b(g,u,y,v,split?wp*.5-.026:wp,ht-(door?.19:.11),.035,angle,null,false);
 }
 if(split){
  const [a,,d]=p(wx,y,deep+.093);
  b(frame,a,y,d,door?.084:.061,ht+.012,.089,angle,null,false);
 }
 if(ht>1.4&&!door){
  const [a,,d]=p(wx,y+.16,deep+.092);
  b(frame,a,y+.16,d,wide,.042,.080,angle,null,false);
 }
 if(!door&&roll>.77){
  const curtainHeight=ht*(.54+rnd()*.23),cw=wide*(.20+rnd()*.15),off=(rnd()>.53?1:-1)*(wide-cw)*.46;
  const [a,,d]=p(wx+off,y,deep+.085);
  b(curtains[(f+salt)%curtains.length],a,y+(ht-curtainHeight)*.40,d,cw,curtainHeight,.013,angle,null,false);
 }
 if(door){
  for(const s of [-1,1]){
   const [a,,d]=p(wx+s*.11,y,deep+.146);
   b(M.steel,a,y-.19,d,.029,.36,.038,angle,null,false);
  }
  const [a,,d]=p(wx,0,.27);
  b(deepSill,a,.099,d,wide+.30,.16,.82,angle,null,false);
  const [a1,,d1]=p(wx,0,.32);
  b(stairSteel,a1,.17,d1,wide+.28,.024,.024,angle,null,false);
 }else{
  const [a,,d]=p(wx,y-ht*.5,.037);
  b(deepSill,a,y-ht*.5-.017,d,wide+.18,.063,style.sill+.21,angle,null,false);
 }
}
function recessedFacade(o,style,options={}){
 const [defaultBody,defaultTop,trim,floor,bay]=style;
 const body=options.body||defaultBody,top=options.top||defaultTop,r=o.polygon,h=o.h;
 const spec=windowStyle[o.profile]||windowStyle.classic,wall=facadeBatch(),detail=facadeBatch();
 const salt=parseInt(o.id.slice(-4).replace(/\D/g,''),10)||3;
 const floors=o.levels||Math.max(1,Math.round(h/floor));
 const baseY=options.baseY||0;
 const base=baseY+Math.min(.69,(h-baseY)*.091),topLine=h-Math.min(.61,(h-baseY)*.078),step=(topLine-base)/floors;
 for(let ringIndex=0;ringIndex<r.length;ringIndex++){
  const ring=r[ringIndex];
  for(let i=0;i<ring.length;i++){
   const a=ring[i],d=ring[(i+1)%ring.length],dx=d[0]-a[0],dz=d[1]-a[1],len=Math.hypot(dx,dz);
   if(len<.12)continue;
   const ux=dx/len,uz=dz/len,nx=uz,nz=-ux,angle=-Math.atan2(dz,dx);
   const p=(t,y,q=0)=>[a[0]+ux*t+nx*q,y,a[1]+uz*t+nz*q];
   const cropped=options.replaceEvidenceRange?.(a,d,nx,nz,len);
   const drawWall=(x0,y0,x1,y1)=>{
    if(options.advanceOnly||x1-x0<.015||y1-y0<.015)return;
    wall.add([p(x0,y0),p(x1,y0),p(x1,y1),p(x0,y1)],[x0/2.5,y0/2.5,x1/2.5,y0/2.5,x1/2.5,y1/2.5,x0/2.5,y1/2.5]);
   };
   const panel=(x0,y0,x1,y1)=>{
    if(!cropped){drawWall(x0,y0,x1,y1);return;}
    drawWall(x0,y0,Math.min(x1,cropped[0]),y1);
    drawWall(Math.max(x0,cropped[1]),y0,x1,y1);
   };
   if(options.openEdge?.(a,d,nx,nz,len))continue;
   if(len<3.2||options.blind?.(a,d,nx,nz,len)){panel(0,baseY,len,h);continue;}
   const edge=Math.min(3,len*.056),segments=Math.max(1,Math.round((len-2*edge)/bay)),segment=(len-2*edge)/segments;
   const width=segment*spec.width,wh=Math.min(step*.77,step*spec.height+.12),sd=spec.depth;
   panel(0,baseY,len,base);panel(0,topLine,len,h);
   for(let f=0;f<floors;f++){
    const y0=options.floorEdges?Math.max(base,options.floorEdges[f]):base+step*f;
    const y1=options.floorEdges?Math.min(topLine,options.floorEdges[f+1]):y0+step;
    const cy=y0+(y1-y0)*.57;
    let prev=0;
    for(let j=0;j<segments;j++){
     const x=edge+(j+.5)*segment;
     const door=f===0&&j===Math.round(segments*.47)&&len>14&&nz>.37&&options.doors!==false;
     const blank=!door&&segments>5&&((j+salt+i)%11===0||o.profile==='four'&&(j+2*(salt%4))%16===0);
     if(blank)continue;
     if(options.advanceOnly){fitWindowDoor(p,0,0,0,0,0,angle,spec,f,j,door,salt,true);continue;}
     const ww=door?Math.min(segment*.86,2.65):width*(j%spec.pattern===spec.pattern-1?.73:1);
     const from=x-ww*.5,to=x+ww*.5,yb=door?y0:y0+step*.57-wh/2,yt=door?Math.min(y0+2.60,y1-.16):cy+wh/2;
     if(cropped&&from<cropped[1]+.10&&to>cropped[0]-.10){
      fitWindowDoor(p,x,(yb+yt)*.5,yt-yb,ww,sd,angle,spec,f,j,door,salt,true);
      continue;
     }
     panel(prev,y0,from,y1);panel(from,y0,to,yb);panel(from,yt,to,y1);prev=to;
     const l0=p(from,yb),r0=p(to,yb),r1=p(to,yt),l1=p(from,yt);
     const il0=p(from,yb,-sd),ir0=p(to,yb,-sd),ir1=p(to,yt,-sd),il1=p(from,yt,-sd);
     const revealTex=[0,0,1,0,1,1,0,1];
     detail.add([il0,l0,l1,il1],revealTex);detail.add([r0,ir0,ir1,r1],revealTex);
     detail.add([l0,il0,ir0,r0],revealTex);detail.add([l1,r1,ir1,il1],revealTex);
     fitWindowDoor(p,x,(yb+yt)*.5,yt-yb,ww,sd,angle,spec,f,j,door,salt);
     facadeOpenings++;
     if(o.profile==='dorm'&&f>0&&(j+(f%3)*2+i+salt)%5===0){
      const [vx,,vz]=p(Math.min(to+.28,len-.65),yb-.35,.29);
      b(M.offwhite,vx,yb-.35,vz,.61,.41,.37,angle);
      const [gx,,gz]=p(Math.min(to+.28,len-.65),yb-.35,.488);
      b(M.frame,gx,yb-.35,gz,.49,.272,.029,angle,null,false);
      for(let q=-2;q<=2;q++)b(M.steel,gx,yb-.35+q*.045,gz+.008,.471,.009,.018,angle,null,false);
     }
    }
    panel(prev,y0,len,y1);
    if(!options.advanceOnly&&(o.profile==='curve'||o.profile==='student'||o.profile==='research')){
     const [x,,z]=p(len/2,y0,.068);
     b(trim,x,y0,z,len-.10,.095,.196,angle,null,false);
    }
   }
   if(!options.advanceOnly&&ringIndex===0&&len>4){
    const left=cropped?.[0]??len,right=cropped?.[1]??len;
    for(const [l,r] of [[0,left],[right,len]])if(r-l>.12){
    const [x,,z]=p((l+r)*.50,(baseY+base)*.5,.079);
    b(o.profile==='four'?M.ochre:deepSill,x,baseY+(base-baseY)*.51,z,r-l-.09,(base-baseY)*.95,.175,angle,null,false);
    }
   }
  }
 }
 if(options.advanceOnly)return;
 wall.insert(body,o.id,true);
 recessLiner.side=T.DoubleSide;
 detail.insert(recessLiner,o.id,true);
 const roofing=options.roofHoles?[...r,...options.roofHoles]:r;
 const roof=plate(roofing,h,top,7);roof.castShadow=true;roof.userData.place=o.id;modelMeshes.push(roof);
 rim(r[0],trim,h+.23,.23,.49);
 for(const hole of options.roofHoles||[]){
  prism([hole.slice().reverse()],h-10.6,10.6,recessLiner,null);
  plate([hole],h-10.5,rubberRoof,5);
  rim(hole,trim,h+.18,.24,.36);
 }
 if(options.equipment!==false)roofDetails(roofing,h,o.profile,.69);
 return roof;
}
const rectangle=(x0,z0,x1,z1)=>[[x0,z0],[x1,z0],[x1,z1],[x0,z1]];
function modeledRoofPlant(x,z,y,dir=0,width=3.5){
 const pos=(u,v)=>local(x,z,dir,u,v);
 const [px,pz]=pos(0,0);
 b(rubberRoof,px,y+.05,pz,width+1.08,.10,1.63,dir);
 b(M.pale,px,y+.52,pz,width,.79,1.10,dir);
 b(M.trim,px,y+.951,pz,width+.13,.09,1.18,dir);
 for(const s of [-1,1])for(let k=0;k<9;k++){
  const [a,d]=pos(0,s*.568);
  b(stairSteel,a,y+.34+k*.048,d,width-.34,.014,.024,dir,null,false);
 }
 for(let u=-width*.35;u<=width*.39;u+=1.13){
  const [a,d]=pos(u,0);
  rod(stairSteel,a,y+.998,d,.295,.045);
  rod(M.carbon,a,y+1.028,d,.191,.018,false);
 }
}
function thirdTeaching(o){
 const holes=[];
 for(const x of [-114,-70,-28])for(const z of [-33,-13])holes.push(rectangle(x-13,z-4.15,x+12,z+4.50));
 recessedFacade(o,facadeStyles.faculty,{body:M.pale,top:M.roof,roofHoles:holes,equipment:false});
 for(const hole of holes){
  const [x0,z0,x1,z1]=boxOf(hole);
  for(const zz of [z0+.17,z1-.17])for(let x=x0+1.25;x<x1-1;x+=2.45)b(darkGlass,x,o.h-3.14,zz,1.63,2.26,.21,0,null,false);
 }
 for(const x of [-130,-88,-48,-9])modeledRoofPlant(x,-3,o.h,0,4.1);
}
function fourthEndStair(o){
 // The west gable is the only inclined side of the surveyed footprint.
 const [north,south]=[...o.polygon[0]].sort((a,b)=>a[0]-b[0]).slice(0,2).sort((a,b)=>a[1]-b[1]);
 const dx=south[0]-north[0],dz=south[1]-north[1],angle=Math.atan2(dx,dz);
 const cx=(north[0]+south[0])/2,cz=(north[1]+south[1])/2,span=Math.hypot(dx,dz);
 const xy=(u,v)=>local(cx,cz,angle,u,v);
 const pt=(u,v,y)=>{const [x,z]=xy(u,v);return [x,y,z];};
 function block(mat,u,v,y,width,depth,height){
  const [x,z]=xy(u,v);b(mat,x,y,z,width,height,depth,angle);
 }
 const depth=4.3,h=o.h,landingDepth=2.52,halfRun=span/2-landingDepth-.72;
 const storey=(h-1.65)/o.levels,treads=22;
 block(M.carbon,depth+.15,0,h*.49,.24,span-.36,h*.98);
 const a=xy(depth-.03,-span*.48),d=xy(depth-.03,span*.48);
 glazedPanel(a[0],a[1],d[0],d[1],.52,h-1.75,{bay:2.7,floor:storey,fin:M.frame,depth:.16});
 for(const side of [-1,1])block(M.coral,depth/2,side*(span/2-.48),h/2,depth+1.1,.96,h);
 block(M.coral,depth/2,0,h-.55,depth+1.18,span,1.10);
 for(let level=0;level<=o.levels;level++){
  const y=.24+level*storey,side=level%2?1:-1;
  const v=side*(halfRun+landingDepth/2);
  block(M.pale,depth/2,v,y-.08,depth,landingDepth,.25);
  block(M.pale,.13,v,y+.47,.24,landingDepth,1.10);
  if(level===o.levels)break;
  const start=side*halfRun,end=-start,tread=2*halfRun/treads;
  for(let j=0;j<treads;j++){
   const t=(j+.5)/treads;
   block(concreteStair,depth/2,lerp(start,end,t),y+storey*t-.07,depth-.35,tread+.018,.16);
  }
  beam(M.pale,pt(.14,start,y+.43),pt(.14,end,y+storey+.43),.22,.88);
  beam(stairSteel,pt(.13,start,y+.94),pt(.13,end,y+storey+.94),.058,.062,false);
 }
 return south;
}
function fourthNameplate(x,y,z){
 const canvas=document.createElement('canvas');canvas.width=250;canvas.height=1000;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#f1eee2';ctx.textBaseline='middle';ctx.textAlign='center';
 ctx.font='bold 142px "Microsoft YaHei", sans-serif';
 [...'第四教学楼'].forEach((ch,i)=>ctx.fillText(ch,159,99+i*195));
 ctx.save();ctx.translate(43,495);ctx.rotate(Math.PI/2);
 ctx.font='bold 49px Arial,sans-serif';ctx.fillText('NO. 4 TEACHING BLDG.',0,0,925);ctx.restore();
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
 const plate=new T.Mesh(new T.PlaneGeometry(3.45,13.8),new T.MeshBasicMaterial({map,transparent:true,alphaTest:.18}));
 plate.position.set(x,y,z);world.add(plate);
}
function fourthTeaching(o){
 const [x0,z0,x1,z1]=o.bb,h=o.h,cz=(z0+z1)/2;
 recessedFacade(o,facadeStyles.four,{body:M.coral,top:M.roof,equipment:false,
  openEdge:(a,d,nx)=>nx<-.70&&Math.max(a[0],d[0])<x0+10.2});
 const gableSouth=fourthEndStair(o);
 for(const s of [-1,1]){
  const z=s>0?z1:z0;
  for(const x of (s>0?[x0+41,x0+68,x1-5.1]:[x0+14.5,x0+41,x0+68,x1-5.1])){
   b(M.ochre,x,h*.52,z+s*.42,1.37,h*.95,1.22);
   for(let i=0;i<2;i++)b(M.trim,x+(i-.5)*.31,h*.54,z+s*1.08,.044,h*.88,.046,0,null,false);
  }
 }
 for(const x of [x0+11,x0+25,x0+56,x0+67,x1-23])modeledRoofPlant(x,cz-5.35,h,0,6.4);
 for(let x=x0+7;x<x1-4;x+=10.65)b(M.trim,x,h+.58,cz+5.75,2.17,1.16,2.35);
 const nameX=gableSouth[0]+4.5;
 b(M.coral,nameX,h*.54,z1+.46,8.9,h*.91,.88);
 fourthNameplate(nameX,h*.64,z1+.93);
}
function academicResearchWing(o){
 const [x0,z0,x1,z1]=o.bb,h=o.h,x=(x0+x1)/2,z=(z0+z1)/2;
 const isLife=o.id==='442376592';
 recessedFacade(o,facadeStyles.four,{body:isLife?M.ochre:M.coral,top:M.roof,equipment:false});
 const atWidth=x1-x0;
 for(const u of [-.33,.18,.41]){
  const xx=x+u*atWidth;
  b(M.ochre,xx,h*.54,z1+.54,1.84,h*.91,1.28);
 }
 for(let x=x0+6.4;x<x1-3;x+=6.9)modeledRoofPlant(x,z-3.65,h,0,3.76);
 for(let x=x0+7.3;x<x1-4;x+=11.2){
  b(M.pale,x,h+.62,z+4.3,5.3,1.12,3.5);
  b(stairSteel,x,h+1.195,z+4.34,3.75,.069,2.1);
 }
 if(o.id!=='442376589')sign(o.name,10,2.0,x+atWidth*.15,4.65,z1+.79,0,'#e6dacb');
}
function campusHospital(o){
 const [x0,z0,x1,z1]=o.bb,w=x1-x0,d=z1-z0,x=(x0+x1)/2;
 // The 22 m datum is the published overall height. Proportions below come from the north/south elevations.
 const eave=o.h*133/156,roofZ=(z0+z1)/2,screenWidth=w*.208,screenX=x;
 const stone=M_EXTRA.grayStone,white=M_EXTRA.whiteFrame;
 recessedFacade({...o,h:eave},[stone,M.roof,M.frame,3.75,3.58,.52,.52],{body:stone,top:M.roof,equipment:false});
 const low=rectangle(x-w*.326,roofZ-d*.39,x+w*.326,roofZ+d*.39);
 const high=rectangle(x-w*.232,roofZ-d*.26,x+w*.232,roofZ+d*.26);
 const roof=facadeBatch(),uv=[0,0,1,0,1,1,0,1];
 for(let i=0;i<4;i++){
  const j=(i+1)%4;
  roof.add([[low[i][0],eave,low[i][1]],[low[j][0],eave,low[j][1]],[high[j][0],o.h,high[j][1]],[high[i][0],o.h,high[i][1]]],uv);
 }
 roof.insert(M.roof,o.id,true);
 const cap=plate([high],o.h,M.roof);cap.userData.place=o.id;modelMeshes.push(cap);
 const screenZ=z0-.74,base=3.72,top=o.h-.13;
 // Thin white lattice stays in front of the glazed central bay on the north elevation.
 glazedPanel(screenX-screenWidth/2,screenZ+.12,screenX+screenWidth/2,screenZ+.12,base,top-base,{bay:1.64,floor:3.55,fin:M.steel});
 for(let i=0;i<=5;i++)b(white,screenX,lerp(base,top,i/5),screenZ,screenWidth+.12,.12,.26);
 for(let dx=-screenWidth/2;dx<=screenWidth/2;dx+=.38)b(white,screenX+dx,(base+top)/2,screenZ,.049,top-base,.12,0,null,false);
 for(let y=base+.36;y<top;y+=.44)b(white,screenX,y,screenZ,.99*screenWidth,.040,.082,0,null,false);
 sign('北京工业大学医院',screenWidth*.86,.80,screenX,top-2.82,screenZ-.15,Math.PI,'#833a39');
 // The ground plan shows a single central canopy with a glazed opening. Leave the space under the glazing open.
 const canopyW=w*.202,depth=w*.223,cy=3.96,cz=z0-depth/2+.10;
 const halfX=canopyW/2,halfZ=depth/2,gx=canopyW*.214,gz=depth*.221;
 for(const s of [-1,1]){
  b(M.frame,x+s*(halfX-.10),cy,cz,.20,.23,depth);
  b(M.frame,x,cy,cz+s*(halfZ-.10),canopyW,.23,.20);
  const px=x+s*(halfX-.54),pz=cz-halfZ+1.0;
  b(M.frame,px,cy/2,pz,.96,cy,1.68);
  addLandscapeBlock(px,pz,.96,1.68);
 }
 for(let offset=-halfZ+.24;offset<halfZ-.12;offset+=.32){
  if(Math.abs(offset)<=gz+.06){
   const side=halfX-gx;
   for(const s of [-1,1])b(M.ochre,x+s*(gx+side/2),cy,cz+offset,side,.114,.15,0,null,false);
  }else b(M.ochre,x,cy,cz+offset,canopyW-.18,.114,.15,0,null,false);
 }
 const pyramid=pyramidSkylight(x,cz,gx,gz,cy+.06,1.18/Math.min(gx,gz));
 pyramid.name='校医院北侧雨篷玻璃采光锥';pyramid.userData.place=o.id;
 // Repeat short lattice piers rather than a continuous solid wall across the arcades.
 for(const s of [-1,1]){
  const inner=halfX+.35,outer=w/2-.65,count=s<0?5:6,step=(outer-inner)/count;
  for(let j=0;j<=count;j++){
   const px=x+s*(inner+j*step),pz=z0-2.35;
   for(let row=0;row<16;row++)for(let cell=0;cell<2;cell++){
    b(M.brick,px+(cell-.5)*.40+(row%2-.5)*.065,.106+row*.178,pz,.34,.15,.36,0,null,false);
   }
   addLandscapeBlock(px,pz,.78,.39);
  }
  b(M.brick,x+s*(inner+outer)/2,2.98,z0-2.35,outer-inner+.76,.31,.42);
 }
 // South elevation: horizontal aluminium sunshades frame a vertically continuous glazed centre.
 const southW=w*.193,southZ=z1+.37;
 glazedPanel(x-southW/2,southZ,x+southW/2,southZ,.14,eave-.15,{bay:1.5,floor:(eave-.15)/5,fin:M.steel});
 for(let i=2;i<=5;i++){
  const y=eave*i/5-.17;
  b(white,x,y,southZ+.28,southW+.26,.20,.72);
 }
 b(M.frame,x,3.80,southZ+.83,southW+.62,.19,2.05);
}

function artBlock(o){
 // 艺术楼：严格分块、无重叠体量设计（底层红砖基座 + 西段棕红百叶体块 + 中部竖向玻璃中庭 + 东段白石材5×6深凹窗 + 顶冠）
 const [x0,z0,x1,z1]=o.bb,cx=(x0+x1)/2,zFront=z1,h=o.h;
 const splitW=cx+1.6, atriumEnd=cx+6.8, baseH=6.40, crownBase=h-3.35;
 const body=(mat,ax,az,bx,bz,y0,y1)=>{
  const m=prism([rectangle(ax,az,bx,bz)],y0,y1-y0,mat,mat);
  m.userData.place=o.id;modelMeshes.push(m);return m;
 };
 // 1. 底层暖红砖基座（y: 0..6.40），居中留出微退进门厅
 body(M.brick,x0,z0,x1,zFront-.10,0,baseH);
 // 2. 中部三段互不重叠体块（y: 6.44 .. h-2.39）
 // The architect's sunlit view shows a red soffit and blade edges; the
 // university's backlit view shows a dark screen beneath the light stone.
 const screenTop=h-5.7,west=x0+.45,east=splitW-.12;
 const rear=z0+.42,front=zFront-.64;
 body(artMetal,west,rear,east,front,baseH+.04,screenTop);
 const southLine=t=>{
  const y=lerp(baseH+.09,screenTop,t);
  return [[west-lerp(1.10,.26,t),y,front+lerp(2.35,1.55,t)],
   [east,y,front+lerp(.63,1.04,t)]];
 };
 const westEnd=t=>[west-lerp(.08,.33,t),lerp(baseH+.09,screenTop,t),rear+.12];
 const boxUV=[0,0,1,0,1,1,0,1],faces=facadeBatch();
 const [sw0,se0]=southLine(0),[sw1,se1]=southLine(1),nw0=westEnd(0),nw1=westEnd(1);
 const red=M_EXTRA.rustRed,backShell=facadeBatch();
 // The deep backing keeps the dark band readable after individual blades become subpixel.
 backShell.add([se0,sw0,sw1,se1],boxUV);backShell.add([sw0,nw0,nw1,sw1],boxUV);
 backShell.insert(artMetal,o.id,true);
 faces.add([nw0,sw0,se0,[east,sw0[1],rear]],boxUV);faces.insert(red,o.id,true);
 const blades=45;
 for(let j=0;j<=blades;j++){
  const t=j/blades,[sw,se]=southLine(t),nw=westEnd(t);
  // The two blade planes follow the corner twist and retain warm reflected light below each lip.
  beam(artMetal,[sw[0]-.10,sw[1],sw[2]+.10],[se[0],se[1],se[2]+.10],.25,.082,false);
  beam(red,[sw[0]-.10,sw[1]-.046,sw[2]+.16],[se[0],se[1]-.046,se[2]+.16],.15,.042,false);
  beam(artMetal,[nw[0]-.10,nw[1],nw[2]],[sw[0]-.10,sw[1],sw[2]+.10],.25,.082,false);
  beam(red,[nw[0]-.16,nw[1]-.046,nw[2]],[sw[0]-.16,sw[1]-.046,sw[2]+.10],.15,.042,false);
 }
 // The recess immediately below the inscription is visible between the dark screen and the crown.
 const openingL=west+3.1,openingR=west+16.9;
 body(whiteClad,west,rear,east,front-2.65,screenTop,crownBase);
 body(whiteClad,west,front-2.65,openingL,front,screenTop,crownBase);
 body(whiteClad,openingR,front-2.65,east,front,screenTop,crownBase);
 glazedPanel(openingL,front-2.51,openingR,front-2.51,screenTop+.08,crownBase-screenTop-.13,{bay:2.5,floor:4,fin:M.frame});
 // 中段竖向玻璃中庭（内退至 zFront-1.35）
 body(M.carbon,splitW+.12,z0+.80,atriumEnd-.12,zFront-1.60,baseH+.04,crownBase-.04);
 glazedPanel(splitW+.25,zFront-1.38,atriumEnd-.25,zFront-1.38,baseH+.2,crownBase-baseH-.5,{bay:1.6,floor:3.4,fin:M.frame,depth:.20,probe:'art'});
 // 东段白色石材体块 + 南面 5×6 整齐深凹方窗（外突出墙体放置，零共面闪烁）
 body(whiteClad,atriumEnd,z0+.40,x1-.30,zFront-.60,baseH+.04,crownBase-.04);
 for(let r=0;r<5;r++)for(let c=0;c<6;c++){
  const wx=lerp(atriumEnd+2.4,x1-2.2,c/5), wy=baseH+1.65+r*2.82;
  b(M.carbon,wx,wy,zFront-.56,1.56,1.56,.14,0,null,false);
  b(glassM[(r+c)%4],wx,wy,zFront-.47,1.34,1.34,.08,0,null,false);
 }
 // 北立面整齐横向窗带
 for(let r=0;r<5;r++){
  const wy=baseH+1.65+r*2.82;
  b(M.carbon,cx,wy,z0+.32,(x1-x0)*.82,1.25,.14,0,null,false);
  b(glassM[r%4],cx,wy,z0+.24,(x1-x0)*.80,1.02,.08,0,null,false);
 }
 // 3. 顶部统一白色石材檐口冠帽（y: h-2.35 .. h）
 body(whiteClad,x0+.30,z0+.40,x1-.30,zFront-.60,crownBase,h);
 b(M.darker,cx,h+.04,(z0+zFront)/2,(x1-x0)*.90,.06,(zFront-z0)*.82,0,null,false);
 // 4. 一层正门通透玻璃门厅与独立前方大台阶（严密止于 zFront+0.08 之外，不撞入底座）
 glazedPanel(x0+6.0,zFront+.02,cx+9.2,zFront+.02,.20,5.2,{bay:1.6,fin:M.frame,floor:3.4,probe:'art'});
 // The west-side stairs to the activity deck are built together with the platform.
 // 5. 右上角“艺术楼”招牌置于顶部白墙冠帽外侧 +0.16m
 sign('艺 术 楼',10.5,2.5,x0+10.5,h-1.05,zFront-.42,0,'#2e3a37');
 sign('ART & DESIGN BLDG.',11.8,1.0,x0+10.5,h-2.32,zFront-.41,0,'#2e3a37');
 for(const x of [x0+9,x0+17,x0+25,x1-7.2])modeledRoofPlant(x,z0+9.8,h+.06,0,5.1);
 for(const x of [x0+12,x0+21,x0+33])modeledRoofPlant(x,z0+19.8,h+.06,0,4.1);
}
// CADG drawing 14042, enlarged to 1198 x 624. The affine fit uses the four
// surveyed teaching wings. Deck and workshop heights are section-based estimates.
const eastDeck={
 y:5.4,
 world:([u,v])=>[.30885892*u+.00046010*v+96.93408425,-.00122967*u+.30507697*v-54.84857635],
 rings:[],studioWalls:[],steps:null
};
function eastDeckAt(x,z){
 if(!eastDeck.bounds||!intersectRect(eastDeck.bounds,x,z))return null;
 return inPoly(x,z,eastDeck.rings)?eastDeck.y:null;
}
function buildEastActivityDeck(){
 const {world:fromPlan,y}=eastDeck;
 const mapped=ring=>ring.map(fromPlan);
 // The traced area is the continuous central platform, reaching the west
 // edge of the science group. Separate eastern roof terraces are outside this reconstruction.
 const outline=mapped([[314,158],[531,158],[531,187],[615,187],[615,200],[665,200],
  [665,158],[688,158],[688,266],[716,266],[716,294],[668,294],[668,378],
  [590,378],[590,348],[560,348],[560,324],[472,324],[472,348],[413,348],
  [413,435],[383,435],[384,401],[351,347],[351,326],[381,328],[386,295],[351,285],[351,245]]);
 const opening=mapped([[359,189],[440,189],[440,211],[413,211],[413,241],[375,241]]).reverse();
 eastDeck.rings=[outline,opening];eastDeck.bounds=boxOf(outline);
 keepOpen(outline);
 const slab=prism(eastDeck.rings,y-.47,.47,M.pale,M.paver);
 registerCampusShell(locations.get('442376590'),slab);
 slab.name='东区教学组团 · 二层活动平台';
 const soffit=plate(eastDeck.rings,y-.471,M.ivory);soffit.material=soffit.material.clone();soffit.material.side=T.DoubleSide;
 soffit.userData.place='442376590';
 const guard=(a,d)=>{
  for(const h of [.52,1.06])beam(M.steel,[a[0],y+h,a[1]],[d[0],y+h,d[1]],.055,.06,false);
  const count=Math.ceil(Math.hypot(d[0]-a[0],d[1]-a[1])/2.5);
  for(let j=0;j<count;j++)rod(M.steel,lerp(a[0],d[0],j/count),y+.53,lerp(a[1],d[1],j/count),.036,1.06,false);
 };
 for(let i=0;i<opening.length;i++)guard(opening[i],opening[(i+1)%opening.length]);
 for(const [a,d] of [[22,23],[23,24],[24,25],[25,26],[26,27],[27,0],[15,16],[16,17],[5,6],[6,7],[12,13]])guard(outline[a],outline[d]);
 // Steps run along the west side of the art building, from the south square.
 const landing=fromPlan([398,433]),foot=fromPlan([390,518]);
 const run=Math.hypot(foot[0]-landing[0],foot[1]-landing[1]);
 const angle=Math.atan2(foot[0]-landing[0],foot[1]-landing[1]),width=8.3;
 const sx=(foot[0]+landing[0])/2,sz=(foot[1]+landing[1])/2;
 stepPlaza(sx,sz,y,width,run,angle,30,concreteStair);
 keepOpen(rectangle(-width/2,-run/2,width/2,run/2).map(([u,v])=>local(sx,sz,angle,u,v)));
 eastDeck.steps={landing,foot,width};
 for(const side of [-1,1]){
  const a=local(sx,sz,angle,side*width/2,-run/2),d=local(sx,sz,angle,side*width/2,run/2);
  beam(M.brick,[a[0],y+.32,a[1]],[d[0],.42,d[1]],.47,.69);
  beam(stairSteel,[a[0],y+.96,a[1]],[d[0],1.03,d[1]],.061,.065,false);
 }
 // First-floor access is retained under the spans. Supports are omitted on mapped road surfaces.
 for(const p of [[353,176],[518,177],[604,204],[674,244],[712,280],[649,363],[577,424],[395,386],[443,307],[548,311]]){
  const [x,z]=fromPlan(p);
  if(nearHard(x,z,.75)||eastDeckAt(x,z)===null)continue;
  b(M.pale,x,(y-.47)/2,z,.82,y-.47,.86);
  addLandscapeBlock(x,z,.88,.92);
 }
 // The middle opening in each plan is a courtyard at platform level. It
 // remains distinct from the group's underground courts described by the architect.
 const studios=[
  {outside:[[415,214],[501,213],[501,274],[414,297]],court:[[444,242],[472,242],[473,269],[445,269]],portal:2,accent:M_EXTRA.podGreen,heights:[6.0,6.55,5.3,5.05]},
  {outside:[[515,188],[614,187],[614,261],[528,270]],court:[[550,215],[588,216],[586,243],[558,248]],portal:2,accent:M_EXTRA.podRed,heights:[5.15,5.75,6.55,5.45]},
  {outside:[[578,286],[650,279],[663,375],[588,378]],court:[[591,311],[625,309],[625,345],[593,345]],portal:3,accent:M_EXTRA.podOrange,heights:[5.9,6.55,5.2,5.6]}
 ];
 const uv=[0,0,1,0,1,1,0,1],point=(p,ht)=>[p[0],ht,p[1]],blend=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
 const facade=facadeBatch(),roofs=facadeBatch();
 for(const studio of studios){
  const outer=mapped(studio.outside),inner=mapped(studio.court),color=facadeBatch();
  for(let i=0;i<4;i++){
   const j=(i+1)%4,hasEntry=i===studio.portal;
   const spans=hasEntry?[[0,.35,false],[.35,.64,true],[.64,1,false]]:[[0,1,false]];
   for(const [a,d,overDoor] of spans){
    const quad=[blend(outer[i],outer[j],a),blend(outer[i],outer[j],d),blend(inner[i],inner[j],d),blend(inner[i],inner[j],a)];
    const ha=y+lerp(studio.heights[i],studio.heights[j],a),hd=y+lerp(studio.heights[i],studio.heights[j],d);
    const top=[ha,hd,hd-.28,ha-.28],low=y+(overDoor?3.4:0);
    roofs.add(quad.map((p,k)=>point(p,top[k])),uv);
    for(let k=0;k<4;k++){
     const l=(k+1)%4;
     // A portal has a colored ceiling and reveals, with an open route at deck height.
     if(overDoor&&(k===1||k===3))continue;
     const surface=hasEntry&&!overDoor&&((k===1&&a===0)||(k===3&&d===1))?color:facade;
     surface.add([point(quad[k],low),point(quad[l],low),point(quad[l],top[l]),point(quad[k],top[k])],uv);
    }
    if(overDoor)color.add([...quad].reverse().map(p=>point(p,low)),uv);
    else eastDeck.studioWalls.push({ring:quad,bounds:boxOf(quad)});
   }
  }
  color.insert(studio.accent,'442376590',false);
 }
 facade.insert(artMetal,'442376590',true);roofs.insert(M.carbon,'442376590',true);
}

function buildAcademicLinks(){
 // 东端连接体与西侧平台分别建模。
 function skyTrussBridge(x,z,w,d,yLevels){
  const alongX=w>d, len=alongX?w:d, bw=alongX?d:w;
  for(const y of yLevels){
   b(M.pale,x,y,z,w,.42,d);
   b(M.steel,x,y+3.6,z,w,.36,d);
   for(const s of [-1,1]){
    const a=alongX?[x-len/2,y,z+s*bw/2]:[x+s*bw/2,y,z-len/2];
    const q=alongX?[x+len/2,y,z+s*bw/2]:[x+s*bw/2,y,z+len/2];
    beam(M.steel,a,q,.22,.22);
    beam(M.steel,[a[0],y+3.6,a[2]],[q[0],y+3.6,q[2]],.22,.22);
    const segs=Math.max(4,Math.round(len/4.5));
    for(let i=0;i<=segs;i++){
     const px=lerp(a[0],q[0],i/segs), pz=lerp(a[2],q[2],i/segs);
     rod(M.steel,px,y+1.8,pz,.09,3.6);
     if(i<segs){
      const nx=lerp(a[0],q[0],(i+1)/segs), nz=lerp(a[2],q[2],(i+1)/segs);
      beam(M.steel,[px,y,pz],[nx,y+3.6,nz],.10,.10,false);
     }
    }
   }
  }
 }
 // 四教东端-理科楼西端、理科楼-生命楼、生命楼-环能楼双层钢桁架连桥
 skyTrussBridge(290.85,-19.5,15.4,5.2,[5.4,17.4]);
 skyTrussBridge(378.0,8.9,5.4,30.4,[5.4,17.4]);
 skyTrussBridge(378.0,67.3,5.4,32.6,[5.4,17.4]);
 buildEastActivityDeck();
 // 首层街巷与上部工作室平台分层显示。
 for(const [x,z,w,d] of [[214.4,27.5,5.2,32.0],[307.5,12.0,5.0,32.0],[309.2,67.2,5.2,32.0]]){
  b(M.plaza,x,.08,z,w,.14,d);
 }
}
