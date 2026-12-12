import assert from 'node:assert/strict';
import {viewerHarness,THREE} from './viewer-test-harness.mjs';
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
// A full train must fit on the straight part of the illustrated reversing road.
// These dimensions are for visual consistency, never operating clearances.
viewer.setVariant('movement');viewer.setPhase(0);
const runningTrains=[],wheels=[];
root().traverse(n=>{
  if(n.name==='overview-train-silhouette'&&n.parent?.userData.component==='network-train')runningTrains.push(n);
});
assert.equal(runningTrains.length,2);
const bounds=n=>new THREE.Box3().setFromObject(n);
const start=bounds(root().getObjectByName('reversing-berth')).min.x;
const stop=bounds(root().getObjectByName('reversing-buffer')).min.x;
for(const train of runningTrains){
  assert(stop-start>bounds(train).getSize(new THREE.Vector3()).x);
  train.traverse(n=>{if(n.name==='overview-wheel')wheels.push(n);});
}
assert.equal(wheels.length,32);
for(const phase of [0,1,2.5,3.75,5,0]){
  viewer.setPhase(phase);
  const distance=runningTrains[0].position.x+18;
  assert(Math.abs(18-runningTrains[1].position.x-distance)<1e-8);
  for(const wheel of wheels){
    const radius=wheel.children[0].geometry.parameters.radiusTop;
    assert(Math.abs(-radius*wheel.rotation.z-distance)<1e-8,'Wheel and distance disagree');
    assert(Math.abs(wheel.getWorldPosition(new THREE.Vector3()).y-radius-.212)<1e-7,'Wheel and railhead disagree');
  }
}
viewer.dispose();
console.log('PASS Both two-car trains fit the schematic reversing berth. All 32 running wheels roll against railhead and rewind.');
console.log('PASS Railway overlays, replay, control and power captions, and DC load connections');

// Inspect rail centrelines from the rendered tubes. A fan can look connected
// from above even if the buffer, last straight length or gauge is wrong.
{
  const h=await viewerHarness({initialView:'railway'});
  h.viewer.setCutaway(false);h.draw();
  const scene=h.root();
  const named=(name)=>{const nodes=[];scene.traverse(n=>{if(n.name===name)nodes.push(n);});return nodes;};
  const railPair=(name,t)=>{
    const part=scene.getObjectByName(name);
    return ['rail-left','rail-right'].map(k=>part.getObjectByName(k).geometry.parameters.path.getPoint(t));
  };
  const at=(name,t)=>railPair(name,t).reduce((a,b)=>a.add(b)).multiplyScalar(.5);
  const close=(a,b)=>assert(a.distanceTo(b)<.002,'rail mismatch '+JSON.stringify([a,b]));
  const join=(a,b)=>railPair(a,1).forEach((point,i)=>close(point,railPair(b,0)[i]));
  const origin='overview-depot-lead', offsets=[];
  join(origin,'overview-turnout-0');
  const platforms=named('outside-side-platform').flatMap(deck=>deck.children.filter(c=>c.name!=='station-canopy').map(bounds));
  for(let i=0;i<=100;i++){
    const p=at(origin,i/100);
    for(const deck of platforms)assert(deck.distanceToPoint(p)>.64,'branch intersects a passenger platform');
  }
  const length=bounds(named('overview-train-silhouette')[0]).getSize(new THREE.Vector3()).x;
  const wash=bounds(scene.getObjectByName('wash-gantry'));
  for(let i=0;i<6;i++){
    const name='overview-turnout-'+i;
    if(i<5){
      const ladder='overview-ladder-'+i;
      join(ladder,'overview-turnout-'+(i+1));
      join(i?'overview-ladder-'+(i-1):origin,ladder);
      assert(at(ladder,1).distanceTo(at(ladder,0))>4,'distinct throat needed');
    }
    const road=scene.getObjectByName('overview-road-'+i);
    const heads=road.children.filter(n=>Math.abs(n.position.y-.196)<1e-6);
    assert.equal(heads.length,2);
    const end=railPair(name,1);
    assert(Math.abs(end[1].z-end[0].z-.68)<1e-5);
    for(const [j,head] of heads.entries()){
      const b=bounds(head);
      assert(Math.abs(b.min.x-end[j].x)<.001);
      assert(Math.abs(b.max.y-end[j].y-.034)<.001);
      assert(Math.abs(head.position.z-end[j].z)<.001);
    }
    const z=at(name,1).z;
    offsets.push(z);
    const stop=bounds(scene.getObjectByName('overview-stop-'+i));
    assert(Math.abs(stop.getCenter(new THREE.Vector3()).z-z)<.001);
    assert(stop.min.x-end[0].x>length,'insufficient straight berth for the drawn train');
    if(i===2){
      assert(wash.min.x-end[0].x>length&&stop.min.x-wash.max.x>length,'whole vehicle must fit before and after gantry');
      assert(Math.abs(wash.getCenter(new THREE.Vector3()).z-z)<.001);
    }
  }
  for(const train of named('overview-train-silhouette').slice(2)){
    const p=train.getWorldPosition(new THREE.Vector3());
    const j=offsets.findIndex(z=>Math.abs(z-p.z)<.001);
    assert(j>=0,'untracked train in depot');
    assert(bounds(train).min.x>at('overview-turnout-'+j,1).x);
    assert(bounds(train).max.x<bounds(scene.getObjectByName('overview-stop-'+j)).min.x);
  }
  for(const flight of named('access-from-footbridge')){
    const treads=flight.children.filter(c=>c.geometry?.parameters.width===.226);
    assert.equal(treads.length,12);
    const top=bounds(treads.at(-1));
    const entrance=flight.parent.parent.getObjectByName('transverse-footbridge');
    assert(top.intersectsBox(bounds(entrance.children[0])),'stair must land on deck');
    const through=new THREE.Box3(new THREE.Vector3(top.min.x,top.max.y+.01,top.min.z),new THREE.Vector3(top.min.x+.6,top.max.y+.55,top.max.z));
    for(const n of [...entrance.children.slice(1),...flight.parent.parent.children.filter(c=>c.name==='circulation-tower').flatMap(c=>c.children)]){
      assert(!bounds(n).intersectsBox(through),'blocked stair opening');
    }
  }
  for(const view of ['guideway','vehicle','bogie']){
    h.viewer.setView(view);
    for(const control of ['loop','radio','fixed','etcs1','etcs2']){
      h.viewer.setTechnology({control});h.viewer.setElectrification('overhead-ac');h.draw();
      const pads=[];
      h.root().traverseVisible(n=>{if(n.name.endsWith('-plinth'))pads.push(n);});
      assert(pads.length>=3,view+' control and overhead supports');
      for(const [i,p] of pads.entries()){
        const a=bounds(p);
        assert(Math.abs(a.min.y+.27)<.001,p.name+' misses base datum');
        for(const q of pads.slice(i+1))assert(!a.intersectsBox(bounds(q)),p.name+' intersects '+q.name);
      }
    }
  }
  h.viewer.dispose();
}
console.log('PASS six distinct depot roads, gauge and train fit, clear passenger access and catenary equipment foundations');
