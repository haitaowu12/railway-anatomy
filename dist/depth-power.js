// A changed stage marks the premise of a thought experiment. Numerical examples are illustrative.
export const studies = {
  'utility': [
    'Utility feeders','Incoming AC bus','Rectifier groups',
    'Feeder capacity and supply diversity answer different questions. A second cable can carry extra load while still depending on the first cable’s source.',
    'Two incoming cables originate on the same upstream bus. How many feeds survive the loss of that bus?',
    'Both lose that source. If there is no independent supply, neither can deliver sustained power, even when both cables remain intact.',
    'A single-line diagram extending upstream of the site boundary reveals shared transformers and bus sections.',
    'P01','Where does the incoming utility interface end?',
    'Trace the medium-voltage supply to the rectifier group and identify which upstream connections the product overview leaves unspecified.',0
  ],
  'ac-switchgear': [
    'Three-phase supply','Switched branch','Transformer input',
    'Several outgoing circuits may share incoming conductors. Each branch forms a separate route from the common AC bus to a load, so the location of a break matters.',
    'Two transformers share a live bus. One branch opens and there is no backfeed. Which transformer loses that supply?',
    'Only the transformer downstream of the open branch loses its feed. The shared bus still offers a path to the other transformer.',
    'A branch schedule and time-aligned voltage records distinguish a local interruption from loss of the common bus.',
    'P01','What sits between the incoming network and the rectifier group?',
    'Find the medium-voltage switchgear description and compare its distribution role with the voltage conversion assigned to the transformer.',1
  ],
  'transformer': [
    'Alternating primary voltage','Changing core flux','Secondary AC voltage',
    'The same changing core flux links both windings in an ideal transformer. More turns link more flux in total, so the voltage ratio follows the turns ratio.',
    'An ideal transformer has 800 primary turns and 400 secondary turns. What does 600 V AC on the primary produce?',
    'The secondary has half as many turns, giving 300 V AC. Frequency stays the same because both windings experience the same flux cycle.',
    'A recorded voltage ratio is meaningful only with the winding connection and selected tap identified.',
    'EM01','Why does a smaller voltage ratio leave frequency unchanged?',
    'Follow the ideal transformer example in Chapter 6 and compare the changing flux common to both windings with their individual turn counts.',1
  ],
  'rectifier': [
    'Three AC phases','Diode pair selection','Pulsating DC',
    'As phase voltages trade places, different diode pairs carry the load. Each new pair keeps the output polarity the same while the instantaneous output voltage rises and falls.',
    'What ripple frequency would an ideal six-pulse bridge produce from a balanced 50 Hz supply?',
    'Six peaks occur during each supply cycle. At 50 cycles per second that gives 300 peaks per second, or a 300 Hz ripple.',
    'A comparison of input frequency and DC waveform helps distinguish expected ripple from an irregular pattern.',
    'EM02','How do six output peaks arise from three input phases?',
    'Compare the bridge diagram with the simulated waveforms and locate successive handovers within one complete AC cycle.',0
  ],
  'dc-switchgear': [
    'Rectifier output','Shared DC bus','Section feeders',
    'The common bus collects current from available conversion groups and distributes it among connected branches. Branch current depends on where trains draw or return energy.',
    'Two feeders draw 350 A and 250 A from a single bus. What current must the sole rectifier supply?',
    'With no other branches or storage, the currents add to 600 A. The feeder currents need not be equal even though they start at the same bus voltage.',
    'Simultaneous source and feeder measurements with consistent current directions support a meaningful current balance.',
    'P-NSW-TPS','Why distinguish a rectifier set from its outgoing feeders?',
    'Compare the rectifier sets and DC switchgear sections with the branches in the model and identify where their functions separate.',2
  ],
  'breaker': [
    'Rising circuit current','Contact and arc response','Current interruption',
    'In a DC circuit the magnetic field around inductive conductors stores energy. Current can continue through an arc after the contacts first separate.',
    'A recorder shows current after the contacts begin to part. Does this alone establish a failed interruption?',
    'Mechanical opening can precede current extinction. The subsequent current and voltage traces show whether interruption completed and how long it took.',
    'An event record with a common clock relates the trip signal and contact response to the eventual current zero.',
    'EL06','Which part of a fault waveform follows mechanical opening?',
    'Locate the opening-time and current-rise symbols in the UR brochure and compare their meanings with the model sequence.',1
  ],
  'wayside-resistor': [
    'Surplus braking energy','Resistive heating','Heat to surrounding air',
    'The resistor converts electrical energy to heat. Peak power describes how fast heat arrives, while pulse duration and cooling between trains determine how much accumulates.',
    'Two braking events deliver the same constant power for 10 and 20 seconds. Which deposits more energy?',
    'The longer event deposits twice the energy because energy equals power multiplied by time. The temperature rise also depends on heat lost during the event.',
    'A thermal history with event spacing and airflow gives more context than a peak power reading alone.',
    'P12','When does a resistor receive energy that another train could have used?',
    'Read the dynamic braking discussion and distinguish the receiving network from the alternative locations for braking resistors.',0
  ],
  'grounding': [
    'Return current','Parallel conducting paths','Rail and structure potentials',
    'A return conductor develops a voltage drop as current flows. Nearby conducting structures can acquire different potentials, and unintended connections may divert some current through them.',
    'Why could two points on one continuous return rail have different potentials?',
    'The rail has finite resistance. Under load a section carrying current develops a voltage difference along its length, even without a visible break.',
    'Engineering evidence includes the bonding design, rail-potential studies and stray-current observations for the relevant loading conditions.',
    'EL-RETURN','Why does an earthing study consider both voltage and current paths?',
    'Find the rail-potential, touch-voltage and stray-current topics and identify which relationships a single earth symbol omits.',1
  ],
  'facility-transformer': [
    'Auxiliary AC source','Building distribution','Cooling and control loads',
    'The building supply serves fixed equipment, some of which operates independently of train demand. A battery charger also couples this AC supply to the control system’s stored energy.',
    'Traction current falls to zero overnight. Why might the auxiliary meter still register consumption?',
    'Lighting, ventilation or battery charging may continue. The energy total reflects the loads on that particular meter, including services that run between trains.',
    'The metering boundary and auxiliary load schedule establish which services contribute to the recorded demand.',
    'P-NSW-TPS','Which building loads also support electrical equipment?',
    'Compare the loads listed in section 8.13 with the model and trace how one supports a separate DC function.',2
  ],
  'disconnect': [
    'Section boundary','Off-load separating device','Separated circuit branch',
    'A closed disconnector can carry substantial current through a low-resistance contact. Interrupting current introduces a different problem because an arc can bridge the widening gap.',
    'A catalogue gives a large continuous current rating. Does that establish fault-breaking capability?',
    'The rating describes heating while the device conducts. Fault interruption requires a separately specified switching duty and equipment designed for it.',
    'The device classification and approved circuit documentation establish its intended duty. A drawn gap cannot establish a safe work condition.',
    'P-OFFLOAD','What physical constraint does the thermal current rating describe?',
    'Compare the SW brochure’s off-load designation with its thermal current selection discussion and identify the duty represented by each.',1
  ],
  'positive-rail': [
    'DC feed point','Conductor rail resistance','Voltage at the shoe',
    'Between feed points the conductor has resistance. The voltage available at the train depends on current and the effective resistance of both outgoing and return paths.',
    'A simplified rail segment has 0.02 ohm resistance. What changes when current rises from 500 A to 1,000 A?',
    'The drop across that segment rises from 10 V to 20 V. The complete train supply calculation would also include the return path and any parallel feeds.',
    'Voltage observations at the substation and vehicle need matching times, train positions and current readings.',
    'EL01','Why might substation spacing vary across a third-rail network?',
    'Find Network Rail’s discussion of supply intervals and train service intensity, then relate the distance between feeds to the illustrated current path.',1
  ],
  'negative-rail': [
    'Vehicle return shoe','Dedicated conductor rail','Substation return connection',
    'A dedicated return rail gives traction current a designed route separate from the running rails. Its contact interface therefore matters to circuit continuity as much as the supply shoe.',
    'A model shows a good positive shoe contact but its only return shoe is clear of the rail. Can the intended circuit carry sustained traction current?',
    'The intended loop is incomplete. An actual train may have additional connected shoes or other paths that the single-contact model omits.',
    'Collector grouping and return-circuit drawings establish whether another contact can complete the same loop.',
    'EL02','Which rails perform both mechanical and electrical duties in each arrangement?',
    'Compare the third- and fourth-rail descriptions in section 3.12 with the location of the return shoe in the model.',0
  ],
  'collector': [
    'Conductor surface','Moving shoe contact','Vehicle supply cable',
    'The shoe follows changes in rail position while its electrical connection carries current. A small contact area or a contaminated interface can concentrate heating at the sliding surface.',
    'Two shoes carry equal current. One has twice the contact resistance. How do their local heating rates compare?',
    'Resistive heating equals current squared times resistance. At equal current the higher-resistance contact produces twice as much heat, although cooling affects the final temperature.',
    'Matching wear patterns with location and load records helps distinguish repeated local contact problems from general wear.',
    'P11','What does a shoe-position indication establish?',
    'Compare the collector deployment and position-sensing descriptions with the physical contact face and identify what would need separate electrical evidence.',1
  ],
  'substation-control': [
    'Remote request','Local equipment response','Returned indication',
    'A remote terminal unit exchanges commands and observations with the control centre. Independent feedback allows a display to distinguish a requested position from a reported one.',
    'A command is acknowledged one minute after the last position sample. Does that sample confirm the outcome?',
    'It predates the request. Even if its value matches the desired state, it cannot describe the response to the later command.',
    'Time stamps, signal quality and the point mapping from auxiliary contacts to indications help explain a mismatch.',
    'P-NSW-TPS','How does a position indication reach the operations control centre?',
    'Find the remote terminal unit and equipment inputs in section 8.15 and compare their direction of information flow with a control request.',2
  ],
  'control-battery': [
    'Stored battery charge','Control load demand','Available support time',
    'Control power has both a steady demand and brief switching demands. A battery supplies energy over time but must also maintain usable voltage during each short peak.',
    'Does a steady-load calculation of four hours guarantee four hours of control during a busy outage?',
    'Extra switching demands draw charge and can depress terminal voltage. An aged battery may also deliver less usable capacity than the calculation assumes.',
    'The load profile, capacity test history and discharge voltage trend help substantiate the claimed support period.',
    'P-NSW-TPS','What assumptions accompany the four-hour requirement in this example?',
    'Locate the battery-sizing language before section 8.13 and distinguish the static loads from the switching duties in the NSW design case.',1
  ],
  'supply-conversion': [
    'Line supply','Vehicle input conversion','DC link',
    'The line supply sets the first conversion task. The motor can use a similar inverter downstream of a suitable DC link even when trains collect electricity in different forms.',
    'Two vehicles have the same motor type. Can one collect overhead AC while the other draws from a DC rail?',
    'Yes, if each has the appropriate input equipment. In the conventional AC case a transformer and line converter prepare power for the DC link before the motor inverter.',
    'A vehicle electrical diagram identifies the input stage, rated supply and return arrangement for each configuration.',
    'E02','Which conversion stages lie between an AC line and the motor inverter?',
    'Follow the conventional train in Figure 2 to its DC link and compare the equipment upstream of that point with the DC arrangement.',0
  ],
  'study-collector': [
    'Line contact geometry','Collector engagement','Onboard input',
    'The collector must follow the conductor while the vehicle moves relative to the track. Its mounting, travel and contact direction define which surfaces it can reach.',
    'A roof pantograph and a side-contact shoe are designed for the same nominal DC voltage. Could the pantograph reach the side conductor?',
    'The contact surface lies outside the pantograph’s designed motion. Equal voltage leaves the mechanical interface and return arrangement unresolved.',
    'The conductor profile and collector movement envelope show whether a compatible contact is physically possible.',
    'P11','How does the contact direction affect the collector design?',
    'Compare the illustrated shoe variants with the side-contact model and identify the surface toward which each shoe moves.',1
  ],
  'study-onboard-transformer': [
    'Pantograph AC input','Magnetic coupling','Line converter supply',
    'Energy crosses the transformer through its magnetic field. The line side forms one electrical loop, and current from the secondary flows around a distinct loop containing the converter.',
    'If the converter stops drawing load current while the primary remains supplied, must primary current fall to zero?',
    'A real transformer still needs magnetising current and supplies internal losses. The load-related part can disappear while a smaller no-load current remains.',
    'A comparison of loaded and no-load records at the same supply voltage helps separate these contributions.',
    'E02','Which side of the onboard transformer includes the running rails?',
    'Trace the conventional input circuit in Figure 2 back to the line supply and then trace the separate converter circuit.',2
  ],
  'study-converter': [
    'Input converter power','DC-link energy balance','Inverter demand',
    'A DC-link capacitor can take up a short mismatch between incoming and outgoing power. Adding charge increases its voltage, which makes link voltage a useful clue to the energy balance.',
    'The input converter briefly supplies more power than the inverter draws. With no other load, what happens to link voltage?',
    'The surplus increases the energy stored in the capacitor and voltage rises. Control response and other energy paths determine how long the rise continues.',
    'Synchronized link voltage and converter power records show whether the mismatch is transient or sustained.',
    'E02','Where can energy accumulate between electrical conversion stages?',
    'Find the DC link between the converters in the conventional circuit and identify the components on either side that affect its energy balance.',1
  ],
  'study-drive': [
    'Inverter phase currents','Travelling magnetic field','Linear thrust',
    'A linear induction motor creates a magnetic field that travels along the vehicle. Relative motion between that field and the reaction rail induces currents whose interaction with the field produces thrust.',
    'What happens to ideal induction thrust as the speed of the travelling field relative to the reaction rail falls to zero?',
    'The rail sees progressively less change in the field. At zero relative speed the ideal induced current and associated thrust vanish.',
    'Air-gap measurements and the relationship between inverter frequency and vehicle speed help interpret a change in thrust.',
    'P02','Which part of a short-primary linear motor moves with the train?',
    'Identify the location of the primary coil in the RTRI description and compare its partner on the guideway with a rotary motor’s rotor.',1
  ],
  'study-return': [
    'Train return terminal','Shoe or wheel interface','Source return terminal',
    'Current needs a complete circuit even when a diagram stops at the vehicle boundary. The choice of return conductor changes which train-to-track contacts form part of that circuit.',
    'A diagram changes from third rail to fourth rail but keeps the train return connected only to the wheels. What is missing?',
    'In the illustrated fourth-rail system the negative conductor needs a matching return shoe and vehicle connection. Adding the extra rail alone does not complete the new route.',
    'A return schematic shows where collector groups, wheelset connections and substation terminals actually join.',
    'EL02','Where does the return current leave the train in each DC system?',
    'Read the two conductor-rail arrangements in section 3.12 and follow each negative connection from the moving vehicle to the fixed infrastructure.',1
  ],
  'transformer-core': [
    'Alternating excitation','Flux through steel limbs','Induced winding voltage',
    'The core guides flux through a closed magnetic path. Thin insulated steel laminations restrict circulating currents induced within the metal, reducing a source of heat.',
    'Would replacing a laminated core with solid steel of the same shape leave losses unchanged?',
    'Larger circulating current paths would become available within the metal. At the same changing flux, those eddy currents can increase heating even without a secondary load.',
    'No-load loss and excitation records at comparable voltage and frequency help assess changes in the magnetic circuit.',
    'EM01','Why can the same changing field induce voltage in a winding and currents in nearby metal?',
    'Use the induction discussion in Chapter 6 to compare a deliberate winding loop with a possible conducting loop in the core.',1
  ],
  'transformer-primary-winding': [
    'Primary AC voltage','Flux change per turn','Linked secondary winding',
    'For a sinusoidal supply the core flux swing depends on voltage, frequency and the number of primary turns. A longer half-cycle allows more flux change at the same voltage.',
    'What happens to the required flux swing if frequency halves while voltage and turns stay fixed?',
    'The ideal flux swing doubles. A real core may approach saturation and draw a sharply increased excitation current, so the linear model has limits.',
    'The rated voltage and frequency together give context to an unusual no-load current record.',
    'EM01','Which quantities connect primary voltage with the rate of change of core flux?',
    'Find the primary winding relation in the ideal transformer treatment and compare the duration of two half-cycles at different frequencies.',0
  ],
  'transformer-secondary-winding': [
    'Linked magnetic flux','Secondary winding current','Loaded AC terminals',
    'A working secondary has winding resistance and leakage reactance. Current through this internal impedance can change the AC terminal voltage seen by the rectifier.',
    'An ideal ratio predicts 300 V. A loaded winding shows 291 V with primary voltage unchanged. Does this prove the turns ratio changed?',
    'The 9 V difference could include the effect of current through internal impedance. A loaded reading alone cannot determine the winding ratio.',
    'No-load ratio results together with loaded voltage, current and waveform records distinguish these effects more reliably.',
    'N-ABB-DC-TPS','Where is the electrical boundary between voltage transformation and rectification?',
    'Find the transformer and rectifier group in the DC traction supply overview and identify which side of the bridge receives alternating voltage.',2
  ],
  'transformer-tank': [
    'Winding and core losses','Internal heat transfer','Heat rejected to air',
    'In a liquid-filled example, fluid carries heat from the active assembly towards the tank and radiator surfaces. The surrounding air then carries energy away from those surfaces.',
    'Why can a transformer stay warm after the last train has passed?',
    'The fluid, steel and windings store heat and cool over time. An energised transformer can also continue generating core losses between train movements.',
    'Temperature trends interpreted alongside earlier load and ambient temperature help distinguish thermal lag from persistent cooling trouble.',
    'N-ABB-HITPLUS','How does a dry transformer change the route that heat takes?',
    'Compare the exposed coil surfaces in the hi-T Plus photograph with the cooling surfaces around the tank in the enclosed model.',1
  ],
  'transformer-bushing': [
    'Winding lead','Insulated enclosure crossing','External connection',
    'A bushing carries a conductor through a boundary that may be at a different potential. Insulation must withstand electrical stress through the material and along the exposed surface.',
    'Why could two terminals carrying the same current need different insulation arrangements?',
    'The voltage to the surrounding enclosure can differ. The required insulation also depends on environmental conditions, while current influences heating of the conducting parts.',
    'Terminal drawings and condition records for the external insulation help distinguish electrical stress from heating at a joint.',
    'N-ABB-DC-TPS','Which connections carry AC into the rectifier group?',
    'Follow the transformer output to the rectifier on the electrical diagram and compare that abstract connection with the model’s physical enclosure crossing.',1
  ],
  'rectifier-diode-stack': [
    'Phase voltage crossover','Current transfer between arms','DC output waveform',
    'Inductance in the AC source opposes a sudden change of current. During a handover, outgoing and incoming diode arms may briefly share current. This is called commutation overlap.',
    'How would adding source inductance change the instantaneous handover shown in an ideal bridge?',
    'The current transfer takes a finite interval. Under comparable continuous load the overlap also lowers average DC voltage relative to the ideal bridge.',
    'Time-aligned phase currents and DC voltage reveal the overlap interval more clearly than a single average voltage.',
    'EM02','How can you recognise a handover that takes time?',
    'Compare the commutation interval in Figure 2 with the overlap-free animation and identify the period of shared phase current.',1
  ],
  'rectifier-cooling': [
    'Diode conduction losses','Heat sink fins','Rising warm air',
    'A conducting diode has a forward voltage drop. Electrical loss heats the semiconductor, and the heat sink spreads this energy across a larger area exposed to air.',
    'If current and forward voltage stay similar while room temperature rises, what happens to the heat sink?',
    'With similar natural airflow it must still shed roughly the same heat. Its operating temperature tends to rise with the incoming air temperature.',
    'A temperature trend referenced to both current and inlet air distinguishes increased loss from a warmer environment.',
    'N-REC-D','What provides airflow through this rectifier arrangement?',
    'Find the cooling description in the REC-D brochure and compare the illustrated diode blocks with the model’s upward air paths.',2
  ],
  'rectifier-busbar': [
    'Selected diode arms','Common DC conductors','Load current',
    'The current-carrying phase pair changes throughout the cycle, while the two DC bars retain their respective polarities. Several paths can therefore share a single output connection.',
    'One bridge handover changes the conducting upper diode. Must the external positive cable change its connection?',
    'The upper arms share a positive bus. Current reaches that same bar from a different phase as the phase voltages change.',
    'A connection drawing identifies the shared nodes, while load-correlated thermal records can reveal unusual losses at individual joints.',
    'EM02','Which diode terminals join the same output node?',
    'Follow the upper arms in Figure 1 to their common connection and compare the schematic line with the physical positive busbar.',0
  ],
  'switchgear-pole': [
    'Circuit conductor','Moving and fixed contacts','Conducting or interrupted path',
    'A pole contains the current path and the means of separating its contacts. Several poles can share an operating mechanism while each carries a different phase current.',
    'A common drive moves three poles together. Does the current in all three AC phases naturally reach zero at the same instant?',
    'No. A balanced three-phase system has time-displaced waveforms, so natural current zeros occur at different instants despite the common mechanical movement.',
    'Individual pole timing and phase-current traces reveal differences that a single common position indication can hide.',
    'E01','What switching technology is described for the AC medium-voltage circuit?',
    'Find the reference to vacuum circuit breakers and compare their duty with the air-break DC pole elsewhere in the model.',1
  ],
  'switchgear-busbar': [
    'Incoming power','Common bus section','Multiple outgoing branches',
    'A bus section connects circuits at a common electrical node. Its most heavily loaded segment can be the part upstream of several branches that all draw power simultaneously.',
    'In a simple DC lineup, two branches draw 180 A and 120 A. How much current flows before and after the first 180 A tap?',
    'The incoming segment carries 300 A. Beyond the first tap only 120 A continues, assuming no other feeds or loads along the bar.',
    'The bus section diagram and simultaneous branch readings identify which joints carry the combined demand.',
    'P01','Where in a traction supply can several branches share a connection?',
    'Locate the DC switchgear following the rectifier group and compare the product lineup with the current paths exposed in the cutaway.',2
  ],
  'switchgear-drive': [
    'Control signal','Actuator and linkage','Contact travel',
    'The control circuit initiates a mechanical action. An actuator supplies force, and a linkage translates it into contact motion. This operating energy is separate from the power carried by the main circuit.',
    'The time from command to first motion increases, but the rest of the contact travel takes the same time. Which interval changed?',
    'The added delay lies before measured movement begins. The timing alone cannot identify whether command processing, actuation or initial mechanical resistance caused it.',
    'A synchronized command record and travel trace separate the delay before motion from travel duration.',
    'EL06','Why does a breaker specification distinguish closing from holding?',
    'Compare the UR brochure’s electromagnetic closing and holding arrangements with the linkage that moves the contacts in the model.',1
  ],
  'breaker-arc-chute': [
    'Arc between separating contacts','Arc divided and cooled','Current decays',
    'In the illustrated air-break DC device the chute guides the arc into a series of shorter arcs between plates. The combined arc voltage opposes the supply and helps drive current down.',
    'Why can a continuing arc delay current interruption even after the contacts are visibly apart?',
    'The ionised gas remains conductive and the circuit stores magnetic energy. The arc must lose conductivity as the current falls, and the gap must then withstand the applied voltage.',
    'Arc-voltage and current records mark the interruption interval separately from the movement of the mechanism.',
    'EL06','What does maximum arc voltage describe during interruption?',
    'Find the arc chute variants and the waveform legend in the UR brochure and distinguish the arc-voltage symbol from the opening-time symbol.',1
  ],
  'overhead-contact-wire': [
    'Messenger wire profile','Variable dropper lengths','Contact wire height',
    'The messenger supports the contact wire through suspended droppers. Varying the dropper lengths can compensate for the messenger’s sag so the pantograph follows a much smoother profile.',
    'If all droppers had equal length beneath a sagging messenger, what simple geometric effect would you expect?',
    'With vertical, taut droppers the lower wire would follow the same sag in an ideal static sketch. Actual contact dynamics also depend on tension, stiffness and pantograph uplift.',
    'A measured height profile and pantograph contact-force record describe different aspects of the same span.',
    'EL03','Why is a static wire profile insufficient to predict contact quality?',
    'Find Siemens’ discussion of pantograph interaction and compare the moving interface with the span geometry shown in the model.',1
  ],
  'overhead-support': [
    'Tensioned wire alignment','Cantilever and insulator','Mast and foundation',
    'A change of wire direction produces a sideways force at its support. An insulator can carry mechanical load across part of this path while separating different electrical potentials.',
    'Two spans pull equally in opposite directions along a straight route. What changes when the route curves?',
    'The pulls cease to be exactly opposite. Their resultant includes a sideways force that the support has to resist, even if the wire tension itself stays constant.',
    'Surveyed wire alignment, support movement and insulator condition provide complementary evidence about the assembly.',
    'EL03','Which components position the wire and which provide electrical separation?',
    'Compare the cantilever and insulator sections with the mechanical load path from the wire to the mast.',0
  ],
  'running-rail-return': [
    'Wheelset return current','Parallel running rails','Combined return current',
    'Parallel paths share DC current according to their effective resistances. The paths include joints and bonds as well as the steel rails, so similar-looking rails can carry different currents.',
    'Two parallel DC return paths carry 300 A in total. One has twice the resistance of the other. How does the current divide?',
    'The lower-resistance path takes 200 A and the higher-resistance path takes 100 A. Both share the same end-to-end voltage drop in this ideal two-path model.',
    'Return-current readings gain meaning from the bond layout and the positions of trains and feeding substations.',
    'EL02','Which rail arrangement makes current sharing through the running rails relevant?',
    'Compare the return conductor in each system in section 3.12 and identify the arrangement represented by this two-path calculation.',1
  ],
  'ac-feeder-switchgear': [
    'Traction transformer output','AC feeder breaker','Overhead supply section',
    'A feeder breaker connects a defined branch to the AC traction source. One transformer may serve several outgoing branches, and the railway’s electrical sections can extend across station boundaries.',
    'On two independently switched radial feeders, one breaker opens. Does the other section necessarily lose power?',
    'No. The second feeder retains its own connection if the common transformer and bus remain available. A different feeding arrangement can give a different result.',
    'The actual feeder diagram and time-matched source and branch records establish which connections remained available.',
    'E01','How does the role of an outgoing feeder differ from that of the incoming supply?',
    'Compare the high-voltage switchgear, transformer and medium-voltage equipment descriptions with the order of stages in the AC supply model.',1
  ],
  'supply-return-terminal': [
    'Vehicle return path','Substation return connection','Source circuit completed',
    'The return terminal joins the external traction circuit to its source. A DC negative bus has a fixed polarity relative to the positive bus, while the instantaneous AC polarity reverses periodically.',
    'If the illustrated DC system is replaced by a conventional AC supply, can its return terminal still be called permanently negative?',
    'The circuit still needs a return connection, but the alternating source reverses polarity every half-cycle. The terminal name describes its role in the circuit.',
    'A terminal schedule and the source winding or rectifier diagram identify the connection independently of its potential to earth.',
    'EL-RETURN','Why is it important to know rail potential even after identifying the return terminal?',
    'Find the distinction between rail potential and touch voltage in the earthing discussion and compare it with the model’s circuit labels.',2
  ],
  'rectifier-cabinet': [
    'AC transformer connection','Diode block assembly','DC connection compartment',
    'The integrated cubicle combines conversion and separation functions in a common enclosure. A change in the disconnect position alters the external connection without changing the diode bridge topology.',
    'Two cabinets contain equivalent bridges, but one has an integrated disconnect. Must its output have more pulses per cycle?',
    'The phase supplies and bridge connections determine the pulse pattern. An extra disconnect changes the packaging and switching arrangement.',
    'The equipment schedule and bridge schematic identify which functions are included inside a particular cubicle.',
    'N-REC-D','How can a single cubicle contain two distinct electrical functions?',
    'Locate the integrated REC-D version on page 6 and compare the diode assembly with the lower off-load disconnect in the model.',2
  ],
  'cast-coil-transformer': [
    'Earlier load history','Heat retained by windings','Temperature during peak demand',
    'The winding insulation has a thermal duty. Heat left from an earlier load reduces the temperature margin available for a later peak, even when the peak itself is unchanged.',
    'Two identical units experience the same short peak after different preceding loads. Which is likely to reach a higher temperature?',
    'With equal cooling and ambient conditions, the more heavily loaded unit can begin the peak warmer. Its earlier operating history matters to the resulting temperature.',
    'A load history paired with winding and ambient temperatures is more informative than a single peak-current value.',
    'N-ABB-HITPLUS','How does earlier loading affect the illustrated overload capability?',
    'Compare the previous-loading curves in Figure 3 with the same exterior shown in Figure 1 and identify information the photograph cannot supply.',0
  ],
  'cast-resin-columns': [
    'Insulated winding conductors','Encapsulated coil surface','Heat transfer to air',
    'The resin provides solid insulation around winding conductors. Heat generated in the winding must also travel through surrounding material before air can remove it from accessible surfaces.',
    'Can two coils with similar external surface temperatures be assumed to have identical internal temperatures?',
    'Different internal losses or thermal paths can produce different hot spots beneath similar surfaces. The cast exterior hides the winding geometry.',
    'Manufacturer thermal data and applicable winding-sensor records help interpret a surface temperature observation.',
    'N-ABB-HITPLUS','What does the insulation discussion add to the product photograph?',
    'Compare the visible cast columns in Figure 1 with the article’s treatment of insulation class and permissible temperature rise.',1
  ],
  'transformer-clamp-frame': [
    'Core and coil loads','Clamps and lower frame','Mounting points',
    'The clamping structure restrains the active assembly and transfers mechanical loads into its supports. The distribution of those loads depends on the actual contact points and frame stiffness.',
    'A drawing shows four feet. Can you conclude that each carries one quarter of the weight?',
    'Only under additional assumptions about symmetry, stiffness and support levels. An offset centre of mass or uneven support can change individual reactions.',
    'The mounting drawing and foundation assessment provide evidence about local reactions that an exterior photograph cannot establish.',
    'N-ABB-HITPLUS','Where does the visible support path reach the base of the transformer?',
    'Trace the upper steelwork, lower frame and feet in the two views of Figure 1 and compare their relative positions with the cutaway.',2
  ],
  'transformer-external-links': [
    'Winding terminals','Exposed metallic links','External circuit interface',
    'A metal link can join terminals into a common electrical node. Its insulating support provides a mechanical attachment while keeping that node separated from the frame.',
    'A link disappears behind a coil in one photograph. Does its apparent alignment prove that it connects to the next terminal?',
    'Perspective can hide depth, insulation and gaps. A second view can clarify the physical route, while an electrical diagram establishes the intended connection.',
    'A labelled connection drawing and documented joint-condition observations address circuit identity and physical condition separately.',
    'N-ABB-HITPLUS','Which links can you follow from end to end?',
    'Compare both product views in Figure 1 and identify one connection whose destination remains obscured in the model or photograph.',1
  ],
  'transformer-feed-return': [
    'Transformer secondary AC','Rectifier and DC feeder','Train and return circuit',
    'The bridge connects the external DC loop to successive pairs of secondary phases. Energy enters from the primary by magnetic coupling, so train return current does not flow through the core into the utility feeder.',
    'A braking train feeds energy into a DC line supplied by a conventional diode substation. Can the same diodes transfer that energy to the utility grid?',
    'The passive bridge blocks sustained reverse power conversion. A receptive train, storage or a separate reversible conversion path could provide another destination if available.',
    'A full system diagram and directional power records identify available receivers and the destination that actually accepted energy.',
    'N-ABB-DC-TPS','Which equipment allows surplus energy to reach the upstream grid?',
    'Compare the basic diode supply with ABB’s feedback and storage examples and locate the extra energy paths absent from the model.',1
  ],
  'substation-envelope': [
    'Factory-integrated equipment','Module and site interfaces','Connected railway supply',
    'A prefabricated building allows equipment integration before delivery. Site cables, the foundation, ventilation openings and supervisory connections still have to match their counterparts outside the module.',
    'A complete module passes its factory tests. What remains uncertain about its ability to supply a particular track section?',
    'The factory result covers the tested configuration. Connections to the actual source, feeder, return and supervisory systems depend on the site interfaces.',
    'Factory records and site integration results have different boundaries that should be clear in the acceptance documentation.',
    'N-SIEMENS-ION-PREFAB','Which parts of the ION substation arrived together?',
    'Find the description of the assembled modular units and compare their delivery boundary with the external connections around the teaching model.',1
  ],
  'substation-gallery': [
    'Cabinet arrangement','Access and equipment movement','Maintainable equipment space',
    'The aisle serves circulation and access to individual bays. The space needed to remove or replace an assembly can extend beyond the footprint of its closed cabinet.',
    'A replacement cabinet fits the original footprint. Does that guarantee the same access for a removable assembly?',
    'Door swing, withdrawal distance and the route through the building can differ. A photograph of the closed lineup cannot settle these dimensions.',
    'Equipment envelope drawings and a documented handling assessment establish the space needed for access and replacement.',
    'N-PLUTON-HALL','Which features of a cabinet lineup can an interior photograph establish?',
    'Compare the facing cabinet fronts and central aisle in the brochure with the model and identify where a dimensioned plan would add evidence.',1
  ],
  'train-radio': [
    'Onboard position report','Train-to-ground radio','Wayside application',
    'The radio transports data produced by onboard equipment. The receiving application interprets the report using its content, origin and age. Radio coverage alone says little about the freshness of the underlying measurement.',
    'A position report spends two seconds in a queue and one in transit. With no other delays, how old is it on arrival?',
    'The report is three seconds old. Processing and queuing as well as transmission can contribute to the delay. Suitability depends on the application’s requirements.',
    'Comparable source and receipt times distinguish report age from the interval between successive arrivals.',
    'S01','Which part of the train-control system does the 5G example change?',
    'Find the train-to-ground communications role in Hitachi Rail’s announcement and distinguish the transport technology from the signalling application using it.',1
  ],
  'radio-antenna': [
    'Radio-frequency signal','Antenna and feeder','Signal over the air',
    'An antenna couples electrical signals to travelling electromagnetic waves. The feeder between the radio and antenna can absorb some power, so transmitter output and power reaching the antenna can differ.',
    'A radio reports unchanged transmitter power, but more energy is lost in the feeder. How does that affect power at the antenna?',
    'Less reaches the antenna. The radio can still exchange data through its wired network port while the wireless link has less margin.',
    'Antenna assignment drawings and feeder-loss records help separate a radio path issue from a vehicle network issue.',
    'CM14','How do the listed antenna connectors differ from wired network ports?',
    'Compare the access-point antenna connectors with its copper or optical ports and match each to the corresponding model interface.',1
  ],
  'wayside-radio': [
    'Moving train','Wayside access site','Fixed network backbone',
    'As the train moves, a different access site may become the better radio partner. A handover changes the wireless attachment while the network continues to serve the same application.',
    'Two reports reach different access sites on either side of a handover. Does that mean the destination application changed?',
    'Both sites can forward data to the same destination. A change of radio attachment and a change of application destination are separate events.',
    'Time-correlated access-site events and message receipt records show whether a handover coincided with a service interruption.',
    'CM14','What is shared by adjacent radio sites?',
    'Compare the train-to-ground and trackside backbone descriptions and identify the fixed network that carries traffic beyond each access site.',1
  ],
  'passenger-info': [
    'Journey and position','Stop selection logic','Display and audio',
    'The information system associates the train’s position with a planned journey. A single selected stop can supply several presentation channels, so consistent outputs can still convey the wrong information.',
    'A train skips a scheduled stop, but its stored stopping pattern stays unchanged. Could both the display and announcement agree yet mislead passengers?',
    'Both may derive the same obsolete next stop from a shared journey record. Correct position information alone cannot compensate for that outdated pattern.',
    'The active journey version, location sample and time-stamped passenger messages help locate where the discrepancy arose.',
    'T10','How can the same journey data serve several passenger interfaces?',
    'Find automatic position-based control and the common data platform in AMiT’s feature list, then compare the audio and visual outputs.',0
  ],
  'pa-intercom': [
    'Passenger microphone','Two-way call service','Staff response at help point',
    'A help-point conversation requires intelligible speech in both directions and a means of reaching the answering role. A public address announcement can reach several loudspeakers without using the passenger microphone.',
    'The passenger hears a reply tone, but the answering person hears no speech. Which direction of the conversation remains unconfirmed?',
    'The passenger-to-staff direction remains unconfirmed. A tone may even originate locally, so it gives limited evidence about the complete speech path.',
    'A documented conversation test with observations from both endpoints distinguishes call setup from two-way intelligibility.',
    'CM12','What functions distinguish a help point from an announcement speaker?',
    'Compare Zenitel’s public address and emergency help-point examples with the microphone, answering role and return audio path in the study.',0
  ],
  'cctv': [
    'Camera image stream','Recording and storage','Time-specific playback',
    'A live viewer can receive new frames while a recorder independently stores the stream. Later retrieval also depends on the selected camera, recording interval, available storage and time reference.',
    'A live view is available at noon. Does this guarantee that the same camera’s image from half an hour earlier can be replayed?',
    'The earlier stream must have reached a recorder and been retained. A current picture supplies no evidence of a recording at that earlier time.',
    'An authorised playback record identifying camera, time and any gaps supports an availability claim for the requested interval.',
    'CM10','What is the difference between viewing stored footage and saving a separate copy?',
    'Compare the recorder guide’s playback and saved-recording topics with the point where the model’s live and stored paths diverge.',2
  ],
  'train-network': [
    'Vehicle network traffic','Train backbone','Other connected consists',
    'A consist is a group of vehicles operating as a unit. Local exchanges may remain within one consist, while a train-wide service needs a path between the coupled groups.',
    'A display receives local updates in each half of a coupled train. Does this prove that messages cross the coupling?',
    'Each half could be using its own local source. A message whose origin and destination lie on opposite sides provides stronger evidence of the train-wide path.',
    'Formation records and application receipts tagged with consist identity distinguish local delivery from cross-consist delivery.',
    'CM03','Why do separate applications need a common picture of the train formation?',
    'Find the references to operational and multimedia networks and compare the shared train configuration with their distinct message purposes.',1
  ],
  'communications-system': [
    'Field equipment state','Remote terminal and network','Supervisory display',
    'A railway communications service spans several interfaces. A remote terminal can communicate with its master station even while a separate input from field equipment remains unavailable.',
    'A terminal reports regularly but one equipment value is unchanged through a known field event. What does the regular reporting establish?',
    'It supports communication with the terminal. It leaves the individual field input, its mapping and the age of that particular value unresolved.',
    'A point list and time-aligned field, terminal and display records help locate where an observation stopped changing.',
    'CM01','Which two interfaces are required for an equipment indication to reach the master station?',
    'Compare the NSW requirements for remote terminal connections to field equipment and to the master station, then place the boundary between them.',0
  ],
  'fiber-patch-panel': [
    'Installed optical fibre','Panel and patch lead','Optical module',
    'A patch panel joins optical paths without regenerating the signal. Each mated connection can introduce optical loss, which contributes to the total attenuation between transmitter and receiver.',
    'An extra passive connector pair is added to a link with unchanged transmitter power. Why might the received power be lower?',
    'Some light can be lost at the additional interface. The signal may still be usable if total loss remains within the optical budget for the equipment.',
    'A fibre route record and measured end-to-end attenuation identify which connections the optical budget must include.',
    'CM04','Where does the passive path meet a powered device?',
    'Find the fibre SFP ports in the Lynx 5512 interface table and trace the model back from one port through the passive panel.',1
  ],
  'optical-transceiver': [
    'Switch electrical interface','Pluggable optical module','Light in fibre',
    'A transceiver contains transmitting and receiving functions. A working link requires optical compatibility in each direction as well as support for the module and signalling rate at the host.',
    'Two modules fit identical slots. Does that ensure that the receiver at each end can interpret the other transmitter?',
    'Optical wavelength, fibre type, data rate and available optical power all matter. The physical format describes only part of the interface.',
    'The host compatibility list and matched optical specifications for both endpoints provide evidence beyond the connector shape.',
    'CM04','Which optical interface information is supplied by the switch data sheet?',
    'Find the SFP port speeds in the interface table and distinguish those host capabilities from the module-specific optical data still needed.',1
  ],
  'communications-router': [
    'Message for another network','Routing decision','Next network segment',
    'A local Ethernet switch forwards frames within a network. A routing function selects a next hop for an IP destination on another network. One managed device can provide both functions.',
    'Two displays exchange local data successfully. Does that establish delivery to an application on a different network?',
    'Their local exchange can complete without a routing decision. A remote exchange also depends on the path beyond the local network and the receiving service.',
    'The network architecture and an end-to-end application receipt identify which network boundaries were actually crossed.',
    'CM14','How do the listed Layer 2 and Layer 3 products differ in function?',
    'Compare the managed switch variants and relate their stated capabilities to the separate switching and routing roles in the model.',1
  ],
  'onboard-ethernet-gateway': [
    'Coupled consist networks','Train formation discovery','Train-wide device mapping',
    'Network inauguration establishes which groups participate in a newly formed train. A vehicle’s position within the train can change even when its local equipment and connections remain the same.',
    'Two consists exchange their order. Why might a train-wide passenger display service need an updated formation record?',
    'A message intended for the leading consist could otherwise be associated with the previous leader. The device may remain reachable while its position in the train has changed.',
    'A recorded formation map compared with actual consist order gives context to a correctly delivered message appearing in the wrong vehicle.',
    'CM03','What information needs to be shared after consists are coupled?',
    'Follow Westermo’s automatic network inauguration example and distinguish the train-wide configuration from the equipment inside one consist.',0
  ],
  'communications-power': [
    'Available stored energy','Powered network equipment','Service support time',
    'The active devices along an optical path each need power. A passive patch lead can remain intact when a switch loses power, leaving the information service unavailable.',
    'A backup source delivers 60 Wh of usable energy to a constant 20 W load. What if a further 10 W load shares the source?',
    'The ideal duration falls from three hours to two. Actual service duration may be shorter if another required device loses its own supply first.',
    'An inventory of supported devices, their measured demand and battery capacity records gives a basis for estimating service continuity.',
    'CM04','Why does a fibre-connected switch still need a separate supply?',
    'Compare the DC power parameters with the fibre interface table and identify the powered equipment on each side of the model’s passive path.',1
  ]
};
