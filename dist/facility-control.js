import { CONTROL_DESK_LAYOUT, CONTROL_WALL_LAYOUT, drawControlGlyph } from './workplace-reference-models.js';

const color = {
  offWhite:0xe6dfcf, concrete:0xc0bdb0, paving:0x777e80, grass:0x889487,
  graphite:0x233644, steel:0x546973, trim:0x8b9ca2, glass:0x7295a8,
  timber:0xc7aa84, textile:0x5c6a78, dark:0x162836,
  pale:0xcde6eb, cyan:0x55cbdb, blue:0x246bc7,
  purple:0x8168ad, green:0x74ad87, amber:0xd69942, brass:0xc0a068,
};

const roles = {
  traffic:{short:'Traffic',ink:color.cyan,description:'Read the reported condition of Section 2. Compare when the desk and wall update. A stale tag leaves the current occupation unresolved.'},
  power:{short:'Power',ink:color.amber,description:'Read the illustrative closed indication for Feeder 4. This separate input can remain available during a traffic reporting gap. A position alone cannot establish load current.'},
  station:{short:'Station',ink:color.green,description:'Lift B has a separate station status input. Its local availability alone cannot confirm the entire accessible passenger journey.'},
  comms:{short:'Comms',ink:0xbfa7e8,description:'Compare the briefing with the traffic screen. If Section 2 is stale, the communications desk must preserve that uncertainty in the example.'},
};

const racks = [
  {id:'gateway',label:'Field interface rack',description:'The patch field and managed switch bring defined field links to the host networks.',at:[6.95,0,-2.85]},
  {id:'hosts',label:'Application host and recorder',description:'The host interprets received points. The recorder preserves source and time. Check its log strip for an interval with no reports, even after reception resumes.',at:[8.63,0,-2.85]},
  {id:'ups',label:'Uninterruptible power supply',description:'Stored energy supplies selected local electronics while its load and runtime allow.',at:[10.31,0,-2.85]},
];
const route = {
  field:'#explore/control/train-detection/axle-counter/axle-counter-stopped',
  room:'#explore/operations/operations-centre/operations-centre/room',
  console:'#explore/operations/occ-workplace/occ-console/shared',
  equipment:'#explore/operations/occ-equipment/operations-equipment-room/normal',
  stale:'#explore/communications/communications-scada/scada-information-quality/stale',
  dependencies:'#explore/operations/dependencies/dependency-recovery/restored',
  incident:'#processes/incident-coordination',
};
const roomSource={
  label:'Network Rail · National Operations Centre',
  url:'https://www.networkrail.co.uk/stories/whats-the-national-operations-centre-and-how-does-it-help-passengers/',
  scope:'Public photographs support desk and shared display relationships. The two model buildings are fictional.',
};
const peopleSource={
  label:'TransLink · Inside SkyTrain Control',
  url:'https://buzzer.translink.ca/2023/11/translink-podcast-step-inside-the-skytrain-control-centre/',
  scope:'An operator describes functions and coordination with communications staff. The model uses an illustrative staffing and desk arrangement.',
};
const crossrailSource={
  label:'Crossrail Learning Legacy · Human factors at the Route Control Centre',
  url:'https://learninglegacy.crossrail.co.uk/documents/a-people-centred-design-human-factors-integration-of-the-crossrail-route-control-centre/',
  scope:'Supports the distinction between an operational room, incident space and ancillary rooms. The model shows no actual room plan.',
};
const handoverSource={
  label:'Health and Safety Executive · Shift handover',
  url:'https://www.hse.gov.uk/humanfactors/topics/shift-handover.htm',
  scope:'General guidance on two-way handover and cross-checking information. The backup exercise is fictional.',
};
const controlSteps=[
  {title:'Observe at the railway',text:'Follow a two-axle vehicle into the example detection section. In this case the second axle remains inside.',focus:'field',result:'A section output is evidence about a bounded location under the detector’s assumptions.'},
  {title:'Acquire an indication',text:'The field equipment publishes a section indication through the configured link. Follow it into the rack.',focus:'gateway',result:'Link activity carries evidence. It cannot establish what the field device observed on its own.'},
  {title:'Interpret and record',text:'The application receives the section identity, state and quality. The recorder keeps the event context separately.',focus:'hosts',result:'A received point needs its source and time. The event record and live application have separate responsibilities.'},
  {title:'Compare at the desk',text:'The traffic desk joins the report to its route picture and checks the current evidence before requesting a movement.',focus:'traffic',result:'A traffic request remains separate from route proving and train protection.'},
  {title:'Share the service picture',text:'The wall displays a summary. The communications position can pass an agreed update to the people who need it.',focus:'wall',result:'The wall is read-only here. Operators use the assigned applications and independent field evidence for decisions.'},
];
const backupSteps=[
  {title:'Observe both locations',text:'The primary facility owns the designated supervisory scope. The alternate facility can view an example readiness feed.',focus:'primary',result:'A live screen at the alternate site identifies a receiver, while supervisory ownership is a separate condition.'},
  {title:'Check the independent path',text:'Follow the separate field link to the alternate patch and switching rack. The local field equipment still supplies the point.',focus:'gateway',result:'A second path only covers the components it avoids. The origin and any shared dependencies still matter.'},
  {title:'Compare the evidence',text:'The alternate application reads a field point and can compare it with its readiness record.',focus:'hosts',result:'This tests the information path. A readiness indication is separate from evidence of authority.'},
  {title:'Review readiness',text:'The responsible staff can review the defined scope and outstanding work before any transfer is considered.',focus:'coordination',result:'A functioning backup display does not establish that staff, permissions and field conditions are ready.'},
  {title:'Read the current owner',text:'The shared wall summarizes readiness and shows primary ownership in this case.',focus:'wall',result:'The primary remains responsible for this supervisory scope. Valid information appears at both sites.'},
];
const controlLossSteps=[
  {title:'Field condition persists',text:'Start before passage. The vehicle can still enter the section even if the supervisory report is interrupted.',focus:'field',result:'The field state and the availability of a remote display can change independently.'},
  {title:'Find the missing handoff',text:'Follow the field-side message to the network entry. It cannot reach the building rack over the selected path.',focus:'primary',result:'A loss of delivery cannot justify the assumption that the section cleared.'},
  {title:'Retain the earlier record',text:'The host keeps its last reported condition with quality marked stale. The recorder still contains the events received earlier.',focus:'hosts',result:'Historical values remain evidence of earlier reports. They cannot establish the current condition.'},
  {title:'Show uncertainty at the desk',text:'The amber marker qualifies the traffic view. Other workstations can still use separate sources in this example.',focus:'traffic',result:'Treat the occupation state as unconfirmed at the desk. Use the applicable railway arrangements to obtain current evidence.'},
  {title:'Share what is known',text:'The shared wall marks the stale report. Communications can brief other staff using that qualification.',focus:'wall',result:'A shared summary inherits the quality of its source. A careful update distinguishes observed, old and unconfirmed information.'},
];
const controlRecoverySteps=[
  {title:'Begin at the field source',text:'A restored link again allows field observations to cross the boundary. The selected section can remain occupied.',focus:'field',result:'A communications repair does not change the railway conditions that the device observes.'},
  {title:'Receive a new report',text:'Trace the current indication through the field interface rather than treating the presence of a carrier as enough.',focus:'gateway',result:'A network link and valid fresh application data are separate observations.'},
  {title:'Recognize the gap',text:'The host can interpret the new report. Earlier missing observations are still missing from the event record.',focus:'hosts',result:'Resuming reception does not recreate past events.'},
  {title:'Review the renewed evidence',text:'The desk can use the new valid report to review the section condition and any continuing restrictions.',focus:'traffic',result:'Fresh evidence supports an assessment. Operational movement authority still comes from the applicable signalling and protection functions.'},
  {title:'Update the overview',text:'The shared wall now reflects current reporting and staff can coordinate any remaining restrictions.',focus:'wall',result:'Current status, established movement conditions and the history of the outage still answer different questions.'},
];
const backupLossSteps=[
  {title:'Primary path unavailable',text:'Find the inactive primary path. The alternate facility still has an example field connection.',focus:'primary',result:'Loss of one site does not by itself show what survived at the railway or at the other site.'},
  {title:'Receive on the alternate route',text:'Follow the readiness indication into the alternate rack and compare the routing with normal service.',focus:'gateway',result:'Independent routing can preserve observation. Shared source, power or software dependencies can still matter.'},
  {title:'Separate fresh and missing records',text:'Compare a valid alternate indication with the history that was available before the outage.',focus:'hosts',result:'The present observation cannot reconstruct the missing interval.'},
  {title:'Keep control held',text:'Staff review continuity and handover conditions at the coordination desk. This case still has no accepted transfer.',focus:'coordination',result:'Receipt of reports does not grant permission to issue supervisory requests.'},
  {title:'Display the held condition',text:'The wall marks the role held even though the alternate traffic display has received an occupied indication. Compare that current report with the open interval in the log.',focus:'wall',result:'A visible and useful alternate picture is compatible with a held supervisory scope.'},
];
const backupRecoverySteps=[
  {title:'Establish the starting state',text:'The primary stays out of the selected scope while evidence is collected at the alternate site.',focus:'primary',result:'The model begins with a defined block on overlapping supervisory ownership.'},
  {title:'Confirm field reception',text:'Trace the independent link to the alternate rack and look for current, valid reporting.',focus:'gateway',result:'A verified application report carries more evidence than the state of a physical link alone.'},
  {title:'Review continuity',text:'The host can read the fresh report. State and configuration can be reviewed while the recorded gap remains visible in the study explanation.',focus:'hosts',result:'Current reports do not settle historical uncertainty or resolve earlier unconfirmed requests.'},
  {title:'Acknowledge the selected scope',text:'Staff complete the modelled review and acknowledge the scope and outstanding work at the handover desk.',focus:'coordination',result:'This exercise assumes the required checks and authority are established. Actual handover requirements depend on the railway.'},
  {title:'Show the confirmed owner',text:'The shared wall changes from pending to alternate ownership for this exercise.',focus:'wall',result:'A reported transfer combines current evidence, assigned authority and an acknowledged handover. The previous record gap remains.'},
];

