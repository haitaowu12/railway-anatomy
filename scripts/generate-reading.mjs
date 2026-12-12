import {generateCases} from './generate-cases.mjs';
import {studyPanel} from '../dist/study-panel.js';
import {accessNote} from '../dist/source-access.js';
import {domainForView} from '../dist/navigation.js';
import {fieldNotes,additionalSources} from '../dist/field-notes.js';
import {writeFile} from 'node:fs/promises';
import {SOURCES,CONCEPTS,ARCHITECTURES} from '../dist/catalog.js';
import {DOMAINS,VIEWS,relatedFor,domainFor,viewFor,variantFor} from '../dist/model.js';
import {processFor,processStepFor} from '../dist/process-ui.js';
import {PROCESS_VIEWS,PEOPLE_ROLES} from '../dist/process-data.js';
import {CONTROL_INTERFACE_CONCEPTS,getInterfaceContext} from '../dist/control-interfaces-data.js';
import {READING_GUIDES,readingPicksFor,readingPicksMarkup,relatedReadings} from '../dist/reading-guides.js';
import {platformForComponent} from '../dist/platform-config.js';
import {ELECTRIFICATION_CHOICES} from '../dist/electrification.js';

const esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const roleNames=new Map(PEOPLE_ROLES.map(role=>[role.id,role.label]));
const interfaceIds=new Set(CONTROL_INTERFACE_CONCEPTS.map(c=>c.id));
const sourceMap=new Map(SOURCES.map(source=>[source.id,source]));
const parts=new Map(CONCEPTS.map(c=>[c.id,c]));
const processes=Object.values(PROCESS_VIEWS);
const sourcesByUrl=Map.groupBy(SOURCES,s=>s.url);
const publishers=[...sourcesByUrl.values()].sort(([a],[b])=>a.publisher.localeCompare(b.publisher,'en')||a.title.localeCompare(b.title,'en'));
const alphabet=Map.groupBy(publishers,([s])=>s.publisher[0].toUpperCase());
const byArea=new Map(DOMAINS.map(d=>[d.id,d.label]));
const guides=READING_GUIDES.toSorted((a,b)=>a.domain.localeCompare(b.domain,'en'));
const action=(url,label)=>`<a class="study" href="${esc(url)}">${esc(label)} →</a>`;
const entry=(id,kind,title,section)=>`<article id="${esc(id)}" data-reading-kind="${kind}" data-reading-title="${esc(title)}" data-reading-section="${esc(section)}">`;
const jump=(id,label)=>`<a href="#${esc(id)}">${esc(label)}</a>`;
const reference=(id,short=false)=>{
  const item=sourceMap.get(id);
  return `<a href="#${id}" title="${esc(item.publisher+' · '+item.title)}"><span>${esc(id)}</span> ${esc(short?item.publisher:item.title)}</a>`;
};
const links=(ids,short=false)=>ids?.length?`<div class="citations${short?' compact':''}">${[...new Set(ids)].map(id=>reference(id,short)).join('')}</div>`:'';
const related=ids=>ids?.length?`<div class="related-parts"><strong>Related topics</strong>${ids.map(id=>jump('concept-'+id,parts.get(id).label)).join('')}</div>`:'';
function destination(id){
  const view=viewFor(id),variant=variantFor(id,view);
  if(interfaceIds.has(id)||view==='station-networks')return `./index.html#interfaces/${getInterfaceContext(id,view).domain}/summaries`;
  const process=processFor(view,id,variant);
  if(process)return `./index.html#processes/${process}/${processStepFor(view,variant,id)||PROCESS_VIEWS[process].steps[0].id}`;
  const route=`#explore/${domainForView(view,DOMAINS,domainFor(id).id)?.id||domainFor(id).id}/${view}/${id}/${variant}`;
  if(view==='platform-interface'){
    const {platformEdge,platformSensor}=platformForComponent(id,{variant});
    return './index.html?'+new URLSearchParams({platformEdge,platformSensor})+route;
  }
  return './index.html'+route;
}

