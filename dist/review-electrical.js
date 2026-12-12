// These observations distinguish what is visible, what the circuit assumes,
// and what would need a separate study of a particular railway.
export const NEW_SOURCES = [{
  id:'EL-RETURN',title:'Earthing and bonding for rail electrification',
  publisher:'Siemens Mobility',
  url:'https://www.mobility.siemens.com/global/en/portfolio/rail-infrastructure/electrification/planning-and-consulting.html',
  description:'Find the discussion of traction current return on the line and in depots, rail potential, touch voltage and DC stray current.',
  scope:'Overview of the engineering questions. A project needs its own return circuit, earthing and bonding study.'
}];

export const NOTES = {
  utility:{
    observe:'Trace the incoming connection to the AC switchgear. In the DC examples the electricity arrives here as AC and changes form inside the substation.',
    limit:'One incoming line represents a supply interface. To assess continuity, find the actual feeder routes, independent sources and common points of failure.',
    sources:['P01','P-NSW-TPS']
  },
  'ac-switchgear':{
    observe:'Find the three supply poles and the mechanism that operates them. The cable connections and busbars belong to the power circuit. Controls have their own circuit.',
    limit:'Count poles for the circuit in question. A three-phase incoming assembly and a single-phase traction feeder can both belong to the same AC railway.',
    sources:['E01','S-ZS1-ZONES']
  },
  transformer:{
    observe:'Compare the primary and secondary traces at 0° and 90°. In this ideal example the induced voltage follows how fast the flux changes.',
    limit:'The principle diagram uses a single phase and a 2:1 ratio. The separate three-limb model illustrates construction and does not specify that ratio.',
    sources:['EM01','E02']
  },
  rectifier:{
    observe:'Compare a handover with the next peak. The upper diode connects the highest phase to the positive bus and the lower diode returns current to the lowest phase.',
    limit:'The six-pulse diagram assumes an ideal bridge. A real traction rectifier may combine several bridges. Diode count and cabinet count need separate evidence.',
    sources:['EM02','N-REC-D']
  },
  'dc-switchgear':{
    observe:'Follow one outgoing feeder back to the DC bus. Several feeders can share a source while each serves a different electrical section.',
    limit:'A feeder boundary can cross a station or signalling boundary. Trace the actual feeding and sectioning diagram before assigning the effect of a supply loss.',
    sources:['P01','P-NSW-TPS']
  },
  breaker:{
    observe:'Separate three events in the mechanism. Protection detects a condition, the drive parts the contacts and the interruption system extinguishes the arc.',
    limit:'A contact position indication does not establish the voltage throughout the section. Other feeds, stored energy and train contributions require separate consideration.',
    sources:['EL06','P-NSW-TPS','P01']
  },
  'wayside-resistor':{
    observe:'In the DC braking example, change the destination from a receiving train to the resistor. The train still sends energy to the line, but the last conversion is now to heat.',
    limit:'A resistor has a thermal duty. Its presence alone cannot tell you how much power it can accept or for how long.',
    sources:['P12','EL07']
  },
  grounding:{
    summary:'Protective bonding and traction return fulfil different functions that must be designed together.',
    details:[
      'The normal return carries current back to the traction source. Protective bonding connects designated conductive parts as part of the electrical protection design.',
      'A study of rail potential, touch voltage and stray current determines which connections and protective measures are appropriate. The simplified circuit leaves out that design.'
    ],
    observe:'Start at the train and follow the cyan return to the source. Compare that path with a cabinet enclosure whose electrical protection must be considered separately.',
    limit:'The earth symbol cannot substitute for a return-circuit drawing. In DC systems, unintended parallel paths can carry stray current.',
    sources:['EL-RETURN','EL02']
  },
  'facility-transformer':{
    observe:'Compare the small building supply with the traction branch. Lighting, controls and cooling can need power even while no train is drawing traction current.',
    limit:'The auxiliary supply can share an upstream source with traction. A separate transformer alone cannot establish independence during an outage.',
    sources:['F18','P-NSW-TPS']
  },
  disconnect:{
    observe:'Locate the separation point and the feeder breaker as distinct functions. The selected off-load switch provides a gap. The breaker has the fault-interruption duty.',
    limit:'A similar symbol on another railway may refer to a device with a different switching duty. A diagram or indication cannot establish a safe work condition.',
    sources:['P-OFFLOAD','P-NSW-TPS']
  },
  'positive-rail':{
    observe:'In the third-rail example, trace the conductor to the supply shoe, then follow the separate return through the wheels. Change to fourth rail and look for the second shoe.',
    limit:'Conductor position varies. The model uses a side contact, while Network Rail describes a top-contact arrangement on its third-rail network.',
    sources:['EL01','EL02','P11']
  },
  'negative-rail':{
    observe:'Find the second shoe on the train and trace its conductor to the substation return terminal. Compare with the running-rail return in the third-rail case.',
    limit:'The model stacks the conductors to make both visible. The London Underground example places its negative conductor between the running rails. Polarity does not establish touch voltage.',
    sources:['EL08','EL02','EL-RETURN']
  },
  collector:{
    observe:'Look for the shoe face at the conductor. Mechanical support holds the contact surface in place while the electrical connection carries current into or out of the vehicle.',
    limit:'A shoe is one contact point. How a particular train traverses conductor gaps depends on the spacing and electrical grouping of its collectors.',
    sources:['P11','EL08']
  },
  'substation-control':{
    observe:'Follow a remote request towards local switchgear, then look for a separate returned position and a measured quantity such as feeder current.',
    limit:'A command acknowledgement may confirm receipt before the apparatus moves. Indication quality and source time matter when comparing the observations.',
    sources:['P-NSW-TPS','P01','O02']
  },
  'control-battery':{
    observe:'Trace the charger supply and the battery output separately. On loss of normal auxiliary power the battery can still support designated controls and indications.',
    limit:'The cited four-hour minimum belongs to the Transport for NSW example. The load list, switching duties and battery condition affect available duration.',
    sources:['P-NSW-TPS']
  },
  'network-overview':{
    observe:'Pick one train, then change overlays. Its service uses track, a power circuit and information services. Each relationship reaches a different set of assets.',
    limit:'The overview changes what it highlights. The power example uses parked trains as loads and the movement example compresses a trip into two legs.',
    sources:['NET01','P01','O01']
  },
  'network-route':{
    observe:'Follow one running track through all three stations. Look for the junction towards the depot and the connection beyond the final platforms.',
    limit:'Connecting two tracks makes a route physically possible. Its use also depends on the layout, train detection, route protection and operating arrangements.',
    sources:['K01','K12','S10']
  },
  'network-station':{
    observe:'At the middle stop, locate the two outside platforms and their footbridge. Each train serves a different platform while both use the same station.',
    limit:'The overview shows the passenger paths in outline. It omits the dimensions, step-free routes and passenger demand needed for an accessibility or capacity assessment.',
    sources:['NET04','F03','N09']
  },
  'network-turnback':{
    observe:'Compare the train length with the straight track beyond the last junction. Clearing the junction allows a different route to be set for a return trip.',
    limit:'The trains stop at the platforms in this animation. The tail track illustrates space for reversal. It cannot establish stopping margins, route release or turnback time.',
    sources:['NET-TAIL','K12','S10']
  },
  'network-train':{
    observe:'Watch both trains pause at the middle station. The vehicles move in opposite directions, with a separate running track under each one.',
    limit:'The illustrated dwell is a teaching pause. A timetable would need measured passenger exchange times, operating constraints and a train performance model.',
    sources:['P10','T04','NET01']
  },
  'network-depot':{
    observe:'From the depot entry follow the tracks to the workshop, wash and storage roads. Ask which facilities must accommodate a longer replacement train.',
    limit:'TransLink’s Edmonds example describes an extended cleaning and inspection facility. Its dimensions and layout do not define the fictional depot shown here.',
    sources:['NET02','O13']
  },
  'network-maintenance':{
    observe:'Find the enclosed workshop and the adjacent wash gantry. One provides access for inspection and repair, while the other positions cleaning equipment around the train.',
    limit:'Equipment access, work protection, inspection evidence and subsequent release are separate questions even when they involve the same vehicle.',
    sources:['O04','O06','O11']
  },
  'network-stabling':{
    observe:'Locate the two parked trains and trace both roads back towards the yard throat. A common approach can constrain simultaneous arrivals and departures.',
    limit:'Counting parked vehicles gives a snapshot. Usable storage depends on clear lengths, train formations, access and the order in which vehicles are needed.',
    sources:['O13','NET02','NET05']
  },
  'network-control-centre':{
    observe:'In Information links, follow the station backbone and the separate branches to power and depot functions. Identify what each local system must report.',
    limit:'The location of a desk does not establish the allocation of control authority. The example separates the buildings even though some real operations share a site.',
    sources:['O01','O02','NET02']
  },
  'network-substation':{
    observe:'Trace both connections to each train. Each load branches from the same outgoing feeder and returns to a common return conductor.',
    limit:'Parallel branches do not imply equal current or equal terminal voltage. Train demand and line impedance influence the distribution.',
    sources:['P01','EL07']
  },
  'network-telecommunications':{
    observe:'The violet diamonds identify links. At a station, distinguish the transport path from the devices that generate passenger information or report plant status.',
    limit:'One line can represent many services. The diagram leaves bandwidth, physical diversity, message direction and command permissions unspecified.',
    sources:['O02','F20','T05']
  },
  'supply-conversion':{
    observe:'Keep the drive type fixed and compare all four supplies. For each case identify the collector, the first conversion on the vehicle and the route back to the source.',
    limit:'The examples assume a particular DC link and motor inverter. A compatible collection method alone cannot establish that a fleet can run on another railway.',
    sources:['EL01','EL02','EL03','E02','P04']
  },
  'study-collector':{
    observe:'Compare overhead DC with third rail. The cited systems can both use nominal 750 V DC, yet one uses a roof-mounted pantograph and the other uses shoegear.',
    limit:'The example voltages belong to the cited networks or design criteria. Collector type does not uniquely determine supply voltage or frequency.',
    sources:['EL01','EL09','EL03']
  },
  'study-onboard-transformer':{
    observe:'In the overhead AC example follow the path from pantograph to the primary winding, then back through wheelsets and rails. Pick up the secondary path separately at the line converter.',
    limit:'The two windings exchange energy through changing magnetic flux. A conducting path through the magnetic core would misrepresent this two-winding arrangement.',
    sources:['E02','EM01']
  },
  'study-converter':{
    label:'DC link and supply conversion',
    observe:'Locate the DC link upstream of the motor inverter. Changing from overhead DC to overhead AC adds a transformer and a line conversion stage ahead of it.',
    limit:'A DC-link capacitor smooths voltage and stores some energy. Its presence does not establish a braking-energy storage capability for the whole train.',
    sources:['E02','P04','EL07']
  },
  'study-drive':{
    observe:'Hold the supply fixed and switch propulsion. Trace the motor inverter to the rotating machine and axle drive, or to the linear motor facing the reaction rail.',
    limit:'The reaction rail couples magnetically to the linear motor. It does not replace the conductor or the return path in the selected supply circuit.',
    sources:['P02','P03','P04']
  },
  'study-return':{
    observe:'Start on the return side of the train. In the fourth-rail case follow the second shoe. In the other cases follow the wheelset connections to the running rails.',
    limit:'The illustrated rails show the principal path. Parallel return conductors, cross-bonding and signalling interfaces depend on the installation.',
    sources:['EL02','EL04','EL05','EL-RETURN']
  },
  'transformer-core':{
    observe:'Locate the closed magnetic path through the limbs and yokes. In the principle diagram, compare the changing flux with the two winding voltages.',
    limit:'For sinusoidal excitation, induced voltage peaks as flux passes through zero. A flux maximum corresponds to zero rate of change, even though the core is magnetised.',
    sources:['EM01']
  },
  'transformer-primary-winding':{
    observe:'Find the winding connected to the source. Compare its voltage with the secondary voltage at the same instant away from a zero crossing.',
    limit:'Primary means the input winding for the operating case under discussion. A step-up transformer can have fewer turns on the primary than on the secondary.',
    sources:['EM01']
  },
  'transformer-secondary-winding':{
    observe:'Trace the output to the rectifier AC terminals. The secondary voltage still alternates even when the substation supplies a DC railway.',
    limit:'A turns ratio gives the ideal winding voltage ratio. Loaded terminal voltage also depends on winding impedance and load current.',
    sources:['EM01','N-ABB-DC-TPS']
  },
  'transformer-tank':{
    observe:'Compare the outer cooling surfaces with the active assembly inside. Then open the cast-coil example to see a different approach to insulation and cooling.',
    limit:'The external outline does not identify the coolant, circulation method, permitted temperature rise or continuous rating.',
    sources:['P01','N-ABB-HITPLUS']
  },
  'transformer-bushing':{
    observe:'Look where each conductor crosses the metal enclosure. The surrounding insulation separates the live connection from the tank.',
    limit:'Counting the visible connections cannot establish the winding connections. A terminal diagram is needed to identify phases, neutral points and taps.',
    sources:['P01','N-ABB-DC-TPS']
  },
  'rectifier-diode-stack':{
    observe:'Pause the six-pulse bridge at a peak, then advance 60°. Identify which of the two conducting legs has changed.',
    limit:'Each diode symbol represents a circuit function. A real bridge arm can contain several devices and its current transfer can take a finite interval.',
    sources:['EM02','N-REC-D']
  },
  'rectifier-cooling':{
    observe:'Follow the heat path from each conducting device to the finned metal and surrounding air. Compare the vertical air path in the REC-D example.',
    limit:'The flow markers show the direction of convection. They convey no value for air speed, junction temperature or permissible overload.',
    sources:['N-REC-D']
  },
  'rectifier-busbar':{
    observe:'Use the bridge drawing to distinguish three AC phase connections from the two shared DC poles. Each output pole remains connected to the same set of diode terminals.',
    limit:'A physical busbar can join several devices. The number of visible bars cannot establish the pulse number or the winding arrangement.',
    sources:['EM02','N-ABB-DC-TPS']
  },
  'switchgear-pole':{
    observe:'Compare the single feeder path in the DC example with the three phase paths in the medium-voltage AC cubicle.',
    limit:'A pole describes one switched conductor. A three-phase incoming cubicle and a single-phase traction feeder serve different circuit positions.',
    sources:['EL06','S-ZS1-ZONES','E01']
  },
  'switchgear-busbar':{
    observe:'Trace the common conductor along the lineup and the branch through one breaker. See how other branches can share that bus.',
    limit:'An open branch breaker does not establish that the bus or the cable side is de-energised. The schematic omits other possible sources.',
    sources:['S-ZS1-ZONES','P01']
  },
  'switchgear-drive':{
    observe:'Follow the drive linkage towards the contacts. Compare its mechanical role with the current path through the pole.',
    limit:'A trip command, contact movement and interruption of current are distinct events. A linkage animation cannot demonstrate a fault clearing time.',
    sources:['EL06','S-ZS1-ZONES']
  },
  'breaker-arc-chute':{
    observe:'In the DC example, find the arc chute above the contacts. An arc can carry current across the opening gap while interruption is in progress.',
    limit:'Steady DC lacks the periodic current zeros of an AC waveform. The illustrated air-break arrangement is specific to this breaker family.',
    sources:['EL06']
  },
  'overhead-contact-wire':{
    observe:'Trace the lower wire across a span and locate the contact strip beneath it. Above it, compare dropper lengths near the supports and at midspan.',
    limit:'The messenger and droppers belong to the suspended arrangement shown here. Wire geometry alone cannot distinguish AC from DC supply.',
    sources:['EL10','EL03']
  },
  'overhead-support':{
    observe:'Trace the mechanical load from the wires through the cantilever to the mast. Identify where insulation separates the live assembly from its support.',
    limit:'The visible support spacing is illustrative. Actual geometry has to accommodate alignment, tension, temperature and movement of the collector.',
    sources:['EL10','EL03']
  },
  'running-rail-return':{
    observe:'Follow the return path from the wheelset into the running rails. Switch to fourth rail and locate the separate contact shoe that carries normal return current there.',
    limit:'Return current need not divide equally between the rails. Bonding, parallel conductors and the location of connected substations influence the distribution.',
    sources:['EL04','EL05','EL-RETURN']
  },
  'ac-feeder-switchgear':{
    observe:'Trace the outgoing AC feeder from the traction transformer to the contact line. Compare its position with the incoming three-phase equipment.',
    limit:'The single outgoing pole belongs to this conventional example. A feed with an additional negative feeder requires a different circuit diagram.',
    sources:['E01']
  },
  'supply-return-terminal':{
    observe:'Start at the return terminal and work back to the train. In the DC example this terminal joins the rectifier negative bus. In AC it connects into the transformer circuit.',
    limit:'The AC terminal has no fixed negative polarity. A traction return connection also does not imply that it is at earth potential.',
    sources:['N-ABB-DC-RETURN','E01','EL-RETURN']
  },
  'rectifier-cabinet':{
    observe:'Compare the upper heat sinks and semiconductor assemblies with the lower disconnect compartment. One region converts power and the other changes circuit connectivity.',
    limit:'The integrated disconnect is a feature of the selected REC-D arrangement. Its presence gives no basis for assigning it the interruption duty of a feeder breaker.',
    sources:['N-REC-D','EL06']
  },
  'cast-coil-transformer':{
    observe:'Use a side view to distinguish the cast winding assemblies, steel supports and open spaces for cooling. Compare the enclosed transformer example.',
    limit:'The manufacturer photograph establishes the external form. The separate district circuit illustrates one possible application and gives no winding specification for this unit.',
    sources:['N-ABB-HITPLUS','N-ABB-DC-TPS']
  },
  'cast-resin-columns':{
    observe:'Trace the external surface of a cast column from the lower support to the upper clamp. The resin surrounds the winding conductors.',
    limit:'Three columns cannot tell you how many secondary winding sets are present or whether they have a phase displacement for rectifier service.',
    sources:['N-ABB-HITPLUS','N-ABB-DC-TPS']
  },
  'transformer-clamp-frame':{
    observe:'Locate the top and bottom clamping members, then follow the lower frame to the feet that transfer weight to the support.',
    limit:'The frame outline provides no installation loads, bolt specifications, lifting points or vibration performance.',
    sources:['N-ABB-HITPLUS']
  },
  'transformer-external-links':{
    observe:'Orbit to follow the visible metal connections between insulated supports. Identify where a connection disappears behind the cast assembly.',
    limit:'Only part of each connection is visible. A manufacturer winding diagram is needed to establish the internal phase connections and terminal designations.',
    sources:['N-ABB-HITPLUS']
  },
  'transformer-feed-return':{
    observe:'Trace the DC loop from the rectifier positive bus through the feeder, train and running rails to the negative bus. Then identify the separate AC connections upstream.',
    limit:'A second train or an adjacent substation would change the current distribution. This single-train diagram cannot predict rail potential or feeder loading.',
    sources:['N-ABB-DC-TPS','N-ABB-DC-RETURN','EL-RETURN']
  },
  'substation-envelope':{
    observe:'Compare the panel joints and module boundaries with the rows of electrical bays inside the gallery study.',
    limit:'Building seams need not align with electrical sections. These two references show separate examples, so cabinet locations cannot be transferred from one to the other.',
    sources:['N-PLUTON-HALL','N-SIEMENS-ION-PREFAB']
  },
  'substation-gallery':{
    observe:'Follow the aisle along the cabinet fronts and note the changes in enclosure height. Use the power diagram to identify electrical functions independently of physical order.',
    limit:'Adjacent bays may serve different circuits. The photographs establish neither bus connections nor the clearances needed for access and maintenance.',
    sources:['N-PLUTON-HALL']
  }
};
