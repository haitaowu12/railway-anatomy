// Public-source context for an original, fictional railway composition.
// No operator layout is reproduced.
export const NETWORK_SOURCES = [{
  id:'NET-TAIL',title:'Tail tracks beyond the terminal at Sheppard and McCowan',publisher:'Metrolinx',
  url:'https://www.metrolinx.com/en/projects-and-programs/scarborough-subway-extension/an-update-on-the-latest-work-happening-at-sheppard-and-mccowan',
  description:'The project explains why a railway may extend tracks beyond its last station to turn trains and manage disruption.',
  scope:'Example of a terminal function. The fictional single reversing road and train length are independent of the project.'
},{
  id: 'NET01',
  title: 'Transit Asset Management Systems Handbook',
  publisher: 'Federal Transit Administration',
  url: 'https://www.transit.dot.gov/regulations-and-programs/asset-management/transit-asset-management-systems-handbook',
  description: 'A U.S. transit agency handbook on identifying and managing systems and their assets throughout the lifecycle.',
  scope: 'U.S. transit asset-management guidance. The overview uses an example railway to connect these system roles.'
},{
  id:'NET02', title:'Inside SkyTrain’s OMC overhaul', publisher:'TransLink',
  url:'https://buzzer.translink.ca/2026/05/laying-tracks-for-tomorrow-inside-skytrains-omc-overhaul/',
  description:'TransLink describes the control, storage and maintenance roles at Edmonds and how longer trains changed its facilities.',
  scope:'The Edmonds example explains a fleet upgrade. The model uses a fictional layout and compressed distances.'
},{
  id:'NET04', title:'Edmonds station: platforms and covered overpass', publisher:'The SubwayNut',
  url:'https://www.subwaynut.com/canada/vancouver/expo_line/edmonds/index.php',
  description:'Original photographs show the opposite outside platforms and a covered footbridge above the running tracks.',
  scope:'Appearance reference only. The model uses invented spacing and does not reproduce Edmonds station.'
},{
  id:'NET05', title:'Edmonds maintenance yard viewed from outside, October 2022', publisher:'Northwest / Wikimedia Commons',
  url:'https://commons.wikimedia.org/wiki/File:SkyTrain_Edmonds_Operations_and_Maintenance_Centre.jpg',
  description:'The photograph shows coupled vehicles stabled beside a broad workshop and raised floodlights.',
  scope:'Exterior visual reference; the yard arrangement, numbering and operating practices are not reproduced.'
}];

