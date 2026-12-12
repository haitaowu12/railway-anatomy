import {lessonReadings} from './lesson-readings.js';
import {studyPanel} from './study-panel.js';
import {studySearch} from './study-data.js';
import {lessonVisual} from './lesson-visuals.js';
import {updateStudyFigure,renderYardPlan,selectRoad} from './journey-figures.js';
import {accessNote} from './source-access.js';
import {tripAt,readTrip,stepConfiguration} from './journeys.js';
import {renderTrip,tripCards} from './journey-ui.js';
import {fieldNotes,additionalSources} from './field-notes.js';
import {visibleCases,comparisonFor,createComparison} from './variant-guide.js';
import {detectionPassage} from './detection-passage.js';
import {representationFor} from './representation-guidance.js';
import {pointMachineState,pointIndicationDiagram} from './point-machine.js';
import {createPointPrediction} from './point-learning.js';
import {createLearningGuide} from './learning-guide-ui.js';
import {APPLIED_LEARNING_LABS} from './learning-guides.js';
import {turnoutGuide,turnoutState} from './turnout-journey.js';
import {systemDiagram,DIAGRAM_VIEWS} from './system-diagrams.js';
import {createControlInterfaceExplorer} from './control-interfaces-ui.js';
import {CONTROL_DOMAINS,CONTROL_INTERFACE_CONCEPTS,getInterfaceContext,normalizeControlState} from './control-interfaces-data.js';
import {facilityForView} from './facility-directory.js';
import {buildNavigationIndex,createNavigationSearch} from './navigation-search.js';
import {SHORT_LABELS as shortLabels} from './labels.js';
import {DEFAULT_TECHNOLOGY,PROPULSION_CHOICES,CONTROL_CHOICES,normalizeTechnology,technologyFromUrl,technologyForView,technologyForComponent,controlRoute,technologyNote,technologyFlow} from './technology.js';
import {NAVIGATION_GROUPS,VIEW_GROUPS,VIEW_PARENTS,domainForView,viewTrail,routeState,PROPULSION_EFFECTS,CONTROL_EFFECTS} from './navigation.js';
import {NETWORK_DESTINATIONS,NETWORK_EXPLORER_LABELS} from './network-data.js';
import {technologyControlsFor,comparisonLabel,animationFor,canAnimate} from './comparisons.js';
import {phaseFraction,motionStep,placeModelPins} from './interaction-state.js';
import {PLATFORM_EDGES,PLATFORM_SENSORS,normalizePlatformState,platformForComponent,platformVariantAvailable} from './platform-config.js';
import {OCC_EQUIPMENT_BY_VIEW,OCC_INFORMATION_BY_VIEW} from './occ-data.js';
import {platformAnimationFor} from './station-platform-data.js';
import {electricalStudy,electricalMarkup,updateElectricalDiagram} from './electrical-explainers.js';
import {DEFAULT_ELECTRIFICATION,ELECTRIFICATION_CHOICES,normalizeElectrification,electrificationForComponent,electrificationProfile,electrificationNote,electrificationFlow} from './electrification.js';
import {PROCESS_VIEWS,PEOPLE_ROLES,TRAIN_CONTROL_TAXONOMY} from './process-data.js';
import {PROCESS_REDIRECTS,PROCESS_COMPONENTS,processFor,processStepFor,renderProcessPage,renderPeoplePage} from './process-ui.js';
import {topologyMarkup,topologyPresentation} from './topology-ui.js';
import {ABOUT_HTML} from './project-about.js';
import {READING_GUIDES,readingPicksFor,readingPicksMarkup,relatedReadings} from './reading-guides.js';
import {SOURCES,CONCEPTS,ARCHITECTURES} from './catalog.js';
import {TOURS,LESSON_GROUPS} from './tours.js';
import {LEARNING_WORKSPACES,workspaceRoute,workspaceFor,applyAnatomyQuery,writeAnatomyQuery} from './learning-workspaces.js';
import {createDepthPanel,workspaceNavigation,workspaceOrientation,ANATOMY_STUDIES} from './depth-ui.js';
import {DOMAINS,VIEWS,relatedFor,MODES,EXPERIMENTS,targetFor,domainFor,viewFor,applyExperiment,describeFlow,wheelEstimate,variantFor,defaultVariant,cutawayFor,PART_CONTEXTS} from './model.js';

const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const safe=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const parts=new Map(CONCEPTS.map(c=>[c.id,c]));
const sources=new Map(SOURCES.map(s=>[s.id,s]));
const domainIcons={network:'map-trifold',station:'buildings',vehicle:'train',depot:'wrench',operations:'monitor',track:'path',power:'lightning',control:'traffic-signal',communications:'broadcast'};
const domainIcon=id=>`<img class="domain-icon" src="./assets/icons/${domainIcons[id]}.svg" width="22" height="22" alt="">`;
let savedTechnology={};try{savedTechnology=JSON.parse(localStorage.getItem('railway-anatomy-technology-v1')||'{}');}catch{}
let state={technology:technologyFromUrl(location.search,savedTechnology),electrification:normalizeElectrification(new URLSearchParams(location.search).get('electrification')),platformEdge:'open',platformSensor:'lidar',presentation:'equipment',processId:'configuration-change',processStep:'',roleId:'traffic-coordinator',page:'explore',domain:'network',view:'railway',component:'network-overview',mode:'coasting',scenario:'nominal',variant:'movement',sink:'train',cutaway:true,exploded:0,explodeScope:'all',playing:false,loop:false,labels:true,labelMode:'nearby',lesson:0};
let historyMode='replace',returnContext=null,lastReadUrl='',allComponents=false,configurationEffect='',lastDetailKey='';
let viewer=null, rendererStatus='', loadingViewer=false, labelFrame=0,lastLabelTime=0,lastExplorationContext='';
let lessonAnswers={}, lessonAttempts={}, quizSelections={};
let depthPanel=null,depthFrame=0,interfaceExplorer=null;
const pointPrediction=createPointPrediction($('#point-prediction'),{
  onObserve(){seekSequence(1);updatePointState(1);},
  onRestart(){seekSequence(0);updatePointState(0);},
});
const learningGuide=createLearningGuide($('#learning-guide'),{
  play(){if(!reducedMotion.matches)$('#play').click();},
  seek:action=>seekSequence(action.phase),
  inspect(action){if(state.view==='railway'){if(NETWORK_DESTINATIONS[state.component]){historyMode='push';openDestination(state.component);}else $('#jump-parts').click();return;}historyMode='push';selectComponent(action.component);if(!isConnections()){const capability=viewer?.getExplorationCapabilities?.(targetFor(state.component));if(capability?.canExplodeSelected)viewer?.inspectAssembly?.(targetFor(state.component));else if(viewer?.getViewCapabilities?.().cutaway!==false)viewer?.setCutaway(true);state.cutaway=viewer?.getCutaway?.()||false;viewer?.frameSelection?.(targetFor(state.component));state.playing=false;viewer?.setPlaying(false);syncControls();refreshDepthState();}else $('#connections-view').scrollIntoView({block:'nearest'});},
  variant(action){$(`#scenario-buttons [data-variant="${action.variant}"]`)?.click();},
  technology(action){const control=$('#propulsion-choice');control.value=action.propulsion;control.dispatchEvent(new Event('change',{bubbles:true}));},
  experiment(action){state=applyExperiment(state,action.id);render();},
  study:action=>openDepthStudy(ANATOMY_STUDIES.find(s=>s.id===action.id)),
  lab:action=>openLearningLab(APPLIED_LEARNING_LABS.find(l=>l.id===action.id)),
  paths(){if(isConnections()){state.presentation='equipment';render();}renderDepth();depthPanel?.setTab('paths');$('#anatomy-panel').scrollIntoView({block:'start',behavior:'instant'});},
  tour(action){const i=TOURS.findIndex(t=>t.id===action.id);if(i>=0){state.lesson=i;applyLesson();}},
  reading:action=>openReference(action.id,true),
  next(action){const origin=routeState(state);setView(action.id);returnContext=origin;render();},
});
const interfaceConceptIds=new Set(CONTROL_INTERFACE_CONCEPTS.map(c=>c.id));
const hasInterfaceContext=id=>Boolean(getInterfaceContext(id,state.view,state.variant).domain);
// Answers to earlier questions remain untouched. Never score them against a revised question.
const progressKey='railway-anatomy-learning-v11';
const forecast=new Map();
const forecastOpen=new Set();
document.addEventListener('input',e=>{
  if(e.target.matches('[data-forecast]'))forecast.set(e.target.dataset.forecast,e.target.value);
});
document.addEventListener('toggle',e=>{
  if(e.target.matches?.('[data-prediction]')){
    const id=e.target.dataset.prediction;
    if(e.target.open)forecastOpen.add(id);else forecastOpen.delete(id);
  }
},true);
try{const saved=JSON.parse(localStorage.getItem(progressKey)||'{}');for(const t of TOURS){if(saved.completed?.[t.id]===true)lessonAnswers[t.id]=true;if(Number.isInteger(saved.choices?.[t.id])&&saved.choices[t.id]>=0&&saved.choices[t.id]<t.choices.length)quizSelections[t.id]=saved.choices[t.id];if(Number.isFinite(saved.attempts?.[t.id]))lessonAttempts[t.id]=Math.max(0,saved.attempts[t.id]);}}catch{}
function saveProgress(){try{localStorage.setItem(progressKey,JSON.stringify({completed:lessonAnswers,choices:quizSelections,attempts:lessonAttempts}));}catch{}}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const illustratedOnly=new URLSearchParams(location.search).get('viewStyle')==='illustrated';
const labelElements=new Map();
let labelLayoutKey='',lastSequenceKey='',lastTopologyStep='';
const isProcessPage=()=>state.page==='processes'||state.page==='people'||state.page==='learn'&&Boolean(processFor(state.view,state.component,state.variant));
const currentTopology=()=>(isPointJourney()||state.variant==='detector-missing')&&state.view==='interlocking'?pointIndicationDiagram(state.variant):VIEWS[state.view]?.variants?.find(v=>v.id===state.variant)?.topology||systemDiagram(state,VIEWS[state.view])||null;
const isConnections=()=>state.presentation==='connections'&&Boolean(currentTopology()||electricalStudy(state.view));
const guideForState=()=>isTurnoutJourney()?turnoutGuide(state.variant,state.turnoutDetail):state.view==='platform-interface'?platformAnimationFor(state):animationFor(VIEWS[state.view],state.variant,state.component);
const doorClosureComparison=()=>state.scenario==='door-open'&&['vehicle','services'].includes(state.view)&&guideForState()===VIEWS[state.view]?.componentAnimations?.doors;
const equipmentInformationOnly=()=>!isConnections()&&(representationFor(state.view,state.variant).motionKind==='information'||state.view==='depot-testing'&&state.variant==='stationary');
const canAnimateState=()=>state.page!=='learn-index'&&state.page!=='reference'&&!isInterfacePage()&&!isProcessPage()&&!doorClosureComparison()&&!equipmentInformationOnly()&&!(isConnections()&&(state.view==='communications-network'||systemDiagram(state,VIEWS[state.view])))&&canAnimate(VIEWS[state.view],state.variant,state.component);
let motionRate=1;
const playbackDuration=()=>(guideForState()?.duration||12)/motionRate;
const preferredPresentation=(view,variant)=>VIEWS[view]?.variants?.find(v=>v.id===variant)?.defaultPresentation||VIEWS[view]?.defaultPresentation||(['connections','journey','dependencies','evidence'].includes(representationFor(view,variant).kind)&&!PROCESS_REDIRECTS[view]?'connections':'equipment');
function syncPlatform({fromComponent=false,legacy=false}={}){
  if(state.view!=='platform-interface')return;
  const input={...state,platformEdge:legacy?new URLSearchParams(location.search).get('platformEdge'):state.platformEdge};
  const next=fromComponent?platformForComponent(state.component,input):normalizePlatformState(input);
  Object.assign(state,{platformEdge:next.platformEdge,platformSensor:next.platformSensor,variant:next.variant});
  if(next.notice)configurationEffect=next.notice;
}
function equipmentInView(id){const allowed=OCC_EQUIPMENT_BY_VIEW[state.view];return !allowed||allowed.includes(id);}
const flowFor=()=>{
  const base=electrificationFlow(state,technologyFlow(state,describeFlow(state)));
  if(state.view==='platform-interface'&&state.variant==='platform-doors'&&state.platformEdge==='open')return {...base,title:'Train doors at an open boarding edge',nodes:['Train-door request','Platform-facing leaves','Boarding opening','Leaves close'],description:'The contextual train shows one-sided leaf movement beside an open edge. No platform-door drive, lock or returned platform locking indication is fitted. Train locking and departure logic are outside this mechanism.',sources:['P09']};
  if(isConnections()&&electricalStudy(state.view))return {...base,title:electricalStudy(state.view).title,nodes:state.view==='power-transformer'?['Primary voltage','Changing shared flux','Secondary voltage']:['Three AC phases','Highest / lowest pair','Conducting diodes','DC output with ripple'],description:state.view==='power-transformer'?'The electrically separate winding circuits link the same changing magnetic flux. Compare the waveforms, then switch to Equipment to inspect the core and windings.':'The highlighted diode pair connects the highest instantaneous phase to the positive bus and the lowest to the return. The resulting voltage remains positive and contains six pulses per input cycle.',sources:electricalStudy(state.view).sources};
  return base;
};
const modelNote=()=>electrificationNote(state)||technologyNote(state,VIEWS[state.view].note);


