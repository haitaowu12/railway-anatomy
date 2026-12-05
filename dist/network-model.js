import {facilityDetails} from './site-facility-detail.js';
/* Original schematic railway. The stable physical scene is shared by three
 * relationship overlays. Routes, circuits and links are explanatory, not a
 * surveyed layout, signalling design or quantitative operating simulation. */
export const NETWORK_VIEWS = {
  railway: {camera: [41, 34, 58], target: [0, .6, 1.2], distance: 83}
};

export function buildNetworkView(id, api) {
  if (!Object.hasOwn(NETWORK_VIEWS, id)) return null;
  const {THREE, M, mat, startModel, group, part, box, cylinder, roundedPanel, tube, shell, explode, registerAnimator} = api;
  const root = startModel(id), F=facilityDetails(api);
  const palette = {
    land: mat(0xc3c4c0, .95, 0), roadbed: mat(0x687382, .95, 0), rail: mat(0xaeb7c2, .45, .4),
    platform: mat(0xe5e1d4, .9, 0), roof: mat(0xf2f0e7, .85, .05), building: mat(0x6d8096, .8, .1),
    glass: mat(0x244b5a, .45, .2), edge: mat(0xb9a46a, .85, 0), concrete: mat(0xb5bfcd, .95, 0),
    teal: mat(0x4a6899, .7, .1), steel: mat(0x3c5058, .65, .2), amber: mat(0xc58d32, .7, .1)
  };
  const layers = Object.fromEntries(['movement','power','information'].map(name => {
    const node = group(root, `network-layer-${name}`); node.userData.networkLayer = name;
    node.visible = name === 'movement'; return [name, node];
  }));
  const movingMarks = [];
  const foundation = part(root, 'network-overview');
  const base = box(foundation, [63, .32, 33], palette.land, [0,-.3,1]); base.renderOrder=-110;
  F.road(foundation,0,-12.5,60,2.8);
  const edging=mat(0x969383,.96,0), pavement=mat(0xbdb8ad,.91,.02);
  for(const z of [-14.26,-10.69]){
    box(foundation,[60,.021,.72],pavement,[0,.008,z]).renderOrder=-109;
    box(foundation,[60,.015,.14],edging,[0,.018,z-.32]).renderOrder=-108;
  }
  F.road(foundation,15,16.7,27,1.2);
  box(foundation,[63,.08,.12],palette.concrete,[0,-.1,-15.5]);
  box(foundation,[63,.08,.12],palette.concrete,[0,-.1,17.5]);

  function line(parent, points, material, radius=.065) {
    return tube(parent, points, radius, material, {segments:Math.max(8,points.length*6)});
  }
  function straightTrack(parent, length, x, z) {
    box(parent,[length,.12,1.33],palette.roadbed,[x,.015,z]);
    for(let t=-length/2+.25;t<length/2;t+=.83)box(parent,[.12,.06,1.1],palette.concrete,[x+t,.1,z]);
    for(const dz of [-.34,.34]){
      box(parent,[length,.035,.105],palette.steel,[x,.128,z+dz]);
      box(parent,[length,.048,.035],palette.steel,[x,.162,z+dz]);
      box(parent,[length,.032,.073],palette.rail,[x,.196,z+dz]);
    }
  }
  function curveTrack(parent, points) {
    const route=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'catmullrom',.12);
    for(let i=0;i<24;i++) {
      const a=route.getPoint(i/24), b=route.getPoint((i+1)/24), middle=a.clone().add(b).multiplyScalar(.5);
      box(parent,[a.distanceTo(b)+.06,.11,1.1],palette.roadbed,[middle.x,.015,middle.z],[0,-Math.atan2(b.z-a.z,b.x-a.x),0]);
    }
    const count=Math.ceil(route.getLength()/.68);
    for(let i=1;i<count;i++){
      const t=i/count,p=route.getPointAt(t),v=route.getTangentAt(t);
      box(parent,[.12,.06,1.10],palette.concrete,[p.x,.1,p.z],[0,-Math.atan2(v.z,v.x),0]);
    }
    for(const dz of [-.34,.34]){
      const rails = Array.from({length:25},(_,i)=>{
        const u=i/24,p=route.getPointAt(u),v=route.getTangentAt(u);
        return [p.x-v.z*dz,.196,p.z+v.x*dz];
      });
      line(parent,rails,palette.rail,.034);
    }
    return route;
  }
  function buffers(parent,x,z) {
    for(const dz of [-.45,.45])box(parent,[.14,.7,.13],palette.steel,[x,.42,z+dz]);
    box(parent,[.14,.17,1.18],palette.edge,[x,.7,z]);
  }
  function train(parent, at, length=5.7) {
    const set=group(parent,'overview-train-silhouette',at);
    const pitch=length*.88, carLength=pitch-.09;
    for(const [i,x0] of [-pitch/2,pitch/2].entries()){
      const vehicle=group(set,'coupled-passenger-car',[x0,0,0]);
      const cap=i===0?-1:1;
      roundedPanel(vehicle,carLength,1.02,1.16,palette.roof,[0,.96,0],.22);
      box(vehicle,[carLength-.06,.14,1.05],palette.steel,[0,.43,0]);
      roundedPanel(vehicle,carLength*.69,.08,.59,F.zinc,[0,1.49,0],.022);
      for(const side of [-1,1]){
        box(vehicle,[carLength-.25,.16,.021],palette.teal,[0,.74,side*.579]);
        for(const x of [-carLength*.28,carLength*.28]){
          const doors=group(vehicle,'double-leaf-platform-door',[x,.99,side*.584]);
          for(const dx of [-.137,.137]){
            roundedPanel(doors,.258,.76,.025,F.zinc,[dx,0,0],.011);
            roundedPanel(doors,.137,.32,.017,palette.glass,[dx,.139,side*.017],.007);
          }
        }
        for(const x of [-carLength*.39,-carLength*.084,carLength*.084,carLength*.39]){
          roundedPanel(vehicle,carLength*.135,.30,.026,palette.glass,[x,1.15,side*.582],.01);
        }
        for(const x of [-carLength*.28,carLength*.28]){
          box(vehicle,[.57,.14,.22],palette.steel,[x,.348,side*.34]);
          for(const dx of [-.143,.143])cylinder(vehicle,.112,.10,palette.steel,[x+dx,.288,side*.34],[Math.PI/2,0,0],12);
        }
      }
      const endX=cap*(carLength/2-.026);
      roundedPanel(vehicle,.16,.55,.92,palette.teal,[endX,1.055,0],.067);
      roundedPanel(vehicle,.046,.35,.66,palette.glass,[endX+cap*.078,1.148,0],.018);
      for(const z of [-.34,.34])box(vehicle,[.033,.063,.10],cap===1?F.paint:palette.amber,[endX+cap*.085,.87,z]);
      box(vehicle,[.23,.11,.25],palette.steel,[endX+cap*.11,.47,0]);
    }
    for(const dx of [-.043,0,.043])box(set,[.028,.78,.83],palette.steel,[dx,.945,0]);
    return set;
  }
  function station(x) {
    const stop=part(root,'network-station',[x,0,-3.5]);
    stop.userData.labelAnchor=[-2.64,3.21,0];
    // Opposed outside platforms and a transverse covered station bridge.
    // The source precedent is spatial, not a copy of the real station.
    for(const sign of [-1,1]){
      const z=sign*2.70, deck=group(stop,'outside-side-platform',[0,0,z]);
      box(deck,[12.0,.31,1.10],palette.concrete,[0,.24,0]);
      box(deck,[11.95,.04,.13],palette.edge,[0,.42,-sign*.47]);
      box(deck,[11.95,.025,.036],F.paint,[0,.447,-sign*.35]);
      for(let x=-5.7;x<5.8;x+=.45)box(deck,[.015,.006,1.07],F.seam,[x,.399,0]);
      for(const x of [-.15,2.25,4.65]){
        box(deck,[.075,1.54,.084],palette.steel,[x,1.18,sign*.39]);
        box(deck,[.063,.12,1.08],F.zinc,[x,1.96,0]);
        box(deck,[.056,.37,.035],palette.steel,[x,.61,sign*.52]);
      }
      for(const y of [.59,.78])box(deck,[11.77,.035,.045],F.zinc,[0,y,sign*.52]);
      const canopy=group(deck,'station-canopy');
      F.roof(group(canopy,'main-shelter',[2.22,0,0]),7.08,1.27,2.07,{pitch:.13,spacing:1.26});
      shell(canopy);explode(canopy,[0,1.7,0]);
      const shelter=group(deck,'platform-glazed-waiting-area',[1.0,.4,sign*.37]);
      box(shelter,[2.65,.93,.025],palette.glass,[0,.54,sign*.05]);
      for(const dx of [-1.33,-.44,.44,1.33])box(shelter,[.04,1.03,.055],F.zinc,[dx,.52,sign*.065]);
      box(shelter,[1.35,.052,.26],F.zinc,[0,.38,-sign*.12]);
      const stairs=group(deck,'access-from-footbridge',[-2.62,.41,0]);
      // The three spans are symbolic, but no step or deck crosses the running gauge.
      for(let i=0;i<12;i++)box(stairs,[.29,.12,.6],palette.concrete,[-3.03+i*.269,i*.156,.05]);
      for(const side of [-1,1]){
        const zz=.05+side*.32;
        for(const t of [0,4,8,11])box(stairs,[.03,.61,.03],F.zinc,[-3.03+t*.269,t*.156+.31,zz]);
        line(stairs,[[-3.03,.61,zz],[-.071,2.326,zz]],F.zinc,.016);
      }
      const landing=group(stop,'circulation-tower',[-2.67,0,sign*3.15]);
      box(landing,[1.28,.29,1.07],palette.concrete,[0,.19,0]);
      for(const dx of [-.62,.62])for(const dz of [-.5,.5])box(landing,[.091,2.85,.082],palette.steel,[dx,1.51,dz]);
      box(landing,[1.14,2.44,.032],palette.glass,[0,1.52,sign*.49]);
      box(landing,[1.31,.095,1.13],F.zinc,[0,2.99,0]);
    }
    const bridge=group(stop,'transverse-footbridge',[-2.64,0,0]);
    box(bridge,[1.23,.14,6.65],palette.concrete,[0,2.28,0]);
    for(const dx of [-.575,.575]){
      box(bridge,[.03,.72,6.42],palette.glass,[dx,2.72,0]);
      for(let z=-3.12;z<=3.13;z+=.62)box(bridge,[.043,.75,.045],F.zinc,[dx,2.72,z]);
    }
    const bridgeRoof=group(bridge,'footbridge-roof');
    box(bridgeRoof,[1.39,.12,6.83],F.zinc,[0,3.15,0]);shell(bridgeRoof);
    return stop;
  }
  function building(parent,at,size,{roof=true}={}) {
    const b=group(parent,'overview-building',at),[w,h,d]=size;
    box(b,[w,.16,d],palette.concrete,[0,.08,0]);
    for(const x of [-w/2,w/2])box(b,[.15,h,d],palette.building,[x,h/2,0]);
    for(const z of [-d/2,d/2])box(b,[w,h,.15],palette.building,[0,h/2,z]);
    box(b,[w-.5,.52,.025],palette.glass,[0,h*.63,d/2+.02]);
    if(roof) {
      const top=group(b,'removable-building-roof');F.roof(top,w+.3,d+.25,h+.09);
      shell(top);explode(top,[0,1.5,0]);
    }
    return b;
  }
  function overlayPath(layerName, name, points, color, {dashed=false, radius=.11, direction=1}={}) {
    const parent=group(layers[layerName],name), curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'catmullrom',.12);
    parent.userData.pathKind=layerName;
    if(dashed) {
      const segments=[];
      for(let i=0;i<80;i+=2)segments.push(curve.getPoint(i/80),curve.getPoint((i+1)/80));
      const mesh=new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(segments),new THREE.LineBasicMaterial({color,depthTest:false}));
      mesh.renderOrder=14;parent.add(mesh);
    } else {
      const visible=new THREE.Mesh(new THREE.TubeGeometry(curve,Math.max(20,points.length*8),radius,5,false),new THREE.MeshBasicMaterial({color,depthTest:false}));
      visible.renderOrder=12;parent.add(visible);
    }
    const marks=[];
    for(let i=0;i<3;i++) {
      const mark=new THREE.Mesh(new THREE.ConeGeometry(.2,.5,4),new THREE.MeshBasicMaterial({color,depthTest:false}));
      mark.renderOrder=16;parent.add(mark);marks.push(mark);
    }
    movingMarks.push({curve,marks,direction});
    return parent;
  }
  const running=part(root,'network-route');
  for(const z of [-5,-2])straightTrack(running,52,-2,z);
  for(const x of [-18,0,18])station(x);

  const turnback=part(root,'network-turnback');
  for(const z of [-5,-2])curveTrack(turnback,[[24,.16,z],[26,.16,z],[28,.16,-3.5]]);
  straightTrack(turnback,2.5,29.1,-3.5);buffers(turnback,30.2,-3.5);
  // Separate running-rail and train silhouettes preserve useful selection at
  // the overview scale without pretending to show propulsion hardware here.
  const vehicles=part(root,'network-train');
  const trainA=train(vehicles,[-18,.03,-5]), trainB=train(vehicles,[18,.03,-2]);
  trainB.rotation.y=Math.PI;

  const depot=part(root,'network-depot');
  const depotPad=box(depot,[28,.16,13],palette.concrete,[15,-.015,9.8]);depotPad.renderOrder=-102;
  const access=[[-10,.16,-2],[-6,.16,-.6],[-2,.16,4.6],[3,.16,7.8],[7,.16,8]];
  curveTrack(depot,access);
  const yardBed=box(depot,[25,.025,10.8],F.gravel,[16,.078,10.7]);yardBed.renderOrder=-99;
  const frontage=box(depot,[14.4,.03,2.21],F.concrete,[20.55,.084,8.0]);frontage.renderOrder=-97;
  for(let x=14.2;x<27.5;x+=1.8)box(depot,[1.1,.012,.042],F.paint,[x,.104,8.91]);
  // Each fan is attached to the access road. Spaces between the roads reveal
  // the separate maintenance, wash and stabling functions at a glance.
  for(const z of [6,10,12.5,15])curveTrack(depot,[[5,.16,8],[7,.16,8],[10,.16,z],[13,.16,z]]);
  for(const z of [6,10])straightTrack(depot,15,20.5,z);
  for(const x of [8,16,24])F.lighting(depot,x,16.0,2.9);
  for(const x of [3,8,13,18,23,28])box(depot,[.07,.58,.07],palette.steel,[x,.34,16.3]);
  box(depot,[25,.07,.06],palette.steel,[15.5,.63,16.3]);
  building(depot,[4,.08,11.6],[2.4,1.45,2.2]);

  const maintenance=part(root,'network-maintenance');
  const hall=group(maintenance,'maintenance-hall',[21,0,6]);
  const hallRoof=F.serviceHall(hall,11.3,3.45,3.3,[0],{detailPit:false});
  shell(hallRoof);explode(hallRoof,[0,2,0]);
  train(hall,[0,.03,0],5.7);
  const wash=group(maintenance,'wash-gantry',[17,0,10]);
  for(const x of [-1.7,1.7])for(const z of [-1,1])box(wash,[.15,2.1,.15],palette.building,[x,1.13,z]);
  box(wash,[3.7,.15,2.4],palette.roof,[0,2.25,0]);
  for(const z of [-.85,.85])cylinder(wash,.2,1.6,palette.teal,[0,1.05,z],null,8);

  const stabling=part(root,'network-stabling');
  for(const z of [12.5,15]){straightTrack(stabling,15,20.5,z);buffers(stabling,27.7,z);}
  train(stabling,[18.55,.03,12.5],5.1);train(stabling,[20.85,.03,15],5.1);

  const operations=part(root,'network-control-centre',[-22,0,8]);
  building(operations,[0,0,0],[8.2,2.5,5]);
  for(const x of [-2.5,0,2.5]) {
    box(operations,[1.6,.65,.65],palette.steel,[x,.7,1.2]);
    box(operations,[1.4,.7,.09],palette.glass,[x,1.35,1.1]);
  }
  // The front strip reads as an operations room from the distant camera.
  box(operations,[7,.55,.04],palette.glass,[0,1.5,2.53]);

  const supply=part(root,'network-substation',[-10,0,9]);
  const supplyPad=box(supply,[8,.18,6],palette.concrete,[0,.05,0]);supplyPad.renderOrder=-101;
  for(const x of [-2.4,-1.2,0]){
    box(supply,[.9,2.1,1.3],palette.building,[x,1.15,-1.2]);
    box(supply,[.6,.28,.02],palette.glass,[x,1.55,-.54]);
  }
  box(supply,[2.4,1.4,2.4],palette.steel,[1.5,.9,1]);
  for(let x=.45;x<2.6;x+=.24)box(supply,[.07,1.2,2.7],palette.rail,[x,.95,1]);
  for(const x of [.8,1.5,2.2])cylinder(supply,.09,.6,palette.amber,[x,1.85,1],null,8);
  for(const z of [-3,3])box(supply,[8,.04,.07],palette.steel,[0,.4,z]);

  const telecom=part(root,'network-telecommunications');
  for(const [x,z] of [[-14,-8.3],[4,-8.3],[22,-8.3],[-18,8],[5,10]]) {
    box(telecom,[.85,1.5,.7],palette.building,[x,.8,z]);
    for(const y of [.55,.85,1.15])box(telecom,[.58,.12,.025],palette.glass,[x,y,z+.36]);
    box(telecom,[1.2,.1,1],palette.concrete,[x,.06,z]);
  }

  overlayPath('movement','passenger-route-out',[[-27,.64,-5],[0,.64,-5],[24,.64,-5],[27,.64,-3.5]],0x345bb0);
  overlayPath('movement','passenger-route-back',[[27,.64,-3.5],[24,.64,-2],[0,.64,-2],[-27,.64,-2]],0x345bb0);
  overlayPath('movement','depot-access',access.map(([x,y,z])=>[x,.66,z]),0x345bb0,{radius:.095});
  overlayPath('movement','workshop-road',[[7,.66,8],[10,.66,6],[26,.66,6]],0x345bb0,{radius:.075});

  overlayPath('power','outgoing-dc-feeder',[[-10,1.7,8],[-12,1.0,5],[-12,.95,.1],[-23,.95,.1],[-23,.95,-6.4],[25,.95,-6.4]],0xd39a35);
  overlayPath('power','return-circuit',[[25,.85,-.65],[-16,.85,-.65],[-16,.85,3.2],[-10,1.4,8]],0x43a7b0);
  for(const [x,z] of [[-18,-5],[18,-2]])overlayPath('power',`vehicle-supply-${x}`,[[x,.95,-6.4],[x,1.15,-5.8],[x,1.15,z]],0xd39a35,{radius:.07});
  overlayPath('power','vehicle-return',[[-18,1.05,-5],[-17,1.1,-3.6],[-17,.85,-.65]],0x43a7b0,{radius:.07});
  overlayPath('power','second-vehicle-return',[[18,1.05,-2],[19,1.1,-1.5],[19,.85,-.65]],0x43a7b0,{radius:.07});

  overlayPath('information','railway-backbone',[[-22,2.5,8],[-27,2.5,5],[-27,1.35,-10.5],[-14,1.35,-10.5],[4,1.35,-10.5],[22,1.35,-10.5]],0x8c79bf,{dashed:true});
  for(const x of [-14,4,22])overlayPath('information',`station-link-${x}`,[[x,1.35,-10.5],[x,1.2,-8.3],[x-3,1.7,-6]],0x8c79bf,{dashed:true});
  overlayPath('information','power-supervision',[[-22,2.2,8],[-17,2.2,7],[-10,2.1,9]],0x8c79bf,{dashed:true});
  overlayPath('information','depot-supervision',[[-22,2.4,8],[-17,2.4,15],[-5,2.4,16],[5,1.9,10]],0x8c79bf,{dashed:true});

  function update(state) {
    const variant=Object.hasOwn(layers,state.variant)?state.variant:'movement';
    for(const [key,node] of Object.entries(layers))node.visible=key===variant;
    const phase=Number.isFinite(state.phase)?state.phase:0;
    for(const item of movingMarks)item.marks.forEach((mark,i)=>{
      const t=(phase/20+i/3+.08)%1, p=item.curve.getPointAt(t), tangent=item.curve.getTangentAt(t).multiplyScalar(item.direction);
      mark.position.copy(p);mark.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),tangent);
    });
    // A service step is station dwell, then a smooth departure and arrival.
    // It travels one way on each dedicated track; power/data overlays use fixed vehicles.
    const stop=Math.max(0,Math.min(5,phase));
    const leg=stop>=2.5?1:0;
    const u=Math.max(0,Math.min(1,(stop-leg*2.5-.40)/1.7));
    const progress=18*(leg+u*u*(3-2*u));
    trainA.position.x=variant==='movement'?-18+progress:-18;
    trainB.position.x=variant==='movement'?18-progress:18;
  }
  update({variant:'movement',phase:0});
  registerAnimator(update);
  return root;
}