// Link each reference back to the actual entries that cite it. Different
// scopes sharing a URL keep distinct anchors but only one outbound link.
const citations=new Map();
function cite(ids,anchor,label){
  for(const id of ids){
    if(!citations.has(id))citations.set(id,new Map());
    citations.get(id).set(anchor,label);
  }
}
for(const g of guides)cite([...g.sources,...g.sections.flatMap(s=>s.sources||[]),...(g.readingPicks||[]).map(p=>p.source)],'guide-'+g.id,g.title);
for(const c of CONCEPTS)cite([...c.sources,...readingPicksFor(c.id).map(p=>p.source)],'concept-'+c.id,c.label);
for(const p of processes)cite(p.sources,'process-'+p.id,p.title);
const architectureLabel=a=>a.label.replace('Legacy SelTrac loop example','Loop-based SelTrac example');
for(const a of ARCHITECTURES)cite(a.sources,'architecture-'+a.id,architectureLabel(a));
for(const choice of ELECTRIFICATION_CHOICES)cite(choice.sources,'technology', 'Power supply and return paths');
function source([first,...others]){
  const notes=others.map(s=>`<section id="${esc(s.id)}"><small>${esc(s.id)} · ${esc(s.publisher)}</small>${s.title!==first.title?`<h4>${esc(s.title)}</h4>`:''}${s.description!==first.description?`<p>${esc(s.description)}</p>`:''}${s.scope!==first.scope?`<p>${esc(s.scope)}</p>`:''}</section>`).join('');
  const users=new Map([first,...others].flatMap(s=>[...(citations.get(s.id)||[])]));
  const back=users.size?`<details class="uses"><summary>Cited in ${users.size} ${users.size===1?'entry':'entries'}</summary>${[...users].map(([anchor,label])=>jump(anchor,label)).join('')}</details>`:'';
  return `${entry(first.id,'source',first.title,first.publisher)}
  <small>${esc(first.id)} · ${esc(first.publisher)}</small><h3>${esc(first.title)}</h3><p>${esc(first.description)}</p><p>${esc(first.scope)}</p>${notes}
  ${accessNote(first.id)}<a href="${esc(first.url)}" target="_blank" rel="noopener">Read the public source ↗︎</a>${relatedReadings(first.id)}${back}</article>`;
}
function concept(id,d){
  const c=parts.get(id),url=destination(id);
  const label=url.includes('#processes')?'Explore the process':url.includes('#interfaces')?'Explore the interfaces':'Open '+VIEWS[viewFor(id)].label;
  return `${entry('concept-'+id,'concept',c.label,d.label)}<details><summary>${esc(c.label)}</summary>
  <p><small>Essentials</small><br><strong>${esc(c.summary)}</strong></p>${action(url,label)}
  ${c.details.map(t=>`<p>${esc(t)}</p>`).join('')}${c.caveat?`<p class="scope">${esc(c.caveat)}</p>`:''}
  ${studyPanel(id)}${fieldNotes(c,esc,ids=>links(ids))}
  ${readingPicksMarkup(readingPicksFor(id),sourceMap,esc)}${links(additionalSources(c))}${related(relatedFor(c))}</details></article>`;
}
function area(d){
  const groups=Map.groupBy(d.parts,viewFor);
  const anchor=view=>d.id+'-'+view;
  return `<section id="domain-${d.id}"><h2>${esc(d.label)}</h2>
    <div class="jump-list">${[...groups.keys()].map(view=>jump(anchor(view),VIEWS[view].label)).join('')}</div>
    ${[...groups].map(([view,ids])=>`<h3 id="${anchor(view)}">${esc(VIEWS[view].label)}</h3>${ids.map(id=>concept(id,d)).join('\n')}`).join('\n')}</section>`;
}

function guide(g){
  const link=g.tour?action('./index.html#learn/'+g.tour,'Open the guided study'):
    g.domain==='people'?action('./index.html#people/traffic-coordinator','People & automation'):
    g.component?action(destination(g.component),g.domain==='processes'?'Open the configuration evidence step':'Open the study'):
    action('#processes','Choose a process map');
  const extra=g.sources.filter(id=>!g.sections.some(s=>s.sources?.includes(id)));
  return `${entry('guide-'+g.id,'guide',g.title,byArea.get(g.domain)||'People & processes')}
  <small>${esc(byArea.get(g.domain)||'People & processes')} · ${jump('guides','All guides')}</small>
  <h3>${esc(g.title)}</h3><p><strong>${esc(g.summary)}</strong></p>${link}
  ${g.sections.map(s=>`<h4>${esc(s.heading)}</h4><p>${esc(s.text)}</p>${links(s.sources,true)}`).join('\n')}
  ${links(extra)}${readingPicksMarkup(g.readingPicks||[],sourceMap,esc)}${g.component?related([g.component]):''}</article>`;
}
function processMap(p){
  return `${entry('process-'+p.id,'process',p.title,'People & processes')}
  <h3>${esc(p.title)}</h3><p><strong>${esc(p.question)}</strong></p><p>${esc(p.summary)}</p>
  <ul class="stage-list">${p.steps.map(s=>`<li><a href="./index.html#processes/${p.id}/${s.id}"><strong>${esc(s.title)}</strong> — ${esc(roleNames.get(s.owner))}</a>${s.syntheticCase?`<div class="case-reading"><small>Illustrative case · ${esc(s.syntheticCase.title)}</small><p>${esc(s.syntheticCase.example)}</p><details><summary>${esc(s.syntheticCase.question)}</summary><p>${esc(s.syntheticCase.feedback)}</p></details></div>`:''}</li>`).join('')}</ul>
  <p class="scope">${esc(p.limits)}</p>${links(p.sources,true)}</article>`;
}
const architectureComponents={'conventional-fixed-block':'lineside-signal','legacy-loop-atc':'seltrac-loop','radio-cbtc':'cbtc','seltrac-virtualized':'seltrac-g9','etcs-balise':'etcs-level-1','etcs-radio':'etcs-level-2'};
function architecture(a){
  const label=architectureLabel(a);
  return `${entry('architecture-'+a.id,'architecture',label,'Train control')}<h3>${esc(label)}</h3><p>${esc(a.description)}</p><ol>${a.flow.map(x=>`<li>${esc(x)}</li>`).join('')}</ol><p class="scope">${esc(a.limits)}</p>
  ${action(destination(architectureComponents[a.id]),'Open this arrangement')}${links(a.sources,true)}</article>`;
}

