'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
function createSceneTestEnvironment(file){
const html=fs.readFileSync(file,'utf8');
const warnings=[];
const errors=[];
const pending=new Map();
let frameID=0;
const noop=()=>{};
const pixels=(w,h)=>({data:new Uint8ClampedArray(w*h*4)});
const brush={addColorStop:noop};
const context2d=new Proxy({
 createImageData:pixels,getImageData:(x,y,w,h)=>pixels(w,h),createLinearGradient:()=>brush,
 createRadialGradient:()=>brush,measureText:()=>({width:100})
},{get:(obj,key)=>obj[key]??noop});
class Element{
 constructor(){
  this.children=[];this.style={};this.dataset={};this.hidden=false;this.value='';
  this.width=420;this.height=358;this.listeners=new Map();this.classList={contains:()=>false,add:noop,toggle:noop,remove:noop};
 }
 append(...children){this.children.push(...children);} appendChild(ch){this.append(ch);}
 replaceChildren(...c){this.children=c;}
 get childElementCount(){return this.children.length;}
 getContext(){return context2d;}
 setAttribute(){} querySelectorAll(){return [];} querySelector(){return null;}
 addEventListener(key,fn){if(!this.listeners.has(key))this.listeners.set(key,[]);this.listeners.get(key).push(fn);}
 fire(key,event={}){for(const fn of this.listeners.get(key)||[])fn(event);}
 showModal(){} closest(){return null;}
}
const els=new Map();
const document=new Element();
Object.assign(document,{
 body:new Element(),documentElement:new Element(),createElement:()=>new Element(),createTextNode:s=>s,
 getElementById(id){if(!els.has(id))els.set(id,new Element());return els.get(id);}
});
const location={href:'https://campus.example.test/?time=night&spot=south',search:''};
const window=new Element();
const kv=new Map();
const ctx=vm.createContext({
 window,document,Element,self:{},Intl,performance,location,URL,URLSearchParams,devicePixelRatio:3,innerWidth:3840,innerHeight:2160,
 navigator:{deviceMemory:8,hardwareConcurrency:8},localStorage:{getItem:key=>kv.get(key),setItem:(k,v)=>kv.set(k,v)},
 console:{log:noop,warn:(...args)=>warnings.push(args.map(String).join(' ')),error:(...args)=>errors.push(args.map(String).join(' '))},
 addEventListener:(...args)=>window.addEventListener(...args),matchMedia:()=>({matches:false}),setTimeout:noop,clearTimeout:noop,
 requestAnimationFrame:fn=>{pending.set(++frameID,fn);return frameID;},cancelAnimationFrame:id=>pending.delete(id),
 Image:class{set src(v){queueMicrotask(()=>this.onerror(new Error('intentional broken image')));}}
});
const run=s=>vm.runInContext(s,ctx,{timeout:120000});
const scripts=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)];
for(const [i,m] of scripts.entries()){
 new vm.Script(m[1],{filename:'inline-'+(i+1)}).runInContext(ctx,{timeout:15000});
 if(i===0)run(`THREE.WebGLRenderer=class {
  constructor(){
   this.domElement=document.createElement('canvas');this.shadowMap={};
   this.capabilities={isWebGL2:true,maxTextureSize:8192,getMaxAnisotropy:()=>4,logarithmicDepthBuffer:true};
   this.hdr=true;this.extensions={has:()=>this.hdr};this.hist=[];
  }
  setDrawingBufferSize(w,h,ratio){this.w=Math.floor(w*ratio);this.h=Math.floor(h*ratio);this.hist.push(['size',this.w,this.h]);}
  getDrawingBufferSize(v){return v.set(this.w,this.h);}
  setRenderTarget(rt){this.target=rt;}
  render(sc,cam){this.hist.push(['render',sc.type]);}
 };`);
}

return {run,ctx,document,errors,warnings,pending,kv,els,scripts};
}
module.exports={createSceneTestEnvironment};
