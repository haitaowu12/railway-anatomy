import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {FACILITIES,byId} from '../dist/facility-catalog.js';
import {PLACES,FACILITY_FOR,NEXT} from '../dist/facility-directory.js';
import {LEVELS,CONDITIONS,journeyLinks,isShown,snapTime,makeModel} from '../dist/facility-model.js';
import {VIEWS,DOMAINS} from '../dist/model.js';
import {CONCEPTS} from '../dist/catalog.js';
import {TOURS} from '../dist/tours.js';
import {PROCESS_VIEWS} from '../dist/process-data.js';

const names=PLACES.map(([id])=>id);
assert.equal(byId.size,11);
assert.deepEqual([...byId.keys()].sort(),names.sort());
assert.equal(LEVELS.length,6);
assert.equal(CONDITIONS.length,3);
let scenes=0,poses=0,links=0,arrangements=0;
const exercises=new Set(),sources=new Set();
let stops=0,items=0;
for(const file of ['viewer.js','depot-data.js','reading.html']){
  const page=await readFile(new URL('../dist/'+file,import.meta.url),'utf8');
  assert.doesNotMatch(page,/mark[- ]v\b/i,'excluded fleet in '+file);
}
for(const f of FACILITIES){
  assert.equal(f.levels.length,6,f.id);
  assert.equal(f.scenarios.length,3,f.id);
  assert(f.sources.length&&f.sources.every(s=>s.scope&&s.label&&new URL(s.url).protocol==='https:'),f.id+' precedents');
  for(const s of f.sources)sources.add(s.url);
  for(const alt of f.scenarios.slice(1)){
    assert.equal(alt.steps?.length,f.steps.length,f.id+' condition-specific steps');
    // Recovery may rejoin normal after a hold. Compare the diagnostic steps as well as the ending.
    assert(alt.steps.filter((s,i)=>s.result!==f.steps[i].result).length>=2,f.id+' condition-specific outcomes');
    assert.notDeepEqual(f.scenarios[1].steps,f.scenarios[2].steps,f.id+' hold and recovery must differ');
  }
  for(const dest of NEXT[f.id])assert(byId.has(dest)&&dest!==f.id);
  for(const id of [...f.contexts,...FACILITY_FOR[f.id]])assert(VIEWS[id],f.id+' unknown context '+id);
  for(const info of f.levels){
    assert(info.title&&info.text);
    if(!info.see)continue;
    const [kind,domain,view,part,v]=info.see.split('/');
    if(kind==='#learn')assert(TOURS.some(t=>t.id===domain),info.see);
    else if(kind==='#processes')assert(PROCESS_VIEWS[domain]&&(!view||PROCESS_VIEWS[domain].steps.some(s=>s.id===view)),info.see);
    else {
      assert.equal(kind,'#explore',info.see);
      assert(DOMAINS.some(d=>d.id===domain&&d.views.includes(view)),info.see);
      assert(CONCEPTS.some(c=>c.id===part),info.see);
      if(v&&v!=='default')assert(VIEWS[view].variants?.some(x=>x.id===v),info.see);
    }
  }
  for(const a of f.variants||[{id:'default'}]){
    arrangements++;
    let ids;
    for(const scenario of [0,1,2]){
      const sc=f.scenarios[scenario],steps=sc.steps||f.steps;
      const label=[f.id,a.id,scenario].join('/');
      assert(sc.title&&sc.text&&sc.evidence,label);
      assert(steps.length>=4&&steps.length===f.steps.length,label);
      for(const level of [0,1,2,3,4,5]){
        const key=label+'/'+level;
        const m=makeModel(f,{level,scenario,variant:a.id});
        scenes++;
        const keys=[...m.items.keys()].sort();
        assert(keys.length>=4,key+' equipment');
        if(!scenario&&!level&&a.id===(f.variants?.[0]?.id||'default'))items+=keys.length;
        ids ||= keys;
        assert.deepEqual(keys,ids,key+' equipment identities');
        const focus=f.levels[level].focus;
        if(focus)assert(m.items.has(focus),key+' missing focus '+focus);
        for(const step of steps){
          assert(step.text&&step.title&&step.result&&m.items.has(step.focus),key+' invalid step '+step.title+' '+step.focus);
        }
        if(level<4){
          const paths=journeyLinks(f,a.id,scenario);
          assert(paths.length&&paths.every(p=>m.items.has(p.from)&&m.items.has(p.to)),key+' static link');
        }
        if(level===4)assert.deepEqual(journeyLinks(f,a.id,scenario),m.links.map(({from,to,label,color,range})=>({from,to,label,color,range})));
        if(level>=4)assert(m.links.length,key+' missing links');
        for(const link of m.links){
          assert(m.items.has(link.from)&&m.items.has(link.to),key+' unresolved '+link.from+' → '+link.to);
          const [start,end]=link.range;
          assert(start>=0&&end>start&&end<=1,key+' invalid interval');
          assert(link.points.length>=2&&link.points.flat().every(Number.isFinite),key+' invalid path');
          links++;
        }
        assert(m.frame.target.toArray().every(Number.isFinite)&&m.frame.direction.length()>0,key+' camera');
        const times=level>=4?[0,.18,.49,.72,1,0]:[0];
        if(level>=4){
          for(let i=0;i<steps.length;i++){
            const stop=i/(steps.length-1);
            assert.equal(snapTime(Math.round(stop*1000)/1000,steps.length),stop,key+' deep link '+i);
            if(level===5)stops++;
            times.splice(-1,0,stop);
          }
          for(const link of m.links){
            const mid=(link.range[0]+link.range[1])/2;
            m.seek(mid);
            assert(link.label&&Number.isInteger(link.color),key+' path legend');
            assert(isShown(link.marker)===isShown(link.trace),key+' hidden path indicated as active');
          }
        }
        let first,changed=false;
        for(const t of times){
          m.seek(t);poses++;
          let meshes=0,signature=0;
          m.root.traverseVisible(n=>{
            if(!n.isMesh)return;
            const e=n.matrixWorld.elements;
            assert(e.every(Number.isFinite),key+' bad pose '+n.name);
            meshes++;signature+=meshes*(e[12]+3*e[13]+7*e[14]+e[0]+5*e[5]);
          });
          assert(meshes>10,key+' empty model');
          first??=signature;
          if(t===0)assert(Math.abs(first-signature)<1e-5,key+' failed rewind');
          if(Math.abs(first-signature)>.0001)changed=true;
        }
        if(level>=4){
          assert(changed,key+' static playback');
          if(level===5){
            checkOutcome(f.id,m,scenario,a.id);
            exercises.add(label);
          }
        }
        m.dispose();
      }
    }
  }
}
assert.equal(arrangements,17);
assert.equal(exercises.size,51);
console.log('PASS',items,'equipment identities across default arrangements,',stops,'scenario stops,',sources.size,'distinct source URLs');
console.log('PASS',FACILITIES.length,'facilities,',arrangements,'arrangements,',scenes,'scenes,',poses,'poses,',links,'registered path instances,',exercises.size,'operating comparisons');


