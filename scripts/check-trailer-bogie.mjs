import assert from 'node:assert/strict';
import {studyHarness,THREE} from './study-harness.mjs';
import {trailerPose} from '../dist/trailer-bogie.js';
import {CONCEPTS,SOURCES} from '../dist/catalog.js';
const h=await studyHarness();
const named=(group,name)=>{const found=[];group.traverse(n=>{if(n.name===name)found.push(n);});return found;};
const world=o=>o.getWorldPosition(new THREE.Vector3());
const eps=1e-5;
const position=(phase)=>h.set('trailer-bogie','trailer',phase*5);
const r=position(0).root;
const frame=r.getObjectByName('sf7000-welded-inboard-frame');
const body=r.getObjectByName('sf7000-body-section');
const carrier=r.getObjectByName('sf7000-fixed-caliper-carriers');
assert.equal(carrier.parent,frame);
const wheelsets=['trailer-first-wheelset','trailer-second-wheelset'].map(name=>r.getObjectByName(name));
const stacks=named(r,'primary-laminated-stack');
const bags=named(r,'secondary-air-bellows');
const pads=named(r,'wheel-input-pad');
assert.deepEqual([stacks.length,bags.length,pads.length], [4,2,2]);
const neutral=(node)=>world(node).y;
assert.equal(position(0).shells.length,2,'cutaway hides only the two near wheel webs');
assert(position(0).shells.every(n=>n.name==='trailer-wheel-web-section'&&n.parent.name==='trailer-wheel-rim'));
const y0={frame:neutral(frame),body:neutral(body)};
const guide=r.getObjectByName('sf7000-primary-stage');
const pins=r.getObjectByName('centre-pin-and-rubber-buffer');
assert.equal(named(guide,'primary-swing-arm').length,4);
assert.equal(named(guide,'primary-damper').length,4);
assert.equal(named(r,'anti-yaw-damper').length,2);
assert.equal(named(r,'secondary-lateral-damper').length,2);
assert.equal(named(r,'secondary-vertical-damper').length,2);
for(let sample=0;sample<=80;sample++){
  const p=sample/80;position(p);
  const {lift,pitch}=trailerPose(p);
  assert.equal(frame.rotation.z,pitch);
  for(const [i,axle] of wheelsets.entries()){
    const ax=world(axle);assert(Math.abs(ax.y-(i===0?1.03+lift:1.03))<eps);
    assert(Math.abs(ax.y-.76-(world(pads[i]).y+.27))<eps,'each rigid wheelset stays on its pad');
    const discs=named(axle,'trailer-axle-mounted-disc');assert.equal(discs.length,2);
    assert(discs.every(d=>Math.abs(world(d).y-ax.y)<eps&&Math.abs(world(d).z)<.5));
    const bearings=named(axle,'trailer-inboard-axlebox');assert.equal(bearings.length,2);
    assert(bearings.every(o=>Math.abs(world(o).z)<1.6));
  }
  for(const o of stacks){
    const {arm,frame:seat}=o.userData.endpoints;
    assert(seat[1]-arm[1]>.09,'no inverted spring under maximum lift');
    assert(Math.abs(o.children[0].position.y - .02*o.children[0].scale.y-arm[1])<eps);
    assert(Math.abs(o.children.at(-1).position.y + .02*o.children.at(-1).scale.y-seat[1])<eps);
  }
  for(const o of bags){
    const {frame:seat,body:floor}=o.userData.endpoints;
    assert(floor[1]>seat[1]);
    assert(Math.abs(o.children[0].position.y-.0525*o.children[0].scale.y-seat[1])<eps);
    assert(Math.abs(o.children.at(-1).position.y+.0525*o.children.at(-1).scale.y-floor[1])<eps);
    assert(Math.abs(floor[1]-(world(body).y-.15))<eps);
  }
  const pin=pins.children[0],buffer=pins.children[1];
  const pinBox=new THREE.Box3().setFromObject(pin),bufferBox=new THREE.Box3().setFromObject(buffer);
  assert(pinBox.intersectsBox(bufferBox),'centre pad and pin stay engaged in the illustration');
  assert(pinBox.min.y>1.95,'centre longitudinal pin does not become the rail-load support');
  if(lift>.02)assert(world(frame).y-y0.frame>world(body).y-y0.body&&world(body).y-y0.body>0);
}
assert.deepEqual(trailerPose(0).lift,trailerPose(1).lift);
const source=SOURCES.find(s=>s.id==='N-SF7-TRAILER');
assert(source.url.endsWith('#page=11'));
assert(CONCEPTS.filter(c=>c.id.startsWith('trailer-')).every(c=>c.sources.includes(source.id)));
console.log('PASS SF7000 trailer: inboard wheelsets, primary laminate and secondary seats retain physical endpoints; frame and brake attachments, contact pads and distinct centre transfer checked at 81 poses.');
