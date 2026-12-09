// Execute the production state-transition functions with lightweight DOM/WebGL leaf objects.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const [html,expectation='fixed']=process.argv.slice(2);
if (!html||!['fixed','original'].includes(expectation)) throw Error('Usage: node test-season-lamps.cjs HTML [fixed|original]');
const src=fs.readFileSync(html,'utf8').replace(/\r\n/g,'\n');
function fn(name){
 const i=src.indexOf('function '+name+'(');assert(i>=0,name);
 const first=src.indexOf('\n',i),end=src.slice(i,first).endsWith('}')?first:src.indexOf('\n}',first)+2;
 assert(end>i,name);return src.slice(i,end);
}
const extract=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)));
const helpers=`
const fake=()=>({set(){return this},normalize(){return this},copy(){return this},add(){return this},lerp(){return this},multiplyScalar(){return this}});
const V=fake;
const u=()=>({value:0}),col=()=>({value:fake()});
const skyUniforms={top:col(),horizon:col(),sunTint:col(),sunDir:col(),clouds:u(),panoramaMix:u(),dayPhase:u(),snowCloud:u()};
const sunlight={color:fake(),position:fake(),target:{position:fake()},shadow:{}},hemi={color:fake(),groundColor:fake()},fog={color:fake()},renderer={shadowMap:{}},M={lamp:{},leaf:{}},windowLit={color:fake()},solarColor=fake(),accentLights=[],nightEmissiveEntries=[];
const seasonNames={spring:'春',summer:'夏',autumn:'秋',winter:'冬'},seasonSnow=u(),seasonGold=u(),seasonNewLeaf=u(),seasonDormancy=u(),seasonCanopies=[],summerHerbs=[],litterSeasonMat={},seasonalScene={};
const cityNight=u(),lampIntensity=u(),lampPools={visible:false},terrainWetness=u(),wetMirror={visible:false};
const photographedSky=null,shadowFraming={},elapsed=1,controlsEnabled=true;
let requested=0,followBeijingTime=true,sunHourCustomized=false,lastCalendarMinute=-1,lightMode='day';
const clearReflections=()=>{},environment=()=>{},updateSeasonParticles=()=>{},invalidateFoliageView=()=>{},requestCampusFrame=()=>requested++;
const nodes=new Map(), $=key=>{if(!nodes.has(key))nodes.set(key,{setAttribute(k,v){this[k]=v}});return nodes.get(key)};
const timeNames={day:'晴天',gold:'日落',night:'夜景',rain:'雨后'};
const DATA={origin:[116.48,39.874]};
`;
const context=vm.createContext({});
vm.runInContext(helpers+extract('const clamp=', '\n')+'\n'+extract('const lightSet=', 'const accentLights=')+'\n'+extract('const aerialSunHour=', 'const solarColor=')+'\n'+
 ['normalizedSnow','beijingSeason','changeCampusSeason','applyLight','updateSceneWeather','useManualLight','solarDirection','applySolarDirection','setAerialSunDirection','smoothSunStep','syncSunControls','blendSolarColor','applySunHour','beijingSun','useBeijingLight','setTime'].map(fn).join('\n'),context);
const run=cmd=>vm.runInContext(cmd,context);
const state=()=>JSON.parse(run("JSON.stringify({intensity:lampIntensity.value,pool:lampPools.visible,wet:terrainWetness.value,mirror:wetMirror.visible,hour:$('sun-clock').textContent,source:$('light-time').value,frames:requested,shadows:renderer.shadowMap.needsUpdate})"));
let checks=0;
function eq(x,y){checks++;assert.deepEqual(x,y)}
function pair(a){return [a.intensity,a.pool]}
for (const [mode,intensity] of Object.entries({day:0,gold:.20,night:.85,rain:0})){
 run(`applyLight('${mode}');changeCampusSeason('summer','clear');`);
 eq(pair(state()),[intensity,intensity>0]);eq([state().wet,state().mirror],[mode==='rain'?1:0,mode==='rain']);
}
run("applyLight('rain');changeCampusSeason('winter','settled');");eq([state().wet,state().mirror],[0,false]);
run("changeCampusSeason('winter','clear');");eq([state().wet,state().mirror],[1,true]);
const observed=[];
for (const [preset,hour] of [['day',20],['night',12]]){
 run(`setTime('${preset}');applySunHour(${hour});`);
 const before=state();run("renderer.shadowMap.needsUpdate=false;changeCampusSeason('autumn','settled');");const after=state();
 eq(pair(before),hour===20?[.85,true]:[0,false]);
 eq(pair(after),expectation==='fixed'?pair(before):preset==='day'?[0,false]:[.85,true]);
 eq(after.hour,before.hour);eq(after.source,'custom');eq(after.frames,before.frames+1);eq(after.shadows,true);
 observed.push({preset,hour,before:pair(before),after:pair(after)});
}
run("useBeijingLight(new Date('2026-12-08T16:13:00Z'));");const bj=state();
eq(bj.hour,'00:13');eq(bj.source,'auto');eq(pair(bj),[.85,true]);
run("changeCampusSeason('spring','clear');");eq(pair(state()),pair(bj));eq(state().hour,bj.hour);
console.log(JSON.stringify({expectation,checks,observed,clock:bj.hour}));
