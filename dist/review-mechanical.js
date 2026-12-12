// The source list identifies the references to compare for each field observation.
// Limits also record how the teaching views simplify those references.
export const NEW_SOURCES = [
  {
    id: 'M11-SLIP',
    title: 'Induction machine slip · Report 96-17, chapter 3',
    publisher: 'Minnesota Department of Transportation and University of Minnesota',
    url: 'https://cts-d10resmod-prd.oit.umn.edu/pdf/mndot-96-17.pdf',
    description: 'Compare the per-unit slip in equation (3-2) with the discussion of linear machines after Figure 3.2.',
    scope: 'The machine relationship is transferable. The report studies pipeline transport and supplies no railway performance data.'
  },
  {
    id: 'M11-USP',
    title: 'Under sleeper pads',
    publisher: 'Getzner Werkstoffe',
    url: 'https://www.getzner.com/en/products/rail-products/sleeper-pads',
    description: 'Locate the pad at the sleeper to ballast interface and compare its role with the rail pad above the sleeper.',
    scope: 'A supplier example of an additional elastic layer. Its performance depends on the complete track structure.'
  }
]

const note = (observe, limit, sources, correction = {}) => ({observe, limit, sources, ...correction})

export const NOTES = {
  'running-rail': note(
    'In the 60E1 section, trace the wheel load from the rounded crown through the web to the wide foot. Then find where the clip bears on that foot.',
    'The section drawing specifies a rail profile. Wheel shape, wear and lateral position also determine where the tread meets the rail.',
    ['N-60E1', 'N-MOST']),
  'reaction-rail': note(
    'Follow the plate between the running rails. As a train passes, its short primary faces successive lengths of this stationary secondary across an air gap.',
    'Induced currents can flow in the plate without a collector shoe. The incoming traction supply has a separate path.',
    ['P02', 'P03']),
  'track-ballasted': note(
    'Trace a load applied between sleepers. The rail bends and delivers reactions to several seats, then the sleepers spread those reactions into the ballast bed.',
    'The shares reaching neighbouring seats depend on rail bending stiffness and support conditions. Equal sleeper spacing does not imply equal forces.',
    ['K01', 'K02', 'K04']),
  'track-ballast': note(
    'Follow the stone contacts beneath a sleeper, then look between the stones for the connected voids through which water can drain.',
    'Fine material can obstruct the voids even where the ballast surface looks open. A surface view cannot establish the condition at depth.',
    ['K03'], {
      caveat: 'The load and drainage cues illustrate paths. Particle forces and water flow are not calculated.'
    }),
  'track-subballast': note(
    'Locate the finer layer below the open stone bed. It spreads pressure and helps keep foundation material from migrating up into the ballast.',
    'Separation, filtration and drainage place different demands on a layer. Grain colour or apparent thickness cannot establish all three functions.',
    ['K02']),
  'track-formation': note(
    'Identify the prepared surface below the track layers, then the supporting ground beneath it. A change in ground stiffness can change rail deflection under the same axle.',
    'Terminology varies by railway. In this section, formation denotes a surface and subgrade denotes the material that supports it.',
    ['K02'], {
      details: [
        'The subgrade supports the track layers above it. A weak or wet area can settle under repeated loading and disturb the track geometry.',
        'Follow the cross-section down to the prepared upper surface of the foundation. The track layers spread the wheel load before it reaches this level.'
      ],
      caveat: 'This section identifies the layers. Settlement and soil deformation are outside the model.'
    }),
  'track-sleeper': note(
    'Follow a single sleeper across the track. Its two fastening positions help maintain gauge, while its underside spreads load across the supporting bed.',
    'A resilient sheet beneath the sleeper acts at the ballast interface. A rail pad acts at one rail seat, above the sleeper.',
    ['K04', 'M11-USP', 'K06']),
  'track-rail-pad': note(
    'Find the thin layer directly under the rail foot. In a plated assembly, look for a second possible resilient interface beneath the plate.',
    'Stiffness relates force to deflection. Damping describes energy loss during motion. One property alone cannot predict vibration transmission.',
    ['K06', 'K08'], {
      details: [
        'The rail pad provides local resilience where a rail rests on a sleeper or plate. The pad deflects under load and affects how force reaches the support.',
        'Use the separated parts to locate the load-bearing faces. The separation is for inspection and does not represent pad compression in service.'
      ]
    }),
  'track-rail-clip': note(
    'Trace the spring clip from its anchor to its toe. Deflection of the fitted clip creates the force that holds the rail foot against its seat.',
    'Toe load is a hold-down force. The passing wheel load reaches the support mainly through the foot and pad.',
    ['K05', 'K06']),
  'track-insulator': note(
    'Locate the insulating contact between steel parts at the rail foot. A side insulator can also transmit lateral force into the fastening.',
    'An insulating component at one seat says little about traction return or track-circuit continuity along the line.',
    ['K07', 'EL02']),
  'track-baseplate': note(
    'Distinguish the parts gripping the rail foot from the anchors securing the plate. The plate links these two sets of attachments.',
    'Some sleeper fastenings support the rail on a pad without a separate baseplate. Identify the actual layers before tracing the load.',
    ['K07', 'K08', 'K06']),
  'track-direct-fixation': note(
    'Start at the seat anchors and follow them into the structural support. Find the elastic layers that still allow local deflection above it.',
    'Direct fixation describes how seats attach to the structure. Slab track is a wider family that also includes embedded support blocks.',
    ['K08', 'K09', 'K20']),
  'track-slab': note(
    'Follow the concrete slab across both rails, then locate the raised supports and individual seats above it. Each seat provides local restraint.',
    'RHEDA 2000 illustrates another arrangement with support blocks incorporated into the slab. Those blocks are absent from the plinth example.',
    ['K08', 'K09', 'K20'], {
      details: [
        'A structural slab carries loads from the rail supports into the foundation or deck. Individual fastenings provide local restraint and resilience.',
        'The slab view shows direct-fixation seats on raised concrete plinths. Other designs incorporate precast rail-support blocks into cast-in-place concrete.'
      ],
      caveat: 'The model shows the plinth arrangement. The linked RHEDA 2000 example illustrates the embedded-block alternative.'
    }),
  'track-plinth': note(
    'Look along the rail to see how one raised concrete support can carry a succession of individual fastening assemblies.',
    'Rail level depends on the deck, the plinth and the seat stack together. The plinth top alone does not set the running surface.',
    ['K20', 'K08']),
  'track-embedded': note(
    'In the cutaway, follow the elastic material down the side of the rail and under its foot. The wheel flange still needs an open path beside the head.',
    'Paving can conceal several types of support. The continuous elastic surround is a feature of this example, not a universal property of street track.',
    ['K10']),
  'track-turnout': note(
    'Start at the switch tips and follow both rails along each route. Selection occurs at the switch, while one wheel encounters the crossing farther along.',
    'A fixed crossing stays in place for both routes. A movable-point crossing adds a separate setting and locking function.',
    ['N-ONR-TURNOUT', 'TW01', 'TW03']),
  'track-stock-rail': note(
    'Compare the stock rail beside the closed blade with the one beside the open blade. Both stock rails stay fixed as route selection changes.',
    'The stock rail can be straight or curved. Identify it by the movable blade that fits against it.',
    ['K13', 'TW01']),
  'track-switch-rail': note(
    'Follow the tapered blade from its thin toe toward the thicker section that can carry the wheel tread. Compare both settings before following the axle.',
    'The wheel passage assumes a set and secured route. The separate point-machine study shows the change of position between routes.',
    ['K13', 'TW01', 'PM01'], {
      details: [
        'One switch rail fits against its stock rail while the other leaves a flange passage. The switch rail widens away from its tip and progressively takes up the running profile.',
        'Compare the two route settings. The blades stay in the selected position during the illustrated wheel passage.'
      ]
    }),
  'track-closure-rail': note(
    'Trace the two connecting paths between the switch region and the crossing. The curved closure rail carries the diverging alignment through this section.',
    'A curved rail within a turnout need not move. Check where a movable blade ends before identifying the fixed connecting rail.',
    ['N-ONR-TURNOUT', 'K12']),
  'track-frog': note(
    'Find the flange passage between the wing and vee. In a tread-bearing crossing, tread width and rail shape allow support to transfer across this interruption.',
    'A flange-bearing design deliberately uses a different support surface. A movable nose changes the gap geometry for the selected route.',
    ['K14', 'K19', 'TW03', 'TW05']),
  'track-check-rail': note(
    'Start at the crossing nose and look across the axle. If the opposite wheel moves far enough sideways, its back face meets the check rail and limits further movement.',
    'Contact depends on lateral position and clearances. A guide beside the wheel need not rub against it throughout the passage.',
    ['K15', 'N-CROSS']),
  'track-stretcher': note(
    'Trace each end of the bar to a switch blade. The bar maintains the relationship between blades as one closes and its partner opens.',
    'Some drives provide separate operating connections to each blade. The number of visible rods alone cannot identify their drive, linking or sensing roles.',
    ['K16', 'PM01', 'PM02']),
  'track-point-machine': note(
    'Follow movement from the drive through the operating rods to the blades. Then look for the separate event that secures the new position.',
    'The P80 and UNISTAR examples use different mechanisms. Rod count and the location of the lock vary between installations.',
    ['PM01', 'PM02', 'PM04']),
  'track-point-detection': note(
    'Follow a detector rod back from each blade. Compare the open-side clearance and closed-side fit with the separate lock state before the end indication returns.',
    'An end-position indication covers the conditions monitored by that arrangement. It cannot establish that the entire route is clear of trains.',
    ['PM03', 'PM01', 'K17']),
  'track-crossover': note(
    'Follow the transfer route all the way through the second turnout. The train encounters one switch in the facing direction and the other in the trailing direction.',
    'Two parallel tracks alone provide no transfer. Both turnout settings and the connecting alignment have to form one continuous route.',
    ['K18', 'N-ONR-TURNOUT']),
  'track-diamond-crossing': note(
    'Trace the two rails of one alignment straight through the diamond. Count two acute crossing regions at the ends and two obtuse regions at the sides.',
    'A plain diamond offers no route from one alignment onto the other. A slip crossing adds switchwork to permit selected transfers.',
    ['TW04', 'K19'], {
      details: [
        'Each rail on one alignment intersects both rails of the other. The plan identifies the four crossing regions and preserves the two through routes.',
        'Wheel support depends on the detailed crossing construction. Tread-bearing and flange-bearing arrangements use different contact surfaces.'
      ]
    }),
  'route-formation': note(
    'Look beyond the sleeper bed to the supporting embankment. Follow where surface water collects and how it could reach the ground supporting the track.',
    'An undisturbed rail alignment in a photograph cannot rule out movement within a slope or water entering its foundation.',
    ['I01', 'K02']),
  'route-drainage': note(
    'Trace water from the inlet along the culvert invert to the outfall. A restriction downstream can raise water levels upstream of the railway.',
    'A clear inlet leaves the internal barrel and discharge point unexamined. Relate each observation to its actual location.',
    ['I02', 'I01']),
  'route-bridge': note(
    'Follow the deck load into a support and down to the foundation. At each end, look for the transition between the structure and the approach earthwork.',
    'A bearing can transmit vertical load while allowing selected movements. Its permitted directions depend on the support arrangement.',
    ['I03', 'MD09']),
  'route-inspection': note(
    'Match the observation to an asset and location, such as the culvert inlet, internal wall or outlet. Record the extent visible in the evidence.',
    'A dated image records a condition within its field of view. The cause, rate of change and structural significance need further evidence.',
    ['I02', 'I03']),
  'route-work-boundary': note(
    'Compare the location of the reported defect with the area required for access, equipment and the work itself. These extents can differ.',
    'An asset highlight has no operational authority. Access, protection and handback depend on the controlling railway’s procedures.',
    ['PR06', 'I01']),
  'route-record': note(
    'Link the original observation to the repair location, the completed work and a follow-up result. Keep any outstanding condition tied to the correct asset.',
    'Closing a culvert finding does not resolve a neighbouring bridge issue or authorise reopening a line.',
    ['Q01', 'I02', 'PR06']),
  'track-wheelset': note(
    'Follow both wheels at once. They share the axle’s angular speed, while the opposite wheel’s back face can guide the wheel approaching the nose.',
    'Equal angular speed need not mean equal rolling distance. Each tread can contact the rail at a different effective radius.',
    ['MD01', 'TW05', 'K15']),
  'track-crossing-nose': note(
    'Compare the thin end of the vee with the wider running surface behind it. Look for where the tread can first take support on the nose.',
    'The geometric tip and load-transfer point can differ. Wheel profile, lateral position and crossing wear all affect contact.',
    ['N-CROSS', 'N-CONTACT', 'TW05']),
  'track-wing-rail': note(
    'In facing travel, follow support from the wing toward the nose. Reverse that order when reading the trailing passage in the contact study.',
    'The tread may touch both surfaces during transfer. The duration of shared contact cannot be read from the flangeway width alone.',
    ['N-CONTACT', 'N-CROSS', 'K14']),
  'guideway-span': note(
    'Compare a staged precast segment with the completed span between supports. Follow the underside profile and transverse joints along the deck.',
    'A visible joint between segments need not be a movement joint. Construction photographs alone cannot establish the tendon layout.',
    ['N-SLS-SPAN', 'N-SLS-BUILD']),
  'guideway-columns': note(
    'Follow the load down from the ends of the spans through the broad pier head into the narrower column and its foundation.',
    'The visible column stops at ground level in the study. Foundation type and depth require site-specific records.',
    ['N-SLS-BUILD', 'N-SLS-SPAN']),
  'guideway-walkway': note(
    'Find the precast walkway units along the centre of the construction-stage deck. Compare them with the larger segments that form the span below.',
    'The photograph documents a construction stage. It cannot establish final track clearances, evacuation provisions or the finished electrical layout.',
    ['N-SLS-DECK', 'N-SLS-BUILD']),

  'carbody': note(
    'Follow the passenger floor into the body structure above each bogie. Compare the equipment mounted to the underframe with the components that move with a wheelset.',
    'The equipment zones illustrate packaging choices. A roof or underfloor location alone cannot identify a unit or establish its mass.',
    ['P10', 'N-SF7-TRAILER', 'P04']),
  'bogie': note(
    'Trace the support chain from the wheelsets through the primary suspension to the frame, then through the secondary suspension to the carbody.',
    'The frame can support a body without driving the wheels. Compare an unpowered trailer bogie with a motor bogie and the separate LIM arrangement.',
    ['P10', 'N-SF7-TRAILER', 'P02']),
  'traction-inverter': note(
    'Start at the DC link and follow the motor-side converter to the windings. Its switching controls the voltage and frequency supplied to the motor.',
    'A motor inverter capable of returning energy to the DC link does not establish that the upstream supply can absorb it.',
    ['P04', 'E02', 'P12'], {
      details: [
        'The motor inverter draws from a DC intermediate circuit. The examples feed that circuit from a conductor rail, an overhead DC wire or a transformer and line converter on overhead AC.',
        'In electrical braking, compatible equipment can return energy from the motor to the DC link. Further transfer depends on the upstream converters and the receiving network.',
        'Propulsion control unit (PCU) can refer to a wider equipment package. Manufacturers group the functions differently.'
      ]
    }),
  'lim-primary': note(
    'Locate the energised windings beneath the vehicle. Their travelling field induces currents in the stationary reaction plate across the gap, producing longitudinal force.',
    'Read the field direction in the primary’s frame. During motoring the field travels along the plate in the opposite direction to the thrust on the vehicle.',
    ['P02', 'P03']),
  'motor-slip': note(
    'Compare vehicle speed with the forward speed that would keep the field pattern stationary over the reaction rail. Motion relative to the plate drives induction.',
    'Motor slip describes the travelling field relative to the secondary. Wheel slide describes a mismatch between tread speed and vehicle travel.',
    ['P03', 'M11-SLIP', 'P02'], {
      summary: 'Slip compares vehicle speed with the synchronous speed set by the travelling field.',
      details: [
        'For forward travel, let vₛ be the positive synchronous vehicle speed and v the actual vehicle speed. Slip speed is vₛ − v. Fractional slip is (vₛ − v) / vₛ.',
        'In the ideal induction model, positive slip gives driving thrust. At synchronous speed the field is stationary relative to the plate and steady induction thrust vanishes. Above that speed the thrust opposes travel.',
        'Changing the air gap changes magnetic coupling. Actual thrust also depends on current, geometry, materials and effects at the ends of the primary.'
      ],
      caveat: 'The animation illustrates relative motion. The fractional-slip expression requires a nonzero synchronous speed.'
    }),
  'apu': note(
    'Trace the supply branch serving auxiliary loads such as the HVAC fans. Locate battery charging as another possible output of the auxiliary equipment.',
    'The auxiliary converter and charger can share an enclosure. Their output voltages and the loads they supply depend on the vehicle.',
    ['P05', 'P08']),
  'vehicle-battery': note(
    'Follow the charging path into the low-voltage battery, then trace the supply from stored energy to selected control or emergency loads.',
    'Keeping selected circuits alive does not establish that traction or normal air conditioning remains available. Capacity and connected loads determine endurance.',
    ['P05']),
  'brakes': note(
    'Separate the braking request from its allocation. If electrical braking falls short, the controller can call for more friction braking within available limits.',
    'The bogie shows brake application. Use the axle-disc view for spin-down and the wheel–rail view for slide. None predicts stopping distance.',
    ['P06', 'T08', 'H02']),
  'parking-brake': note(
    'For a spring-applied unit, trace how stored spring force can maintain friction contact once the wheel has stopped.',
    'A parking brake must hold at zero speed. The ability to generate electrical power while slowing cannot establish stationary holding capability.',
    ['P06']),
  'hvac': note(
    'Distinguish air brought into the passenger space from air circulated through filters and heating or cooling equipment.',
    'Air movement at a supply grille alone reveals neither the outdoor-air fraction nor the rate of heat removal.',
    ['P08']),
  'compressor': note(
    'Follow air from compression through drying and storage toward consumers. The dryer removes moisture that could otherwise condense downstream.',
    'Reservoir pressure describes stored air. Brake-cylinder pressure depends on downstream control valves and the requested braking state.',
    ['P07', 'T08']),
  'doors': note(
    'Compare the sweep or slide of the door leaves with the separate space between the doorway sill and the platform edge.',
    'A fully open doorway can still have a horizontal gap or a vertical step. Access aids depend on the vehicle and platform combination.',
    ['P09']),
  'regeneration': note(
    'Follow generated power from a braking train to another train drawing power on the connected supply. Compare that with dissipation in a resistor.',
    'An onboard chopper and a wayside resistor are different installation choices. A diode rectifier can supply the DC line but cannot export power to the AC grid.',
    ['P12', 'P04', 'E02'], {
      summary: 'Electrical braking converts motion into electrical energy. The receiving circuit determines how much can be reused.'
    }),
  'door-control': note(
    'Follow the close command to the moving leaves, then look for closed-and-locked feedback and any further obstruction or anti-drag indication.',
    'A displayed departure message only communicates status. Door proving, trapped-object detection and final departure authority are distinct functions.',
    ['T09', 'P09'], {
      summary: 'Door feedback contributes to departure permission. The required checks depend on the train and operating system.'
    }),
  'rotary-traction-motor': note(
    'Trace mechanical output along the motor shaft into the gear unit and axle. The wheel–rail contact then transmits the driving force.',
    'The linear motor comparison develops thrust against a reaction rail. A rolling wheelset there need not receive drive torque from a shaft.',
    ['X02', 'P02', 'H01']),
  'traction-gearbox': note(
    'Compare the small input pinion with the larger driven gear. One revolution of the larger gear requires several turns of the pinion in a reduction drive.',
    'Increased output torque comes with lower shaft speed. Mechanical losses reduce available power and the illustrated sizes give no fleet gear ratio.',
    ['X02', 'E03']),
  'adhesion-contact': note(
    'Compare the wheel index with the travel marks. Under rotary drive the rail pushes the wheel forward, and during disc braking it exerts a rearward force.',
    'Small relative motion can accompany useful force. The exaggerated spin and slide examples do not define a threshold for loss of adhesion.',
    ['H01', 'H02']),
  'adhesion-demand': note(
    'Compare the effort indication with wheel rotation. A sustained brake application can slow the wheel faster than the vehicle is slowing.',
    'The effort indication represents the illustrated application. Available longitudinal force also depends on wheel load and the condition of the contact.',
    ['T08', 'H01']),
  'adhesion-reference': note(
    'Use equal intervals of centre travel and compare the rotation of the amber marks. Extra turns over the same distance indicate spin, fewer indicate slide.',
    'The fixed scale supplies an independent reference in the study. A real axle sensor measures rotation and needs a rolling-radius estimate to infer speed.',
    ['T06', 'T07']),
  'adhesion-wsp': note(
    'Watch the pads release as rotation falls behind travel. Compare the recovery of wheel speed with the later return of brake effort.',
    'The visible gap makes release easy to see. A real system can modulate cylinder pressure without opening such a gap or using the same timing.',
    ['H02', 'T08']),
  'adhesion-sander': note(
    'Trace the feed from the hopper to the nozzle ahead of the advancing wheel. The target is the rail surface entering the contact.',
    'Sand delivery and brake modulation are separate actions. Visible grains alone do not quantify the change in grip.',
    ['H01', 'H02']),
  'adhesion-brake': note(
    'Follow the rotating disc to the axle and wheels. Pads apply a resisting torque to the disc, and the caliper support carries the opposing reaction.',
    'A slowing rotor confirms a change in wheel rotation. With wheel slide, vehicle speed can remain greater than the speed inferred from the wheel.',
    ['N-AXLEACT-WZT', 'T08', 'H02']),
  'pantograph': note(
    'Follow the collector from its insulated roof mounting through the arms to the sliding contact head. Compare the onboard equipment below both overhead supplies.',
    'The same collection principle serves AC and DC systems. The presence of a pantograph alone establishes neither supply type nor line voltage.',
    ['EL11', 'EL03', 'E02']),
  'pantograph-base': note(
    'Locate the insulating supports between the base frame and roof. They transfer mechanical loads while providing electrical separation.',
    'Insulators under the collector do not establish the state of the overhead wire or any connected roof equipment.',
    ['EL11', 'EL03']),
  'pantograph-arms': note(
    'Trace the joints from the base to the upper fork. Changes in arm angle allow the head to follow changes in wire height relative to the roof.',
    'The raised pose illustrates the linkage. Dynamic contact force depends on the moving collector and overhead line together.',
    ['EL11', 'EL03']),
  'pantograph-head': note(
    'Find the carbon strips spanning the head. As the contact wire changes lateral position, the running contact shifts along the strips.',
    'The curved end horns guide the wire near the head edges. They are separate from the normal sliding surfaces.',
    ['EL11', 'EL03']),
  'collector-positive-shoe': note(
    'Identify the conductor face the shoe actually presses against. This example uses side contact, while the British third-rail example uses top contact.',
    'Top, side and bottom describe contact geometry. They do not tell you whether return current uses the running rails or a separate conductor.',
    ['P11', 'EL01', 'EL02']),
  'collector-return-shoe': note(
    'Follow the second shoe to its own conductor. Compare the stacked teaching arrangement with the central negative and outer positive rails in the London example.',
    'The word fourth identifies the additional conductor. It does not specify rail placement, contact face or voltage relative to earth.',
    ['EL08', 'EL02']),
  'wheel-return': note(
    'Trace the designed electrical connection to the wheelset, then through wheel contact into the running rails. Compare the separate-return shoe arrangement.',
    'A steel axle and bearing can carry mechanical load without serving as the intended current path. Look for the specified return connections.',
    ['EL02', 'E03', 'EL05']),
  'onboard-transformer': note(
    'In the overhead AC example, follow the supply through the transformer secondary to the line converter. The transformer changes AC voltage before conversion.',
    'A train collecting overhead DC need not have this traction transformer. The wire position gives no reason to assume an AC input.',
    ['E02', 'EL03']),
  'line-converter': note(
    'Locate the converter between the transformer secondary and DC link. Compare its line-frequency AC interface with the variable-frequency output at the motor.',
    'Reverse power flow requires a suitable line converter and a receptive network. A simple diode input stage cannot perform that export.',
    ['E02', 'P04']),
  'line-converter-module': note(
    'Trace the module connections toward the transformer and DC-link busbars. This stage controls the line-side exchange of power.',
    'A similar semiconductor package may appear in both converters. Its terminals and circuit connections identify its role more readily than the casing.',
    ['E02', 'P04']),
  'dc-link': note(
    'Locate the capacitor bank across the DC supply rails between conversion stages. It absorbs and releases energy as instantaneous input and output powers differ.',
    'The link provides short-term buffering. Sustained electrical braking still needs a receiving network, another energy store or a dissipation path.',
    ['E02', 'P04', 'P12']),
  'inverter-power-module': note(
    'Follow the DC bus into the switching modules and the phase outputs toward the motor windings. The switching pattern sets the motor-side electrical waveform.',
    'The number of visible modules in a teaching enclosure cannot establish the phase count, switching topology or rated power.',
    ['P04', 'E02']),
  'onboard-braking-resistor': note(
    'Trace energy from the DC link through the controlled chopper connection to the resistor. The resistor releases that energy as heat on the vehicle.',
    'A train can use electrical braking without recovering useful energy. Resistor use is limited by thermal capacity and cooling.',
    ['P12', 'P04']),
  'secondary-suspension': note(
    'Follow the cover down until the internal stop meets the lower rim. The separate elastomer below the rim stays in the support path through the transition.',
    'The stop and lower elastomer have different jobs in this section. Their arrangement and the remaining travel vary among air spring designs.',
    ['N-AIRSPRING'], {
      summary: 'This air spring supports the body through pressurised air in normal service and an internal stop after the cover settles onto the rim.'
    }),
  'axle-disc-brake': note(
    'Watch the wheel and rotor marks slow together as the pads meet opposite disc faces. Trace the reaction from the stationary carrier into its mounting.',
    'The WZT reference identifies the actuator assembly. The surrounding support, axle, running clearance and stopping time illustrate its interfaces.',
    ['N-AXLEACT-WZT']),
  'trailer-bogie': note(
    'Compare pages 11 and 12 of the SF7000 reference. Locate the axle discs on the trailer, then identify the different braking arrangement on the powered bogie.',
    'The lift stand illustrates relative movement between vehicle layers. It does not reproduce a measured track input or ride response.',
    ['N-SF7-TRAILER', 'N-SF7-OEM']),
  'trailer-wheelsets': note(
    'Look between the wheel webs for the bearing housings. During lift the axle centre and housings rise together while the frame moves by a different amount.',
    'Inboard describes the position of the bearings relative to the wheels. The axle rotates inside the bearings while the housings remain guided.',
    ['N-SF7-TRAILER', 'MD01']),
  'trailer-primary': note(
    'Follow the axlebox through the swing arm to the laminated spring under the frame. Watch the separate vertical damper change length during lift.',
    'The arm constrains motion and the spring supports load. The damper’s stroke alone cannot tell you its force without the motion rate and damper characteristics.',
    ['N-SF7-TRAILER']),
  'trailer-frame': note(
    'Compare the frame ends as one axle rises. The frame links the primary supports and provides a common mounting structure for the upper suspension and brake carriers.',
    'The apparent tilt is rigid-body pitch in this demonstration. It cannot be used to infer frame bending or weld stress.',
    ['N-SF7-TRAILER', 'N-SF7-OEM']),
  'trailer-secondary': note(
    'Trace each air spring between its frame seat and body landing. Compare the changing separation at those faces with movement across the primary springs.',
    'The links and dampers constrain or resist particular motions. Counting them as extra vertical springs would give the wrong static load path.',
    ['N-SF7-TRAILER']),
  'trailer-body-interface': note(
    'Follow the floor edge beams across the two upper spring seats. Compare their movement with the pitch of the frame underneath.',
    'This short floor section only identifies the body interface. Motion of the complete car also depends on the other bogie and body mass distribution.',
    ['N-SF7-TRAILER', 'P10']),
  'trailer-longitudinal': note(
    'Trace a braking force from the frame through the central pin and longitudinal buffer toward the body. Compare its direction with the vertical air spring reactions.',
    'A central connection can carry fore-and-aft loads without supporting the main body weight. A centre pin alone does not identify a load-bearing centre plate.',
    ['N-SF7-TRAILER']),
  'trailer-disc-equipment': note(
    'Compare the two discs on a rising axle with the caliper carriers attached to the frame. Follow the relative movement between these mounting points.',
    'The lift illustrates suspension travel. Use the dedicated caliper view to study pad closure, without assuming that the trailer uses that specific actuator.',
    ['N-SF7-TRAILER', 'N-AXLEACT-WZT'])
}
