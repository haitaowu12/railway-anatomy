// Reference notes keyed by stable concept ID. The source set supports the
// principle. Observations also describe the deliberately simplified examples.
export const NOTES = {
  'atp':{
    observe:'Trace a restriction through the onboard speed check, the intervention request and the vehicle brake interface. Which device can actually apply force?',
    limit:'A brake demand records a decision. Establishing the achieved deceleration needs vehicle response data.',
    sources:['S07','T08']
  },
  'ato':{
    observe:'At a station approach, distinguish the planned stopping point used by automatic driving from the limit supervised by train protection.',
    limit:'A timetable change can alter the driving objective. It cannot extend movement authority or establish unattended operation.',
    sources:['S08','S16','S07'],
    details:[
      'Automatic train operation calculates driving actions such as acceleration, coasting and braking. In the European ATO over ETCS example, trackside ATO provides journey information, including timetable data. Onboard ATO uses that information to control traction and braking.',
      'ETCS supervises movement within the applicable limits. The published Grade of Automation 2 example retains a driver in the cab. Responsibility for other tasks, including responses to unusual conditions, depends on the automation grade and operating arrangements.'
    ]
  },
  'ats':{
    observe:'Start with two trains running closer together than scheduled. Follow a regulating decision, such as holding one departure, to the function that would implement it.',
    limit:'A timetable or route request may remain pending while a conflicting route is locked. The supervision screen alone cannot establish route permission.',
    sources:['S09','S10']
  },
  'train-control':{
    observe:'At the onboard computer, distinguish the position report sent towards the wayside from movement information received by the train.',
    limit:'A diagram can allocate several functions to one box without establishing their processor count, redundancy or physical location.',
    sources:['S06','S05']
  },
  'tcms':{
    observe:'Follow a traction request to the propulsion subsystem, then find the separate status or fault information the train management system can display.',
    limit:'A controller reporting availability says little about whether the route ahead is protected. That decision draws on signalling information.',
    sources:['T04','S10']
  },
  'zone-controller':{
    observe:'Bring together the train report and the route information at the wayside controller. Identify what information returns to the train.',
    limit:'The area supervised by a controller need not coincide with the coverage of one radio site. Other architectures allocate more logic onboard.',
    sources:['S06','S05','T05'],
    details:[
      'In the Mitsubishi Electric example, trains report position to a wayside zone controller and receive control information in return. The wider system handles separation, speed restrictions and route control.',
      'The links show which functions exchange information. They do not prescribe a polling sequence or require a dedicated computer in every zone.'
    ]
  },
  'balise':{
    observe:'Follow energy from the reader antenna to a passing Eurobalise, then follow the telegram in the opposite direction to the onboard balise transmission module.',
    limit:'The contact is local. Distance from this reference must be estimated after the train has passed, even when radio updates continue.',
    sources:['S16','S19']
  },
  'tachometer':{
    observe:'Compare wheel peripheral speed with vehicle speed during braking. The inferred travel per revolution depends on the effective rolling circumference.',
    limit:'During a slide, rotation can understate travel. Even without slide, an incorrect wheel-size assumption can bias the estimate.',
    sources:['T07','S19'],
    caveat:'Wheel rotation can be measured on a vehicle with linear or rotary propulsion. The friction-braking example concerns wheel contact.'
  },
  'accelerometer':{
    observe:'Compare a wheel sensor with the inertial sensor on the vehicle. A sliding wheel can slow rapidly while the vehicle body continues moving.',
    limit:'A small persistent acceleration bias accumulates as speed error and then distance error. An inertial unit alone provides no absolute track location.',
    sources:['T06','T07'],
    summary:'Measure motion of the vehicle independently of wheel rotation.',
    details:[
      'An accelerometer measures specific force along its sensing axes. Estimating acceleration along the track requires accounting for sensor orientation and gravity. An inertial measurement unit typically adds gyroscopes that measure angular rate.',
      'An estimator can combine these measurements with wheel rotation and known position references. The resulting position estimate still has uncertainty.'
    ]
  },
  'brake-control':{
    observe:'Follow the brake demand into the vehicle, then trace the wheel-speed feedback used to detect a tendency to slide and adjust braking effort.',
    limit:'Braking effort available at one wheel depends on adhesion. A single wheel-speed trace cannot establish whole-train stopping performance.',
    sources:['T08','T07']
  },
  'cbtc':{
    observe:'Identify the train position estimate, the two-way data path and the protection function that uses the exchanged information. Assign each a separate job.',
    limit:'Radio coverage alone establishes neither movement permission nor automation grade. The SelTrac loop example also illustrates a different communication medium.',
    sources:['S05','S06','S02'],
    details:[
      'Communications-based train control combines train localisation, continuing two-way data exchange and protection functions onboard and along the railway. In the radio example, reports travel to the wayside and movement information returns to the train.',
      'Alstom describes moving-block and optimised fixed-block approaches in its Urbalis portfolio. It also describes a train-centric option. The chosen product and project determine how functions are divided between train and wayside.'
    ]
  },
  'movement-authority':{
    observe:'For an ETCS stop target, identify the location up to which movement is authorised. Then ask what speed restrictions also apply before reaching it.',
    limit:'Permission to proceed to a location gives no single speed for the whole journey. Train and infrastructure limits still apply.',
    sources:['S20','S07','S16'],
    details:[
      'A movement authority permits a train to proceed to a specified location subject to infrastructure constraints. In ETCS, an end of authority is associated with a target speed of zero.',
      'Onboard equipment uses the authority together with speed, position and track data. The interlocking illustration marks an example extent of permission. It does not plot speed against distance.'
    ]
  },
  'interlocking':{
    observe:'Compare the completed throw with one missing detector. The blades can finish in the same place while the interlocking receives different evidence.',
    limit:'The equipment example assumes other route conditions are met. Proving one set of points alone cannot establish a route or release it for conflicting use.',
    sources:['S10','S11','PM03'],
    details:[
      'The interlocking checks compatible route conditions, including train detection and the required position and locking of points. A requested route can remain unavailable while another route conflicts with it.',
      'Compare the movement command with the indication returned from the field. Both a throw that stops short and a missing detector input leave the required indication absent in this example. Neither condition permits the illustrated route output.'
    ]
  },
  'point-machine':{
    observe:'Follow the drive rod to the blades. Compare the mechanical end position, engagement of the locks and availability of the detector inputs for setting B.',
    limit:'Motor travel can finish without a usable indication. The paired blade and lock checks shown here belong to the selected mechanism.',
    sources:['S11','PM01','PM03']
  },
  'train-detection':{
    observe:'Pause after the front axle leaves the section. Locate the trailing axle relative to the exit boundary before reading the section indication.',
    limit:'The vehicle body can overhang its outermost axles. A section indication does not measure the precise location of the body end.',
    sources:['S13','S14']
  },
  'track-circuit':{
    observe:'Follow the receiver circuit through both rails before entry. At the first wheelset, locate the conductive path that changes the receiver state.',
    limit:'An occupied indication can also arise from a circuit fault. This simple relay arrangement cannot distinguish every cause of a restrictive result.',
    sources:['S13']
  },
  'axle-counter':{
    observe:'Count two axles entering and one leaving in the stopped example. One axle is still inside, even though the leading axle has crossed the exit head.',
    limit:'Equal totals only support a clear result when detection and evaluation remain valid. The passage assumes healthy sensors and a valid initial state.',
    sources:['S14'],
    details:[
      'Trackside sensors report axle passages and direction. Evaluation equipment relates events at the boundaries to the section they enclose. One published example is the voestalpine UniAC system.',
      'In this one-way, two-axle example the number still inside equals entries minus exits. The onboard tachometer measures wheel rotation for a different purpose. Failure evaluation and recovery are outside the example.'
    ]
  },
  'lineside-signal':{
    observe:'Follow the route request through point and section checks to the signal output. A supplementary route indicator can identify which path has been set.',
    limit:'The coloured lamps distinguish states in this illustration. Their arrangement does not teach a national aspect sequence or a speed instruction.',
    sources:['S21','S10'],
    details:[
      'A lineside signal presents an instruction or permission to a driver. Network Rail describes colour-light signals and supplementary route indicators in a British context.',
      'Signalling includes train detection, point operation and route protection as well as the indication seen by the driver. Some arrangements present movement information in the cab.'
    ]
  },
  'fixed-block':{
    observe:'Imagine the leading train moving within one section. Locate the fixed boundary that must be passed before that section could be released behind it.',
    limit:'The last axle passing a boundary can change detection. Route release and authority for the next movement may still depend on other conditions.',
    sources:['S12','S10','S14']
  },
  'moving-block':{
    observe:'Start at the protected rear of the leading train and work back towards the following train. Which position uncertainties and stopping constraints must be considered?',
    limit:'A moving limit can still be constrained by a fixed junction or stop target. The block principle alone gives no numerical headway.',
    sources:['S12','S20','S07'],
    details:[
      'A moving-block arrangement can revise a following train’s limit as the protected position of the train ahead changes. The leading train’s extent, completeness and position uncertainty matter when establishing the space it occupies.',
      'The following train must still be able to respect its limit. Braking performance, other route restrictions and the information available to the protection system constrain how far it may proceed.'
    ]
  },
  'odometry':{
    observe:'Use the passing reference as an origin. Compare the distance estimated after that point with the travel assumed by the example.',
    limit:'A known reference constrains the estimate at one location. It cannot remove errors in subsequent wheel rotation or inertial measurements.',
    sources:['S19','T07','S16'],
    details:[
      'Odometry estimates speed and distance from motion measurements. Wheel pulse generators, radar and accelerometers can provide complementary information. A balise associated with a known location supplies a position reference.',
      'In the detection study, the onboard reader passes a reference and the distance from it grows. The displayed travel is idealised. In service, errors in the measurements contribute to uncertainty between references.'
    ]
  },
  'braking-curve':{
    observe:'For the same initial speed and stop target, consider how much earlier braking would have to begin if the available deceleration decreased.',
    limit:'A calculated speed–distance relationship is a prediction. A measured speed trace, an intervention threshold and the resulting stopping point are different quantities.',
    sources:['S07'],
    details:[
      'A braking curve predicts how train speed decreases with distance. In ETCS, onboard equipment models train braking dynamics and characteristics of the track ahead, including gradient.',
      'The supervision function uses these predictions to monitor the approach to a target and determine when intervention may be needed. Brake equipment then has to deliver the demanded response.'
    ],
    caveat:'This explanation omits the detailed train data, margins and algorithms needed for ETCS braking calculations.'
  },
  'train-integrity':{
    observe:'Consider what would happen to an inferred rear position if a vehicle were left behind while the leading end continued reporting its position.',
    limit:'Subtracting nominal train length from the front position assumes the train is complete. Front-end reports alone cannot establish that assumption.',
    sources:['S20','S15'],
    details:[
      'Train integrity concerns confidence that the train remains complete. Establishing where the rear can safely be assumed to lie also depends on train length and position uncertainty.',
      'An occupied section, an onboard estimate of position and confirmation of train completeness answer different questions. How these sources contribute to releasing track depends on the signalling architecture.'
    ]
  },
  'etcs-level-1':{
    observe:'Trace route information through the lineside electronic unit and switchable balise. After passage, identify which onboard function continues checking the approach to the target.',
    limit:'This example omits infill. Other Level 1 arrangements can deliver updates before the next principal balise group.',
    sources:['S15','S16','S07'],
    details:[
      'ETCS Level 1 typically transfers movement information at discrete locations using Eurobalises. Onboard supervision of speed and the approach to the authority limit continues between transmissions.',
      'The selected diagram concentrates on a switchable balise supplied by a lineside electronic unit. It omits the wider train detection and lineside signalling arrangements.'
    ]
  },
  'etcs-level-2':{
    observe:'Compare the position report sent towards the radio block centre with the movement authority sent back. Locate the balise reference used by the train.',
    limit:'The European Commission’s 2023 classification includes former Level 3 arrangements within Level 2. Check the document date before comparing diagrams.',
    sources:['S15','S16','S17']
  },
  'rbc':{
    observe:'Follow train reports and relevant interlocking information into the radio block centre. Follow the resulting movement authority through the radio service to the train.',
    limit:'A radio site supplies connectivity. Its coverage boundary need not define the area for which an RBC issues movement information.',
    sources:['S16','S17','S18']
  },
  'etcs-onboard':{
    observe:'Locate the European Vital Computer, the driver–machine interface and the train interface. Trace a supervised target to the display and an intervention request towards the brakes.',
    limit:'A display presents information to the driver. The protection computation and physical brake response have separate interfaces.',
    sources:['S17','S16','S07']
  },
  'leu':{
    observe:'Compare the switchable balise fed by a lineside electronic unit with a fixed-data balise. Which message can depend on the present signalling state?',
    limit:'A fixed location reference needs no route-dependent telegram selection. Finding a balise does not establish that an LEU is present.',
    sources:['S16']
  },
  'gsm-r-frmcs':{
    observe:'Identify the railway application first, then the mobile communication service it uses. During migration, check which systems the train and route each support.',
    limit:'The use of 5G technology alone cannot establish compatibility with Future Railway Mobile Communication System requirements.',
    sources:['S18','S15']
  },
  'seltrac':{
    observe:'Compare the archived San Francisco loop example with Hitachi’s published radio option. Identify the communication medium in each account.',
    limit:'A product family name can span multiple equipment generations. Establish the project, generation and date before attributing an architecture to a line.',
    sources:['S01','S02','S03']
  },
  'seltrac-loop':{
    observe:'Trace the train-control message from the wayside equipment along the track cable and across the gap to the under-car pickup.',
    limit:'The 2009 SFMTA planning paper distinguishes loop and radio options. It cannot establish completion of an upgrade or today’s installed configuration.',
    sources:['S02','S03','X01']
  },
  'seltrac-g9':{
    observe:'In Hitachi’s published G9 example, separate the signalling function from the computing infrastructure that hosts it. Which field and train interfaces still have to be served?',
    limit:'The private-cloud description concerns hosting. It establishes neither the radio technology on a given line nor deployment of that generation on older systems.',
    sources:['S04','S01']
  },
  'loop-pickup':{
    observe:'Locate the under-car pickup opposite the track loop. Compare the air gap for inductive communication with the contact used by a traction collector shoe.',
    limit:'An underfloor communication pickup tells you how messages cross the gap. It gives no evidence of the propulsion motor type.',
    sources:['X01','S03']
  },
  'loop-interface':{
    observe:'At the wayside end of the cable, distinguish conversion of the loop signal into information from the train-control function that uses that information.',
    limit:'An interface box need not house the logic that authorises movement. The allocation of processors varies between installations.',
    sources:['X01','S02','S03']
  },
  'train-radio':{
    observe:'Follow a position report from the onboard application through the radio link to wayside equipment. Identify the application that interprets the report.',
    limit:'Successful transmission alone supplies no movement permission. Behaviour when updates cease depends on the train-control design.',
    sources:['S01','T05','S06'],
    details:[
      'An onboard data radio connects train equipment with the wayside communication network. The train-control application defines the meaning of the messages. Hitachi’s 2024 SelTrac announcement describes a 5G option alongside existing radio arrangements.',
      'Distinguish three paths in the railway. Radio transports information, signalling functions supervise movement and the traction circuit delivers electrical energy.'
    ]
  },
  'radio-antenna':{
    observe:'Locate the radio-frequency connection between antenna and radio unit. Compare it with the data connection from the radio to onboard equipment.',
    limit:'Roof position alone cannot identify which antenna serves cab voice, train-control data or passenger connectivity.',
    sources:['T05','CM06']
  },
  'wayside-radio':{
    observe:'Trace one train report across the wireless link to an access site, then along the fixed network towards the control equipment.',
    limit:'A working radio link covers one segment. Delivery to the control application also depends on the fixed network and its receiving equipment.',
    sources:['T05','F20']
  },
  'passenger-info':{
    observe:'For a next-stop message, identify the selected journey, the location input and the passenger-facing display or audio output.',
    limit:'A service change can leave an old message legible and plausible. Compare the content with the current journey and stopping pattern.',
    sources:['T10','CM07']
  },
  'pa-intercom':{
    observe:'Compare a crew announcement to several vehicles with a help-point call. Trace the passenger’s return voice path in the second case.',
    limit:'A working announcement loudspeaker does not establish that a passenger microphone or answering service is available.',
    sources:['T10','CM12','CM05']
  },
  'cctv':{
    observe:'Locate the onboard image source and processing function. Identify whether the viewer is on the train or depends on a train-to-ground link.',
    limit:'A live onboard view can have a different availability from a remote view or a recording. Determine which output the claim concerns.',
    sources:['T11','CM09','CM10']
  },
  'train-network':{
    observe:'Compare a passenger display on one consist with a device reached through the train backbone. Identify the additional interfaces crossed by the second exchange.',
    limit:'Sharing Ethernet infrastructure does not imply that video and control messages have the same timing, availability or assurance requirements.',
    sources:['T12','CM03']
  },
  'communications-system':{
    observe:'Choose a help-point call. Trace the passenger endpoint, network equipment, call-management service and answering person, then identify which items need power.',
    limit:'Reachability of one device cannot establish an end-to-end conversation. Call handling, audio and the answering role each contribute to the service.',
    sources:['CM05','CM12','F20','F19']
  },
  'fiber-patch-panel':{
    observe:'Follow the incoming fibre to a connector position, then follow the short patch lead to the optical module in the switch.',
    limit:'Passive termination provides a connection point. The powered switch and optical module perform the electronic functions.',
    sources:['F20','CM04']
  },
  'optical-transceiver':{
    observe:'Identify the optical face where the fibre terminates and the electrical interface where the module plugs into the host port.',
    limit:'A matching module outline alone cannot establish link compatibility. Check the supported port, fibre type and optical specifications at both ends.',
    sources:['CM04','F20']
  },
  'communications-router':{
    observe:'Compare traffic between devices on a local network with a message destined for another network. Locate where a routing decision would be made.',
    limit:'A switch can also implement routing. The separate boxes teach two functions without specifying the required number of chassis.',
    sources:['F20','CM03']
  },
  'onboard-ethernet-gateway':{
    observe:'Trace a message from a local consist network through its backbone interface to the next consist. Consider what a change in train formation changes in that path.',
    limit:'Mechanical coupling alone cannot establish the train-wide network configuration. The published inauguration example also identifies participating networks.',
    sources:['CM03','CM07']
  },
  'communications-power':{
    observe:'Trace supply to the switch and router separately from the fibre path. Identify which equipment is actually served by the illustrated backup supply.',
    limit:'A battery in one cabinet gives no duration for the whole service. The remote endpoint and intermediate active devices also need power.',
    sources:['F19','CM04']
  },
  'scada-rtu':{
    observe:'Locate the field terminals, input electronics, processor and communication interface in the remote terminal unit. Identify where the acquired point leaves the cabinet.',
    limit:'An RTU can acquire signals and a programmable logic controller can execute local logic. Either role may coexist in one device, so check its assigned duties.',
    sources:['CM01','CM02']
  },
  'scada-input-module':{
    observe:'Pause when the damper contact changes, then advance to input acquisition and finally to the displayed indication. Each step has a different source.',
    limit:'One end-position contact reports a discrete condition. It provides neither a continuous blade angle nor a measurement of air flow.',
    sources:['CM01','CM02','CI05']
  },
  'scada-output-module':{
    observe:'At the relay change, compare the output with the still unchanged damper. Follow the subsequent local action and separate position feedback.',
    limit:'The example assumes local acceptance. A changed electrical output alone cannot establish motor operation, travel or the final position.',
    sources:['CM01','CI05','F17']
  },
  'scada-gateway':{
    observe:'Follow the position indication from the field cabinet towards the supervisory application. In the command example, trace the separate request travelling the other way.',
    limit:'A gateway capable of returning status does not establish permission to send control requests. Each direction has its own interface definition.',
    sources:['CM01','CM02','CI06']
  },
  'scada-head-end':{
    observe:'Compare what the operator sees on the human–machine interface with the event retained by the historian. Identify the source and time of each value.',
    limit:'A timestamp may refer to measurement, reception or storage. Comparing event order requires knowing which time was recorded and how the clocks relate.',
    sources:['CM01','F17','OC02']
  },
  'scada-information-quality':{
    observe:'In Stale indication, compare the local field position with the crossed display marker. Identify the last observation that made it through the link.',
    limit:'A stale record preserves an older observation. Loss of current information alone cannot establish that the plant has stopped, moved or stayed put.',
    sources:['CM01','OC02']
  },
  'help-point-electronics':{
    observe:'Follow button movement to the contact and call indication. After answer, identify the microphone and loudspeaker needed for speech in opposite directions.',
    limit:'The pending lamp can be active before anyone answers. Even an established call state gives no measure of speech quality.',
    sources:['CM05','CM12']
  },
  'voice-call-server':{
    observe:'Trace call setup through the call manager to the assigned answering terminal. Then locate the logical conversation path between the two endpoints.',
    limit:'The call manager can arrange a connection without carrying every audio sample. The media route depends on the deployment.',
    sources:['CM05','CM12']
  },
  'operational-cab-radio':{
    observe:'In the British GSM-R example, connect the driver’s handset and cab radio to the fixed terminal used by the signaller through radio access and the fixed network.',
    limit:'Voice communication and the exchange of train-protection data serve different applications. A working voice call alone cannot confirm the data session.',
    sources:['CM06','S18','S15']
  },
  'pis-controller':{
    observe:'Pause when the player indicator changes. The source has updated while the passenger display still carries earlier content. Continue to the screen update.',
    limit:'A player reporting receipt cannot verify what a passenger can see or whether the underlying service information is current.',
    sources:['CM07','T10']
  },
  'pa-controller':{
    observe:'Start at the microphone station and follow the selected announcement through the controller to an amplifier channel. Identify where the intended listening area is selected.',
    limit:'Selecting an area and activating a channel do not establish intelligibility at the platform. That requires evidence at the listening position.',
    sources:['CM08','CM12']
  },
  'pa-amplifier':{
    observe:'Trace the programme signal and electrical supply into the amplifier separately. Follow the powered output to the moving loudspeaker cone.',
    limit:'The enlarged oscillation identifies the driver. Its drawn displacement and rate cannot be used to infer sound level or frequency response.',
    sources:['CM08']
  },
  'camera-imager':{
    observe:'Follow light through the lens to the image sensor. Locate the electronics that process the sensor output before the encoded stream reaches the network.',
    limit:'A sensor specification alone gives no installed field of view or image quality. Lens choice, orientation and lighting also matter.',
    sources:['CM09']
  },
  'cctv-recording':{
    observe:'Trace the live viewing path first. For an earlier event, identify the recorder, storage and retrieval path needed to view it later.',
    limit:'Seeing a current frame does not establish that an earlier interval was recorded or retained. Check the time and identity of the retrieved recording.',
    sources:['CM09','CM10']
  },
  'access-door-interface':{
    observe:'Pause after lock release and before the leaf moves. Compare the relay output with the contact input and the later door indication.',
    limit:'A closed-position contact describes the leaf relative to its threshold. It cannot independently confirm bolt engagement or identify who passed.',
    sources:['CM11']
  },
  'control-responsibilities':{
    observe:'Compare an isolated subsystem, a status-only link and a permitted request. For each, name who sees the information and which controller decides the local response.',
    limit:'Several services can share an operator screen while retaining separate control responsibilities. Read the permitted exchanges for each subsystem.',
    sources:['CI01','CI02','CI03','OC10','OC11']
  },
  'tvcs-controller':{
    observe:'Compare the ventilation control system described for Crossrail with the central monitoring scope in the MTR procurement example. Identify the controllers and supervisory interfaces each source actually names.',
    limit:'A shared indication or an interface to signalling gives no authority to select a ventilation strategy. That allocation belongs to the project design.',
    sources:['CI02','CI03','CI04']
  },
  'station-smoke-controller':{
    observe:'In the Crossrail narrative, distinguish building-management alarms relayed to supervision from the controls assigned to station life-safety ventilation.',
    limit:'A fan symbol or shared display does not establish whether smoke control, comfort ventilation or tunnel ventilation owns the command.',
    sources:['CI01','CI05']
  },
  'local-plant-controller':{
    observe:'Separate the incoming request, the controller’s local conditions, the motor-control output and the equipment feedback. Locate the decision to accept or decline the request.',
    limit:'Receipt of a request can be acknowledged before field action. A process result needs evidence from the equipment or a measurement of the resulting condition.',
    sources:['CI05','CM01','CM02']
  },
  'interface-contract':{
    observe:'For a lift status point, name its sender, recipient, meaning, time and quality. Compare that definition with the permissions needed for a service-switching request.',
    limit:'A published status interface cannot establish that control is enabled at a particular site. The optional service-switching example has separate user permissions.',
    sources:['CI08','CI09','CI06','CM01']
  },
  'network-management':{
    observe:'Follow a switch alarm to network management, then identify any summary passed to telecom supervision. Compare that path with passenger information carried by the same switch.',
    limit:'Link-health information describes infrastructure. It cannot establish that an application is distributing the right content to the intended destination.',
    sources:['CI11','CM04','OC11','F20']
  },
  'drainage-controller':{
    observe:'Compare the measured water-level trend with the pump command and running indication. A rising level while the motor runs raises a question about inflow and discharge.',
    limit:'Motor running alone cannot establish delivered flow. Even a falling level can reflect lower inflow, so interpret it with the hydraulic context.',
    sources:['CI10','CI06']
  }
};
