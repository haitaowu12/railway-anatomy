// Original exterior and qualitative section of the integrated-switch
// REC-D brochure example (p. 6, lower photograph). Never a wiring diagram.
export function buildRecD(parent,api,E){
  const {THREE,part,group,mat,box,cylinder,roundedPanel,mesh,registerAnimator}=api;
  const ref=['N-REC-D'];
  const g=E.inspect(part(parent,'rectifier-cabinet'),'REC-D cubicle with separate lower disconnect compartment',{sources:ref});
  g.name='rec-d-reference';g.userData.explorationAssembly='rectifier-cabinet';
  const inspect=(p,n,l,d,at)=>E.inspect(group(p,n,at),l,{description:d,sources:ref});
  const cream=mat(0xc1bdaf,.73,.21), beam=mat(0x7f8791,.56,.52), copper=mat(0xad704d,.56,.48),
    satin=mat(0x9aa2ab,.53,.68), dark=mat(0x363d47,.62,.30), resin=mat(0x574b4d,.74,.14), ceramic=mat(0xdad6c2,.63,.13);
  const frame=inspect(g,'rec-fixed-frame','Fixed enclosure and mullion','The enclosure protects and supports the upper diode assembly and lower equipment compartment.');
  roundedPanel(frame,3.1,.16,1.58,dark,[0,.09,0],.024);
  roundedPanel(frame,2.99,.13,1.51,cream,[0,3.70,0],.021);
  box(frame,[2.9,3.49,.075],cream,[0,1.9,-.738]);
  for(const x of [-1.46,1.46])box(frame,[.073,3.48,1.48],cream,[x,1.90,0]);
  for(const x of [-1.39,0,1.39])box(frame,[.078,3.49,.092],beam,[x,1.90,.664]);
  for(const y of [.18,1.63,3.5])box(frame,[2.80,.066,.09],beam,[0,y,.617]);
  for(const x of [-1.23,1.23])for(let i=0;i<13;i++)box(frame,[.032,.028,.022],dark,[x,.41+i*.23,.692]);
  const doors=[];
  for(const side of [-1,1]){
    const hinge=group(frame,'rec-door-axis-'+side,[side*1.465,.17,.779]);
    const door=inspect(hinge,'rec-door-'+side,side<0?'Left vented access leaf':'Right vented access leaf','The virtual leaf swings about a fixed outer hinge. This is an exhibit control, not an access instruction.');
    const x=side*-1, w=1.40, h=3.40;
    const leaf=(sx,sy,cx,cy,material=cream)=>box(door,[sx,sy,.062],material,[x*cx,cy,0]);
    for(const dx of [.035,w-.035])leaf(.068,h,dx,h/2);
    for(const y of [.11,3.30])leaf(w-.13,.21,w/2,y);
    leaf(w-.13,2.06,w/2,1.70);
    for(const y of [.39,2.97]){
      leaf(.21,.39,.17,y);leaf(.21,.39,w-.17,y);
      for(let i=0;i<8;i++)leaf(w-.52,.025,w/2,y-.171+i*.047,beam);
    }
    for(const y of [.625,2.751])leaf(w-.13,.085,w/2,y);
    for(const y of [.45,2.92])cylinder(hinge,.045,.28,satin,[0,y,0],null,16);
    leaf(.056,.29,w-.125,1.68,dark);
    doors.push(door);
  }
  const bay=inspect(g,'rec-upper-bay','Diode blocks and cooling fins','The photographed upper assembly houses diode blocks. Fins expose surface area to air; they do not carry the same function as conductors.');
  const terminals=inspect(g,'rec-upper-interfaces','Conductor interfaces','Copper-coloured members identify the conductor region. No terminal mapping or internal wiring is specified.');
  for(const x of [-.68,.68]){
    for(const y of [2.06,2.57,3.10]){
      box(bay,[1.13,.075,.69],beam,[x,y-.21,-.13]);
      for(let j=0;j<8;j++){
        const fin=box(bay,[.032,.30,.57],satin,[x-.371+j*.106,y,-.28]);fin.name='rec-heatsink-fin';
      }
      cylinder(bay,.102,.077,resin,[x,y,.075],[Math.PI/2,0,0],28);
      cylinder(bay,.073,.067,satin,[x,y,.125],[Math.PI/2,0,0],24);
      for(const dx of [-.44,.44])box(bay,[.068,.26,.12],ceramic,[x+dx,y,.105]);
    }
    box(terminals,[.13,1.43,.055],copper,[x-.37,2.64,.287]).name='rec-conductor-boundary';
    for(const y of [2.06,2.57,3.10])box(terminals,[.44,.09,.06],copper,[x-.17,y,.27]);
  }
  const lower=inspect(g,'rec-lower-compartment','Lower disconnect compartment','The brochure’s integrated variant shows a separate disconnect below the diode bay. Its switching and wiring are not simulated.');
  box(lower,[2.68,.09,1.12],beam,[0,1.62,-.02]);
  for(const [x,w,h,y]of [[-.70,.86,.96,.89],[.71,.72,.71,.85]]){
    roundedPanel(lower,w,h,.20,dark,[x,y,-.28],.045);
    for(const dx of [-.19,.19])roundedPanel(lower,.11,h*.79,.09,resin,[x+dx,y,-.145],.012);
    box(lower,[w*.82,.065,.11],copper,[x,y-.30,-.095]);
  }
  const cues=group(g,'rec-fins-convection-cues');
  const cueColor=0x5997c5, material=new THREE.MeshBasicMaterial({color:cueColor});
  for(const x of [-.97,.41])for(let i=0;i<4;i++){
    const marker=mesh(cues,new THREE.ConeGeometry(.033,.087,12),material,[x,2.0,.47]);
    marker.castShadow=false;
  }
  g.userData.functionalPaths=[{id:'rec-cabinet-regions',label:'Separate the two cabinet compartments',description:'Upper diode blocks transfer heat into fins; the lower compartment contains the separate disconnect. The sign and shape of the rectified waveform belong in the circuit view.',steps:[{label:'Enclosure',nodeName:frame.name},{label:'Diodes and fins',nodeName:bay.name},{label:'Conductor area',nodeName:terminals.name},{label:'Lower compartment',nodeName:lower.name}],sources:ref}];
  const pose=p=>{
    const raw=Math.max(0,Math.min(1,p/.34,(1-p)/.20));
    const open=raw*raw*(3-2*raw);
    doors[0].rotation.y=-1.91*open;doors[1].rotation.y=1.91*open;
    cues.visible=p>=.46&&p<=.77;
    cues.children.forEach((c,i)=>{c.position.y=1.98+((p*5+i%4*.24)%1)*1.25;});
  };
  pose(0);
  registerAnimator(s=>pose(Math.max(0,Math.min(1,Number(s.phase||0)/5))));
}
