import {PASSAGE_EVENTS} from './detection-passage.js';
import {turnoutGuide} from './turnout-journey.js';
// Enable playback only where motion explains an authored mechanism. These
// captions describe the illustration, not a real railway operating sequence.
export function applyMotionGuides(views){
  const mechanism=(label,steps,{loop=false,duration=14}={})=>({label,duration,loop,steps:steps.map(([at,label,description])=>({at,label,description}))});
  const rolling=mechanism('Wheelset, bearing and drive relationships',[
    [0,'Retained frame','The bogie frame stays in place while the wheelset turns. Select an axlebox to inspect its bearing rings, rollers and cage.'],
    [.25,'Inner ring and rollers','The axle-side inner ring turns with the wheel. The outer ring and housing remain stationary; the rollers spin while their cage orbits more slowly.'],
    [.5,'Separate torque and support','With rotary propulsion selected, the 12-tooth pinion turns twice for each turn of the 24-tooth axle gear. With LIM selected, thrust acts through the reaction rail while the wheels roll.'],
    [.75,'Follow the rolling set','The cylindrical rollers both spin and travel around the bearing with the cage. This example assumes rolling contact without slip.'],
    [1,'One wheel revolution','The wheel completes one revolution while the slower cage completes only part of a turn.'],
  ]);
  const door=mechanism('Installed door: unlock, drive, close and observe',[
    [0,'Closed and locked','Inspect the door leaves, fixed guide, belt drive and local controller. In this arrangement, opposite sides of one belt move the two leaves.'],
    [.16,'Unlock first','The illustrative lock withdraws before leaf travel. A returned lock indication is distinct from a command.'],
    [.40,'Open leaves','Opposite belt runs move the two supported leaves in opposite directions. The vehicle and wheelsets stay still.'],
    [.55,'Return movement','The pulleys reverse as the leaves return. The position targets move with the leaves; contacts remain fixed.'],
    [.80,'Closed is not yet locked','The targets have returned to the closed position. The lock has not yet reached its illustrated engaged end.'],
    [.96,'Separate returned evidence','The lock engages, and the closed-and-locked feedback changes. This feedback is one input to the train’s departure controls.'],
    [1,'Inspect the endpoint','Use the physical paths to compare the motor-to-leaf transmission with the request, position and lock interfaces.'],
  ]);
  const air=mechanism('Installed air-treatment module: fan and stationary sections',[
    [0,'Locate the air path','Open one roof module. The inlet, filter, heat-exchanger coil, fan and condensate route are separate.'],
    [.25,'Half revolution','The impeller turns on its shaft while the motor casing, filter and coil remain stationary.'],
    [.50,'One revolution','Arrows follow the air through the filter and coil to the fan and outlet.'],
    [.75,'Separate fluid routes','Coil supply and return are separate from the air path and the condensate drain.'],
    [1,'Two revolutions','The rotor completes a second turn while the filter, coil and enclosure remain fixed.'],
  ],{loop:true,duration:12});
  const compressor=mechanism('Piston-compressor section: crank and constant-length rod',[
    [0,'Selected piston example','Open the crankcase and cylinder section to follow one piston. Railway air-supply units also use multi-cylinder and screw compressors.'],
    [.125,'Piston travel','The crankpin moves around the shaft. A constant-length connecting rod drives the piston along its bore.'],
    [.25,'Opposite dead centre','The piston reaches the other end of its geometric stroke. The casing, cylinder and head remain fixed.'],
    [.5,'One crank revolution','The piston completes an intake and compression cycle and returns to its starting position.'],
    [.75,'Treatment and storage','Follow the compressed-air path from the cylinder to the separate dryer and storage receiver.'],
    [1,'Two crank revolutions','The crank and piston return to their original positions. Use the mechanical and air-supply traces to compare different interfaces.'],
  ],{loop:true,duration:16});
  const brake=mechanism('Stationary brake: apply, hold and release',[
    [0,'Released pads','The wheel and disc stay still. Each pad has a visible running clearance to its own friction face.'],
    [.25,'Contact reached','The pneumatic actuator and linkage approach both pad carriers to the disc. The pads stop at contact.'],
    [.5,'Hold geometry','The pads remain in contact with the disc. Brake force depends on actuator force and the friction surfaces.'],
    [.8,'Release movement','The pads move away from the friction faces while the caliper carrier remains fixed to the frame.'],
    [1,'Clearance restored','The pads have moved clear of the disc. Compare the disc’s connection to the axle with the caliper’s connection to the frame.'],
  ]);
  const parking={...brake,label:'Parking function: pad contact and clearance',steps:brake.steps.map((s,i)=>i===1?{...s,description:'The carriers bring the pads to disc contact. The input that applies or releases the parking function depends on the brake architecture.'}:s)};
  const componentAnimations={doors:door,'door-control':door,hvac:air,compressor,brakes:brake,'parking-brake':parking,'brake-control':brake,bogie:rolling,tachometer:rolling,'rotary-traction-motor':rolling,'traction-gearbox':rolling};
  for(const id of ['vehicle','services','bogie'])views[id].componentAnimations={...componentAnimations};
  views.bogie.motion=true;views.bogie.animation=rolling;
  views.services.motion=true;views.services.animation=door;
  views.lim.motion=true;
  views.lim.animation={label:'Travelling field and the passive reaction rail',duration:12,loop:true,steps:[
    {at:0,label:'Primary & secondary',description:'The windings belong to the train-mounted primary. The reaction rail is the passive secondary across the air gap.'},
    {at:.3,label:'Travelling field',description:'The arches mark the travelling magnetic field produced by the primary windings.'},
    {at:.65,label:'Induced response',description:'The changing field induces currents in the conducting reaction rail. It needs no direct traction-power connection.'},
    {at:1,label:'Force interface',description:'Compare the field direction and thrust cue. Keep the air-gap force interface separate from wheel support and current collection.'},
  ]};
  const wash=views['depot-wash'];
  for(const variant of wash.variants){
    if(!['wash','mobile'].includes(variant.id)){variant.motion=false;continue;}
    const mobile=variant.id==='mobile';variant.motion=true;
    variant.animation={label:mobile?'Side gantries beside a stationary vehicle':'Vehicle moving through fixed brushes',duration:14,loop:mobile,steps:mobile?[
      {at:0,label:'At the first end',description:'The stationary vehicle sits between the side gantries. Each carriage has its own running rail.'},
      {at:.25,label:'Alongside the car',description:'Each carriage carries a turning brush and a vertical spray manifold along the side of the car.'},
      {at:.5,label:'Far end',description:'The gantries reach the other end of the illustrated sweep. The vehicle stays in place.'},
      {at:.75,label:'Return sweep',description:'The carriages retrace their path as the brushes continue to turn.'},
      {at:1,label:'Back at the start',description:'The side gantries complete the return sweep. Travel limits and wash cycles depend on the plant.'},
    ]:[
      {at:0,label:'Approach',description:'The leading end is outside the spray arch. Two pairs of brushes stand farther along the track.'},
      {at:.25,label:'First brushes',description:'The leading end has passed the spray arch and reached the first brush pair.'},
      {at:.5,label:'Both brush pairs',description:'Both pairs now overlap the car sides. Follow the axle marks to see which assembly travels.'},
      {at:.75,label:'Leaving the plant',description:'The trailing end has cleared the first pair. The second pair still reaches the car sides.'},
      {at:1,label:'Clear of the brushes',description:'The whole vehicle has passed the final pair. Replay shows another illustrative pass from the same entrance.'},
    ]};
  }
  const enable=(view,id,label,steps,duration=12)=>{
    const option=views[view]?.variants?.find(v=>v.id===id);
    if(option){option.motion=true;option.animation={label,duration,loop:false,steps};}
  };
  const step=(at,label,description)=>({at,label,description});
  for(const id of ['straight','diverging','crossover']){
    const cross=id==='crossover',branch=id==='diverging';
    enable('turnout',id,cross?'A wheelset across two linked turnouts':'A wheelset along the selected route',[
      step(0,'Approach',cross?'The wheelset begins on the first track. Both turnout settings are fixed for this illustration.':'The wheelset approaches a fixed selected blade arrangement.'),
      step(.2,'Switch region','The rotating wheels follow the selected rail pair; the points do not move beneath them.'),
      step(.5,cross?'Connecting track':'Continue along the route',cross?'The wheelset passes into the connecting track between the two turnouts.':branch?'The wheelset turns along the branch centreline.':'The wheelset remains on the straight centreline.'),
      step(.85,cross?'Second turnout':'Beyond the crossing',cross?'The second fixed turnout leads onto the other track.':'The wheelset continues beyond the crossing region along the selected alignment.'),
      step(1,'Passage complete','The wheelset has followed the selected rail pair. The point setting stays fixed throughout its passage.')
    ],14);
  }
  for(const route of ['straight','diverging'])views.turnout.variants.find(v=>v.id===route).animation=turnoutGuide(route);
  for(const id of ['proved','unproved','detector-missing']){
    const incomplete=id==='unproved',missing=id==='detector-missing';
    enable('switch-drive',id,'Move, lock and detect both blades',[
      step(0,'Start at end A',missing?'The near blade is open and the far blade closed, with both locks engaged. The far detector input is unavailable, so neither end is indicated.':'The near (machine-side) blade is open and the far blade closed. Both locks are engaged and A is indicated.'),
      step(.15,'Release the locks','The locks withdraw before blade movement. Neither end is indicated while the locks are released.'),
      step(.45,'Move both blades','Two operating rods move the blades. Two separate detector rods follow them: one short connection to the near blade and one long connection to the far blade.'),
      step(.72,incomplete?'Stop short':'Reach end B',incomplete?'The blades stop between the ends. Both locks remain released and neither end is indicated.':'The near blade has closed against its stock rail; the far blade is open. The locks are still released.'),
      step(.9,incomplete?'Locks stay released':missing?'Locked, input missing':'Lock and detect B',incomplete?'The incomplete throw cannot establish either locked end.':missing?'Both locks engage at B, but the far-blade detector input is unavailable. B is not indicated.':'Both locks engage. With the closed blade, open blade and lock conditions satisfied, B is indicated.'),
      step(1,'Follow the indication',incomplete||missing?'Neither end is indicated. Follow the missing B input to the interlocking.':'B is indicated. Follow this input to the interlocking, alongside the other route conditions.')
    ],12);
  }
  for(const id of ['short','long'])enable('depot-train-fit',id,'Follow the train into the inspection hall',[
    step(0,'On the approach','The same illustrative two-car train approaches an open portal.'),
    step(.45,'Through the portal','The wheelsets stay on one continuous rail pair while the building and pit remain fixed.'),
    step(.84,'Check the leading axle',id==='short'?'The amber marker identifies the leading axle outside the pit. The blue marker identifies the rear axle.':'Both blue axle markers fall inside the longer working pit.'),
    step(1,'Compare pit coverage','Use the other hall option to check the same stop position against a different building and pit length.')
  ],11);
  enable('jm-axial-fan','long-case','From fixed shell to axial flow',[
    step(0,'Enclosed fan','Look through the mounting flange into the casing. The motor sits behind the impeller.'),
    step(.24,'Reveal the supports','The section hides half the shell. Four fixed arms hold the motor housing; the external terminal box connects to the stationary motor.'),
    step(.45,'The impeller turns','The shaft, hub and blades rotate together. The terminal box, casing, motor housing and support arms stay fixed.'),
    step(.70,'Follow air through the fan','The blue arrows travel along the axis, between the hub and casing. They explain through-flow, not speed or pressure.'),
    step(1,'Back to the exterior','The section closes. The adjoining duct, damper and silencer belong to the wider system.')
  ],11);
  enable('ek-eu-damper','equipment','One blade, one fixed case',[
    step(0,'Open equipment view','The broad blade sits along the opening. The rectangular case and covered side actuator remain fixed.'),
    step(.27,'Watch the blade turn','One plate rotates across the case about a horizontal axis. No linkage or control timing is represented.'),
    step(.55,'Blade across the opening','The single blade is face-on. Its thick outer case is a different part.'),
    step(1,'Read the open cross-section','The blade returns along the case. Use Duct section for the separate airflow explanation.')
  ],12);
  enable('ek-eu-damper','air-path','An open path, then a closed face',[
    step(0,'Face across the duct','The blade covers the main path. Leakage is a separate property, not shown.'),
    step(.28,'The blade turns','This is a position comparison. The illustration does not measure airflow during the move.'),
    step(.55,'Read the open passage','The blue marks indicate passage above and below the aligned blade, not flow rate or pressure loss.'),
    step(.77,'The main passage closes','The blue path is no longer drawn. This does not imply zero leakage.'),
    step(1,'Compare the closed face','The blade stands across the duct again. The outside case has not moved.')
  ],12);
  enable('station-lift-reference','section','Street to platform',[
    step(0,'Wait at street level','The car is aligned with the lower floor. Look for the metal sill at the threshold.'),
    step(.19,'Open a level path','Both sets of doors clear the opening. The floor of the car sits level with the landing.'),
    step(.36,'Close before travel','The passenger marker is inside. Both sets of doors close before the car rises.'),
    step(.58,'Between landings','The passenger and car rise together. Both landings remain fixed and closed.'),
    step(.86,'Arrive at platform level','The car stops level before the upper doorway opens. The lower doorway remains closed.'),
    step(1,'Continue to the platform','The blue marker crosses the threshold at the upper landing. The adjacent stairs serve a different route.')
  ],14);
  enable('cast-coil-transformer','district','From AC supply to DC return',[
    step(0,'Incoming AC','Start at the amber incoming supply on the left. The AC marker oscillates in its own segment; it does not travel through the transformer.'),
    step(.19,'Magnetic coupling','The violet rings represent a changing magnetic field. The two windings are not electrically connected.'),
    step(.42,'AC enters the rectifier','The secondary has an AC output of its own. The second amber path ends at the rectifier.'),
    step(.65,'DC feeds the train','The orange route follows the positive feeder and load. It is a separate circuit from the AC side.'),
    step(.86,'Return by the running rails','The blue route traces the DC return from the load to the negative bus. This running-rail example is not a wiring map for the photographed equipment.')
  ],15);
  enable('rectifier-cabinet','integrated','Enclosure, cooling and separate compartments',[
    step(0,'Vented leaves closed','The fixed enclosure surrounds the assembly. Its vent openings are visible.'),
    step(.34,'Upper and lower bays','Both virtual leaves open. The diode and cooling block is above the distinct lower disconnect compartment.'),
    step(.60,'Air rises past the fins','Blue markers illustrate natural convection beside the fins. No air rate or temperature is modelled.'),
    step(.80,'Trace the conductor region','Copper members are distinct from the fins. The ideal bridge is a separate explanation, not a wiring guide.'),
    step(1,'Return to exterior','The virtual leaves close and the internal equipment stays still.')
  ],13);
  enable('trailer-bogie','trailer','Two stages between the wheels and body',[
    step(0,'Two wheelsets at rest','Look between the wheels for the inboard axleboxes. The lower pads are an illustrative stand, not running track.'),
    step(.32,'One wheelset rises','The two wheels move together. The swing arms pivot and the laminated rubber springs change height between axlebox guidance and frame.'),
    step(.57,'The frame moves less','The welded frame rises and pitches. The air springs span from the frame to the body section, which moves less in this illustration.'),
    step(.74,'A separate longitudinal path','The amber marker identifies the centre pin and buffer. It transfers fore-and-aft forces; the air springs carry vertical load.'),
    step(1,'Back on level pads','Both wheelsets return to level. The discs travel with the axles and the caliper carriers stay attached to the frame.')
  ],13);
  enable('axle-disc-brake','wzt','Opposed pads on an axle disc',[
    step(0,'Running gaps','Each pad starts clear of its own disc face. The caliper is mounted to the fixed bracket.'),
    step(.16,'Pads approach','The pads move towards the disc from opposite sides. The disc does not move sideways.'),
    step(.4,'Both faces contact','The amber marks show pad contact as the wheelset slows. The timing illustrates motion only.'),
    step(.88,'Pads withdraw','Both pads move outward. The disc, axle and fixed attachment remain in place.'),
    step(1,'Gaps restored','The two gaps are open again. Orbit to see the difference between the disc hub and the fixed caliper mount.')
  ],10);
  enable('secondary-suspension','section','Air support and alternate support',[
    step(0,'Air supports the cover','The cover is held above the rim. The gap below the internal bump stop is open.'),
    step(.4,'Cover settles','The cover and stop descend together; the bellows folds between them and the stationary rim.'),
    step(.8,'Stop meets the rim','The stop contacts the rim. The load now reaches the rim through the bumper instead of the air.'),
    step(1,'Same lower spring','The lower elastomer remains between the rim and bogie in both conditions.')
  ],9);
  enable('crossing','frog','How both wheels cross the gap',[
    step(0,'Approach','Both treads start on ordinary running rails. Follow the crossing-side wheel from left to right.'),
    step(.41,'Wing rail','The crossing-side tread rides the wing, while the other tread stays on its running rail. Amber marks the separate lateral guidance surface.'),
    step(.52,'Shared support','At this illustrated position the same crossing-side tread sits over wing and nose. The two blue marks show usable surfaces, not a load split.'),
    step(.64,'Crossing nose','The crossing-side contact continues on the nose. The opposite running rail still supports the other wheel.'),
    step(1,'Beyond the crossing','Both treads have returned to ordinary running rails. The transfer region varies with wheel and crossing shape.')
  ],12);
  enable('train-detection','track-circuit','Wheelset shunt and track-circuit indication',[
    step(0,'Section clear','Trace the blue loop from the feed along one rail, through the relay and back along the other rail. The relay is energized in this healthy example.'),
    step(PASSAGE_EVENTS.firstIn,'First axle enters','The first wheelset bridges the rails. The amber path now bypasses the relay, which drops out.'),
    step(PASSAGE_EVENTS.lastIn,'Both axles inside','Each wheelset provides a path between the rails. The two amber bridges show where current can cross, without modelling how much takes each path.'),
    step(PASSAGE_EVENTS.firstOut,'First axle leaves','The front axle has crossed the insulated joints. The rear wheelset still shunts this section, so the relay stays de-energized.'),
    step(PASSAGE_EVENTS.lastOut,'Last axle clears','Both axles are beyond the section. The circuit returns to its clear indication in this fault-free example.'),
    step(1,'Observe the distinction','The receiver responds to the electrical circuit. Rail contamination, circuit faults and wheel–rail contact can affect the indication.')
  ],14);
  enable('train-detection','axle-counter','Entry, exit and remaining axle counts',[
    step(0,'Zero count before entry','The assumed valid example begins with no axle in the section. Amber marks are entries, cyan marks exits and pale marks the difference.'),
    step(PASSAGE_EVENTS.firstIn,'First entry','The leading axle passes the entry head. The cumulative entry count increases to one.'),
    step(PASSAGE_EVENTS.lastIn,'Two entries','Both axles have entered and neither has exited. The remaining count is two.'),
    step(PASSAGE_EVENTS.firstOut,'First exit','One axle has passed the exit head. Entries remain two, exits become one and one axle remains.'),
    step(PASSAGE_EVENTS.lastOut,'Counts balanced','Two entries and two exits leave a zero difference in this unfailed example. The cumulative counts remain visible.'),
    step(1,'Passage complete','A zero difference supports a clear indication only while the counting system remains valid. Faults and recovery require separate checks.')
  ],14);
  enable('train-detection','axle-counter-stopped','Compare counts when the second axle stays inside',[
    step(0,'Before entry','No axle is inside the section in this teaching example.'),
    step(PASSAGE_EVENTS.firstIn,'First entry','The entry head sees the leading axle. The section is occupied.'),
    step(PASSAGE_EVENTS.lastIn,'Both inside','Two entered, none exited; both axles remain.'),
    step(PASSAGE_EVENTS.firstOut,'First exit','The front axle has crossed the exit head. One remains inside.'),
    step(1,'Stopped inside','Two entries, one exit. The zero-count clear condition is not met. Compare this with the complete pass.')
  ],14);
  enable('train-detection','balise','A passing reference followed by odometry',[
    step(0,'Before the reference','The onboard reader approaches the track-mounted transponder. A balise is not a continuously broadcasting track-occupancy detector.'),
    step(.45,'Approach the coupling region','The train antenna energizes the passive Eurobalise as it approaches. The rings mark the local exchange area.'),
    step(.5,'Reference received','The onboard equipment receives a telegram. The yellow marker on the display records the position reference. Distance from this point starts at zero.'),
    step(.75,'Beyond the reference','The train has left the balise. The blue line grows from the retained marker as odometry estimates travel since the reference.'),
    step(1,'Reference retained','The balise supplies a location reference at one point. Onboard motion measurements estimate travel between references.')
  ],14);
  enable('depot-maintenance','lifting','Lower one bogie, then transfer the carrier',[
    step(0,'Aligned below the body','One separated bogie is below its original position. The carbody rests on fixed supports and the other bogie remains attached.'),
    step(.2,'Deck lowered','The lift deck lowers while the base carrier remains on its transverse guides.'),
    step(.5,'Transverse transfer','Only after lowering, the carrier travels sideways through the open cutaway channel.'),
    step(.8,'Bogie clear of the vehicle','The carrier reaches the end of the illustrated outward transfer. The body has not moved.'),
    step(1,'Inspect the load paths','The carrier holds the bogie clear of the vehicle. Compare its load path with the supports holding the carbody.')
  ],14);
  enable('depot-maintenance','jacks','Synchronized saddles raise the body',[
    step(0,'Saddles in contact','Four illustrated saddles meet compatible points under the body. Both bogies remain on the rail.'),
    step(.25,'Shared upward movement','The body and all four saddles rise together; their contact is retained.'),
    step(.5,'Body above the bogies','The growing separation exposes the distinction between lifting the body and lowering a bogie.'),
    step(.85,'Continue the same lift','Every saddle follows the same illustrated displacement. Columns and bogies stay fixed.'),
    step(1,'Raised endpoint','The saddles support the raised body while the bogies remain on the rail. Their coordinated movement keeps the illustrated body level.')
  ],12);
  enable('railway','movement','Two trains, three station stops',[
    step(0,'Outer platforms','The two trains wait on separate tracks at opposite ends.'),
    step(.24,'Between stops','Both trains travel towards the middle station.'),
    step(.50,'Middle station','The two trains stop on separate tracks, each beside its own platform.'),
    step(.73,'Next station','Each train leaves the middle station towards the opposite end.'),
    step(1,'Outer platforms','Both trains have reached their final platforms. Use Replay to repeat the sequence.')
  ],16);
  // These two sequences trace functional connections. The trains remain at
  // the outer stops and the sequence clock has no electrical time scale.
  enable('railway','power','Follow the DC circuit',[
    step(0,'Supply','Start at the substation. The amber path represents the outgoing DC supply after conversion and protection.'),
    step(.30,'Vehicle loads','Each vehicle connects across the supply and return. The two loads are in parallel.'),
    step(.65,'Return','Follow the cyan path from each load back to the substation. Both sides of the circuit are needed for current to flow.'),
    step(1,'Complete circuit','The highlights trace one circuit in reading order. They do not show the time it takes electricity to travel.')
  ],12);
  enable('railway','information','Trace the communications network',[
    step(0,'Backbone','Find the link shared by the control centre and station equipment. Violet lines represent communication links.'),
    step(.30,'Station branches','A station connects local devices to the wider network. A link alone cannot tell you whether a message is current.'),
    step(.65,'Power and depot','The control centre also exchanges information with substation and depot equipment. Local controls have their own responsibilities.'),
    step(1,'Shared network','The order follows the drawing. It does not define message direction, timing or who can authorise a movement.')
  ],12);
  enable('depot-yard','reception','Arrival on the reception road',[
    step(0,'Approach the boundary','The front of the car is just short of the dashed control boundary. Locate the points beyond reception.'),
    step(.38,'Cross the boundary','The front is in reception while the rear is still on the approach. Follow the turning wheels along the straight track.'),
    step(.82,'Stop on the reception road','The rear has cleared the boundary. The front stops short of the first points. Handover is a separate decision.'),
    step(1,'Inspect the stopped train','Use the model controls to inspect the reception road and adjacent yard roads.')
  ],12);
  const latheSteps=[
    step(0,'Supported wheelset','The selected installed axle is aligned over the machine; the adjacent axle remains supported by rail.'),
    step(.15,'Tool approach','The tool carriers approach the wheel-profile region while the vehicle stays in place.'),
    step(.45,'Rotation and feed','Only the selected axle and contacting drive rollers rotate. The tool carriers make an illustrative axial feed.'),
    step(.85,'End of illustrated pass','The illustrated cutting pass ends. The wheel profile would then be measured against the required limits.'),
    step(1,'Tools withdrawn','The tool carriers withdraw while the wheelset remains supported by the machine.')
  ];
  enable('depot-maintenance','wheel-lathe','Installed wheelset and underfloor lathe',latheSteps,14);
  enable('depot-workshop','u2000','Fixed bed, driven wheelset, separate measurement',[
    step(0,'Wheelset at rest','The picture locates a wheelset across two workstations. The base, side heads and panel are fixed.'),
    step(.25,'Rollers turn','The rollers meet the treads from below. See the pale witness marks move opposite the marked wheel.'),
    step(.52,'Axle turns in place','Both wheels turn around the same centreline. Neither the bed nor the profile tools move with them.'),
    step(.82,'Measuring head approaches','The head is separate from the cutters and drive rollers. This stage shows its role, not a machining cycle.'),
    step(1,'Measurement remains separate','The head withdraws. An actual profile decision requires its own measurement and acceptance criteria.')
  ],13);
  enable('depot-workshop','lathe','Installed wheelset and underfloor lathe',latheSteps,14);
  for(const id of ['fan','air-handler']){
    const axial=id==='fan';
    enable('ventilation-unit',id,axial?'Axial fan rotor and fixed air path':'Air-handler blower and treatment sections',[
      step(0,axial?'Rotor and housing':'Blower and air path',axial?'Inspect the rotor inside its fixed housing. The arrows identify the illustrated air path.':'Inspect the blower, filter and coil as different parts of the same air-handling unit.'),
      step(.25,'Half turn','The rotor turns while its supporting frame and enclosure stay fixed.'),
      step(.5,'One revolution',axial?'A complete turn relates the rotating blade assembly to the fixed axial air path.':'The blower has completed one turn; filters and coils remain stationary treatment sections along the air path.'),
      step(.75,'Continuing rotation','The rotor continues turning. Delivered airflow depends on the fan and the resistance of the connected air path.'),
      step(1,'Two revolutions','The rotor completes two turns and the animation repeats.')
    ],12);
    views['ventilation-unit'].variants.find(v=>v.id===id).animation.loop=true;
  }
  enable('ventilation-unit','damper','Actuator, common linkage and open-position indication',[
    step(0,'Closed blades','The parallel blades begin closed. No open-path arrows or open-position indication are shown.'),
    step(.25,'Linked movement','The actuator reduction gears and output crank move the common link, turning the blades together.'),
    step(.5,'Part-way open','The mechanism is between end positions. The open-position indication remains absent.'),
    step(.9,'Full opening','The blades reach the open end, creating an air passage. Airflow also requires a pressure difference.'),
    step(.98,'Open indication','The separate open-position contact changes after the mechanism reaches its open end.'),
    step(1,'Inspect the endpoint','Compare the actuator motion, blade position and separate position contact.')
  ],12);
  const pump=mechanism('Pump working section: shaft, impeller and fixed casing',[
    [0,'Open the hydraulic cover','The impeller, shaft sealing region, coupling and casing have separate physical roles.'],
    [.25,'Half revolution','The shaft, coupling and impeller rotate together. The motor housing, seal support and collecting casing remain fixed.'],
    [.50,'One revolution','Follow water from the axial inlet into the impeller eye, then outward through the vanes to the collecting casing.'],
    [.75,'Separate the control question','Pump starting and sprinkler operation have separate controls. A typical closed sprinkler opens locally when heat activates its thermal element.'],
    [1,'Two revolutions','The rotor returns to its starting orientation. Actual duties, start logic and supervision belong to the selected pump system.'],
  ],{loop:true,duration:12});
  for(const view of ['station-plant','fire-systems']){
    const option=views[view].variants.find(v=>v.id==='water');option.motion=true;option.animation=pump;
  }
  const plantAir=views['station-plant'].variants.find(v=>v.id==='air');plantAir.motion=true;plantAir.animation={...air,label:'Plant air-handler: fan and stationary sections',steps:air.steps.map((step,index)=>index?step:{...step,description:'Open the air-handler enclosure. The inlet, filter, heat-exchanger coil, fan and condensate route are separate.'})};
}
