// The public landing follows TransLink's Metrotown photograph (June 2017).
// The shaft is a separately framed teaching section, not a survey or a controls model.
export const LIFT_RISE=4.1;
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{const a=clamp(x);return a*a*(3-2*a);};
export function liftPose(p){
 p=clamp(p);
 return {
  height:LIFT_RISE*ease((p-.43)/.31),
  lowerDoor:ease((p-.07)/.11)*(1-ease((p-.32)/.10)),
  upperDoor:ease((p-.78)/.10),
  riderZ:3.05-3.39*ease((p-.19)/.12)+3.28*ease((p-.89)/.11)
 };
}
export function buildStationLiftReference(api){
 const {THREE,mat,startModel,part,group,box,cylinder,tube,mesh,registerAnimator}=api;
 const root=startModel('station-lift-reference');
 const photo=part(root,'station-lift-reference');photo.name='lift-photo-landing';
 const shell=part(root,'station-lift-shaft');shell.name='lift-teaching-section';
 const materials={
  steel:mat(0xb2b6b7,.48,.66), dark:mat(0x32383d,.64,.48), aluminum:mat(0xd7dbd9,.50,.50),
  tile:mat(0xaeb0a8,.92,.02), grout:mat(0x787d79,.88,.02), sand:mat(0xb0ab9b,.93,.02),
  yellow:mat(0xe8b947,.55,.19), blue:mat(0x21577f,.64,.08), rubber:mat(0x333b42,.79,.05),
  glass:new THREE.MeshPhysicalMaterial({color:0xcadddf,opacity:.20,transparent:true,depthWrite:false,roughness:.22,metalness:.12}),
  light:new THREE.MeshBasicMaterial({color:0xfff4d4}), sky:new THREE.MeshBasicMaterial({color:0xcadce6}),
  accent:new THREE.MeshBasicMaterial({color:0x3085d5})
 };
 const m=materials, frame=1.20, carDepth=2.1, doorZ=1.055, opening=.72;
 function shaftFrame(parent,rise){
  for(const x of [-frame,frame])for(const z of [-1.22,1.23])box(parent,[.11,rise,.11],m.dark,[x,rise/2-.18,z]);
  for(let y=.03;y<rise;y+=1.18){
   for(const x of [-frame,frame])box(parent,[.074,.055,2.46],m.steel,[x,y,0]);
   box(parent,[2.46,.06,.082],m.dark,[0,y,-1.22]);
   if(y>.15)for(const x of [-frame,frame])box(parent,[.014,1.08,2.24],m.glass,[x,y-.58,0]);
  }
 }
 function ceiling(parent){
  const c=group(parent,'stationhouse-ceiling');
  box(c,[7.72,.13,3.85],m.sand,[-1.45,2.90,2.75]);
  for(let x=-4.96;x<2.20;x+=.61)box(c,[.019,.009,3.85],m.grout,[x,2.832,2.75]);
  for(const x of [-4.3,-2.6,-.85,1.17])box(c,[.093,.018,2.72],m.light,[x,2.818,2.79]);
 }
 function landing(parent,y,detailed=false){
  const f=group(parent,'landing-floor',[0,y,0]);
  // Tile surface begins at the landing sill so it cannot hide the car floor.
  box(f,[7.72,.21,4.10],m.grout,[-1.45,-.107,3.15]);
  if(!detailed)box(f,[7.72,.025,4.10],m.tile,[-1.45,-.018,3.15]);
  if(detailed)for(let i=0;i<13;i++)for(let j=0;j<7;j++){
   const tint=[m.tile,m.tile,m.sand][(i*31+j*17)%3];
   box(f,[.584,.025,.572],tint,[-5.02+i*.593,-.018,1.405+j*.584]);
  }
  box(f,[1.46,.038,.125],m.aluminum,[0,-.018,1.075]).name='landing-sill';
  for(const x of [-.91,.91])box(f,[.28,2.34,.18],m.steel,[x,1.17,1.19]);
  box(f,[2.15,.24,.19],m.steel,[0,2.24,1.19]);
  return f;
 }
 function leaves(parent,kind,z){
  const nodes=[];
  for(const sign of [-1,1]){
   const g=group(parent,kind+(sign<0?'-left':'-right'),[sign*opening/2,1.085,z]);
   box(g,[.58,1.48,.047],m.glass,[0,.08,.005]);
   // Metal stiles frame a continuous window; the solid outer edges are opaque.
   for(const dx of [-.327,.327])box(g,[.062,2.118,.048],m.aluminum,[dx,0,.006]);
   for(const dy of [-.905,.905])box(g,[.70,.30,.048],m.aluminum,[0,dy,.007]);
   nodes.push({sign,g});
  }
  return nodes;
 }
 function car(parent){
  const c=group(parent,'lift-car-body');
  box(c,[2.21,.14,carDepth],m.rubber,[0,-.07,0]).name='car-floor';
  box(c,[1.45,.026,.09],m.aluminum,[0,-.013,doorZ]).name='car-sill';
  box(c,[2.21,.105,carDepth],m.dark,[0,2.27,0]);
  for(const x of [-1.06,1.06]){
   box(c,[.025,1.78,1.94],m.glass,[x,1.14,0]);
   box(c,[.08,.30,2.00],m.steel,[x,.16,0]);
   for(const z of [-1.00,1.00])box(c,[.085,2.22,.085],m.aluminum,[x,1.11,z]);
   tube(c,[[x*.91,.91,-.86],[x*.91,.91,.85]],.028,m.aluminum,{straight:true});
  }
  box(c,[2.10,1.88,.027],m.glass,[0,1.18,-1.025]);
  box(c,[2.09,.26,.09],m.steel,[0,.13,-1.02]);
  for(const x of [-.58,.58])box(c,[.13,.022,1.60],m.light,[x,2.201,0]);
  return c;
 }
 const photoFloor=landing(photo,0,true);shaftFrame(photo,3.04);ceiling(photo);
 const imageCar=car(photo);leaves(imageCar,'photo-car-door',doorZ);leaves(photoFloor,'photo-landing-door',doorZ+.076);
 // The stairs and yellow nosings are separate from the step-free route.
 const stair=part(photo,'station-lift-adjacent-stair');
 for(let i=0;i<10;i++){
  const z=1.44-i*.287, y=.17*(i+1);
  box(stair,[1.94,y,.291],m.sand,[-2.93,y/2-.016,z]);
  box(stair,[1.95,.019,.048],m.yellow,[-2.93,y-.008,z+.121]);
 }
 for(const x of [-3.91,-1.95]){
  tube(stair,[[x,.91,1.72],[x,2.62,-1.17]],.029,m.aluminum,{straight:true});
  for(const i of [0,3,6,9])cylinder(stair,.019,.78,m.steel,[x,.54+.17*i,1.44-i*.287],null,12);
 }
 for(const x of [-4.69,2.14]){
  box(photo,[.27,2.88,.29],m.sand,[x,1.43,1.24]);
  box(photo,[.11,2.76,3.30],m.glass,[x,1.39,2.5]);
  for(const z of [1.32,2.28,3.28,4.10])box(photo,[.12,2.74,.075],m.dark,[x,1.36,z]);
 }
 box(photo,[.82,.30,.087],m.blue,[-.49,2.59,1.26]);
 // Small generic lift pictogram, not actual signage artwork.
 box(photo,[.205,.195,.012],m.light,[-.72,2.59,1.312]);
 box(photo,[.154,.133,.014],m.blue,[-.72,2.58,1.321]);
 for(const x of [-.758,-.685]){
  cylinder(photo,.019,.017,m.light,[x,2.611,1.332],[Math.PI/2,0,0],12);
  box(photo,[.025,.05,.020],m.light,[x,2.563,1.332]);
 }
 const upper=landing(shell,LIFT_RISE), lower=landing(shell,0);
 const lowDoors=leaves(lower,'lower-landing-door',doorZ+.076), upDoors=leaves(upper,'upper-landing-door',doorZ+.076);
 shaftFrame(shell,LIFT_RISE+2.64);
 // Side cutaway: no door lock, drive train or safety circuitry is represented.
 for(const x of [-1.08,1.08])box(shell,[.09,LIFT_RISE+2.17,.10],m.steel,[x,(LIFT_RISE+2.17)/2,-.86]);
 const moving=part(shell,'metrotown-lift-car');moving.name='travelling-lift-car';
 car(moving); const innerDoors=leaves(moving,'travelling-car-door',doorZ);
 const path=part(shell,'station-lift-route');
 for(const y of [0,LIFT_RISE]){
  tube(path,[[0,y+.024,3.35],[0,y+.024,1.19]],.017,m.accent,{straight:true});
  for(const z of [2.12,2.78,3.30])box(path,[.34,.012,.052],m.accent,[0,y+.024,z]);
 }
 const rider=group(path,'passenger-position');
 const ring=mesh(rider,new THREE.TorusGeometry(.16,.025,8,28),m.accent,[0,.027,0]);ring.rotation.x=Math.PI/2;
 cylinder(rider,.092,.074,m.accent,[0,.40,0],null,20);
 const moveLeaves=(nodes,a)=>nodes.forEach(({g,sign})=>{g.position.x=sign*(opening/2 + a*.704);});
 function animate(s){
  const section=s.variant==='section',p=liftPose((s.phase||0)/5);
  photo.visible=!section;shell.visible=section;
  moving.position.y=p.height;
  moveLeaves(lowDoors,p.lowerDoor);moveLeaves(upDoors,p.upperDoor);moveLeaves(innerDoors,Math.max(p.lowerDoor,p.upperDoor));
  rider.position.set(0,p.height,p.riderZ);
 }
 animate({variant:'landing',phase:0});registerAnimator(animate);
 return root;
}
