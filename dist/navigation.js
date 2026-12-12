// Navigation describes containment separately from cross-system interfaces.
export const NAVIGATION_GROUPS = [
  {label:'Places & fleet', ids:['station','vehicle','depot','operations']},
  {label:'Systems across the railway', ids:['track','power','control','communications']}
];

export const VIEW_GROUPS = {
  vehicle:[{label:'On board',views:['vehicle','services']},{label:'Running gear & drive',views:['bogie','trailer-bogie','secondary-suspension','axle-disc-brake','lim','adhesion']}],
  track:[{label:'Support & structures',views:['elevated-guideway','track-support','rail-fastening','infrastructure-assets']},{label:'Route & guidance',views:['turnout','switch-drive','crossing','guideway']},{label:'Maintenance',views:['infrastructure-care']}],
  control:[{label:'Functions & architecture',views:['control','cbtc-network','signalling','etcs']},{label:'Shared detection & routes',views:['interlocking','train-detection']},{label:'Supplier example',views:['seltrac']}],
  power:[{label:'Supply & collection',views:['system','electrification','guideway']},{label:'Substation assemblies',views:['substation-building','substation','power-transformer','cast-coil-transformer','power-rectifier','rectifier-cabinet','power-switchgear']}],
  communications:[{label:'Architecture',views:['communications-network']},{label:'Services & equipment',views:['communications-scada','communications-telephony','communications-passenger','communications-security']},{label:'Vehicle interface',views:['communications','vehicle']},{label:'Station supervision',views:['station-networks']}],
  operations:[{label:'Equipment & locations',views:['operations-centre','occ-workplace','occ-equipment']},{label:'Applications & dependencies',views:['dependencies']}],
  depot:[{label:'Site & servicing',views:['depot-overview','depot-yard','depot-train-fit','depot-wash','depot-utilities']},{label:'Workshops & equipment',views:['depot-maintenance','depot-workshop','depot-components','depot-support']},{label:'Protection & assessment',views:['depot-protection','depot-condition','depot-testing']}],
  station:[{label:'Passenger areas',views:['station','platform-interface','edge-screen-study','station-lift-reference','accessible-journey']},{label:'Station plant & services',views:['station-plant','air-handler-section','ventilation-unit','jm-axial-fan','ek-eu-damper','tunnel-ventilation','station-networks','fire-systems']}],
};

export const VIEW_PARENTS = {
  'infrastructure-assets':'track-support',electrification:'system',adhesion:'bogie','infrastructure-care':'track-support',dependencies:'occ-equipment','accessible-journey':'station','change-evidence':'depot-testing',
  'station-lift-reference':'station','edge-screen-study':'platform-interface','air-handler-section':'station-plant','platform-interface':'station','station-plant':'station','tunnel-ventilation':'station',
  'ek-eu-damper':'ventilation-unit','jm-axial-fan':'ventilation-unit','ventilation-unit':'station-plant','station-networks':'station','fire-systems':'station',
  bogie:'vehicle',lim:'bogie',services:'vehicle',
  'depot-yard':'depot-overview','depot-train-fit':'depot-maintenance','depot-maintenance':'depot-overview',
  'depot-workshop':'depot-maintenance','depot-wash':'depot-overview',
  'depot-protection':'depot-maintenance','depot-utilities':'depot-overview','depot-support':'depot-overview',
  'depot-condition':'depot-overview','depot-components':'depot-maintenance','depot-testing':'depot-maintenance',
  'occ-supervision':'operations-centre','occ-incident':'operations-centre','occ-equipment':'operations-centre','occ-workplace':'operations-centre',
  'rail-fastening':'track-support','switch-drive':'turnout',crossing:'turnout',
  'substation-building':'system',substation:'substation-building',interlocking:'control','train-detection':'control'
};
Object.assign(VIEW_PARENTS,{'power-transformer':'substation','cast-coil-transformer':'power-transformer','power-rectifier':'substation','rectifier-cabinet':'power-rectifier','power-switchgear':'substation','communications-scada':'communications-network','communications-telephony':'communications-network','communications-passenger':'communications-network','communications-security':'communications-network'});

export function domainForView(view, domains, preferred) {
  return domains.find(d=>d.id===preferred&&d.views.includes(view)) || domains.find(d=>d.views.includes(view));
}

export function viewTrail(view, views) {
  const chain=[],seen=new Set();
  for(let id=view;id&&views[id]&&!seen.has(id);id=views[id].parent||VIEW_PARENTS[id]){chain.unshift(id);seen.add(id);}
  return chain;
}

export function routeState(state) {
  return {trip:state.trip||null,controlInterface:state.controlInterface?structuredClone(state.controlInterface):null,page:state.page,referenceId:state.referenceId||null,referenceKind:state.referenceKind||null,domain:state.domain,view:state.view,component:state.component,variant:state.variant,
    technology:{...state.technology},electrification:state.electrification,platformEdge:state.platformEdge||'open',platformSensor:state.platformSensor||'lidar',presentation:state.presentation,processId:state.processId,processStep:state.processStep,roleId:state.roleId,mode:state.mode,scenario:state.scenario,sink:state.sink,
    cutaway:state.cutaway,exploded:state.exploded,explodeScope:state.explodeScope||'all',playing:false,pointPhase:state.pointPhase||0,turnoutPhase:state.turnoutPhase||0,turnoutDetail:Boolean(state.turnoutDetail),labels:state.labels,labelMode:state.labelMode||(state.labels===false?'off':'nearby'),lesson:state.lesson,
    instanceId:state.instanceId||null,functionalPath:state.functionalPath||null,allInstances:Boolean(state.allInstances),workspace:state.workspace||null,studyId:state.studyId||null};
}

export const PROPULSION_EFFECTS = {
  lim:'LIM primary and passive reaction rail are shown. The wheels support and guide the vehicle.',
  rotary:'Rotary motors and axle gearboxes replace the LIM. The passive reaction rail is removed.'
};
export const CONTROL_EFFECTS = {
  loop:'An insulated track loop and undercar pickup carry the illustrated control messages.',
  radio:'Wayside radios and an onboard antenna replace the inductive data-loop path.',
  fixed:'Lineside signals and detected track sections show the conventional fixed-block arrangement.',
  etcs1:'Balises and a lineside electronic unit show the Level 1 information path.',
  etcs2:'A radio block centre, train radio and balise references show the Level 2 information path.'
};

