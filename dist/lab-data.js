import {labs as energy} from './labs-energy.js';
import {labs as operations} from './labs-operations.js';
import {labs as infrastructure} from './labs-infrastructure.js';

export const experiments=[...energy,...operations,...infrastructure];
export const labById=new Map(experiments.map(e=>[e.id,e]));
export const paths={
  traction:{
    name:'Traction power',title:'From grid to wheel and back',color:'#1955b4',
    steps:['Grid','Windings','Bridge','Collector','Return','Wheel','Braking'],
    connect:[
      'The incoming current loads the primary winding. Next, separate the voltage ratio from the demand on the supply.',
      'Use the secondary voltage as the starting point for conversion. The bridge sees a changing line voltage within each cycle.',
      'The bridge supplies the positive path. Compare instantaneous voltage with heat accumulated as current passes through resistance.',
      'Every ampere reaching a vehicle needs a return path. Parallel paths can carry different shares of that current.',
      'The complete circuit makes conversion on the train possible. The next measurement is mechanical force at the wheel.',
      'The wheel transmits force in both traction and braking. When the vehicle slows, follow where its energy can go.',
      'Compare the energy available from the train with what the receiving system can actually absorb.'
    ],
    test:['A braking train has lost kinetic energy. Can the same quantity be credited to the grid?','Yes, once the speed is measured','No, losses and the receiving path matter',1,'Check the conversion losses and what the receiving system accepted. Vehicle speed establishes only the change in kinetic energy here.']
  },
  movement:{
    name:'Movement & control',title:'From a passing wheel to a service decision',color:'#5c46ae',
    steps:['Passage','Wheel','Drift','Count','Report','Envelope','Service'],
    connect:[
      'A section passage gives a timing reference. A wheel pickup offers another way to estimate travel.',
      'An error in the distance assigned to one turn accumulates as the vehicle moves.',
      'Compare an onboard estimate with evidence from a fixed boundary. A count answers a different question from a position estimate.',
      'A balanced count is an observation at a boundary. Check the age of the information before interpreting a remote display.',
      'A report refers to a past instant. The next study compares motion with a simplified distance envelope.',
      'A single vehicle’s motion cannot describe the service. Compare consecutive vehicles at a common timing point.',
      'Separate the regularity of the service from each train’s deviation from the timetable.'
    ],
    test:['Two successive trains are both three minutes late at the same point. What happened to the interval between them?','It stayed the same','It grew by three minutes',0,'The equal offsets cancel when you subtract the passage times.']
  },
  passenger:{
    name:'Passenger access',title:'From the bus stop to the destination exit',color:'#00776e',
    steps:['Approach','Gate','Lift','Meet','Platform','Door','Exit'],
    connect:[
      'Arriving at the gates leaves a time margin. Queuing can consume it before the passenger reaches the lift.',
      'The fare line releases people continuously or in groups. The lift serves a limited number per trip.',
      'The last passenger in a batch may arrive after the planned handover. Check the agreed time as well as the equipment.',
      'A confirmed meeting changes who is ready for boarding. The waiting population also depends on arrivals and departures.',
      'The platform count describes how many people are waiting. Door exchange depends on where they board.',
      'Boarding completes one transfer. At the destination the passenger still needs a usable route from train to street.',
      'Check the last connection as well as the first. A lift indication alone cannot describe a complete journey.'
    ],
    test:['An accessible vehicle reaches the replacement station one minute before assistance ends. Is boarding assured?','Yes, arrival is inside the window','No, the transfer and handover still need confirmation',1,'Arrival at the kerb leaves the route to the meeting point and the actual handover unresolved.']
  },
  maintenance:{
    name:'Maintenance',title:'From a repeating defect to a proposed duty',color:'#a04e19',
    steps:['Detect','Measure','Profile','Pair','Record','Return','Allocate'],
    connect:[
      'A repeating feature suggests where to investigate. Check how the instrument influences the reported condition.',
      'A measurement and its uncertainty inform a review of the available material. Use the illustrative profile next.',
      'A change in wheel profile can affect rolling distance. Compare the two wheels of the assembly.',
      'Keep the paired measurements with the correct component identity. The work record must preserve the scope of the check.',
      'Completed maintenance evidence goes to the return decision. Review the time and restrictions separately.',
      'A return record can carry a remaining restriction. Check what the proposed duty would consume.',
      'The planning calculation addresses one limit. Movement, technical release and allocation each require their own evidence.'
    ],
    test:['The wheelset is back under the vehicle. Which conclusion follows from that observation alone?','The assembly has physically returned','The vehicle is available for every duty',0,'Refitting is observable. Release evidence, restrictions and a suitable duty still need separate review.']
  },
  reporting:{
    name:'Control & information',title:'From a field sample to a reconciled control picture',color:'#2a6487',
    steps:['Sample','Link','Age','Desk','Team','Backup','Reconcile'],
    connect:[
      'The sample has a source time. Transmitting its record adds a separate delay.',
      'Putting the last bit on a link leaves other processing and queue delays. Follow one report to the gateway.',
      'A desk can display a recent or an old observation. Check the time basis before comparing service events.',
      'A changed interval is evidence for a controller. Consider how the team handles multiple reports of the same event.',
      'An incident log preserves decisions only up to its last confirmed update. Compare the picture available at backup.',
      'A backup copy can lag. Clock differences also affect the sequence reconstructed from two records.',
      'A consistent timeline helps reconciliation. Ownership of the operation still needs explicit evidence.'
    ],
    test:['Two displays agree after a link interruption. What would add independent evidence?','A screenshot of the second display','A time-aligned observation from another source',1,'Both desks may be repeating the same old sample. Establish independence and time quality before interpreting agreement.']
  },
  environment:{
    name:'Building services',title:'From heat in the hall to measured air delivery',color:'#087669',
    steps:['Demand','Sensor','Request','Coil','Fan','Duct','Room'],
    connect:[
      'A load changes the room condition over time. A sensor can lag behind the change it observes.',
      'Use the indicated temperature to interpret a control request. The true room temperature may differ.',
      'A request is a demand for a response. Compare it with heat transfer through the coil.',
      'Heat exchange depends on air passing through the coil. Examine the relationship between fan speed and demand.',
      'A motor input cannot confirm delivered volume. Compare readings across the duct section.',
      'The measured supply reaches an occupied space. Consider the other streams crossing that boundary.',
      'Local measurements constrain a balance. Check distribution, sensor location and time before generalising to a room.'
    ],
    test:['The fan motor draws more power. Has every occupied zone received more air?','No, distribution and outlet readings still matter','Yes, the motor serves every zone',0,'The motor measurement describes input. Branch resistances, opening positions and local measurements determine what can be inferred about distribution.']
  }
};
export function journey(chain){return experiments.filter(e=>e.chain===chain);}
export function values(e){
  const count=Math.round((e.max-e.min)/e.step);
  return Array.from({length:count+1},(_,i)=>Number((e.min+e.step*i).toFixed(9)));
}
export function readRun(e,encoded){
  const rows=journey(e.chain);
  const [name,...fields]=String(encoded||'').split('~');
  return rows.map((row,i)=>{
    if(name!==e.chain||!/^\d{1,3}$/.test(fields[i]))return null;
    return values(row)[Number(fields[i])]??null;
  });
}
export function encodeRun(e,run){
  return [e.chain,...journey(e.chain).map((row,i)=>run[i]==null?'':values(row).indexOf(run[i]))].join('~');
}
export const format=n=>new Intl.NumberFormat('en',{maximumSignificantDigits:5}).format(n===0?0:n);
export function labUrl(e,run){
  return './experiments.html?run='+encodeRun(e,run)+'#'+e.id;
}
