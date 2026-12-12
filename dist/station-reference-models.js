// Public-reference teaching sections. Only documented spatial relationships
// are intended to correspond; no survey, flow model or control system.
import {platformDoorPose} from './platform-config.js';

export function buildElizabethScreen(parent,api,E){
  const {THREE,M,mat,group,part,box,cylinder,mesh}=api;
  const source=['N-XR-PES','N-XR-DOOR'];
  const dark=mat(0x26272e,.52,.32), white=mat(0xe1ddd5,.70,.08), trim=mat(0x8493a0,.46,.36);
  const steel=mat(0x90a0ae,.43,.44), floor=mat(0xa59e91,.86,.08);
  const violet=mat(0x583da2,.56,.15), warm=new THREE.MeshBasicMaterial({color:0xffecd1});
  const adm=new THREE.MeshBasicMaterial({color:0xebb675});
  const glass=new THREE.MeshStandardMaterial({color:0xa7c0cb,metalness:.07,roughness:.16,opacity:.28,transparent:true,side:THREE.DoubleSide,depthWrite:false});
  const screen=E.inspect(part(parent,'platform-screen-door'),'Elizabeth line platform edge screen',{sources:source,description:'Illustrative section of the common bored-tunnel layout: doors and fixed panels below a services wall, then a separate duct on the track side.'});
  screen.name='elizabeth-screen-exhibit';screen.userData.explorationAssembly='platform-screen-door';
  const mark=(id,label,d)=>E.inspect(group(screen,id),label,{sources:source,description:d});
  const platform=group(screen,'crossrail-platform-floor');
  box(platform,[12,.26,3.9],floor,[0,-.13,2.08]);
  for(let x=-5.6;x<6;x+=.78)box(platform,[.012,.009,3.79],trim,[x,.004,2.13]);
  for(let z=.6;z<3.99;z+=.62)box(platform,[11.95,.009,.014],trim,[0,.005,z]);
  box(platform,[11.96,.026,.10],warm,[0,.013,.22]);
  const track=group(screen,'crossrail-track-strip');
  box(track,[12,.25,2.65],dark,[0,-.96,-1.67]);
  for(let x=-5.5;x<5.8;x+=.68)box(track,[.22,.14,2.42],floor,[x,-.77,-1.68]);
  for(const z of [-2.40,-.93]){box(track,[12,.12,.11],M.steel,[0,-.66,z]);box(track,[12,.034,.16],steel,[0,-.59,z]);}
  const frame=mark('crossrail-portal-frame','Retained portal frame','Supports the glazed screen, services wall and track-side extraction duct as separate elements.');
  const glazed=mark('crossrail-fixed-glazing','Fixed glazed infill','Adjacent glazed modules remain fixed as the paired leaves slide.');
  const header=mark('crossrail-services-wall','Header and upper services wall','Passenger information and lighting sit above the doors; the separate extraction duct is behind, over the track.');
  const duct=mark('crossrail-track-extraction','Separate track-side smoke-extraction duct','The published reference places this duct over the running track, not within the passenger information header.');
  const leaves=[];
  for(const x of [-6,0,6]){
    box(frame,[.071,4.1,.27],steel,[x,2.05,-.035]);
    box(frame,[.28,.11,.38],steel,[x,4.09,-.035]);
    box(frame,[.082,.13,2.30],steel,[x,4.07,-1.04]);
  }
  box(header,[12.06,.82,.42],dark,[0,3.05,.01]);
  box(header,[12.06,.39,.37],white,[0,3.64,.017]);
  box(header,[12,.027,.03],warm,[0,3.42,.23]);
  for(const x of [-3,3]){
    box(header,[1.72,.28,.049],dark,[x,3.10,.238]);
    for(const k of [0,1]) {box(header,[1.18,.019,.009],adm,[x-.14,3.15-k*.10,.267]);box(header,[.14,.019,.009],adm,[x+.64,3.15-k*.10,.267]);}
    box(header,[.20,.17,.060],violet,[x+1.03,3.10,.241]);
  }
  function pane(parent,w,height,at){
    const g=group(parent,'screen-glazing-unit',at);
    for(const x of [-w/2+.027,w/2-.027])box(g,[.054,height,.075],dark,[x,0,0]);
    for(const y of [-height/2+.045,height/2-.045])box(g,[w,.09,.08],dark,[0,y,0]);
    box(g,[w-.105,height-.178,.018],glass,[0,0,0]);
    box(g,[w-.06,.029,.02],white,[0,-.14,.017]);
    return g;
  }
  for(const center of [-3,3]){
    for(const sign of [-1,1]){
      pane(glazed,2.00,2.50,[center+sign*1.98,1.30,.015]);
      const slide=E.inspect(group(screen,'crossrail-moving-leaf',[center+sign*.493,1.30,-.095]),
        'Sliding glazed door leaf',{sources:source,description:'Slides on its own plane behind the adjacent fixed glazing.'});
      pane(slide,.97,2.50,[0,0,0]);leaves.push({slide,center,sign});
    }
  }
  box(duct,[12,.09,1.55],trim,[0,4.05,-1.64]);
  box(duct,[12,.08,1.55],steel,[0,4.88,-1.64]);
  for(const z of [-2.39,-.89])box(duct,[12,.85,.07],trim,[0,4.47,z]);
  for(const x of [-4.8,-2.4,0,2.4,4.8])for(let i=0;i<6;i++)box(duct,[1.04,.021,.045],dark,[x,4.0,-1.96+i*.126]);
  const canopy=group(screen,'crossrail-passenger-curved-liner');
  const profile=[[.16,3.82],[.53,4.10],[1.0,4.29],[1.53,4.40],[2.06,4.43],[2.63,4.39],[3.14,4.26],[3.68,4.08],[4.08,3.81]];
  for(let i=1;i<profile.length;i++){
    const [a,h]=profile[i-1],[b,k]=profile[i];
    box(canopy,[12,.065,Math.hypot(b-a,k-h)+.012],white,[0,(h+k)/2,(a+b)/2],[-Math.atan2(k-h,b-a),0,0]);
  }
  for(const z of [.57,3.62])box(canopy,[11.98,.04,.048],warm,[0,4.05,z]);
  box(frame,[12,.075,.12],steel,[0,2.58,-.022]);
  const fascia=group(screen,'crossrail-track-side-infill');
  // Low track-side infill belongs behind fixed panels only. A continuous
  // fascia across the module would close off both open boarding thresholds.
  for(const [x,width] of [[-5,2],[0,4],[5,2]])
    box(fascia,[width,.53,.10],white,[x,.30,-.215]);
  return state=>{
    const section=state.variant==='section';
    canopy.visible=fascia.visible=!section;
    const opening=platformDoorPose({phase:state.phase}).opening;
    for(const {slide,center,sign} of leaves)slide.position.x=center+sign*(.493+.997*opening);
  };
}

