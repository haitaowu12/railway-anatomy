import {studyById} from './study-data.js';
import {accessNote} from './source-access.js';
import {STATION_PLATFORM_READING_GUIDES} from './station-platform-data.js';
import {OCC_READING_GUIDES} from './occ-data.js';
import {DEPOT_READING_GUIDES} from './depot-data.js';
import {STUDY_GUIDES} from './studies-learning.js';
import {PROCESS_READING_GUIDES} from './process-data.js';
import {COMMUNICATIONS_READING_GUIDES} from './communications-data.js';

export const READING_GUIDES = [
  {
    id:'point-machine',tour:'point-proof', title:'From point movement to returned indication', domain:'track', view:'switch-drive', component:'track-point-machine',
    summary:'Follow two operating rods, two blade detector rods and positive locking in a four-rod point-machine study.',
    sections:[
      {heading:'Four rods, four connections',text:'Choose Learn → Follow a point machine. Each blade has its own operating rod and its own detector rod. The near blade is the one closest to the machine. The short connections reach it; the long connections pass beneath the near stock rail to the far blade. Operating rods transmit force; detector rods follow blade position. Two detector rods cover two different blades, rather than duplicating the same input.',sources:['PM01','PM03']},
      {heading:'One arrangement among several',text:'Alstom’s December 2015 P80 brochure describes two independent operating rods and two detection rods, with locking of both open and closed blades. The study uses that four-rod arrangement; its actuator, lock openings and contacts are functional illustrations. Other families differ: voestalpine UNISTAR HR separates power from drive/locking/detection modules and supports installations with or without stretcher bars; Vossloh MCEM91 uses internal locking; Siemens offers internal and external locking families. A stretcher bar couples blades; it is a different component from a detector rod or a separate lock rod.',sources:['PM01','PM02','PM04','K17']},
      {heading:'Read A, neither and B',text:'At A, the near blade is open and the far blade closed. The locks withdraw before the blades move, and neither end is indicated during travel. At B, the near blade is closed against its stock rail and the far blade is open for flange clearance. B is indicated only when both blade conditions and the locks are established. Use the stage buttons to inspect movement, locking and indication separately. The final step follows the returned indication to the interlocking.',sources:['PM01','PM03']},
      {heading:'Compare missing conditions',text:'In Stopped short, neither blade reaches its end position and the locks stay released. In One detector missing, both blades reach B and both locks engage. The far-blade input is unavailable, so B is still not indicated. Choose Follow the indication to see how the interlocking checks the point condition alongside train detection and conflicting-route checks.',sources:['PM01','PM03','S10']},
    ],
    sources:['PM01','PM02','PM03','PM04','K17','S10'],
  },
  {
    id:'detection-evidence',tour:'detect-reference',title:'How does the railway know a section is clear?',domain:'control',view:'train-detection',component:'track-circuit',
    summary:'Compare a track circuit, an axle counter and a balise. Two can give evidence about a section. The third sends data to a passing train.',
    sections:[
      {heading:'Track circuit · watch the receiver',text:'In Network Rail’s relay example, the rails connect the supply to a receiver. A conducting wheelset provides a lower-resistance path between the rails, diverting current away from the relay. The circuit loses its clear indication. A circuit fault can also remove that indication, so the display alone cannot tell you the cause.',sources:['S13']},
      {heading:'Axle counter · watch both boundaries',text:'In voestalpine’s UniAC example, directional wheel sensors report axles crossing section boundaries. In the model, let two axles enter but only one leave. The exit head can be quiet while the section remains occupied. Compare a complete passage. The evaluator uses the balance and the condition of the detection system, not a continuous measurement of train position.',sources:['S14']},
      {heading:'Balise · change the question',text:'A passing train energizes a Eurobalise and receives a telegram. A position reference can help the train locate itself. Receiving the telegram says nothing about how many axles have left the section behind it. The model separates the brief radio exchange from the information retained onboard.',sources:['S16','S19']},
    ],
    sources:['S13','S14','S16','S19'],
  },
  ...OCC_READING_GUIDES.map(guide=>({...guide,domain:'operations',component:guide.component||'operations-centre'})),
  ...DEPOT_READING_GUIDES.map(guide=>({...guide,domain:'depot',component:guide.component||'depot-layout'})),
  ...STUDY_GUIDES,
  ...STATION_PLATFORM_READING_GUIDES,
  ...PROCESS_READING_GUIDES,
  ...COMMUNICATIONS_READING_GUIDES,
];

