import assert from 'node:assert/strict';
import {studyHarness,THREE,visible} from './study-harness.mjs';
import {damperPose} from '../dist/ek-eu-damper.js';
const h=await studyHarness(),root=h.set('ek-eu-damper','equipment').root;
const find=n=>{const o=root.getObjectByName(n);assert(o,n);return o;};
const named=find('ek-eu-oem-assembly'),duct=find('generic-damper-plate'),blade=find('oem-blade-pivot');
const generic=find('generic-single-blade-pivot'),path=find('qualitative-open-path');
const cover=find('oem-fixed-actuator-cover'),pos=cover.position.clone();
const near=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const bounds=n=>new THREE.Box3().setFromObject(n);
const broad=find('one-broad-oem-blade');
assert(visible(named)&&!visible(duct));
for(let i=0;i<=200;i++){
 const p=i/200,k=damperPose(p);
 h.set('ek-eu-damper','equipment',5*p,{playing:true});
 assert(visible(named)&&!visible(duct));assert(cover.position.equals(pos));near(blade.rotation.x,Math.PI/2-k.angle);
 const b=bounds(broad);
 near(b.getCenter(new THREE.Vector3()).y,1.53);
 assert(b.min.y>.32&&b.max.y<2.75,'fixed pivot and blade within vertical case opening');
 h.set('ek-eu-damper','air-path',5*p,{playing:i%2===0});
 assert(!visible(named)&&visible(duct));near(generic.rotation.x,k.angle);
 assert.equal(visible(path),k.pathVisible);
 if(k.pathVisible){
  near(generic.rotation.x,Math.PI/2);
  const face=bounds(find('generic-occluding-blade'));
  for(const line of path.children.filter(n=>n.name==='open-flow-line')){
   const air=bounds(line);assert(!face.intersectsBox(air),'arrows clear above/below the aligned blade');
  }
 }
}
h.set('ek-eu-damper','air-path',2.73,{playing:true});
const arrow=find('open-flow-arrow'),before=arrow.position.z;
h.set('ek-eu-damper','air-path',2.73,{playing:false});
near(arrow.position.z,before);
h.set('ek-eu-damper','air-path',2.73,{signals:false});
assert(!visible(path),'Hidden signals should also hide duct arrows');
h.set('ek-eu-damper','air-path',0);
assert(!visible(path));
assert(bounds(find('generic-occluding-blade')).getSize(new THREE.Vector3()).y>2);
console.log('PASS single-blade damper: separate named case/duct, fixed cover, centred pivot and no air markers through closed or transitioning geometry in 201 poses.');
