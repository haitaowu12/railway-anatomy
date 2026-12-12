import {PLACES} from './facility-directory.js';

// Each activity keeps the selected item in focus while the learner compares
// conditions. The time is measured in thousandths of the facility sequence.
// Concept, observation time, second object, prediction and interpretation.
const tasks={
  control:{
    field:['train-detection',175,'gateway','Does losing the communications link change the occupation of the track?','Watch the vehicle pass the detector in both cases. The path to the building changes. A gap in reporting leaves the desk with less evidence about the same field event.'],
    primary:['occ-supervisory-network',220,'field','Which observation survives if the link breaks near the building?','Start at the detector and trace towards the boundary. A report can exist on the field side even when the receiving network has no new sample.'],
    wall:['occ-shared-display',880,'traffic','Would matching symbols on the desk and wall be independent confirmation?','Both branches take data from the same host. An old value can be repeated on two surfaces. Compare the quality marking as well as the picture.'],
    traffic:['operations-traffic-supervision',650,'wall','Which display can update before the shared picture changes?','The traffic application receives a report through its own branch. The wall updates later in this example, so a momentary difference can reflect presentation time.'],
    power:['operations-power-control',570,'hosts','Does the traffic report prove that a traction feeder is supplying the section?','The desk with the electrical diagram needs its own reported switch states and measurements. Track occupation answers a different question.'],
    station:['operations-station-supervision',750,'traffic','Can a moving train confirm that a platform lift is available?','Identify the station desk and its separate status panels. A station asset needs a current local report even while the railway picture continues to update.'],
    comms:['operations-radio-dispatch',810,'traffic','What would be missing from a passenger announcement based solely on the track picture?','The report locates an event. Its cause, passenger impact and next update need corroboration before they can form a useful message.'],
    gateway:['occ-field-gateway',355,'hosts','Which side can still show activity after field communications are interrupted?','Compare the field boundary with the internal rack. Local network activity can continue without delivery of the next field observation.'],
    hosts:['operations-event-recording',465,'gateway','Could a recorded value be genuine and still be out of date?','An archived event can accurately describe an earlier state. Compare its time with the latest accepted report and the period of lost communications.'],
    ups:['occ-uninterruptible-power',140,'hosts','If a rack remains powered, must the traffic picture be current?','Trace the electrical supply separately from the report. Keeping the host alive preserves local functions while the external data path can still fail.'],
    coordination:['occ-incident-coordination',900,'comms','Which question belongs at the review table after fresh reports return?','Identify the separate coordination space. The team still needs to account for the missing interval, unresolved actions and any continuing restrictions.']
  },
  backup:{
    field:['occ-field-indication',210,'primary','Can two control sites observe the same field event?','Compare the common field origin and the separate receiving sites. Two displayed copies can still depend on one detector.'],
    primary:['dependency-services',150,'gateway','If the primary site disappears from the path, who owns its work?','Trace the remaining route to the alternate building. It supplies observations. The ownership question is resolved separately at handover.'],
    wall:['occ-alternate-service',960,'coordination','When does the alternate picture include an ownership decision?','Compare the final message across conditions. The alternate room can display a service picture while responsibility still remains with the primary site or awaits confirmation.'],
    traffic:['operations-signalling-workstation',610,'coordination','Can a staffed position begin supervising merely because the diagram is visible?','A working console demonstrates access to a view. The agreed scope, restrictions and responsible controller are separate handover evidence.'],
    power:['dependency-power',810,'ups','Which electrical dependency is local to the backup building?','Compare the supply to the technical racks with the feeder information on the desk. Power at the desk cannot establish availability of traction power elsewhere.'],
    station:['dependency-configuration',720,'hosts','Why could a current station report appear against an obsolete asset name?','The alternate application needs the correct point mapping and configuration as well as a fresh report. Compare the asset identity with the agreed handover record.'],
    comms:['occ-passenger-communications',780,'coordination','How could two staffed rooms produce contradictory service messages?','The voice and information positions can both be available. A named communication lead and a shared incident record help distinguish the current message from an older draft.'],
    gateway:['dependency-network',280,'hosts','Which dependency may still be shared by geographically separate sites?','Follow the incoming field evidence. Separate rooms can still rely on a common communications service or common source, so site separation alone cannot demonstrate independence.'],
    hosts:['dependency-recording',500,'primary','What record could be missing even after fresh data appears at the alternate site?','New reports restart the current picture. Any earlier gap or unconfirmed request needs reconciliation against retained event records.'],
    ups:['occ-uninterruptible-power',180,'gateway','Does stored energy allow an unlimited handover period?','The local supply supports selected loads. Available duration depends on actual load and battery condition, neither of which is measured in this model.'],
    coordination:['occ-duty-handover',950,'wall','What distinguishes a prepared room from a completed transfer?','Compare the final indication with the handover desk. The checked transfer names a responsible owner for a defined scope while other responsibilities may remain elsewhere.']
  },
  power:{
    incoming:['ac-switchgear',100,'transformer','Should the incoming supply and outgoing feeder be read as one state?','Trace the AC side of the transformer. An outgoing DC interruption can leave the incoming side available. Each stage needs its own indication.'],
    transformer:['cast-coil-transformer',270,'rectifier','Where does the alternating waveform become one-directional?','The windings change voltage through magnetic coupling. Follow their output to the separate diode assembly to locate conversion to DC.'],
    rectifier:['rectifier-diode-stack',385,'return','Why does a diode stack have both a supply and return connection?','The output terminals belong to one circuit. The return bus completes the path from the vehicle back to the converter.'],
    feeder:['breaker',610,'telemetry','Can a protective trip be distinguished from an old position report?','Compare the moving arm, circuit trace and later report. Their timing separates a local change from its transmission to the supervisor.'],
    return:['running-rail-return',910,'train','Which half of the vehicle circuit stays easy to overlook?','Start at the wheels and trace the return connection back to the rectifier. The drawing separates the intended return path from the surrounding ground.'],
    contact:['positive-rail',700,'train','What changes when the same DC supply is collected overhead?','Change the arrangement and compare the conductor and collection interface. The conversion plant and need for a complete return circuit remain.'],
    train:['study-drive',810,'return','Is line voltage alone evidence of traction effort?','The train represents a load on a circuit. Current, drive demand and the mechanical response would be needed to establish delivered effort.'],
    battery:['control-battery',510,'telemetry','Can indications remain available during a feeder interruption?','Identify the separate control supply beside the feeder. Its continued operation can preserve local reporting while traction energy is interrupted.'],
    telemetry:['substation-control',930,'feeder','What should be compared before interpreting a restored indication?','Compare the local position with the quality and time of the returned point. A current report describes the monitored point and leaves other sources outside its scope.']
  },
  telecom:{
    endpoint:['help-point-electronics',120,'monitor','What does a lit help point tell you about the remote conversation?','A local status can exist without a complete voice session. Trace the path to the far end and ask what a person there actually received.'],
    'fiber-a':['fiber-backbone',350,'patch','What happens when the first route is unavailable?','Compare the single and dual arrangements under Degraded. Look beyond the rack to see whether the monitored service can use a second route.'],
    'fiber-b':['dependency-network',405,'fiber-a','Does a second cable entry guarantee route diversity?','Compare both entries, then identify any shared termination, switch or power dependency. The drawing cannot establish the geography of an external cable route.'],
    patch:['fiber-patch-panel',430,'switch','Which part can redirect a physical fibre without making a switching decision?','Inspect the patch terminations. The selected pair connects physical ports. The active switch forwards traffic using its configured network relationships.'],
    switch:['network-switch',530,'gateway','Could a switch be running with no useful path beyond it?','Compare its power branch with its uplinks. Availability of local electronics and reachability of the remote service can differ.'],
    gateway:['communications-router',660,'monitor','Where does a local service cross into another network?','Follow traffic through the boundary equipment. A working local segment gives only partial evidence about the wider service.'],
    ups:['communications-power',570,'switch','Which fault could defeat two otherwise separate paths?','Trace the common local supply to the racks. A shared electrical dependency remains even when the external cable routes differ.'],
    cooling:['station-hvac',670,'switch','Can the room appear healthy just after cooling performance falls?','The rack can keep carrying traffic while heat accumulates. Inlet temperature trends and actual cooling duty add evidence that link status cannot provide.'],
    monitor:['network-management',980,'endpoint','What does a successful remote check leave untested?','Identify the endpoints included in the check. The user experience still depends on local audio, the application and the receiving party.']
  },
  station:{
    entrance:['access-entrance',210,'fare-line','Where can step-free access end before the fare line?','Follow the forecourt route to the entrance and then to the next level. Reaching the building resolves only the first connection.'],
    interchange:['access-information',90,'entrance','Which information does a traveller need before leaving the bus stop?','Find the entrance and compare the onward transfer under a lift outage. A useful message identifies the affected leg, an available alternative and any assistance needed along it.'],
    'fare-line':['access-gate',400,'lift-a','Would an accessible gate be enough to reach the chosen train?','Look beyond the paid boundary. The onward vertical route, platform approach and boarding interface each impose another condition.'],
    escalators:['station-lift-adjacent-stair',550,'lift-b','Does the nearby stair preserve the same route for every passenger?','Compare the change of level with the alternate lift path. Two routes can reach the same landing and serve different mobility needs.'],
    'lift-a':['station-lift-drive',690,'lift-b','When the usual lift is unavailable, where does the passenger travel?','Watch which cabin connects the fare and platform levels. During recovery, a returning indication and a traveller already using the alternate route can coexist.'],
    'lift-b':['access-lift',750,'platform','What else must be connected for this second cabin to help?','Follow the signed approach and the route beyond the landing. A cabin that moves but lacks a usable onward path leaves the transfer incomplete.'],
    platform:['access-boarding',850,'train-door','What gap remains after reaching the platform?','Follow the path to the chosen doorway. A tactile boundary can help orientation but gives no measurement of the horizontal gap or vertical step.'],
    'train-door':['doors',970,'platform','Can an open doorway alone establish that this passenger can board?','Compare doorway position, approach space and the platform edge. Vehicle alignment, floor height and any assistance requirements still matter.'],
    staff:['access-assistance',460,'entrance','Where would an assistance handover be interrupted if the counter were unattended?','Find the counter and back corridor. A physical meeting point only works when the person, time and onward responsibility have been agreed.'],
    'building-services':['station-hvac',640,'platform','Where does equipment-room operation become a public-space outcome?','Trace the service run to the occupied space. A running plant item and a measured condition at the platform answer different questions.'],
    egress:['station-egress',920,'platform','Is the indicated exit the same route as the passenger transfer?','Compare the separate stair branch with the path to the train. The diagram shows adjacency only. Capacity, protection and assisted escape require a site-specific assessment.']
  },
  workshop:{
    exchange:['depot-bogie-drop',190,'bogie','Which mass stays at vehicle level as the table moves?','Compare the fixed body supports with the lowered bogie. The table carries the detached assembly laterally while the body remains over the original road.'],
    vehicle:['depot-condition-monitoring',80,'inspection','Does a wheel-profile exception identify its underlying cause?','The initial measurement flags a wheel and axle for investigation. The later bench examination addresses a different property of the same component.'],
    bogie:['depot-bogie-workshop',275,'wheelset','Which part of the bogie stays behind when the selected axle leaves?','Locate the supported frame and the retained wheelset. Follow the selected pair through the bench and compare its identity on return.'],
    wheelset:['depot-wheelset',365,'crane','How many wheels move when one wheelset is lifted?','The two wheels share one axle. They move as an assembly even when the original measurement concerns only one wheel.'],
    crane:['depot-material-handling',460,'inspection','Which motions separate a lift from a transfer?','Compare the height of the suspended wheelset with the bridge and trolley coordinates. Raising the component and positioning it at the next bench are different motions.'],
    inspection:['depot-wheelset-inspection',420,'machining','Can the axle advance if the material check is inconclusive?','Compare the bench in all three conditions. A held result interrupts the route, while the repeat check in recovery precedes renewed movement.'],
    machining:['depot-wheel-lathe',520,'wheelset','Which feature can machining change, and which question remains?','Look for the paired wheels at the separate machine. Restoring their tread shape changes the profile and diameter. It cannot rule out an internal flaw.'],
    verification:['depot-functional-checks',735,'bogie','Can a wheel measurement stand in for an assembled bogie test?','The later fixture applies a load to the reassembled unit. The resulting record belongs to the assembly and complements the individual wheelset results.'],
    services:['depot-facility-power',580,'bogie','Which supporting activity reaches the work area without following the wheelset?','Trace the supply handover and compare it with the mechanical transfer. Receiving the required parts is one dependency of repair and leaves the test result open.'],
    release:['depot-maintenance-release',900,'vehicle','Can work be recorded as complete while the vehicle still occupies the bay?','Compare the Work, Yard and Fleet indicators. Continue towards the end to separate the maintenance record, the movement arrangement and the assignment to a duty.']
  },
  stores:{
    receiving:['depot-stores',105,'check-in','What changes between unloading and accepting the delivery?','The apron establishes where a consignment arrived. Acceptance depends on matching its identity and record to the order.'],
    'check-in':['change-item',230,'hold','Two similar packages arrive. Which distinction controls where they go?','Follow the identity check. In the mismatch case the suspect package is kept separate even when an apparently similar part is required urgently.'],
    hold:['change-issues',415,'stock','What happens to the original item when a replacement becomes available?','Compare quarantine and reserve stock during recovery. The new kit can move onward while the original discrepancy remains open.'],
    stock:['change-baseline',480,'order','Does a full bin prove that a suitable part is available?','A stock count records quantity. The part identity, applicable revision and acceptance status determine whether this material matches the order.'],
    order:['depot-work-planning',630,'kit','How does the material acquire a particular destination?','At the kitting bench the identified part is matched to a work order. The same package at the receiving dock had no confirmed workshop assignment.'],
    kit:['depot-work-handover',780,'hold','Which tag should follow a substituted kit?','Trace the replacement in recovery and compare it with the held original. The substitute needs its own traceable identity through handover.'],
    workshop:['depot-staff-access',975,'order','Can a completed delivery be inferred from a marked aisle?','The marked path connects the spaces. Compare the receiving point in normal and degraded cases to see whether an accepted kit actually arrives.']
  },
  ventilation:{
    bore:['tunnel-fan',470,'branch','Can the two running tunnels be treated as one measured air volume?','Identify the branch serving the example bore. Connections, local pressure differences and other openings determine how flow is divided.'],
    branch:['ek-eu-air-path',590,'gates','Which connection lies between the bore and the fan?','Follow the branch into the plenum. A fan can have power while an unconfirmed branch position leaves the intended route uncertain.'],
    control:['tvcs-controller',165,'gates','How early can a command exist without a confirmed air path?','The command leaves the local controls first. Compare the later return indication and the separate airflow representation before drawing a conclusion.'],
    gates:['tunnel-damper',410,'duty','What does a missing position indication leave unresolved?','The command is visible even when the requested passage cannot be credited. The model withholds the route until the required evidence is available.'],
    duty:['jm-axial-fan',745,'shaft','Is a fan symbol enough to identify which route carries air?','Trace the highlighted branch to the shaft. Compare the selected machine in normal service with the separate route used in recovery.'],
    standby:['dependency-recovery',800,'gates','When can the alternate machine contribute to the example route?','Compare the unproved branch with recovery. The standby path has its own connection and confirmation conditions, even though the discharge shaft is shared.'],
    shaft:['tunnel-shaft',875,'outlet','Which dependency remains common to both fans?','Trace both arrangements above the fan level. The common shaft and outlet can constrain either branch, so fan duplication alone does not establish independent routes.'],
    outlet:['smoke-control',980,'shaft','What would a reading at this outlet tell us about the whole tunnel?','The outlet closes the illustrated path. A local reading cannot establish conditions along every part of the tunnel or the available evacuation time.']
  },
  guideway:{
    track:['running-rail',370,'structure','What carries wheel load after it enters the rail?','Trace the contact down through seats and support. Compare how the next supporting element changes among an elevated span, a surface track and a bore.'],
    structure:['guideway-span',445,'ground','Which member distributes the local rail reaction into a wider support?','Compare the deck, granular layers and tunnel invert across arrangements. Each spreads load through a different structural path.'],
    ground:['guideway-columns',550,'structure','Where does the supporting structure transfer its reactions?','Locate the pier foundation, formation or surrounding ground for the chosen arrangement. The conceptual arrows identify load transfer without calculating pressure or settlement.'],
    walkway:['guideway-walkway',355,'track','Does a continuous walking surface establish permission to enter?','Follow the walkway beside the track and identify where it meets an access boundary. Physical continuity and an agreed access arrangement are separate requirements.'],
    drainage:['route-drainage',780,'collector','Where might standing water appear if the downstream connection is obstructed?','Trace the local channel to the collector. Water upstream may reflect an obstruction farther along the route, so the wettest point alone cannot locate the cause.'],
    collector:['drainage-controller',680,'condition','Does a reported condition prove the entire collector is clear?','Find the monitored location and the section beyond it. The indication covers a limited observation point and leaves downstream capacity uncertain.'],
    power:['study-return',350,'track','What does the rail do besides supporting the vehicle?','Follow the traction supply and return alongside the load path. Mechanical contact and electrical continuity require different evidence.'],
    communications:['occ-cable-route',710,'condition','Why can the condition witness be intact while its report is missing?','Follow the cable support towards the observation point. The sensor, connection and receiving system can each affect whether a report is available.'],
    condition:['route-inspection',930,'structure','What would allow a later observation to be compared with the first?','Match the location, item identity, conditions and measurement basis. An observation at a different support cannot resolve a local change by itself.']
  },
  plant:{
    transformer:['station-transformer',90,'board','Which loads share the upstream source?','Follow the transformer output to the board before the branches separate. A common interruption can affect otherwise independent room functions.'],
    board:['auxiliary-switchboard',220,'cooling','Must loss of a fan imply loss of supply to the communications room?','Compare the two outgoing circuits. One serves the drive and another serves room cooling. A response from either branch establishes only part of the supply picture.'],
    drive:['traction-inverter',325,'fan','Where does the speed request become electrical output to the motor?','Locate the drive between command and motor. Its conversion principle also appears in traction equipment, but the station drive serves a fan and has different duties.'],
    controller:['bas-controller',170,'drive','How can the requested condition differ from the observed one?','Compare the outgoing request with the later return path. A setpoint describes the intended response. Feedback and room evidence describe what followed.'],
    fan:['hvac-air-handler',475,'hall','If the drive responds, is air reaching the occupied area?','Compare fan response with flow along the branches. An independent observation at an outlet tests delivery at that location.'],
    filter:['station-hvac',390,'fan','Could a running fan coexist with less delivered air?','Trace the filter and coil upstream of the fan. Additional resistance can change the operating point. Airflow and pressure observations help separate restriction from a command problem.'],
    hall:['bas-sensor',700,'controller','Would one healthy outlet settle conditions across the concourse?','Look at the split into multiple outlets. Each branch has its own resistance and serves a different space. A single observation samples only part of the hall.'],
    cooling:['plant-network',930,'board','Does failure of the main supply fan necessarily stop rack-room cooling?','The separate feeder can continue serving the local unit in this example. Compare room temperature and unit status before inferring whether useful cooling persists.']
  },
  drainage:{
    wash:['depot-wash-plant',260,'drain','Does spray reaching the vehicle guarantee that all water returns?','Look beneath the wash arch at the collection boundary. Water carried out on a vehicle and other losses leave the measured return smaller than the applied volume.'],
    drain:['depot-drainage',370,'pit','How does the floor channel differ from a treatment process?','The channel guides runoff towards the pit. Collection relocates the liquid while any suspended or dissolved material still travels with it.'],
    pit:['drainage-controller',485,'pump','What does a rising pit level indicate during a wash?','Over that interval the pit receives water faster than it leaves. Compare inflow and pump evidence before attributing the rise to any one component.'],
    treatment:['depot-water-recovery',630,'residual','Where does separated material go if the water is recovered?','Trace the branch to residuals holding alongside the branch towards reuse. Separating material changes the waste stream and leaves a disposal requirement.'],
    tank:['depot-water-recovery',915,'wash','How could the same tank level hide different reuse rates?','Compare the incoming return, make-up supply and outgoing demand. A steady level records balanced flows, without identifying their individual quantities.'],
    residual:['depot-drainage',760,'treatment','Can the liquid loop look complete while waste accumulates?','Identify the separate residuals vessel. Water recovery and capacity to handle retained material require separate observations.'],
    pump:['depot-wash-pump',135,'tank','What evidence would distinguish a running motor from delivered flow?','Compare the pump with the route beyond it. A motor signal needs an independent flow or inventory observation to establish useful water delivery.'],
    services:['depot-facility-power',75,'wash','Which utility is needed before the illustrated wash can begin?','Trace the service connection to the bay and compare it with the water supply. A full tank alone cannot establish readiness of the powered equipment.'],
    supplies:['depot-stores',665,'services','What can a delivery confirm while treatment remains on hold?','The stores area accounts for the arrival of supplies. It cannot establish their use, the treatment outcome or the acceptance of a trial batch.']
  }
};
const variants={
  'power/overhead/contact':'overhead-contact-wire',
  'guideway/surface/structure':'track-ballasted',
  'guideway/surface/ground':'track-formation',
  'guideway/tunnel/structure':'route-formation',
  'guideway/tunnel/ground':'route-inspection'
};
export function taskFor(facility,item,variant){
  const row=tasks[facility]?.[item];
  if(!row)return;
  const [base,time,peer,question,answer]=row;
  return {concept:variants[[facility,variant,item].join('/')]||base,time,peer,question,answer};
}
export const facilityTargets=new Map();
const defaults={power:'rail',guideway:'elevated'};
function addTarget(concept,facility,item,label,variant){
  if(!facilityTargets.has(concept))facilityTargets.set(concept,[]);
  facilityTargets.get(concept).push({facility,item,label,variant});
}
for(const [facility,label] of PLACES)for(const [item,[concept]] of Object.entries(tasks[facility])){
  const alternatives=Object.keys(variants).map(key=>key.split('/')).filter(([id,,key])=>id===facility&&key===item);
  const variant=alternatives.length?defaults[facility]:'default';
  addTarget(concept,facility,item,label,variant);
  for(const [,v] of alternatives)addTarget(taskFor(facility,item,v).concept,facility,item,label,v);
}
