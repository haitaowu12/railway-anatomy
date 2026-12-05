import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {gunzipSync} from 'node:zlib';
import {evaluate} from '../dist/switch-specimen/motion.js';
import {VIEWS} from '../dist/model.js';
import {representationInventory} from '../dist/representation-guidance.js';

const read=(p)=>readFile(new URL('../dist/'+p,import.meta.url));
const [brief,track,model]=await Promise.all([
 read('switch-specimen/brief.json').then(JSON.parse),
 read('switch-specimen/track.json').then(JSON.parse),
 read('switch-specimen/model.json.gz').then(gunzipSync).then(JSON.parse)
]);
assert.equal(Object.keys(model).length,16);
assert.deepEqual(Object.keys(model).sort(),Object.keys(brief.parts).sort());
let clearanceChecks=0;
for(const bar of track.rods){
 const pivot=brief.parts[bar.name].pivot;
 const points=model[bar.name].flatMap(mesh=>{
   const out=[];
   for(let i=0;i<mesh.p.length;i+=3)out.push([mesh.p[i]+pivot[0],mesh.p[i+1]+pivot[1],mesh.p[i+2]+pivot[2]]);
   return out;
 });
 assert.ok(points.length>0);
 const minX=Math.min(...points.map(p=>p[0])),maxX=Math.max(...points.map(p=>p[0]));
 const maxY=Math.max(...points.map(p=>p[1]),Math.max(bar.y,track.linkY)+track.linkRadius);
 for (const reverse of [false,true])for(const mismatch of [false,true])for(let step=0;step<=100;step++){
   const pose=evaluate(step/100,reverse,mismatch);
   const travel=track.strokeZ*(bar.name==='detector_bar'?pose.detector:pose.pos);
   const blade=track.bladeCentersZ[0]+travel+track.attachmentOffsetZ;
   assert.ok(bar.tipZ+travel<blade);
   assert.ok(blade-.058>track.railCentersZ[0]+track.stockFootHalfWidth);
   assert.ok(maxY<track.railBaseY);
   clearanceChecks+=3;
   for(const station of track.sleeperCentersX){
     const left=station-track.sleeperWidth/2,right=station+track.sleeperWidth/2;
     assert.ok(maxX<=left||minX>=right);
     assert.ok(bar.x+track.linkRadius<=left||bar.x-track.linkRadius>=right);
     clearanceChecks+=2;
   }
   if(pose.proved!=='—')assert.ok(pose.locks&&pose.aligned);
   if(step===100)assert.equal(pose.proved,mismatch?'—':reverse?'N':'R');
   if(step===50)assert.equal(pose.proved,'—');
 }
}
const html=String(await read('studio/index.html'));
for(const match of html.matchAll(/href="..\/index\.html#explore\/[^/]+\/([^/"\s]+)\/([^/"\s]+)(?:\/([^/"\s]+))?"/g)){
 const [,view,,variant]=match;
 assert.ok(VIEWS[view],view);
 if(variant)assert.ok(VIEWS[view].variants?.some(v=>v.id===variant),variant);
}
const declared=representationInventory(VIEWS);
assert.ok(declared.some(r=>r.kind==='equipment')&&declared.some(r=>r.kind==='connections'));
console.log(`PASS studio: ${clearanceChecks} sampled clearance assertions, both directions and mismatch, 16 visible part groups; gallery routes; equipment/logic distinction retained.`);