READING_GUIDES.push({id:'turnout-wheels',tour:'turnout-wheels',title:'Follow both wheels through a turnout',domain:'track',view:'turnout',component:'track-wheelset',summary:'Connect the point-machine setting to the switch, closure rails and fixed crossing.',sections:[
 {heading:'Set the route before passage',text:'Open Learn → Follow wheels through a turnout. A selects the straight route: near blade open, far blade closed. B selects the diverging route: near blade closed, far blade open. These are the same settings as in the point-machine study. The blades remain locked while the wheelset passes. Changing route returns the wheelset to its approach.',sources:['TW01','PM01']},
 {heading:'Follow the pair of rails',text:'The closed blade and its stock rail establish the selected entry path. Closure rails connect the switch to the crossing. Follow both wheels on the same axle: on the straight route the far wheel passes the crossing, while on the diverging route the near wheel does. The other wheel runs beside that route’s check rail.',sources:['TW01','TW02','K12']},
 {heading:'Separate support from guidance',text:'In Crossing close-up, look first at the wheel passing this fixed, tread-bearing crossing. Its tread receives support from the wing rail and crossing nose, and their contact regions can overlap. The flangeway lets the wheel’s flange pass. Where the intersecting flangeway breaks the running surface, support transfers between the wing rail and crossing nose as the wheel passes. Now look across the axle: the opposite check rail can guide the back of the other wheel’s flange, keeping the crossing wheel on the intended side of the nose.',sources:['TW01','K14','K15']},
 {heading:'Recognise different crossing families',text:'This study has a fixed common crossing. Bane NOR and Vossloh also describe movable crossings. In voestalpine’s movable-point example the nose is set against a wing rail to provide a continuous running edge; it has separate setting and locking needs. That is a different mechanism from the fixed crossing shown here. Some fixed frogs are self-guarded: raised casting features provide the guidance instead of separate opposite check rails. A fixed diamond has two common and two obtuse crossings; its separate view marks their layout without animating wheel contact. A crossover uses two turnouts.',sources:['TW01','TW02','TW03']},
 {heading:'Read the illustration at its intended scale',text:'Rail spacing and curves are simplified so the parts remain visible. The wheelset follows the selected route; its rotation illustrates travel rather than calculating wheel–rail contact forces. Point indication is one of several conditions checked by the interlocking.',sources:['TW01','S10']}
],sources:['TW01','TW02','TW03','K12','K14','K15','PM01','S10']});

Object.assign(READING_GUIDES.find(g=>g.id==='infrastructure-work'),{view:'infrastructure-assets',component:'route-formation'});

READING_GUIDES.find(g=>g.id==='turnout-wheels').sections.find(s=>s.heading==='Separate support from guidance').sources.push('TW05','N-CROSS','N-CONTACT');
READING_GUIDES.find(g=>g.id==='turnout-wheels').sections.find(s=>s.heading==='Recognise different crossing families').sources.push('TW04');
READING_GUIDES.find(g=>g.id==='turnout-wheels').sources.push('TW04','TW05','N-CROSS','N-CONTACT');

