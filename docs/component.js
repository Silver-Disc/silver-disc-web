import {renderShatter} from './renderer.js';
import {captureScreen} from './capture.js';
import {demoCases} from './examples.js';
export function mountShatter(root,{theme='light',cases=demoCases,capture=globalThis.html2canvas}={}){
 if(!(root instanceof HTMLElement)||!Array.isArray(cases)||!cases.length)throw new Error('A host element and at least one example are required');
 root.classList.add('device-demo');root.dataset.theme=theme;root.innerHTML="<div class=\"demo-stage\"><div class=\"device-shell\"><div class=\"device-lid\"><div class=\"device-camera\" aria-hidden=\"true\"></div><div class=\"device-screen\"><div class=\"screen-content\"></div></div></div><div class=\"device-base\" aria-hidden=\"true\"></div></div><div class=\"demo-controls\"><button type=\"button\" class=\"disc-trigger\">Insert the Silver Disc</button><span class=\"demo-sr-only\" aria-live=\"polite\"></span><button type=\"button\" class=\"demo-reset\" aria-label=\"Next demo\" title=\"Next demo\">→</button></div></div>";
 const demoScreen=root.querySelector('.device-screen'),demoContent=root.querySelector('.screen-content'),demoReset=root.querySelector('.demo-reset'),demoStatus=root.querySelector('.demo-sr-only'),demoInsert=root.querySelector('.disc-trigger');
 let caseIndex=Math.floor(Math.random()*cases.length),previousImpact=null;
 function deviceImpact(w,h){
 const hole=Math.max(9,Math.min(24,Math.min(w,h)*.027));
 // Include the maximum jagged radius, rim stroke, impact jolt and rounded-corner clearance.
 const margin=Math.min(Math.min(w,h)*.45,Math.max(hole*1.3+12,Math.min(w,h)*.12,36));
 let px,py;
 for(let i=0;i<24;i++){
   px=margin+Math.random()*(w-2*margin);py=margin+Math.random()*(h-2*margin);
   if(!previousImpact||Math.hypot(px/w-previousImpact[0],py/h-previousImpact[1])>.23)break;
 }
 previousImpact=[px/w,py/h];return [px,py];
}


 let texture=null,generation=0,timer=0,stop=()=>{},busy=false,clean=false,disposed=false;
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const dimensions=()=>({w:demoScreen.clientWidth,h:demoScreen.clientHeight});
 function prepare(){
   const token=++generation;clearTimeout(timer);texture=null;
   if(disposed||busy||clean||reduced())return;
   timer=setTimeout(async()=>{
     const {w,h}=dimensions();if(w<2||h<2)return;
     try{const image=await captureScreen(demoContent,w,h,capture);if(token===generation&&!busy&&!clean&&!disposed&&w===demoScreen.clientWidth&&h===demoScreen.clientHeight)texture={image,w,h};}
     catch(e){console.warn('Shatter capture unavailable',e);}
   },100);
 }
 function reset(){
   ++generation;clearTimeout(timer);stop();busy=false;clean=false;demoContent.innerHTML=cases[caseIndex].bad;
   demoReset.disabled=false;demoInsert.disabled=false;demoStatus.textContent='Original design ready';prepare();
 }
 function next(){if(disposed||busy)return;caseIndex=(caseIndex+1)%cases.length;reset();}
 async function insert(){
   if(disposed||busy||clean)return;
   busy=true;demoInsert.disabled=true;demoReset.disabled=true;const token=++generation;clearTimeout(timer);
   const {w,h}=dimensions();const [x,y]=deviceImpact(w,h);
   let image=texture&&texture.w===w&&texture.h===h?texture.image:null;
   if(!image&&!reduced())try{image=await captureScreen(demoContent,w,h,capture);}catch(e){console.warn('Shatter capture unavailable',e);}
   if(disposed||token!==generation)return;
   demoContent.innerHTML=cases[caseIndex].good;clean=true;demoStatus.textContent='Redesigned website revealed';
   const finish=()=>{busy=false;demoReset.disabled=false;};
   if(reduced()||!image){finish();return;}
   try{stop=renderShatter({x,y,w,h,cached:image,host:demoScreen,onComplete:finish})||(()=>{});}catch(e){console.warn('Shatter renderer unavailable',e);finish();}
 }
 const resize=()=>{if(disposed)return;if(busy){++generation;stop();busy=false;demoReset.disabled=false;demoInsert.disabled=clean;}if(!clean)prepare();};
 const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;
 observer?.observe(demoScreen);if(!observer)addEventListener('resize',resize);
 demoInsert.addEventListener('click',insert);demoReset.addEventListener('click',next);
 reset();document.fonts?.ready.then(()=>{if(!disposed&&!busy&&!clean)prepare();});
 return {next,insert,reset,destroy(){disposed=true;++generation;clearTimeout(timer);observer?.disconnect();removeEventListener('resize',resize);stop();root.replaceChildren();root.classList.remove('device-demo');delete root.dataset.theme;}};
}
