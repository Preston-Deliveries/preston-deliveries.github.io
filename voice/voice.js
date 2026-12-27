/* The voice of the app. It runs on the phone itself: nothing that is said leaves it. See NOTICE.txt */
let tts=null,Q=[];const say=(d)=>{const t0=Date.now();try{const a=tts.generate({text:d.text,sid:25,speed:1});let m=0;for(const v of a.samples)if(v>m)m=v;else if(-v>m)m=-v;const g=Math.min(4,0.85/(m||1));for(let i=0;i<a.samples.length;i++)a.samples[i]*=g;self.postMessage({k:'say',id:d.id,s:a.samples,r:a.sampleRate||tts.sampleRate,ms:Date.now()-t0},[a.samples.buffer])}catch(e){self.postMessage({k:'bad',id:d.id,e:String(e&&e.message||e)})}};
const got=async(u,p)=>{let c=null,r=null;try{c=await caches.open('pds-voice-1');r=await c.match(u)}catch(e){}if(!r){r=await fetch(u);if(!r.ok)throw new Error(u+' '+r.status);if(c)try{await c.put(u,r.clone())}catch(e){}}return r.arrayBuffer()};
self.onmessage=(e)=>{const d=e.data;if(d.k==='say'){tts?say(d):Q.push(d)}else if(d.k==='hush'){Q=[]}};
(async()=>{try{const [wasm,data]=await Promise.all([got('voice.wasm'),got('voice.data')]);
self.Module={wasmBinary:wasm,getPreloadedPackage:()=>data,locateFile:(p)=>p,setStatus:()=>{},print:()=>{},printErr:()=>{},onRuntimeInitialized(){try{tts=createOfflineTts(self.Module);self.postMessage({k:'ready'});Q.splice(0).forEach(say)}catch(e){self.postMessage({k:'bad',e:String(e&&e.message||e)})}}};
importScripts('voice-core.js')}catch(e){self.postMessage({k:'bad',e:String(e&&e.message||e)})}})();
