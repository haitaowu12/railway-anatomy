import assert from 'node:assert/strict';
import {viewerHarness} from './viewer-test-harness.mjs';
import {VIEWS} from '../dist/model.js';

const {viewer,root}=await viewerHarness({initialView:'railway'});
const groups={
  power:[['outgoing-dc-feeder'],['vehicle-supply-0','vehicle-return-0','vehicle-supply-1','vehicle-return-1'],['return-circuit']],
  information:[['railway-backbone'],['station-link--14','station-link-4','station-link-22'],['power-supervision','depot-supervision']]
};
for(const [variant,stages] of Object.entries(groups)){
  viewer.setVariant(variant);
  const layer=root().getObjectByName('network-layer-'+variant);
  const {steps}=VIEWS.railway.variants.find(item=>item.id===variant).animation;
  assert.deepEqual(steps.map(step=>step.at),[0,.3,.65,1]);
  for(const i of [0,1,2,3,0]){
    viewer.setPhase(5*steps[i].at);
    const active=i===3?stages.flat():stages[i];
    for(const name of stages.flat()){
      const [,stroke,...markers]=layer.getObjectByName(name).children;
      assert.equal(stroke.material.opacity===1,active.includes(name),name);
      assert.ok(markers.length&&markers.every(m=>m.visible===active.includes(name)),name);
    }
  }
}

// Every parked load joins both buses. Compare the rendered stroke vertices.
function vertices(name){
  const p=root().getObjectByName(name).children[1].geometry.attributes.position;
  return Array.from({length:p.count},(_,i)=>[p.getX(i),p.getY(i),p.getZ(i)]);
}
for(const [i,[x,z]] of [[-16.5,-5],[19.5,-2]].entries()){
  const [tap,load]=vertices('vehicle-supply-'+i);
  const [vehicle,ret]=vertices('vehicle-return-'+i);
  assert.deepEqual(load,vehicle);
  assert.deepEqual([load[0],load[2]],[x,z]);
  for(const [bus,point] of [['outgoing-dc-feeder',tap],['return-circuit',ret]]){
    assert.ok(vertices(bus).some(p=>p.every((v,j)=>v===point[j])),bus);
  }
}
viewer.dispose();
console.log('PASS Railway overlays, replay, control and power captions, and DC load connections');
