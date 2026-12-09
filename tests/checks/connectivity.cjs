const {run}=require('./navigation.cjs');
run(`
 buildWorld();controlsEnabled=true;
 const places=[...locations.values()],south=locations.get('south'),fallback=[],unreachable=[];
 assert.equal(campusBuildings.length,87);
 assert.ok(obstacles.length>=140&&landscapeBlockers.length>=10);
 for(const place of places){
  const route=planPlaceRoute(south,place);
  if(!route){unreachable.push(place.name);continue;}
  assert.ok(navDistance(route.startStop.point,route.points[0])<.021);
  assert.ok(navDistance(route.finishStop.point,route.points.at(-1))<.021);
  if(route.finishStop.label)fallback.push([place.id,route.finishStop.label,route.finishStop.gap]);
 }
 assert.equal(unreachable.length,0,'Failed from south gate: '+unreachable);
 assert.equal(fallback.length,3);
 const radius={'1047352415':[0,2],'m-01':[2,4],'w-03':[18,21]};
 for(const [id,label,gap] of fallback){
  assert.ok(gap>=radius[id][0]&&gap<=radius[id][1]);
  const place=locations.get(id),forward=planPlaceRoute(south,place),back=planPlaceRoute(place,south);
  assert.ok(back&&Math.abs(back.distance-forward.distance)<.001);
  assert.ok(navDistance(forward.points.at(-1),back.points[0])<.021);
  assert.ok(navDistance(forward.points.at(-1),getWalkSpawn(place))>2);
  selectId=id;routeStart=null;navigateToSelection();
  assert.ok($('route-summary').textContent.includes(label));
  assert.ok($('route-summary').textContent.includes('距模型外墙约 '+Math.round(gap)+' 米'));
  assert.ok(navDistance(activeRoute.points.at(-1),forward.points.at(-1))<.021);
  assert.equal(planPlaceRoute(place,place).distance,0);
 }
 // The entire route graph is checked with the registered scenery collision geometry present.
 let groundEdges=0;
 for(const [i,a] of navGraph.nodes.entries())for(const [j] of a.edges){
  const b=navGraph.nodes[j];
  if(i>=j||a.height||b.height)continue;
  assert.ok(navConnectorClear(a.point,b.point),'Blocked edge '+i+'-'+j);groundEdges++;
 }
 console.log(JSON.stringify({sceneObjects:world.children.length,obstacles:obstacles.length,landscape:landscapeBlockers.length,
  places:places.length,buildings:campusBuildings.length,connected:places.length-unreachable.length,groundEdges,
  verifiedAlternateStops:fallback.map(([id,label,gap])=>({name:locations.get(id).name,street:label,wallDistanceMetres:+gap.toFixed(2)}))}));
`);
