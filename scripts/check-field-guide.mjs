import {limitedAccess} from '../dist/source-access.js';
import assert from 'node:assert/strict';
import {CONCEPTS,SOURCES} from '../dist/catalog.js';
import {VIEWS,DOMAINS,relatedFor,defaultVariant} from '../dist/model.js';
import {TOURS,LESSON_GROUPS} from '../dist/tours.js';
import {viewTrail,VIEW_GROUPS} from '../dist/navigation.js';
import {CONTRASTS,comparisonFor} from '../dist/variant-guide.js';
import {PROCESS_REDIRECTS} from '../dist/process-ui.js';
import {ELECTRIFICATION_CHOICES} from '../dist/electrification.js';

const concepts=new Set(CONCEPTS.map(c=>c.id)),sources=new Set(SOURCES.map(s=>s.id));
let links=0,views=0,rows=0;
for(const concept of CONCEPTS){
  const ids=relatedFor(concept);
  assert(ids.length>0&&concept.sources.length>0,concept.id);
  for(const id of ids){assert(concepts.has(id)&&id!==concept.id,concept.id+' → '+id);links++;}
}
const order=LESSON_GROUPS.flatMap(([,ids])=>ids);
assert.deepEqual(order,TOURS.map(t=>t.id));
assert.equal(new Set(order).size,order.length);
for(const [id,groups] of Object.entries(VIEW_GROUPS)){
  const entries=groups.flatMap(group=>group.views);
  assert.equal(new Set(entries).size,entries.length,id);
  for(const view of entries)assert(VIEWS[view]&&DOMAINS.find(d=>d.id===id).views.includes(view),id+' / '+view);
}
for(const [view,definition] of Object.entries(VIEWS)){
  const trail=viewTrail(view,VIEWS);
  assert.equal(trail.at(-1),view);
  if(definition.parent)assert.equal(trail.at(-2),definition.parent,view);
  if(PROCESS_REDIRECTS[view]||view==='station-networks')continue;
  if(CONTRASTS[view])assert.deepEqual(new Set(Object.keys(CONTRASTS[view].cases)),new Set(definition.variants.map(v=>v.id)),view);
  const state={view,platformEdge:'full-height',variant:defaultVariant(view),electrification:ELECTRIFICATION_CHOICES[0].id};
  const model=comparisonFor(state,definition);
  if(!model)continue;
  views++;
  assert(model.rows.length>=2&&model.columns.length===2,view);
  for(const row of model.rows){
    const key=view+'/'+row.id;rows++;
    assert(row.sources?.length&&row.sources.every(id=>sources.has(id)),key+' scope');
    assert(row.sources.some(id=>!limitedAccess.has(id)),key+' needs an accessible reference');
    assert(row.values.length===2&&row.values.every(x=>x?.trim()),key);
    const reopened=comparisonFor({...state,[model.kind]:row.id},definition);
    assert.deepEqual(reopened.rows.filter(r=>r.active).map(r=>r.id),[row.id],key);
  }
}
const platform=comparisonFor({view:'platform-interface',platformEdge:'open',variant:'platform-doors'},VIEWS['platform-interface']);
assert(!platform.rows.some(row=>row.id==='interspace'));
assert.match(platform.rows.find(row=>row.active).values.join(' '),/Only the train doors/);
console.log(`PASS field guide: ${links} related component links, ${order.length} ordered lessons, ${views} comparison views, ${rows} source-backed rows`);