function strip(k,parent,a,b,y,shade,width=.012){
  const dx=b[0]-a[0], dz=b[1]-a[1];
  const mesh=k.box(parent,[Math.hypot(dx,dz),.012,width],[(a[0]+b[0])*.5,y,(a[1]+b[1])*.5],shade);
  mesh.rotation.y=-Math.atan2(dz,dx);
}
// Static sign meshes work in both renderers. Only switch visibility when a
// report arrives. There is no per-frame texture creation or independent timer.
function displayStrip(k,parent,at,w,h,records){
  const lines=records.map(([label,warning])=>{
    const line=k.sign(parent,label,at,w,h,warning?0x653505:0x0e3547,warning?0xffe0a7:0xe0f4fb);
    line.name='application message';
    return line;
  });
  return i=>{for(const [index,line] of lines.entries())line.visible=index===i;};
}

function application(k,p,w,h,type,shared,backup){
  const label=roles[type].short;
  const title=shared?'Network · '+label:label;
  k.sign(p,title,[-w*.05,h*.344,.069],w*.78,h*.232,color.dark,roles[type].ink);
  const data={
    traffic:[['Section 2 · waiting'],['S2 · occupied'],['S2 · stale',true],['S2 · new report']],
    power:[['Feeder 4 · closed']],
    station:[['Lift B · available']],
    comms:[['Awaiting update'],['Service brief'],['Qualify report',true],['Update received']]
  };
  const status=displayStrip(k,p,[0,-h*.34,.079],.96*w,h*.235,data[type]);
  return t=>{
    const arrived=t>=(shared?.82:.63);
    const lost=!backup&&k.scenario===1;
    if(type==='traffic')status(lost&&t>.30?2:arrived?(k.scenario===2?3:1):0);
    else if(type==='comms')status(t<.96?0:lost?2:k.scenario===2?3:1);
    else status(0);
  };
}

function screen(k,parent,at,w,h,type,ink,angle=0,role=null){
  const p=k.group(parent,'display-'+type,at);
  p.rotation.y=angle;
  k.box(p,[w+.05,h+.05,.09],[0,0,-.026],color.graphite);
  k.box(p,[w,h,.018],[0,0,.026],color.dark);
  const art=k.group(p,'synthetic-readout');
  drawControlGlyph(k,art,w,h,type,ink);
  const warning=k.group(p,'readout-quality');
  warning.visible=false;
  k.box(warning,[w*.84,.041,.024],[0,-h*.34,.06],color.amber);
  k.box(warning,[.065,.072,.026],[w*.37,-h*.34,.069],color.amber);
  const updated=k.box(p,[.070,.048,.026],[w*.35,h*.34,.067],color.cyan,'new-indication');
  updated.visible=false;
  const updateLabel=role?application(k,p,w,h,type,role.shared,role.backup):null;
  if(role){
    // The text is the primary cue. Keep the short colour bar above the text.
    warning.position.y=h*.115;
    warning.children[0].scale.y=.014;
    warning.children[1].visible=false;
  }
  return {type,warning,updated,p,updateLabel};
}

