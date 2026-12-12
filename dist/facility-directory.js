// Shared destinations used by Explore, global search and the facility studies.
export const DIRECTORY=[
  ['Control & information',[
    ['control','Control centre','M2 4h20v10H2zM12 14v5M7 20h10M5 9h4l2-2 3 4 2-2h3'],
    ['backup','Backup control','M4 3h16v11H4zM2 19h11M15 18h6m-3-3 3 3-3 3M8 7h8M8 10h4'],
    ['telecom','Telecom room','M4 3h16v18H4zM4 9h16M4 15h16M7 6h1m2 0h6M7 12h1m2 0h6M7 18h1m2 0h6']
  ]],
  ['Stations & route',[
    ['station','Passenger station','M2 8l10-5 10 5M4 10h16M5 10v10m14-10v10M2 21h20M9 20v-6h6v6'],
    ['plant','Station plant','M12 9a3 3 0 1 0 .01 0M12 9C9 2 19 1 18 7l-4 3M15 12c7-2 8 8 2 7l-4-5M11 15c2 7-8 8-7 2l5-4M9 11C2 13 1 3 7 4l4 5'],
    ['guideway','Guideway & tunnel','M3 20V11a9 9 0 0 1 18 0v9M6 21l4-11M18 21l-4-11M8 15h8M6 19h12'],
    ['ventilation','Tunnel ventilation','M2 7h13c4 0 4-5 1-5M2 12h18c3 0 3-5 0-5M3 17h12c4 0 4 5 0 5'],
    ['power','Traction substation','M13 2L4 14h7l-1 8L20 9h-8z']
  ]],
  ['Depot & works',[
    ['workshop','Workshop','M2 21V9l6-5v6l7-6v6l7-6v17zM6 21v-7h12v7M6 17h12'],
    ['stores','Stores & logistics','M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M8 4l9 5'],
    ['drainage','Depot utilities','M12 2C8 8 5 11 5 15a7 7 0 0 0 14 0C19 11 16 8 12 2zM9 15c0 2 1 3 3 3']
  ]]
];
export const PLACES=DIRECTORY.flatMap(([,list])=>list);
export const FACILITY_FOR={
  'control':['operations-centre','occ-workplace','occ-equipment','occ-incident','control'],
  'backup':['dependencies','change-evidence'],
  'station':['station','platform-interface','station-lift-reference','edge-screen-study','accessible-journey','fire-systems'],
  'plant':['station-plant','air-handler-section','ventilation-unit','station-networks'],
  'guideway':['guideway','elevated-guideway','infrastructure-care','infrastructure-assets','track-support','rail-fastening','turnout','crossing'],
  'ventilation':['tunnel-ventilation','jm-axial-fan','ek-eu-damper'],
  'telecom':['communications','communications-network','communications-scada','communications-telephony','communications-passenger','communications-security'],
  'power':['substation','substation-building','power-transformer','power-rectifier','power-switchgear','rectifier-cabinet','cast-coil-transformer','electrification','system'],
  'workshop':['depot-overview','depot-yard','depot-condition','depot-maintenance','depot-components','depot-workshop','depot-testing','depot-protection','depot-train-fit'],
  'stores':['depot-support'],
  'drainage':['depot-utilities','depot-wash']
};
export function facilityForView(view){return Object.keys(FACILITY_FOR).find(id=>FACILITY_FOR[id].includes(view));}
export const NEXT={
  control:['backup','telecom','power'],backup:['control','telecom'],telecom:['control','station','backup'],
  station:['plant','guideway','control'],plant:['station','power','ventilation'],guideway:['station','ventilation','power'],
  ventilation:['guideway','plant','control'],power:['control','plant','guideway'],
  workshop:['stores','drainage','control'],stores:['workshop','drainage'],drainage:['workshop','stores','plant']
};
