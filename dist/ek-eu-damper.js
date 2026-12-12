// Original illustrations. Named assembly silhouette and materials follow the TROX EK-EU cover and Fig. 3.
// The separate duct plate is qualitative: it does not represent a commissioned installation or measured leakage.
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>{const t=clamp(x);return t*t*(3-2*t);};
export function damperPose(fraction){
 const p=clamp(fraction);
 const open=ease((p-.10)/.34)*(1-ease((p-.66)/.24));
 return {p,angle:open*Math.PI/2,pathVisible:p>=.44&&p<=.66};
}
export function buildEKEUDamper(api){
 const {THREE,mat,startModel,part,group,box,cylinder,mesh,registerAnimator}=api;
 const root=startModel('ek-eu-damper');
 const pale=mat(0xd2c9b6,.87,.04), side=mat(0xe0d8c6,.78,.08), bladeMat=mat(0xbeb6a5,.83,.10),
   trim=mat(0x59616b,.54,.62), dark=mat(0x333a44,.60,.45), screw=mat(0xb4b5b0,.45,.70),
   blue=mat(0x276296,.60,.19), grey=mat(0x8e9eae,.70,.19), base=mat(0xa8adb1,.91,.02),
   highlight=new THREE.MeshBasicMaterial({color:0x327cc5}), edge=new THREE.MeshBasicMaterial({color:0x5b7085});
 const named=part(root,'ek-eu-damper');named.name='ek-eu-oem-assembly';
 const casing=part(named,'ek-eu-casing');casing.userData.labelAnchor=[-1.48,2.62,.95];
 const plate=part(named,'ek-eu-blade',[0,1.53,0]);plate.name='oem-blade-pivot';plate.userData.labelAnchor=[-.72,0,.12];
 const actuator=part(named,'ek-eu-cover',[1.79,1.57,-.12]);actuator.name='oem-fixed-actuator-cover';actuator.userData.labelAnchor=[.25,.35,.42];
 box(named,[5.25,.16,3.45],base,[.36,-.16,0]);
 for(const x of [-1.48,1.48]){
  box(casing,[.22,2.8,2.05],side,[x,1.54,0]);
  for(const y of [.23,2.85])box(casing,[.29,.08,2.14],trim,[x,y,0]);
 }
 for(const y of [.23,2.85]){
  box(casing,[2.98,.20,2.05],pale,[0,y,0]);
  for(const z of [-1.05,1.05])box(casing,[3.18,.072,.075],trim,[0,y,z]);
 }
 for(const z of [-1.04,1.04])for(const x of [-1.56,1.56]){
  box(casing,[.07,2.80,.066],trim,[x,1.54,z]);
  for(const y of [.35,.77,1.24,1.77,2.23,2.73])cylinder(casing,.022,.027,screw,[x,y,z*1.046],[Math.PI/2,0,0],12);
 }
 for(const x of [-1.25,-.76,-.27,.27,.76,1.25])for(const y of [.23,2.85]){
  cylinder(casing,.025,.023,screw,[x,y,1.107],[Math.PI/2,0,0],12);
 }
 box(plate,[2.735,2.385,.142],bladeMat).name='one-broad-oem-blade';
 for(const y of [-1.188,1.188])box(plate,[2.735,.055,.158],trim,[0,y,0]);
 for(const x of [-1.324,1.324])box(plate,[.065,2.36,.16],dark,[x,0,0]);
 const axle=cylinder(plate,.042,3.08,dark,[0,0,0],[0,0,Math.PI/2],18);axle.name='oem-single-axis';
 box(actuator,[.33,1.02,1.17],pale,[-.075,0,0]);
 box(actuator,[.13,.94,1.10],side,[.12,0,0]);
 for(const y of [-.437,.437])for(const z of [-.50,.50]){
  cylinder(actuator,.033,.043,screw,[.195,y,z],[0,0,Math.PI/2],12);
 }
 for(const y of [-.43,.43])box(actuator,[.132,.035,1.09],trim,[.12,y,0]);
 box(actuator,[.008,.126,.29],blue,[.188,.158,.098]);
 for(const y of [.143,.166,.185])box(actuator,[.010,.007,.18],side,[.194,y,.098]);

 const section=part(root,'ek-eu-air-path');section.name='generic-damper-plate';
 section.userData.labelAnchor=[-.88,2.32,-1.22];
 const gate=group(section,'generic-single-blade-pivot',[0,1.45,0]);
 box(section,[3.75,.17,7.40],base,[0,-.15,0]);
 // Only the far wall is left full-height: the cut edge is deliberate.
 box(section,[.14,2.48,6.65],grey,[-1.20,1.45,0]);
 box(section,[2.46,.12,6.65],grey,[0,.22,0]);
 box(section,[.14,.19,6.65],trim,[1.20,.35,0]);
 for(const x of [-1.20,1.20]){
  box(section,[.13,2.48,.15],trim,[x,1.45,0]);
  for(const z of [-3.30,3.30])box(section,[.13,.46,.15],dark,[x,.46,z]);
 }
 box(section,[2.50,.13,.16],trim,[0,2.68,0]);
 box(section,[2.50,.08,.08],edge,[0,2.75,0]);
 box(gate,[2.25,2.22,.11],pale).name='generic-occluding-blade';
 for(const y of [-1.08,1.08])box(gate,[2.26,.05,.13],edge,[0,y,0]);
 cylinder(gate,.045,2.51,dark,[0,0,0],[0,0,Math.PI/2],16);
 const path=group(section,'qualitative-open-path');
 path.name='qualitative-open-path';
 const markers=[];
 for(const x of [-.62,0,.62])for(const y of [.82,2.08]){
  const line=box(path,[.015,.015,5.64],highlight,[x,y,0]);line.name='open-flow-line';
  for(let i=0;i<2;i++){
   const a=group(path,'open-flow-arrow',[x,y,0]);
   cylinder(a,.015,.23,highlight,[0,0,0],[Math.PI/2,0,0],10);
   const tip=new THREE.ConeGeometry(.058,.15,12);
   mesh(a,tip,highlight,[0,0,.176],[Math.PI/2,0,0]);markers.push({node:a,offset:(i*.5+(x+.62)*.1+(y>.9?.11:0))%1});
  }
 }
 function animate(s){
  const compare=s.variant==='air-path',pos=damperPose((s.phase||0)/5);
  named.visible=!compare;section.visible=compare;
  plate.rotation.x=compare?0:Math.PI/2-pos.angle; // first view starts open like the photographed blade.
  gate.rotation.x=pos.angle;
  path.visible=compare&&pos.pathVisible&&s.signals!==false;
  for(const {node,offset} of markers){
   node.position.z=-2.76+5.45*((offset+pos.p*4)%1);
  }
 }
 animate({variant:'equipment',phase:0});registerAnimator(animate);
 return root;
}
