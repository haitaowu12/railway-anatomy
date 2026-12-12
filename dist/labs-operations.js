// Both sequences move through a journey. Each step declares its own controlled
// comparison so that a change upstream never silently changes a later example.
const capacity='https://www.networkrail.co.uk/wp-content/uploads/2023/12/NR-GN-CIV-100-03-Station-Capacity-Planning-guidance.pdf';
const assist='https://www.orr.gov.uk/sites/default/files/2025-10/october-2025-accessible-travel-policy-guidance.pdf';
const margin=(n,unit)=>n>0?'Spare time is '+n+' '+unit:n===0?'No time remains':Math.abs(n)+' '+unit+' of additional time would be needed';
const clearance=x=>Math.max(0,12+3*(x-38));
const liftWait=x=>45*Math.floor(x/6);
const leftover=x=>Math.max(0,18+12*x-90);
const exchange=x=>6+Math.max(2*x,2*(24-x));
const age=x=>60-5*Math.floor((60-x)/5);
const extraWait=x=>x*x/600;
const backlog=x=>Math.max(0,24-2*x-10);

export const labs=[
  {
    id:'arrive-on-foot',chain:'passenger',topic:'access-entrance',site:'station',item:'interchange',
    title:'From the bus to the fare line',
    predict:'How far can a passenger travel before the group meets at the gates?',
    setup:'A passenger leaves a bus 180 seconds before a rendezvous. Allow 30 seconds for orientation and a crossing. Vary the accessible walking distance along the route at a steady 1 metre per second.',
    control:'Route length',unit:'m',min:60,max:240,step:5,start:120,compare:180,
    output:'Time margin at the gates',outUnit:'s',calc:x=>180-30-x,
    formula:'Margin = 180 s − 30 s − route length ÷ 1 m/s',
    interpret:x=>margin(150-x,'s')+'. The passenger reaches the fare line '+(30+x)+' seconds after leaving the bus.',
    limit:'A straight line on a plan can cross a barrier. Check the actual path, crossing delays and variation in walking or wheeling times. The assumed speed is illustrative.',
    check:[150,0],source:capacity+'#page=87',
    locator:'Network Rail, Station Capacity Planning, PDF p. 87, Journey time comparison. Compare measured trips in clear and crowded conditions. The rendezvous is fictional.'
  },
  {
    id:'fare-queue',chain:'passenger',topic:'access-gate',site:'station',item:'fare-line',
    title:'A burst of arrivals at the gates',
    predict:'Can a queue remain even when the gates process more people each minute than arrive?',
    setup:'Twelve people are already waiting. Two entry gates each serve 19 people per minute in this example. A steady stream of arrivals continues for three minutes. Both gates share one queue.',
    control:'Arrival rate',unit:'people/min',min:24,max:52,step:1,start:36,compare:30,
    output:'Queue after three minutes',outUnit:'people',calc:clearance,
    formula:'Queue = max(0, 12 + 3 × (arrivals per minute − 38))',
    interpret:x=>x>38?'The queue length rises by '+(x-38)+' per minute because arrivals exceed gate throughput.':x===38?'The gates keep up with new arrivals. The initial queue persists.':clearance(x)>0?'The spare capacity reduces the opening queue to '+clearance(x)+' people.':'By minute three the opening queue has cleared in this steady-flow model.',
    limit:'A shared line assumes passengers can use either gate. Check actual gate types, direction and arrival bursts before applying a combined rate.',
    check:[34,0],source:capacity+'#page=32',
    locator:'Network Rail, Station Capacity Planning, Table 3.4. Identify how gate type and direction affect throughput. The exercise uses its own service rates.'
  },
  {
    id:'lift-batch',chain:'passenger',topic:'access-lift',site:'station',item:'lift-a',
    title:'The next available lift',
    predict:'How does one more person ahead change this passenger’s wait?',
    setup:'A lift is ready to board now and returns every 45 seconds. Each departure takes six people in this example. Everyone ahead travels to the platform and the queue stays in order.',
    control:'People ahead',unit:'people',min:0,max:30,step:1,start:5,compare:6,
    output:'Wait until boarding',outUnit:'s',calc:liftWait,
    formula:'Wait = 45 s × whole groups of six ahead',
    interpret:x=>'This passenger is number '+(x+1)+' in line and boards on departure '+(Math.floor(x/6)+1)+'. '+(x%6===5?'One more person ahead would cost a full cycle.':'Unused places in this batch after boarding this passenger equal '+(5-x%6)+'.'),
    limit:'This counts time to enter the lift. Actual space depends on mobility aids, luggage and companions. Check observed cycle times and the space people need together.',
    check:[12,90],source:capacity+'#page=62',
    locator:'Network Rail, Station Capacity Planning, PDF pp. 62–63, lift provision and passenger needs. The assumed batch and cycle are classroom values.'
  },
  {
    id:'assistance-window',chain:'passenger',topic:'access-assistance',site:'station',item:'staff',
    title:'Meet the assistance team',
    predict:'When does an earlier staff arrival stop improving the transfer?',
    setup:'Use minutes after 09:00. A passenger reaches the meeting point at minute 6. Once both parties are present, the escorted route takes 4 minutes. They agreed to reach the platform by minute 14.',
    control:'Staff arrival after 09:00',unit:'min',min:0,max:16,step:1,start:4,compare:11,
    output:'Margin at the platform',outUnit:'min',calc:x=>14-Math.max(6,x)-4,
    formula:'Margin = 14 − max(6, staff arrival minute) − 4',
    interpret:x=>margin(10-Math.max(6,x),'min')+'. '+(x<6?'Staff wait for the passenger.':x===6?'Both reach the meeting point together.':'The passenger waits '+(x-6)+' min for staff.'),
    limit:'A timely meeting settles only this handover. Check the agreed meeting point, assistance needs and communication with the receiving station.',
    check:[10,0],source:assist+'#page=50',
    locator:'ORR Accessible Travel Policy guidance, October 2025, p. 30 and Appendix C. Find the meeting point information and the boarding-to-alighting handover. These times are invented.'
  },
  {
    id:'platform-balance',chain:'passenger',topic:'station-pis',site:'station',item:'platform',
    title:'A longer gap on the platform',
    predict:'At what gap between services will some passengers still be waiting after boarding?',
    setup:'Eighteen people remain from the preceding departure. Twelve more arrive each minute until boarding begins. The next train has space for 90 after alighting. Treat boarding as one event and assume all waiting want this train.',
    control:'Gap to next boarding event',unit:'min',min:2,max:12,step:1,start:5,compare:8,
    output:'Waiting after boarding',outUnit:'people',calc:leftover,
    formula:'Waiting = max(0, 18 + 12 × gap in minutes − 90)',
    interpret:x=>'The display interval corresponds to '+(18+12*x)+' people waiting before boarding. '+(x<6?'There are '+(72-12*x)+' places left after the exchange.':x===6?'The train uses its last available place.':'The next train inherits a queue of '+leftover(x)+'.'),
    limit:'An estimated arrival provides no direct passenger count. Compare the actual gap, boarding counts and occupancy. The calculation says nothing about crowd distribution or permitted capacity.',
    check:[9,36],source:capacity+'#page=39',
    locator:'Network Rail, Station Capacity Planning, §3.3 Platforms and PDF p. 82 on boarding and alighting observations. The queue and train space are hypothetical.'
  },
  {
    id:'door-exchange',chain:'passenger',topic:'access-boarding',site:'station',item:'train-door',
    title:'The slower of two doorways',
    predict:'Will the exchange take the same time if all 24 boarders use one door?',
    setup:'Two doors serve 24 people boarding, with no one alighting. Both start together. Each takes 2 seconds per person and the doors add 6 seconds in total for opening and closing. Change how many use the first doorway.',
    control:'Boarders at door one',unit:'people',min:0,max:24,step:1,start:12,compare:20,
    output:'Modelled exchange time',outUnit:'s',calc:exchange,
    formula:'Time = 6 s + 2 s × larger of the two door counts',
    interpret:x=>(x===12?'Both doors finish together.':(x>12?'Door one':'Door two')+' finishes '+(4*Math.abs(x-12))+' seconds after the other door.')+' The combined boarding count stays at 24.',
    limit:'The simplified times omit opposing flows, mobility assistance and other dwell constraints. Check per-door observations. This calculation gives no indication of readiness to depart.',
    check:[3,48],source:'https://journals.sagepub.com/doi/10.1177/03611981241240762',
    locator:'Buchunde, Saidi and Ataeian, urban rail dwell time study (2024), abstract and introduction on the critical door. The two-door arithmetic is a separate example.'
  },
  {
    id:'accessible-exit',chain:'passenger',topic:'station-lift-route',site:'station',item:'lift-b',
    title:'Complete the journey at the destination',
    predict:'When will a longer step-free route get the passenger to the bus stop sooner?',
    setup:'From the arrival platform, the near lift route has 120 m of walking and a variable wait. The alternative has 210 m of walking and a 15 s wait. Both routes are usable and include the same lift travel time. Use 1 m/s on level paths.',
    control:'Near lift wait',unit:'s',min:0,max:180,step:5,start:60,compare:150,
    output:'Time saved by the alternative',outUnit:'s',calc:x=>120+x-(210+15),
    formula:'Saving = near route time − alternative time, excluding equal ride times',
    interpret:x=>x===105?'Both routes take the same time because the wait difference matches the extra distance at this speed.':x<105?'A negative saving means the near lift route is quicker by '+(105-x)+' seconds.':'The extra distance costs 90 seconds. The shorter wait more than offsets that cost.',
    limit:'A quicker path is usable only if it suits the passenger. Verify the destination exit, working lifts, accessible connections and assistance. Neither route describes an actual station.',
    check:[135,30],source:'N-METRO-LIFT-OPEN',
    locator:'TransLink, Metrotown station lift opening, March 2017. Trace the street connection in the operator account. The two-route comparison is hypothetical.'
  },
  {
    id:'field-sampling',chain:'reporting',topic:'occ-field-indication',site:'control',item:'field',
    title:'A brief change between samples',
    predict:'How many observations contain a short indication when its start moves between samples?',
    setup:'A trackside status lamp is on for 6 seconds. A teaching recorder takes instantaneous samples at 0, 10 and 20 seconds. Count a sample at the exact start as on and at the exact end as off. There is no event latch.',
    control:'Change begins after time zero',unit:'s',min:0,max:15,step:1,start:2,compare:8,
    output:'Samples showing the change',outUnit:'samples',calc:x=>[0,10,20].filter(t=>x<=t&&t<x+6).length,
    formula:'Count sample times at or after the start and strictly before start + 6 s',
    interpret:x=>x===0||x>4&&x<=10||x>14?'One observation captures the change. The duration still cannot be reconstructed from a single sample.':'The entire change falls between observations. A flat sample record is consistent with more than one field history.',
    limit:'This model illustrates periodic sampling only. Event records, latching and independent measurements can supply different evidence. A real train-detection function cannot be assessed from this exercise.',
    check:[4,0],source:'https://reference.opcfoundation.org/specs/OPC-10000-4/5.13.1.2',
    locator:'OPC UA Part 4, §5.13.1.2 Sampling interval. Compare periodic and exception-based collection. Perfect ten-second sampling is an assumption here.'
  },
  {
    id:'link-serialization',chain:'reporting',topic:'network-switch',site:'telecom',item:'switch',
    title:'Share the outgoing link',
    predict:'How much time can messages already queued add to a short field report?',
    setup:'A switch sends complete messages in arrival order over an ideal 10 Mbit/s channel. Each earlier message takes 1,250 bytes on the wire. The 250-byte field report starts behind them. Count until its last bit leaves the port.',
    control:'Messages waiting ahead',unit:'messages',min:0,max:24,step:1,start:0,compare:12,
    output:'Time through the output queue',outUnit:'ms',calc:x=>(1250*x+250)*8/10000,
    formula:'Time = (1,250 × earlier messages + 250) × 8 bits/byte ÷ 10,000 bits/ms',
    interpret:x=>'The report itself occupies 0.2 ms. '+(x?x+' ms is spent waiting for earlier traffic.':'With an empty queue it can start at once.'),
    limit:'This is one output port with no additional spacing, competing priorities or retries. End-to-end delay also depends on other links and processing. Compare timestamps at both ends.',
    check:[5,5.2],source:'https://www.rfc-editor.org/rfc/rfc5136.html#section-2.2',
    locator:'IETF RFC 5136, §§2.2 and 2.3.6. Separate nominal link capacity from available capacity. The teaching queue uses a fixed rate and invented message sizes.'
  },
  {
    id:'gateway-age',chain:'reporting',topic:'occ-information-quality',site:'control',item:'gateway',
    title:'How old is the latest observation?',
    predict:'If each sample takes just one second longer to arrive, can the latest available observation become five seconds older?',
    setup:'The gateway sends a newly measured sample at second zero and every 5 seconds thereafter. All share the same delay. Check the display exactly at second 60, including any report arriving at that instant. The clocks agree.',
    control:'Delivery delay',unit:'s',min:0,max:20,step:1,start:5,compare:6,
    output:'Age of latest sample',outUnit:'s',calc:age,
    formula:'Age = 60 − 5 × floor((60 − delay) ÷ 5). Round down to the last complete sample interval.',
    interpret:x=>'The last available sample was measured at second '+(60-age(x))+' and arrived at second '+(60-age(x)+x)+'. A screen refresh can repeat it until the next delivery.',
    limit:'Here each sample carries its acquisition time. Some sources timestamp only changes of value or quality. Verify the timestamp definition, reporting mode and health indication before interpreting age.',
    check:[11,15],source:'https://reference.opcfoundation.org/specs/OPC-10000-4/7.11',
    locator:'OPC UA Part 4, §§7.11.3–7.11.4. Compare source and server timestamps for an unchanged value. This calculation assumes fresh periodic measurements.'
  },
  {
    id:'traffic-headway',chain:'reporting',topic:'operations-traffic-supervision',site:'control',item:'traffic',
    title:'Read uneven intervals at the traffic desk',
    predict:'Can the average wait rise while the timetable still offers two trains every ten minutes?',
    setup:'Verified departures at the same stop form repeating gaps of 300 + x and 300 − x seconds. Passengers arrive uniformly in time and can board the next train. Compare their mean wait with a regular five-minute service.',
    control:'Deviation from a five-minute gap',unit:'s',min:0,max:240,step:15,start:0,compare:180,
    output:'Extra mean waiting time',outUnit:'s',calc:extraWait,
    formula:'Mean wait = sum of squared gaps ÷ twice the sum of gaps. Subtract the regular wait of 150 s to obtain x² ÷ 600.',
    interpret:x=>'The gaps are '+(300+x)+' s and '+(300-x)+' s. '+(x?'More passengers arrive during the longer gap, increasing mean wait to '+(150+extraWait(x))+' s.':'Equal gaps give a mean wait of 150 seconds.'),
    limit:'Uniform arrivals allow half-gap waiting within each interval. A timed bus connection, capacity constraints or unreliable departure records change the inference. This is a passenger impact estimate.',
    check:[120,24],source:'https://gtfs.org/documentation/schedule/reference/#frequenciestxt',
    locator:'GTFS Schedule Reference, frequencies.txt, headway_secs. Identify the timing events that define a gap. The wait calculation follows from the illustrative arrival assumptions.'
  },
  {
    id:'incident-load',chain:'reporting',topic:'occ-alarm-queue',site:'control',item:'coordination',
    title:'Separate incoming reports from incidents',
    predict:'Can the same 24 incoming reports generate different amounts of follow-up work?',
    setup:'A coordination desk has 24 reports. Some form verified groups of three messages describing the same event. All remaining reports describe separate events. The exercise allows time to review ten event records after grouping.',
    control:'Verified groups of three',unit:'groups',min:0,max:8,step:1,start:2,compare:7,
    output:'Event records awaiting review',outUnit:'events',calc:backlog,
    formula:'Events = 24 − 2 × groups. Remaining = max(0, events − 10). Each confirmed trio replaces three entries with one.',
    interpret:x=>'The 24 reports refer to '+(24-2*x)+' events in this example. '+(x<7?'More cases require review than the desk can cover in this interval.':'All cases fit the assumed review allowance. This leaves incident resolution open.'),
    limit:'The exercise starts with verified associations. Similar wording or arrival time cannot justify combining actual alarms. Review identity, origin, priority and the record of responsibility separately.',
    check:[5,4],source:'OC03',
    locator:'UK HSE, Better alarm handling, Chemical Information Sheet 6, p. 1 and review questions. Consider alarm rates and repetitive events. The classroom queue carries no performance target.'
  },
  {
    id:'backup-gap',chain:'reporting',topic:'occ-alternate-service',site:'backup',item:'hosts',
    title:'Reconcile a backup copy',
    predict:'How many records could be absent when a working backup screen first opens?',
    setup:'The latest complete copy covers events through minute zero. Two new records arrive at the end of each whole minute after that. A separate verified journal provides the three most recent minutes, ending at the review time. Count missing records after matching identifiers.',
    control:'Minutes since complete copy',unit:'min',min:0,max:18,step:1,start:2,compare:8,
    output:'Records still unaccounted for',outUnit:'records',calc:x=>2*Math.max(0,x-3),
    formula:'Unmatched records = 2 × max(0, elapsed minutes − 3)',
    interpret:x=>x<=3?'The journal covers all new records in the interval. Matching record counts alone cannot prove the contents agree.':'The earliest '+(x-3)+' min after the copy lack coverage. Compare the source event sequence before drawing a conclusion about continuity.',
    limit:'This is a constructed overlap exercise. Service availability, data completeness and acceptance of responsibility require separate evidence. The three-minute journal is an assumption.',
    check:[9,12],source:'https://csrc.nist.gov/glossary/term/recovery_point_objective',
    locator:'NIST glossary, Recovery Point Objective. Distinguish the required point of recovery from the actual copy available in this example.'
  },
  {
    id:'clock-order',chain:'reporting',topic:'occ-record-timeline',site:'backup',item:'coordination',
    title:'Can both desks agree on the order?',
    predict:'The second desk logs an event four seconds later. How uncertain can the clocks be before the order becomes ambiguous?',
    setup:'A primary log shows 12:00:10 and a backup log shows 12:00:14. Both timestamp occurrence directly. Each clock may differ independently from true time by up to the chosen amount in either direction.',
    control:'Error bound for each clock',unit:'s',min:0,max:5,step:0.25,start:1,compare:3,
    output:'Smallest possible signed separation',outUnit:'s',calc:x=>4-2*x,
    formula:'Smallest possible second time minus first time = 4 s − 2 × error bound',
    interpret:x=>x<2?'Even the closest possible pair leaves the second event later. Sequence alone cannot establish causation.':x===2?'The event times could coincide. Strict ordering remains unproved.':'Either ordering is consistent with these times. Look for a shared sequence identifier or another time reference.',
    limit:'The bounds assume independent clock errors and no logging latency. A common clock bias can cancel, while delayed recording can add uncertainty. Confirm ownership separately from timing.',
    check:[2.5,-1],source:'https://www.rfc-editor.org/rfc/rfc7679.html#section-3.7.1',
    locator:'IETF RFC 7679, §3.7.1, clock errors and uncertainty. The exercise applies a two-clock bound to an illustrative event timeline.'
  }
];
