/* Leaf clusters carry their own silhouettes and vein texture at every scale. */
const leafAtlases={},leafMaterials={};
const leafTint={
 ginkgo:['#78943f','#92a846','#6f8d44','#829d48','#66813f'],
 court:['#6d8645','#7e9651','#596d36','#8ba154','#708941'],
 park:['#536e43','#65814a','#526940','#798b4e','#44623a'],
 conifer:['#3e5b3c','#58704a','#4f6946','#344e31','#61764a']
};
function leafAtlas(type){
 const c=document.createElement('canvas');c.width=c.height=768;
 const g=c.getContext('2d'),pal=leafTint[type],q=384;
 function blade(x,y,l,w,angle,palette,fan=false,depth=.65){
  g.save();g.translate(x,y);g.rotate(angle);
  const src=new T.Color(palette),bright=src.clone().multiplyScalar(1.25).getStyle(),dark=src.clone().multiplyScalar(depth).getStyle();
  const gr=g.createLinearGradient(-w,0,w,-l);gr.addColorStop(0,dark);gr.addColorStop(.58,palette);gr.addColorStop(1,bright);g.fillStyle=gr;
  g.beginPath();g.moveTo(0,0);
  if(fan){
   g.bezierCurveTo(-w*.23,-l*.4,-w*.9,-l*.50,-w,-l*.73);g.bezierCurveTo(-w*.84,-l*1.06,-w*.45,-l*1.10,-w*.12,-l*.91);
   g.quadraticCurveTo(.12*w,-l*.94,.15*w,-l*1.04);g.bezierCurveTo(w*.63,-l*1.08,w*.96,-l*.93,w,-l*.73);
   g.bezierCurveTo(w*.95,-l*.55,w*.24,-l*.38,0,0);
  }else{
   g.bezierCurveTo(-w*.73,-l*.17,-w*1.32,-l*.64,0,-l);
   g.bezierCurveTo(w*1.18,-l*.7,w*.80,-l*.28,0,0);
  }
  g.fill();
  g.strokeStyle=bright;g.lineWidth=Math.max(.42,l*.021);g.globalAlpha=.45;
  if(fan){
   for(let k=-5;k<=5;k++){g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(k*w*.058,-l*.48,k*w*.163,-l*(.96-.045*Math.abs(k)));g.stroke();}
  }else{
   g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(w*.12,-l*.50,0,-l*.96);g.stroke();
   for(let j=1;j<5;j++)for(const f of [-1,1]){g.beginPath();g.moveTo(0,-l*(j*.145));g.lineTo(f*w*.68*Math.sin(Math.PI*j/6),-l*(j*.145+.18));g.stroke();}
  }
  g.restore();
 }
 for(let row=0;row<2;row++)for(let col=0;col<2;col++){
  const x0=col*q,y0=row*q;g.save();g.translate(x0,y0);
  g.beginPath();g.rect(3,3,q-6,q-6);g.clip();
  const fan=type==='ginkgo';
  if(type==='conifer'){
   for(let i=0;i<10;i++){
    const a=(i-4.5)*.245+(rnd()-.5)*.21;
    const bx=q*.50+Math.sin(a)*68,by=q*.87-Math.cos(a)*66,len=84+rnd()*78;
    const ex=bx+Math.sin(a)*len,ey=by-Math.cos(a)*len;
    g.lineWidth=2.35;g.strokeStyle='#766e46';g.beginPath();g.moveTo(bx,by);g.lineTo(ex,ey);g.stroke();
    for(let j=1;j<38;j++){
     const p=j/38;
     for(const s of [-1,1]){
      const fx=lerp(bx,ex,p)+(rnd()-.5)*7,fy=lerp(by,ey,p);
      const ang=a+s*(.67+rnd()*.69);
      g.lineWidth=1.25+rnd()*1.45;g.strokeStyle=pal[Math.floor(rnd()*pal.length)];
      const ll=(16+rnd()*28)*(1-p*.40);
      g.beginPath();g.moveTo(fx,fy);g.quadraticCurveTo(fx+Math.sin(ang)*ll*.48,fy-Math.cos(ang)*ll*.58,fx+Math.sin(ang-.12)*ll,fy-Math.cos(ang-.12)*ll);g.stroke();
     }
    }
   }
  }else{
   const center=[q*.51,q*.80],count=7;
   for(let i=0;i<count;i++){
    const a=(i-(count-1)/2)*.424+(rnd()-.5)*.25,len=94+rnd()*64;
    const x=center[0]+12*Math.sin(a),y=center[1]-8*Math.cos(a);
    const dx=Math.sin(a),dy=-Math.cos(a),ex=x+dx*len,ey=y+dy*len;
    g.strokeStyle='#766c43';g.lineWidth=1.8;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+dx*len*.36+7,y+dy*len*.45,ex,ey);g.stroke();
    for(let j=3;j<20;j++){
     const u=j/20,sgn=j%2?1:-1,bx=x+dx*len*u+(rnd()-.5)*13,by=y+dy*len*u+(rnd()-.5)*11;
     const l=(14+rnd()*34)*(1.15-u*.31),a2=a+sgn*(.14+rnd()*1.22);
     blade(bx,by,l,(fan?.56:.30)*l,a2,pal[Math.floor(rnd()*pal.length)],fan,.57+rnd()*.26);
    }
    blade(ex,ey,24+rnd()*26,fan?19:11,a,pal[Math.floor(rnd()*pal.length)],fan);
   }
  }
  g.restore();
 }
 // Unassociated RGB extends leaf color into transparent pixels, limiting mip fringes.
 const im=g.getImageData(0,0,c.width,c.height),rgba=im.data;
 const base=new T.Color(pal[2]).convertLinearToSRGB();
 for(let i=0;i<rgba.length;i+=4)if(rgba[i+3]===0){rgba[i]=base.r*255;rgba[i+1]=base.g*255;rgba[i+2]=base.b*255;}
 g.putImageData(im,0,0);
 const texture=new T.CanvasTexture(c);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=12;
 return texture;
}
function foliageMat(type){
 if(leafMaterials[type])return leafMaterials[type];
 const map=leafAtlases[type]||(leafAtlases[type]=leafAtlas(type));
 const mat=new T.MeshStandardMaterial({color:'#ffffff',map,alphaTest:.29,side:T.DoubleSide,roughness:.91,vertexColors:true,envMapIntensity:.52});
 mat.customProgramCacheKey=()=>'campus-leaves';
 mat.onBeforeCompile=(s)=>{
  s.uniforms.breeze=foliageWind;s.uniforms.lightVector=skyUniforms.sunDir;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float breeze; varying vec3 vCanopy;')
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 idOffset=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
    vCanopy=vec3(position.x,position.y,position.z);
    float sway=.020*sin(breeze*1.75+.101*idOffset.x+.093*idOffset.z)+.014*sin(breeze*2.2+position.x*5.);
    transformed.x+=sway*(.75+position.y*.25);
    transformed.z+=sway*.43;`);
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vCanopy; uniform vec3 lightVector;')
   .replace('#include <opaque_fragment>',`
   vec3 globalNorm=normalize((vec4(geometryNormal,0.)*viewMatrix).xyz);
   float back=pow(max(0.,dot(-globalNorm,lightVector)),1.4);
   outgoingLight+=diffuseColor.rgb*(.11+back*.44)*smoothstep(-1.65,1.1,vCanopy.y);
   #include <opaque_fragment>`);
 };
 if(type!=='conifer')registerSeasonCanopy(mat,type);
 leafMaterials[type]=mat;
 return mat;
}
const foliageWind={value:0};
function branchCards(type,lod){
 const p=[],uv=[],no=[],co=[];
 const cone=type==='conifer',cnt=[42,88,173][lod],arms=cone?12:8;
 const spin=rnd()*TAU,asd=cone?1.14:1.0;
 function add(x,y,z,a0,b0,w,h,shade,index){
  const u=V(Math.cos(a0),Math.sin(b0)*.51,Math.sin(a0)).normalize();
  const v=V(-Math.sin(a0)*Math.sin(b0),Math.cos(b0),Math.cos(a0)*Math.sin(b0)).normalize();
  const q=V(x,y,z),n=V(x*.62,.55+y*.36,z*.62).normalize();
  const U=u.multiplyScalar(w*.50),A=v.multiplyScalar(h*.50);
  const points=[q.clone().sub(U).sub(A),q.clone().add(U).sub(A),q.clone().add(U).add(A),q.clone().sub(U).add(A)];
  const sx=(index%2)*.5+.003,sy=Math.floor(index/2)*.5+.003;
  const tex=[[sx,sy],[sx+.494,sy],[sx+.494,sy+.494],[sx,sy+.494]];
  for(const j of [0,1,2,0,2,3]){p.push(...points[j]);uv.push(...tex[j]);no.push(...n);co.push(shade,shade*(.97+rnd()*.065),shade*.94);}
 }
 for(let i=0;i<cnt;i++){
  const level=(i+.5)/cnt,slot=i%arms,arm=slot*TAU/arms+spin;
  const ang=arm+.36*Math.sin(i*2.4)+(rnd()-.5)*.43,yy=(level-.50)*(cone?1.91:1.40);
  const r0=cone?(1.09-level*.98):Math.sqrt(1-(level*2-1)**2);
  const rr=r0*(.23+Math.sqrt(rnd())*.71)*(1+.16*Math.sin(arm*3+spin));
  const x=Math.cos(ang)*rr,z=Math.sin(ang)*rr;
  const width=(cone?.88:1.04)*[1.20,.92,.68][lod]*(.7+rnd()*.45)*(cone?1-level*.45:1);
  const hh=width*(cone?.66:.88);
  const tint=.44+level*.41+rnd()*.25;
  const a=ang+Math.PI*.49+(rnd()-.5)*1.4;
  add(x,yy+(rnd()-.5)*.24,z,a,(rnd()-.49)*2.4,width,hh,tint,i%4);
  if(lod===0&&i%2===0)add(x*.89,yy-.12,z*.91,a+Math.PI/2,(rnd()-.57)*2,width*.88,hh,tint,(i+2)%4);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('normal',new T.Float32BufferAttribute(no,3));g.setAttribute('color',new T.Float32BufferAttribute(co,3));g.computeBoundingSphere();return g;
}
