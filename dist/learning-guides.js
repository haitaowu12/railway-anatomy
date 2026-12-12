import {VIEWS,DOMAINS,defaultVariant} from './model.js';
import {TOURS} from './tours.js';
import {FOUNDATION_STUDIES,LEARNING_WORKSPACES} from './learning-workspaces.js';
import {DEPTH_LESSONS} from './depth-content.js';
import {PHYSICAL_LABS} from './physical-labs.js';
import {EVIDENCE_LABS} from './evidence-labs.js';
import {READING_GUIDES} from './reading-guides.js';
import {PROCESS_VIEWS,PEOPLE_ROLES} from './process-data.js';
import {CONTROL_DOMAINS,CONTROL_SCENARIOS} from './control-interfaces-data.js';
import {pointMachineState} from './point-machine.js';
import {detectionPassage} from './detection-passage.js';
import {CONCEPTS} from './catalog.js';

// One route per current atlas view. Questions and boundaries are authored;
// observations, stages, variants and source records come from the same models
// as the scene. No independent timeline or persistent completion state.
// Columns: question, inspection target, boundary, next connected view.
const routes={
 railway:['How do movement, energy and information connect the same railway?','Locate a railway place','The overview shows connections; a drawn path does not grant movement authority.','vehicle'],
 vehicle:['Where do body support, traction equipment and passenger systems meet?','Open the vehicle installation','This generic vehicle locates equipment; it does not represent a named fleet.','bogie'],
 bogie:['Which parts carry body load, and which parts rotate or transmit torque?','Inspect a wheelset and its support','Support, drive torque and wheel–rail adhesion are separate relationships.','trailer-bogie'],
 'trailer-bogie':['How do two suspension stages separate wheel motion from body motion?','Find the primary and secondary stages','The demonstrator shows relative movement; it does not calculate ride response or spring rates.','secondary-suspension'],
 'secondary-suspension':['What supports the body when the air-supported stage settles?','Inspect the air spring and alternate support','The displacement is illustrative; it is not a load, pressure or ride-height calculation.','axle-disc-brake'],
 'axle-disc-brake':['How do opposed pads meet the rotating disc and then release it?','Inspect the disc and both pads','Pad contact illustrates a mechanism; stopping distance requires adhesion and vehicle dynamics.','adhesion'],
 lim:['How does an onboard primary act across a gap on a passive reaction rail?','Inspect the primary and reaction element','The field markers are qualitative; the reaction rail is distinct from running and supply rails.','guideway'],
 services:['How do auxiliary power, air, braking and passenger systems support the same vehicle?','Locate the installed service equipment','Each service has its own supply, mechanism and feedback; one working service does not prove the others.','depot-components'],
 adhesion:['What changes when wheel rotation no longer matches vehicle travel?','Find the wheel–rail contact','The visible motion is qualitative; the linked calculation declares its own force and adhesion assumptions.','axle-disc-brake'],
 system:['Where does traction energy go during motoring and braking?','Trace outgoing supply and normal return','The selected energy destination is an example; protection and electrical isolation require separate conditions.','substation'],
 substation:['Which equipment converts, distributes and protects the traction supply?','Inspect the conversion equipment','A cabinet arrangement does not establish electrical connectivity or an isolation boundary.','power-transformer'],
 electrification:['How do supply, collection, conversion and return form one complete arrangement?','Locate the supply and collection interfaces','Compare a complete supply profile; do not combine incompatible collection and return assumptions.','power-switchgear'],
 guideway:['Which rails support, propel, supply and return in this arrangement?','Inspect the guideway interfaces','Rail roles depend on the selected arrangement; a reaction rail is not automatically a power conductor.','track-support'],
 'power-transformer':['How does changing magnetic flux couple two electrically separate windings?','Inspect the winding and core relationship','The electrical principle uses an ideal transformer; it does not model losses, insulation design or saturation.','power-rectifier'],
 'cast-coil-transformer':['Which visible parts belong to the transformer, and which belong to a generic supply path?','Inspect cast windings and terminal hardware','The generic feed-and-return view is separate from the photographed product’s installation.','rectifier-cabinet'],
 'power-rectifier':['Which diode pair conducts as the three phase voltages change?','Inspect the bridge connections','This declared diode-bridge principle omits commutation overlap and detailed loading.','rectifier-cabinet'],
 'rectifier-cabinet':['How do the enclosure, cooling surfaces and compartments fit around conversion equipment?','Reveal the cabinet compartments','Opening panels explains construction; it does not measure current, heat rejection or live access conditions.','power-switchgear'],
 'power-switchgear':['How do switching, interruption and isolation fit into the supply path?','Inspect the selected switching assembly','An open feeder can still be backfed through a coupled section; a position indication is not proof of isolation.','system'],
 'substation-building':['What does the enclosure locate, and what must the electrical diagram explain?','Inspect the building envelope','The cabinet gallery is representative; its positions do not define a site circuit or clearance design.','substation'],
 'elevated-guideway':['How does the deck transfer support into the piers before track is fitted?','Inspect the span and pier heads','The structural view omits a load analysis; the separate track views explain the equipment fitted above it.','track-support'],
 'track-support':['How does the rail load reach the formation in different track constructions?','Inspect the layers below the rail','Support geometry alone does not predict settlement or drainage performance.','rail-fastening'],
 'rail-fastening':['Which parts retain the rail, support its foot and separate electrical interfaces?','Inspect one rail seat','Retention, compliance and insulation are different functions; these examples do not specify fastening forces.','turnout'],
 turnout:['How do both wheels follow the selected route through switch and crossing?','Find the wheel and rail contact','Wheel passage assumes a selected route; this sequence does not establish the route’s permission.','switch-drive'],
 'switch-drive':['What must agree before movement becomes a returned point indication?','Inspect drive, locks and detector rods','Blade position, locking and detector availability remain separate from the interlocking’s other route conditions.','interlocking'],
 crossing:['How does wheel support transfer across the gap at a crossing?','Inspect wing rail, nose and check rail','The check rail guides the opposite wheel; the sequence does not calculate contact stress or wear.','train-detection'],
 'infrastructure-assets':['How do formation, drainage and structures support the track as one installation?','Inspect the supporting asset','Visible asset condition is an observation, not a completed maintenance assessment.','infrastructure-care'],
 'infrastructure-care':['How does an asset observation become bounded work and follow-up evidence?','Follow the inspection process','Inspection, work completion and worksite handback answer different questions.','track-support'],
 control:['Who supervises movement, who drives, and who regulates the service?','Locate the control functions','ATP, ATO and ATS describe functions; they need not be separate computers.','cbtc-network'],
 'cbtc-network':['How do onboard, wayside and supervisory responsibilities exchange information?','Inspect the control relationship','A communications path carries information; its existence alone does not establish movement authority.','train-detection'],
 signalling:['How does a section occupation change the conditions shown to a following train?','Inspect the section boundaries','A simplified aspect example is not a signalling design or permission to move.','interlocking'],
 etcs:['What changes between intermittent transmission and a radio-based authority path?','Inspect the selected ETCS architecture','A balise supplies a reference or telegram; it does not itself report section occupation.','train-detection'],
 seltrac:['Which responsibilities stay recognizable when the transmission architecture changes?','Inspect the selected transmission path','Supplier generations are examples; their names do not make every project allocation identical.','cbtc-network'],
 interlocking:['Why is point proof only one input to a route decision?','Inspect the route-condition diagram','Point indication, section conditions, conflicting routes and authority remain distinct.','train-detection'],
 'train-detection':['What does this device establish: occupation, an axle count, or a position reference?','Inspect the sensor and its section','A balise reference is not occupation evidence; axle counts also depend on system status.','signalling'],
 'communications-network':['Which physical path carries the service, and which path reports equipment health?','Inspect rack and endpoint connections','Transport availability, management information and application service are separate observations.','communications-scada'],
 'communications-scada':['How does a field condition become a named, timed and qualified supervisory point?','Inspect the field-to-record path','A received request or stale value does not establish the current field condition.','dependencies'],
 'communications-telephony':['How does a request for a call become an established conversation?','Inspect the call endpoints','A radio or network connection does not prove every call leg or recording path.','communications-network'],
 'communications-passenger':['How does information or audio reach the passenger, and what remains unproved?','Inspect content or audio equipment','Device health and delivery do not establish audibility or intelligibility at every listener.','communications-security'],
 'communications-security':['Which equipment captures a scene, transports it and retains a record?','Inspect the selected security path','A live camera view does not by itself prove recording, retention or an access decision.','dependencies'],
 communications:['How do onboard services share a network while retaining different jobs?','Inspect the onboard information path','Shared transport does not make passenger information, diagnostics and train control one application.','communications-network'],
 station:['How does a passenger route meet the equipment that supports the station?','Inspect a route through the station','The model locates systems; it does not establish capacity, evacuation time or operational availability.','platform-interface'],
 'platform-interface':['Which zone is observed, and which part of the boarding condition remains separate?','Inspect the selected boarding interface','Closed leaves, lock evidence and a clear gap are distinct conditions.','edge-screen-study'],
 'edge-screen-study':['How do paired door leaves travel inside a platform-edge installation?','Inspect the door section','Door motion does not prove obstruction detection, locking or a train movement condition.','accessible-journey'],
 'accessible-journey':['Where does a continuous route break when one facility or boarding interface is unavailable?','Trace the passenger route','An alternative path or aid must match the passenger and the actual interface; an icon does not prove availability.','station-lift-reference'],
 'station-lift-reference':['Which landing and car interfaces must align before a passenger can cross?','Inspect landing and lift section','The reference assembly shows spatial relationships; it does not establish a working lift or access permission.','station'],
 'station-plant':['How do electrical, air and water services support the same station?','Inspect the selected plant path','A local device state and the complete service outcome can differ.','air-handler-section'],
 'air-handler-section':['What does the air encounter between inlet and supply outlet?','Inspect filter, coils and fan in order','The section shows treatment order; flow and pressure require a declared system curve.','ventilation-unit'],
 'ventilation-unit':['How does a rotating or positioning device change the available air path?','Inspect the active air-system device','Fan speed, damper position and delivered flow are different quantities.','jm-axial-fan'],
 'jm-axial-fan':['Which parts rotate, which stay fixed, and where does the air pass?','Reveal the impeller inside its fixed shell','The displayed air motion is qualitative; the working-point study supplies its own curves.','ek-eu-damper'],
 'ek-eu-damper':['How does blade angle change the opening inside a fixed case?','Inspect the blade and fixed frame','Blade position does not calculate leakage, pressure loss or the complete smoke-control objective.','tunnel-ventilation'],
 'tunnel-ventilation':['Why can the same fan equipment serve different operating objectives?','Inspect the ventilation route','A fan direction or speed alone does not establish a smoke-control outcome.','fire-systems'],
 'fire-systems':['How do detection, notification and water provision play different roles?','Inspect the selected fire-system function','An alarm, notification and suppression capability are not interchangeable evidence.','station-networks'],
 'station-networks':['Who owns local plant control when a common supervisory view is present?','Trace control responsibilities','A common display can share selected points without taking over each native function.','station-plant'],
 'operations-centre':['How does a control-room workplace connect people to their assigned systems?','Inspect workplace and equipment context','The room model locates hardware; operational decisions belong to the separate responsibility and process maps.','occ-workplace'],
 'occ-workplace':['How do display, input, voice and physical connections support one working position?','Inspect the console’s physical interfaces','A screen surface is hardware context; it is not evidence that an application or field state is available.','occ-equipment'],
 'occ-equipment':['What connects workstation hardware to shared equipment and network services?','Inspect the shared equipment installation','Equipment proximity does not establish an application allocation or a redundant path.','communications-network'],
 'occ-incident':['How do reported evidence and parallel responsibilities change an incident picture?','Follow the coordination branches','Acknowledgement records attention; separate evidence is needed to change the assessment.','operations-centre'],
 dependencies:['Which shared dependency can interrupt one service without proving every other service has failed?','Trace the selected dependency','Restored infrastructure, current information and checked service outcomes are distinct states.','communications-scada'],
 'depot-overview':['How do arrival, access, maintenance and testing connect across a depot?','Locate each activity in the facility','A physical route through the depot does not establish protection or readiness for release.','depot-yard'],
 'depot-yard':['What changes between reaching the yard and fitting into a work location?','Inspect the arrival route','The arrival animation shows position; allocation and movement permission remain separate.','depot-train-fit'],
 'depot-train-fit':['Which wheelsets reach the inspection pit for each declared train length?','Inspect train, portal and pit coverage','The short and long formations are fictional geometry examples, not an approved depot fit assessment.','depot-maintenance'],
 'depot-condition':['How does a measurement relate to an identified item and competing explanations?','Inspect the measurement location','A measured difference does not uniquely identify a cause or establish acceptance.','depot-workshop'],
 'depot-maintenance':['Which access arrangement reaches the equipment that needs examination?','Inspect the selected access equipment','Access geometry does not establish support capacity, safe lifting or permission to work.','depot-workshop'],
 'depot-workshop':['Which parts move during wheel or bogie work, and which interfaces must be examined?','Inspect the selected workshop relationship','A completed movement or machining pass is separate from the required inspection and release evidence.','depot-components'],
 'depot-components':['How does a component’s working mechanism relate to the function being checked?','Inspect the component mechanism','An illustrated operation is not a test pass; the result must name the function and conditions examined.','depot-testing'],
 'depot-testing':['What does this check observe, and what claim can its record support?','Inspect the test subject and observation','A test record has a defined subject and coverage; maintenance release and movement authority are separate.','depot-protection'],
 'depot-wash':['How do relative movement and the water circuit change across washing arrangements?','Inspect brushes and water recovery','The sequence shows equipment relationships; it does not calculate cleaning performance or water quality.','depot-utilities'],
 'depot-utilities':['Which facility services support the work independently of the vehicle’s own equipment?','Inspect facility power and water','A service connection does not prove the work boundary or an isolated energy state.','depot-protection'],
 'depot-support':['How do material identity and controlled information stay connected to the work subject?','Inspect stores and the work subject','A stocked or installed part still needs matching configuration and evidence.','change-evidence'],
 'depot-protection':['Why must movement, energy and access boundaries be examined separately?','Follow the protection responsibilities','A protection indication does not itself grant permission to work or enter.','depot-testing'],
 'change-evidence':['What must match between an installed item, its baseline and its evidence?','Trace the configuration and evidence process','Installation, verification, acceptance and later operating decisions remain separate.','depot-support'],
};

