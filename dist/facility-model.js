// The viewer and the offline geometry checks consume the same scene graph.
import * as T from './vendor/three.module.js';

export const LEVELS=['Site','Cutaway','Equipment','Anatomy','Journey','Scenarios'];
export const CONDITIONS=['Normal','Degraded','Recovery'];
export function isShown(node){
  for(let n=node;n;n=n.parent)if(!n.visible)return false;
  return Boolean(node);
}
// Links stored as thousandths must return to the exact authored stop, including thirds.
export function snapTime(time,count){
  const stop=Math.round(time*(count-1))/(count-1);
  return Math.abs(stop-time)<=.0005001?stop:time;
}
// Keep only plain path records for the static views. The journey owns both the
// endpoints and the timing, so a static link cannot refer to a different route.
const connections=new Map();
export function journeyLinks(facility,variant,scenario){
  const key=[facility.id,variant,scenario].join('/');
  if(!connections.has(key)){
    const study=makeModel(facility,{level:4,variant,scenario});
    connections.set(key,study.links.map(({from,to,label,color,range})=>({from,to,label,color,range})));
    study.dispose();
  }
  return connections.get(key);
}
export function makeModel(facility,{level=0,scenario=0,variant=facility.variants?.[0]?.id||'default'}={}){
  const root=new T.Group(), items=new Map(), links=[], updates=[], geometries=new Map(), colors=new Map();
  root.name=facility.id;
  let frame;
  const vector=p=>new T.Vector3(...p);
  const place=(parent,n,p,name)=>{n.position.copy(vector(p));n.name=name||'';parent.add(n);return n;};
  const group=(parent,name,p=[0,0,0])=>place(parent,new T.Group(),p,name);
  function material(value){
    if(value?.isMaterial)return value;
    if(!colors.has(value))colors.set(value,new T.MeshStandardMaterial({color:value,roughness:.72,metalness:.06}));
    return colors.get(value);
  }
  function primitive(parent,key,create,dims,pos,color,name){
    if(!geometries.has(key))geometries.set(key,create());
    const mesh=new T.Mesh(geometries.get(key),material(color));
    mesh.scale.set(...dims);
    mesh.receiveShadow=true;mesh.castShadow=true;
    return place(parent,mesh,pos,name);
  }
  function box(parent,dims,pos,color,name){
    return primitive(parent,'box',()=>new T.BoxGeometry(),dims,pos,color,name);
  }
  function cylinder(parent,r,h,pos,color,axis='y',name){
    const mesh=primitive(parent,'cylinder',()=>new T.CylinderGeometry(1,1,1,20),[r,h,r],pos,color,name);
    if(axis==='x')mesh.rotation.z=Math.PI/2;
    if(axis==='z')mesh.rotation.x=Math.PI/2;
    return mesh;
  }
  function sphere(parent,r,pos,color,name){
    return primitive(parent,'ball',()=>new T.SphereGeometry(1,16,10),[r,r,r],pos,color,name);
  }
  function path(parent,pts,color,r=.035,name){
    const g=group(parent,name),up=new T.Vector3(0,1,0);
    for(let i=1;i<pts.length;i++){
      const a=vector(pts[i-1]),b=vector(pts[i]),d=b.clone().sub(a);
      if(d.lengthSq()<1e-12)continue;
      const rod=cylinder(g,r,d.length(),a.lerp(b,.5).toArray(),color);
      rod.quaternion.setFromUnitVectors(up,d.normalize());
      if(i<pts.length-1)sphere(g,r,pts[i],color);
    }
    return g;
  }
  function sign(parent,text,pos,width,height,bg=0x16324f,fg=0xffffff,orientation='front'){
    const g=group(parent,'sign',pos);
    g.userData.text=String(text);
    if(orientation==='floor')g.rotation.x=-Math.PI/2;
    if(orientation==='side')g.rotation.y=Math.PI/2;
    const mat=new T.MeshBasicMaterial({color:bg,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2});
    if(typeof document!=='undefined'){
      const canvas=document.createElement('canvas');canvas.width=Math.max(96,Math.min(1024,Math.round(96*width/height)));canvas.height=96;
      const ctx=canvas.getContext('2d');ctx.fillStyle=new T.Color(bg).getStyle();ctx.fillRect(0,0,canvas.width,96);
      ctx.font='bold 61px "IBM Plex Sans",sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
      ctx.fillStyle=new T.Color(fg).getStyle();ctx.fillText(String(text),canvas.width/2,50,canvas.width*.91);
      mat.map=new T.CanvasTexture(canvas);mat.map.colorSpace=T.SRGBColorSpace;mat.map.anisotropy=4;mat.color.setHex(0xffffff);
    }
    primitive(g,'panel',()=>new T.PlaneGeometry(),[width,height,1],[0,0,0],mat,'lettering').castShadow=false;
    return g;
  }
  function person(parent,pos,color=0x246089){
    const g=group(parent,'person',pos),skin=0xb77b55,navy=0x2a3b51;
    cylinder(g,.197,.59,[0,1.118,0],color);sphere(g,.144,[0,1.562,0],skin);
    for(const side of [-1,1]){
      cylinder(g,.076,.78,[side*.101,.46,0],navy);
      box(g,[.148,.095,.243],[side*.101,.05,.04],navy);
      const arm=cylinder(g,.062,.52,[side*.257,1.094,.033],color);arm.rotation.x=-.16;
      sphere(g,.061,[side*.257,.822,.08],skin);
    }
    return g;
  }
  function item(parent,id,label,description,pos,anchor=[0,1,0]){
    if(items.has(id))throw Error('Duplicate equipment ID '+facility.id+'/'+id);
    const node=group(parent,id,pos);
    node.userData.facilityItem=id;
    items.set(id,{id,node,label,description,anchor:vector(anchor)});
    return node;
  }
  function flow(parent,from,to,points,color=0x1565c0,range=[0,1],label=''){
    const trace=path(parent,points,color,.045,from+' → '+to);
    const curve=new T.CurvePath();
    for(let i=1;i<points.length;i++){
      const a=vector(points[i-1]),b=vector(points[i]);
      if(!a.equals(b))curve.add(new T.LineCurve3(a,b));
    }
    const marker=sphere(trace,.135,points[0],new T.MeshBasicMaterial({color}),'flow marker');
    const halo=sphere(marker,1.31,[0,0,0],new T.MeshBasicMaterial({color:0xffffff,side:T.BackSide}),'outline');
    marker.castShadow=halo.castShadow=false;
    links.push({from,to,range,label,color,points,trace,marker});
    updates.push(t=>{
      const u=(t-range[0])/(range[1]-range[0]);
      marker.visible=u>=0&&u<=1;
      if(curve.curves.length)marker.position.copy(curve.getPoint(T.MathUtils.clamp(u,0,1)));
    });
    return trace;
  }
  function fit(target,width,direction=[1,.85,1.35]){frame={target:vector(target),width,direction:vector(direction)};}
  function seek(t){for(const f of updates)f(t);root.updateMatrixWorld(true);}
  const update=fn=>updates.push(fn);
  facility.build({T,root,level,scenario,variant,group,box,cylinder,sphere,path,sign,item,fit,update,flow,person});
  seek(0);
  const bounds=new T.Box3().setFromObject(root);
  if(!frame)frame={target:bounds.getCenter(new T.Vector3()),direction:vector([1,.85,1.35])};
  function dispose(){
    const resources=new Set();
    root.traverse(n=>{
      if(n.geometry)resources.add(n.geometry);
      if(n.material)for(const m of [].concat(n.material)){if(m.map)resources.add(m.map);resources.add(m);}
    });
    for(const resource of resources)resource.dispose();
    root.removeFromParent();
  }
  return {root,items,links,frame,bounds,seek,dispose};
}
