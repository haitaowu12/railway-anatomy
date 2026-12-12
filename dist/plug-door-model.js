// The OEM shows one upper guide supporting two glazed leaves.
// This is an illustrative envelope, not the manufacturer's linkage or timing.
const guideZ=-.095, guideY=3.49, leafTop=3.4;
const reach=.32, linkLength=Math.hypot(reach-guideZ,guideY-leafTop,.12);
export function plugDoorPose(phase) {
  const half = 1 - Math.abs(2 * Math.max(0, Math.min(1, phase)) - 1);
  // Stop smoothly at each change of direction, including the reversal
  // at full opening. The sequence is reversible for manual stepping.
  const ease=x=>x*x*(3-2*x);
  const plug = ease(Math.min(1, half / .24));
  const slide = ease(Math.max(0, (half - .24) / .76));
  return { transverse: reach * plug, lateral: 1.26 * slide };
}

export function buildPlugDoor(parent, api, inspect) {
  const {M,mat,group,part,box,cylinder,roundedPanel} = api;
  const sources = ['MD10'];
  const gray = mat(0xaeb9c5,.47,.47), blue = mat(0x29435e,.49,.24);
  const graphite = mat(0x212631,.66,.2), bronze = mat(0xbc8153,.53,.32);
  const root = part(parent,'depot-door-service',[0,.10,0]);
  root.userData.explorationAssembly = 'depot-door-service';
  root.name = 'sliding-plug-door-rig';
  inspect(root,'Sliding-plug doorway',{sources,description:'Watch the bronze links from above. First the leaves clear the car side, then they slide along it. The straight-sliding rig omits this first movement.'});
  box(root,[7.0,.15,2.65],M.core,[0,.12,.08]);
  for (const x of [-2.55,2.55]) {
    const surround=box(root,[2.65,3.2,.16],gray,[x,1.84,-.02]);
    surround.name='plug-body-surround';
    box(root,[.13,3.20,.30],M.steel,[Math.sign(x)*1.29,1.84,-.12]);
    box(root,[.18,.26,1.65],graphite,[Math.sign(x)*3.60,.22,.1]);
  }
  box(root,[2.51,.10,.30],M.steel,[0,.26,-.12]);
  const guide = inspect(group(root,'plug-shared-guide',[0,3.63,-.24]),
    'Shared upper linear guide',{sources,description:'Both carriages run on this fixed guide. IFE identifies the Paris MF 2000 as an RLS example. The bronze links show one possible motion envelope, without reproducing the train’s mechanism.'});
  box(guide,[6.25,.17,.36],gray);
  box(guide,[6.13,.047,.065],M.steel,[0,-.100,.145]);
  const motor = group(guide,'plug-drive-envelope',[-2.69,.235,-.04]);
  roundedPanel(motor,.43,.35,.27,graphite,[0,0,0],.055);
  for (let i=0;i<6;i++) box(motor,[.024,.31,.29],graphite,[-.13+i*.05,0,0]);
  // Threshold references stay fixed as the door moves. At full opening,
  // the inner edges of the leaves should pass both ends of this strip.
  const sill=inspect(group(root,'plug-threshold'),'Threshold and clear opening',{sources,description:'Sight along the narrow blue strip. The leaves must first move forward of the car side and then pass both ends of the strip to leave the opening clear.'});
  box(sill,[2.45,.022,.085],mat(0x416dc3,.52,.32),[0,.205,.455]);
  for(const sign of [-1,1])box(sill,[.046,.024,.30],bronze,[sign*1.225,.205,.30]);
  const leaves = [-1,1].map(sign => {
    const carrier = group(guide,sign<0?'plug-carriage-left':'plug-carriage-right',[sign*.61,-.105,.145]);
    box(carrier,[.32,.105,.15],M.steel);
    box(carrier,[.25,.044,.16],graphite,[0,.078,0]);
    const leaf = part(root,'doors',[sign*.61,1.84,0]);
    leaf.name = sign<0?'plug-leaf-left':'plug-leaf-right';
    const glass = mat(0x527688,.29,.40);
    const w=1.205,h=3.12;
    for (const x of [-.559,.559]) box(leaf,[.087,h,.12],blue,[x,0,0]);
    box(leaf,[w,.18,.12],blue,[0,1.47,0]);
    box(leaf,[w,.50,.12],blue,[0,-1.31,0]);
    roundedPanel(leaf,1.03,2.36,.052,glass,[0,.20,0],.095);
    box(leaf,[.015,2.92,.10],graphite,[-sign*.60,0,0]);
    box(leaf,[.12,.034,.027],M.steel,[sign*.27,-.02,.075]);
    const pivot=group(root,'plug-motion-reference-link');
    cylinder(pivot,.037,linkLength,bronze,[0,0,0],null,12);
    cylinder(carrier,.051,.075,bronze,[0,-.036,0],null,12);
    cylinder(leaf,.049,.072,bronze,[0,1.56,0],null,12);
    return {sign,carrier,leaf,pivot};
  });
  const yAxis=new api.THREE.Vector3(0,1,0), direction=new api.THREE.Vector3();
  return phase => {
    const {transverse,lateral}=plugDoorPose(phase);
    for (const {sign,carrier,leaf,pivot} of leaves) {
      const x = sign*(.61+lateral);
      leaf.position.set(x,1.84,transverse);
      // As the link swings out, its projection along the guide shortens.
      // The two carriages can move without stretching the links.
      const dy=guideY-leafTop,dz=transverse-guideZ;
      const dx=sign*Math.sqrt(linkLength**2-dy**2-dz**2);
      carrier.position.x=x-dx;
      direction.set(dx,-dy,dz);
      pivot.position.set(x-dx/2,guideY-dy/2,guideZ+dz/2);
      pivot.quaternion.setFromUnitVectors(yAxis,direction.normalize());
    }
  };
}
