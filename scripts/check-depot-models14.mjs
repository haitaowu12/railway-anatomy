// Purpose-specific geometry checks for the fictional v14 facility examples.
// They test only the named elements and sample points. This is not a clearance analysis.
import assert from 'node:assert/strict';
import {byId} from '../dist/facility-catalog.js';
import {makeModel} from '../dist/facility-model.js';
import {Vector3,Box3} from '../dist/vendor/three.module.js';

const position=node=>node.getWorldPosition(new Vector3());
const bounds=node=>new Box3().setFromObject(node);
function named(node,name){
  const list=[];
  node.traverse(n=>{if(n.name===name)list.push(n);});
  return list;
}
const one=(node,name)=>{
  const list=named(node,name);
  assert.equal(list.length,1,name);
  return list[0];
};
const near=(a,b,key)=>assert(Math.abs(a-b)<1e-6,key+' '+a+' vs '+b);
const make=(id,scenario,level=5)=>makeModel(byId.get(id),{scenario,level});

let wheelChecks=0,tableChecks=0,deliveryChecks=0;
for(const scenario of [0,1,2]){
  for(const level of [0,1,2,3,4,5]){
    const model=make('drainage',scenario,level);
    const rails=named(model.root,'rail head').map(bounds);
    const wheels=named(model.root,'wash wheel');
    assert.equal(rails.length,2);
    assert.equal(wheels.length,8);
    const pit=bounds(one(model.root,'pit bottom'));
    for(const r of rails)assert(r.max.z<pit.min.z,'wash road clear of pit');
    const car=one(model.root,'generic wash car');
    const posts=named(model.root,'wash frame pier').map(bounds);
    assert.equal(posts.length,4);
    const stored=one(model.root,'reuse level');
    for(let i=0;i<=(level>=4?100:0);i++){
      model.seek(i/100);
      const body=bounds(car);
      for(const post of posts)assert(!post.intersectsBox(body),'car outside frame pier');
      for(const wheel of wheels){
        const p=position(wheel);
        const rail=rails.find(r=>p.z>=r.min.z&&p.z<=r.max.z);
        assert(rail,'wheel is over a wash rail');
        assert(p.x>rail.min.x&&p.x<rail.max.x);
        near(p.y-wheel.scale.x,rail.max.y,'wheel rolling datum');
        wheelChecks++;
      }
      if(level>=4&&scenario!==0)near(car.position.x,-7.69,'car held clear');
      if(scenario===1)near(stored.scale.y,1.22,'no draw under hold');
    }
    model.dispose();
  }
  const w=make('workshop',scenario),root=w.root;
  const plate=one(root,'table-deck');
  const pitWalls=[...named(root,'pit-retaining-wall'),...named(root,'pit-end-wall')].map(bounds);
  assert.equal(pitWalls.length,4);
  const kit=one(root,'work-bay-parts-trolley');
  const columns=[...named(root,'runway-support'),...named(root,'service-pedestal'),...named(root,'press-column')].map(bounds);
  assert.equal(columns.length,10);
  const body=one(root,'supported-vehicle-body');
  const heads=named(root,'retractable-support-head');
  assert.equal(heads.length,4);
  for(let i=0;i<=200;i++){
    w.seek(i/200);
    const board=bounds(plate),load=bounds(kit);
    for(const wall of pitWalls)assert(!board.intersectsBox(wall),'moving deck within chamber');
    for(const col of columns)assert(!load.intersectsBox(col),'handover trolley reaches bay without crossing a support');
    assert(load.max.z<7.13,'part delivery outside staff aisle');
    if(scenario===1)near(position(kit).x,13.61,'held job has no handover');
    if(i===200&&scenario!==1)near(position(kit).z,2.84,'kit reaches handover');
    if(i===0)for(const h of heads)near(bounds(h).max.y,bounds(one(body,'underframe')).min.y,'support level');
    if(body.parent.position.x>0)for(const head of heads)assert(bounds(head).max.y<1.17,'supports lowered before departure');
    tableChecks++;
  }
  w.dispose();

  const stores=make('stores',scenario);
  const trolley=one(stores.root,'powered-parts-trolley');
  const stock=one(stores.root,'received-bearing-kit');
  const other=one(stores.root,'verified-replacement-kit');
  const spurs=named(stores.root,'side-transfer-spur').map(bounds);
  assert.equal(spurs.length,3);
  for(let i=0;i<=200;i++){
    stores.seek(i/200);
    const cart=bounds(trolley);
    near(position(trolley).z,.82,'straight handling lane');
    for(const s of spurs)assert(!cart.intersectsBox(s),'trolley beside spur');
    if(scenario&&i>=74)near(position(stock).z,-3.38,'held kit remains in quarantine');
    if(scenario===2)assert(other.visible);
    for(const obj of [stock,other]){
      if(!obj.visible)continue;
      const p=position(obj);
      assert(spurs.some(s=>p.x>=s.min.x&&p.x<=s.max.x&&p.z>=s.min.z&&p.z<=s.max.z)||
        (Math.abs(p.x-position(trolley).x)<1e-5&&p.z>=cart.min.z-.04&&p.z<=cart.max.z),'case on cart or branch');
    }
    deliveryChecks++;
  }
  if(scenario!==1)near(position(scenario===2?other:stock).x,-11.72,'expected case reaches workshop');
  stores.dispose();

  const plant=make('plant',scenario);
  const fan=one(plant.root,'impeller'),cooling=one(plant.root,'room heat rejection fan');
  const ribbons=named(plant.root,'air ribbon pivot');
  assert.equal(ribbons.length,9);
  plant.seek(.05);
  assert(ribbons.every(r=>r.rotation.z===0));
  near(fan.rotation.x,0,'wheel initially stopped');
  plant.seek(.88);
  assert.equal(fan.rotation.x!==0,scenario!==1);
  assert(cooling.rotation.z>0);
  assert(ribbons.every(r=>(r.rotation.z>0)===(scenario!==1)));
  plant.dispose();
  const anatomy=make('plant',scenario,3);
  for(const part of ['open distribution','open drive','open signals'])one(anatomy.root,part);
  anatomy.dispose();
}
console.log('PASS depot and plant v14 · '+wheelChecks+' wash wheel positions, '+tableChecks+' table and service-cart poses, '+deliveryChecks+' stock poses and all three ventilation conditions');
