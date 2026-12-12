import * as T from './vendor/three.module.js';

// Work from the installed meshes. Hidden alternatives and unused mechanisms
// must not drag the camera target away from the selected assembly.
export function inspectionBounds(node){
  const box=new T.Box3(),b=new T.Box3();
  node.traverseVisible(mesh=>{
    if(!mesh.isMesh)return;
    if(!mesh.geometry.boundingBox)mesh.geometry.computeBoundingBox();
    box.union(b.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld));
  });
  return box;
}
export function inspectionFrame(node,direction){
  const b=inspectionBounds(node);
  if(b.isEmpty())return;
  // Fit even when the learner orbits to another face, including narrow stages.
  return {target:b.getCenter(new T.Vector3()),direction,width:Math.max(.25,b.getSize(new T.Vector3()).length()*1.69)};
}

// Hide only sibling branches while drawing. Never rewrite the condition,
// visibility of a time-dependent part, geometry or the shared materials.
export function drawOnly(node,render){
  const restore=[];
  try{
    for(let child=node;child.parent&& !child.parent.isScene;child=child.parent){
      for(const s of child.parent.children)if(s!==child&&s.visible){restore.push(s);s.visible=false;}
    }
    render();
  }finally{for(const s of restore)s.visible=true;}
}

export function cutDistance(node,camera,fraction){
  if(!fraction)return .01;
  let low=Infinity,high=-Infinity;
  const basis=new T.Matrix4(),v=new T.Vector3();
  node.traverseVisible(n=>{
    if(!n.isMesh)return;
    basis.multiplyMatrices(camera.matrixWorldInverse,n.matrixWorld);
    const pos=n.geometry.attributes.position;
    for(let i=0;i<pos.count;i++){
      const d=-v.fromBufferAttribute(pos,i).applyMatrix4(basis).z;
      low=Math.min(low,d);high=Math.max(high,d);
    }
  });
  return high>low?Math.max(.01,low+(high-low)*fraction):.01;
}