const processRoutes={'change-evidence':'configuration-change','occ-incident':'incident-coordination','infrastructure-care':'infrastructure-maintenance','depot-protection':'work-protection'};
const readingByWorkspace={vehicle:'wheel-rail-response',energy:'electrification-chain',track:'turnout-wheels',station:'station-platform-guide',information:'communications-guide',maintenance:'understanding-a-maintenance-visit'};
const extraStudies={bogie:['rotary-torque-path'],'trailer-bogie':['bogie-load-path'],'secondary-suspension':['bogie-load-path'],'axle-disc-brake':['brake-unit-to-test'],'rectifier-cabinet':['electrical-physical-chain'],'cast-coil-transformer':['electrical-physical-chain'],'air-handler-section':['air-treatment-path'],'jm-axial-fan':['air-treatment-path'],'ek-eu-damper':['air-treatment-path'],'edge-screen-study':['station-door-evidence'],'communications-security':['shared-service-dependencies'],dependencies:['shared-service-dependencies'],'occ-equipment':['console-physical-path'],'depot-testing':['brake-unit-to-test']};
const labRoutes={system:['electrical-sections'],substation:['electrical-sections'],'power-switchgear':['electrical-sections'],electrification:['electrical-sections'],adhesion:['wheel-rail-response'],bogie:['wheel-rail-response'],'axle-disc-brake':['wheel-rail-response'],'ventilation-unit':['fan-working-point'],'air-handler-section':['fan-working-point'],'jm-axial-fan':['fan-working-point'],'ek-eu-damper':['fan-working-point'],'tunnel-ventilation':['fan-working-point'],'depot-condition':['measurement-evidence'],'depot-workshop':['measurement-evidence'],'communications-passenger':['announcement-acoustics'],'communications-telephony':['radio-moving-timeline'],'track-support':['drainage-observations'],'infrastructure-assets':['drainage-observations'],'depot-support':['change-impact-evidence'],'change-evidence':['change-impact-evidence']};
export const ANATOMY_LEARNING_STUDIES=[...FOUNDATION_STUDIES,...DEPTH_LESSONS];
export const APPLIED_LEARNING_LABS=[...PHYSICAL_LABS,...EVIDENCE_LABS];
const mechanismQuestions={
 doors:['Why are door movement, closure and returned proof different observations?','A closed-looking door does not by itself establish locking or a valid returned proof.'],
 'door-control':['How does the controller distinguish a request from door movement and returned proof?','The controller needs the relevant feedback; a request or closed appearance is not enough.'],
 hvac:['Which parts move the air and which stationary sections treat it?','The displayed air path does not calculate temperature, pressure or delivered flow.'],
 compressor:['How does a rotating crank move a piston through a fixed-length connecting rod?','The section explains motion; it does not simulate delivery pressure, valve timing or air quality.'],
 brakes:['How do brake application, pad contact and release differ?','Pad contact in this stationary mechanism does not establish braking force or stopping distance.'],
 'parking-brake':['What changes between pad clearance and parking-brake contact?','Visible contact does not calculate holding force or establish a secured vehicle.'],
 'brake-control':['How does commanded braking relate to the brake mechanism and wheel-slide evidence?','A command, physical brake response and wheel–rail adhesion are separate conditions.'],
 tachometer:['How does axle rotation become a speed observation?','Wheel rotation can differ from vehicle travel during slip or slide.'],
 'rotary-traction-motor':['Which motor parts remain fixed while torque reaches the wheelset?','Motor torque requires a mechanical drive path and available wheel–rail adhesion.'],
 'traction-gearbox':['How do meshing gears relate motor rotation to axle rotation?','The example ratio follows its tooth counts; it does not calculate tooth stress or drive efficiency.'],
};
export const VIEW_LEARNING_GUIDES=Object.fromEntries(Object.entries(routes).map(([view,[question,inspectLabel,boundary,nextView]])=>{
 const workspace=LEARNING_WORKSPACES.find(w=>w.groups.some(g=>g.views.includes(view)))?.id;
 const reading=view==='train-detection'?'detection-evidence':['switch-drive','interlocking'].includes(view)?'point-machine':view==='accessible-journey'?'passenger-journey':view==='dependencies'?'service-dependencies':view.startsWith('occ-')||view==='operations-centre'?'control-centre-guide':view==='infrastructure-care'||view==='infrastructure-assets'?'infrastructure-work':view==='change-evidence'?'configuration-handover':readingByWorkspace[workspace];
 return [view,{view,question,inspectLabel,boundary,nextView,workspace,reading,surface:processRoutes[view]?'process':view==='station-networks'?'interfaces':'scene',process:processRoutes[view],studyIds:[...new Set([...ANATOMY_LEARNING_STUDIES.filter(s=>s.view===view).map(s=>s.id),...(extraStudies[view]||[])])],labIds:labRoutes[view]||[],tourIds:TOURS.filter(t=>t.view===view).map(t=>t.id)}];
}));

