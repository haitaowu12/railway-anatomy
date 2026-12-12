#!/usr/bin/env node
import {layoutTopology} from '../dist/topology-layout.js';
import {pointIndicationDiagram} from '../dist/point-machine.js';
import assert from 'node:assert/strict';
import {systemDiagram,DIAGRAM_VIEWS,dependencyState,journeyState} from '../dist/system-diagrams.js';
import {topologyMarkup,topologyPresentation} from '../dist/topology-ui.js';
import {VIEWS} from '../dist/model.js';
import {CONCEPTS,SOURCES} from '../dist/catalog.js';
import {ELECTRIFICATION_CHOICES} from '../dist/electrification.js';
const knownConcepts=new Set(CONCEPTS.map(c=>c.id)),knownSources=new Set(SOURCES.map(s=>s.id));
const failures=[];let passed=0;
function check(name,fn){try{fn();passed++;console.log(`PASS ${name}`);}catch(e){failures.push(name);console.error(`FAIL ${name}: ${e.message}`);}}
function validate(d,key){
  assert(d&&d.title&&d.description,`${key}: missing teaching context`);
  const ids=new Set(d.nodes.map(n=>n.id));assert.equal(ids.size,d.nodes.length,`${key}: repeated node`);
  for(const n of d.nodes){assert(knownConcepts.has(n.component),`${key}: unknown ${n.component}`);assert(n.label&&n.role&&n.location);if(n.status){assert(['available','unavailable','unknown'].includes(n.status));assert(n.statusLabel);}}
  for(const e of d.edges){assert(ids.has(e.from)&&ids.has(e.to),`${key}: unknown edge endpoint`);assert(e.label);if(e.direction)assert(['forward','both'].includes(e.direction));if(e.status)assert(e.statusLabel);}
  for(const id of d.sources||[])assert(knownSources.has(id),`${key}: unknown source ${id}`);
  const html=topologyMarkup(d,null);assert(!html.includes('undefined'));assert(!html.includes('NaN'));assert(!html.includes('Infinity'));
}

check('Every connection clears components, adjacent parallel lines and other path numbers',()=>{
  const range=(segment,axis)=>[segment[axis],segment[axis+'0']].sort((a,b)=>a-b);
  function inspect(d,key){
    const {lines,positions,width,height}=layoutTopology(d);
    assert.equal(lines.length,d.edges.length,key);
    for(const [i,line] of lines.entries()){
      const tag=key+' connection '+(i+1),e=d.edges[i];
      // The label has a radius of 12. Clearance includes neighbouring strokes
      // and the radii of the previously assigned labels.
      assert(line.badge.score>=13,tag+' number obscures a line or number');
      const endpoint=(node,[x,y])=>{
        const p=positions.get(node);
        assert(x>=p.x&&x<=p.x+p.w&&y>=p.y&&y<=p.y+p.h,tag+' misses '+node);
      };
      endpoint(e.from,line.pts[0]);endpoint(e.to,line.pts.at(-1));
      for(const s of line.segments){
        const [left,right]=range(s,'x'),[top,bottom]=range(s,'y');
        assert(left===right||top===bottom,tag+' diagonal');
        assert(left>=0&&right<=width&&top>=0&&bottom<=height,tag+' clipped');
        for(const [id,n] of positions)assert(right<=n.x||left>=n.x+n.w||bottom<=n.y||top>=n.y+n.h,tag+' crosses '+id);
        const axis=left===right?'x':'y',along=axis==='x'?'y':'x';
        const [a,b]=range(s,along);
        for(const other of lines.slice(i+1))for(const t of other.segments){
          if(t[axis]!==t[axis+'0']||Math.abs(s[axis]-t[axis])>=8)continue;
          const [c,f]=range(t,along);
          assert(b<c||a>f,tag+' shares a lane');
        }
      }
    }
  }
  for(const [view,definition] of Object.entries(VIEWS)){
    for(const variant of definition.variants||[{id:'default'}]){
      for(const profile of view==='electrification'?ELECTRIFICATION_CHOICES:[{}]){
        const d=variant.topology||systemDiagram({view,variant:variant.id,electrification:profile.id},definition);
        if(d)inspect(d,[view,variant.id,profile.id].filter(Boolean).join('/'));
      }
    }
  }
  for(const variant of ['proved','unproved'])inspect(pointIndicationDiagram(variant),'point indication/'+variant);
});

check('Absent proof and occupied examples withhold the permission arrow',()=>{
  for(const [view,variant] of [['interlocking','unproved'],['interlocking','detector-missing'],['signalling','occupied']]){
    const d=systemDiagram({view,variant},VIEWS[view]);
    assert.equal(d.nodes.find(n=>n.id==='output').status,'unavailable');
    const i=d.edges.findIndex(e=>e.to==='output');
    assert.equal(d.edges[i].status,'unavailable');
    const markup=topologyMarkup(d,null).split('<g data-topology-edge="'+i+'"')[1].split('</g>')[0];
    assert.match(markup,/Permission withheld/);
    assert.doesNotMatch(markup,/marker-(start|end)/);
  }
});

