// Independent support for the train–wayside path and control-room presentation.
// The project case establishes how one railway allocated its interfaces.
// Product pages illustrate available components and presentation functions.
export const NEW_SOURCES = [
  {
    id:'CM13',
    title:'An Assessment of the Business Case for Communications-Based Train Control, FTA Report No. 0045',
    publisher:'Federal Transit Administration, U.S. Department of Transportation',
    url:'https://www.transit.dot.gov/sites/fta.dot.gov/files/docs/FTA_REPORT_No._0045.pdf#page=56',
    description:'Section 4 describes the New York City Transit Canarsie Line pilot. Compare its wayside communications network and RF data network on PDF pages 56–60. Train position reports and movement authorities travel in opposite directions.',
    scope:'A September 2013 case study of radio, fibre, Ethernet, network management and exchanges with wayside control. The report describes the pilot arrangement. Current equipment and other railways may differ.'
  },
  {
    id:'CM14',
    title:'CBTC Communication Solutions for Rail',
    publisher:'Westermo',
    url:'https://www.westermo.com/industries/rail/applications/cbtc',
    description:'Compare train-to-ground communication with the trackside backbone. The listed access points have antenna and network connections. The managed switches illustrate copper Ethernet, pluggable optical modules and layer 2 or layer 3 variants.',
    scope:'Supplier examples for recognising interfaces and equipment functions. The listed products are alternatives, with no particular installation or network performance assumed.'
  },
  {
    id:'OC18',
    title:'Energy Trading and Dispatch with Aetria',
    publisher:'VITEC',
    url:'https://www.vitec.com/news/article/energy-trading-and-dispatch-with-aetria',
    description:'Follow the source computers through capture and distribution to video wall controllers and operator workstations. The example also distinguishes remote keyboard, video and mouse access from presentation on a shared wall.',
    scope:'A January 2026 supplier illustration for a utility control room. It supports the display and workstation functions only. Railway application data, field controls and operator authority are outside its scope.'
  }
];

// Only add a citation where the document addresses the specific function.
export const EXTRA_CITATIONS = {
  'wayside-radio':['CM13','CM14'],
  'train-radio':['CM13'],
  'radio-antenna':['CM14'],
  'zone-controller':['CM13'],
  'fiber-backbone':['CM13','CM14'],
  'network-switch':['CM14'],
  'network-telecommunications':['CM13'],
  'optical-transceiver':['CM14'],
  'communications-router':['CM13','CM14'],
  'network-management':['CM13'],
  'occ-display-controller':['OC18'],
  'occ-client-computer':['OC18'],
  'occ-kvm-interface':['OC18'],
  'occ-task-display':['OC18'],
  'occ-shared-display':['OC18']
};