export function learningGuideState(input={}){
 const {view='railway',component,presentation='equipment',playing=false,reducedMotion=false}=input,config=VIEWS[view],guide=VIEW_LEARNING_GUIDES[view];
 if(!config||!guide)return null;
 const variant=config.variants?.find(v=>v.id===input.variant)||config.variants?.find(v=>v.id===defaultVariant(view));
 const selected=CONCEPTS.find(c=>c.id===component),mechanism=['vehicle','services','bogie'].includes(view)?mechanismQuestions[component]:null;
 const focused=view==='railway'&&selected&&component!=='network-overview'?{inspectLabel:'Explore '+selected.label+' →'}:mechanism?{question:mechanism[0],boundary:mechanism[1]}:view==='communications-security'&&variant?.id==='access'?{question:'How do request, bolt position, door contact and reported door state differ?',boundary:'A relay output or bolt position does not establish the leaf position; the contact and returned information are separate evidence.'}:{};
 const phase=Math.max(0,Math.min(1,Number.isFinite(input.phase)?input.phase:0));
 const animation=input.canAnimate?input.animation:null,steps=animation?.steps||[];
 const stepIndex=steps.reduce((chosen,s,i)=>phase+1e-7>=s.at?i:chosen,0),step=steps[stepIndex];
 const motion=steps.length>1;
 const nextStep=steps.find(s=>s.at>phase+.001);
 const variants=(config.variants||[]).filter(v=>!input.availableVariants||input.availableVariants.includes(v.id)),compare=variants.length>1?variants[(variants.indexOf(variant)+1)%variants.length]:null;
 let observation=motion?step.description:input.observation||variant?.description||config.note;
 if(view==='switch-drive'&&motion){const p=pointMachineState(phase,variant?.id);observation=`${step.description} Current indication: ${p.indication}. Near blade: ${p.nearPosition.toLowerCase()}; far blade: ${p.farPosition.toLowerCase()}; ${p.locking.toLowerCase()}.`;}
 if(view==='train-detection'&&motion&&['axle-counter','axle-counter-stopped'].includes(variant?.id)){const p=detectionPassage(phase*5,variant.id==='axle-counter-stopped');observation=`${step.description} Entered ${p.entered}; exited ${p.exited}; remaining ${p.remaining}. Section ${p.occupied?'occupied':'clear'}.`;}
 return {...guide,...focused,variant:variant?.id||'default',component:component||config.component,phase,motion,playing:Boolean(playing&&motion),stageIndex:motion?stepIndex:null,stageCount:steps.length,
  contextKey:JSON.stringify([view,variant?.id,component,presentation,input.scenario,input.mode,input.technology,input.electrification,input.platformEdge,input.platformSensor]),
  observation,observationLabel:motion?`${stepIndex+1} / ${steps.length} · ${step.label}`:presentation==='connections'?'Selected relationship':'Inspect this arrangement',
  play:motion?{kind:'play',label:playing?'Pause observation':`${phase>=1?'Replay':'Play'}: ${animation.label}`,disabled:Boolean(reducedMotion)}:null,
  step:motion?{kind:'seek',phase:phase>=1?0:nextStep?.at??1,label:phase>=1?'Return to first stage':nextStep?`Step: ${nextStep.label}`:'Inspect final state'}:null,
  inspect:{kind:'inspect',component:selected?.id||variant?.component||config.component,label:focused?.inspectLabel||(selected&&component!==(variant?.component||config.component)?`Inspect ${selected.label}`:guide.inspectLabel)},
  compare:compare?{kind:'variant',variant:compare.id,label:`Compare: ${compare.label}`}:['vehicle','bogie','guideway'].includes(view)?{kind:'technology',propulsion:input.technology?.propulsion==='rotary'?'lim':'rotary',label:`Compare: ${input.technology?.propulsion==='rotary'?'linear motor':'rotary drive'}`} :['system','substation'].includes(view)?{kind:'experiment',id:input.mode==='regeneration'?'motoring':'regeneration',label:input.mode==='regeneration'?'Compare: supply traction':'Compare: regenerate'}:null,
 };
}

