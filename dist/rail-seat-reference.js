// Source-linked teaching section. Major 60E1 dimensions come from the
// profile drawing; the sampled rounded contour and fastener details are
// visual approximations, not gauge, installation or manufacturing data.
export const RAIL60E1 = Object.freeze({height:172,head:72,foot:150,web:16.5});
const PROFILE='N-60E1',SEAT='N-MOST';
export function rail60E1Shape(THREE){
  const {height,head,foot,web}=RAIL60E1;
  // Right half, from bottom centre to the crown. Coordinates are millimetres.
  const half=[[0,0],[foot/2-2,0],[foot/2,2],[foot/2,9],[foot/2-3,12],
    [42,21],[16,29],[11,33],[web/2,40],[web/2,98],[10,106],[16,111],
    [head/2-6,120],[head/2-1,126],[head/2,137],[head/2,149],[head/2-1,156],
    [32,161],[25,166],[17,169],[10.228,171.2],[0,height]];
  const full=[...half,...half.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
  const s=new THREE.Shape(full.map(([x,y])=>new THREE.Vector2(x/1000,y/1000)));
  s.closePath();return s;
}
export function buildRailSeatReference(parent,api,E){
  const {THREE,part,group,box,cylinder,mesh,tube,mat}=api;
  const root=E.inspect(part(parent,'track-direct-fixation'),'60E1 rail on KE1/4 MOST fastening',{sources:[PROFILE,SEAT],description:'A documented ballastless rail and fastening pairing shown as a teaching section. The seat detail is interpreted from supplier imagery.'});
  root.name='most-reference-seat';root.userData.explorationAssembly='track-direct-fixation';root.scale.setScalar(7.8);
  const textured=mat(0x9c9285,.94,.08), cast=mat(0x504843,.68,.48), black=mat(0x292930,.86,.1), elastomer=mat(0x9f8976,.86,.06), oxide=mat(0x765c4d,.68,.32), tread=mat(0xbac0ce,.36,.68), steel=mat(0x7f8592,.51,.6), spring=mat(0x51453d,.54,.55);
  const boxAt=(p,sz,x,y,z,m)=>box(p,sz,m,[x,y,z]);
  const inspect=(node,label,description,refs=[SEAT])=>E.inspect(node,label,{description,sources:refs});
  const slab=inspect(part(root,'track-slab'),'Structural support','The ballastless seat reacts against the supported structure. This slab is illustrative.');
  const base=boxAt(slab,[.64,.12,.50],0,-.071,0,textured);base.renderOrder=-100;
  const datum=group(root,'most-rail-seat-datum',[0,.032,0]);
  const slope=Math.atan(1/40);datum.rotation.x=-slope;
  const shim=inspect(group(root,'most-support-seat'),'Support interface','An illustrative bedding layer meets the inclined stack without a gap.');
  const z=.155;
  const top=side=>.032-.033/Math.cos(slope)+side*z*Math.tan(slope);
  const bedding=new THREE.Shape([[-z,-.011],[z,-.011],[z,top(-1)],[-z,top(1)]].map(([a,b])=>new THREE.Vector2(a,b)));
  mesh(shim,new THREE.ExtrudeGeometry(bedding,{depth:.272,bevelEnabled:false}),textured,[-.136,0,0],[0,Math.PI/2,0]);
  const rail=inspect(part(datum,'running-rail'),'60E1 running rail','The head supports the wheel, the web transfers load and the foot spreads it at the seat.',[PROFILE]);
  rail.name='rail60e1-profile';
  const shape=rail60E1Shape(THREE),geo=new THREE.ExtrudeGeometry(shape,{depth:.58,steps:1,bevelEnabled:false,curveSegments:4});
  // Preserve the true crown; assign running finish onto the same extrusion surface.
  const pa=geo.getAttribute('position');geo.clearGroups();
  for(let j=0;j<pa.count;j+=3){
    const ys=[pa.getY(j),pa.getY(j+1),pa.getY(j+2)];
    const longitudinal= Math.max(pa.getZ(j),pa.getZ(j+1),pa.getZ(j+2))-Math.min(pa.getZ(j),pa.getZ(j+1),pa.getZ(j+2))>.1;
    geo.addGroup(j,3,longitudinal&&Math.min(...ys)>=.166?1:0);
  }
  // Coalesce adjacent triangles with the same material to avoid extra draws.
  const batches=[];for(const g of geo.groups){const last=batches.at(-1);if(last?.materialIndex===g.materialIndex)last.count+=g.count;else batches.push({...g});}geo.groups=batches;
  mesh(rail,geo,[oxide,tread],[-.29,.042,0],[0,Math.PI/2,0]);
  E.separate(rail,'60E1 running rail',[0,.195,0],{sources:[PROFILE],stage:'Lift the rail',range:[.29,.62]});
  const under=inspect(group(datum,'most-underplate-pad'),'Under-baseplate layer','The supplier lists a compliant layer under the baseplate as one configuration.');
  boxAt(under,[.272,.008,.31],0,-.029,0,elastomer);
  const plate=inspect(part(datum,'track-baseplate'),'Ribbed baseplate','Reacts the restraint against the supporting structure. Ribbed bearing and adjustment faces are shown schematically.');
  plate.name='most-baseplate';
  boxAt(plate,[.252,.026,.29],0,-.012,0,cast);
  for(const z of [-.108,.108]){
    boxAt(plate,[.23,.021,.022],0,.008,z,cast);
    for(const side of [-1,1])boxAt(plate,[.035,.011,.027],side*.107,.016,z,steel);
  }
  const bearing=inspect(part(datum,'track-rail-pad'),'Under-rail bearing layer','The resilient interface supports the flat underside of the rail foot. Its teaching dimensions are not product specifications.');
  bearing.name='most-bearing-pad';
  boxAt(bearing,[.188,.041,.158],0,.0215,0,black);
  E.separate(bearing,'Under-rail bearing layer',[0,.095,0],{sources:[SEAT],stage:'Lift the bearing layer',range:[.64,1]});
  for(const side of [-1,1]){
    const g=inspect(part(datum,'track-rail-clip'),'Elastic restraint','A spring element bears on the rail-foot region and reacts through the seated hardware.');
    g.name='most-restraint-'+side;
    for(const x of [-.037,.037])tube(g,[[x,.038,side*.122],[x,.055,side*.113],[x,.062,side*.085],[x,.064,side*.065]],.007,spring,{segments:13});
    tube(g,[[-.038,.064,side*.066],[0,.062,side*.062],[.038,.064,side*.066]],.007,spring,{segments:14});
    cylinder(g,.012,.018,steel,[0,.061,side*.105],null,6);
    E.separate(g,'Elastic restraint '+(side<0?'A':'B'),[0,.042,side*.085],{sources:[SEAT],stage:'Move the restraints aside',range:[0,.28]});
    const anchor=inspect(group(datum,'most-anchor-'+side),'Retained mounting hardware','The retained mounting points are referenced in context, not as an installation sequence.');
    for(const x of [-.097,.097]){
      cylinder(anchor,.016,.005,steel,[x,.011,side*.103],null,16);
      cylinder(anchor,.010,.012,steel,[x,.018,side*.103],null,6);
    }
  }
  E.paths(root,[{id:'most-support-path',label:'Rail to structure',description:'The running surface, rail foot, bearing layers and restrained baseplate are separate elements.',steps:[
    {label:'60E1 section',nodeName:'rail60e1-profile'},{label:'Bearing layer',nodeName:'most-bearing-pad'},{label:'Baseplate',nodeName:'most-baseplate'},{label:'Under-baseplate layer',nodeName:'most-underplate-pad'},{label:'Support',nodeName:'most-support-seat'}
  ],sources:[PROFILE,SEAT]}]);
  return root;
}