check('Every native system diagram and supply profile resolves real endpoints and sources',()=>{
  for(const view of DIAGRAM_VIEWS)for(const v of VIEWS[view].variants||[{id:'default'}])validate(systemDiagram({view,variant:v.id},VIEWS[view]),`${view}/${v.id}`);
  for(const p of ELECTRIFICATION_CHOICES)validate(systemDiagram({view:'electrification',electrification:p.id},VIEWS.electrification),`electrification/${p.id}`);
  validate(systemDiagram({view:'tunnel-ventilation',variant:'smoke-objective'},VIEWS['tunnel-ventilation']),'tunnel/smoke-objective');
});

check('Supply diagrams distinguish overhead contact and a fourth-rail return shoe',()=>{
  for(const p of ELECTRIFICATION_CHOICES){
    const d=systemDiagram({view:'electrification',electrification:p.id},VIEWS.electrification);
    if(p.id.startsWith('overhead')){assert(d.nodes.some(n=>n.component==='overhead-contact-wire'));assert(d.nodes.some(n=>n.component==='pantograph'));}
    else assert(d.nodes.some(n=>n.component==='collector-positive-shoe'));
    if(p.id==='fourth-rail-dc')assert(d.nodes.some(n=>n.component==='collector-return-shoe'));
    if(p.supply==='AC')assert.match(d.edges.find(e=>e.to==='return').label,/primary return; secondary circuit remains separate/);
  }
});

check('Diagram labels identify electrical paths, dependencies and journeys',()=>{
  const cases=[
    [{view:'electrification',electrification:'overhead-ac'},'Electrical connections','Supply &amp; return connections','Electrical paths &amp; endpoints'],
    [{view:'dependencies',variant:'network-loss'},'Dependency diagram','Locations &amp; dependencies','Dependencies &amp; endpoints'],
    [{view:'accessible-journey',variant:'aid-required'},'Journey diagram','Journey connections','Journey connections &amp; endpoints']
  ];
  for(const [state,badge,heading,summary] of cases){
    const d=systemDiagram(state,VIEWS[state.view]),html=topologyMarkup(d,null);
    assert.equal(topologyPresentation(d).badge,badge);
    assert(html.includes(`<p class="eyebrow">${heading}</p>`));
    assert(html.includes(`<summary>${summary}</summary>`));
    assert(!html.includes('Message paths & endpoints'));
  }
});

check('Automatic driving does not hide protection intervention behind a universal TCMS route',()=>{
  const d=systemDiagram({view:'control'},VIEWS.control);
  assert(d.edges.some(e=>e.from==='protection'&&e.to==='vehicle'));
  assert(d.edges.some(e=>e.from==='driving'&&e.to==='vehicle'));
  assert.match(d.nodes.find(n=>n.id==='vehicle').role,/TCMS allocation varies/);
  assert(d.sources.includes('CI13'));
  const c=systemDiagram({view:'communications'},VIEWS.communications);
  assert(!c.edges.some(e=>['radio','train'].includes(e.from)&&['network','vehicle','passenger'].includes(e.to)),'No undeclared convergence of train-control and service networks');
});

check('Compact communications paths show two-way exchanges and one-way information',()=>{
  const d=systemDiagram({view:'communications'},VIEWS.communications);
  const compact=topologyMarkup(d,null).split('<ul class="compact-topology-paths">')[1].split('</ul>')[0];
  const paths=[...compact.matchAll(/<li\b[^>]*>(.*?)<\/li>/gs)].map(m=>m[1]);
  assert.match(paths[0],/aria-label="exchanges with">↔<\/span>/);
  assert.match(paths[1],/aria-label="exchanges with">↔<\/span>/);
  assert.match(paths[2],/aria-label="to">→<\/span>/);
});

check('Diagram roles retain important qualifications in the visible drawing',()=>{
  const d=systemDiagram({view:'control'},VIEWS.control);
  const svg=topologyMarkup(d,null).split('<svg class="topology-diagram"')[1].split('</svg>')[0];
  assert.match(svg,/Defined vehicle interfaces; TCMS<\/text><text class="node-role"[^>]*>allocation varies<\/text>/);
});

check('A missing detector indication withholds the route even when the point locks engage',()=>{
  for(const variant of ['unproved','detector-missing']){
    const d=systemDiagram({view:'interlocking',variant},VIEWS.interlocking);
    assert.match(d.nodes.find(n=>n.id==='logic').role,/Proof incomplete/);
    assert.match(d.edges.find(e=>e.from==='points'&&e.to==='logic').label,/proof is absent/);
    assert.match(d.edges.find(e=>e.to==='output').label,/withholds/);
  }
  const proved=systemDiagram({view:'interlocking',variant:'proved'},VIEWS.interlocking);
  assert.doesNotMatch(proved.edges.find(e=>e.to==='output').label,/withholds/);
});

