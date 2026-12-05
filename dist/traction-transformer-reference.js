// Named family silhouette follows ABB Review 2|10 Fig. 1 (right-hand photo).
// The circuit on the second plate is independent of the photographed example.
const lim=p=>Math.max(0,Math.min(1,p||0));
export function transformerStage(fraction){
 const p=lim(fraction);
 return {p,stage:p<.16?0:p<.38?1:p<.60?2:p<.80?3:4,motion:(p*3)%1};
}
export const DC_PATH=Object.freeze({
 incoming:[[-6.2,.45,-1.35],[-4.45,.45,-1.35]],
 secondary:[[-3.03,.45,-1.35],[-1.25,.45,-1.35]],
 feed:[[-.68,.45,-.69],[-.68,.45,1.35],[5.45,.45,1.35],[5.45,.45,.58]],
 load:[[5.45,.45,.58],[5.45,.45,-.30]],
 rail:[[5.45,.45,-.30],[5.45,.45,-.77],[-.68,.45,-.77],[-.68,.45,-1.0]]
});
export function buildTractionTransformerReference(api){
 const {THREE,startModel,mat,part,group,mesh,box,cylinder,tube,roundedPanel,registerAnimator}=api;
 const root=startModel('cast-coil-transformer');
 const equipment=part(root,'cast-coil-transformer');equipment.name='hi-t-plus-equipment';
 const coilSet=part(equipment,'cast-resin-columns');coilSet.userData.labelAnchor=[-.95,2.04,.75];
 const frame=part(equipment,'transformer-clamp-frame');frame.userData.labelAnchor=[.14,3.28,.43];
 const terminals=part(equipment,'transformer-external-links');terminals.userData.labelAnchor=[1.25,2.22,.86];
 const redCast=mat(0x684036,.62,.09), ferrule=mat(0xd0c6ad,.61,.15), iron=mat(0x303740,.71,.37),
  silver=mat(0x9faeb9,.42,.58), flange=mat(0xc6cbd0,.45,.6), seal=mat(0x38343a,.82,.05),
  copper=mat(0xa45346,.43,.45), insulator=mat(0x74acbf,.56,.19), graphite=mat(0x354153,.72,.23),
  pavement=mat(0xb7bcc0,.91,.03), tag=mat(0xd1d9df,.54,.21);
 box(equipment,[5.5,.16,2.76],pavement,[0,-.10,0]);
 // Compression channels, mounting feet, corner cleats and exposed bolt ends.
 for(const y of [.40,3.10]){
  for(const z of [-.56,.56]){
   box(frame,[4.49,.235,.105],silver,[0,y,z]);
   for(const dy of [-.105,.105])box(frame,[4.49,.033,.21],flange,[0,y+dy,z]);
   for(const x of [-2.02,-1.63,-.79,.79,1.63,2.02]){
    cylinder(frame,.046,.035,flange,[x,y,z+Math.sign(z)*.065],[Math.PI/2,0,0],12);
   }
  }
  box(frame,[4.22,.19,.91],iron,[0,y,0]);
  for(const x of [-2.11,2.11])box(frame,[.13,.245,1.48],flange,[x,y,0]);
 }
 for(const x of [-1.68,1.68]){
  box(frame,[.19,.15,2.27],silver,[x,.115,0]);
  box(frame,[.38,.048,2.27],flange,[x,.036,0]);
  for(const z of [-.97,.97])cylinder(frame,.057,.042,iron,[x,.079,z],[0,0,0],12);
 }
 const radii=[[.045,.47],[.075,.50],[.137,.518],[2.16,.518],[2.22,.505],[2.24,.462]];
 const coilGeo=new THREE.LatheGeometry(radii.map(([y,r])=>new THREE.Vector2(r,y-.045)),48);
 for(const [i,x] of [-1.35,0,1.35].entries()){
  const coil=group(coilSet,'cast-coil-column-'+(i+1),[x,.55,0]);
  const outer=mesh(coil,coilGeo,redCast);outer.scale.set(1.06,1,1.38);
  for(const y of [-.009,2.204]){
   const end=cylinder(coil,.481,.022,redCast,[0,y,0],null,48);end.scale.set(1,1,1.37);
  }
  for(const y of [.49,2.79])for(const z of [-.27,.27])box(coilSet,[.36,.10,.37],ferrule,[x,y,z]);
  for(const z of [-.42,.42])box(frame,[.15,.053,.30],seal,[x,.28,z]);
  roundedPanel(coil,.24,.077,.019,tag,[.10,1.08,.714],.014);
  for(const dx of [-.07,0,.07])box(coil,[.025,.009,.005],iron,[.10+dx,1.069,.726]);
  const high=new THREE.Shape();high.moveTo(-.09,0);high.lineTo(.09,0);high.lineTo(0,.16);high.closePath();
  const yellow=new THREE.MeshBasicMaterial({color:0xe2b846});
  mesh(coil,new THREE.ShapeGeometry(high),yellow,[-.16,1.43,.725]);
  box(coil,[.020,.049,.003],seal,[-.16,1.485,.727],[0,0,-.25]);
  // Visible ends and short external link pieces: no terminal mapping or turns.
  for(const y of [1.16,1.95]){
   const z=y>1.5?.71:.74;
   cylinder(terminals,.082,.044,insulator,[x+.22,y,z],[Math.PI/2,0,0],18);
   cylinder(terminals,.041,.055,flange,[x+.22,y,z+.024],[Math.PI/2,0,0],16);
  }
  box(terminals,[.31,.065,.09],copper,[x-.02,2.42,.69]);
  for(const z of [-.26,.26])box(frame,[.32,.08,.17],silver,[x,2.87,z]);
 }
 for(const [x,y] of [[-1.45,1.44],[1.12,1.82]]){
  cylinder(terminals,.063,.118,insulator,[x,y,.72],[Math.PI/2,0,0],18);
  cylinder(terminals,.036,.030,flange,[x,y,.79],[Math.PI/2,0,0],16);
 }
 tube(terminals,[[-1.45,1.44,.76],[-.67,1.49,.89],[.30,1.62,.89],[1.12,1.82,.79]],.032,copper,{straight:true});
 tube(terminals,[[1.82,.66,-.11],[1.97,.89,-.19],[1.97,2.48,-.19],[1.82,2.77,-.13]],.064,insulator,{straight:true});
 const diagram=part(root,'transformer-feed-return');diagram.name='generic-feed-return-plate';
 const input=group(diagram,'incoming-ac-block'), primary=group(diagram,'separate-primary-half'),
  secondary=group(diagram,'separate-secondary-half'), rectifier=group(diagram,'rectifier-node'),
  train=group(diagram,'train-load-node');
 const ac=new THREE.MeshBasicMaterial({color:0x9e713c}), positive=new THREE.MeshBasicMaterial({color:0xc46637}),
  negative=new THREE.MeshBasicMaterial({color:0x3479c3}), inactive=new THREE.MeshBasicMaterial({color:0x8290a0}),
  white=new THREE.MeshBasicMaterial({color:0xf5f5ee});
 const electric=group(diagram,'synthetic-power-path');
 box(diagram,[13.7,.16,5.1],pavement,[-.25,.12,.24]);
 box(input,[.79,.47,.70],graphite,[-6.18,.37,-1.35]);
 box(primary,[.63,.41,.88],redCast,[-4.14,.39,-1.35]);
 box(secondary,[.63,.41,.88],redCast,[-3.31,.39,-1.35]);
 box(rectifier,[1.22,.53,1.51],graphite,[-.68,.46,-1.36]);
 box(train,[1.40,.31,.96],graphite,[5.45,.53,.14]);
 for(const z of [-.77,-.43])box(diagram,[6.21,.115,.065],silver,[2.40,.252,z]);
 for(let x=-.54;x<5.59;x+=.25)box(diagram,[.084,.046,.58],iron,[x,.225,-.60]);
 // Model a magnetic witness, not a jumper or an animated current token.
 const coupling=group(diagram,'magnetic-isolation-witness',[-3.73,.645,-1.35]);
 const field=new THREE.MeshBasicMaterial({color:0x7b64a3,transparent:true,opacity:.68,depthWrite:false});
 for(const r of [.15,.234,.318]){const ring=mesh(coupling,new THREE.TorusGeometry(r,.016,8,32),field);ring.rotation.y=Math.PI/2;}
 const wires=Object.entries(DC_PATH).map(([id,points])=>{
  const {m,curve}=tube(electric,points,.052,inactive,{straight:true,segments:48});
  m.name='symbolic-'+id;
  const point=cylinder(electric,.076,.036,white,[0,0,0],null,18);point.name='token-'+id;
  return {id,m,curve,point};
 });
 // Compact engraved plate labels read in isometric or top view. They are
 // identifiers of the generic blocks, not equipment terminal markings.
 const glyphs={
  A:[[[0,1],[.5,0],[1,1]],[[.22,.56],[.78,.56]]],
  C:[[[1,0],[0,0],[0,1],[1,1]]],T:[[[0,0],[1,0]],[[.5,0],[.5,1]]],
  X:[[[0,0],[1,1]],[[1,0],[0,1]]],D:[[[0,1],[0,0],[.7,0],[1,.25],[1,.75],[.7,1],[0,1]]],
  L:[[[0,0],[0,1],[1,1]]],O:[[[0,0],[1,0],[1,1],[0,1],[0,0]]],
  R:[[[0,1],[0,0],[1,0],[1,.5],[0,.5]],[[.4,.5],[1,1]]],
  E:[[[1,0],[0,0],[0,1],[1,1]],[[0,.5],[.72,.5]]],
  F:[[[0,1],[0,0],[1,0]],[[0,.5],[.75,.5]]],
  U:[[[0,0],[0,1],[1,1],[1,0]]],N:[[[0,1],[0,0],[1,1],[1,0]]]
 };
 function legend(text,x,z){
  const s=.17,w=(text.length*1.32-.32)*s,g=group(diagram,'plate-label-'+text,[x-w/2,.215,z]);
  for(const [i,letter] of [...text].entries())for(const path of glyphs[letter]||[]){
   for(let j=1;j<path.length;j++){
    const [ax,az]=path[j-1],[bx,bz]=path[j];
    const dx=(bx-ax)*s,dz=(bz-az)*s;
    box(g,[Math.hypot(dx,dz)+.012,.009,.026],graphite,[(i*1.32+(ax+bx)/2)*s,0,(az+bz)*s/2],[0,-Math.atan2(dz,dx),0]);
   }
  }
 }
 for(const [label,x,z] of [['AC',-6.18,-2.10],['TX',-3.73,-2.10],['RECT',-.68,-2.37],['LOAD',5.53,-1.22],['FEED',2.08,1.63],['RETURN',2.08,-1.22]])legend(label,x,z);
 // Clickable labels on the same physical anchors, not duplicated terminal claims.
 diagram.userData.labelAnchor=[-.68,.73,-1.32];
 const animate=s=>{
  const flow=s.variant==='district';equipment.visible=!flow;diagram.visible=flow;
  const {stage,motion}=transformerStage((s.phase||0)/5);
  coupling.visible=flow&&stage>=1;
  coupling.scale.setScalar(s.playing&&stage===1?1+.09*Math.sin(motion*2*Math.PI):1);
  for(const {id,m,point,curve} of wires){
   const on= id==='incoming'?stage>=0:id==='secondary'?stage>=2:id==='feed'||id==='load'?stage>=3:stage>=4;
   m.material=on?(id==='rail'?negative:id==='feed'||id==='load'?positive:ac):inactive;
   point.visible=flow&&on&&s.playing&&((id==='incoming'&&stage===0)||(id==='secondary'&&stage===2)||(id==='feed'&&stage===3)||(id==='rail'&&stage===4));
   const f=id==='incoming'||id==='secondary'?.5-.44*Math.cos(motion*2*Math.PI):motion;
   point.position.copy(curve.getPoint(f));point.position.y+=.09;
  }
 };
 animate({variant:'case',phase:0});registerAnimator(animate);
 return root;
}
