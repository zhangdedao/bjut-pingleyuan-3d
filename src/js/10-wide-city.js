/* Wide-area city geometry from OSM building, road, water and land-use vectors. */
const cityTiles=new Map();
const cityColors=['#adad9f','#c1b4a3','#a9a99f','#868a80','#c3bfaf','#b2aa9c','#ad8f7a','#aa9f90','#a4988f','#c4c2b2','#b6af9f','#928e81','#b4a9a0','#baa59b','#a5a6a5'].map(x=>new T.Color(x));
const cityRoofColors=['#77796e','#757d73','#81837c','#8c8880','#959189','#6b7770','#777a74','#898f86'].map(x=>new T.Color(x));
const cityWall=new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:.93,envMapIntensity:.63});
cityWall.customProgramCacheKey=()=>'city-exterior';
cityWall.onBeforeCompile=s=>{
 s.uniforms.cityNight=cityNight;
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 cityMeters;varying vec3 cityV;')
 .replace('#include <begin_vertex>','#include <begin_vertex>\ncityMeters=uv;cityV=position;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
 varying vec2 cityMeters;
 varying vec3 cityV;
 uniform float cityNight;
 float laneHash(vec2 k){return fract(sin(dot(k,vec2(768.22,133.92)))*4265.49);}
 `)
 .replace('#include <color_fragment>',`#include <color_fragment>
 vec2 uvM=cityMeters/vec2(2.73,3.08);
 vec2 f=fract(uvM),sz=fwidth(uvM);
 vec2 t1=smoothstep(vec2(.155,.255)-sz*.59,vec2(.155,.255)+sz*.63,f);
 vec2 t2=1.-smoothstep(vec2(.816,.815)-sz*.59,vec2(.816,.815)+sz*.63,f);
 float aperture=t1.x*t2.x*t1.y*t2.y;
 float bond=laneHash(floor(uvM)+round(cityV.xz*.044));
 float vertical=(1.-smoothstep(.01,.039+sz.x,abs(f.x-.552)))*.16;
 vec3 cream=diffuseColor.rgb;
 float ground=clamp(cityMeters.y*.26+.48,0.,1.);
 diffuseColor.rgb=mix(cream*.97,vec3(.065,.085,.090)+bond*.10,aperture*(1.-vertical)*.81);
 diffuseColor.rgb*=ground*(.94+laneHash(round(cityV.xz*1.6))*.12);
 `)
 .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 totalEmissiveRadiance+=vec3(1.1,.70,.32)*cityNight*aperture*step(.957,bond);
 `);
};
const cityNight={value:0};
const cityRoof=new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:.91,envMapIntensity:.66});
let broadWater;
function cityBuffer(){
 const positions=[],uv=[],rgb=[],ia=[];
 return {
  polygon(r,y,palette,uvScale=7,reverse=false){
   const k=positions.length/3;
   const v=r.map(q=>q.map(p=>new T.Vector2(...p)));
   const tr=T.ShapeUtils.triangulateShape(v[0],v.slice(1));
   const flat=r.flat();
   for(const [x,z] of flat){positions.push(x,y,z);uv.push(x/uvScale,z/uvScale);if(palette)rgb.push(palette.r,palette.g,palette.b);}
   for(const [a,b,c] of tr)ia.push(k+(reverse?a:c),k+b,k+(reverse?c:a));
  },
  walls(r,h,c,textureHeight=h){
   for(const ring of r)for(let i=0;i<ring.length;i++){
    const p=ring[i],q=ring[(i+1)%ring.length],len=Math.hypot(q[0]-p[0],q[1]-p[1]);if(len<.10)continue;
    const k=positions.length/3;positions.push(p[0],0,p[1],q[0],0,q[1],q[0],h,q[1],p[0],h,p[1]);
    uv.push(0,0,len,0,len,textureHeight,0,textureHeight);
    for(let j=0;j<4;j++)rgb.push(c.r,c.g,c.b);
    ia.push(k,k+2,k+1,k,k+3,k+2);
   }
  },
  strip(points,w,y){
   const k=positions.length/3;
   for(let i=0;i<points.length;i++){
    const p=points[i],a=points[Math.max(0,i-1)],d=points[Math.min(points.length-1,i+1)];
    const l=Math.hypot(d[0]-a[0],d[1]-a[1])||1,u=-(d[1]-a[1])*w/(2*l),v=(d[0]-a[0])*w/(2*l);
    for(const s of [-1,1]){
     positions.push(p[0]+s*u,y,p[1]+s*v);uv.push((p[0]+s*u)/6,(p[1]+s*v)/6);
    }
    if(i>0){
     const q=k+i*2;ia.push(q-2,q-1,q,q-1,q+1,q);
    }
   }
  },
  flush(mat,cast=false){
   if(!ia.length)return;
   const o=mesh(positions,uv,mat,ia,cast);
   if(rgb.length)o.geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   return o;
  }
 };
}
function cellSet(x,z){
 const u=Math.floor(x/410),v=Math.floor(z/410),key=u+'|'+v;
 if(!cityTiles.has(key))cityTiles.set(key,{walls:cityBuffer(),roofs:cityBuffer(),walk:cityBuffer(),roads:cityBuffer(),land:cityBuffer(),yards:cityBuffer(),water:cityBuffer(),bridges:cityBuffer()});
 return cityTiles.get(key);
}
function buildMappedCity(){
 broadWater=new T.MeshPhysicalMaterial({color:'#516d67',roughness:.34,metalness:.43,clearcoat:.34,clearcoatRoughness:.22,envMapIntensity:.82,side:T.DoubleSide});
 for(const [height,form,index,known,r] of CITY.buildings){
  const [x,z]=avg(r[0]),tile=cellSet(x,z);
  const c=cityColors[index].clone();if(form===0)c.multiplyScalar(1.03);if(form===2)c.multiplyScalar(.93);
  tile.walls.walls(r,height,c);
  tile.roofs.polygon(r,height,cityRoofColors[index%cityRoofColors.length]);
 }
 for(const [w,bridge,ped,pts] of CITY.roads){
  const [x,z]=avg(pts),tile=cellSet(x,z);
  const y=bridge?4.73+(w%.66)*.036:.019+(w%1.01)*.008;
  if(ped)tile.walk.strip(pts,w,y+.006);
  else{
   tile.walk.strip(pts,w+1.30,y-.012);
   (bridge?tile.bridges:tile.roads).strip(pts,w,y);
  }
  if(!ped&&w>=9&&x>-1180&&x<1180&&z>-920&&z<1010)pointsAlong(pts,18,(x,z,a)=>{
   b(paintWhite,x,y+.019,z,5.7,.012,.099,-a,null,false);
  });
 }
 for(const [type,rings] of CITY.land){
  const [x,z]=avg(rings[0]),tile=cellSet(x,z),bin=type===2?'water':type===1?'yards':'land';
  tile[bin].polygon(rings,type===2?-.028:type===1?-.073:-.058,null,8);
 }
 M.asphalt.side=M.paver.side=T.DoubleSide;
 for(const tile of cityTiles.values()){
  tile.walls.flush(cityWall,true);tile.roofs.flush(cityRoof,true);tile.roads.flush(M.asphalt);
  tile.walk.flush(M.paver);tile.bridges.flush(M.asphalt);tile.water.flush(broadWater);
  tile.land.flush(M.darker);tile.yards.flush(M.lightAsphalt);
 }
 // Parks are an illustrated canopy over mapped landuse polygons.
 const crown=new T.IcosahedronGeometry(1,2),treePaint=m('#898d65',{roughness:.95});
 for(const [type,r] of CITY.land){
  if(type!==0)continue;
  const [a,b0,c,d]=boxOf(r[0]);if(c-a>600||d-b0>650)continue;
  const n=Math.min(245,Math.max(1,Math.round((c-a)*(d-b0)/255)));
  for(let i=0;i<n;i++){
   const x=lerp(a,c,rnd()),z=lerp(b0,d,rnd());
   if(!inPoly(x,z,r)||Math.hypot(x,z)>2800)continue;
   const h=3.7+rnd()*7.9,rr=h*(.28+rnd()*.08);
   const color=new T.Color().setHSL(.19+rnd()*.095,.25+rnd()*.35,.40+rnd()*.14,T.SRGBColorSpace);
   rod(M.bark,x,h*.26,z,.105+h*.015,h*.51,false);
   for(let j=0;j<5;j++){
    const a=j*2.39996,r=rr*(j===0?.15:.47);
    instance(crown,treePaint,x+Math.cos(a)*r,h*(j===0?.86:.69),z+Math.sin(a)*r,rr*.64,rr*.74,rr*.60,a,color,false);
   }
  }
 }
}
