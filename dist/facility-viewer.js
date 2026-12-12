import {inspectionFrame,inspectionBounds,drawOnly,cutDistance} from './inspection.js';
import * as T from './vendor/three.module.js';
import {OrbitControls} from './vendor/OrbitControls.js';
import {ColorfiguresRenderer} from './colorfigures-renderer.js';

import {isShown} from './facility-model.js';

const sky=0xe6eef4;
const vector=(x,y,z)=>new T.Vector3(x,y,z);
export function createStage(container,choose,forceDrawing=false){
  const pins=container.querySelector('.pins'),status=container.querySelector('.renderer');
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,1200);
  let renderer;
  if(!forceDrawing){
    try{renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});}catch{/* Canvas renderer below */}
  }
  renderer ||= new ColorfiguresRenderer();
  const gpu=renderer.isWebGLRenderer,canvas=renderer.domElement;
  status.textContent=gpu?'Studio 3D':'Illustrated';
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<760?1.5:2));
  renderer.setClearColor(sky);
  canvas.setAttribute('tabindex','0');
  canvas.setAttribute('aria-label','Facility model. Drag or use arrow keys to orbit. Plus and minus zoom. Home resets the view.');
  container.prepend(canvas);
  const orbit=new OrbitControls(camera,canvas);
  orbit.screenSpacePanning=true;orbit.maxPolarAngle=Math.PI*.495;orbit.minZoom=.2;orbit.maxZoom=16;
  orbit.zoomToCursor=true;
  const sun=new T.DirectionalLight(0xfff6de,2.02);
  const soft=new T.DirectionalLight(0xe2edff,1.08);
  soft.position.set(6,4,5);
  scene.add(new T.HemisphereLight(0xffffff,0xc5d1dd,1.78),sun,sun.target,soft);
  if(gpu){
    renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
    sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);
    sun.shadow.bias=-.00018;sun.shadow.normalBias=.016;
  }
  let model,markers=[],width=1,height=1,frame,targetSpan=1,scheduled=0,selected='',onPins=true;
  let separate=false,depth=0,anatomy=false;
  const ray=new T.Raycaster();
  const halo=new T.Box3Helper(new T.Box3(),0xd2520a);
  halo.material.depthTest=false;halo.renderOrder=90;halo.visible=false;
  scene.add(halo);
  const globalAnchor=a=>a.node.localToWorld(a.anchor.clone());
  function draw(){
    scheduled=0;if(!model||!width)return;
    camera.updateMatrixWorld();
    const chosen=model.items.get(selected);
    const only=separate&&isShown(chosen?.node);
    halo.visible=!only&&isShown(chosen?.node);
    if(chosen){
      halo.box.copy(inspectionBounds(chosen.node));
      if(halo.box.isEmpty())halo.visible=false;
      else halo.box.expandByScalar(.035);
    }
    const near=only?cutDistance(chosen.node,camera,depth):.01;
    if(near!==camera.near){camera.near=near;camera.updateProjectionMatrix();}
    const paint=()=>renderer.render(scene,camera);
    if(only)drawOnly(chosen.node,paint);else paint();
    if(!onPins)return;
    const occupied=[];
    for(const {a,b} of markers){
      const v=globalAnchor(a).project(camera),x=(v.x+1)*width/2,y=(1-v.y)*height/2;
      const hide=(only&&a!==chosen)||!isShown(a.node)||x<14||x>width-14||y<14||y>height-14||Math.abs(v.z)>1||occupied.some(([u,w])=>Math.hypot(x-u,y-w)<32);
      b.hidden=hide;if(hide)continue;
      b.style.transform='translate('+Math.round(x-15)+'px,'+Math.round(y-15)+'px)';
      occupied.push([x,y]);
    }
  }
  function invalidate(){if(!scheduled)scheduled=requestAnimationFrame(draw);}
  function resize(){
    width=container.clientWidth;height=container.clientHeight;
    if(!width||!height)return;
    renderer.setSize(width,height,false);
    const aspect=width/height;
    const half=targetSpan/2*Math.max(1,aspect/1.5);
    camera.left=-half;camera.right=half;camera.top=half/aspect;camera.bottom=-camera.top;
    camera.updateProjectionMatrix();invalidate();
  }
  function aim(center,direction,span){
    const dir=direction.clone().normalize();
    const radius=model.bounds.getSize(vector()).length();
    const distance=Math.max(radius*1.6,50);
    camera.far=distance*4;
    orbit.target.copy(center);camera.position.copy(center).addScaledVector(dir,distance);
    camera.zoom=1;camera.lookAt(center);
    if(!span){
      // Fit actual mesh corners. A world-aligned bounding box includes large empty corners on long sites.
      const right=vector().crossVectors(camera.up,dir).normalize(),up=vector().crossVectors(dir,right);
      const bounds=new T.Box2();
      model.root.traverseVisible(n=>{
        if(!n.isMesh)return;
        if(!n.geometry.boundingBox)n.geometry.computeBoundingBox();
        const {min,max}=n.geometry.boundingBox;
        for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
          const pt=vector(x,y,z).applyMatrix4(n.matrixWorld).sub(center);
          bounds.expandByPoint(new T.Vector2(pt.dot(right),pt.dot(up)));
        }
      });
      const offset=bounds.getCenter(new T.Vector2()),size=bounds.getSize(new T.Vector2());
      const delta=right.multiplyScalar(offset.x).addScaledVector(up,offset.y);
      camera.position.add(delta);orbit.target.add(delta);
      span=Math.max(size.x,size.y*1.5,1)*1.12;
    }
    targetSpan=span;
    orbit.update();resize();
  }
  function reset(preset='iso'){
    if(!model)return;
    const d=preset==='plan'?vector(0,1,.00001):preset==='front'?vector(0,.025,1):frame.direction;
    const chosen=anatomy&&model.items.get(selected);
    const view=chosen&&inspectionFrame(chosen.node,d);
    if(view)aim(view.target,d,view.width);
    else aim(frame.target,d,preset==='iso'?frame.width:null);
  }
  function highlight(id,zoom=false){
    selected=id;
    for(const {a,b} of markers)b.setAttribute('aria-pressed',String(a.id===id));
    markers.sort((a,b)=>Number(b.a.id===id)-Number(a.a.id===id));
    const item=model?.items.get(id);
    canvas.setAttribute('aria-label',(item?item.label+'. ':'')+'Facility model. Use arrow keys to orbit and plus or minus to zoom. Home resets the view.');
    if(anatomy&&!zoom)reset();
    if(zoom&&isShown(item?.node)){
      const bounds=new T.Box3().setFromObject(item.node);
      if(!bounds.isEmpty())aim(bounds.getCenter(vector()),frame.direction,Math.max(2.3,bounds.getSize(vector()).length()*1.45));
    }
    invalidate();
  }
  function inspect(isolated,amount){
    separate=anatomy&&isolated;
    depth=separate?amount:0;
    invalidate();
  }
  function load(m,isAnatomy=false){
    anatomy=isAnatomy;separate=false;depth=0;
    model?.dispose();model=m;frame=m.frame;scene.add(m.root);
    const radius=Math.max(2,m.bounds.getSize(vector()).length()*.58),c=m.bounds.getCenter(vector());
    sun.position.copy(c).addScaledVector(vector(-.75,1.65,.78),radius);
    sun.target.position.copy(c);
    const cam=sun.shadow.camera;
    Object.assign(cam,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:radius*5});cam.updateProjectionMatrix();
    pins.replaceChildren();markers=[];selected='';
    for(const a of model.items.values()){
      const b=document.createElement('button');b.type='button';b.title=a.label;b.ariaLabel=a.label;
      b.textContent=String(markers.length+1);b.hidden=true;b.addEventListener('click',()=>choose(a.id));
      markers.push({a,b});pins.append(b);
    }
    reset();
  }
  function zoom(dir){camera.zoom=T.MathUtils.clamp(camera.zoom*dir,.2,16);camera.updateProjectionMatrix();invalidate();}
  function usePins(on){pins.hidden=!on;onPins=on;invalidate();}
  let down;
  canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];});
  canvas.addEventListener('pointerup',e=>{
    if(!down||!model||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
    const rect=canvas.getBoundingClientRect();
    ray.setFromCamera(new T.Vector2((e.clientX-rect.left)*2/width-1,1-(e.clientY-rect.top)*2/height),camera);
    const meshes=[];(separate&&model.items.get(selected)?.node||model.root).traverseVisible(n=>{if(n.isMesh)meshes.push(n);});
    let n=ray.intersectObjects(meshes,false)[0]?.object;
    while(n&&!n.userData.facilityItem)n=n.parent;
    if(n)choose(n.userData.facilityItem);
  });
  canvas.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Home')reset();
    else if(['+','=','-'].includes(e.key))zoom(e.key==='-'?.8:1.25);
    else if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
      const p=new T.Spherical().setFromVector3(camera.position.clone().sub(orbit.target));
      if(e.key==='ArrowUp')p.phi-=.14;if(e.key==='ArrowDown')p.phi+=.14;
      if(e.key==='ArrowLeft')p.theta-=.14;if(e.key==='ArrowRight')p.theta+=.14;
      p.phi=T.MathUtils.clamp(p.phi,.005,Math.PI*.49);
      camera.position.setFromSpherical(p).add(orbit.target);orbit.update();
    }else return;
    e.preventDefault();
  });
  orbit.addEventListener('change',invalidate);
  new ResizeObserver(resize).observe(container);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();status.textContent='Graphics paused · use Illustrated';});
  return {load,inspect,reset,zoom,usePins,highlight,invalidate,canvas,gpu};
}
