import {caseModelUrl} from '../dist/case-route.js';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {CONCEPTS,SOURCES} from '../dist/catalog.js';
import {studyById} from '../dist/study-data.js';
import {studyPanel} from '../dist/study-panel.js';
import {READING_GUIDES,readingPicksFor,caseReadingsFor} from '../dist/reading-guides.js';
import {FACILITIES,byId} from '../dist/facility-catalog.js';
import {makeModel} from '../dist/facility-model.js';
import {taskFor,facilityTargets} from '../dist/facility-exercises.js';
import {CASES,caseFor} from '../dist/worked-cases.js';
import {TOURS} from '../dist/tours.js';
import {lessonReadings,lessonTopics} from '../dist/lesson-readings.js';
import {figure} from '../dist/case-figures.js';

const page=name=>readFile(new URL('../dist/'+name+'.html',import.meta.url),'utf8');
const escape=s=>s.replace(/[<>&"']/g,ch=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&#39;'}[ch]));
const [reading,cases]=await Promise.all(['reading','cases'].map(page));
const articles=new Map(Array.from(reading.matchAll(/<article id="([^"]+)"[^>]*>([\s\S]*?)<\/article>/g),m=>[m[1],m[2]]));
const source=new Map(SOURCES.map(s=>[s.id,s]));
const rows=[...studyById.values()];
assert.equal(CONCEPTS.length,366);
assert.equal(rows.length,CONCEPTS.length);
for(const key of ['why','predict','result','evidence','question','lookFor']){
  const fields=rows.map(a=>a[key]??a.reading[key]);
  assert(fields.every(v=>typeof v==='string'&&v.trim().length>10),key);
  assert.equal(new Set(fields).size,rows.length,'Repeated '+key);
}
const additional=new Set();
for(const {id,sources} of CONCEPTS){
  const a=studyById.get(id),article=articles.get('concept-'+id);
  assert(a&&article,id);
  assert(a.path.length===3&&a.path.every(x=>x.trim()&&x.length<=34),id);
  assert([0,1,2].includes(a.change),id);
  assert(a.predict.endsWith('?')&&a.reading.question.endsWith('?'),id);
  assert(sources.includes(a.reading.source),id+' reading source');
  assert(article.includes(studyPanel(id))&&article.includes('data-study="'+id+'"'),id+' activity');
  const picks=readingPicksFor(id);
  assert.equal(picks[0],a.reading,id);
  for(const pick of caseReadingsFor(id)){assert(picks.includes(pick),id);additional.add(pick.source);}
  for(const pick of picks){
    assert(article.includes(escape(pick.question))&&article.includes(escape(pick.lookFor)),id+' guided reading');
    assert(article.includes('href="'+escape(source.get(pick.source).url)+'"'),id+' link');
  }
}
assert.equal(additional.size,5);
assert.equal(READING_GUIDES.length,15);
for(const g of READING_GUIDES){
  assert(g.readingPicks.length>0,g.id);
  for(const p of g.readingPicks)assert(articles.get('guide-'+g.id).includes(escape(p.lookFor)),g.id);
}

assert.equal(TOURS.length,32);
const parts=new Map(CONCEPTS.map(c=>[c.id,c]));
for(const t of TOURS){
  const topics=lessonTopics(t);
  assert.equal(new Set(topics).size,2,t.id);
  const markup=lessonReadings(t,parts,source,escape);
  for(const id of topics){
    assert(t.sourceConcepts.includes(id),t.id+' topic '+id);
    assert(markup.includes(escape(studyById.get(id).reading.question)),t.id);
    assert(markup.includes('href="./reading.html#concept-'+id+'"'),t.id);
  }
}

let scenarios=0,arrangements=0;
const unique=new Map();
for(const f of FACILITIES){
  assert(caseFor(f.id),f.id+' worked case');
  for(const {id:variant} of f.variants||[{id:'default'}]){
    arrangements++;
    for(const scenario of [0,1,2]){
      const m=makeModel(f,{level:5,scenario,variant});
      for(const [id] of m.items){
        const task=taskFor(f.id,id,variant),key=f.id+'/'+id;
        assert(task&&studyById.has(task.concept),key+' concept');
        assert(task.question.includes('?')&&task.answer.length>20,key);
        assert(m.items.has(task.peer)&&task.peer!==id,key+' peer');
        assert(Number.isInteger(task.time)&&task.time>=0&&task.time<=1000,key+' position');
        m.seek(task.time/1000);
        unique.set(key,task.question);
        scenarios++;
      }
    }
  }
}
assert.equal(arrangements,17);
assert.equal(unique.size,102);
assert.equal(new Set(unique.values()).size,unique.size);
for(const [id,targets] of facilityTargets)for(const {facility,item,variant} of targets){
  assert(unique.has(facility+'/'+item),id);
  assert.equal(taskFor(facility,item,variant).concept,id);
}

assert.equal(CASES.length,6);
for(const c of CASES){
  const f=byId.get(c.sites[0]),v=f.variants?.[0].id||'default';
  assert(studyById.has(c.topic)&&unique.has(f.id+'/'+c.focus),c.id);
  assert(cases.includes(caseModelUrl(c,c.start).replaceAll('&','&amp;')),c.id);
  assert(cases.includes('href="./reading.html#concept-'+c.topic+'"'),c.id);
  assert(cases.includes(figure(c,c.start))&&cases.includes(c.explain)&&cases.includes(c.read)&&cases.includes(c.url),c.id);
  assert.match(c.url,/^https:\/\//);
  assert.notEqual(figure(c,c.start),figure(c,c.compare));
  for(let i=c.min??0;i<=(c.max??c.choices.length-1);i+=c.step??1){
    const r=c.result(i),art=figure(c,i);
    assert(r.value&&r.summary&&r.evidence.length===3&&typeof r.alert==='boolean',c.id);
    assert(art.includes(r.value)&&!/(NaN|undefined|Infinity)/.test(art),c.id);
  }
}
const run=(id,n)=>CASES.find(c=>c.id===id).result(n);
assert.equal(run('freshness',5).alert,false);
assert.equal(run('freshness',6).alert,true);
assert.equal(run('supply',1).evidence[0],'Input · 230 V');
assert.equal(run('supply',2).evidence[0],'Input · 0 V');
assert.equal(run('access',30).alert,true);
assert.equal(run('access',60).value,'30 min late');
assert.equal(run('air',-1).value,'-2 m³/s');
assert.equal(run('air',0).value,'0 m³/s');
assert.equal(run('allocation',100).alert,false);
assert.equal(run('allocation',140).value,'40 km over');
assert.equal(run('water',700).value,'70% reused');
assert.match(run('water',700).summary,/^100 L/);
console.log(rows.length+' studies, '+new Set(rows.map(a=>a.reading.source)).size+' reading IDs, '+unique.size+' equipment activities, '+scenarios+' scenario targets, '+CASES.length+' interactive cases, '+TOURS.length+' lesson reading pairs');