// Validate decisions at the modeled boundaries, independently of the captions.
function checkOutcome(id,model,scenario,variant){
  const blocked=scenario===1;
  const has=(a,b)=>model.links.some(l=>l.from===a&&l.to===b);
  const named=name=>model.root.getObjectByName(name);
  const item=name=>model.items.get(name).node;
  model.seek(1);
  switch(id){
    case 'control':
      assert.equal(has('gateway','hosts'),!blocked);
      assert.equal(has('hosts','wall'),!blocked);
      assert.equal(item('traffic').getObjectByName('readout-quality').visible,blocked);
      break;
    case 'backup':
      assert.equal(has('field','primary'),scenario===0);
      assert.equal(has('field','gateway'),true);
      break;
    case 'power':
      assert.equal(named('available traction circuit').visible,!blocked);
      assert(Math.abs(named('moving breaker arm').rotation.z-(blocked?-.68:0))<1e-9);
      model.seek(0);
      assert.equal(named('available traction circuit').visible,scenario!==2);
      break;
    case 'telecom':
      assert.equal(named('end-to-end path available').visible,!blocked||variant==='dual');
      assert.equal(named('backbone B carrying the service').visible,blocked&&variant==='dual');
      if(scenario===2&&variant==='single'){
        model.seek(.61);
        assert(named('backbone A available').visible);
        assert(!named('end-to-end path available').visible);
      }
      break;
    case 'station':{
      const lift=scenario===0?'lift-a':'lift-b';
      assert(has('fare-line',lift)&&has(lift,'platform')&&has('platform','train-door'));
      assert(has('platform','egress'));
      break;
    }
    case 'workshop':{
      const body=named('reference-vehicle'),wheel=item('wheelset');
      const lamps=()=>item('release').children.filter(n=>n.name==='active'&&n.visible).length;
      assert.equal(has('release','vehicle'),!blocked);
      assert.equal(lamps(),blocked?0:3);
      assert.equal(body.position.x,blocked?0:20);
      if(blocked)assert.equal(wheel.position.x,4.45);
      if(scenario===0){
        for(const [time,x] of [[.30,1.38],[.38,4.45],[.51,10.65],[.66,null],[.86,-.96]]){
          model.seek(time);
          assert.equal(item('wheelset'),wheel);
          if(x!==null)assert(Math.abs(wheel.position.x-x)<1e-6);
          assert.equal(body.position.x,0);
        }
        model.seek(.90);assert.equal(lamps(),1);assert.equal(body.position.x,0);
        model.seek(.94);assert.equal(lamps(),2);assert.equal(body.position.x,0);
        model.seek(.96);assert(body.position.x>0);assert.equal(lamps(),2);
      }
      break;
    }
    case 'stores':
      assert.equal(has('order','workshop'),!blocked);
      assert.equal(has('check-in','hold'),scenario!==0);
      break;
    case 'ventilation':
      assert.equal(has('duty','shaft'),scenario===0);
      assert.equal(has('standby','shaft'),scenario===2);
      assert.equal(has('shaft','outlet'),!blocked);
      break;
    case 'guideway':assert.equal(has('track','structure'),!blocked);break;
    case 'plant':assert.equal(has('fan','hall'),!blocked);break;
    case 'drainage':assert.equal(has('treatment','tank'),!blocked);break;
    default:assert.fail('Add a behavior check for '+id);
  }
}
