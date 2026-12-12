// Supplement the original catalogue references with public equipment and project examples.
export const NEW_SOURCES = [
  {
    id:'P-NS03-AUX',
    title:'Limited Express Trainsets · CP NS-03, volume II, section 14.7',
    publisher:'Department of Transportation, Philippines',
    url:'https://ps-philgeps.gov.ph/home/images/BAC/ForeignAssitedProjects/2021/PH-P270/CP%20NS-03/Volume%20II%20of%20III%20Part%202%20-%20Employer%27s%20Requirements.pdf#page=237',
    description:'The emergency load list includes lighting, train control, radio and other selected services after loss of auxiliary power. Clause 14.7.6 specifies float charging from the auxiliary DC output.',
    scope:'February 2021 procurement requirements for a particular train design. The one-hour duty and load list apply to that specification. Actual train performance requires separate evidence.'
  },
  {
    id:'P-RAIL-POWER',
    title:'Batteries rail.power · Operating and installation manual',
    publisher:'HOPPECKE',
    url:'https://www.hoppecke.com/fileadmin/Redakteur/Hoppecke-Main/Products-Import/Batteries_Rail_Power_Manual_en02.pdf#page=16',
    description:'Section 5.1 describes how a rail vehicle battery can support its low-voltage electrical system and supply energy during an emergency.',
    scope:'Manufacturer example for a valve-regulated lead-acid battery family. It illustrates possible functions. The train model leaves battery chemistry and charging settings unspecified.'
  },
  {
    id:'F-NSW-UPS',
    title:'TS 04955.8:1.0 · Low Voltage Electrical Installations',
    publisher:'Transport for NSW',
    url:'https://standards.transport.nsw.gov.au/_entity/annotation/52924b42-19ce-ef11-a72f-00224898bd95#page=65',
    description:'Section 11.4 lists metro station systems with UPS support, including help points, public address and building management. Section 13.6, table 5 on page 81, distinguishes backup duties for communications, signalling and critical operations control centre loads.',
    scope:'January 2025 NSW metro requirements. The specified durations apply to the listed loads in this setting. The protected circuits and backup times of other railways can differ.'
  },
  {
    id:'F-LUCKNOW-UPS',
    title:'Lucknow Metro Phase I B · Updated detailed project report, chapter 12',
    publisher:'Delhi Metro Rail Corporation for Uttar Pradesh Metro Rail Corporation',
    url:'https://portal.upmetrorail.com/documents/365/Lucknow_E-W_DPR_Sep-2022.pdf#page=287',
    description:'The power supply room discussion identifies UPS provision for station and operations control centre equipment. Examples include signalling, telecommunications and automatic fare collection.',
    scope:'September 2022 project report for the East–West corridor. This is a planning example. It does not establish the installed circuit layout, cabinet internals or availability of an entire application.'
  }
];

export const EXTRA_CITATIONS = {
  'vehicle-battery':['P-NS03-AUX','P-RAIL-POWER'],
  'station-ups':['F-NSW-UPS','F-LUCKNOW-UPS'],
  'occ-uninterruptible-power':['F-NSW-UPS','F-LUCKNOW-UPS']
};
