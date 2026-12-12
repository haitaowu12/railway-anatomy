// Each set of readings moves from an overview to an engineering detail and
// finally to an organization’s own practice, specification or documented case.
const nrCapacity='https://www.networkrail.co.uk/wp-content/uploads/2023/12/NR-GN-CIV-100-03-Station-Capacity-Planning-guidance.pdf';
const nrFire='https://www.networkrail.co.uk/wp-content/uploads/2024/03/NR_GN_CIV_300_03_Fire-Safety-at-Stations.pdf';
const handover='https://www.orr.gov.uk/sites/default/files/2025-10/october-2025-accessible-travel-policy-guidance.pdf';
const timeValue='https://reference.opcfoundation.org/specs/OPC-10000-4/7.11';
const recovery='https://csrc.nist.gov/glossary/term/recovery_point_objective';

export const chapters=[
  {
    title:'From a field terminal to a supervisory point',
    topics:['scada-rtu','scada-input-module','scada-output-module','scada-gateway','scada-head-end','scada-information-quality','interface-contract','occ-field-gateway','occ-supervisory-request','occ-field-indication','occ-information-quality','telecom-scada'],
    construction:'A remote terminal maps contact states and measured quantities to named points. A gateway translates the data for a supervisory application, which needs the point identity, units, time and quality. A request travels towards an output while a separate indication reports the observed response.',
    tradeoff:'Periodic sampling gives predictable opportunities to read a point but can miss a short change. An event record can preserve the transition if the source captures it and the receiver understands its timestamp.',
    lifecycle:'After a terminal replacement, compare the approved point schedule with paired field and display records. A plausible number can hide an incorrect scale or a changed meaning. A successful message exchange establishes only part of the evidence.',
    readings:[
      ['OC14','Davicom, remote terminal overview. Sort the contact, voltage and protocol examples by what each could report.'],
      [timeValue,'OPC UA Part 4, §§7.11.3–4. How do source and server times differ when a value stays constant?'],
      ['CI03','MTR C4929-25E, scope of the first replacement phase. Identify which interfaces have to remain usable across a change of terminal technology.']
    ]
  },
  {
    title:'One control room, several responsibilities',
    topics:['operations-centre','operations-traffic-supervision','operations-signalling-workstation','operations-power-control','operations-station-supervision','occ-workstation','occ-application-service'],
    construction:'The traffic application relates reports to a service plan. A signalling workstation presents route and train information, while electrical and station applications display their own equipment states. A shared view can put several observations beside one another without transferring responsibility for them.',
    tradeoff:'Common displays help teams see the same disruption. Task displays need room for the identifiers, units and data quality that a room-wide overview may omit.',
    lifecycle:'When a new information feed appears, compare an archived incident with the same period on each desk. Identify where an observation becomes a forecast, which team interprets it and which evidence is still missing.',
    readings:[
      ['OC17','TransLink control centre interview. Follow a passenger intercom report from first contact to coordination with other staff.'],
      ['O01','Siemens Controlguide OCS, Train forecast. Which inputs could change a forecast without changing the last recorded event?'],
      ['OC16','California high-speed rail TM 3.4.2, §3.2.2. Match the proposed train supervision displays, application and database servers to separate functions.']
    ]
  },
  {
    title:'Sightlines, controls and the shared wall',
    topics:['occ-console','occ-client-computer','occ-kvm-interface','occ-display-controller','occ-task-display','occ-workstation-input','occ-shared-display','occ-workplace-environment'],
    construction:'A console supports local screens, input devices and the seated controller. A keyboard, video and mouse extender can put the computer in a separate room. The shared wall may use another controller to combine pictures from several sources.',
    tradeoff:'Moving processors out of the room can reduce local heat and noise. It also adds powered interfaces and cable paths between a keystroke and the resulting picture. A large wall helps a team follow a trend only if people can distinguish its symbols from their seats.',
    lifecycle:'After changing the furniture or screens, compare readability at actual viewing positions under different lighting. Trace a frozen shared image back to its source and check whether a local task display still updates independently.',
    readings:[
      ['OC08','Panoptec KVM extenders, computer and console modules. What must remain at the desk when the computer moves?'],
      ['OC18','VITEC Aetria, How It Works. Trace a signal to the wall in this energy-sector example and identify what could differ in a railway.'],
      ['OC02','UK HSE Control room design, Designing displays and lighting guidance. Compare display grouping and reflections at seated and standing eye heights.']
    ]
  },
  {
    title:'Cabinets, patching and network paths',
    topics:['operations-equipment-room','occ-cable-route','occ-equipment-cabinet','occ-supervisory-network','network-management','telecom-rack','fiber-backbone','network-switch','dependency-network'],
    construction:'A patch panel terminates permanent cabling and a short lead connects it to an active switch port. Optical modules convert signals at the ends of a fibre span. Switches, monitoring interfaces, power feeds and cooling occupy different parts of the room.',
    tradeoff:'Extra paths can preserve communication during a single interruption, yet two logical routes can still share a cable tray, power source or room. A reachable management interface leaves the passenger or control service to be checked separately.',
    lifecycle:'After repatching, reconcile port names, patch records, measured link condition and an end-to-end application observation. A rising error count and a lost service are different findings. Compare their times and route boundaries.',
    readings:[
      ['CM14','Westermo CBTC communication overview. Identify the fixed backbone and its boundary with train communications.'],
      ['CM04','Westermo Lynx 5512 data sheet, interface list and outline. Compare copper and optical connections and the space needed for patch leads.'],
      ['R02','ENISA, Zoning and Conduits for Railways, methodology overview. Draw the exchanges that cross a system boundary and compare them with the physical cable route.']
    ]
  },
  {
    title:'Alarm review and incident handover',
    topics:['operations-event-recording','occ-record-timeline','occ-alarm-queue','occ-incident-coordination','occ-duty-handover','occ-alarm-acknowledgement'],
    construction:'An event record gives an observation an identity and time. An alarm queue highlights items requiring attention, while the incident log links observations to decisions, evidence and owners. Several alarms can describe one developing event.',
    tradeoff:'Grouping repeated reports makes a busy display easier to read. The underlying records still matter when the sequence is disputed or a second cause emerges. Acknowledgement records attention and leaves the condition itself to be checked.',
    lifecycle:'Review handovers against time-aligned records and open actions. Check for changed clock references, repeated messages and tasks without an owner. Apparent sequence can reverse when uncertainty exceeds the gap between timestamps.',
    readings:[
      ['OC05','Frequentis, Structured workflows for faster recovery. Compare a control-room action with a report from the field.'],
      ['OC03','HSE Chemical Information Sheet 6, alarm review questions. Which observations distinguish an alarm burst from several unrelated problems?'],
      ['OC04','UK HSE Shift handover, Why is handover important? Identify the preparation, exchange and cross-check that preserve continuity between teams.']
    ]
  },
  {
    title:'Calls from stations and trains',
    topics:['help-point-electronics','voice-call-server','operational-cab-radio','operations-radio-dispatch','station-radio'],
    construction:'A help point combines a call button, microphone, loudspeaker and a device identity. A call service connects the endpoint to a destination. Cab and station radio users reach dispatch through their assigned radio systems, with local coverage and device identity affecting what the desk receives.',
    tradeoff:'A common dispatch position can bring calls from different services together. A shared destination can also hide whether a problem lies in the audio path, call routing or the originating device.',
    lifecycle:'After a location or service change, compare the endpoint label, identity shown at the desk and evidence of intelligible two-way audio. A connection record alone gives no measure of intelligibility in the station.',
    readings:[
      ['OC17','TransLink control centre interview, passenger intercom examples. What location information would the receiving staff need?'],
      ['CM05','Zenitel SIP Intercom, Direct Access Key & Ringlist Settings and audio settings. Separate destination selection from audio reproduction.'],
      ['CM06','Network Rail GSM-R, drivers and signallers overview. Identify the operating roles in this British radio example and compare them with a public help point.']
    ]
  },
  {
    title:'Passenger messages from source to audience',
    topics:['pis-controller','pa-controller','pa-amplifier','occ-passenger-communications','station-pa','station-pis'],
    construction:'A passenger information system associates a message with a service, place and time. Text reaches a display while a spoken message follows a controller, amplifier and loudspeaker path. Station and onboard systems can present the same underlying service change differently.',
    tradeoff:'Reusing a common message can keep channels consistent. An incorrect or expired source can then appear on both channels. An independent observation at the destination helps separate wrong content from a failed output.',
    lifecycle:'After a service or zoning change, compare the issued text, displayed destination, announced location and timing at passenger positions. A successful controller transmission cannot establish audibility or readability.',
    readings:[
      ['T10','AMiT passenger information architecture, PIMS diagram. Trace the visual and audio branches from the common data layer.'],
      ['F02','PRAESENSA overview, amplifier architecture. Identify where channel loading affects distribution of amplifier power.'],
      ['OC17','TransLink control centre interview, passenger announcements. Which staff contribute to the information a passenger eventually hears?']
    ]
  },
  {
    title:'Access records and visual evidence',
    topics:['camera-imager','cctv-recording','access-door-interface','occ-cctv-assessment','occ-access-supervision','station-cctv','access-controller'],
    construction:'A camera forms an image through a lens and encodes it for live viewing or recording. A separate door controller evaluates a credential and can report a monitored contact. The access decision, door position and recorded image are three different observations.',
    tradeoff:'A wider view covers more of a concourse while reducing the detail available for a given object at fixed resolution. Continuous recording needs storage and a retention policy, whereas event clips depend on how the event is identified.',
    lifecycle:'After a layout or lighting change, compare the documented field of view with a representative scene and confirm the corresponding recording is retrievable. Check timing and authorized use before drawing conclusions from a match with a door event.',
    readings:[
      ['CM09','AXIS P1378-LE, linked data sheet. Compare the lens field of view with the listed image resolution.'],
      ['CM11','AXIS A1210, door monitor connector. Trace the monitored input separately from the reader and relay.'],
      ['OC16','California high-speed rail TM 3.4.2, proposed OCC equipment in §3.2.2. Identify which proposed services would need common time and storage.']
    ]
  },
  {
    title:'Continuity at a second control site',
    topics:['occ-alternate-service','dependency-services','dependency-identity','dependency-configuration','dependency-recording','dependency-recovery'],
    construction:'An alternate position depends on working communications, an available application, an authorized identity and a compatible configuration. The event journal and the last complete copy can cover different time intervals. A team also needs an agreed record of which responsibilities have transferred.',
    tradeoff:'Frequent copies can reduce the gap in available history while propagating an erroneous change quickly. A separately retained baseline helps compare versions, but older data may be incomplete.',
    lifecycle:'At a review, compare configuration revisions, event sequence gaps and the signed handover record. A working display establishes a visible output. Recovery of the history and acceptance of responsibility each need their own evidence.',
    readings:[
      [recovery,'NIST glossary, Recovery Point Objective. What is the difference between an intended recovery point and an observed gap?'],
      ['Q03','NIST glossary, Baseline Configuration. Identify what must be documented for a meaningful comparison between sites.'],
      ['OC16','California high-speed rail TM 3.4.2, §§3.2–3.3. Compare central and regional equipment assumptions. What remains unspecified about transfer of duties?']
    ]
  },
  {
    title:'Who requests, controls and reports plant operation?',
    topics:['control-responsibilities','tvcs-controller','station-smoke-controller','local-plant-controller','drainage-controller','station-scada'],
    construction:'A plant controller receives measurements and drives local equipment through its input and output modules. A supervisory application can receive summaries or issue a request through an agreed interface. The owner of the sequence depends on the function and the project design.',
    tradeoff:'A common station overview reduces the need to consult several screens. Summarising every local condition into one status can hide a failed sensor, an unavailable machine or a request awaiting confirmation.',
    lifecycle:'When replacing a controller, compare the old and new point meanings, response records and integrated test results. An accepted request, a machine response and a delivered service each require evidence at a different boundary.',
    readings:[
      ['CI04','Synertec, Melbourne Metro Tunnel interim design. Compare the items in the tunnel ventilation and building management scopes.'],
      ['CI05','Crossrail mechanical reliability study, process control module discussion. Identify where the control logic interfaces with motor equipment.'],
      ['CI06','Crossrail station services integration tests, demonstration 13. What would an integrated drainage demonstration show beyond a single pump test?']
    ]
  },
  {
    title:'Conditioning the air in occupied spaces',
    topics:['station-hvac','hvac-air-handler','bas-controller','bas-sensor','bas-actuator','plant-network'],
    construction:'An air handler combines a casing, filter, heat exchanger and fan with duct connections. A sensor measures a local condition, a controller evaluates it and an actuator changes a valve or damper position. Trends on the building network can link that response to a later change in the occupied space.',
    tradeoff:'A shared sensor can simplify a control loop while concealing differences between zones. More sensors improve spatial coverage but require known locations, consistent calibration and a defined way to combine readings.',
    lifecycle:'For declining delivery, compare filter pressure drop, measured airflow and the zone trend at comparable demand. A controller output can rise while a worn linkage or a restricted filter limits the actual change.',
    readings:[
      ['N-TRANE-SECTION','Trane, typical draw-through air handler, Figure 1. Locate the coil, fan and service access needed around the section.'],
      ['F15','Siemens Desigo PXC7 data sheet, Features. Which functions schedule equipment demand and which preserve a record of its response?'],
      ['CI01','Crossrail HVAC control narratives, forced ventilation mode. Identify the measurements and the separately reported damper positions in this project.']
    ]
  },
  {
    title:'Station supply and supported electrical loads',
    topics:['power-scada','station-transformer','auxiliary-switchboard','station-ups','occ-uninterruptible-power','dependency-power'],
    construction:'The station transformer supplies a lower-voltage board with separate outgoing circuits. Selected loads may receive power through an uninterruptible power supply with conversion equipment and stored energy. The electrical supervision system receives measurements and status indications from defined points in this path.',
    tradeoff:'Supporting additional branches can preserve more functions during an interruption but increases the demand on a finite store. A running control computer may still depend on a network switch or cooling unit on another branch.',
    lifecycle:'Compare the current circuit schedule and measured load with the assumptions behind an endurance test. Changes in battery condition or connected equipment can invalidate a previous estimate. A live output alone establishes no remaining duration.',
    readings:[
      ['F18','Electrical Installation Guide, MV/LV Transformers and LV metering. Locate the measurement boundary in relation to the transformer and board.'],
      ['F17','Siemens Sitras RSC, network control functions. Which data could support a retrospective comparison of two branch loads?'],
      ['F-NSW-UPS','Transport for NSW TS 04955.8, §11.4 and Table 5. Identify the different service categories before interpreting this metro example.']
    ]
  },
  {
    title:'Detection, notification and water delivery',
    topics:['flss','fire-panel','fire-detector','fire-notification','sprinkler-system','fire-pump'],
    construction:'Field devices report conditions to the fire alarm panel. Notification equipment presents warnings, while a water-based suppression system has its own supply, pipework and discharge devices. A monitored indication can connect the systems without making their physical responses equivalent.',
    tradeoff:'A zonal summary is easy to recognise at a common desk. A more detailed event record can distinguish a detector report from a fault indication or a water-flow signal. Each depends on accurate device identities and the project cause-and-effect schedule.',
    lifecycle:'After a change in space use, review the approved design basis, asset locations and competent test records together. Neither panel history nor a pump running indication alone demonstrates performance of the installed protection arrangement.',
    readings:[
      ['DP04','KSB pump lexicon, Volute casing pump. Trace the impeller outlet into the casing. Which installation questions remain outside this general pump illustration?'],
      ['CI01','Crossrail HVAC control narratives, discussion of life-safety plant. Which information is available to the building management system and which functions have separate control?'],
      [nrFire+'#page=98','Network Rail Fire Safety at Stations, §§8.2.2 and 8.3. Compare the purpose of the alarm cause-and-effect record with the suppression design considerations.']
    ]
  },
  {
    title:'Warnings, lighting and the continuity of a route',
    topics:['emergency-lighting','station-egress','emergency-intercom'],
    construction:'A station route crosses doors, changes of level and decision points. Emergency luminaires provide illumination along specified portions of the route, while communications equipment connects people to assistance. Their supplies, status reports and physical coverage can have different boundaries.',
    tradeoff:'A central supply can simplify shared monitoring. Luminaires with local batteries distribute stored energy but create many individual assets to track. Neither arrangement alone establishes that the whole route meets a station’s objectives.',
    lifecycle:'A changed partition or sign can affect visibility without producing an electrical alarm. Compare the updated route drawings, applicable lighting assessment and communication test evidence. Actual emergency arrangements require the approved site plan.',
    readings:[
      ['S11-ESCAPE-LIGHTING','Scottish Government, §2.10.4 Escape lighting. Compare self-contained and central supply arrangements as general building examples.'],
      ['CM05','Zenitel SIP Intercom, call button and audio configuration descriptions. Which parts of the call remain untested when only the button input is observed?'],
      [nrFire+'#page=100','Network Rail Fire Safety at Stations, §8.4 Emergency Lighting. Identify the station-specific design context before comparing a general building example.']
    ]
  },
  {
    title:'From an axial fan to a tunnel air path',
    topics:['tunnel-fan','tunnel-shaft','tunnel-damper','smoke-control','jm-axial-fan'],
    construction:'An axial fan transfers shaft power to the air through a bladed rotor. Its casing joins a duct or shaft, and branch dampers shape the available route between the tunnel and outside air. Moving trains and other connected openings can affect both pressure and flow.',
    tradeoff:'A short open branch can carry a large share of flow while a more restrictive branch receives little. Increasing fan speed also changes power demand and noise. The measured response depends on the whole air path.',
    lifecycle:'Compare the fan identity and direction, observed branch positions and time-aligned measurements at more than one section. A local flow observation cannot establish smoke movement, route conditions or the adequacy of an emergency strategy.',
    readings:[
      ['N-JM-FAN','Woods JM Tube Axial Fans, range overview and long-case option. Which components rotate and which remain fixed to the casing?'],
      ['F13','ASHRAE Enclosed Vehicular Facilities, longitudinal ventilation and Figure 3B. Identify the role of the fan shaft and the openings either side.'],
      [nrFire+'#page=103','Network Rail Fire Safety at Stations, §8.7 Station Smoke Control. Identify the objectives that require a broader project assessment than a single flow reading.']
    ]
  },
  {
    title:'Damper blade, enclosure and position evidence',
    topics:['ek-eu-damper','ek-eu-casing','ek-eu-blade','ek-eu-cover','ek-eu-air-path'],
    construction:'The casing sits in the air path and supports a blade through its shaft and bearings. An actuator transmits torque to the shaft, while a separate enclosure surrounds the drive and associated components in the illustrated design. The edge of the blade changes the available passage as it rotates.',
    tradeoff:'A blade position can be easier to monitor than airflow. The same angle can produce different flows as pressure and resistance elsewhere change. Closed-position evidence does not measure leakage.',
    lifecycle:'When comparing installation records, identify the exact product variant, orientation, enclosure and accessible inspection points. Use the relevant manufacturer documentation and project test evidence. A generic animation cannot establish a rating or approved application.',
    readings:[
      ['N-TROX-EKEU-FIG','TROX EK-EU operating manual, Figure 3. Match the casing, blade, actuator enclosure and optional module to the cutaway.'],
      ['N-ASHRAE-DAMPER','ASHRAE Fundamentals of Control, damper characteristics and Figure 12. Why does a generic multiblade curve require care when interpreting a single blade?'],
      ['N-TROX-EKEU-MAT','TROX EK-EU product data, Materials and surfaces. Which material declarations would have to match the proposed assembly before a comparison is meaningful?']
    ]
  },
  {
    title:'Platform observations and independent review',
    topics:['platform-intrusion','platform-lidar','platform-radar','platform-alarm-video','platform-response'],
    construction:'A ranging sensor observes a defined space and a processor evaluates changes in that observation. Other systems use paired modules to monitor a plane. A linked camera can help staff interpret an event, provided the image corresponds to the same place and time.',
    tradeoff:'A detailed spatial representation can add context but requires interpretation of the scene. A simpler event indication can be easier to display while carrying less information about what produced it.',
    lifecycle:'Compare a reported event with time-aligned imagery, equipment status and the scope of the accepted evaluation. Reassess the evidence after a platform layout change. Supplier descriptions cannot establish local performance or the operating response.',
    readings:[
      ['N02','Siemens railway perception overview, ODS-P and ODS-T. Identify which observations originate at the platform and which travel on a vehicle.'],
      ['CM09','AXIS P1378-LE support page, linked technical data sheet. Which optical and image properties affect interpretation of an observed scene?'],
      ['N01','FTA Report 0189, Los Angeles evaluation abstract. Identify the arrangement evaluated and distinguish it from the illustrative lidar example.']
    ]
  },
  {
    title:'Two doors and the boarding interface',
    topics:['platform-screen-door','platform-door-drive','platform-door-proof','platform-gap-detector','platform-end-gate'],
    construction:'A platform door panel moves along its support under a local drive. The vehicle door belongs to a separate assembly, and the space between the two has its own geometry. The station system can collect individual status reports from the moving panels and separate end gates.',
    tradeoff:'One summary can make a platform-wide condition easy to see. Local records are needed to distinguish panel movement, a reported end position and locking information. A check of the intervening space addresses a different question.',
    lifecycle:'Compare the actual doorway arrangement, panel identity and recorded event sequence after renewal. Evidence from one opening cannot be extended to another panel type or to the vehicle-side system without the relevant interface assessment.',
    readings:[
      ['N04','Nippon Signal movable platform screen doors, station staff and individual control panels. Trace a report from an opening to the common view.'],
      ['N05','Portalp electronic door control board, function list. Which entries separate a door-closed report from locking information?'],
      ['N-XR-DOOR','Knorr-Bremse Elizabeth line account, Tottenham Court Road example. How did platform geometry influence the installation?']
    ]
  },
  {
    title:'A usable route through both stations',
    topics:['access-entrance','access-gate','access-lift','access-information','access-assistance','access-boarding'],
    construction:'An accessible journey links a usable entrance, fare line, vertical circulation, boarding interface and destination exit. Information about a changed route must reach the passenger in time to choose it. Where assistance is needed, a receiving person and an agreed meeting place form part of the connection.',
    tradeoff:'A shorter path can include a longer equipment wait or a difficult transfer. A longer route may improve continuity for some passengers while creating extra effort for others. The useful comparison depends on the traveller’s needs.',
    lifecycle:'When a lift or entrance changes, compare published route information with the actual accessible path at both ends and the assistance handover. A successful boarding alone leaves the destination transfer unresolved.',
    readings:[
      ['A03','RNIB Platform for Change, reported barriers. Identify the first point where information or assistance could change a passenger’s journey.'],
      [nrCapacity+'#page=62','Network Rail Station Capacity Planning, lift provision on PDF pp. 62–63. Compare journey times, waiting and the space required by different travellers.'],
      [handover+'#page=50','ORR Accessible Travel Policy guidance, October 2025, Appendix C. Which information must reach the receiving station in the British example?']
    ]
  },
  {
    title:'Lift car, shaft and landing interfaces',
    topics:['station-lift','station-lift-car','station-lift-landing-doors','station-lift-drive','station-lift-shaft'],
    construction:'In a traction lift, the drive acts through the suspension system while guides constrain the car and balancing mass within the shaft. A car door travels with the cabin. Each landing has its own entrance, and the interfaces coincide only at the served floor.',
    tradeoff:'Different suspension arrangements change how much rope moves for a given car journey. Larger cars can accommodate a wider range of users, yet loading time and the number of calls still affect the next available departure.',
    lifecycle:'Review recurring delay by separating waiting, travel and door-cycle observations for each landing. Compare the specific lift schedule with its maintenance history. An observed trip establishes only the performance of that trip.',
    readings:[
      ['N-METRO-LIFT-OPEN','TransLink Metrotown centre stationhouse opening. Identify which street and platform connections rely on the new lifts.'],
      ['SP01','KONE glossary, one-to-one and two-to-one roping, car and landing doors. Which elements move for every journey?'],
      [nrCapacity+'#page=62','Network Rail Station Capacity Planning, lift planning discussion. What additional observations would a station planner need beyond nominal car capacity?']
    ]
  },
  {
    title:'Metrotown as a station access case',
    topics:['station-lift-reference','station-lift-adjacent-stair','metrotown-lift-car','station-lift-route'],
    construction:'The Metrotown opening account connects a street entrance, fare gates, stairs and elevators to the platform. A landing must accommodate both passengers leaving the car and people approaching it. The illustrated cabin and internal assembly are generic teaching geometry.',
    tradeoff:'Several vertical routes can distribute passengers across a concourse. A stair may shorten a walk for some people while offering no alternative to a traveller who requires a lift. A plan needs to show both approach and onward path.',
    lifecycle:'Compare publication dates with the stage of station construction. A photograph can establish a visible relationship at one point in time. Current equipment availability and accessible routing need more recent operator information.',
    readings:[
      ['A02','TransLink How to Use Accessible Transit, SkyTrain Station Assistance and service alerts. Which information can change during a journey?'],
      ['N-METRO-LIFT-PHOTO','TransLink June 2017 board presentation, slide 10. Trace the relative position of the lift frontage and stair. Which dimensions cannot be recovered from the image?'],
      ['N-METRO-LIFT-OPEN','TransLink March 2017 opening notice, centre stationhouse changes. Separate the facilities available on opening day from those described as future additions.']
    ]
  }
];
