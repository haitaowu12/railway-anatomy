import {DEPOT_SEGMENTS, DEPOT_ROADS, DEPOT_ROUTES, DEPOT_GATE, DEPOT_STOP, depotPosition} from './depot-layout.js';

// The overview and the arrival case are two uses of the SAME plan. Yard
// connections show route topology. The turnout laboratory covers frog gaps,
// check rails, point locking and wheel guidance at mechanical scale.
export function buildDepotSite(api,helpers) {
  const {THREE,M,mat,group,part,mesh,cylinder,shell}=api;
  const {id,root,F,P,animations,chosen,vehicle,moveVehicle,studyPhase,
    infoBoard,stabledSet,walkway,buffer,signal,zoneFence,explode,alt,plantCabinet}=helpers;
  const overview=id==='depot-overview', datum=.1;
  const site=part(root,overview?'depot-layout':'depot-throat');
  const throat=overview?part(site,'depot-throat'):site;
  const reception=part(site,'depot-reception');
  const yard=part(site,'depot-stabling');
  const wash=part(site,'depot-wash-plant');
  const points=part(throat,'depot-yard-points');
  const works=part(site,'depot-maintenance-road');
  const aprons=mat(0xc1c8c8,.88,.025), sleeper=mat(0x645f57,.87,.02);
  const railMetal=mat(0x43545d,.54,.48), headMetal=mat(0xd3dee3,.36,.52);
  const yellow=mat(0xe7a841,.5,.07), blue=mat(0x245fba,.45,.08), aqua=mat(0x2b8796,.55,.15);
  const block=(p,dims,at,m,name)=>{
    const b=mesh(p,new THREE.BoxGeometry(...dims),m,at);
    b.name=name;return b;
  };

  // A tapered site leaves room for the ladder without acres of empty slab.
  // The only hole through the site slab is the actual two-pit building.
  const footprint=[[-52,-8],[-34,-8],[-18,-19],[23,-19],[23,overview?15:9],
    [overview?-23:-13,overview?15:9],[-32,.3],[-52,.3]];
  const slabShape=new THREE.Shape(footprint.map(([x,z])=>new THREE.Vector2(x,-z)));
  slabShape.holes.push(new THREE.Path([[-6.5,-17.575],[12.5,-17.575],[12.5,-10.925],[-6.5,-10.925]]
    .map(([x,z])=>new THREE.Vector2(x,-z))));
  const slab=mesh(site,new THREE.ExtrudeGeometry(slabShape,{depth:.69,bevelEnabled:false}),aprons,[0,datum-.69,0],[-Math.PI/2,0,0]);
  slab.name='graded-yard-platform';slab.renderOrder=-107;
  const ballast=mat(0x8d9192,.96,.015);
  // Constant perpendicular gauge on curves. Shared nodes use their exact
  // horizontal or ladder tangent, so both rails meet without a lateral step.
  const junctions=new Map();
  for(const seg of DEPOT_SEGMENTS)if(seg.nodes.length===2||seg.id.endsWith('-lead')){
    const [x,z]=seg.nodes[0],[u,v]=seg.nodes.at(-1);
    const heading=Math.atan2(v-z,u-x);
    for(const p of seg.nodes)junctions.set(p.map(n=>n.toFixed(4)).join(),heading);
  }
  function section(nodes,i){
    const [x,z]=nodes[i],a=nodes[Math.max(0,i-1)],b=nodes[Math.min(nodes.length-1,i+1)];
    const theta=junctions.get(nodes[i].map(n=>n.toFixed(4)).join())??Math.atan2(b[1]-a[1],b[0]-a[0]);
    return {x,z,theta};
  }
  function ribbon(parent,nodes,off,width,lower,upper,material,name) {
    const coords=[],indices=[];
    for(let i=0;i<nodes.length;i++){
      const {x,z,theta}=section(nodes,i);
      for(const [d,y] of [[-1,lower],[-1,upper],[1,upper],[1,lower]]) {
        const lateral=off+d*width/2;
        coords.push(x-lateral*Math.sin(theta),datum+y,z+lateral*Math.cos(theta));
      }
      const k=i*4;
      if(i)for(let a=0;a<4;a++){
        const b=(a+1)%4;indices.push(k-4+a,k-4+b,k+b,k-4+a,k+b,k+a);
      }
    }
    const k=coords.length/3-4;
    indices.push(0,2,1,0,3,2,k,k+1,k+2,k,k+2,k+3);
    const geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));geom.setIndex(indices);geom.computeVertexNormals();
    const m=mesh(parent,geom,material);m.name=name;return m;
  }

  // Distinct strips of ballast join at switches. The workshop rails bear
  // directly on the pit edges. No apron, sleepers or service path fills a pit.
  const blades=[];
  for(const {id:road,nodes,startsAtTurnout} of DEPOT_SEGMENTS){
    const owner=road==='reception'?reception:road==='W'?wash:road.startsWith('S')&&road.length===2?yard:road.startsWith('H')&&road.length===2?works:points;
    const g=group(owner,'road-'+road);
    const rails=part(g,'running-rail');
    const pit=road==='H1'||road==='H2';
    const [first,last]=[nodes[0],nodes.at(-1)];
    const beds=pit?[[first,[-6.5,first[1]]],[[12.5,first[1]],last]]:[nodes];
    for(const bed of beds){
      ribbon(g,bed,0,2.06,.0005,startsAtTurnout?.031:.028,ballast,'ballast-shoulder').renderOrder=-95;
      const curve=new THREE.CurvePath();
      for(let i=1;i<bed.length;i++)curve.add(new THREE.LineCurve3(
        new THREE.Vector3(bed[i-1][0],0,bed[i-1][1]),new THREE.Vector3(bed[i][0],0,bed[i][1])));
      const length=curve.getLength(),n=Math.ceil(length/.72);
      for(let j=0;j<n;j++){
        const t=(j+.5)/n,p=curve.getPoint(t),dir=curve.getTangent(t);
        if(startsAtTurnout&&t*length<2)continue;
        const tie=block(g,[.16,.09,1.81],[p.x,datum+.069,p.z],sleeper,'yard-sleeper');
        tie.rotation.y=-Math.atan2(dir.z,dir.x);
      }
    }
    for(const side of [-1,1]){
      ribbon(rails,nodes,.58*side,.145,.113,.18,railMetal,'yard-rail-foot');
      ribbon(rails,nodes,.58*side,.055,.18,.25,railMetal,'yard-rail-web');
      ribbon(rails,nodes,.58*side,.096,.25,.295,headMetal,'depot-rail-head');
    }
    if(!startsAtTurnout)continue;
    const {x,z,theta}=section(nodes,0);
    const turnout=group(points,'yard-turnout-'+road,[x,datum,z]);
    turnout.rotation.y=-theta;
    const sign=road==='H-entry'||road.startsWith('S1')||road.startsWith('S2')?-1:1;
    const drive=group(turnout,'yard-point-drive',[.1,0,-1.44*sign]);
    block(drive,[.81,.24,.49],[0,.16,0],F.seam,'yard-drive-base');
    block(drive,[.86,.05,.54],[0,.3,0],yellow,'yard-drive-cover');
    block(turnout,[.055,.048,1.85],[.1,.149,-.63*sign],M.steel,'yard-drive-link');
    for(const side of [-1,1]){
      const blade=group(turnout,'yard-switch-blade',[.035,.274,side*.482]);
      block(blade,[1.56,.038,.047],[.78,0,0],M.aluminum,'yard-blade-taper');
      blade.userData.junction=road;blades.push(blade);
    }
  }
  // The parking end of each road has a physical stop. The three other
  // roads retain clear run-out beyond the cleaning plant and the hall.
  for(const [road,z] of Object.entries(DEPOT_ROADS)){
    const owner=road[0]==='H'?works:road==='W'?wash:yard;
    const stop=group(owner,'yard-buffer-stop',[DEPOT_STOP-.5,datum,z]);
    stop.userData.road=road;
    buffer(stop,[0,0,0],road[0]==='H'?'depot-maintenance-road':road==='W'?'depot-wash-plant':'depot-stabling');
  }

  const gate=part(site,'depot-network-boundary',[DEPOT_GATE,datum,DEPOT_ROADS.W]);
  for(const s of [-1,1]){
    block(gate,[.15,2.45,.15],[0,1.225,s*1.96],F.seam,'boundary-post');
    block(gate,[.88,.68,.105],[0,2.22,s*1.96],blue,'boundary-sign');
    block(gate,[.54,.1,.13],[0,2.22,s*1.96],P.pale,'boundary-band');
  }
  for(let i=-4;i<=4;i++)block(gate,[.18,.015,.28],[0,.134,i*.435],F.paint,'network-dash');
  for(const [x,z] of [[-33.9,-5.86],[-24.9,-2.58]]){
    const s=signal(site,[x,datum,z]);s.rotation.y=-Math.PI/2;
  }
  infoBoard(site,'depot-controller',[-37.1,datum,-1.24],'track');
  walkway(site,[-37.95,.131,-2.17],8.3,'depot-staff-access');

  const hall=part(works,'depot-maintenance-road',[3,datum,-14.25]);
  hall.name='yard-through-shed';
  const roof=F.serviceHall(hall,19,6.65,4.95,[-1.51,1.51]);
  shell(roof);explode(roof,[0,1.65,0]);
  for(const side of [-1,1]){
    block(hall,[.12,.31,6.61],[side*9.58,4.55,0],blue,'hall-fascia');
    for(const z of [-1.51,1.51])block(hall,[.1,.23,2.37],[side*9.64,3.99,z],yellow,'portal-mark');
  }
  const shedTrain=vehicle(hall,[.50,0,1.51],.66);
  shedTrain.name='hall-arrival-vehicle';
  // A gantry has columns outside the clear path, never a centre post in
  // the rail corridor. The wash study develops the equipment in detail.
  const bay=group(wash,'open-wash-gantry',[-2.5,datum,-4.2]);
  for(const s of [-1,1]){
    for(const x of [-3.4,0,3.4])block(bay,[.18,3.48,.15],[x,1.74,1.61*s],F.seam,'wash-post');
    block(bay,[7,.46,.1],[0,3.12,1.61*s],aqua,'wash-fascia');
    for(const x of [-2.3,2.3])cylinder(bay,.202,2.46,P.brush,[x,1.57,s*1.31],null,14);
  }
  const washRoof=group(bay,'wash-canopy');
  F.roof(washRoof,7.2,3.45,3.52);shell(washRoof);explode(washRoof,[0,1.1,0]);
  // Mark the empty run-out to the right of the wash without placing
  // obstructions in the path of the vehicle.
  for(const s of [-1,1])block(bay,[7,.025,.075],[0,.053,s*1.275],yellow,'wash-edge');

  for(const key of overview?['S1','S2','S3']:['S3']){
    const set=stabledSet(yard,11.7,DEPOT_ROADS[key],.59,datum);
    set.userData.road=key;
  }
  // Berth access paths meet beyond the stops. None crosses a live rail.
  for(const [z,start] of [[-9.9,-7.6],[-2.18,2.1],[.9,2.1],[4.3,3.5],[7.7,3.5]])
    walkway(site,[(start+21.87)/2,.131,z],21.87-start,'depot-staff-access');
  const spine=walkway(site,[22.23,.131,-1.1],18.35,'depot-staff-access');
  spine.rotation.y=Math.PI/2;
  const masts=[];
  for(const [x,z] of [[-38,-6.7],[-21,-1.85],[1,-8.3],[17,-7.15],[-7,6.65],[10,8.45],[19,8.45]]){
    const mast=group(site,'yard-lighting',[x,datum,z]);
    F.yardMast(mast,0,0,3.65);
    masts.push(mast);
  }
  if(overview){
    const stores=part(site,'depot-stores',[-16,datum,10.03]);
    F.yardFrontage(stores,8.1,4.2,3.03);
    const planning=part(site,'depot-work-planning',[-6.4,datum,10.3]);
    F.yardFrontage(planning,6.8,3.36,2.86);
    plantCabinet(site,'depot-facility-power',[1.8,datum,10.5],[1.3,2.4,1.7]);
    const lane=group(site,'south-service-access',[0,datum-.026,0]);
    F.road(lane,.85,13.93,43.15,1.73);
    walkway(site,[.63,.131,12.67],42.5,'depot-staff-access');
    const link=walkway(site,[22.23,.131,10.55],5.23,'depot-staff-access');
    link.rotation.y=Math.PI/2;
    const transfer=walkway(site,[-10.5,.131,9.87],4.9,'depot-staff-access');
    transfer.rotation.y=Math.PI/2;
    walkway(site,[-3.69,.131,7.7],12.88,'depot-staff-access');
  }

  const marker=group(site,'stabling-emphasis');
  const lamp=new THREE.MeshBasicMaterial({color:0xffd385});
  for(const z of [DEPOT_ROADS.S1,DEPOT_ROADS.S2,DEPOT_ROADS.S3]){
    for(const s of [-1,1])block(marker,[14.55,.03,.115],[11.7,.149,z+s*1.209],lamp,'stabling-limit');
    for(const x of [4.45,18.95])
      for(const offset of [-.905,.905])block(marker,[.11,.03,.61],[x,.149,z+offset],lamp,'stabling-end');
  }
  for(const mast of masts){
    for(const delta of [-.245,.245]){
      const beam=block(mast,[.202,.133,.035],[delta,3.603,-.245],lamp,'lamp-face');
      beam.rotation.x=.37;
      animations.push(s=>{beam.visible=chosen(s)==='night';});
    }
  }
  // A visual tracing aid, independent of the physical point blades. The
  // depth-tested strip sits above the sleepers and under vehicles. Stop the
  // strip at the portal and resume on the far side of the open pit.
  const route=group(site,'arrival-centreline');
  const traces=new Map();
  for(const [key,path] of Object.entries(overview?DEPOT_ROUTES:{arrival:[[-51.5,-4.2],[-33.75,-4.2]]})){
    const trace=group(route,'trace-'+key);
    traces.set(key,trace);
    const color=key==='W'?0x008a8d:key.startsWith('S')?0xe5680d:0x185bfa;
    const material=new THREE.MeshBasicMaterial({color});
    const z=path.at(-1)[1];
    const parts=key.startsWith('H')?[[...path.slice(0,-1),[-6.64,z]],[[12.64,z],path.at(-1)]]:[path];
    for(const nodes of parts){
      const mark=ribbon(trace,nodes,0,.48,.21,.26,material,'reception-highlight');
      mark.renderOrder=18;
    }
    const x2=key.startsWith('H')?-9:overview?18:-34.8;
    for(const [x,lane] of [[overview?-34:-43.4,-4.2],[x2,z]]){
      for(const s of [-1,1])block(trace,[1.02,.045,.22],[x,.43,lane+s*.23],material,'arrival-chevron').rotation.y=s*.53;
    }
  }
  let arriving,leaving;
  if(overview){
    arriving=vehicle(reception,[-38,datum,-4.2],.75);
  }else{
    const arrival=alt('reception');
    arriving=vehicle(part(arrival,'depot-reception'),[-46.8,datum,-4.2],.75);
    const departure=alt('dispatch');
    leaving=vehicle(part(departure,'depot-dispatch'),[12,datum,-.8],.75);
    leaving.name='yard-dispatch-vehicle';
    infoBoard(departure,'depot-dispatch',[16.6,datum,-2.82],'rows');
    const work=part(alt('handover'),'depot-work-handover');
    work.userData.explorationAssembly='depot-work-handover';
    const assigned=vehicle(work,[11.7,datum,2.6],.75);
    assigned.name='handover-stationary-vehicle';
    infoBoard(work,'depot-work-handover',[15.7,datum,4.76],'rows');
    const fence=group(work,'separate-work-road-boundary',[5.4,datum,2.6]);
    fence.rotation.y=Math.PI/2;
    zoneFence(fence,'depot-personnel-protection',[0,.13,0],2.48);
  }
  arriving.name='yard-reception-vehicle';
  // Put a cab only at exposed ends of each consist. The windscreen is
  // inset between the rounded corners of the same vehicle body.
  const cab=(car,side)=>{
    const end=group(car.getObjectByName('carbody'),'yard-driving-cab',[side*5.30,0,0]);
    end.rotation.y=side<0?Math.PI:0;
    block(end,[.043,.78,1.51],[0,2.06,0],M.core,'windscreen-gasket');
    for(const h of [-1,1]){
      block(end,[.04,.65,.64],[.023,2.06,h*.35],M.glass,'cab-glass');
      block(end,[.055,.11,.225],[.027,1.23,h*.59],lamp,'marker-lens');
    }
    block(end,[.064,.144,1.53],[.015,1.49,0],blue,'vehicle-nose-band');
  };
  for(const car of [arriving,shedTrain,leaving,root.getObjectByName('handover-stationary-vehicle')]){
    if(car){cab(car,-1);cab(car,1);}
  }
  for(const set of yard.children.filter(c=>c.name==='stabled-two-car-set')){
    cab(set.children[0],-1);cab(set.children[1],1);
  }
  animations.push(state=>{
    const selected=chosen(state),t=studyPhase(state);
    const night=selected==='night';
    marker.visible=night;
    // A lower-contrast apron and berth lighting separate the occupied roads
    // while keeping the same positions, rail geometry and view framing.
    aprons.color.setHex(night?0x65748a:0xc1c8c8);
    ballast.color.setHex(night?0x576777:0x8d9192);
    route.visible=state.signals!==false&&(overview||selected==='reception');
    const traced=overview?(state.depotRoad||(night?'S2':'H2')):'arrival';
    for(const [id,trace] of traces)trace.visible=traced===id;
    for(const b of blades){
      const junction=b.userData.junction;
      const open=selected==='dispatch'&&['S-entry','S1-return'].includes(junction)
        ||selected==='handover'&&['S-entry','S2-return'].includes(junction)
        ||['hall-arrival','layout'].includes(selected)&&['H-entry','H2-return'].includes(junction);
      b.rotation.y=open?-.046:0;
    }
    if(overview)return;
    moveVehicle(arriving,depotPosition('reception',t),-46.8);
    moveVehicle(leaving,depotPosition('dispatch',t),12);
    // The H2 case begins with all wheels on the tangent after the last
    // connection. Its resting pose is identical to that of the overview.
    moveVehicle(shedTrain,selected==='hall-arrival'?depotPosition('hall-arrival',t)-3:.5,-14.1);
  });
}
