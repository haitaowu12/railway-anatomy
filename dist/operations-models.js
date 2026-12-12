/* Original educational geometry: fictional control room and depot. Paths and
 * animations explain functional relationships, not a layout, maintenance method,
 * isolation sequence, movement authority or performance prediction. */
import {createEquipmentDetails} from './equipment-details.js';
import {facilityDetails} from './site-facility-detail.js';
import {buildCartridgeAxle} from './cartridge-axle-model.js';
import {buildLatheReference} from './lathe-reference.js';
import {buildPlugDoor} from './plug-door-model.js';
import {addRoleFigure} from './people-models.js';
export const OPERATIONS_VIEWS = {
  'operations-centre': { camera: [17, 14, 20], target: [0, 1.4, 0], distance: 38 },
  'depot-train-fit': { camera:[13,15,26],target:[-3,1.2,0],distance:51,groundY:-1.07 },
  'depot-overview': { camera: [34, 31, 38], target: [0, .8, 1], distance: 68, groundY:-.85 },
  'depot-yard': { camera: [23, 22, 29], target: [0, .8, -3], distance: 56, groundY:-.85 },
  'depot-condition': { camera: [22, 16, 25], target: [0, 1.1, 0], distance: 48 },
  'depot-components': { camera: [15, 12, 19], target: [0, 1.4, 0], distance: 32 },
  'depot-testing': { camera: [23, 16, 26], target: [0, 1.1, 0], distance: 48 },
  'depot-workshop': { camera: [19, 16, 22], target: [0, 1.4, 0], distance: 42 },
  'depot-utilities': { camera: [17, 15, 21], target: [0, 1.2, 0], distance: 37 },
  'depot-support': { camera: [19, 16, 23], target: [0, 1, 0], distance: 43 },
  'depot-maintenance': { camera: [20, 17.3, 24], target: [0, 3, 0], distance: 44 },
  'depot-wash': { camera: [16, 12, 20], target: [0, 1.3, .7], distance: 36 },
  'depot-protection': { camera: [17, 13, 22], target: [0, 1.1, 0], distance: 40 },
};
const VARIANTS = {
  'operations-centre': ['service', 'incident'],
  'depot-train-fit': ['short','long'],
  'depot-overview': ['layout', 'night'],
  'depot-yard': ['reception', 'hall-arrival', 'handover', 'dispatch'],
  'depot-condition': ['roll-by', 'stationary'],
  'depot-components': ['brakes', 'doors', 'sliding-plug', 'hvac', 'traction'],
  'depot-testing': ['stationary', 'movement'],
  'depot-workshop': ['lathe', 'u2000', 'wheelset', 'cartridge', 'ndt', 'bogie'],
  'depot-utilities': ['services', 'water'],
  'depot-support': ['materials', 'planning'],
  'depot-maintenance': ['inspection', 'lifting', 'jacks', 'wheel-lathe'],
  'depot-wash': ['wash', 'mobile', 'recovery'],
  'depot-protection': ['work-zone', 'indication'],
};
export function buildOperationsView(id, api) {
  if (!OPERATIONS_VIEWS[id]) return null;
  const { THREE, C, M, mat, startModel, group, part, mesh, box, cylinder,
    roundedPanel, tube, shell, explode:rawExplode, registerAnimator } = api;
  const root = startModel(id), animations = [], paths = [], alternatives = [], E=createEquipmentDetails(api), F=facilityDetails(api);
  const explode=(node,delta)=>{const label=node.userData.explorationLabel||node.name.replaceAll('-',' ');E.inspect(node,label,{stage:node.userData.inspectionStage||(/cover|enclosure|roof/i.test(label)?'Open enclosure':'Working parts'),range:node.userData.inspectionRange||(/cover|enclosure|roof/i.test(label)?[0,.3]:[.4,1]),sources:node.userData.inspectionSources||[],description:node.userData.inspectionFunction||'A removable part of this assembly.'});rawExplode(node,delta);};
  const P = {
    floor: mat(0x596c72,.9,.03), pale: mat(0xe2e6db,.8,.04), blue: mat(0x44677b,.7,.2),
    water: mat(0x77bdd1,.4,.2), brush: mat(0x508e94,.8,.05), red: mat(0xd37f65,.6,.1),
    yellow: mat(0xe1bd63,.6,.06), dark: mat(0x152834,.7,.1), green: mat(0x8ec6a6,.7,.1),
  };
  const chosen = state => VARIANTS[id].includes(state.variant) ? state.variant : VARIANTS[id][0];
  function foundation(parent, size, at=[0,0,0]) {
    const b = box(parent,size,M.deck,at); b.renderOrder=-105; return b;
  }
  function screen(parent,w,h,at,mode='rows',color=C.signal) {
    const g=group(parent,'schematic-screen',at);
    roundedPanel(g,w,h,.07,P.dark,[0,0,0],.04);
    box(g,[w*.9,h*.81,.015],M.glass,[0,0,.045]);
    const ink=new THREE.MeshBasicMaterial({color});
    if(mode==='track') {
      for(const y of [-.16,.16]) box(g,[w*.76,.022,.01],ink,[0,y*h,.062]);
      box(g,[w*.28,.022,.01],ink,[.03,0,.062],[0,0,.45]);
      for(const x of [-.27,.25]) box(g,[w*.12,.06,.013],M.yellow,[x*w,.16*h,.069]);
    } else if(mode==='power') {
      box(g,[w*.7,.02,.01],ink,[0,.15*h,.062]);
      for(const x of [-.28,0,.28]) {box(g,[.018,h*.48,.01],ink,[x*w,0,.062]);box(g,[.07,.07,.014],M.yellow,[x*w,.03,.07]);}
    } else for(let i=0;i<4;i++) {
      box(g,[w*(.64-i*.07),.02,.01],ink,[-w*i*.035,h*(.27-i*.17),.062]);
      box(g,[.035,.035,.012],M.service,[w*.34,h*(.27-i*.17),.066]);
    }
    return g;
  }
  function consoleUnit(parent,component,at,mode='rows') {
    const p=part(parent,component,at);
    for(const x of [-.83,.83]) {box(p,[.14,.95,.63],M.core,[x,.48,0]);box(p,[.4,.08,.9],M.steel,[x,.06,.03]);}
    box(p,[2.15,.12,1.15],P.blue,[0,1.01,0]);
    for(const x of [-.53,.53]) {
      cylinder(p,.035,.35,M.steel,[x,1.22,-.3],null,8);
      screen(p,.94,.64,[x,1.57,-.3],mode);
      box(p,[.68,.025,.23],P.dark,[x,1.09,.22]);
      for(let row=0;row<3;row++)for(let k=0;k<8;k++)box(p,[.042,.008,.035],M.core,[x-.25+k*.07,1.108,.14+row*.065]);
    }
    const chair=group(p,'operator-chair',[0,0,.95]);
    cylinder(chair,.35,.1,P.dark,[0,.69,0],null,14);
    box(chair,[.64,.61,.12],P.dark,[0,1.02,.3]);
    cylinder(chair,.045,.55,M.steel,[0,.36,0],null,10);
    for(let i=0;i<5;i++){const leg=group(chair,'chair-leg');leg.rotation.y=i*Math.PI*2/5;box(leg,[.065,.06,.45],M.steel,[0,.1,.2]);}
    return p;
  }
  function rack(parent,component,at) {
    const p=part(parent,component,at);
    box(p,[.95,2.6,.8],P.dark,[0,1.3,0]);
    for(let i=0;i<8;i++) {
      box(p,[.8,.19,.055],M.core,[0,.3+i*.27,.43]);
      for(let j=0;j<4;j++)box(p,[.045,.028,.012],M.service,[-.28+j*.14,.3+i*.27,.47]);
      for(let j=0;j<6;j++)box(p,[.035,.055,.018],P.dark,[-.25+j*.1,.27+i*.27,.473]);
    }
    const cover=group(p,'removable-rack-side');box(cover,[.07,2.6,.84],P.blue,[.5,1.3,0]);shell(cover);explode(cover,[.7,0,0]);
    return p;
  }
  function pipe(parent,points,color=P.water,r=.055) {return tube(parent,points,r,color,{segments:12});}
  function path(parent,points,color=C.signal,showFor=null) {
    const curve=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)));
    const ps=[];for(let i=0;i<24;i+=2)ps.push(curve.getPoint(i/24),curve.getPoint((i+1)/24));
    const line=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(ps),new THREE.LineBasicMaterial({color,transparent:true,opacity:.65,depthTest:false}));
    line.name='illustrative-information-or-service-path';line.renderOrder=15;parent.add(line);
    const dots=[];for(let i=0;i<3;i++){const d=new THREE.Mesh(new THREE.OctahedronGeometry(.07),new THREE.MeshBasicMaterial({color,depthTest:false}));d.renderOrder=16;parent.add(d);dots.push(d);}
    paths.push({curve,line,dots,showFor});
  }
  function track(parent,length,at=[0,0,0],{sleeperGap=null,railGap=null}={}) {
    const g=group(parent,'unpowered-depot-track',at), rails=part(g,'running-rail');
    const spans=railGap?[[-length/2,railGap[0]],[railGap[1],length/2]]:[[-length/2,length/2]];
    for(const z of [-.58,.58]) for(const [a,b] of spans) {
      const length=b-a,cx=(a+b)/2;
      if(length<=0)continue;
      box(rails,[length,.075,.14],M.steel,[cx,.15,z]);box(rails,[length,.09,.045],M.core,[cx,.23,z]);box(rails,[length,.045,.09],M.aluminum,[cx,.2725,z]).name='depot-rail-head';
    }
    for(let x=-length/2+.3;x<length/2;x+=.72)if(!sleeperGap||x<sleeperGap[0]||x>sleeperGap[1])box(g,[.15,.12,1.8],P.floor,[x,.06,0]);
    return g;
  }
  function vehicle(parent,at=[0,0,0],scale=1,{omitBogieAt=null}={}) {
    const g=group(parent,'fictional-depot-vehicle',at);
    // Compact the teaching vehicle longitudinally while retaining the track
    // gauge. The supplied y coordinate is the track datum, not a wheel centre.
    g.scale.set(scale,scale,1);g.position.y=at[1]+.295-.15*scale;
    const body=part(g,'carbody');
    roundedPanel(body,10.6,1.8,2.0,P.pale,[0,1.82,0],.25);
    box(body,[10.8,.18,2.12],M.core,[0,.85,0]);
    for(const side of [-1,1]) {
      for(let x=-4.2;x<4.5;x+=1.2)box(body,[.95,.65,.035],M.glass,[x,2.08,side*1.02]);
      box(body,[10.45,.1,.04],M.teal,[0,1.43,side*1.035]);
      for(const x of [-2.6,2.6]) {
        const doors=part(body,'doors',[x,1.67,side*1.05]);
        box(doors,[1.06,1.42,.035],M.steel);for(const dx of [-.26,.26])box(doors,[.4,.59,.025],M.glass,[dx,.22,side*.025]);
      }
    }
    for(const x of [-3.1,3.1]) {
      if(x===omitBogieAt)continue;
      const bogie=part(g,'bogie',[x,.5,0]);
      bogie.name='attached-vehicle-bogie';bogie.userData.vehicleBogieX=x*scale;
      box(bogie,[1.9,.2,1.45],M.core);
      for(const dx of [-.63,.63]){
        const axle=group(bogie,'depot-mounted-axle',[dx,-.05,0]);
        axle.userData.vehicleAxleX=(x+dx)*scale;
        axle.userData.rollingRadius=.3*scale;
        cylinder(axle,.055,1.3,M.steel,[0,0,0],[Math.PI/2,0,0],10);
        for(const z of [-.58,.58]){
          const wheel=cylinder(axle,.3,.13,M.steel,[0,0,z],[Math.PI/2,0,0],14);
          wheel.name='depot-mounted-wheel';wheel.userData.wheelRadius=.3;
          box(axle,[.22,.022,.014],P.yellow,[.1,0,z+(z>0?.075:-.075)]);
        }
      }
    }
    return g;
  }
  function stabledSet(parent,x,z,scale=.57){
    const set=group(parent,'stabled-two-car-set',[x,0,z]), pitch=10.9*scale;
    for(const side of [-1,1])vehicle(set,[side*pitch/2,.13,0],scale);
    box(set,[.17,1.02,.76],P.dark,[0,.81,0]).name='closed-inter-car-bellows';
    return set;
  }
  function moveVehicle(g,x,origin){
    g.position.x=x;
    // A two-car set moves as one group while each child car scales its wheels.
    g.traverse(node=>{if(node.name==='depot-mounted-axle')node.rotation.z=-(x-origin)/node.userData.rollingRadius;});
    g.userData.rollingDisplacement=x-origin;
  }
  function shed(parent,component,at,width,depth,height=4.8,{floor=true}={}) {
    const g=part(parent,component,at);
    if(floor)foundation(g,[width,.16,depth],[0,0,0]);
    for(const x of [-width/2+.13,width/2-.13])for(const z of [-depth/2+.15,0,depth/2-.15])box(g,[.16,height,.16],P.blue,[x,height/2,z]);
    const roof=group(g,'removable-building-roof');F.roof(roof,width+.3,depth+.3,height);shell(roof);explode(roof,[0,2,0]);
    F.shop(g,width,depth,height-.16);
    return g;
  }
  // Four disjoint slab pieces leave a real open cavity. No hidden complete
  // floor remains beneath the variant. Depth makes this a cutaway foundation.
  function serviceFloor(parent,{x=0,z=0,width,depth}) {
    const left=-10.5,right=10.5,back=-6,front=6,thickness=1.12;
    const ax=x-width/2,bx=x+width/2,az=z-depth/2,bz=z+depth/2;
    const g=group(parent,'open-service-floor');
    const slab=(w,d,cx,cz)=>{if(w>0&&d>0)foundation(g,[w,thickness,d],[cx,.08-thickness/2,cz]);};
    slab(right-left,az-back,0,(back+az)/2);
    slab(right-left,front-bz,0,(bz+front)/2);
    slab(ax-left,depth,(left+ax)/2,z);
    slab(right-bx,depth,(bx+right)/2,z);
    return g;
  }
  function zoneFence(parent,component,at,width=4) {
    const p=part(parent,component,at);
    for(const x of [-width/2,width/2])cylinder(p,.055,1.3,M.yellow,[x,.65,0],null,8);
    for(const y of [.45,1.1])box(p,[width,.065,.045],M.yellow,[0,y,0]);
    for(let x=-width/2+.2;x<width/2;x+=.3)box(p,[.12,.34,.05],P.red,[x,.77,.01],[0,0,.4]);
    return p;
  }
  function infoBoard(parent,component,at,mode='rows') {
    const p=part(parent,component,at);box(p,[.11,1.75,.16],M.steel,[0,.88,0]);screen(p,1.6,1.05,[0,1.5,.1],mode);return p;
  }
  function alt(name){const node=group(root,`alternative-${name}`);alternatives.push({node,name});return node;}

  if(id==='operations-centre') {
    const room=part(root,'operations-centre');foundation(room,[17,.18,13]);
    box(room,[17,3.6,.12],P.blue,[0,1.8,-5.5]);
    for(const x of [-4.8,-1.6,1.6,4.8])screen(room,2.95,1.65,[x,2.4,-5.4],'track');
    const overhead=group(room,'removable-control-room-ceiling');box(overhead,[17,.12,13],P.pale,[0,4.5,0]);shell(overhead);explode(overhead,[0,1.7,0]);
    consoleUnit(room,'operations-traffic-supervision',[-4.2,.1,-2],'track');
    consoleUnit(room,'operations-signalling-workstation',[-1.35,.1,-2],'track');
    consoleUnit(room,'operations-power-control',[1.5,.1,-2],'power');
    consoleUnit(room,'operations-station-supervision',[4.35,.1,-2],'rows');
    const dispatch=consoleUnit(room,'operations-radio-dispatch',[-3,.1,2.0]);
    box(dispatch,[.23,.26,.3],M.core,[.8,1.2,.2]);
    pipe(dispatch,[[.7,1.2,.2],[.65,1.6,.25],[.78,1.77,.15]],M.steel,.022);
    const handset=group(dispatch,'radio-handset');box(handset,[.13,.47,.12],P.dark,[.95,1.28,.18]);
    const recording=rack(room,'operations-event-recording',[.5,.1,3]);
    const equipment=part(room,'operations-equipment-room',[4.8,.1,3]);
    for(const x of [-.65,.65])rack(equipment,'operations-equipment-room',[x,0,0]);
    box(equipment,[3.2,.08,2.5],P.floor,[0,.02,0]);
    const enclosure=group(equipment,'removable-equipment-room-wall');box(enclosure,[.1,3,3.1],P.pale,[1.7,1.5,0]);shell(enclosure);explode(enclosure,[1,0,0]);
    path(room,[[4.8,1.6,3],[5,3.2,1],[1.5,3.2,-2],[1.5,1.5,-2]],C.signal);
    path(room,[[.5,1.9,3],[-1,2.6,2],[-3,1.5,2]],C.service);
    const incident=group(room,'authored-event-attention-cue');
    const attention=new THREE.MeshBasicMaterial({color:C.warning});
    for(let i=0;i<3;i++)box(incident,[.16,.12,.016],attention,[-1.35+i*.28,1.75,-2.23]);
    animations.push(state=>{incident.visible=chosen(state)==='incident';});
  }
  // Depot equipment uses shared geometry throughout: close views and the site
  // overview refer to the same concepts, rather than invented screen-only nodes.
  function railBranch(parent, points, component='depot-yard-points') {
    const g=part(parent,component);
    for(const offset of [-.58,.58])pipe(g,points.map(([x,y,z])=>[x,y+.245,z+offset]),M.steel,.05);
    const curve=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)));
    const count=Math.ceil(curve.getLength()/.75);
    for(let i=0;i<=count;i++) {
      const t=i/count,p=curve.getPoint(t),d=curve.getTangent(t);
      box(g,[.15,.1,1.8],P.floor,[p.x,p.y+.06,p.z],[0,-Math.atan2(d.z,d.x),0]);
    }
    return g;
  }
  function signal(parent,at) {
    const p=part(parent,'depot-shunt-signal',at);
    cylinder(p,.06,1.1,M.steel,[0,.55,0],null,8);
    box(p,[.42,.52,.16],P.dark,[0,1.28,0]);
    for(const x of [-.1,.1])cylinder(p,.055,.03,P.pale,[x,1.3,.1],[Math.PI/2,0,0],8);
    box(p,[.5,.08,.4],M.core,[0,.04,0]);
    return p;
  }
  function buffer(parent,at) {
    const p=part(parent,'depot-stabling',at);
    for(const z of [-.58,.58])box(p,[.8,.18,.14],M.core,[0,.3,z],[0,0,.5]);
    box(p,[.15,.24,1.65],P.red,[.25,.72,0]);
  }
  function walkway(parent,at,length,component='depot-staff-access') {
    const p=part(parent,component,at);box(p,[length,.035,.72],P.floor);
    for(const z of [-.34,.34])box(p,[length,.012,.045],M.yellow,[0,.025,z]);
    return p;
  }
  function boundary(parent,x,z,width) {
    const p=part(parent,'depot-network-boundary',[x,.19,z]);
    for(let zz=-width/2;zz<width/2;zz+=.55)box(p,[.12,.035,.3],P.pale,[0,0,zz]);
    for(const zz of [-width/2,width/2]){
      box(p,[.1,1.8,.1],M.steel,[0,.9,zz]);box(p,[.7,.45,.06],P.blue,[0,1.6,zz]);
      box(p,[.4,.06,.075],P.pale,[0,1.6,zz+.01]);
    }
  }
  function shelves(parent,at,component='depot-stores',width=3.4) {
    const p=part(parent,component,at);
    for(const x of [-width/2,width/2])box(p,[.07,2.65,1.05],P.blue,[x,1.3,0]);
    for(const y of [.2,1,1.8,2.6]) {
      box(p,[width,.08,1.05],M.steel,[0,y,0]);
      if(y<2.6)for(let x=-width/2+.4;x<width/2;x+=.85){
        box(p,[.64,.51,.65],(Math.round(x*7)%2?P.pale:P.yellow),[x,y+.3,.03]);
        box(p,[.26,.12,.012],P.dark,[x,y+.36,.37]);
      }
    }
    return p;
  }
  function bogieAssembly(parent,at=[0,0,0],component='bogie') {
    const p=part(parent,component,at);
    for(const z of [-.74,.74])box(p,[2.25,.26,.18],M.core,[0,.5,z]);
    for(const x of [-.8,.8]) {
      cylinder(p,.065,1.65,M.steel,[x,.3,0],[Math.PI/2,0,0],10);
      for(const z of [-.58,.58]){
        cylinder(p,.32,.14,M.steel,[x,.3,z],[Math.PI/2,0,0],16);
        cylinder(p,.13,.16,P.dark,[x,.3,z+(z>0?.085:-.085)],[Math.PI/2,0,0],10);
        cylinder(p,.12,.19,P.yellow,[x,.68,z],null,10);
      }
    }
    box(p,[.42,.24,1.5],M.steel,[0,.6,0]);
    cylinder(p,.3,.12,M.core,[0,.81,0],null,14);
    return p;
  }
  function overheadHandling(parent,at=[0,0,0]) {
    const p=part(parent,'depot-material-handling',at);
    for(const x of [-5.8,5.8])for(const z of [-3.3,3.3])box(p,[.16,4.8,.16],P.blue,[x,2.4,z]);
    for(const z of [-3.3,3.3])box(p,[12,.22,.18],P.blue,[0,4.8,z]);
    box(p,[.23,.3,6.8],M.yellow,[1.8,4.65,0]);
    box(p,[.55,.24,.5],P.dark,[1.8,4.44,.3]);
    pipe(p,[[1.8,4.3,.3],[1.8,3.2,.3]],M.steel,.025);
    pipe(p,[[1.8,3.2,.3],[1.8,3,.3],[2,2.96,.3],[2.05,3.1,.3]],M.steel,.04);
    return p;
  }
  function trolley(parent,at=[0,0,0]) {
    const p=part(parent,'depot-material-handling',at);box(p,[2.2,.14,1.35],M.yellow,[0,.35,0]);
    for(const x of [-.85,.85])for(const z of [-.55,.55])cylinder(p,.17,.1,M.core,[x,.19,z],[Math.PI/2,0,0],10);
    pipe(p,[[-1,.4,-.5],[-1,1.1,-.5],[-1,1.1,.5],[-1,.4,.5]],M.steel,.04);
    return p;
  }
  function liftingColumn(parent,x,z,head=2.76) {
    const p=part(parent,'depot-lifting-jacks',[x,0,z]);
    const face=z>0?-1:1;
    box(p,[.66,.12,.94],M.core,[0,.07,0]).name='jack-floor-base';
    for(const x of [-.24,.24])for(const zz of [-.34,.34]){
      cylinder(p,.043,.034,M.steel,[x,.15,zz],null,8);
    }
    const column=box(p,[.32,3.25,.36],F.zinc,[0,1.75,0]);column.name='vehicle-lifting-column';
    for(const x of [-.104,.104])box(p,[.032,3.10,.04],F.seam,[x,1.74,face*.195]);
    cylinder(p,.038,2.99,M.steel,[0,1.72,face*.212],null,14).name='jack-lift-spindle';
    roundedPanel(p,.24,.36,.27,M.core,[0,3.57,0],.04).name='jack-top-drive';
    for(const y of [3.48,3.53,3.58,3.63])box(p,[.23,.014,.034],M.steel,[0,y,-face*.142]);
    roundedPanel(p,.19,.31,.093,P.blue,[.02,1.05,-face*.229],.018).name='jack-control-box';
    for(const x of [-.034,.049])cylinder(p,.019,.014,x<0?P.red:P.yellow,[x,1.12,-face*.28],[Math.PI/2,0,0],10);
    const saddle=group(p,'vehicle-lifting-head',[0,head,0]);
    box(saddle,[.29,.19,.14],M.core,[0,-.025,face*.224]).name='jack-guide-carriage';
    box(saddle,[.48,.22,.82],M.yellow,[0,0,face*.28]);
    return {node:p,saddle};
  }
  function roofAccess(parent) {
    const access=part(parent,'depot-roof-access');
    for(const z of [-2.05,2.05]) {
      const deck=box(access,[11.8,.13,1],P.floor,[0,3.15,z]);deck.name='roof-access-deck';
      for(const x of [-5.6,-2.8,0,2.8,5.6]) {
        // The near platform spans the illustrated transverse transfer channel.
        // A column is not placed through that opening.
        if(!(x===-2.8&&z>0))box(access,[.12,3.15,.12],M.steel,[x,1.57,z]);
        cylinder(access,.035,1.12,M.steel,[x,3.77,z+(z>0?.47:-.47)],null,8);
      }
      for(const yy of [3.72,4.31])pipe(access,[[-5.7,yy,z+(z>0?.47:-.47)],[5.7,yy,z+(z>0?.47:-.47)]],M.yellow,.03);
      for(let n=0;n<8;n++)box(access,[.35,.1,.8],P.floor,[5.8+n*.28,.22+n*.4,z]);
    }
    return access;
  }
  function workshopLathe(parent,train,offset=(-3.1-.63)*.95) {
    const p=part(parent,'depot-wheel-lathe',[offset,0,0]);
    p.name='lathe-at-installed-axle';p.userData.vehicleAxleX=offset;
    foundation(p,[3.45,.18,3.05],[0,-.84,0]);
    const rollers=[],tools=[];
    for(const z of [-.58,.58]) {
      box(p,[1.65,.6,.62],P.blue,[0,-.45,z]);
      for(const x of [-.28,.28]){
        const wheelR=.3*train.scale.y;
        const contactY=.295+wheelR-Math.sqrt((.21+wheelR)**2-x*x);
        const rotor=group(p,'lathe-drive-rotor',[x,contactY,z]);
        const roller=cylinder(rotor,.21,.28,M.steel,[0,0,0],[Math.PI/2,0,0],14);roller.name='lathe-drive-roller';
        box(rotor,[.15,.018,.014],P.yellow,[.065,0,z>0?.15:-.15]);rollers.push(rotor);
      }
      const tool=group(p,'wheel-profile-cutting-tool',[.25,.23,z+(z>0?.47:-.47)]);
      box(tool,[.5,.23,.4],P.red);box(tool,[.1,.1,.45],M.steel,[0,.14,z>0?-.3:.3]);
      tools.push({node:tool,baseZ:tool.position.z,side:Math.sign(z)});
    }
    const chips=group(p,'swarf-removal-tray');box(chips,[2.6,.13,.48],M.core,[0,-.65,1.28]);
    for(let i=0;i<10;i++)box(chips,[.08,.04,.055],M.steel,[-1+i*.22,-.55,1.28]);
    infoBoard(parent,'depot-wheel-lathe',[.9,.12,3.6]);
    let installedAxle=null;
    train.traverse(n=>{if(n.name==='depot-mounted-axle'&&Math.abs(n.userData.vehicleAxleX-offset)<1e-8)installedAxle=n;});
    if(!installedAxle)throw new Error('The illustrated lathe must align with an installed axle');
    animations.push(state=>{
      const phase=Math.max(0,Math.min(1,Number(state.phase||0)/5));
      const cutting=Math.max(0,Math.min(1,(phase-.15)/.7));
      const turn=cutting*Math.PI*4.5;
      installedAxle.rotation.z=turn;
      for(const roller of rollers)roller.rotation.z=-turn*(.3*.95/.21);
      const approach=phase<.15?1-phase/.15:phase>.85?(phase-.85)/.15:0;
      for(const tool of tools)tool.node.position.z=tool.baseZ+tool.side*(.24*approach+.07*Math.sin(cutting*Math.PI));
      p.userData.machiningPhase=phase;p.userData.selectedAxle=installedAxle.userData.vehicleAxleX;
    });
    return p;
  }
  function plantCabinet(parent,component,at,size=[1.4,2.1,.8]) {
    const p=part(parent,component,at);box(p,size,P.blue,[0,size[1]/2,0]);
    box(p,[size[0]*.7,.38,.025],P.dark,[0,size[1]*.73,size[2]/2+.02]);
    for(const x of [-.3,0,.3])cylinder(p,.035,.02,P.pale,[x,size[1]*.55,size[2]/2+.04],[Math.PI/2,0,0],8);
    for(let y=.25;y<size[1]*.45;y+=.14)box(p,[size[0]*.65,.025,.015],M.core,[0,y,size[2]/2+.025]);
    return p;
  }
  function waterTank(parent,at,r=.65,h=1.9,component='depot-water-recovery') {
    const p=part(parent,component,at);
    mesh(p,new THREE.CylinderGeometry(r,r,h,16,1,true),P.blue,[0,h/2,0]);
    const inside=P.blue.clone();inside.side=THREE.BackSide;
    mesh(p,new THREE.CylinderGeometry(r-.055,r-.055,h,16,1,true),inside,[0,h/2,0]);
    cylinder(p,r,.06,P.blue,[0,.03,0],null,16);
    const lid=cylinder(p,r+.035,.09,P.pale,[0,h+.03,0],null,16);
    cylinder(p,r*.86,.035,P.water,[0,h-.16,0],null,16);
    box(p,[.15,h*.6,.035],P.dark,[0,h*.5,r+.02]);
    box(p,[.06,h*.36,.04],P.water,[0,h*.4,r+.045]);
    return {p,lid};
  }
  // New explanatory studies use one five-unit cycle, matching the phase UI.
  // A manually selected endpoint remains an endpoint rather than wrapping.
  function studyPhase(state) {
    const phase=Math.max(0,state.phase);
    return !state.playing&&phase===5?1:(phase%5)/5;
  }
  function studyTrace(parent,component,points,name,color=C.signal) {
    const p=part(parent,component);p.name=name;
    pipe(p,points,mat(color,.55,.06),.035);
    const curve=new THREE.CatmullRomCurve3(points.map(v=>new THREE.Vector3(...v)));
    const sample=mesh(p,new THREE.OctahedronGeometry(.13),new THREE.MeshBasicMaterial({color}),points[0]);
    sample.name=`${name}-sample`;
    animations.push(state=>{sample.visible=state.signals!==false;sample.position.copy(curve.getPointAt(studyPhase(state)));});
    return p;
  }
  function equipmentBench(parent,component,at=[0,0,0],width=6,depth=3.8) {
    const p=part(parent,component,at);p.userData.explorationAssembly=component;
    box(p,[width,.18,depth],P.floor,[0,.95,0]);
    for(const x of [-width/2+.25,width/2-.25])for(const z of [-depth/2+.25,depth/2-.25])box(p,[.15,.9,.15],M.steel,[x,.45,z]);
    return p;
  }
  function supportedWheelset(parent,component='depot-wheelset') {
    const p=part(parent,component,[0,.1,0]);p.userData.explorationAssembly=component;
    box(p,[2,.16,3.2],P.blue,[0,.08,0]);
    const rolling=group(p,'inspection-wheelset',[0,1.15,0]);
    const axle=cylinder(rolling,.12,3.8,M.steel,[0,0,0],[Math.PI/2,0,0],12);axle.name='workshop-wheelset-axle';
    for(const z of [-1.15,1.15]){
      const wheel=cylinder(rolling,.8,.3,M.steel,[0,0,z],[Math.PI/2,0,0],24);wheel.name='workshop-wheel-disc';
      cylinder(rolling,.28,.32,P.dark,[0,0,z],[Math.PI/2,0,0],16);
      box(rolling,[.035,.58,.012],P.pale,[0,.42,z+(z>0?.16:-.16)]);
      const rollerY=1.15-Math.sqrt(.96*.96-.5*.5);
      for(const x of [-.5,.5]){
        box(p,[.14,rollerY-.16,.18],M.core,[x,(rollerY+.16)/2,z]);
        const roller=cylinder(p,.16,.4,P.dark,[x,rollerY,z],[Math.PI/2,0,0],16);roller.name='wheelset-support-roller';
      }
    }
    return {p,rolling};
  }

  if(id==='depot-condition') {
    foundation(root,[36,.18,12]);
    const roll=alt('roll-by');track(roll,35,[0,.1,0]);
    const inspection=part(roll,'depot-condition-monitoring');inspection.userData.explorationAssembly='depot-condition-monitoring';
    for(const z of [-2.2,2.2])box(inspection,[.28,4.3,.28],P.blue,[0,2.25,z]);
    box(inspection,[1.1,.25,4.65],P.blue,[0,4.3,0]);
    for(const z of [-1.5,1.5]){
      box(inspection,[.35,.3,.3],P.dark,[0,3.95,z]);
      const sensor=box(inspection,[1.1,.28,.4],P.blue,[0,.31,z]);sensor.name='roll-by-wheel-sensor';
      box(inspection,[.7,.035,.1],P.water,[0,.47,z]);
    }
    const scan=box(inspection,[.025,3.8,3.5],new THREE.MeshBasicMaterial({color:C.signal,transparent:true,opacity:.13,depthWrite:false}),[0,2.25,0]);scan.name='roll-by-measurement-plane';
    const moving=vehicle(roll,[-11.5,.1,0],.8);moving.name='inspection-passage-vehicle';
    const data=plantCabinet(inspection,'depot-condition-monitoring',[2,0,3.6],[1.1,1.9,.8]);
    pipe(inspection,[[0,.2,1.5],[0,.2,3.6],[2,.2,3.6]],P.blue,.045);
    infoBoard(roll,'depot-diagnostics',[5,.1,3.6]);
    studyTrace(roll,'depot-condition-monitoring',[[0,1.2,2.2],[1.6,1.2,3.6],[5,1.6,3.6]],'condition-measurement-record');
    animations.push(state=>{
      moveVehicle(moving,-11.5+23*studyPhase(state),-11.5);
      scan.visible=Math.abs(moving.position.x)<4.35;
      data.userData.measurementActive=scan.visible;
    });
    const stationary=alt('stationary');track(stationary,17,[0,.1,0]);
    const stopped=vehicle(stationary,[0,.1,0],.95);stopped.name='stationary-diagnostic-vehicle';
    const diagnosis=part(stationary,'depot-diagnostics');diagnosis.userData.explorationAssembly='depot-diagnostics';
    consoleUnit(diagnosis,'depot-diagnostics',[5.6,.1,3.4]);
    const gauge=group(diagnosis,'manual-wheel-profile-gauge',[-3.5435,.1,.62]);
    box(gauge,[.95,.06,.07],P.yellow,[0,.92,0]);
    for(const x of [-.4,.4])box(gauge,[.06,.4,.07],M.steel,[x,.72,0]);
    box(gauge,[.03,.025,.04],M.steel,[0,.8775,0]);
    box(gauge,[.22,.14,.08],P.dark,[0,1.03,0]);
    box(gauge,[.6,.08,.6],P.floor,[-.7,.04,.9]);
    pipe(gauge,[[-.7,.08,.9],[-.7,1.12,.9],[-.7,1.12,0],[-.4,1.12,0],[-.4,.92,0]],M.steel,.035);
    const lamp=group(diagnosis,'wheel-examination-light',[-4.4,.1,2.2]);
    box(lamp,[.6,.08,.6],M.core,[0,.04,0]);cylinder(lamp,.04,1.5,M.steel,[0,.8,0],null,8);box(lamp,[.5,.12,.35],P.pale,[0,1.6,-.1],[.3,0,0]);
    studyTrace(diagnosis,'depot-diagnostics',[[.2,1,1.05],[1.3,.35,2.1],[4.8,.35,3.1],[5.6,1.55,3.2]],'stationary-diagnostic-link');
    infoBoard(stationary,'depot-work-planning',[8.5,.1,-2.6]);
    walkway(stationary,[0,.2,2.1],9);
  }

  if(id==='depot-components') {
    // Size each work area to its equipment so the floor does not dominate
    // automatic framing. Clearances include the fully open door leaves.
    const workArea=(parent,width,depth,cx=0)=>{
      foundation(parent,[width,.18,depth],[cx,0,0]);
      for(const z of [-depth/2+.55,depth/2-.55])box(parent,[width-1.2,.03,.06],M.yellow,[cx,.12,z]);
    };
    const brakesView=alt('brakes');
    workArea(brakesView,10.5,6.3,-.55);
    const brake=part(brakesView,'depot-brake-test',[-1.5,.1,0]);brake.userData.explorationAssembly='depot-brake-test';
    box(brake,[6,.18,3.5],P.blue,[0,.15,0]);
    for(const z of [-1.1,1.1]){
      box(brake,[.3,1.4,.3],M.core,[0,.94,z]);
      cylinder(brake,.27,.25,P.blue,[0,1.65,z],[Math.PI/2,0,0],16);
    }
    cylinder(brake,.14,2.7,M.steel,[0,1.65,0],[Math.PI/2,0,0],16);
    const detailedBrake=E.discBrake(brake,{component:'brakes',at:[0,1.65,0],discRadius:1.1,discThickness:.18,axleRadius:.14,context:'depot'});
    detailedBrake.rotor.userData.benchBrake=true;
    E.paths(brake,[{id:'brake-test-evidence',label:'Test fixture and brake mechanism',description:'The fixture supports a vehicle brake assembly. Follow the supply connection, actuator, pads and disc, then the indication of its response.',steps:[{label:'Air interface',nodeName:'brake-air-inlet'},{label:'Actuator',nodeName:'brake-actuator-piston'},{label:'Opposed pads',nodeName:'brake-pad-carrier-1'},{label:'Disc',nodeName:'brake-disc-rotor'},{label:'Observed response',nodeName:'brake-test-response-indicator'}],sources:['DP01','D05']}]);
    const cover=group(brake,'brake-bench-removable-cover');box(cover,[.1,1.2,2.2],P.blue,[1.62,1.65,0]);shell(cover);explode(cover,[.8,.3,0]);
    cylinder(brake,.35,1.3,P.pale,[-2,.7,-.9],[0,0,Math.PI/2],16);
    E.route(brake,{name:'brake-bench-air-supply',label:'Fixture air supply to actuator',points:[[-2,.7,-.9],[-2,3.55,-.9],[-.385,3.55,-.9],[-.385,3.55,.5],[-.385,3.322,.5],[-.385,3.322,.198]],kind:'fluid',from:'Fixture supply',to:'Brake actuator inlet',sources:['DP01'],radius:.035});
    plantCabinet(brake,'depot-brake-test',[4,.1,1.5],[1.5,1.8,.8]);
    const stroke=box(brake,[.12,.5,.025],P.yellow,[4.3,1.2,1.92]);stroke.name='brake-test-response-indicator';
    animations.push(state=>{
      const u=1-Math.abs(2*studyPhase(state)-1);
      detailedBrake.apply(u);
      stroke.scale.y=.1+.9*u;stroke.position.y=.95+.25*stroke.scale.y;
      brake.userData.applicationFraction=u;
    });
    const doorsView=alt('doors');
    workArea(doorsView,10.8,6.5,.8);
    const door=part(doorsView,'depot-door-service',[0,.1,0]);door.userData.explorationAssembly='depot-door-service';
    box(door,[7.2,.15,4],P.blue,[0,.1,0]);
    for(const x of [-2.3,2.3])box(door,[2.2,3.2,.18],P.pale,[x,1.8,-.15]);
    for(const x of [-1.27,1.27])box(door,[.12,3.25,.17],M.steel,[x,1.8,.02]);
    box(door,[2.6,.12,.5],M.steel,[0,.22,0]);box(door,[6.3,.16,.2],M.steel,[0,3.5,0]);
    const leaves=[];
    for(const sign of [-1,1]){
      const leaf=part(door,'doors',[sign*.6,1.77,.18]);leaf.name='bench-door-leaf';leaf.userData.side=sign;
      box(leaf,[1.18,2.95,.12],P.blue);box(leaf,[.8,.9,.025],M.glass,[0,.55,.075]);
      box(leaf,[.035,2.6,.03],P.dark,[-sign*.54,0,.08]);
      const carriage=box(leaf,[.35,.15,.2],M.steel,[0,1.65,-.17]);carriage.name='door-operator-carriage';
      box(leaf,[.08,.36,.08],M.steel,[0,1.65,-.17]);
      const hanger=group(leaf,'bench-door-guide-roller',[0,1.85,-.17]);cylinder(hanger,.08,.08,M.steel,[0,0,0],[Math.PI/2,0,0],12);box(hanger,[.10,.015,.012],P.yellow,[0,0,.05]);
      leaves.push(leaf);
    }
    const guide=E.inspect(group(door,'bench-door-fixed-guide'),'Fixed suspension guide',{sources:['MD07'],description:'The stationary rail supports the rollers carried by each moving leaf.'});box(guide,[5.7,.06,.12],M.steel,[0,3.51,.01]);
    const driveMotor=E.inspect(group(door,'bench-door-drive-motor',[-2.75,3.70,-.28]),'Motor and pulley shaft',{sources:['MD07']});cylinder(driveMotor,.12,.35,P.blue,[0,0,0],[Math.PI/2,0,0],16);cylinder(driveMotor,.045,.18,M.steel,[0,0,.20],[Math.PI/2,0,0],12);
    const pulleys=[];for(const x of [-2.75,2.75]){const pulley=E.inspect(group(door,'bench-door-belt-pulley',[x,3.70,-.05]),x<0?'Driven belt pulley':'Belt return pulley',{sources:['MD07'],description:'Turning the pulley moves the belt. The two leaves attach to opposite belt runs and move apart or together.'});cylinder(pulley,.135,.09,P.blue,[0,0,0],[Math.PI/2,0,0],18);box(pulley,[.24,.022,.014],P.yellow,[0,0,.06]);pulleys.push(pulley);}
    for(const y of [3.54,3.86])box(door,[5.5,.05,.05],P.dark,[0,y,-.05]);
    for(const side of [-1,1])api.mesh(door,new THREE.TorusGeometry(.16,.025,6,18,Math.PI),P.dark,[side*2.75,3.70,-.05],[0,0,-side*Math.PI/2]);
    const clamps=leaves.map(leaf=>{const y=leaf.userData.side>0?3.54:3.86,clamp=E.inspect(group(door,'bench-door-belt-clamp',[leaf.position.x,y,-.05]),'Belt clamp and leaf hanger link',{sources:['MD07'],description:'Opposite belt runs connect to the two supported leaves.'});box(clamp,[.10,.045,.06],M.copper);box(clamp,[.04,y-3.42,.10],M.steel,[0,-(y-3.42)/2,.03]);return clamp;});
    const operatorCover=group(door,'door-operator-cover');box(operatorCover,[6.2,.45,.5],P.blue,[0,3.65,-.1]);shell(operatorCover);explode(operatorCover,[0,.8,.3]);
    const feedback=box(door,[.16,.18,.08],P.yellow,[1.3,3.35,.2]);feedback.name='door-closed-position-indicator';
    infoBoard(door,'depot-door-service',[4.4,.1,2.1]);
    pipe(door,[[2.9,3.6,0],[3.5,3.6,0],[3.5,.4,1.5],[4.4,.4,2.1]],P.blue,.035);
    animations.push(state=>{
      const opening=1-Math.abs(2*studyPhase(state)-1);
      leaves.forEach((leaf,i)=>{leaf.position.x=leaf.userData.side*(.6+1.25*opening);clamps[i].position.x=leaf.position.x;leaf.getObjectByName('bench-door-guide-roller').rotation.z=-leaf.userData.side*1.25*opening/.08;});
      pulleys.forEach(pulley=>{pulley.rotation.z=1.25*opening/.16;});
      feedback.material=opening<.005?P.yellow:P.dark;door.userData.closedPosition=opening<.005;
    });
    const plugView=alt('sliding-plug');
    const posePlug=buildPlugDoor(plugView,api,E.inspect);
    animations.push(state=>posePlug(studyPhase(state)));
    const hvacView=alt('hvac');
    workArea(hvacView,13,8);
    const hvac=equipmentBench(hvacView,'depot-hvac-service',[-1.6,.1,0],7,3.7);
    const detailedHvac=E.hvac(hvac,{component:'hvac',at:[0,1.04,0],context:'depot'}),unit=detailedHvac.node,fan=detailedHvac.fan;
    plantCabinet(hvacView,'depot-hvac-service',[5.1,.1,1.7],[1.2,2,.8]);
    studyTrace(unit,'depot-hvac-service',[[-3.1,.85,.55],[-1.8,.85,.55],[.2,.85,.55],[3.2,.85,.55]],'hvac-supply-air',C.service);
    animations.push(state=>detailedHvac.animate(studyPhase(state)*5));
    const tractionView=alt('traction');
    workArea(tractionView,13,8);
    const traction=equipmentBench(tractionView,'depot-traction-service',[-1.5,.1,0],7.5,4.3);
    const converter=part(traction,'traction-inverter',[0,1.04,0]);
    box(converter,[6.4,.14,3.3],M.core,[0,.07,0]);
    for(const x of [-2.25,-1.55])cylinder(converter,.3,1.3,P.pale,[x,.79,-.5],null,16);
    for(const [i,x]of [-.45,.65,1.75].entries()){
      const stack=group(converter,'converter-power-module',[x,.79,0]);
      box(stack,[.75,1.3,1.1],P.blue);for(let y=-.5;y<=.5;y+=.16)box(stack,[.85,.045,1.15],M.steel,[0,y,0]);
      box(stack,[.45,.1,.4],M.copper,[0,.75,0]);explode(stack,[.2*i,1.1,.4]);
    }
    const control=group(converter,'converter-control-board',[-2.2,.55,1.05]);
    box(control,[1.5,.05,.7],P.green);for(const x of [-.45,0,.45])box(control,[.18,.08,.2],P.dark,[x,.06,0]);explode(control,[0,.7,1.2]);
    for(const x of [-.5,.5])for(const z of [-.23,.23])cylinder(control,.035,.385,M.steel,[x,-.2175,z],null,8);
    const converterCover=group(converter,'converter-removable-case');box(converter,[6.5,1.7,.08],P.blue,[0,.9,-1.7]);box(converterCover,[6.5,.1,3.5],P.blue,[0,1.8,0]);box(converterCover,[6.5,1.75,.08],P.blue,[0,.9,1.7]);shell(converterCover);explode(converterCover,[0,1.5,0]);
    plantCabinet(tractionView,'depot-traction-service',[5,.1,1.4],[1.4,2.2,1]);
    studyTrace(tractionView,'depot-traction-service',[[-3.7,1.9,1.05],[-3.7,1.3,3],[2.5,1.3,3],[5,1.5,1.9]],'traction-diagnostic-response');
  }

  if(id==='depot-testing') {
    foundation(root,[35,.18,12]);
    const stationary=alt('stationary');track(stationary,19,[0,.1,0]);
    const fixture=part(stationary,'depot-functional-checks');fixture.userData.explorationAssembly='depot-functional-checks';
    const train=vehicle(fixture,[0,.1,0],.95);train.name='functional-test-stationary-vehicle';
    plantCabinet(fixture,'depot-functional-checks',[6.8,.1,2.7],[1.3,2,.9]);
    studyTrace(fixture,'depot-functional-checks',[[1.2,1.4,1.05],[2.3,.35,2.2],[5,.35,2.7],[6.8,1.5,3.2]],'functional-test-measurement');
    infoBoard(stationary,'depot-maintenance-release',[10,.1,2.7]);
    walkway(stationary,[0,.2,2.1],10);
    const movement=alt('movement');
    const road=part(movement,'depot-test-track');road.userData.explorationAssembly='depot-test-track';
    track(road,32,[0,.1,0]);
    for(const x of [-16,16]){
      const end=group(road,'test-road-end-stop',[x,.1,0]);
      for(const z of [-.58,.58])box(end,[.5,.6,.2],M.core,[0,.4,z]);box(end,[.18,.3,1.7],P.red,[0,.85,0]);
    }
    for(const z of [-2.3,2.3]){
      for(const x of [-15,-10,-5,0,5,10,15])cylinder(road,.045,1.1,M.steel,[x,.65,z],null,8);
      pipe(road,[[-15,1.1,z],[15,1.1,z]],M.yellow,.025);
    }
    const moving=vehicle(road,[-7,.1,0],.75);moving.name='separate-test-road-vehicle';
    infoBoard(movement,'depot-functional-checks',[7,.1,4.2]);
    infoBoard(movement,'depot-maintenance-release',[11,.1,4.2]);
    animations.push(state=>{moveVehicle(moving,-7*Math.cos(studyPhase(state)*Math.PI*2),-7);});
  }

  if(id==='depot-overview') {
    const site=part(root,'depot-layout');
    for(const [w,d,x,z] of [[40,23.75,0,-2.625],[18,5.5,-11,12],[4,5.5,18,12],[40,1.75,0,15.625]])
      foundation(site,[w,.61,d],[x,-.195,z]);
    const trackApron=box(site,[20,.031,14.2],F.gravel,[8,.126,.9]);trackApron.renderOrder=-96;
    for(const [w,d,x,z] of [[22, .40,6.2,9.05],[22,.40,6.2,14.95],[1.8,5.5,-3,12],[1.2,5.5,16.62,12]])
      box(site,[w,.034,d],F.concrete,[x,.126,z]).renderOrder=-96;
    for(const z of [9.27,14.35])for(let x=-3.7;x<17;x+=2)
      box(site,[1.24,.009,.038],F.paint,[x,.155,z]);
    F.road(site,0,9.0,36,1.0);
    for(const [x,z] of [[-17,10],[-6,8],[5,8],[16,8],[18,14]])F.yardMast(site,x,z);
    const mainline=part(site,'depot-network-boundary');
    for(const z of [-12,-9.5])track(mainline,39,[0,.13,z]);
    railBranch(site,[[-18,.13,-9.5],[-15,.13,-8.5],[-11,.13,-5],[18,.13,-5]],'depot-reception');
    boundary(site,-14.5,-6.9,4.5);
    const throat=part(site,'depot-throat');
    for(const [n,z]of [-.8,2.6,6].entries()) {
      railBranch(throat,[[-11+n*2,.13,-5],[-8+n*2,.13,-3],[3,.13,z],[4,.13,z]],'depot-yard-points');
      const road=part(site,'depot-stabling');track(road,14,[11,.13,z]);stabledSet(road,10.8,z);buffer(road,[18,.13,z]);
    }
    const reception=part(site,'depot-reception');vehicle(reception,[-4,.13,-5],.64);
    const hall=part(site,'depot-maintenance-road',[7,.13,12]);
    const hallRoof=F.serviceHall(hall,18,5.5,4.65,[0]);
    shell(hallRoof);explode(hallRoof,[0,2,0]);
    railBranch(site,[[-11,.13,-5],[-10,.13,2],[-7,.13,11],[-5,.13,12],[-2,.13,12]],'depot-throat');
    track(hall,18,[0,0,0],{sleeperGap:[-8,8]});vehicle(hall,[1,0,0],.72);
    const wash=shed(site,'depot-wash-plant',[-12,.13,7],5,4,3.4);
    track(wash,6);for(const x of [-1.5,1.5])for(const z of [-1.3,1.3])cylinder(wash,.23,2.4,P.brush,[x,1.5,z],null,12);
    railBranch(site,[[-11,.13,-5],[-15,.13,-1],[-17,.13,6],[-15,.13,7]],'depot-throat');
    const store=shed(site,'depot-stores',[-10,.13,13],6,4,3.2);shelves(store,[0,0,0]);
    const planning=shed(site,'depot-work-planning',[-2,.13,1.4],4,3.3,2.7);screen(planning,1.1,.7,[0,1.4,0]);box(planning,[2,.12,.8],P.pale,[0,.9,.1]);
    plantCabinet(site,'depot-facility-power',[18,.13,11],[1.3,2.4,1.7]);
    infoBoard(site,'depot-controller',[-17,.2,-2.4],'track');
    signal(site,[-9,.2,-6.5]);
    walkway(site,[7,.2,8.4],19,'depot-layout');
    const emphasis=group(site,'stabling-emphasis');
    for(const z of [-.8,2.6,6])box(emphasis,[14,.03,2.35],new THREE.MeshBasicMaterial({color:C.service,transparent:true,opacity:.12,depthWrite:false}),[11,.26,z]);
    animations.push(state=>{emphasis.visible=chosen(state)==='night';});
    path(site,[[-17,1.4,-2.4],[-10,1.4,-5],[0,1.4,-5]],C.signal);
  }
  if(id==='depot-yard') {
    const site=part(root,'depot-throat');foundation(site,[31,.58,21],[0,-.20,-.5]);
    const apron=box(site,[30,.035,15.8],F.gravel,[0,.09,-.45]);apron.renderOrder=-96;
    F.road(site,0,8.5,29,1.0);
    box(site,[29,.03,1.68],F.concrete,[0,.094,7.6]).renderOrder=-97;
    for(const z of [-7.9,-6.9])box(site,[29,.025,.16],F.concrete,[0,.108,z]).renderOrder=-95;
    const hall=part(site,'depot-maintenance-road',[3,.10,-14.25]);
    hall.name='yard-through-shed';
    shell(F.serviceHall(hall,19,6.65,4.95,[-1.51,1.51]));
    // The apron stops at the portals. The recessed work surfaces inside
    // are not filled by a second site-wide floor mesh.
    for(const [cx,w] of [[-12.45,11.9],[14.4,3.8]]){
      box(site,[w,.56,6.65],F.gravel,[cx,-.194,-14.25]).renderOrder=-97;
    }
    for(const z of [-1.51,1.51])
      track(hall,31.8,[-5.15,0,z],{sleeperGap:[-3.35,13.65]});
    const shedTrain=vehicle(hall,[-14.1,0,1.51],.66);
    shedTrain.name='hall-arrival-vehicle';

    for(const x of [-10,0,11])F.yardMast(site,x,8.0);
    track(site,31,[0,.1,-7.6]);
    railBranch(site,[[-14,.1,-7.6],[-11,.1,-7],[-6,.1,-4.2],[14,.1,-4.2]],'depot-reception');
    boundary(site,-10,-5.8,5);
    const yard=part(site,'depot-stabling');
    const blades=[];
    for(const [i,z]of [-.8,2.5,5.8].entries()) {
      railBranch(site,[[-7+i*2,.1,-4.2],[-4+i*2,.1,-2],[0,.1,z],[1,.1,z]]);
      track(yard,13,[7.5,.1,z]);buffer(yard,[14,.1,z]);
      const machine=part(site,'depot-yard-points',[-5+i*2,.1,-3.2]);
      box(machine,[.72,.24,.55],F.seam,[0,.11,0]);
      box(machine,[.76,.055,.59],F.zinc,[0,.26,0]);
      for(const x of [-.27,.27])for(const z of [-.2,.2])cylinder(machine,.022,.022,M.steel,[x,.297,z],null,8);
      // Model the linkage between sleepers, below the rail heads.
      pipe(machine,[[0,.095,0],[0,.095,-1.49],[0,.095,-2.32]],M.steel,.022);
      const switchEnd=part(site,'depot-yard-points',[-7+i*2,.1,-4.2]);
      for(const side of [-1,1]){
        const blade=group(switchEnd,'yard-switch-blade',[.08,.29,side*.51]);
        box(blade,[1.65,.07,.06],M.aluminum,[.825,0,0]);blade.userData.roadIndex=i;blades.push(blade);
      }
      walkway(site,[7.3,.17,z+1.3],13,'depot-stabling');
    }
    vehicle(yard,[6,.1,5.8],.75);
    infoBoard(site,'depot-controller',[-10,.2,3.2],'track');
    signal(site,[-8,.15,-5.4]);signal(site,[-1,.15,.5]);
    const arrival=alt('reception');
    const incoming=part(arrival,'depot-reception');
    const arriving=vehicle(incoming,[-2,.1,-4.2],.75);arriving.name='yard-reception-vehicle';
    const departure=alt('dispatch');
    const outbound=part(departure,'depot-dispatch');
    const leaving=vehicle(outbound,[9,.1,-.8],.75);leaving.name='yard-dispatch-vehicle';
    infoBoard(departure,'depot-dispatch',[10,.2,.7],'rows');
    const handover=alt('handover');
    const work=part(handover,'depot-work-handover');work.userData.explorationAssembly='depot-work-handover';
    const assigned=vehicle(work,[6,.1,2.5],.75);assigned.name='handover-stationary-vehicle';
    infoBoard(work,'depot-work-handover',[11.5,.2,3.9],'rows');
    const workBoundary=group(work,'separate-work-road-boundary',[1.8,.1,2.5]);workBoundary.rotation.y=Math.PI/2;
    zoneFence(workBoundary,'depot-personnel-protection',[0,.15,0],2.8);
    path(handover,[[-10,1.6,3.2],[-4,2,7.5],[8,2,7.5],[11.5,1.6,3.9]],C.signal);
    animations.push(state=>{
      const destination=chosen(state)==='handover'?1:chosen(state)==='dispatch'?0:-1;
      blades.forEach(blade=>blade.rotation.y=blade.userData.roadIndex===destination?-.32:0);
      // Cars only animate on separate clear straight segments. The arrows, not
      // the animated cars, show the connection through the yard throat.
      const time=studyPhase(state);
      const f=Math.max(0,Math.min(1,(time-.08)/.70)), travel=f*f*(3-2*f);
      const workshopTime=Math.max(0,Math.min(1,time/.83));
      moveVehicle(shedTrain,chosen(state)==='hall-arrival'?-14.1+14.6*(workshopTime**2*(3-2*workshopTime)):.50,-14.1);
      moveVehicle(arriving,-2+7*travel,-2);
      moveVehicle(leaving,9-3*travel,9);
    });
    path(arrival,[[-14,.8,-7.6],[-10,.8,-6],[-6,.8,-4.2],[5,.8,-4.2]],C.service);
    path(departure,[[8,.8,-.8],[1,.8,-.8],[-5,.8,-3.3],[-9,.8,-5.5],[-14,.8,-7.6]],C.signal);
  }
  if(id==='depot-train-fit'){
    const sources=['N-OMC-FIT','N-OMC-FRAME'];
    // Fictional dimensions. The two arrangements keep the same vehicle,
    // staging motion and near building datum. Only the far end changes.
    const base=group(root,'train-fit-fixed-datum');
    for(const name of ['short','long']){
      const longer=name==='long',v=alt(name), far=longer?8.5:5.45, west=-8.2, span=far-west, cx=(far+west)/2;
      const hall=E.inspect(part(v,'depot-train-fit'),'Inspection shed and pit',{sources});
      hall.userData.explorationAssembly='depot-train-fit';
      const plinth=(p,n,size,xyz,material=F.concrete)=>{
        const m=box(p,size,material,xyz);m.name=n;m.renderOrder=-104;return m;
      };
      const tracks=[-2.05,2.05], pitHalf=.80, near=-6.4, innerFar=longer?7.75:4.85;
      const cut=[[-5.1,tracks[0]-pitHalf],[tracks[0]+pitHalf,tracks[1]-pitHalf],[tracks[1]+pitHalf,5.1]];
      for(const [a,b]of cut)plinth(hall,'fit-concrete-walkway',[span,.94,b-a],[cx,-.34,(a+b)/2]);
      plinth(hall,'fit-exit-apron',[1.18,.14,10.18],[far+.59,.022,0]);
      const openings=[];
      for(const z of tracks){
        const pit=E.inspect(group(hall,'fit-inspection-pit',[0,0,z]),'Recessed inspection pit',{sources,description:'A recessed work surface extends under the stationary train. Compare the front and rear axles with its ends.'});
        pit.userData.envelope=[near,innerFar]; openings.push(pit);
        plinth(pit,'fit-pit-floor',[innerFar-near,.15,1.6],[(near+innerFar)/2,-.93,0],F.seam);
        plinth(pit,'fit-pit-end-west',[near-west,.94,1.6],[(near+west)/2,-.34,0]);
        plinth(pit,'fit-pit-end-east',[far-innerFar,.94,1.6],[(innerFar+far)/2,-.34,0]);
        const tr=track(hall,span+9.2,[cx-3.6,.075,z],{sleeperGap:[near-(cx-3.6),innerFar-(cx-3.6)]});
        tr.name='fit-continuous-rails';
        for(const side of [-1,1]){
          plinth(pit,'fit-rail-bearing-shoulder',[innerFar-near,.72,.33],[(near+innerFar)/2,-.17,side*.718],F.concrete);
          box(pit,[innerFar-near,.024,.14],F.amber,[(near+innerFar)/2,.145,side*.89]);
          box(pit,[innerFar-near,.045,.055],F.zinc,[(near+innerFar)/2,-.32,side*.788]);
          for(let x=near+.36;x<innerFar-.14;x+=.94)box(pit,[.52,.047,.044],P.pale,[x,-.40,side*.79]);
        }
      }
      const exterior=group(hall,'fit-distant-cladding',[cx,0,0]);F.inspectionExterior(exterior,span,10.2,5.34);
      const shellRoof=group(hall,'fit-inspection-roof',[cx,0,0]);F.roof(shellRoof,span+.30,10.5,5.4,{spacing:1.62});shell(shellRoof);
      const pearl=mat(0xdfdddd,.72,.11), crane=mat(0xcfa044,.65,.15);
      const structure=E.inspect(group(hall,'fit-white-portal-frames'),'Portal frame and high-level services',{sources,description:'The operator photograph shows light steel frames, upper glazing, and yellow overhead members above two working roads.'});
      for(const x of [west+.24,west+span*.34,west+span*.67,far-.22]){
        for(const z of [-4.92,4.92]){
          box(structure,[.13,5.32,.18],pearl,[x,2.7,z]);
          box(structure,[.28,.18,.30],F.seam,[x,.18,z]);
        }
        box(structure,[.15,.17,9.9],pearl,[x,4.98,0]);
        for(const side of [-1,1])box(structure,[.12,.10,1.56],pearl,[x,4.57,side*4.48],[side*.65,0,0]);
      }
      // End wall has separate rail-level doorways and overhead glazing.
      for(const x of [west+.08,far-.08]){
        for(const z of [-4.42,0,4.42])box(structure,[.13,3.65,z===0?1.28:1.37],F.zinc,[x,1.97,z]);
        box(structure,[.13,1.53,10.1],pearl,[x,4.60,0]);
        for(const z of [-3.95,-2.38,-.8,.8,2.38,3.95]){
          box(structure,[.16,.49,1.48],F.glass,[x,4.76,z]);
          box(structure,[.18,.08,1.22],pearl,[x,4.76,z],[.45,0,0]);
        }
      }
      for(const z of [-4.52,4.52]){
        box(structure,[span-.6,.19,.15],crane,[cx,4.32,z]);
        for(const x of [west+.5,far-.5])box(structure,[.17,3.85,.17],crane,[x,2.47,z]);
      }
      box(structure,[.23,.25,9.08],crane,[west+span*.63,4.47,0]);
      for(const x of [west+2.2,far-2.1])for(const z of [-3.95,3.95]){
        cylinder(structure,.25,.20,F.seam,[x,3.25,z],[Math.PI/2,0,0],24);
        box(structure,[1.32,.05,.09],F.seam,[x-.30,3.48,z]);
      }
      const train=group(v,'fit-two-car-vehicle',[-7,0,tracks[0]]);
      for(const x of [-2.86,2.86])vehicle(train,[x,.075,0],.51);
      box(train,[.30,.88,.91],P.dark,[0,.95,0]);
      const dimension=group(hall,'fit-end-witnesses');
      for(const x of [near,innerFar]){
        for(const side of [-1,1])box(dimension,[.10,.019,.42],crane,[x,.17,tracks[0]+side*1.49]);
      }
      const rear=box(dimension,[.14,.065,.55],new THREE.MeshBasicMaterial({color:0x2378b3}),[0,1.74,tracks[0]+1.27]);rear.name='fit-rear-axle-witness';
      const lead=box(dimension,[.14,.065,.55],new THREE.MeshBasicMaterial({color:longer?0x2378b3:0xeb8c24}),[0,1.74,tracks[0]+1.27]);lead.name='fit-lead-axle-witness';
      // Two paired car bodies retain the same length and same wheel poses.
      animations.push(state=>{
        const u=Math.max(0,Math.min(1,(studyPhase(state)-.1)/.74));
        const x=-7+8.3*u*u*(3-2*u);
        moveVehicle(train,x,-7);
        lead.position.x=x+2.86+3.73*.51;
        rear.position.x=x-2.86-3.73*.51;
        dimension.visible=u>=.9999;
      });
      hall.userData.functionalPaths=[{id:'fit-envelope',label:'Pit coverage, not just roof length',description:'Compare the nose and rear with the building ends, and place every axle over the pit when the train stops.',steps:[{label:'Pit',nodeName:openings[0].name},{label:'Hall structure',nodeName:structure.name}],sources}];
    }
    const approach=box(base,[8.2,.12,10.18],F.concrete,[-12.3,.032,0]);approach.name='fit-approach-apron';approach.renderOrder=-105;
  }
  if(id==='depot-maintenance') {
    root.position.y=1.3;
    const hall=shed(root,'depot-maintenance-road',[0,0,0],21,12,5.6,{floor:false});
    roofAccess(hall);
    plantCabinet(hall,'depot-energy-isolation',[-8,0,-4.4],[1.1,1.7,.7]);
    infoBoard(hall,'depot-personnel-protection',[-8,0,4.4]);
    for(const z of [-5.4,5.4])box(hall,[20,.045,.08],M.yellow,[0,.16,z]);
    const inspection=alt('inspection');
    serviceFloor(inspection,{width:12,depth:1.6});
    const pit=part(inspection,'depot-inspection-pit');
    foundation(pit,[12,.14,1.24],[0,-1.1,0]);
    for(const z of [-.74,.74]) {
      box(pit,[12,1.05,.13],P.floor,[0,-.55,z]);
      pipe(pit,[[-5.6,-.35,z*.8],[5.6,-.35,z*.8]],P.water,.025);
      for(const x of [-4,-1,2,5])box(pit,[.5,.08,.03],P.pale,[x,-.35,z*.87]);
    }
    for(const side of [-1,1])for(let step=0;step<5;step++)box(pit,[.27,.12,.9],P.pale,[side*(5.65-step*.23),-.98+step*.22,0]);
    track(pit,13,[0,0,0],{sleeperGap:[-6,6]});
    vehicle(inspection,[0,0,0],.95);
    const tools=part(inspection,'depot-maintenance-road',[6.6,.1,2.2]);
    box(tools,[1,.9,.7],P.red,[0,.45,0]);for(const y of [.2,.4,.6])box(tools,[.7,.035,.035],M.steel,[0,y,.37]);
    const lifting=alt('lifting');
    const removedBogieX=-3.1*.95;
    // The front section is removed so the learner can see the lowered bogie
    // and transverse carrier. This is a section through the facility floor.
    serviceFloor(lifting,{x:removedBogieX,z:2.225,width:4.3,depth:7.55});
    track(lifting,13,[0,0,0],{sleeperGap:[removedBogieX-2.15,removedBogieX+2.15],railGap:[removedBogieX-2.15,removedBogieX+2.15]});
    const supported=vehicle(lifting,[0,0,0],.95,{omitBogieAt:-3.1});
    supported.name='supported-vehicle-one-bogie-removed';supported.userData.removedBogieX=removedBogieX;
    const supports=part(lifting,'depot-bogie-drop');
    supports.name='stationary-carbody-supports';
    for(const x of [-5.45,-.42])for(const z of [-1.35,1.35]) {
      const base=box(supports,[.6,.14,.65],M.core,[x,.1,z]);base.name='carbody-support-base';
      box(supports,[.25,.65,.28],P.yellow,[x,.45,z]);
      const head=box(supports,[.8,.14,.65],M.steel,[x+(x<-3?.35:-.23),.8045,z>0?1.15:-1.15]);
      head.name='carbody-support-head';
    }
    const aperture=part(lifting,'depot-bogie-drop',[removedBogieX,0,0]);
    aperture.name='aligned-bogie-drop-aperture';aperture.userData.vehicleBogieX=removedBogieX;
    foundation(aperture,[4.3,.12,7.5],[0,-1.13,2.2]);
    const guides=group(aperture,'transverse-bogie-transfer-guides');
    for(const x of [-1.7,1.7]){const rail=box(guides,[.1,.08,7.1],M.steel,[x,-.98,2.2]);rail.name='bogie-transfer-guide-rail';}
    for(const z of [-1.25,0,1.5,3,4.5,5.6]){const tie=box(guides,[3.8,.08,.16],P.floor,[0,-1.05,z]);tie.name='bogie-transfer-guide-support';}
    const carrier=group(aperture,'bogie-drop-transfer-carrier',[0,-.86,0]);
    const carrierFrame=foundation(carrier,[3.1,.06,2.65],[0,-.095,0]);carrierFrame.name='bogie-carrier-base-frame';
    for(const z of [-1.1,1.1]){
      box(carrier,[3.5,.1,.18],M.core,[0,-.025,z]);
      cylinder(carrier,.04,3.4,M.steel,[0,.04,z],[0,0,Math.PI/2],10);
    }
    for(const x of [-1.7,1.7])for(const z of [-1.1,1.1]){
      box(carrier,[.17,.13,.17],M.core,[x,-.005,z]);
      const wheel=cylinder(carrier,.12,.1,M.steel,[x,.04,z],[0,0,Math.PI/2],10);
      wheel.name='bogie-carrier-wheel';wheel.userData.wheelRadius=.12;
    }
    const deck=group(carrier,'bogie-drop-lift-deck',[0,.61,0]);
    const deckSlab=foundation(deck,[3.1,.13,2.65]);deckSlab.name='bogie-drop-deck-slab';
    for(const z of [-.58,.58])box(deck,[3,.08,.1],M.steel,[0,.12,z]);
    const liftStages=[];
    for(const x of [-1.12,1.12])for(const z of [-.9,.9]){
      const outer=cylinder(carrier,.115,.22,P.blue,[x,.045,z],null,10);outer.name='bogie-deck-outer-stage';
      const middle=cylinder(carrier,.085,.22,M.steel,[x,.045,z],null,10);
      const inner=cylinder(carrier,.055,.22,M.aluminum,[x,.045,z],null,10);
      middle.name='bogie-deck-middle-stage';inner.name='bogie-deck-support';
      liftStages.push({middle,inner});
    }
    const lowered=bogieAssembly(deck,[0,.18,0]);lowered.name='lowered-vehicle-bogie';lowered.userData.removedFromVehicleX=removedBogieX;
    zoneFence(lifting,'depot-bogie-drop',[removedBogieX,.15,-2],4.6);
    animations.push(state=>{
      // Start with a separated, supported bogie below its original position.
      // The rail-borne carrier stays on its guides as its deck lowers. Only
      // then does the carrier traverse; the return completes before raising.
      const t=Math.max(0,Math.min(5,Number(state.phase||0)));
      const loweredFraction=Math.min(1,t);
      carrier.position.set(0,-.86,0);
      deck.position.y=.61-.39*loweredFraction;
      if(t>1&&t<=4)carrier.position.z=(t-1)*1.4;
      else if(t>4&&t<=5)carrier.position.z=4.2;
      const extension=deck.position.y-.22;
      for(const {middle,inner}of liftStages){middle.position.y=.045+extension/2;inner.position.y=.045+extension;}
    });
    const jacks=alt('jacks');foundation(jacks,[21,.18,12]);track(jacks,13,[0,0,0]);
    const raised=vehicle(jacks,[0,0,0],.95);raised.name='raised-body-with-bogies-at-rail-level';
    const liftedBody=raised.children.find(n=>n.userData.component==='carbody'),saddles=[];
    const bodyBottom=raised.position.y+.76*.95,saddleStart=bodyBottom-.11;
    for(const x of [-4.5,4.5])for(const z of [-1.35,1.35])saddles.push(liftingColumn(jacks,x,z,saddleStart).saddle);
    animations.push(state=>{
      const phase=Math.max(0,Math.min(1,Number(state.phase||0)/5)),lift=1.8*phase*phase*(3-2*phase);
      liftedBody.position.y=lift/.95;for(const saddle of saddles)saddle.position.y=saddleStart+lift;
    });
    infoBoard(jacks,'depot-lifting-jacks',[7,.1,2.5]);
    const lathe=alt('wheel-lathe');serviceFloor(lathe,{x:-3,width:3.8,depth:3.3});
    track(lathe,13,[0,0,0],{sleeperGap:[-4.9,-1.1],railGap:[-3.9635,-3.1235]});workshopLathe(lathe,vehicle(lathe,[0,0,0],.95));
  }
  if(id==='depot-workshop') {
    root.position.y=1.3;
    shed(root,'depot-bogie-workshop',[0,0,0],21,12,5.9,{floor:false});
    overheadHandling(root);
    trolley(root,[7,.1,3.6]);
    const shopContext=[...root.children];
    animations.push(state=>shopContext.forEach(node=>node.visible=!['cartridge','u2000'].includes(state.variant)));
    const lathe=alt('lathe');serviceFloor(lathe,{x:-3,width:3.8,depth:3.3});
    track(lathe,15,[0,0,0],{sleeperGap:[-4.9,-1.1],railGap:[-3.9635,-3.1235]});workshopLathe(lathe,vehicle(lathe,[0,0,0],.95));
    const reference=alt('u2000');
    const latheReferencePose=buildLatheReference(reference,api,E);
    animations.push(state=>{if(state.variant==='u2000')latheReferencePose(studyPhase(state));});
    const removed=alt('wheelset');foundation(removed,[21,.18,12]);
    supportedWheelset(removed);
    const gauge=part(removed,'depot-wheelset',[1.4,.1,1.15]);
    box(gauge,[.6,.1,.8],M.core,[0,.06,0]);box(gauge,[.12,1.8,.15],P.blue,[0,.95,0]);
    box(gauge,[1,.12,.15],M.steel,[-.45,1.8,0]);box(gauge,[.18,.28,.2],P.red,[-.9,1.65,0]);
    infoBoard(removed,'depot-wheelset',[3.5,.1,2.7]);
    const cartridge=alt('cartridge');
    const spinCartridge=buildCartridgeAxle(cartridge,api,E);
    animations.push(state=>spinCartridge(studyPhase(state)));
    const ndt=alt('ndt');foundation(ndt,[21,.18,12]);
    const inspection=part(ndt,'depot-wheelset-inspection');inspection.userData.explorationAssembly='depot-wheelset-inspection';
    const examined=supportedWheelset(inspection);
    const probe=group(inspection,'wheelset-axial-inspection-probe',[0,.1,0]);
    box(probe,[.8,.12,1.1],P.blue,[0,.08,2.6]);
    box(probe,[.13,1.08,.16],M.steel,[0,.68,2.6]);
    cylinder(probe,.23,.6,P.blue,[0,1.15,2.34],[Math.PI/2,0,0],16);
    const tip=cylinder(probe,.1,.14,P.water,[0,1.15,1.97],[Math.PI/2,0,0],12);tip.name='wheelset-probe-tip';
    infoBoard(inspection,'depot-wheelset-inspection',[4,.1,2.7]);
    studyTrace(inspection,'depot-wheelset-inspection',[[0,1.25,2.7],[1.2,.4,3],[3,.4,3],[4,1.6,2.7]],'wheelset-inspection-record');
    animations.push(state=>{
      const turn=studyPhase(state)*Math.PI*2;examined.rolling.rotation.z=turn;
      examined.p.traverse(n=>{if(n.name==='wheelset-support-roller')n.rotation.y=-turn*5;});
    });
    const bogies=alt('bogie');foundation(bogies,[21,.18,12]);
    const stand=part(bogies,'depot-bogie-workshop',[-2,.1,0]);
    box(stand,[3.3,.18,2.4],P.blue,[0,.9,0]);
    for(const x of [-1.2,1.2])for(const z of [-.85,.85])box(stand,[.18,.9,.18],M.steel,[x,.45,z]);
    bogieAssembly(stand,[0,1,0]);
    const spare=part(bogies,'depot-bogie-workshop',[4,.1,-2.3]);bogieAssembly(spare);box(spare,[2.8,.1,2],P.floor,[0,.05,0]);
    const bench=part(bogies,'depot-bogie-workshop',[-5,.1,3.4]);
    box(bench,[3,.13,1.3],P.pale,[0,1.1,0]);for(const x of [-1.25,1.25])box(bench,[.1,1.1,1],M.core,[x,.55,0]);
    cylinder(bench,.24,.45,M.steel,[.7,1.41,0],[Math.PI/2,0,0],14);box(bench,[.55,.28,.5],P.red,[-.7,1.3,0]);
    for(const x of [-7,-3,1,5])box(bogies,[2.5,.03,.07],M.yellow,[x,.22,4.6]);
  }
  if(id==='depot-wash') {
    foundation(root,[30,.2,14]);track(root,29,[0,.12,0]);
    const wash=part(root,'depot-wash-plant');
    const drive=alt('wash'),mobile=alt('mobile'),recoveryView=alt('recovery');
    function brushUnit(parent,x,z,height=2.8) {
      const rotor=group(parent,'wash-brush-rotor',[x,1.72,z]);cylinder(rotor,.28,height,P.brush,[0,0,0],null,14);
      for(let i=0;i<8;i++){const row=group(rotor,'brush-row');row.rotation.y=i*Math.PI/4;box(row,[.055,height-.12,.18],P.green,[0,0,.27]);}
      return rotor;
    }
    const fixed=part(drive,'depot-wash-plant');
    for(const x of [-3,3]){
      for(const z of [-1.55,1.55])box(fixed,[.14,3.6,.14],P.blue,[x,1.8,z]);
      box(fixed,[.18,.18,3.3],P.blue,[x,3.6,0]);
    }
    const fixedBrushes=[];for(const x of [-2.7,2.7])for(const z of [-1.3,1.3])fixedBrushes.push(brushUnit(fixed,x,z));
    const entry=-9.25,exit=8.1;
    const movingTrain=vehicle(drive,[entry,.12,0],.86);movingTrain.name='drive-through-moving-train';
    const still=vehicle(mobile,[0,.12,0],.86);still.name='gantry-stationary-train';
    const gantry=part(mobile,'depot-wash-gantry');gantry.name='travelling-wash-gantry';
    const gantryWheels=[], mobileBrushes=[], washRails=part(mobile,'depot-wash-plant');
    for(const z of [-1.85,1.85]) {
      const face=Math.sign(z), side=group(gantry,'wash-side-gantry',[0,0,z]);
      box(side,[1.1,.20,.44],F.seam,[0,.57,0]).name='wash-carriage-frame';
      box(side,[.19,2.86,.18],F.zinc,[0,2.08,0]);
      roundedPanel(side,.5,.57,.36,P.blue,[.18,2.78,face*.04],.035).name='wash-drive-cover';
      box(side,[.27,.13,.76],F.zinc,[0,3.24,-face*.27]).name='wash-cantilever-arm';
      const head=group(side,'wash-side-brush-support',[0,0,-face*.54]);
      const brush=brushUnit(head,0,0,2.54);mobileBrushes.push(brush);
      cylinder(head,.075,.32,M.steel,[0,3.04,0],null,12).name='wash-brush-drive-shaft';
      pipe(side,[[.15,.67,face*.12],[.15,2.65,face*.12],[.22,3.08,-face*.43],[.22,.47,-face*.43]],M.steel,.027).m.name='wash-nozzle-manifold';
      for(const y of [.68,1.22,1.76,2.30,2.84]){
        cylinder(side,.033,.095,F.zinc,[.22,y,-face*.46],[Math.PI/2,0,0],10).name='wash-spray-nozzle';
      }
      for(const x of [-.35,.35]){
        const wheel=group(side,'gantry-running-wheel',[x,.355,0]);
        cylinder(wheel,.14,.1,M.steel,[0,0,0],[Math.PI/2,0,0],14);
        box(wheel,[.20,.018,.012],M.copper,[0,0,face*.06]);gantryWheels.push(wheel);
      }
      box(washRails,[14,.09,.075],M.steel,[0,.17,z]).name='wash-equipment-running-rail';
    }
    const fixedCopy=part(recoveryView,'depot-wash-plant');
    for(const z of [-1.55,1.55])box(fixedCopy,[.14,3.4,.14],P.blue,[-3,1.7,z]);
    box(fixedCopy,[.15,.15,3.3],P.blue,[-3,3.4,0]);vehicle(recoveryView,[-1.4,.12,0],.86);
    const spray=part(wash,'depot-wash-pump');spray.name='fixed-wash-portal';
    tube(spray,[[-4.2,.65,-2],[-4.2,3.4,-2],[-4.2,3.4,2],[-4.2,.2,2]],.075,P.water,{segments:24,straight:true});
    for(const z of [-1,0,1])cylinder(spray,.065,.15,M.steel,[-4.2,3.27,z],null,8);
    const pump=part(root,'depot-wash-pump',[6,.2,-3.8]);box(pump,[2.8,.15,1.5],M.core,[0,.1,0]);
    for(const x of [-.75,.65]){cylinder(pump,.24,.55,P.blue,[x,.5,0],[0,0,Math.PI/2],14);box(pump,[.5,.16,.6],M.steel,[x,.23,0]);}
    plantCabinet(pump,'depot-wash-pump',[1.1,.2,.5],[.55,1.1,.45]);
    const tanks=[];for(const x of [-2,0,2])tanks.push(waterTank(root,[x+5,.2,4.4]));
    const drain=part(root,'depot-drainage',[0,.12,2.65]);box(drain,[15,.17,.7],P.dark);
    for(let x=-7.2;x<7.3;x+=.35)box(drain,[.055,.035,.63],M.steel,[x,.1,0]);
    // Runoff starts at the collection channel. The recovered-water main
    // crosses below track, clear of the vehicle and both gantry carriages.
    const reuse=[[7,1.4,4.4],[9,1.4,4.4],[9,-.1,4.4],[9,-.1,-3.8],[9,.65,-3.8],[6,.65,-3.8]];
    pipe(root,[[0,.19,2.65],[3,.22,4.4],[3,1.4,4.4]],P.water,.08);
    tube(root,reuse,.075,P.water,{segments:40,straight:true}).m.name='wash-reuse-main';
    tube(spray,[[6,.65,-3.8],[-4.2,.65,-3.8],[-4.2,.65,-2]],.07,P.water,{segments:16,straight:true});
    const fresh=part(root,'depot-wash-pump',[9,.2,-5.7]);box(fresh,[1.1,.08,1.1],P.floor);pipe(fresh,[[0,0,0],[0,1.1,0],[-3,1.1,1.9]],M.steel,.055);
    const residual=part(root,'depot-drainage',[7,.25,4.4]);pipe(residual,[[0,.3,0],[3,.3,0],[3,-.25,1.9]],P.red,.06);
    animations.push(state=>{
      const phase=studyPhase(state),travel=(1-Math.cos(phase*Math.PI*2))/2;
      spray.visible=chosen(state)!=='mobile';
      moveVehicle(movingTrain,entry+(exit-entry)*(1-Math.cos(Math.PI*phase))/2,entry);
      gantry.position.x=-4.5+travel*9;
      for(const wheel of gantryWheels)wheel.rotation.z=-travel*9/.14;
      for(const brush of [...fixedBrushes,...mobileBrushes])brush.rotation.y=phase*Math.PI*8;
      for(const {lid}of tanks)lid.visible=chosen(state)!=='recovery';
    });
    path(root,[[3,1.5,4.4],[5,2.6,4.4],...reuse],C.negative,['recovery']);
    path(root,[[-4.2,3.2,1],[-4.2,.3,2.65],[0,.3,2.65],[3,.6,4.4]],C.negative,['wash','recovery']);
  }
  if(id==='depot-utilities') {
    foundation(root,[21,.2,14]);
    const electrical=part(root,'depot-facility-power',[-6,.15,-2]);
    plantCabinet(electrical,'depot-facility-power',[0,0,0],[1.4,2.6,1]);
    plantCabinet(electrical,'depot-facility-power',[1.8,0,0],[1.4,2.6,1]);
    box(electrical,[4,.13,.65],M.core,[.9,2.9,0]);
    for(const x of [-.3,.3,1.5,2.1])pipe(electrical,[[x,2.6,0],[x,3.4,0],[x,3.4,2.2]],M.copper,.035);
    const air=part(root,'depot-compressed-air',[.7,.15,-2]);
    cylinder(air,.65,2.5,P.blue,[0,1.35,0],null,16);cylinder(air,.68,.1,M.steel,[0,2.63,0],null,16);
    box(air,[1.5,1,1.1],P.dark,[2,.6,0]);cylinder(air,.24,.6,M.steel,[2,1.2,0],[0,0,Math.PI/2],12);
    box(air,[.7,1.2,.7],P.pale,[3.5,.7,0]);
    pipe(air,[[2,1.1,0],[1.2,1.4,0],[0,1.4,0],[0,2.9,0],[3.5,2.9,0],[3.5,1.4,0]],P.water,.06);
    pipe(air,[[3.5,1.4,0],[3.5,3.4,0],[3.5,3.4,6.2],[-7,3.4,6.2]],P.water,.055);
    const vent=part(root,'depot-ventilation',[-4,.15,3.4]);
    box(vent,[2.5,.2,1.8],P.floor,[0,2.4,0]);box(vent,[.6,1,.6],M.steel,[0,3,0]);
    box(vent,[5,.6,.6],M.steel,[2.4,3.5,0]);
    const fan=cylinder(vent,.5,.35,P.dark,[5,3.5,0],[0,0,Math.PI/2],16);
    for(let i=0;i<4;i++)box(vent,[.05,.7,.13],M.steel,[5.2,3.5,0],[i*Math.PI/4,0,0]);
    const safety=part(root,'depot-fire-security',[-8,.15,4.6]);
    plantCabinet(safety,'depot-fire-security',[0,0,0],[.7,1.1,.35]);box(safety,[.11,3,.11],M.steel,[0,1.5,0]);
    cylinder(safety,.13,.07,P.pale,[.5,3,0],null,12);box(safety,[.42,.18,.2],P.dark,[-.25,2.8,0],[0,.35,0]);
    const drain=part(root,'depot-drainage',[2,.17,4.8]);box(drain,[12,.16,.8],P.dark);
    for(let x=-5.7;x<6;x+=.4)box(drain,[.06,.035,.7],M.steel,[x,.1,0]);
    pipe(drain,[[4,-.05,0],[4,-.45,0],[7,-.45,0],[7,-.45,-3]],P.red,.09);
    const supply=part(root,'depot-drainage',[6,.1,2]);waterTank(supply,[0,0,0],.5,1.5,'depot-drainage');
    pipe(supply,[[0,1,0],[1.5,1,0],[1.5,.2,-4.7]],P.water,.065);
    path(root,[[-6,2,-2],[-6,3.6,-2],[-6,3.6,4],[-3,1.2,4]],C.positive,['services']);
    path(root,[[6,1.1,2],[6,1.1,4.8],[4,.4,4.8],[9,.4,4.8]],C.negative,['water']);
  }
  if(id==='depot-support') {
    const room=shed(root,'depot-stores',[0,0,0],22,14,4.8);
    shelves(room,[-6,.1,-3.8]);shelves(room,[-1,.1,-3.8]);shelves(room,[-6,.1,.1]);
    const receiving=part(room,'depot-stores',[-8,.1,4]);
    for(const x of [-.65,0,.65])box(receiving,[.15,.18,1.6],M.core,[x,.13,0]);
    box(receiving,[1.8,.12,1.6],P.floor,[0,.28,0]);box(receiving,[1.3,.8,1.1],P.pale,[0,.74,0]);
    walkway(room,[0,.15,4.9],19);walkway(room,[3,.15,.9],5);
    trolley(room,[-3,.1,2.7]);
    const plan=consoleUnit(room,'depot-work-planning',[5,.1,-3.2],'rows');
    const record=part(room,'depot-maintenance-release',[6,.1,2.4]);
    box(record,[3,.12,1.4],P.pale,[0,1.05,0]);
    for(const x of [-1.2,1.2])box(record,[.12,1,.8],M.core,[x,.5,0]);
    for(const x of [-.75,.65]) {
      box(record,[.75,.04,.9],P.blue,[x,1.14,0]);
      box(record,[.65,.025,.75],P.pale,[x,1.18,0]);
      for(let row=0;row<5;row++)box(record,[.48,.007,.018],P.dark,[x,1.197,-.25+row*.1]);
    }
    infoBoard(room,'depot-maintenance-release',[8,.1,-.1],'rows');
    const passage=part(room,'depot-staff-access',[.5,.1,5.5]);
    for(const x of [-1.1,1.1])box(passage,[.12,2.6,.12],P.blue,[x,1.3,0]);box(passage,[2.3,.13,.12],P.blue,[0,2.6,0]);
    const materialsCue=group(room,'materials-path');
    for(const x of [-7,-5,-3,-1])box(materialsCue,[.45,.025,.08],M.yellow,[x,.25,2.4]);
    animations.push(state=>{materialsCue.visible=chosen(state)==='materials';});
    path(room,[[-6,1.4,-3.8],[-2,2.8,-3.8],[5,1.5,-3.2]],C.signal,['planning']);
    path(room,[[5,1.5,-3.2],[6,2.2,-1],[6,1.4,2.4],[8,1.5,-.1]],C.service,['planning']);
  }
  if(id==='depot-protection') {
    foundation(root,[20,.2,12]);track(root,18,[0,.12,0]);vehicle(root,[2,.12,0],.8);
    const protection=part(root,'depot-personnel-protection');
    zoneFence(protection,'depot-personnel-protection',[-4,.3,0],3);
    for(const z of [-2.2,2.2])for(const x of [-1,2,5,8])box(protection,[2.6,.025,.1],M.yellow,[x,.23,z]);
    const stop=part(protection,'depot-personnel-protection',[-5,.25,0]);
    for(const z of [-.58,.58]) {box(stop,[.5,.22,.24],P.red,[0,.28,z]);box(stop,[.75,.12,.4],M.steel,[0,.12,z]);}
    infoBoard(root,'depot-controller',[-7,.2,3],'track');
    const isolation=part(root,'depot-energy-isolation',[5,.2,3.7]);
    box(isolation,[1.8,2.2,.75],P.blue,[0,1.1,0]);
    const panel=group(isolation,'removable-isolation-cabinet-door');box(panel,[1.85,2.25,.06],P.pale,[0,1.1,.42]);shell(panel);explode(panel,[.6,0,.6]);
    for(const x of [-.45,0,.45]) {
      cylinder(isolation,.08,.08,M.copper,[x,1.7,.45],[Math.PI/2,0,0],10);
      box(isolation,[.07,.4,.055],M.steel,[x,1.32,.47],[0,0,-.5]);
      box(isolation,[.06,.16,.05],P.red,[x,.8,.46]);
    }
    const tag=group(isolation,'illustrative-lock-and-tag');roundedPanel(tag,.33,.48,.035,M.yellow,[.6,.72,.47],.03);cylinder(tag,.06,.2,P.red,[.6,1.03,.46],null,10);
    const local=rack(root,'depot-personnel-protection',[-7,.2,-3]);
    const display=infoBoard(root,'depot-controller',[-7,.2,5]);
    // Status and physical controls are kept visible in both modes. No green
    // permission, automatic release or software-derived safe-to-touch cue exists.
    path(root,[[-7,1.7,-3],[-7,2.5,0],[-7,1.7,3]],C.signal,['indication']);
    path(root,[[5,1.6,3.7],[1,2.5,4.5],[-7,1.7,5]],C.signal,['indication']);
    animations.push(state=>{display.scale.setScalar(chosen(state)==='indication'?1.1:1);});
  }
  const roleLocations={
    'depot-overview':[['depot-layout',[-9,.15,8],'depot-coordinator']],
    'depot-yard':[['depot-shunter',[0,.15,5],'depot-coordinator']],
    'depot-maintenance':[['depot-inspection-pit',[0,.2,4.7],'maintenance-work']],
    'depot-workshop':[['depot-wheel-lathe',[-4,.15,4.2],'maintenance-work']],
    'depot-components':[['depot-brake-rig',[-3,.15,3.7],'verification-team']],
  };
  for(const [component,at,role]of roleLocations[id]||[]){
    const owner=buildingRoleParent(component);addRoleFigure(owner,api,at,{role});
  }
  function buildingRoleParent(component){let found=null;root.traverse(n=>{if(!found&&n.userData?.component===component)found=n;});return found||root;}
  alternatives.forEach(a=>a.node.visible=a.name===VARIANTS[id][0]);
  registerAnimator(state=>{
    const safe={...state,phase:Number.isFinite(state.phase)?state.phase:0};
    const current=chosen(safe);
    alternatives.forEach(a=>a.node.visible=a.name===current);
    animations.forEach(fn=>fn(safe));
    for(const p of paths) {
      const visible=state.signals!==false && (state.exploded||0)<.2 && (!p.showFor||p.showFor.includes(current));
      p.line.visible=visible;
      p.dots.forEach((dot,i)=>{dot.visible=visible;dot.position.copy(p.curve.getPointAt((safe.phase/9+i/3)%1));});
    }
  });
  return root;
}


