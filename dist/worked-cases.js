// Hypothetical teaching values. Sources support the distinctions being explored.
// The initial observation and explanation are also generated into cases.html.
export const CASES=[
  {
    id:'freshness',short:'Control rooms',sites:['control','backup','telecom'],topic:'occ-information-quality',focus:'hosts',
    title:'Two screens, one observation',
    question:'Two desks agree that a breaker is closed. Do they have two independent observations?',
    setup:'The main and backup displays take their data from one gateway. Give the example a five-second freshness limit. Both screens repaint every second.',
    control:'Age of the last confirmed field report',min:0,max:120,step:1,start:120,unit:'s',compare:2,
    result:n=>({value:n+' s',alert:n>5,summary:n>5?'Both displays repeat an old report.':'The report meets the example age limit. Both screens still depend on one source.',evidence:['Field report','Gateway · '+n+' s','Two displays']}),
    explain:'A new screen refresh can repeat an old sample. At 120 seconds the field report is 24 times the example limit. Agreement cannot establish the present breaker position or identify the fault.',
    check:'Compare the source time and quality with a time-aligned observation independent of that gateway. A historian that copies the same value shares the same blind spot.',
    source:'OPC Foundation · OPC UA Part 8, §7.3',url:'https://reference.opcfoundation.org/specs/OPC-10000-8/7.3',
    read:'Compare Uncertain_NoCommunicationLastUsable with Bad_NoCommunication. What can the client still show in each case? These are example data semantics. A particular railway may use another protocol.'
  },
  {
    id:'supply',short:'Station power',sites:['plant','power'],topic:'station-ups',focus:'board',
    title:'Is power missing, or is the report missing?',
    question:'The supervisory display stops updating. Which local readings would distinguish a supply problem from a reporting problem?',
    setup:'Compare three time-aligned records. Independent instruments observe a station supply and one protected output. The communication status refers only to the monitored point.',
    control:'Observation set',choices:['Supply lost','Report lost','Both lost'],start:0,compare:1,
    result:n=>({value:n===0?'Output maintained':n===1?'Report missing':'Two gaps',alert:n!==0,summary:['The incoming supply is absent at the measured point. The protected branch still has voltage.','Both measured points have voltage. The absent report cannot establish a loss of power.','The incoming reading is zero and the report has timed out. The protected output remains live in the example.'][n],evidence:[n===1?'Input · 230 V':'Input · 0 V','Output · 230 V',n===0?'Report current':'Report lost']}),
    explain:'The power path and the reporting path have different dependencies. A single supported output does not reveal the backup source, remaining endurance or condition of any other load.',
    check:'Compare time-matched instrument records with the local backup mode, branch load and communication history. The values here are fictional observations.',
    source:'Rail Baltica · Railway energy, Part 3, Rev. 104, §§3.1 and 3.2.2.1',url:'https://www.railbaltica.org/wp-content/uploads/2026/11/RBDG-MAN-020-0104_DG_RailwayEnergyPart3-NonTractionPowerSupply.pdf#page=10',
    read:'Find the monitored UPS states and the different load classes. Which readings describe stored energy, and which establish availability of the connected service? The requirements apply to this project.'
  },
  {
    id:'access',short:'Passenger access',sites:['station'],topic:'access-assistance',focus:'lift-b',
    title:'A working alternative for the whole journey',
    question:'The platform lift is out of service. Does a confirmed accessible taxi finish the job?',
    setup:'A passenger needs boarding assistance at the replacement station. Its agreed assistance window ends at 17:30. Change the taxi’s arrival time and compare it with the handover.',
    control:'Arrival at the replacement station',min:0,max:90,step:5,start:60,compare:15,unit:'min',
    format:n=>String(17+Math.floor(n/60))+':'+String(n%60).padStart(2,'0'),
    result:n=>({value:Math.abs(n-30)+' min '+(n>30?'late':n<30?'early':'margin'),alert:n>=30,summary:n>30?'The passenger arrives after the agreed window. The transfer remains unresolved.':n===30?'There is no time allowance for getting from the vehicle to the meeting point.':'The arrival is inside the window. Allow for the transfer and confirm the remaining links.',evidence:['Step-free pickup','Transfer '+(n>30?'late':'due'),'Assisted boarding']}),
    explain:'At 18:00 the arrival misses the agreed window by 30 minutes. Moving the arrival earlier fixes only one timing constraint. The vehicle, pickup location, station route, boarding support, destination assistance and exit must work together for this passenger.',
    check:'Compare the passenger’s needs with current provider confirmations for each handover. A “step-free” label alone leaves timing and assistance open.',
    source:'Office of Rail and Road · Accessible Travel Policy guidance, October 2025, A4.6–A4.9 and A6',url:'https://www.orr.gov.uk/sites/default/files/2025-10/october-2025-accessible-travel-policy-guidance.pdf#page=35',
    read:'In A4.6, identify how journey time, staffing and accessibility influence an alternative. Which of those facts must be confirmed again after a delay? This is a British policy example.'
  },
  {
    id:'air',short:'Tunnel ventilation',sites:['ventilation','guideway'],topic:'tvcs-controller',focus:'duty',
    title:'A running fan and a reversed air path',
    question:'The display shows an exhaust request and the motor is running. Which direction is the air moving?',
    setup:'Take a 2 m² measurement section. Positive velocity means exhaust in this example. Change the mean velocity normal to the section. The command stays the same.',
    control:'Signed mean air velocity',min:-3,max:3,step:.5,start:-1,compare:1,unit:'m/s',
    result:n=>({value:2*n+' m³/s',alert:n<=0,summary:n<0?'The measured flow opposes the request.':n===0?'There is no net flow through the section.':'Flow here agrees with the requested direction.',evidence:['Exhaust request','Motor runs',n<0?'← Reverse':n>0?'Exhaust →':'No net flow']}),
    explain:'Multiply section area by signed mean velocity. At −1 m/s the result is −2 m³/s. A command, a rotating motor and a measured air path are separate observations. One section cannot establish conditions throughout a tunnel.',
    check:'Compare calibrated flow readings with time-stamped commands, equipment response and independent observations of direction and opening positions. This example cannot assess smoke clearance or evacuation.',
    source:'NTSB · L’Enfant Plaza accident report RAR-16/01, §3.3.2',url:'https://www.ntsb.gov/investigations/AccidentReports/Reports/RAR1601.pdf#page=48',
    read:'Find the defective remote control card in the investigation. Why could a successful local start miss the failure to reverse remotely? The calculation above is independent of the incident.'
  },
  {
    id:'allocation',short:'Workshop release',sites:['workshop','stores'],topic:'depot-maintenance-release',focus:'release',
    title:'Released work, restricted duty',
    question:'A wheelset inspection is complete. Does the proposed train duty fit the remaining interval?',
    setup:'The illustrative return notice leaves 100 km before a further inspection. Compare duties without an intermediate inspection. These distances are invented for the exercise.',
    control:'Planned duty distance',min:40,max:180,step:5,start:140,compare:80,unit:'km',
    result:n=>({value:Math.abs(n-100)+' km '+(n>100?'over':'left'),alert:n>100,summary:n>100?'The proposed distance exceeds the example interval.':n===100?'The proposed duty uses the entire interval.':'The distance fits this one constraint. Other restrictions still apply.',evidence:['Work record','100 km remain',n+' km duty']}),
    explain:'A 140 km duty exceeds 100 km remaining by 40 km. A completed inspection addresses its stated scope. The maintenance record, return decision and subsequent allocation answer separate questions.',
    check:'Match the component identifier to the inspection record, its scope and calibration evidence. Compare the current restrictions and accumulated distance with the complete planned duty.',
    source:'European Union Agency for Railways · Guidance on ECM certification process, version 10, §4.14.2',url:'https://www.era.europa.eu/sites/default/files/2026-02/guidance%20on%20ecm%20certification%20process%20-%20version%2010.0%20%282025%29.pdf?t=1793526672#page=37',
    read:'Follow the restriction from the maintenance record to the information passed to the operator. What would a planning system need to retain? This is an example of the European framework.'
  },
  {
    id:'water',short:'Depot water',sites:['drainage'],topic:'depot-water-recovery',focus:'treatment',
    title:'Captured water and reused water',
    question:'If the wash system captures 80% of applied water, how much can we say was actually reused?',
    setup:'Of 1,000 L applied, 800 L reach collection. Tank inventories are unchanged for this interval. Divide the collected stream between reuse and a separate outflow. The 200 L collection gap stays fixed.',
    control:'Collected water reused',min:0,max:800,step:25,start:700,compare:400,unit:'L',
    result:n=>({value:n/10+'% reused',alert:false,summary:(800-n)+' L leave the collected stream by the other outlet. The 200 L collection gap still needs investigation.',evidence:['1,000 L applied','800 L captured',n+' L reused']}),
    explain:'With 700 L reused, the capture fraction is 800 ÷ 1,000 and the reuse fraction is 700 ÷ 1,000. The other 100 L are accounted for separately. Carry-off, losses or measurement discrepancies could contribute to the 200 L gap.',
    check:'Compare meter intervals, tank levels and residuals records. Water volume tells us nothing about treatment quality. Independent sample results and applicable acceptance conditions are essential.',
    source:'Metrolinx · Rail Maintenance & Storage Facilities Standard, §5.10.41',url:'https://assets.metrolinx.com/image/upload/v1738255786/Documents/Engineering/Rail_maintenance_and_storage_facilities_standard.pdf#page=74',
    read:'Compare the final rinse with streams that require further treatment. Which concerns are about water quality, and which are about the disposal of retained material?'
  }
];
export const caseFor=site=>CASES.find(c=>c.sites.includes(site));