export const NETWORK_CONCEPTS = [
  {
    id: 'network-overview', label: 'The connected railway',
    summary: 'Places, vehicles and systems come together to provide a railway service.',
    details: [
      'Start with a place or asset, then open its systems and equipment. Stations, the running line, the depot and the control centre have different jobs; power and information connect across those places.',
      'The three overlays separate vehicle movement, traction energy and operational information. They are different relationships on the same fictional railway, not three different railway designs.'
    ],
    sources: ['K01', 'P01', 'O01', 'O04', 'NET01', 'NET02'],
    caveat: 'The overview uses a made-up route with compressed distances and simplified buildings and track connections.',
    related: ['network-route', 'network-station', 'network-depot', 'network-control-centre', 'network-substation', 'network-telecommunications']
  },
  {
    id: 'network-route', label: 'Running line & track connections',
    summary: 'The route connects passenger stops and the tracks that support and guide each vehicle.',
    details: [
      'Rails, their supports and fastening systems form the physical route. Switches and crossings connect tracks where a vehicle needs another path.',
      'Open the trackwork views to inspect track supports, a turnout, its point drive and the wheel–rail interface. Signalling and operating rules determine when a train may use a connected route.'
    ],
    sources: ['K01', 'K12', 'S10'],
    caveat: 'The route is compressed so its main places fit in one view.',
    related: ['guideway-span', 'network-turnback', 'running-rail', 'track-turnout', 'track-ballasted', 'network-train']
  },
  {
    id: 'network-station', label: 'Passenger stations',
    summary: 'The passenger interface brings the train, platform and station services together.',
    details: [
      'Platform access and passenger information meet the train at the station. Communications and supervision connect the station with wider railway operations.',
      'Open the station to inspect its passenger systems, platform protection, mechanical and electrical plant, fire systems and control interfaces.'
    ],
    sources: ['F03', 'N09', 'NET04'],
    caveat: 'Three stops show where passengers join and leave the railway.',
    related: ['platform-screen-door', 'station-pis', 'station-pa', 'station-scada', 'network-telecommunications']
  },
  {
    id: 'network-turnback', label: 'Turnback & junction',
    summary: 'Track connections provide a physical path for a service to change direction or route.',
    details: [
      'Beyond the final platforms the two tracks converge on one reversing road. A whole train can stand beyond the junction. A train can then return on the other track if a route is available and authorised. The animated trip ends at the platform.',
      'Inspect the turnout to see switch rails, crossings and a point mechanism. Then follow its interface to detection and interlocking.'
    ],
    sources: ['K12', 'S10', 'S11', 'NET-TAIL'],
    caveat: 'The track drawing shows the physical connection. Open the interlocking study to follow the separate route-proving logic.',
    related: ['track-turnout', 'track-point-machine', 'track-point-detection', 'interlocking', 'network-route']
  },
  {
    id: 'network-train', label: 'The train',
    summary: 'A moving vehicle interfaces with track, traction power, train control and passengers.',
    details: [
      'The overview uses simplified passenger cars that dwell and move between stations on separate tracks. Open the vehicle view to explore how bogies, propulsion and brakes fit into a generic vehicle.',
      'Propulsion and train-control communication remain independent technology choices. Their detailed equipment is visible at the vehicle and subsystem levels.'
    ],
    sources: ['P04', 'P10', 'T04'],
    caveat: 'The overview uses compressed generic consists. No named fleet is represented.',
    related: ['carbody', 'bogie', 'traction-inverter', 'train-control', 'network-station']
  },
  {
    id: 'network-depot', label: 'Depot & yard',
    summary: 'The service railway connects to a place for vehicle care, work and storage.',
    details: [
      'The branch leads through a yard throat to different facility tracks. The depot contains a maintenance hall, wash equipment and stabling roads.',
      'At Edmonds in Burnaby, TransLink extended its cleaning and inspection facility by about 28 metres to fit a longer train. A change in train length can affect workshops as well as passenger platforms.',
      'Open the depot to follow the distinctions between arrival, required work, vehicle condition and release to service.'
    ],
    sources: ['O04', 'O13', 'NET02', 'NET05', 'N-YARD-PHOTO', 'N-HALL-PAIR'],
    caveat: 'The example depot separates its track connections, work areas and vehicle-release decisions.',
    related: ['network-maintenance', 'network-stabling', 'depot-throat', 'depot-controller', 'depot-personnel-protection']
  },
  {
    id: 'network-maintenance', label: 'Maintenance & servicing',
    summary: 'Workshop and servicing equipment give access to the vehicle interfaces that need attention.',
    details: [
      'The hall represents inspection and component work; the smaller wash structure represents exterior cleaning. A public service-centre example combines these with wheel machining and roof access.',
      'Open the maintenance views for the individual mechanisms and their distinct access and protection interfaces.'
    ],
    sources: ['O04', 'O06', 'O11', 'N-HALL-PAIR'],
    caveat: 'The equipment views explain access and support mechanisms. Work protection is covered separately in the maintenance process.',
    related: ['depot-inspection-pit', 'depot-roof-access', 'depot-lifting-jacks', 'depot-wheel-lathe', 'depot-wash-plant']
  },
  {
    id: 'network-stabling', label: 'Stabling roads',
    summary: 'Dedicated tracks hold vehicles between service or workshop duties.',
    details: [
      'Stabling is one facility function alongside inspection, cleaning and repair. A vehicle can occupy a storage road while its work or allocation remains unresolved.',
      'Open the depot view to locate storage roads and their connection to the yard throat.'
    ],
    sources: ['O13'],
    caveat: 'The drawn vehicles mark the storage function; road lengths and fleet capacity are outside this overview.',
    related: ['depot-stabling', 'depot-throat', 'depot-controller', 'network-train']
  },
  {
    id: 'network-control-centre', label: 'Operations control centre',
    summary: 'Operators supervise the service using information from across the railway.',
    details: [
      'Traffic supervision brings train position, timetable and route requests together. Power, station and communications functions remain distinct even when operators can see them in a shared room.',
      'The diagram separates the control centre and depot to show their different roles. At Edmonds, SkyTrain Control shares a site with vehicle maintenance and storage.',
      'Open the control centre to inspect workstations, communications and event records. Supervision and safety-related movement protection have different responsibilities.'
    ],
    sources: ['O01', 'O02', 'NET02'],
    caveat: 'The room groups the main supervision roles. Each application has its own information and control permissions.',
    related: ['operations-centre', 'operations-traffic-supervision', 'operations-power-control', 'operations-radio-dispatch', 'network-telecommunications']
  },
  {
    id: 'network-substation', label: 'Traction power substation',
    summary: 'Conversion, distribution and protection connect an electrical supply to the trains.',
    details: [
      'This railway overview uses a fixed DC traction example. A transformer and rectifier convert incoming AC, and DC switchgear distributes and protects the traction supply. The detailed energy study offers other supply arrangements.',
      'Choose the power overlay to distinguish outgoing and return relationships, then open the substation for the equipment and circuit.'
    ],
    sources: ['P01'],
    caveat: 'Outgoing and return paths are drawn apart to make the DC circuit readable.',
    related: ['transformer', 'rectifier', 'dc-switchgear', 'positive-rail', 'negative-rail', 'network-train']
  },
  {
    id: 'network-telecommunications', label: 'Railway information backbone',
    summary: 'Information paths link locations while the systems using them retain their different functions.',
    details: [
      'The information overlay links station equipment, the depot, the traction substation and the control centre. It represents logical connections rather than one cable carrying every service.',
      'Open Interfaces to distinguish passenger information, video, plant supervision and other communications interfaces. Their integration does not make them interchangeable with train protection.'
    ],
    sources: ['O02', 'F20', 'T05'],
    caveat: 'The links show which places exchange information. The communications studies explain the equipment and individual services.',
    related: ['network-switch', 'fiber-backbone', 'station-scada', 'train-radio', 'network-control-centre']
  }
];

