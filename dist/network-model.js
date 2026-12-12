import {motionStep, phaseFraction} from './interaction-state.js';
import {facilityDetails} from './site-facility-detail.js';
/* Original schematic railway. The stable physical scene is shared by three
 * relationship overlays. Routes, circuits and links are explanatory, not a
 * surveyed layout, signalling design or quantitative operating simulation. */
export const NETWORK_VIEWS = {
  railway: {camera: [18, 64, 60], target: [5.25, .6, 3.3], distance: 83}
};

export function buildNetworkView(id, api) {
  if (!Object.hasOwn(NETWORK_VIEWS, id)) return null;
  const {THREE, studio, mat, startModel, group, part, mesh, cylinder, roundedPanel, tube, shell, explode, registerAnimator} = api;
  // At route scale, share simple box geometry across repeated beams, slabs and panels.
  // Preserve the train body, glazing and cab mouldings as distinctive profiles.
  const boxes=new Map();
  function box(owner,size,material,position,rotation){
    const key=size.join('/');
    if(!boxes.has(key))boxes.set(key,new THREE.BoxGeometry(...size));
    return mesh(owner,boxes.get(key),material,position,rotation);
  }
  const root = startModel(id), F=facilityDetails({...api,box});
  const palette = {
    land: mat(0xe2e6e5, .95, 0), roadbed: mat(0x687382, .95, 0), rail: mat(0xaeb7c2, .45, .4),
    platform: mat(0xe5e1d4, .9, 0), roof: mat(0xf2f0e7, .85, .05), building: mat(0xb0c3d2, .8, .1),
    glass: mat(0x244b5a, .45, .2), edge: mat(0xffb735, .85, 0), concrete: mat(0xb5bfcd, .95, 0),
    teal: mat(0x225389, .7, .1), steel: mat(0x3c5058, .65, .2), amber: mat(0xc58d32, .7, .1)
  };
  const layers = Object.fromEntries(['movement','power','information'].map(name => {
    const node = group(root, `network-layer-${name}`); node.userData.networkLayer = name;
    node.visible = name === 'movement'; return [name, node];
  }));
  const traces = [];
  const traceSteps = [0,.30,.65,1].map(at=>({at}));
  const runningBlue=mat(0x1265e7,.46,.12), runningRed=mat(0xeb4e38,.46,.12);
  const foundation = part(root, 'network-overview');
  const base = box(foundation, [73.5, .32, 39], palette.land, [5.25,-.3,3.5]); base.renderOrder=-110;
  F.road(foundation,5.25,-12.5,73.5,2.8);
  const edging=mat(0x969383,.96,0), pavement=mat(0xbdb8ad,.91,.02);
  for(const z of [-14.26,-10.69]){
    box(foundation,[73.5,.021,.72],pavement,[5.25,.008,z]).renderOrder=-109;
    box(foundation,[73.5,.015,.14],edging,[5.25,.018,z-.32]).renderOrder=-108;
  }
  F.road(foundation,5.25,21.72,73.5,1.36);
  // A landside access lane reaches the control office, then the depot.
  // The depot strip lies on the raised hardstanding, not below its surface.
  const entryRoad=group(foundation,'vehicle-access-road');
  box(entryRoad,[1.58,.025,10.28],F.asphalt,[-24.5,.03,15.92]);
  box(entryRoad,[1.58,.025,7.85],F.asphalt,[-2,.070,17.12]);
  for(let x=-21;x<-13;x+=1.34){
    box(entryRoad,[1.30,.025,2.50],F.asphalt,[x,.03,15.16]);
    box(entryRoad,[.045,.012,2.50],F.paint,[x-.61,.049,15.16]);
  }
  box(entryRoad,[5.9,.025,2.16],F.asphalt,[-20.8,.03,17.49]);
  box(foundation,[63,.08,.12],palette.concrete,[0,-.1,-15.5]);
  box(foundation,[73.5,.08,.12],palette.concrete,[5.25,-.1,22.9]);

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
    const route=Array.isArray(points)
      ? new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)),false,'catmullrom',.12)
      : points;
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
        return [p.x-v.z*dz,.178,p.z+v.x*dz];
      });
      line(parent,rails,palette.rail,.034).m.name=dz<0?'rail-left':'rail-right';
    }
    return route;
  }
  function buffers(parent,x,z) {
    for(const dz of [-.45,.45])box(parent,[.14,.7,.13],palette.steel,[x,.42,z+dz]);
    box(parent,[.14,.17,1.18],palette.edge,[x,.7,z]);
  }
  const wheelRadius=.112;
  const runningWheels=[];
  function train(parent, at, length=5.7, livery=palette.teal, moving=false) {
    const set=group(parent,'overview-train-silhouette',at);
    const pitch=length*.88, carLength=pitch-.09;
    for(const [i,x0] of [-pitch/2,pitch/2].entries()){
      const vehicle=group(set,'coupled-passenger-car',[x0,0,0]);
      const cap=i===0?-1:1;
      roundedPanel(vehicle,carLength,1.02,1.16,palette.roof,[0,.96,0],.22);
      box(vehicle,[carLength-.06,.14,1.05],palette.steel,[0,.43,0]);
      box(vehicle,[carLength-.53,.08,1.03],livery,[0,1.50,0]);
      box(vehicle,[carLength*.49,.075,.60],F.zinc,[0,1.575,0]);
      for(const dx of [-.75,-.60,.60,.75])box(vehicle,[.06,.018,.43],palette.steel,[dx,1.618,0]);
      for(const side of [-1,1]){
        box(vehicle,[carLength-.25,.19,.021],livery,[0,.74,side*.579]);
        for(const x of [-carLength*.28,carLength*.28]){
          const doors=group(vehicle,'double-leaf-car-door',[x,.99,side*.584]);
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
          for(const dx of [-.143,.143]){
            const wheel=group(vehicle,'overview-wheel',[x+dx,.212+wheelRadius-at[1],side*.34]);
            cylinder(wheel,wheelRadius,.10,palette.steel,[0,0,0],[Math.PI/2,0,0],12);
            if(moving)runningWheels.push(wheel);
          }
        }
      }
      const endX=cap*(carLength/2-.026);
      roundedPanel(vehicle,.16,.55,.92,livery,[endX,1.055,0],.067);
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
      box(deck,[12.0,.31,1.10],palette.platform,[0,.24,0]);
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
      const stairs=group(deck,'access-from-footbridge',[-3.295,.41,0]);
      // The three spans are symbolic, but no step or deck crosses the running gauge.
      for(let i=0;i<12;i++)box(stairs,[.226,.14,.6],palette.concrete,[-2.468+i*.224,i*.17,.05]);
      for(const side of [-1,1]){
        const zz=.05+side*.32;
        for(const t of [0,4,8,11])box(stairs,[.03,.61,.03],F.zinc,[-2.468+t*.224,t*.17+.31,zz]);
        line(stairs,[[-2.468,.61,zz],[-.004,2.48,zz]],F.zinc,.016);
      }
      const landing=group(stop,'circulation-tower',[-2.64,0,sign*3.15]);
      box(landing,[1.28,.29,1.07],palette.concrete,[0,.19,0]);
      for(const dx of [-.62,.62])for(const dz of [-.50,.50]){
        if(dx<0&&sign*dz<0)continue;
        box(landing,[.091,2.85,.082],palette.steel,[dx,1.51,dz]);
      }
      box(landing,[1.14,2.44,.032],palette.glass,[0,1.52,sign*.49]);
      box(landing,[1.31,.095,1.13],F.zinc,[0,2.99,0]);
    }
    const bridge=group(stop,'transverse-footbridge',[-2.64,0,0]);
    box(bridge,[1.23,.14,6.65],palette.concrete,[0,2.28,0]);
    // The stair flights enter the west face. Leave a clear opening at
    // each landing, including in the glazing and the intermediate posts.
    for(const dx of [-.575,.575]){
      const extent=dx<0?2.16:3.21;
      box(bridge,[.03,.72,extent*2],palette.glass,[dx,2.72,0]).name='bridge-glazing';
      for(let z=-extent;z<=extent+.001;z+=extent/5)box(bridge,[.043,.75,.045],F.zinc,[dx,2.72,z]);
    }
    const bridgeRoof=group(bridge,'footbridge-roof');
    box(bridgeRoof,[1.39,.12,6.83],palette.roof,[0,3.15,0]);
    for(const side of [-1,1])box(bridgeRoof,[.09,.25,6.85],palette.teal,[side*.69,3.06,0]);
    shell(bridgeRoof);
    if(!studio)bridge.traverse(node=>{node.renderOrder=18;});
    return stop;
  }
  function building(parent,at,size,{roof=true}={}) {
    const b=group(parent,'overview-building',at),[w,h,d]=size;
    box(b,[w,.16,d],palette.concrete,[0,.08,0]);
    for(const x of [-w/2,w/2])box(b,[.15,h,d],palette.building,[x,h/2,0]);
    for(const z of [-d/2,d/2])box(b,[w,h,.15],palette.building,[0,h/2,z]);
    // Continuous corner glazing projects beyond the wall on both visible faces.
    box(b,[w-.3,h*.32,.045],palette.glass,[0,h*.63,d/2+.082]);
    box(b,[.045,h*.32,d-.3],palette.glass,[w/2+.082,h*.63,0]);
    for(let x=-w/2+.17;x<w/2;x+=1.1)box(b,[.05,h*.35,.055],F.zinc,[x,h*.63,d/2+.11]);
    for(let z=-d/2+.17;z<d/2;z+=1.1)box(b,[.055,h*.35,.05],F.zinc,[w/2+.11,h*.63,z]);
    box(b,[w+.28,.19,.19],palette.teal,[0,h*.84,d/2+.11]);
    box(b,[.19,.19,d+.28],palette.teal,[w/2+.11,h*.84,0]);
    if(roof) {
      const top=group(b,'removable-building-roof');F.roof(top,w+.3,d+.25,h+.09);
      shell(top);explode(top,[0,1.5,0]);
    }
    return b;
  }
  // The same polyline defines every branch, rendered edge and moving marker.
  // The illustrated renderer uses screen-width strokes. WebGL uses tubes since
  // browsers need not honour non-unit WebGL line widths.
  function overlayPath(layerName,name,points,color,stage=0){
    const parent=group(layers[layerName],name), dashed=layerName==='information';
    parent.userData.pathKind=layerName;
    parent.userData.stage=stage;
    const nodes=points.map(p=>new THREE.Vector3(...p)), curve=new THREE.CurvePath();
    const segments=[];
    for(let i=1;i<nodes.length;i++){
      const segment=new THREE.LineCurve3(nodes[i-1],nodes[i]);
      curve.add(segment);
      const count=dashed?Math.max(1,Math.round(segment.getLength()/1.1)):1;
      for(let j=0;j<count;j++)segments.push(segment.getPoint(j/count),segment.getPoint((j+(dashed?.68:1))/count));
    }
    const order=layerName==='movement'?12:20;
    const surfaces=[];
    for(const halo of [true,false]){
      const params={color:halo?0xffffff:color,depthTest:layerName==='movement',depthWrite:false,transparent:true,toneMapped:false};
      const material=studio?new THREE.MeshBasicMaterial(params):new THREE.LineBasicMaterial({...params,linewidth:halo?5:3});
      surfaces.push(material);
      const add=shape=>{shape.renderOrder=halo?order:order+1;shape.raycast=()=>{};parent.add(shape);};
      if(studio){
        for(let i=0;i<segments.length;i+=2){
          const segment=new THREE.LineCurve3(segments[i],segments[i+1]);
          add(new THREE.Mesh(new THREE.TubeGeometry(segment,1,halo?.22:.145,6,false),material));
        }
      }else add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(segments),material));
    }
    const marks=[];
    // A violet diamond locates a link without implying a command direction.
    const branch=['depot-access','workshop-road'].includes(name);
    const count=branch?0:dashed?1:Math.max(1,Math.round(curve.getLength()/13));
    for(let i=0;i<count;i++){
      const geometry=dashed?new THREE.OctahedronGeometry(.48):new THREE.ConeGeometry(.46,1.02,6);
      const mark=new THREE.Mesh(geometry,new THREE.MeshBasicMaterial({color,transparent:true,depthTest:layerName==='movement',depthWrite:false,toneMapped:false}));
      mark.renderOrder=order+2;mark.raycast=()=>{};parent.add(mark);marks.push(mark);
    }
    traces.push({parent,curve,surfaces,marks});
  }
  const running=part(root,'network-route');
  for(const z of [-5,-2]){straightTrack(running,52,-2,z);buffers(running,-27.7,z);}
  for(const x of [-18,0,18])station(x);

  running.userData.labelAnchor=[-8,.21,-5];
  const turnback=part(root,'network-turnback');
  turnback.userData.labelAnchor=[29,.17,-3.5];
  const throat=z=>[[24,.16,z],[25,.16,z],[27.5,.16,-3.5],[28.5,.16,-3.5]];
  for(const z of [-5,-2])curveTrack(turnback,throat(z));
  const berth=group(turnback,'reversing-berth');
  straightTrack(berth,12,34.5,-3.5);
  const endStop=group(turnback,'reversing-buffer');
  buffers(endStop,40.2,-3.5);
  for(const x of [32.4,38.8])F.lighting(turnback,x,-5.3,2.2);
  // Separate running-rail and train silhouettes preserve useful selection at
  // the overview scale without pretending to show propulsion hardware here.
  const vehicles=part(root,'network-train');
  const trainA=train(vehicles,[-18,.03,-5],5.7,runningBlue,true), trainB=train(vehicles,[18,.03,-2],5.7,runningRed,true);
  trainB.rotation.y=Math.PI;
  // On the illustrated canvas preserve the same occlusion as depth-tested
  // WebGL routes. Power and information traces still float above the scene.
  if(!studio)vehicles.traverse(node=>{node.renderOrder=17;});

  // A compressed ladder with distinct toes. The same centreline creates
  // the rail pair, ties and route overlay. The individual turnout study
  // shows blade and crossing detail omitted at whole-railway scale.
  const depot=part(root,'network-depot');
  const maintenance=part(root,'network-maintenance');
  const stabling=part(root,'network-stabling');
  const depotPad=box(depot,[44,.16,18.35],palette.concrete,[17,-.025,11.48]);depotPad.renderOrder=-102;
  const yardBed=box(depot,[37,.025,7.9],F.gravel,[20,.058,16.48]);yardBed.renderOrder=-99;
  const trackPoint=(x,z)=>new THREE.Vector3(x,.16,z);
  const align=(owner,name,curve)=>{
    const item=group(owner,name);
    curveTrack(item,curve);
    return curve.getPoints(12).map(p=>[p.x,.35,p.z]);
  };
  const entryLine=new THREE.CubicBezierCurve3(trackPoint(-11.98,-2),trackPoint(-8,-2),trackPoint(-7,1.60),trackPoint(-4,3.40));
  const access=align(depot,'overview-depot-lead',entryLine);
  const finish=38, roads=[4.75,7.45,10.5,13.5,16.25,19];
  const toes=roads.map(z=>trackPoint(-4+(z-roads[0])/.60,z-1.35));
  const workshopPath=[];
  for(const [i,z] of roads.entries()){
    const owner=i<3?maintenance:stabling;
    const lead=toes[i];
    if(i<roads.length-1)align(depot,'overview-ladder-'+i,new THREE.LineCurve3(lead,toes[i+1]));
    const end=trackPoint(lead.x+4.5,z);
    const curve=new THREE.QuadraticBezierCurve3(lead,trackPoint(lead.x+2.25,z),end);
    const bend=align(depot,'overview-turnout-'+i,curve);
    if(!i)workshopPath.push(...bend,[27,.35,z]);
    const road=group(owner,'overview-road-'+i);
    straightTrack(road,finish-end.x,(end.x+finish)/2,z);
    const stop=group(owner,'overview-stop-'+i);
    buffers(stop,finish-.30,z);
  }
  for(const x of [5,14,23,32,38])F.lighting(depot,x,20.3,2.9);
  for(let x=0;x<=38;x+=6)box(depot,[.07,.58,.07],palette.steel,[x,.34,20.6]);
  box(depot,[36,.07,.06],palette.steel,[18,.63,20.6]);
  const yardOffice=building(depot,[-2,.06,12],[2.7,1.45,2.2]);
  box(yardOffice,[.62,.95,.08],palette.teal,[0,.49,1.22]);
  depot.userData.labelAnchor=[-2,1.58,12];
  maintenance.userData.labelAnchor=[23,3.9,6.1];
  const hall=group(maintenance,'maintenance-hall',[23,0,6.1]);
  const hallRoof=F.serviceHall(hall,12.5,5.67,3.3,[-1.35,1.35],{detailPit:false});
  shell(hallRoof);explode(hallRoof,[0,2,0]);
  if(!studio)hallRoof.traverse(node=>{node.renderOrder=18;});
  const inside=train(hall,[0,.03,-1.35],5.7);
  if(!studio)inside.traverse(node=>{node.renderOrder=17;});
  // Enough straight track for the complete set on either side of the wash.
  const wash=group(maintenance,'wash-gantry',[24.55,0,10.5]);
  for(const x of [-1.7,1.7])for(const z of [-1,1])box(wash,[.15,2.1,.15],palette.building,[x,1.13,z]);
  box(wash,[3.7,.15,2.4],palette.roof,[0,2.25,0]);
  for(const z of [-.85,.85])cylinder(wash,.2,1.6,palette.teal,[0,1.05,z],null,8);

  stabling.userData.labelAnchor=[30,1.57,19];
  train(stabling,[26,.03,13.5],5.7);train(stabling,[30.6,.03,19],5.7);

  const operations=part(root,'network-control-centre',[-22,0,8]);
  building(operations,[0,0,0],[8.2,2.5,5]);
  for(const x of [-2.5,0,2.5]) {
    box(operations,[1.6,.65,.65],palette.steel,[x,.7,1.2]);
    box(operations,[1.4,.7,.09],palette.glass,[x,1.35,1.1]);
  }
  const entry=group(operations,'control-centre-entrance',[-2.5,0,2.64]);
  box(entry,[1.35,1.97,.18],palette.steel,[0,1,0]);
  for(const side of [-1,1])box(entry,[.59,1.74,.05],palette.glass,[side*.32,.94,.106]);
  box(entry,[2.1,.12,1.26],palette.teal,[0,2.04,.54]);
  box(entry,[2.23,.075,1.37],palette.concrete,[0,.04,.50]);
  const plant=group(operations,'control-centre-rooftop-services',[1.9,2.74,-.74]);
  box(plant,[2.7,.69,1.46],F.zinc,[0,.32,0]);
  for(const x of [-.63,.63])cylinder(plant,.48,.09,palette.steel,[x,.69,0],null,16);
  const mast=group(operations,'communications-mast',[-3.08,2.7,-1.3]);
  cylinder(mast,.085,2.4,palette.steel,[0,1.2,0]);
  box(mast,[.61,.055,.055],F.zinc,[0,2,0]);
  for(const dx of [-.3,.3]){
    box(mast,[.18,.91,.19],palette.roof,[dx,2,0]);
  }

  const supply=part(root,'network-substation',[-10,0,9]);
  const supplyPad=box(supply,[8,.18,6],palette.concrete,[0,.05,0]);supplyPad.renderOrder=-101;
  for(const x of [-2.4,-1.2,0]){
    box(supply,[.9,2.1,1.3],palette.building,[x,1.15,-1.2]);
    box(supply,[.6,.28,.02],palette.glass,[x,1.55,-.54]);
  }
  const bank=group(supply,'transformer-and-cooling-fins',[1.55,.14,1]);
  box(bank,[2.4,1.55,2.25],palette.steel,[0,.785,0]);
  for(let x=-1.08;x<1.15;x+=.27)box(bank,[.085,1.32,2.74],palette.rail,[x,.79,0]);
  box(bank,[2.48,.11,2.32],F.zinc,[0,1.60,0]);
  for(const x of [-.76,0,.76]){
    cylinder(bank,.145,.74,palette.amber,[x,2,0],null,10);
    for(const y of [1.89,2.05,2.21])cylinder(bank,.205,.063,palette.edge,[x,y,0],null,10);
  }
  for(const z of [-2.96,2.96]){
    for(const x of [-3.88,-2.0,0,2.0,3.88])box(supply,[.07,.94,.07],palette.steel,[x,.58,z]);
    for(const y of [.38,1.02])box(supply,[7.84,.055,.07],palette.steel,[0,y,z]);
  }
  for(const x of [-3.88,3.88])for(const y of [.38,1.02])box(supply,[.07,.055,5.96],palette.steel,[x,y,0]);
  supply.userData.labelAnchor=[1.55,1.79,1];

  const telecom=part(root,'network-telecommunications');
  telecom.userData.labelAnchor=[4,1.55,-8.3];
  for(const [x,z] of [[-14,-8.3],[4,-8.3],[22,-8.3],[-16.5,8],[-2,10]]) {
    box(telecom,[.85,1.5,.7],palette.building,[x,.8,z]);
    for(const y of [.55,.85,1.15])box(telecom,[.58,.12,.025],palette.glass,[x,y,z+.36]);
    box(telecom,[1.2,.1,1],palette.concrete,[x,.06,z]);
  }

  const blue=0x1461ed,amber=0xef8700,cyan=0x009ebd,violet=0x7731de;
  const endPath=z=>[[-27,.35,z],...throat(z).map(([x,y,z])=>[x,.35,z])];
  overlayPath('movement','passenger-route-out',endPath(-5),blue);
  overlayPath('movement','passenger-route-back',endPath(-2).reverse(),blue);
  overlayPath('movement','depot-access',access,blue);
  overlayPath('movement','workshop-road',workshopPath,blue);

  // Two taps, each directly over one of the parked trains. Terminate the bus
  // at the final tap, so there are no arrows into a disconnected stub.
  const taps=[[-18,-5],[18,-2]].map(([x,z])=>({
    supply:[x+1.5,1.74,-7.5], load:[x+1.5,1.74,z], ret:[x+1.5,1.74,.65]
  }));
  overlayPath('power','outgoing-dc-feeder',[[-11.2,2.2,7.8],[-22,1.74,3],[-22,1.74,-7.5],taps[0].supply,taps[1].supply],amber);
  for(const [i,tap] of taps.entries()){
    overlayPath('power','vehicle-supply-'+i,[tap.supply,tap.load],amber,1);
    overlayPath('power','vehicle-return-'+i,[tap.load,tap.ret],cyan,1);
  }
  overlayPath('power','return-circuit',[taps[1].ret,taps[0].ret,[-10,1.74,4.4],[-10,2.2,7.8]],cyan,2);

  const centre=[-22,2.65,8];
  const stations=[-14,4,22].map(x=>[x,1.55,-10.5]);
  overlayPath('information','railway-backbone',[centre,[-27,2.5,5],[-27,1.55,-10.5],...stations],violet);
  for(const tap of stations){
    const x=tap[0];
    overlayPath('information','station-link-'+x,[tap,[x,1.55,-8.3],[x-3,1.7,-6]],violet,1);
  }
  overlayPath('information','power-supervision',[centre,[-17,2.2,7],[-10,2.1,7.8]],violet,2);
  overlayPath('information','depot-supervision',[centre,[-17,2.4,15],[-5,2.4,16],[-2,1.55,10]],violet,2);

  const up=new THREE.Vector3(0,1,0);
  function update(state) {
    const variant=Object.hasOwn(layers,state.variant)?state.variant:'movement';
    for(const [key,node] of Object.entries(layers))node.visible=key===variant;
    const phase=Number.isFinite(state.phase)?state.phase:0;
    const fraction=phaseFraction(phase),step=motionStep(traceSteps,fraction);
    for(const {parent,curve,surfaces,marks} of traces){
      const {pathKind,stage}=parent.userData;
      if(pathKind!==variant)continue;
      const active=variant==='movement'||step===3||step===stage;
      surfaces[0].opacity=active?.92:.26;
      surfaces[1].opacity=active?1:.4;
      const progress=variant==='movement'?fraction*.65:step===3?.5:(fraction-traceSteps[step].at)/(traceSteps[step+1].at-traceSteps[step].at);
      marks.forEach((mark,i)=>{
        mark.visible=active;
        if(!active)return;
        // A full-circuit view holds all arrows still, centred on their paths.
        const t=(i+.2+.62*progress)/marks.length;
        mark.position.copy(curve.getPoint(t));
        if(pathKind!=='information')mark.quaternion.setFromUnitVectors(up,curve.getTangent(t));
      });
    }
    // A service step is station dwell, then a smooth departure and arrival.
    // It travels one way on each dedicated track; power/data overlays use fixed vehicles.
    const stop=Math.max(0,Math.min(5,phase));
    const leg=stop>=2.5?1:0;
    const u=Math.max(0,Math.min(1,(stop-leg*2.5-.40)/1.7));
    const progress=18*(leg+u*u*(3-2*u));
    trainA.position.x=variant==='movement'?-18+progress:-18;
    trainB.position.x=variant==='movement'?18-progress:18;
    // Train B faces the reverse world direction. Both travel forward in their
    // own axes, so both wheelsets roll through the same local angle.
    for(const wheel of runningWheels)wheel.rotation.z=variant==='movement'?-progress/wheelRadius:0;
    // Pin a moving roof instead of the empty midpoint between two trains.
    vehicles.userData.labelAnchor=[trainB.position.x+2.5,1.645,-2];
  }
  update({variant:'movement',phase:0});
  registerAnimator(update);
  return root;
}
