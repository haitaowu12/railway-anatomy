import assert from 'node:assert/strict';
import {assemblyFunctionalPaths, buildAssemblyIndex, assemblyTree} from '../dist/assembly-contract.js';
import {studyHarness, THREE} from './study-harness.mjs';
import {buildAxleBrakeView} from '../dist/axle-brake-reference.js';
import {buildPlugDoor} from '../dist/plug-door-model.js';
import {buildSuspensionView} from '../dist/suspension-reference.js';
import {createEquipmentDetails} from '../dist/equipment-details.js';

const h=await studyHarness();
const world=n=>n.getWorldPosition(new THREE.Vector3());
const all=(parent,name)=>{
  const out=[];
  parent.traverse(node=>{if(node.name===name)out.push(node);});
  return out;
};
const near=(a,b,reason)=>assert(Math.abs(a-b)<1e-6,reason+' ('+a+', '+b+')');

buildAxleBrakeView('axle-disc-brake',h.api);
buildSuspensionView('secondary-suspension',h.api);
const brake=h.set('axle-disc-brake','wzt').root;
const rotor=brake.getObjectByName('wzt-rotor'), axle=brake.getObjectByName('wzt-wheelset');
const mount=brake.getObjectByName('wzt-frame-reaction'),fixed=world(mount);
const indicators=all(brake,'rotation-index');
assert.equal(indicators.length,3);
const trailerRecord=h.set('trailer-bogie','trailer'),trailer=trailerRecord.root;
buildAssemblyIndex(trailerRecord);
const [support]=assemblyFunctionalPaths(trailerRecord);
assert.deepEqual(support.steps.map(s=>s.conceptId),['trailer-body-interface','trailer-secondary','trailer-frame','trailer-primary','trailer-wheelsets']);
assert(support.steps.every(s=>trailerRecord.instances.has(s.instanceId)));
const armLabels=assemblyTree(trailerRecord).filter(s=>s.label.startsWith('Swing arm'));
assert.equal(new Set(armLabels.map(s=>s.label)).size,4,'Repeated swing arms must identify their positions');
const arms=all(trailer,'trailer-rigid-arm'), initial=arms.map(a=>a.scale.y);
const cases=all(trailer,'damper-case'),rods=all(trailer,'damper-rod');
assert.equal(cases.length,10);
const lengths=cases.map(c=>c.scale.y);
const bridges=all(trailer,'trailer-carrier-bridge');
const discs=all(trailer,'trailer-axle-mounted-disc');
assert.equal(arms.length,4);
assert.equal(bridges.length,4);
assert.equal(discs.length,4);
const door=h.api.startModel('plug-test');
const moveDoor=buildPlugDoor(door,h.api,createEquipmentDetails(h.api).inspect);
const links=all(door,'plug-motion-reference-link');
assert.equal(links.length,2);
let angle=0,rate=0;
for(let i=0;i<=100;i++){
  const p=i/100;
  h.set('axle-disc-brake','wzt',p*5);
  near(rotor.rotation.z,axle.rotation.z,'Disc and axle must turn as a unit');
  near(world(mount).distanceTo(fixed),0,'Fixed reaction mount moved');
  const step=angle-rotor.rotation.z;
  if(i>0&&i<=70)assert(step>0,'Missing or reversed rotation');
  if(i>1&&i<=32)near(rate,step,'Slowed before the pads made contact');
  if(i>32&&i<=70)assert(step<rate,'Expected progressive slowing during contact');
  if(i>70)near(step,0,'Release restarted the wheelset');
  for(const mark of indicators){
    const point=mark.localToWorld(new THREE.Vector3(1,0,0)).sub(world(mark));
    near(point.x,Math.cos(rotor.rotation.z),'Mark lost angular registration');
    near(point.y,Math.sin(rotor.rotation.z),'Mark turned the wrong way');
  }
  angle=rotor.rotation.z;rate=step;
  h.set('trailer-bogie','trailer',p*5);
  arms.forEach((arm,j)=>near(arm.scale.y,initial[j],'Swing arm stretched during lift'));
  cases.forEach((c,j)=>{
    const rod=rods[j];
    near(c.scale.y,lengths[j],'Damper casing stretched');
    near(rod.scale.y,lengths[j],'Damper rod stretched');
    const distance=world(c).distanceTo(world(rod));
    assert(distance>0&&distance<lengths[j],'Damper lost overlap');
  });
  // Project the centre of each swept disc into the closest bridge's axes.
  // Even at full lift its outer radius must clear the fixed bridge.
  for(const disc of discs){
    const pos=world(disc);
    const bridge=bridges.find(b=>Math.sign(world(b).x)===Math.sign(pos.x)&&Math.sign(world(b).z)===Math.sign(pos.z));
    const centre=bridge.worldToLocal(pos);
    assert(Math.abs(centre.x)>.48+.075,'Disc passed through carrier');
  }
  h.set('secondary-suspension','section',p*5);
  const bellows=h.models.get('secondary-suspension').root.getObjectByName('spring-bellows');
  for(const edge of bellows.children.slice(1)){
    const bounds=new THREE.Box3().setFromObject(edge);
    near(bounds.max.y,world(bellows.parent.getObjectByName('spring-body-carrier')).y-.04,'Top bead detached');
  }
  moveDoor(p);
  door.updateWorldMatrix(true,true);
  for(const [j,link] of links.entries()){
    const side=j===0?'left':'right';
    const leaf=door.getObjectByName('plug-leaf-'+side),carrier=door.getObjectByName('plug-carriage-'+side);
    const length=link.children[0].geometry.parameters.height;
    const pivot=link.localToWorld(new THREE.Vector3(0,-length/2,0));
    const tip=link.localToWorld(new THREE.Vector3(0,length/2,0));
    near(pivot.distanceTo(carrier.localToWorld(new THREE.Vector3(0,-.035,0))),0,'Link left carriage');
    near(tip.distanceTo(leaf.localToWorld(new THREE.Vector3(0,1.56,0))),0,'Link left leaf');
    near(pivot.distanceTo(tip),length,'Link stretched');
  }
}
h.set('axle-disc-brake','wzt',0);
near(rotor.rotation.z,0,'Rewind retained stale brake angle');
console.log('PASS Vehicle motion at 101 poses: disc and wheel indexing, braking and release, fixed swing arms, carrier clearance, spring bead seating and door link endpoints.');
