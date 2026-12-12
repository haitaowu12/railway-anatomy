// Read each triple from cause through mechanism to consequence. Cases are illustrative.
export const studies={
  "depot-layout": [
    "Work due", "Connected depot roads", "Available work bay",
    "A depot road is a length of track assigned to a function. The order of the connections determines whether trains can reach a workshop while other trains queue for washing.",
    "Would adding a second wash bay double throughput if both bays need the same approach?",
    "Doubling is possible only if washing was the bottleneck and the approach can handle the extra arrivals and departures. Otherwise the queue may shift to the approach.",
    "A time chart of road occupations reveals conflicting moves that a plan view cannot show.",
    "O04", "Which activities need their own track space at Dortmund?",
    "Find the exterior cleaning facility, underfloor lathe and maintenance tracks, then mark which would share an approach in the model.", 1
  ],
  "depot-stabling": [
    "Overnight fleet", "Berth allocation", "Departure sequence",
    "Each storage position has an access cost. On a single-ended road, the outer train occupies the only exit for a train parked behind it.",
    "Two trains share a dead-end siding and the inner train gets the earlier duty. What happens to the plan?",
    "The inner train cannot leave independently. A different berth plan or an additional movement would consume time and potentially another road.",
    "Compare actual departure times with berth records and the sequence of intervening yard moves.",
    "O04", "What can a photograph tell you about usable overnight capacity?",
    "Find the stabling tracks in the Dortmund infrastructure section and identify what the photograph leaves unknown about exit order.", 0
  ],
  "depot-throat": [
    "Two movement requests", "Shared throat", "Route occupancy",
    "The throat narrows a fan of tracks into a common approach. A train continues to occupy that connection until its trailing end clears the part needed by another movement.",
    "If an arriving train is longer but travels at the same speed, how does a conflicting departure change?",
    "Its rear clears the shared section later. The extra occupation time can delay a departure even with both destination roads empty.",
    "A movement log that pairs entry and clearance times with train lengths can distinguish a long occupation from a late start.",
    "O13", "Which controls meet at the Dry Creek depot connection?",
    "Find the mainline and depot interface in the signalling overview and relate it to the single shared approach in the diagram.", 0
  ],
  "depot-controller": [
    "Train and work status", "Yard allocation", "Proposed destination",
    "A controller matches a train’s identity and outstanding work with the capabilities and availability of each road. A track display and a work order answer different questions.",
    "The display shows two vacant bays, but just one has the equipment specified in the work order. Are there two choices?",
    "Only one bay meets the stated task. A vacancy count overstates useful capacity when it ignores the equipment constraint.",
    "A timestamped allocation history can expose a stale occupancy report or a work order assigned to the wrong train.",
    "D09", "What extra information changes the meaning of an empty road?",
    "Compare the Siemens whole-yard and single-track display descriptions and identify the hall equipment that the occupancy indication omits.", 1
  ],
  "depot-inspection-pit": [
    "Train on rails", "Recessed work zone", "Underframe visibility",
    "In an inspection pit, the wheel loads still pass into the rails while the recess provides sightlines to equipment between them. The useful length depends on which parts align with the recess.",
    "If a new train fits the building, must all its underframe units be visible from the pit at once?",
    "An end unit could sit beyond the usable recess even while the carbody fits inside. Building length and access coverage measure different things.",
    "A scaled overlay of equipment positions, pit ends and access stairs shows where inspection coverage stops.",
    "N-OMC-FIT", "Which dimension does the Edmonds upgrade actually document?",
    "Find the extension to the vehicle cleaning and inspection facility and distinguish that building change from any unreported pit dimensions.", 2
  ],
  "depot-roof-access": [
    "Roof task", "Controlled access platform", "Reachable work area",
    "A raised platform bridges the height difference between the workshop and roof equipment. Its position, the gap to the vehicle and the electrical conditions each affect whether access is appropriate.",
    "Would a wider train with the same roof height necessarily suit the original platform?",
    "The height still matches, but the wider body changes the clearance to the platform edge and any moving sections. The original access assessment cannot settle the new geometry.",
    "The vehicle envelope drawing and access assessment should identify the exact fleet and platform arrangement evaluated.",
    "O12", "Why does the supplier link gantry access to other equipment?",
    "Read the high-level gantry example and identify one electrical condition that the model’s physical platform cannot demonstrate.", 0
  ],
  "depot-lifting-jacks": [
    "Vehicle weight", "Coordinated lifting points", "Body position",
    "Lifting jacks share a vehicle load through defined support locations. A control system coordinates height, while the location of heavy equipment influences the force each jack carries.",
    "If a heavy cabinet moves towards one end of the car, what might change while the lift remains level?",
    "The centre of mass shifts. The supports nearer that end can carry more weight even when all recorded elevations agree.",
    "Individual support forces and recorded heights can be compared with the approved load distribution for that car variant.",
    "O06", "What property does Mechan describe as synchronized?",
    "Find the description of lifting multiple cars and distinguish the coordinated motion it describes from the load information this example needs.", 0
  ],
  "depot-bogie-drop": [
    "Supported vehicle", "Lowering table", "Detached bogie transfer",
    "The moving table carries a short section of track and its bogie. Fixed supports provide a separate load path for the body, allowing the bogie to move clear without taking the body with it.",
    "What happens if the lowering pit has sufficient depth but the transfer path ends at a wall?",
    "Vertical separation is possible in the diagram, yet the detached bogie has no route to the next workstation. Transfer space determines whether the full exchange is possible.",
    "A clearance study needs the swept volume of the table and bogie throughout the transfer, including protruding equipment.",
    "O07", "How can a workshop exchange a bogie while keeping a train coupled?",
    "Compare the Nencki description of work beneath the carbody with the two separate support paths in the model.", 2
  ],
  "depot-wheel-lathe": [
    "Worn tread", "Profile machining", "Revised wheel diameter",
    "A lathe removes high regions until the remaining material forms a specified running contour. On a wheelset, both wheels turn with the same axle, so their resulting rolling dimensions matter together.",
    "Suppose one wheel has a much deeper worn patch than its partner. Why might both need assessment?",
    "Restoring the deeper patch can require a larger diameter reduction on that wheel. The pair may then fall outside the permitted difference despite having individually acceptable contours.",
    "Compare both recorded diameters and profiles with the vehicle-specific limits and the separate examination record for material condition.",
    "N-BLS-UFL", "Which work can the Swiss workshop perform with the wheelset still installed?",
    "Compare the BLS description of mounted and individual wheelsets with the two access arrangements shown in the workshop study.", 0
  ],
  "depot-wash-plant": [
    "Soiled train", "Spray and brush exposure", "Cleaned surfaces",
    "Cleaning depends on the time each patch of bodywork spends within a spray or brush zone. Either the train or the washing equipment can provide the relative motion.",
    "In a simplified drive-through bay, what happens to spray exposure when the train passes twice as fast?",
    "With a fixed spray zone and continuous flow, each patch spends half as long in the zone. That alone cannot predict the resulting cleanliness.",
    "A wash-quality comparison needs travel speed, cycle selection and a record of any recurring missed areas.",
    "O09", "What moves in each of the two automated arrangements?",
    "Compare Aquafrisch’s travelling gantries with the arrangement in which the train advances through successive stages.", 0
  ],
  "depot-water-recovery": [
    "Collected wash water", "Treatment and separation", "Reusable supply",
    "A recovery system has two balances. It must account for water volumes and for contaminants leaving with separated waste or discharge. Returning water alone can allow dissolved material to accumulate.",
    "Of 100 illustrative units collected, 80 are treated but only 60 return to washing. What is the reuse fraction of the collected flow?",
    "It is 60%. The remaining 40 units require accounting through other outlets or storage changes, including treated water that went elsewhere.",
    "Metered flows over the same period and quality results at the reuse point support different parts of the claim.",
    "O10", "Where does a membrane process fit in the water circuit?",
    "Locate membrane recycling among the treatment options and identify where the model would still need a separate quality decision.", 2
  ],
  "depot-stores": [
    "Repair demand", "Controlled stock issue", "Traceable kit",
    "The stores record links an item’s identity, accepted condition and reservation to a job. The workshop needs a usable kit, which can include consumables and fittings alongside the main assembly.",
    "Four identical-looking spares are on the shelf, two are reserved and one other awaits inspection. How many remain potentially available?",
    "One remains before the compatibility check. Counting every box would promise three items already committed or awaiting a decision.",
    "The issue record should link the fitted part and applicable revision to the receiving vehicle and job.",
    "O05", "How can advance information shorten the time a train occupies a bay?",
    "Connect the Dortmund warehouse and tablet-based work orders to the point in the example when a kit could be prepared.", 1
  ],
  "depot-personnel-protection": [
    "Work group presence", "Road protection status", "Movement constraint",
    "A vehicle detector reports rolling stock. A personnel protection system can also represent staff who need the road protected, even when no vehicle is there.",
    "An inspection team has a protected work area on an empty road. What does a vacant track indication establish?",
    "It only describes the detected vehicle state. The continuing work assignment can still constrain movement, and the empty track indication says nothing about personnel clearance.",
    "A protection record needs the affected road, work group, applicable time and status under the site’s rules.",
    "O11", "Why does this supplier record who is working on a road?",
    "Compare the personnel identification example with the separate indications associated with vehicle movement.", 0
  ],
  "depot-energy-isolation": [
    "Proposed work boundary", "Energy sources in scope", "Access decision",
    "An energy boundary describes which supplies and stored energy could affect a particular task. Two jobs on the same vehicle may have different boundaries and require different evidence.",
    "What if the building supplies auxiliary power to the vehicle while its normal traction source is unavailable?",
    "Equipment supplied through the auxiliary connection could still have energy. The traction status alone cannot settle the proposed work boundary.",
    "An authorized site assessment should account for auxiliary connections, stored energy and the exact equipment covered by the isolation record.",
    "O12", "Which supply is named in the example for work at height?",
    "Compare the catenary example with the hypothetical auxiliary connection and identify what the published example leaves unspecified.", 0
  ],
  "depot-network-boundary": [
    "Mainline request", "Control interface", "Depot acceptance",
    "A control boundary assigns responsibilities between the through railway and the depot. Adjacent systems need to associate their indications with the same movement, even when they use different local names.",
    "A new siding changes the track plan but the train still enters through the same gate. Could the control interface change?",
    "Yes. The siding can introduce a new route or conflict that the two control areas must account for, even though the physical entrance stays put.",
    "The current interface drawing and change records should agree on route names, ownership and the limits of each indication.",
    "O13", "Which parts of the Dry Creek signalling arrangement required interface redesign?",
    "Locate the depot and mainline interlocking references and compare the defined control boundaries with the model’s fence line.", 1
  ],
  "depot-reception": [
    "Incoming train", "Identity and status match", "Onward allocation",
    "Reception links the train that actually arrived with the planned visit. Tasks, restrictions and subsequent duties follow that identity when service disruption changes the arrival order.",
    "What if two similar trains arrive in reverse order and only the first scheduled train needs a wheel exam?",
    "The work belongs to the identified train. Allocating by arrival slot alone could send the wrong vehicle to the examination road and leave the defect unexamined.",
    "Compare the actual arrival log and vehicle identifiers with the open work orders and the recorded handover.",
    "D09", "How is a handover different from seeing an occupied track?",
    "Find the documented communications in the yard management description and compare their information with the track display.", 0
  ],
  "depot-dispatch": [
    "Fleet release status", "Duty and path allocation", "Proposed departure",
    "Dispatch joins a vehicle decision to a timetable and a route. A train may meet one duty’s conditions while another duty requires equipment or capability that remains restricted.",
    "A train is returned with an explicit restriction incompatible with the next booked duty. Is the departure slot enough?",
    "The slot reserves time in the plan. The duty still needs a compatible train, and any movement depends on separate operating arrangements.",
    "Match the release restrictions with the duty requirements, vehicle assignment and the relevant movement record.",
    "D02", "Who manages a vehicle’s return to operation in the British example?",
    "Compare the fleet-management and maintenance-delivery functions in section 8.10 and locate where this example adds a duty decision.", 0
  ],
  "depot-yard-points": [
    "Destination request", "Points and route checks", "Connected yard road",
    "A set of points selects a physical branch. A controlled route may depend on several sets, their confirmed positions and the availability of the track between them.",
    "The first set faces the workshop but a second set farther along has no confirmed position. Is the entire path established?",
    "The first connection accounts for only one branch. The missing downstream evidence leaves the route through to the workshop unresolved.",
    "A complete route record relates every required point indication to the same route request and time interval.",
    "S10", "Which route checks go beyond selecting a branch?",
    "Read the interlocking overview and compare its treatment of clear track sections with the two sets of points in the example.", 1
  ],
  "depot-shunt-signal": [
    "Local movement request", "Shunt indication", "Defined movement limit",
    "A shunt signal communicates a local movement condition. A nearby warning light may instead address people working in the building, even if both devices respond to the same event.",
    "Two lamps illuminate near a workshop entrance. Can their simultaneous change establish that they convey the same message?",
    "No. The audience and purpose can differ, and timing alone cannot establish the permitted extent of a movement. Meanings depend on the applicable local rules.",
    "The approved signal plan identifies each indication, its intended user and the boundary to which it applies.",
    "O11", "Which indications in the depot example address different audiences?",
    "Identify the ground-level signal and the workshop warnings in the supplier description and compare their intended recipients.", 1
  ],
  "depot-maintenance-road": [
    "Work package", "Access at several levels", "Compatible bay plan",
    "A maintenance road combines a rail position with access to different parts of a train. Vehicle stopping position affects which roof units, doors and underframe equipment line up with fixed facilities.",
    "Could the same bay serve two equal-length fleets if their roof units occupy different positions?",
    "Possibly, but the accessible zones can change. The same stopping point may align a platform with a roof unit on one train and a blank panel on the other.",
    "A fleet-specific access drawing should include the useful platform lengths, equipment positions and any simultaneous-work constraints.",
    "O04", "How does Dortmund accommodate different kinds of access?",
    "Compare the reported track bridges and extendable roof platforms with the underframe and roof tasks in the diagram.", 0
  ],
  "depot-wheelset": [
    "Removed wheelset", "Workshop support geometry", "Accessible inspection surfaces",
    "A wheelset combines two wheels and their axle into one tracked assembly. Its supports carry the load and can obscure precisely the surfaces a particular examination needs to reach.",
    "What changes if a replacement wheelset has the same wheel diameter but different bearing locations?",
    "A stand designed around the original support points may lose clearance or hide a different area. Equal diameter alone tells little about the axle-end arrangement.",
    "The wheelset identifier, bearing arrangement and approved fixture drawing establish which support and examination arrangement applies.",
    "D03", "Which workshop equipment supports a component and which changes its orientation?",
    "Compare the listed work stands, rotators and turntables against the access needed around the axle in this example.", 1
  ],
  "depot-bogie-workshop": [
    "Removed bogie", "Repair and assembly cells", "Identified rebuilt unit",
    "A workshop can fit a serviceable replacement bogie to a car while its original bogie continues through repair. Each exchange creates a dated relationship between vehicle, bogie and wheelsets.",
    "A repaired bogie later goes beneath a second car. Where should an earlier examination of its frame be traceable?",
    "The examination follows the bogie identity. Both vehicle records need the installation periods so that an issue can be traced to the affected service history.",
    "An exchange history should reconcile bogie and wheelset serials with removal, installation and inspection records.",
    "D03", "Which parts of the equipment list support a separate bogie repair area?",
    "Match the lifting and positioning equipment with the transition from vehicle work to bench work in the example.", 2
  ],
  "depot-material-handling": [
    "Component and carrier", "Handling route", "Receiving workstation",
    "A suspended or supported assembly needs clearance throughout the move. At a turn, an offset load or projecting axle end can sweep outside the straight travel corridor.",
    "A cart fits both aisles, each the same width. Why might the load still conflict with their right-angle junction?",
    "The outside corner of the load follows a wider arc than the cart centre. A fixed column could lie inside that swept area even when both straight runs are clear.",
    "A handling study should include the full load envelope, carrier geometry and receiving stand interface as well as rated capacity.",
    "D03", "How could a turntable change the space required for a direction change?",
    "Compare the turntable and work stand entries with the turning and support tasks in the illustrated transfer.", 1
  ],
  "depot-wash-gantry": [
    "Stationary vehicle", "Travelling brush frames", "Longitudinal coverage",
    "A mobile wash plant moves its spray and brush assemblies along the car sides. The end position of each moving frame determines whether a brush can reach the last panel.",
    "A new cab projects past the previous stopping reference. Which surface might show a repeatable missed band?",
    "The portion beyond the frame’s effective reach may receive spray but little brush contact. Extra passes over the original travel range would repeat the same gap.",
    "Compare the recorded travel extent and vehicle reference position with a map of unwashed panels on successive cars.",
    "D13", "How does a mobile wash differ from a single fixed portal?",
    "Find the two self-propelled side frames in the mobile systems description and compare their travel with the stationary train.", 0
  ],
  "depot-wash-pump": [
    "Water supply", "Pump and spray branches", "Nozzle delivery",
    "A pump adds energy to the water. Pipe losses and nozzle openings determine how the flow divides, so a pressure reading at the pump cannot establish coverage along the whole spray bar.",
    "What would a dry strip beneath one nozzle suggest if the neighbouring sprays look normal?",
    "A local restriction or a misdirected spray could explain the pattern. A general supply problem becomes less convincing, though visual evidence cannot identify the failed part.",
    "A comparison of branch flows, nozzle patterns and the active wash stage tests the local restriction hypothesis.",
    "O09", "Why might spray performance need separate evidence for the wash and rinse stages?",
    "Locate the detergent application and final rinse in the fixed-system description and compare the stated water sources.", 2
  ],
  "depot-facility-power": [
    "Incoming building supply", "Distribution switchboard", "Workshop circuits",
    "A switchboard distributes electrical power to distinct groups of loads. A standby source may supply selected services while other circuits depend entirely on the normal source.",
    "A depot retains lighting after the incoming supply fails. Can the shift planner count on the lifting equipment too?",
    "Lighting may draw on a different backed-up circuit. Its operation gives no evidence that a particular workshop motor has power available.",
    "The current distribution diagram, load schedule and monitoring history identify the circuits included in a standby arrangement.",
    "O13", "Which equipment sits between a depot’s supply and its loads?",
    "Find the Dry Creek discussion topics on transformers, generation, switchboards and monitoring and map them to the three blocks.", 0
  ],
  "depot-compressed-air": [
    "Compressed air production", "Drying and distribution", "Air at connection",
    "Compression raises air pressure. As air cools, moisture can condense in the distribution system. A dryer lowers the dew point, which describes when condensation can begin.",
    "Two outlets have the same pressure but different dew points. Will they behave alike in a cold service area?",
    "The supply with the higher dew point can form liquid water sooner as it cools. Equal pressure can conceal an air-quality difference.",
    "Compare recorded pressure and dew point at the actual connection under comparable demand, keeping train and workshop services distinct.",
    "D01", "Why does the Metrolinx layover example record two quantities at the train connection?",
    "Find the compressed-air monitoring requirements in section 4.9.30 and compare the connection readings with the compressor location.", 1
  ],
  "depot-drainage": [
    "Runoff or process water", "Dedicated collection path", "Appropriate treatment",
    "A depot can collect rainwater, sanitary effluent and water from workshop processes in separate systems. Each route reflects the contaminants expected from its source area.",
    "A work bay becomes a cleaning area but the floor grates stay in place. What assumption needs revisiting?",
    "The drainage destination may have been selected for a different waste stream. The new water volume and contaminants can change the treatment or containment requirement.",
    "A drainage survey should connect each inlet to the verified outlet and identify process changes since the drawing was issued.",
    "D01", "Which water streams does the standard distinguish from process water?",
    "Find the Metrolinx process-water provision and compare its exclusions with the runoff and workshop branches in the model.", 0
  ],
  "depot-ventilation": [
    "Local emission", "Source extraction", "Reduced spread",
    "A local exhaust inlet draws a contaminant into a duct close to where it forms. General ventilation dilutes what reaches the wider space, so the two effects can differ considerably.",
    "What if the source moves farther from a fixed exhaust inlet while total room airflow stays constant?",
    "More of the emission may enter the room before reaching the inlet. A steady air-change rate alone cannot demonstrate capture at the new position.",
    "The relevant evidence combines source position, capture assessment and air-quality measurements under representative work conditions.",
    "D01", "Where does the standard discuss extraction for a particular maintenance activity?",
    "Compare the progressive maintenance bay exhaust-fume provision in section 5.9.8 with the building ventilation response described elsewhere.", 0
  ],
  "depot-fire-security": [
    "Initiating device", "Alarm classification", "Responsible responder",
    "A shared display can collect reports from fire and access-control systems. Device identity and event type tell the receiving staff which system raised the report and what location it concerns.",
    "A door event and a fire panel event have the same time stamp. Does one prove the cause of the other?",
    "The records establish a time relationship within the clocks’ resolution. The events could share a cause or be independent, and their origins require separate evidence.",
    "Device histories, verified location labels and the approved interface description can distinguish a linked response from coincidence.",
    "D01", "What does the Metrolinx standard group under building alarms and access control?",
    "Read section 8.3 and identify which security and access details the standard leaves to further Metrolinx instructions.", 1
  ],
  "depot-staff-access": [
    "Staff destination", "Continuous walking route", "Workplace access",
    "A staff route connects entrances, paths and work locations. A short gap at a crossing or a missing connection at a platform end can determine whether the entire route is usable.",
    "If a temporary materials area occupies the connecting path, do two intact lengths of walkway still provide a continuous route?",
    "The path is interrupted at the storage area. The two remaining sections cannot by themselves establish an acceptable connection to the workplace.",
    "Compare a current access survey with the worksite layout, including temporary storage, doors and approved crossing locations.",
    "D01", "Where does the maintenance facility section obtain its walkway requirements?",
    "Follow the reference from section 5.4 to the rail layover walkways in section 4.4 and compare the scope with the modelled route.", 1
  ],
  "depot-work-planning": [
    "Condition report", "Defined maintenance scope", "Resources and booking",
    "Work planning translates a reported symptom into an examination or repair package. A package ties the applicable documentation to a vehicle configuration, people, material and time in a suitable bay.",
    "A repeat defect appears on only one equipment revision. What happens to a fleet-wide estimate based on train count?",
    "It may overstate the immediate work. The affected population depends on the actual installed revisions, including components exchanged between vehicles.",
    "Installed-part histories and defect reports grouped by revision can test whether the apparent pattern survives changes of vehicle.",
    "D02", "Which maintenance function uses operating experience to manage documentation?",
    "Read section 8.10 and compare the development function with the group responsible for taking vehicles out of operation.", 0
  ],
  "depot-maintenance-release": [
    "Work and test results", "Maintenance release record", "Fleet decision",
    "A release records the outcome of a defined maintenance scope. Fleet management must relate that outcome to other open work and conditions affecting the intended use of the vehicle.",
    "An axle repair has a complete release, but an unrelated door defect is still under review. What can the fleet planner conclude?",
    "The axle work has a documented outcome. The door issue still needs its own disposition before the planner can establish suitability for the proposed duty.",
    "Compare the vehicle identity and covered tasks on the release with open defects, restrictions and the fleet decision record.",
    "D02", "How does the British regulator separate maintenance delivery from return to operation?",
    "In section 8.10, locate release documentation and the return decision under their respective functions, then map them to the example.", 2
  ],
  "depot-work-handover": [
    "Outgoing work status", "Acknowledged handover", "Incoming responsibility",
    "A handover establishes a shared account of the vehicle, its location, unfinished tasks and the team holding responsibility. A time-stamped update can become outdated while the transfer is still in progress.",
    "A test is reopened after the outgoing team sends its summary. Which version would the receiving team need?",
    "The earlier summary omits an outstanding task. The handover needs a traceable update showing the reopened test and who owns its resolution.",
    "Cross-reference the last acknowledged handover with subsequent changes in work, vehicle and protection records.",
    "D09", "Which depot messages can be documented independently of one another?",
    "Compare train handovers, readiness reports and route calls in the operating-data section with the change in test status here.", 0
  ],
  "depot-condition-monitoring": [
    "Passing vehicle", "Repeated wayside measurements", "Condition trend",
    "A wayside instrument samples many vehicles at one location. Linking repeated passes to individual components lets a team separate gradual change on one asset from a sudden change affecting an entire group.",
    "Every wheel reading shifts by a similar amount on the day the measurement equipment changes. What deserves investigation first?",
    "A common measurement change could explain the abrupt step across unrelated wheels. Individual wear remains possible, but the group pattern calls the measurement baseline into question.",
    "Reference checks, calibration history and comparable passes either side of the change can test for measurement bias.",
    "D04", "How does a single roll-by inspection become useful over time?",
    "Find the vehicle measurement equipment and its data management system, then distinguish the sensor observation from the history used here.", 1
  ],
  "depot-diagnostics": [
    "Reported symptom", "Aligned event histories", "Diagnostic hypothesis",
    "A diagnostic log often records the first condition a controller could detect. Another subsystem may have changed earlier, and independent clocks can place related reports in the wrong apparent order.",
    "A door controller records a reset one second before the vehicle reports a supply dip, but their clocks differ by two seconds. Which came first?",
    "The recorded order is inconclusive. A clock offset larger than the apparent separation could reverse the sequence and change the suspected initiating event.",
    "A shared time reference and event records from other equipment on the same supply help distinguish a common interruption from a local fault.",
    "D06", "What part of the investigation can door diagnostic software support?",
    "Locate IFE’s diagnostic display description and identify which timing information in the example would require another source.", 0
  ],
  "depot-brake-test": [
    "Defined test stimulus", "Brake component response", "Recorded test result",
    "A test rig presents a controlled input and records how a brake component responds over time. Two responses can finish at the same pressure while taking different paths to reach it.",
    "A replacement reaches the expected final pressure but responds later than the original. Would a single final reading expose the delay?",
    "Both readings could agree. The response history is needed to distinguish a delayed start from a slower rise and to compare either with the applicable criteria.",
    "A trace tied to the component, fixture calibration and test conditions preserves timing evidence missing from the final value.",
    "D05", "What can stationary and mobile tests examine at different boundaries?",
    "Compare the supplier’s discussion of component rigs with mobile system tests and locate the limits of the pressure example.", 1
  ],
  "depot-door-service": [
    "Door movement", "Position and lock sensing", "Reported door state",
    "The drive moves the leaves, while separate mechanical and electrical interfaces establish the reported condition. Wear or adjustment can change the timing relationship between physical travel and the feedback received by the train.",
    "Two leaves arrive together but the reported secure state on one door arrives later. What does the difference localize?",
    "The difference appears between visible travel completion and the reported state. It could involve locking, sensing or communication, so the timing comparison alone cannot identify a defective part.",
    "A synchronized record of leaf motion, local lock evidence and the received status distinguishes those interfaces.",
    "D06", "Which observations can a diagnostic display supply, and which need physical evidence?",
    "Compare IFE’s regular maintenance tasks with the diagnostic software section and identify where mechanical observations enter the example.", 2
  ],
  "depot-hvac-service": [
    "Cabin heat load", "Refrigeration and airflow", "Delivered cooling",
    "An air-conditioning unit absorbs heat from cabin air and releases heat outside at the condenser. A restriction on the outdoor side can reduce cooling even when indoor air continues to circulate.",
    "Air still emerges from every outlet, yet the car warms on hot afternoons. Does this rule out a heat-rejection problem?",
    "No. Outlet airflow describes distribution inside the car. A fouled condenser can limit heat rejection, especially when outside air is already warm.",
    "Comparable operating records should include outdoor conditions, cabin and supply temperatures, airflow and the observed condenser condition.",
    "D07", "Why does the service list cover both the condenser and air circulation?",
    "Use the ÖBB on-train inspection description to match each observation to the indoor or outdoor side of the heat path.", 1
  ],
  "depot-traction-service": [
    "Converter demand", "Power electronics under load", "Motor supply",
    "Power electronics switch electrical energy into the form needed by the traction motor. Heat generated by those devices must cross the converter’s cooling interface throughout a sustained demand.",
    "A converter passes a short bench check but reports high temperature on long climbs. What variable is missing from the comparison?",
    "Time under load matters. A short check may finish before the equipment warms fully, and installed cooling conditions can differ from the bench arrangement.",
    "Compare time-aligned load and temperature trends with the configuration and cooling conditions documented for both tests.",
    "D08", "Which part of the electrical chain falls within an electronics workshop’s stated scope?",
    "Find the range from microprocessor controls to power electronics in the ÖBB description and identify the vehicle interfaces left outside a component test.", 0
  ],
  "depot-wheelset-inspection": [
    "Identified wheelset", "Examination method and coverage", "Bounded integrity finding",
    "Profile instruments describe shape. Ultrasonic examinations use sound reflections to investigate selected material volumes, while magnetic particle examination can reveal certain surface or near-surface discontinuities in suitable materials.",
    "A wheel has a conforming tread profile, but the axle examination record belongs to another serial number. What evidence remains usable?",
    "The recorded profile still describes the measured wheel. The unmatched report provides no traceable finding about this axle’s internal condition.",
    "The examination record needs the correct asset identity, applicable method, covered regions, acceptance basis and disposition of any indications.",
    "D10", "Why might a wheelset workshop list several examination technologies?",
    "Find the ÖBB ultrasonic and magnetic particle systems and compare their inspection purpose with the separate machining equipment.", 2
  ],
  "depot-functional-checks": [
    "Repair claim", "Function under stated conditions", "Demonstrated behaviour",
    "A functional check connects a repair claim to an observable response. A response observed at one device may cover only part of the path used in service.",
    "A replacement indicator illuminates during its local lamp check. Does this demonstrate that the remote equipment can update it?",
    "The local check demonstrates illumination through the test path. A remote status change involves additional inputs, processing and communication that the lamp check may bypass.",
    "The test record should identify where the stimulus originated, which path it exercised and where the response was observed.",
    "O04", "Which Dortmund facilities support different kinds of readiness evidence?",
    "Locate measuring equipment, test tracks and automated inspections in the service description and identify which questions each could address.", 1
  ],
  "depot-test-track": [
    "Vehicle in motion", "Instrumented observation", "Dynamic test evidence",
    "A test track provides distance for establishing a motion condition, observing the behaviour of interest and bringing the movement to an end. Only part of the physical length may support the intended observation.",
    "A vibration was reported only at sustained speed. Would a brief passage through that speed settle the question?",
    "The passage may be too short for the vibration to develop or repeat. A clean observation then supports only the short exposure actually recorded.",
    "The record needs the speed and load history, duration at the condition of interest and the corresponding measurement trace.",
    "O04", "What does the mention of test tracks establish about the Dortmund site?",
    "Separate the listed test facilities from the speed, loading and duration data that a particular vibration investigation would require.", 1
  ],
  "change-item": [
    "Installed item", "Identity and revision links", "Applicable records",
    "A location identifies where a function is provided. A serialized unit identifies which physical object performed it during a particular period. A replacement changes that relationship while the location name can stay the same.",
    "Two cabinets have identical type labels and exchange places. Which test records still travel with each cabinet?",
    "A factory test tied to a serial number stays with that unit. A site interface test refers to the installation it actually examined and needs a separate applicability review.",
    "The replacement record should reconcile old and new serials, locations, revisions and dates with the associated test reports.",
    "Q01", "How would a reviewer find the supporting evidence behind a certificate?",
    "Compare Crossrail’s definition of a certification package with its checks on traceability and references between records.", 0
  ],
  "change-baseline": [
    "Agreed configuration", "Controlled change", "Revised reference set",
    "A baseline fixes the versions that a decision covers. A related drawing, software version and test specification can form one reference set even if their individual revision numbers differ.",
    "An engineer finds a newer drawing while the approved build list still names the earlier one. Which defines the agreed comparison?",
    "The approved set remains the reference until the applicable change decision updates it. The newer drawing flags a difference worth investigating, but its date cannot establish approval.",
    "A dated baseline register and approved change history show which combination was in force for the work.",
    "Q03", "What turns a collection of specifications into a baseline?",
    "Find the review, agreement and change-control elements of the NIST definition and apply them to the railway example.", 0
  ],
  "change-requirement": [
    "Operational need", "Verifiable requirement", "Acceptance criterion",
    "An operational need becomes testable when the expected behaviour, applicable conditions and success criterion are explicit. A change can affect which operating conditions the requirement must cover.",
    "A new display must identify stale information during a link interruption. Would a successful update under normal communications settle that requirement?",
    "Normal updates establish the healthy path only. The requirement concerns the loss of updates and how the resulting uncertainty is communicated.",
    "A requirements table can link the interruption, expected indication and observed display behaviour to a specific test record.",
    "Q02", "Why consider risk while requirements can still influence the design?",
    "Read the British regulator’s discussion of early design decisions and identify the missing operating condition in the example.", 1
  ],
  "change-interface": [
    "Sender’s definition", "Interface agreement", "Receiver’s interpretation",
    "An interface specifies units, meaning, timing and validity as well as the physical connection. A value can cross an intact link and still represent the wrong condition at the receiving system.",
    "A replacement reports speed in metres per second while the receiving display still expects kilometres per hour. How would a value of 10 appear?",
    "The display would read 10 km/h even though 10 m/s equals 36 km/h. Successful transmission leaves the unit mismatch undetected.",
    "An agreed data definition and end-to-end comparison against a known reference expose the conversion error.",
    "Q01", "Where does Crossrail distinguish a stand-alone test from an interface test?",
    "Compare the definitions of partial acceptance and acceptance, then assign the unit mismatch to the boundary it crosses.", 1
  ],
  "change-test": [
    "Defined configuration", "Recorded test conditions", "Evidence for a claim",
    "A test supports a particular claim about the equipment and environment that were actually examined. Changing a dependency can alter the behaviour even when the tested device itself stays unchanged.",
    "A controller passed with a simulated display. Does the same report cover the installed display’s handling of missing data?",
    "It supports the behaviour seen with the simulator. The installed display’s interpretation remains a separate question unless evidence establishes equivalence for that condition.",
    "The report needs the actual versions, simulated elements, stimulus, observed response and applicable acceptance criterion.",
    "Q01", "How do planned inspections and tests relate to the records submitted for review?",
    "Locate the references to inspection and commissioning plans and follow their connection to supporting records in the Crossrail process.", 0
  ],
  "change-issues": [
    "Unresolved finding", "Disposition and follow-up", "Residual issue status",
    "An issue can affect reliability, availability, maintainability or safety. A rare fault that takes days to diagnose can cost more service time than a frequent fault with a quick repair.",
    "One trial fails and the next nine succeed without any recorded change. Is the original issue resolved?",
    "The failure did not recur in nine trials. The results alone cannot distinguish an intermittent equipment fault from a test problem or show that either was resolved.",
    "The issue history should retain the failed run, subsequent trials, investigation outcome and the rationale behind any closure decision.",
    "Q01", "How are outstanding records distinguished from completed evidence in a package?",
    "Find the Crossrail package listing and punchworks provisions and identify the stated constraints on carrying unresolved items forward.", 1
  ],
  "change-acceptance": [
    "Assurance package", "Scoped review decision", "Accepted configuration",
    "An acceptance decision has a boundary. It can cover a subsystem, an integrated service or a defined stage of work, with different parties responsible for evidence and for taking the decision.",
    "A supplier’s equipment package is accepted while integration trials remain outstanding. Can the project claim the complete service has been demonstrated?",
    "The accepted package covers its stated scope. The wider claim still needs evidence of how the connected systems behave together and a decision covering those interfaces.",
    "The decision record should name the accepted configuration, scope, conditions, unresolved items and responsible authority.",
    "Q01", "Why does the Crossrail process distinguish several certificates?",
    "Compare partial acceptance, acceptance and whole-contract certification and locate the scope of each decision.", 2
  ],
  "depot-train-fit": [
    "Longer train", "Access and clearance envelope", "Usable maintenance position",
    "A train fits a task only when the necessary vehicle features line up with usable work areas across the permitted stopping range. Extending the enclosure can leave an internal platform or recess unchanged.",
    "A hypothetical 100 m train sits centrally inside 106 m of clear space. How much remains at the nearer end if its position shifts 2 m?",
    "The nominal 3 m gap at each end becomes 1 m and 5 m. Whether either gap is acceptable depends on the task and the applicable site requirements.",
    "A fit assessment needs the vehicle envelope, equipment locations, stopping allowance and usable limits of the relevant work areas.",
    "N-OMC-FIT", "Which facility did TransLink say it extended by about 28 metres?",
    "Locate the cleaning and inspection facility in the Edmonds account and separate its recorded extension from any assumption about wash-track length.", 0
  ],
  "network-overview": [
    "Planned service interval", "Fleet cycle", "Required train count",
    "A service links repeated journeys into a cycle that includes running, station stops and terminal time. A longer cycle ties up more trains at the same departure interval, affecting maintenance and storage demand.",
    "In a simplified repeating service, what happens if the cycle grows from 60 to 65 minutes while departures stay five minutes apart?",
    "The in-service requirement rises from 12 to 13 trains. This calculation excludes spares, transfers to the depot and other allowances, so it is only a starting estimate.",
    "Compare actual round-trip times and terminal delays with the fleet roster and numbers available after maintenance.",
    "NET02", "Why can expansion of a passenger railway require changes away from the running line?",
    "Relate TransLink’s discussion of network growth and added depot capacity to the extra train in the example.", 1
  ],
  "network-route": [
    "Selected branch", "Continuous wheel path", "Reachable destination",
    "At a turnout the switch selects a path, closure rails carry it towards the crossing and a crossing assembly accommodates intersecting rail paths. A map compresses these physical relationships into a single junction.",
    "Two tracks cross in a drawing. Can a train necessarily transfer between them?",
    "Only a connection with the required running paths can provide that transfer. A crossing may simply let each track continue independently or represent routes at different heights.",
    "A track layout showing the actual switches, crossings and connected rails establishes the possible paths before operational constraints are considered.",
    "K12", "Which components turn a branching line on a map into a physical turnout?",
    "Trace the switch, closure rails and frog in the Nortrak description and compare them with the simplified junction.", 1
  ],
  "network-station": [
    "Arriving train", "Door and platform alignment", "Passenger exchange",
    "Where platform screen doors are fitted, train stopping position and door spacing determine which openings align. The station and train systems also need compatible information about the intended opening side and timing.",
    "Two train types have the same overall length but different door spacing. Can the same stopping mark ensure every doorway aligns?",
    "The first doorway may align while others progressively miss their matching openings. A single longitudinal shift cannot correct different spacing along the train.",
    "Compare a dimensioned door-position overlay and the permitted stopping range with the corresponding platform opening locations.",
    "N09", "What conditions does NCRTC describe for coordinated opening?",
    "Locate the references to stopping position and synchronized operation and distinguish geometric alignment from coordinated timing.", 0
  ],
  "network-turnback": [
    "Terminating service", "Tail track and junction", "Return path",
    "Beyond a terminal, a tail track can hold a reversing train clear of a platform. A shared junction can still link the timing of the arriving and returning trains.",
    "The reversing road has space for a longer train, but its rear would remain over the junction. Which benefit disappears?",
    "The train could occupy part of the reversing road without clearing the conflicting connection. The next movement would still depend on when the junction becomes available.",
    "The relevant length runs between the applicable clearance and stopping limits, with an allowance for the complete formation and stopping variation.",
    "NET-TAIL", "What service purposes does Metrolinx give for tracks beyond a terminal?",
    "Compare the Sheppard and McCowan explanation with the model’s reversing space and identify the timing information absent from both.", 1
  ],
  "network-train": [
    "Passenger and vehicle mass", "Bogie suspension", "Forces at the rails",
    "The bogie carries the carbody through suspension elements and guides its wheelsets along the track. Additional passengers change the load the suspension supports and the forces transmitted through each wheel.",
    "Two cars carry the same number of passengers, but one group stands near a single end. Will the loads on the two bogies necessarily match?",
    "The total added weight may be similar while its position differs. The nearer bogie can carry a larger share because the load acts closer to that support.",
    "Measured wheel or axle loads under a documented loading arrangement can reveal a distribution hidden by the total car mass.",
    "P10", "How does the bogie connect vehicle dynamics with passenger comfort?",
    "Use the Flexx overview to identify the bogie’s role and compare its stated design aims with the simplified load path.", 0
  ],
  "network-depot": [
    "Train leaving service", "Depot branch and throat", "Servicing destination",
    "A train sent for maintenance needs a continuous path from the operating railway to a suitable road. The junction connecting the depot can make otherwise separate tasks compete for the same approach.",
    "If a workshop gains another road but the only depot connection stays busy throughout the available arrival window, what changes?",
    "More trains can be accommodated inside the workshop. The new road alone provides no extra arrival opportunities across the already occupied connection.",
    "Compare the connecting-track occupation chart with the planned and actual times that individual workshop roads become free.",
    "N-YARD-PLAN", "Where does a shared approach divide into several yard paths?",
    "On Sound Transit’s preliminary plan M08-KAA200, trace one branch back to a common connection and compare the pattern with the fictional depot.", 1
  ],
  "network-maintenance": [
    "Fleet maintenance demand", "Specialized work positions", "Completed examinations",
    "A hall can host several activities, yet capacity for a particular job depends on its specialized equipment. A train may wait for one machine while other work positions remain empty.",
    "Three trains require wheel machining and only one lathe is available. Would adding a general inspection bay let two trains use the lathe simultaneously?",
    "The extra bay may reduce waiting for other work. Wheel machining remains a single-machine activity, so the three visits still compete for its time.",
    "Compare task durations, machine availability and the actual queue for each specialized resource against overall hall occupancy.",
    "O04", "Which facilities at Dortmund serve different types of maintenance?",
    "Locate the underfloor lathe, cleaning plant and roof platforms and distinguish a specialized machine from a general work position.", 1
  ],
  "network-stabling": [
    "Trains between duties", "Available storage berths", "Fleet positioning",
    "Stabling moves the fleet from the end of one service period to the start of another. A berth’s location affects the distance and time needed to position a train for its first passenger trip.",
    "A remote yard gains one spare berth while the first departure remains at the opposite end of the line. What extra demand could arise?",
    "The train may need an earlier empty trip before carrying passengers. That trip occupies running time and a path on the railway even though it adds no passenger capacity.",
    "Compare the overnight berth roster with first departure locations and recorded empty running distances.",
    "NET02", "How did additional sites contribute to storage as the network expanded?",
    "Find TransLink’s account of the smaller centres and separate the added storage function from the maintenance work retained at the original site.", 1
  ],
  "network-control-centre": [
    "Field indications", "Train tracking", "Service picture",
    "A supervision system combines infrastructure reports with the expected sequence of train movements. Associating a reported occupation with a train identity adds information beyond the state of the track section itself.",
    "A section reports occupied, but the train identification data are delayed. What remains known?",
    "The section report may still describe occupation. The association with a particular service remains uncertain, so a vehicle-specific delay estimate may also be uncertain.",
    "Compare time-stamped section reports with the train identity history and the service assignment in effect at that time.",
    "O01", "Which observations can support the tracking of individual trains?",
    "Read the automatic train tracking description and distinguish the reported states of infrastructure from the train number assigned to them.", 0
  ],
  "network-substation": [
    "Train current demand", "Shared feeder resistance", "Voltage at trains",
    "A DC substation converts and distributes power to the railway. Where two trains draw through a common resistive section, the current in that section is the sum of their contributions.",
    "In a simple single-source circuit, what happens to the shared voltage drop if a second train draws the same current as the first?",
    "With resistance and each train’s current held constant, the combined current doubles and so does the common voltage drop. A network with several feeds can divide the load differently.",
    "Simultaneous feeder current and voltage measurements need the train positions and supply configuration to support a comparison.",
    "P01", "Where does conversion end and distribution begin in the supplier’s example?",
    "Compare the transformer and rectifier group with the DC switchgear, then locate the shared line resistance downstream in this diagram.", 0
  ],
  "network-telecommunications": [
    "Application message", "Communication path", "Receiving application",
    "A communication link may carry several services, each with its own source, destination and timing needs. When a service works, it provides evidence only about the links and applications it uses.",
    "A live station camera remains visible but a passenger information display shows yesterday’s timetable. Does the picture confirm the timetable feed is healthy?",
    "The picture shows that the video service is delivering data. The timetable source, distribution process or receiving display could still be out of date.",
    "Compare message creation and receipt times with the displayed content version to locate where freshness was lost.",
    "O02", "What different services can share the same radio system?",
    "Find CCTV and passenger information in the Traincom example and identify which endpoints would need separate evidence in the model.", 2
  ],
};
