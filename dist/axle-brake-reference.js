// OEM sheet P-1265 p.3: the WZT product exterior is the reference, not
// the surrounding axle, wheel, rotor construction or installation.
import {createEquipmentDetails} from './equipment-details.js';
export const AXLE_BRAKE_VIEWS={'axle-disc-brake':{camera:[6.4,2.15,2.95],target:[0,1.18,0],distance:10}};
const SOURCE='N-AXLEACT-WZT';
const center=1.03, outer=.77, inner=.33, face=.071, pad=.075, gap=.065;

// Normalized demonstration time. Keep angular speed constant until the
// pads touch, then integrate a linear fall to zero before the pads release.
// No friction, inertia or stopping-distance calculation is implied.
export function brakePose(progress){
  const p=Math.min(1,Math.max(0,Number(progress)||0));
  const touch=.32, stop=.7, release=.75;
  const contact=p>=touch&&p<=release;
  const travel=contact?0:gap*(p<touch?1-p/touch:(p-release)/(1-release));
  const dt=Math.min(stop-touch,Math.max(0,p-touch));
  const angle=-Math.PI*4*(Math.min(p,touch)+dt*(1-.5*dt/(stop-touch)));
  return {contact,travel,angle};
}

export function buildAxleBrakeView(id,api){
  const {THREE,startModel,part,group,mesh,mat,box,cylinder,roundedPanel,registerAnimator}=api;
  const E=createEquipmentDetails(api), steel=mat(0x848e9a,.45,.60), cast=mat(0x4c5561,.65,.33),
    bright=mat(0xaeb8c3,.39,.70), dark=mat(0x383840,.72,.15), friction=mat(0xae6142,.85,.03),
    context=mat(0x414752,.78,.19), turned=mat(0x9198a3,.54,.62);
  const root=E.inspect(part(startModel(id),id),'AxleAct Compact WZT · teaching assembly',{sources:[SOURCE]});
  root.userData.explorationAssembly=id;
  const named=(p,n,label,description)=>E.inspect(group(p,n),label,{description,sources:[SOURCE]});
  const orient=[Math.PI/2,0,0];
  const sleeve=(p,n,ri,ro,d,z,m)=>E.annulus(p,n,ri,ro,d,m,[0,0,z]);
  const profile=(p,xy,d,z,m)=>{
    const s=new THREE.Shape(xy.map(v=>new THREE.Vector2(...v)));s.closePath();
    return mesh(p,new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.014,bevelThickness:.012,bevelSegments:2,steps:1}),m,[0,0,z-d/2]);
  };
  const padShape=(p,inR,outR,d,z,m)=>{
    const xy=[];
    for(let k=0;k<=14;k++){const t=1.24+k*.66/14;xy.push([outR*Math.cos(t),center+outR*Math.sin(t)]);}
    for(let k=14;k>=0;k--){const t=1.24+k*.66/14;xy.push([inR*Math.cos(t),center+inR*Math.sin(t)]);}
    const s=new THREE.Shape(xy.map(v=>new THREE.Vector2(...v)));s.closePath();
    return mesh(p,new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,steps:1}),m,[0,0,z-d/2]);
  };
  const rotor=named(root,'wzt-rotor','Axle-mounted disc','The axle turns the hub and disc together. Each pad touches one face of the silver friction band. The blue stripe is a motion marker.');
  rotor.position.y=center;
  const indexBlue=new THREE.MeshBasicMaterial({color:0x2373e0});
  // Keep the disc marker on the rim, beyond the pad contact radius.
  // Wheel face marks remain legible when looking down the axle.
  function indexStripe(parent,radius,width,z){
    const stripe=group(parent,'rotation-index',[0,0,z]);
    const profile=[[radius-.009,-width/2],[radius+.003,-width/2],
      [radius+.003,width/2],[radius-.009,width/2],[radius-.009,-width/2]];
    const angle=.21;
    mesh(stripe,new THREE.LatheGeometry(profile.map(v=>new THREE.Vector2(...v)),8,
      Math.PI/2-angle/2,angle),indexBlue,[0,0,0],[Math.PI/2,0,0]);
    if(parent!==rotor)for(const sign of [-1,1])
      box(stripe,[radius*.29,.08,.004],indexBlue,[radius*.85,0,sign*(width/2+.001)]);
  }
  indexStripe(rotor,outer,face*2,0);
  sleeve(rotor,'wzt-disc-running-band',inner,outer,face*2,0,bright);
  sleeve(rotor,'wzt-disc-hub',.17,.342,.165,0,turned);
  for(let i=0;i<12;i++){
    const t=i*Math.PI/6;
    for(const z of [-.092,.092])cylinder(rotor,.027,.025,steel,[.27*Math.cos(t),.27*Math.sin(t),z],orient,6);
  }
  for(const sign of [-1,1]){
    const z=sign*.0715;
    for(const rr of [.355,.757]){
      const ring=sleeve(rotor,'wzt-machining-rings',rr,rr+.003,.001,z,turned);ring.castShadow=false;
    }
  }
  const axle=named(root,'wzt-wheelset','Wheelset and axle','The wheels, axle and disc have the same angular speed. Follow their blue marks as the pads close and the wheelset slows. This demonstration does not predict stopping distance.');
  axle.position.y=center;
  // Split only at hub interfaces. The illustrated renderer can otherwise
  // paint a single long cylinder across the near faces of the disc and wheels.
  const seams=[-1.59,-1.41,-1.19,-.0825,.0825,1.19,1.41,1.59];
  for(let i=1;i<seams.length;i++){
    const a=seams[i-1],b=seams[i];
    cylinder(axle,.17,b-a,turned,[0,0,(a+b)/2],orient,36);
  }
  for(const side of [-1,1]){
    const z=side*1.30;
    indexStripe(axle,1.005,.175,z);
    sleeve(axle,'wzt-wheel-web',.173,.96,.115,z,cast);
    sleeve(axle,'wzt-wheel-tread',.905,1.005,.175,z,bright);
    sleeve(axle,'wzt-wheel-flange',.948,1.035,.042,z-side*.084,turned);
    sleeve(axle,'wzt-wheel-hub',.17,.326,.22,z,steel);
  }
  const fixture=named(root,'wzt-frame-reaction','Bogie-side attachment','The sample fixture stands in for the bogie structure. The WZT product has a single mounting interface; actual brackets vary by installation.');
  roundedPanel(fixture,1.60,.18,.50,context,[0,2.44,0],.026);
  box(fixture,[.44,.18,.38],context,[0,2.28,0]);
  const frame=named(root,'wzt-caliper-frame','Compact caliper and carrier','The source shows a ribbed, frame-type body with a top interface. Internal transmission is not represented.');
  roundedPanel(frame,.61,.14,.59,steel,[0,2.16,0],.036);
  for(const side of [-1,1]){
    const z=side*.36;
    profile(frame,[[-.36,2.1],[.36,2.1],[.42,1.99],[.37,1.63],[.29,1.53],[-.29,1.53],[-.38,1.68],[-.4,2.0]],.13,z,steel);
    roundedPanel(frame,.55,.22,.027,dark,[0,1.84,z+side*.071],.014);
    for(const x of [-.24,0,.24]){
      roundedPanel(frame,.045,.27,.038,steel,[x,1.84,z+side*.082],.008);
    }
    for(const x of [-.30,.30])for(const y of [1.65,2.00]){
      cylinder(frame,.035,.029,bright,[x,y,z+side*.085],orient,6);
    }
    roundedPanel(frame,.54,.11,.13,cast,[0,1.98,z],.022);
  }
  for(const x of [-.29,.29])roundedPanel(frame,.095,.13,.78,steel,[x,2.04,0],.032);
  const pads=[-1,1].map(side=>{
    const padGroup=named(root,'wzt-pad-'+side,side>0?'Near pad':'Far pad','The lining closes the axial gap. While the disc is turning, friction acts along its face and opposes rotation. The back plate carries the reaction into the caliper.');
    padShape(padGroup,.52,.754,pad,side*(face+pad/2),friction);
    padShape(padGroup,.48,.768,.038,side*(face+pad+.019),cast);
    return padGroup;
  });
  // Teaching interface only: rendered sliding supports join the pads to
  // the stationary body without claiming the OEM's internal mechanism.
  const followers=[-1,1].map(side=>{
    const m=cylinder(frame,.044,1,bright,[0,center+.63,side*.29],orient,20);
    m.name='wzt-pad-support-'+side;
    return m;
  });
  const markers=group(root,'wzt-contact-witnesses');
  for(const side of [-1,1])for(const x of [-.11,.11]){
    const pin=cylinder(markers,.026,.034,new THREE.MeshBasicMaterial({color:0xf4b967}),[x,center+.785,side*(face+.017)],orient,12);pin.castShadow=false;
  }

  const pose=p=>{
    const {travel,angle,contact}=brakePose(p);
    axle.rotation.z=rotor.rotation.z=angle;
    for(let j=0;j<pads.length;j++){
      const side=j===0?-1:1;
      const shift=travel, end=face+pad+.038+shift;
      pads[j].position.z=side*shift;
      followers[j].position.z=side*(.343+end)/2;
      followers[j].scale.y=.343-end;
    }
    markers.visible=contact;
  };
  pose(0);
  registerAnimator(s=>pose(Math.max(0,Math.min(1,Number(s.phase||0)/5))));
  root.userData.functionalPaths=[{id:'wzt-reaction',label:'Where the reaction goes',description:'The clamping force presses both pads towards the disc. Friction opposes disc rotation. Follow the equal and opposite reaction from the linings through the carrier to the bogie.',steps:[{label:'Wheelset',nodeName:axle.name},{label:'Disc',nodeName:rotor.name},{label:'Near pad',nodeName:pads[1].name},{label:'Fixed carrier',nodeName:frame.name},{label:'Bogie side',nodeName:fixture.name}],sources:[SOURCE]}];
}
