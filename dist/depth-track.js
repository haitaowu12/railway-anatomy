// Track, guideway and rolling stock. Each case changes one feature of a teaching example.
export const studies = {
  'running-rail': [
    'Wheel contact', 'Rail bends between seats', 'Reactions at rail feet',
    'The head accepts a concentrated wheel force. The web connects it to a broad foot, so the section can resist bending while spreading contact at the seat.',
    'If the foot width matches a fastening drawing, must a worn rail have the correct running profile?',
    'A rail may still fit its clips after traffic has removed metal from the head. The changed head shape can shift the contact patch even with the same seat geometry.',
    'A measured transverse profile compared with the original section distinguishes head wear from changes in rail position.',
    'N-MOST', 'Which feature of the rail does this fastening have to fit?',
    'Find the 60E1 foot width in the KE1/4 MOST description and locate that dimension below the web in the model.', 0
  ],
  'reaction-rail': [
    'Travelling magnetic field', 'Currents induced in plate', 'Longitudinal reaction force',
    'A changing field from the moving vehicle induces currents in the conducting secondary. Their interaction with the field produces opposing longitudinal forces on the vehicle and guideway.',
    'Could the train still have auxiliary power where a section of reaction plate is absent?',
    'Yes. A separate conductor can still feed the vehicle while a primary over the gap loses its usual secondary. Other primaries may still produce thrust.',
    'A location-based thrust anomaly calls for comparison of plate continuity and clearance with vehicle current records.',
    'P02', 'Which part of this motor extends along the route?',
    'Match the two mounting locations in the RTRI explanation to the flat primary and plate, then locate the independent supply path.', 1
  ],
  'track-ballasted': [
    'Passing axle', 'Rail shares load', 'Several sleepers respond',
    'A continuous rail behaves like a beam on a series of yielding supports. How far it bends at one seat depends partly on how much neighbouring seats move.',
    'What changes if a small gap develops beneath one sleeper?',
    'Until the gap closes, nearby sleepers carry more of the passing load. Contact can then return abruptly, even though the unloaded track looks level.',
    'Relative sleeper motion under comparable passing axles can reveal a support gap that a static level survey misses.',
    'K01', 'Why might two apparently similar track defects need different work?',
    'Compare Network Rail’s descriptions of rail renewal and ballast cleaning with the upper and lower parts of the section.', 1
  ],
  'track-ballast': [
    'Water enters track', 'Flow through connected voids', 'Water reaches drain',
    'The stone skeleton transmits forces while the connected spaces between stones carry water. Fines can occupy the narrow passages that govern flow long before every space is filled.',
    'Two samples receive equal rainfall. Which tends to retain more water if one has accumulated fines?',
    'The fouled sample can retain more water as its permeability falls. An open outlet cannot compensate for every restriction within the bed.',
    'Fines content and measured permeability help distinguish a restricted bed from a blocked downstream drain.',
    'K03', 'Why did the researchers compare hydraulic conductivity with electrical resistivity?',
    'Follow the study summary from retained water to the two measured properties and identify which one directly describes flow.', 1
  ],
  'track-subballast': [
    'Ballast contact forces', 'Graded intermediate layer', 'Stress on subgrade',
    'A graded layer redistributes concentrated contacts and can limit migration of fine soil into the coarse stone. Its effectiveness depends on the size distribution of particles on both sides.',
    'If one layer is replaced by equally thick but much coarser material, is separation preserved?',
    'Larger connected openings may admit soil particles during repeated wet loading. Thickness alone cannot predict how well adjacent materials stay separate.',
    'Particle-size distributions and evidence of fines migrating across the interface test the proposed separation mechanism.',
    'K02', 'How does the report distinguish subballast performance from subgrade performance?',
    'Trace the three materials named in the report summary down through the section and compare the interfaces bordering each one.', 1
  ],
  'track-formation': [
    'Repeated sleeper loads', 'Soil deforms beneath formation', 'Track level changes',
    'Some deformation recovers when an axle passes. A small permanent part can accumulate under repeated loading, changing the level of a longer stretch of track.',
    'What might explain the same dip returning after the ballast has been reprofiled?',
    'Reprofiling can restore the rail level while movement deeper in the foundation continues. Recurrence suggests a persistent cause, though it does not identify the layer responsible.',
    'Time-series level surveys, moisture observations and ground investigation records can separate deeper settlement from local ballast movement.',
    'K02', 'Why does the report consider soil and rock when assessing the track?',
    'Compare its account of material properties and performance with the lowest support surface visible in the cross-section.', 1
  ],
  'track-sleeper': [
    'Two rail-seat loads', 'Sleeper bends across track', 'Ballast contact pressures',
    'The sleeper links the two rail seats across the track. Its underside receives numerous uneven stone reactions, so bending depends on where those reactions act.',
    'What changes if the same load is spread over a greater effective contact area?',
    'Average pressure falls. For example, doubling the area halves the average pressure, although individual stone contacts can still carry much higher local pressures.',
    'An underside contact pattern and measured sleeper deflection provide different evidence about the quality of support.',
    'M11-USP', 'Which interface does an under-sleeper pad modify?',
    'Find the resilient layer in the supplier illustration and compare its extent with the two much smaller pads beneath the rails.', 2
  ],
  'track-rail-pad': [
    'Vertical rail force', 'Pad compresses', 'Rail seat deflects',
    'At one operating point a pad can be approximated as a spring. Its stiffness describes the extra force required for a small additional compression.',
    'In this simple approximation, what happens if pad stiffness doubles at the same added load?',
    'The extra compression halves. The total track movement falls by a smaller fraction if the sleeper and foundation also move.',
    'A force–deflection curve at the relevant preload and temperature helps distinguish changes in the pad from movement beneath the seat.',
    'K06', 'Where does the W 21 fastening allow vertical movement?',
    'Find the description of the elastomeric pad and compare the vertical force path with the restraints beside the rail foot.', 1
  ],
  'track-rail-clip': [
    'Spring deflection', 'Elastic hold-down force', 'Rail foot remains seated',
    'Deflecting a spring clip stores elastic energy. The clip can follow small movements of the rail foot while continuing to press on it.',
    'Would two clips with the same outline necessarily exert the same force if their installed deflections differed?',
    'For otherwise identical springs, the smaller elastic deflection generally produces less force. A photograph showing both clips present cannot establish equal restraint.',
    'Clip seating, component compatibility and measured toe load address separate parts of a fastening assessment.',
    'K05', 'How does a threadless clip develop restraint?',
    'Compare the e-Clip spring-steel form with the contact at the rail foot and the part retained by the shoulder.', 0
  ],
  'track-insulator': [
    'Side force at foot', 'Insulating insert bears', 'Shoulder resists movement',
    'In a fastening with a side insulator, a shaped polymer piece can transmit lateral load while interrupting a metallic contact path. Its thickness also affects rail location.',
    'Can a worn insert affect alignment while still electrically separating the parts?',
    'Yes. Wear can increase lateral play before direct metal contact occurs. Moisture and contamination can also affect electrical performance independently of that play.',
    'Rail-seat geometry and electrical resistance measurements answer different questions about the same interface.',
    'K07', 'Where does this fastening family provide for lateral adjustment?',
    'Find the adjustable baseplate option and compare the direction of its adjustment with the insert beside the modelled rail foot.', 1
  ],
  'track-baseplate': [
    'Force at rail foot', 'Baseplate distributes load', 'Support reacts beneath plate',
    'A plate spreads load over its bearing area and brings the rail restraints and structural fixings into one assembly. Contact beneath the plate determines how much area actually carries compression.',
    'If one edge loses support, will the remaining contact pressure stay uniform?',
    'The effective bearing area shrinks and the plate may rock. The same total force can then produce larger local stresses near the remaining contacts.',
    'Bearing marks, relative movement at plate edges and the condition of the intermediate layer help identify uneven support.',
    'K08', 'Which parts of DFF 100 provide rigidity and which provide resilience?',
    'Locate the reinforced plate and elastomeric layers in the product description and trace their order beneath the rail.', 2
  ],
  'track-direct-fixation': [
    'Rail load and vibration', 'Resilient fastening assembly', 'Structural deck reaction',
    'With no stone bed at the seat, much of the local compliance comes from designed interfaces in the fastening. Two elastic layers in series contribute separate deflections under the same force.',
    'If one of two equally compliant layers becomes effectively rigid, how much local movement remains?',
    'In a linear example each layer originally contributed half the movement. The other layer still deflects, leaving about half the original assembly movement.',
    'Separate rail-to-plate and plate-to-deck displacement records indicate which interface accounts for the movement.',
    'K08', 'Which DFF 100 features allow movement on a stiff concrete base?',
    'Compare the functions assigned to the rail pad and intermediate plate with the two measurement positions in this example.', 1
  ],
  'track-slab': [
    'Rail-seat reactions', 'Slab spreads load', 'Foundation supports slab',
    'A slab distributes load through bending. Embedded support blocks can establish the rail seats while the surrounding concrete connects them into a continuous structural layer.',
    'If a short length of foundation settles, must the slab immediately follow its full shape?',
    'A stiff slab can bridge part of a local depression. That can increase bending and concentrate reactions where contact resumes, even when the rail level has changed little.',
    'Deflection under load, crack patterns and evidence of voids beneath the slab provide complementary observations.',
    'K09', 'How are individual support blocks incorporated into RHEDA 2000?',
    'Find the bi-block sleeper in the system description and contrast its connection to concrete with the sleeper resting in ballast.', 2
  ],
  'track-plinth': [
    'Deck elevation', 'Plinth and seat stack', 'Running surface elevation',
    'Vertical dimensions accumulate from the deck through the concrete pedestal, adjustment layers, fastening and rail. The same rail level can therefore result from different combinations of component heights.',
    'If the pedestal is 3 mm higher and a seat layer is 3 mm thinner, what happens to the unloaded rail level?',
    'The two differences cancel in this height calculation. The loaded level could still differ if the replacement layer has different stiffness.',
    'A common survey datum and thickness records for the seat layers are needed to explain a measured elevation difference.',
    'K08', 'Where can a fastening accommodate a difference in support height?',
    'Identify the DFF 100 height adjustment plates and distinguish them from the raised concrete pedestal in the illustration.', 1
  ],
  'track-embedded': [
    'Wheel passes along rail', 'Elastic surround deforms', 'Channel receives distributed load',
    'A continuous elastic surround transfers load along the rail and into the channel walls and base. A local loss of contact changes that distribution even where paving conceals the interface.',
    'How could a short unsupported length change the response of an otherwise continuous system?',
    'The rail bends across the gap and transfers more force into the supported edges. A local change in movement may appear before an obvious defect develops in the pavement.',
    'A longitudinal deflection survey and evidence of separation at exposed edges can help locate a discontinuity.',
    'K10', 'What makes support continuous in the QTrack example?',
    'Trace the elastic profiles around the rail and compare their lengthwise continuity with the spacing of individual fastening plates.', 1
  ],
  'track-turnout': [
    'Selected switch position', 'Continuous pair of rails', 'Wheelset follows one route',
    'A turnout connects two possible alignments to one approach. The switch selects the entry, the connecting rails establish the curvature, and the crossing accommodates the intersecting rail paths.',
    'If a plan shows two exits but only one common crossing, does one route bypass the crossing area?',
    'Both routes pass through the crossing area. Which wheel traverses the interruption depends on the selected path, while the other follows an outside running rail.',
    'A turnout plan showing both running edges helps locate which wheel path includes the interruption on each route.',
    'N-ONR-TURNOUT', 'How many distinct running paths use the crossing in drawing B-1412?',
    'Follow each pair of rails from the switch to its exit and compare the common components with the model.', 0
  ],
  'track-stock-rail': [
    'Wheel approaches switch', 'Stock and blade profiles meet', 'Contact transfers gradually',
    'The fixed stock rail must support wheel contact and provide space for a tapered blade. In some designs the mating surfaces are shaped together to distribute material between the two rails.',
    'Could a thicker blade tip affect wheel guidance even if the stock rail stays in its original position?',
    'Extra blade material can change the combined running edge. A matched stock-rail profile can make room for the blade while keeping the transition smooth.',
    'Paired cross-sections through the stock rail and blade reveal changes that a gauge measurement farther along the track can miss.',
    'K13', 'How does TOZ accommodate a reinforced front section of the blade?',
    'Compare the coloured reference lines in the manufacturer’s diagram and identify which fixed surface changes shape.', 1
  ],
  'track-switch-rail': [
    'Tapered blade closes', 'Contact patch changes rail', 'Wheel follows selected edge',
    'The thin end of a switch blade establishes a guiding edge before the thicker section can take more tread load. The relative heights of blade and stock rail influence where that transfer occurs.',
    'Would a wheel with a different tread profile necessarily start loading the blade at the same point?',
    'No. A change in contact geometry can move the first loaded position along the taper, even with identical blade travel.',
    'Wheel and rail profiles taken at known positions help explain wear concentrated farther along one blade than another.',
    'K13', 'Why does the TOZ description discuss blade height as well as thickness?',
    'Find the change in blade lowering and relate it to the transition from the stock rail onto the selected blade.', 1
  ],
  'track-closure-rail': [
    'Route leaves the switch', 'Connecting rail sets curvature', 'Path enters crossing',
    'A closure rail joins two geometrically constrained locations. Its curvature and the direction of its running edge at each end influence how smoothly a wheelset reaches the crossing.',
    'If the end points stay fixed but the rail bows between them, is the wheel path unchanged?',
    'The endpoints still meet, yet the local curvature and approach angle can change. The wheelset may encounter a sharper change of direction within the connecting length.',
    'An alignment trace through the middle and both ends can reveal a local change hidden by an endpoint-only comparison.',
    'N-ONR-TURNOUT', 'Where do the closure rails fit among the supplied turnout parts?',
    'Find closure rails in the supply list and trace the corresponding lengths between switch and crossing on the plan.', 1
  ],
  'track-frog': [
    'Two running edges intersect', 'Flangeway interrupts one edge', 'Tread changes support',
    'At a fixed common crossing the flange of one route needs space through the running path of the other. Wing rails and the nose share the job of supporting a tread across this interruption.',
    'How would a movable nose change the geometry seen by a wheel on its selected path?',
    'The nose can align with the appropriate wing rail and close the interruption on that path. Its position then becomes another condition that the route arrangement must account for.',
    'The crossing type and the pattern of contact marks distinguish a fixed transfer zone from a movable interface.',
    'TW03', 'Which part moves in the EHZ HBS-HB example?',
    'Compare the movable vee and wing rails with the fixed flangeway shown in the wheel-passage study.', 1
  ],
  'track-check-rail': [
    'Wheelset shifts sideways', 'Opposite wheel meets guide', 'Flange clears crossing nose',
    'A check rail can bear against the back of one wheel. The rigid axle transmits the lateral constraint to the wheel crossing the gap on the other side.',
    'Why could extra clearance at the guide matter even if the opposite crossing nose were new?',
    'The wheelset could travel farther sideways before back contact limits it. That changes the margin between the crossing-side flange and the nose.',
    'The wheel back-to-back dimension and the check face position relative to the nose are a meaningful pair of measurements.',
    'K15', 'Why does the example place its guard rail opposite the frog?',
    'Locate the separator blocks and trace the effect of their spacing through the axle to the far wheel.', 1
  ],
  'track-stretcher': [
    'One blade moves', 'Stretcher transmits displacement', 'Other blade follows',
    'A stretcher bar constrains relative motion at its attachment points. Its joints transmit alternating forces as the switch moves and as the two rails respond to traffic.',
    'If one joint develops play, could the drive complete its travel before both rails have moved as expected?',
    'Some initial movement can take up the play without moving the connected blade. A drive trace alone cannot establish the separation of the rails along their length.',
    'A comparison of both blade positions at successive connections can reveal lost motion at an individual joint.',
    'K16', 'What did the Grayrigg investigation establish about the relationship between the blades?',
    'Compare the report’s account of stretcher-bar connections with the separate drive and position-sensing links in the illustration.', 1
  ],
  'track-point-machine': [
    'Movement requested', 'Drive transfers force', 'Lock retains final position',
    'A powered mechanism converts actuator motion into switch displacement. A lock provides restraint at the required position, giving the completed movement a different mechanical condition from a drive that has simply stopped.',
    'Suppose two movements take equally long but only one ends with the lock engaged. Are their outcomes equivalent?',
    'No. Equal operating times describe duration. Only one example has established the specified mechanical restraint at the end of travel.',
    'A synchronized travel record and independent lock indication help distinguish motion duration from the achieved state.',
    'PM02', 'Why can a point-setting system include several setting and locking units?',
    'Find the locking arrangement in the UNISTAR HR data and compare its functions with the separate links drawn in the model.', 2
  ],
  'track-point-detection': [
    'Blades reach end positions', 'Detector rods transmit position', 'Position evidence returned',
    'Separate sensing links can observe the closed blade against its stock rail and the clearance of the open blade. A combined indication depends on the conditions the detector actually monitors.',
    'What can be concluded if the closed blade is confirmed but the open blade has no valid report?',
    'Closure is supported for one blade. The missing report leaves the other blade’s clearance unresolved, even if the drive reports a completed stroke.',
    'Time-aligned blade observations and detector states distinguish missing feedback from evidence of incomplete travel.',
    'PM03', 'Why are there two detector rods on this end-position detector?',
    'Match each monitored blade in the UNISTAR ELP description to a different physical condition in the model.', 2
  ],
  'track-crossover': [
    'First turnout diverges', 'Connector spans track centres', 'Second turnout receives route',
    'A crossover joins two turnouts with a connecting alignment. A shallower diagonal takes a longer distance along the railway to cover the same sideways displacement.',
    'If the track-centre spacing doubles while the connecting angle stays fixed, how does the straight diagonal change?',
    'In that simplified triangle the diagonal length also doubles. Actual crossover length includes the switch and curved portions, which the triangle omits.',
    'Track-centre spacing, turnout geometry and surveyed connecting alignment are needed to account for the overall length.',
    'K18', 'Which elements does the Ruscombe report count as one crossover?',
    'Find the description of the two sets of points and separate their connecting length from the parallel main lines in the plan.', 1
  ],
  'track-diamond-crossing': [
    'Two tracks intersect', 'Crossings preserve flange paths', 'Each alignment continues',
    'Four rail intersections form a plain diamond. The two acute and two obtuse crossings accommodate wheel flanges while preserving both original directions of travel.',
    'Could two trains follow their original alignments through the same diamond at the same instant simply because neither turns?',
    'Their paths still occupy a common area. The physical layout permits two directions through the site, while the operating arrangement must account for conflicting use.',
    'A plan showing the four intersections identifies the shared space and whether additional switchwork permits a transfer.',
    'TW04', 'What distinguishes a diamond from a connection between the tracks?',
    'Find the Epsom report’s glossary entry and match each pair of crossings to the four intersections in the model.', 1
  ],
  'route-formation': [
    'Rain reaches an embankment', 'Ground response changes', 'Support under track shifts',
    'Water can increase pressure in the pores between soil grains. In susceptible ground this reduces the contact forces that help grains resist sliding, so movement on a slope can affect the formation above.',
    'Why might track movement continue after rainfall has stopped?',
    'Water can still be travelling through the embankment. The pressure inside it may peak later than the rainfall, and drainage conditions vary along the route.',
    'A comparison of rainfall, subsurface water pressure and dated movement surveys can reveal a delayed response.',
    'I01', 'Why does Network Rail discuss drainage alongside slope monitoring?',
    'Separate measures that change the ground conditions from observations that give evidence of movement near the railway.', 0
  ],
  'route-drainage': [
    'Runoff collects upstream', 'Water traverses culvert', 'Downstream channel receives flow',
    'Water moves through a culvert in response to the difference in water levels and the resistance along its path. A high receiving water level can reduce discharge even through an unobstructed barrel.',
    'Could water rise beside the track during a storm with a visibly clear culvert inlet?',
    'Yes. Debris farther inside or a rise in downstream water level could restrict discharge. An inlet image alone cannot distinguish the two explanations.',
    'Flood-time levels at both ends and a dated internal survey help locate the restriction.',
    'I02', 'Which part of a drainage path could a camera inside a culvert reveal?',
    'Compare the reach of the robot described by Network Rail with the three locations in the flow diagram.', 2
  ],
  'route-bridge': [
    'Axle load reaches deck', 'Span distributes reactions', 'Supports transfer load',
    'A deck carries bending between supports. In an ideal simply supported span, the share of a single vertical point load reaching each support depends on the load’s distance from the other end.',
    'For a load one-quarter of the span from the left end, which support takes more of that load?',
    'Taking moments about the left end gives one-quarter of the added load at the right support and three-quarters at the left. This example excludes deck weight and dynamic effects.',
    'A structural drawing can establish whether the actual span has the simple support conditions assumed in this calculation.',
    'I03', 'Why might the Moco Farm arch behave differently from a flat deck?',
    'Compare the bridge forms in the ElevArch case and identify where the arch delivers forces into its end supports.', 0
  ],
  'route-inspection': [
    'Asset condition', 'Image records visible area', 'Finding locates observed change',
    'A camera records the surfaces that light and viewing angle make visible. Comparing two inspections requires a common location and scale so that a change in viewpoint does not masquerade as a change in condition.',
    'A mark appears twice as wide in a later image taken much closer to the surface. Has it grown?',
    'The larger image could result entirely from magnification. A known dimension in the same plane would allow a meaningful comparison of widths.',
    'Asset identifiers, camera position, dates and a reference scale turn two pictures into more useful inspection evidence.',
    'I02', 'What advantage did the inspection robot offer in confined spaces?',
    'Identify how cameras and lighting extend the visible area, then name a hidden condition that the recording alone cannot resolve.', 1
  ],
  'route-work-boundary': [
    'Finding at one location', 'Affected assets identified', 'Work scope documented',
    'A defect can lie below the track while the equipment and people needed to examine it occupy a different area. A work scope must account for the interfaces between those locations.',
    'If a robot reaches farther into a culvert, does the original footprint of the defect define all affected railway activity?',
    'Greater reach changes the inspection method. Access to the structure and interaction with nearby railway assets still need separate assessment under local arrangements.',
    'The inspection plan, asset layout and authorized scope should identify the same structure and affected limits.',
    'I02', 'How did the choice of inspection method change the need for access?',
    'Compare the earlier inspection arrangements with the robotic example and distinguish the inspection footprint from the area being examined.', 1
  ],
  'route-record': [
    'Finding has an identifier', 'Evidence linked to work', 'Review resolves the finding',
    'A finding, a work order and an acceptance record answer different questions. Linking them through an asset and location identifier lets a reviewer trace the evidence for the claimed outcome.',
    'Two adjacent culverts have similar photographs. Can a signed completion record for one establish the condition of the other?',
    'The signature applies to its documented scope. Without a matching asset reference, the second photograph cannot extend that scope or establish completion there.',
    'A record trail should preserve the original finding, work location, follow-up evidence and disposition of outstanding items.',
    'Q01', 'How does the Crossrail example deal with missing records?',
    'Locate the package listing and outstanding records discussion, then compare a document’s presence with evidence of its review.', 2
  ],
  'track-wheelset': [
    'Wheelset moves laterally', 'Contact radii differ', 'Rolling distances change',
    'Two wheels fixed to one axle complete each revolution together. A difference in effective rolling radius lets their treads cover different distances in the ideal rolling approximation.',
    'For a rolling-radius difference of 1 mm, how far apart are the ideal rolling distances after one revolution?',
    'Circumference changes by twice pi times the radius difference, about 6.3 mm. Real contact can include small amounts of relative slip, so this is a geometric prediction.',
    'Measured wheel and rail profiles at the relevant lateral position are needed to estimate the two effective radii.',
    'TW05', 'Why can conicity change as the wheelset shifts sideways?',
    'Compare the rolling-radius difference graph with the two contact positions and identify where the slope of the graph changes.', 1
  ],
  'track-crossing-nose': [
    'Tread approaches taper', 'Nose and wing share contact', 'Nose carries tread',
    'In a facing move the crossing nose grows wide and high enough to support a tread leaving the wing rail. The actual handover depends on the combined wheel and crossing profiles.',
    'If the wheel runs farther to one side on its tread, must load transfer still begin at the same distance from the tip?',
    'No. A different portion of the tread can meet the rising nose earlier or later. The tip location remains fixed while the contact location shifts.',
    'A longitudinal series of nose profiles and representative wheel profiles can explain where contact marks start.',
    'N-CONTACT', 'Which drawing shows simultaneous support by the nose and wing?',
    'Read Figure 2 in reverse order to compare the paper’s trailing move with the facing move described here.', 0
  ],
  'track-wing-rail': [
    'Wheel leaves crossing nose', 'Wing takes increasing load', 'Wheel trajectory recovers',
    'In a trailing move the wheel can descend slightly as it follows the lowering nose. The wing rail then picks up the tread, changing the direction of its vertical motion.',
    'Could impact increase if the wheel has to climb more abruptly onto the wing at the same speed?',
    'A sharper reversal of vertical motion demands greater acceleration. Contact forces can rise even though the static axle load and train speed are unchanged.',
    'A longitudinal height profile across both contact surfaces provides context for an impact measurement at the wing.',
    'N-CONTACT', 'Which contact changes accompany the reversal of vertical motion?',
    'Follow Figure 2 in the published direction and match the three contact sketches to the description of the wheel’s trajectory.', 1
  ],
  'guideway-span': [
    'Precast segments aligned', 'Tendons compress joints', 'Span carries deck loads',
    'Tensioned steel tendons introduce compression into an assembly of concrete segments. That compression helps the interfaces remain in contact as bending from passing loads changes the stress across each joint.',
    'Would counting visible segment seams tell you how many separate spans carry the tracks?',
    'No. Several segments can act together between a pair of supports. A seam from construction can lie well within one span.',
    'Span references, bearing locations and construction records distinguish internal segment joints from boundaries between supported units.',
    'N-SLS-BUILD', 'At what point does the project describe a group of segments as a span?',
    'Trace the illustrated sequence from a precast unit to the connected group and compare the segment lines with column spacing.', 1
  ],
  'guideway-columns': [
    'Adjacent span reactions', 'Column carries combined forces', 'Foundation transfers to ground',
    'A column at an intermediate support may receive reactions from both neighbouring spans. If a resultant force acts away from the column centreline, it also produces a bending moment.',
    'What changes when equal loads on opposite sides become a larger load on one side and a smaller one on the other?',
    'Even with the same total vertical load, the resultant moves towards the more heavily loaded side. At equal offsets the moments no longer cancel.',
    'Support drawings and a survey of column alignment provide context for interpreting eccentric load paths.',
    'N-SLS-BUILD', 'What controls the choice of foundation beneath a visible column?',
    'Compare the drilled and driven pile descriptions with the column illustration and identify the part of the support hidden underground.', 0
  ],
  'guideway-walkway': [
    'Two track areas', 'Central precast strip', 'Distinct longitudinal space',
    'A central walkway uses part of the deck width between the track areas. Its usable width depends on edge details and nearby equipment, which can change along the guideway.',
    'If a later installation occupies part of the strip at one column, does the original deck photograph still establish the clear width there?',
    'The photograph records an earlier arrangement. The narrowest available space may now occur beside the new installation even if the precast strip itself is unchanged.',
    'A current clearance survey and final equipment layout are needed to assess the continuous space along the deck.',
    'N-SLS-DECK', 'What does the project caption identify between the track areas?',
    'Locate the central precast strip in the photograph and list which finished features remain uncertain at that construction stage.', 2
  ],
  'carbody': [
    'Passengers and equipment', 'Body distributes weight', 'Bogie reactions change',
    'The body bridges the bogie supports. A concentrated equipment load near one end changes the vertical reactions at the two supports differently, even if the total vehicle mass stays constant.',
    'What happens if a heavy cabinet moves from the middle of a symmetric car towards one bogie?',
    'In a simple two-support model the nearer bogie carries more and the farther one carries less. Their combined static load stays the same because the cabinet mass has not changed.',
    'Equipment mass and position records can be reconciled with individual axle loads measured under the same passenger loading.',
    'P10', 'Why might the mass supported by the running gear matter to the track?',
    'Compare Alstom’s discussion of bogie weight and track wear with the distribution of equipment carried above the bogies.', 0
  ],
  'bogie': [
    'Wheel encounters uneven rail', 'Frame and suspension respond', 'Body motion is filtered',
    'In a two-stage suspension, primary springs permit motion between wheelsets and frame. Secondary suspension allows the body to move relative to that frame, so each stage responds differently to the same disturbance.',
    'Could a sharp vertical acceleration at an axlebox coincide with a much smaller response on the passenger floor?',
    'Yes. The suspended masses, springs and dampers can attenuate a short disturbance before it reaches the floor. Other excitation frequencies may produce a larger body response.',
    'Synchronized axlebox, frame and floor measurements help identify which suspension stage changes the response.',
    'P10', 'What can bogie monitoring reveal about the vehicle and the track?',
    'Find the Flexx Monitor entry and distinguish a repeating location-related disturbance from one that travels with a particular bogie.', 1
  ],
  'traction-inverter': [
    'DC link supplies energy', 'Switches shape phase voltages', 'Motor currents produce effort',
    'Semiconductor switches apply timed pulses from the DC link to the motor phases. The motor windings smooth the current, so changing pulse timing can change motor effort without changing the line voltage.',
    'Two drives show the same DC link voltage but different motor currents. Must their traction efforts be equal?',
    'No. The DC voltage describes one input. Voltage patterns at the motor, current phase and magnetic flux determine the electromagnetic response.',
    'Motor phase currents, drive commands and rotational or vehicle speed at the same instant give context to the DC voltage reading.',
    'P04', 'Which elements handle power and which coordinate the drive?',
    'Compare Siemens’ discussion of converter semiconductors with the SIBAS control functions and identify the boundary between them.', 1
  ],
  'lim-primary': [
    'Phase currents in windings', 'Field travels along primary', 'Plate and vehicle exchange force',
    'The spacing of windings and the sequence of their currents produce a moving magnetic pattern along the flat primary. The pattern crosses the air gap and interacts with currents induced in the reaction plate.',
    'Could a stationary train develop initial thrust even though its wheelsets have barely begun to turn?',
    'Yes. The energized field can travel relative to the stationary plate and induce current immediately. The wheelsets start rolling as the vehicle accelerates.',
    'Primary current, air-gap measurements and thrust estimates help distinguish a supply issue from a change in magnetic coupling.',
    'P03', 'What moves in the simplified linear induction machine when the windings are stationary?',
    'Find the linear-machine example and trace the travelling magnetic pattern relative to the conducting sheet before comparing the vehicle-mounted primary.', 0
  ],
  'motor-slip': [
    'Synchronous speed set', 'Relative speed creates induction', 'Thrust changes direction',
    'Slip compares the field’s synchronous speed with vehicle motion. The sign of their difference distinguishes ideal motoring from a region where the electromagnetic force opposes travel.',
    'With synchronous speed fixed at 20 m/s, how does slip change as the vehicle goes from 18 to 21 m/s?',
    'The initial slip is 2 divided by 20, or 10%. At 21 m/s the difference is −1 m/s, giving −5% slip and opposing thrust in the ideal model.',
    'A synchronized record of electrical frequency, pole pitch and vehicle speed allows the calculated slip to be checked independently of wheel slide.',
    'M11-SLIP', 'How does the torque–slip curve separate motor and generator behaviour?',
    'Locate zero slip on the plot and compare the signs in the rotary example with the two linear speeds here.', 0
  ],
  'apu': [
    'Vehicle electrical supply', 'Auxiliary converter regulates', 'Service loads receive power',
    'An auxiliary converter conditions the available electrical supply for onboard services. Its controls can maintain an output for ventilation and lighting even when the traction inverter commands no motor effort.',
    'When a train pauses at a station with its fans running, must input power fall to zero?',
    'The propulsion demand can drop to zero while ventilation and other services continue to draw electrical power. Conversion losses add to the load seen at the input.',
    'Separate auxiliary input and output measurements, with the active service loads identified, help account for stationary power consumption.',
    'P05', 'Which onboard applications are served separately from the traction motors?',
    'Compare the two converter roles in ABB’s high-speed train example and follow the branch serving the model’s cabin equipment.', 2
  ],
  'vehicle-battery': [
    'Stored charge', 'Selected loads draw current', 'Available endurance changes',
    'A battery’s ampere-hour rating describes charge delivered under specified conditions. Useful endurance also depends on temperature, discharge rate, ageing and the lowest voltage the connected equipment can accept.',
    'In an ideal example with 40 Ah available, how does endurance change if the steady load rises from 5 A to 10 A?',
    'Dividing charge by current gives eight hours at 5 A and four hours at 10 A. The calculation assumes unchanged usable capacity and gives no guaranteed duration for a real vehicle.',
    'A documented capacity test with its temperature, discharge current and voltage endpoint gives meaning to the nominal rating.',
    'P-RAIL-POWER', 'Under what conditions is the manufacturer’s nominal capacity defined?',
    'Find the C5 capacity notation and compare its stated temperature and discharge conditions with the assumptions in the example.', 1
  ],
  'brakes': [
    'Requested braking effort', 'Controller divides effort', 'Mechanisms retard vehicle',
    'Blending allocates a requested effort between available braking mechanisms. A change in electrical braking can alter friction-brake duty even when the total requested effort is steady.',
    'In a teaching example requesting 80 force units, what happens if available electrical effort falls from 60 units to 30?',
    'The remaining demand rises from 20 to 50 units. Whether the friction system can deliver that difference depends on its available capacity and wheel–rail conditions.',
    'Time-aligned demand, electrical effort and friction application records help explain a change in brake wear for similar journeys.',
    'P06', 'Which braking forces can the controller distribute between mechanisms?',
    'Compare the listed drive and friction contributions with the two shares in the example and identify the separate stationary holding function.', 1
  ],
  'parking-brake': [
    'Stored spring energy', 'Linkage applies friction', 'Stationary wheel resists turning',
    'A spring-applied mechanism can maintain force without shaft rotation. A stationary contact can resist an applied turning moment even though no mechanical work is being done at that instant.',
    'What mechanical power is absorbed at a stationary wheel that is resisting a turning moment?',
    'Power equals torque times angular speed. With zero angular speed, the mechanical power is zero even though the resisting torque may be substantial.',
    'The recorded holding performance for a defined load and gradient is more informative than a zero reading on the traction power display.',
    'P06', 'Why is the spring-applied parking brake a separate item in the brake-function list?',
    'Contrast the source of force in the parking mechanism with the drive-system contribution while a train is slowing.', 2
  ],
  'hvac': [
    'Cabin heat and occupants', 'Air is treated and circulated', 'Passenger environment changes',
    'Airflow carries heat between the cabin and the conditioning unit. At the same air mass flow, sensible cooling depends on the temperature difference between cabin air and supply air.',
    'If the supply air becomes warmer while the fan maintains its previous flow, will the cabin receive the same sensible cooling?',
    'With unchanged cabin temperature, the smaller temperature difference removes less heat. A passenger may still feel the same breeze while the cabin gradually warms.',
    'Supply and return temperatures, airflow, humidity and occupancy help separate a cooling shortfall from a change in passenger load.',
    'P08', 'Which features in the HVAC example move air and which treat it?',
    'Compare the illustrated fans and the air-cleaning section with the separate airflow and electrical paths in the vehicle cutaway.', 1
  ],
  'compressor': [
    'Compressor receives power', 'Air enters reservoir', 'Stored air supplies users',
    'Compressing air raises its pressure and temperature. A reservoir buffers short bursts of demand, so the compressor can run at a different time from the equipment consuming the air.',
    'Can reservoir pressure fall while a working compressor is delivering air?',
    'Yes. If users draw air faster than the compressor replenishes it, the stored mass falls. Cooling after compression can also reduce pressure at a given stored mass.',
    'A pressure trend compared with compressor duty, temperature and periods of air demand helps distinguish sustained loss from transient consumption.',
    'P07', 'Why does a rail compressor package include cooling equipment?',
    'Locate the combined cooler and compressed-air outlet in the supplier illustration and relate them to the temperature change during compression.', 2
  ],
  'doors': [
    'Opening command', 'Leaves move clear', 'Passengers cross threshold',
    'A sliding plug door combines transverse and longitudinal movement to clear the body opening. Passenger exchange then depends on the usable opening and the relationship between the floor and platform.',
    'If the opening stroke becomes quicker but a queue still occupies the doorway, will dwell time fall by the same proportion?',
    'Only the opening portion has become quicker. Boarding, alighting and completion of the departure checks can still determine how long the train remains at the platform.',
    'Separate timestamps for movement, full opening, passenger exchange and closure help locate the source of a dwell-time change.',
    'P09', 'Which two entrance arrangements does the metro example describe?',
    'Compare the sliding and sliding plug options with the initial movement of the door leaf relative to the vehicle side.', 1
  ],
  'regeneration': [
    'Vehicle slows', 'Motor returns electrical energy', 'A receiving load absorbs it',
    'A generating drive transfers some kinetic energy to the electrical system. The amount reused depends on whether another load or storage system can accept it during the braking interval.',
    'A train could return 40 energy units to its DC link but other loads can accept only 25. Where could the balance go?',
    'With negligible other losses and no storage, 15 units need another destination. An equipped system can dissipate them as heat in a braking resistor or reduce generation and change the brake blend.',
    'Comparing generated energy, line export, onboard consumption and resistor duty over the same interval avoids overstating recovered energy.',
    'P12', 'Why might a railway with regenerative drives still use resistors?',
    'Identify the two mounting locations discussed by Cressall and compare the energy path when the receiving network has insufficient demand.', 2
  ],
  'door-control': [
    'Door reaches closed position', 'Edge sensor checks clearance', 'Departure condition reported',
    'A position sensor describes where the leaf has reached. A separate anti-drag function can monitor the closing edge for an item that remains trapped even after a closed indication appears.',
    'Can a closed-position report and an unresolved edge-detection report coexist?',
    'They can describe different physical conditions at the same instant. The closure report alone cannot resolve a separate obstruction indication or establish all departure conditions.',
    'Event times for the leaf position, lock and edge detector help distinguish a closure sequence from the status presented to the train.',
    'T09', 'What additional condition can the IFE example detect after closure?',
    'Compare the stated timing of anti-drag detection with the moment the model reports the door leaf closed.', 1
  ],
  'rotary-traction-motor': [
    'Controlled motor currents', 'Rotor develops torque', 'Shaft delivers mechanical power',
    'Magnetic interaction between stator and rotor develops a turning moment. A coupling carries that torque to the transmission while the motor mounting reacts an equal and opposite moment.',
    'If shaft speed doubles while motor torque remains constant, how does shaft power change?',
    'Power doubles because it is the product of torque and angular speed. A real drive may need to reduce torque as speed rises to stay within its power capability.',
    'A torque estimate paired with measured speed can be compared with input power and the expected losses at that operating point.',
    'X02', 'Why does the supplier consider the motor and gear unit together?',
    'Compare the integrated drive arrangement with the shaft path to the axle and identify where rotary motion changes speed.', 2
  ],
  'traction-gearbox': [
    'Motor shaft turns', 'Meshing gears reduce speed', 'Axle receives greater torque',
    'A larger driven gear takes longer to complete one turn while the tooth force acts at a larger radius. Reduction trades shaft speed for torque, with some energy lost to friction and oil movement.',
    'For an illustrative 4 to 1 reduction, what output follows from 1,200 rpm and 100 N·m at the input?',
    'The output turns at 300 rpm. Ideal torque is 400 N·m, or 380 N·m if the transmission delivers 95% of the input power.',
    'Shaft speeds establish the ratio, while temperature, lubricant condition and vibration trends provide evidence about losses and wear.',
    'X02', 'Why might a transmission use more than one stage?',
    'Find the gear-stage arrangements in the Siemens description and compare the path through them with this single overall reduction.', 1
  ],
  'adhesion-contact': [
    'Loaded wheel contacts rail', 'Surface film affects grip', 'Longitudinal force is limited',
    'Only a small patch of the tread contacts the rail. A film of moisture and contamination can alter the tangential forces that patch can sustain while the vertical wheel load remains similar.',
    'Could identical brake applications at the same speed produce different wheel behaviour on two stretches of track?',
    'Yes. Where less grip is available, a greater part of the wheel’s slowing may appear as slide relative to the vehicle. The same application can remain within available adhesion elsewhere.',
    'Location, surface condition and axle-speed records for comparable vehicles help distinguish a local contact change from a vehicle-specific issue.',
    'H01', 'Why does RSSB study adhesion at the interface between train and infrastructure?',
    'Compare the reported track and train interventions and identify which part of the contact conditions each aims to change.', 1
  ],
  'adhesion-demand': [
    'Effort requested', 'Wheel torque applied', 'Contact transmits force',
    'In a simple steady rolling example, the requested tangential force equals wheel torque divided by rolling radius. The contact can only sustain that force within the grip available at the wheel load.',
    'If available grip supports 8 force units and the demand increases from 6 to 10, what limits the response?',
    'The original request fits within the assumed limit. The higher request exceeds it by 2 units, so increasing wheel torque alone cannot provide the full requested rail force.',
    'Requested effort, applied torque, axle load and wheel-speed behaviour help explain the difference between commanded and transmitted force.',
    'T08', 'At what level can a brake controller distribute the requested force?',
    'Find the axle and bogie references and compare a train-wide request with what one wheel contact can transmit.', 0
  ],
  'adhesion-reference': [
    'Axle rotation measured', 'Rolling radius converts units', 'Speed estimate compared',
    'Circumference converts each wheel revolution into an estimated distance. That estimate depends on the effective rolling radius and on how closely the wheel is rolling with the vehicle.',
    'If the assumed radius is 2% larger than the actual radius during pure rolling, how will the inferred speed compare with true speed?',
    'The estimate will be 2% high because the calculation assigns too much distance to every revolution. A persistent scale error can therefore resemble a small speed mismatch.',
    'A recent wheel-diameter record and an independent speed or distance reference help separate calibration bias from a transient slide.',
    'T06', 'Which other sensors can contribute to relative movement estimates?',
    'Compare the pulse generator, radar and accelerometer examples and identify which measurement depends directly on the assumed wheel radius.', 1
  ],
  'adhesion-wsp': [
    'Wheel rotation falls rapidly', 'Controller modulates brake', 'Wheel speed can recover',
    'When brake torque exceeds the torque available through contact, a wheel can slow faster than the vehicle. Temporarily reducing the applied braking torque allows the rolling contact to accelerate the wheel towards vehicle speed.',
    'Can a wheel speed up while the train as a whole is still slowing?',
    'Yes. A sliding wheel can regain rotation as braking effort is reduced locally. Other axles and the recovering contact can continue contributing to vehicle deceleration.',
    'Aligned traces of axle speed, reference speed and applied brake pressure show whether rotation recovered after modulation.',
    'H02', 'Why can limiting slide reduce damage to the wheel tread?',
    'Compare the WheelGrip description of wheel flats with how long one portion of the tread remains against the rail in a locked-wheel example.', 1
  ]
};
