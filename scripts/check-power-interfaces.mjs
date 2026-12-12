import assert from 'node:assert/strict';
import {studyHarness, THREE} from './study-harness.mjs';
import {buildAssemblyIndex, assemblyFunctionalPaths} from '../dist/assembly-contract.js';
import {electricalState, electricalMarkup, updateElectricalDiagram, ELECTRICAL_STUDIES} from '../dist/electrical-explainers.js';
import {electrificationFlow,ELECTRIFICATION_CHOICES} from '../dist/electrification.js';
import {systemDiagram} from '../dist/system-diagrams.js';
import {VIEWS} from '../dist/model.js';
import {SOURCES} from '../dist/catalog.js';

const {api, models}=await studyHarness();
const knownSources=new Set(SOURCES.map(s=>s.id));
const bounds=node=>new THREE.Box3().setFromObject(node);
const close=(a,b)=>assert(Math.abs(a-b)<1e-6,`Expected ${a} to meet ${b}`);

// Test the actual short and long spans. The contact wire's underside, not
// its centreline, must sit on both strips. Every dropper ends at a messenger
// vertex, even on a span whose length is not a multiple of dropper spacing.
for(const length of [5.7,9,21]){
  const id='overhead-'+length;
  const root=api.startModel(id);
  api.makeTrack(root,length);
  api.makeTrain(root);
  const record=models.get(id);
  const state={electrification:'overhead-ac',technology:{propulsion:'rotary',control:'loop'},mode:'motoring'};
  root.visible=true;
  record.animators.forEach(fn=>fn(state));
  root.updateWorldMatrix(true,true);
  buildAssemblyIndex(record);
  const wire=bounds(root.getObjectByName('sliding-contact-wire'));
  for(const i of [0,1]){
    const strip=bounds(root.getObjectByName('pantograph-carbon-'+i));
    close(strip.max.y,wire.min.y);
    assert(strip.min.z<wire.min.z&&strip.max.z>wire.max.z);
    assert(wire.min.x<strip.min.x&&strip.max.x<wire.max.x);
  }
  const messenger=root.getObjectByName('messenger-wire');
  const droppers=messenger.parent.children.filter(n=>n.name.startsWith('dropper-'));
  assert.equal(droppers.length,messenger.children.length-1);
  for(const [i,dropper] of droppers.entries()){
    const link=bounds(dropper.children[0]);
    assert(link.intersectsBox(wire));
    for(const [section,j] of [[i,1],[i+1,0]]){
      const vertex=messenger.children[section].geometry.parameters.path.getPoint(j);
      close(vertex.x,link.getCenter(new THREE.Vector3()).x);
      close(vertex.y,link.max.y);
    }
  }
  const paths=assemblyFunctionalPaths(record);
  for(const key of ['pantograph-support','overhead-suspension']){
    const path=paths.find(p=>p.id.endsWith('::'+key));
    assert(path,key);
    for(const source of path.sources)assert(knownSources.has(source),source);
    assert(path.steps.every(step=>record.instances.has(step.instanceId)));
    assert.equal(new Set(path.steps.map(step=>step.instanceId)).size,path.steps.length,'Path steps resolved to one parent');
  }
}

// Select the incoming pair at a tie, without displacing the measured sample.
// In each interval the crest occurs halfway between commutations.
const pairs=['AC','BC','BA','CA','CB','AB'];
for(const [i,pair] of pairs.entries()){
  const start=electricalState('power-rectifier',i/6);
  const mid=electricalState('power-rectifier',(i+.5)/6);
  assert.equal(start.high+start.low,pair);
  assert.equal(mid.high+mid.low,pair);
  assert(ELECTRICAL_STUDIES['power-rectifier'].animation.steps[i].label===pair.split('').join(' → '));
  assert(Math.abs(start.dc-Math.sqrt(3)/2)<1e-12);
  close(mid.dc,1);
}
console.log('PASS overhead contact and suspension on three spans, distinct inspectable path steps and six ideal commutations with exact phase samples.');

for(const {id,supply,returnPath} of ELECTRIFICATION_CHOICES){
  for(const sink of ['resistor','train']){
    const {nodes,sources}=electrificationFlow({view:'vehicle',mode:'regeneration',electrification:id,sink});
    assert(!nodes.includes(returnPath),'A circuit return was shown as the destination of regenerated energy');
    assert.equal(nodes.at(-1),sink==='train'?'Receiving train':supply==='AC'?'Onboard resistor → heat':'Wayside resistor → heat');
    assert.equal(nodes.includes('Line converter'),supply==='AC'&&sink==='train');
    for(const ref of sources)assert(knownSources.has(ref),ref);
  }
}
console.log('PASS all eight braking destination routes keep circuit returns separate from energy sinks.');

// A navigation or timing update may arrive with the preceding diagram in place.
// The stale element intentionally has no descendants or DOM mutation methods.
for (const [view,stale] of [['power-rectifier','power-transformer'],['power-transformer','power-rectifier']]){
  const html=electricalMarkup(view);
  assert(html.includes(`data-electrical-view="${view}"`));
  const mounted={dataset:{electricalView:stale}};
  const host={querySelector(selector){assert.equal(selector,'.electrical-principle');return mounted;}};
  updateElectricalDiagram(host,view,.25);
  const samples=[...html.matchAll(/data-motion-phase="([0-9.]+)"/g)].map(m=>Math.round(Number(m[1])*360));
  assert.deepEqual(samples,view==='power-rectifier'?[0,60,120,180,240,300,30,90,150,210,270,330]:[0,45,90,180,270,360]);
}
console.log('PASS stale diagram guards and paired handover and crest controls.');

for(const {id,supply} of ELECTRIFICATION_CHOICES){
  const d=systemDiagram({view:'electrification',electrification:id},VIEWS.electrification);
  const part=new Map(d.nodes.map(n=>[n.id,n.component]));
  const ac=supply==='AC';
  const paths=d.edges.map(e=>e.from+'>'+e.to);
  assert.equal(part.get('link'),'dc-link');
  assert.equal(part.get('terminal'),'supply-return-terminal');
  assert(paths.includes('return>terminal')&&paths.includes('terminal>source'));
  assert.equal(part.get('converter'),ac?'line-converter':undefined);
  assert.equal(part.get('transformer'),ac?'onboard-transformer':undefined);
  assert.deepEqual(d.edges.filter(e=>e.to==='return').map(e=>e.from),[ac?'transformer':'link']);
  for (const leg of ac?['collector>transformer','transformer>converter','converter>link','link>traction']:['collector>link','link>traction'])assert(paths.includes(leg),leg);
}
console.log('PASS all supply diagrams branch the circuit return upstream of the motor inverter and isolate the AC primary.');
