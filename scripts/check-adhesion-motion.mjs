import assert from 'node:assert/strict';
import {studyHarness, THREE} from './study-harness.mjs';
import {VIEWS} from '../dist/model.js';
import {animationFor} from '../dist/comparisons.js';

const h=await studyHarness();
const near=(a,b,why)=>assert(Math.abs(a-b)<1e-6,`${why} (${a} versus ${b})`);
const get=(root,name)=>{
  const node=root.getObjectByName(name);
  assert(node,name);
  return node;
};
const position=n=>n.getWorldPosition(new THREE.Vector3());
const bounds=n=>new THREE.Box3().setFromObject(n,true);
const readings={};
for(const id of ['rolling','spin','slide','protection','sanding']){
  const captions=animationFor(VIEWS.adhesion,id,'adhesion-contact');
  assert.deepEqual([captions.steps[0].at,captions.steps.at(-1).at],[0,1]);
  assert.equal(captions.label,VIEWS.adhesion.variants.find(v=>v.id===id).title);
  const values=readings[id]=[];
  for(let i=0;i<=100;i++){
    const scene=h.set('adhesion',id,i/20).root;
    const wheel=get(scene,'contact-wheelset'),disc=get(scene,'rotating-brake-disc');
    const front=get(scene,'front-friction-pad'),rear=get(scene,'rear-friction-pad');
    const marker=get(scene,'centre-position-marker'),bar=get(scene,'effort-indicator');
    const p=position(wheel),turn=-wheel.rotation.z;
    near(p.x,-1.6+i*.032,'Common centre travel');
    near(p.y-.75,.19,'Tread at rail height');
    near(position(marker).x,p.x,'Independent pointer');
    near(position(disc).distanceTo(p),0,'Disc axis');
    near(disc.rotation.z,wheel.rotation.z,'Rotating parts must agree');
    const gap=bounds(front).min.z-bounds(disc).max.z;
    near(gap,bounds(disc).min.z-bounds(rear).max.z,'Opposed pad gaps');
    assert(gap>=-1e-6,'Penetration');
    const effort=bar.visible?bar.scale.y:0;
    if(['slide','sanding','protection'].includes(id)&&effort>0)near(gap,0,'Braking requires contact');
    if(['rolling','spin'].includes(id))assert(gap>.10);
    if(id==='rolling')near(turn,(p.x+1.6)/.75,'Rolling without slip');
    if(i)assert(turn>values.at(-1).turn,'Unexpected reversal');
    if(i===0){
      const rim=get(wheel,'indexed-wheel');
      const {groups,index}=rim.geometry;
      assert.deepEqual(groups.map(g=>g.materialIndex),[0,1,0,1,0],'Painted wheel sectors');
      let next=0;
      for(const g of groups){assert.equal(g.start,next);next+=g.count;}
      assert.equal(next,index.count,'Paint covers the wheel without missing faces');
      const cylinders=[];scene.traverse(n=>{if(n.name==='brake-cylinder')cylinders.push(n);});
      assert.equal(cylinders.length,2);
      for(const c of cylinders){
        const box=bounds(c);
        assert(box.min.z>-1.07&&box.max.z<1.07,'Brake actuator passes into wheel');
      }
    }
    if(id==='sanding')for(const grain of get(scene,'sand-delivery-grains').children){
      const g=position(grain);
      assert(g.x>p.x&&g.y>=.21&&g.y<=.34);
      assert(Math.hypot(g.x-p.x,g.y-p.y)>.78,'Sand path intersects wheel');
      near(g.z,-1.2,'Nozzle delivers above rail');
    }
    values.push({turn,gap,effort});
  }
}
const {rolling,spin,slide,protection,sanding}=readings;
assert(rolling[100].turn<spin[100].turn);
assert(protection[100].turn>slide[100].turn&&protection[100].turn<rolling[100].turn);
assert.deepEqual(sanding,slide,'Delivery is separate from the assumed grip');
const relativeSpeed=(a,i)=>(a[i].turn-a[i-1].turn)/(rolling[i].turn-rolling[i-1].turn);
assert(relativeSpeed(protection,15)<.12&&relativeSpeed(protection,55)>.92,'Recovery must be visible in angular speed');
assert(relativeSpeed(slide,55)<.12);
assert(protection[35].gap>.1&&protection[35].effort===0);
near(protection[62].gap,0,'Restore contact before reapplication');
assert(protection[100].effort>0&&protection[100].effort<protection[0].effort);
const last=h.set('adhesion','protection',5,{playing:true}).root;
near(-get(last,'contact-wheelset').rotation.z,protection[100].turn,'Endpoint during playback');
const rewind=h.set('adhesion','rolling',0).root;
near(get(rewind,'contact-wheelset').rotation.z,0,'Replay');
console.log('PASS adhesion: 505 poses, rolling reference, rotation recovery, pad contact under brake effort, separate sanding path and per-case captions');
