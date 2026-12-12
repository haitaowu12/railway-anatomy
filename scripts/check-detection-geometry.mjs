// Verify the scene the learner sees, independently of the passage state helper.
import assert from 'node:assert/strict';
import { VIEWS } from '../dist/model.js';
import { viewerHarness, THREE } from './viewer-test-harness.mjs';

const close = (a,b) => assert.ok(Math.abs(a-b)<1e-6, a + ' differs from ' + b);
const steps = id => VIEWS['train-detection'].variants.find(v=>v.id===id).animation.steps;
const worldX = n => n.getWorldPosition(new THREE.Vector3()).x;

for (const realistic of [false,true]) {
  const {viewer, root, draw} = await viewerHarness({realistic});
  try {
    viewer.setView('train-detection');
    viewer.setVariant('track-circuit');
    draw();
    const scene = root();
    const visible = name => {
      const found=[];
      scene.traverseVisible(n=>{if(n.name===name)found.push(n);});
      return found;
    };
    const one = name => {
      const nodes=visible(name);
      assert.equal(nodes.length,1,name);
      return nodes[0];
    };
    const seek = fraction => {
      viewer.setPhase(fraction*5);
      draw();
      scene.updateMatrixWorld(true);
    };
    const section = one('section-occupancy-indication');
    const positions = [[1,-2.5,1],[2,-2.5,0],[3,2.5,1],[4,2.5,0]];
    for (const [index,boundary,which] of positions) {
      const f = steps('track-circuit')[index].at;
      const expected = [[1],[0,1],[0],[]][index-1];
      seek(f);
      const wheels = visible('illustrative-wheelset');
      close(worldX(wheels[which]),boundary);
      const bridges = visible('active-wheelset-bridge');
      assert.equal(bridges.length,expected.length,'one bridge per wheelset inside');
      bridges.forEach((bridge,i)=>{
        const endpoints = bridge.geometry.attributes.position;
        for (const j of [0,3]) {
          const contact = bridge.localToWorld(new THREE.Vector3().fromBufferAttribute(endpoints,j));
          close(contact.x,worldX(wheels[expected[i]]));
          close(contact.y,.225);
          close(contact.z,j===0?-.72:.72);
        }
      });
      assert.equal(section.userData.occupied,expected.length>0);
      assert.equal(visible('relay-loop').length,expected.length===0?1:0);
      const gap = new THREE.Box3().setFromObject(one('moving-contact')).min.y
        - new THREE.Box3().setFromObject(one('fixed-contact')).max.y;
      if (expected.length) assert(gap>.1,'released relay must separate contacts');
      else close(gap,0);
      assert.equal(visible('active-rail').length,2);
      for(const rail of visible('active-rail')){
        const end = rail.localToWorld(new THREE.Vector3(1,0,0)).x;
        close(end,expected.length ? worldX(wheels[expected.at(-1)]) : 2.46);
      }
      seek(f-.0001);
      assert.equal(visible('active-wheelset-bridge').length,[0,1,2,1][index-1]);
    }

    viewer.setVariant('axle-counter');
    for (const [index,boundary,which] of positions) {
      const f = steps('axle-counter')[index].at;
      seek(f);
      close(worldX(visible('illustrative-wheelset')[which]),boundary);
      close(one('wheel-report').geometry.attributes.position.getX(0),boundary);
      assert.equal(visible('relay-loop').length,0);
      assert.equal(visible('active-wheelset-bridge').length,0);
      seek(f+.05);
      assert.equal(visible('wheel-report').length,0,'passage reports are local events');
    }
    viewer.setVariant('axle-counter-stopped');
    seek(1);
    const [rear,front] = visible('illustrative-wheelset').map(worldX);
    assert(rear < 2.5 && front > 2.5 && section.userData.occupied);
    seek(.95);
    close(worldX(visible('illustrative-wheelset')[0]),rear);

    viewer.setVariant('balise');
    // The location reference belongs to the track. Its antenna and processor
    // must travel with the vehicle, and odometry starts at zero at the read.
    for (const f of [1,.5,0,.45,.75,.5]) {
      seek(f);
      const trainX = worldX(one('train-detection-passage'));
      close(worldX(one('underframe-antenna')),trainX);
      close(worldX(one('balise-transmission-module')),trainX);
      close(worldX(one('balise-support')),0);
      assert.equal(visible('section-occupancy-indication').length,0);
      assert.equal(section.userData.occupied,null);
      assert.equal(visible('localized-balise-coupling').length,Math.abs(trainX)<.55?1:0);
      assert.equal(visible('retained-balise-reference').length,f>=.5?1:0);
      assert.equal(visible('estimated-travel').length,f>.5?1:0);
      assert.equal(visible('distance-since-reference').length,f>.5?1:0);
      if (f>.5) close(one('estimated-travel').scale.x,trainX);
    }
    viewer.setVariant('track-circuit');
    viewer.setSignals(false);
    seek(.5);
    assert.equal(visible('active-rail').length,0);
    assert.equal(visible('active-wheelset-bridge').length,0);
    assert.equal(section.userData.occupied,true,'hiding overlays cannot change the model');
  } finally {
    viewer.dispose();
  }
}
console.log('PASS detection geometry: four boundary events, individual wheelset paths, stopped vehicle, onboard reference, and overlay independence in both detail modes.');