// Curated readings start with a learner question and point to a specific example
// or section. Product-family sources remain in the source directory for provenance.
const picks=[
  {source:'RDX01',question:'How can the indication differ from the actual point position?',lookFor:'Start with the report summary. Identify the three distinct observations: physical position, returned indication and the protecting signal. Compare those with the three linked steps in the model.'},
  {source:'RDX02',question:'What does detection tell us about the condition of the track hardware?',lookFor:'Read the investigation summary. Compare the condition of the stretcher bars with what the position detection indicated. This case uses a different mechanical arrangement from the cutaway.'},
  {source:'RDX03',question:'What does an ETCS braking curve actually control?',lookFor:'Read the opening explanation, then find the Emergency Brake Deceleration (EBD) curve in the linked guide. Separate the supervisory prediction from the train equipment that applies braking.'},
  {source:'RDX04',question:'Why treat the wheel and rail as one interface when investigating noise?',lookFor:'Read “Top of rail friction modifiers”. Compare changing the contact conditions with rail grinding, which changes the condition of the running surface.'},
  {source:'RDX05',question:'Which passenger functions share an emergency power dependency?',lookFor:'Read section 1.3, “Power failure and passenger evacuation”. Group the affected equipment by lighting, doors and communications, then compare that list with the dependencies in the station and train views.'}
];
const pickIds={
  'track-point-machine':[0,1],'track-point-detection':[0,1],interlocking:[0],
  'track-turnout':[1,3],'track-wheelset':[3],'adhesion-contact':[3],'track-check-rail':[1,3],
  'etcs-onboard':[2],brakes:[2],'platform-screen-door':[4],doors:[4],'vehicle-battery':[4]
};
export const caseReadingsFor=id=>(pickIds[id]||[]).map(i=>picks[i]);
export function readingPicksFor(id){
  const study=studyById.get(id);
  return [...(study?[study.reading]:[]),...caseReadingsFor(id)];
}
export const alternatives={
  CI10:[['Grundfos · Level controller course and comparison of the LC 231 and LC 241','https://www.grundfos.com/uk/learn/ecademy/all-courses/lc-level-controllers/an-introduction-to-the-lc-level-controller']],
  E03:[['Indian Railway Board · Find Traction Motor and Gear Box of Train Set under electrical engineering publications, 2019–20','https://rb.indianrailways.gov.in/public/cms/viewContents?documentMasterId=13455']],
  RDX05:[['Transportation Safety Board · HTML report R23D0108, section 1.3','https://www.tsb.gc.ca/eng/rapports-reports/rail/2023/r23d0108/r23d0108.html']],
  EL11:[
    ['Schunk · Pantograph designs','https://www.schunk-group.com/transit-systems/en/products/pantographs-rail'],
    ['Schunk · Contact strips','https://www.schunk-group.com/transit-systems/en/products/contact-strip']
  ],
  'N-AIRSPRING':[['Google Patents · Same patent and figures','https://patents.google.com/patent/DE202011110308U1/en']],
  A01:[['EUR-Lex · Boarding aids in the EU accessibility specification','https://eur-lex.europa.eu/eli/reg/2014/1300/2023-09-28/eng']]
};
export function relatedReadings(id){
  return (alternatives[id]||[]).map(([label,url])=>'<small class="source-lookup">Related reading · <a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a></small>'+accessNote(url)).join('');
}
export function readingPicksMarkup(entries,sources,esc){
  const refs=entries.map(p=>[p,sources.get(p.source)]).filter(([,source])=>source);
  return refs.length?`<aside class="reading-picks"><small>Further study</small><h3>Read to answer</h3><ul>${refs.map(([pick,source])=>`<li><strong>${esc(pick.question)}</strong><p>${esc(pick.lookFor)}</p><a href="${esc(source.url)}" target="_blank" rel="noopener">${esc(source.publisher)} · ${esc(source.title)} ↗</a>${accessNote(source.id)}${relatedReadings(source.id)}</li>`).join('')}</ul></aside>`:'';
}
READING_GUIDES.find(g=>g.id==='point-machine').readingPicks=readingPicksFor('track-point-machine');
READING_GUIDES.find(g=>g.id==='turnout-wheels').readingPicks=readingPicksFor('track-turnout');

READING_GUIDES.find(g=>g.id==='wheel-rail-response').readingPicks=readingPicksFor('adhesion-contact');

const guideTopic={'understanding-railway-handovers':'occ-duty-handover','people-automation-and-control':'control-responsibilities'};
for(const g of READING_GUIDES){
  if(!g.readingPicks?.length)g.readingPicks=readingPicksFor(g.component||guideTopic[g.id]);
}
