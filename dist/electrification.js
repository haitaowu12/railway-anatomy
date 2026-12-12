// Collection, electrical supply and return are distinct design choices. These
// four coherent teaching arrangements are not a catalogue of installed fleets.
export const DEFAULT_ELECTRIFICATION = 'fourth-rail-dc';
export const ELECTRIFICATION_CHOICES = Object.freeze([
  {id:'fourth-rail-dc',label:'Fourth rail · DC',collection:'Two conductor rails + two shoes',supply:'DC',returnPath:'Separate return conductor',description:'Wayside rectification feeds a supply conductor; a second conductor and shoe complete the normal traction circuit.',resistorLocation:'wayside',example:'London Underground’s composite layout places the return between the running rails. The model stacks both conductors at one side.',sources:['EL08','EL02','P01']},
  {id:'third-rail-dc',label:'Third rail · DC',collection:'Conductor rail + shoe',supply:'DC',returnPath:'Wheels + running rails',description:'A conductor rail supplies the vehicle. Wheelset return connections and bonded running rails complete the normal traction circuit.',resistorLocation:'wayside',example:'Network Rail’s 750 V DC third rail uses a top-contact shoe. The model illustrates side contact.',sources:['EL01','EL02','P01']},
  {id:'overhead-dc',label:'Overhead · DC',collection:'Contact wire + pantograph',supply:'DC',returnPath:'Wheels + running rails',description:'Wayside rectification supplies an overhead contact wire. A pantograph feeds the onboard DC path; running rails provide the return.',resistorLocation:'wayside',example:'Ontario’s Metrolinx light rail manual specifies 750 V DC overhead, the same nominal voltage as Network Rail’s top-contact third rail.',sources:['EL09','EL01','EL03','P01','P04']},
  {id:'overhead-ac',label:'Overhead · AC',collection:'Contact wire + pantograph',supply:'AC',returnPath:'Primary return via wheels + running rails',description:'An AC feeder supplies the contact wire. A conventional onboard transformer and line converter feed the DC link; the primary circuit returns through the running rails.',resistorLocation:'onboard',example:'Network Rail describes a 25 kV AC overhead system. Compare overhead DC to see the same collector feed a different onboard circuit.',sources:['EL05','E01','E02','EL03']},
]);
export const ELECTRIFICATION_VIEWS = Object.freeze(['system','substation','guideway','vehicle','bogie','electrification']);
export function normalizeElectrification(value){
  const candidate = value === 'dc' ? DEFAULT_ELECTRIFICATION : value === 'ac' ? 'overhead-ac' : value;
  return ELECTRIFICATION_CHOICES.some(choice=>choice.id===candidate) ? candidate : DEFAULT_ELECTRIFICATION;
}
export function electrificationProfile(value){return ELECTRIFICATION_CHOICES.find(choice=>choice.id===normalizeElectrification(value));}
export function electrificationForComponent(value,id){
  const current=normalizeElectrification(value);
  if(['negative-rail','collector-return-shoe'].includes(id))return 'fourth-rail-dc';
  if(['collector','collector-positive-shoe','positive-rail'].includes(id)&&current.startsWith('overhead'))return 'third-rail-dc';
  if(['pantograph','pantograph-base','pantograph-arms','pantograph-head','overhead-contact-wire','overhead-support'].includes(id)&&!current.startsWith('overhead'))return 'overhead-dc';
  if(['onboard-transformer','study-onboard-transformer','line-converter','line-converter-module','onboard-braking-resistor','ac-feeder-switchgear'].includes(id))return 'overhead-ac';
  if(['running-rail-return','wheel-return'].includes(id)&&current==='fourth-rail-dc')return 'third-rail-dc';
  if(['rectifier','rectifier-diode-stack','rectifier-cooling','rectifier-busbar','wayside-resistor','dc-switchgear','breaker','breaker-arc-chute'].includes(id)&&current==='overhead-ac')return 'fourth-rail-dc';
  return current;
}
export function electrificationNote(state){
  if(!ELECTRIFICATION_VIEWS.includes(state.view)||state.view.startsWith('power-'))return '';
  const profile=electrificationProfile(state.electrification),ac=profile.supply==='AC';
  return `${profile.label} · ${profile.example} ${ac?'The primary and secondary circuits are electrically separate.':'The illustrated diode rectifier cannot export braking energy to the utility.'}`;
}
export function electrificationFlow(state,base){
  if(!['system','substation','guideway','vehicle','bogie','electrification'].includes(state.view))return base;
  if(['control','communications'].includes(state.domain)||['door-open','wheel-slip','radio-loss'].includes(state.scenario))return base;
  const p=electrificationProfile(state.electrification),ac=p.supply==='AC',rotary=state.technology?.propulsion==='rotary';
  const drive=rotary?'Motor inverter → rotary motor → axle':'Motor inverter → LIM primary / reaction rail';
  if(state.mode==='isolated')return {title:'Supply interruption is a separate condition',description:'Opening the illustrated feeder breaker hides the circuit traces. The collector and return hardware stay in place. A breaker indication alone cannot establish electrical isolation.',nodes:['Feeder interruption','Collection equipment remains present','No traction-current trace'],sources:p.sources};
  if(state.mode==='regeneration'){
    const resistor=(state.sink||state.receptivity)==='resistor';
    const origin=rotary?'Wheelset drives motor':'LIM braking force';
    // These arrows describe transferred energy. A rail return conductor
    // closes a circuit and is never shown downstream of the heat sink.
    if(resistor&&ac)return {
      title:'Braking energy stays on the train',
      description:'The motor converter feeds the DC link. In this example the network cannot accept the surplus. A braking chopper connects the onboard resistor, which converts that energy into heat. The resistor circuit closes at the DC link.',
      nodes:[origin,'Motor converter','DC link','Braking chopper','Onboard resistor → heat'],
      sources:[...p.sources,'P12']
    };
    const delivery=ac?['Line converter','Transformer','AC contact system']:['DC traction network'];
    return {
      title:resistor?'A wayside resistor absorbs surplus energy':'Another train uses braking energy',
      description:resistor?'The train returns energy to the DC network. In this arrangement a wayside resistor turns the surplus into heat. The diode bridge blocks reverse power flow into the utility.':
        `The ${rotary?'rotary drive':'LIM drive'} feeds energy back through the motor converter. ${ac?'The line converter and transformer transfer that energy to the AC supply.':'The DC network links the two trains.'} A compatible train drawing power at the same time can absorb it. The model assumes no utility export.`,
      nodes:[origin,'Motor converter','DC link',...delivery,resistor?'Wayside resistor → heat':'Receiving train'],
      sources:[...p.sources,'P12',...(ac?[]:['EL07'])]
    };
  }
  if(state.mode==='coasting')return {title:'Supporting loads can remain supplied',description:`The collection equipment and return path remain connected to the supply circuit while propulsion demand is absent. Auxiliary conversion supplies supporting loads. The coloured lines identify circuit connections.`,nodes:[p.label,'Onboard supply / auxiliary converter','Supporting loads','No propulsion cue'],sources:p.sources};
  return {title:'Follow supply, conversion and return',parallel:true,description:`${p.description} ${rotary?'The motor inverter feeds a rotary motor and axle drive.':'The inverter feeds the linear induction motor (LIM) primary. The reaction rail carries induced currents and develops thrust.'} Amber marks supply. Cyan closes the supply circuit, separate from the motor phases.${ac?' Copper traces the separate transformer secondary. These paths show connections, without implying a fixed AC current direction.':''}`,nodes:[ac?'AC feeder transformer + switchgear':'Wayside transformer + diode rectifier',p.collection,ac?'Onboard transformer → line converter → DC link':'Onboard DC link',drive,p.returnPath],sources:p.sources};
}
