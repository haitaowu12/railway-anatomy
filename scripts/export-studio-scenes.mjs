import {writeFile,mkdir} from 'node:fs/promises';
import path from 'node:path';
import {viewerHarness,THREE as T} from './viewer-test-harness.mjs';

const out=process.argv[2];
if(!out) throw Error('Pass an output directory for scene geometry');
const specs=[
 {id:'mounted-wheel-head',view:'train-detection',variant:'axle-counter',part:'axle-counter',name:'rail-mounted-wheel-head',phase:0,eye:[1.1,.75,2.1],railContext:true},
 {id:'ac-switchgear',view:'power-switchgear',variant:'ac',part:'ac-switchgear',name:'ac-switchgear',cover:true,phase:0,eye:[1.0,.58,2.65]},
 {id:'ac-switchgear-open',view:'power-switchgear',variant:'ac',part:'ac-switchgear',name:'ac-switchgear',phase:0,eye:[1.0,.58,2.65]},
 {id:'vehicle-door',view:'services',variant:'default',part:'doors',name:'doors',phase:2.0,eye:[.82,.50,2.55],nearSide:true},
 {id:'bogie-assembly',view:'bogie',variant:'default',part:'bogie',name:'bogie-assembly',phase:.8,eye:[1.65,1.08,2.36]},
 {id:'rail-seat',view:'rail-fastening',variant:'sleeper',part:'track-rail-clip',name:'rail-seat',phase:0,eye:[1.85,1.85,2.3],seatContext:true},

 {id:'traction-transformer',view:'power-transformer',variant:'default',part:'transformer',name:'transformer',phase:0,eye:[1.62,1.06,2.5]},
 {id:'telecom-rack',view:'communications-network',variant:'station',part:'telecom-rack',name:'telecom-rack',phase:0,eye:[1.52,1.1,2.6]},
 {id:'wheel-lathe',view:'depot-workshop',variant:'lathe',part:'depot-wheel-lathe',name:'lathe-at-installed-axle',phase:1.5,eye:[2.1,1.25,2.2]},

 {id:'disc-brake',view:'bogie',variant:'default',part:'brakes',name:'shared-disc-brake',cover:true,phase:1.8,eye:[1.25,.78,2.4]},
 {id:'air-compressor',view:'services',variant:'default',part:'compressor',name:'compressor',phase:1.25,eye:[1.45,.9,2.6]},
 {id:'water-pump',view:'station-plant',variant:'water',part:'fire-pump',name:'fire-pump',phase:1.4,eye:[2.35,1.2,1.5]},
 {id:'axial-fan',view:'ventilation-unit',variant:'fan',part:'tunnel-fan',name:'tunnel-fan',phase:1.1,eye:[2,1.2,2.8]},
];
await mkdir(out,{recursive:true});
const h=await viewerHarness({realistic:true});
try {
 for (const spec of specs.filter(s=>!process.argv[3]||process.argv[3].split(',').includes(s.id))) {
   const v=h.viewer;
   v.setView(spec.view);v.setVariant(spec.variant);v.setSelected(spec.part);v.setCutaway(!spec.cover);v.setPhase(spec.phase);h.draw();
   const root=h.root();
   const pool=[];
   root.traverseVisible(n=>{if(n.name===spec.name)pool.push(n);});
   const nearby=spec.nearSide?pool.filter(n=>n.getWorldPosition(new T.Vector3()).z>0):pool;
   const candidate=nearby.find(n=>n.userData.explorationAssembly===spec.part)||nearby[0];
   if(!candidate)throw Error(spec.id+' was not found or not visible');
   const selected=[spec.seatContext?candidate.parent.parent:candidate];
   if(spec.id==='wheel-lathe'){
     let axle;
     root.traverseVisible(n=>{if(n.name==='depot-mounted-axle'&&Math.abs(n.userData.vehicleAxleX-candidate.userData.selectedAxle)<1e-8)axle=n;});
     if(!axle)throw Error('Lathe photo must include the axle it is working on');
     selected.push(axle);
   }
   const bounds=new T.Box3(),included=[];
   for(const item of selected){
     item.updateWorldMatrix(true,true);
     item.traverseVisible(obj=>{
       if(!obj.isMesh||obj.isInstancedMesh) return;
       for(let n=obj;n&&n!==item;n=n.parent)if(n.name.startsWith('role-figure'))return;
       included.push(obj);bounds.expandByObject(obj);
     });
   }
   const center=bounds.getCenter(new T.Vector3()), size=bounds.getSize(new T.Vector3());
   if(spec.seatContext){center.set(0,.87,0);size.set(.75,.55,1.70);}
   if(spec.railContext){
     const rail=root.getObjectByName('continuous-axle-counter-and-balise-rails');
     if(!rail||!rail.visible)throw Error('The rail-mounted specimen needs the continuous rails');
     rail.updateWorldMatrix(true,true);
     // The source scene supplies its own installed rail geometry. Keep its
     // dimensions, and frame on the sensor instead of the full section length.
     rail.traverseVisible(obj=>{if(obj.isMesh)included.push(obj);});
     size.x=Math.max(size.x,1.28);
     center.y=.14;center.z=-.65;
   }
   const scale=1/Math.max(...size.toArray()), meshes=[];
   for(const obj of included){
     const materials=Array.isArray(obj.material)?obj.material:[obj.material];
     const g=obj.geometry,p=g.attributes.position,n=g.attributes.normal;
     if(!p||!n)continue;
     const xyz=[],normal=[],point=new T.Vector3(),nm=new T.Matrix3().getNormalMatrix(obj.matrixWorld);
     for(let i=0;i<p.count;i++){
       point.fromBufferAttribute(p,i).applyMatrix4(obj.matrixWorld).sub(center).multiplyScalar(scale);xyz.push(...point);
       point.fromBufferAttribute(n,i).applyNormalMatrix(nm);normal.push(...point);
     }
     const indices=g.index?[...g.index.array]:Array.from({length:p.count},(_,i)=>i);
     const ranges=materials.length>1?g.groups:[{start:0,count:indices.length,materialIndex:0}];
     for(const range of ranges){
       const mat=materials[range.materialIndex];if(!mat?.color||mat.transparent||range.count===0)continue;
       meshes.push({name:obj.name||obj.parent.name,xyz,normal,tri:indices.slice(range.start,range.start+range.count),color:mat.color.toArray(),metal:mat.metalness??0,roughness:mat.roughness??.6});
     }
   }
   if(spec.seatContext&&!meshes.some(m=>m.name==='profiled-rail'))throw Error('Rail seat render lost its occupied rail');
   if(meshes.length<8)throw Error(spec.id+' is incomplete');
   const points=meshes.flatMap(m=>m.xyz.filter((_,i)=>i%3===1));
   await writeFile(path.join(out,spec.id+'.json'),JSON.stringify({...spec,floor:Math.min(...points),meshes}));
   console.log(spec.id,meshes.length,'meshes');
 }
}finally{h.viewer.dispose();}