function chair(k,parent,at,ink){
  const p=k.group(parent,'task-chair',at);
  k.box(p,[.54,.10,.49],[0,.49,0],color.textile);
  k.box(p,[.50,.55,.091],[0,.78,.23],color.textile);
  k.box(p,[.38,.31,.025],[0,.78,.177],ink);
  k.cylinder(p,.045,.38,[0,.24,0],color.steel);
  for(let i=0;i<5;i++){
    const arm=k.group(p,'chair-base');arm.rotation.y=i*Math.PI*.4;
    k.box(arm,[.055,.04,.34],[0,.09,.15],color.steel);
    k.cylinder(arm,.039,.04,[0,.053,.31],color.graphite,'x');
  }
}
function seatedOperator(k,desk,at,shirt){
  // Feet face the worktop, with thighs beneath it and forearms over the front edge.
  const p=k.group(desk,'seated-controller',at),skin=0xae7858,trouser=0x243949;
  k.cylinder(p,.174,.48,[0,.852,-.053],shirt).rotation.x=-.09;
  k.cylinder(p,.064,.10,[0,1.12,-.082],skin);
  k.sphere(p,.126,[0,1.248,-.096],skin);
  k.sphere(p,.113,[0,1.301,-.073],0x41322d);
  for(const side of [-1,1]){
    const leg=.106*side,arm=.209*side;
    k.path(p,[[leg,.60,-.013],[leg,.59,-.407],[leg,.113,-.446]],trouser,.073);
    k.box(p,[.145,.092,.246],[leg,.058,-.513],0x202d3a);
    k.path(p,[[arm,1.00,-.062],[arm,.845,-.293]],shirt,.055);
    k.path(p,[[arm,.845,-.293],[arm,.895,-.511],[arm,.883,-.585]],skin,.036);
  }
}
function desk(k,room,spec,backup){
  const {id,label,x,z}=spec;
  const role=roles[id];
  const desk=k.item(room,id,label,role.description,[x,0,z],[0,1.25,0]);
  const desktop=k.group(desk,'faceted-worktop');
  k.box(desktop,[3.35,.086,1.02],[0,.77,-.05],color.offWhite);
  for(const side of [-1,1]){
    const wing=k.box(desktop,[.63,.086,1.00],[side*1.89,.77,.012],color.offWhite);
    wing.rotation.y=-side*.12;
    k.box(desk,[.34,.67,.79],[side*1.54,.355,-.05],color.graphite);
    k.box(desk,[.37,.05,.98],[side*1.54,.06,-.03],color.steel);
  }
  k.box(desk,[2.54,.22,.072],[0,.57,-.39],color.steel);
  k.box(desk,[2.85,.022,.024],[0,.827,.50],role.ink);
  k.sign(desk,role.short,[1.47,.888,.39],.76,.17,color.graphite,color.offWhite);
  const main=screen(k,desk,[0,1.26,-.37],1.35,.67,id,role.ink,0,{shared:false,backup});
  const auxiliary={
    traffic:['Section log','Time · quality'],
    power:['Supply path','Local telemetry'],
    station:['Lifts and plant','Asset status'],
    comms:['Voice channel','Message log']
  }[id];
  for(const side of [-1,1]){
    const aux=screen(k,desk,[side*1.22,1.22,-.26],.95,.57,side===1?'comms':id,role.ink,-side*.18);
    k.sign(aux.p,auxiliary[side<0?0:1],[0,.193,.069],.903,.128,color.dark,role.ink);
    k.box(desk,[.072,.27,.08],[side*1.22,.945,-.29],color.steel);
    k.box(desk,[.32,.03,.23],[side*1.22,.824,-.26],color.graphite);
  }
  k.box(desk,[.086,.30,.10],[0,.941,-.4],color.steel);
  k.box(desk,[.39,.03,.29],[0,.824,-.36],color.graphite);
  k.box(desk,[.62,.03,.21],[-.21,.831,.27],color.graphite);
  if(k.level>=2){
    for(let row=0;row<3;row++)for(let key=0;key<10;key++){
      k.box(desk,[.043,.008,.032],[-.472+key*.057,.850,.22+row*.052],color.trim);
    }
  }
  k.box(desk,[.10,.046,.14],[.30,.843,.26],color.graphite);
  const voice=k.group(desk,'talkback-terminal',[1.06,.837,.28]);
  k.box(voice,[.31,.057,.23],[0,.02,0],color.graphite);
  k.box(voice,[.12,.027,.045],[-.032,.058,-.044],role.ink);
  k.path(voice,[[.067,.043,-.086],[.067,.14,-.086],[.103,.24,-.038]],color.steel,.014);
  k.box(voice,[.057,.035,.057],[.103,.251,-.038],color.graphite);
  if(k.level>0){
    const loom=k.group(desk,'console service loom');
    k.box(loom,[2.87,.09,.103],[0,.642,-.458],color.graphite);
    for(const x of [-1.22,0,1.22]){
      k.path(loom,[[x+.037,1.05,x?-.31:-.419],[x+.102,.86,-.599],[x+.102,.64,-.599],[x+.10,.642,-.491]],color.dark,.014);
    }
    k.path(loom,[[-1.31,.634,-.46],[-1.31,.12,-.46],[-1.41,.027,-.356]],color.steel,.032);
    if(k.level===3){
      k.box(loom,[.63,.031,.41],[-.75,.683,-.081],color.steel,'terminal tray');
      k.box(loom,[.58,.018,.357],[-.75,.71,-.081],0x306753,'terminal board');
      for(let n=0;n<6;n++)k.box(loom,[.054,.026,.09],[-.976+n*.087,.743,.009],color.graphite,'terminal interface');
    }
  }
  const seatAt=[0,0,.91];
  chair(k,desk,seatAt,role.ink);
  if(k.level!==3)seatedOperator(k,desk,seatAt,id==='comms'?0x5e648b:0x476e83);
  k.box(desk,[.063,.064,.039],[-1.9,.79,.50],backup?color.green:color.cyan);
  return main;
}

