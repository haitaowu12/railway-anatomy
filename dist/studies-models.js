import { buildEKEUDamper } from './ek-eu-damper.js';
import { buildStationLiftReference } from './station-lift-reference.js';
import { buildTractionTransformerReference } from './traction-transformer-reference.js';
import { buildTrailerBogie } from './trailer-bogie.js';
import { buildElectrificationView } from './electrification-models.js';
// Original geometry: qualitative mechanisms, fictional records and interfaces.
export const STUDY_CAMERAS = {
  'ek-eu-damper':{camera:[6.4,4.1,8.6],target:[.32,1.4,0],distance:11,groundY:-.25},
  'station-lift-reference':{camera:[3.0,2.0,7.5],target:[-1.0,1.25,.9],distance:7.2,groundY:-.25},
  'cast-coil-transformer':{camera:[7.9,6.1,10.6],target:[0,1.55,0],distance:13.6,groundY:-.20},
  'trailer-bogie':{camera:[8.8,6.7,10.2],target:[0,1.4,0],distance:18},
  electrification:{camera:[24,20,29],target:[0,1.7,0],distance:44},
  adhesion:{camera:[6.4,7.5,13.2],target:[0,1,0],distance:19},
  'infrastructure-care':{camera:[20,17,23],target:[0,.5,0],distance:37,groundY:-1.8},
  'infrastructure-assets':{camera:[16,11,20],target:[0,-.35,.3],distance:31,groundY:-1.8},
  dependencies:{camera:[21,21,27],target:[0,1,0],distance:43},
  'accessible-journey':{camera:[20,20,26],target:[0,2,0],distance:43},
  'change-evidence':{camera:[18,19,25],target:[0,1,0],distance:39},
};

// Equal centre travel makes the difference between distance and axle rotation
// observable. Integrate each smooth speed change so seeking, stepping and replay
// agree. The profiles illustrate kinematics, not a WSP algorithm or stopping test.
export function adhesionPose(variant,fraction){
  const t=Math.min(1,Math.max(0,Number(fraction)||0));
  const progress=(a,b)=>Math.min(1,Math.max(0,(t-a)/(b-a)));
  const step=(a,b)=>{const u=progress(a,b);return u*u*(3-2*u);};
  const integral=(a,b)=>{
    const u=progress(a,b);
    return (b-a)*u*u*u*(1-.5*u)+Math.max(0,t-b);
  };
  const protection=variant==='protection',spin=variant==='spin';
  const braking=protection||variant==='slide'||variant==='sanding';
  const slip=braking ? .92*integral(0,.14):0;
  const recovery=protection ? .90*integral(.16,.60):0;
  const turn=3.2/.75*(t-slip+recovery+(spin?1.4*integral(.08,.28):0));
  // Full release and a smaller reapplication are one possible response.
  // Effort drops before withdrawal and returns only after gap take-up.
  const demand=protection?1-step(.06,.12)+.55*step(.62,.80):braking?1:spin ? .82 : .25;
  const gap=braking?(protection ? .13*(step(.12,.22)-step(.52,.62)):0):.13;
  return {x:-1.6+t*3.2,turn,demand,gap,braking};
}

