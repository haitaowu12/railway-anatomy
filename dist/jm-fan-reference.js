// Woods JM (May 2022), key components and long-case option. Reference-led
// exterior and qualitative teaching section, not an installation drawing.
export function buildJmFan(root,api,E){
  const {THREE,part,group,mat,box,cylinder,mesh}=api;
  const source=['N-JM-FAN'];
  const fan=E.inspect(part(root,'jm-axial-fan'),'Woods JM long-case axial fan',{sources:source});
  fan.name='jm-reference';fan.position.y=1.42;fan.userData.explorationAssembly='jm-axial-fan';
  const label=(parent,id,name,description,at)=>E.inspect(group(parent,id,at),name,{description,sources:source});
  const steel=mat(0x9da9b4,.40,.70),rim=mat(0x667786,.46,.64),fast=mat(0x8795a7,.39,.71),
    blade=mat(0xbdc9d3,.33,.72),motorPaint=mat(0x4b5f78,.55,.31),cable=mat(0x383a43,.63,.18);
  const tau=Math.PI*2;
  const shell=label(fan,'jm-casing','Cylindrical casing','The long case encloses the impeller and the motor. The cutaway hides a portion of the casing without moving the assembly.');
  const hiddenSkin=group(shell,'jm-casing-reveal');
  // CylinderGeometry uses Y as its axis. Rotating around Z maps it to X.
  function skin(parent,start,length){
    const obj=mesh(parent,new THREE.CylinderGeometry(1.15,1.15,2.64,64,1,true,start,length),steel,[0,0,0],[0,0,Math.PI/2]);
    obj.material=steel.clone();obj.material.side=THREE.DoubleSide;
  }
  skin(shell,Math.PI/2,Math.PI);
  skin(hiddenSkin,-Math.PI/2,Math.PI);
  const flanges=label(fan,'jm-flanges','Fixed circular flanges','The perimeter fixing points join the casing to adjoining ductwork. The illustrated proportions are not a bolt schedule.');
  for(const x of [-1.33,1.33]){
    const shape=new THREE.Shape();shape.absarc(0,0,1.30,0,tau,false);
    const bore=new THREE.Path();bore.absarc(0,0,1.112,0,tau,true);shape.holes.push(bore);
    for(let i=0;i<12;i++){
      const a=(i+.5)*tau/12;const hole=new THREE.Path();hole.absarc(1.226*Math.cos(a),1.226*Math.sin(a),.026,0,tau,true);shape.holes.push(hole);
    }
    mesh(flanges,new THREE.ExtrudeGeometry(shape,{depth:.067,bevelEnabled:false,curveSegments:40}),rim,[x-.033,0,0],[0,Math.PI/2,0]);
  }
  const supports=label(fan,'jm-supports','Four fixed motor-support arms','The arms carry the motor housing and stay still as the shaft and impeller turn.');
  for(let i=0;i<4;i++){
    const a=Math.PI/4+i*tau/4,y=Math.cos(a),z=Math.sin(a);
    box(supports,[.24,.78,.083],rim,[-.65,y*.73,z*.73],[a,0,0]).name='jm-support-arm';
    box(supports,[.32,.10,.20],fast,[-.65,y*1.065,z*1.065],[a,0,0]);
  }
  const motor=label(fan,'jm-motor','Fixed motor housing','The motor is centred on the fan axis. External ribs and end covers are illustrative.',[-.49,0,0]);
  cylinder(motor,.335,.84,motorPaint,[0,0,0],[0,0,Math.PI/2],40);
  for(let i=0;i<20;i++){
    const a=i*tau/20;box(motor,[.63,.044,.032],motorPaint,[0,.345*Math.cos(a),.345*Math.sin(a)],[a,0,0]);
  }
  for(const x of [-.45,.45])cylinder(motor,.35,.093,fast,[x,0,0],[0,0,Math.PI/2],40);
  const terminal=label(fan,'jm-terminal','Casing terminal box and conduit','The terminal box sits outside the airflow. Its conduit runs to the fixed motor housing.');
  box(terminal,[.46,.21,.33],motorPaint,[-.58,1.17,0]);box(terminal,[.485,.049,.35],rim,[-.58,1.29,0]);
  const conduit=new THREE.CatmullRomCurve3([[-.58,1.18,0],[-.58,.96,0],[-.58,.65,.11],[-.58,.31,.15]].map(p=>new THREE.Vector3(...p)));
  mesh(terminal,new THREE.TubeGeometry(conduit,15,.027,8,false),cable);
  const rotor=label(fan,'jm-rotor','Direct-drive hub and impeller','The shaft and hub share one axis. This example has nine blades; Woods lists other configurations.',[.54,0,0]);
  cylinder(rotor,.105,.65,fast,[-.39,0,0],[0,0,Math.PI/2],32);
  cylinder(rotor,.275,.32,rim,[0,0,0],[0,0,Math.PI/2],48);
  cylinder(rotor,.251,.058,blade,[.18,0,0],[0,0,Math.PI/2],48);
  for(let i=0;i<9;i++){
    const arm=group(rotor,'jm-blade-axis');arm.rotation.x=i*tau/9;
    const edge=[[.22,-.119],[.41,-.146],[.72,-.167],[1.035,-.12],[1.065,.015],[.83,.15],[.49,.132],[.22,.091]];
    const geometry=new THREE.BufferGeometry(),pts=[],indices=[];
    for(const side of [-1,1])for(const [r,z]of edge)pts.push(z*(.66+(1-r)*.37)+side*.027,r,z+.18*(r-.31));
    const n=edge.length;
    for(let j=1;j<n-1;j++)indices.push(0,j+1,j,n,n+j,n+j+1);
    for(let j=0;j<n;j++){const k=(j+1)%n;indices.push(j,k,k+n,j,k+n,j+n);}
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));geometry.setIndex(indices);geometry.computeVertexNormals();
    mesh(arm,geometry,blade).name='jm-blade';
    cylinder(rotor,.027,.022,fast,[.217,.202*Math.cos(i*tau/9),.202*Math.sin(i*tau/9)],[0,0,Math.PI/2],10);
  }
  const flow=group(fan,'jm-flow');
  const flowMat=new THREE.MeshBasicMaterial({color:0x70bced,transparent:true,opacity:.9});
  for(let j=0;j<12;j++)mesh(flow,new THREE.ConeGeometry(.045,.135,12),flowMat)
    .rotation.z=Math.PI/2;
  fan.userData.functionalPaths=[{id:'jm-air-motion',label:'Follow the axis through the fan',description:'The fixed casing and flanges guide the duct path. The motor spins the shaft and blades; the arrows illustrate through-flow, not an airflow calculation.',steps:[{label:'Flanges',nodeName:flanges.name},{label:'Impeller',nodeName:rotor.name},{label:'Fixed motor arms',nodeName:supports.name},{label:'Casing and outlet',nodeName:shell.name}],sources:source}];
  return ({phase=0,signals=true}={})=>{
    const p=Math.max(0,Math.min(1,phase/5)), progress=Math.max(0,Math.min(1,(p-.32)/.60));
    hiddenSkin.visible=!(p>=.19&&p<.965);
    rotor.rotation.x=4*tau*progress;
    flow.visible=signals&&p>=.55&&p<.90;
    flow.children.forEach((arrow,i)=>{
      const theta=(i%3)*tau/3+.35;
      arrow.position.set(2.21-4.42*((i/12+p*2.2)%1),.87*Math.cos(theta),.87*Math.sin(theta));
    });
  };
}
