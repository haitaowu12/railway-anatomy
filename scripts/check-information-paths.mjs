// Compare the evidence shown to a learner with the selected condition and pose.
import assert from 'node:assert/strict';
import {CONTROL_DOMAINS,CONTROL_ARCHITECTURES,CONTROL_SCENARIOS,evaluateControlInterface} from '../dist/control-interfaces-data.js';
import {controlInterfaceDiagram} from '../dist/control-interfaces-ui.js';
import {COMMUNICATION_TOPOLOGIES} from '../dist/communications-data.js';
import {platformAnimationFor} from '../dist/station-platform-data.js';
import {platformDetectionPose,platformDoorPose} from '../dist/platform-config.js';
import {CONCEPTS,SOURCES} from '../dist/catalog.js';

let traces=0;
for(const {id:domain} of CONTROL_DOMAINS)for(const {id:architecture} of CONTROL_ARCHITECTURES)
for(const {id:scenario} of CONTROL_SCENARIOS)for(const trace of ['request','indication']){
  const model=evaluateControlInterface({domain,architecture,scenario,trace});
  const rendered=controlInterfaceDiagram(model);
  const lost=scenario==='link-loss';
  const paths=[...rendered.matchAll(/<g class="ci-edge ci-edge-(\w+) is-lost"><path ([^>]+)>/g)];
  assert.equal(paths.length,lost?4:0);
  assert.equal(paths.filter(m=>m[1]==='command').length,lost?2:0);
  for(const edge of paths)assert(!edge[2].includes('marker-end'),'An unavailable path must not have a delivery arrow');
  assert.equal((rendered.match(/Link lost in both directions/g)||[]).length,lost?2:0);
  if(model.mode==='absent')assert(rendered.includes('No common link')&&!rendered.includes('Allowed request'));
  if(scenario==='feedback-missing'&&trace==='indication')assert.match(model.steps[1].text,/unavailable/);
  if(scenario==='local-mode'&&!model.canRequest)assert.doesNotMatch(model.commandState,/Rejected/);
  traces++;
}
const edges=COMMUNICATION_TOPOLOGIES['communications-scada/stale'].edges;
assert.match(edges.find(e=>e.from==='head'&&e.to==='hmi').label,/stale/);
assert.match(edges.find(e=>e.to==='local-control').label,/No delivered/);
for(const variant of ['open-platform','interspace']){
  const state={variant,scenario:'sensor-unavailable',platformEdge:'full-height'};
  const guide=platformAnimationFor(state);
  for(const step of guide.steps){
    const pose=platformDetectionPose({...state,phase:step.at*5});
    assert(!pose.evidence&&!pose.report&&!pose.associatedVideo);
  }
  assert.match(guide.steps.at(-1).label,/unresolved/);
}
for(const platformSensor of ['lidar','radar']){
  const guide=platformAnimationFor({variant:'open-platform',platformSensor});
  assert.match(guide.steps.find(step=>step.at===.4).description,platformSensor==='lidar'?/laser/:/radar/);
}
const unlocked=platformAnimationFor({variant:'platform-doors'}).steps.find(s=>s.label==='Lock released');
const pose=platformDoorPose({phase:unlocked.at*5});
assert(pose.closed&&pose.lock===0&&!pose.lockedReported);
for(const [id,link,ref] of [
  ['emergency-intercom','occ-passenger-communications','OC17'],
  ['platform-intrusion','depot-train-fit','SP02'],
  ['station-pis','platform-screen-door','N-XR-DOOR'],
  ['depot-maintenance-road','platform-intrusion','N-OMC-FIT']
]){
  const item=CONCEPTS.find(c=>c.id===id);
  assert(item.related.includes(link)&&CONCEPTS.some(c=>c.id===link));
  assert(item.sources.includes(ref)&&SOURCES.filter(s=>s.id===ref).length===1);
}
console.log(`PASS ${traces} control traces, stale SCADA, platform pose and sensor captions, four source-backed links`);
