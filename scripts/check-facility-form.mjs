import assert from 'node:assert/strict';
import {viewerHarness,THREE} from './viewer-test-harness.mjs';
const {viewer,draw,root}=await viewerHarness();
const boxOf=node=>new THREE.Box3().setFromObject(node);
const named=(parent,name)=>{const out=[];parent.traverse(n=>{if(n.name===name)out.push(n);});return out;};
const routes=[['railway','movement'],['depot-overview','layout'],['depot-yard','reception']];
const metrics={};
for(const [view,variant] of routes){
  viewer.setView(view);
  viewer.setVariant(variant);
  viewer.setCutaway(false);
  draw();
  const scene=root();
  assert(scene,view);
  scene.updateMatrixWorld(true);
  let meshes=0,triangles=0;
  scene.traverseVisible(n=>{
    if(!n.isMesh)return;
    meshes++;
    triangles+=(n.geometry.index?.count||n.geometry.attributes.position.count)/3;
  });
  metrics[view]={meshes,triangles};
  if(process.argv.includes('--metrics-only'))continue;
  if(view==='depot-yard'||view==='depot-overview'){
    const hall=scene.getObjectByName('yard-through-shed');
    assert(hall,'regular Yard must display the revised shed');
    const span=boxOf(hall.getObjectByName('inspection-hall-structure'));
    assert(span.max.x-span.min.x>18 && span.max.y>4);
    assert(span.max.z<-10.85,'shed must not occupy nearby yard tracks');
    assert.equal(named(hall,'hall-inspection-pit').length,2);
    const train=hall.getObjectByName('hall-arrival-vehicle');
    const portal=hall.getObjectByName('open-track-portal');
    const jambs=named(portal,'portal-jamb');
    assert.equal(jambs.length,3,'openings remain separated by a pier');
    const pit=named(hall,'hall-inspection-pit')[1];
    const floor=pit.getObjectByName('hall-pit-floor');
    assert(boxOf(floor).max.y<-.40,'pit is recessed');
    const parked=boxOf(train), front=boxOf(portal);
    if(view==='depot-overview'){
      const vehicleZ=train.getWorldPosition(new THREE.Vector3()).z;
      for(const opening of named(hall,'open-track-portal')){
        const x=opening.getWorldPosition(new THREE.Vector3()).x;
        for(const trackZ of [vehicleZ,vehicleZ-3.02]){
          const corridor=new THREE.Box3(new THREE.Vector3(x-.2,.25,trackZ-1.10),new THREE.Vector3(x+.2,2.70,trackZ+1.10));
          for(const child of opening.children)assert(!boxOf(child).intersectsBox(corridor),child.name+' fouls hall approach');
        }
      }
      viewer.setCutaway(true);draw();
      assert.equal(hall.getObjectByName('removable-inspection-hall-roof').visible,false);
      assert(hall.visible);
      continue;
    }
    viewer.setVariant('hall-arrival');viewer.setPhase(0);draw();
    assert(boxOf(train).max.x<front.min.x,'nose starts outside');
    const bases=[];
    for(let i=0;i<=100;i++){
      viewer.setPhase(5*i/100);draw();scene.updateMatrixWorld(true);
      const car=boxOf(train);bases.push(car.min.x);
      if(i)assert(car.min.x>=bases[i-1]-1e-7);
      for(const opening of named(hall,'open-track-portal')){
        for(const child of opening.children)assert(!boxOf(child).intersectsBox(car),'train must clear '+child.name+' '+JSON.stringify([car,boxOf(child)]));
      }
      assert(car.min.y>boxOf(floor).max.y+.55);
    }
    assert(Math.abs(boxOf(train).min.x-parked.min.x)<1e-7,'same resting train under same shed');
    for(const axle of named(train,'depot-mounted-axle')){
      const p=axle.getWorldPosition(new THREE.Vector3()), f=boxOf(floor);
      assert(p.x>f.min.x&&p.x<f.max.x&&p.z>f.min.z&&p.z<f.max.z,'all stopped axles over pit');
    }
    assert.equal(viewer.setCameraPreset('yard-portal'),true);
    assert.equal(viewer.setCameraPreset('yard-inside'),true);
    viewer.setCutaway(true);draw();
    assert.equal(hall.getObjectByName('removable-inspection-hall-roof').visible,false);
    assert(floor.visible,'open enclosure retains the work floor');
    continue;
  }
  const hall=scene.getObjectByName('inspection-hall-structure');
  assert(hall?.getObjectByName('lower-clad-service-wing'));
  assert.equal(named(hall,'transverse-roof-frame').length,7);
  assert.equal(named(hall,'open-track-portal').length,2);
  const shedRoof=scene.getObjectByName('removable-inspection-hall-roof');
  assert(shedRoof.visible);
  const train=hall.parent.children.find(n=>n.name===('overview-train-silhouette'));
  const center=hall.getWorldPosition(new THREE.Vector3());
  // Use the explicit demonstrator envelope as the lower bound, even if
  // an equipment variant happens not to show a stationary vehicle.
  assert(train,view+' displays the reference vehicle');
  const trainBox=boxOf(train);
  const halfWidth=Math.max(.58,trainBox?(trainBox.max.z-trainBox.min.z)/2:0);
  const clearTop=Math.max(center.y+1.55,trainBox?.max.y||0);
  // The central pier is between the two roads. Check both portals on
  // each actual rail centreline, including the road without a parked set.
  const tracks=[0,1].map(i=>boxOf(scene.getObjectByName('overview-road-'+i)).getCenter(new THREE.Vector3()).z);
  assert(tracks[1]-tracks[0]>2*halfWidth);
  assert(Math.abs(trainBox.getCenter(new THREE.Vector3()).z-tracks[0])<.02,'parked vehicle is on the first road');
  for(const end of named(hall,'open-track-portal')){
    assert.equal(named(end,'portal-jamb').length,3);
    const x=end.getWorldPosition(new THREE.Vector3()).x;
    for(const z of tracks){
      const opening=new THREE.Box3(new THREE.Vector3(x-.2,center.y+.11,z-halfWidth),new THREE.Vector3(x+.2,clearTop,z+halfWidth));
      for(const child of end.children) assert(!boxOf(child).intersectsBox(opening),view+' / '+(child.name||'header or fascia'));
    }
  }
  viewer.setCutaway(true);draw();
  assert.equal(shedRoof.visible,false);
  assert(hall.visible);
}
console.log(JSON.stringify(metrics,null,2));
console.log('PASS Complete exterior, section and track-clearance contracts for three large views');
