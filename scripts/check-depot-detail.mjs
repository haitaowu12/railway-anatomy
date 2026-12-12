#!/usr/bin/env node
// Physical interfaces in the detailed depot views. Test the shipping meshes
// and transforms so that camera changes cannot conceal a broken connection.
import assert from 'node:assert/strict';
import {viewerHarness,THREE} from './viewer-test-harness.mjs';
const {viewer,root,draw}=await viewerHarness({realistic:true});
const bounds=node=>new THREE.Box3().setFromObject(node);
const centre=node=>node.getWorldPosition(new THREE.Vector3());
const equal=(a,b,what)=>assert(Math.abs(a-b)<1e-5,what+' '+a+' vs '+b);
function scene(id,variant,t=0){
  viewer.setView('depot-'+id);viewer.setCutaway(true);viewer.setVariant(variant);viewer.setPhase(t);draw();
  root().updateWorldMatrix(true,true);
}
function named(name,count){
  const entries=[];root().traverseVisible(node=>{if(node.name===name)entries.push(node);});
  if(count!==undefined)assert.equal(entries.length,count,name);
  return entries;
}
for(const [id,variant] of [['maintenance','inspection'],['maintenance','jacks'],['maintenance','wheel-lathe'],['maintenance','lifting'],['workshop','lathe']]){
  scene(id,variant);
  const rails=named('depot-rail-head');
  equal(Math.min(...rails.map(n=>bounds(n).min.x)),-12,'west approach');
  equal(Math.max(...rails.map(n=>bounds(n).max.x)),12,'east approach');
  for(const jamb of named('depot-road-jamb',4))assert(Math.abs(centre(jamb).z)>1.2,'portal blocks track');
  if(id==='maintenance'){
    named('roof-access-tread',30);
    for(const stairs of named('roof-access-stairs',2)){
      const treads=stairs.children.filter(n=>n.name==='roof-access-tread').map(bounds);
      equal(treads[0].min.x,5.9,'top step abuts platform');
      equal(treads[0].max.y,bounds(named('roof-access-deck',2)[0]).max.y,'level landing');
      assert(treads.slice(1).every((b,i)=>b.max.y<treads[i].max.y),'stairs must descend towards floor');
    }
  }
  if(variant==='inspection')for(const support of named('inspection-rail-bearing',2))equal(bounds(support).max.y,centre(rails[0]).y-.16,'rail foot on support');
  if(variant.includes('lathe')){
    for(const t of [0,1,2.5,4,5]){
      viewer.setPhase(t);draw();root().updateWorldMatrix(true,true);
      for(const rotor of named('lathe-drive-rotor',4)){
        const p=centre(rotor);
        for(const rail of rails)assert(bounds(rail).distanceToPoint(p)>.21,'running rail cuts through lathe roller');
        for(const tip of named('lathe-cutting-tip',2))assert(bounds(tip).distanceToPoint(p)>.21,'cutting tool crosses roller');
      }
    }
  }
}
scene('maintenance','lifting',4);
for(const mark of named('bogie-carrier-wheel-mark',4))equal(mark.rotation.x,4.2/.12,'transverse travel');
scene('wash','mobile',2.5);
for(const head of named('wash-brush-rotor',2)){
  const p=centre(head);
  for(const nozzle of named('wash-spray-nozzle',10)){
    const n=centre(nozzle);assert(Math.hypot(n.x-p.x,n.z-p.z)>.41,'nozzle hits brush');
  }
}
scene('wash','wash');
named('wash-brush-drive-shaft',4);named('wash-intertank-main',2);
for(const variant of ['short','long']){
  scene('train-fit',variant,5);
  const end=centre(named('fit-lead-axle-witness',1)[0]);
  const span=bounds(named('fit-axle-to-pit-limit',1)[0]);
  equal(end.x,variant==='short'?span.max.x:span.min.x,'end marker follows stopped axle');
  named('fit-rail-bearing-shoulder',4);
}
console.log('Depot detail checks passed for approaches, stairs, bearings, lathe, transfer, wash and both inspection lengths.');
