import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {VIEWS,defaultVariant} from '../dist/model.js';
import {animationFor,canAnimate} from '../dist/comparisons.js';
import {LEARNING_WORKSPACES} from '../dist/learning-workspaces.js';
import {VIEW_LEARNING_GUIDES,learningGuideState,processLearningState,learningCoverage} from '../dist/learning-guides.js';
import {createLearningGuide,dispatchLearningAction} from '../dist/learning-guide-ui.js';
import {PROCESS_VIEWS,PEOPLE_ROLES} from '../dist/process-data.js';
import {PROCESS_REDIRECTS,renderProcessPage,renderPeoplePage} from '../dist/process-ui.js';
import {CONTROL_DOMAINS,CONTROL_SCENARIOS,evaluateControlInterface} from '../dist/control-interfaces-data.js';
import {controlInterfacesMarkup,createControlInterfaceExplorer} from '../dist/control-interfaces-ui.js';
import {pointMachineState} from '../dist/point-machine.js';
import {detectionPassage} from '../dist/detection-passage.js';
import {createLearningLabs} from '../dist/labs-ui.js';

const coverage=learningCoverage(),keys=value=>Object.keys(value).sort();
assert.deepEqual(keys(VIEW_LEARNING_GUIDES),keys(VIEWS),'Every shipped scene or redirect must have a learning route');
const routed=new Set(['railway',...LEARNING_WORKSPACES.flatMap(w=>w.groups.flatMap(g=>g.views))]);
assert.deepEqual([...routed].sort(),keys(VIEWS),'New reference models must remain reachable in the main workspace');
for(const guide of coverage.views){
 assert(guide.question.endsWith('?')&&guide.boundary&&guide.inspectLabel,guide.view);
 assert(VIEWS[guide.nextView],`${guide.view} has a missing next topic`);
 assert.notEqual(guide.view,guide.nextView,'Continue must lead somewhere');
 for(const [ids,known]of [[guide.studyIds,coverage.studies],[guide.labIds,coverage.applied],[guide.tourIds,coverage.tours]])for(const id of ids)assert(known.some(s=>s.id===id),`${guide.view}: ${id}`);
 if(guide.reading)assert(coverage.reading.includes(guide.reading),guide.reading);
 if(PROCESS_REDIRECTS[guide.view])assert.equal(guide.process,PROCESS_REDIRECTS[guide.view]);
}
for(const [field,idField]of [['studies','studyIds'],['tours','tourIds']])for(const record of coverage[field])assert(coverage.views.some(v=>v[idField].includes(record.id)),`${record.id} is disconnected from its model`);
for(const lab of coverage.applied.filter(l=>l.kind==='lab'))assert(coverage.views.some(v=>v.labIds.includes(lab.id)),`${lab.id} is disconnected from learning`);
assert.deepEqual(coverage.interfaces.map(d=>d.id),CONTROL_DOMAINS.map(d=>d.id));
assert(coverage.interfaces.every(d=>d.scenarios.length===CONTROL_SCENARIOS.length));
assert.deepEqual(coverage.processes.map(p=>p.id).sort(),keys(PROCESS_VIEWS));
assert.deepEqual(coverage.roles.map(r=>r.id),PEOPLE_ROLES.map(r=>r.id));

// Motion is supplied by the actual app's eligibility/guide, including special
// turnout and platform guides. An absent guide never creates a pretend Play.
for(const [view,config]of Object.entries(VIEWS))for(const variant of config.variants||[{id:defaultVariant(view)}]){
 const animation=animationFor(config,variant.id,variant.component||config.component),args={view,variant:variant.id,component:variant.component||config.component,animation,canAnimate:canAnimate(config,variant.id,variant.component||config.component)};
 const staticState=learningGuideState({...args,canAnimate:false,phase:1});
 assert.equal(staticState.play,null);assert.equal(staticState.step,null);assert.equal(staticState.stageIndex,null);
 assert(!/^\d+ \/ /.test(staticState.observationLabel));
 for(const phase of [0,.2,.51,.85,1,...(animation?.steps||[]).map(s=>s.at)]){
  const state=learningGuideState({...args,phase});assert(state.observation,`${view}/${variant.id}: empty observation`);
  if(state.motion){
   const index=animation.steps.reduce((at,s,i)=>s.at<=phase+1e-7?i:at,0);
   assert.equal(state.stageIndex,index);assert(state.observation.startsWith(animation.steps[index].description));
   assert(phase===1?state.step.phase===0:state.step.phase>phase,`${view}/${variant.id}@${phase}: Step cannot stall on the final named stage`);
   assert.equal(learningGuideState({...args,phase,reducedMotion:true}).play.disabled,true);
   assert.deepEqual(learningGuideState({...args,phase,reducedMotion:true}).step,state.step,'Reduced motion must retain static steps');
  }
 }
 const available=[variant.id],restricted=learningGuideState({...args,availableVariants:available});
 assert(restricted.compare?.kind!=='variant','A hidden/unsupported variant became a comparison action');
}