export const NETWORK_VIEWS = {
  railway: {
    label: 'Railway overview', title: 'A connected railway', component: 'network-overview', level: 'Railway',
    note: 'Explore an example railway at three scales: the route, its places and their equipment. Select a place to inspect it. Track geometry and paths are simplified.',
    variants: [
      {
        id: 'movement', label: 'Train movements', title: 'Passenger service and fleet care share a railway',
        description: 'Follow the blue and red trains in opposite directions on separate tracks. Both stop at the middle station. The blue lines also show how the turnback and depot connect to the running line. The signalling studies explain permission to move.',
        nodes: ['Passenger stops', 'Running line / turnback', 'Depot branch', 'Care / stabling'],
        sources: ['K01', 'K12', 'O13']
      },
      {
        id: 'power', label: 'Traction power', title: 'The energy circuit crosses location boundaries',
        description: 'Trace the amber DC supply from the substation to two trains connected in parallel. Follow the cyan return to complete the circuit. The highlight order helps you read the diagram. Cable positions and electrical timing are schematic. Other supply options appear in the energy study.',
        nodes: ['AC supply', 'Conversion / protection', 'Traction circuit', 'Vehicle equipment'],
        sources: ['P01', 'P04'], component: 'network-substation'
      },
      {
        id: 'information', label: 'Information links', title: 'Connected equipment keeps its own responsibilities',
        description: 'Follow the violet links from the control centre to station, power and depot equipment. Highlighting a link identifies which places communicate. It does not specify the direction of a command or grant permission to move a train.',
        nodes: ['Local equipment', 'Information transport', 'Supervision', 'Commands / status'],
        sources: ['O01', 'O02', 'NET02'], component: 'network-telecommunications'
      }
    ]
  }
};

export const NETWORK_PRIMARY = Object.fromEntries(NETWORK_CONCEPTS.map(({id}) => [id, ['railway', id === 'network-substation' ? 'power' : id === 'network-telecommunications' || id === 'network-control-centre' ? 'information' : 'movement']]));

export const NETWORK_DOMAIN = {
  id: 'network', number: '00', label: 'Whole railway', short: 'Railway',
  description: 'Places, systems and interfaces', view: 'railway', component: 'network-overview',
  views: ['railway'], parts: NETWORK_CONCEPTS.map(({id}) => id)
};

export const NETWORK_DESTINATIONS = {
  'network-route': {domain: 'track', view: 'elevated-guideway', component: 'guideway-span', variant: 'span'},
  'network-station': {domain: 'station', view: 'station', component: 'station-pa'},
  'network-turnback': {domain: 'track', view: 'turnout', component: 'track-turnout'},
  'network-train': {domain: 'vehicle', view: 'vehicle', component: 'carbody'},
  'network-depot': {domain: 'depot', view: 'depot-overview', component: 'depot-layout', variant: 'layout'},
  'network-maintenance': {domain: 'depot', view: 'depot-maintenance', component: 'depot-inspection-pit', variant: 'inspection'},
  'network-stabling': {domain: 'depot', view: 'depot-overview', component: 'depot-stabling', variant: 'night'},
  'network-control-centre': {domain: 'operations', view: 'operations-centre', component: 'operations-centre', variant: 'room'},
  'network-substation': {domain: 'power', view: 'substation-building', component: 'substation-envelope'},
  'network-telecommunications': {domain: 'station', view: 'station-networks', component: 'network-switch'}
};

// Overview cards use the same destinations as the 3D landmarks.
export const NETWORK_EXPLORER_LABELS={
  'network-station':['Station','Platform, passenger information and building systems'],
  'network-train':['Train','Carbody, bogies, propulsion and vehicle systems'],
  'network-route':['Guideway','Elevated spans, the deck and track supports'],
  'network-turnback':['Turnout','Switch rails, crossing and wheel path'],
  'network-substation':['Traction substation','Transformers, rectifiers and traction supply'],
  'network-control-centre':['Control centre','Operator positions, displays and equipment'],
  'network-telecommunications':['Communications','Station network and control interfaces'],
  'network-depot':['Depot','Yard layout, movements and facilities'],
  'network-maintenance':['Workshop','Inspection bays, pit and maintenance workflow'],
  'network-stabling':['Stabling','Where trains are parked between services']
};