function enclosure(k,room,backup){
  k.box(room,[17.9,.20,10.0],[2.4,-.13,0],color.concrete);
  k.box(room,[11.35,.056,9.65],[-.48,-.018,0],color.textile);
  k.box(room,[5.79,.056,9.65],[8.13,-.018,0],color.offWhite);
  for(let x=-5.8;x<10.95;x+=.65)strip(k,room,[x,-4.79],[x,4.79],.016,x<5?0x74818c:0xbdb9ad);
  for(let z=-4.55;z<4.8;z+=.65)strip(k,room,[-6.12,z],[10.99,z],.02,0xa1a7a4);
  k.box(room,[17.25,.26,.17],[2.42,.125,-4.81],color.trim);
  k.box(room,[.17,.26,9.68],[-6.20,.125,0],color.trim);
  k.box(room,[.17,.26,9.68],[11.04,.125,0],color.trim);
  // Leave a clear opening at the apron and routes through both partitions.
  for(const [start,end] of [[-6.205,5.015],[6.785,11.045]])
    k.box(room,[end-start,.22,.16],[(start+end)/2,.105,4.78],color.trim);
  for(const [start,end] of [[-4.73,-.66],[1.15,1.25],[3.2,4.73]])
    k.box(room,[.085,.19,end-start],[5.13,.089,(start+end)/2],color.graphite);
  for(const z of [-4.43,-2.54,-.66,1.15,3.20,4.62]){
    k.box(room,[.09,.95,.09],[5.13,.469,z],color.steel);
  }
  for(const z of [-3.48,-1.60,3.91]){
    k.box(room,[.058,.64,1.79],[5.13,.46,z],color.glass);
    k.box(room,[.087,.037,1.81],[5.13,.793,z],color.steel);
  }
  for(const x of [-5.96,4.97,10.81]){
    k.box(room,[.17,3.32,.16],[x,1.65,-4.69],color.steel);
  }
  k.box(room,[11.25,.087,.14],[-.44,3.25,-4.69],color.trim);
  if(k.level===0){
    const shell=k.group(room,'building-envelope');
    const cladding=backup?0xa5a398:0xaebdba;
    k.box(shell,[11.29,3.04,.135],[-.50,1.77,-4.71],cladding);
    k.box(shell,[5.73,3.04,.135],[8.10,1.77,-4.71],color.graphite);
    for(const x of [-6.12,10.97])k.box(shell,[.13,1.05,9.47],[x,1.05,0],cladding);
    for(let j=0;j<12;j++){
      const x=-5.86+j*1.02;
      k.box(shell,[.94,1.32,.095],[x,2.15,-4.61],color.glass);
      k.box(shell,[.044,2.83,.14],[x-.50,1.67,-4.55],color.trim);
    }
    for(const x of [-5.1,-3.85,-2.60,-1.35,.8,2.05,3.30,4.55]){
      k.box(shell,[1.22,.56,.09],[x,1.13,4.69],color.glass);
      k.box(shell,[.043,.65,.14],[x-.61,1.13,4.72],color.steel);
    }
    k.box(shell,[17.40,.18,3.66],[2.38,3.43,-2.91],color.offWhite);
    for(let i=0;i<6;i++)k.box(shell,[17.32,.038,.02],[2.38,3.548,-4.4+i*.52],color.steel);
    k.box(shell,[5.59,.15,9.17],[8.15,3.45,0],color.offWhite);
    for(const x of [7.02,9.40]){
      k.box(shell,[1.25,.40,1.07],[x,3.72,.72],color.trim);
      for(let i=0;i<6;i++)k.box(shell,[.99,.019,.073],[x,3.931,.34+i*.147],color.graphite);
    }
    k.box(shell,[3.01,.15,1.45],[5.92,2.55,4.76],color.graphite);
    for(const x of [4.55,7.26])k.box(shell,[.11,2.45,.11],[x,1.23,5.19],color.steel);
    k.box(shell,[1.76,2.17,.12],[5.9,1.08,4.72],color.glass);
    k.box(shell,[.05,2.2,.17],[5.89,1.1,4.80],color.graphite);
    k.sign(shell,backup?'Alternate control':'Operations control',[5.91,2.56,5.51],2.61,.28);
    return;
  }
  const service=k.group(room,'coordination-partition');
  for(const [start,end] of [[5.295,7.62],[9.2,10.925]])
    k.box(service,[end-start,.62,.13],[(start+end)/2,.31,1.25],color.steel);
  for(const x of [5.4,7.62,9.2,10.8])k.box(service,[.095,1.18,.095],[x,.59,1.25],color.steel);
  k.box(service,[2.15,.37,.06],[6.51,.806,1.25],color.glass);
  k.box(service,[1.53,.37,.06],[9.98,.806,1.25],color.glass);
  k.sign(service,'Technical equipment',[6.52,1.05,1.33],1.68,.19);
  k.sign(service,'Service aisle',[8.4,.032,.74],1.46,.212,color.graphite,color.pale,'floor');
  // Cabinet rear service rail and header, set behind the exposed rack faces.
  const support=k.group(room,'technical services');
  for(const x of [5.58,7.8,10.88])k.box(support,[.069,2.99,.069],[x,1.50,-4.17],color.trim);
  for(const z of [-4.28,-4.01])k.box(support,[5.5,.08,.055],[8.22,2.66,z],color.steel);
  for(let n=0;n<15;n++)k.box(support,[.038,.058,.29],[5.65+n*.369,2.68,-4.146],color.trim);
  for(const {at:[x]} of racks){
    k.path(support,[[x,2.38,-3.12],[x,2.58,-3.22],[x,2.73,-3.47],[x,2.73,-4.11],[x>8?7.83:5.55,2.73,-4.11]],color.graphite,.038,'rack loom');
  }
  k.sign(room,'Operations room',[-.36,.035,4.54],3.54,.40,color.graphite,color.offWhite,'floor');
}

