import {limitedAccess} from '../dist/source-access.js';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {CONCEPTS, SOURCES} from '../dist/catalog.js';
import {VIEWS, domainFor, MODES} from '../dist/model.js';
import {TOURS} from '../dist/tours.js';
import {JOURNEYS, tripAt, tripKey, stepConfiguration, readTrip} from '../dist/journeys.js';
import {PROCESS_VIEWS} from '../dist/process-data.js';
import {electrificationProfile} from '../dist/electrification.js';

const html=await readFile(new URL('../dist/reading.html',import.meta.url),'utf8');
const esc=value=>value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const articles=new Map([...html.matchAll(/<article id="concept-([^"]+)"[^>]*>([\s\S]*?)<\/article>/g)].map(([,id,body])=>[id,body]));
const sources=new Set(SOURCES.map(s=>s.id)), parts=new Set(CONCEPTS.map(c=>c.id));
assert.equal(sources.size,SOURCES.length);
for(const id of limitedAccess)assert(sources.has(id),id);
assert.equal(articles.size,parts.size);
assert.equal(parts.size,366);
assert.equal(Map.groupBy(CONCEPTS,c=>domainFor(c.id).id).size,9);
for(const c of CONCEPTS){
  const a=articles.get(c.id);
  assert.ok(c.field?.sources.length,c.id);
  assert(c.field.sources.some(id=>!limitedAccess.has(id)),c.id+' needs a source with confirmed access');
  for(const key of ['observe','limit'])assert.ok(a.includes(esc(c.field[key])),c.id+' has stale '+key);
  for(const s of c.field.sources){
    assert.ok(sources.has(s)&&c.sources.includes(s),c.id+' missing source '+s);
    assert.equal(a.split('href="#'+s+'"').length-1,1,c.id+' should cite '+s+' once');
  }
}
for (const key of ['observe','limit'])assert.equal(new Set(CONCEPTS.map(c=>c.field[key])).size,parts.size,'Duplicate '+key);
console.log('PASS distinct field notes and source links on all '+parts.size+' entries');

assert.equal(TOURS.length,32);
for(const key of ['prediction','transfer'])assert.equal(new Set(TOURS.map(t=>t[key])).size,TOURS.length);
for(const t of TOURS){
  assert(t.prediction.trim()&&t.transfer.trim()&&t.actionText.trim(),t.id);
  assert.ok(['step','inspect','model','compare','diagram','interface','process'].includes(t.launch.kind),t.id);
  assert.ok(t.feedback.length===t.choices.length&&t.feedback[t.answer]&&t.feedback.every(f=>f.trim()),t.id);
  assert.ok(t.sourceConcepts.every(c=>parts.has(c)),t.id);
}
const steps=Object.values(PROCESS_VIEWS).flatMap(p=>p.steps);
assert.equal(steps.length,42);
for(const {syntheticCase:c} of steps)for(const k of ['example','feedback','question'])assert.ok(html.includes(esc(c[k])),c.title);
console.log('PASS 32 lesson activities and 42 process cases');

let states=0;
for(const trip of JOURNEYS){
  for(let code=0;code<2**trip.stages.length;code++)for(let i=0;i<trip.stages.length;i++){
    const key=tripKey(trip.id,i,code), parsed=tripAt(key);
    const forbidden=trip.stages.some((s,j)=>!s.choices&&(code&(1<<j)))||(trip.id==='points'&&(code&2)&&i>2);
    if(forbidden){assert.equal(parsed,null,key);continue;}
    const a=stepConfiguration(key);
    assert.equal(readTrip({...a,page:'explore'},key),key);
    assert.equal(readTrip({...a,page:'learn'},key),null);
    assert.equal(readTrip({...a,page:'explore',view:'other'},key),null);
    assert(parsed.step.question&&parsed.step.observation&&parsed.step.conclusion,key);
    assert(parts.has(a.component)&&VIEWS[a.view],key);
    assert(VIEWS[a.view].variants?.some(v=>v.id===a.variant)??a.variant==='default',key);
    assert(MODES.some(m=>m.id===a.mode),key);
    if(trip.id==='points'&&(code&2)&&i===2){
      assert.equal(a.variant,'detector-missing');
      assert.equal(parsed.step.terminal,true);
    }
    if(a.sink==='resistor'){
      assert.equal(a.mode,'regeneration');
      assert.equal(electrificationProfile(a.electrification).resistorLocation,'wayside');
    }
    states++;
  }
}
for(const key of ['bad','traction.1.-1','points.-1.0','points.3.2','points.0.1','access.0.0.x','points.0.4294967296'])assert.equal(tripAt(key),null,key);
console.log('PASS '+states+' reachable journey combinations and rejection of unsupported routes');
