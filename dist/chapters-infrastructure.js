// Shared engineering context for the associated component exercises.
// A reading from a named project describes that example and its scope.
export const chapters=[
  {
    title:'From the sleeper to the ground',
    topics:['track-ballasted','track-ballast','track-subballast','track-formation','track-sleeper'],
    construction:'A sleeper distributes the two rail-seat reactions over a bed of interlocking stone. A prepared layer between ballast and formation spreads stress and can limit mixing of finer material from below. Water needs a continuous route out of the section.',
    tradeoff:'Accessible stone permits local geometry correction. Recurrent settlement after correction can point to conditions deeper than the layer that was adjusted.',
    lifecycle:'Compare geometry trends with rain, drainage observations and samples from the affected depth. Clean-looking surface stone can conceal fine material and retained water below.',
    readings:[
      ['K01','Network Rail, Track. Compare the material removed during ballast cleaning with the parts renewed during rail replacement.'],
      ['K03','Properties of Fouled Railroad Ballast, phase 1 abstract. Which measured properties change when the voids contain both fines and water?'],
      ['K02','Ballast and Subgrade Requirements Study, materials evaluation summary. Separate evidence about the ballast, intermediate layer and ground before attributing a defect.']
    ]
  },
  {
    title:'The rail seat as a load path',
    topics:['running-rail','track-rail-pad','track-rail-clip','track-insulator','track-baseplate'],
    construction:'The head receives wheel contact, the web transfers load and the foot bears on a pad or plate. A resilient clip bears on the foot through the arrangement chosen for that rail seat. Insulating pieces can locate the rail laterally while separating conducting parts.',
    tradeoff:'Reducing pad stiffness changes rail movement under load. The clip travel, available clearance and support response constrain how far that choice can go.',
    lifecycle:'Compare seats on either side of a reported movement. A polished bearing edge, displaced insulator and compressed pad suggest different interfaces to investigate. Identify the exact fastening family before comparing dimensions.',
    readings:[
      ['K05','Pandrol e-Clip, spring-steel construction. Trace the load from the bent bar to the rail foot.'],
      ['K06','Vossloh System W 21, rail pad description. Locate the vertical compliance and the separate lateral restraint.'],
      ['EL02','Understanding Track Engineering, chapter 3, section 3.12.2. Why does a conductor-rail support need a different insulating arrangement from a running-rail seat?']
    ]
  },
  {
    title:'Direct fixation, slab and embedded rail',
    topics:['track-direct-fixation','track-slab','track-plinth','track-embedded'],
    construction:'A direct fixing transfers load through discrete fasteners into a structural base. A plinth raises that seat above the slab. An embedded system instead supports and restrains the rail along a surrounding channel.',
    tradeoff:'Discrete seats concentrate adjustment at accessible points. Continuous support distributes contact along the rail but makes local access to the embedded interface more involved.',
    lifecycle:'Compare a survey of the concrete datum with rail level, adjustment pieces and resilient layer condition. A change in rail level alone cannot locate the moving interface.',
    readings:[
      ['K09','RAILONE RHEDA 2000, system description. Locate the bi-block support within the completed concrete structure.'],
      ['K08','Vossloh DFF 100, plates and resilient layers. Which component changes height and which provides compliance?'],
      ['K10','Pandrol QTrack, embedded system description. Compare the supplier’s continuous support arrangement with the access required for renewal of an individual plate.']
    ]
  },
  {
    title:'From a route choice to position evidence',
    topics:['track-turnout','track-stock-rail','track-switch-rail','track-closure-rail','track-stretcher','track-point-machine','track-point-detection','track-crossover','network-route'],
    construction:'A moving blade directs the wheel beside a fixed stock rail. Closure rails take each path toward the crossing. The drive, connecting members, restraints and detectors carry different parts of the movement and evidence chain.',
    tradeoff:'One crossover can require several coordinated observations. Aggregating them into a route indication simplifies the display but obscures which end supplied each piece of evidence.',
    lifecycle:'A changed drive can affect the mechanical fit and the correspondence of its indications. Compare location, end identity, physical observations and the independent test record after a change.',
    readings:[
      ['K12','Nortrak Turnout Systems, turnout description. Follow one route from the switch to the crossing.'],
      ['N-ONR-TURNOUT','Ontario Northland, drawing B-1412 in Appendix G. Relate the switch and closure rails to the two alternative paths on the plan.'],
      ['RDX01','RAIB Dalwhinnie report 10/2022, summary. What did the indicated crossover state fail to reveal about the other end?']
    ]
  },
  {
    title:'Guiding a wheelset through a crossing',
    topics:['track-frog','track-check-rail','track-diamond-crossing','track-wheelset','track-crossing-nose','track-wing-rail'],
    construction:'At a fixed common crossing the wheel tread transfers between a wing rail and the crossing nose. A check rail on the opposite side can guide the back of the other wheel. The axle couples the lateral positions of both wheels.',
    tradeoff:'The gap needed for flange passage interrupts the tread support geometry. A moving nose can improve continuity but introduces another moving assembly and associated position evidence.',
    lifecycle:'Relate contact marks on both rails to the measured wheel profiles and direction of travel. A damaged nose is only one observation in a wheelset-wide contact problem.',
    readings:[
      ['K15','Nortrak Guard Rails, separator blocks. How does the opposite rail influence where the wheel meets the nose?'],
      ['N-CONTACT','Chalmers crossing impact study, figure 2. Trace the published trailing movement through the contact transition.'],
      ['TW05','Wheel and Rail Profile Development, rolling radius discussion on PDF pages 10–11. Why must a profile comparison include lateral position?']
    ]
  },
  {
    title:'Guideway support, drainage and inspection access',
    topics:['route-formation','route-drainage','route-bridge','route-inspection','route-work-boundary','route-record','guideway-span','guideway-columns','guideway-walkway'],
    construction:'A span delivers reactions through its supports into columns and foundations. On an embankment the load spreads through the formation instead. Both arrangements need room for drainage, observation and access to the interfaces that can move.',
    tradeoff:'A longer span can reduce the number of foundations while increasing demands on the superstructure. The position of supports also changes how people can reach joints and drainage outlets.',
    lifecycle:'Keep the inspected length, viewing direction, date and blind spots with the condition record. A clear image of a culvert inlet leaves the concealed barrel and outlet unresolved.',
    readings:[
      ['N-SLS-BUILD','Surrey Langley SkyTrain, piles and column construction. Trace the foundation-to-span sequence for this elevated example.'],
      ['I02','Network Rail, Inspecting our railway with the help of robots, Below the surface. What additional drainage evidence can a camera recover?'],
      ['I01','Network Rail, Landslips, prevention and monitoring. Compare observations that reveal movement with interventions that address a cause.']
    ]
  },
  {
    title:'Vehicle body, suspension and running gear',
    topics:['carbody','bogie','network-train'],
    construction:'Body loads enter the bogie through the secondary suspension and its supporting frame. The primary suspension transfers these loads to axleboxes and wheelsets. Separate connections carry longitudinal forces and limit relative movement.',
    tradeoff:'A suspension that isolates passengers from track inputs also allows relative movement. The body envelope, couplings, cables and connections between car and bogie must accommodate that travel.',
    lifecycle:'Compare symptoms across neighbouring cars and repeated runs at the same route location. A disturbance that stays with one bogie supports a different investigation from one repeated by many vehicles at a fixed point.',
    readings:[
      ['P10','Alstom Flexx bogies, weight and track wear discussion. Identify which masses travel with the vehicle and which connect directly to wheel motion.'],
      ['N-SF7-TRAILER','Siemens SF7000, Lauffahrwerk drawing on PDF page 11. Follow the path from secondary support to each axlebox.'],
      ['D03','Mechan, Bogie and Wheelset Workshop, work stands and turntables. Which load paths need independent support once the vehicle and running gear are separated?']
    ]
  },
  {
    title:'Two ways to turn electrical power into thrust',
    topics:['reaction-rail','traction-inverter','lim-primary','motor-slip','rotary-traction-motor','traction-gearbox','depot-traction-service'],
    construction:'An inverter supplies a controlled alternating waveform. In one arrangement a rotating motor and gear unit transmit torque to a wheelset. A short-primary linear induction drive instead develops longitudinal force across the gap between the moving primary and the reaction rail.',
    tradeoff:'A linear drive moves part of the electromagnetic interface onto the guideway. The train still needs running support, and its relationship to the track now also affects the motor gap.',
    lifecycle:'Compare measured vehicle speed, field speed and electrical conditions when interpreting induction slip. Gear wear belongs to a geared drive, while changes in reaction-rail alignment belong to the linear interface.',
    readings:[
      ['X02','Siemens gear units, metro and multiple-unit arrangements. Compare the shafts and gear stages involved in each example.'],
      ['P03','MIT Electric Machines, Electromagnetic Forces, section 4.3. Which relative motion matters in the linear machine?'],
      ['P02','RTRI, IEC 62520 introduction for short-primary linear induction motors. Identify the equipment and mounting arrangement within the stated scope.']
    ]
  },
  {
    title:'Keeping onboard services supplied',
    topics:['apu','vehicle-battery','hvac','compressor','depot-hvac-service'],
    construction:'An auxiliary converter supplies branches such as ventilation motors and a battery charger. Batteries support selected circuits when the normal source changes. A compressor converts motor input into an air supply, while cooling and ventilation move heat and air through separate paths.',
    tradeoff:'Supporting more loads from storage reduces the time available at a given energy capacity. Starting demand and power conversion limits can restrict which loads can run together.',
    lifecycle:'Compare the branch voltage and actual output, such as airflow or pressure, at the same time. Battery temperature and discharge rate affect how much of a nominal capacity can be used.',
    readings:[
      ['P07','Knorr-Bremse compressor overview, uses of compressed air. List two services that could share a source.'],
      ['P-RAIL-POWER','HOPPECKE rail.power manual, capacity notation on PDF page 16. Compare the stated discharge period and temperature with an assumed service duty.'],
      ['P-NS03-AUX','CP NS-03 limited express trainsets, volume II, PDF pages 236–237, section 14.7. Which battery duties belong specifically to that procurement?']
    ]
  },
  {
    title:'Braking effort, adhesion and energy recovery',
    topics:['brakes','parking-brake','regeneration','adhesion-contact','adhesion-demand','adhesion-reference','adhesion-wsp','depot-brake-test'],
    construction:'A brake controller can divide a deceleration request between electrical braking and friction equipment. Wheel speed and an estimate of vehicle motion help distinguish wheel slide. A holding mechanism has a separate stationary duty.',
    tradeoff:'Regeneration depends on an electrical destination for the recovered energy. Even with a receptive supply, the available force at the rail depends on local adhesion and the load carried by each wheel.',
    lifecycle:'Compare requested effort, wheel speed histories, reference speed and the condition of the running surface. A bench test can demonstrate a component response without reproducing an adhesion event on the route.',
    readings:[
      ['P06','Knorr-Bremse Brake Control Functions, blending and parking functions. What is being controlled in each case?'],
      ['P12','Cressall, dynamic braking resistors. Trace the energy path when the electrical system cannot absorb the recovered power.'],
      ['H01','RSSB adhesion research, ADHERE programme. Distinguish infrastructure interventions from changes to the train.']
    ]
  },
  {
    title:'Door movement and the platform interface',
    topics:['doors','door-control','depot-door-service','network-station'],
    construction:'A powered operator moves the door leaves along guides. A plug arrangement adds movement across the body side before the main slide. Door position, closure status and observations of the passenger interface answer different questions.',
    tradeoff:'Tighter coordination with platform doors can improve alignment of the passenger path while introducing dependencies on stopping position, message timing and the matching of door openings.',
    lifecycle:'Compare a timing trace with physical observations and the specific test object used. An indication about leaf position cannot establish that every possible obstruction has been detected.',
    readings:[
      ['P09','Knorr-Bremse Subways and Metros, entrance systems. Compare sliding and sliding-plug motion.'],
      ['T09','IFE Detection Systems, anti-drag function. At what point in the movement does each observation become available?'],
      ['https://www.gov.uk/raib-reports/report-14-2018-passenger-trapped-and-dragged-at-notting-hill-gate-station','RAIB report 14/2018, Notting Hill Gate summary. Which observation was missing despite the train’s indication? Keep the finding specific to the incident.']
    ]
  },
  {
    title:'Network service depends on more than the route',
    topics:['network-overview','network-turnback','network-control-centre','network-substation','network-telecommunications'],
    construction:'A terminal needs a place to reverse or turn back trains. Traction substations supply electrical sections that need not end at a station. Control and communications services bring observations from many locations into one operating picture.',
    tradeoff:'A longer reversing movement can free a platform for the next arrival but adds a dependency on the track beyond the passenger stop. A route map alone hides this constraint.',
    lifecycle:'When a timetable or terminal changes, compare the physical turning arrangement, available supply and coverage of control information. A train symbol at the terminus establishes little about readiness for the next trip.',
    readings:[
      ['NET-TAIL','Metrolinx, Sheppard and McCowan update, tail tracks. What happens beyond the passenger platform?'],
      ['P01','Siemens DC traction power, transformer and rectifier group. Follow the boundary between incoming supply and distribution to a section.'],
      ['O01','Siemens Controlguide, automatic train tracking. Which facts originate in the field and which are inferred by a traffic application?']
    ]
  },
  {
    title:'A yard that can receive and dispatch trains',
    topics:['depot-layout','depot-stabling','depot-throat','depot-controller','depot-network-boundary','depot-reception','depot-yard-points','depot-shunt-signal','network-depot','network-stabling'],
    construction:'The throat connects several roads to a smaller number of approach tracks. A receiving road can hold an arrival clear of continuing traffic. Yard and mainline functions exchange identity, position and responsibility across a defined boundary.',
    tradeoff:'Parallel berths add storage capacity without necessarily increasing the number of simultaneous arrivals. Shared points, crossings and occupied approach lengths can remain limiting.',
    lifecycle:'Compare the current track plan with yard records after changes to a road or control area. A vacancy on the display does not establish a clear approach or permission to move.',
    readings:[
      ['NET02','TransLink, Inside SkyTrain’s OMC overhaul, expansion of storage. Why can network growth require several maintenance locations?'],
      ['N-YARD-PLAN','Sound Transit OMF South, concept drawing M08-KAA200. Follow two roads back to a common approach on this preliminary plan.'],
      ['O13','IRSE Australasia, The Dry Creek Experience, published project overview. Locate the mainline signalling and depot interface among the listed integration challenges.']
    ]
  },
  {
    title:'Fitting the vehicle to the maintenance road',
    topics:['depot-train-fit','depot-maintenance-road','depot-inspection-pit','network-maintenance'],
    construction:'The rail supports the vehicle across a pit while a work floor provides access below. Door positions, service connections and roof platforms must align with the intended stopping position. A long building can still have a shorter usable inspection length.',
    tradeoff:'A road dedicated to one task can put equipment close to the work. A flexible road needs space for changes of tooling, access from different levels and different vehicle overhangs.',
    lifecycle:'After a fleet or building change, compare the usable working envelope with the vehicle at its intended position. Distinguish the inspection hall, a particular pit and the wash road when recording extensions.',
    readings:[
      ['O04','Siemens Dortmund service centre, infrastructure overview. Separate exterior cleaning, maintenance roads and the wheel lathe.'],
      ['D01','Metrolinx Rail Maintenance and Storage Facilities Standard, section 5.9. Compare the services associated with the maintenance bays.'],
      ['N-OMC-FIT','TransLink Edmonds upgrade, vehicle cleaning and inspection facility. Which space does the reported extension describe, and which lengths remain unknown?']
    ]
  },
  {
    title:'People, work areas and independently supplied equipment',
    topics:['depot-personnel-protection','depot-energy-isolation','depot-roof-access','depot-staff-access','depot-fire-security'],
    construction:'A work road can combine vehicle access, pedestrian routes, elevated platforms and several energy sources. A door, a staff identification point and an electrical indication each describe a different part of the workplace.',
    tradeoff:'A shared entrance saves space but can bring staff traffic into conflict with deliveries or vehicle movements. Segregated circulation adds interfaces with access control and emergency planning.',
    lifecycle:'When a platform or service connection changes, examine the current drawings, affected work boundaries and test evidence with the responsible specialists. A model colour cannot establish a real work condition.',
    readings:[
      ['O11','Sentric depot personnel protection overview, personnel identification. What does the identity record describe?'],
      ['O12','Zonegreen electronic interlocking, high-level access examples. Which interfaces cross the boundary between equipment and work area?'],
      ['D01','Metrolinx facilities standard, sections 5.4 and 8.3. Identify the walkway references and the security provisions requiring further project definition.']
    ]
  },
  {
    title:'Moving a bogie through the shop',
    topics:['depot-lifting-jacks','depot-bogie-drop','depot-bogie-workshop','depot-material-handling','depot-stores'],
    construction:'A vehicle lift changes the height of the body. A drop table provides a separate path for the bogie beneath it. A transfer connection, stand or turntable then brings the running gear into a work area with access to individual parts.',
    tradeoff:'Changing level can allow work within a short road but introduces a floor opening and an interface with the transfer path. Moving the assembly to another bay frees the road while consuming transport and staging space.',
    lifecycle:'Follow the bogie identifier into the work record, the parts issue and the test result. A shelf location establishes where something was stored, while suitability for a particular assembly depends on configuration and condition.',
    readings:[
      ['O06','Mechan lifting jacks, coordinated vehicle lifting. Identify which assembly changes height.'],
      ['O07','Nencki bogie lowering system, description of access beneath the vehicle. How does the bogie path differ from the body support?'],
      ['O05','Siemens RRX depot opening, warehouse and digital work orders. Trace a part from stock to its intended job.']
    ]
  },
  {
    title:'Wheelsets, profile work and inspection evidence',
    topics:['depot-wheelset','depot-wheel-lathe','depot-wheelset-inspection'],
    construction:'The wheelset carries both wheels on one axle. A lathe references a rotating assembly to produce a profile. A separate inspection can examine surface or internal features that a dimensional profile does not represent.',
    tradeoff:'In-situ reprofiling can avoid removing the wheelset. Separate shop work gives access to other surfaces at the cost of transport, support and additional identity handovers.',
    lifecycle:'Retain the wheel and axle identities, pre-work and post-work measurements, inspection method and coverage. A new tread shape leaves questions about other parts of the wheelset open.',
    readings:[
      ['N-BLS-UFL','BLS wheel profiles and brake discs, profile examples. Compare installed wheelset work with work on an individual assembly.'],
      ['TW05','Wheel and Rail Profile Development, section 2.4. Compare material loss with rolling contact fatigue.'],
      ['D10','ÖBB Wheelsets, inspection and equipment lists. Which different methods contribute evidence about the wheel discs and axle?']
    ]
  },
  {
    title:'Washing, collection and water recovery',
    topics:['depot-wash-plant','depot-water-recovery','depot-wash-gantry','depot-wash-pump','depot-drainage'],
    construction:'A fixed plant relies on vehicle movement past the brushes. A travelling gantry moves relative to the stationary car instead. Both need water distribution, collection channels, treatment and a destination for separated material.',
    tradeoff:'Reusing water can reduce incoming demand while increasing treatment, monitoring and storage needs. The quality needed at a particular rinse stage constrains which streams can feed it.',
    lifecycle:'Compare supply and return meter intervals with tank level changes and the route taken by captured residue. A high collection fraction can coexist with low reuse or poor water quality.',
    readings:[
      ['O09','Aquafrisch washing systems, fixed and mobile arrangements. Compare the moving body and the length it occupies.'],
      ['O10','Aquafrisch Water Treatment, membrane recycling and effluent options. Trace the treatment outlet to its next use.'],
      ['D01','Metrolinx facilities standard, section 5.10.41. Which streams are addressed by the treatment provisions and the rinse requirements?']
    ]
  },
  {
    title:'Utilities shared by several work bays',
    topics:['depot-facility-power','depot-compressed-air','depot-ventilation'],
    construction:'A distribution board can supply both the compressor package and the ventilation plant. Compressed air reaches outlets through a header. Extract air travels from the work area through a different network to a discharge point.',
    tradeoff:'Central equipment can serve several roads efficiently but creates common dependencies. Pressure at a header or a running fan indication does not establish performance at the farthest work position.',
    lifecycle:'Compare simultaneous demand, branch measurements and service history. Changes in a single bay can increase demand on shared plant without changing the equipment installed in adjacent bays.',
    readings:[
      ['O04','Dortmund service centre, maintenance infrastructure. Which work areas could share services?'],
      ['D01','Metrolinx facilities standard, sections 5.9.6 and 5.9.8. Compare compressed-air supply with local exhaust provisions in a progressive maintenance bay.'],
      ['O13','IRSE Australasia Dry Creek overview, electrical services and monitoring topics. Identify the building services that required integration at this project.']
    ]
  },
  {
    title:'A work record, a return decision and a duty',
    topics:['depot-work-planning','depot-work-handover','depot-maintenance-release','depot-dispatch'],
    construction:'A work order connects an asset identifier with a defined task and evidence of its completion. Release documentation relates to the work performed. The fleet decision and the operating plan also depend on current restrictions and the proposed use.',
    tradeoff:'A single ready flag is easy to scan but can conceal an unresolved restriction. Separate fields for work status, location, return decision and duty compatibility keep the evidence visible.',
    lifecycle:'On a shift change, compare the version, time, asset and outstanding actions on each record. A movement across the yard cannot close a missing technical result.',
    readings:[
      ['D09','Siemens Yard Management System, operating data and whole-yard view. Locate the distinction between position and completion status.'],
      ['D02','ORR Guide to ROGS, section 8.10. Which function provides release documentation and which manages return to operation?'],
      ['https://www.era.europa.eu/sites/default/files/2026-02/guidance%20on%20ecm%20certification%20process%20-%20version%2010.0%20%282025%29.pdf?t=1793526672#page=37','European Union Agency for Railways ECM guidance v10, section 4.14.2. Follow a restriction from the return record into the operator’s information.']
    ]
  },
  {
    title:'From an exception report to a representative test',
    topics:['depot-condition-monitoring','depot-diagnostics','depot-functional-checks','depot-test-track'],
    construction:'Sensors and diagnostic software associate events with an asset and time. A component rig constrains the inputs to a particular unit. A vehicle test can include wiring, controls and interfaces left outside the rig.',
    tradeoff:'A repeatable bench test can isolate a response but omit vibration, temperature or load combinations seen in traffic. A wider test can reproduce the symptom while leaving its cause uncertain.',
    lifecycle:'Relate the recorded symptom to the exact configuration and conditions covered by the follow-up test. Retain exceptions and unresolved differences between the original report and the test environment.',
    readings:[
      ['D04','Siemens measurement and monitoring, vehicle measurement and data management. Where does an observation acquire a vehicle identity?'],
      ['D05','Knorr-Bremse stationary and mobile test systems. Compare the equipment interfaces available on a rig and on a vehicle.'],
      ['D08','ÖBB vehicle electronics, testing and repair scope. Which installed interactions would still require evidence after a unit has passed a workshop test?']
    ]
  },
  {
    title:'Engineering change and the evidence of acceptance',
    topics:['change-item','change-baseline','change-requirement','change-interface','change-test','change-issues','change-acceptance'],
    construction:'A controlled baseline identifies the version against which a change is assessed. An interface record relates the two sides of a connection. Requirements, test results and open issues must refer to the configuration actually examined.',
    tradeoff:'Partial acceptance can allow work on a defined portion to progress, but unresolved interfaces have to remain visible. A package count hides whether each result belongs to the current version.',
    lifecycle:'When an interface changes, trace affected requirements and test evidence on both sides. Record what remains applicable, what needs re-evaluation and who accepts the remaining scope.',
    readings:[
      ['Q03','NIST glossary, Baseline configuration. Which attributes make a baseline more than a snapshot?'],
      ['Q01','Crossrail Certification Package Compilation Process, revision 2.0, section 5.4. Compare the package listing with the outstanding records.'],
      ['Q02','ORR, Managing safety when investing in the rail network. How can early design choices affect the evidence required later in a British project?']
    ]
  }
];