function site(k,room,backup){
  const ground=k.group(room,'site-context');
  k.box(ground,[31,.10,17],[-1.9,-.31,0],color.grass);
  k.box(ground,[18.13,.08,3.10],[2.37,-.24,6.46],color.paving);
  k.box(ground,[18.13,.10,.74],[2.37,-.221,5.10],color.concrete);
  k.box(ground,[1.58,.11,2.86],[5.93,-.16,5.55],color.concrete);
  for(let i=0;i<8;i++)k.box(ground,[.55,.014,.04],[-5.6+1.8*i,-.188,6.76],color.offWhite);
  for(const [x,z] of [[-6.84,5.93],[10.55,6.87],[.17,6.86]]){
    k.cylinder(ground,.051,2.88,[x,1.15,z],color.steel);
    k.box(ground,[.42,.08,.21],[x+.16,2.61,z],color.graphite);
  }
  for(const [x,z] of [[-8.2,-4.2],[-7.8,3.9],[10.13,5.78],[-14.6,2.4],[-15.4,-3.4]]){
    k.cylinder(ground,.095,1.17,[x,.27,z],color.timber);
    k.sphere(ground,.55,[x,1.01,z],color.grass);
    k.sphere(ground,.38,[x-.21,1.17,z+.05],0x727d70);
  }
  if(backup)k.sign(ground,'Separate site · schematic',[8,-.16,7.77],3.83,.35,color.graphite,color.offWhite,'floor');
}

function sharedDisplay(k,room,backup){
  const wall=k.item(room,'wall','Shared display wall','This read-only summary consolidates pictures. Operator input remains on the local desks.',[-.18,0,-4.15],[0,2.42,.25]);
  k.box(wall,[10.47,3.25,.15],[0,1.625,-.28],color.graphite);
  k.box(wall,[9.83,.04,.33],[0,3.21,-.10],color.trim);
  k.box(wall,[9.83,.023,.12],[0,3.16,.057],color.pale);
  for(const side of [-1,1])for(let i=0;i<5;i++)k.box(wall,[.041,2.87,.13],[side*(4.43+i*.145),1.48,-.11],color.timber);
  const screens=[];
  for(let j=0;j<2;j++)for(let i=0;i<3;i++){
    const type=CONTROL_WALL_LAYOUT[j][i];
    screens.push(screen(k,wall,[(i-1)*2.68,1.54+j*.95,.027],2.59,.88,type,roles[type].ink,0,{shared:true,backup}));
  }
  const label=backup
    ? ['Standby · primary owns scope','Readiness only · control held','Backup owns selected scope'][k.scenario]
    : ['Reported service picture','Last report · quality stale','Fresh reports · review restrictions'][k.scenario];
  const outcome=k.sign(wall,label,[0,.80,.093],4.86,.29,color.dark,color.offWhite);
  const indicator=k.box(wall,[.15,.15,.11],[-2.58,.802,.109],k.scenario===1?color.amber:color.cyan,'shared-status-indicator');
  const pending=k.level>=4&&(!backup||k.scenario===2)
    ? k.sign(wall,backup?'Handover pending':'Awaiting section update',[0,.80,.093],4.86,.29,color.dark,color.offWhite)
    : null;
  const pendingIndicator=pending?k.box(wall,[.15,.15,.11],[-2.58,.802,.109],color.amber,'handover-pending-indicator'):null;
  return {screens,outcome,pending,indicator,pendingIndicator};
}

function rack(k,room,spec){
  const p=k.item(room,spec.id,spec.label,spec.description,spec.at,[0,1.36,.55]);
  const exposed=k.level===3;
  const gateway=spec.id==='gateway';
  k.box(p,[1.12,.07,1.0],[0,.10,0],color.steel);
  k.box(p,[1.15,.06,.94],[0,2.36,0],color.trim);
  for(const x of [-.52,.52])for(const z of [-.40,.40]){
    k.box(p,[.09,2.22,.07],[x,1.25,z],color.steel);
    if(z>0&&k.level>=2)for(let i=0;i<17;i++)k.box(p,[.023,.024,.016],[x, .29+i*.112,z+.038],color.graphite);
  }
  k.box(p,[1.10,2.18,.057],[0,1.25,-.45],color.graphite);
  if(exposed&&gateway){
    // The right-hand hinge lets the leaf swing into the aisle, clear of the tray.
    const openDoor=k.group(p,'open-rack-door',[.553,1.25,.452]);openDoor.rotation.y=1.61;
    for(const y of [-1.10,1.10])k.box(openDoor,[1.05,.049,.045],[-.52,y,0],color.trim);
    for(const x of [-1.037,-.01])k.box(openDoor,[.046,2.20,.046],[x,0,0],color.trim);
    for(let i=1;i<12;i++)k.box(openDoor,[1.00,.022,.028],[-.52,-1.07+i*.177,0],color.steel);
  }else{
    for(const x of [-.57,.57])k.box(p,[.041,2.13,.91],[x,1.25,-.01],color.graphite);
  }
  const modules=spec.id==='ups'?[.42,.68,.94,1.37,1.65]:[.40,.62,.83,1.32,1.65,1.93,2.13];
  for(const [i,y]of modules.entries()){
    const pull=exposed&&i===(spec.id==='ups'?2:4)?.41:0;
    k.box(p,[.94,.15,.81],[0,y,pull-.015],color.graphite,'rack-tray');
    k.box(p,[.96,.12,.035],[0,y,.401+pull],i%2?color.steel:color.dark);
    k.box(p,[.092,.024,.019],[-.395,y,.425+pull],i===1?color.amber:color.green);
    const kind=spec.id==='gateway'&&i>=4?'ports':'vents';
    for(let j=0;j<8;j++)k.box(p,[.055,.035,.017],[-.32+j*.086,y,.430+pull],kind==='ports'?color.dark:color.trim);
    if(pull&&gateway){
      const card=k.group(p,'switch-electronics',[0,y+.086,pull-.048]);
      k.box(card,[.84,.023,.67],[0,0,0],0x416d60);
      for(const x of [-.28,0,.25])k.box(card,[.12,.045,.14],[x,.031,-.19+x*.12],color.dark);
      for(let n=0;n<7;n++)k.box(card,[.061,.06,.10],[-.302+n*.10,.039,.24],color.trim);
      for(const x of [-.24,.14])k.box(card,[.14,.053,.12],[x,.034,.016],color.graphite);
    }else if(pull&&spec.id==='hosts'){
      const recorder=k.group(p,'recorder media tray',[0,y+.082,pull-.016]);
      for(const x of [-.319,-.106,.106,.319]){
        k.box(recorder,[.185,.074,.40],[x,.043,.151],color.trim,'removable storage');
        k.box(recorder,[.14,.022,.021],[x,.043,.354],color.graphite,'carrier');
        k.cylinder(recorder,.066,.026,[x,.044,-.15],color.steel,'y','cooling fan');
      }
    }else if(pull){
      const bank=k.group(p,'storage string',[0,y+.08,pull-.016]);
      for(let n=0;n<4;n++){
        const x=(n-1.5)*.216;
        k.box(bank,[.196,.193,.49],[x,.096,.072],color.graphite,'battery module');
        for(const side of [-1,1])k.cylinder(bank,.021,.04,[x+.054*side,.21,.222],side===1?color.brass:color.trim,'y','module post');
        if(n<3)k.box(bank,[.111,.015,.029],[x+.108,.235,.222],color.brass,'module strap');
      }
    }
  }
  if(gateway&&k.level>=2){
    for(const [n,x] of [-.32,-.148,.024,.196].entries()){
      const projection=exposed?.41:0;
      k.path(p,[[x,2.13,.43],[x,2.13,.55],[x+.048,2.05,.64],[x+.086,1.78,.67+projection],[x+.086,1.65,.58+projection],[x+.086,1.65,.43+projection]],n%2?color.amber:color.cyan,.011,'switch patch jumper');
    }
  }
  if(spec.id==='hosts'){
    const state=displayStrip(k,p,[0,1.166,.433],.91,.138,[['LOG · current'],['LOG · gap',true],['LOG · awaiting']]);
    const update=t=>state(k.scenario===0?(t>=.47?0:2):k.scenario===1&&t<.30?2:1);
    if(k.level>=4)k.update(update);else update(1);
  }
  k.sign(p,spec.id==='gateway'?'Field switch':spec.id==='hosts'?'Host · recorder':'UPS',[0,2.23,.47],1.0,.14,color.dark,color.offWhite);
}