// The graph, not array order, defines valid continuations and return paths.
// Selecting one inspects a process stage; it never approves or executes work.
export function processLearningState(processId,stepId){
 const process=PROCESS_VIEWS[processId];if(!process)return null;
 const step=process.steps.find(s=>s.id===stepId)||process.steps[0];
 const edges=process.edges||process.steps.slice(1).map((s,i)=>({from:process.steps[i].id,to:s.id,label:'Continue'}));
 const links=edges.filter(e=>e.from===step.id).map(e=>({...e,title:process.steps.find(s=>s.id===e.to)?.title}));
 return {processId,stepId:step.id,question:step.check,links,previous:edges.filter(e=>e.to===step.id&&e.kind!=='rework').map(e=>({stepId:e.from,title:process.steps.find(s=>s.id===e.from)?.title})),first:process.steps[0].id};
}

export function learningCoverage(){
 return {
  views:Object.values(VIEW_LEARNING_GUIDES).map(g=>({...g,variants:(VIEWS[g.view].variants||[]).map(v=>v.id),sources:[...new Set([...(CONCEPTS.find(c=>c.id===VIEWS[g.view].component)?.sources||[]),...(VIEWS[g.view].sources||[]),...(VIEWS[g.view].variants||[]).flatMap(v=>v.sources||[])])]})),
  journeys:LEARNING_WORKSPACES.map(w=>({id:w.id,views:[...new Set(w.groups.flatMap(g=>g.views))]})),
  tours:TOURS.map(t=>({id:t.id,view:t.view})),studies:ANATOMY_LEARNING_STUDIES.map(s=>({id:s.id,view:s.view})),
  applied:[...APPLIED_LEARNING_LABS.map(l=>({id:l.id,view:l.view,kind:'lab'})),{id:'point-record',view:'communications-scada',kind:'path'},{id:'dependency-cases',view:'communications-network',kind:'path'}],
  interfaces:CONTROL_DOMAINS.map(d=>({id:d.id,component:d.component,scenarios:CONTROL_SCENARIOS.map(s=>s.id)})),
  processes:Object.values(PROCESS_VIEWS).map(p=>({id:p.id,steps:p.steps.map(s=>s.id)})),
  roles:PEOPLE_ROLES.map(r=>({id:r.id,processes:Object.values(PROCESS_VIEWS).filter(p=>p.steps.some(s=>s.owner===r.id||s.participants?.includes(r.id))).map(p=>p.id)})),
  reading:READING_GUIDES.map(g=>g.id),domains:DOMAINS.map(d=>d.id),
 };
}
