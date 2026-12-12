import {comparisons} from '../dist/evidence-comparisons.js';
import assert from 'node:assert/strict';
import {CONCEPTS,SOURCES} from '../dist/catalog.js';
import {FACILITIES} from '../dist/facility-catalog.js';
import {makeModel} from '../dist/facility-model.js';
import {experiments,journey,paths,labById,encodeRun,readRun,values} from '../dist/lab-data.js';
import {joint} from '../dist/linked-observations.js';
import {chapterFor,chapters,chapterStudy} from '../dist/chapter-study.js';
import {plot} from '../dist/experiment-plot.js';

const sources=new Map(SOURCES.map(s=>[s.id,s.url]));
const links=new Set();
const reference=key=>{
  const url=new URL(sources.get(key)||key);
  assert.equal(url.protocol,'https:');
  links.add(url.href);
};
const valid=(s,id)=>{
  assert(typeof s==='string'&&s.trim().length,id);
  assert.doesNotMatch(s,/NaN|undefined|Infinity/,id);
};
assert.equal(chapters.length,64);
assert.deepEqual([...chapterFor.keys()].sort(),CONCEPTS.map(c=>c.id).sort());
for(const c of chapters){
  for(const key of ['title','construction','tradeoff','lifecycle'])valid(c[key],c.title);
  assert.equal(c.readings.length,3,c.title);
  for(const [key,prompt] of c.readings){reference(key);valid(prompt,c.title);}
  for(const id of c.topics){
    const rendered=chapterStudy(id);
    valid(rendered,id);
    for(const level of ['Foundation','Engineering','Professional'])assert(rendered.includes('>'+level+'<'),id);
  }
}
const sites=new Map(FACILITIES.map(f=>{
  const m=makeModel(f,{level:3});
  const keys=new Set(m.items.keys());m.dispose();
  return [f.id,keys];
}));
assert.equal(experiments.length,42);
assert.equal(labById.size,experiments.length);
assert.equal(new Set(experiments.map(e=>e.topic)).size,42);
let ticks=0;
for(const e of experiments){
  assert.match(e.id,/^[a-z0-9-]+$/);
  assert(chapterFor.has(e.topic)&&sites.get(e.site)?.has(e.item),e.id);
  assert(chapterStudy(e.topic).includes('experiments.html#'+e.id),e.id);
  reference(e.source);
  for(const k of ['predict','title','locator','setup','control','unit','output','outUnit','formula','limit'])valid(e[k],e.id);
  const steps=values(e);
  assert.equal(steps[0],e.min);assert.equal(steps.at(-1),e.max);
  assert(steps.includes(e.start)&&steps.includes(e.compare)&&e.compare!==e.start,e.id);
  assert(Math.abs(e.calc(e.check[0])-e.check[1])<1e-6,e.id);
  for(const x of steps){
    assert(Number.isFinite(e.calc(x)),e.id);
    valid(e.interpret(x),e.id);
    valid(plot(e,x),e.id);
    ticks++;
  }
}
// Compare with worked examples independent of the functions' own formatting.
const results={
  traction:['777.82 V','641.53 V'],movement:['17.64 m','4.41 m'],
  passenger:['30 s remaining','-75 s remaining'],maintenance:['2 missing categories','-6 min'],
  reporting:['5.0002 s','6.0122 s'],environment:['24.667 °C','26 °C']
};
assert.deepEqual(Object.keys(paths).sort(),Object.keys(results).sort());
for(const [name,path] of Object.entries(paths)){
  const rows=journey(name),end=rows.at(-1);
  const c=comparisons[name];
  reference(c.source);
  assert.equal(c.states.length,2);
  assert.equal(c.labels.length,3);
  for(const [,readings,reason] of c.states){assert.equal(readings.length,3);valid(reason,name);}
  const n=c.states[0][1].filter((v,i)=>v!==c.states[1][1][i]).length;
  assert(n>0&&n<3,name);
  assert.equal(rows.length,7);assert.equal(path.steps.length,7);assert.equal(path.connect.length,7);
  assert([0,1].includes(path.test[3]));
  for(const [i,field] of ['start','compare'].entries()){
    const run=rows.map(e=>e[field]);
    const saved=readRun(end,encodeRun(end,run));
    assert.deepEqual(saved,run);
    const combined=joint(end,saved,saved.at(-1));
    assert(combined.description[1].includes(results[name][i]),name);
    for(const {id} of combined.inputs)assert.equal(labById.get(id).chain,name);
    for(const e of rows)for(const x of values(e)){
      const link=joint(e,saved,x);
      if(link)valid(link.description.join(' '),e.id);
    }
  }
  for(const invalid of ['other~2',name+'~xyz~-2~9999',null])assert(readRun(end,invalid).every(x=>x===null));
}
console.log('PASS',chapters.length,'chapters,',chapterFor.size,'topics,',chapters.length*3,'reading prompts,',links.size,'unique study URLs,',experiments.length,'fixtures,',ticks,'samples and six paired calculations');
