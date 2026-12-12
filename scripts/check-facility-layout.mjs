// Constrain the illustrative models to their own geometry. These checks do
// not define structure gauges, a fire strategy or engineering allowances.
import assert from 'node:assert/strict';
import {studyHarness,THREE} from './study-harness.mjs';
import {buildStationView,STATION_GEOMETRY as S} from '../dist/station-models.js';
import {PLATFORM_GEOMETRY as P} from '../dist/platform-models.js';
const h=await studyHarness();
for(const view of ['station','station-plant','tunnel-ventilation','fire-systems'])buildStationView(view,h.api);
const nodes=(g,name)=>{const out=[];g.traverse(n=>{if(n.name===name)out.push(n);});return out;};
const one=(g,name)=>{const n=g.getObjectByName(name);assert(n,'Missing '+name);return n;};
const bounds=n=>new THREE.Box3().setFromObject(n,true);
const world=n=>n.getWorldPosition(new THREE.Vector3());
const close=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' and '+b+' do not meet');
for(const phase of [0,1.4,2.5,3.45,4.8,5]){
  const {root}=h.set('station','passenger',phase);
  const car=bounds(one(root,'lift-carriage'));
  for(const part of ['lift-traction-sheave','lift-traction-machine'])
    assert(bounds(one(root,part)).min.y>car.max.y,'Lift headgear intrudes into cabin');
  const service=bounds(one(root,'supported-service-duct'));
  assert(service.min.y>=S.concourse-1e-5,'Service support descends below mezzanine');
  const seat=bounds(one(root,'station-duct-bearing'));
  close(seat.min.y,S.concourse);
  close(seat.max.y,bounds(one(root,'station-duct-girder')).min.y);
  close(bounds(one(root,'station-duct-girder')).max.y,bounds(one(root,'station-duct-crossing')).min.y);
  assert(seat.min.z>S.trackCenters[0]+P.trainHalfWidth);
}
console.log('PASS Station service bridge and lift headgear at six travel positions');
for(const variant of ['normal','smoke-objective']){
  const {root,parts}=h.set('tunnel-ventilation',variant,2.5);
  const room=one(root,'ventilation-side-chamber');
  const piers=nodes(root,'portal-pier');assert.equal(piers.length,4);
  const inner=Math.min(...piers.map(n=>{const b=bounds(n);return Math.min(Math.abs(b.min.z),Math.abs(b.max.z));}));
  assert(inner>P.trainHalfWidth);
  assert(bounds(room).min.z>=inner-1e-5,'Chamber fouls track');
  const fan=parts.get('tunnel-fan')[0],damper=parts.get('tunnel-damper')[0];
  assert(bounds(fan).min.z>bounds(damper).max.z,'Fan motor fouls damper');
  close(world(fan).x,world(damper).x);close(world(fan).y,world(damper).y);
  const head=bounds(one(root,'shaft-mouth-head')),sill=bounds(one(root,'shaft-mouth-sill'));
  assert(head.min.y>bounds(fan).max.y);
  close(sill.max.y,bounds(fan).min.y);
  close(world(one(root,'shaft-outlet-grille')).x,world(fan).x);
}
console.log('PASS Tunnel branches, portals, fan and damper in both objectives');
for(const view of ['station-plant','fire-systems']){
  const {root}=h.set(view,'water',2);
  const header=one(root,'sprinkler-feed-and-header');
  const [feed,rise,main]=nodes(header,'rigid-pipe-span').map(bounds);
  assert(feed.intersectsBox(rise)&&rise.intersectsBox(main));
  const outlet=world(one(root,'fire-water-valve'));
  assert(feed.distanceToPoint(outlet)<.03);
  const drops=nodes(root,'sprinkler-drop'),heads=nodes(root,'sprinkler-inlet');
  assert.equal(heads.length,3);assert.equal(drops.length,3);
  for(const drop of drops){
    assert(main.intersectsBox(bounds(drop)));
    assert.equal(heads.filter(n=>bounds(n).intersectsBox(bounds(drop))).length,1);
  }
  const path=one(root,'sprinkler-water-path').geometry.getAttribute('position');
  for(const [i,b] of [feed,rise,main].entries()){
    const p=new THREE.Vector3().fromBufferAttribute(path,path.count-6+2*i);
    const q=new THREE.Vector3().fromBufferAttribute(path,path.count-5+2*i);
    assert(b.distanceToPoint(p)<1e-5&&b.distanceToPoint(q)<1e-5);
  }
}
console.log('PASS Both sprinkler headers meet the valve, three drops and static route');
for(const variant of ['available','alternative','outage','aid-required','aid-placed']){
  const {root}=h.set('accessible-journey',variant);
  const wheels=nodes(root,'boarding-wheel'),rails=nodes(root,'boarding-rail');
  assert.equal(wheels.length,4);
  for(const wheel of wheels){
    const [rail]=rails.filter(r=>Math.abs(world(r).z-world(wheel).z)<1e-5);
    assert(rail,'Doorway sample misses rail');
    close(world(wheel).y-wheel.geometry.parameters.radiusTop,bounds(rail).max.y);
  }
  const channel=world(one(root,'near-lift')).x-.9-(world(one(root,'access-gate')).x+.65);
  assert(channel>1.5,'Transfer corridor narrower than through cabin');
  assert.equal(one(root,'near-landing-screen').visible,['outage','alternative'].includes(variant));
  assert.equal(one(root,'alternate-landing-screen').visible,variant!=='alternative');
}
console.log('PASS Accessible route gate clearance, landing screens and wheel contact across five configurations');