for(const variant of ['proved','unproved','detector-missing'])for(const phase of [0,.45,.72,.9,1]){
 const animation=animationFor(VIEWS['switch-drive'],variant,'track-point-machine');
 const observed=learningGuideState({view:'switch-drive',variant,phase,animation,canAnimate:true});
 assert(observed.observation.includes(`Current indication: ${pointMachineState(phase,variant).indication}.`));
}
for(const variant of ['axle-counter','axle-counter-stopped'])for(const phase of [0,.18,.5,.86,1]){
 const animation=animationFor(VIEWS['train-detection'],variant,'train-detection'),model=detectionPassage(phase*5,variant==='axle-counter-stopped');
 const observed=learningGuideState({view:'train-detection',variant,phase,animation,canAnimate:true});
 assert(observed.observation.includes(`Entered ${model.entered}; exited ${model.exited}; remaining ${model.remaining}.`));
}
for(const [component,word]of [['compressor','piston'],['hvac','air'],['parking-brake','parking'],['doors','closure'],['traction-gearbox','gears']]){
 const state=learningGuideState({view:'services',component,canAnimate:false});
 assert(state.question.includes(word),component);assert.equal(state.inspect.component,component);
}
assert.match(learningGuideState({view:'communications-security',variant:'access'}).question,/bolt position, door contact/);

// Process controls follow actual edges. In particular the incident branches
// and protection boundaries must never become one invented serial workflow.
for(const process of Object.values(PROCESS_VIEWS))for(const step of process.steps){
 const route=processLearningState(process.id,step.id);
 assert.equal(route.question,step.check);
 assert.deepEqual(route.links.map(l=>l.to),process.edges.filter(e=>e.from===step.id).map(e=>e.to));
 const host={innerHTML:''};renderProcessPage(host,{processId:process.id,processStep:step.id},{sourceChips:()=>'',parts:new Map()});
 for(const edge of route.links)assert(host.innerHTML.includes(`data-process-step="${edge.to}" data-process-kind="${edge.kind}"`));
 assert(host.innerHTML.includes('Inspect a connected process stage'));
}
assert.deepEqual(processLearningState('incident-coordination','context').links.filter(e=>e.kind==='parallel').map(e=>e.to),['operational','passengers','technical']);
for(const role of PEOPLE_ROLES){const host={innerHTML:''};renderPeoplePage(host,{roleId:role.id},{sourceChips:()=>'',parts:new Map()});for(const p of coverage.roles.find(r=>r.id===role.id).processes)assert(host.innerHTML.includes(`data-process="${p}"`));}

// Actual guide controller: playback updates only text, preserving the active
// button; context changes replace the question and current observation.
class Node{
 constructor(dataset={}){this.dataset=dataset;this.attributes={};this.listeners={};this.hidden=false;}
 setAttribute(k,v){this.attributes[k]=v;}
 addEventListener(k,v){this.listeners[k]=v;}
 closest(){return this;}
 focus(){this.focused=true;}
}
class Host extends Node{
 constructor(){super();this.nodes=new Map();this.writes=0;}
 set innerHTML(value){this.markup=value;this.writes++;this.nodes=new Map();}
 get innerHTML(){return this.markup;}
 querySelector(selector){if(!this.nodes.has(selector))this.nodes.set(selector,new Node());return this.nodes.get(selector);}
 contains(){return true;}
 click(dataset){this.listeners.click({target:new Node(dataset),stopPropagation(){}});}
}
const host=new Host(),calls=[];
const controller=createLearningGuide(host,Object.fromEntries(['play','seek','inspect','variant','technology','experiment','study','lab','paths','tour','reading','next'].map(k=>[k,a=>calls.push(a)])));
const animation=animationFor(VIEWS['switch-drive'],'proved','track-point-machine');
let current={view:'switch-drive',variant:'proved',component:'track-point-machine',phase:0,canAnimate:true,animation,availableVariants:['proved','unproved','detector-missing']};
controller.update(current);const writes=host.writes,play=host.querySelector('[data-learning-action="play"]');
controller.update({...current,phase:.45,playing:true});assert.equal(host.writes,writes);assert.equal(host.querySelector('[data-learning-action="play"]'),play);assert(host.querySelector('[data-learning-observation]').textContent.includes('Current indication: Neither.'));
host.click({learningAction:'seek'});assert.equal(calls.at(-1).phase,.72);
controller.update({...current,phase:1});assert(host.querySelector('[data-learning-observation]').textContent.includes('Current indication: B.'));
controller.update({...current,phase:1,variant:'detector-missing'});assert(host.querySelector('[data-learning-observation]').textContent.includes('Current indication: Neither.'));
controller.update({...current,phase:0,reducedMotion:true});const count=calls.length;host.click({learningAction:'play'});assert.equal(calls.length,count);host.click({learningAction:'seek'});assert.equal(calls.at(-1).phase,.15);
controller.update({view:'substation-building',variant:'exterior',canAnimate:false});assert(host.querySelector('[data-learning-action="play"]').hidden);assert(host.querySelector('[data-learning-observation]').textContent.includes('Raised base rails'));assert(!host.innerHTML.includes('Current indication'));
host.click({learningAction:'variant'});assert.equal(calls.at(-1).variant,'gallery');
controller.update({view:'station-networks',variant:'power',active:false});assert(host.hidden);
assert.equal(dispatchLearningAction({kind:'seek',phase:2},{seek(){throw Error('invalid phase dispatched');}}),false);
const labHost=new Host(),labs=createLearningLabs(labHost,{locate(){}});
labs.render({state:{view:'communications-telephony',domain:'communications',workspace:'information'},sourceChips:()=>''});
assert.equal(labHost.querySelector('#learning-lab').value,'radio-moving-timeline');
assert.equal(labs.choose('announcement-acoustics'),true);assert.equal(labHost.querySelector('#learning-lab').value,'announcement-acoustics');
assert(labHost.querySelector('#learning-lab').focused,'Direct entry must focus the chosen case');
assert.equal(labs.choose('electrical-sections'),false,'A direct entry cannot silently select an unrelated workspace case');