function fieldEquipment(k,room,backup){
  const field=k.item(room,'field','Trackside equipment','The field detector supplies section evidence. Receiving it elsewhere does not change the detected section.',[-11.1,0,-.72],[0,.76,.30]);
  k.box(field,[7.42,.18,1.78],[-.64,-.12,-1.24],color.paving);
  for(let i=0;i<15;i++)k.box(field,[.15,.08,1.5],[-4.0+i*.47,-.017,-1.24],color.timber);
  for(const z of [-1.80,-.68]){
    k.box(field,[7.41,.063,.075],[-.64,.042,z],color.steel);
    k.box(field,[7.41,.024,.132],[-.64,.006,z],color.graphite);
  }
  for(const x of [-2.9,1.5]){
    k.box(field,[.18,.11,.14],[x,.115,-.572],color.amber);
    k.path(field,[[x,.08,-.51],[x,.012,.13],[.15,.012,.13]],color.graphite,.026);
  }
  k.box(field,[.61,.10,.55],[.15,.068,.45],color.concrete);
  k.box(field,[.46,.66,.37],[.15,.438,.45],color.steel);
  k.box(field,[.40,.55,.025],[.15,.46,.648],color.graphite);
  k.box(field,[.056,.034,.021],[.28,.50,.669],color.trim);
  k.sign(field,'Remote field equipment',[-.92,.79,.65],2.59,.23);
  const vehicle=k.group(field,'teaching-vehicle',[backup?-.25:-3.46,0,-1.24]);
  k.box(vehicle,[1.39,.44,.79],[0,.505,0],color.offWhite);
  k.box(vehicle,[1.21,.122,.79],[0,.80,0],color.steel);
  k.box(vehicle,[1.40,.058,.80],[0,.415,0],color.blue);
  for(const x of [-.38,.0,.38]){
    for(const z of [-.402,.402])k.box(vehicle,[.25,.134,.015],[x,.64,z],color.glass);
  }
  for(const x of [-.49,.49]){
    k.cylinder(vehicle,.036,1.12,[x,.1935,0],color.steel,'z','teaching axle');
    for(const z of [-.56,.56])k.cylinder(vehicle,.12,.077,[x,.1935,z],color.graphite,'z','running wheel');
  }
  if(!backup&&k.level<4)vehicle.position.x=1.55;
  const signal=k.box(field,[.07,.07,.022],[.035,.58,.672],backup?color.cyan:color.amber);
  if(k.level>=4)k.update(t=>{
    vehicle.position.x=backup?-.25:-3.46+5.01*Math.min(1,t/.30);
    signal.visible=backup||t>.10;
  });
}

function primaryMarker(k,room,backup){
  if(!backup){
    const place=k.item(room,'primary','Building network entry',
      'The site network boundary is distinct from the field sensor and the application that consumes its point.',[-6.85,0,-4.0],[0,.63,.33]);
    k.box(place,[.85,.095,.70],[0,.06,0],color.concrete);
    k.box(place,[.54,.76,.48],[0,.44,0],color.steel);
    for(let i=0;i<4;i++)k.box(place,[.38,.024,.022],[0,.31+i*.087,.249],color.graphite);
    k.box(place,[.074,.046,.023],[.14,.72,.249],k.scenario===1?color.amber:color.green);
    k.sign(place,'Network entry',[-.18,.95,.29],1.31,.18);
    return;
  }
  const place=k.item(room,'primary','Primary control site',
    'The primary site has its own supervisory scope. Compare which site can receive evidence and which one is the owner.',[-10.0,0,3.31],[0,.78,.44]);
  k.box(place,[2.29,.08,1.31],[0,.017,0],color.concrete);
  k.box(place,[1.98,1.09,1.06],[0,.60,0],color.graphite);
  k.box(place,[2.06,.09,1.14],[0,1.18,0],color.trim);
  for(let i=0;i<5;i++){
    k.box(place,[.29,.47,.040],[-.71+i*.354,.69,.544],color.glass);
  }
  k.box(place,[.16,.07,.036],[.76,.41,.559],k.scenario===0?color.cyan:color.amber);
  k.sign(place,['Primary owns scope','Primary unavailable','Primary retained out of scope'][k.scenario],[0,1.39,.27],2.58,.21);
}
function coordination(k,room,backup){
  const c=k.item(room,'coordination',backup?'Handover and verification desk':'Incident coordination table',
    'Compare the named supervisory owner on the top row with record continuity below. Accepted responsibility can coexist with a gap in the record.',[8.15,0,3.26],[0,.80,.28]);
  k.box(c,[2.75,.085,1.28],[0,.76,0],color.timber);
  for(const x of [-1.11,1.11])for(const z of [-.45,.45])k.box(c,[.075,.73,.075],[x,.365,z],color.steel);
  k.box(c,[.63,.024,.41],[-.61,.822,.03],color.offWhite);
  k.box(c,[.61,.027,.30],[.52,.830,-.05],color.graphite);
  for(let i=0;i<4;i++)k.box(c,[.43,.012,.023],[.50,.851,-.164+i*.061],i===2?color.amber:color.cyan);
  chair(k,c,[0,0,.99],color.blue);
  const check=k.group(c,'scope check',[-.009,0,-.412]);
  k.box(check,[.08,.31,.071],[0,.965,0],color.steel);
  k.box(check,[1.38,.604,.052],[0,1.28,0],color.graphite);
  const scope=displayStrip(k,check,[0,1.404,.033],1.30,.206,
    [['Primary owns'],['Control held',true],['Backup owns'],['Review pending',true]]);
  const record=displayStrip(k,check,[0,1.16,.033],1.30,.206,
    [['Log current'],['Log gap',true],['Check pending']]);
  const update=t=>{
    const waiting=k.scenario===1&&t<.30;
    scope(!backup||k.scenario===0?0:k.scenario===1?1:t<.91?3:2);
    record(k.scenario===0?(t>=.47?0:2):waiting?2:1);
  };
  if(k.level>=4)k.update(update);else update(1);
  const facing=backup?'Handover review':'Incident coordination';
  k.sign(c,facing,[0,.033,1.56],2.86,.32,color.graphite,color.offWhite,'floor');
}