export function buildStudyView(id,api){
  if(!STUDY_CAMERAS[id])return null;
  if(id==='ek-eu-damper')return buildEKEUDamper(api);
  if(id==='station-lift-reference')return buildStationLiftReference(api);
  if(id==='cast-coil-transformer')return buildTractionTransformerReference(api);
  if(id==='trailer-bogie')return buildTrailerBogie(api);
  if(id==='electrification')return buildElectrificationView(api);
  const {THREE,M,mat,startModel,group,part,mesh,box,cylinder,tube,shell,explode,registerAnimator}=api;
  const root=startModel(id),updates=[];
  const P={amber:mat(0xe3b65c),cyan:mat(0x78c9d6),green:mat(0x77bda6),violet:mat(0xb7a7df),red:mat(0xd58d78),paper:mat(0xd8dfd5),earth:mat(0x70654d),ballast:mat(0x69746d),dark:mat(0x263f4a),blue:mat(0x507785),copper:mat(0xbd8759)};
  const phase=s=>!s.playing&&s.phase===5?1:((s.phase||0)%5)/5;
  function deck(w,d,at=[0,-.2,0]){return box(root,[w,.2,d],M.deck,at);}
  function link(parent,name,points,material,r=.045){const g=group(parent,name);tube(g,points,r,material,{straight:true});return g;}
  function crossed(parent,name,at,size=1){const g=group(parent,name,at);for(const sign of [-1,1])box(g,[size,.09,.1],P.red,[0,0,0],[0,0,sign*Math.PI/4]);return g;}
  function card(parent,name,at,w=1.8,h=1.2){const g=group(parent,name,at);box(g,[w,.12,h],P.paper);return g;}
  function mark(parent,at,color=P.green){return box(parent,[.22,.12,.22],color,at);}
  function letter(parent,char,at,size=.5){
    const strokes={A:[[[0,1],[.5,0],[1,1]],[[.2,.6],[.8,.6]]],B:[[[0,1],[0,0],[.7,0],[1,.25],[.7,.5],[0,.5]],[[.7,.5],[1,.75],[.7,1],[0,1]]],R:[[[0,1],[0,0],[.7,0],[1,.25],[.7,.5],[0,.5]],[[.5,.5],[1,1]]],M:[[[0,1],[0,0],[.5,.6],[1,0],[1,1]]],S:[[[1,0],[0,0],[0,.5],[1,.5],[1,1],[0,1]]]};
    const g=group(parent,`record-letter-${char}`,at);
    for(const stroke of strokes[char]||[])link(g,'letter-stroke',stroke.map(([x,z])=>[(x-.5)*size,0,(z-.5)*size]),M.dark,.025);
    return g;
  }
  function cabinet(parent,name,at,w=1.1,h=1.8){const g=group(parent,name,at);box(g,[w,h,.75],P.blue,[0,h/2,0]);for(let y=.45;y<h;y+=.36)box(g,[w*.72,.06,.04],M.dark,[0,y,.4]);return g;}
  function rail(parent,x,z,length=12,y=.4){box(parent,[length,.18,.12],M.steel,[x,y,z]);}
  function axle(parent,name,at,r=.75){
    const g=group(parent,name,at);
    cylinder(g,.10,3.06,M.steel,[0,0,0],[Math.PI/2,0,0],32);
    // Rail centre to gauge face is .06. Inboard flange projects beyond
    // the tread radius and leaves a visible gap at the gauge face.
    const shape=[[.10,-.13],[.20,-.13],[.24,-.035],[r-.12,-.035],[r-.08,-.095],
      [r+.045,-.095],[r+.045,-.082],[r,-.071],[r,.10],[r-.08,.10],
      [r-.12,.035],[.24,.035],[.20,.13],[.10,.13],[.10,-.13]];
    // Paint the side of the wheel itself. A separate decal could disappear
    // behind the complete annular face in the illustrated renderer.
    const profile=new THREE.LatheGeometry(shape.map(([a,b])=>new THREE.Vector2(a,b)),48);
    const stride=6*(shape.length-1);
    let next=0;
    for(const sector of [11,12]){
      const first=sector*stride+8*6;
      profile.addGroup(next,first-next,0);
      profile.addGroup(first,4*6,1);
      next=first+4*6;
    }
    profile.addGroup(next,profile.index.count-next,0);
    for(const sign of [-1,1]){
      const side=group(g,'wheel-rim',[0,0,sign*1.2]);
      mesh(side,profile,[M.steel,P.amber],[0,0,0],[sign*Math.PI/2,0,0]).name='indexed-wheel';
    }
    return g;
  }
  function trace(parent,name,points,material,{active=()=>true,moving=false}={}){
    const g=link(parent,name,points,material),dot=box(g,[.15,.15,.15],material);
    const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'catmullrom',.01);
    updates.push(s=>{g.visible=active(s);dot.visible=moving;dot.position.copy(curve.getPoint(phase(s)));});return g;
  }

  if(id==='adhesion'){
    deck(10.6,6.8);const contact=part(root,'adhesion-contact');
    rail(contact,0,-1.2,10.25,.1);rail(contact,0,1.2,10.25,.1);
    for(let n=-5;n<=5;n++)box(contact,[.23,.11,3.15],P.ballast,[n,-.045,0]);
    const travelling=group(contact,'travelling-wheel-centre');
    const wheel=axle(travelling,'contact-wheelset',[0,.94,0],.75);
    const axleFrame=group(travelling,'axle-support');
    for(const side of [-1,1]){
      const z=side*1.44;
      box(axleFrame,[.32,.35,.18],P.blue,[0,.94,z]);
      cylinder(axleFrame,.125,.04,P.dark,[0,.94,z+side*.1],[Math.PI/2,0,0]);
      box(axleFrame,[.20,.75,.13],P.blue,[0,1.49,z]);
    }
    box(axleFrame,[.22,.12,3.02],P.blue,[0,1.925,0]);
    const demand=part(root,'adhesion-demand',[-4.24,0,1.87]);
    box(demand,[1.5,.2,.45],M.edge);
    const demandBar=box(demand,[.25,1.7,.25],P.amber,[0,.9,0]);
    demandBar.name='effort-indicator';
    const ref=part(root,'adhesion-reference',[0,0,2.6]);ref.name='fixed-travel-reference';
    box(ref,[10.2,.18,.68],P.dark,[0,-.01,0]);
    for(let x=-5;x<=5;x+=.5)box(ref,[.08,.04,.6],P.paper,[x,.1,0]);
    const travelMarker=box(ref,[.19,.09,.82],P.cyan,[0,.17,0]);
    travelMarker.name='centre-position-marker';
    box(part(travelling,'adhesion-reference',[0,.94,1.59]),[.12,.12,.08],P.cyan);
    const wsp=part(root,'adhesion-wsp',[-4.24,-.1,0]);cabinet(wsp,'wheel-slide-controller',[0,0,-2.12],1.1,1.6);
    const wspLamp=mark(wsp,[0,1.655,-2.12],P.green);
    const brake=part(travelling,'adhesion-brake');
    // Keep both actuators inboard of the wheels and connect them to a
    // stationary (in the moving frame) carrier clear of the swept rotor.
    const disc=group(brake,'rotating-brake-disc',[0,.94,0]);
    cylinder(disc,.5,.12,P.copper,[0,0,0],[Math.PI/2,0,0],48);
    box(disc,[.06,.01,.108],P.amber,[0,.5,0]);
    const carrier=group(brake,'caliper-carrier',[0,.94,0]);
    box(carrier,[.12,.19,1.39],P.blue,[.63,0,0]);
    box(carrier,[.12,.81,.14],P.blue,[.63,.50,0]);
    box(carrier,[.74,.12,.14],P.blue,[.315,.985,0]);
    const pads=[];
    for(const side of [-1,1]){
      const assembly=group(brake,side<0?'rear-caliper':'front-caliper',[.285,.94,0]);
      cylinder(assembly,.16,.31,P.blue,[0,0,side*.575],[Math.PI/2,0,0]).name='brake-cylinder';
      box(assembly,[.2,.12,.12],P.blue,[.19,0,side*.61]);
      const pad=box(assembly,[.20,.41,.12],M.dark,[0,0,side*.12]);pad.name=side<0?'rear-friction-pad':'front-friction-pad';
      const piston=cylinder(assembly,.06,1,M.steel,[0,0,0],[Math.PI/2,0,0]);
      pads.push({side,pad,piston});
    }
    const sander=part(root,'adhesion-sander',[0,0,-2.6]);
    // Support the hopper from the moving demonstration frame.
    box(sander,[.15,.12,.95],P.blue,[0,1.925,.72]);
    box(sander,[1.86,.12,.15],P.blue,[.86,1.925,.32]);
    box(sander,[.92,1.12,.78],P.paper,[1.8,1.78,0]);
    link(sander,'sand-hose',[[1.8,1.22,0],[1.28,.86,.35],[.72,.34,1.4]],M.dark,.065);
    const grains=group(sander,'sand-delivery-grains');
    for(let n=0;n<12;n++)box(grains,[.04,.04,.04],P.amber,[.72,.34,1.4]);
    updates.push(s=>{
      const t=Math.max(0,Math.min(1,(s.phase||0)/5)),v=s.variant;
      const {x,turn,demand,gap}=adhesionPose(v,t);
      travelling.position.x=x;travelMarker.position.x=x;
      wheel.rotation.z=-turn;disc.rotation.z=-turn;
      demandBar.scale.y=demand;demandBar.position.y=.1+.85*demand;
      demandBar.visible=demand>0;
      for(const {side,pad,piston}of pads){
        const offset=.12+gap,end=offset+.06;
        pad.position.z=side*offset;piston.position.z=side*(.42+end)/2;piston.scale.y=.42-end;
      }
      wspLamp.visible=v==='protection';grains.visible=v==='sanding';
      sander.position.x=x;
      grains.children.forEach((g,n)=>{
        const q=(t*3+n/12)%1;
        g.position.set(.72-q*.43,Math.max(.21,.34-.18*q),1.4);
      });
    });
  }

  if(id==='infrastructure-assets'){
    const identify=(node,label,sources,description)=>{Object.assign(node.userData,{inspectionPart:true,explorationLabel:label,inspectionSources:sources,inspectionFunction:description,fidelity:'Simplified structural section; proportions are illustrative'});return node;};
    const piece=(parent,name,label,at,sources,description)=>identify(group(parent,name,at),label,sources,description);
    deck(19,10,[0,-1.6,0]);
    const formation=identify(part(root,'route-formation'),'Track and earthwork section',['I01'],'Loads pass from the rails through the sleepers and support layers into the embankment or bridge.');formation.userData.explorationAssembly='route-formation';
    const section=new THREE.Shape();section.moveTo(-3,-1.5);section.lineTo(-1.8,-.2);section.lineTo(1.8,-.2);section.lineTo(3,-1.5);section.closePath();
    const embankment=new THREE.ExtrudeGeometry(section,{depth:4.2,bevelEnabled:false});embankment.translate(0,0,-2.1);
    for(const [i,x]of [-5.9,-.1].entries()){const block=piece(formation,'formation-earthwork-'+i,'Earthwork beside the culvert',[x,0,0],['I01'],'The earthwork supports the track and surrounds the culvert that carries water beneath it.');mesh(block,embankment,P.earth,[0,0,0],[0,Math.PI/2,0]);}
    const ballast=piece(formation,'formation-support-layer','Granular support layer',[-3,0,0],['I01'],'The support layer spreads track load above the earthwork and culvert crown.');box(ballast,[10,.35,3.5],P.ballast,[0,-.025,0]);
    for(const [x,length]of [[2.5,1],[7.75,1.5]]){const approach=piece(formation,'bridge-approach-support','Bridge approach formation',[x,0,0],['I01','I03'],'The approach supports the track up to the deck boundary.');const geo=new THREE.ExtrudeGeometry(section,{depth:length,bevelEnabled:false});geo.translate(0,0,-length/2);mesh(approach,geo,P.earth,[0,0,0],[0,Math.PI/2,0]);box(approach,[length,.35,3.5],P.ballast,[0,-.025,0]);}
    const sleepers=piece(formation,'formation-sleepers','Sleepers across the section',[0,0,0],['I01'],'Sleepers transfer rail loads into the support layer and help maintain the spacing between the rails.');
    for(let x=-8;x<8;x+=.65)box(sleepers,[.2,.16,3],M.aluminum,[x,.2,0]);
    const profile=[[-.09,0],[.09,0],[.09,.035],[.025,.045],[.025,.12],[.055,.13],[.055,.18],[-.055,.18],[-.055,.13],[-.025,.12],[-.025,.045],[-.09,.035]],shape=new THREE.Shape(profile.map(p=>new THREE.Vector2(...p)));
    const railGeometry=new THREE.ExtrudeGeometry(shape,{depth:17,bevelEnabled:false});railGeometry.translate(0,0,-8.5);railGeometry.rotateY(Math.PI/2);
    for(const z of [-1.1,1.1]){const running=piece(formation,'structure-running-rail','Rail head, web and foot',[0,.28,z],['I01'],'The rail head carries the wheel, while the web and foot transfer load to the track support.');mesh(running,railGeometry,M.steel);}
    const bridge=identify(part(root,'route-bridge',[5,0,0]),'Bridge deck and supports',['I03','MD09'],'In this short-span bridge, the deck and girders transfer load through bearings into the two abutments.');bridge.userData.explorationAssembly='route-bridge';
    const deckPlate=piece(bridge,'bridge-deck','Bridge deck',[0,-.01,0],['I03'],'The deck transfers the track load into two longitudinal girders.');box(deckPlate,[4,.22,3.4],P.blue);
    const surface=piece(bridge,'bridge-track-support','Deck track-support layer',[0,.11,0],['I03'],'The support layer sits between the sleepers and the bridge deck.');box(surface,[4,.02,3.0],P.ballast);
    for(const z of [-1.1,1.1]){
      const girder=piece(bridge,'bridge-longitudinal-girder','Longitudinal girder',[0,0,z],['I03'],'Flanges and web transfer deck load toward the bearing seats.');
      for(const y of [-.145,-.435])box(girder,[4,.05,.28],M.steel,[0,y,0]);box(girder,[4,.24,.065],M.steel,[0,-.29,0]);
    }
    for(const [end,x]of [-1.65,1.65].entries()){
      const abutment=piece(bridge,'bridge-abutment-'+end,'Abutment and bearing seat',[x,-1.08,0],['I03'],'A fixed substructure supports the bearing underside.');box(abutment,[.65,.84,3.7],P.earth);
      for(const [side,z]of [-1.1,1.1].entries()){
        const bearing=piece(bridge,`bridge-bearing-${end}-${side}`,'Laminated elastomeric bearing',[x,-.56,z],['MD09'],'The bearing carries deck load into the abutment. Its rubber deforms to allow small rotations and horizontal movements.');
        box(bearing,[.45,.035,.45],M.steel,[0,-.0825,0]);
        const block=piece(bearing,'bridge-bearing-elastomer','Elastomer with embedded reinforcement',[0,.005,0],['MD09'],'Steel reinforcement layers are bonded into the rubber to restrain bulging under load.');for(const [lo,hi]of [[-.07,-.048],[-.042,-.003],[.003,.042],[.048,.07]])box(block,[.38,hi-lo,.38],M.dark,[0,(lo+hi)/2,0]);for(const y of [-.045,0,.045])box(block,[.36,.006,.36],M.steel,[0,y,0]);
        const topPlate=piece(bearing,'bridge-bearing-upper-plate','Upper bearing load plate',[0,.0875,0],['MD09'],'The upper plate transfers load from the girder into the bearing.');box(topPlate,[.45,.025,.45],M.steel);explode(topPlate,[0,.35,side? .35:-.35]);Object.assign(topPlate.userData,{inspectionStage:'Separate the load interfaces',inspectionRange:[.35,1]});
      }
    }
    bridge.userData.functionalPaths=[{id:'bridge-load',label:'Track to structural supports',description:'Track load passes through the deck and girders, then through the bearings into the abutments.',steps:[{label:'Deck',nodeName:'bridge-deck'},{label:'Girder',nodeName:'bridge-longitudinal-girder'},{label:'Bearing',nodeName:'bridge-bearing-0-0'},{label:'Abutment',nodeName:'bridge-abutment-0'}],sources:['I03','MD09']}];
    const drain=identify(part(root,'route-drainage',[-3,-.8,0]),'Open culvert and drainage passage',['I01','I02'],'The culvert carries water through an opening beneath the track and its supporting earthwork.');drain.userData.explorationAssembly='route-drainage';
    for(const side of [-1,1]){const wall=piece(drain,'culvert-sidewall','Culvert sidewall',[side*.7,0,0],['I02'],'The sidewall forms one side of the water passage and supports the top slab.');box(wall,[.15,1,7],P.paper);}
    const invert=piece(drain,'culvert-invert','Culvert invert',[0,-.55,0],['I02'],'The invert is the bottom slab of this culvert; water passes over it.');box(invert,[1.55,.15,7],P.paper);
    const crown=piece(drain,'culvert-crown','Culvert crown',[0,.55,0],['I02'],'The crown carries the material above the open barrel.');box(crown,[1.55,.15,7],P.paper);shell(crown);explode(crown,[0,.7,0]);Object.assign(crown.userData,{inspectionStage:'Open the culvert section',inspectionRange:[0,.4]});
    for(const z of [-3.5,3.5]){const apron=piece(drain,'culvert-apron','Inlet / outlet apron',[0,-.55,z],['I02'],'The apron continues the water passage at the culvert entrance or exit.');box(apron,[2.2,.15,.8],P.paper);}
    const path=piece(drain,'culvert-open-passage','Open drainage passage',[0,-.35,0],['I01','I02'],'The blue line follows the water passage from one end of the culvert to the other.');link(path,'drainage-continuity',[[0,0,-4],[0,0,4]],P.cyan,.035);
    drain.userData.functionalPaths=[{id:'culvert-passage',label:'Opening beneath the formation',description:'Open the section to follow the passage between the apron, bottom slab, sidewalls and top slab. For inspection and repair planning, open Infrastructure care.',steps:[{label:'Apron',nodeName:'culvert-apron'},{label:'Invert',nodeName:'culvert-invert'},{label:'Sidewall',nodeName:'culvert-sidewall'},{label:'Crown',nodeName:'culvert-crown'},{label:'Passage',nodeName:'culvert-open-passage'}],sources:['I01','I02']}];
  }

  if(id==='infrastructure-care'){
    deck(19,11,[0,-1.6,0]);const formation=part(root,'route-formation');
    const section=new THREE.Shape();section.moveTo(-3,-1.4);section.lineTo(-1.8,-.2);section.lineTo(1.8,-.2);section.lineTo(3,-1.4);section.closePath();
    const embankment=new THREE.ExtrudeGeometry(section,{depth:4.2,bevelEnabled:false});embankment.translate(0,0,-2.1);
    for(const x of [-5.9,-.1])mesh(formation,embankment,P.earth,[x,0,0],[0,Math.PI/2,0]);box(formation,[10,.3,3.5],P.ballast,[-3,0,0]);
    for(const z of [-1.1,1.1])rail(formation,0,z,17,.45);
    for(let x=-8;x<8;x+=.65)box(formation,[.2,.16,3],M.aluminum,[x,.2,0]);
    const bridge=part(root,'route-bridge',[5,0,0]);
    box(bridge,[4,.4,3.4],P.blue,[0,-.1,0]);
    for(const x of [-1.65,1.65]){box(bridge,[.5,1.4,4],P.earth,[x,-1,0]);for(const z of [-1,1])box(bridge,[.4,.22,.4],M.dark,[x,-.42,z]);}
    const bearingFlag=crossed(bridge,'bearing-observation',[1.65,.1,1.7],.7);
    const drain=part(root,'route-drainage',[-3,-.8,0]);
    // Four walls leave a real open culvert section rather than a solid cylinder.
    for(const x of [-.7,.7])box(drain,[.15,1,7],P.paper,[x,0,0]);
    for(const y of [-.55,.55])box(drain,[1.55,.15,7],P.paper,[0,y,0]);
    const blocked=group(drain,'drain-obstruction');for(let n=0;n<7;n++)box(blocked,[.25,.3,.4],P.earth,[-.45+(n%3)*.4,-.2+(n%2)*.2,2.7+(n%2)*.3]);
    link(drain,'visible-water-path',[[0,-.35,-4],[0,-.35,4]],P.cyan,.06);
    const inspection=part(root,'route-inspection',[-3,-.9,4]);
    box(inspection,[.08,.8,.08],P.amber,[1,.3,0]);const probe=group(inspection,'culvert-probe');box(probe,[.7,.25,.45],P.blue);cylinder(probe,.12,.16,M.dark,[0,.05,-.28],[Math.PI/2,0,0]);
    const boundary=part(root,'route-work-boundary');
    for(const x of [-5,-1])for(const z of [-4,4]){box(boundary,[.1,1,.1],P.amber,[x,-.5,z]);}
    for(const z of [-4,4])link(boundary,'fixed-work-limit',[[-5,0,z],[-1,0,z]],P.amber,.04);
    const work=group(boundary,'drain-cleaning-equipment');
    cylinder(work,.6,.45,P.blue,[-1.5,-.5,4],[Math.PI/2,0,0]);
    link(work,'cleaning-hose',[[-1.5,-.5,4],[-2,-.6,4],[-3,-.8,3.3],[-3,-.8,1]],M.dark,.08);
    const record=part(root,'route-record',[1,.5,4]);card(record,'observation-record',[0,0,0],2.4,1.5);
    const check=group(record,'follow-up-drainage-check');mark(check,[-.7,.15,0]);
    const open=group(record,'open-follow-up');crossed(open,'check-outstanding',[-.7,.16,0],.5);
    const bearing=mark(record,[.7,.15,0],P.red);
    trace(record,'observation-connection',[[-4,-1.2,0],[-2,-.3,0],[0,.1,0]],P.violet);
    updates.push(s=>{blocked.visible=s.variant==='inspect';probe.visible=s.variant==='inspect'||s.variant==='check';work.visible=s.variant==='work';check.visible=s.variant==='check';open.visible=s.variant!=='check';bearingFlag.visible=bearing.visible=true;});
  }

  if(id==='dependencies'){
    deck(23,13);
    for(const [name,at]of [['station-information-application',[-5,0,-2]],['power-supervision-application',[-5,0,2]],['station-field-interface',[8,0,-2]],['power-field-interface',[8,0,2]]])cabinet(part(root,'dependency-services',at),name,[0,0,0]);
    const fieldA=root.getObjectByName('station-field-interface'),fieldB=root.getObjectByName('power-field-interface');
    const power=part(root,'dependency-power',[0,0,-5]);box(power,[15,.2,.4],P.amber);cabinet(power,'shared-power-source',[-8,0,0]);
    const powerFail=crossed(power,'power-loss-marker',[0,.5,0]);
    for(const z of [-2,2])link(power,'power-feeder',[[-5,.15,0],[-5,.15,z+5]],P.amber,.035);
    const network=part(root,'dependency-network');
    for(const [x,z,name]of [[0,-2,'conduit-A'],[0,3.5,'conduit-B']]){box(network,[2,.25,.8],P.blue,[x,.2,z]);}
    // Zone boundary markers show grouping, without network or access settings.
    for(const x of [-2,5])for(const z of [-3,3])box(network,[.1,.15,2],M.edge,[x,.1,z]);
    const identity=part(root,'dependency-identity',[-8,0,0]);cabinet(identity,'identity-service',[0,0,0],.8,1.4);
    const identityFail=crossed(identity,'identity-unavailable',[0,1.8,0]);
    const config=part(root,'dependency-configuration',[2,0,-5]);card(config,'configuration-record',[0,.2,0]);
    const configMismatch=crossed(config,'configuration-unconfirmed',[0,.4,0]);const configCheck=mark(config,[0,.4,0]);
    const recording=part(root,'dependency-recording',[3,0,5]);cabinet(recording,'service-recorder',[0,0,0],.8,1.5);
    for(let n=0;n<7;n++)mark(recording,[-2+n*.55,.25,1],P.violet);
    const gap=group(recording,'historical-record-gap');box(gap,[.65,.13,.4],P.red,[-.35,.28,1]);
    const recovery=part(root,'dependency-recovery',[6,0,5]);card(recovery,'restoration-check-record',[0,.2,0]);
    const recoveryChecks=group(recovery,'separate-restoration-checks');mark(recoveryChecks,[-.45,.4,0]);mark(recoveryChecks,[.45,.4,0],P.violet);
    const powered=s=>s.variant!=='power-loss';const main=s=>powered(s)&&s.variant!=='network-loss';
    trace(network,'station-path-A',[[-5,1,-2],[0,.7,-2],[8,1,-2]],P.cyan,{active:main});
    trace(network,'station-path-B',[[-5,1,-2],[-3,.6,3.5],[3,.6,3.5],[6,.6,-2],[8,1,-2]],P.green,{active:powered});
    trace(network,'power-supervision-path-A',[[-5,1,2],[0,.7,-2],[5,.7,-2],[8,1,2]],P.violet,{active:main});
    trace(identity,'new-operator-request',[[0,1.2,0],[3,1.2,-2]],P.amber,{active:s=>powered(s)&&s.variant!=='identity-loss'});
    trace(recording,'recording-branch',[[-8,1,-7],[0,1,0]],P.violet,{active:s=>powered(s)&&s.variant!=='record-loss'});
    const pathFail=crossed(network,'path-A-loss',[0,.8,-2]);
    updates.push(s=>{powerFail.visible=s.variant==='power-loss';pathFail.visible=s.variant==='network-loss';identityFail.visible=s.variant==='identity-loss';configMismatch.visible=s.variant==='restored';configCheck.visible=s.variant==='checked';gap.visible=['record-loss','restored','checked'].includes(s.variant);recoveryChecks.visible=s.variant==='checked';
      // Equipment is retained even when its service is unavailable.
      fieldA.visible=fieldB.visible=true;
    });
  }

  if(id==='accessible-journey'){
    deck(22,13,[0,-.1,0]);
    // Keep the path distinct from the slab and cabin under both renderers.
    const wayfinding=new THREE.MeshBasicMaterial({color:0x008055,depthTest:false,transparent:true,opacity:.97});
    const entrance=part(root,'access-entrance',[-8,0,2]);
    box(entrance,[4,.08,5],P.paper,[0,-.039,0]);
    for(const z of [-1.6,1.6])box(entrance,[.2,2.5,.2],P.blue,[-1.5,1.25,z]);
    box(entrance,[.24,.24,3.4],P.blue,[-1.5,2.5,0]);
    const gate=part(root,'access-gate',[-6.5,0,2]);
    for(const z of [-1.25,1.25]){
      box(gate,[1.3,1.1,.5],P.blue,[0,.55,z]);
      box(gate,[.6,.6,.08],P.green,[.34,.65,Math.sign(z)]);
    }
    const reader=group(gate,'wide-gate-reader',[-.42,1.16,1.15]);
    box(reader,[.38,.14,.32],P.dark);
    box(reader,[.24,.018,.22],P.green,[0,.075,0]);
    // Both through cars dock alongside the slab. Their walls parallel the
    // direction of travel through the cabin, keeping both thresholds open.
    const rise=3.45;
    box(root,[10.1,.30,5.7],mat(0x708b88),[2.95,rise-.15,.10]).name='accessible-platform-deck';
    for(const x of [-1.65,7.55])for(const z of [-2.2,2.50])box(root,[.28,3.15,.28],M.steel,[x,1.575,z]);
    // Protect the raised edges while leaving both lift thresholds, the
    // stair opening and the train doorway free of rails.
    const guards=group(root,'accessible-platform-guards');
    function edge(x,z,u,v){
      const n=Math.ceil(Math.hypot(u-x,v-z)/1.25);
      for(let i=0;i<=n;i++)box(guards,[.045,.96,.045],P.blue,[x+(u-x)*i/n,rise+.48,z+(v-z)*i/n]);
      for(const h of [.48,.96])box(guards,[Math.abs(u-x)+.05,.045,Math.abs(v-z)+.05],P.blue,[(x+u)/2,rise+h,(z+v)/2]);
    }
    edge(-2.06,2.91,3.09,2.91);edge(4.91,2.91,7.96,2.91);
    edge(7.96,-2.71,7.96,2.91);edge(-2.06,-.82,-2.06,1.08);
    edge(-2.06,-2.71,-2.06,-2.18);
    box(root,[10.02,.025,.20],P.amber,[2.95,rise+.013,-2.47]);
    const lift=group(root,'lift-and-route-context'),lifts=[];
    for(const [x,z,name,turn]of [[-3,2,'near-lift',true],[4,3.85,'alternate-lift',false]]){
      const shaft=group(part(lift,'access-lift',[x,0,z]),name);
      for(const dx of [-.85,.85])for(const dz of [-.85,.85])box(shaft,[.1,5.8,.1],M.aluminum,[dx,2.9,dz]);
      box(shaft,[1.8,.2,1.8],P.blue,[0,5.8,0]);
      const cabin=group(shaft,name+'-cabin');
      if(turn)cabin.rotation.y=Math.PI/2;
      box(cabin,[1.55,.15,1.8],P.green,[0,.075,0]).name='accessible-car-floor';
      for(const dx of [-.735,.735])box(cabin,[.08,2,1.78],P.blue,[dx,1.15,0]).name='accessible-car-wall';
      const screen=group(shaft,name.replace('-lift','-landing-screen'));
      const landing=box(screen,[1.6,2,.055],M.glass,turn?[.85,rise+1,0]:[0,rise+1,-.85]);
      if(turn)landing.rotation.y=Math.PI/2;
      box(landing,[1.58,.09,.065],P.amber);
      lifts.push({shaft,cabin,screen});
    }
    const outage=crossed(lifts[0].shaft,'near-lift-outage',[0,2.2,1],1.4);
    const stairs=group(root,'stairs-retained');
    for(let n=0;n<16;n++){
      const h=rise*(n+1)/16;
      box(stairs,[.30,h,1.3],M.edge,[-6.75+n*.30,h/2,-1.5]).name='accessible-stair-tread';
    }
    for(const z of [-2.13,-.87]){
      for(const n of [0,5,10,15]){
        const y=rise*(n+1)/16;
        box(stairs,[.05,.91,.05],M.steel,[-6.75+n*.30,y+.455,z]);
      }
      tube(stairs,[[-6.75,rise/16+.91,z],[-2.25,rise+.91,z]],.041,M.steel,{straight:true});
    }
    const info=part(root,'access-information',[-7.8,0,.32]);
    cabinet(info,'route-information-display',[0,0,0],1.7,1.8);
    const message=box(info,[1.3,.35,.05],P.red,[0,1.2,.41]);
    const audio=group(info,'audible-information-point',[.55,.68,.43]);
    box(audio,[.37,.55,.08],P.paper);
    for(let j=0;j<4;j++)box(audio,[.26,.022,.022],P.dark,[0,.03+j*.046,.05]);
    cylinder(audio,.07,.04,P.violet,[0,-.14,.055],[Math.PI/2,0,0],12);
    const strip=group(info,'tactile-approach',[7.8,0,-.32]);
    for(let x=-9.55;x<-3.95;x+=.28)box(strip,[.24,.025,.27],P.amber,[x,.013,2.50]);
    const assistance=part(root,'access-assistance',[-6.5,0,4.5]);
    cabinet(assistance,'passenger-help-point',[0,0,0],.6,1.4);
    cabinet(assistance,'assistance-position',[13,0,0],1,1.6);
    const boarding=part(root,'access-boarding',[6,3.34,0]);
    const doorway=group(boarding,'vehicle-doorway',[0,0,-3.6]);
    box(doorway,[3,.22,1.8],P.blue,[0,0,-.10]).name='accessible-train-floor';
    // The doorway is a transverse vehicle sample. Its underframe, wheelsets
    // and track section stay together for each illustrated gap size.
    const guideway=group(doorway,'boarding-track-section',[0,0,-.18]);
    box(guideway,[4.6,.26,1.82],P.ballast,[0,-1.27,0]);
    for(const x of [-1.65,1.65])box(guideway,[.28,1.94,1.53],M.steel,[x,-2.37,0]);
    for(const z of [-.61,.61])box(guideway,[4.6,.16,.10],M.steel,[0,-1.06,z]).name='boarding-rail';
    box(guideway,[2.84,.20,1.42],P.dark,[0,-.21,0]);
    for(const x of [-.90,.90]){
      cylinder(guideway,.08,1.44,M.steel,[x,-.65,0],[Math.PI/2,0,0],12);
      for(const z of [-.61,.61]){
        cylinder(guideway,.33,.13,P.blue,[x,-.65,z],[Math.PI/2,0,0],24).name='boarding-wheel';
        box(guideway,[.15,.36,.11],M.steel,[x,-.48,z*.66]);
      }
    }
    for(const x of [-1.45,1.45]){
      box(doorway,[.12,2.7,2],P.paper,[x,1.4,0]);
      box(doorway,[.14,.65,1.1],M.glass,[x,1.7,-.15]);
    }
    box(doorway,[3,.12,2],P.paper,[0,2.8,0]);
    box(doorway,[3,2.7,.12],P.blue,[0,1.4,-1]);
    for(const x of [-1.1,1.1])box(doorway,[.18,2.7,.2],M.aluminum,[x,1.35,.8]);
    box(doorway,[2.4,.18,.2],M.aluminum,[0,2.7,.8]);
    // The training diagram idealises flush seams at the two thresholds.
    const bridge=box(boarding,[1.9,.12,1.125],P.green,[0,.05,-3.3125]);
    bridge.name='boarding-bridge-plate';
    const gap=crossed(boarding,'boarding-gap-marker',[0,.25,-3.3125],.9);
    trace(entrance,'entrance-to-gate',[[-1.5,.3,0],[1.5,.3,0]],wayfinding);
    trace(lift,'near-step-free-route',[[-6.5,.3,2],[-3,.3,2],[-3,3.65,2],[6,3.65,2],[6,3.65,-2.5]],wayfinding,{active:s=>!['outage','alternative'].includes(s.variant)});
    trace(lift,'route-before-unavailable-lift',[[-6.5,.3,2],[-4.1,.3,2]],wayfinding,{active:s=>s.variant==='outage'});
    trace(lift,'alternate-step-free-route',[[-6.5,.3,2],[-4.88,.3,2],[-4.88,.3,5.6],[4,.3,5.6],[4,.3,3.85],[4,3.65,3.85],[4,3.65,1],[6,3.65,1],[6,3.65,-2.5]],wayfinding,{active:s=>s.variant==='alternative'});
    trace(boarding,'level-boarding-route',[[0,.31,-2.5],[0,.31,-3.6]],wayfinding,{active:s=>['available','alternative'].includes(s.variant)});
    trace(boarding,'assisted-boarding-route',[[0,.31,-2.5],[0,.31,-4.675]],wayfinding,{active:s=>s.variant==='aid-placed'});
    trace(assistance,'help-information-path',[[0,1,0],[0,1,1.6],[13,1,1.6],[13,1,0]],P.violet,{active:s=>['outage','aid-required'].includes(s.variant)});
    updates.push(s=>{
      const failed=['outage','alternative'].includes(s.variant),needsAid=['aid-required','aid-placed'].includes(s.variant);
      outage.visible=failed;message.visible=failed||needsAid;
      lifts[0].screen.visible=failed;
      lifts[1].screen.visible=s.variant!=='alternative';
      lifts[0].cabin.position.y=failed?-.15:rise-.15;
      lifts[1].cabin.position.y=s.variant==='alternative'?rise-.15:-.15;
      doorway.position.z=needsAid?-4.675:-3.6;
      bridge.visible=s.variant==='aid-placed';gap.visible=s.variant==='aid-required';
    });
  }

  if(id==='change-evidence'){
    deck(21,12);const item=part(root,'change-item',[-7,0,0]);
    box(item,[2.6,.25,2.5],M.edge,[0,.8,0]);for(const x of [-1,1])for(const z of [-1,1])box(item,[.12,.8,.12],M.steel,[x,.4,z]);
    const module=group(item,'installed-version-B',[0,1.1,0]);box(module,[2,.9,1.7],P.blue,[0,.4,0]);
    for(const z of [-.5,.5])cylinder(module,.16,.3,P.copper,[1.1,.4,z],[0,0,Math.PI/2]);
    explode(module,[0,1.7,0]);const cover=box(module,[2.1,.12,1.8],M.aluminum,[0,.95,0]);shell(cover);
    const baseline=part(root,'change-baseline',[-2.8,0,-3]);card(baseline,'baseline-subject-card',[0,.2,0],2.3,1.5);
    const baselineA=group(baseline,'baseline-version-A');mark(baselineA,[0,.4,0],P.red);
    const baselineB=group(baseline,'baseline-version-B');for(const x of [-.35,.35])mark(baselineB,[x,.4,0],P.green);
    letter(baselineA,'A',[-.7,.4,0]);letter(baselineB,'B',[-.7,.4,0]);
    const requirement=part(root,'change-requirement',[-2.8,0,3]);card(requirement,'two-channel-requirement',[0,.2,0],2.3,1.5);for(const z of [-.35,.35])box(requirement,[1.4,.08,.12],P.violet,[0,.4,z]);
    const iface=part(root,'change-interface',[.8,0,-3]);card(iface,'interface-definition',[0,.2,0],2.2,1.5);for(const z of [-.4,.4])mark(iface,[0,.4,z],P.copper);
    link(iface,'two-connector-interface',[[-6.7,1.5,2.5],[-3,.6,1],[-1,.6,0]],P.copper);
    const test=part(root,'change-test',[.8,0,3]);card(test,'test-subject-and-result',[0,.2,0],2.2,1.5);
    const oldTest=group(test,'test-subject-A');mark(oldTest,[0,.4,0],P.red);
    const newTest=group(test,'test-subject-B');for(const z of [-.35,.35])mark(newTest,[0,.4,z],P.green);
    letter(oldTest,'A',[-.7,.4,0]);letter(newTest,'B',[-.7,.4,0]);
    const testPaths=group(test,'two-channel-test-evidence');for(const z of [-.5,.5])link(testPaths,'channel-evidence',[[-6.7,1.5,z-3],[-4,.5,z],[-.6,.5,z]],P.violet);
    const issues=part(root,'change-issues',[4.5,0,0]);card(issues,'rams-question-board',[0,.2,0],2.6,3);
    for(let n=0;n<4;n++){box(issues,[1,.07,.1],M.dark,[.2,.4,-1+n*.65]);letter(issues,['R','A','M','S'][n],[-.9,.42,-1+n*.65],.35);}
    const openIssue=mark(issues,[.9,.45,.3],P.red);
    const disposition=group(issues,'issue-disposition-record');card(disposition,'disposition-entry',[.8,.55,1.2],1.2,.6);mark(disposition,[.8,.7,1.2],P.amber);
    const acceptance=part(root,'change-acceptance',[8,0,0]);card(acceptance,'handover-decision-record',[0,.2,0],2,2);
    const decision=group(acceptance,'reviewed-decision');for(const z of [-.4,.4])mark(decision,[0,.4,z],P.green);
    trace(baseline,'configuration-mismatch',[[-4.2,1,3],[-1,.5,0],[0,.4,0]],P.red,{active:s=>s.variant==='installed'});
    trace(baseline,'matched-configuration',[[-4.2,1,3],[-1,.5,0],[0,.4,0]],P.green,{active:s=>s.variant!=='installed'});
    trace(requirement,'requirement-to-test',[[0,.5,0],[3.6,.5,0]],P.violet);
    trace(acceptance,'reviewed-evidence-links',[[-7.2,.5,3],[-3.5,.5,0],[0,.5,0],[-3.5,.5,-3]],P.green,{active:s=>s.variant==='reviewed'});
    updates.push(s=>{const tested=['tested','reviewed'].includes(s.variant),reviewed=s.variant==='reviewed';baselineA.visible=s.variant==='installed';baselineB.visible=!baselineA.visible;oldTest.visible=!tested;newTest.visible=testPaths.visible=tested;decision.visible=disposition.visible=reviewed;openIssue.visible=true;});
  }
  registerAnimator(s=>updates.forEach(update=>update(s)));
  return root;
}
