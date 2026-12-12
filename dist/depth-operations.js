// Operations and communications. Each case changes one condition in the teaching example.
export const studies = {
  'scada-rtu': [
    'Local instrument', 'RTU point mapping', 'Supervisory record',
    'The remote terminal unit associates a channel with an equipment identity and a point type. This lets the master station distinguish two similar measurements from different feeders.',
    'Two feeder currents arrive under exchanged names. Could both numbers look reasonable?',
    'Yes. A mapping error can preserve the magnitudes while assigning each load to the wrong feeder. A range check alone could miss the exchange.',
    'Compare the channel schedule with commissioning records that identify both the field source and the displayed point.',
    'CM01', 'Where is the identity of a serial input defined?',
    'Find the serial input and output schedule requirements in the NSW standard and trace one address from device to master station.', 1
  ],
  'scada-input-module': [
    'End contacts', 'Digital input pair', 'Position indication',
    'Two contacts can encode more than two conditions. In a double-point example the input pair distinguishes each end position from conflicting or incomplete evidence.',
    'Both end contacts report inactive during travel. Is the device exactly halfway?',
    'Its position is indeterminate. The same pattern could occur at several points in the stroke or persist after an input fault.',
    'A timed contact trace alongside an independent travel observation helps distinguish a normal transition from persistent uncertainty.',
    'CM01', 'How does a double-point input distinguish conflict from uncertainty?',
    'Compare the four combinations in the digital input discussion with what a single end contact can tell you.', 0
  ],
  'scada-output-module': [
    'Control request', 'Output relay pulse', 'Local equipment response',
    'A non-latching output passes a brief electrical request to a local circuit. A separate feedback path carries evidence of the resulting state after the pulse ends.',
    'The output returns to rest before the damper finishes moving. Has the damper reversed?',
    'The pulse ending tells us about the output circuit. A local controller may continue the accepted movement until it reaches its own stopping condition.',
    'Compare output duration, local acceptance and the time of the independent end-position report.',
    'CM01', 'Which evidence belongs to the command path?',
    'Compare the digital output requirements in the NSW example with the distinct commissioning checks for digital inputs.', 1
  ],
  'scada-gateway': [
    'Field event', 'Protocol translation', 'Master station event',
    'Two interfaces can attach time at different stages. When a gateway translates messages, the receiver needs to know whether a timestamp describes the original event or its later acquisition.',
    'Two devices change together, but one receives a timestamp only at the RTU. Can their event times differ?',
    'Yes. Transport and acquisition delay can shift the later timestamp even with aligned clocks. The apparent sequence can differ from the physical sequence.',
    'The interface definition and a paired event capture identify where each time originates.',
    'CM01', 'Which device assigns time in each serial protocol example?',
    'Compare the DNP3 and Modbus passages with the location of the gateway in the model.', 1
  ],
  'scada-head-end': [
    'Acquired values', 'Supervisory application', 'Display and archive',
    'The central application can deliver live values to a screen and send samples to a historical archive. Those consumers have different timing and storage requirements.',
    'The live current changes during a train departure but the trend has a gap. Was the feeder idle?',
    'A gap records missing history. The live path can work during a storage interruption, and the missing interval cannot be reconstructed from its endpoints alone.',
    'Compare archived sample times and recording health with an independently retained report of the departure.',
    'F17', 'Which functions require retained information?',
    'Find the monitoring, archiving and evaluation functions under Sitras RSC and assign each to the screen or history example.', 2
  ],
  'scada-information-quality': [
    'Instrument channel', 'Freshness assessment', 'Qualified indication',
    'A value and its quality answer different questions. Several readings may share one communications channel, so a common interruption can invalidate an entire group together.',
    'Five unrelated values stop updating at the same instant. Did five instruments fail?',
    'One lost channel could explain all five stale readings. Their last values may remain plausible even as the underlying equipment changes.',
    'Compare the point-to-channel assignments, update history and quality flags with a channel that continued reporting.',
    'CM01', 'How far does a failed serial channel affect the master display?',
    'Locate the rule for virtual indications after a serial communications failure and identify which points share that dependency.', 0
  ],
  'help-point-electronics': [
    'Call button', 'Intercom electronics', 'Two-way conversation',
    'A button selects a call destination. The microphone and loudspeaker then serve opposite directions of a conversation, so the caller and recipient can experience different faults.',
    'A passenger hears the operator clearly, but the operator hears silence. Which direction needs evidence?',
    'Speech reached the passenger. The microphone, encoding and onward audio path from the help point remain possible causes of the missing return speech.',
    'A two-ended audio assessment records what each participant heard separately from the call connection result.',
    'CM05', 'Which settings concern the conversation after a call connects?',
    'Compare the intercom manual’s audio settings with its separate direct access key and ring list functions.', 2
  ],
  'voice-call-server': [
    'Called identity', 'Call routing service', 'Selected answering point',
    'A voice service associates an endpoint with an identity and routes calls according to the destination selected. A single intercom can be reachable while one programmed destination is incorrect.',
    'Calls to a help point arrive, yet its button calls the wrong desk. How can both be true?',
    'Incoming registration and the outgoing button assignment are distinct. The help point can receive calls under its own identity while requesting a different destination.',
    'A call record showing the originating identity, requested number and actual answering endpoint distinguishes these two functions.',
    'CM05', 'Which part of the call relationship does the intercom itself define?',
    'Compare account identity with the direct access key example and mark which routing decisions would still need server documentation.', 1
  ],
  'operational-cab-radio': [
    'Cab speech', 'Railway radio service', 'Control desk audio',
    'A radio conversation joins a mobile terminal to a receiving party through railway communications infrastructure. A voice exchange and a train protection message have different recipients and purposes.',
    'The controller hears a clear voice report. Does that demonstrate that the train received a new movement authority?',
    'The conversation demonstrates a working voice path for that exchange. Evidence of a movement authority would have to come from the relevant train control system.',
    'Compare the time and endpoints of the voice record with the separate signalling record for the train.',
    'CM06', 'Who uses the railway voice service?',
    'Identify the participants described in Network Rail’s GSM-R overview and distinguish their voice exchange from the train control example.', 2
  ],
  'pis-controller': [
    'Journey information', 'Message selection', 'Passenger displays and audio',
    'A passenger information controller can distribute one selected stop to visual and spoken channels. This keeps outputs consistent but also gives them a common dependency.',
    'The screen and announcement agree on the wrong next stop. Where might the error originate?',
    'An incorrect journey selection or stale stop index could drive both outputs. Agreement confirms consistency between channels while leaving the underlying route information in question.',
    'Compare the selected journey, stop sequence and actual location with the messages captured on both channels.',
    'T10', 'Which layer supplies data to both visual and audio systems?',
    'Trace the two branches from PIMS in the AMiT architecture diagram and compare them with the common stop selection here.', 0
  ],
  'pa-controller': [
    'Announcement request', 'Zone and priority selection', 'Routed programme audio',
    'A public address controller can assign different messages to different zones. Where requests overlap, a priority rule determines which programme reaches a particular output.',
    'A second announcement takes precedence on one platform. Must the original message stop throughout the station?',
    'Only overlapping destinations need a choice in this example. Other zones can continue the first programme if their audio paths and control rules permit it.',
    'A time-aligned record of requests, selected zones and observed audio identifies where the programmes diverged.',
    'CM08', 'What carries programme audio between distributed devices?',
    'Find the OMNEO network description in the PRAESENSA overview and separate audio transport from the example’s local priority rule.', 1
  ],
  'pa-amplifier': [
    'Routed audio signal', 'Power amplification', 'Loudspeaker circuit',
    'An amplifier supplies electrical power to the connected loudspeaker load. In a shared-power design, the available output depends on the demands of the other channels as well as the individual channel rating.',
    'Two channels each need 60 units from a shared pool of 100. Can both demands be met together?',
    'They require 120 units, leaving a shortfall of 20. Either channel alone fits the pool, so a single-channel observation could miss the limitation.',
    'A simultaneous-load assessment and measured intelligibility in each zone answer different performance questions.',
    'CM08', 'How does shared output power differ from a dedicated allocation?',
    'Locate the discussion of power distribution across amplifier channels and relate it to the illustrative shared pool.', 1
  ],
  'camera-imager': [
    'Light from scene', 'Lens and image sensor', 'Sampled image',
    'A lens spreads the scene across a finite sensor. If the view widens while pixel count stays fixed, any one object usually occupies fewer pixels.',
    'Two cameras have equal resolution. One shows twice the width of the same platform face. How does a sign compare?',
    'Near the centre of a flat, front-facing scene the sign spans roughly half as many pixels across in the wider view. The whole image can look sharp while small lettering becomes unreadable.',
    'Images of the same fixed target under expected lighting are stronger evidence than pixel count alone.',
    'CM09', 'Which specifications describe scene coverage and which describe sampling?',
    'Open the P1378-LE datasheet from the support page and compare the lens field of view with the listed image resolution.', 1
  ],
  'cctv-recording': [
    'Encoded camera streams', 'Recorder storage', 'Retrievable interval',
    'The recorder writes incoming streams to finite storage. Under continuous recording, the total average data rate determines how quickly the available space fills.',
    'Two identical streams fill an empty allocation in eight days. What if four such streams share it?',
    'At twice the combined rate the same allocation holds about four days, assuming identical average rates and overhead. A live picture gives no measure of that interval.',
    'Compare actual stream rates with the oldest playable time for each camera and any gaps between clips.',
    'CM10', 'What limits camera count and what limits available history?',
    'Compare the recorder manual’s network share limit and hard disk description with its separate playback functions.', 1
  ],
  'access-door-interface': [
    'Reader transaction', 'Lock command', 'Door position report',
    'A controller can issue a lock command following an access decision. A separate monitor reports the door leaf position, which depends on subsequent physical movement.',
    'A valid transaction is followed by a release command and a continuous closed report. Did anyone pass?',
    'The person might never have opened the door, or the position report might have failed to follow movement. Neither the transaction nor the command proves passage.',
    'An authorised inspection record comparing observed leaf motion and monitor transitions helps interpret the event history.',
    'CM11', 'Why are reader, relay and monitor interfaces listed separately?',
    'Compare the A1210 connector descriptions and identify which interface can supply independent position evidence.', 2
  ],
  'control-responsibilities': [
    'Equipment condition', 'Assigned local function', 'Supervisory information',
    'A system can receive a summary alarm without owning the control logic behind it. Allocating these duties expressly avoids granting a display a role that belongs to another controller.',
    'A building management screen gains an alarm from a separate ventilation system. Has control moved to that screen?',
    'Adding an alarm changes what staff can observe. A transfer of control would need an explicitly assigned command function and corresponding evidence at the receiving system.',
    'Compare the approved responsibility schedule with the directions of the signals in the interface record.',
    'CI01', 'Which duties does the Crossrail example assign to building management?',
    'Find the exclusions for life-safety equipment and compare them with the selected alarms relayed to other workplaces.', 2
  ],
  'tvcs-controller': [
    'Assigned ventilation demand', 'Tunnel ventilation control', 'Plant response reports',
    'A tunnel ventilation function coordinates several items of plant under an engineered strategy. Its interface with train control can exchange information without transferring ownership of the fans.',
    'A project diagram adds an interface to train control. Can you conclude that train control now selects fan operation?',
    'The line alone leaves both direction and permitted actions open. It could carry equipment status, a request or other defined data.',
    'The interface schedule and approved integration evidence must identify the initiator and recipient of each exchange.',
    'CI04', 'Which equipment did the Melbourne design team group with tunnel ventilation?',
    'Compare the TVCS and BMS interim design lists and locate the separate entry for the train control interface.', 0
  ],
  'station-smoke-controller': [
    'Assigned smoke control demand', 'Station control logic', 'Verified plant response',
    'Station smoke control involves the response of a defined space and its air paths. A control installation may report mechanical positions separately from the measured effect in that space.',
    'A report confirms fan rotation but contains no information about the served stair. What is missing?',
    'Rotation describes the machine. Demonstrating the intended condition in the stair requires evidence about the relevant air path and its measured performance under the design case.',
    'A project acceptance report links the equipment responses and measured space conditions to the same defined test case.',
    'CI01', 'Where does the station example draw the boundary around stair pressurisation?',
    'Find the station smoke extract and stair pressurisation references and compare their allocation with comfort ventilation.', 2
  ],
  'local-plant-controller': [
    'Plant request', 'Local condition checks', 'Equipment feedback',
    'A controller evaluates a request against local conditions before passing a demand to the motor controls. The receiving interface can acknowledge a message before that decision has finished.',
    'The request is logged, an enabling condition remains absent and no motor response follows. Has the motor failed?',
    'The control logic may have withheld the demand. A motor fault cannot be inferred until the record distinguishes the incoming request from the downstream output.',
    'A sequence record showing the enabling condition, controller output and actual feedback can locate the first divergence.',
    'CI05', 'Which module makes the local decision in the Crossrail example?',
    'Trace the process control module between the incoming signals and the motor control functions in the installation description.', 1
  ],
  'interface-contract': [
    'Published point', 'Agreed meaning and units', 'Receiving application',
    'An interface agreement connects a value to its equipment, units, time basis and interpretation. Matching message formats alone can leave a large engineering error.',
    'A sender reports 0.75 as a fraction, while the receiver labels that number as a percentage. How large is the discrepancy?',
    'The intended indication is 75%. The display shows 0.75%, a hundredth of the intended value, even though the number arrived intact.',
    'An end-to-end record pairing known input values with displayed engineering units exposes scaling discrepancies.',
    'CM01', 'How does commissioning test the meaning of an analogue value?',
    'Compare the NSW analogue input example with the expected master station reading and identify the scale conversion.', 1
  ],
  'network-management': [
    'Switch observation', 'Management report', 'Network health view',
    'A management system can poll a device for a current value or receive a notification when an event occurs. Each method reveals different parts of a short interruption.',
    'A link drops briefly and recovers between two healthy polls. Can the event still appear in the history?',
    'A delivered event notification or retained device log could reveal it. Two healthy samples alone cannot account for the interval between them.',
    'Compare the polling times, notification history and device event times before assigning an outage duration.',
    'CI11', 'Which management operations does this WeOS version support?',
    'Find the SNMP entry and distinguish reading values and receiving traps from changing the device configuration.', 1
  ],
  'drainage-controller': [
    'Sump level measurement', 'Pump control decision', 'Water level trend',
    'The controller responds to level, but the sump reflects a balance between inflow and discharge. A running pump can slow a rise without reversing it.',
    'A sump receives 12 litres per second while 9 litres per second leave. What happens over one minute?',
    'The volume increases by 180 litres if both rates stay steady. Converting that volume to a level rise requires the sump geometry.',
    'Compare level history, pump status and measured discharge over the same interval with the estimated incoming flow.',
    'CI06', 'Why might a pump equipment test leave a station interface unexamined?',
    'Find the station and tunnel drainage demonstration in the Crossrail integration scenarios and identify the wider system boundary.', 0
  ],
  'operations-centre': [
    'Passenger report', 'Control room coordination', 'Shared service update',
    'A communications operator can associate a report with a station and service while traffic staff compare it with the railway picture. The shared display helps the roles refer to the same event.',
    'Two calls name the same station but describe opposite directions. Should the count become one incident?',
    'A station name alone is insufficient to merge them. Direction, time, train identity and the nature of the reports can reveal two distinct events or one shared cause.',
    'Compare the original call times and locations with the event references used by both desks.',
    'OC17', 'How do communications staff connect passengers with other control room roles?',
    'Follow the interview from a station or train intercom call to the staff who coordinate announcements and railway information.', 0
  ],
  'operations-traffic-supervision': [
    'Reported train times', 'Service comparison', 'Headway and delay',
    'Delay compares one train with its timetable. Headway compares successive trains at the same location, so a late service can still be evenly spaced.',
    'Trains scheduled at minutes 0, 5 and 10 arrive at minutes 3, 8 and 13. Has spacing changed?',
    'All three trains are three minutes late, yet both intervals remain five minutes. The same reports support two different performance measures.',
    'Compare records at the same timing point and distinguish arrival events from departures or estimated times.',
    'O01', 'Where does observed running become a prediction?',
    'Compare the Controlguide descriptions of timetable deviations and train forecasts and identify the additional inputs to a forecast.', 1
  ],
  'operations-signalling-workstation': [
    'Service plan', 'Route request', 'Interlocking response',
    'A supervisory application can derive a desired route from a train identity and destination. The interlocking evaluates the request against the railway conditions assigned to it.',
    'A timetable change produces a new route request while the previous movement still occupies the area. What can the desk establish?',
    'The desk can show that a different route was requested. Whether the route can be established depends on the interlocking response and the applicable conditions.',
    'Compare the request record with the separate returned route state and the time of its observation.',
    'O01', 'Which part of automatic route setting comes from the timetable?',
    'Find the distinction between destination-based and timetable-based selection and identify the system receiving the resulting request.', 1
  ],
  'operations-power-control': [
    'Feeder measurements', 'Power supervision', 'Load trend',
    'A power application can aggregate current reports across a supply area. Each point must refer to a defined feeder, direction and sampling time before comparisons are meaningful.',
    'Two feeders each show a peak of 600 amperes at different times. Did the combined load reach 1,200 amperes?',
    'The separate maxima establish no simultaneous total. A combined peak requires time-aligned readings with consistent direction conventions at the same electrical boundary.',
    'Compare original samples, measurement polarity and timestamps with the aggregated display.',
    'F17', 'How do network supervision and station control differ?',
    'Compare the archiving and evaluation functions of Sitras RSC with the local control and protection functions of Sitras SCS.', 2
  ],
  'operations-station-supervision': [
    'Local facility alarm', 'Station supervision', 'Operations desk indication',
    'A central display may receive a high-level alarm representing several local conditions. This reduces display detail while preserving a route to the responsible local system.',
    'Three local faults occur under one summary alarm. How many distinct changes might the central operator see?',
    'A summary that remains active while any constituent is active may show only its first transition. Later faults can remain distinct in local records.',
    'The alarm grouping definition and timestamped local history reveal what the summary omitted.',
    'CI01', 'Which alarms travel beyond the station building management system?',
    'Find the selected high-level alarms in the Crossrail narrative and compare their named destinations with the supervisory desk.', 1
  ],
  'operations-radio-dispatch': [
    'Dispatcher selection', 'Operational voice service', 'Field conversation',
    'A dispatcher terminal presents communication choices separately from the infrastructure carrying the call. A familiar handset can therefore serve more than one underlying service.',
    'A replacement desk provides the same call labels. Does this demonstrate equivalent communication with the field?',
    'The labels demonstrate presentation. Equivalent service also depends on the destination mapping, connections and audible speech in both directions at the intended endpoints.',
    'An authorised acceptance record should identify the actual endpoints and assess speech in each direction.',
    'O14', 'What changes when the bearer beneath a dispatcher platform changes?',
    'Compare the supplier’s fixed terminal and newer communications manager descriptions and identify the continuing dispatcher function.', 0
  ],
  'operations-event-recording': [
    'Voice and event sources', 'Time-indexed capture', 'Reviewable sequence',
    'A recorder stores a communication with descriptive information such as its channel and time. Comparing it with a separate event log also requires a common time reference.',
    'A call appears two seconds before a logged event, but the recorder clock was five seconds slow. Which came first?',
    'With the event clock as reference, the corrected call time falls three seconds after the event. The displayed order reverses under that offset.',
    'Clock offset evidence for the period and the definition of each timestamp are essential to a defensible reconstruction.',
    'O14', 'What does recording add to the live dispatcher service?',
    'Compare the supplier’s discussion of voice capture and structured access with the information needed to locate this example call.', 1
  ],
  'operations-equipment-room': [
    'Room services', 'Computing and communications', 'Control room applications',
    'Equipment space has electrical and thermal limits as well as a floor plan. Most electrical energy consumed by computing equipment ends up as heat that the room must remove.',
    'A new server draws an extra 500 watts continuously. What changes even if there is an empty rack slot?',
    'If its heat remains in the room, the steady cooling demand rises by roughly 500 watts. The spare slot establishes physical space only.',
    'Compare recorded equipment loading and inlet temperatures with the room’s electrical and cooling allowances.',
    'OC08', 'Which computing load moves when a workplace uses a remote computer?',
    'Find the computer and console modules in the extender example and identify which electrical loads move to the equipment room and which stay at the desk.', 1
  ],
  'occ-console': [
    'Operator task', 'Reach and sightline', 'Visible task feedback',
    'A console groups frequently used controls near the information needed to interpret their effect. The correct viewing position depends on the user and the sequence of work.',
    'A side monitor is moved behind the voice terminal to free desk space. What might a seated user lose?',
    'The terminal may obscure the lower part of the picture from one eye height. A status line can disappear even when the overall screen remains visible from above.',
    'Seated task trials across the intended range of users can reveal obscured feedback and repeated reaching.',
    'OC02', 'Why should equipment grouping follow task analysis?',
    'Compare the HSE guidance on display grouping and control relationships with the position of the handset and monitor.', 1
  ],
  'occ-client-computer': [
    'Application data', 'Client rendering', 'Local display picture',
    'A client computer can draw part of its interface from local memory while requesting fresh records from a service elsewhere. The two functions can respond independently.',
    'A user scrolls a train list smoothly, but all arrival times stay unchanged during a service change. What is still working?',
    'The client can redraw the list and process the scroll input. The unchanged times could reflect a stale data feed, so the local response establishes little about current arrivals.',
    'Compare the newest record available at the server with its receipt and presentation on the affected client.',
    'OC16', 'Which equipment provides information to the operator displays?',
    'Find the separate display, application and database entries for train supervision in the OCC equipment list.', 1
  ],
  'occ-kvm-interface': [
    'Desk input devices', 'KVM extension link', 'Remote computer',
    'A keyboard, video and mouse extender links workplace peripherals to a remote computer. Input travels towards the computer while the display signal travels back towards the desk.',
    'A clock generated by the remote computer continues to advance while keystrokes produce no response. What has the clock demonstrated?',
    'A changing picture reaches the display. The keyboard, input transport and application response still require separate evidence because the clock travels in the opposite direction.',
    'A two-direction acceptance record distinguishes a changing remote image from an input recognised by the remote application.',
    'OC08', 'Where do the physical peripherals connect in the extender example?',
    'Locate the computer and console modules in the G&D explanation and trace the keyboard and picture in opposite directions.', 0
  ],
  'occ-display-controller': [
    'Selected picture sources', 'Wall layout composition', 'Assigned display regions',
    'A wall controller can capture several pictures and allocate each to a region of a larger display. A layout change can alter visibility while leaving the source application untouched.',
    'A train diagram disappears from the wall after a layout change but remains live at the desk. Has train tracking stopped?',
    'The live desk view is evidence that at least one tracking path continues. The wall may now be presenting a different source or assigning the diagram to another region.',
    'Compare the source identity and wall layout record with the workstation picture at the same time.',
    'OC18', 'How does a source reach a video wall in the utility example?',
    'Follow the transmitters, receivers and capture cards in the Aetria description and locate the corresponding presentation stages in the railway model.', 1
  ],
  'occ-cable-route': [
    'Workplace endpoints', 'Physical cable path', 'Equipment room interfaces',
    'A desk-to-computer connection has an end-to-end route through supports, room entries and terminations. Two logical links can depend on the same physical section along that route.',
    'Two desks use different computing hosts, yet both cable routes pass through one entry. What does the second host protect against?',
    'It separates the hosts as equipment. Loss of the common entry could still interrupt both workplace connections, so host separation alone gives no route diversity.',
    'An as-built route survey can identify common sections that an endpoint inventory omits.',
    'OC08', 'What physical connection joins the two halves of a remote workplace?',
    'Identify the extender endpoints and transmission media, then mark which intervening building routes still require site drawings.', 1
  ],
  'occ-equipment-cabinet': [
    'Installed devices', 'Cabinet arrangement', 'Service access',
    'A cabinet organises equipment fronts, rear connections and cable supports. A space large enough for a unit can still leave inadequate room for its installed connectors and maintenance access.',
    'A proposed computer has the same front dimensions as the old one but a deeper enclosure. What remains uncertain?',
    'The replacement may occupy the same vertical space yet crowd rear connectors or restrict access. The finished installation envelope includes the connected cables.',
    'Compare the equipment outline and connector clearances with the usable cabinet depth and documented service space.',
    'OC08', 'Which external connections remain at the computer end of a remote desk?',
    'Identify the interfaces on the computer module and account for them behind the cabinet face in this example.', 0
  ],
  'occ-task-display': [
    'Application picture', 'Monitor presentation', 'Readable task detail',
    'A task display must preserve the distinctions an operator needs to read. Scaling a picture changes the size of individual symbols even when the application supplies the same data.',
    'A full-screen diagram is reduced to half its original width and height on the same display. What happens to its labels?',
    'With uniform scaling, each letter is roughly half as tall and occupies about one quarter of its previous area. A small quality symbol may become difficult to distinguish.',
    'A representative user reading actual labels from the intended seat provides evidence beyond the screen resolution.',
    'OC02', 'Which display characteristics help an operator interpret feedback?',
    'Compare the HSE discussion of coding and display devices with the smallest status marks in the scaled picture.', 1
  ],
  'occ-workstation-input': [
    'Pointer selection', 'Application focus', 'Selection feedback',
    'A pointing device reports movement and button activity. The active application decides which object receives the selection and how to show that choice.',
    'Two windows show similar asset names. One changes colour when selected. What does the change confirm?',
    'It can confirm the selection within that window. It leaves open whether the intended asset was selected or whether a subsequent request reached any equipment.',
    'A usability trial can compare the intended asset identifier, visible focus and application selection record.',
    'OC02', 'How can a display make the target of an action clear?',
    'Find the guidance linking a control to its associated display and apply it to the two-window example.', 1
  ],
  'occ-shared-display': [
    'Local task pictures', 'Overview selection', 'Shared operating picture',
    'The wall gives several desks a common reference while individual monitors retain working detail. A single overview can combine sources that update at different rates.',
    'One region updates every second and another every minute. Is the wall a single snapshot?',
    'No. The pictures can share a display while representing different observation times. A change in one region may precede the next update of the other.',
    'Compare source timestamps and refresh behaviour for each region before relating two apparent events.',
    'OC18', 'Which parts of a wall view can also appear at a workstation?',
    'Compare the utility example’s wall controllers and operator workstations and trace one source to both destinations.', 2
  ],
  'occ-workplace-environment': [
    'Room lighting', 'Screen reflection', 'Perceived contrast',
    'Light reflected by a display adds brightness to dark areas and can mask faint details. The reflection depends on viewing angle as well as the light level in the room.',
    'A status label is readable standing up but fades when the operator sits down. Could the display data be unchanged?',
    'Yes. A reflection can move into the seated line of sight and reduce perceived contrast without changing a single pixel in the source picture.',
    'Observations from representative seated positions under day and night lighting help distinguish reflections from picture faults.',
    'OC02', 'What room lighting problems can interfere with screen reading?',
    'Find the discussion of veiling reflections and adjustable lighting and compare it with the luminaire positions above the desks.', 1
  ],
  'occ-application-service': [
    'Reported train events', 'Application processing', 'Service information',
    'A supervision application can combine a train identity, a location report and timetable data. Its database and user interface can be separate services with different availability.',
    'Positions still update but every schedule comparison is blank. Which part of the service could still be healthy?',
    'The location feed and presentation path are producing current information. Schedule retrieval or the association between train identity and timetable may be missing.',
    'A sample record traced through the location feed, timetable match and displayed result distinguishes the affected function.',
    'OC16', 'How does the equipment list distinguish train supervision computing from display hardware?',
    'Find the ATS application and database entries and compare them with the separate passenger information and network management entries.', 1
  ],
  'occ-alternate-service': [
    'Primary service state', 'Standby readiness', 'Continuing application',
    'A standby host needs an appropriate application, current configuration and enough recent state to continue the intended service. Availability of a second machine proves only part of that chain.',
    'A standby starts successfully with a snapshot taken ten minutes earlier. Which information could still be missing?',
    'Changes after the snapshot may be absent until fresh reports or retained events reconcile the gap. A responsive interface could therefore show an earlier operating picture.',
    'Compare the last common event, the first fresh report and the records of any intervening changes.',
    'R01', 'Why might redundant equipment still share a single interruption?',
    'Find the discussion of shared dependencies in the NIST guide and trace one support service needed by both hosts.', 1
  ],
  'occ-supervisory-network': [
    'Field data messages', 'Ethernet switching', 'Application receipt',
    'An Ethernet switch forwards data between connected interfaces. A link can have capacity in both directions while several incoming flows compete for the same outgoing port.',
    'Two continuous streams each offer 600 megabits per second to one gigabit-per-second output. Can all the traffic pass indefinitely?',
    'Together they offer 1,200 megabits per second against a nominal 1,000. A buffer may absorb a burst, but a sustained excess must eventually be limited or lost.',
    'Compare simultaneous traffic rates, output queue observations and application arrival times over the same period.',
    'CM04', 'Does the listed port count determine the capacity of one outgoing link?',
    'Compare the Lynx 5512 port types and individual rates with the two-to-one example.', 1
  ],
  'occ-field-gateway': [
    'Site device signals', 'Gateway point mapping', 'Named supervisory values',
    'A gateway can combine a discrete contact, an analogue value and a message from another device. The receiving application needs a distinct identity, type and interpretation for each.',
    'A cabinet temperature is displayed under the neighbouring site’s name. Would a successful message exchange reveal the error?',
    'The transmission can succeed with a valid number and an incorrect label. A comparison tied to the physical source is needed to reveal the swapped association.',
    'Commissioning evidence should pair the original instrument identity and measured quantity with the destination label and units.',
    'OC14', 'Which types of source information can a telecom RTU combine?',
    'Compare the contact, analogue and protocol examples in the remote site overview with the gateway inputs here.', 1
  ],
  'occ-uninterruptible-power': [
    'Available stored energy', 'Conversion and protected load', 'Time on backup',
    'Backup duration depends on usable energy and demand. Where the protected service spans several devices, its continuity also depends on the shortest-lived essential part of the path.',
    'A simplified supply delivers 4 kilowatt-hours of usable output energy. How long could a constant 2-kilowatt load run?',
    'The idealised duration is two hours. Actual equipment performance also depends on load variation, battery condition and conversion limits.',
    'Compare the protected circuit list and measured battery performance with the design duty for each essential load.',
    'F-NSW-UPS', 'Does the NSW metro example apply one backup duration to every service?',
    'Compare the equipment categories in Table 5 with the loads in the example and keep the project requirements distinct from the calculation.', 0
  ],
  'occ-supervisory-request': [
    'Operator request', 'Receiving service decision', 'Returned status',
    'An application can record that a request reached a service before the service evaluates it. The meaning of a response depends on whether it reports receipt, acceptance or a measured outcome.',
    'A desk receives a receipt message and later a rejection for the same request. Do the messages conflict?',
    'No. Delivery can succeed even when the receiving service declines the requested change. The rejection explains the decision, while the equipment state requires a separate observation.',
    'Matching request identifiers and response definitions distinguish the two stages from unrelated messages.',
    'OC14', 'Which functions extend beyond reporting a remote condition?',
    'Compare the monitoring and remote control capabilities in the telecom site example and identify which response meanings a project would need to define.', 1
  ],
  'occ-field-indication': [
    'Site instruments', 'Point processing', 'Displayed condition',
    'A status can be calculated from measurements or taken from a discrete contact. The two methods can produce similar labels while depending on different evidence.',
    'A cabinet temperature still reads 28 degrees but its high-temperature icon changes. Could both reports be valid?',
    'The icon could come from a separate thermostat or a different measurement location. Its source and switching rule determine whether the indications are inconsistent.',
    'Compare the point definitions, physical sensor locations and times before treating the reports as equivalent.',
    'OC14', 'What information can enter a remote terminal through different interfaces?',
    'Locate the dry contact and analogue examples and decide which could supply a state and which could represent a continuous reading.', 0
  ],
  'occ-information-quality': [
    'Last field sample', 'Age and validity', 'Operator presentation',
    'A display may refresh its graphics many times after receiving the last measurement. Distinguishing the time of acquisition from the time of rendering keeps an old value from appearing current.',
    'A measurement is taken two minutes past the hour and displayed at five past. How old is the evidence?',
    'With aligned clocks the sample is three minutes old. Whether that age is acceptable depends on the reporting interval and the purpose of the point.',
    'The age limit, last acquisition time and channel status identify the basis for a stale-data warning.',
    'CM01', 'Where can time be attached to a field observation?',
    'Compare the NSW protocol-specific timestamp rules with the three-minute example and identify the time that matters for sample age.', 2
  ],
  'occ-record-timeline': [
    'Source event times', 'Message arrival order', 'Reconstructed timeline',
    'An event record can preserve both the source time and the time a collector received it. Sorting by either one answers a different question when delivery delays vary.',
    'Event A happens at second 2 and arrives at second 9. Event B happens at second 5 and arrives at second 6. Which appears first?',
    'An arrival-sorted list shows B first. With trusted, aligned source clocks the physical sequence starts with A, three seconds before B.',
    'A review needs the recorded time basis, clock uncertainty and any known gaps for both sources.',
    'OC16', 'What equipment supports comparisons between independently recorded times?',
    'Find the time synchronisation equipment and recording systems in the California OCC list and consider which clocks contributed to this timeline.', 1
  ],
  'occ-alarm-queue': [
    'Condition changes', 'Alarm prioritisation', 'Operator attention',
    'A single loss of communication can generate separate reports for each affected item. Queue order and grouping influence how readily the operator recognises the common dependency.',
    'Twenty equipment alarms arrive together after one channel interruption. How many independent equipment faults have been established?',
    'The count establishes twenty alarm reports. A common interruption could account for them all, and the underlying equipment states may still be unknown.',
    'Compare the first event, shared channel identity and repeat rate before counting independent causes.',
    'OC03', 'How should priority relate to the consequences of a condition?',
    'Read the HSE discussion of prioritisation and repeating alarms and apply its reasoning to the example queue without importing process-industry targets.', 0
  ],
  'occ-cctv-assessment': [
    'Reported place and time', 'Selected camera picture', 'Supported observation',
    'A video image answers a question only for its field of view and capture time. Integrating it with a station display makes comparison convenient while leaving both sources of uncertainty intact.',
    'The selected picture shows an empty concourse now. Does that contradict a crowd report from five minutes ago?',
    'Both observations could be accurate if the crowd moved or the views covered different areas. The image alone cannot describe the earlier interval.',
    'Compare camera identity, scene coverage and capture time with the location and time in the original report.',
    'O02', 'What can a combined station management interface bring together?',
    'Find the CCTV and passenger information functions under Digital Station Manager and identify the context each contributes to this example.', 1
  ],
  'occ-passenger-communications': [
    'Confirmed service change', 'Message and destination choice', 'Passenger information',
    'One service change can generate a spoken announcement and a persistent text update. Their lifetimes differ, so a correction must be associated with the right destination and message version.',
    'The spoken correction is current but the screen still shows the previous destination. What might a late arrival learn?',
    'A passenger who missed the announcement may see only the superseded text. The spoken update and the persistent display need separate evidence of delivery.',
    'Compare the content revision and destination list with a timed observation of each passenger channel.',
    'OC17', 'How does a communications operator obtain context for an announcement?',
    'Follow the TransLink interview from an operational event to a passenger announcement and compare the speaker’s role with the text channel in this example.', 2
  ],
  'occ-access-supervision': [
    'Access event', 'Door state correlation', 'Exception for review',
    'An access decision relates to a transaction, whereas a door monitor reports physical position. Correlating them requires the same door identity and a time window suited to the observed movement.',
    'The door monitor reports an opening just before a grant appears in the central log. Which happened first?',
    'The order of receipt alone leaves that unresolved. Separate reporting delays or clock offsets can reverse an apparent sequence, even for one entrance.',
    'Compare source times and the mapping of reader, relay and position input to the same doorway.',
    'CM11', 'Which interfaces produce independent evidence about one doorway?',
    'Identify the A1210 reader, relay and door monitoring connections and associate each with a different entry in the example history.', 1
  ],
  'occ-incident-coordination': [
    'Initial disruption report', 'Parallel team assessments', 'Shared incident record',
    'One incident can create several work streams with different completion criteria. A shared reference links the technical assessment, operational implications and passenger information without collapsing their status into one flag.',
    'Equipment has recovered but the public service notice still describes the interruption. Is every consequence resolved?',
    'The technical branch may have finished while passenger information remains inconsistent. The incident record needs evidence for each outstanding commitment and its owner.',
    'Compare the last technical update, current service assessment and passenger message revision against the common incident reference.',
    'OC05', 'How can a shared picture support teams working in parallel?',
    'Compare the rail incident workflow and field information sections with the separate obligations in this example.', 2
  ],
  'occ-duty-handover': [
    'Outgoing account', 'Two-way cross-check', 'Continuing responsibility',
    'A handover must preserve the meaning of unresolved work as responsibility changes. A question from the incoming team can expose a missing distinction between an expected event and a confirmed one.',
    'A note says “inspection complete” while the result is still pending. What could the incoming team misunderstand?',
    'Completion of the examination could be mistaken for acceptance of its result. The pending decision, its owner and the next evidence expected must remain distinguishable.',
    'An example handover record can show whether open decisions and ownership agree with the underlying work record.',
    'OC04', 'What does the incoming team contribute beyond receiving a written summary?',
    'Identify preparation, exchange and cross-checking in the HSE guidance and locate the stage where this ambiguity could surface.', 1
  ],
  'occ-alarm-acknowledgement': [
    'Active condition', 'Acknowledgement record', 'Subsequent condition history',
    'Acknowledgement can record that someone has attended to an alarm while the initiating condition remains active. Its time and the time of return to normal measure different intervals.',
    'An alarm appears at minute 0, is acknowledged at minute 2 and clears at minute 12. How long did it remain active?',
    'The alarm condition lasted twelve minutes, including ten after acknowledgement. The two-minute interval describes the recorded attention delay in this example.',
    'Review activation, acknowledgement and clearance as separate event types and compare them with the related work record.',
    'OC03', 'Why can a burst of quick acknowledgements be misleading?',
    'Find the HSE questions on alarms acknowledged in quick succession and relate them to the difference between attention and clearance.', 1
  ],
  'telecom-scada': [
    'Telecom equipment state', 'Supervisory collection', 'Maintenance indication',
    'Communications equipment can report its own health separately from the passenger service it carries. A supervisory point may summarise device status while the service application retains the detailed content.',
    'An amplifier reports healthy while the station announcement names the wrong platform. Can both observations be correct?',
    'Yes. The amplifier can reproduce the supplied audio accurately while the message source selects incorrect content. Its health point covers only the assigned equipment condition.',
    'Compare the device health record, selected message and actual audio at the intended station.',
    'OC14', 'Which parts of a communications site can a remote terminal observe?',
    'Find the device and environmental monitoring examples and identify what additional evidence would establish passenger message accuracy.', 2
  ],
  'dependency-services': [
    'Two applications', 'Common support service', 'Joint availability',
    'An inventory counts hosts, while a dependency diagram shows which services each host needs. Two applications on separate computers can still rely on one shared resource.',
    'A second application host is added, but both require one common time service. What can the duplicate resolve?',
    'It can reduce dependence on an individual computer. A common timing problem can still affect tasks that need aligned clocks on both hosts.',
    'Compare each service’s timing requirements with its actual clock sources and observed behaviour during a recorded interruption.',
    'R01', 'How can one supporting resource affect several functions?',
    'Find the NIST discussion of shared dependencies and compare its power supply example with the time service shared here.', 1
  ],
  'dependency-power': [
    'Protected electrical supply', 'Powered communications chain', 'Available end service',
    'A service spanning a server, switch and desk requires all essential devices to remain powered. Adding energy storage at one endpoint only extends that endpoint’s contribution.',
    'The server and desk have 60 minutes of backup but their only switch has 15. How long can the full chain continue?',
    'With those assumptions, 15 minutes is the upper bound after simultaneous supply loss. The server and desk could remain powered after their connection disappears.',
    'Compare the protected circuits and measured duration at each essential device with the end-to-end service requirement.',
    'R01', 'Which dependencies are outside an individual host’s backup provision?',
    'Find the NIST discussion of backup power and trace its implications for the intermediate device in this example.', 1
  ],
  'dependency-network': [
    'Application exchange', 'Connection between zones', 'Receiving service',
    'A zone groups assets with related requirements. A conduit describes communication between zones, and each service relies on a particular exchange reaching its intended recipient.',
    'One station status report reaches the control room. Has the separate historical reporting service also been demonstrated?',
    'A successful status report establishes one exchange. The history service may use another destination, timing pattern or agreed interface, even over shared infrastructure.',
    'Compare the documented service flows with independent receipt records for current status and historical reporting.',
    'R02', 'Why describe communication between zones separately from the assets inside them?',
    'Use the ENISA railway methodology to distinguish the zone boundaries from the exchanges needed by these two applications.', 2
  ],
  'dependency-identity': [
    'User identity', 'Role and session checks', 'Available application functions',
    'An application may verify identity when a session starts and consult permissions again when a particular function is requested. Existing and new sessions can therefore depend on different checks.',
    'An existing dashboard stays visible during an identity service interruption. Will a colleague starting a new session see it?',
    'That remains uncertain. The existing session may retain its earlier state while a fresh sign-in requires a current identity check under the applicable policy.',
    'Compare documented session rules and authorised test results for continued viewing, new sign-in and role verification.',
    'R01', 'What trade-off comes with centralising identity checks?',
    'Locate the NIST discussion of centralised identification and authentication and trace which users and services depend on it here.', 1
  ],
  'dependency-configuration': [
    'Approved configuration', 'Restored point definitions', 'Interpreted values',
    'A configuration baseline records an agreed set of settings at a particular time. A restoration can faithfully reproduce an older baseline while omitting a later approved change.',
    'A sensor range doubled after the last snapshot. What could an application restored with the earlier range display?',
    'With a linear zero-based scale, halfway through the new range would display half the intended engineering value under the old mapping. The raw signal could still arrive correctly.',
    'Compare the approved range revision and effective date with the restored point definition and a known reference value.',
    'Q03', 'Why does the date of agreement matter for a configuration baseline?',
    'Compare the NIST glossary definition with the snapshot and the later approved range change.', 1
  ],
  'dependency-recording': [
    'Source events', 'Log collection and retention', 'Available review history',
    'A live application and its archive can consume the same events independently. Filling a recording gap later requires an original source that retained the missing information and a way to reconcile it.',
    'The central archive misses ten minutes but the source retains only the last four. How much might remain recoverable there?',
    'At immediate reconnection, at most four minutes remain available from that source. The first six require another record, and transfer of the retained events still needs confirmation.',
    'Compare source retention limits, unique event identities and the oldest retrieved source time with the archive gap.',
    'R01', 'How does central collection relate to local logging capabilities?',
    'Find the NIST discussion of centralised log management and identify which records must first exist at the source.', 1
  ],
  'dependency-recovery': [
    'Restored components', 'Functional verification', 'Qualified service status',
    'Recovery evidence is specific to each service. Reconnecting a host, obtaining fresh information and accounting for missing records are different milestones with different proofs.',
    'The link returns at minute 4, fresh data arrives at minute 7 and the archive gap is resolved at minute 20. When did live reporting resume?',
    'The first confirmed fresh report is at minute 7. Live reporting resumed before history was reconciled, while link availability alone at minute 4 was insufficient evidence.',
    'A recovery record should distinguish component availability, verified current data and the disposition of missing history.',
    'R01', 'Why is the existence of a backup only one part of recovery evidence?',
    'Compare the NIST discussion of recovery planning and backup integrity with the three milestones in this example.', 1
  ]
};
