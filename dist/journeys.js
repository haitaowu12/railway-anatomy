// A stage selects existing equipment and its case. These are linked studies,
// not elapsed-time simulation or a statement of route availability.
const scene = (tab, view, component, variant, question, observation, conclusion, extra={}) =>
  ({tab,view,component,variant,question,observation,conclusion,...extra});

const run = [
  scene('Permission','control','atp','default','What limits the driving request?',
    'Trace a movement limit to the onboard protection function. Compare it with the request from automatic operation.',
    'The limit constrains how far or fast the train may move. Permission alone supplies no tractive effort.'),
  scene('Conversion','power-rectifier','rectifier','default','How does the line receive DC?',
    'Advance the phase. Follow a conducting pair through the load and back to a different phase.',
    'The active phase pair changes. The load polarity stays the same. This ideal bridge omits commutation overlap.'),
  scene('Collection','bogie','collector-positive-shoe','default','Which parts close the circuit?',
    'Locate the two shoes in this fourth-rail example. Trace the return shoe separately from the running wheels.',
    'Current needs a complete circuit. A separate conductor carries normal traction return in this example.'),
  scene('Thrust','lim','lim-primary','default','Where does longitudinal force act?',
    'Find the air gap between the vehicle primary and the passive reaction rail. Follow the field and thrust arrows. Recall the supporting wheels in the collection study.',
    'The inverter supplies the primary. The travelling field and induced currents produce thrust. Wheels still support and guide the train.'),
  scene('Braking','system','regeneration','default','Can a second train use the energy?',
    'Assume a nearby train is drawing power on the connected DC section. Follow the braking train’s electrical output to that load.',
    'The other train can use recoverable power within the limits of both trains and the line. A diode bridge does not send this energy back to the AC grid.',
    {mode:'regeneration',sink:'train',choices:['Nearby train','No receptive train'],alt:{
      question:'Where can surplus energy go?',
      observation:'Remove the nearby load. Follow the braking energy to the wayside resistor fitted in this example.',
      conclusion:'The resistor converts electrical energy to heat within its rating. This does not establish the braking effort available. Other systems may use storage, a reversible substation or onboard dissipation.',
      sink:'resistor'}}),
  scene('Friction','axle-disc-brake','axle-disc-brake','wzt','What if electrical braking is insufficient?',
    'Watch the caliper close. Compare the angular positions of the wheel and disc before contact and during release.',
    'Friction can supplement electrical braking. Heat is released at the brake and longitudinal force depends on wheel–rail adhesion. The example does not calculate brake blending or stopping distance.')
];

const points = [
  scene('Move','switch-drive','track-point-machine','proved','Does the command establish the route?',
    'Step from A towards B. Follow the operating rods and the separate detector rods. Pause between the two positions.',
    'No end position is indicated during movement. In this example locking and agreeing detector paths are required before B is reported.'),
  scene('Detect','switch-drive','track-point-detection','proved','What evidence returns at the end?',
    'Run to the last stage. Look at both blade positions, the locks and the returned indication.',
    'The model reports B. Only the point condition has been established.',{choices:['Both detectors','Detector missing'],alt:{
      variant:'detector-missing',question:'Can the blades reach B without proof?',
      observation:'Compare the final three stage descriptions. Do both locks engaging guarantee a B indication?',
      conclusion:'The mechanism reaches B but one detector path is missing. Neither end is proved. Compare this with a stopped throw.'}}),
  scene('Interlock','interlocking','interlocking','proved','Is the point condition sufficient?',
    'Find the point input. Identify the other route conditions in the diagram and the decision they feed.',
    'A proved point is only one condition. Continue to the wheel path on the separate assumption that the other conditions are also satisfied.',
    {presentation:'connections',alt:{variant:'detector-missing',question:'What decision can the interlocking support?',
      observation:'Follow the unavailable point proof. A position in a drawing is no substitute for a valid input.',
      conclusion:'This route cannot be established from the indicated conditions. Revisit the detector comparison to follow the proved case.',terminal:true}}),
  scene('Crossing','turnout','track-wheelset','diverging','What guides the second wheel?',
    'Follow the diverging route. Watch which surface supports the crossing wheel and where the opposite check rail sits.',
    'The opposite check rail helps guide the connected wheelset across the gap at this fixed crossing. It does not carry the vertical load of the crossing wheel.'),
  scene('Clearance','train-detection','axle-counter','axle-counter','Does the first exit mean clear?',
    'Use the two-axle example to count entries and exits at the section limits. Stop after only one axle leaves.',
    'Valid counts return to zero only after the second exit in this passage. A clear detection result alone does not prove every route-release condition.',
    {choices:['Complete passage','Second axle stays'],alt:{variant:'axle-counter-stopped',question:'Which axle remains inside?',
      observation:'Step to the end. Compare the rear axle with the exit head and read the remaining count.',
      conclusion:'Two entries minus one exit leaves one. A train front beyond the section is compatible with a section still occupied.'}})
];

