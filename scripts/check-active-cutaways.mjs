import assert from 'node:assert/strict';
import {viewerHarness} from './viewer-test-harness.mjs';
const {viewer,root,draw}=await viewerHarness({realistic:true},{reducedMotion:true});
for(const [view,variant,expected,edge='open'] of [
  ['rail-fastening','60e1-most',false],['platform-interface','platform-end',false],
  ['depot-components','sliding-plug',false],['depot-workshop','u2000',false],
  ['platform-interface','platform-doors',true,'full-height'],['depot-overview','layout',true],
  ['communications-network','rack-front',true],['communications-network','rack-rear',true]
]){
  viewer.setView(view);viewer.setVariant(variant);
  viewer.setPlatform({platformEdge:edge,platformSensor:'lidar'});
  const frame=open=>{
    viewer.setCutaway(open);draw();
    assert.equal(viewer.getViewCapabilities().cutaway,expected,view+'/'+variant);
    const ids=new Set();root().traverseVisible(n=>{if(n.isMesh)ids.add(n.id);});
    return ids;
  };
  const closed=frame(false),opened=frame(true);
  assert.equal(closed.size!==opened.size,expected,variant);
  assert.deepEqual(frame(false),closed);
}
console.log('PASS Active shell availability, reassembly and both cabinet openings');
