import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.js';
import {FACILITIES} from '../dist/facility-catalog.js';
import {makeModel,isShown} from '../dist/facility-model.js';
import {inspectionFrame,inspectionBounds,drawOnly,cutDistance} from '../dist/inspection.js';
import {taskFor,facilityTargets} from '../dist/facility-exercises.js';
import {CASES} from '../dist/worked-cases.js';
import {casePlace,readValue,safeOrigin} from '../dist/case-route.js';

let views=0,targets=0,arrangements=0;
for(const f of FACILITIES)for(const {id:variant} of f.variants||[{id:'default'}]){
  const m=makeModel(f,{variant,level:3});
  arrangements++;
  const scene=new T.Scene();scene.add(m.root);
  const count=()=>{let n=0;m.root.traverseVisible(o=>{if(o.isMesh)n++;});return n;};
  const initial=count();
  for(const [id,item] of m.items){
    const msg=[f.id,variant,id].join('/');
    const topic=taskFor(f.id,id,variant).concept;
    assert(facilityTargets.get(topic)?.some(a=>a.facility===f.id&&a.item===id&&(a.variant==='default'||a.variant===variant)),msg);
    const b=inspectionBounds(item.node), frame=inspectionFrame(item.node,m.frame.direction);
    assert(frame&&frame.width>0&&isShown(item.node),msg);
    drawOnly(item.node,()=>{
      let matches=0;
      item.node.traverseVisible(mesh=>{if(mesh.isMesh)matches++;});
      assert.equal(count(),matches,msg);
    });
    assert.equal(count(),initial,msg+' visibility after isolate');
    for(const aspect of [745/480,300/320,2]){
      const half=frame.width/2*Math.max(1,aspect/1.5);
      const c=new T.OrthographicCamera(-half,half,half/aspect,-half/aspect,.01,1200);
      c.position.copy(frame.target).addScaledVector(frame.direction.clone().normalize(),100);
      c.lookAt(frame.target);c.updateMatrixWorld();
      for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){
        const v=new T.Vector3(x,y,z).project(c);
        assert(Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))<1,msg+' cropped item');
      }
      const near=cutDistance(item.node,c,.25),far=cutDistance(item.node,c,.65);
      assert(near>0&&far>near&&far<c.far,msg+' section depth');
      assert.equal(cutDistance(item.node,c,0),.01);
      views++;
    }
    targets++;
  }
  m.dispose();
}
assert.equal(targets,160);
assert.equal(arrangements,17);
for(const c of CASES){
  assert.equal(readValue(c,'garbage'),c.start);
  for(const n of [c.start,c.compare]){
    const r=casePlace(c,n);
    assert.equal(r.n,n);
    assert.equal(safeOrigin(r.route),r.route);
    assert.equal(r.item,c.focus);
  }
}
assert.equal(casePlace(CASES[0],5).condition,0);
assert.equal(casePlace(CASES[0],6).condition,1);
assert.equal(casePlace(CASES[3],-1).level,4);
assert.equal(casePlace(CASES[3],1).level,6);
assert.equal(casePlace(CASES[4],80).condition,0);
assert.equal(casePlace(CASES[4],140).condition,0);
assert.equal(safeOrigin('//example.org'),'');
console.log('PASS '+targets+' selected items, '+views+' camera fits with reversible isolation and section depth, variant links and case handoffs');