const access = [
  scene('Approach','accessible-journey','access-entrance','available','Is the entire path usable?',
    'Follow the route from the entrance to the platform. Locate the vertical connection and the boarding interface.',
    'A working entrance does not guarantee a usable end-to-end path. Each connection has to serve the passenger.'),
  scene('Lift','station-lift-reference','station-lift-route','section','What moves and what stays at the landing?',
    'Follow a passenger between floors. Distinguish the car doors from each fixed set of landing doors.',
    'Arrival at a floor and a usable threshold are distinct. This simplified mechanism cannot demonstrate level tolerances or accessibility compliance.'),
  scene('Outage','accessible-journey','access-lift','outage','What changes if the lift is unavailable?',
    'Find the break in the route. Identify where a passenger could still change plans.',
    'An outage breaks this step-free connection. The availability of a suitable alternative needs separate confirmation.'),
  scene('Message','communications-passenger','pa-amplifier','announcement','Will the message reach the passenger?',
    'Trace the announcement to the amplifier and speaker. Identify the communications path and the separate local power dependency.',
    'An issued announcement cannot confirm that everyone received or understood it. Consider visual information and assisted communication.'),
  scene('Alternative','accessible-journey','access-information','alternative','Where does the alternative lead?',
    'The first lift remains unavailable. Trace the detour to the second lift and the level boarding point. Which connections would need to be confirmed?',
    'A proposed alternative may involve a different route or station. Its suitability needs confirmation before relying on it.'),
  scene('Board','accessible-journey','access-boarding','aid-required','Does reaching the platform complete the trip?',
    'In this separate example the near lift works, but the doorway is farther from the platform. Compare the gap with and without the boarding aid.',
    'A passenger can reach the platform and still need help crossing the interface.',
    {choices:['Aid needed','Aid in place'],alt:{variant:'aid-placed',question:'Which barrier does the aid address?',
      observation:'Here the near lift works. Inspect the plate across the boarding gap. Consider availability, compatibility and who provides assistance.',
      conclusion:'The example bridges the local gap. It does not establish a usable route at the destination or resolve the lift outage in the earlier example.'}})
];