function sourceChips(ids,withTitles=false){return `<div class="source-chips">${[...new Set(ids)].filter(id=>sources.has(id)).map(id=>`<button data-source="${id}" title="${safe(sources.get(id).title)}">${safe(withTitles?sources.get(id).title:sources.get(id).publisher)} ↗</button>`).join('')}</div>`;}
function announce(text){$('#announce').textContent=text;}
function focusVisible(selector){const node=$$(selector).find(el=>!el.closest('[hidden]')&&el.getClientRects().length);if(node){node.focus({preventScroll:true});return;}const heading=$$('h1').find(el=>!el.closest('[hidden]')&&el.getClientRects().length);if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});}}
function rememberCurrentEntry(){history.replaceState({railway:routeState(state),returnContext},'',location.href);}
function writeHash(){
  const value=state.page==='interfaces'?`interfaces/${state.controlInterface?.domain||'telecom'}/${state.controlInterface?.architecture||'summaries'}`:state.page==='people'?`people/${state.roleId||'traffic-coordinator'}`:state.page==='processes'?`processes/${state.processId}/${state.processStep||''}`:state.page==='reference'?(state.referenceId?`reference/${state.referenceKind}/${state.referenceId}`:'reference'):state.page==='learn-index'?'learn':state.page==='learn'?`learn/${TOURS[state.lesson].id}`:`explore/${state.domain}/${state.view}/${state.component}${state.variant!=='default'?'/'+state.variant:''}`;
  const url=new URL(location.href);url.searchParams.set('propulsion',state.technology.propulsion);url.searchParams.set('control',state.technology.control);if(state.electrification&&state.electrification!==DEFAULT_ELECTRIFICATION)url.searchParams.set('electrification',state.electrification);else url.searchParams.delete('electrification');
  if(state.presentation!==preferredPresentation(state.view,state.variant))url.searchParams.set('presentation',state.presentation);else url.searchParams.delete('presentation');
  for(const key of ['platformEdge','platformSensor']){if(state.view==='platform-interface'||state[key]!==({platformEdge:'open',platformSensor:'lidar'})[key])url.searchParams.set(key,state[key]);else url.searchParams.delete(key);}
  url.hash=value;writeAnatomyQuery(url,state,cutawayFor(state.view));
  for(const key of ['pointChapter','pointCase','pointPhase'])url.searchParams.delete(key);
  if(isPointJourney()){
    if(state.view==='interlocking')url.searchParams.set('pointChapter','interlocking');
    if(state.variant!=='proved')url.searchParams.set('pointCase',state.variant);
    if(state.pointPhase>0)url.searchParams.set('pointPhase',String(Math.round(state.pointPhase*100)/100));
  }
  for(const key of ['turnoutRoute','turnoutPhase','turnoutDetail'])url.searchParams.delete(key);
  if(isTurnoutJourney()){
    if(state.variant==='diverging')url.searchParams.set('turnoutRoute','diverging');
    if(state.turnoutDetail)url.searchParams.set('turnoutDetail','crossing');
    if(state.turnoutPhase>0)url.searchParams.set('turnoutPhase',String(state.turnoutPhase));
  }
  for(const key of ['ciDomain','ciArchitecture','ciScenario','ciTrace','ciStep','ciLinks'])url.searchParams.delete(key);
  if(isInterfacePage()){
    const ci=normalizeControlState(state.controlInterface);
    if(isInterfaceTour()){url.searchParams.set('ciDomain',ci.domain);url.searchParams.set('ciArchitecture',ci.architecture);}
    if(ci.scenario!=='normal')url.searchParams.set('ciScenario',ci.scenario);
    if(ci.trace!=='indication')url.searchParams.set('ciTrace',ci.trace);
    if(ci.step)url.searchParams.set('ciStep',String(ci.step));
    if(Object.keys(ci.connections).length)url.searchParams.set('ciLinks',Object.entries(ci.connections).sort(([a],[b])=>a.localeCompare(b)).map(([id,mode])=>id+':'+mode).join(','));
    for(const key of ['instance','trace','study','workspace','inspect','instances','exposure','presentation'])url.searchParams.delete(key);
  }
  for(const key of [...url.searchParams.keys()])if(key.startsWith('occ'))url.searchParams.delete(key);
  for(const [key,value,initial] of [['mode',state.mode,['power','vehicle'].includes(state.domain)?'motoring':'coasting'],['scenario',state.scenario,'nominal'],['sink',state.sink,'train']]){
    if(value!==initial)url.searchParams.set(key,value);else url.searchParams.delete(key);
  }
  if(readTrip(state,state.trip))url.searchParams.set('trip',state.trip);else url.searchParams.delete('trip');
  const next=url.pathname+url.search+url.hash,current=location.pathname+location.search+location.hash;
  if(next!==current||historyMode==='replace')history[historyMode==='push'&&next!==current?'pushState':'replaceState']({railway:routeState(state),returnContext},'',next);
  historyMode='replace';lastReadUrl=location.href;
  try{localStorage.setItem('railway-anatomy-technology-v1',JSON.stringify(state.technology));}catch{}
}
function isTurnoutJourney(){return state.page==='learn'&&TOURS[state.lesson]?.id==='turnout-wheels'&&state.view==='turnout';}
function isPhysicalJourney(){return isPointJourney()||isTurnoutJourney();}
function isPointJourney(){return state.page==='learn'&&TOURS[state.lesson]?.id==='point-proof'&&['switch-drive','interlocking'].includes(state.view);}
function readHash(){
  const [page,a,b,c,v]=location.hash.slice(1).split('/');
  state.technology=technologyFromUrl(location.search,savedTechnology);
  state.electrification=normalizeElectrification(new URLSearchParams(location.search).get('electrification'));
  const query=new URLSearchParams(location.search);
  state.platformSensor=query.get('platformSensor')||'lidar';state.platformEdge=query.get('platformEdge')||'open';
  if(page==='occ'){
    state.page='explore';state.domain='operations';state.view='operations-centre';state.variant='service';state.component='operations-centre';state.cutaway=false;state.exploded=0;
  }else if(page==='interfaces'){
    state.page='interfaces';
    const connections=Object.fromEntries((query.get('ciLinks')||'').split(',').filter(x=>x.includes(':')).map(x=>x.split(':')));
    state.controlInterface=normalizeControlState({domain:a,architecture:b,scenario:query.get('ciScenario'),trace:query.get('ciTrace'),step:query.get('ciStep'),connections});
  }else if(page==='people'){state.page='people';state.roleId=PEOPLE_ROLES.some(r=>r.id===a)?a:PEOPLE_ROLES[0].id;}
  else if(page==='processes'){state.page='processes';state.processId=PROCESS_VIEWS[a]?a:'configuration-change';state.processStep=PROCESS_VIEWS[state.processId].steps.some(s=>s.id===b)?b:PROCESS_VIEWS[state.processId].steps[0].id;}
  else if(page==='reference'){
    state.page='reference';state.referenceKind=a==='guide'?'guide':'component';
    state.referenceId=(a==='component'&&parts.has(b)||a==='guide'&&READING_GUIDES.some(g=>g.id===b))?b:null;
  }
  else if(page==='learn'&&!a){state.page='learn-index';}
  else if(page==='learn'){
    state.page='learn';state.lesson=TOURS.findIndex(t=>t.id===a);if(state.lesson<0){state.page='learn-index';state.lesson=0;return;}applyLesson(false);
    if(a==='point-proof'){
      const interlocking=query.get('pointChapter')==='interlocking',phase=Number(query.get('pointPhase'));
      state.view=interlocking?'interlocking':'switch-drive';state.domain=interlocking?'control':'track';
      state.component=interlocking?'interlocking':'track-point-machine';state.variant=['unproved','detector-missing'].includes(query.get('pointCase'))?query.get('pointCase'):'proved';
      state.pointPhase=interlocking?1:Number.isFinite(phase)?Math.max(0,Math.min(1,phase)):0;
    }
    if(a==='turnout-wheels'){
      state.variant=query.get('turnoutRoute')==='diverging'?'diverging':'straight';
      state.turnoutDetail=query.get('turnoutDetail')==='crossing';
      state.turnoutPhase=Math.max(0,Math.min(1,Number(query.get('turnoutPhase'))||0));
    }
    if(isInterfaceTour()){
      const connections=Object.fromEntries((query.get('ciLinks')||'').split(',').filter(x=>x.includes(':')).map(x=>x.split(':')));
      state.controlInterface=normalizeControlState({domain:query.get('ciDomain')||state.controlInterface.domain,architecture:query.get('ciArchitecture')||state.controlInterface.architecture,scenario:query.get('ciScenario'),trace:query.get('ciTrace'),step:query.get('ciStep'),connections});
    }
  }else{
    state.page='explore';
    const domain=DOMAINS.find(d=>d.id===a)||DOMAINS.find(d=>d.id==='network');
    Object.assign(state,{domain:domain.id,view:domain.view,component:domain.component});
    if(b==='communications-overview'){state.view='communications-network';state.component='network-switch';}
    else if(b==='occ-supervision'){state.view='operations-centre';state.component='operations-centre';}
    else if(VIEWS[b])state.view=b;if(state.view==='electrification'&&['dc','ac'].includes(v))state.electrification=normalizeElectrification(v);
    state.domain=domainForView(state.view,DOMAINS,domain.id)?.id||domain.id;
    if(!['communications-overview','occ-supervision'].includes(b)&&parts.has(c))state.component=c;else state.component=VIEWS[state.view].component;
    state.variant=VIEWS[state.view].variants?.some(x=>x.id===v)?v:variantFor(state.component,state.view);
    if(state.variant!=='default'&&!VIEWS[state.view].variants?.some(x=>x.id===state.variant))state.variant=defaultVariant(state.view);
    state.cutaway=cutawayFor(state.view);state.exploded=0;state.explodeScope='all';
    const q=new URLSearchParams(location.search);
    state.mode=MODES.some(x=>x.id===q.get('mode'))?q.get('mode'):['power','vehicle'].includes(state.domain)?'motoring':'coasting';
    state.scenario=['nominal','radio-loss','door-open','wheel-slip','regen-limited'].includes(q.get('scenario'))?q.get('scenario'):'nominal';
    state.sink=q.get('sink')==='resistor'?'resistor':'train';
  }
  state.technology=technologyForView(technologyForComponent(state.technology,state.component),state.view,state.variant);
  if(!state.view?.startsWith('power-'))state.electrification=electrificationForComponent(state.electrification,state.component);
  const redirected=processFor(state.view,state.component,state.variant);
  if(state.page==='explore'&&state.view==='station-networks'){state.page='interfaces';state.controlInterface=normalizeControlState(getInterfaceContext(state.component,state.view,state.variant));}
  if(state.page==='explore'&&redirected){state.page='processes';state.processId=redirected;state.processStep=processStepFor(state.view,state.variant,state.component)||PROCESS_VIEWS[redirected].steps[0].id;}
  configurationEffect='';allComponents=false;state.playing=false;state.loop=false;
  syncPlatform({legacy:true});
  state.presentation=['connections','equipment'].includes(query.get('presentation'))?query.get('presentation'):preferredPresentation(state.view,state.variant);
  if(!representationFor(state.view,state.variant).equipmentContext)state.presentation='connections';
  applyAnatomyQuery(state,query);
  state.trip=readTrip(state,query.get('trip'));
}

function isInterfaceTour(){return state.page==='learn'&&state.view==='station-networks';}
function isInterfacePage(){return state.page==='interfaces'||isInterfaceTour();}
function routeLabel(route){if(route?.page==='learn-index')return 'Learn';if(route?.page==='learn')return TOURS[route.lesson]?.label||'Guided tour';return route?.page==='interfaces'?'Control interfaces':route?.page==='processes'?PROCESS_VIEWS[route.processId]?.title||'processes':route?.page==='people'?'People and responsibilities':route?.page==='reference'?'Field guide':VIEWS[route?.view]?.label||'previous context';}
function learningViewSequence(){
  const workspace=workspaceFor(state.view,state.domain,state.workspace);
  return [...new Set([...(workspace?workspace.groups.flatMap(g=>g.views):activeDomain().views),state.view])].filter(id=>VIEWS[id]&&!PROCESS_REDIRECTS[id]&&id!=='station-networks');
}
function renderRepresentationSummary(){
  if(state.view==='switch-drive'&&state.page==='explore'){$('#representation-summary').innerHTML='<button class="point-start" data-point-start>Follow a point machine, from movement to indication →</button>';return;}
  if((state.view==='turnout'&&state.variant!=='crossover'||state.view==='crossing'&&state.variant==='frog')&&state.page==='explore'){
    const legend=state.view==='crossing'?'<div class="crossing-legend" aria-label="Contact legend"><span class="crossing-tread">Tread support</span><span class="crossing-guide">Flange-back guidance</span></div>':'';
    $('#representation-summary').innerHTML=legend+'<button class="point-start" data-turnout-start>Follow wheels through the turnout and crossing →</button>';return;
  }
  if(state.view==='crossing'&&state.variant==='diamond'){$('#representation-summary').innerHTML='<p><strong>Diamond layout.</strong> Two tracks continue through the intersection. Amber marks the two outer common crossings; teal marks the two inner obtuse crossings. Select Crossing + check rail to inspect wheel support and guidance at a common crossing.</p>';return;}
  const rep=representationFor(state.view,state.variant),guide=guideForState();
  const mechanical=canAnimateState()&&!isConnections();
  let title=isConnections()?rep.label:'Equipment anatomy';
  let message=isConnections()?'Select an endpoint for its explanation. Compare the cases to see which relationship or evidence changes.':mechanical?`Use Play or the steps below to examine ${guide?.label||'the mechanism'}.`:'This view locates physical equipment. Use sections, individual parts and interface links where a mechanism is not animated.';
  if(mechanical&&guide?.steps?.length)message+=` ${guide.steps.length} stages can also be inspected without autoplay.`;
  if(equipmentInformationOnly())message=currentTopology()?'The hardware remains stationary. Open the diagram to examine the information path and its evidence.':'This view locates physical equipment. Select a component to read how it handles information or supports the work.';
  if(['operations-centre','occ-workplace','occ-equipment'].includes(state.view))message='Locate consoles, displays and technical equipment. Inspect their installed connections and supporting hardware.';
  if(!isConnections()&&rep.motionKind==='electrical')message='The core, windings and semiconductor hardware remain stationary. Play opens the electrical principle diagram to examine the time-varying relationship.';
  if(doorClosureComparison())message='This comparison holds the door open, so closure remains unconfirmed. Return to the normal case to follow unlocking, movement, locking and the returned proof.';
  const diagnosticContext=state.view==='depot-condition'&&state.variant==='stationary'||state.view==='depot-components'&&state.variant==='traction';
  $('#representation-summary').innerHTML=`<p><strong>${safe(title)}.</strong> ${safe(message)}</p>`+(diagnosticContext?'<button data-inspect-view="depot-testing">Evidence & diagnostic interpretation →</button>':'')+(hasInterfaceContext(state.component)?`<button data-open-interfaces="${getInterfaceContext(state.component,state.view,state.variant).domain}">Control interfaces →</button>`:'');
}

function openInterfaces(context={}){
  if(state.page!=='interfaces')returnContext=routeState(state);
  state.page='interfaces';state.playing=false;state.controlInterface=normalizeControlState({...state.controlInterface,...context});
  $('#interface-concept-detail').replaceChildren();render();
  const heading=$('#control-interface-explorer .ci-intro h2');
  heading?.setAttribute('tabindex','-1');
  heading?.focus({preventScroll:true});
  $('#workspace').scrollIntoView({block:'start',behavior:'instant'});announce('Control responsibilities and optional interfaces');
}
function showInterfaceConcept(id){
  const c=parts.get(id);if(!c)return;
  const host=$('#interface-concept-detail');host.innerHTML=`<p class="eyebrow">Connected component or function</p><h2 tabindex="-1">${safe(c.label)}</h2><p><strong>${safe(c.summary)}</strong></p>${c.details.map(p=>`<p>${safe(p)}</p>`).join('')}${studyPanel(c.id)}${fieldNotes(c,safe,ids=>sourceChips(ids,true))}${c.caveat?`<p>${safe(c.caveat)}</p>`:''}${readingPicksMarkup(readingPicksFor(c.id),sources,safe)}${sourceChips(additionalSources(c))}<div class="context-jump"><button data-reference="${c.id}">Read in the field guide →</button>${!interfaceConceptIds.has(c.id)&&!PROCESS_COMPONENTS[c.id]&&viewFor(c.id)!=='station-networks'?`<button data-explore-component="${c.id}">Locate the equipment or system →</button>`:''}</div>`;host.querySelector('h2').focus({preventScroll:true});host.scrollIntoView({block:'start',behavior:'instant'});
}
function returnToContext(){
  if(!returnContext){setDomain('network');return;}
  const {returnContext:parent,...destination}=returnContext;returnContext=parent||null;state={...state,...destination,playing:false};configurationEffect='';lastExplorationContext='';render(true);if(state.page==='explore')orientToView();else $('#workspace').scrollIntoView({block:'start',behavior:'instant'});announce(`Returned to ${routeLabel(state)}`);
}

