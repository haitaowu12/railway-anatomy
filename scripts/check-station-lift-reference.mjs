import assert from 'node:assert/strict';
import {studyHarness,THREE,visible} from './study-harness.mjs';
import {LIFT_RISE,liftPose} from '../dist/station-lift-reference.js';
const h=await studyHarness(),root=h.set('station-lift-reference','landing').root;
const find=name=>{const o=root.getObjectByName(name);assert(o,name);return o;};
const photo=find('lift-photo-landing'),diagram=find('lift-teaching-section');
assert(visible(photo)&&!visible(diagram));
assert(photo.children.length>=10,'landing has distinct surrounding structure');
assert(find('photo-landing-door-left').position.x<0);
const car=find('travelling-lift-car'),rider=find('passenger-position');
const thresholds=[];diagram.traverse(n=>{if(n.name==='landing-sill')thresholds.push(n);});
assert.equal(thresholds.length,2);
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} vs ${b}`);
let last=0,wasNearLower=false,wasNearUpper=false;
for(let i=0;i<=250;i++){
 const p=i/250,{height,lowerDoor,upperDoor}=liftPose(p);
 h.set('station-lift-reference','section',5*p,{playing:i%2===0});
 assert(visible(diagram)&&!visible(photo));
 assert(car.position.y>=last);last=car.position.y;
 near(car.position.y,height);near(rider.position.y,height);
 for(const [name,open] of [['lower-landing-door',lowerDoor],['upper-landing-door',upperDoor],['travelling-car-door',Math.max(lowerDoor,upperDoor)]]){
  for(const [side,sign] of [['left',-1],['right',1]]) near(find(name+'-'+side).position.x,sign*(.36+.704*open));
 }
 if(height>0&&height<LIFT_RISE){near(lowerDoor+upperDoor,0);assert(rider.position.z<0,'passenger stays in the car');}
 for(const [j,open] of [upperDoor,lowerDoor].entries())if(open>0){
  const sill=thresholds[j].getWorldPosition(new THREE.Vector3());
  const movingSill=car.getObjectByName('car-sill').getWorldPosition(new THREE.Vector3());
  assert(Math.abs(sill.y-movingSill.y)<.006,'opening only at a level threshold');
 }
 if(rider.position.z>1&&rider.position.z<1.25){
  assert(lowerDoor>.99||upperDoor>.99,'threshold crossing only with open doors');
  if(height===0)wasNearLower=true;else wasNearUpper=true;
 }
}
assert(wasNearLower&&wasNearUpper);
console.log('PASS reference-led station lift: separate landing and section, level thresholds, correct door choreography and passenger continuity across 251 positions.');