export function buildAirHandlerSection(parent,api,E){
  const {THREE,M,mat,group,part,box,cylinder,mesh,shell}=api;
  const sources=['N-TRANE-SECTION'];
  const pale=mat(0x9da9b5,.56,.37), dark=mat(0x303b49,.65,.18), copper=mat(0xad6e49,.56,.53);
  const warm=mat(0xa87143,.68,.28), cool=mat(0x6486b3,.59,.26), pleat=mat(0xd8d1ae,.82,.08);
  const blue=new THREE.MeshBasicMaterial({color:0x527ffa});
  const base=E.inspect(part(parent,'hvac-air-handler'),'Draw-through air-handler section',{sources,description:'Typical equipment arrangement from the Trane engineering guide, not a surveyed rail installation.'});
  base.name='draw-through-ahu-section';base.userData.explorationAssembly='hvac-air-handler';
  const zone=(id,label,description)=>E.inspect(group(base,id),label,{sources,description});
  box(base,[8.6,.21,2.42],dark,[0,.23,0]);
  for(const x of [-4.02,4.02])for(const z of [-.98,.98])box(base,[.19,.13,.26],M.steel,[x,.065,z]);
  const casing=zone('ahu-casing','Cabinet access panels','Separate access panels follow the mixing, coil and fan bays.');
  box(casing,[8.54,2.31,.09],pale,[0,1.47,-1.16]);
  const skin=group(casing,'ahu-access-skin');shell(skin);
  box(skin,[8.56,.10,2.4],pale,[0,2.63,0]);
  for(const [x,w] of [[-2.87,2.60],[-.52,1.96],[2.1,3.13]]){
    box(skin,[w,2.28,.081],pale,[x,1.47,1.16]);
    box(skin,[.13,.42,.095],dark,[x+w*.36,1.44,1.235]);
    for(const y of [.62,2.26])box(skin,[.23,.064,.088],M.steel,[x-w*.44,y,1.24]);
  }
  for(const x of [-4.23,-1.49,.50,4.23])for(const z of [-1.1,1.1])box(casing,[.072,2.40,.082],M.steel,[x,1.465,z]);
  const mixing=zone('ahu-mixing','Mixing and angled filter bank','The upstream bank combines the inlet path with angled filter panels.');
  for(const z of [-.56,.56]){
    box(mixing,[.12,1.83,.98],pleat,[-2.36,1.45,z],[0,z>0?.44:-.44,0]);
    for(let i=0;i<13;i++)box(mixing,[.025,.024,.95],pale,[-2.296, .61+i*.137,z],[0,z>0?.44:-.44,0]);
  }
  for(let y=.63;y<2.38;y+=.22)box(mixing,[.12,.055,1.85],pale,[-4.22,y,0],[.26,0,0]);
  for(const [x,matl,id,label] of [[-1.06,warm,'ahu-heating','Heating coil'],[.11,cool,'ahu-cooling','Cooling coil']]){
    const coil=zone(id,label,'This coil sits in the air path upstream of the fan.');
    box(coil,[.31,1.94,1.87],matl,[x,1.47,0]);
    for(let y=.55;y<2.41;y+=.065)box(coil,[.33,.013,1.94],pale,[x,y,0]);
    for(let y=.66;y<2.35;y+=.25)cylinder(coil,.045,.43,copper,[x,y,1.00],[0,0,Math.PI/2],9);
  }
  const pan=zone('ahu-condensate-tray','Condensate tray','The cooling coil has a separate liquid drain beneath it.');
  box(pan,[.77,.06,1.92],M.steel,[.11,.39,0]);
  box(pan,[.77,.11,.035],M.steel,[.11,.43,.97]);
  cylinder(pan,.055,.42,M.steel,[.27,.41,1.05],[Math.PI/2,0,0],12);
  const fan=zone('ahu-supply-fan','Direct-drive supply fan','The fan draws through the upstream filtration and coil sections.');
  const impeller=group(fan,'ahu-motor-rotor',[2.2,1.44,0]);
  mesh(fan,new THREE.TorusGeometry(.727,.048,10,44),dark,[2.24,1.44,0],[0,Math.PI/2,0]);
  cylinder(impeller,.235,.26,M.steel,[.04,0,0],[0,0,Math.PI/2],24);
  for(let i=0;i<9;i++){
    const sector=group(impeller,'illustrative-fan-blade');sector.rotation.x=i*Math.PI*2/9;
    box(sector,[.13,.43,.17],pale,[.1,.43,0],[.34,0,0]);
  }
  for(const z of [-.62,.62]){
    box(fan,[1.72,.14,.15],dark,[2.42,.42,z]);
    box(fan,[.12,.69,.095],M.steel,[2.23,.831,z]);
    box(fan,[.28,.06,.26],M.steel,[2.23,.78,z*.56],[z>0?.4:-.4,0,0]);
  }
  cylinder(fan,.23,.58,dark,[2.65,1.44,0],[0,0,Math.PI/2],20);
  for(const z of [-.2,.2])box(fan,[.45,.54,.08],dark,[2.63,.71,z]);
  const outlet=zone('ahu-supply-outlet','Supply outlet','Conditioned air leaves downstream of the supply fan.');
  box(outlet,[1.35,1.42,.075],pale,[3.6,1.44,-.67]);
  const near=group(outlet,'ahu-outlet-near-skin');shell(near);
  box(near,[1.35,1.42,.075],pale,[3.6,1.44,.67]);
  box(outlet,[1.35,.045,1.35],pale,[3.6,.73,0]);
  const path=[-4.44,-3.03,-1.59,-.50,.77,2.91,4.42];
  const tracer=group(base,'ahu-air-marker');
  const flowLine=group(base,'ahu-qualitative-flow-rail');
  for(let x=-4.2;x<4.35;x+=.42)box(flowLine,[.16,.015,.015],blue,[x,2.29,1.045]);
  mesh(tracer,new THREE.ConeGeometry(.105,.23,12),blue,[0,0,0],[0,0,-Math.PI/2]);
  return state=>{
    const p=Math.max(0,Math.min(1,state.phase/5)), t=(path.length-1)*p;
    const a=Math.min(path.length-2,Math.floor(t));
    tracer.position.set(path[a]+(path[a+1]-path[a])*(t-a),2.26,1.04);
    tracer.visible=flowLine.visible=state.signals!==false&&state.cutaway!==false;
    impeller.rotation.x=p*12*Math.PI;
  };
}
