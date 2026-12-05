import assert from 'node:assert/strict';
import {studyHarness,THREE,visible} from './study-harness.mjs';
import {DC_PATH,transformerStage} from '../dist/traction-transformer-reference.js';
const h=await studyHarness(),scene=h.set('cast-coil-transformer','case').root;
const find=name=>{const n=scene.getObjectByName(name);assert(n,name);return n;};
const getBounds=name=>new THREE.Box3().setFromObject(find(name));
const equipment=find('hi-t-plus-equipment'),flow=find('generic-feed-return-plate');
assert(visible(equipment)&&!visible(flow));
const coils=[1,2,3].map(i=>getBounds('cast-coil-column-'+i));
assert(coils.every(b=>b.min.y>.47&&b.max.y<2.81),'coil envelopes fit between channels');
assert(coils[0].max.x<coils[1].min.x&&coils[1].max.x<coils[2].min.x,'discrete cast envelopes');
assert.deepEqual(DC_PATH.feed.at(-1),DC_PATH.load[0]);
assert.deepEqual(DC_PATH.load.at(-1),DC_PATH.rail[0]);
assert(DC_PATH.incoming.at(-1)[0]<-4.43 && DC_PATH.secondary[0][0]>-3.04);
const tokens=Object.keys(DC_PATH).map(k=>find('token-'+k));
const coupling=find('magnetic-isolation-witness');
for(let i=0;i<=125;i++){
 const p=i/125;const {stage}=transformerStage(p);
 h.set('cast-coil-transformer','district',5*p,{playing:true});
 assert(visible(flow)&&!visible(equipment));
 assert.equal(visible(coupling),stage>=1);
 const active=tokens.filter(visible);
 assert.equal(active.length,stage===1?0:1);
 assert(active.every(n=>n.position.x< -4.43 || n.position.x> -3.05),'no current token crosses the magnetic gap');
 h.set('cast-coil-transformer','district',5*p);
 assert(tokens.every(n=>!visible(n)), 'all stages have a non-animated highlight');
 assert.equal(find('symbolic-rail').material.color.getHex(),stage===4?0x3479c3:0x8290a0);
}
console.log('PASS cast-coil transformer: three fixed coils, separated cases, closed DC load path and no traversing isolation current marker across 126 positions.');
