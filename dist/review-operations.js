// Reading prompts focus on one engineering distinction per concept.
// Sources bound the topic or named example. The questions and scenarios are illustrative.
function note(observe, limit, ...sources) {
  return {observe, limit, sources};
}

export const NOTES = {
  'operations-centre': note(
    'In the SkyTrain example, trace one service disruption across train control, power control and communications. Each role sees a different part of the event.',
    'The desks in the room cannot tell you which decisions each role may make. Staffing and authority depend on the operator.', 'OC17', 'OC01'),
  'operations-traffic-supervision': note(
    'Compare a train’s planned position with its latest reported position. Only the latter carries evidence of where it was observed.',
    'A graphic may interpolate between reports. Its smooth motion gives no measure of detection accuracy.', 'O01'),
  'operations-signalling-workstation': note(
    'Follow the train supervision display back to the signalling interface. Identify which system supplies route and occupancy information.',
    'The workstation can present a route request while the interlocking separately evaluates the conditions for setting a route.', 'O01', 'S10'),
  'operations-power-control': note(
    'Choose a reported switch position and trace it back through the power supervision system to its field source.',
    'A reported position alone cannot establish the electrical condition of every supply to a work area.', 'F17'),
  'operations-station-supervision': note(
    'For a station fan, separate the requested mode, local controller state and measured airflow. They answer different questions.',
    'A running indication may come from a drive contact. It does not establish that the required airflow reached the space.', 'CI01', 'CI02'),
  'operations-radio-dispatch': note(
    'Trace the microphone and speaker at a dispatch position to the communications service that connects a call.',
    'A working handset says little about coverage at a remote location or whether the intended party understood the message.', 'O14'),
  'operations-event-recording': note(
    'Compare the time of a recorded call with the time of a related system event. Identify the clock and the channel for each.',
    'A gap in one recorder’s archive leaves an evidence gap. It cannot establish that no call or event occurred.', 'O14', 'OC05'),
  'operations-equipment-room': note(
    'Start at one desk and follow its dependencies to the host, network and power equipment outside the public room.',
    'A powered console may have lost an upstream service. Its local power light describes only part of the chain.', 'OC08', 'F19'),

  'depot-layout': note(
    'Trace a train from the network connection to a storage road and then to a work bay. Identify the track shared by those journeys.',
    'The Dortmund example groups many functions on one site. Other fleets split heavy work and overnight storage across sites.', 'O04', 'O13'),
  'depot-stabling': note(
    'Compare the length of a parked set with the clear part of the road and identify the end from which it can leave.',
    'Two trains may fit in line yet require a particular departure order. Road count alone cannot establish usable capacity.', 'O04'),
  'depot-throat': note(
    'Trace two routes toward different roads and find the first switch or track section they share near the entrance.',
    'A free destination does not guarantee an available route through the throat. Other moves may need the same track.', 'O13'),
  'depot-controller': note(
    'Relate a vehicle identifier and its current road to a proposed destination, then identify where network control becomes involved.',
    'A yard management display can support allocation while another system or role controls movement.', 'O13', 'D09'),
  'depot-inspection-pit': note(
    'Look between the running rails and locate the recessed working surface relative to the underframe and the pit ends.',
    'A pit gives access from below while the rails still carry the vehicle. Removing a load-bearing assembly raises a separate support question.', 'O04', 'N-OMC-FIT'),
  'depot-roof-access': note(
    'Trace the stairs, platform edge and gap to the roof. Compare the access boundary with the electrical equipment above the car.',
    'Platform height shows reach. It cannot establish that fall hazards, vehicle movement and electrical hazards are controlled.', 'O12', 'D01'),
  'depot-lifting-jacks': note(
    'Watch which supports rise with the body and which wheels remain on the track. The illustrated lift changes the body’s load path.',
    'Equal motion in the animation gives no evidence of equal loads. Lifting points, load distribution and synchronization are vehicle-specific.', 'O06', 'D12'),
  'depot-bogie-drop': note(
    'Follow the detached bogie down with the table and then sideways. Identify the separate supports holding the body above the opening.',
    'A lowering table requires transfer space beneath or beside the road. A body lift can create clearance through a different arrangement.', 'O07', 'O06'),
  'depot-wheel-lathe': note(
    'Find the driven rollers under the installed wheels. Compare their contact with the separate cutting and measurement features in the workshop views.',
    'Reprofiling removes material and reduces diameter. A restored contour alone says nothing about internal flaws or remaining service limits.', 'O08', 'N-U2000', 'D10'),
  'depot-wash-plant': note(
    'Follow the trailing end past both pairs of fixed brushes. In the travelling version the brush carriages cover the length of a parked car.',
    'Relative motion explains which surfaces the brushes can reach. The scene does not establish compatibility with a particular fleet’s fittings.', 'O09', 'D13'),
  'depot-water-recovery': note(
    'Start at the collection channel and follow water toward treatment. Locate the separate connections for reuse, incoming make-up water and residual discharge.',
    'A return pipe cannot establish the reuse fraction. Losses and the water quality required at each wash stage matter.', 'O10', 'O09'),
  'depot-stores': note(
    'Match the part identity in a work order with the stocked item and the vehicle configuration that will receive it.',
    'A quantity on the shelf does not establish that a part is serviceable, compatible or available for that job.', 'O05', 'D02'),
  'depot-personnel-protection': note(
    'Compare the protected road boundary with the work group covered by the protection arrangement. Look for responsibilities that continue across shifts.',
    'An occupied road and a protected work area describe different conditions. Personnel protection arrangements vary between depots.', 'O11'),
  'depot-energy-isolation': note(
    'Relate the defined roof-access area to the energy sources relevant to the job, including equipment on the vehicle.',
    'Movement inhibition alone cannot establish isolation. Auxiliary supplies and stored energy may lie outside the traction supply boundary.', 'O12', 'D01'),
  'depot-network-boundary': note(
    'Locate the connection between operating railway and yard. Ask which control area owns each side and how a proposed move is coordinated.',
    'A physical gate, fence or change of track appearance need not coincide with the control boundary.', 'O13'),
  'depot-reception': note(
    'Compare the arrival location with the next assigned road. Reception gives depot staff a place to identify the arriving train and its onward needs.',
    'The next destination may be stabling, servicing or maintenance. A dedicated reception road is only one layout option.', 'O13', 'D09'),
  'depot-dispatch': note(
    'In the allocation stage, compare the intended duty with the vehicle’s recorded restrictions and the route needed to leave the yard.',
    'A return-to-operation decision concerns the vehicle. It grants no authority for a particular departure movement.', 'D02', 'O13'),
  'depot-yard-points': note(
    'Trace the common approach to the two diverging routes. The movable switch rails guide the wheelsets toward the selected road.',
    'A drawn blade position alone cannot establish detection, locking or authority to travel over the connection.', 'O13', 'S10'),
  'depot-shunt-signal': note(
    'Relate the local indication to the track and direction it faces. Compare its scope with the protected entrance to a work area.',
    'The symbols are illustrative. Meanings, protection interfaces and the extent of a permitted move depend on local rules.', 'O11', 'O13'),
  'depot-maintenance-road': note(
    'Compare the same car at rail level, below the floor and above the roof. Which area brings each component within reach?',
    'The three levels serve different tasks. Showing them together cannot demonstrate that simultaneous work is compatible.', 'O04', 'D01'),
  'depot-wheelset': note(
    'Follow the axle between the wheels and locate the bearings relative to the wheel faces. Compare the removed set with the inboard cartridge example.',
    'The Ottawa example places bearing cartridges inboard. Outboard bearings and other wheel arrangements change access and the support geometry.', 'D03', 'MD11'),
  'depot-bogie-workshop': note(
    'Trace a removed bogie from the exchange road to a stand. Identify where the vehicle and the bogie can follow different work schedules.',
    'An exchange can put a different assembly under a car. Vehicle identity alone cannot preserve the removed bogie’s maintenance history.', 'D03', 'O07'),
  'depot-material-handling': note(
    'Trace the route between trolley, workshop stand and storage. Look for the space needed to transfer a component between supports.',
    'A component may fit on a stand yet lack a clear approach for the handling equipment. The model gives no rated loads.', 'D03'),
  'depot-wash-gantry': note(
    'Follow each small carriage wheel along its own rail. The side frame carries the brush and spray nozzles past the stationary car.',
    'The two side units illustrate one travelling arrangement. A linked overhead frame would require different clearances.', 'D13', 'O09'),
  'depot-wash-pump': note(
    'Trace water from the plant skid to the fixed spray arch. Compare that supply route with the channel collecting water below.',
    'A pump provides flow against system resistance. Chemical dosing, where fitted, requires separate metering and cannot be inferred from the pump count.', 'O09', 'O10'),
  'depot-facility-power': note(
    'Follow the workshop distribution equipment toward a fixed plant load such as the compressor. Trace the traction supply separately.',
    'A traction power interruption need not remove building supplies. Equipment labels and the site distribution design define the electrical boundaries.', 'D01', 'O13'),
  'depot-compressed-air': note(
    'Locate the receiver between the compressor and workshop outlets. Its stored air can help meet brief peaks in demand.',
    'Receiver volume alone cannot establish pressure or air quality at a tool. Workshop air and a train’s brake air system have distinct duties.', 'D01'),
  'depot-drainage': note(
    'Compare the wash collection channel with the route carrying residual water away from treatment. Identify which flow each connection receives.',
    'A visible grate reveals an inlet only. Its destination and suitability for contaminated water depend on the site drainage design.', 'D01', 'O10'),
  'depot-ventilation': note(
    'Compare a duct serving the hall with extraction near a work process. The location of the inlet changes which air it can collect.',
    'General air movement in a building cannot demonstrate that a particular contaminant is captured at source.', 'D01'),
  'depot-fire-security': note(
    'Separate a building alarm report from an access event. Identify which equipment generated each report and who receives it.',
    'A common monitoring position may show both systems. Their initiating devices and required responses remain distinct.', 'D01'),
  'depot-staff-access': note(
    'Follow the pedestrian route between work areas and identify where it approaches a track, a transfer route or a controlled entrance.',
    'Wayfinding marks describe a route. They do not provide movement protection or establish permission to enter an active work area.', 'D01', 'O11'),
  'depot-work-planning': note(
    'Trace a defect report to a particular vehicle, component, task, resource and expected completion record.',
    'A planned intervention can change after examination. The record of actual work needs to preserve that difference.', 'D02'),
  'depot-maintenance-release': note(
    'In the British mainline example, follow maintenance delivery evidence to the fleet maintenance function considering the vehicle’s return to operation.',
    'The work record concerns the maintenance delivered. Fleet-level restrictions or other unresolved defects may still affect intended use.', 'D02'),
  'depot-work-handover': note(
    'Compare the vehicle’s recorded location, its assigned destination and the scope of the work being handed over.',
    'A yard allocation may precede arrival. The incoming team also needs to know which responsibilities and protections continue.', 'D09', 'O11'),
  'depot-condition-monitoring': note(
    'Follow successive axles past the fixed sensor. A useful observation associates the measured value with the vehicle, axle position and time.',
    'A single outlying value can prompt examination. Trends depend on comparable measurements and a consistent component identity.', 'D04'),
  'depot-diagnostics': note(
    'Relate a recorded symptom to the conditions under which it occurred and compare that record with the stationary examination.',
    'A fault that disappears in the shop may depend on load, vibration or timing. A clean snapshot cannot exclude an intermittent problem.', 'D04', 'D06', 'D08'),
  'depot-brake-test': note(
    'Identify the part connected to the bench and the observable response to a test input. Ask which adjacent components the fixture represents.',
    'A component result leaves vehicle integration, wheel adhesion and whole-train stopping performance outside the demonstrated scope.', 'D05'),
  'depot-door-service': note(
    'Compare the path of the door edge in the sliding and sliding-plug examples. Watch for motion across the doorway plane as well as along it.',
    'A leaf reaching its end position does not establish locking or the status reported to the train. Those functions need their own evidence.', 'D06'),
  'depot-hvac-service': note(
    'Relate the fan and heat exchanger to the air path through the removed heating, ventilation and air-conditioning unit.',
    'A fan can rotate with limited airflow through a dirty filter. Air movement alone cannot establish heating or cooling capacity.', 'D07'),
  'depot-traction-service': note(
    'Distinguish the converter’s power modules from its control electronics and the external equipment exercising the removed assembly.',
    'A bench result covers the imposed conditions. Vehicle cooling, cabling and interaction with the motor can introduce other failure modes.', 'D08', 'D11'),
  'depot-wheelset-inspection': note(
    'Compare a wheel profile measurement with the fixture holding a probe on the axle axis. One concerns shape and the other examines material condition.',
    'The probe position alone cannot establish inspection coverage. Method, sensitivity and the volume examined define what a result can exclude.', 'D10'),
  'depot-functional-checks': note(
    'For a repaired component, match the required function to a recorded input, observed response and acceptance criterion on the identified vehicle.',
    'A stationary check may exercise controls while leaving speed-dependent behaviour unexamined. Its result applies to the stated conditions.', 'D02', 'O04'),
  'depot-test-track': note(
    'Follow the moving vehicle along the dedicated road. Relate a recorded observation to the run, vehicle and conditions that produced it.',
    'A short test road cannot reproduce every service speed, gradient or load. Its existence says little about the scope of a particular test.', 'O04', 'D02'),

  'occ-console': note(
    'Trace the operator’s reach from keyboard to communications terminal and the sightline from the chair to the nearest display.',
    'A desk layout alone cannot establish usability. Tasks, seated eye height, viewing distance and frequency of reach influence the arrangement.', 'OC02', 'OC06'),
  'occ-client-computer': note(
    'Follow the display cable to the computer rendering the application. Identify the further connection needed to obtain live railway data.',
    'The desktop may remain responsive while the client loses its application server or field updates.', 'OC08', 'OC09'),
  'occ-kvm-interface': note(
    'Follow keyboard and mouse input toward a remote computer, then trace the video picture back to the same workplace.',
    'A keyboard, video and mouse extension can relocate a working position. It adds no independent copy of the application or field data.', 'OC08'),
  'occ-display-controller': note(
    'Trace a selected application picture through the distribution equipment to an assigned display or part of the wall.',
    'Two screens can share one source. Seeing the same picture twice gives no independent confirmation of the reported event.', 'OC09'),
  'occ-cable-route': note(
    'Trace a desk connection through its support and cable route toward the equipment area. Identify where power and data share physical space.',
    'Separate links may share a duct or entry point. Cable count alone gives no evidence of diverse routing.', 'OC08', 'F20', 'F19'),
  'occ-equipment-cabinet': note(
    'Locate the modules and the cabinet-level services they share. Ask how power, cooling and network connections reach each module.',
    'Two installed modules may depend on one supply or ventilation path. Physical separation inside a rack does not resolve that dependency.', 'F19', 'OC08'),
  'occ-task-display': note(
    'Compare the time of the last source update with the visible screen image. A freshly drawn screen may contain older observations.',
    'A bright picture establishes that the display can show an image. The application and source must supply evidence of freshness.', 'OC02', 'OC09', 'OC11'),
  'occ-workstation-input': note(
    'Trace a selection from the pointing device to the chosen application window. Identify what visible feedback confirms the selection.',
    'A local selection highlight may appear before a remote service receives a request. Field response needs separate evidence.', 'OC02', 'OC08'),
  'occ-shared-display': note(
    'Consider the wall from two different desks. Identify information that needs to remain readable to both operators at a distance.',
    'The shared overview may omit the detail that an individual operator needs to investigate a single alarm.', 'OC02', 'OC09'),
  'occ-workplace-environment': note(
    'Trace a seated sightline over the desktop monitors to the wall. Compare potential reflections on each surface with the location of lighting.',
    'A model viewed from above cannot validate legibility, glare or noise for people at their working positions.', 'OC02', 'OC06'),
  'occ-application-service': note(
    'Follow a client connection to the service that supplies application information. Distinguish the software function from the hardware hosting it.',
    'One server symbol can represent several services. A single application can also use multiple physical or virtual hosts.', 'OC16', 'OC09'),
  'occ-alternate-service': note(
    'Compare what connects to each host. A backup role would also need access to the relevant data, configuration and clients.',
    'A second machine could serve a different application. Its presence alone cannot establish automatic failover or continuity of state.', 'OC16', 'R01'),
  'occ-supervisory-network': note(
    'Trace the client and server links to their switch, then identify which further connection reaches the field interface.',
    'An active network port does not establish that an application is exchanging the expected data or that the source is current.', 'CM04', 'F20'),
  'occ-field-gateway': note(
    'Follow one named field point across the gateway. Compare its source identifier, units or state encoding with the application’s label.',
    'A gateway can exchange messages successfully with a wrong point mapping. Communications health alone cannot validate the interpretation.', 'OC11', 'OC14', 'F17'),
  'occ-uninterruptible-power': note(
    'Trace the protected output of the uninterruptible power supply to the loads that keep one application available.',
    'Stored energy supports a finite load for a finite time. A protected server may still depend on an unprotected link or display.', 'F19'),
  'occ-supervisory-request': note(
    'Distinguish the application’s request, any response from the receiving interface and the later indication of actual equipment state.',
    'Receipt confirms only what the interface defines. A request may be rejected, remain pending or have no corresponding feedback point.', 'OC11', 'OC14'),
  'occ-field-indication': note(
    'Identify whether a displayed state comes from a physical contact, a measured value or a status calculated by another application.',
    'A calculated condition can depend on several inputs. Its label alone cannot tell you which physical state was measured directly.', 'OC11', 'OC14'),
  'occ-information-quality': note(
    'Read the point name, quality flag and time together. Ask whether the time refers to field sampling, reception or a later display refresh.',
    'A plausible last value can persist through a communications interruption. Its original timestamp and the quality rules matter.', 'OC11', 'CM01'),
  'occ-record-timeline': note(
    'Compare source event time with receipt time for two reports from different systems. Delayed delivery can change their order on screen.',
    'A sorted event list alone cannot establish causation. Clock offsets and missing reports may change the apparent sequence.', 'OC11', 'OC16'),
  'occ-alarm-queue': note(
    'Look for the affected asset, priority and current condition behind a queue entry. Several messages may follow one initiating problem.',
    'The number of alarm entries is a poor count of independent incidents. One disturbance can generate many related reports.', 'OC03'),
  'occ-cctv-assessment': note(
    'Relate the camera identifier, viewing direction and image time to the location described in a report.',
    'An empty image covers only the visible area and observation time. Occlusion, delay or a recorded image can change its meaning.', 'O02'),
  'occ-passenger-communications': note(
    'Follow one service update to the intended stations and compare the text presented on displays with the spoken message.',
    'Acceptance at a central console cannot demonstrate that a destination screen updated or that an announcement was audible.', 'OC12', 'OC13', 'OC17'),
  'occ-access-supervision': note(
    'Compare a credential event with the door contact report at the same entrance. Identify which system and time each entry represents.',
    'A granted request may be followed by no opening. Door state alone cannot identify who passed through.', 'CM11', 'O02'),
  'occ-incident-coordination': note(
    'Follow a single report into the parallel operational, passenger and technical branches. Identify the unresolved question each returns to the common record.',
    'Restoring one affected service may leave passenger updates or technical investigation outstanding. Each branch has its own evidence.', 'OC05', 'OC01'),
  'occ-duty-handover': note(
    'Compare the outgoing summary with the incoming team’s questions and cross-checks. Look for the person responsible for the next open action.',
    'A written log can omit a change or an ambiguity. The HSE example includes a two-way exchange and incoming verification.', 'OC04'),
  'occ-alarm-acknowledgement': note(
    'Compare the time an alarm was acknowledged with the time its originating condition changed. They may be recorded separately.',
    'Acknowledgement records attention under the configured alarm scheme. It cannot establish repair, return to normal or incident closure.', 'OC03', 'OC05'),
  'telecom-scada': note(
    'Trace a telecom equipment alarm from the device or its network management system to the supervisory application.',
    'Monitoring a public-address amplifier does not imply access to announcement content or authority to control that amplifier.', 'OC10', 'OC11', 'OC12'),

  'dependency-services': note(
    'Start with two apparently separate applications and trace their connections back to a shared supply, network or supporting service.',
    'Duplicating application hosts can leave a common support failure capable of affecting both applications.', 'R01', 'R02'),
  'dependency-power': note(
    'Compare the equipment that loses supply with the equipment that still has power. Follow the surviving data path to both endpoints.',
    'Two network routes may share one powered switch or one upstream supply. Route diversity cannot resolve a shared electrical dependency.', 'R01', 'F19'),
  'dependency-network': note(
    'Follow the connection between zones and identify the application exchange that needs to cross the boundary.',
    'The route drawn between zones describes an intended relationship. It does not grant permission for every kind of traffic.', 'R02', 'R01'),
  'dependency-identity': note(
    'Compare an existing session with a new sign-in during identity service loss. Ask where identity and role permissions are checked.',
    'Session lifetimes, cached credentials and local access policies vary. The model cannot predict which functions remain available at a real site.', 'R01'),
  'dependency-configuration': note(
    'Compare the restored host’s point mapping and software version with the agreed configuration for its connected equipment.',
    'A reconnected service can return plausible values under obsolete labels. Reachability cannot establish a configuration match.', 'R01', 'Q03'),
  'dependency-recording': note(
    'Compare the live picture with the last retrievable record. Mark the interval for which the archive has no confirmed coverage.',
    'A recorder that starts accepting new events again may still have a gap. Any backfill depends on retained source data.', 'R01'),
  'dependency-recovery': note(
    'Compare the restored and checked views. Identify evidence of current data, expected behaviour and recording continuity for the affected service.',
    'Successful reconnection can precede reconciliation of missing history or configuration. The checked state covers only the functions examined.', 'R01', 'R02'),

  'change-item': note(
    'Connect the item physically installed at a location to the serial number, part revision or software identifier in its change record.',
    'A type designation may cover many individual units. A location can also receive more than one replacement over time.', 'Q01'),
  'change-baseline': note(
    'Compare the agreed reference configuration with the proposed change and the evidence of what was actually installed.',
    'The newest file in a folder may still be a draft. Baseline status depends on the applicable configuration decision.', 'Q03', 'Q01'),
  'change-requirement': note(
    'Take one required function and identify an observable result and the conditions under which it should be demonstrated.',
    'A test may pass its own criterion while covering only part of the original requirement. Trace the remaining conditions separately.', 'Q02', 'Q01'),
  'change-interface': note(
    'Compare the information produced by the changed item with what the receiving system expects, including units, identifiers and timing.',
    'A compatible connector can carry information with different meanings. Both sides of an interface need a common definition.', 'Q01', 'Q02'),
  'change-test': note(
    'Connect a recorded result to the tested unit, fitted versions, test conditions and acceptance criterion.',
    'A result from an earlier configuration may still inform review, but carrying it forward needs a reason that addresses the change.', 'Q01'),
  'change-issues': note(
    'Choose an open issue and identify whether it affects reliability, availability, maintainability or safety. Trace it to an owner and closure evidence.',
    'One successful demonstration gives limited information about repeated failures, restoration time or long-term maintenance needs.', 'Q01', 'Q02'),
  'change-acceptance': note(
    'Read the acceptance scope alongside the delivered baseline and list of conditions. Identify who receives any continuing obligations.',
    'A signature for one package does not extend to every connected system, operating mode or later revision.', 'Q02', 'Q01'),
  'depot-train-fit': note(
    'Pause after the train stops and compare both end axle markers with the pit ends. The train and stopping position stay the same as the hall changes.',
    'All axles over the pit is one coverage test. Component access, working room, stopping tolerance and building clearances remain separate checks.', 'N-OMC-FIT', 'N-OMC-FRAME')
};
