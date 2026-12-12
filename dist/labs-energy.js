// Each apparatus is an independent classroom model. No dimensions, thresholds
// or equipment settings are inferred from the teaching scenes.
const round=(n,places=1)=>Number(n.toFixed(places));
const pulse=x=>550*Math.SQRT2*Math.cos(x*Math.PI/180);
const branch=x=>900*20/(x+20);
const kinetic=x=>0.5*180000*x*x/3600000;
const bias=x=>1000*(840-x)/x;
export const labs=[
  {
    id:'grid-current',chain:'traction',topic:'utility',site:'power',item:'incoming',
    title:'One power demand, different incoming currents',
    predict:'At fixed real power, does a fall in power factor from 100% to 80% raise the line current by 20%?',
    setup:'A balanced three-phase supply delivers 1,100 kW at 11 kV line to line. Assume sinusoidal voltage and current. Power factor is real power divided by apparent power.',
    control:'Power factor',unit:'%',min:60,max:100,step:1,start:100,compare:80,
    output:'Line current, RMS',outUnit:'A',
    calc:x=>1100/(Math.sqrt(3)*11*x/100),
    formula:'I = 1,100 kW ÷ (√3 × 11 kV × power factor as a fraction)',
    interpret:x=>'The transformer sees '+round(110000/x)+' kVA. For the same conductor resistance, heating losses are '+round((100/x)**2,2)+' times those at unity power factor.',
    limit:'The relationship is reciprocal. A rectifier can also distort the current waveform. A phase angle alone cannot then give the true power factor.',
    check:[100,57.73502691896258],source:'https://www.electrical-installation.org/enwiki/Definition_of_reactive_power',
    locator:'Schneider Electric, Electrical Installation Guide, Definition of reactive power. Compare the three-phase expressions for real and apparent power. The load is hypothetical.'
  },
  {
    id:'transformer-taps',chain:'traction',topic:'transformer-primary-winding',site:'power',item:'transformer',
    title:'What a winding ratio changes',
    predict:'With a fixed primary supply, does adding effective primary turns raise or lower the secondary voltage?',
    setup:'Compare ideal transformers with both sides star connected. Their primary line voltage is 11,000 V and each secondary phase has 50 turns. Only the effective primary turn count changes.',
    control:'Primary turns per phase',unit:'turns',min:900,max:1100,step:5,start:1000,compare:1050,
    output:'Secondary line voltage',outUnit:'V',
    calc:x=>550000/x,formula:'Secondary line voltage = 11,000 V × 50 ÷ primary turns',
    interpret:x=>x===1000?'The 20 to 1 turns ratio delivers the reference 550 V at the bridge input.':'The ratio of primary to secondary turns is '+round(x/50)+' to one. The bridge input is '+round(Math.abs(550000/x-550))+' V '+(x<1000?'above':'below')+' the 550 V reference.',
    limit:'The phase-to-line factors cancel for this winding pair. A different winding connection can introduce a further factor. Real designs also need verified flux density and voltage regulation.',
    check:[1000,550],source:'https://openstax.org/books/university-physics-volume-2/pages/15-6-transformers',
    locator:'OpenStax, University Physics Volume 2, §15.6 Transformers. Derive the voltage ratio for a single winding pair, then apply it to each phase of the example.'
  },
  {
    id:'bridge-mean',chain:'traction',topic:'rectifier-diode-stack',site:'power',item:'rectifier',
    title:'Inside one of six rectifier pulses',
    predict:'Will a sample taken near the edge of a pulse equal the mean DC output?',
    setup:'An ideal three-phase diode bridge receives 550 V RMS line to line. With continuous current, negligible supply inductance and no smoothing capacitor, a conducting pair spans a 60° arc. Zero degrees marks the peak.',
    control:'Angle from pulse centre',unit:'°',min:-30,max:30,step:1,start:0,compare:30,
    output:'Instantaneous DC voltage',outUnit:'V',
    calc:pulse,formula:'v = 550√2 cos(angle) V. Averaging the arc from −30° to +30° gives 3√2 × 550 ÷ π V.',
    interpret:x=>'This sample is '+(pulse(x)>3*Math.SQRT2*550/Math.PI?'above':'below')+' the cycle mean of about 743 V. A new diode pair repeats the arc six times each cycle.',
    limit:'The phase choice matters even with a steady AC supply. Actual overlap, forward drops and filtering can alter the waveform. Compare like-for-like averages.',
    check:[0,777.8174593052023],source:'EM02',
    locator:'PLECS, Three-Phase Diode Bridge Rectifier, description of six output pulses and load effects. The cosine arc is the idealised line voltage for this example.'
  },
  {
    id:'collector-loss',chain:'traction',topic:'positive-rail',site:'power',item:'contact',
    title:'From feeder to collector shoe',
    predict:'If two equal demands share a conductor, does doubling the combined current just double the heat loss?',
    setup:'Take a 743 V DC bus and a common positive path of 0.035 Ω between feeder and shoe. Hold resistance constant. The next study examines the separate return path.',
    control:'Combined current',unit:'A',min:0,max:2000,step:25,start:500,compare:1000,
    output:'Positive path heating',outUnit:'kW',
    calc:x=>x*x*0.035/1000,formula:'Loss = current² × 0.035 Ω ÷ 1,000 in kW',
    interpret:x=>'The positive path drops '+round(.035*x,2)+' V. The shoe sits at '+round(743-.035*x,2)+' V relative to the substation negative bus. Additional return drop reduces the voltage across the train.',
    limit:'Doubling current quadruples loss in a shared path. Actual resistance varies with position, conductor temperature, parallel feeds and joint condition.',
    check:[1000,35],source:'https://openstax.org/books/university-physics-volume-2/pages/9-5-electrical-energy-and-power',
    locator:'OpenStax, University Physics Volume 2, §9.5 Electrical Energy and Power. Relate the resistor heating equation to the shared conductor in this example.'
  },
  {
    id:'return-sharing',chain:'traction',topic:'running-rail-return',site:'power',item:'return',
    title:'Where the returning current divides',
    predict:'If the resistance of one return branch doubles, does its share of the current halve?',
    setup:'An ideal source of 900 A feeds two parallel return branches between the same nodes. Branch B stays at 20 mΩ. Neglect other paths and transients.',
    control:'Branch A resistance',unit:'mΩ',min:10,max:60,step:1,start:20,compare:40,
    output:'Branch A current',outUnit:'A',
    calc:branch,formula:'Current A = 900 A × 20 mΩ ÷ (resistance A + 20 mΩ)',
    interpret:x=>'Branch B carries '+round(900-branch(x))+' A. Both branches have the same '+round(branch(x)*x/1000,2)+' V drop. Their combined current remains 900 A.',
    limit:'Only at equal resistance does each path carry half. This two-node illustration cannot establish local rail potential, stray current or the actual bonding arrangement.',
    check:[40,300],source:'https://openstax.org/books/university-physics-volume-2/pages/10-2-resistors-in-series-and-parallel',
    locator:'OpenStax, University Physics Volume 2, §10.2 Resistors in Series and Parallel. Use the common voltage in the parallel circuit. The two branches are hypothetical.'
  },
  {
    id:'wheel-force',chain:'traction',topic:'rotary-traction-motor',site:'power',item:'train',
    title:'From electrical input to pull at the wheel',
    predict:'At what speed does the limit on mechanical power start to reduce the available force?',
    setup:'For a rotary drive with sufficient adhesion, assume up to 1,000 kW at the DC input, 90% overall efficiency to the wheels and a 90 kN force cap. Ignore train resistance.',
    control:'Train speed',unit:'m/s',min:1,max:35,step:1,start:5,compare:20,
    output:'Available tractive force',outUnit:'kN',
    calc:x=>Math.min(90,900/x),formula:'Take the smaller of 90 kN and 900 kW ÷ speed in m/s',
    interpret:x=>(x<10?'The force cap binds. ':x===10?'The limits meet. ':'Available power limits the force. ')+'The wheels deliver '+Math.min(90*x,900)+' kW at this operating point.',
    limit:'A force cap prevents unbounded pull at low speed. Acceleration also depends on mass, gradient, resistance and the wheel–rail interface. Real drives have measured performance curves.',
    check:[15,60],source:'https://openstax.org/books/university-physics-volume-1/pages/7-4-power',
    locator:'OpenStax, University Physics Volume 1, §7.4 Power, force and velocity relationship. The motor envelope and conversion efficiency are illustrative.'
  },
  {
    id:'recovered-energy',chain:'traction',topic:'regeneration',site:'power',item:'train',
    title:'How much energy can the next train use?',
    predict:'If approach speed doubles, will the amount received elsewhere increase fourfold?',
    setup:'A 180,000 kg train slows to rest on level track. Assume 75% of its translational kinetic energy could reach another train, which can absorb at most 8 kWh during this event. Ignore other sinks and instantaneous power limits.',
    control:'Initial speed',unit:'m/s',min:0,max:35,step:1,start:10,compare:30,
    output:'Energy accepted',outUnit:'kWh',
    calc:x=>Math.min(8,.75*kinetic(x)),formula:'Take the smaller of 8 kWh and 0.75 × ½ × 180,000 × speed² ÷ 3,600,000',
    interpret:x=>'The train starts with '+round(kinetic(x),2)+' kWh. '+(.75*kinetic(x)>8?'The receiving train caps the transfer. '+round(.75*kinetic(x)-8,2)+' kWh of potential transfer lacks a receiver.':'The receiver has room for the available transfer.'),
    limit:'An energy balance cannot establish simultaneous power acceptance. Compare time-aligned braking, demand and line voltage records to investigate actual reuse.',
    check:[20,7.5],source:'P12',
    locator:'Cressall, Resistors for rail traction, Dynamic braking. Identify possible destinations for braking energy. The receiving limit is fictional.'
  },
  {
    id:'section-passage',chain:'movement',topic:'fixed-block',site:'guideway',item:'track',
    title:'When has the last axle passed?',
    predict:'Does timing the front of a train across a section account for the movement of the whole train?',
    setup:'The leading axle crosses a 300 m section at constant speed. The last axle is 120 m behind it. Time from first axle in to last axle out, ignoring any processing delay.',
    control:'Constant speed',unit:'m/s',min:5,max:30,step:1,start:10,compare:20,
    output:'Geometric passage time',outUnit:'s',
    calc:x=>420/x,formula:'Passage time = (300 m + 120 m) ÷ speed',
    interpret:x=>'The leading axle reaches the far end in '+round(300/x,2)+' s. The last axle needs another '+round(120/x,2)+' s. The train’s overhang is outside this axle-based measurement.',
    limit:'This is a geometric interval. It excludes detection response, route release and other trains. It cannot establish the interval at which trains may run.',
    check:[15,28],source:'S12',
    locator:'Birmingham Centre for Railway Research and Education, The railway is full, fixed-block discussion. Find train length and speed in the headway argument. This exercise isolates one term.'
  },
  {
    id:'rolling-error',chain:'movement',topic:'tachometer',site:'workshop',item:'wheelset',
    title:'A smaller wheel reports a longer trip',
    predict:'What sign of distance error follows if the actual rolling diameter falls below the stored diameter?',
    setup:'A pulse counter uses an 840 mm wheel diameter. A separate reference establishes 1,000 m of travel. Assume pure rolling and ignore the rounding of pulse counts.',
    control:'Actual rolling diameter',unit:'mm',min:800,max:860,step:1,start:840,compare:820,
    output:'Reported distance minus reference',outUnit:'m',
    calc:bias,formula:'Error = 1,000 m × (840 mm ÷ actual diameter − 1)',
    interpret:x=>x===840?'The stored circumference matches the ideal wheel. Other error sources are absent by assumption.':'The wheel makes '+round(1000000/(Math.PI*x),2)+' turns over the kilometre. The counter '+(x<840?'overstates':'understates')+' travel because it assigns each turn the stored circumference.',
    limit:'The ratio follows from dividing distance by actual circumference. Slip, slide and a changing contact radius also affect the pulse count. A discrepancy alone does not identify wear.',
    check:[800,50],source:'S19',
    locator:'Digitale Schiene Deutschland, Sensors for Relative and total Localization, relative sensing and pulse generators. The diameter comparison uses ideal rolling geometry.'
  },
  {
    id:'position-drift',chain:'movement',topic:'odometry',site:'guideway',item:'track',
    title:'How quickly can a sensor bias accumulate?',
    predict:'If the time between independent position observations doubles, what happens to the position error from a constant acceleration bias?',
    setup:'Start with exact position and speed. An isolated accelerometer reads 0.02 m/s² too high along the track. Integrate its readings twice without a further correction.',
    control:'Elapsed time',unit:'s',min:0,max:90,step:1,start:20,compare:40,
    output:'Excess distance estimate',outUnit:'m',
    calc:x=>.01*x*x,formula:'Position error = ½ × 0.02 m/s² × elapsed time²',
    interpret:x=>'Speed error has grown to '+round(.02*x,2)+' m/s. The area under that rising speed error gives the distance error. An independent position observation can expose it.',
    limit:'The quadratic term is for one constant bias. Real estimators may combine other sensors and references. A position correction alone need not remove the speed error or its cause.',
    check:[50,25],source:'S19',
    locator:'Digitale Schiene Deutschland, Sensors for Relative and total Localization, accelerometers and absolute references. The integration example uses a fictional bias.'
  },
  {
    id:'count-balance',chain:'movement',topic:'axle-counter',site:'control',item:'field',
    title:'What a count difference can tell you',
    predict:'Can balanced totals establish the identity, length and position of a train?',
    setup:'In a simplified observation window, 24 axle events are logged entering an initially empty section in one direction. Vary the number of logged departures. Include inconsistent records to explore the limit of subtraction.',
    control:'Recorded departures',unit:'axles',min:0,max:28,step:1,start:20,compare:24,
    output:'Entries minus departures',outUnit:'axles',
    calc:x=>24-x,formula:'Signed balance = 24 logged arrivals − recorded departures',
    interpret:x=>x===24?'The ledger balances. Counts alone give no train identity or independent check on missing event pairs.':x<24?'There are '+(24-x)+' unmatched arrivals. Occupation or incomplete records could explain them.':'Departures exceed arrivals. The record conflicts with the starting assumptions. A negative number of physical axles is impossible.',
    limit:'This ledger is a consistency exercise. A real axle counter also supervises equipment status and applies its own validated section logic. The result grants no authority.',
    check:[26,-2],source:'S14',
    locator:'Voestalpine, UniAC[1] Axle Counting System, section occupation and wheel sensor monitoring. Compare what the equipment observes with this one-direction bookkeeping example.'
  },
  {
    id:'report-age',chain:'movement',topic:'zone-controller',site:'control',item:'gateway',
    title:'Distance travelled since the last report',
    predict:'A display extrapolates a position at constant speed. How far behind an accelerating train could that estimate fall in this example?',
    setup:'A recorded report gives a speed of 10 m/s at the reference point. Compare a constant-speed projection with an independent replay showing steady acceleration of 0.5 m/s². Both clocks agree.',
    control:'Report age',unit:'s',min:0,max:12,step:0.5,start:2,compare:6,
    output:'Replay distance ahead of projection',outUnit:'m',
    calc:x=>.25*x*x,formula:'Replay distance = 10t + 0.25t² metres. Subtract the constant-speed projection of 10t metres.',
    interpret:x=>'The simple projection advances '+round(10*x,2)+' m and the replay advances '+round(10*x+.25*x*x,2)+' m. Repainting the same report leaves this comparison unchanged.',
    limit:'Without independent motion evidence the true difference is unknown. The example illustrates ageing information. It does not describe any train control algorithm or accepted reporting delay.',
    check:[4,4],source:'S06',
    locator:'Mitsubishi Electric, Radio Train Control Systems, Wayside Equipment. Trace the position and control data exchange. The two trajectories are invented for comparison.'
  },
  {
    id:'speed-envelope',chain:'movement',topic:'braking-curve',site:'power',item:'train',
    title:'Delay and deceleration contribute differently',
    predict:'Does doubling the initial speed double the distance travelled before rest in a simple replay?',
    setup:'Compare ideal motions on level track. Each object travels at constant speed for 2 s, then slows at a constant 0.8 m/s² to rest. These deliberately simple values are unrelated to the displayed train.',
    control:'Initial speed',unit:'m/s',min:0,max:30,step:1,start:10,compare:20,
    output:'Total distance in replay',outUnit:'m',
    calc:x=>2*x+x*x/1.6,formula:'Distance = 2 s × speed + speed² ÷ (2 × 0.8 m/s²)',
    interpret:x=>'The first interval contributes '+(2*x)+' m. Deceleration contributes '+round(x*x/1.6,3)+' m. The first term follows speed and the second follows speed squared.',
    limit:'This elementary motion model excludes varying adhesion, gradient, uncertainty and brake build-up. It cannot predict train stopping performance or define a supervision limit.',
    check:[12,114],source:'S07',
    locator:'European Union Agency for Railways, Braking curves, overview of supervision and braking prediction. Identify the inputs omitted from the kinematic replay.'
  },
  {
    id:'service-spacing',chain:'movement',topic:'ats',site:'control',item:'traffic',
    title:'A service can keep its average and lose its rhythm',
    predict:'Three arrivals still span ten minutes. Can a delay to the middle arrival increase the average passenger wait?',
    setup:'Repeat a two-gap pattern between trains at minutes 0, 5 plus delay and 10. Assume passengers arrive uniformly, all can board the next train and there is no schedule coordination.',
    control:'Delay to the middle arrival',unit:'min',min:0,max:4,step:0.25,start:0,compare:3,
    output:'Mean passenger waiting time',outUnit:'min',
    calc:x=>((5+x)**2+(5-x)**2)/20,
    formula:'For gaps a and b in minutes, mean wait = (a² + b²) ÷ [2(a + b)]. Each gap contributes half its length, weighted by its share of arrivals.',
    interpret:x=>'The traffic desk sees gaps of '+(5+x)+' and '+(5-x)+' min. '+round((5+x)*10,1)+'% of passengers arrive during the first gap. The mean gap stays at five minutes.',
    limit:'An even mean gap can hide uneven service. Platform counts, capacity constraints and actual arrival times are needed before inferring passenger experience.',
    check:[3,3.4],source:'S09',
    locator:'Alstom, Advanced urban network control with automatic train supervision, Urbalis Vision controller interface. The waiting-time model is an independent exercise.'
  }
];
