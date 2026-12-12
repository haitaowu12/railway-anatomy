import {chapters as systems} from './chapters-operations.js';
import {chapters as vehicles} from './chapters-energy.js';
import {chapters as assets} from './chapters-infrastructure.js';
import {SOURCES} from './catalog.js';
import {accessNote} from './source-access.js';
import {esc} from './experiment-plot.js';
import {experiments} from './lab-data.js';

export const chapters=[...systems,...vehicles,...assets];
export const chapterFor=new Map();
const sources=new Map(SOURCES.map(r=>[r.id,r]));
const levels=['Foundation','Engineering','Professional'];
for(const chapter of chapters)for(const id of chapter.topics){
  if(chapterFor.has(id))throw Error('Duplicate chapter assignment '+id);
  chapterFor.set(id,chapter);
}
function reading([key,task],i){
  const src=sources.get(key);
  return `<li><b>${levels[i]}</b><p>${esc(task)}</p>
    <a href="${esc(src?.url||key)}" target="_blank" rel="noopener noreferrer">${esc(src?.title||new URL(key).hostname)} ↗</a>${accessNote(key)}</li>`;
}
export function chapterStudy(id){
  const c=chapterFor.get(id);
  if(!c)return '';
  const lab=experiments.find(e=>e.topic===id)||experiments.find(e=>c.topics.includes(e.topic));
  return `<details class="chapter-study"><summary>Engineering context · ${esc(c.title)}</summary>
    <h4>Construction and interfaces</h4><p>${esc(c.construction)}</p>
    <h4>Design trade-off</h4><p>${esc(c.tradeoff)}</p>
    <h4>Evidence over the service life</h4><p>${esc(c.lifecycle)}</p>
    <h4>Reading path</h4><ol class="tiers">${c.readings.map(reading).join('')}</ol>
  </details>${lab?'<a class="facility-study" href="./experiments.html#'+lab.id+'">'+(lab.topic===id?'Experiment':'Related experiment')+' · '+esc(lab.title)+' →</a>':''}`;
}
