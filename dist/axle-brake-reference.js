// OEM sheet P-1265 p.3: the WZT product exterior is the reference, not
// the surrounding axle, wheel, rotor construction or installation.
import {createEquipmentDetails} from './equipment-details.js';
export const AXLE_BRAKE_VIEWS={'axle-disc-brake':{camera:[6.4,2.65,1.42],target:[0,1.18,0],distance:10}};
const SOURCE='N-AXLEACT-WZT';
const center=1.03, outer=.77, inner=.33, face=.071, pad=.075, gap=.065;

export function buildAxleBrakeView(id,api){
  const {THREE,startModel,part,group,mesh,mat,box,cylinder,roundedPanel,registerAnimator}=api;
  const E=createEquipmentDetails(api), steel=mat(0x848e9a,.45,.60), cast=mat(0x4c5561,.65,.33),
    bright=mat(0xaeb8c3,.39,.70), dark=mat(0x383840,.72,.15), friction=mat(0x534335,.85,.03),
    context=mat(0x414752,.78,.19), turned=mat(0x9198a3,.54,.62);
  const root=E.inspect(part(startModel(id),id),'AxleAct Compact WZT · teaching assembly',{sources:[SOURCE]});
  root.userData.explorationAssembly=id;
  const named=(p,n,label,description)=>E.inspect(group(p,n),label,{description,sources:[SOURCE]});
  const orient=[Math.PI/2,0,0];
  const sleeve=(p,n,ri,ro,d,z,m)=>E.annulus(p,n,ri,ro,d,m,[0,center,z]);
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
  const rotor=named(root,'wzt-rotor','Axle-mounted disc','The disc and its hub share the wheelset axis. This disc is a teaching example, not the supplier’s installation.');
  sleeve(rotor,'wzt-disc-running-band',inner,outer,face*2,0,bright);
  sleeve(rotor,'wzt-disc-hub',.17,.342,.165,0,turned);
  for(let i=0;i<12;i++){
    const t=i*Math.PI/6;
    for(const z of [-.092,.092])cylinder(rotor,.027,.025,steel,[.27*Math.cos(t),center+.27*Math.sin(t),z],orient,6);
  }
  for(const sign of [-1,1]){
    const z=sign*.0715;
    for(const rr of [.355,.757]){
      const ring=sleeve(rotor,'wzt-machining-rings',rr,rr+.003,.001,z,turned);ring.castShadow=false;
    }
  }
  const axle=named(root,'wzt-wheelset','Wheelset and axle','The rotating assembly carries the disc. It does not carry the stationary caliper.');
  cylinder(axle,.17,3.18,turned,[0,center,0],orient,48);
  for(const side of [-1,1]){
    const z=side*1.30;
    sleeve(axle,'wzt-wheel-web',.173,.96,.115,z,cast);
    sleeve(axle,'wzt-wheel-tread',.905,1.005,.175,z,bright);
    sleeve(axle,'wzt-wheel-flange',.948,1.035,.042,z-side*.084,turned);
    sleeve(axle,'wzt-wheel-hub',.173,.326,.22,z,steel);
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
    const padGroup=named(root,'wzt-pad-'+side,side>0?'Near pad':'Far pad','The pad approaches the corresponding disc face and stops at contact.');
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
    const pin=cylinder(markers,.018,.014,new THREE.MeshBasicMaterial({color:0xf4b967}),[x,center+.785,side*(face+.009)],orient,12);pin.castShadow=false;
  }
  const amount=p=>Math.min(1,p/.32,(1-p)/.25);
  const pose=p=>{
    const f=Math.max(0,amount(p));
    for(let j=0;j<pads.length;j++){
      const side=j===0?-1:1;
      const shift=gap*(1-f), end=face+pad+.034+shift;
      pads[j].position.z=side*shift;
      followers[j].position.z=side*(.343+end)/2;
      followers[j].scale.y=.343-end;
    }
    markers.visible=f>=.999999;
  };
  pose(0);
  registerAnimator(s=>pose(Math.max(0,Math.min(1,Number(s.phase||0)/5))));
  root.userData.functionalPaths=[{id:'wzt-reaction',label:'Where the reaction goes',description:'The pad loads the rotor, and the carrier reacts back into the bogie-side fixture. The axle remains a separate rotating interface.',steps:[{label:'Bogie side',nodeName:fixture.name},{label:'Fixed carrier',nodeName:frame.name},{label:'Near pad',nodeName:pads[1].name},{label:'Disc',nodeName:rotor.name},{label:'Wheelset',nodeName:axle.name}],sources:[SOURCE]}];
}