const depot = [
  scene('Reception','depot-yard','depot-reception','reception','Where does an arriving train wait?',
    'Move the train across the depot boundary. Compare its leading end with the first split in the track.',
    'The train stops on reception before the shared approach branches. Occupying this road and having permission for an onward move are separate questions.'),
  scene('Routes','depot-overview','depot-layout','layout','Which paths share the same approach?',
    'Trace the route to workshop road H2. Compare the wash road and stabling sidings. Start the comparison from reception each time.',
    'The workshop route separates before the wash and stabling routes split. The drawing shows physical connections. It cannot establish a clear route or a safe movement.'),
  scene('Portal','depot-yard','depot-maintenance-road','hall-arrival','What fits through the shed doors?',
    'This separate movement starts on the straight H2 approach. Use Portal and Stop to follow the same vehicle through the opening.',
    'A clear opening depends on the vehicle envelope and everything beside and above it. This example shows placement without proving a clearance margin.'),
  scene('Pit length','depot-train-fit','depot-train-fit','short','Does the pit reach the leading axle?',
    'In this two-car example, go to the stop position. Compare the leading axle centre with the end of the recessed work area.',
    'Both axles of the leading bogie go beyond the short pit. Check the working length below the train separately from the building envelope.',
    {choices:['Short pit','Long pit'],alt:{variant:'long',question:'What changes when the hall and pit are longer?',
      observation:'Move to the same stop position. The axle spacing is unchanged. Look for the two outermost axles relative to the pit ends.',
      conclusion:'All eight axle centres are now over the pit. That checks one dimension. Access to the work, protection and the stopping tolerance need separate evidence.'}}),
  scene('Access','depot-maintenance','depot-inspection-pit','inspection','What supports the train above an open pit?',
    'Locate the head of each rail and the support beneath it. Trace the load down either side of the opening. Compare the work floor with the side walkways.',
    'The wheel load passes through the rails to the supporting structure. The pit gives access below the train. Its presence says nothing about whether work may begin.')
];
export const JOURNEYS=[
  {id:'traction',title:'From permission to braking',subtitle:'Follow the energy through a DC railway.',stages:run},
  {id:'points',title:'Through a junction',subtitle:'Can a locked point still lack proof?',stages:points},
  {id:'access',title:'A lift out of service',subtitle:'Trace a step-free trip across systems.',stages:access},
  {id:'depot',title:'Inside the depot',subtitle:'Trace a train from reception to the inspection pit.',stages:depot}
];
export function tripAt(key){
  if(typeof key!=='string')return null;
  const [id,index,branch,extra]=key.split('.');
  const trip=JOURNEYS.find(t=>t.id===id),i=Number(index),code=Number(branch);
  if(!trip||extra!==undefined||String(i)!==index||!trip.stages[i]||!/^\d+$/.test(branch))return null;
  // A bit per decision preserves earlier choices while revisiting a route.
  const valid=trip.stages.reduce((n,item,j)=>item.choices?n|(1<<j):n,0);
  if(!Number.isSafeInteger(code)||code>valid||(code&~valid))return null;
  const stages=trip.stages.map((s,j)=>({...s,...((code&(1<<j))||(id==='points'&&j===2&&(code&2))?s.alt:null)}));
  const end=stages.findIndex(s=>s.terminal);
  const available=end===-1?stages.length:end+1;
  if(i>=available)return null;
  return {trip,stages,i,code,available,step:stages[i]};
}
export const tripKey=(id,i=0,code=0)=>[id,i,code].join('.');
export function readTrip(state,key){
  const route=tripAt(key);
  if(!route||state.page!=='explore'||state.view!==route.step.view)return null;
  // Keep choices made through the model's own controls and the journey in sync.
  // A missing indication at the interlocking must also stop the journey.
  const {trip,i,step,code}=route;
  if(trip.id==='points'&&(i===1||i===2)&&['proved','detector-missing'].includes(state.variant)){
    return tripKey(trip.id,i,(code&~2)|(state.variant==='detector-missing'?2:0));
  }
  if(step.choices){
    const option=trip.stages[i], field=option.alt.sink?'sink':'variant';
    const primary=option[field], alternate=option.alt[field];
    if([primary,alternate].includes(state[field])){
      return tripKey(trip.id,i,(code&~(1<<i))|(state[field]===alternate?1<<i:0));
    }
  }
  return key;
}
export function stepConfiguration(key){
  const route=tripAt(key);
  if(!route)return null;
  const {view,component,variant,mode,sink}=route.step;
  return {view,component,variant,mode:mode||(route.trip.id==='traction'&&view!=='control'?'motoring':'coasting'),sink:sink||'train',
    technology:{control:route.trip.id==='points'?'fixed':'loop',propulsion:'lim'},
    electrification:'fourth-rail-dc',scenario:sink==='resistor'?'regen-limited':'nominal',platformEdge:'open',platformSensor:'lidar'};
}
