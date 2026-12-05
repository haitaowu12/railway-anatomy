import assert from 'node:assert/strict';
import {detectionPassage} from '../dist/detection-passage.js';
import {viewerHarness, THREE} from './viewer-test-harness.mjs';
const observed = (f, stopped) => {
 const {entered,exited,remaining,occupied}=detectionPassage(f*5,stopped);
 return [entered,exited,remaining,occupied];
};
for (const stopped of [true,false]) {
 for (const [f,expected] of [[1,stopped?[2,1,1,true]:[2,2,0,false]],[.19,[1,0,1,true]],[.72,[2,1,1,true]],[0,[0,0,0,false]],[.32,[2,0,2,true]],[1,stopped?[2,1,1,true]:[2,2,0,false]]])
   assert.deepEqual(observed(f,stopped),expected);
}
const {viewer,root,draw}=await viewerHarness({realistic:true});
try {
 viewer.setView('train-detection');viewer.setVariant('axle-counter-stopped');viewer.setPhase(5);
 draw();const scene=root();scene.updateMatrixWorld(true);
 const head=scene.getObjectByName('rail-mounted-wheel-head');
 const body=new THREE.Box3().setFromObject(head.getObjectByName('sealed-inductive-wheel-sensor'));
 const claw=new THREE.Box3().setFromObject(head.getObjectByName('under-foot-rail-claw').children[0]);
 assert.ok(body.min.z>-.72+.08+.035/2,'sealed body must clear the maximum flange lateral bound');
 assert.ok(claw.max.y<.075,'claw bridge belongs below the rail foot');
 assert.ok(claw.min.x>-2.5-.20&&claw.max.x<-2.5+.20,'sweep fits between sleeper seats');
 assert.equal(scene.getObjectByName('segmented-track-circuit-rails').visible,false);
 assert.equal(scene.getObjectByName('continuous-axle-counter-and-balise-rails').visible,true);
 assert.equal(scene.getObjectByName('section-occupancy-indication').userData.occupied,true);
 viewer.setPhase(0); draw();assert.equal(scene.getObjectByName('section-occupancy-indication').userData.occupied,false);
 viewer.setVariant('track-circuit');draw();assert.equal(scene.getObjectByName('segmented-track-circuit-rails').visible,true);
} finally {viewer.dispose();}
console.log('PASS mounted sensor: shared geometry, continuous rails, sleeper/claw clearance, stopped and balanced passages, shuffled seeks.');
