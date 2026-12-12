#!/usr/bin/env node
// Verify the teaching model and the route drawing against the rendered meshes.
// The clearance checks are specific to its compact rolling stock, not site rules.
import assert from 'node:assert/strict';
import {viewerHarness,THREE} from './viewer-test-harness.mjs';
import {DEPOT_ENTRY,DEPOT_GATE,DEPOT_ROADS,DEPOT_ROUTES,DEPOT_SEGMENTS,DEPOT_STOP,depotPosition} from '../dist/depot-layout.js';

const near=(a,b,what)=>assert(Math.abs(a-b)<1e-5,what+' '+a+' vs '+b);
const named=(g,name)=>{const all=[];g.traverse(n=>{if(n.name===name)all.push(n);});return all;};
const pos=n=>n.getWorldPosition(new THREE.Vector3());
const bounds=n=>new THREE.Box3().setFromObject(n);
const key=p=>p.map(v=>v.toFixed(5)).join(',');
const links=new Set(),forks=new Map();
for(const {nodes} of DEPOT_SEGMENTS){
  const a=key(nodes[0]);
  forks.set(a,1+(forks.get(a)||0));
  for(let i=1;i<nodes.length;i++){
    const line=key(nodes[i-1])+' to '+key(nodes[i]);
    assert(nodes[i][0]>nodes[i-1][0]&&!links.has(line),'repeated or reversed '+line);
    links.add(line);
  }
}
assert.equal([...forks.values()].filter(count=>count===2).length,5);
assert.equal(Math.max(...forks.values()),2);
assert.deepEqual(Object.keys(DEPOT_ROUTES),['H1','H2','W','S1','S2','S3']);
const traced=new Set();
for(const [id,path] of Object.entries(DEPOT_ROUTES)){
  assert.deepEqual(path[0],[DEPOT_ENTRY,DEPOT_ROADS.W]);
  assert.deepEqual(path.at(-1),[DEPOT_STOP,DEPOT_ROADS[id]]);
  for(let i=1;i<path.length;i++){
    const line=key(path[i-1])+' to '+key(path[i]);
    assert(links.has(line),id+' missing track '+line);
    traced.add(line);
  }
}
assert.deepEqual(traced,links,'no isolated pieces of rail');
const {viewer,draw,root}=await viewerHarness({realistic:true},{width:1240,height:720,reducedMotion:true});
const enter=(view,variant)=>{
  viewer.setView(view);viewer.setVariant(variant);viewer.setCutaway(false);draw();
  const scene=root();scene.updateMatrixWorld(true);return scene;
};
const down=(meshes,x,z)=>new THREE.Raycaster(new THREE.Vector3(x,3,z),new THREE.Vector3(0,-1,0)).intersectObjects(meshes,false);
for(const view of ['depot-overview','depot-yard']){
  const whole=view==='depot-overview';
  const scene=enter(view,whole?'layout':'reception');
  const heads=named(scene,'depot-rail-head');
  assert.equal(heads.length,2*DEPOT_SEGMENTS.length);
  assert.equal(named(scene,'yard-switch-blade').length,10);
  assert.equal(named(scene,'yard-point-drive').length,5);
  const ends=new Map();
  for(const {id,nodes} of DEPOT_SEGMENTS){
    const track=scene.getObjectByName('road-'+id);
    const pair=named(track,'depot-rail-head');
    assert.equal(pair.length,2);
    for(const [i,pt] of nodes.entries()){
      const p=pair.map(h=>{
        const v=h.geometry.attributes.position;
        const a=new THREE.Vector3().fromBufferAttribute(v,4*i+1);
        const b=new THREE.Vector3().fromBufferAttribute(v,4*i+2);
        return h.localToWorld(a.lerp(b,.5));
      });
      near(p[0].distanceTo(p[1]),1.16,id+' transverse rail pitch');
      near((p[0].x+p[1].x)/2,pt[0],id+' x');
      near((p[0].z+p[1].z)/2,pt[1],id+' z');
      if(i===0||i===nodes.length-1){
        const prev=ends.get(key(pt));
        if(prev)for(let j=0;j<2;j++)near(prev[j].distanceTo(p[j]),0,id+' rail joint');
        ends.set(key(pt),p);
      }
    }
  }
  // The slab must not bridge the inspection pits. The wash must be free of
  // columns and the access paths must not cross a rail.
  for(const id of ['H1','H2'])for(const x of [-5,3,11]){
    assert.equal(down(named(scene,'graded-yard-platform'),x,DEPOT_ROADS[id]).length,0,'pit filled by ground');
  }
  for(const post of named(scene,'wash-post'))assert(Math.abs(pos(post).z-DEPOT_ROADS.W)>1.2);
  for(const label of ['yard-drive-cover','boundary-post','depot-shunt-signal','yard-lighting']){
    for(const node of named(scene,label)){
      const p=pos(node);p.y=0;
      for(const {nodes} of DEPOT_SEGMENTS)for(let i=1;i<nodes.length;i++){
        const point=([x,z])=>new THREE.Vector3(x,0,z);
        const side=new THREE.Line3(point(nodes[i-1]),point(nodes[i]));
        assert(side.closestPointToPoint(p,true,new THREE.Vector3()).distanceTo(p)>1.4,label+' fouls approach');
      }
    }
  }
  for(const path of named(scene,'depot-staff-access')){
    const b=bounds(path);
    for(const h of heads){
      const v=h.geometry.attributes.position;
      for(let i=0;i<v.count-4;i+=4){
        const a=new THREE.Vector3().fromBufferAttribute(v,i+1);
        const c=new THREE.Vector3().fromBufferAttribute(v,i+5);
        const footprint=new THREE.Box3().setFromPoints([a,c]);
        assert(footprint.max.x<b.min.x||footprint.min.x>b.max.x||footprint.max.z<b.min.z||footprint.min.z>b.max.z,'access crosses rail');
      }
    }
  }
  const supported=car=>{
    const wheels=named(car,'depot-mounted-wheel');
    assert(wheels.length===8||wheels.length===16);
    for(const wheel of wheels){
      const p=pos(wheel);
      const hit=down(heads,p.x,p.z)[0];
      assert(hit,'missing rail below '+p.toArray());
      near(hit.point.y,p.y-wheel.parent.userData.rollingRadius,'tread datum');
    }
  };
  const stops=named(scene,'yard-buffer-stop');
  assert.deepEqual(stops.map(n=>n.userData.road).sort(),Object.keys(DEPOT_ROADS).sort());
  for(const stop of stops){
    const end=bounds(stop);
    near(pos(stop).z,DEPOT_ROADS[stop.userData.road],'stop centre');
    assert(end.min.x>DEPOT_STOP-1&&end.max.x<=DEPOT_STOP,'stop outside rail end');
    assert(end.max.z-end.min.z>1.16,'stop does not span both heads');
  }
  const sets=named(scene,'stabled-two-car-set');
  assert.equal(sets.length,whole?3:1);
  for(const set of sets){
    const road=set.userData.road;
    near(pos(set).z,DEPOT_ROADS[road],'berth');
    const b=bounds(set);
    assert(b.min.x>DEPOT_ROUTES[road].at(-2)[0]+1.5&&b.max.x<DEPOT_STOP-1);
    supported(set);
  }
  if(whole){
    viewer.setSignals(true);
    const trace=scene.getObjectByName('arrival-centreline');
    for(const key of Object.keys(DEPOT_ROADS)){
      assert(viewer.traceDepotRoad(key));draw();
      assert(trace.visible);
      const lit=trace.children.filter(c=>c.visible);
      assert.deepEqual(lit.map(n=>n.name),['trace-'+key]);
      const strips=named(lit[0],'reception-highlight');
      const end=bounds(strips.at(-1));
      near(end.max.x,DEPOT_STOP,'trace reaches end stop');
      const positions=strips.at(-1).geometry.attributes.position;
      near((positions.getZ(positions.count-1)+positions.getZ(positions.count-3))/2,DEPOT_ROADS[key],'highlight matches plan');
      assert.equal(strips.length,key[0]==='H'?2:1,'workshop trace interrupted at pit');
    }
    assert.equal(viewer.traceDepotRoad('missing'),false);
    const lines=scene.getObjectByName('stabling-emphasis');
    assert(!lines.visible);
    viewer.setVariant('night');draw();assert(lines.visible);
    assert.equal(named(lines,'stabling-limit').length,6);
    continue;
  }
  for(const [variant,name,road] of [['reception','yard-reception-vehicle','W'],['hall-arrival','hall-arrival-vehicle','H2'],['dispatch','yard-dispatch-vehicle','S1']]){
    viewer.setVariant(variant);
    const car=scene.getObjectByName(name);
    const start=depotPosition(variant,0);
    let previous=start;
    for(let i=0;i<=100;i++){
      viewer.setPhase(i*.05);draw();scene.updateMatrixWorld(true);
      const {x,z}=pos(car);
      near(x,depotPosition(variant,i/100),variant+' study pose');
      near(z,DEPOT_ROADS[road],variant+' alignment');
      assert(Math.abs(x-previous)<.3,'jump during '+variant);
      previous=x;
      for(const axle of named(car,'depot-mounted-axle'))near(-axle.rotation.z*axle.userData.rollingRadius,x-start,'rolling');
      supported(car);
      if(variant==='reception'){
        const b=bounds(car);
        if(!i)assert(b.max.x<DEPOT_GATE&&b.min.x>DEPOT_ENTRY);
        if(i===100)assert(b.min.x>DEPOT_GATE&&b.max.x<DEPOT_ROUTES.H2[1][0]);
      }
    }
  }
}
console.log('PASS Six connected routes, five forks, continuous rail pitch, clear pits, pedestrian separation, berth fit and 303 rolling poses');