function activeDomain(){return DOMAINS.find(d=>d.id===state.domain);}
function syncViewer(changedView=false){
  if(!viewer)return;
  if(isProcessPage()||isInterfacePage()||state.page==='reference'){viewer.setPlaying(false);return;}
  if(!canAnimateState())state.playing=false;
  const context=[state.view,state.variant,state.component,state.technology.propulsion,state.technology.control,state.electrification,state.platformEdge,state.platformSensor].join('/');
  if(lastExplorationContext&&context!==lastExplorationContext&&state.explodeScope==='selected'){state.exploded=0;state.explodeScope='all';}
  lastExplorationContext=context;
  viewer.setTechnology(state.technology);viewer.setElectrification?.(state.electrification);viewer.setPlatform?.(state);
  if(changedView||viewer.getView?.()!==state.view)viewer.setView(state.view);
  viewer.setVariant(state.variant);viewer.setMode(state.mode);viewer.setScenario(state.scenario);viewer.setReceptivity(state.sink);
  viewer.setSelected(['network-overview','depot-layout','operations-centre'].includes(state.component)?null:targetFor(state.component));
  if(state.instanceId){const entry=viewer.getInspectionState?.().tree?.find(n=>n.instanceId===state.instanceId&&n.conceptId===targetFor(state.component)&&n.available!==false);if(entry)viewer.selectInstance?.(state.instanceId,{notify:false});else state.instanceId=null;}
  viewer.setAllInstances?.(Boolean(state.allInstances));
  viewer.setCutaway(state.cutaway);
  const requestedScope=state.explodeScope||'all',requestedExposure=state.exploded,priorInspection=viewer.getExplorationState?.();
  if(requestedScope==='selected'&&requestedExposure>0&&(changedView||priorInspection?.explodeScope!=='selected'||!priorInspection?.exploded)){viewer.setInspectionMode?.('inspection');viewer.setCutaway(state.cutaway);}
  state.explodeScope=viewer.setExplodeScope?.(requestedScope)||'all';
  if(requestedScope==='selected'&&state.explodeScope!=='selected')state.exploded=0;
  viewer.setExploded(state.explodeScope==='selected'?requestedExposure:state.exploded);viewer.setSignals(['track','control','communications','station','operations','depot'].includes(state.domain));
  viewer.setTurnoutDetail?.(isTurnoutJourney()&&state.turnoutDetail);
  const sequenceKey=[state.view,state.variant,state.view==='railway'?'overview':isTurnoutJourney()?(state.turnoutDetail?'crossing':'whole'):state.component,state.platformEdge,state.platformSensor].join('/');
  if(sequenceKey!==lastSequenceKey||changedView&&isPhysicalJourney()){state.playing=false;state.loop=Boolean(guideForState()?.loop);viewer.setPhase(isTurnoutJourney()?(state.turnoutPhase||0)*5:isPointJourney()&&state.view==='switch-drive'?(state.pointPhase||0)*5:0);lastSequenceKey=sequenceKey;lastTopologyStep='';}
  viewer.setPlayback({duration:playbackDuration(),loop:state.loop});
  state.playing=viewer.setPlaying(state.playing);if(state.functionalPath)state.functionalPath=viewer.setFunctionalPath?.(state.functionalPath)||null;syncControls();
  if(changedView&&isPointJourney()&&state.view==='switch-drive')viewer.focusComponent('track-point-machine');
  if(changedView&&isTurnoutJourney())viewer.frameTurnout?.(state.turnoutDetail);
}
function syncControls(){
  const presentation=viewer?.getExplorationState?.();
  if(presentation){state.exploded=presentation.exploded;state.explodeScope=presentation.explodeScope;}
  $('#cutaway').checked=state.cutaway;$('#explode').value=state.exploded;$('#label-density').value=state.labels?(state.labelMode||'nearby'):'off';
  state.playing=viewer?.getPlaying?.()||false;
  $('#play').textContent=state.playing?'Ⅱ Pause':viewer?.getPhase?.()>=5?'↻ Replay':'▶︎ Play sequence';$('#play').setAttribute('aria-pressed',String(state.playing));
  $('#play').disabled=reducedMotion.matches;
  $('.animation').hidden=!canAnimateState();
  if($('.sequence-panel'))$('.sequence-panel').hidden=!canAnimateState();
  if($('#motion-loop'))$('#motion-loop').checked=Boolean(state.loop);
  $('#play').title=reducedMotion.matches?'Reduced motion is enabled. Use the steps or slider to inspect each state.':'Play the illustrated sequence';
  const entry=$('#motion-entry'),quick=$('#quick-play'),step=$('#quick-step');
  const showMotion=canAnimateState();
  entry.hidden=!showMotion;
  if(showMotion){
    $('#motion-entry-name').textContent=guideForState()?.label||'See how this view changes';
    quick.hidden=reducedMotion.matches;
    quick.disabled=!viewer;step.disabled=!viewer;
    quick.textContent=$('#play').textContent;quick.setAttribute('aria-pressed',String(state.playing));
    step.classList.toggle('is-primary',reducedMotion.matches);
  }
  const capabilities=viewer?.getViewCapabilities();
  const occPhysical=['operations-centre','occ-workplace','occ-equipment'].includes(state.view);
  $('#cutaway-label').textContent=state.view==='trailer-bogie'?'Reveal inboard suspension':'Open enclosure';
  $('#cutaway').closest('label').hidden=occPhysical||state.view==='railway'||capabilities?.cutaway===false;$('#separation-controls').hidden=occPhysical||state.view==='railway'||capabilities?.explode===false;
  const selected=targetFor(state.component),overview=['network-overview','depot-layout','operations-centre'].includes(selected);
  const exploration=viewer?.getExplorationCapabilities?.(selected),current=viewer?.getExplorationState?.();
  $('#exploration-selection').hidden=overview;
  $('#exploration-selection').textContent=overview?'Explore the model':`Selected: ${shortLabels[state.component]||parts.get(state.component)?.label||''}`;
  $('#focus-selection').hidden=overview||!exploration?.canFocus;
  $('#isolate-selection').hidden=overview||!exploration?.canIsolate;
  $('#isolate-selection').setAttribute('aria-pressed',String(Boolean(current?.isolation)));
  $('#isolate-selection').textContent=current?.isolation?'Assembly isolated':'Isolate assembly';
  const inspecting=current?.explodeScope==='selected'&&current?.exploded>0;
  $('#inspect-assembly').hidden=occPhysical||overview||!exploration?.canExplodeSelected;
  $('#inspect-assembly').textContent=inspecting?'Reassemble':'Inspect inside';
  $('#inspect-assembly').setAttribute('aria-pressed',String(inspecting));
  $('#restore-context').hidden=!current?.isolation&&!current?.canRestoreFrame&&!current?.exploded;
  $('#explode-scope').value=current?.explodeScope||'all';
  $('#explode-scope option[value="selected"]').disabled=!exploration?.canExplodeSelected;
  $('#exploration-note').hidden=!(current?.isolation||current?.explodeScope==='selected');
  const names=exploration?.pieceNames||[],instances=exploration?.instanceCount||1;
  $('#exploration-note').textContent=current?.explodeScope==='selected'?`${exploration?.internalSeparationCount||0} movable pieces${instances>1?` across ${instances} instances of this assembly`:''}. ${names.length?`Named groups: ${names.join('; ')}. `:''}Parts separate to reveal their connections; other equipment stays assembled.`:current?.isolation?'Showing the selected assembly. Restore the scene to see its surrounding equipment.':'';
  const inspectionStages=inspecting?(exploration?.inspectionStages||[]):[];
  $('#inspection-stages').hidden=!inspectionStages.length;
  const inspectionKey=JSON.stringify(inspectionStages);
  if($('#inspection-stages').dataset.recipe!==inspectionKey){
    $('#inspection-stages').innerHTML=inspectionStages.map((stage,index)=>`<button data-inspection-progress="${stage.end}" aria-pressed="false">${index+1}. ${safe(stage.label)}</button>`).join('');
    $('#inspection-stages').dataset.recipe=inspectionKey;
  }
  // Keep the existing buttons while scrubbing or stepping so keyboard focus
  // remains on the learner's chosen stage.
  $$('#inspection-stages button').forEach((button,index)=>button.setAttribute('aria-pressed',String(current.exploded>=inspectionStages[index].end&&(index===inspectionStages.length-1||current.exploded<inspectionStages[index+1].end))));
  updateMotionGuide();
  const studioLink=$('#studio-link');
  if(studioLink){
    const plates={'switch-drive':'switch-machine',bogie:'disc-brake',services:'air-compressor',
      'station-plant':'water-pump','ventilation-unit':'axial-fan','power-transformer':'traction-transformer',
      'communications-network':'telecom-rack','depot-workshop':'wheel-lathe'};
    const plate=state.view==='bogie'&&state.component!=='brakes'?'bogie-assembly':
      state.view==='services'&&['doors','door-control'].includes(state.component)?'vehicle-door':
      state.view==='rail-fastening'?'rail-seat':
      state.view==='power-switchgear'&&state.variant==='ac'?'ac-switchgear':
      state.view==='train-detection'&&state.variant.startsWith('axle-counter')?'mounted-wheel-head':plates[state.view];
    studioLink.href='./studio/index.html'+(plate?'#'+plate:'');
    studioLink.textContent=plate?'See the studio close-up':'Equipment studio';
  }
  $('#render-badge').textContent=isConnections()?(electricalStudy(state.view)?'Electrical principle':topologyPresentation(currentTopology()).badge):rendererStatus==='studio'?'Studio equipment view':rendererStatus==='colorfigures'?'Illustrated teaching model':rendererStatus==='svg'?'Schematic teaching model · SVG':'Schematic teaching model';
  const anatomy=viewer?.getInspectionState?.();if(anatomy){if(state.instanceId)state.instanceId=anatomy.selectedInstanceId;state.functionalPath=anatomy.functionalPath;state.allInstances=anatomy.allInstances;}
  if(!depthFrame)depthFrame=requestAnimationFrame(()=>{depthFrame=0;renderDepth();});
}
function refreshDepthState(){
  const current=viewer?.getExplorationState?.();if(current){state.exploded=current.exploded;state.explodeScope=current.explodeScope;}
  state.cutaway=viewer?.getCutaway?.()??state.cutaway;state.playing=viewer?.getPlaying?.()||false;
  syncControls();updateLabels();writeHash();rememberCurrentEntry();
}
function showTarget(selector){
  const el=$(selector);
  if(!el||!el.getClientRects().length)return false;
  el.tabIndex=-1;el.focus({preventScroll:true});
  el.scrollIntoView({block:'center',behavior:'instant'});
  return true;
}
function launchLesson(){
  const lesson=TOURS[state.lesson];
  const action=lesson.launch||{kind:'model'};
  if(action.kind==='compare'&&!$('#compare-cases').hidden){
    $('#compare-cases').click();return;
  }
  if(action.kind==='process'){showTarget('.process-content [aria-current=step]')||showTarget('.process-content h1');return;}
  if(action.kind==='interface'){showTarget('.ci-intro h2')||showTarget('#control-interface-explorer');return;}
  if(action.target&&showTarget('#'+action.target))return;
  if(action.kind==='diagram'&&!isConnections()&&!$('#presentation-switch').hidden){
    $('#presentation-switch [data-presentation=connections]').click();
  }
  if(action.kind==='step'&&viewer&&canAnimateState()){
    if(viewer.getPhase()>=5)seekSequence(0);else stepSequence(1);
  }
  if(action.kind==='inspect'&&viewer&&!isConnections()){
    const target=targetFor(state.component);
    if(viewer.getExplorationCapabilities?.(target)?.canExplodeSelected)viewer.inspectAssembly?.(target);
    else viewer.focusComponent?.(target);
    syncControls();updateLabels();
  }
  showTarget(isConnections()?'#connections-view':'#viewer')||orientToView();
}
function startTrip(key){
  const stage=tripAt(key);
  if(!stage)return;
  $('#journey-dialog').close();
  const study=stepConfiguration(key);
  // Compare two arrangements at the same instant, including the stop
  // position in the pit study and the missing detector at end of travel.
  const previous=tripAt(state.trip);
  const hold=previous?.trip.id===stage.trip.id&&previous.i===stage.i&&stage.step.choices&&viewer
    ?phaseFraction(viewer.getPhase()):null;
  const domain=domainForView(study.view,DOMAINS)?.id;
  const presentation=stage.step.presentation||preferredPresentation(study.view,study.variant);
  if(!state.trip)returnContext={...routeState(state),returnContext};
  state={...state,...study,domain,page:'explore',trip:key,presentation,cutaway:cutawayFor(study.view),
    playing:false,loop:false,exploded:0,explodeScope:'all',instanceId:null,functionalPath:null,
    workspace:null,allInstances:false,studyId:null,turnoutDetail:false,pointPhase:0};
  lastSequenceKey='';configurationEffect='';allComponents=false;
  historyMode='push';render(true);
  if(hold!==null&&canAnimateState())seekSequence(hold);
  requestAnimationFrame(()=>{
    $('#trip-copy h2')?.focus({preventScroll:true});
    $('#trip-strip').scrollIntoView({block:'start',behavior:'instant'});
  });
}
function openDepthStudy(study,step=null){
  if(!study||!VIEWS[study.view])return;
  const prior=routeState(state);historyMode='push';
  state={...state,page:'explore',view:study.view,domain:domainForView(study.view,DOMAINS)?.id||state.domain,component:study.conceptIds[0],variant:study.variant||defaultVariant(study.view),workspace:study.workspace,studyId:study.id,instanceId:null,functionalPath:null,allInstances:false,exploded:0,explodeScope:'all',cutaway:true,playing:false,scenario:'nominal',presentation:'equipment',...study.configuration};
  if(study.technology)state.technology=normalizeTechnology({...state.technology,...study.technology});
  syncPlatform({fromComponent:true});returnContext=prior;render(true);
  if(step?.conceptId)selectStudyStep(study,step);
  depthPanel?.setTab('learn');$('#anatomy-panel')?.scrollIntoView({block:'nearest'});
}
function openLearningLab(lab){
  if(!lab||!VIEWS[lab.view])return;
  historyMode='push';setView(lab.view);state.workspace=lab.workspace;
  if(lab.variant&&VIEWS[lab.view].variants?.some(v=>v.id===lab.variant))state.variant=lab.variant;
  state.presentation='equipment';render(true);selectComponent(lab.conceptId);renderDepth();
  depthPanel?.openLab(lab.id);$('#learning-labs')?.scrollIntoView({block:'start',behavior:'instant'});
}
function selectStudyStep(study,step){
  if(state.studyId!==study.id){openDepthStudy(study,step);return;}
  if(step.view&&VIEWS[step.view]){
    if(step.view!==state.view)setView(step.view);
    if(step.variant&&VIEWS[state.view].variants?.some(v=>v.id===step.variant))state.variant=step.variant;
    state.workspace=study.workspace;state.studyId=study.id;render(true);
  }
  historyMode='push';selectComponent(step.conceptId);
  if(step.partLabel){const inspection=viewer?.getInspectionState?.(),entry=inspection?.tree?.find(n=>n.available!==false&&n.label===step.partLabel);if(entry)viewer.selectInstance(entry.instanceId);}
  depthPanel?.setTab('learn');refreshDepthState();
}
function renderDepth(){
  const host=$('#anatomy-panel');if(!host)return;if(isConnections()||isProcessPage()||isInterfacePage()){host.hidden=true;return;}host.hidden=false;
  if(!depthPanel)depthPanel=createDepthPanel(host,{
    instance:id=>{historyMode='push';if(viewer?.selectInstance?.(id)){state.instanceId=id;refreshDepthState();}},
    mode:mode=>{historyMode='replace';if(viewer?.setInspectionMode?.(mode)){refreshDepthState();if(mode==='inspection')$('#viewer').scrollIntoView({block:'center',behavior:'instant'});}},
    allInstances:value=>{viewer?.setAllInstances?.(value);refreshDepthState();},
    exposure:value=>{if(viewer?.getExplorationState?.().explodeScope!=='selected')viewer?.setInspectionMode?.('inspection');viewer?.setExplodeScope?.('selected');viewer?.setExploded(value);viewer?.setPlaying(false);refreshDepthState();},
    focus:()=>{viewer?.frameSelection?.(targetFor(state.component));refreshDepthState();$('#viewer').scrollIntoView({block:'center',behavior:'instant'});},
    path:id=>{state.functionalPath=viewer?.setFunctionalPath?.(id)||null;refreshDepthState();},
    concept:id=>{historyMode='push';selectComponent(id);},
    connections:()=>{state.presentation='connections';render();},
    study:study=>openDepthStudy(study),studyStep:selectStudyStep,
    lab:openLearningLab,
    studyChoice:id=>{const study=ANATOMY_STUDIES.find(s=>s.id===id);if(study)openDepthStudy(study);}
  });
  depthPanel.render({inspection:viewer?.getInspectionState?.(),exploration:viewer?.getExplorationState?.(),state,parts,sourceChips,hasConnections:Boolean(currentTopology()||electricalStudy(state.view))});
}
function predictionFor(t){
  if(!t?.prediction)return '';
  return `<details class="lesson-predict" data-prediction="${t.id}" ${forecastOpen.has(t.id)?'open':''}>
    <summary>Predict · ${safe(t.prediction)}</summary>
    <label>Your prediction <span>Optional · stays in this tab</span>
    <textarea data-forecast="${t.id}" rows="2" maxlength="480" placeholder="What do you expect to see, and why?">${safe(forecast.get(t.id)||'')}</textarea></label>
    <button data-launch-lesson>${safe(t.actionLabel)}</button>
    <button data-to-quiz>Self-check ↓</button></details>`;
}
function tourNavigationMarkup(id='tour-select'){
  return `<label for="${id}">Guided tour</label><select id="${id}" data-tour-select>${TOURS.map((t,i)=>`<option value="${i}" ${state.lesson===i?'selected':''}>${lessonAnswers[t.id]?'✓ ':''}${safe(t.label)}</option>`).join('')}</select><span>${Object.keys(lessonAnswers).length} of ${TOURS.length} checked</span>${predictionFor(TOURS[state.lesson])}`;
}
function renderNavigation(){
  if(isInterfacePage()||isProcessPage()||state.page==='reference'){learningGuide.update({...state,active:false});pointPrediction.update({active:false,phase:0,variant:state.variant});$('#point-prediction-extra').hidden=true;}
  const contentTarget=isInterfacePage()?'#interfaces-page':isProcessPage()?'#processes-page':state.page==='reference'?'#reference-page':'#explorer-page';
  const skip=$('.skip');skip.setAttribute('href',contentTarget);skip.dataset.contentTarget=contentTarget;skip.textContent=isInterfacePage()?'Skip to control interfaces':isProcessPage()?'Skip to people and processes':state.page==='reference'?'Skip to the field guide':'Skip to the explorer';
  $$('.main-nav [data-page]').forEach(b=>{if(b.dataset.page===(state.page==='learn'?'learn-index':state.page==='people'?'processes':state.page))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  $('#explorer-page').hidden=state.page==='reference'||isInterfacePage()||isProcessPage();$('#reference-page').hidden=state.page!=='reference';$('#processes-page').hidden=!isProcessPage();$('#interfaces-page').hidden=!isInterfacePage();
  const overview=state.view==='railway',lesson=state.page==='learn';
  const site=facilityForView(state.view);
  const facilityLink=$('#facility-jump');
  facilityLink.hidden=lesson||(!site&&!overview)||Boolean(state.trip);
  facilityLink.href='./facilities.html'+(site?'#'+site:'');
  facilityLink.textContent=site?'Facility study':'Explore facilities';
  $('#choose-journey').hidden=!overview||lesson;
  state.trip=readTrip(state,state.trip);
  renderTrip(state,$('#trip-strip'),$('#trip-copy'),safe);
  renderYardPlan($('#yard-plan'),state);
  if(state.view==='depot-overview'){
    const trace=$('#trip-copy [data-road][aria-pressed=true],#yard-plan [data-road][aria-pressed=true]');
    viewer?.traceDepotRoad?.(trace?.dataset.road||(state.variant==='night'?'S2':'H2'));
  }
  $('#explorer-page').classList.toggle('is-overview',overview);
  $('#jump-parts').textContent=overview?'Places':isConnections()?'Components':'Parts';
  $('#jump-quiz').hidden=!lesson;$('#jump-reading').hidden=lesson||overview;
  $('#entry-link').href='./reading.html#concept-'+state.component;
  $('#entry-link').textContent=overview?'Field notes ↗':'Read ↗';
  const d=activeDomain(),network=DOMAINS.find(x=>x.id==='network');
  $('#intro-copy').textContent=state.page==='learn'?'Inspect the model, then check your understanding.':state.domain==='network'?'Select a place in this schematic railway to explore its systems.':'Select equipment in the model or browse the components below.';
  $('#intro-copy').hidden=true;
  const viewButtons=ids=>ids.filter(id=>VIEWS[id]).map(id=>`<button data-view="${id}" class="${id===state.view?'active':''}" ${id===state.view?'aria-current="location"':''}>${safe(VIEWS[id].label)}</button>`).join('');
  const domainViews=item=>{const groups=VIEW_GROUPS[item.id];if(!groups)return viewButtons(item.views);const grouped=new Set(groups.flatMap(g=>g.views));return groups.map(g=>`<div class="view-subgroup"><h3>${safe(g.label)}</h3>${viewButtons(g.views)}</div>`).join('')+(item.id==='communications'?'':viewButtons(item.views.filter(id=>!grouped.has(id))));};
  const domainButton=item=>`<button data-domain="${item.id}" class="domain-button ${item.id===state.domain?'active':''}" aria-pressed="${item.id===state.domain}">${domainIcon(item.id)}<strong>${safe(item.label)}</strong></button>${item.id===state.domain&&item.views.length>1?`<div class="area-views">${domainViews(item)}</div>`:''}`;
  $('#domains').innerHTML=`<button class="network-home ${state.domain==='network'?'active':''}" data-domain="network" aria-pressed="${state.domain==='network'}">${domainIcon(network.id)}<strong>Whole railway</strong></button>`+NAVIGATION_GROUPS.map(g=>`<div class="navigation-group"><h2>${safe(g.label)}</h2>${g.ids.map(id=>DOMAINS.find(x=>x.id===id)).filter(Boolean).map(domainButton).join('')}</div>`).join('');
  $('#navigator-current').textContent=d.label;
  $('#study-workspaces').innerHTML=workspaceNavigation(state,VIEWS);
  $('#study-orientation').innerHTML=state.view==='railway'
    ?`<div class="study-intro"><h2>Explore the railway</h2><p>Numbers match the pins. Choose a place to open its equipment.</p></div><nav class="railway-destinations" aria-label="Places you can explore">${networkDestinationButtons()}</nav>`
    :workspaceOrientation(state,VIEWS);
  $('#study-orientation').hidden=state.page!=='explore'||state.domain==='vehicle'||['substation-building','substation','operations-centre','occ-workplace','occ-equipment'].includes(state.view);
  const trail=viewTrail(state.view,VIEWS).filter(id=>id!==network.view);
  $('#location-trail').innerHTML=`<button data-domain="network" ${state.domain==='network'?'aria-current="location"':''}>Whole railway</button>`+(state.domain==='network'?'':`<span aria-hidden="true">/</span><button data-domain="${d.id}">${safe(d.label)}</button>`)+trail.filter(id=>id!==d.view).map(id=>`<span aria-hidden="true">/</span><button data-view="${id}" ${id===state.view?'aria-current="location"':''}>${safe(VIEWS[id].label)}</button>`).join('');
  $('#return-context').hidden=!returnContext;
  if(returnContext)$('#return-context').textContent=`← Return to ${routeLabel(returnContext)}`;
  const viewIds=learningViewSequence();
  $('.scene-toolbar').hidden=viewIds.length<=1;
  const sequence=viewIds;const index=sequence.indexOf(state.view);
  $('#previous-view').disabled=index<=0;$('#next-view').disabled=index<0||index>=sequence.length-1;
  $('#previous-view').textContent=index>0?`← ${VIEWS[sequence[index-1]].label}`:'← Previous';$('#next-view').textContent=index>=0&&index<sequence.length-1?`${VIEWS[sequence[index+1]].label} →`:'Next →';
  renderRepresentationSummary();
  $('#scene-index').textContent=`${d.label} / ${VIEWS[state.view].level||'System & equipment'}`;
  $('#scene-title').textContent=VIEWS[state.view].label;
  const fleet=$('#fleet-lanes');
  const traction=['substation-building','substation'].includes(state.view);
  const occ=['operations-centre','occ-workplace','occ-equipment'].includes(state.view);
  fleet.setAttribute('aria-label',traction?'Explore the substation':occ?'Explore the control centre':'Explore the train');
  fleet.hidden=state.page!=='explore'||(!traction&&!occ);
  const substationLanes=[
    ['substation-building','Building & gallery','Public photo references'],
    ['substation','Power path','Generic supply and return']
  ];
  const controlRoomLanes=[
    ['operations-centre','Room','Shared and local displays'],
    ['occ-workplace','Workplace','Desk and seated sightline'],
    ['occ-equipment','Equipment','Cabinets and hardware']
  ];
  fleet.innerHTML=fleet.hidden?'':(traction?substationLanes:occ?controlRoomLanes:[
    ['vehicle','Teaching model','Explore generic vehicle systems']
  ]).map(([id,label,detail])=>{
    const active=id===state.view;
    return `<button data-view="${id}" ${active?'aria-current="location"':''}><strong>${label}</strong><small>${detail}</small></button>`;
  }).join('');
  const controls=technologyControlsFor(state.view);
  $('#technology-panel').hidden=!controls.propulsion&&!controls.control;
  $('#electrification-context').hidden=!controls.electrification;$('#electrification-choice').value=state.electrification;
  $('#propulsion-context').hidden=!controls.propulsion;$('#control-context').hidden=!controls.control;
  $('#propulsion-choice').disabled=!controls.propulsion;$('#control-choice').disabled=!controls.control;
  $('#propulsion-choice').value=state.technology.propulsion;$('#control-choice').value=state.technology.control;
  $('#propulsion-context label').textContent=state.view==='guideway'?'Guideway propulsion interface':'Drive arrangement';
  if($('#platform-context')){
    $('#platform-context').hidden=!['platform-interface','station'].includes(state.view);
    $('#platform-edge-choice').value=state.platformEdge;$('#platform-sensor-choice').value=state.platformSensor;
    $('#platform-sensor-context').hidden=state.view!=='platform-interface'||state.variant!=='open-platform';
  }
  $('#configuration-effect').hidden=!configurationEffect;$('#configuration-effect').textContent=configurationEffect;
  $('#model-key').textContent=modelNote()+(state.exploded>=.5?' Message paths are hidden while parts are separated.':'');
  $('#tour-bar').hidden=state.page!=='learn';
  $('#tour-bar').innerHTML=state.page==='learn'?tourNavigationMarkup():'';
  $('#interface-tour-bar').hidden=!isInterfaceTour();$('#interface-tour-bar').innerHTML=isInterfaceTour()?tourNavigationMarkup('interface-tour-select'):'';
  $('#interface-tour-intro').hidden=!isInterfaceTour();$('#interface-tour-intro').innerHTML=isInterfaceTour()?`<p><strong>${safe(TOURS[state.lesson].title)}</strong> Compare the selected responsibilities and interfaces, then check your understanding.</p><button data-tour-lesson>Tour task & self-check ↓</button>`:'';
  $('#interface-lesson').hidden=!isInterfaceTour();
  if($('#process-tour-bar'))$('#process-tour-bar').innerHTML=state.page==='learn'?tourNavigationMarkup('process-tour-select'):'';
}

function renderDetail(){
  const c=parts.get(state.component);
  if(lastDetailKey!==state.component)lastDetailKey=state.component;
  const exactLathe=c.id==='depot-wheel-lathe'&&state.view==='depot-workshop'&&state.variant==='u2000';
  const detailSources=exactLathe?flowFor().sources:c.sources;
  const related=relatedFor(c);
  const contexts=[...new Set([viewFor(c.id),...(PART_CONTEXTS[c.id]||[])])].filter(id=>VIEWS[id]&&id!==state.view&&!PROCESS_REDIRECTS[id]);
  const level=({'network-overview':'Railway','network-route':'Route','network-station':'Place','network-turnback':'Track connection','network-train':'Vehicle','network-depot':'Facility','network-maintenance':'Facility','network-stabling':'Area','network-control-centre':'Facility','network-substation':'Subsystem','network-telecommunications':'System','depot-layout':'Facility','operations-centre':'Facility'})[c.id]||'Equipment';
  const destination=NETWORK_DESTINATIONS[c.id];
  $('#selection-summary').innerHTML=`<div><strong>${safe(shortLabels[c.id]||c.label)}</strong><p>${safe(c.summary)}</p></div><div class="selection-actions">${destination?`<button class="open-area" data-destination="${c.id}">Explore ${safe(shortLabels[c.id]||'area')} →</button>`:''}${state.page==='learn'?`<button data-explore-component="${c.id}">Explore this equipment</button>`:'<button id="read-selection">Read explanation</button>'}</div>`;
  const drilldown=destination?`<button class="open-area" data-destination="${c.id}">Explore ${safe(VIEWS[destination.view]?.label||c.label)} →</button>`:'';
  const caption=$('.part-caption');
  caption.hidden=isConnections()||isPhysicalJourney()||c.id==='network-overview';
  if(!caption.hidden){
    const number=modelNumber(c.id);
    caption.innerHTML=`<div><strong>${number==='·'?'':number+' · '}${safe(c.label)}</strong><p>${safe(c.summary)}</p></div>`+(destination?drilldown:state.page==='learn'?`<button data-explore-component="${c.id}">Explore →</button>`:'<button data-detail-jump>How it works →</button>');
  }
  for(const key of $$('#study-orientation [data-destination]')){
    if(key.dataset.destination===c.id)key.setAttribute('aria-current','true');else key.removeAttribute('aria-current');
  }
  const canLocate=!isConnections()&&Boolean(viewer?.getVisibleComponentIds().includes(targetFor(c.id)));
  const anchor=canLocate&&targetFor(c.id)!==c.id?`<p class="practice-note">Model anchor: ${safe(parts.get(targetFor(c.id))?.label||targetFor(c.id))}. This concept is shown in its equipment context.</p>`:'';
  $('#component-detail').innerHTML=`<p class="part-kicker">${safe(domainFor(c.id).label)} / ${level}</p><h2 class="part-title">${safe(c.label)}</h2><p class="part-summary"><strong>Essentials</strong> · ${safe(c.summary)}</p>${drilldown}${anchor}<h3 class="detail-heading">How it works</h3>${c.details.map(p=>`<p class="part-detail">${safe(p)}</p>`).join('')}${studyPanel(c.id)}${fieldNotes(c,safe,ids=>sourceChips(ids,true))}${c.caveat?`<details class="part-scope"><summary>About this arrangement</summary><p class="part-note">${safe(c.caveat)}</p></details>`:''}${related.length?'<h3 class="detail-heading">Interfaces & connected equipment</h3>':''}<div class="related">${related.map(id=>`<button data-component="${id}">${safe(shortLabels[id]||parts.get(id).label)}</button>`).join('')}</div>${contexts.length?`<h3 class="detail-heading">Inspect at another scale</h3><div class="related">${contexts.map(id=>`<button data-inspect-view="${id}">${safe(VIEWS[id].label)}</button>`).join('')}</div>`:''}${exactLathe?'':readingPicksMarkup(readingPicksFor(c.id),sources,safe)}${sourceChips(additionalSources(c,detailSources),true)}${detailSources.length?'':'<p class="practice-note">This entry describes the arrangement shown in the model.</p>'}<div class="inspector-links">${canLocate?`<button data-focus="${targetFor(c.id)}">Locate in model</button>`:''}${hasInterfaceContext(c.id)?`<button data-open-interfaces="${getInterfaceContext(c.id,state.view,state.variant).domain}">Control & supervision interfaces →</button>`:''}<button data-reference="${c.id}">Read in the field guide →</button></div>`;
  const guides=READING_GUIDES.filter(g=>g.domain===state.domain&&(!g.view||g.view===state.view));
  if(guides.length)$('#component-detail').insertAdjacentHTML('beforeend',`<div class="system-reading">${guides.map(g=>`<details class="context-reading"><summary>${safe(g.title)}</summary><p>${safe(g.summary)}</p>${g.sections.map(section=>`<h4>${safe(section.heading)}</h4><p>${safe(section.text)}</p>${sourceChips(section.sources||[],true)}`).join('')}${readingPicksMarkup(g.readingPicks||[],sources,safe)}${sourceChips(g.sources||[],true)}</details>`).join('')}</div>`);
  $('#component-detail').hidden=state.page==='learn';$('#lesson-detail').hidden=state.page!=='learn';
  if($('#component-explanation'))$('#component-explanation').hidden=state.page==='learn';
  const visible=new Set(viewer?.getVisibleComponentIds()||[]);
  const candidates=allComponents||!viewer?activeDomain().parts:[...new Set([...activeDomain().parts,...CONCEPTS.map(c=>c.id)])];
  const information=new Set(currentTopology()?.nodes.map(n=>n.component)||(electricalStudy(state.view)?viewer?.getComponentIds(state.view):OCC_INFORMATION_BY_VIEW[state.view])||[]);
  const current=candidates.filter(id=>!PROCESS_COMPONENTS[id]&&(allComponents||(isConnections()?information.has(id):equipmentInView(id)&&(!viewer||visible.has(targetFor(id))))));
  $('#component-eyebrow').textContent=`${activeDomain().label} / ${current.length} ${allComponents?'components':'in this view'}`;
  $('#component-heading').textContent=allComponents?'Equipment in this area':isConnections()?'Information and connected equipment':'Equipment in this view';
  $('#component-scope').textContent=allComponents?'Show this view only':'Browse the whole area';$('#component-scope').setAttribute('aria-pressed',String(allComponents));
  $('#component-grid').innerHTML=current.map((id,i)=>{const p=parts.get(id);return `<button data-component="${id}" class="${id===c.id?'active':''}" aria-pressed="${id===c.id}"><span class="component-number">${modelNumber(id)}</span><span><strong>${safe(p.label)}</strong><small>${safe(p.summary)}</small></span><span class="row-arrow" aria-hidden="true">↗</span></button>`;}).join('');
}
const showComparison=createComparison($('#comparison-dialog'),{
  escape:safe,sources,
  onChoose(kind,id){
    if(kind==='electrification'){
      const input=$('#electrification-choice');input.value=id;
      input.dispatchEvent(new Event('change',{bubbles:true}));
    }else $('#scenario-buttons [data-variant="'+id+'"]')?.click();
    if(state.page==='explore'||state.page==='learn')orientToView();
  }
});
$('#compare-cases').addEventListener('click',event=>{
  event.stopPropagation();
  const comparison=comparisonFor({...state,turnoutLesson:isTurnoutJourney()},VIEWS[state.view]);
  if(!comparison)return;
  if(state.playing){state.playing=false;viewer?.setPlaying(false);syncControls();}
  showComparison(comparison);
});
function renderScenario(){
  $('#compare-cases').hidden=!comparisonFor({...state,turnoutLesson:isTurnoutJourney()},VIEWS[state.view]);
  const flow=flowFor(),variants=visibleCases(state.view,VIEWS[state.view],state.platformEdge),electrical=!variants&&(['power','vehicle'].includes(state.domain)&&state.view!=='services'||state.view==='guideway');
  $('.arrangement-bar').hidden=variants?.length===1;
  $('#arrangement-label').textContent=comparisonLabel(state.view,Boolean(variants),electrical);
  $('#scenario-heading').textContent=variants?'How this arrangement works':electrical?'Follow the energy':state.domain==='control'?'Trace the decisions':state.domain==='communications'?'Follow the messages':'Explore the supporting systems';
  $('#scenario-buttons').innerHTML=variants?variants.map(x=>`<button data-variant="${x.id}" class="${x.id===state.variant?'active':''}" aria-pressed="${x.id===state.variant}">${x.label}</button>`).join(''):(electrical?MODES:EXPERIMENTS[state.view==='services'?'services':state.domain]||MODES).filter(x=>x.id!=='radio-loss'||['loop','radio','etcs2'].includes(state.technology.control)).map(x=>`<button data-experiment="${x.id}" class="${x.id===(electrical?state.mode:state.scenario)?'active':''}" aria-pressed="${x.id===(electrical?state.mode:state.scenario)}">${x.id==='radio-loss'&&state.technology.control==='loop'?'Hold loop update':x.label}</button>`).join('');
  $('#receptivity [data-sink="resistor"]').textContent=electrificationProfile(state.electrification).resistorLocation==='onboard'?'Onboard resistor':'Wayside resistor';
  $('#receptivity').hidden=!(electrical&&state.mode==='regeneration');
  $$('[data-sink]').forEach(b=>{b.classList.toggle('active',b.dataset.sink===state.sink);b.setAttribute('aria-pressed',String(b.dataset.sink===state.sink));});
  $('#flow-path').innerHTML=flow.nodes.map((n,i)=>`${i?`<span class="flow-arrow" aria-hidden="true">${flow.parallel?'·':'→'}</span>`:''}<span class="flow-node ${flow.kind||''}">${safe(n)}</span>`).join('');
  $('#scenario-title').textContent=flow.title;$('#scenario-description').textContent=flow.description;$('#scenario-sources').innerHTML=sourceChips(flow.sources);
  $('#sensor-lab').hidden=!(state.domain==='control'&&(state.scenario==='wheel-slip'||['tachometer','accelerometer','balise'].includes(state.component)));
}
function updateMotionGuide(){
  if(isPhysicalJourney()&&!viewer)return;
  const guide=canAnimateState()?guideForState():null,phase=viewer?.getPhase?.()||0;
  const fraction=phaseFraction(phase);
  if(state.trip)updateStudyFigure($('#trip-copy [data-journey-figure]'),fraction,Boolean(viewer)&&canAnimateState(),!!state.turnoutDetail);
  renderLearningGuide(fraction);
  const playing=viewer?.getPlaying?.()||false,stopped=state.playing&&!playing;
  if(isPointJourney()&&state.view==='switch-drive'){state.pointPhase=fraction;updatePointState(fraction);if(stopped)writeHash();}
  if(isTurnoutJourney()){state.turnoutPhase=fraction;updateTurnoutState(fraction);if(stopped)writeHash();}
  if(state.playing!==playing){state.playing=playing;$('#play').textContent=playing?'Ⅱ Pause':phase>=5?'↻ Replay':'▶︎ Play sequence';$('#play').setAttribute('aria-pressed',String(playing));for(const quick of $$('#quick-play')){quick.textContent=$('#play').textContent;quick.setAttribute('aria-pressed',String(playing));}}
  if(document.activeElement!==$('#phase'))$('#phase').value=String(fraction);
  $('#phase-value').value=`${Math.round(fraction*100)}%`;
  $('#motion-guide').hidden=!guide;
  const axleCase=state.view==='train-detection'&&['axle-counter','axle-counter-stopped'].includes(state.variant);
  const readout=$('#axle-readout');readout.hidden=!axleCase;$('#wheel-head-camera').hidden=!axleCase||isConnections();
  for(const id of ['yard-portal','yard-inside'])$(`#${id}-camera`).hidden=state.view!=='depot-yard'||state.variant!=='hall-arrival'||isConnections();
  if(axleCase){
    const result=detectionPassage(phase,state.variant==='axle-counter-stopped');
    for(const [id,value] of [['entered',result.entered],['exited',result.exited],['remaining',result.remaining],['section',result.occupied?'Occupied':'Clear']]){
      const field=$('#axle-'+id);if(field.textContent!==String(value))field.textContent=String(value);
    }
    readout.dataset.section=result.occupied?'occupied':'clear';
  }

  if(!guide)return;
  $('#motion-title').textContent=guide.label;
  const steps=guide.steps||[],index=motionStep(steps,fraction);
  $('#phase-value').value=`${index+1} / ${steps.length}`;$('#phase').setAttribute('aria-valuetext',`${steps[index]?.label||'Sequence'}; ${Math.round(fraction*100)} percent`);
  const key=[state.view,state.variant,state.platformEdge,state.platformSensor,guide.label].join('/');
  if($('#motion-steps').dataset.guide!==key){
    $('#motion-steps').dataset.guide=key;
    $('#motion-steps').innerHTML=steps.map((step,i)=>`<button data-motion-phase="${step.at}" data-motion-step="${i}">${safe(step.label)}</button>`).join('');
  }
  $$('#motion-steps button').forEach((b,i)=>{b.classList.toggle('active',i===index);b.setAttribute('aria-pressed',String(i===index));});
  $('#motion-caption').textContent=steps[index]?.description||'';
  if(isTurnoutJourney()||isPointJourney()&&state.view==='switch-drive'){
    const label=$('#point-current-label'),caption=$('#point-current-caption');
    if(label)label.textContent=`${index+1} / ${steps.length} · ${steps[index]?.label||''}`;
    if(caption)caption.textContent=steps[index]?.description||'';
    const previous=$('#point-previous'),next=$('#point-next');if(previous)previous.disabled=fraction<=0;if(next)next.disabled=fraction>=1;
  }
  if($('#motion-previous'))$('#motion-previous').disabled=fraction<=0;
  if($('#motion-next'))$('#motion-next').disabled=fraction>=1;
  if(isConnections()&&currentTopology())updateTopologyStep(steps[index],`${key}/${index}`);
  if(isConnections()&&electricalStudy(state.view)&&$('#connections-view').dataset.view===state.view)updateElectricalDiagram($('#connections-view'),state.view,fraction);
}
function renderLearningGuide(fraction=phaseFraction(viewer?.getPhase?.()||0)){
  const observation=isConnections()?currentTopology()?.result:['system','substation','guideway','vehicle','bogie','control','communications','electrification'].includes(state.view)?flowFor().description:null;
  learningGuide.update({...state,active:!isInterfacePage()&&!isProcessPage()&&state.page!=='reference',phase:fraction,animation:guideForState(),canAnimate:Boolean(viewer)&&canAnimateState(),playing:viewer?.getPlaying?.()||false,reducedMotion:reducedMotion.matches,showObservation:!isPhysicalJourney(),observation,availableVariants:$$('#scenario-buttons [data-variant]').filter(b=>!b.hidden).map(b=>b.dataset.variant)});
  $('#motion-entry').hidden=!canAnimateState()||(!$('#learning-guide').hidden&&Boolean(learningGuide.getState()?.play));
}
function seekSequence(fraction){if(!canAnimateState())return;if(electricalStudy(state.view)&&!isConnections()){state.presentation='connections';render();}state.playing=false;viewer?.setPlaying(false);viewer?.setPhase(Math.max(0,Math.min(1,fraction))*5);syncControls();updateLabels();if(isPhysicalJourney()){if(isTurnoutJourney())state.turnoutPhase=Math.max(0,Math.min(1,fraction));else state.pointPhase=Math.max(0,Math.min(1,fraction));writeHash();updateMotionGuide();}}
function stepSequence(direction){const guide=guideForState(),fraction=phaseFraction(viewer?.getPhase?.()||0),steps=guide?.steps||[];
  const next=direction>0?steps.find(s=>s.at>fraction+.001):[...steps].reverse().find(s=>s.at<fraction-.001);seekSequence(next?.at??(direction>0?1:0));}
function updateTopologyStep(step,key){
  if(!step||key===lastTopologyStep)return;lastTopologyStep=key;
  const nodes=new Set(step.activeNodes||[]),edges=new Set(step.activeEdges||[]);
  $$('#connections-view [data-topology-node]').forEach(node=>{const id=node.dataset.topologyNode;node.classList.toggle('active-step',nodes.has(id));const out=node.querySelector('.node-state');if(out)out.textContent=step.states?.[id]||'';});
  $$('#connections-view [data-topology-edge]').forEach(edge=>edge.classList.toggle('active-step',edges.has(Number(edge.dataset.topologyEdge))));
  const out=$('#connection-state');if(out){out.textContent=step.description;out.hidden=false;}
}
function updatePointState(fraction){
  const current=pointMachineState(fraction,state.variant);
  pointPrediction.update({active:isPointJourney()&&state.view==='switch-drive',phase:current.phase,variant:state.variant});
  const independent=current.indication==='Neither';
  const wheelLink=$('#point-journey [data-turnout-start]');
  if(wheelLink){const label=independent?'Compare a separate wheel route →':'Follow wheels →';if(wheelLink.textContent!==label)wheelLink.textContent=label;if(independent)wheelLink.setAttribute('aria-describedby','point-wheel-boundary');else wheelLink.removeAttribute('aria-describedby');}
  const note=$('#point-wheel-boundary');if(note)note.hidden=!independent;
  for(const key of ['nearPosition','farPosition','locking','indication']){const node=$(`[data-point-state="${key}"]`);if(node&&node.textContent!==current[key])node.textContent=current[key];}
  $('#point-state').classList.toggle('is-proved',current.indication!=='Neither');
}
function journeyReadout(kind){
  const out=$('#point-state');if(out.dataset.kind===kind)return;out.dataset.kind=kind;
  const fields=kind==='turnout'?[['route','Route'],['blades','Blade setting'],['crossingWheel','Crossing wheel'],['checkWheel','Checked wheel']]:[['nearPosition','Near blade'],['farPosition','Far blade'],['locking','Lock'],['indication','Indication']];
  out.setAttribute('aria-label',kind==='turnout'?'Turnout and wheelset state':'Point-machine state');
  out.innerHTML=fields.map(([key,label])=>`<div><dt>${label}</dt><dd ${kind==='turnout'?'data-turnout-state':'data-point-state'}="${key}"></dd></div>`).join('');
}
function updateTurnoutState(fraction){
  const current=turnoutState(fraction,state.variant,state.turnoutDetail);
  for(const key of ['route','blades','crossingWheel','checkWheel']){const out=$(`[data-turnout-state="${key}"]`);if(out&&out.textContent!==current[key])out.textContent=current[key];}
}
function journeyReading(id){
  const guide=READING_GUIDES.find(item=>item.id===id);
  if(!guide)return '';
  return `<details class="context-reading journey-reading"><summary>Read alongside the model</summary><h3>${safe(guide.title)}</h3><p>${safe(guide.summary)}</p>${readingPicksMarkup(guide.readingPicks||[],sources,safe)}${guide.sections.map(section=>`<h4>${safe(section.heading)}</h4><p>${safe(section.text)}</p>${sourceChips(section.sources||[],true)}`).join('')}${sourceChips(guide.sources||[],true)}</details>`;
}
function renderTurnoutJourney(){
  const detail=Boolean(state.turnoutDetail);journeyReadout('turnout');
  $('#point-journey').setAttribute('aria-label','Turnout learning journey');
  $('#point-journey').hidden=false;$('#point-current').hidden=false;$('#point-state').hidden=false;
  $('#scene-title').textContent=detail?'How both wheels pass a fixed crossing':'Follow a wheelset through a turnout';
  const pointOrigin=returnContext?.page==='learn'&&TOURS[returnContext.lesson]?.id==='point-proof';
  $('#point-journey').innerHTML=`<nav aria-label="Turnout journey"><button data-turnout-chapter="whole" ${!detail?'aria-current="step"':''}>1 · Whole turnout</button><button data-turnout-chapter="crossing" ${detail?'aria-current="step"':''}>2 · Crossing close-up</button>${pointOrigin?'<button data-return-explore>← Return to previous point case</button>':''}</nav><p class="point-arrangement">${detail?'Near and far are the sides of the approaching wheelset.':'Choose a route and follow both wheels from the approach to separate departure tracks.'}</p>${journeyReading('turnout-wheels')}`;
  for(const button of $$('#scenario-buttons button'))button.hidden=button.dataset.variant==='crossover';
  $('#point-current').innerHTML='<div class="point-step-heading"><strong id="point-current-label"></strong><div><button id="point-previous" aria-label="Previous turnout stage">←</button><button id="point-next" aria-label="Next turnout stage">→</button></div></div><p id="point-current-caption"></p>';
  updateTurnoutState(viewer?phaseFraction(viewer.getPhase()):state.turnoutPhase||0);updateMotionGuide();
}
function openTurnoutChapter(chapter){
  state.turnoutPhase=0;state.turnoutDetail=chapter==='crossing';state.playing=false;state.component='track-wheelset';
  state.exploded=0;state.explodeScope='all';viewer?.setPlaying(false);render(true);orientToView();
}
function renderPointJourney(){
  pointPrediction.update({active:isPointJourney()&&state.view==='switch-drive',phase:state.pointPhase||0,variant:state.variant});
  $('#point-prediction-extra').hidden=!(isPointJourney()&&state.view==='switch-drive');
  if(isTurnoutJourney()){renderTurnoutJourney();return;}
  const active=isPointJourney(),physical=state.view==='switch-drive';
  $('#point-journey').hidden=!active;$('#point-current').hidden=!active||!physical;$('#point-state').hidden=!active||!physical;
  if(!active)return;
  journeyReadout('point');$('#point-journey').setAttribute('aria-label','Point-machine learning journey');
  $('#scene-title').textContent=physical?'How a point machine moves a turnout':'Where the point indication goes';
  $('#point-journey').innerHTML=`<nav aria-label="Point-machine journey"><button data-point-chapter="mechanism" ${physical?'aria-current="step"':''}>1 · Move, lock & detect</button><button data-point-chapter="interlocking" ${!physical?'aria-current="step"':''}>2 · Follow the indication →</button><button data-turnout-start>Follow wheels →</button></nav><p class="point-arrangement" id="point-wheel-boundary" hidden>This opens a separate example with setting A proved. It does not carry this point case into wheel passage.</p>${physical?'<p class="point-arrangement">Four rods: 2 operating + 2 detector. <a href="./point-machine-plate.html">Inspect the assembly →</a> · <a href="./switch-specimen/index.html">Trackside machine cutaway →</a></p>':''}${journeyReading('point-machine')}`;
  $('#arrangement-label').textContent='Throw outcome';
  for(const button of $$('#scenario-buttons button'))button.textContent=VIEWS['switch-drive'].variants.find(v=>v.id===button.dataset.variant)?.label||button.textContent;
  if(physical){
    $('#point-current').innerHTML='<div class="point-step-heading"><strong id="point-current-label"></strong><div><button id="point-previous" aria-label="Previous point-machine stage">←</button><button id="point-next" aria-label="Next point-machine stage">→</button></div></div><p id="point-current-caption"></p>';
    updateMotionGuide();
  }
  updatePointState(physical?(viewer?phaseFraction(viewer.getPhase()):state.pointPhase||0):1);
}
function openPointChapter(chapter){
  const physical=chapter!=='interlocking';
  if(!physical)state.pointPhase=1;
  state.playing=false;state.view=physical?'switch-drive':'interlocking';state.component=physical?'track-point-machine':'interlocking';
  state.domain=physical?'track':'control';state.presentation=physical?'equipment':'connections';state.cutaway=true;state.exploded=0;state.explodeScope='all';
  state.instanceId=null;state.functionalPath=null;state.studyId=null;viewer?.setPlaying(false);render(true);
  requestAnimationFrame(()=>{viewer?.resize();$('#scene-title').focus({preventScroll:true});$('#workspace').scrollIntoView({block:'start',behavior:'instant'});});
}
function renderLesson(){
  if(state.page!=='learn')return;
  const t=TOURS[state.lesson];
  const lessonHost=isInterfaceTour()?$('#interface-lesson'):isProcessPage()?$('#process-lesson'):$('#lesson-detail');if(!lessonHost)return;
  for(const host of $$('#lesson-detail,#process-lesson,#interface-lesson'))if(host!==lessonHost)host.replaceChildren();
  if(isPhysicalJourney()){
    lessonHost.innerHTML=`<div class="lesson-body point-check">${isTurnoutJourney()?'<nav class="journey-connections" aria-label="Connected studies"><button data-point-start data-point-end="'+(state.variant==='diverging'?'B':'A')+'">Inspect the selected point setting →</button></nav>':''}${lessonVisual(t)}<h2>Check your understanding</h2><div class="question"><h3 id="quiz-title">${safe(t.question)}</h3><fieldset aria-labelledby="quiz-title">${t.choices.map((v,i)=>`<label class="answer-choice"><input type="radio" name="quiz-answer" value="${i}" ${quizSelections[t.id]===i?'checked':''}><span>${safe(v)}</span></label>`).join('')}</fieldset><button class="check-answer" id="check-answer">Check understanding</button><div id="quiz-feedback" role="status" tabindex="-1" hidden></div></div><nav class="lesson-nav" aria-label="Continue learning"><button id="previous-lesson" ${state.lesson===0?'disabled':''}>← Previous</button><button data-page="learn-index">All lessons</button><button id="next-lesson">${state.lesson===TOURS.length-1?'Finish & explore':'Next tour →'}</button></nav>${lessonReadings(t,parts,sources,safe)}${sourceChips([...new Set(t.sourceConcepts.flatMap(id=>parts.get(id).sources))],true)}</div>`;
    if(quizSelections[t.id]!==undefined)showFeedback(quizSelections[t.id]===t.answer);return;
  }
  const actionContext=isInterfaceTour()?'Explore the interfaces':isProcessPage()?'Explore the process':isConnections()?'Explore the diagram':'Try it in the model';
  lessonHost.innerHTML=`<div class="lesson-body"><button class="back-guide" data-explore-component="${state.component}">← Explore freely</button><p class="part-kicker">Guided tour ${state.lesson+1} / ${TOURS.length}</p><h3 tabindex="-1">${safe(t.title)}</h3>${lessonVisual(t)}<p>${safe(t.explanation)}</p>${state.component!==t.component?`<div class="selected-in-tour"><strong>${safe(parts.get(state.component).label)}</strong><p>${safe(parts.get(state.component).summary)}</p><button data-explore-component="${state.component}">Open component explanation →</button></div>`:''}<div class="try-action"><strong>${actionContext}</strong>${safe(t.actionText)}<button id="lesson-action">${safe(t.actionLabel)} ↗</button></div><div class="question"><h4 id="quiz-title">${safe(t.question)}</h4><fieldset aria-labelledby="quiz-title">${t.choices.map((v,i)=>`<label class="answer-choice"><input type="radio" name="quiz-answer" value="${i}" ${quizSelections[t.id]===i?'checked':''}><span>${safe(v)}</span></label>`).join('')}</fieldset><button class="check-answer" id="check-answer">Check understanding</button><div id="quiz-feedback" role="status" tabindex="-1" hidden></div><p class="practice-note">Optional self-check. Retry or move on at any time. Progress stays on this device.</p></div>${lessonReadings(t,parts,sources,safe)}${sourceChips([...new Set(t.sourceConcepts.flatMap(id=>parts.get(id).sources))])}<div class="lesson-nav"><button id="previous-lesson" ${state.lesson===0?'disabled':''}>← Previous</button><button id="next-lesson">${state.lesson===TOURS.length-1?'Finish & explore':'Next tour →'}</button></div></div>`;
  if(quizSelections[t.id]!==undefined)showFeedback(quizSelections[t.id]===t.answer);
}
function showFeedback(correct,choice=quizSelections[TOURS[state.lesson].id]){
  const t=TOURS[state.lesson],out=$('#quiz-feedback');if(!out)return;
  out.hidden=false;out.className=`feedback ${correct?'':'incorrect'}`;
  out.textContent=choice==null?'Select an answer to check it.':`${t.feedback[choice]}${correct?(lessonAttempts[t.id]>1?' Completed with a retry.':' Understanding checked.'):' Try another choice or revisit the model.'}`;
  if(choice!=null&&t.transfer){
    const note=forecast.get(t.id)?.trim();
    out.insertAdjacentHTML('beforeend',`<div class="transfer">${note?`<strong>Your prediction</strong><p>${safe(note)}</p>`:''}
      <strong>${correct?'Apply it elsewhere':'Look again'}</strong>${safe(correct?t.transfer:t.prediction)}</div>`);
  }
}
function openReference(id,guide=false){
  if(state.page!=='reference')returnContext={...routeState(state),returnContext};
  state.referenceId=id;state.referenceKind=guide?'guide':'component';
  state.page='reference';$('#reference-search').value='';$('#reference-domain').value='all';render();
}
function restoreReferenceEntry(){
  if(!state.referenceId)return;
  const entry=document.getElementById((state.referenceKind==='guide'?'reading-':'reference-')+state.referenceId);
  if(entry){entry.open=true;entry.querySelector('summary')?.focus({preventScroll:true});entry.scrollIntoView({block:'start',behavior:'instant'});}
}
function renderReference(){
  const heading=$('#reference-page .reference-heading');heading.querySelector('.reference-return')?.remove();
  if(returnContext)heading.insertAdjacentHTML('afterbegin',`<button class="reference-return text-link" data-return-explore>← Return to ${safe(routeLabel(returnContext))}</button>`);

  const q=$('#reference-search').value.trim().toLowerCase(),filter=$('#reference-domain').value;
  const guides=READING_GUIDES.filter(g=>(filter==='all'||g.domain===filter)&&[g.title,g.summary,...g.sections.map(s=>s.text)].join(' ').toLowerCase().includes(q));
  $('#reading-guides').hidden=!guides.length;
  $('#reading-guides').innerHTML=`<h3>Systems in context</h3>${guides.map(g=>`<details id="reading-${g.id}" class="reading-guide"><summary>${safe(g.title)}</summary><div><p class="reading-summary">${safe(g.summary)}</p>${readingPicksMarkup(g.readingPicks||[],sources,safe)}${g.sections.map(s=>`<h4>${safe(s.heading)}</h4><p>${safe(s.text)}</p>${s.sources?sourceChips(s.sources):''}`).join('')}${sourceChips(g.sources)}<button class="open-in-model" ${g.tour?`data-lesson="${TOURS.findIndex(t=>t.id===g.tour)}"`:g.domain==='processes'?`data-process="configuration-change"`:g.domain==='people'?`data-people="all"`:g.component?`data-explore-component="${g.component}"`:`data-domain="${g.domain}"`}>Open the study →</button></div></details>`).join('')}`;
  const match=c=>(filter==='all'||domainFor(c.id).id===filter)&&[c.label,c.summary,c.field?.observe,c.field?.limit,studySearch(c.id),...c.details,...c.sources.map(id=>sources.get(id).title)].join(' ').toLowerCase().includes(q);
  const guideOnly=['processes','people'].includes(filter);$('#reference-count').hidden=guideOnly;$('#reference-results').hidden=guideOnly;
  const found=CONCEPTS.filter(match);$('#reference-count').textContent=`${found.length} concepts`;
  $('#reference-results').innerHTML=DOMAINS.filter(d=>filter==='all'||d.id===filter).map(d=>{
    const items=found.filter(c=>d.parts.includes(c.id));if(!items.length)return '';
    return `<section class="reference-group"><h3>${d.label}</h3>${items.map(c=>`<details class="reference-card" id="reference-${c.id}"><summary>${safe(c.label)}</summary><div><p><strong>${safe(c.summary)}</strong></p>${c.details.map(p=>`<p>${safe(p)}</p>`).join('')}${studyPanel(c.id)}${fieldNotes(c,safe,ids=>sourceChips(ids,true))}${c.caveat?`<p class="part-note">${safe(c.caveat)}</p>`:''}${readingPicksMarkup(readingPicksFor(c.id),sources,safe)}${sourceChips(additionalSources(c),true)}<button class="open-in-model" data-explore-component="${c.id}">${processFor(viewFor(c.id),c.id)?'Open the process':interfaceConceptIds.has(c.id)?'Explore control interfaces':representationFor(viewFor(c.id),variantFor(c.id)).kind==='connections'?'Explore the system':'Explore this equipment'} ↗</button></div></details>`).join('')}</section>`;
  }).join('')||'<p>No components match. Try a shorter term or another system.</p>';
}
function openProcess(id,step=''){
  if(!PROCESS_VIEWS[id])return;
  if(state.page!=='processes')returnContext={...routeState(state),returnContext};
  state.page='processes';state.processId=id;state.processStep=step||PROCESS_VIEWS[id].steps[0].id;state.playing=false;
  render();announce(PROCESS_VIEWS[id].title);requestAnimationFrame(()=>{$('#processes-page h1')?.setAttribute('tabindex','-1');$('#processes-page h1')?.focus({preventScroll:true});$('#workspace').scrollIntoView({block:'start',behavior:'instant'});});
}
function openPeople(role=state.roleId){
  if(state.page!=='people')returnContext={...routeState(state),returnContext};
  state.page='people';state.roleId=role;state.playing=false;render();
  requestAnimationFrame(()=>{$('#processes-page h1')?.setAttribute('tabindex','-1');$('#processes-page h1')?.focus({preventScroll:true});$('#workspace').scrollIntoView({block:'start',behavior:'instant'});});
}
function renderSystemContext(){
  const orientation=$('#control-orientation'),taxonomy=TRAIN_CONTROL_TAXONOMY;
  orientation.hidden=state.domain!=='control'||state.view!=='control';
  if(!orientation.hidden)orientation.innerHTML=`<h2>Three routes into train control</h2><p>Choose an architecture family, then examine the functions and equipment it uses. Detection and interlocking connect several families.</p><div class="control-families">${taxonomy.families.map(f=>`<section><h3>${safe(f.label)}</h3><p>${safe(f.summary)}</p><button data-view="${f.views[0]}">Explore ${safe(f.label)} →</button></section>`).join('')}</div><details class="control-taxonomy"><summary>Functions, shared equipment & supplier examples</summary><h3>Functions are questions, not necessarily separate computers</h3>${taxonomy.functions.map(f=>`<p><strong>${safe(f.label)}</strong> — ${safe(f.question)} ${safe(f.qualification)}</p>`).join('')}<h3>Equipment shared across arrangements</h3><div class="shared-device-list">${taxonomy.sharedDevices.map(d=>`<section><button data-component="${d.id}">${safe(d.label)} ↗</button><p>${safe(d.use)}</p></section>`).join('')}</div><h3>Public supplier examples</h3>${taxonomy.supplierExamples.map(e=>`<section class="supplier-example"><h4>${safe(e.supplier)} / ${safe(e.label)}</h4><p>${safe(e.scope)} ${safe(e.lineage||'')}</p>${sourceChips(e.sources)}</section>`).join('')}<button data-people="all" class="text-link">Explore automation and people’s responsibilities →</button></details>`;
  // Roles, responsibilities and work sequences have their own top-level tab.
  const context=$('#people-context');context.hidden=true;context.replaceChildren();
}
function renderConnections(){
  const topology=currentTopology(),electrical=electricalStudy(state.view),show=isConnections(),rep=representationFor(state.view,state.variant);
  $('#presentation-switch').hidden=(!topology&&!electrical)||!rep.equipmentContext;
  $('#presentation-switch [data-presentation="equipment"]').textContent=['journey','dependencies','evidence'].includes(rep.kind)?'Physical context':'Equipment anatomy';
  $('#presentation-switch [data-presentation="connections"]').textContent=electrical?'Electrical principle':rep.kind==='journey'?'Journey & assistance':rep.kind==='dependencies'?'Dependencies':rep.kind==='evidence'?'Evidence & conditions':'Responsibilities & connections';
  $$('#presentation-switch button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.presentation===(show?'connections':'equipment'))));
  $('.workspace-grid').classList.toggle('connections-mode',show);$('#connections-view').hidden=!show;
  $('#connections-view').dataset.view=show?state.view:'';
  if(show){
    const chosen=VIEWS[state.view].variants?.find(v=>v.id===state.variant);
    const rows=topology?.rows;
    $('#connections-view').innerHTML=(electrical?electricalMarkup(state.view):topologyMarkup(topology,state.component))+(topology?.result?`<p class="diagram-result">${safe(topology.result)}</p>`:'')+(rows?`<section class="diagram-outcomes"><h3>What the selected case establishes</h3><table><thead><tr><th>Interface or claim</th><th>Selected condition</th><th>Meaning and limit</th></tr></thead><tbody>${rows.map(row=>`<tr><th>${safe(row[0])}</th><td>${safe(row[1])}</td><td>${safe(row[2])}</td></tr>`).join('')}</tbody></table></section>`:'')+sourceChips(topology?.sources||chosen?.sources||flowFor().sources||[],isPointJourney())+(hasInterfaceContext(state.component)||topology?.interfaceDomain?`<div class="context-jump"><button data-open-interfaces="${safe(topology?.interfaceDomain||getInterfaceContext(state.component,state.view,state.variant).domain)}">Compare control responsibilities & optional interfaces →</button></div>`:'');
    lastTopologyStep='';
  }
  for(const selector of ['.stage','.selection-tools','.model-tools','.model-notes','#exploration-note','.model-parts-key']){
    const element=$(selector);if(!element)continue;if(show){if(element.dataset.beforeConnections===undefined)element.dataset.beforeConnections=String(element.hidden);element.hidden=true;}else if(element.dataset.beforeConnections!==undefined){element.hidden=element.dataset.beforeConnections==='true';delete element.dataset.beforeConnections;}
  }
  syncControls();
}
function renderLearningIndex(){
  state.playing=false;viewer?.setPlaying(false);
  for(const id of ['explorer-page','interfaces-page','processes-page','reference-page'])$(`#${id}`).hidden=true;
  $('#learn-index').hidden=false;
  const groups=LESSON_GROUPS;
  $('#lesson-topics').innerHTML=groups.map(([title,ids],i)=>`<button data-topic="${i}">${safe(title)} <span>${ids.filter(id=>lessonAnswers[id]).length}/${ids.length}</span></button>`).join('');
  $('#learning-paths').innerHTML=groups.map(([title,ids],groupIndex)=>`<section class="learning-path"><h2 tabindex="-1" id="topic-${groupIndex}">${safe(title)}</h2><ul>${ids.map(id=>{const i=TOURS.findIndex(t=>t.id===id),t=TOURS[i];return t?`<li><button data-lesson="${i}"><span class="lesson-number">${String(i+1).padStart(2,'0')}</span><strong>${safe(t.label.replace(/^\d+ · /,''))}</strong>${t.title!==t.label.replace(/^\d+ · /,'')?`<small>${safe(t.title)}</small>`:''}${lessonAnswers[id]?'<span class="lesson-checked">Checked</span>':''}</button></li>`:'';}).join('')}</ul></section>`).join('');
  $$('.main-nav [data-page]').forEach(button=>button.toggleAttribute('aria-current',button.dataset.page==='learn-index'));
  $('.main-nav [data-page="learn-index"]').setAttribute('aria-current','page');
  const skip=$('.skip');skip.setAttribute('href','#learn-index');skip.dataset.contentTarget='#learn-index';skip.textContent='Skip to lessons';
  writeHash();
}
function render(changedView=false){
  if(state.page==='learn-index'){renderLearningIndex();return;}
  $('#learn-index').hidden=true;

  document.body.classList.toggle('point-journey',isPhysicalJourney());
  document.body.classList.toggle('turnout-journey',isTurnoutJourney());
  if(state.page==='explore'){
    if(state.view==='station-networks'){state.page='interfaces';state.controlInterface=normalizeControlState({...state.controlInterface,...getInterfaceContext(state.component,state.view,state.variant)});}
    else{const process=processFor(state.view,state.component,state.variant);if(process){state.page='processes';state.processId=process;state.processStep=processStepFor(state.view,state.variant,state.component)||PROCESS_VIEWS[process].steps[0].id;}}
  }
  if(isInterfacePage()){
    state.playing=false;viewer?.setPlaying(false);renderNavigation();
    if(interfaceExplorer)interfaceExplorer.destroy();
    interfaceExplorer=createControlInterfaceExplorer($('#control-interface-explorer'),{initialState:state.controlInterface,onInspect:showInterfaceConcept,onStateChange:next=>{state.controlInterface=next;historyMode='replace';writeHash();}});
    state.controlInterface=interfaceExplorer.getState();$('#interface-context-return').hidden=!returnContext;$('#interface-context-return').textContent='← Return to '+routeLabel(returnContext);
    if(isInterfaceTour())renderLesson();else $('#interface-lesson').replaceChildren();
    writeHash();return;
  }
  if(interfaceExplorer){interfaceExplorer.destroy();interfaceExplorer=null;}
  if(currentTopology()&&!representationFor(state.view,state.variant).equipmentContext)state.presentation='connections';
  if(!isProcessPage()&&state.page!=='reference'&&!currentTopology()&&!electricalStudy(state.view))state.presentation='equipment';
  const focused=document.activeElement;
  const focusScope=focused?.closest('#model-key-list')?'#model-key-list ':focused?.closest('#component-grid')?'#component-grid ':'';
  const focusKey=focused?.matches('#domains button,#scenario-buttons button,#location-trail button,#model-key-list button,#component-grid button,[data-topology-component],[data-process-step],[data-process],[data-role],[data-people],[data-presentation]')?['domain','view','variant','experiment','sink','processStep','process','role','people','presentation','component','topologyComponent'].find(key=>focused.dataset[key]):null;
  const focusValue=focusKey?focused.dataset[focusKey]:null;
  const restoreFocus=()=>{if(focusKey)focusVisible(`${focusScope}[data-${focusKey.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())}="${focusValue}"]`);};
  if(isProcessPage()){
    state.playing=false;viewer?.setPlaying(false);renderNavigation();$('#lesson-detail').innerHTML='';
    if(state.page==='people')renderPeoplePage($('#processes-page'),state,{sourceChips,parts});
    else{if(state.page==='learn'){state.processId=processFor(state.view,state.component,state.variant);state.processStep=state.processStep||PROCESS_VIEWS[state.processId].steps[0].id;}renderProcessPage($('#processes-page'),state,{sourceChips,parts});if(state.page==='learn'){$('#processes-page .process-content').insertAdjacentHTML('afterbegin',`<div id="process-tour-bar" class="tour-bar">${tourNavigationMarkup('process-tour-select')}</div>`);$('#processes-page .process-content').insertAdjacentHTML('beforeend','<section id="process-lesson" class="process-lesson"></section>');renderLesson();}}
    const content=$('#processes-page .process-content')||$('#processes-page .people-page');if(content)content.insertAdjacentHTML('afterbegin',`<button class="process-return" data-return-explore>← ${returnContext?'Return to '+safe(routeLabel(returnContext)):'Explore the railway'}</button>`);
    writeHash();restoreFocus();return;
  }
  const returningToPhysical=$('#explorer-page').hidden&&state.page!=='reference';
  // A hidden canvas has no usable viewport. Expose it before any camera fit;
  // then fit once more after layout when returning from a functional surface.
  if(state.page!=='reference')$('#explorer-page').hidden=false;
  $('#processes-page').innerHTML='';if(!viewer&&!loadingViewer&&state.page!=='reference')queueMicrotask(startViewer);syncViewer(changedView);chooseVisibleRepresentative();renderNavigation();renderDetail();renderScenario();renderLesson();renderSystemContext();if(state.page==='reference'){if(state.referenceId){$('#reference-search').value='';$('#reference-domain').value='all';}renderReference();restoreReferenceEntry();}syncControls();renderConnections();renderPointJourney();rebuildLabels();writeHash();
  if(returningToPhysical){const openedView=state.view;requestAnimationFrame(()=>{if(viewer&&state.view===openedView&&!isInterfacePage()&&!isProcessPage()&&state.page!=='reference'){viewer.resize();viewer.frameModel?.();updateLabels();}});}
  restoreFocus();
}
function setPage(page){
  if(page==='learn-index'){
    state.trip=null;state.page=page;render();
    $('#learn-index-title').focus({preventScroll:true});$('#learn-index').scrollIntoView({block:'start',behavior:'instant'});return;
  }
  if(page==='interfaces'){openInterfaces();return;}
  if(page==='explore'&&processFor(state.view,state.component,state.variant)){if(returnContext?.page==='explore'||returnContext?.page==='learn')returnToContext();else setDomain(state.domain);return;}
  if(page==='processes'){openProcess(state.processId);return;}
  if(page==='people'){openPeople();return;}
  if(page==='reference'){
    if(state.page!=='reference')returnContext={...routeState(state),returnContext};
    state.referenceId=null;state.referenceKind=null;
    $('#reference-search').value='';$('#reference-domain').value='all';
  }
  state.page=page;
  if(page==='learn')applyLesson(true);
  else {render();if(page!=='reference')requestAnimationFrame(()=>viewer?.resize());$('#workspace').scrollIntoView({block:'start',behavior:'instant'});}
}
function setDomain(id){
  const d=DOMAINS.find(d=>d.id===id);if(!d)return;
  returnContext=null;configurationEffect='';allComponents=false;state.instanceId=null;state.functionalPath=null;state.workspace=null;state.studyId=null;state.allInstances=false;
  state={...state,page:'explore',domain:id,view:d.view,component:d.component,scenario:'nominal',mode:['power','vehicle'].includes(id)?'motoring':'coasting',cutaway:cutawayFor(d.view),variant:defaultVariant(d.view),exploded:0,explodeScope:'all'};
  state.presentation=preferredPresentation(state.view,state.variant);syncPlatform();
  state.technology=technologyForView(state.technology,state.view,state.variant);render(true);orientToView();announce(d.label);
}
function setView(id,requestedCase){
  if(!VIEWS[id])return;
  if(state.page==='learn')state.page='explore';
  if(id!==state.view){state.instanceId=null;state.functionalPath=null;state.studyId=null;state.allInstances=false;state.exploded=0;state.explodeScope='all';}
  if(id==='station-networks'){openInterfaces({domain:'building'});return;}if(PROCESS_REDIRECTS[id]){openProcess(PROCESS_REDIRECTS[id]);return;}state.page='explore';
  state.domain=domainForView(id,DOMAINS,state.domain)?.id||state.domain;allComponents=false;configurationEffect='';
  const selected=VIEWS[id].variants?.find(v=>v.id===requestedCase);
  state.view=id;state.variant=selected?.id||defaultVariant(id);
  if(id==='platform-interface'&&!platformVariantAvailable(state.variant,state.platformEdge))state.platformEdge='full-height';
  if(selected){state.playing=false;viewer?.setPlaying(false);viewer?.setPhase(0);}
  state.scenario='nominal';state.mode=['power','vehicle'].includes(state.domain)?'motoring':'coasting';state.exploded=0;state.cutaway=cutawayFor(id);
  state.presentation=preferredPresentation(id,state.variant);state.component=selected?.component||VIEWS[id].component;syncPlatform();
  state.technology=technologyForView(state.technology,id,state.variant);viewer?.setTechnology(state.technology);
  const candidates=viewer?.getComponentIds(id)||[];
  if(!candidates.includes(targetFor(state.component)))state.component=VIEWS[id].component;
  viewer?.setView(id);viewer?.setInspectionMode?.('assembled');viewer?.setCutaway(state.cutaway);viewer?.setVariant(state.variant);chooseVisibleRepresentative();render(!viewer);orientToView();
}
function orientToView(){requestAnimationFrame(()=>{const title=$('#scene-title');title?.setAttribute('tabindex','-1');title?.focus({preventScroll:true});$('#workspace')?.scrollIntoView({block:'start',behavior:'instant'});});}
function chooseVisibleRepresentative(){
  if(isConnections()&&currentTopology()?.nodes.some(n=>n.component===state.component)||OCC_INFORMATION_BY_VIEW[state.view]?.includes(state.component))return;
  if(!viewer)return;const visible=viewer.getVisibleComponentIds();if(equipmentInView(state.component)&&visible.includes(targetFor(state.component)))return;
  const config=VIEWS[state.view],variant=config.variants?.find(x=>x.id===state.variant);
  const candidates=[variant?.component,config.component,...activeDomain().parts,...CONCEPTS.map(c=>c.id)];
  const candidate=candidates.find(id=>parts.has(id)&&equipmentInView(id)&&visible.includes(targetFor(id)));if(candidate){state.component=candidate;viewer.setSelected(targetFor(candidate));}
}
function selectComponent(id,{explore=state.page!=='learn',focus=false,primary=false,instanceId=null}={}){
  if(!parts.has(id))return;if(interfaceConceptIds.has(id)||viewFor(id)==='station-networks'){openInterfaces(getInterfaceContext(id));showInterfaceConcept(id);return;}const process=processFor(primary?viewFor(id):null,id);if(process){openProcess(process,processStepFor(viewFor(id),variantFor(id,viewFor(id)),id));return;}
  if(instanceId)state.instanceId=instanceId;else if(id!==state.component){state.instanceId=null;state.allInstances=false;}
  const origin=routeState(state),oldView=state.view,oldDomain=state.domain;
  const staysInDiagram=!primary&&isConnections()&&Boolean(currentTopology()?.nodes.some(n=>n.component===id)||electricalStudy(state.view)&&viewer?.getComponentIds(state.view).includes(targetFor(id)));
  const destinationView=primary||!staysInDiagram&&!viewer?.getComponentIds(state.view).includes(targetFor(id))?viewFor(id):state.view;
  if(!destinationView.startsWith('power-'))state.electrification=electrificationForComponent(state.electrification,id);viewer?.setElectrification?.(state.electrification);
  state.technology=technologyForComponent(state.technology,id);viewer?.setTechnology(state.technology);
  const wasVisible=viewer?.getVisibleComponentIds().includes(targetFor(id));
  if(explore)state.page='explore';state.component=id;
  state.view=destinationView;
  if(state.view==='station'&&id==='platform-screen-door'&&state.platformEdge==='open')state.platformEdge='full-height';
  if(state.view!==oldView){state.exploded=0;state.explodeScope='all';state.functionalPath=null;state.studyId=null;state.allInstances=false;state.domain=domainForView(state.view,DOMAINS,domainFor(id).id)?.id||domainFor(id).id;returnContext=origin;allComponents=false;}
  if(!staysInDiagram&&(oldView!==state.view||!wasVisible)){const desired=variantFor(id,state.view);state.variant=VIEWS[state.view].variants?.some(x=>x.id===desired)?desired:defaultVariant(state.view);}
  syncPlatform({fromComponent:true});if(oldView!==state.view)state.presentation=preferredPresentation(state.view,state.variant);
  state.technology=technologyForView(state.technology,state.view,state.variant);
  if(oldDomain!==state.domain&&state.page!=='learn'){state.scenario='nominal';state.mode=['power','vehicle'].includes(state.domain)?'motoring':'coasting';}
  if(oldView!==state.view||!wasVisible&&!staysInDiagram)state.cutaway=cutawayFor(state.view)||state.view==='vehicle';
  render(oldView!==state.view);
  if(focus)viewer?.focusComponent(targetFor(id));if(oldView!==state.view)orientToView();
  $('#search-results').hidden=true;$('#component-search').value='';
  announce(parts.get(id).label);
}
function applyLesson(doRender=true){
  const t=TOURS[state.lesson],a=t.action;state.trip=null;
  state.instanceId=null;state.functionalPath=null;state.studyId=null;state.allInstances=false;state.explodeScope='all';state.workspace=null;state.playing=false;
  if(t.id==='point-proof')state.pointPhase=0;
  if(t.id==='turnout-wheels'){state.turnoutPhase=0;state.turnoutDetail=false;}
  state={...state,presentation:a.presentation||preferredPresentation(a.view||t.view,a.variant||defaultVariant(a.view||t.view)),page:'learn',domain:t.domain,view:a.view||t.view,component:a.component||t.component,mode:a.mode||'motoring',scenario:a.scenario||'nominal',cutaway:a.cutaway??cutawayFor(t.view),variant:a.variant||defaultVariant(a.view||t.view),exploded:typeof a.exploded==='number'?a.exploded:a.exploded ? 0.35 : 0};
  if(a.platformEdge)state.platformEdge=a.platformEdge;if(a.platformSensor)state.platformSensor=a.platformSensor;syncPlatform({fromComponent:true});
  state.technology=technologyForView(technologyForComponent(normalizeTechnology(a.technology||{},state.technology),state.component),state.view,state.variant);
  if(state.scenario==='radio-loss'&&!['loop','radio'].includes(state.technology.control))state.technology={...state.technology,control:'radio'};
  if(state.scenario==='regen-limited')state.sink='resistor';
  const lessonProcess=processFor(state.view,state.component,state.variant);
  if(lessonProcess){state.processId=lessonProcess;state.processStep=a.processStep||processStepFor(state.view,state.variant,state.component)||PROCESS_VIEWS[lessonProcess].steps[0].id;}
  if(isInterfaceTour()){
    state.controlInterface=normalizeControlState({...getInterfaceContext(state.component,state.view,state.variant),...a.interfaces});
    state.instanceId=null;state.functionalPath=null;state.allInstances=false;state.studyId=null;state.workspace=null;state.exploded=0;
  }
  if(t.id==='configuration-evidence'){state.processId='configuration-change';state.processStep='verify';}
  if(a.electrification)state.electrification=normalizeElectrification(a.electrification);
  if(t.id==='odometry-error'){$('#sensor-error').value=10;updateSensor();}
  if(doRender){render(true);requestAnimationFrame(()=>{if(!isProcessPage()&&!isInterfacePage())viewer?.resize();const heading=$(isInterfaceTour()?'#interfaces-page h2':isProcessPage()?'#processes-page h1':'#scene-title');heading?.setAttribute('tabindex','-1');heading?.focus({preventScroll:true});$('#workspace').scrollIntoView({block:'start',behavior:'instant'});});}
}
function updateSensor(){const error=Number($('#sensor-error').value);$('#sensor-error-value').textContent=`${error>0?'+':''}${error}%`;$('#wheel-estimate').textContent=`${wheelEstimate(error).toFixed(0)} m`;}
function searchViews(){
  const q=$('#view-search').value.trim().toLowerCase(),results=$('#view-results');
  $('#domains').hidden=Boolean(q);results.hidden=!q;
  if(!q){results.replaceChildren();return;}
  const matches=Object.entries(VIEWS).filter(([id,view])=>!PROCESS_REDIRECTS[id]&&`${view.label} ${domainForView(id,DOMAINS)?.label||''}`.toLowerCase().includes(q));
  results.innerHTML=matches.length?`<p class="view-search-count" role="status">${matches.length} matching ${matches.length===1?'view':'views'}</p>`+matches.map(([id,view])=>`<button data-view="${id}"><strong>${safe(view.label)}</strong><small>${safe(domainForView(id,DOMAINS)?.label||'')}</small></button>`).join(''):'<p role="status">No views found. Try a place or system name.</p>';
}
function searchComponents(){
  const q=$('#component-search').value.trim().toLowerCase();
  if(!q){$('#search-results').hidden=true;return;}
  const matches=CONCEPTS.filter(c=>`${c.label} ${c.summary} ${c.id}`.toLowerCase().includes(q)).slice(0,8);
  $('#search-results').innerHTML=matches.map(c=>`<button data-component="${c.id}"><strong>${safe(c.label)}</strong><small>${safe(domainFor(c.id).label)}</small></button>`).join('')||'<p style="padding:10px;font-size:12px">No matches. Try a component name.</p>';
  $('#search-results').hidden=false;
}
function openSources(sourceId){
  const version=document.querySelector('meta[name="application-version"]')?.content;
  $('#dialog-title').textContent=sourceId?'Public reference':'About this atlas'+(version?' · v'+version:'');
  const records=sourceId?[sources.get(sourceId)].filter(Boolean):SOURCES;
  $('#dialog-body').innerHTML=(sourceId?'':ABOUT_HTML+`<p><button id="reset-progress" class="open-in-model">Reset guided-tour progress on this device</button></p><h3>Public references</h3><p><a href="./reading.html">Open the complete reading directory →</a></p>`)+records.map(s=>`<section class="source-record ${sourceId?'highlight':''}"><span class="source-id">${safe(s.publisher)}</span><h3>${safe(s.title)}</h3><p>${safe(s.description)}</p><p><small>${safe(s.scope)}</small></p>${accessNote(s.id)}<a href="${safe(s.url)}" target="_blank" rel="noopener">Read the public source ↗</a>${relatedReadings(s.id)}</section>`).join('');
  $('#about-dialog').showModal();$('#dialog-body').scrollTop=0;
}

function pinIds(){if(state.view==='railway')return Object.keys(NETWORK_EXPLORER_LABELS);if(isTurnoutJourney())return state.turnoutDetail?['track-crossing-nose','track-wing-rail','track-check-rail','track-wheelset']:['track-switch-rail','track-frog','track-wheelset'];if(isPointJourney()&&state.view==='switch-drive')return ['track-point-machine','track-switch-rail','track-point-detection','track-stock-rail'];return viewer?.getComponentIds(state.view).filter(id=>parts.has(id)&&equipmentInView(id)&&!['network-overview','depot-layout','operations-centre'].includes(id))||[];}
function modelNumber(id){const index=pinIds().indexOf(targetFor(id));return index<0?'·':String(index+1).padStart(2,'0');}

// Label nodes remain stable between frames so keyboard focus survives camera motion.
function networkDestinationButtons(){
  return Object.entries(NETWORK_EXPLORER_LABELS).map(([id,[label,detail]],i)=>`<button class="route-key-item" data-destination="${id}"><span class="key-number">${String(i+1).padStart(2,'0')}</span><span><strong>${safe(label)}</strong><small>${safe(detail)}</small></span><span aria-hidden="true">→</span></button>`).join('');
}
function renderModelKey(visibleIds=[],selected=targetFor(state.component)){
  const network=state.view==='railway',host=$('#model-key-list');
  $('#parts-key-title').parentElement.hidden=network;
  const tiles=network?'':visibleIds.map(id=>`<button class="part-key-item" data-component="${id}" aria-pressed="${id===selected}"><span class="part-key-number" aria-hidden="true">${String(labelElements.get(id).number).padStart(2,'0')}</span><span class="part-key-label">${safe(shortLabels[id]||parts.get(id).label)}</span></button>`).join('');
  if(host.dataset.tiles!==tiles){host.innerHTML=tiles;host.dataset.tiles=tiles;}
  $('#parts-key-title').textContent='Parts you can inspect';
  $('#model-key-note').textContent=visibleIds.length?'Choose a named part. Unlisted shapes give context in this view.':'No named model parts available. Use the field guide or Find anything.';
}
const unpinnedParts=new Set(['secondary-suspension','axle-disc-brake','rectifier-cabinet','jm-axial-fan']);
function rebuildLabels(){
  if(!viewer){renderModelKey();return;}
  const layer=$('#model-labels'),ids=pinIds();
  for(const [id,nodes] of labelElements){if(!ids.includes(id)){nodes.button.remove();labelElements.delete(id);}}
  for(const [index,id] of ids.entries()){
    let nodes=labelElements.get(id);
    if(!nodes){const button=document.createElement('button');button.className='model-pin';button.dataset.component=id;button.title=parts.get(id).label;layer.append(button);nodes={button};labelElements.set(id,nodes);}
    nodes.number=index+1;nodes.button.textContent=isTurnoutJourney()?({'track-switch-rail':'Switch','track-frog':'Crossing','track-crossing-nose':'Nose','track-wing-rail':'Wing rails','track-check-rail':'Check rail','track-wheelset':'Wheels'}[id]||parts.get(id).label):String(index+1).padStart(2,'0');nodes.button.setAttribute('aria-label',`${index+1}. Inspect ${parts.get(id).label}`);
  }
  const visible=new Set(viewer.getVisibleComponentIds()),selected=targetFor(state.component);
  const visibleIds=ids.filter(id=>visible.has(id));
  const canPin=state.view!=='depot-train-fit'&&!(state.view==='depot-workshop'&&state.variant==='u2000')&&visibleIds.some(id=>!unpinnedParts.has(id));
  $('#toggle-pins').hidden=!canPin;
  $('#label-density').closest('label').hidden=!canPin;
  renderModelKey(visibleIds,selected);
  updateLabels();
}
function updateLabels(){
  if(!viewer||state.page==='reference'||state.page==='learn-index'||isProcessPage()||isInterfacePage()||isConnections())return;
  const width=$('#viewer').clientWidth,height=$('#viewer').clientHeight;
  const selected=targetFor(state.component),preferred=new Set(activeDomain().parts.map(targetFor));
  const priorities=state.view==='railway'?new Set(['network-station','network-depot','network-control-centre','network-substation','network-train','network-turnback']):state.view==='operations-centre'?new Set(['operations-equipment-room','occ-shared-display','occ-console','operations-radio-dispatch','occ-cable-route']):preferred;
  const canPin=!$('#toggle-pins').hidden;
  const points=(canPin?viewer.getComponentScreenPositions():[])
    .filter(p=>!unpinnedParts.has(p.id)&&labelElements.has(p.id)&&(state.labelMode!=='selected'||p.id===selected))
    .sort((a,b)=>(a.id===selected?-1000:priorities.has(a.id)?-100:0)-(b.id===selected?-1000:priorities.has(b.id)?-100:0)||labelElements.get(a.id).number-labelElements.get(b.id).number);
  // On small mechanisms a marker can cover the contact or the passing
  // axle. Keep the named key available and permit an explicit override.
  const autoClear=!pinPreference&&(state.playing||width<500&&['train-detection','switch-drive','turnout','crossing','adhesion','rail-fastening'].includes(state.view));
  const showPins=canPin&&state.labels&&!autoClear;
  $('#toggle-pins').setAttribute('aria-pressed',String(showPins));
  $('#toggle-pins').textContent=showPins?'Hide pins':'Show pins';
  $('#label-density').value=showPins?state.labelMode:'off';
  const positions=showPins?placeModelPins(points,{width,height,top:12,bottom:(getComputedStyle($('.stage-footer')).position==='absolute'?$('.stage-footer').getBoundingClientRect().height:0)+10,radius:isTurnoutJourney()?38:matchMedia('(pointer:coarse)').matches?18:15,limit:state.labelMode==='selected'?1:width<500?5:12}):[];
  const placed=new Set(positions.map(p=>p.id));
  for(const [id,{button}] of labelElements)button.hidden=!placed.has(id);
  for(const p of positions){const {button}=labelElements.get(p.id);button.hidden=false;button.style.left=`${p.x}px`;button.style.top=`${p.y}px`;button.classList.toggle('selected',p.id===selected);button.setAttribute('aria-pressed',String(p.id===selected));}
  $$('#model-key-list button[data-component]').forEach(button=>{
    button.setAttribute('aria-pressed',String(button.dataset.component===selected));button.classList.toggle('pin-visible',placed.has(button.dataset.component));
  });
  if($('#model-key-note')){
    if(state.view!=='railway'&&$('#model-key-list').childElementCount)$('#model-key-note').textContent=canPin&&!showPins?'Pins are hidden. Select a part here or choose Show pins.':'Choose a named part. Unlisted shapes give context in this view.';
  }
}
function labelLoop(time){labelFrame=requestAnimationFrame(labelLoop);if(!document.hidden&&state.page!=='reference'&&state.page!=='learn-index'&&!isInterfacePage()&&!isProcessPage()&&time-lastLabelTime>150){updateLabels();updateMotionGuide();lastLabelTime=time;}}
async function startViewer(){
  if(loadingViewer||viewer||isInterfacePage()||isProcessPage()||state.page==='reference'||state.page==='learn-index')return;loadingViewer=true;$('#model-error').hidden=true;
  try{
    const {createViewer}=await import('./viewer.js?v=anatomy-depth-8');
    viewer=createViewer($('#viewer'),{initialView:state.view,realistic:!illustratedOnly,onSelect:(id,metadata={})=>{rememberCurrentEntry();historyMode='push';selectComponent(id,{instanceId:metadata.instanceId});},onReady:info=>{
      rendererStatus=info.renderer;
      if(rendererStatus==='colorfigures'&&!illustratedOnly){
        $('#model-style').value='illustrated';
        $('#model-style option[value=studio]').textContent='Retry Studio 3D';
      }
      $('#loading')?.remove();
    },onError:()=>{$('#model-error').hidden=false;}});
    syncViewer(true);chooseVisibleRepresentative();render();rebuildLabels();syncControls();if(!labelFrame)labelFrame=requestAnimationFrame(labelLoop);
  }catch(error){$('#loading')?.remove();$('#model-error').hidden=false;console.error('The 3D renderer could not start.',error);}
  finally{loadingViewer=false;}
}

document.addEventListener('click',event=>{
  const skip=event.target.closest('a.skip');if(skip){event.preventDefault();const page=$(skip.dataset.contentTarget||'#workspace');const target=page?.querySelector('h1,h2')||page;target?.setAttribute('tabindex','-1');target?.focus({preventScroll:true});target?.scrollIntoView({block:'start',behavior:'instant'});return;}
  const diagramNode=event.target.closest('[data-topology-component]');if(diagramNode){const nodeId=diagramNode.dataset.topologyNode;rememberCurrentEntry();historyMode='push';selectComponent(diagramNode.dataset.topologyComponent);focusVisible(`[data-topology-node="${nodeId}"]`);return;}
  const b=event.target.closest('button');if(!b)return;
  rememberCurrentEntry();
  historyMode=b.matches('[data-turnout-chapter],[data-turnout-start],[data-point-chapter],[data-point-start],[data-open-interfaces],[data-return-explore],#interface-context-return,#previous-view,#next-view,[data-process],[data-process-step],[data-role],[data-people],[data-presentation],[data-page],[data-domain],[data-view],[data-workspace],[data-workspace-view],[data-inspect-view],[data-variant],[data-component],[data-explore-component],[data-reference],[data-reading-guide],[data-lesson],[data-experiment],[data-sink],[data-destination],#return-context,#inspect-propulsion,#inspect-control,#lesson-action,#previous-lesson,#next-lesson')?'push':'replace';
  if(b.matches('[data-domain],[data-view],[data-workspace],[data-workspace-view]')){$('.railway-navigation').classList.remove('is-open');$('#navigator-toggle').setAttribute('aria-expanded','false');$('#view-search').value='';searchViews();}
  if(b.hasAttribute('data-open-trips')){
    state.playing=false;viewer?.setPlaying(false);
    $('#journey-dialog').showModal();
  }
  else if(b.hasAttribute('data-close-trips'))$('#journey-dialog').close();
  else if(b.hasAttribute('data-trip-focus'))showTarget('#trip-copy h2');
  else if(b.dataset.road){
    selectRoad(b.closest('figure'),b.dataset.road);
    if(state.view==='depot-overview')viewer?.traceDepotRoad?.(b.dataset.road);
  }
  else if(b.dataset.trip)startTrip(b.dataset.trip);
  else if(b.hasAttribute('data-leave-trip')){historyMode='push';state.trip=null;returnToContext();}
  else if(b.dataset.topic!==undefined){const heading=$('#topic-'+b.dataset.topic);heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});}
  else if(['jump-parts','jump-reading','jump-quiz'].includes(b.id)){
    const target=$(b.id==='jump-quiz'?'#lesson-detail .question':b.id==='jump-reading'?'#component-detail':state.view==='railway'?'#study-orientation':isConnections()?'.component-section':'.parts-key');
    if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start'});}
  }
  else if(b.hasAttribute('data-tour-collection')){setPage('learn-index');}
  else if(b.id==='open-navigator'||b.id==='sidebar-find'){navigationSearch.open();}
  else if(b.hasAttribute('data-tour-lesson')){const heading=$('#interface-lesson h3');heading?.focus({preventScroll:true});heading?.scrollIntoView({block:'start',behavior:'instant'});}
  else if(b.hasAttribute('data-point-start')){const end=b.dataset.pointEnd;state.lesson=TOURS.findIndex(t=>t.id==='point-proof');applyLesson(false);if(end)state.pointPhase=end==='B'?1:0;render(true);orientToView();}
  else if(b.hasAttribute('data-turnout-start')){const detail=state.view==='crossing',pointOrigin=isPointJourney();if(pointOrigin)returnContext={...routeState(state),returnContext};const route=pointOrigin?(pointMachineState(state.view==='interlocking'?1:phaseFraction(viewer?.getPhase?.()||0),state.variant).indication==='B'?'diverging':'straight'):state.view==='turnout'&&state.variant==='diverging'?'diverging':'straight';state.lesson=TOURS.findIndex(t=>t.id==='turnout-wheels');applyLesson(false);state.variant=route;state.turnoutDetail=detail;render(true);orientToView();}
  else if(b.dataset.turnoutChapter){openTurnoutChapter(b.dataset.turnoutChapter);}
  else if(b.dataset.pointChapter){openPointChapter(b.dataset.pointChapter);}
  else if(b.id==='point-previous')stepSequence(-1);
  else if(b.id==='point-next')stepSequence(1);
  else if(b.dataset.openInterfaces){openInterfaces({domain:b.dataset.openInterfaces});}
  else if(b.id==='interface-context-return'||b.hasAttribute('data-return-explore')){returnToContext();}
  else if(b.id==='previous-view'||b.id==='next-view'){const sequence=learningViewSequence(),i=sequence.indexOf(state.view),next=sequence[i+(b.id==='next-view'?1:-1)];if(next)setView(next);}
  else if(b.dataset.workspace){const route=workspaceRoute(b.dataset.workspace);if(route){state.workspace=b.dataset.workspace;state.studyId=null;setView(route);}}
  else if(b.dataset.workspaceView){const origin=routeState(state),selected=state.component;state.workspace=b.dataset.workspaceOwner;setView(b.dataset.workspaceView);returnContext=origin;if(state.page==='explore'&&viewer?.getComponentIds(state.view).includes(targetFor(selected)))selectComponent(selected);else render();}
  else if(b.id==='navigator-toggle'){const open=$('.railway-navigation').classList.toggle('is-open');b.setAttribute('aria-expanded',String(open));}
  else if(b.hasAttribute('data-detail-jump'))$('#jump-reading').click();
  else if(b.id==='read-selection'){const heading=$('#component-detail h2');heading?.setAttribute('tabindex','-1');heading?.focus();heading?.scrollIntoView({block:'start',behavior:'instant'});}
  else if(b.id==='component-scope'){allComponents=!allComponents;renderDetail();}
  else if(b.id==='focus-selection'){labelLayoutKey='';viewer?.frameSelection?.(targetFor(state.component));syncControls();updateLabels();}
  else if(b.id==='isolate-selection'){const current=viewer?.getExplorationState?.();viewer?.setIsolation?.(current?.isolation?null:targetFor(state.component));renderDetail();syncControls();rebuildLabels();}
  else if(b.id==='inspect-assembly'){const current=viewer?.getExplorationState?.();if(current?.explodeScope==='selected'&&current?.exploded>0)viewer?.restoreExploration?.();else viewer?.inspectAssembly?.(targetFor(state.component));state.cutaway=viewer?.getCutaway?.()||false;state.playing=false;renderDetail();syncControls();rebuildLabels();rememberCurrentEntry();}
  else if(b.dataset.inspectionProgress){viewer?.setExploded(Number(b.dataset.inspectionProgress));syncControls();updateLabels();rememberCurrentEntry();}
  else if(b.id==='restore-context'){viewer?.restoreExploration?.();state.cutaway=viewer?.getCutaway?.()||false;renderDetail();syncControls();rebuildLabels();rememberCurrentEntry();}
  else if(b.id==='larger-model'){const expanded=$('.explorer-shell').classList.toggle('model-expanded');b.setAttribute('aria-pressed',String(expanded));b.textContent=expanded?'Standard model size':'Larger model';requestAnimationFrame(()=>{viewer?.resize();viewer?.frameModel?.();syncControls();updateLabels();});}
  else if(b.id==='return-context'){returnToContext();}
  else if(b.dataset.process)openProcess(b.dataset.process);
  else if(b.dataset.processStep){state.processStep=b.dataset.processStep;render();}
  else if(b.dataset.role){openPeople(b.dataset.role);}
  else if(b.dataset.people){openPeople();}
  else if(b.dataset.presentation){state.presentation=b.dataset.presentation;state.playing=false;viewer?.setPlaying(false);render();if(state.presentation==='equipment')requestAnimationFrame(()=>viewer?.resize());}
  else if(b.id==='inspect-electrification'){returnContext=routeState(state);setView('electrification');}
  else if(b.dataset.destination)openDestination(b.dataset.destination);
  else if(b.dataset.page)setPage(b.dataset.page);
  else if(b.dataset.domain)setDomain(b.dataset.domain);
  else if(b.dataset.view)setView(b.dataset.view);
  else if(b.dataset.inspectView){const origin=routeState(state),selected=state.component;setView(b.dataset.inspectView);returnContext=origin;if(state.page==='explore'&&viewer?.getComponentIds(state.view).includes(targetFor(selected)))selectComponent(selected,{explore:true});else render();}
  else if(b.dataset.variant){const process=processFor(state.view,null,b.dataset.variant);if(process){openProcess(process,processStepFor(state.view,b.dataset.variant));return;}if((state.view==='operations-centre'||state.view==='occ-workplace')&&b.dataset.variant==='handover'){openProcess('duty-handover');return;}if(state.view==='operations-centre'&&b.dataset.variant==='incident'){openProcess('incident-coordination');return;}configurationEffect='';if(isTurnoutJourney()){state.turnoutPhase=0;state.playing=false;}if(isPointJourney()&&state.view==='switch-drive')state.pointPhase=phaseFraction(viewer?.getPhase?.()||0);state.variant=b.dataset.variant;if(state.view==='railway')state.component='network-overview';if(state.view==='train-detection'){state.playing=false;viewer?.setPlaying(false);viewer?.setPhase(0);}syncPlatform();const representative=VIEWS[state.view].variants?.find(x=>x.id===state.variant)?.component;if(parts.has(representative))state.component=representative;state.technology=technologyForView(state.technology,state.view,state.variant);state.scenario='nominal';viewer?.setTechnology(state.technology);viewer?.setVariant(state.variant);chooseVisibleRepresentative();render();if(isTurnoutJourney()){viewer?.frameTurnout?.(state.turnoutDetail);announce('Route selected. Wheelset returned to the approach.');}else viewer?.frameVariant?.();if(['substation-building','operations-centre','occ-workplace'].includes(state.view))$('#scenario-buttons [aria-pressed=true]')?.focus({preventScroll:true});}
  else if(b.dataset.component){const nodeId=b.dataset.connectionNode;selectComponent(b.dataset.component,{primary:Boolean(b.closest('#search-results'))});if(nodeId)focusVisible(`[data-connection-node="${nodeId}"]`);}
  else if(b.dataset.source)openSources(b.dataset.source);
  else if(b.dataset.camera){labelLayoutKey='';viewer?.setCameraPreset(b.dataset.camera);syncControls();updateLabels();}
  else if(b.dataset.studyMoment!==undefined)seekSequence(Number(b.dataset.studyMoment));
  else if(b.dataset.motionPhase!==undefined){seekSequence(Number(b.dataset.motionPhase));if(isPhysicalJourney()&&matchMedia('(max-width:740px)').matches)$('#point-current').scrollIntoView({block:'start',behavior:'instant'});}
  else if(b.id==='quick-step'){
    if(!canAnimateState()||!viewer)return;
    if(viewer.getPhase()>=5)seekSequence(0);else stepSequence(1);
    announce($('#motion-caption').textContent||'Sequence advanced');
    (isPointJourney()&&state.view==='switch-drive'||isTurnoutJourney()?$('#point-current'):$('#motion-caption')).scrollIntoView({block:'nearest',behavior:'instant'});
  }
  else if(b.id==='motion-previous')stepSequence(-1);
  else if(b.id==='motion-next')stepSequence(1);
  else if(b.dataset.focus){if(state.presentation==='connections'){state.presentation='equipment';render();requestAnimationFrame(()=>{viewer?.resize();viewer?.focusComponent(b.dataset.focus);syncControls();labelLayoutKey='';updateLabels();});}else{viewer?.focusComponent(b.dataset.focus);syncControls();labelLayoutKey='';updateLabels();}}
  else if(b.dataset.exploreComponent){selectComponent(b.dataset.exploreComponent,{explore:true,focus:false,primary:true});$('#workspace').scrollIntoView({block:'start'});}
  else if(b.dataset.reference)openReference(b.dataset.reference);
  else if(b.dataset.readingGuide)openReference(b.dataset.readingGuide,true);
  else if(b.dataset.lesson!==undefined){state.lesson=Number(b.dataset.lesson);applyLesson();}
  else if(b.dataset.experiment){state=applyExperiment(state,b.dataset.experiment);if(b.dataset.experiment==='door-open')state.component='door-control';render();announce(flowFor().title);}
  else if(b.dataset.sink){state.sink=b.dataset.sink;state.scenario=b.dataset.sink==='resistor'?'regen-limited':'nominal';render();}
  else if(b.id==='inspect-propulsion')openTechnologyModel('propulsion');
  else if(b.id==='inspect-control')openTechnologyModel('control');
  else if(b.id==='lesson-action'||b.hasAttribute('data-launch-lesson'))launchLesson();
  else if(b.hasAttribute('data-to-quiz'))showTarget('#quiz-title');
  else if(b.id==='check-answer'){
    const t=TOURS[state.lesson],checked=$('input[name="quiz-answer"]:checked');
    if(!checked){showFeedback(false,null);return;}
    const choice=Number(checked.value),correct=choice===t.answer;quizSelections[t.id]=choice;lessonAttempts[t.id]=(lessonAttempts[t.id]||0)+1;
    if(correct)lessonAnswers[t.id]=true;saveProgress();showFeedback(correct,choice);$('#quiz-feedback').focus();renderNavigation();
  }else if(b.id==='previous-lesson'){state.lesson=Math.max(0,state.lesson-1);applyLesson();}
  else if(b.id==='next-lesson'){if(state.lesson<TOURS.length-1){state.lesson++;applyLesson();}else setPage('explore');}
  else if(b.id==='play'||b.id==='quick-play'){if(!canAnimateState())return;if(electricalStudy(state.view)&&!isConnections()){state.presentation='connections';render();}state.playing=viewer?.setPlaying(!state.playing)||false;syncControls();if(isPhysicalJourney())writeHash();}
  else if(b.id==='reset-scene'){labelLayoutKey='';viewer?.resetCamera();syncControls();}
  else if(b.id==='about-button')openSources();
  else if(b.id==='close-dialog')$('#about-dialog').close();
  else if(b.id==='reset-progress'){forecast.clear();forecastOpen.clear();lessonAnswers={};lessonAttempts={};quizSelections={};saveProgress();$('#about-dialog').close();render();announce('Learning progress reset on this device.');}
  else if(b.id==='retry-model'){if(viewer)location.reload();else startViewer();}
});
function openDestination(id){
  const route=NETWORK_DESTINATIONS[id];if(!route)return;
  if(route.view==='station-networks'){openInterfaces({domain:'building'});return;}
  returnContext=routeState(state);allComponents=false;configurationEffect='';
  state={...state,...route,page:'explore',scenario:'nominal',mode:'coasting',variant:route.variant||defaultVariant(route.view),exploded:0,cutaway:cutawayFor(route.view)};
  state.presentation=preferredPresentation(state.view,state.variant);syncPlatform();state.technology=technologyForView(state.technology,state.view,state.variant);render(true);orientToView();announce(VIEWS[state.view].label);
}
function openTechnologyModel(kind){
  const route=kind==='control'?controlRoute(state.technology.control):{view:'bogie',variant:'default',component:state.technology.propulsion==='rotary'?'rotary-traction-motor':'lim-primary'};
  if(route.view!==state.view)returnContext=routeState(state);
  allComponents=false;
  state={...state,...route,page:'explore',domain:domainFor(route.component).id,scenario:'nominal',mode:'coasting',exploded:0,cutaway:cutawayFor(route.view)};render(true);
}
function changeTechnology(kind,value){
  if(!technologyControlsFor(state.view)[kind])return;
  rememberCurrentEntry();historyMode='push';
  state.technology=normalizeTechnology({...state.technology,[kind]:value});
  configurationEffect=(kind==='propulsion'?PROPULSION_EFFECTS:CONTROL_EFFECTS)[value];
  state.scenario='nominal';viewer?.setTechnology(state.technology);
  const hidden=viewer&&!viewer.getVisibleComponentIds().includes(targetFor(state.component));
  if(hidden&&kind==='propulsion')state.component=state.technology.propulsion==='rotary'?'rotary-traction-motor':'lim-primary';
  chooseVisibleRepresentative();render();announce(configurationEffect);
}

$('#electrification-choice').innerHTML=ELECTRIFICATION_CHOICES.map(x=>`<option value="${x.id}">${safe(x.label)}</option>`).join('');
$('#platform-edge-choice').innerHTML=PLATFORM_EDGES.map(x=>`<option value="${x.id}">${safe(x.label)}</option>`).join('');
$('#platform-sensor-choice').innerHTML=PLATFORM_SENSORS.map(x=>`<option value="${x.id}">${safe(x.label)}</option>`).join('');
for(const [selector,key] of [['#platform-edge-choice','platformEdge'],['#platform-sensor-choice','platformSensor']])$(selector).addEventListener('change',e=>{rememberCurrentEntry();historyMode='push';state[key]=e.target.value;state.exploded=0;state.playing=false;configurationEffect='';syncPlatform();viewer?.setPlatform?.(state);viewer?.setVariant(state.variant);chooseVisibleRepresentative();render();});
$('#electrification-choice').addEventListener('change',e=>{rememberCurrentEntry();historyMode='push';state.electrification=normalizeElectrification(e.target.value);state.exploded=0;configurationEffect=electrificationProfile(state.electrification).description;viewer?.setElectrification?.(state.electrification);chooseVisibleRepresentative();render();});
$('#propulsion-choice').innerHTML=PROPULSION_CHOICES.map(x=>`<option value="${x.id}">${safe(x.label)}</option>`).join('');
$('#control-choice').innerHTML=CONTROL_CHOICES.map(x=>`<option value="${x.id}">${safe(x.label)}</option>`).join('');
$('#propulsion-choice').addEventListener('change',e=>changeTechnology('propulsion',e.target.value));
$('#control-choice').addEventListener('change',e=>changeTechnology('control',e.target.value));
$('#view-search').addEventListener('input',searchViews);
$('#view-search').addEventListener('keydown',e=>{if(e.isComposing)return;if(e.key==='Escape'){$('#view-search').value='';searchViews();}if(e.key==='ArrowDown'){e.preventDefault();$('#view-results button')?.focus();}if(e.key==='Enter'){$('#view-results button')?.click();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.railway-navigation').classList.contains('is-open')){$('.railway-navigation').classList.remove('is-open');$('#navigator-toggle').setAttribute('aria-expanded','false');$('#navigator-toggle').focus();}});
$('#component-search').addEventListener('input',searchComponents);
$('#component-search').addEventListener('keydown',e=>{if(e.isComposing)return;if(e.key==='Escape')$('#search-results').hidden=true;if(!$('#search-results').hidden&&['ArrowDown','Enter'].includes(e.key)){e.preventDefault();const first=$('#search-results button');if(e.key==='Enter')first?.click();else first?.focus();}});
for(const [resultsId,inputId]of [['#search-results','#component-search'],['#view-results','#view-search']])$(resultsId).addEventListener('keydown',e=>{const buttons=[...$(resultsId).querySelectorAll('button')],index=buttons.indexOf(document.activeElement);if(e.key==='Escape'){if(resultsId==='#search-results')$(resultsId).hidden=true;$(inputId).focus();return;}let next;if(e.key==='ArrowDown')next=Math.min(buttons.length-1,index+1);else if(e.key==='ArrowUp'){if(index<=0){e.preventDefault();$(inputId).focus();return;}next=index-1;}else if(e.key==='Home')next=0;else if(e.key==='End')next=buttons.length-1;if(next!==undefined){e.preventDefault();buttons[next]?.focus();}});
document.addEventListener('click',e=>{if(!e.target.closest('.inspector-search'))$('#search-results').hidden=true;});
function filterReference(){
  state.referenceId=null;state.referenceKind=null;renderReference();writeHash();
}
$('#reference-search').addEventListener('input',filterReference);
$('#reference-domain').addEventListener('change',filterReference);
$('#reference-page').addEventListener('click',event=>{
  const entry=event.target.closest('summary')?.parentElement;
  if(!entry?.matches('.reference-card,.reading-guide'))return;
  const guide=entry.matches('.reading-guide');
  const id=entry.id.slice(guide?'reading-'.length:'reference-'.length);
  if(entry.open&&state.referenceId!==id)return;
  state.referenceId=entry.open?null:id;
  state.referenceKind=entry.open?null:guide?'guide':'component';
  historyMode='replace';writeHash();
});
$('#cutaway').addEventListener('change',e=>{state.cutaway=e.target.checked;syncViewer();rememberCurrentEntry();});
$('#explode').addEventListener('input',e=>{state.exploded=Number(e.target.value);syncViewer();rememberCurrentEntry();$('#model-key').textContent=modelNote()+(state.exploded>=.5?' Message paths are hidden while parts are separated.':'');});
$('#explode-scope').addEventListener('change',e=>{state.explodeScope=viewer?.setExplodeScope?.(e.target.value)||'all';viewer?.setExploded(state.exploded);syncControls();updateLabels();rememberCurrentEntry();});
let pinPreference=false;
$('#toggle-pins').addEventListener('click',e=>{
  const choice=$('#label-density');
  choice.value=e.currentTarget.getAttribute('aria-pressed')==='true'?'off':'nearby';
  choice.dispatchEvent(new Event('change'));
});
$('#model-style').value=illustratedOnly?'illustrated':'studio';
$('#model-style').addEventListener('change',e=>{
  const url=new URL(location.href);
  if(e.target.value==='illustrated')url.searchParams.set('viewStyle','illustrated');
  else url.searchParams.delete('viewStyle');
  location.assign(url.href);
});
$('#label-density').addEventListener('change',e=>{pinPreference=true;state.labels=e.target.value!=='off';state.labelMode=e.target.value;updateLabels();rememberCurrentEntry();});
$('#phase').addEventListener('input',e=>seekSequence(Number(e.target.value)));
$('#motion-rate').addEventListener('change',e=>{
  const value=Number(e.target.value);motionRate=[.5,1,1.5].includes(value)?value:1;
  viewer?.setPlayback({duration:playbackDuration(),loop:state.loop});
});
$('#illustrated-recovery').addEventListener('click',e=>{
  e.preventDefault();const url=new URL(location.href);url.searchParams.set('viewStyle','illustrated');location.assign(url.href);
});
$('#motion-loop').addEventListener('change',e=>{state.loop=e.target.checked;viewer?.setPlayback({duration:playbackDuration(),loop:state.loop});});
$('#sensor-error').addEventListener('input',updateSensor);
document.addEventListener('visibilitychange',()=>{if(document.hidden){state.playing=false;viewer?.setPlaying(false);syncControls();}});
reducedMotion.addEventListener('change',()=>{if(reducedMotion.matches){state.playing=false;viewer?.setPlaying(false);}syncControls();});
function restoreNavigation(){
  if(location.href===lastReadUrl)return;
  historyMode='replace';const stored=history.state;returnContext=stored?.returnContext||null;readHash();
  const saved=stored?.railway;
  if(saved&&VIEWS[saved.view]&&parts.has(saved.component)&&DOMAINS.some(d=>d.id===saved.domain)&&saved.page===state.page){
    const variant=VIEWS[saved.view].variants?.some(x=>x.id===saved.variant)?saved.variant:defaultVariant(saved.view);
    state={...state,...routeState(saved),variant,technology:technologyFromUrl(location.search,saved.technology),playing:false};
    state.exploded=Number.isFinite(saved.exploded)?Math.max(0,Math.min(1,saved.exploded)):0;
  }
  lastExplorationContext='';
  render(true);
}
window.addEventListener('resize',()=>{const menu=$('.process-menu');if(menu)menu.open=matchMedia('(min-width:741px)').matches;});
window.addEventListener('hashchange',restoreNavigation);window.addEventListener('popstate',restoreNavigation);
window.addEventListener('pagehide',()=>{cancelAnimationFrame(labelFrame);labelFrame=0;state.playing=false;viewer?.setPlaying(false);});
window.addEventListener('pageshow',event=>{if(event.persisted){syncControls();viewer?.resize();if(!labelFrame)labelFrame=requestAnimationFrame(labelLoop);}});
document.addEventListener('change',e=>{if(e.target.hasAttribute('data-tour-select')){rememberCurrentEntry();historyMode='push';state.lesson=Number(e.target.value);applyLesson();}});
document.addEventListener('keydown',e=>{const n=e.target.closest?.('[data-topology-component]');if(n&&['Enter',' '].includes(e.key)){e.preventDefault();n.dispatchEvent(new MouseEvent('click',{bubbles:true}));}});
for(const cards of $$('.journey-cards'))cards.innerHTML=tripCards(safe);
const navigationSearch=createNavigationSearch($('#navigator-dialog'),{index:buildNavigationIndex({views:VIEWS,concepts:CONCEPTS,tours:TOURS,processes:PROCESS_VIEWS,domains:DOMAINS,roles:PEOPLE_ROLES,guides:READING_GUIDES}),onNavigate:item=>{
  rememberCurrentEntry();historyMode='push';const origin={...routeState(state),returnContext};
  if(item.kind==='experiment'){location.assign('./experiments.html#'+item.id);return;}
  if(item.kind==='facility'){location.assign('./facilities.html#'+item.id);return;}
  if(item.kind==='view'||item.kind==='case'){setView(item.id,item.variant);returnContext=origin;render();}else if(item.kind==='component')selectComponent(item.id,{explore:true,primary:true});else if(item.kind==='process')openProcess(item.id);else if(item.kind==='interface')openInterfaces({domain:item.id});else if(item.kind==='role')openPeople(item.id);else if(item.kind==='guide')openReference(item.id,true);else if(item.kind==='tour'){state.lesson=Number(item.id);applyLesson();}
}});
document.addEventListener('keydown',event=>{if((event.key==='/'||event.key.toLowerCase()==='k'&&(event.ctrlKey||event.metaKey))&&!event.target.closest('input,textarea,select,[contenteditable="true"]')){event.preventDefault();if(!document.querySelector('dialog[open]'))navigationSearch.open();}});

$('#reference-domain').insertAdjacentHTML('beforeend','<option value="processes">Processes & evidence</option><option value="people">People & automation</option>');
$('#reference-domain').insertAdjacentHTML('beforeend',DOMAINS.map(d=>`<option value="${d.id}">${d.label}</option>`).join(''));
readHash();
if(state.trip&&history.state?.railway?.trip===state.trip)returnContext=history.state.returnContext||null;
render();startViewer();


