// Layout reference: TSB advisory 617-02/21, Figs. 2–3 and axle description.
// Teaching section: no OEM dimensions, fit, load, or bearing-speed model.
export function buildCartridgeAxle(parent,api,E){
  const {THREE,M,mat,group,part,box,cylinder,mesh,shell}=api;
  const root=part(parent,'depot-wheelset',[0,1.20,0]);
  root.name='cartridge-axle-exhibit';root.userData.explorationAssembly='depot-wheelset';
  E.inspect(root,'Inboard cartridge and wheel hubs',{sources:['MD11'],description:'An Ottawa Citadis Spirit arrangement: two outboard wheels, two inboard bearing cartridges and a connecting axle.'});
  const sources=['MD11'], steel=mat(0x89949e,.43,.60);
  const cast=mat(0x414d60,.67,.31), tyre=mat(0x555c65,.52,.50), amber=mat(0xb17c3f,.56,.49);
  const named=(host,id,label,description,at)=>E.inspect(group(host,id,at),label,{sources,description});
  const axis=[0,0,Math.PI/2];
  function ring(host,name,x,inner,outer,width,material,section=false){
    const shape=[[inner,-width/2],[outer,-width/2],[outer,width/2],[inner,width/2],[inner,-width/2]];
    let geometry;
    let rotation=axis;
    if(section){
      const a=-2*Math.PI/3,b=2*Math.PI/3, profile=new THREE.Shape();
      profile.absarc(0,0,outer,a,b,false);
      profile.lineTo(inner*Math.cos(b),inner*Math.sin(b));
      profile.absarc(0,0,inner,b,a,true);profile.closePath();
      geometry=new THREE.ExtrudeGeometry(profile,{depth:width,bevelEnabled:false,curveSegments:32});
      geometry.translate(0,0,-width/2);rotation=[0,Math.PI/2,0];
    }else geometry=new THREE.LatheGeometry(shape.map(([r,y])=>new THREE.Vector2(r,y)),36);
    const n=mesh(host,geometry,material,[x,0,0],rotation);
    n.name=name;return n;
  }
  box(root,[5.9,.14,1.75],M.core,[0,-.965,0]);
  const moving=named(root,'iponam-rotating-core','Splined axle and wheel hubs','The axle links the hubs. Follow the blue index marks on the wheels and shaft through a quarter turn. The cartridge housings stay on the stand.');
  const shaft=cylinder(moving,.17,4.1,M.steel,[0,0,0],axis,32);shaft.name='iponam-solid-axle';
  const blue=new THREE.MeshBasicMaterial({color:0x2373e0});
  // The reference stripe is a teaching aid. The shaft has a circular
  // section so its rotation would otherwise be invisible from the side.
  box(moving,[1.52,.041,.007],blue,[0,0,.171]).name='iponam-shaft-index';
  for(const s of [-1,1]){
    const tag=s<0?'left':'right';
    const hub=named(moving,'iponam-hub-'+tag,'Wheel hub','The resilient wheel mounts to the outside face of this hub.',[s*2.02,0,0]);
    ring(hub,'hub-flange',0,.157,.55,.18,steel);
    // The inner edge of the wheel web must extend past the bolt circle,
    // otherwise the visible bolt heads float outside the wheel.
    ring(hub,'resilient-wheel-web',s*.14,.31,.72,.10,cast);
    ring(hub,'resilient-wheel-rim',s*.18,.70,.868,.23,tyre);
    ring(hub,'wheel-running-face',s*.18,.868,.886,.23,steel);
    const rimIndex=box(hub,[.223,.081,.007],blue,[s*.18,0,.887]);
    rimIndex.name='iponam-rim-index';
    box(hub,[.007,.072,.18],blue,[s*.296,0,.79]);
    // Repeating heads make rotation visible; not a supplier bolt pattern.
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      cylinder(hub,.043,.046,steel,[s*.213,.42*Math.cos(a),.42*Math.sin(a)],axis,6);
    }
    const cartridge=named(root,'iponam-cartridge-'+tag,'Inboard bearing cartridge','The cartridge sits inboard of the wheel. Its housing supports two tapered roller bearings. In the cutaway the bronze bands mark where rollers run, without simulating their spin.',[s*1.56,0,0]);
    const sleeve=group(cartridge,'iponam-sectional-cover');shell(sleeve);
    ring(sleeve,'cartridge-outer-wall',0,.376,.42,.72,cast);
    ring(cartridge,'fixed-inboard-end',-s*.35,.182,.408,.08,cast);
    ring(cartridge,'fixed-outboard-end',s*.35,.225,.404,.08,cast);
    for(const x of [-.168,.168]) {
      const row=group(cartridge,'iponam-bearing-row',[x,0,0]);
      ring(row,'outer-race',0,.333,.376,.21,steel,true);
      // The bronze annulus locates a row between two races. It
      // represents the full swept envelope, not a solid bronze bush.
      ring(row,'visible-conical-roller-envelope',0,.235,.333,.175,amber);
      ring(moving,'inner-race',s*1.56+x,.17,.235,.185,steel);
    }
    // Contact only the outer race supports. A solid stand through the
    // cutaway used to occupy the rolling-element envelope.
    box(root,[.42,.325,.60],cast,[s*1.56,-.5825,0]);
    for(const x of [-.168,.168])box(root,[.10,.048,.115],cast,[s*1.56+x,-.397,0]);
    box(root,[.62,.15,1.0],M.steel,[s*1.56,-.82,0]);
  }
  const spin=f=>{moving.rotation.x=f*2*Math.PI;};
  return spin;
}
