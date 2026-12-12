// Original educational geometry. Siemens SF7000 trailer, 2013 manufacturer
// presentation p. 11. This is the trailer architecture, not production CAD.
export function trailerPose(fraction=0){
  const p=Math.max(0,Math.min(1,Number(fraction)||0));
  const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
  const lift=.36*smooth((p-.12)/.40)*(1-smooth((p-.72)/.28));
  const pitch=-.37*lift/5.2;
  return {p,lift,pitch,frameRise:lift*.31,bodyRise:lift*.12,showPath:p>=.12&&p<.92};
}

export function buildTrailerBogie(api){
  const {THREE,M,mat,startModel,part,group,box,cylinder,shell,mesh,registerAnimator}=api;
  const root=startModel('trailer-bogie');
  const assembly=part(root,'trailer-bogie');assembly.name='sf7000-trailer-assembly';
  const navy=mat(0x465468,.55,.4), edge=mat(0x728197,.47,.47), steel=mat(0xabb5c0,.33,.76),
    iron=mat(0x44434a,.56,.49), dark=mat(0x23232c,.86,.05), rubber=mat(0x303037,.87,.02),
    plated=mat(0xb6c3cd,.25,.81), bronze=mat(0x9d633d,.51,.43), deck=mat(0xc2c6cf,.69,.18),
    blue=mat(0x456ad0,.43,.12), cyan=mat(0x65a8e4,.39,.12), ochre=mat(0xc0863e,.45,.28);
  function explain(node,label,purpose,position=''){
    Object.assign(node.userData,{inspectionPart:true,inspectionKind:label,
      explorationLabel:position?label+' · '+position:label,
      inspectionFunction:purpose,inspectionSources:['N-SF7-TRAILER'],
      fidelity:'SF7000 trailer arrangement. Shape and movement are illustrative.'});
    return node;
  }
  const alongZ=[Math.PI/2,0,0];
  function axleCylinder(g,r,w,m,at){return cylinder(g,r,w,m,at,alongZ,32);}
  function steelRail(g,length,x,z,y){
    box(g,[length,.09,.27],iron,[x,y-.155,z]);box(g,[length,.105,.075],iron,[x,y-.08,z]);
    box(g,[length,.07,.148],steel,[x,y-.035,z]);
  }
  function pin(g,r,x,y,z,w=.09){axleCylinder(g,r,w,plated,[x,y,z]);}
  function joint(g,a,b,r,material){
    const body=cylinder(g,r,1,material,[0,0,0],[0,0,0],12);
    moveJoint(body,a,b);return body;
  }
  function moveJoint(node,a,b,r=1){
    const av=new THREE.Vector3(...a),dv=new THREE.Vector3(...b).sub(av);
    node.position.copy(av).addScaledVector(dv,.5);
    node.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dv.clone().normalize());node.scale.set(r,dv.length(),r);
  }
  function damper(g,r=.075){
    const casing=cylinder(g,r,1,navy,[0,0,0],[0,0,0],14);
    const rod=cylinder(g,r*.55,1,plated,[0,0,0],[0,0,0],12);
    // Separate fixed lengths overlap inside the case. Only the exposed
    // stroke changes. Set lengths from the neutral mounting geometry so
    // seeking directly into a sequence gives the same pose as playback.
    casing.name='damper-case';rod.name='damper-rod';
    return (a,b,neutral)=>{
      const length=Math.hypot(...a.map((v,i)=>b[i]-v));
      const end=a.map((v,i)=>v+(b[i]-v)*(.56*neutral/length));
      const start=b.map((v,i)=>v+(a[i]-v)*(.56*neutral/length));
      moveJoint(casing,a,end);moveJoint(rod,start,b);
    };
  }
  const bases=[];
  for(const x of [-2.60,2.60]){
    const bench=group(assembly,'stationary-demonstration-bed',[x,0,0]);
    box(bench,[3.15,.16,4.4],M.deck,[0,-.19,0]);
    for(const z of [-1.60,1.60]){
      box(bench,[2.45,.09,.47],navy,[0,-.08,z]);
      for(const dx of [-1,.99])box(bench,[.18,.16,.54],iron,[dx,-.06,z]);
    }
    const rail=group(bench,'wheel-input-pad');
    for(const z of [-1.60,1.60])steelRail(rail,2.62,0,z,.27);
    for(const z of [-1.6,1.6])box(rail,[2.62,.07,.35],navy,[0,.06,z]);
    const lifts=[];
    for(const z of [-1.60,1.60]){
      box(bench,[.28,.055,.29],edge,[0,-.08,z]);
      const piston=cylinder(bench,.078,1,plated,[0,0,z],[0,0,0],18);
      cylinder(bench,.125,.17,navy,[0,-.035,z],[0,0,0],18);
      lifts.push({z,piston});
    }
    bases.push({rail,lifts});
  }
  const frame=part(assembly,'trailer-frame',[0,1.80,0]);frame.name='sf7000-welded-inboard-frame';
  const body=part(assembly,'trailer-body-interface',[0,3.08,0]);body.name='sf7000-body-section';
  const wheelParent=part(assembly,'trailer-wheelsets');wheelParent.userData.labelAnchor=[2.6,1.22,1.61];
  const guide=part(assembly,'trailer-primary');guide.name='sf7000-primary-stage';guide.userData.labelAnchor=[-2.35,1.57,1.03];
  const stage2=part(assembly,'trailer-secondary');stage2.name='sf7000-secondary-stage';stage2.userData.labelAnchor=[0,2.57,1.52];
  const longitudinal=part(assembly,'trailer-longitudinal');longitudinal.name='sf7000-centre-force-transfer';longitudinal.userData.labelAnchor=[.1,2.18,0];
  const brake=part(frame,'trailer-disc-equipment');brake.name='sf7000-fixed-caliper-carriers';
  for(const [item,label] of [[assembly,'SF7000 trailer bogie'],[body,'Carbody section'],[frame,'Welded inboard frame'],[guide,'Primary suspension'],[stage2,'Secondary suspension'],[longitudinal,'Longitudinal force transfer'],[brake,'Frame-mounted caliper carriers']]){
    item.userData.explorationLabel=label;
  }
  // Inboard beams, boxed crossmembers and clipped knees. Keep wheel faces
  // outboard and the laminated pads on the moving guidance arm, not on wheels.
  for(const side of [-1,1]){
    const z=side*.95;
    const outline=new THREE.Shape();
    outline.moveTo(-3.04,-.20);outline.lineTo(-2.54,-.26);outline.lineTo(-1.55,-.02);
    outline.lineTo(1.55,-.02);outline.lineTo(2.54,-.26);outline.lineTo(3.04,-.20);
    outline.lineTo(2.94,.10);outline.lineTo(1.25,.37);outline.lineTo(-1.25,.37);
    outline.lineTo(-2.94,.10);outline.closePath();
    const geometry=new THREE.ExtrudeGeometry(outline,{depth:.38,bevelEnabled:true,bevelThickness:.035,bevelSize:.036,bevelSegments:2,steps:1});
    geometry.translate(0,0,z-.19);mesh(frame,geometry,navy);
    box(frame,[2.33,.025,.31],edge,[0,.38,z]);
    box(frame,[1.09,.20,1.22],navy,[0,.10,side*1.25]);
    box(frame,[.97,.08,1.14],edge,[0,.25,side*1.25]);
    for(const dx of [-.48,.48]) for(const dz of [-.31,.31])
      cylinder(frame,.047,.034,plated,[dx,.30,side*1.51+dz],[0,0,0],12);
  }
  for(const x of [-.56,.56])box(frame,[.52,.36,2.01],navy,[x,.01,0]);
  box(frame,[.65,.26,.60],edge,[0,-.13,0]);
  // Show just a short underframe section so neither the air bags nor the
  // two wheelsets disappear behind a complete carbody.
  box(body,[2.2,.18,4.25],deck,[0,.09,0]);
  for(const z of [-1.92,1.92]){
    box(body,[2.25,.22,.16],navy,[0,.17,z]);
    box(body,[2.25,.04,.18],edge,[0,.295,z]);
    box(body,[.92,.12,.75],edge,[0,-.09,z*.79]);
  }
  for(const x of [-.9,.9])box(body,[.11,.09,3.72],navy,[x,-.115,0]);
  const wheels=[],primaries=[];
  // Axle centre to pivot distance in the level position. Each axlebox
  // then has to follow an arc as its input pad rises.
  const armLength=Math.hypot(.85,1.80-.08-1.03);
  const armInclination=Math.atan2(1.80-.08-1.03,.85);
  for(const dir of [-1,1]){
    const x=dir*2.60,axle=group(wheelParent,dir<0?'trailer-first-wheelset':'trailer-second-wheelset',[x,1.03,0]);
    const running=group(axle,'trailer-rolling-group');
    axleCylinder(running,.112,3.58,steel,[0,0,0]);
    for(const side of [-1,1]){
      const z=side*1.6;
      const position=(dir<0?'axle 1':'axle 2')+(side>0?', near side':', far side');
      const wheel=group(running,'trailer-wheel-rim',[0,0,z]);
      const rimProfile=[[.65,-.085],[.76,-.085],[.76,.076],[.791,.080],[.791,.114],[.65,.114],[.65,-.085]];
      const rim=new THREE.LatheGeometry((side>0?rimProfile:[...rimProfile].reverse()).map(([r,w])=>new THREE.Vector2(r,w*side)),40);
      rim.rotateX(-Math.PI/2);
      mesh(wheel,rim,steel);
      const web=group(wheel,'trailer-wheel-web-section');
      const dishProfile=[[.23,-.061],[.43,-.056],[.60,-.084],[.655,-.084],[.655,.026],[.60,.026],[.43,.054],[.23,.072],[.23,-.061]];
      const dish=new THREE.LatheGeometry(dishProfile.map(([r,w])=>new THREE.Vector2(r,w)),32);
      dish.rotateX(-Math.PI/2);mesh(web,dish,iron);
      axleCylinder(web,.275,.172,navy,[0,0,0]);
      pin(web,.13,0,0,side*.107);
      if(side>0)shell(web);
      for(const dz of [side*.43]){
        const disc=group(running,'trailer-axle-mounted-disc',[0,0,dz]);
        explain(disc,'Axle-mounted brake disc','This ring rises with the wheelset and turns on the same axis. The caliper bridge stays on the sprung frame.',position);
        axleCylinder(disc,.48,.082,plated,[0,0,0]);axleCylinder(disc,.24,.16,iron,[0,0,0]);
        for(let i=0;i<8;i++){
          const a=i*Math.PI/4;
          axleCylinder(disc,.031,.094,bronze,[.225*Math.cos(a),.225*Math.sin(a),0]);
        }
        // The bridge clears the swept disc even as the loaded axle rises.
        // Twin arms flank the ring. Both anchor to the frame, via a lateral
        // bracket, rather than moving with the wheelset.
        const carrier=group(brake,'trailer-caliper-carrier',[x-dir*.65,0,dz]);
        explain(carrier,'Brake caliper carrier','The carrier straddles the disc. Follow its upper bracket back to the frame as the axle rises. The pad movement is shown separately in the caliper view.',position);
        box(carrier,[.18,.18,.58],navy,[0,.046,side*.26]);
        box(carrier,[.15,.71,.33],iron,[0,-.314,0]).name='trailer-carrier-bridge';
        for(const offset of [-.121,.121]){
          box(carrier,[.39,.17,.077],navy,[dir*.16,-.624,offset]);
          box(carrier,[.095,.14,.031],bronze,[dir*.36,-.624,Math.sign(offset)*.067]).name='trailer-pad';
          pin(carrier,.045,0,-.624,offset,.11);
        }
      }
      const inner=side*.96;
      box(frame,[.54,.06,.31],edge,[x-dir*.25,-.211,inner]);
      const bearing=group(axle,'trailer-inboard-axlebox',[0,0,inner]);
      explain(bearing,'Inboard axlebox','Look between the wheels. The housing follows the axle centre while the wheelset turns inside the bearings. Outboard designs place these housings beyond the wheel faces.',position);
      axleCylinder(bearing,.29,.27,navy,[0,0,0]); axleCylinder(bearing,.196,.28,edge,[0,0,0]);
      pin(bearing,.114,0,0,side*.15);
      const a=group(guide,'primary-swing-arm');
      explain(a,'Swing arm','The pivot belongs to the frame. Watch the other end of the arm follow an arc as the axle rises. The arm guides the axlebox and supports the lower spring seat.',position);
      const beam=box(a,[.23,1,.23],navy);beam.name='trailer-rigid-arm';
      const pivot=axleCylinder(a,.13,.32,edge,[0,0,0]);
      const foot=box(a,[.45,.079,.25],iron);
      const g=group(guide,'primary-laminated-stack');
      explain(g,'Laminated primary spring','The stack of rubber and metal sits between the swing arm and frame. The lift shortens this stack at the first axle. Compare that motion with the smaller change at the air springs.',position);
      const layers=Array.from({length:9},(_,i)=>box(g,[.42,.04,.26],i%2===0?edge:rubber));
      const diag=damper(explain(group(guide,'primary-damper'),'Primary damper','The rod slides into its casing as the mounting points approach. Damping resists relative motion, while the rubber stack supports the static load.',position));
      // The damper eyes span from the axlebox to the frame side.
      pin(bearing,.059,dir*.19,.047,side*.2,.19);
      pin(frame,.059,x+dir*.30,-.108,inner+side*.2,.19);
      const trace1=joint(guide,[0,0,0],[0,1,0],.028,blue);
      const trace2=joint(guide,[0,0,0],[0,1,0],.028,blue);
      primaries.push({dir,inner,x,axle,beam,pivot,foot,g,layers,diag,trace1,trace2});
    }
    wheels.push({axle,running,dir});
  }
  const secondary=[];
  for(const side of [-1,1]){
    const z=side*1.52;
    const bag=group(stage2,'secondary-air-bellows');
    explain(bag,'Secondary air spring','The bellows spans the frame seat and body support. It responds to their relative displacement. The primary spring below responds to motion between axlebox and frame.',side>0?'near side':'far side');
    const discs=Array.from({length:13},(_,i)=>cylinder(bag,.39+(1-Math.abs(i/6-1))*.12,.105,i===0||i===12?steel:rubber,[0,0,0],[0,0,0],28));
    const vert=damper(group(stage2,'secondary-vertical-damper'),.091);
    const lat=damper(group(stage2,'secondary-lateral-damper'),.068);
    const yaw=damper(group(stage2,'anti-yaw-damper'),.075);
    const roll=joint(stage2,[0,0,0],[0,1,0],.06,bronze);
    const arrow=joint(stage2,[0,0,0],[0,1,0],.034,cyan);
    secondary.push({z,side,discs,vert,lat,yaw,roll,arrow});
  }
  const antiRoll=joint(stage2,[-.78,1.65,-1.38],[-.78,1.65,1.38],.072,navy);
  const centre=group(longitudinal,'centre-pin-and-rubber-buffer');
  explain(centre,'Centre pin and buffer','Longitudinal forces pass through this central connection. The vertical load passes through the two air springs on either side.');
  const centrePin=joint(centre,[0,0,0],[0,1,0],.115,steel);
  const buffer=box(centre,[.46,.25,.42],rubber);
  const centreMarker=joint(centre,[-.38,0,0],[.38,0,0],.035,ochre);
  function frameAt(x,y,z){
    const v=new THREE.Vector3(x,y,z);
    v.applyEuler(frame.rotation).add(frame.position); return v.toArray();
  }
  registerAnimator(state=>{
    const {lift,pitch,bodyRise,frameRise,showPath}=trailerPose((state.phase||0)/5);
    frame.rotation.z=pitch;frame.position.y=1.80+frameRise;
    body.position.y=3.08+bodyRise;
    for(let i=0;i<2;i++){
      const travel=i===0?lift:0,{rail,lifts}=bases[i];
      rail.position.y=travel;
      const {axle,running,dir}=wheels[i];
      const [pivotX,pivotY]=frameAt(dir*(2.6-.85),-.08,0);
      axle.position.y=1.03+travel;
      axle.position.x=pivotX+dir*Math.sqrt(armLength**2-(pivotY-axle.position.y)**2);
      running.rotation.z=-(axle.position.x-dir*2.6)/.76;
      for(const {z,piston} of lifts)moveJoint(piston,[0,.015,z],[0,.063+travel,z]);
    }
    for(const o of primaries){
      const c=[o.axle.position.x,o.axle.position.y,o.inner];
      const a=frameAt(o.x-o.dir*.85,-.08,o.inner);
      moveJoint(o.beam,c,a);o.pivot.position.set(...a);
      const tilt=-o.dir*(Math.asin((a[1]-c[1])/armLength)-armInclination);
      const local=new THREE.Vector3(-o.dir*.25,.24,0).applyAxisAngle(new THREE.Vector3(0,0,1),tilt);
      const low=[c[0]+local.x,c[1]+local.y,c[2]],high=frameAt(o.x-o.dir*.25,-.241,o.inner);
      o.foot.rotation.z=tilt;
      o.foot.position.set(low[0]+.04*Math.sin(tilt),low[1]-.04*Math.cos(tilt),low[2]);
      const height=high[1]-low[1];
      o.layers.forEach((layer,i)=>{const t=(i+.5)/o.layers.length;layer.position.set(low[0]+(high[0]-low[0])*t,low[1]+height*t,low[2]);layer.scale.y=height/o.layers.length/.04;});
      o.g.userData.endpoints={arm:low,frame:high};
      o.diag([c[0]+o.dir*.19,c[1]+.047,c[2]+Math.sign(c[2])*.24],frameAt(o.x+o.dir*.30,-.108,o.inner+Math.sign(o.inner)*.24),Math.hypot(.11,.615));
      moveJoint(o.trace1,[c[0],c[1],c[2]+Math.sign(c[2])*.29],[low[0],low[1],low[2]+Math.sign(c[2])*.29]);
      moveJoint(o.trace2,[low[0],low[1],low[2]+Math.sign(c[2])*.29],[high[0],high[1],high[2]+Math.sign(c[2])*.29]);
      o.trace1.visible=o.trace2.visible=state.signals&&showPath&&o.dir===-1;
    }
    for(const o of secondary){
      const lower=frameAt(0,.29,o.z),upper=[0,body.position.y-.15,o.z];
      o.discs.forEach((disc,i)=>{const t=(i+.5)/o.discs.length;disc.position.set(lower[0]+(upper[0]-lower[0])*t,lower[1]+(upper[1]-lower[1])*t,o.z);disc.scale.y=(upper[1]-lower[1])/o.discs.length/.105;});
      o.discs[0].parent.userData.endpoints={frame:lower,body:upper};
      o.vert(frameAt(.56,.20,o.z+.08*o.side),[.68,body.position.y-.12,o.z+.08*o.side],Math.hypot(.12,.96));
      o.lat(frameAt(.82,.30,o.z*.31),[.82,body.position.y-.33,o.z*.85],Math.hypot(.65,.54*o.z));
      o.yaw(frameAt(-1.4,.30,o.z),[.76,body.position.y-.24,o.z*1.12],Math.hypot(2.16,.74,.12*o.z));
      moveJoint(o.roll,frameAt(-.78,.02,o.z*.91),[-.65,body.position.y-.25,o.z*.91]);
      moveJoint(o.arrow,[lower[0],lower[1],o.z+.54*o.side],[upper[0],upper[1],o.z+.54*o.side]);
      o.arrow.visible=state.signals&&showPath;
    }
    moveJoint(antiRoll,frameAt(-.78,.02,-1.38),frameAt(-.78,.02,1.38));
    const centreBase=frameAt(0,.22,0);buffer.position.set(...centreBase);
    moveJoint(centrePin,[0,body.position.y-.084,0],[centreBase[0],centreBase[1]-.035,0]);
    moveJoint(centreMarker,[-.40,centreBase[1],.32],[.40,centreBase[1],.32]);
    centreMarker.visible=state.signals&&showPath;
  });
  assembly.userData.functionalPaths=[{
    id:'trailer-vertical',label:'From carbody to wheelset',
    description:'Compare the upper air springs with the rubber layers beside the inboard axleboxes. The arms guide the axleboxes. Their dampers oppose relative motion. The centre pin transfers longitudinal force.',
    steps:[{label:'Body',nodeName:body.name},{label:'Air springs',nodeName:stage2.name},{label:'Frame',nodeName:frame.name},{label:'Rubber primary springs',nodeName:guide.name},{label:'Wheelsets',nodeName:wheelParent.name}],
    sources:['N-SF7-TRAILER']
  }];
  return root;
}
