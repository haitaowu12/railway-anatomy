import assert from 'node:assert/strict';
import {viewerHarness} from './viewer-test-harness.mjs';
import {VIEWS,defaultVariant} from '../dist/model.js';

for (const realistic of [false,true]) {
  const {viewer,renderer,draw,root}=await viewerHarness({realistic,initialView:'system'});
  const scenes=()=>renderer.scene.children.filter(n=>n.name.startsWith('view-'));
  const resident=new Set(scenes());
  const signatures=new Map();
  const released=new WeakSet();
  let count=0;
  function visit(id){
    viewer.setView(id);
    viewer.setVariant(defaultVariant(id));
    viewer.setPhase(2.5);
    draw();
    assert.equal(root().name,'view-'+id);
    assert.equal(scenes().filter(s=>s.visible).length,1);
    assert(scenes().length<=resident.size+3,'unbounded scenes at '+id);
    for(const n of resident)assert(scenes().includes(n));
    const sig=viewer.getComponentIds(id);
    if(signatures.has(id))assert.deepEqual(sig,signatures.get(id),id+' identity changed after rebuild');
    else signatures.set(id,sig);
    root().traverse(n=>{
      for(const r of [n.geometry,...(Array.isArray(n.material)?n.material:[n.material])].filter(Boolean)){
        assert(!released.has(r),id+' disposed a live resource');
        r.addEventListener('dispose',()=>{count++;released.add(r);});
      }
    });
  }
  visit('train-detection');
  const detector=root();
  for(const id of ['station','adhesion','turnout','depot-wash'])viewer.getComponentIds(id);
  assert.equal(root(),detector,'a component lookup evicted the displayed scene');
  for(const id of Object.keys(VIEWS))visit(id);
  assert.equal(detector.parent,null);
  assert(count>0);
  for(const id of Object.keys(VIEWS).reverse())visit(id);
  viewer.dispose();
  console.log('PASS',realistic?'studio':'illustration',signatures.size,'views out and back, stable parts, released resources and bounded retained scenes');
}
