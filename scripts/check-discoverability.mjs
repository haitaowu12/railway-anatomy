import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {CONCEPTS,SOURCES} from '../dist/catalog.js';
import {NETWORK_DESTINATIONS,NETWORK_EXPLORER_LABELS} from '../dist/network-data.js';
import {VIEWS} from '../dist/model.js';
import {READING_GUIDES,caseReadingsFor,readingPicksFor,readingPicksMarkup} from '../dist/reading-guides.js';

const ids=new Set(CONCEPTS.map(c=>c.id)), sources=new Map(SOURCES.map(s=>[s.id,s]));
assert.deepEqual(new Set(Object.keys(NETWORK_EXPLORER_LABELS)),new Set(Object.keys(NETWORK_DESTINATIONS)));
for(const [id,[label,detail]] of Object.entries(NETWORK_EXPLORER_LABELS)){
  const route=NETWORK_DESTINATIONS[id];
  assert.ok(ids.has(id)&&ids.has(route.component)&&VIEWS[route.view],id);
  assert.ok(label.length>0&&detail.length>label.length,id);
}
const index=await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
for(const oldId of ['view-choice','equipment-choice'])assert.ok(!index.includes(`id="${oldId}"`));
assert.match(index,/<section id="component-explanation"/);
assert.match(index,/id="model-key-list"[^>]*aria-labelledby="parts-key-title"/);
const reading=await readFile(new URL('../dist/reading.html',import.meta.url),'utf8');
const targets=['track-point-machine','track-point-detection','interlocking','track-turnout','track-wheelset','track-check-rail','etcs-onboard','brakes','platform-screen-door','doors','vehicle-battery'];
let unique=new Set();
for(const id of targets){
  assert.ok(ids.has(id),id);
  const picks=caseReadingsFor(id);
  assert(picks.every(p=>readingPicksFor(id).includes(p)));
  assert.ok(picks.length,id);
  for(const p of picks){
    assert.ok(p.question.endsWith('?')&&p.lookFor.length>30&&sources.has(p.source),id);
    unique.add(p.source);
  }
  const entry=reading.split(`id="concept-${id}"`)[1].split('</article>')[0];
  assert.match(entry,/Read to answer/);
}
assert.equal(unique.size,5);
for(const id of ['point-machine','turnout-wheels']){
  const guide=READING_GUIDES.find(g=>g.id===id),markup=readingPicksMarkup(guide.readingPicks,sources,String);
  assert.match(markup,/target="_blank" rel="noopener"/);
  const entry=reading.split(`id="guide-${id}"`)[1].split('</article>')[0];
  assert.match(entry,/Read to answer/);
  assert.ok(entry.includes(`./index.html#learn/${guide.tour}`));
}
console.log('PASS discoverability: 10 real destinations, direct part affordance, 11 mapped concepts, five official references and two guided studies.');