function traces(k,room,backup){
  const [first,host,power]=racks.map(({at})=>[at[0],.43,at[2]+.50]);
  const field=[-10.95,.45,-.01], primary=[-10,.63,3.86];
  const traffic=[-2.50,.85,-1.13],comms=[2.50,.85,2.78],wall=[-.18,1.09,-3.98],review=[8.15,.83,3.26];
  const [normal,degraded,recovery]=[0,1,2].map(i=>k.scenario===i);
  const across=[[6.94,.18,-3.80],[-3.86,.18,-3.80]];
  const lead=[field,[-8.1,.17,-.01],[-8.1,.17,-4.0],[6.95,.17,-4.0],first];
  if(backup){
    const primaryRoute=[field,[-12.3,.17,1.7],[-12.3,.17,3.62],primary];
    if(normal)k.flow(room,'field','primary',primaryRoute,color.blue,[0,.22],'Field report to primary');
    else k.path(room,primaryRoute,color.trim,.028);
    k.flow(room,'field','gateway',[field,[-8.1,.17,-.02],[-8.1,.17,-4.08],[6.95,.17,-4.08],first],
      recovery?color.blue:color.purple,[.07,.30],recovery?'Fresh report through alternate route':'Alternate route readiness feed');
  }else if(degraded){
    const breakAt=[-6.85,.43,-3.75];
    k.flow(room,'field','primary',[field,[-8.1,.17,-.01],[-8.1,.17,-4.0],breakAt],color.amber,[0,.30],'Field-side report meets unavailable link');
    k.path(room,[[-6.12,.17,-4.0],[6.95,.17,-4.0],first],color.trim,.028);
    k.box(room,[.12,.08,.41],[-6.46,.18,-4.0],color.amber);
  }else{
    k.flow(room,'field','gateway',lead,color.blue,[0,.29],recovery?'Fresh field indication after reconnection':'Section indication from local equipment');
  }

  if(!degraded||backup){
    k.flow(room,'gateway','hosts',[first,[7.69,.52,-2.32],host],backup&&!recovery?color.purple:color.blue,[.25,.49],'Acquire and interpret the reported point');
    k.flow(room,'hosts','traffic',[host,[host[0],.18,-3.80],...across,[-3.86,.18,-1.13],traffic],
      backup&&!recovery?color.purple:color.cyan,[.47,.68],backup&&!recovery?'Read-only readiness at the alternate desk':'Local display retrieves the interpreted point');
    k.flow(room,'hosts','wall',[host,[host[0],2.92,-3.72],[-.18,2.92,-3.98],wall],
      color.purple,[.70,.94],'Presentation path to shared wall');
  }else{
    k.path(room,[first,host,[host[0],.18,-3.80],...across,traffic],color.trim,.030);
    k.path(room,[host,[host[0],2.92,-3.72],[-.18,2.92,-3.98],wall],color.trim,.030);
  }
  if(backup){
    k.flow(room,'traffic','coordination',[traffic,[-2.50,.22,.83],[7.05,.22,.83],[7.05,.47,3.26],review],
      recovery?color.cyan:color.amber,[.64,.87],recovery?'Confirmed review and named owner':'Conditions reviewed with control held');
  }else{
    k.flow(room,'traffic','comms',[traffic,[-2.50,.22,.72],[2.50,.22,.72],comms],
      degraded?color.amber:color.purple,[.68,.96],degraded?'Communicate uncertainty':'Coordinate a service update');
  }
  k.flow(room,'ups','hosts',[power,[9.43,.14,-2.16],host],color.brass,[0,.25],'Separate electrical supply to selected hardware');
}
function buildControl(k,backup){
  const room=k.group(k.root,backup?'backup-control-facility':'operations-control-centre');
  enclosure(k,room,backup);
  if(k.level===0)site(k,room,backup);
  fieldEquipment(k,room,backup);
  primaryMarker(k,room,backup);
  const displays=sharedDisplay(k,room,backup);
  const desks=CONTROL_DESK_LAYOUT.map(spec=>desk(k,room,spec,backup));
  for(const spec of racks)rack(k,room,spec);
  coordination(k,room,backup);
  if(k.level>=4)traces(k,room,backup);
  const applyStatus=t=>{
    const snapshot=k.level<4?t+1:t;
    const stale=!backup&&k.scenario===1&&snapshot>.30;
    const updated=snapshot>=.63;
    for(let i=0;i<desks.length;i++){
      desks[i].updateLabel(snapshot);
      desks[i].warning.visible=stale&&i===0;
      desks[i].updated.visible=i===0&&updated&&!stale;
    }
    for(const display of displays.screens){
      display.updateLabel(snapshot);
      display.warning.visible=stale&&display.type==='traffic';
      display.updated.visible=display.type==='traffic'&&snapshot>=.82&&!display.warning.visible;
    }
    if(displays.pending){
      displays.outcome.visible=stale||snapshot>=(backup?.91:.82);
      displays.pending.visible=!displays.outcome.visible;
      displays.indicator.visible=displays.outcome.visible;
      displays.pendingIndicator.visible=displays.pending.visible;
    }
  };
  applyStatus(0);
  if(k.level>=4)k.update(applyStatus);
  if(k.level===3)k.fit([7.10,1.26,-2.39],5.55,[1,.55,1.55]);
  else if(k.level===1)k.fit([2.25,1.3,-.10],24,[.60,.95,1.4]);
  else if(k.level===2)k.fit([2.25,1.18,-.10],24,[.85,.88,1.35]);
  else if(k.level===0)k.fit([-2.2,.78,.36],36,[1,.78,1.25]);
  else k.fit([-1.25,1.13,.16],32,[.78,.9,1.38]);
}

