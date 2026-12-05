import assert from 'node:assert/strict';
import {viewerHarness} from './viewer-test-harness.mjs';

const routes=[
 ['railway','movement'],['depot-overview','layout'],['depot-yard','hall-arrival'],
 ['elevated-guideway','span'],['elevated-guideway','deck'],['station','all'],['station','passenger'],['turnout','straight'],
 ['train-detection','axle-counter'],['vehicle',null],['substation',null],['substation-building','exterior'],['substation-building','gallery'],
 ['operations-centre','service'],['operations-centre','room']
];
const {viewer,draw}=await viewerHarness({}, {width:390,height:560,reducedMotion:true});
const metric={};
for(const [view,variant] of routes){
  viewer.setView(view);
  if(variant)viewer.setVariant(variant);
  viewer.setCutaway(false);
  viewer.setPhase(1.55);
  assert.equal(viewer.setPlaying(true),false,view+' plays against reduced motion');
  draw();
  assert.equal(viewer.getPhase(),1.55,view+' moved from the selected static frame');
  viewer.setPhase(5);draw();
  assert.equal(viewer.getPhase(),5,view+' cannot inspect the static endpoint');
  const {visibleMeshes,triangles}=viewer.getRenderDiagnostics();
  assert(visibleMeshes>0 && visibleMeshes<3500,view+' visible mesh budget');
  assert(triangles>0 && triangles<190_000,view+' triangle budget');
  metric[[view,variant].filter(Boolean).join('/')]={visibleMeshes,triangles};
}
console.log(JSON.stringify(metric,null,2));
console.log('PASS atlas readiness: reduction guard, static geometry and size over representative scenes.');
