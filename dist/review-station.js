// Station systems. The verbs describe checks a learner can make in the atlas.
// Named equipment and projects illustrate particular choices, not universal rules.
export const NEW_SOURCES = [{
  id: 'S11-ESCAPE-LIGHTING',
  title: 'Escape lighting, section 2.10.4 · Conversion of traditional buildings',
  publisher: 'Scottish Government',
  url: 'https://www.gov.scot/publications/guide-conversion-traditional-buildings-2/pages/25/',
  description: 'Compare a central battery supplying several light fittings with a battery pack and charging feed inside each self-contained fitting.',
  scope: 'Building guidance used for the supply arrangements only. The applicable railway rules and station design determine illumination and duration.'
}];

export const NOTES = {
  'station-pa': {
    observe: 'Trace a spoken message through the audio controller and amplifier to the loudspeakers in the selected zone.',
    limit: 'Selecting a zone cannot establish intelligibility in a noisy station. Emergency voice use has its own requirements.',
    sources: ['CM08', 'F02']
  },
  'station-pis': {
    observe: 'Follow the service update from its source to the local player and then to the passenger display. Look above the doors in the Elizabeth line example.',
    limit: 'An illuminated display can still show stale information. Check the age of the service data separately from screen power.',
    sources: ['CM07', 'N-XR-DOOR']
  },
  'station-radio': {
    observe: 'Identify where the radio link from a portable set ends and where the connection to dispatch continues over fixed infrastructure.',
    limit: 'Sharing station space with Wi-Fi equipment says nothing about radio coverage, call groups or the train-control bearer.',
    sources: ['F05']
  },
  'station-cctv': {
    observe: 'Start at the camera lens. Follow the video stream to the viewing application and identify where a recording could be stored.',
    limit: 'Seeing a live picture does not establish that footage was recorded, retained or available for replay.',
    sources: ['CM09', 'CM10']
  },
  'access-controller': {
    observe: 'Follow a credential read to the controller, then compare the lock relay output with the separate door contact input.',
    limit: 'An accepted credential can release the lock while the door remains closed. The contact alone cannot identify who passed through.',
    sources: ['CM11']
  },
  'flss': {
    summary: 'Fire and life safety systems (FLSS) coordinate detection, warning, escape and protective functions in a station and its adjoining trainway.',
    observe: 'Choose a platform incident and identify which equipment senses a change, which warns people and which route serves their escape.',
    limit: 'A list of connected systems cannot establish the response to an incident. A project defines the sequence and responsibilities for each scenario.',
    sources: ['F01', 'F13', 'CI01']
  },
  'fire-panel': {
    observe: 'Trace one initiating input to the panel and distinguish its event category from any output assigned to that event.',
    limit: 'A trouble indication describes a problem with the system. It has a different meaning from a fire alarm or a supervisory condition.',
    sources: ['F07']
  },
  'fire-detector': {
    observe: 'Compare what each input can establish. A smoke detector samples its surroundings, a manual station records an action and a flow switch senses water movement.',
    limit: 'The reported zone or device locates the source of the signal. The fire may have originated elsewhere.',
    sources: ['F07', 'F08']
  },
  'fire-notification': {
    observe: 'Follow the panel output to the warning device. For a voice message, identify the amplifier and the area selected to receive it.',
    limit: 'A shared loudspeaker does not establish how emergency messages take priority over routine passenger announcements.',
    sources: ['F02', 'F07']
  },
  'sprinkler-system': {
    observe: 'At a closed wet-pipe sprinkler, locate the heat-responsive element and the deflector. The element releases the seal and the deflector shapes the discharge.',
    limit: 'This local response applies to the closed head shown. A deluge arrangement uses open outlets and a different water-release mechanism.',
    sources: ['F08']
  },
  'fire-pump': {
    observe: 'Trace two paths through the pump. The shaft transmits torque to the impeller while water enters the eye and leaves through the collecting casing.',
    limit: 'The cutaway shows the drive rotating. Demonstrating the required pressure and flow would also require the pump curve and the water network.',
    sources: ['DP04', 'F09']
  },
  'emergency-lighting': {
    observe: 'Find the stored energy for a light on the escape route. Compare a battery in the fitting with a central battery feeding several fittings.',
    limit: 'The location of a luminaire alone tells you neither how long it will operate nor whether the route receives enough light.',
    sources: ['S11-ESCAPE-LIGHTING', 'F10']
  },
  'emergency-intercom': {
    observe: 'Follow a passenger call from the request button to the answering position and back to the local microphone and speaker.',
    limit: 'Call registration, acceptance and two-way audio are separate events. The answering position depends on the railway.',
    sources: ['CM05', 'OC17']
  },
  'station-egress': {
    summary: 'A station escape route connects occupied spaces to a place of safety through a series of passages, changes of level and exits.',
    observe: 'Trace a continuous route from platform to exit. Check where streams of passengers merge and where stairs or gates constrain passage.',
    limit: 'A step-free route for normal travel may have a different role during an emergency. The drawing cannot establish evacuation capacity or lift availability.',
    sources: ['F01', 'F13', 'A01']
  },
  'tunnel-fan': {
    observe: 'Locate the impeller in the casing, then trace the air path through the connected shaft and fittings. The fan adds pressure to overcome resistance.',
    limit: 'Shaft speed alone cannot give the volume flow. The operating point depends on both the fan characteristic and the connected air path.',
    sources: ['F11', 'F13', 'N-JM-FAN']
  },
  'tunnel-shaft': {
    observe: 'Follow the connection from tunnel to surface and identify the openings that would let replacement air enter elsewhere.',
    limit: 'A vertical shaft can serve different flow directions. Its shape alone does not identify it as an intake or exhaust.',
    sources: ['F13', 'F11']
  },
  'tunnel-damper': {
    observe: 'Watch the common link rotate the six parallel blades. Compare the end of blade travel with the later open indication.',
    limit: 'A position contact reports travel at a selected point. It cannot measure airflow or establish the position of every blade on a damaged linkage.',
    sources: ['F12', 'N-ASHRAE-DAMPER']
  },
  'smoke-control': {
    observe: 'Compare the everyday heat-removal path with the highlighted zone in the smoke example. Identify the shaft and branch openings that connect to the tunnel.',
    limit: 'The arrows express an objective. Visibility, temperature and time available for escape require analysis of the particular fire and geometry.',
    sources: ['F13', 'CI01']
  },
  'station-hvac': {
    observe: 'Compare the occupied concourse with an equipment room. Passenger loads change with occupancy while electrical equipment can release heat between trains.',
    limit: 'A comfortable concourse gives no assurance that the equipment room is within its temperature limits.',
    sources: ['CI01', 'F13', 'F14']
  },
  'hvac-air-handler': {
    observe: 'In the draw-through section, follow mixed air through the filters and coils to the downstream fan. Trace condensate separately to the tray below the cooling coil.',
    limit: 'A blow-through unit places the fan upstream of the coil. Water collects only when surfaces are cold enough for moisture to condense.',
    sources: ['N-TRANE-SECTION', 'F14']
  },
  'bas-controller': {
    summary: 'A building automation system (BAS) controller uses sensor readings, setpoints and schedules to control local plant.',
    observe: 'For a room temperature loop, identify the measurement, the target temperature and the controller output that changes heating or cooling.',
    limit: 'An operator may adjust a permitted setpoint while the local controller continues to regulate the equipment. The project assigns those permissions.',
    sources: ['F15', 'CI01']
  },
  'bas-sensor': {
    observe: 'Locate the point being measured. A supply-air temperature sensor samples air leaving the unit while a room sensor samples conditions in the occupied space.',
    limit: 'A valid reading at one location can miss a hot spot elsewhere. Check the measurement location and units before interpreting the value.',
    sources: ['F16', 'CI01']
  },
  'bas-actuator': {
    observe: 'Follow the command through the actuator gears to the output crank and linked blades. Look for the separate return contact at the end of travel.',
    limit: 'A command expressed as a percentage cannot be read as the same percentage of design airflow.',
    sources: ['F15', 'N-ASHRAE-DAMPER']
  },
  'plant-network': {
    observe: 'Trace a measurement from a field input through its controller to the supervisory display. Identify which part of that path carries network messages.',
    limit: 'A sensor wired to a controller may have no network address of its own. A lost display update leaves the local loop state uncertain.',
    sources: ['F15', 'CI01']
  },
  'power-scada': {
    observe: 'Choose a traction-power breaker and distinguish the field position indication, the supervisory request and the returned equipment state.',
    limit: 'The screen cannot interrupt fault current. Protection and switching equipment act at the electrical installation.',
    sources: ['F17']
  },
  'station-scada': {
    summary: 'Station supervisory control and data acquisition (SCADA) presents selected facility information and accepts requests where the project permits them.',
    observe: 'Compare a monitoring-only point with a controllable point. For each, identify who originates the status and who may request a change.',
    limit: 'Showing a fire panel, ventilation controller and power installation together gives the operator no automatic right to command all three.',
    sources: ['F03', 'CI01', 'CI03', 'CI04']
  },
  'occ-workstation': {
    observe: 'At the operations control centre, trace one displayed alarm back to its originating subsystem. Identify how the operator could contact station staff.',
    limit: 'Acknowledging the message records an operator action. It cannot establish that the field condition has cleared.',
    sources: ['F04', 'F17', 'OC17']
  },
  'station-transformer': {
    observe: 'Trace the incoming supply through the two windings to the station distribution board, then pick out an auxiliary load.',
    limit: 'Supplying a station building and converting power for train traction are different duties. Voltage, isolation and winding arrangement depend on the installation.',
    sources: ['F18']
  },
  'auxiliary-switchboard': {
    observe: 'Follow one incoming connection to the common busbars and then through an outgoing protective device to its load circuit.',
    limit: 'Adjacent feeders may have different ratings and backup supplies. A panel layout cannot establish how their protection coordinates.',
    sources: ['F18', 'F19']
  },
  'station-ups': {
    observe: 'Pick a communications load and follow its supply back to the uninterruptible power supply (UPS). Identify the stored-energy path that supports it during an interruption.',
    limit: 'Available runtime depends on the connected load and usable stored energy. A backed-up controller may still lose the plant it monitors.',
    sources: ['F19']
  },
  'telecom-rack': {
    observe: 'Separate the patch connections, powered network equipment and supply distribution in the rack. Follow one cable to the device it serves.',
    limit: 'A shared cabinet demonstrates a physical location. Services in it may use separate networks and power feeds.',
    sources: ['CM04', 'F19', 'F20']
  },
  'fiber-backbone': {
    observe: 'Trace the optical link between active network devices. Distinguish the fibre cable and patch connections from the transceivers at the ends.',
    limit: 'Two fibres in a common cable share one physical route. Counting strands cannot establish path diversity.',
    sources: ['F20', 'CM04']
  },
  'network-switch': {
    observe: 'Identify a local Ethernet connection and the uplink carrying traffic onward. Compare a copper port with a port accepting an optical transceiver.',
    limit: 'An active link only confirms part of the communications path. It cannot establish that the intended service is reachable.',
    sources: ['CM04']
  },
  'platform-intrusion': {
    observe: 'Compare the monitored track area with the end of the stopped train. TransLink describes how longer trains changed the relationship between the two.',
    limit: 'The sensing examples illustrate different systems. Their positions and coverage here cannot be transferred to a SkyTrain station.',
    sources: ['SP02', 'N01', 'N02']
  },
  'platform-lidar': {
    observe: 'Follow several laser samples from the scanner to the surfaces they reach. One return now comes from the object inside the monitored area.',
    limit: 'The few drawn lines stand for samples of the visible scene. An object can obscure surfaces behind it, and a range measurement alone cannot identify a person.',
    sources: ['N02']
  },
  'platform-radar': {
    observe: 'In the Los Angeles evaluation example, follow a path from the transmitter across the track to its paired receiver. Find where the object interrupts that path.',
    limit: 'The line represents one path in the sensing plane. Its interruption does not supply a picture of the object or explain what crossed.',
    sources: ['N01']
  },
  'platform-alarm-video': {
    observe: 'Pause at the local report, then advance to the camera indication. The reported location helps an operator choose a view to examine.',
    limit: 'The light represents the association of a camera with the event. It does not confirm visibility, image quality or what caused the report.',
    sources: ['N02', 'CM09']
  },
  'platform-response': {
    observe: 'Compare the moment the object enters the zone with the later sensor indication and processor report. The object stays in place throughout the report.',
    limit: 'A missing report can reflect unavailable sensing. Which railway function receives a report and what follows depend on the project interface.',
    sources: ['N01', 'N02']
  },
  'platform-screen-door': {
    observe: 'Line up a pair of platform leaves with the corresponding train doorway. In the Elizabeth line section, locate the services above the doors and the extraction duct over the track.',
    limit: 'Full-height and half-height describe the barrier. Height alone cannot establish drive type, stopping tolerance or how the line controls each opening.',
    sources: ['N03', 'N-XR-PES', 'N-XR-DOOR']
  },
  'platform-door-drive': {
    observe: 'With the header open, compare the opposed belt runs with the two leaf directions. Switch to the half-height example and watch the pinions turn in opposite directions.',
    limit: 'The two transmissions illustrate ways to produce travel. The animation omits the detailed belt attachments and gives no motor sizing or opening time.',
    sources: ['N04', 'N05']
  },
  'platform-door-proof': {
    observe: 'Pause on closure while the bolt is still withdrawn. Advance until the bolt engages, then look for the later change in the returned indication.',
    limit: 'Closed position alone cannot establish locking. A single illustrated contact also cannot establish the integrity of the whole door system.',
    sources: ['N05']
  },
  'platform-gap-detector': {
    observe: 'Look between the train side and the fitted barrier. Compare the object in this space with the separate track object beyond the end of the train.',
    limit: 'Interspace detection addresses something caught between train and barrier. The horizontal boarding gap between sills is a separate accessibility issue.',
    sources: ['N06', 'A01']
  },
  'platform-end-gate': {
    observe: 'Watch the latch withdraw before the hinged leaf swings away from its frame. The position target travels in an arc and the contact stays on the post.',
    limit: 'A gate-open report describes the boundary at the platform end. It gives no count of people who may have crossed it.',
    sources: ['N05', 'N07']
  },
  'access-entrance': {
    observe: 'Begin at the street and trace the route through ticketing to the lift. Look for the first place where someone must choose a direction.',
    limit: 'A level station entrance offers only the first connection. A broken link beyond the gates can still prevent access to the train.',
    sources: ['A01', 'A03']
  },
  'access-gate': {
    observe: 'Approach the wide passage, locate the reader and follow the path between the open leaves. Check how a passenger learns that passage is available.',
    limit: 'A wide opening alone cannot establish that the reader is reachable or that the approach leaves enough room to turn.',
    sources: ['A01', 'A03']
  },
  'access-lift': {
    observe: 'Compare the route ending at the unavailable lift with the detour to the second one. Find where the passenger must leave the original approach.',
    limit: 'A second lift helps only when its entrances are reachable and it connects to the required level. Other stations may require a journey via another stop.',
    sources: ['A02', 'A01']
  },
  'access-information': {
    observe: 'Compare the fixed tactile strip with the changing outage message and the audible information point. Identify what each can communicate at the route choice.',
    limit: 'A tactile guide can lead to a lift that has become unavailable. Temporary route changes also need information a passenger can perceive in time.',
    sources: ['A01', 'A03']
  },
  'access-assistance': {
    observe: 'Follow the assistance connection from the help point to the staff position and compare it with the physical route interrupted by the outage.',
    limit: 'A voice connection can help someone find an alternative. It cannot create a missing accessible link or establish when assistance will arrive.',
    sources: ['A02', 'A03']
  },
  'access-boarding': {
    observe: 'Compare the platform edge with the vehicle sill in the two boarding-aid views. The route continues into the train only when the plate bridges the gap.',
    limit: 'A real aid must suit both the horizontal gap and the height difference. The drawing gives no permissible slope, load or deployment procedure.',
    sources: ['A01']
  },
  'station-lift': {
    observe: 'Follow one trip from platform to concourse. Track the cabin floor against each stationary landing sill as the doors close, the car rises and the upper doors open.',
    limit: 'The landing frames remain at their floors while their leaves slide. A closed set of doors alone cannot tell you the location of the car.',
    sources: ['SP01']
  },
  'station-lift-car': {
    observe: 'Track the cabin floor, the car door panels and the car sill during travel. All three rise together while the platform sill stays at its original level.',
    limit: 'At a landing the car and building doors appear to move together. Only one set travels vertically with the cabin.',
    sources: ['SP01']
  },
  'station-lift-landing-doors': {
    observe: 'At the top of the trip, compare the sliding upper landing panels with the closed lower doors that guard the shaft. Find the target associated with the door contact.',
    limit: 'A position target illustrates movement. The animation does not test the lock, the landing zone or the lift safety circuit.',
    sources: ['SP01']
  },
  'station-lift-drive': {
    observe: 'Trace the suspension over the powered sheave. As the car rises, watch the counterweight descend on the other side.',
    limit: 'The travel relationship depends on how the suspension is reeved. A hydraulic lift uses a different lifting principle.',
    sources: ['SP01']
  },
  'jm-axial-fan': {
    observe: 'When the casing opens, identify the four stationary support arms behind the impeller. Follow the rotating hub and blades while the motor housing stays on axis.',
    limit: 'Nine blades illustrate one JM option. The manufacturer lists several blade counts, and the animated air markers cannot give a performance or noise rating.',
    sources: ['N-JM-FAN', 'N-CROSSRAIL-ACOUSTICS']
  },
  'station-lift-reference': {
    observe: 'In the view based on the Metrotown landing photograph, compare the glazed frontage, metal surrounds and adjacent stair. Switch to the section to follow one trip.',
    limit: 'The photograph documents visible finishes at one landing. The separate shaft geometry and travel timing are illustrative.',
    sources: ['N-METRO-LIFT-PHOTO', 'N-METRO-LIFT-COMPLETE']
  },
  'station-lift-adjacent-stair': {
    observe: 'Follow the yellow nosings across the stair treads beside the glazed landing and compare the two approaches to the change of level.',
    limit: 'Visible colour contrast in a photograph cannot establish measured luminance contrast, stair dimensions or access compliance.',
    sources: ['N-METRO-LIFT-PHOTO']
  },
  'station-lift-shaft': {
    observe: 'Use the two landing thresholds as fixed reference levels. The car passes between them while the doors at both floors remain closed.',
    limit: 'The cutaway omits drive and safety equipment. The space above and below the car cannot be used to infer headroom or pit depth.',
    sources: ['N-METRO-LIFT-OPEN', 'SP01']
  },
  'metrotown-lift-car': {
    summary: 'The car carries its own sliding doors between floors. Each landing has a second set of sliding doors that stays at that floor.',
    observe: 'Watch the two rows of panels at the lower threshold. After closure, the inner row rises with the car while the outer row stays at street level.',
    limit: 'The paired movement describes a trip. The public view does not establish the type of door coupling or the sequence of internal lock signals.',
    sources: ['SP01', 'N-METRO-LIFT-OPEN']
  },
  'station-lift-route': {
    observe: 'Follow the passenger marker across the lower sill, through the vertical journey and over the upper sill after the doors open.',
    limit: 'The marker tests the sequence of connections. Its footprint cannot demonstrate wheelchair turning space or passenger capacity.',
    sources: ['N-METRO-LIFT-OPEN', 'A01']
  },
  'ek-eu-damper': {
    observe: 'Identify the rectangular casing, the single rotating blade and the housing on the side. Compare this layout with the linked blades in the separate tunnel example.',
    limit: 'The exterior follows a TROX product reference. A particular installation also depends on the approved mounting and the surrounding construction.',
    sources: ['N-TROX-EKEU-COVER', 'N-TROX-EKEU-FIG', 'N-TROX-EKEU-MAT']
  },
  'ek-eu-casing': {
    observe: 'Use the fixed rectangular edges as reference lines while the blade turns. The manufacturer identifies calcium silicate in the casing, blade and actuator enclosure.',
    limit: 'Material identification alone cannot establish the fire performance of the assembled duct, damper and supporting structure.',
    sources: ['N-TROX-EKEU-MAT', 'N-TROX-EKEU-FIG']
  },
  'ek-eu-blade': {
    observe: 'Look along the duct and compare how much of the opening the broad blade covers when it lies across the passage and when it turns along it.',
    limit: 'The clear area changes with angle. Actual flow also depends on pressure and the resistance of the rest of the air path.',
    sources: ['N-TROX-EKEU-FIG', 'N-ASHRAE-DAMPER']
  },
  'ek-eu-cover': {
    observe: 'Locate the side enclosure relative to the blade axis. The blade turns inside the air passage while the actuator enclosure remains stationary.',
    limit: 'The cover conceals the actuator. Its appearance cannot tell you the supply voltage, command interface or position on loss of power.',
    sources: ['N-TROX-EKEU-COVER', 'N-TROX-EKEU-MAT']
  },
  'ek-eu-air-path': {
    observe: 'In the generic duct section, compare the blue through-flow markers with the blade position. The markers disappear when the main passage closes.',
    limit: 'A closed damper can still leak under a pressure difference. A leakage value needs a stated test condition and cannot be obtained from the animation.',
    sources: ['N-ASHRAE-DAMPER']
  }
};