// The Interfaces comparison exercises its existing controller, not merely a
// data count. It must reset the trace and derive the new result immediately.
const interfaceHost=new Host();interfaceHost.querySelectorAll=()=>[];interfaceHost.scrollIntoView=()=>{};interfaceHost.removeEventListener=()=>{};
let emitted;const interfaces=createControlInterfaceExplorer(interfaceHost,{initialState:{domain:'telecom',architecture:'integrated',scenario:'normal',trace:'request',step:4},onStateChange:s=>{emitted=s;}});
for(const scenario of ['link-loss','local-mode','feedback-missing','normal']){interfaceHost.click({ciAction:'compare'});assert.equal(emitted.scenario,scenario);assert.equal(emitted.step,0);assert(interfaceHost.innerHTML.includes(evaluateControlInterface(emitted).active.text.replaceAll('&','&amp;')));}
interfaces.destroy();
const nativeSetTimeout=globalThis.setTimeout,nativeClearTimeout=globalThis.clearTimeout;
try{
 const pending=[];globalThis.setTimeout=fn=>{pending.push(fn);return pending.length;};globalThis.clearTimeout=()=>{};
 const document={activeElement:null},focusHost=new Host();focusHost.ownerDocument=document;focusHost.querySelectorAll=()=>[];focusHost.removeEventListener=()=>{};
 focusHost.contains=node=>node?.ownerDocument===document;
 focusHost.querySelector=function(selector){if(!this.nodes.has(selector)){const match=selector.match(/data-ci-action="([^"]+)"/),node=new Node(match?{ciAction:match[1]}:{});node.ownerDocument=document;node.focus=()=>{document.activeElement=node;};this.nodes.set(selector,node);}return this.nodes.get(selector);};
 const player=createControlInterfaceExplorer(focusHost,{initialState:{domain:'telecom',step:0}});
 focusHost.querySelector('[data-ci-action="play"]').focus();
 focusHost.listeners.click({target:focusHost.querySelector('[data-ci-action="play"]'),stopPropagation(){}});
 assert.equal(document.activeElement.dataset.ciAction,'play');pending.shift()();
 assert.equal(player.getState().step,1);assert.equal(document.activeElement,focusHost.querySelector('[data-ci-action="play"]'),'Playback must retain the focused logical control');
 const outside=new Node();document.activeElement=outside;while(pending.length)pending.shift()();
 assert.equal(player.getState().step,4);assert.equal(document.activeElement,outside,'Finishing a trace must not steal focus from outside');player.destroy();
}finally{globalThis.setTimeout=nativeSetTimeout;globalThis.clearTimeout=nativeClearTimeout;}
for(const domain of CONTROL_DOMAINS)for(const scenario of CONTROL_SCENARIOS){const markup=controlInterfacesMarkup({domain:domain.id,scenario:scenario.id});assert.equal((markup.match(/data-ci-action="play"/g)||[]).length,1);assert(markup.includes('data-ci-action="compare"'));}

const app=await readFile(new URL('../dist/app.js',import.meta.url),'utf8');
assert.match(app,/function updateMotionGuide\(\)[\s\S]*?renderLearningGuide\(fraction\)/,'Playback must refresh the current observation');
assert.match(app,/animation:guideForState\(\),canAnimate:Boolean\(viewer\)&&canAnimateState\(\)/,'Use actual app eligibility, including information-only and special journeys');
assert.match(app,/depthPanel\?\.openLab\(lab.id\)/,'A direct lab route must select the requested lab');
assert.match(await readFile(new URL('../dist/index.html',import.meta.url),'utf8'),/<details id="point-prediction-extra"[^>]*hidden>/,'Optional point prediction must not compete with the main guide');
console.log(`PASS broad learning: ${coverage.views.length} views, ${coverage.tours.length} tours, ${coverage.studies.length} anatomy studies, ${coverage.applied.length} applied studies, ${coverage.interfaces.length} interface functions, ${coverage.processes.length} process maps and ${coverage.roles.length} roles; shared observations, bounded actions, static steps, control persistence and graph-based continuation`);
