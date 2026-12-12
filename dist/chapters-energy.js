// Reading order is introductory, engineering and professional.
// Case and product studies document their particular configurations only.
export const chapters=[
  {
    title:'The substation as a building and a service',
    topics:['utility','facility-transformer','substation-control','control-battery','substation-envelope','substation-gallery'],
    construction:'The incoming circuit enters a room or prefabricated module. Cabinet fronts face a service aisle, while cable entries and ventilation paths consume space behind, above or below them. An auxiliary transformer, charger and battery can keep controls reporting after the traction circuit has lost power.',
    tradeoff:'Factory assembly moves some checks off site. Transport joints, cable terminations, room cooling and the connection to the control centre still depend on the completed installation.',
    lifecycle:'After equipment renewal, compare the control load schedule, battery capacity evidence and as-built cabinet access with the original assumptions. A live controller is insufficient evidence of voltage at the track.',
    readings:[
      ['P01','Siemens, DC traction power supply. Find the steps between an incoming grid connection and a traction feeder.'],
      ['N-SIEMENS-ION-PREFAB','Siemens, Kitchener–Waterloo prefabricated substation example. Which tests can take place before delivery and which interfaces only exist on site?'],
      ['P-NSW-TPS','Transport for NSW TS 03792, §§8.12–8.15. Separate the DC control loads from AC building services and remote supervision.']
    ]
  },
  {
    title:'Switchgear, interruption and indication',
    topics:['ac-switchgear','dc-switchgear','breaker','disconnect','switchgear-pole','switchgear-busbar','switchgear-drive','breaker-arc-chute','ac-feeder-switchgear'],
    construction:'A busbar distributes current to circuit branches. A mechanical drive moves contacts in one or more poles. In the illustrated DC breaker the arc chamber guides, divides and cools the arc, while separate contacts report mechanism position.',
    tradeoff:'A disconnect can provide separation within its assigned duty. A breaker has a specified interruption capability. A similar-looking linkage or cabinet tells very little about the currents the device can interrupt.',
    lifecycle:'Contact wear, drive condition and auxiliary indication can change independently. Compare equipment ratings, service history and the scope of recorded tests before attributing a discrepancy to one mechanism. A position indication alone cannot establish electrical isolation.',
    readings:[
      ['P-OFFLOAD','Sécheron SW off-load switches, product description. What does the stated switching duty exclude?'],
      ['EL06','Sécheron UR high-speed DC circuit breakers, construction and technical data. Distinguish the arc chamber from the operating mechanism.'],
      ['P-NSW-TPS','Transport for NSW TS 03792, §§8.7–8.8. Compare the AC and DC switchgear duties and identify the project-specific evidence needed for each.']
    ]
  },
  {
    title:'Transformer flux, windings and insulation',
    topics:['transformer','transformer-core','transformer-primary-winding','transformer-secondary-winding','transformer-tank','transformer-bushing'],
    construction:'An alternating voltage drives a winding around a laminated magnetic core. The changing flux links the secondary winding and induces a voltage set by its turns. In a liquid-filled example a bushing carries a connection through the tank boundary while maintaining electrical separation from the tank.',
    tradeoff:'Bringing the windings closer improves magnetic coupling, but the design must also provide insulation and heat removal. Transformer ratio alone cannot predict secondary voltage under load.',
    lifecycle:'Temperature history and insulation condition provide different evidence. Compare a reported voltage change with loading, winding connection and test records before inferring a winding defect. A dry transformer has different insulation and cooling evidence.',
    readings:[
      ['https://openstax.org/books/university-physics-volume-2/pages/15-6-transformers','OpenStax, University Physics Volume 2, §15.6. Trace the flux common to the two windings and derive the ideal turns ratio.'],
      ['E02','ABB Review 1/2012, Traction transformation, Figure 2. Which winding interfaces are upstream of the converter on this AC train?'],
      ['P-NSW-TPS','Transport for NSW TS 03792, §8.6.3. Identify cooling and acoustic constraints specific to a fixed rectifier transformer.']
    ]
  },
  {
    title:'Cast coils in a traction installation',
    topics:['cast-coil-transformer','cast-resin-columns','transformer-clamp-frame','transformer-external-links','transformer-feed-return'],
    construction:'The three visible resin columns in the example enclose windings. Core limbs pass through the columns, clamps retain the magnetic assembly and external links join designated terminals. In a DC supply arrangement the downstream rectifier establishes the DC buses.',
    tradeoff:'Solid encapsulation changes the insulation system and removes the need for a liquid-filled winding tank. Air circulation, contamination and space for connections remain design constraints.',
    lifecycle:'A surface photograph can identify a displaced link or obstructed air passage. It cannot establish an internal winding connection, insulation margin or the route of traction return current. Compare the approved circuit and condition records with the exact unit.',
    readings:[
      ['N-ABB-HITPLUS','ABB Review 2/2010, p. 52, Figure 1. Identify the cast columns, exposed external links and retaining members in the two views.'],
      ['N-ABB-DC-TPS','ABB, DC Traction Power Supply, Transformer-rectifier groups. Where do the secondary circuits enter the bridge groups?'],
      ['P-NSW-TPS','Transport for NSW TS 03792, §§8.6.1 and 8.6.3. Compare the project duty and thermal requirements with what a product photograph can establish.']
    ]
  },
  {
    title:'The rectifier cabinet under load',
    topics:['rectifier','rectifier-diode-stack','rectifier-cooling','rectifier-busbar','rectifier-cabinet'],
    construction:'In a three-phase full bridge, one diode group connects to the positive bus and another to the negative bus. The conducting pair changes as the phase voltages cross. Heat must pass from the semiconductor junctions through their mounting interfaces to the cooling surfaces.',
    tradeoff:'A simple diode bridge converts AC into DC without a commanded firing sequence. It cannot by itself pass regenerative power back into the AC grid. Additional conversion equipment changes that capability.',
    lifecycle:'A plausible average DC reading can conceal a changed pulse pattern or uneven heating. Interpret waveform and temperature records against the same load, bridge arrangement and cooling conditions before comparing two cabinets.',
    readings:[
      ['EM02','PLECS, Three-Phase Diode Bridge Rectifier, Electrical model. Find the six voltage pulses and compare the effects of load type.'],
      ['N-REC-D','Sécheron REC-D, July 2026, PDF p. 6. In the cabinet photograph distinguish the diode blocks and cooling surfaces from the disconnect below.'],
      ['P-NSW-TPS','Transport for NSW TS 03792, §§8.6.1–8.6.2. Which loading and thermal questions require evidence for the whole rectifier set?']
    ]
  },
  {
    title:'Collecting current from a conductor rail',
    topics:['positive-rail','collector','study-collector','collector-positive-shoe'],
    construction:'The conductor rail is carried on insulated supports beside the running rails. A shoe moves on a compliant linkage so its contact face can follow the conductor while the vehicle moves. A flexible connection carries current past the moving joint.',
    tradeoff:'Top, side and bottom contact place different demands on geometry, coverings and the shoe mechanism. A collector designed for one face cannot be assumed compatible with a rail presenting another face.',
    lifecycle:'Contact wear, support alignment and changes in vehicle height can affect the same interface. Compare wear patterns across shoes and route locations with the documented contact geometry before assigning a cause.',
    readings:[
      ['EL01','Network Rail, How third rail works. Identify the independent functions of conductor rail and running rail.'],
      ['P11','Stemmann-Technik, 3rd Rail Current Collector. Compare the orientation of the shoe face in the available arrangements.'],
      ['EL02','Understanding Track Engineering, §3.12 and Figure 3.12. Trace positive collection in each arrangement and find which rails complete the return.']
    ]
  },
  {
    title:'Return current, rail potential and earth',
    topics:['grounding','negative-rail','study-return','running-rail-return','supply-return-terminal','collector-return-shoe','wheel-return'],
    construction:'Some railways return traction current through wheelsets and running rails. Others provide a separate negative conductor and return shoes. Return connections carry current back to the source, while protective bonding addresses voltages that can appear between accessible parts.',
    tradeoff:'An additional parallel path changes current sharing and potential differences. In a DC system, unintended current through surrounding structures can create corrosion concerns even when the train is receiving power.',
    lifecycle:'The same total current can coexist with quite different branch currents. Examine the actual return diagram, time-aligned measurements and evidence of changes at joints, bonds or adjacent works. A generic circuit cannot establish touch voltage.',
    readings:[
      ['EL02','Understanding Track Engineering, §3.12. Which arrangements use a separate return shoe rather than relying on wheel contact?'],
      ['https://openstax.org/books/university-physics-volume-2/pages/10-2-resistors-in-series-and-parallel','OpenStax, University Physics Volume 2, §10.2. Explain why two paths with equal terminal voltage may carry unequal currents.'],
      ['EL-RETURN','Siemens, Consulting and Planning, earthing and bonding discussion. Relate return routing to rail potential and stray-current assessment.']
    ]
  },
  {
    title:'The contact wire and the moving pantograph',
    topics:['overhead-contact-wire','overhead-support','pantograph','pantograph-base','pantograph-arms','pantograph-head'],
    construction:'The roof base locates the articulated frame. The head carries replaceable strips that slide along the wire as the arms accommodate changes in height. In a suspended catenary system the contact wire hangs from a supporting wire through droppers.',
    tradeoff:'Greater contact force can reduce some losses of contact while increasing mechanical interaction with the line. Head mass, suspension response and wire geometry must be considered together. The same visible overhead arrangement may carry AC or DC.',
    lifecycle:'Correlate strip wear and wire observations with route position, direction and vehicle identity. A repeated mark on many vehicles at one location suggests a different investigation from a defect confined to one head.',
    readings:[
      ['EL03','Siemens, Contact lines, AC and DC system sections. What can overhead collection tell you about the electrical supply type?'],
      ['https://www.schunk-group.com/transit-systems/en/products/contact-strip','Schunk, Contact strips for railway applications, carbon-based and sintered strips. Compare the stated wear and material considerations.'],
      ['EL10','Network Rail, Electrification Asset Usage Charge, overhead line component diagram. Identify which parts locate the wire and which carry it between supports.']
    ]
  },
  {
    title:'Transforming and controlling power on the train',
    topics:['supply-conversion','study-onboard-transformer','study-converter','study-drive','onboard-transformer','line-converter','line-converter-module','dc-link','inverter-power-module'],
    construction:'In the AC example the traction transformer feeds a controlled line converter. A DC link with energy storage separates that input stage from the inverter switches, which produce the electrical waveform for the motor. A DC-fed vehicle can have a different input stage.',
    tradeoff:'Modular power stages can serve several drive groups and ease replacement, but their cooling, control and shared DC connections create dependencies. Losing one converter module and losing a shared supply can produce different patterns of unavailable drives.',
    lifecycle:'Compare the converter variant, thermal history and event times on both sides of the DC link. The presence of DC voltage cannot establish motor torque, and a rotating drive and linear motor transfer force through different mechanical paths.',
    readings:[
      ['P04','Siemens, MoComp Traction Converters, phase modules and complete converter units. Which interfaces remain to be integrated in each case?'],
      ['E02','ABB Review 1/2012, Traction transformation, Figures 2 and 4. Contrast the conventional AC drive path with the proposed cascade.'],
      ['P02','Railway Technical Research Institute, Short-primary Type Linear Induction Motors, IEC 62520 overview. Identify which drive assumptions change when the secondary is on the guideway.']
    ]
  },
  {
    title:'From braking demand to the rail surface',
    topics:['wayside-resistor','onboard-braking-resistor','adhesion-sander','adhesion-brake','axle-disc-brake','trailer-disc-equipment','brake-control'],
    construction:'A drive can convert vehicle motion into electrical energy. Where the supply cannot receive it, an equipped train may dissipate electrical energy in a resistor. A friction brake instead clamps pads onto a disc, and the braking force reaches the track through rolling contact.',
    tradeoff:'An onboard resistor travels with the vehicle and adds cooling demand. A wayside device depends on the electrical path to the train. Neither arrangement determines the available adhesion, which can change rapidly along a route.',
    lifecycle:'Distinguish a recorded brake request from the wheel response, pad wear and energy transfer. Low adhesion can affect friction and electric braking together. Sand delivery and wheel-slide protection influence different parts of that interaction.',
    readings:[
      ['P12','Cressall, Resistors for rail traction, Dynamic braking. Compare the destinations of electrical energy when another train can or cannot receive it.'],
      ['N-AXLEACT-WZT','Knorr-Bremse P-1265, p. 3. Find the axle-mounted application and distinguish its disc arrangement from the wheel-mounted examples.'],
      ['H01','RSSB, Adhesion, ADHERE research and adhesion framework. Which evidence would be needed to judge a mitigation on another route?']
    ]
  },
  {
    title:'How a trailer bogie carries the body',
    topics:['secondary-suspension','trailer-bogie','trailer-wheelsets','trailer-primary','trailer-frame','trailer-secondary','trailer-body-interface','trailer-longitudinal'],
    construction:'The body rests on the secondary suspension above the bogie frame. The frame distributes vertical load into primary elements at the axleboxes, then through bearings and wheels to the rails. Separate links and guides transmit horizontal forces while allowing required relative movement.',
    tradeoff:'A compliant vertical path improves isolation from some disturbances. The design also has to control lateral motion, body height and clearance under load. Inboard axle bearings change the available space for brake and suspension equipment.',
    lifecycle:'Trace uneven body height through both suspension stages before attributing it to a spring. Compare loading, air-spring condition, measured heights and evidence of wheel or bearing changes on the same vehicle configuration.',
    readings:[
      ['N-SF7-OEM','Siemens, first Thameslink bogie, description of the SF7000 design. Which claimed benefits of lower weight would require evidence from service?'],
      ['N-SF7-TRAILER','Hirtenlechner, SF7000, PDF p. 11. Trace the vertical path through the trailer bogie drawing and find the separate longitudinal connection.'],
      ['https://patents.google.com/patent/DE202011110308U1/en','DE202011110308U1, Figure 1 and component legend. Distinguish the air chamber from the stop. This filing illustrates a separate design, with no claim of installation on the SF7000.']
    ]
  },
  {
    title:'A radio path from train to fixed network',
    topics:['train-radio','radio-antenna','wayside-radio','communications-router'],
    construction:'The vehicle antenna and feeder connect the onboard transceiver to the radio path. A wayside radio bridges that path to fixed communications equipment. Routing between networks and handling the application message are further functions along the chain.',
    tradeoff:'Overlapping coverage can help a moving vehicle change its serving radio. Two radio paths may still depend on the same backhaul, power supply or destination application.',
    lifecycle:'Separate evidence of radio association from message delivery. Compare application timestamps with vehicle position, radio changes and fixed-network availability before blaming a coverage gap. A planning diagram establishes no measured coverage.',
    readings:[
      ['S06','Mitsubishi Electric, Radio Train Control Systems, wayside and onboard equipment. Which component exchanges position information?'],
      ['CM14','Westermo, CBTC Communication Solutions for Rail, Trackside backbone system. Follow the radio connection into the fixed network.'],
      ['T05','Cisco, Rail CBTC architecture, Wayside Wireless Network and Wayside Access Network. Identify shared dependencies in this reference architecture.']
    ]
  },
  {
    title:'Messages, calls and recorded evidence on a train',
    topics:['passenger-info','pa-intercom','cctv'],
    construction:'A passenger information controller distributes content to displays and audio equipment. An intercom adds a return speech path to a person handling the call. A camera may send a live stream to one endpoint and a recording to another.',
    tradeoff:'Shared networks reduce duplication while introducing common dependencies. A legible display can continue to show cached content when live updates stop. Available video can coexist with a gap in retained recordings.',
    lifecycle:'Compare message source times with actual display and audio observations. Trace a test call across both directions and compare a live scene with a time-matched recording when reviewing acceptance evidence. Retention and access rules depend on the operator.',
    readings:[
      ['T10','AMiT, Passenger information system, control and data layer. Trace how a message reaches visual and audio outputs.'],
      ['CM12','Zenitel, Communications for rolling stock, passenger and crew communication examples. Which links must work in both directions?'],
      ['OC17','TransLink, Step inside the SkyTrain Control Centre, interview on the communications desk. Who answers a passenger intercom and who makes announcements?']
    ]
  },
  {
    title:'Train networks and the boundaries of a service',
    topics:['train-network','communications-system','fiber-patch-panel','optical-transceiver','onboard-ethernet-gateway','communications-power','tcms'],
    construction:'The train control and management system exchanges subsystem data across vehicle and consist networks. A gateway connects systems with different interfaces. In an optical link a patch panel routes fibres passively, while powered transceivers convert signals at the ends.',
    tradeoff:'A shared backbone can carry several services. Logical separation still leaves shared hardware dependencies. When consists are joined, application identities and the network’s view of the formation must agree.',
    lifecycle:'A link indication only describes part of the path. After a formation change or equipment replacement, compare discovered vehicle order, power availability and an end-to-end application observation at the intended vehicle.',
    readings:[
      ['T04','Škoda, TCMS master control system, subsystem overview. Which functions exchange information with the vehicle controller?'],
      ['CM03','Westermo, Automatic network inauguration, inter-consist communication and backbone configurations. What changes when two consists are coupled?'],
      ['CI06','Crossrail Learning Legacy, Integration tests for Crossrail station services, physical, software and indirect interfaces. Apply these categories to a train network as a comparison of methods.']
    ]
  },
  {
    title:'Automatic protection, driving and supervision',
    topics:['atp','ato','ats','train-control','zone-controller','cbtc'],
    construction:'In a communications-based example, onboard equipment reports train state to wayside equipment. Protection supervises movement constraints, automatic operation manages the driving task within those constraints and traffic supervision uses reports from many trains to manage the service.',
    tradeoff:'A shared control-centre display can help staff relate a service delay to a station event. Display agreement can also hide a common data source. The allocation of functions between vehicle, wayside and central equipment depends on the specific system.',
    lifecycle:'Use time-aligned records to distinguish a stale supervisory picture from a changed driving or protection state. After software changes, compare interface definitions and test evidence across the affected onboard and wayside versions.',
    readings:[
      ['S09','Alstom, Advanced urban network control, Urbalis Vision modules. Separate train supervision, fixed equipment management and communications.'],
      ['S06','Mitsubishi Electric, Radio Train Control Systems, Wayside Equipment and Onboard Equipment. What data travels in each direction?'],
      ['S16','European Commission, Subsystems and Constituents of the ERTMS, ATO. Compare the role of protection in this European example with the urban arrangement.']
    ]
  },
  {
    title:'Measuring movement between position references',
    topics:['balise','tachometer','accelerometer','odometry'],
    construction:'An axle sensor measures rotation. The odometry function uses a wheel scale to estimate travel, while accelerometers measure changes in motion through a different physical principle. A recognised track reference can constrain the accumulated position estimate.',
    tradeoff:'Wheel measurements are responsive but sensitive to rolling diameter and slip. Integrating acceleration introduces drift from bias. Combining measurements adds information and requires common timing, alignment and uncertainty assumptions.',
    lifecycle:'After wheel reprofiling, compare the recorded wheel dimensions and calibration basis with observed distance between independent references. Check whether the discrepancy grows steadily with distance or coincides with a traction or braking event.',
    readings:[
      ['S19','Digitale Schiene Deutschland, Sensors for Relative and total Localization. Identify the difference between relative sensing and an absolute reference.'],
      ['T07','DLR, Onboard Train Localization with Track Signatures, PDF p. 2. Find the wheel-slip problem and identify an independent measurement.'],
      ['S20','ERA SUBSET-023 v4.0.0, PDF p. 27, train position confidence interval. Why is a reported position alone insufficient to describe uncertainty?']
    ]
  },
  {
    title:'From a moving switch to a route indication',
    topics:['interlocking','point-machine','lineside-signal'],
    construction:'A point machine moves switch rails through a drive connection. A detection mechanism reports a defined end condition. Interlocking logic combines route conditions and other evidence before an indication is presented through the applicable signalling system.',
    tradeoff:'A compact integrated machine can combine movement and detection. A long turnout may have several drives and separate detection locations. More observation points add interfaces whose identity and correspondence must remain clear.',
    lifecycle:'After a renewal, evidence of local movement and evidence that the intended remote indication corresponds to that movement answer different questions. The Dalwhinnie investigation is a useful case for tracing the gap between them.',
    readings:[
      ['S21','Network Rail, Signals explained. Which information does a signal communicate and which equipment determines route availability?'],
      ['PM03','Voestalpine, UNISTAR ELP end position detector, detector rods. Which physical parts does the example monitor?'],
      ['RDX01','RAIB report 10/2022, Dalwhinnie, summary of findings. Trace how the displayed condition diverged from the physical crossover.']
    ]
  },
  {
    title:'What a section detector actually observes',
    topics:['train-detection','track-circuit','axle-counter','fixed-block'],
    construction:'A track circuit uses the electrical properties of a rail section and the effect of wheelsets on that circuit. An axle counter instead evaluates directional events at defined boundaries. Each arrangement presents a section status to other equipment.',
    tradeoff:'A section indication compresses a distributed physical situation into a small amount of information. Shorter sections can give finer location detail while introducing more boundaries, interfaces and maintenance evidence.',
    lifecycle:'A recorded occupied indication may persist when the expected train has moved on. Compare the timing, equipment status and neighbouring observations with the applicable system design. A count difference alone cannot assign the cause.',
    readings:[
      ['S13','Network Rail, Track circuits explained, What are track circuits? Identify the electrical observation on which section status depends.'],
      ['S14','Voestalpine, UniAC[1] Axle Counting System. Distinguish wheel detection from monitoring of the sensors themselves.'],
      ['S15','European Commission, ETCS Levels and Modes, ETCS Levels. Compare the two illustrated Level 2 arrangements and locate train detection in each.']
    ]
  },
  {
    title:'Movement limits, uncertainty and braking evidence',
    topics:['movement-authority','moving-block','braking-curve','train-integrity'],
    construction:'An authority describes permitted movement within a particular signalling system. A separation calculation may need evidence of the preceding train’s rear as well as the following train’s location. Supervision uses a prediction of braking performance together with the applicable movement constraints.',
    tradeoff:'More frequent position reports can refine location estimates. The benefit depends on report quality, train completeness and the uncertainty allowed for both ends of the train. A headway estimate that omits these factors is incomplete.',
    lifecycle:'Compare position confidence, train configuration and the version of the braking data behind a recorded prediction. A prediction, a commanded brake response and a measured deceleration are separate pieces of evidence.',
    readings:[
      ['S12','Birmingham Centre for Railway Research and Education, The railway is full, moving-block discussion. Which terms change as speed changes?'],
      ['S20','ERA SUBSET-023 v4.0.0, Movement authority and Train integrity entries. What claim does each term express?'],
      ['S07','European Union Agency for Railways, Braking curves, introduction and simulation tool notes. Distinguish supervision calculations from the train’s physical braking system.']
    ]
  },
  {
    title:'ETCS levels and the information path',
    topics:['etcs-level-1','etcs-level-2','rbc','etcs-onboard','leu','gsm-r-frmcs'],
    construction:'A controlled Eurobalise can receive information through a lineside electronic unit and pass a telegram to the train at a specific location. A Level 2 radio block centre exchanges train reports and movement information through radio. The onboard equipment supervises movement between updates.',
    tradeoff:'Transmission at a fixed location and continuing radio communication have different infrastructure and timing dependencies. The ETCS level alone does not define the driving mode, radio generation or where completeness is established.',
    lifecycle:'When reviewing a migration, identify the applicable specification baseline, radio equipment, application versions and trackside compatibility evidence. Under the 2023 European definitions, Level 2 includes arrangements that previously carried different level labels.',
    readings:[
      ['S15','European Commission, ETCS Levels and Modes, ETCS Levels and ETCS Modes. Separate the infrastructure arrangement from the operating mode.'],
      ['S16','European Commission, Subsystems and Constituents of the ERTMS, Eurobalise, LEU and Radio Block Centre. Draw two paths for information to reach the onboard computer.'],
      ['S20','ERA SUBSET-023 v4.0.0, entries on radio block centre and movement authority. Identify the scope of each term before comparing projects from different baselines.']
    ]
  },
  {
    title:'Comparing generations of train-to-wayside communication',
    topics:['seltrac','seltrac-loop','seltrac-g9','loop-pickup','loop-interface'],
    construction:'In the historical loop example an onboard pickup couples to a cable between the rails. The wayside interface connects that local exchange to fixed computing equipment. A radio-based arrangement uses different train and trackside interfaces to carry messages.',
    tradeoff:'Loop infrastructure follows the track physically. A radio system depends on coverage and handover between serving areas. Moving computing functions to a virtualised platform is a separate design choice from changing the transmission medium.',
    lifecycle:'Compare dated configuration records, field installation evidence and project acceptance records. A proposal, an announcement of a product generation and evidence of a commissioned local installation describe three different milestones.',
    readings:[
      ['S03','SFMTA, Computers and Cables, description of the existing communication network. Locate the short-range link and the fixed cable portion.'],
      ['S04','Hitachi Rail, Signaling at InnoTrans 2026, SelTrac G9 paragraph. Which claim concerns the computing platform?'],
      ['S02','SFMTA board material, 21 April 2009, PDF p. 20, item 8. Compare the proposed change of communications medium with the evidence needed to establish completion.']
    ]
  }
];
