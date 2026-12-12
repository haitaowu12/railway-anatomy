// Each station or workshop observation is a separate illustrative record.
// Quantities are chosen for transparent arithmetic, never asset limits.
const ecm='https://www.era.europa.eu/sites/default/files/2026-02/guidance%20on%20ecm%20certification%20process%20-%20version%2010.0%20%282025%29.pdf?t=1793526672#page=37';
const heatBalance='https://bigladdersoftware.com/epx/docs/25-2/engineering-reference/basis-for-the-zone-and-air-system-integration.html';
const repeating=speed=>speed/(Math.PI*.8);
const sensor=seconds=>26-4*Math.exp(-seconds/60);
const request=reading=>Math.max(0,Math.min(100,25*(reading-22)));
const trips=km=>Math.floor((km-12)/24);
const clean=x=>Number(x.toFixed(2));

export const labs=[
  {
    id:'wheel-repeat',chain:'maintenance',topic:'depot-condition-monitoring',site:'workshop',item:'vehicle',
    title:'A repeating impact reaches the depot',
    predict:'If an impact repeats once per wheel turn, what should happen to its frequency when speed doubles?',
    setup:'A vehicle record shows a repeating pulse. Assume pure rolling, an effective diameter of 0.80 m and one event per turn. Change the speed in the recorded run. The example follows this wheelset through the workshop.',
    control:'Recorded speed',unit:'m/s',min:0,max:24,step:1,start:8,compare:16,
    output:'Predicted repetition rate',outUnit:'Hz',calc:repeating,
    formula:'Events per second = speed ÷ (π × 0.80 m).',
    interpret:v=>v===0?'A stationary wheel gives no rolling events. A flat could still be present.':'At '+v+' m/s this pattern would repeat about '+clean(repeating(v))+' times each second. A measured peak that stays fixed as speed changes points away from this explanation.',
    limit:'Periodic track features can also produce speed-dependent peaks. A spectrum alone cannot identify the wheel. Compare repeat runs, position, axle identity and an independent inspection.',
    check:[12,4.7746482927568605],source:'https://www.mdpi.com/1424-8220/23/4/2138',
    locator:'Wheel Out-of-Roundness Detection Using an Envelope Spectrum Analysis, equation 6. The simulated flat frequency motivates this one-event model. The dimensions are illustrative.'
  },
  {
    id:'inspection-bias',chain:'maintenance',topic:'depot-wheelset-inspection',site:'workshop',item:'inspection',
    title:'Correct the recorded diameter',
    predict:'If a comparison standard reads high by 0.2 mm, is a wheel reading of 800.2 mm above the 800 mm reference?',
    setup:'The suspect wheel has a raw diameter reading of 800.2 mm. The instrument bias is its indication minus the known diameter of a reference artefact. Assume the same additive bias near the wheel reading. Vary the signed bias.',
    control:'Instrument bias',unit:'mm',min:-.5,max:.5,step:.05,start:0,compare:.2,
    output:'Corrected diameter',outUnit:'mm',calc:b=>800.2-b,
    formula:'Corrected diameter = 800.2 mm − bias.',
    interpret:b=>Math.abs(.2-b)<1e-8?'The corrected estimate equals 800 mm. Its uncertainty remains.':'The corrected estimate is '+clean(Math.abs(.2-b))+' mm '+(b<.2?'above':'below')+' the reference. The correction changes the estimate while the wheel stays the same.',
    limit:'The reference is a comparison datum. Check the instrument record, uncertainty, measuring plane and calibration history before interpreting a small difference. Diameter alone cannot confirm a tread defect.',
    check:[-.3,800.5],source:'https://www.nist.gov/pml/nist-technical-note-1297/nist-tn-1297-5-combined-standard-uncertainty',
    locator:'NIST Technical Note 1297, section 5.2. Separate correction of a systematic effect from uncertainty in that correction. This is an invented inspection record.'
  },
  {
    id:'tread-stock',chain:'maintenance',topic:'depot-wheel-lathe',site:'workshop',item:'machining',
    title:'Where did the material go?',
    predict:'What diameter would a record of 1.5 mm radial material removal imply at the same measuring circle?',
    setup:'Read a simplified before-and-after report for a wheel that started at 800 mm diameter. The stated removal is radial depth all round at one tread section. Compare hypothetical records, without choosing a machining setting.',
    control:'Reported radial depth',unit:'mm',min:0,max:3,step:.1,start:1.5,compare:.5,
    output:'Resulting diameter',outUnit:'mm',calc:d=>800-2*d,
    formula:'Diameter after = 800 mm − 2 × depth. A radius changes on each side of the diameter.',
    interpret:d=>d===0?'The nominal diameter is unchanged. A surface inspection would still be needed.':'The diameter decreases by '+clean(2*d)+' mm. The report would be inconsistent if its diameter loss equalled the stated radial depth.',
    limit:'A real profile varies across its width. Material loss at one circle cannot establish flange form, remaining life or whether reprofiling is appropriate.',
    check:[1.2,797.6],source:'N-BLS-UFL',
    locator:'BLS, Wheel profiles and brake discs, installed and individual wheelset options and Profile examples. The calculation uses circle geometry, independent of workshop settings.'
  },
  {
    id:'paired-roll',chain:'maintenance',topic:'track-wheelset',site:'workshop',item:'verification',
    title:'Compare two rolling circles',
    predict:'At equal axle speed, how far apart would the preferred rolling distances be after ten turns?',
    setup:'A comparison rig records the effective contact radii for an axle at one lateral position. Vary right radius minus left radius. Compare the distances each rolling circle would cover independently over ten revolutions.',
    control:'Rolling radius difference',unit:'mm',min:-2,max:2,step:.1,start:.5,compare:-.5,
    output:'Right minus left distance',outUnit:'mm',calc:r=>20*Math.PI*r,
    formula:'Distance difference = 10 × 2π × rolling radius difference.',
    interpret:r=>Math.abs(r)<1e-8?'At this position both rolling circles have equal circumference. A lateral shift can change that.':'The '+(r>0?'right':'left')+' circle would cover '+clean(20*Math.PI*Math.abs(r))+' mm more. A solid axle constrains both to the same number of turns.',
    limit:'This ideal difference is neither measured slip nor an axle acceptance test. Wheel and rail profiles, lateral position, curvature and contact forces matter.',
    check:[1,62.83185307179586],source:'TW05',
    locator:'Wheel and Rail Profile Development, PDF pages 10–11 on rolling radius difference. The ten-turn comparison illustrates the geometry.'
  },
  {
    id:'release-dossier',chain:'maintenance',topic:'depot-maintenance-release',site:'workshop',item:'release',
    title:'Test the evidence behind a release',
    predict:'Can a thick file still be missing a required inspection record?',
    setup:'This illustrative job has eight required evidence categories, including identity, inspection and post-work test. Ten documents arrived. Vary how many duplicate a category already counted. The other documents each cover one different required category.',
    control:'Duplicate documents',unit:'files',min:2,max:9,step:1,start:4,compare:2,
    output:'Unrepresented categories',outUnit:'categories',calc:d=>8-(10-d),
    formula:'Missing categories = 8 − (10 documents − duplicates).',
    interpret:d=>d===2?'All eight categories appear once or more. A reviewer still has to check identity, configuration, results and scope.':(d-2)+' of the eight categories remain unrepresented. A duplicate adds pages without answering a new question.',
    limit:'A complete index does not issue a release. Under the British example, maintenance delivery supplies the release documentation. The responsible function must evaluate the actual work evidence.',
    check:[5,3],source:'D02',
    locator:'ORR Guide to ROGS, section 8.10, function 4. The example document count is a classroom exercise and has no regulatory significance.'
  },
  {
    id:'return-window',chain:'maintenance',topic:'depot-work-handover',site:'workshop',item:'release',
    title:'Separate return review and service planning',
    predict:'If the work record is completed earlier, does the planning review always finish earlier?',
    setup:'Minutes run from 09:00. The signed work record arrives at the chosen minute. A separate configuration record arrives at minute 20. A planning review takes 10 minutes after both are available. The timetable meeting begins at minute 40.',
    control:'Work record arrival',unit:'min',min:0,max:60,step:2,start:12,compare:36,
    output:'Time left before meeting',outUnit:'min',calc:t=>40-(Math.max(t,20)+10),
    formula:'Slack = 40 − [later of the two arrivals + 10] minutes.',
    interpret:t=>t<20?'The configuration record sets the start. Earlier work paperwork leaves the same ten minutes of slack.':t<30?'The work record arrives at or after the configuration record. Both can be reviewed before the meeting.':t===30?'The review ends as the meeting starts. There is no margin.':'The meeting begins '+(t-30)+' minutes before the review ends. Any proposed allocation would lack the complete review at that time.',
    limit:'This is a schedule for reviewing evidence. Its completion grants no authority. Evidence of the return decision and any restrictions must still reach the people planning service.',
    check:[42,-12],source:'D02',
    locator:'ORR Guide to ROGS, section 8.10, functions 3 and 4. Fleet maintenance management and delivery have different responsibilities. The planning times are fictional.'
  },
  {
    id:'duty-blocks',chain:'maintenance',topic:'depot-dispatch',site:'workshop',item:'vehicle',
    title:'Compare complete duties with the return record',
    predict:'With a 100 km illustrative allowance, how many 24 km round trips fit once depot travel is included?',
    setup:'Assume a return decision has been recorded with a distance restriction for this teaching case. A complete duty includes 12 km total for positioning and 24 km per passenger round trip. Vary the remaining distance and count only whole trips.',
    control:'Remaining distance',unit:'km',min:12,max:156,step:4,start:100,compare:108,
    output:'Whole round trips that fit',outUnit:'trips',calc:trips,
    formula:'Trips = round down [(remaining kilometres − 12) ÷ 24].',
    interpret:d=>{const count=trips(d),left=d-12-24*count;return count===0?'After positioning, even one complete round trip exceeds the allowance.':left===0?'These trips and positioning use the full example allowance. There is no distance margin.':left+' km would remain after positioning and the whole trips. That remainder cannot accommodate another round trip.';},
    limit:'A fit on distance alone does not establish eligibility. Actual duty, accumulated distance, other restrictions, availability and permission to move remain separate evidence.',
    check:[80,2],source:ecm,
    locator:'European Union Agency for Railways, ECM certification guidance v10, section 4.14.2, PDF page 37. Follow the information on restrictions. No distance given here is an agency rule.'
  },
  {
    id:'hall-demand',chain:'environment',topic:'station-hvac',site:'station',item:'building-services',
    title:'Count the heat entering the concourse',
    predict:'A group arrives between trains. At what headcount does its sensible gain equal the fixed load?',
    setup:'In an illustrative concourse, lights and equipment add 6 kW. Assign each person an immediate sensible contribution of 75 W. Assume complete mixing and ignore sunlight, moisture, storage and exchange with adjacent zones. This journey concerns comfort ventilation only.',
    control:'People present',unit:'people',min:0,max:200,step:5,start:80,compare:160,
    output:'Sensible heat gain',outUnit:'kW',calc:n=>6+.075*n,
    formula:'Gain in kW = 6 + (75 × people ÷ 1,000).',
    interpret:n=>n===80?'The people add 6 kW and the fixed equipment adds 6 kW. Emptying the hall would remove only half of this load.':'People contribute '+clean(.075*n)+' kW, '+(n<80?'less':'more')+' than the fixed equipment. A change in occupancy need not change room temperature immediately.',
    limit:'A sensible gain is only part of the cooling demand. Duration, moisture, fabric and train-related air exchange would matter in a real station.',
    check:[120,15],source:heatBalance,
    locator:'EnergyPlus Engineering Reference, 25.2, Basis for the Zone and Air System Integration, convective internal loads. Compare the separate heat inputs with this reduced balance. All example gains are invented.'
  },
  {
    id:'sensor-lag',chain:'environment',topic:'bas-sensor',site:'plant',item:'hall',
    title:'Wait for the room sensor to respond',
    predict:'After a sudden rise from 22 to 26 °C, will a sensor with a one-minute time constant read 26 °C after one minute?',
    setup:'To isolate instrument response, hold the air at 26 °C from time zero. Start a first-order sensor at 22 °C. Every 60 seconds its outstanding difference falls to about 37% of its previous value.',
    control:'Time since the change',unit:'s',min:0,max:300,step:10,start:60,compare:180,
    output:'Sensor indication',outUnit:'°C',calc:sensor,
    formula:'Indication = 26 − 4 × exp(−seconds ÷ 60), in °C.',
    interpret:t=>t===0?'The sensor still reports its initial value as the air changes.':'The sensor trails the air by '+clean(26-sensor(t))+' °C at '+t+' s. Repainting the controller display cannot accelerate the sensor.',
    limit:'Air transport delay and sensor time response are different. A timestamp, independent thermometer and location are needed to separate delay from a persistent calibration error.',
    check:[120,25.45865886705355],source:'N-ASHRAE-DAMPER',
    locator:'ASHRAE Fundamentals, chapter 7, figure 3 and the discussion of time lags. The one-minute sensor is an illustrative first-order approximation.'
  },
  {
    id:'controller-band',chain:'environment',topic:'bas-controller',site:'plant',item:'controller',
    title:'Follow the request to the local controller',
    predict:'Once the cooling request has reached its upper bound, how does a higher temperature reading change it?',
    setup:'For this exercise the cooling component of a proportional controller rises from 0% at 22 °C to 100% at 26 °C. It cannot exceed those output limits. Move the indicated temperature. Ventilation for other purposes is outside this signal.',
    control:'Indicated temperature',unit:'°C',min:20,max:30,step:.25,start:24.5,compare:27,
    output:'Cooling request',outUnit:'%',calc:request,
    formula:'Request = 25 × (reading − 22) percentage points, bounded from 0 to 100.',
    interpret:t=>t<=22?'No cooling is requested by this particular loop. Other plant duties can remain active.':t>=26?'The request has saturated. A higher reading can coexist with the same output.':'The request is '+clean(request(t))+'%. A one-degree increase contributes 25 percentage points until the upper bound intervenes.',
    limit:'A request alone cannot establish actuator travel, fan response or cooling. Compare output history with independent physical feedback. The breakpoints are fictitious.',
    check:[23.5,37.5],source:'N-ASHRAE-DAMPER',
    locator:'ASHRAE Fundamentals, chapter 7, figure 1 and proportional control discussion. The bounded law isolates one relationship in the feedback loop.'
  },
  {
    id:'coil-load',chain:'environment',topic:'hvac-air-handler',site:'plant',item:'filter',
    title:'Measure what the coil takes out',
    predict:'Can a cooling request coexist with zero sensible heat removal at the air handler?',
    setup:'Compare air temperatures immediately before and after an ideal dry coil. Air enters at 26 °C. Fix the mass flow at 1.8 kg/s and specific heat at 1.0 kJ/(kg·K). Positive output denotes heat removed from the air.',
    control:'Coil outlet temperature',unit:'°C',min:14,max:28,step:.5,start:18,compare:26,
    output:'Sensible heat removed',outUnit:'kW',calc:t=>1.8*(26-t),
    formula:'Heat removed = mass flow × specific heat × (26 − outlet temperature). One kJ/s equals one kW.',
    interpret:t=>t===26?'Equal temperatures give zero sensible change across this section even if a cooling request is present.':t>26?'The outlet is warmer. The sign indicates a net sensible gain across these measurement points.':'The coil removes '+clean(1.8*(26-t))+' kW of sensible heat. Compare that with the 12 kW hall example before accounting for losses downstream.',
    limit:'A wet coil also removes latent heat. A reading at the coil does not describe the air reaching every outlet or the electrical input to the plant.',
    check:[21,9],source:'https://energyplus.readthedocs.io/en/stable/guides/engineering-reference/15.2-coils.html',
    locator:'EnergyPlus Engineering Reference, Coils, equation 15.61 on sensible load. The example uses a constant heat capacity and dry coil.'
  },
  {
    id:'fan-demand',chain:'environment',topic:'bas-actuator',site:'plant',item:'fan',
    title:'Compare fan speed with shaft power',
    predict:'At 80% of reference speed, is the fan still drawing 80% of its reference shaft power?',
    setup:'The supply fan has an illustrative shaft power of 10 kW at reference speed. Compare like operating points at the same density, size and efficiency. Vary actual speed as a percentage of reference speed.',
    control:'Speed relative to reference',unit:'%',min:40,max:100,step:2,start:80,compare:100,
    output:'Estimated shaft power',outUnit:'kW',calc:p=>10*(p/100)**3,
    formula:'Shaft power = 10 kW × (speed percentage ÷ 100)³.',
    interpret:p=>p===100?'This is the reference point. Compare a lower speed to see how steeply shaft power changes.':'At '+p+'% speed the shaft takes about '+clean(100*(p/100)**3)+'% of reference power. Under the same similarity assumptions flow changes in proportion to speed.',
    limit:'Fan speed is a response, while a drive request is a command. Damper changes, a loaded filter and motor losses can all invalidate a prediction of electrical use from this curve.',
    check:[50,1.25],source:'https://handbook.ashrae.org/Handbooks/S16/SI/s16_ch21/s16_ch21_si.aspx',
    locator:'ASHRAE HVAC Systems and Equipment, chapter 21, section 5, table 2, laws 1a and 1c. Check the notes about efficiency and corresponding rating points.'
  },
  {
    id:'duct-traverse',chain:'environment',topic:'ek-eu-air-path',site:'plant',item:'hall',
    title:'Reconstruct airflow from several readings',
    predict:'If a centre probe reads 4 m/s, does that establish 2 m³/s through a 0.50 m² duct?',
    setup:'Divide a supply duct into four equal-area strips. Their assumed mean normal velocities are 2, 4, 4 and a fourth value in m/s. Vary that last strip. Treat positive velocity as flow toward the concourse.',
    control:'Fourth strip mean velocity',unit:'m/s',min:-2,max:6,step:.25,start:2,compare:0,
    output:'Net airflow toward hall',outUnit:'m³/s',calc:v=>.125*(10+v),
    formula:'Flow = (0.50 m² ÷ 4) × (2 + 4 + 4 + fourth velocity).',
    interpret:v=>v<0?'The fourth strip has local reverse flow even though the whole section has positive net flow.':v===6?'A centre-only estimate happens to equal the integrated flow here despite the uneven distribution.':'The centre-only estimate of 2 m³/s overstates net flow by '+clean(2-.125*(10+v))+' m³/s.',
    limit:'These are ideal area means. Four point readings would need a sampling justification. No inference about smoke management, branch flows or occupied-zone air quality follows.',
    check:[2,1.5],source:'https://handbook.ashrae.org/handbooks/F25/IP/f25_ch38/F25_Ch38_ip.aspx',
    locator:'ASHRAE Fundamentals, chapter 38, section 6.4, Measuring Flow in Ducts. The four-strip balance illustrates why a single local velocity is insufficient.'
  },
  {
    id:'hall-balance',chain:'environment',topic:'station-scada',site:'plant',item:'hall',
    title:'Close the balance in the occupied space',
    predict:'At the same measured supply temperature, how does losing half the delivered airflow affect the equilibrium temperature rise?',
    setup:'Return to the 12 kW example concourse. Hold delivered air at 18 °C, density at 1.2 kg/m³ and specific heat at 1.0 kJ/(kg·K). All air leaves at the mixed room temperature. Ignore storage, moisture, fabric and other heat paths.',
    control:'Delivered airflow',unit:'m³/s',min:.5,max:3,step:.05,start:1.5,compare:.75,
    output:'Equilibrium room temperature',outUnit:'°C',calc:q=>18+12/(1.2*q),
    formula:'Room temperature = 18 °C + 12 kW ÷ (1.2 × airflow × 1.0). The quotient is the temperature rise in kelvin.',
    interpret:q=>'The mixed air is '+clean(10/q)+' K warmer than the supply. '+(q<1.5?'Less moving air must carry the same heat, so the rise grows.':q>1.5?'More air shares the heat load and the rise shrinks.':'This is the flow from the four-strip example with the last strip at 2 m/s.'),
    limit:'This equilibrium is not an immediate reading or a comfort criterion. Compare time-aligned supply and room measurements at several points. A supervisory display alone cannot establish the occupied conditions.',
    check:[2,23],source:heatBalance,
    locator:'EnergyPlus Engineering Reference, 25.2, Basis for the Zone and Air System Integration, zone air and system heat balance equations. This simplified one-zone steady balance omits the storage and interzone terms.'
  }
];
