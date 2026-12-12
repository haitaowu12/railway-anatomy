// Cross-check the shipped notes, switching logic, timeline and visible meshes.
import assert from 'node:assert/strict';
import {topologyMarkup} from '../dist/topology-ui.js';
import {getInterfaceContext} from '../dist/control-interfaces-data.js';
import {NOTES} from '../dist/review-control.js';
import {CONCEPTS,SOURCES} from '../dist/catalog.js';
import {domainFor,VIEWS} from '../dist/model.js';
import {canAnimate} from '../dist/comparisons.js';
import {representationFor} from '../dist/representation-guidance.js';
import {pointIndicationDiagram} from '../dist/point-machine.js';
import {COMMUNICATIONS_VIEW_DATA} from '../dist/communications-data.js';
import {viewerHarness,THREE} from './viewer-test-harness.mjs';

const ids = CONCEPTS.filter(c=>['control','communications'].includes(domainFor(c.id)?.id)).map(c=>c.id);
assert.deepEqual(Object.keys(NOTES).sort(),ids.sort());
const sourceIDs = new Set(SOURCES.map(s=>s.id));
for (const field of ['observe','limit']) {
  const values=Object.values(NOTES).map(n=>n[field]?.trim());
  assert(values.every(Boolean));
  assert.equal(new Set(values).size,ids.length,field);
}
for (const [id,note] of Object.entries(NOTES)) {
  assert(note.sources.length && note.sources.every(ref=>sourceIDs.has(ref)),id);
  const concept=CONCEPTS.find(c=>c.id===id);
  assert.equal(concept.field?.observe,note.observe,id);
  assert.equal(concept.field?.limit,note.limit,id);
  assert(note.sources.every(ref=>concept.field.sources.includes(ref)&&concept.sources.includes(ref)),id);
  for(const key of ['summary','details','caveat','label'])if(key in note)
    assert.deepEqual(concept[key],note[key],id+' '+key);
}

for(const [id,domain] of Object.entries({
  'point-machine':'signalling','track-circuit':'signalling','gsm-r-frmcs':'network',
  'train-radio':'network','operational-cab-radio':'radio','passenger-info':'passenger','cctv':'security'
}))assert.equal(getInterfaceContext(id).domain,domain,id);

let animations=0;
for (const [view,v] of Object.entries(COMMUNICATIONS_VIEW_DATA)) {
  for (const {id,motion,animation,topology} of v.variants) {
    const rep=representationFor(view,id);
    assert(rep.equipmentContext,view+'/'+id);
    assert.equal(canAnimate(VIEWS[view],id),motion,view+'/'+id);
    if (!motion) continue;
    ++animations;
    assert.equal(rep.motionKind,id==='information'?'trace':'mechanism',view+'/'+id);
    if (view==='communications-network') continue; // Cabinet doors have no message sequence.
    for (const step of animation.steps) {
      assert(step.activeNodes.length && step.activeNodes.every(x=>topology.nodes.some(n=>n.id===x)),step.label);
      assert(step.activeEdges.every(i=>topology.edges[i]),step.label);
      if (step.label==='Returned indication') {
        assert(step.activeEdges.every(i=>!['hmi','head'].includes(topology.edges[i].from)||topology.edges[i].to==='hmi'),
          'return path must not highlight a request');
      }
    }
  }
}
assert.equal(animations,8);
const scada=id=>VIEWS['communications-scada'].variants.find(v=>v.id===id);
assert(!scada('status').topology.edges.some(e=>e.from==='hmi'));
assert(scada('command').topology.edges.some(e=>e.from==='hmi'));
assert.equal(scada('stale').motion,false);
for(const edge of scada('stale').topology.edges.filter(e=>[e.from,e.to].sort().join('/')==='gateway/head'))
  assert.equal(edge.status,'unavailable',edge.label);

for(const id of ['proved','unproved','detector-missing']){
  const output=pointIndicationDiagram(id).edges.find(e=>e.to==='output');
  assert.equal(output.status,id==='proved'?'unknown':'unavailable');
}