check('Loss of path A changes power requests while retaining the declared station alternative',()=>{
  const s=dependencyState('network-loss');assert.equal(s.stationLive,true);assert.equal(s.powerLive,false);assert.equal(s.stationRequests,true);assert.equal(s.powerRequests,false);
  assert(!dependencyState('normal').rows.some(row=>row[2].includes('failed path A')),'A normal case must not describe an active failed path');
  assert.match(s.rows.find(row=>row[0]==='Historical record')[1],/No earlier gap modeled/);
  const d=systemDiagram({view:'dependencies',variant:'network-loss'},VIEWS.dependencies);
  assert.equal(d.nodes.find(n=>n.id==='a').status,'unavailable');assert.equal(d.nodes.find(n=>n.id==='b').status,'available');
  assert.equal(d.edges.find(e=>e.from==='a'&&e.to==='powerapp').status,'unavailable');
  assert(!d.edges.some(e=>e.from==='b'&&e.to==='powerapp'));
  assert.equal(d.edges.find(e=>e.from==='powerapp'&&e.to==='record').status,'unavailable','An available recorder cannot make an unavailable source current');
  assert.equal(d.edges.find(e=>e.from==='station'&&e.to==='record').status,'available');
});

check('Common supply, identity, configuration and recording are separate failure claims',()=>{
  const supply=dependencyState('power-loss');assert(!supply.stationLive&&!supply.powerLive&&!supply.stationRequests&&!supply.powerRequests);
  const identity=dependencyState('identity-loss');assert(identity.stationLive&&identity.powerLive);assert(!identity.stationRequests&&!identity.powerRequests);
  const recording=dependencyState('record-loss');assert(recording.stationLive&&recording.powerLive);assert(!recording.recorder&&recording.historyGap);
  const restored=dependencyState('restored'),checked=dependencyState('checked');assert(!restored.configuration&&checked.configuration);assert(restored.historyGap&&checked.historyGap);
});

check('Lift outage and a boarding gap visibly break different journey interfaces',()=>{
  const outage=journeyState('outage'),aid=journeyState('aid-required'),alternate=journeyState('alternative');
  assert(!outage.platform&&!outage.boarding);assert(aid.platform&&!aid.boarding);assert(!alternate.mainLift&&alternate.alternate&&alternate.platform&&alternate.boarding);
  const d=variant=>systemDiagram({view:'accessible-journey',variant},VIEWS['accessible-journey']);
  assert.equal(d('outage').edges.find(e=>e.from==='near'&&e.to==='platform').status,'unavailable');
  assert.equal(d('outage').edges.find(e=>e.from==='alternate'&&e.to==='platform').status,'unknown');
  assert.equal(d('alternative').edges.find(e=>e.from==='alternate'&&e.to==='platform').status,'available');
  assert.equal(d('aid-required').edges.find(e=>e.from==='platform'&&e.to==='boarding').status,'unavailable');
  assert.equal(d('aid-placed').edges.find(e=>e.from==='platform'&&e.to==='boarding').status,'available');
});

check('Case status is conveyed by text and symbol as well as node/path styling',()=>{
  const d=systemDiagram({view:'dependencies',variant:'network-loss'},VIEWS.dependencies),html=topologyMarkup(d,null);
  assert(html.includes('class="topology-status-legend"'));assert(html.includes('Path lost'));assert(html.includes('is-unavailable'));assert(html.includes('path-state-symbol'));assert(html.includes('×'));
  assert.match(html,/aria-label="Inspect Network path A — Path lost"/);
  const plain=topologyMarkup(systemDiagram({view:'control'},VIEWS.control),null);
  assert(!plain.includes('topology-status-legend'),'Unannotated existing graphs must not acquire invented availability');
});

check('OCC hardware dependencies do not infer service availability or automatic failover',()=>{
  for(const variant of ['normal','display-loss','alternate']){
    const d=systemDiagram({view:'occ-equipment',variant},VIEWS['occ-equipment']);validate(d,'occ-equipment/'+variant);
    assert(d.nodes.some(n=>n.component==='occ-uninterruptible-power'));assert(d.nodes.some(n=>n.component==='occ-application-service'));assert(d.nodes.some(n=>n.component==='operations-event-recording'));
    assert(d.nodes.every(n=>!n.status));assert(d.edges.every(e=>!e.status));
    assert.match(d.rows.find(row=>row[0]==='Deployment')[2],/do not establish redundancy/);
    assert.match(d.rows.find(row=>row[0]==='Availability')[2],/\bInterfaces\b/);
  }
});

console.log(`\n${passed} system-diagram checks passed; ${failures.length} failed.`);
if(failures.length)process.exitCode=1;
