// Geometric regression checks for the fictional teaching layouts only.
// The probe is a test volume for the rendered figure, not an accessibility gauge.
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {byId} from '../dist/facility-catalog.js';
import {makeModel,isShown} from '../dist/facility-model.js';
const pos=o=>o.getWorldPosition(new T.Vector3());
const bounds=o=>new T.Box3().setFromObject(o);
const near=(x,y,msg)=>assert(Math.abs(x-y)<1e-5,msg+' '+x+' / '+y);
const all=(node,name)=>node.getObjectsByProperty('name',name);
const one=(node,name)=>{
  const n=node.getObjectByName(name);
  assert(n,name);
  return n;
};
const study=(id,variant,scenario)=>makeModel(byId.get(id),{level:5,variant,scenario});
let poses=0;
for(const {id:variant} of byId.get('station').variants)for(const scenario of [0,1,2]){
  const m=study('station',variant,scenario), get=name=>one(m.root,name);
  const lead=get('passenger on step-free route');
  const holder=m.items.get(scenario?'lift-b':'lift-a').node;
  const car=one(holder,'moving lift cabin'),mass=one(holder,'moving counterweight');
  const initial=car.position.y+mass.position.y;
  const doors=all(m.root,'sliding boarding door leaf');
  const plate=get('illustrative bridging plate');
  const nearRail=all(m.root,'running rail head').filter(r=>Math.abs(pos(r).z)<1);
  assert.equal(nearRail.length,2);
  const wheels=all(m.root,'wheel tread');
  assert.equal(wheels.length,8);
  for(const w of wheels){
    const rail=nearRail.find(r=>Math.abs(pos(r).z-pos(w).z)<.001);
    assert(rail,variant+' rail alignment');
    near(bounds(w).min.y,bounds(rail).max.y,variant+' station wheel contact');
  }
  const obstacles=[];
  // Focus on the space occupied by the passenger. Exclude teaching overlays
  // and the passenger itself. Refresh bounds near the route for moving parts.
  m.root.traverse(o=>{
    if(!o.isMesh||o.parent===lead||o.parent.name.includes('→')||
      ['flow marker','outline','lettering'].includes(o.name))return;
    const moving=['fixed landing door leaf','moving car door leaf','wide-lane moving paddle','escalator tread and riser','illustrative bridging plate'].includes(o.name)||
      ['moving lift cabin','sliding boarding door leaf','moving counterweight'].includes(o.parent.name);
    obstacles.push([o,bounds(o),moving]);
  });
  const envelope=new T.Box3(),size=new T.Vector3(.61,1.60,.61);
  for(let i=0;i<=500;i++){
    const t=i/500;
    m.seek(t);poses++;
    envelope.setFromCenterAndSize(pos(lead).add(new T.Vector3(0,.858,0)),size);
    near(car.position.y+mass.position.y,initial,'counterweight travel');
    if(t>=.60&&t<=.80)near(pos(lead).y,pos(car).y,'passenger in lift');
    if(t>=.946){
      assert(doors[1].position.x-doors[0].position.x>2,'open train entrance');
      assert(bounds(plate).max.z>1.63&&bounds(plate).min.z<1.385,'gap bridged');
    }
    for(const [o,box,moving] of obstacles){
      if(moving)box.setFromObject(o);
      if(box.intersectsBox(envelope)&&isShown(o))assert.fail([variant,scenario,t,o.name,o.parent.name].join(' / '));
    }
  }
  near(pos(lead).z,.87,'inside vehicle');
  m.seek(0);near(pos(lead).z,12.59,'back at bus exchange');
  assert(bounds(plate).max.z<1.43,'stowed plate');
  m.dispose();
}
console.log('PASS station wheels, boarding plate, counterweight and '+poses+' sampled passenger positions');

for(const {id:variant} of byId.get('guideway').variants)for(const scenario of [0,1,2]){
  const m=study('guideway',variant,scenario), get=name=>one(m.root,name);
  const car=get('illustrative-train');
  const conductingSurface=bounds(get('conductor-rail-head')).max.y;
  const railhead=bounds(get('rail-head')).max.y;
  for(const t of [0,.25,.5,.75,1]){
    m.seek(t);
    near(bounds(get('collector-shoe')).min.y,conductingSurface,'DC shoe');
    for(const wheel of all(car,'rolling-wheel'))near(pos(wheel).y-.34,railhead,'rolling circle datum');
    if(scenario===1)assert(bounds(car).max.x<bounds(get('illustrative-area-under-review')).min.x,'front of held car');
  }
  if(variant==='elevated'){
    assert.equal(all(m.root,'bearing top plate').length,4);
    near(bounds(get('bearing sole plate')).min.y,bounds(get('pier-head')).max.y,'bearing interface');
  }
  if(variant==='surface')assert.equal(all(m.root,'formation drain bed').length,2);
  if(variant==='tunnel')assert.equal(all(m.root,'invert infill').length,2);
  m.dispose();
}
console.log('PASS three sections, held vehicle boundary, shoe and wheel datums');
for(const scenario of [0,1,2]){
  const m=study('ventilation','default',scenario);
  const outlet=one(m.root,'independent outlet observation');
  const air=m.links.filter(l=>['bore','branch','gates','duty','standby','shaft'].includes(l.from)&&l.to!=='control');
  m.seek(.50);assert(!outlet.visible);
  m.seek(1);assert.equal(outlet.visible,scenario!==1);
  assert.equal(air.length,scenario===1?0:5);
  // Each flow line is a teaching cue through open ductwork. A moving rotor
  // crosses this fixed line as intended. Exclude graphics and the blade sweep.
  const obstructions=[];
  m.root.traverseVisible(n=>{
    if(n.isMesh&&!n.parent.name.includes('→')&&
      !['flow marker','outline','lettering','pitched-impeller-blade'].includes(n.name))obstructions.push(n);
  });
  for(const link of air)for(let i=1;i<link.points.length;i++){
    const origin=new T.Vector3(...link.points[i-1]);
    const direction=new T.Vector3(...link.points[i]).sub(origin);
    const ray=new T.Raycaster(origin,direction.clone().normalize(),.0001,direction.length());
    const hits=ray.intersectObjects(obstructions,false);
    assert.equal(hits.length,0,link.label+' intersects '+hits.map(h=>h.object.name));
  }
  m.dispose();
}
console.log('PASS ventilation branch selection, clear illustrative air traces and independent local observation');