for(const t of [pointIndicationDiagram('detector-missing'),scada('stale').topology]){
  const html=topologyMarkup(t,null);
  const broken=t.edges.filter(e=>e.status==='unavailable');
  assert(broken.length>0);
  const svg=[...html.matchAll(/<g data-topology-edge="(\d+)" class="is-unavailable">.*?<path (class="topology-path[^>]+)>/gs)];
  assert.equal(svg.length,broken.length);
  for(const [,i,path] of svg){
    assert.equal(t.edges[i].status,'unavailable');
    assert.doesNotMatch(path,/marker-(start|end)/);
  }
  assert.equal((html.match(/aria-label="connection unavailable"/g)||[]).length,broken.length*2);
  assert(html.includes('marker-end='),'unaffected connections still have delivery arrows');
}

for (const realistic of [false,true]) {
  const {viewer,root,draw}=await viewerHarness({realistic});
  try {
    const one=name=>{
      const node=root().getObjectByName(name);
      assert(node,name);
      return node;
    };
    viewer.setView('interlocking');
    viewer.setSignals(true);
    for (const id of ['proved','detector-missing','unproved','proved']) {
      viewer.setVariant(id);draw();
      const proved=id==='proved';
      assert.equal(pointIndicationDiagram(id).nodes.find(n=>n.id==='detector').status==='available',proved);
      assert.equal(one('movement-authority-information-path').visible,proved,id);
      const returned=one('interlocking-information-path');
      assert.equal(returned.getObjectByName('explanatory-direction-arrow').visible,proved,id);
      assert.equal(one('signal-stop-lamp').material.color.getHex(),proved?0x344751:0xf28075,id);
      assert.equal(one('signal-proceed-lamp').material.color.getHex(),proved?0x92dbc0:0x344751,id);
      const blades=one('movable-switch-blades');
      assert.equal(blades.position.z,one('actuation-rod').position.z,id);
      const seatGap=(.72-.105/2)-(.555+.065/2+blades.position.z);
      if(id==='unproved')assert(seatGap>.06,'incomplete throw must stop short');
      else assert(Math.abs(seatGap)<1e-9,'missing indication does not stop the mechanical throw');
    }
    viewer.setView('communications-scada');
    for (const id of ['status','command']) {
      viewer.setVariant(id);draw();
      for(const label of ['Damper in motion','Local equipment action','Contact changes','Input acquired']){
        const step=scada(id).animation.steps.find(s=>s.label===label);
        if(!step)continue;
        viewer.setPhase(5*step.at);draw();
        root().updateMatrixWorld(true);
        const bar=one('scada-damper-linkage');
        const drive=one('scada-actuator-shaft');
        for(let i=0;i<4;i++){
          const pin=one('scada-link-pin-'+i);
          const at=bar.worldToLocal(pin.getWorldPosition(new THREE.Vector3()));
          assert(at.distanceTo(new THREE.Vector3(0,.52*i,0))<1e-8,'pin must stay on the translating bar');
          assert.equal(drive.rotation.x,one('scada-damper-blade-'+i).rotation.x);
        }
        assert.equal(one('scada-position-contact-arm').rotation.z!==0,['Contact changes','Input acquired'].includes(label),label);
        assert.equal(one('scada-acquired-input').children[1].visible,label==='Input acquired',label);
        assert.equal(one('scada-output-relay-armature').rotation.z!==0,id==='command',id);
      }
    }
    viewer.setVariant('stale');draw();
    assert.equal(one('scada-uplink').visible,false);
    assert.equal(one('scada-unavailable-link').visible,true);
    assert.equal(one('scada-output-relay-armature').rotation.z,0);
  } finally { viewer.dispose(); }
}
console.log('PASS',ids.length,'control and communications notes,',animations,'equipment sequences, all interlocking end states and SCADA contact, input and output in both detail modes.');