const backupSource={
  label:'VolkerFitzpatrick · Crossrail Back Up Control Facility',
  url:'https://www.volkerfitzpatrick.co.uk/en/projects/crossrail-back-control-facility-and-tuca-training-facility',
  scope:'The contractor describes a separate two-storey facility supporting the main route control centre. The model is an alternate single-storey teaching layout.',
};
const responseSource={
  label:'Network Rail · Incident assessment and passenger updates',
  url:'https://www.networkrail.co.uk/rail-travel/delays-explained/how-we-keep-you-updated-when-theres-a-delay/',
  scope:'Explains coordination from observed reports to the information given to passengers. Processes and permissions depend on the railway.',
};

export const facilities=[
  {
    id:'control',title:'Operations control centre',
    subtitle:'Follow a section indication from the track to the traffic desk and shared display.',
    contexts:['operations-centre','occ-workplace','occ-equipment','occ-incident'],
    sources:[roomSource,peopleSource,crossrailSource,responseSource],
    levels:[
      {title:'Building and railway',text:'Field sources sit across the network. Look for the remote detector, the public-facing entrance and the technical wing alongside the control room.',focus:'field',see:route.room,seeLabel:'Open the control-room model'},
      {title:'Four desks, separate work',text:'Traffic, traction power, station systems and communications each have a desk. A shared display sits above the task monitors and can summarize evidence from several applications.',focus:'wall',see:route.room,seeLabel:'Compare the established room'},
      {title:'From rack to console',text:'The rack terminates the field communications path and links it to applications. Desks have a separate path to their task displays while the wall presents a shared picture.',focus:'traffic',see:route.console,seeLabel:'Inspect the local and remote consoles'},
      {title:'Inside the interface rack',text:'Follow the jumpers to the switching module. Beside it, compare the pulled recorder media with the battery string supporting selected electronics.',focus:'gateway',see:route.equipment,seeLabel:'Open the equipment-room detail'},
      {title:'Follow a field indication',text:'Predict when the local display can change. Step from a detected axle passage to the host, the desk and the shared operating picture.',focus:'field',see:route.field,seeLabel:'Run the axle counter study'},
      {title:'Data link unavailable',text:'Compare Section 2 at the desk and wall. A missing report affects the traffic picture. Feeder 4 and Lift B use separate inputs. Look for a log gap even after a new report arrives.',focus:'traffic',see:route.stale,seeLabel:'Inspect the stale-indication example'},
    ],
    scenarios:[
      {title:'Normal reporting',text:'The field indication reaches the application and traffic desk. The shared wall follows the locally interpreted report.',evidence:'A current, valid indication identifies the reported section state. A traffic request still depends on the separate signalling functions.'},
      {title:'Field link lost',text:'The field example continues to report occupation locally. The path breaks before the rack and the traffic display shows an amber quality marker.',evidence:'The last displayed state cannot establish the current condition. The other roles at their desks may still have their own services.',steps:controlLossSteps},
      {title:'Reporting restored',text:'A current indication can travel to the host and desk again. Review the continuing restrictions and any gaps in recording before updating the shared picture.',evidence:'Fresh reporting restores an observation. It cannot fill a missing record interval or confer movement authority.',steps:controlRecoverySteps},
    ],
    steps:controlSteps,
    build(k){buildControl(k,false);},
  },
  {
    id:'backup',title:'Backup control facility',
    subtitle:'Distinguish a working alternate path from an accepted transfer of supervisory responsibility.',
    contexts:['dependencies','occ-equipment','occ-workplace'],
    sources:[backupSource,crossrailSource,handoverSource,roomSource],
    levels:[
      {title:'Primary and alternate sites',text:'The primary room and alternate facility are shown on a schematic site map. Each is a distinct location, while field equipment continues to supply the information at source.',focus:'primary',see:route.dependencies,seeLabel:'Open the dependency study'},
      {title:'Alternate operating floor',text:'The alternate room supports the same four example roles. Compare the task desks with the technical racks and the separate place for joint review.',focus:'coordination',see:route.room,seeLabel:'Compare the primary control room'},
      {title:'Separate service dependencies',text:'Find the field interface rack, application host and recorder. The UPS illustrates one separate supporting dependency alongside the path to field data.',focus:'ups',see:route.equipment,seeLabel:'Open the equipment-room detail'},
      {title:'Observe the alternate path',text:'The open rack exposes the switch board and the attached jumpers. The adjacent pull-outs show recorder media and the UPS battery string. Physical connectivity supports the service, which still needs valid data and the right permissions.',focus:'gateway',see:route.dependencies,seeLabel:'Compare failure and recovery'},
      {title:'Follow the readiness feed',text:'Predict when the alternate desk can see valid data and when it can take an assigned responsibility. Trace the information path, record and handover separately.',focus:'primary',see:route.incident,seeLabel:'Review incident coordination'},
      {title:'Recover a named scope',text:'Contrast the normal readiness feed, an unavailable primary and a checked transfer. The wall changes owner only in the selected recovery case.',focus:'wall',see:route.dependencies,seeLabel:'Inspect the restored connection'},
    ],
    scenarios:[
      {title:'Primary active',text:'The primary site retains the assigned scope. The alternate site can see a readiness feed and its own equipment remains available.',evidence:'Receiving a feed at both buildings establishes neither permission to issue requests nor agreement on current responsibility.'},
      {title:'Primary unavailable',text:'The primary path is shown inactive. Staff at the alternate site can assess the indications available on its separate route, while supervisory control remains held in this case.',evidence:'Continuity depends on remaining field, network, power and application services. An available desk and connection do not guarantee handover.',steps:backupLossSteps},
      {title:'Checked transfer',text:'After the exercise assumes the designated checks and handover are complete, the alternate desk is the selected supervisory owner. The older recording gap remains in the review.',evidence:'An agreed scope and verified reports support the resumed function in the model. Actual authority, sequencing and fallback rules depend on the railway.',steps:backupRecoverySteps},
    ],
    steps:backupSteps,
    build(k){buildControl(k,true);},
  },
];