// Confirm the same nine screen faces fit at the seated eye point and that
// the desk no longer masks the bottom row of the shared wall.
const {viewerHarness}=await import('./viewer-test-harness.mjs');
for(const [width,height] of [[390,420],[614,433],[970,510]]){
  const env=await viewerHarness({}, {width,height});
  env.viewer.setView('occ-workplace');
  env.viewer.setVariant('seat-reference');env.draw();
  const camera=env.renderer.camera,root=env.root();
  const panels=nodes(root,'noc-display'),desk=one(root,'noc-task-desk');
  assert.equal(panels.length,9);
  for(const screen of panels){
    const ext=bounds(screen);
    for(const x of [ext.min.x,ext.max.x])for(const y of [ext.min.y,ext.max.y]){
      const pt=new THREE.Vector3(x,y,ext.max.z);
      if(screen.parent.name==='noc-reference-wall'){
        const ray=new THREE.Raycaster(camera.position,pt.clone().sub(camera.position).normalize());
        assert.equal(ray.intersectObject(desk,true).length,0,'Shared wall hidden by desk');
      }
      pt.project(camera);
      assert(Math.abs(pt.x)<.995&&Math.abs(pt.y)<.995,'Display cropped at '+width+': '+pt.toArray());
    }
  }
  env.viewer.setVariant('room-reference');env.draw();
  assert(env.renderer.camera.zoom>=1,'Wide sightline must reset outside seat view');
  env.viewer.dispose();
}
console.log('PASS Three local and six shared displays fit the seated view at three aspect ratios');

const station=await viewerHarness({}, {width:614,height:433});
station.viewer.setView('station');station.viewer.setVariant('passenger');
station.viewer.setCutaway(true);station.viewer.setPhase(2.85);station.draw();
for(const x of [-17.25,17.25])for(const z of [-10.05,8.65]){
  const pt=new THREE.Vector3(x,0,z).project(station.renderer.camera);
  assert(Math.max(Math.abs(pt.x),Math.abs(pt.y))<.975,'Platform context cropped at '+[x,z]);
}
station.viewer.dispose();
console.log('PASS All four station base corners remain in frame during the passenger study');