const cases=[
  ['RDX04','adhesion-contact','Wheel and rail noise on SkyTrain','TransLink compared sites after rail grinding. With friction modifier, noise was 8 dB lower after three months and 5 dB lower at both sites after six months than in the comparison condition. The wheel view locates the contact. It does not predict noise.'],
  ['RDX01','track-point-machine','Point indication at Dalwhinnie','In 2021 one end of a crossover remained set for the crossover while the other moved into position for the main line. A wiring error allowed the protecting signal to clear. The model shows a different case where missing feedback withholds indication. Compare the evidence available in each case.'],
  ['RDX02','track-turnout','Mechanical condition at Grayrigg','The investigation identified three necessary factors in the 2007 derailment. A bolted joint failed, the points were set up incorrectly and an inspection was missed. Use the turnout to locate the switch rails and consider which observations could reveal their mechanical condition.'],
  ['RDX03','etcs-onboard','ETCS braking curves','The onboard computer combines a model of braking performance with the track ahead. It predicts speed against distance and can command an intervention. The train’s braking equipment produces the forces that slow the train.'],
  ['RDX05','vehicle-battery','Passenger evacuation after a power loss','The Canadian investigation found that EXO car 3062 lost its emergency supply when the batteries came loose in a collision. Emergency lighting, powered door opening and the emergency intercom all failed on that car. Trace the shared dependency in the generic train.'],
];
for(const [source,,title] of cases)cite([source],'case-'+source,title);
function example([source,id,title,observation]){
  const pick=readingPicksFor(id).find(p=>p.source===source);
  return `${entry('case-'+source,'case',title,sourceMap.get(source).publisher)}<h3>${esc(title)}</h3><p><strong>${esc(pick.question)}</strong></p><p>${esc(observation)}</p><p class="scope">${esc(pick.lookFor)}</p>
  ${action(destination(id),'Inspect '+parts.get(id).label)}${links([source])}</article>`;
}
const shelves=[['guides','System guides',guides.length],['examples','Case readings',cases.length],['processes','People & processes',processes.length],['technology','Technology choices'],['architectures','Control architectures',ARCHITECTURES.length],['references','Public sources',publishers.length]];
const navItem=([anchor,label,count])=>`<a href="#${anchor}">${esc(label)}${count?`<span>${count}</span>`:''}</a>`;
const topics=[['point-machine','./switch-specimen/assembly.jpg','How do points lock?'],['detection-evidence','./studio/mounted-wheel-head.jpg','Is the track clear?'],['electrification-chain','./studio/traction-transformer.jpg','Where does power flow?']];
const html=`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Reading & sources · Railway Anatomy</title><link rel="icon" href="./assets/mark.svg?v=open-atlas"><link rel="stylesheet" href="./style.css?v=open-atlas"><link rel="stylesheet" href="./reading.css"><link rel="stylesheet" href="./field-notes.css"><link rel="stylesheet" href="./component-study.css"></head><body>
<a href="#start" class="skip">Skip to reading</a>
<header class="site-header"><a class="brand" href="./index.html"><img src="./assets/mark.svg?v=open-atlas" width="34" height="34" alt=""><span><strong>Railway</strong><small>ANATOMY</small></span></a>
<a id="find-reading" hidden href="#reading-query">Search</a><a href="#contents">Contents</a><a href="./index.html">Explore →</a></header>
<main>
<nav id="contents" aria-label="Reading contents"><h2>Contents</h2>${shelves.map(navItem).join('')}
<h2>Components & functions</h2>${DOMAINS.map(d=>navItem(['domain-'+d.id,d.label,d.parts.length])).join('')}</nav>
<div id="start">
<h1>Reading & sources</h1><p><a href="./facilities.html">Study facilities from site layout to operating scenarios →</a> · <a href="./cases.html">Try six worked cases →</a> · <a href="./experiments.html">Run an engineering experiment →</a></p><p>Explore ${CONCEPTS.length} concepts and ${publishers.length} public references. Follow a guide into the model or trace a claim back to its source.</p>
<section id="reading-search" class="reading-search" aria-label="Find a reading entry" hidden><div class="reading-search-fields">
<label for="reading-query">Search the directory<input type="search" id="reading-query" placeholder="Try axle counter or SkyTrain" autocomplete="off" aria-controls="reading-results" aria-describedby="reading-status"></label>
<label for="reading-kind">Look in<select id="reading-kind"><option value="all">All entries</option><option value="concept">Components & functions</option><option value="guide">System guides</option><option value="case">Case readings</option><option value="process">People & processes</option><option value="architecture">Technology & control</option><option value="source">Public sources</option></select></label>
<button id="reading-clear" hidden>Clear search</button></div><p id="reading-status" role="status" aria-live="polite"></p><ol id="reading-results"></ol><button id="reading-more" hidden>Show more results</button></section>
<div class="featured">${topics.map(([id,src,title])=>`<a href="#guide-${id}"><img src="${src}" width="250" height="170" alt=""><span>${esc(title)}</span></a>`).join('')}</div>
<section id="guides"><h2>System guides</h2><div class="guide-index">${guides.map(g=>`<a href="#guide-${g.id}"><small>${esc(byArea.get(g.domain)||'People & processes')}</small>${esc(g.title)}</a>`).join('')}</div>
${guides.map(guide).join('\n')}</section>
<section id="examples"><h2>Case readings</h2><p>Use these reports and technical notes to question the models. The models illustrate the mechanisms without recreating the reported events.</p>${cases.map(example).join('\n')}</section>
<section id="processes"><h2>People, work and evidence</h2><p>Choose a stage to see the evidence and responsibilities it involves. Some stages run in parallel. These examples describe roles and decisions, without prescribing operating procedures.</p>
<div class="jump-list">${processes.map(p=>jump('process-'+p.id,p.title)).join('')}</div>
${processes.map(processMap).join('\n')}</section>
<section id="technology"><h2>Technology choices</h2>
${entry('supply-comparison','architecture','Power supply and return paths','Power supply')}
<h3>Power supply and return paths</h3><p>Follow the same collector interface through four teaching arrangements. Look for what completes each circuit and where conversion happens.</p>
<dl class="choices">${ELECTRIFICATION_CHOICES.map(choice=>`<div><dt>${action(destination('study-collector').replace('#','?electrification='+choice.id+'#'),choice.label)}</dt><dd>${esc(choice.description)}</dd></div>`).join('')}</dl>
${links([...new Set(ELECTRIFICATION_CHOICES.flatMap(c=>c.sources))])}
<h4>What stays independent?</h4><p>The linear induction motor (LIM) acts on a passive reaction rail. A rotary motor drives an axle. Neither choice specifies the train-control link. An inductive cable carries information and a conductor rail carries traction power. Operational voice and passenger communications can use radio even when train control uses a track loop.</p>
${links(['P02','X01','S01','X02'],true)}</article></section>
<section id="architectures"><h2>Control architectures</h2><p>Compare where the movement limits come from and how they reach the train. A train-control architecture does not specify the motor or supply.</p>
<div class="jump-list">${ARCHITECTURES.map(a=>jump('architecture-'+a.id,architectureLabel(a))).join('')}</div>
${ARCHITECTURES.map(architecture).join('\n')}</section>
${DOMAINS.map(area).join('\n')}
<section id="references"><h2>Public references</h2><p>Browse by publisher. Each entry explains what the source covers. Some publications support several distinct parts of the guide.</p>
<div class="jump-list alphabet">${[...alphabet.keys()].map(letter=>jump('publisher-'+letter,letter)).join('')}</div>
${[...alphabet].map(([letter,groups])=>`<h3 id="publisher-${esc(letter)}">${esc(letter)} · ${jump('references','Publishers')}</h3><div class="source-grid">${groups.map(source).join('\n')}</div>`).join('\n')}</section>
<p>These studies teach railway principles. They cannot establish compliance, equipment ratings or authority to operate or maintain a railway.</p><p>${jump('start','Back to reading')} · <a href="./index.html">Return to Railway Anatomy →</a></p></div></main><script type="module" src="./return-links.js"></script><script type="module" src="./reading-search.js"></script></body></html>`;
await writeFile(new URL('../dist/reading.html',import.meta.url),html);
console.log(`Generated reading directory: ${CONCEPTS.length} concepts, ${publishers.length} public references.`);
await generateCases();
