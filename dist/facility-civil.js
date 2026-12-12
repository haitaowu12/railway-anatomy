const C = {
  bed: 0xb7afa0, ballast: 0x92918b, pale: 0xe0dbcf, concrete: 0xb8b8ad,
  joint: 0x8d918e, ash: 0x626b71, steel: 0x394a56, dark: 0x293740,
  black: 0x26313a, glass: 0x4e7887, foil: 0xaebac0, zinc: 0x7e9ca8,
  air: 0x246daf, utility: 0x385f80, water: 0x217e88, signal: 0x7256a3,
  caution: 0xe0ad3f, warning: 0xb87323, green: 0x577d68, ground: 0x9b9c7e,
};
const tau = Math.PI * 2;
const ramp = (t, start, finish) => Math.min(1, Math.max(0, (t - start) / (finish - start)));

function ring(k, parent, name, at, length, inner, outer, start, end, color) {
  const segments = Math.max(8, Math.ceil((end - start) * 8));
  const positions = [];
  const faces = [];
  function quad(a, b, c, d) { faces.push(a, b, d, b, c, d); }
  for (let i = 0; i <= segments; i++) {
    const a = start + (end - start) * i / segments;
    for (const x of [-length / 2, length / 2]) {
      for (const r of [outer, inner]) positions.push(x, Math.sin(a) * r, Math.cos(a) * r);
    }
    if (i === segments) continue;
    const j = i * 4;
    quad(j, j + 2, j + 6, j + 4);
    quad(j + 3, j + 1, j + 5, j + 7);
    quad(j + 1, j, j + 4, j + 5);
    quad(j + 2, j + 3, j + 7, j + 6);
  }
  quad(0, 1, 3, 2);
  const j = segments * 4;
  quad(j + 1, j, j + 2, j + 3);
  const g = new k.T.BufferGeometry();
  g.setAttribute('position', new k.T.Float32BufferAttribute(positions, 3));
  g.setIndex(faces);
  g.computeVertexNormals();
  const m = new k.T.Mesh(g, new k.T.MeshStandardMaterial({
    color, roughness: .83, side: k.T.DoubleSide,
  }));
  m.castShadow = m.receiveShadow = true;
  m.name = name;
  m.position.set(...at);
  parent.add(m);
  return m;
}

function prism(k, parent, name, xStart, length, points, voids, color) {
  const draw = (shape, outline) => {
    outline.forEach(([z, y], i) => i ? shape.lineTo(-z, y) : shape.moveTo(-z, y));
    shape.closePath();
    return shape;
  };
  const shape = draw(new k.T.Shape(), points);
  for (const hole of voids) shape.holes.push(draw(new k.T.Path(), hole));
  const g = new k.T.ExtrudeGeometry(shape, {depth: length, bevelEnabled: false});
  const m = new k.T.Mesh(g, new k.T.MeshStandardMaterial({color,roughness:.9}));
  m.castShadow = m.receiveShadow = true;
  m.name = name;
  m.position.x = xStart;
  m.rotation.y = Math.PI / 2;
  parent.add(m);
  return m;
}

// The rail datum is the top of the rail head. The three strips expose the
// head, web and foot in section without suggesting a certified rail profile.
function runningTrack(k, parent, length, z, y, kind, detail) {
  const {box} = k;
  for (const d of [-.72, .72]) {
    box(parent,[length,.064,.088],[0,y-.032,z+d],C.foil,'rail-head');
    box(parent,[length,.085,.033],[0,y-.106,z+d],C.steel,'rail-web');
    box(parent,[length,.038,.15],[0,y-.167,z+d],C.steel,'rail-foot');
  }
  const step = detail ? .65 : 1.25;
  for (let x = -length / 2 + step / 2; x < length / 2; x += step) {
    if (kind === 'ballasted') box(parent,[.22,.16,2.16],[x,y-.245,z],C.concrete,'sleeper');
    else for (const d of [-.72,.72]) box(parent,[.31,.091,.34],[x,y-.234,z+d],C.concrete,'rail-plinth');
    if (detail) for (const d of [-.72,.72]) {
      box(parent,[.22,.026,.22],[x,y-.195,z+d],C.black,'rail-pad');
      for (const side of [-1,1]) {
        const clip = box(parent,[.092,.055,.067],[x,y-.157,z+d+side*.087],C.ash,'rail-clip');
        clip.rotation.x = side*.31;
      }
    }
  }
}

function feet(k, parent, x, y, z) {
  k.box(parent,[1.22,.15,.13],[x,y,z],C.steel,'mounting-shoe');
  for (const dx of [-.47,.47]) {
    k.box(parent,[.25,.055,.24],[x+dx,y-.09,z],C.black,'isolation-pad');
    k.cylinder(parent,.036,.04,[x+dx,y+.076,z],C.foil,'y','anchor-bolt');
  }
}

function duct(k, parent, x0, x1, y, z, w, h, reveal) {
  const {box} = k;
  const centre = (x0+x1)/2, length = x1-x0;
  for (const dy of [-h/2,h/2]) {
    if (dy < 0 || !reveal) box(parent,[length,.074,w],[centre,y+dy,z],C.zinc,'duct-sheet');
  }
  for (const dz of [-w/2,w/2]) {
    if (dz < 0 || !reveal) box(parent,[length,h,.074],[centre,y,z+dz],C.foil,'duct-side');
  }
  for (const x of [x0,x1]) {
    for (const dy of [-h/2,h/2]) box(parent,[.07,.09,w+.10],[x,y+dy,z],C.steel,'duct-flange');
    for (const dz of [-w/2,w/2]) box(parent,[.07,h+.09,.07],[x,y,z+dz],C.steel,'duct-flange');
  }
}

function booth(k,parent,at,reveal) {
  const {group,box} = k;
  const g = group(parent,'controls-room',at);
  box(g,[4.35,.075,2.65],[0,.045,0],0xc8c4b7,'raised-controls-floor');
  box(g,[4.36,2.30,.13],[0,1.2,-1.28],C.pale,'rear-wall');
  box(g,[.12,2.30,2.63],[-2.10,1.2,0],C.pale,'service-wall');
  for (const x of [-1.46,-.57,.31]) {
    box(g,[.75,1.68,.47],[x,.92,-.89],C.steel,'controller-cabinet');
    box(g,[.67,1.48,.044],[x,.94,-.63],C.zinc,'cabinet-door');
    box(g,[.32,.155,.028],[x,1.32,-.60],C.black,'status-panel');
    box(g,[.052,.033,.03],[x+.09,1.31,-.582],C.green,'local-witness');
    for (let i=0;i<4;i++) box(g,[.36,.02,.018],[x,.36+i*.057,-.60],C.ash,'cabinet-louvre');
  }
  box(g,[1.34,.072,.55],[1.20,.91,.5],C.foil,'local-test-bench');
  for (const x of [.67,1.72]) box(g,[.09,.84,.40],[x,.47,.5],C.steel,'bench-leg');
  box(g,[.57,.34,.058],[1.19,1.16,.30],C.black,'local-display');
  box(g,[.45,.245,.020],[1.19,1.16,.338],C.glass,'display-face');
  // The three independent fields only light as their respective evidence appears.
  const labels=['REQUEST','POSITION','FLOW'];
  const lamps=labels.map((label,i)=>{
    const witness=box(g,[.105,.076,.022],[1.047+i*.145,1.183,.361],new k.T.MeshStandardMaterial({color:C.ash}),'display '+label);
    if(k.level>=2)k.sign(g,label,[1.047+i*.145,1.097,.366],.128,.041,C.dark);
    return witness;
  });
  k.update(t=>{
    const phase=k.level<4?1:t;
    lamps[0].material.color.setHex(C.signal);
    lamps[1].material.color.setHex(phase<.38?C.ash:k.scenario===1?C.warning:C.green);
    lamps[2].material.color.setHex(k.scenario!==1&&phase>=.835?C.air:C.ash);
  });
  if (!reveal) {
    box(g,[4.36,.13,2.65],[0,2.4,0],C.foil,'control-room-ceiling');
    box(g,[4.35,1.12,.13],[0,.59,1.29],C.pale,'control-room-front');
    for (const x of [-1.52,-.42,.72]) box(g,[.97,.93,.045],[x,1.63,1.29],C.glass,'room-glazing');
  }
  return g;
}

function fan(k, parent, reveal, detailed) {
  const {box,cylinder,group} = k;
  for (const x of [-1.03,1.03]) ring(k,parent,'bolted-fan-flange',[x,0,0],.11,.69,.87,0,tau,C.steel);
  ring(k,parent,'steel-fan-case',[0,0,0],1.98,.71,.765,reveal ? 1.67 : 0,reveal ? 4.79 : tau,C.zinc);
  for (const z of [-.54,.54]) feet(k,parent,0,-.81,z);
  const rotor = group(parent,'impeller',[.26,0,0]);
  cylinder(rotor,.17,.36,[0,0,0],C.foil,'x','hub');
  for (let n=0;n<9;n++) {
    const spoke=group(rotor,'blade-axis');
    spoke.rotation.x=n*tau/9;
    const blade=box(spoke,[.17,.47,.145],[.01,.38,0],C.foil,'pitched-impeller-blade');
    blade.rotation.y=.52;
  }
  cylinder(parent,.216,.66,[-.39,0,0],C.steel,'x','fixed-motor');
  cylinder(parent,.08,.39,[-.01,0,0],C.foil,'x','shared-motor-shaft');
  for (let n=0;n<4;n++) {
    const support=group(parent,'motor-support',[-.39,0,0]);
    support.rotation.x=Math.PI/4+n*tau/4;
    box(support,[.22,.46,.085],[0,.446,0],C.steel,'fixed-support-strut');
  }
  box(parent,[.37,.18,.30],[-.43,.81,0],C.steel,'fixed-terminal-cover');
  if (detailed) for (const x of [-1.085,1.085]) for (let n=0;n<12;n++) {
    const a=(n+.5)*tau/12;
    cylinder(parent,.025,.038,[x,.807*Math.sin(a),.807*Math.cos(a)],C.foil,'x','flange-bolt');
  }
  return rotor;
}

function damper(k, parent) {
  const {box,cylinder,group} = k;
  for (const y of [-.63,.63]) box(parent,[.32,.10,1.48],[0,y,0],C.steel,'damper-frame');
  for (const z of [-.69,.69]) box(parent,[.32,1.38,.092],[0,0,z],C.steel,'damper-frame');
  box(parent,[.44,.34,.27],[0,.35,.83],C.steel,'actuator-housing');
  const feedback=box(parent,[.07,.068,.04],[0,.43,.974],new k.T.MeshStandardMaterial({color:C.warning}),'position-witness');
  const blades=[];
  for (const y of [-.44,-.145,.145,.44]) {
    const rotor=group(parent,'damper-hinge',[0,y,0]);
    box(rotor,[.064,.28,1.29],[0,0,0],C.zinc,'louvre-blade');
    cylinder(rotor,.03,1.41,[0,0,0],C.foil,'z','louvre-spindle');
    blades.push(rotor);
  }
  return (position, proof) => {
    for (const blade of blades) blade.rotation.z=position*Math.PI*.48;
    if (feedback.material?.color) feedback.material.color.setHex(proof?C.green:C.warning);
  };
}

function ventBuild(k) {
  const {root,level,scenario,group,box,cylinder,item,person,path,sign,flow,fit,update} = k;
  const detailed=level>=2, reveal=level!==0;
  const bore=item(root,'bore','Bored running tunnels','Two running tunnels share the corridor. Only the near bore connects to the extraction branch in this example.',[0,-4.20,3.12],[-7,.46,0]);
  const branch=item(root,'branch','Tunnel branch and intake plenum','The near-bore take-off rises into a plenum. It remains separate from the footway and from the exhaust shaft.',[-6.43,-.18,-.90],[-.55,.68,.55]);
  const control=item(root,'control','Local ventilation controls','Sends equipment requests and reads returned evidence. The scenario determines how the example treats missing proof.',[-10.2,-1.18,-1.86],[0,1.7,.34]);
  const gates=item(root,'gates','Branch isolation dampers','Framed louvres open the duty or standby path. A separate position witness reports the opening in this teaching example.',[-3.27,-.18,-.90],[0,.81,1.26]);
  const duty=item(root,'duty','Duty fan and motor','The motor turns the impeller inside a fixed casing. The base, support arms, shaft and rotor remain identifiable during movement.',[-.06,-.18,.42],[0,.86,0]);
  const standby=item(root,'standby','Standby fan and motor','This parallel fan is isolated in normal service. The recovery case depicts separately confirmed standby evidence.',[-.06,-.18,-2.22],[0,.86,0]);
  const shaft=item(root,'shaft','Discharge plenum and shaft','The silencer, observation section and vertical shaft are common to both fan paths. A question mark means the example has no credited flow observation.',[7.64,-.16,-.90],[-.5,1.0,.95]);
  const outlet=item(root,'outlet','Surface outlet and headhouse','The louvred enclosure is the visible end of the shaft. Siting and noise impacts depend on the installation.',[8.17,1.38,-.93],[.15,2.21,.80]);

  const lower=group(root,'ground-and-cut-plant');
  box(lower,[29,.25,13.8],[0,-6.53,-.32],C.bed,'section-interface-base');
  box(lower,[27,.30,4.42],[-.10,-1.31,-1.12],C.pale,'plant-floor');
  box(lower,[27,2.50,.17],[-.10,-.035,-3.38],C.concrete,'plant-rear-wall');
  box(lower,[27,.34,.18],[-.10,-1.12,1.10],C.ash,'cut-front-plinth');
  for(let x=-13;x<=13;x+=2) box(lower,[.016,.012,4.21],[x,-1.152,-1.11],C.joint,'floor-joint');
  for(const x of [-12,-6,1.75,7.8,12.6]) {
    box(lower,[.35,2.50,.38],[x,-.02,-3.23],C.pale,'plant-column');
    box(lower,[.18,.067,.17],[x,.87,-3.08],C.foil,'light-fitting');
  }
  // A gallery passes the external faces of both equipment banks. The
  // intake plenum interrupts the front aisle, with access on each side.
  for(const [lo,hi] of [[-13.58,-8.59],[-6.06,13.36]]){
    const mid=(hi+lo)/2;
    box(lower,[hi-lo,.19,1.47],[mid,-1.255,1.83],C.concrete,'service aisle slab');
    box(lower,[hi-lo,.018,.051],[mid,-1.154,1.53],C.caution,'aisle edge strip');
    for(const y of [-.14,-.62])box(lower,[hi-lo,.052,.049],[mid,y,2.51],C.steel,'service handrail');
    for(let x=lo+.12;x<hi;x+=1.66)box(lower,[.051,1.03,.051],[x,-.65,2.51],C.steel,'gallery guard');
    for(const x of [lo+.08,hi-.08])box(lower,[.051,1.03,.051],[x,-.65,2.51],C.steel,'gallery end post');
  }
  // Supply and feedback have independent physical routes. The cable
  // support stays above the plenums and follows the rear wall.
  box(lower,[14.4,.051,.22],[-4.9,.843,-2.99],C.steel,'instrument tray');
  for(const [x,z] of [[-3.27,.42],[-3.27,-2.22],[-.49,.42],[-.49,-2.22]]){
    const isMotor=x> -1;
    const xDrop=z>0?x:x-.113;
    path(lower,[[-10.76,.32,-2.7],[-10.76,.89,-2.7],[-10.76,.89,-2.98],[xDrop,.89,-2.98],[xDrop,.89,isMotor?z:z+.83],[xDrop,isMotor?.69:.28,isMotor?z:z+.83]],isMotor?C.utility:C.signal,.024,isMotor?'motor conduit':'control conduit');
  }
  for(const x of [-10.55,-6.4,-3.27,-.49,1.69])box(lower,[.065,.18,.36],[x,.78,-3.14],C.foil,'tray bracket');
  if (!reveal) {
    box(lower,[21.4,.30,3.72],[-3.30,1.23,-2.20],C.concrete,'roof-slab');
    box(lower,[4.71,.30,3.72],[11.645,1.23,-2.20],C.concrete,'roof-slab');
    box(lower,[1.89,.30,1.94],[8.345,1.23,-3.09],C.concrete,'roof-edge-around-shaft');
    box(lower,[28,.18,2.13],[0,1.42,-4.4],0x828983,'service-road');
    for(let x=-13;x<14;x+=2.3) box(lower,[.97,.017,.038],[x,1.52,-4.30],C.pale,'road-marking');
    for(const x of [-12.3,-9.9,11.2,13.1]) {
      box(lower,[1.56,.09,.81],[x,1.42,-5.73],C.ground,'landscape-kerb');
      cylinder(lower,.053,1.52,[x,2.24,-5.73],C.ash,'y','tree-trunk');
      k.sphere(lower,.46,[x,3.10,-5.73],C.green,'tree-crown');
    }
    for(const x of [-8.5,-7.8,1.4,2.12,2.84]) cylinder(lower,.042,.84,[x,1.80,-.03],C.caution,'y','surface-bollard');
    person(root,[-9.4,1.51,-2.79],C.steel);
  } else {
    for(const x of [-12.7,-.8,11.14]) {
      cylinder(lower,.035,.97,[x,-.68,1.04],C.caution,'y','guard-rail-post');
    }
    person(root,[-9.38,-1.16,1.96],C.glass);
  }

  for(const z of [0,-6.86]) {
    const outer=2.095,inner=1.90;
    for(let x=-12.88;x<=12.89;x+=1.84) {
      const cutFace=x<=-11.0 || x>=11.0;
      const isTakeoff=z===0&&Math.abs(x+7.36)<.98;
      const start=cutFace&&!isTakeoff?0:1.66;
      const end=cutFace&&!isTakeoff?tau:isTakeoff?3.14:4.78;
      const n=Math.round((x+12.88)/1.84);
      for(let j=0;j<3;j++) {
        const a=start+j*(end-start)/3+.014, b=start+(j+1)*(end-start)/3-.014;
        ring(k,bore,'precast-bore-segment',[x,0,z],1.805,inner,outer,a,b,(n+j)%3===1?C.concrete:C.pale);
      }
    }
    box(bore,[27.56,.23,2.31],[0,-1.54,z],C.concrete,'track-support-invert');
    runningTrack(k,bore,27.6,z,-1.19,'slab',detailed);
    box(bore,[27.55,.14,.48],[0,-.80,z+.975],C.pale,'tunnel-side-walkway');
    box(bore,[27.55,.02,.05],[0,-.72,z+.83],C.caution,'walkway-edge');
    path(bore,[[-13.8,-.42,z-1.50],[13.8,-.42,z-1.50]],C.utility,.035,'tunnel-cable-tray');
  }

  const intake=group(branch,'bore-riser',[-.93,0,4.02]);
  for(const x of [-.94,.94]) box(intake,[.13,2.28,1.34],[x,-1.14,0],C.zinc,'vertical-duct-wall');
  box(intake,[1.88,1.49,.14],[0,-1.535,-.69],C.zinc,'vertical-duct-back');
  if(!reveal) box(intake,[1.89,2.28,.14],[0,-1.14,.68],C.foil,'vertical-duct-face');
  // Preserve the open throat of the take-off. The former slab ran
  // straight across this opening at the base of the collecting chamber.
  box(branch,[2.08,.11,5.21],[-.89,-.79,.705],C.foil,'intake-plenum-base');
  box(branch,[2.08,.11,.17],[-.89,-.79,4.79],C.foil,'intake-plenum-lip');
  box(branch,[2.12,1.45,.08],[-.89,-.15,-1.95],C.steel,'plenum-tunnel-side');
  box(branch,[.10,1.49,6.81],[-1.88,-.05,1.47],C.zinc,'intake-plenum-back');
  if(!reveal){
    box(branch,[.10,1.49,2.76],[.05,-.05,3.47],C.zinc,'intake-plenum-return');
    box(branch,[2.08,.09,6.78],[-.89,.69,1.47],C.zinc,'intake-plenum-cover');
  }
  box(branch,[1.32,.087,4.0],[.62,-.70,.0],C.zinc,'dividing-plenum-floor');
  box(branch,[1.32,.087,4.0],[.62,.69,.0],C.zinc,'dividing-plenum-top');
  booth(k,control,[0,0,0],reveal);

  const activeTracks=[{z:.42,rotor:fan(k,duty,level>=2,detailed)},{z:-2.22,rotor:fan(k,standby,level>=3,detailed)}];
  activeTracks.forEach(({z}) => {
    duct(k,root,-5.0,-3.45,-.18,z,1.38,1.22,level>1);
    duct(k,root,-3.08,-1.16,-.18,z,1.38,1.22,level>1);
    duct(k,root,1.0,4.06,-.18,z,1.38,1.22,level>1);
    box(root,[.075,.89,.076],[2.4,-.73,z-.59],C.steel,'duct-stand');
    box(root,[.075,.89,.076],[2.4,-.73,z+.59],C.steel,'duct-stand');
  });
  const setDampers=activeTracks.map(({z})=>damper(k,group(gates,'branch-louvres',[0,0,z+.90])));

  const silencer=group(shaft,'splitter-attenuator',[-2.74,0,0]);
  duct(k,silencer,-1.05,1.13,0,0,3.90,1.45,reveal);
  for(const z of [-1.01,-.31,.31,1.01]) {
    box(silencer,[1.90,1.23,.14],[.1,0,z],C.ash,'attenuator-splitter');
    for(const x of [-.89,1.11]) cylinder(silencer,.069,1.23,[x,0,z],C.zinc,'y','splitter-rounded-end');
  }
  box(shaft,[3.08,.095,3.95],[-.09,-.69,0],C.foil,'discharge-base');
  box(shaft,[.11,2.15,2.65],[1.45,.44,0],C.concrete,'exhaust-shaft-wall');
  box(shaft,[.11,.78,2.65],[.10,1.125,0],C.concrete,'exhaust-shaft-intake-lintel');
  box(shaft,[1.64,1.38,.09],[-.73,.04,-1.93],C.zinc,'collector rear wall');
  if(!reveal){
    box(shaft,[1.64,.086,3.95],[-.73,.78,0],C.zinc,'collector ceiling');
    box(shaft,[1.64,1.38,.09],[-.73,.04,1.93],C.zinc,'collector front wall');
  }
  // The local witness is deliberately downstream of both branches.
  // Its indication is an authored observation, not a fan-speed estimate.
  const station=group(shaft,'discharge observation section',[-.68,0,0]);
  box(station,[.085,.085,3.83],[0,.74,0],C.steel,'observation bridge');
  for(const z of [-1.25,0,1.25]){
    cylinder(station,.018,.61,[0,.43,z],C.steel,'y','probe stem');
    cylinder(station,.045,.148,[0,.126,z],C.foil,'x','probe head');
  }
  const observed=group(station,'independent outlet observation',[0,.952,1.30]);
  const unknown=group(station,'outlet flow unconfirmed',[0,.952,1.30]);
  if(level>=2){
    sign(observed,'OUTWARD  →',[0,0,0],1.77,.35,C.air);
    sign(unknown,'FLOW  ?',[0,0,0],1.77,.35,C.dark);
  }
  update(t=>{
    observed.visible=scenario!==1&&(level<4||t>=.835);
    unknown.visible=!observed.visible;
  });
  box(shaft,[1.37,1.93,.14],[.76,.34,-1.24],C.concrete,'exhaust-shaft-back');
  if (!reveal) box(shaft,[1.37,1.93,.14],[.76,.34,1.24],C.concrete,'exhaust-shaft-front');
  for(const x of [-1.35,1.54]) box(outlet,[.96,.22,3.74],[x,.16,0],C.pale,'headhouse-plinth-side');
  for(const z of [-1.58,1.58]) box(outlet,[1.96,.22,.58],[.10,.16,z],C.pale,'headhouse-plinth-end');
  box(outlet,[3.88,.12,3.62],[0,2.40,0],C.foil,'headhouse-capping');
  for(const x of [-1.85,1.85]) box(outlet,[.17,2.18,3.62],[x,1.29,0],C.concrete,'louvre-wall');
  box(outlet,[3.85,2.18,.18],[0,1.29,-1.72],C.concrete,'frame-rear');
  for(const x of [-1.58,-.08,1.38]) box(outlet,[.105,2.12,.13],[x,1.25,1.73],C.steel,'louvre-mullion');
  for(let i=0;i<12;i++) {
    const blade=box(outlet,[2.9,.054,.23],[-.10,.26+i*.16,1.73],C.ash,'surface-louvre');
    blade.rotation.x=.35;
  }
  if(level===0) sign(outlet,'VENTILATION SHAFT',[0,2.21,1.83],2.64,.29);
  if(level===2||level===3) sign(silencer,'SPLITTER ATTENUATOR',[.06,.82,1.6],2.45,.26);
  if(level===3) fit([-.4,-.39,.72],8.3,[1.0,.72,1.7]);
  if(level===2) fit([.02,-.56,-.12],18.8,[1.0,.79,1.42]);
  if(level===1) fit([.04,-2.17,-.14],32.5,[1.0,.82,1.62]);

  const active=scenario===2?1:0, branchZ=activeTracks[active].z;
  update(t=>{
    const p=level<4?1:t;
    const moved=scenario===1?.23:ramp(p,.13,.38);
    const credited=scenario!==1&&p>=.38;
    for(const [i,{rotor}] of activeTracks.entries()){
      setDampers[i](i===active?moved:0,i===active&&credited);
      rotor.rotation.x=i===active&&credited?ramp(p,.39,1)*5*tau:0;
    }
  });

  if(level>=4) {
    const command=group(root,'request-and-return');
    const witness=group(root,'proved-equipment');
    flow(command,'control','gates',[[-9.3,1.32,-2.68],[-3.3,1.32,-2.68],[-3.3,.57,branchZ]],scenario===1?C.warning:C.signal,[0,.24],'Equipment request');
    if(scenario===1) {
      path(command,[[-3.4,.63,branchZ],[-2.92,.63,branchZ]],C.warning,.065,'position-not-proved');
      return;
    }
    flow(witness,'gates','control',[[-3.28,.66,branchZ],[-3.6,1.49,-2.61],[-9.3,1.49,-2.61]],C.signal,[.33,.45],'Position feedback');
    const routes=group(root,'credited-air-path');
    flow(routes,'bore','branch',[[-12.0,-3.70,3.12],[-7.36,-3.70,3.12],[-7.36,-.18,3.12],[-7.36,-.18,-.9]],C.air,[.41,.56],'Air reaches the intake plenum');
    flow(routes,'branch','gates',[[-7.36,-.18,-.90],[-5.28,-.18,-.9],[-4.96,-.18,branchZ],[-3.27,-.18,branchZ]],C.air,[.55,.65],'Selected branch');
    flow(routes,'gates',active===0?'duty':'standby',[[-3.26,-.18,branchZ],[-2.93,-.18,branchZ],[-1.35,.19,branchZ],[-.08,.19,branchZ]],C.air,[.65,.76],'Air through open louvres');
    flow(routes,active===0?'duty':'standby','shaft',[[-.08,.19,branchZ],[1.04,.19,branchZ],[2.0,-.18,branchZ],[4.06,-.18,branchZ],[6.04,-.18,branchZ],[7.61,-.18,-.9],[8.41,-.18,-.9]],C.air,[.76,.91],'Discharge through attenuator');
    flow(routes,'shaft','outlet',[[8.41,-.18,-.9],[8.41,2.68,-.9],[8.41,2.68,.79],[8.41,2.68,1.76]],C.air,[.9,1],'Exhaust leaves the surface louvres');
    update(t=>{witness.visible=t>=.33;routes.visible=t>=.41;});
  }
}

const ventilation={
  id:'ventilation',
  title:'Tunnel ventilation facility',
  subtitle:'Follow one bore to a roof-level outlet, then see what changes when a damper position is unproved.',
  contexts:['tunnel-ventilation','ventilation-unit','jm-axial-fan','ek-eu-damper'],
  sources:[
    {label:'Crossrail Learning Legacy · Ventilation and fixed-installation noise',url:'https://learninglegacy.crossrail.co.uk/documents/the-management-processes-adopted-to-deliver-the-assurances-given-for-noise-from-fixed-installations/',scope:'The interfaces between shafts, fans, attenuators, dampers, civil structures and louvres. This paired fan layout and sequence are illustrative.'},
    {label:'Woods Air Movement · JM tube axial fans',url:'https://www.woodsairmovement.com/media/studoker/usa-jm-tube-axial-fan-range-en-us-v2_3-18may2022.pdf#page=4',scope:'A fixed casing, hub, blade, motor and support arrangement. This model carries no OEM dimensions, fan curve or duty rating.'},
  ],
  levels:[
    {title:'At the surface',text:'Find the louvred headhouse above the running tunnels. The compound and buried air network use illustrative geometry.',focus:'outlet'},
    {title:'Cut through the shaft',text:'The tunnel take-off, plant floor and discharge shaft occupy different elevations. Reading the section shows where the duct bends and where people access the equipment.',focus:'branch'},
    {title:'Two fan paths',text:'Trace the two independent louvre banks and fans to their common downstream attenuator. The local cabinets carry requests and receive indications.',focus:'gates'},
    {title:'Inside a fixed casing',text:'Inspect the centred motor and shaft, the pitched impeller blades and the fixed support arms. The neighbouring frames expose the louvre hinges and actuator cover.',focus:'duty',see:'#explore/station/jm-axial-fan/jm-axial-fan/long-case',seeLabel:'Inspect the Woods JM reference'},
    {title:'Follow the extraction path',text:'Step from a request to the return indication, then follow the air across the open branch and out through the shaft.',focus:'shaft'},
    {title:'Decide what is evidenced',text:'Compare a normal path, an unproved duty damper and an example of separate standby evidence. The study describes model states only.',focus:'control',see:'#explore/station/tunnel-ventilation/tunnel-fan/normal',seeLabel:'Open the ventilation system study'},
  ],
  scenarios:[
    {title:'Normal service',text:'The example requests the duty path, receives open-position feedback and illustrates downstream extraction.',evidence:'Compare the open duty blades, returned position and rotating impeller. Available airflow needs independent evidence.'},
    {title:'Duty position unproved',text:'The duty louvres stop short in this example. The ventilation controller withholds the illustrated fan path.',evidence:'A request exists, but the open-position witness is unresolved. No exhaust path is credited.',steps:[
      {title:'Request the duty path',text:'Follow the amber request from the local cabinet to the duty louvres.',focus:'control',result:'A request identifies an intended path.'},
      {title:'Find the stopped louvres',text:'Inspect the partly turned blades and the amber position witness.',focus:'gates',result:'The example has no returned open-position evidence.'},
      {title:'Look for fan rotation',text:'The duty impeller remains stopped in this illustrated logic.',focus:'duty',result:'This controller withholds its fan request while the path is unresolved.'},
      {title:'Inspect the exhaust route',text:'The shaft and splitter bank remain present. No extraction cue reaches them.',focus:'shaft',result:'Physical continuity alone supplies no evidence of extraction.'},
      {title:'Keep the condition visible',text:'Return to the cabinet and the unresolved position witness.',focus:'control',result:'This case establishes neither successful extraction nor a measurement of residual natural airflow.'},
    ]},
    {title:'Standby path evidenced',text:'The example compares an independently evidenced standby path. The duty leg stays isolated.',evidence:'The standby position and fan state belong to a different branch. Feasibility depends on the actual plant and operating rules.',steps:[
      {title:'Identify the standby request',text:'Follow the request to the second louvre bank. The duty leg remains closed.',focus:'control',result:'The standby branch has its own equipment request.'},
      {title:'Watch the standby louvres',text:'The standby blades move within their own case. Follow their distinct return witness.',focus:'gates',result:'Feedback must refer to the selected branch.'},
      {title:'Follow the standby impeller',text:'The standby fan turns once the model has the standby position evidence. The duty fan stays stopped.',focus:'standby',result:'The model supports a qualified standby path. Commissioned capacity still requires evidence.'},
      {title:'Find the common discharge',text:'The air cue passes from the standby leg into the same downstream attenuator and shaft.',focus:'shaft',result:'Upstream redundancy can share downstream equipment.'},
      {title:'Follow the credited outlet',text:'The standby cue reaches the same surface louvres.',focus:'outlet',result:'The illustrated path is available under these assumed conditions. The actual operating decision requires site evidence.'},
    ]},
  ],
  steps:[
    {title:'Request the branch',text:'The local cabinet receives a request and sends it towards the selected damper.',focus:'control',result:'A request identifies a desired path.'},
    {title:'Find position feedback',text:'Observe the louvres move and inspect the separate position witness.',focus:'gates',result:'Position feedback is evidence about the damper position. It does not measure delivered airflow.'},
    {title:'Follow the fan',text:'Compare the turning impeller with the still housing and support arms.',focus:'duty',result:'A running impeller can support the selected path. Flow depends on duct resistance and conditions.'},
    {title:'Pass the attenuator',text:'The illustrative path enters the discharge plenum, passes the splitter bank and turns up into the shaft.',focus:'shaft',result:'Compare the request, damper return and outlet observation. Only the outlet observation describes the direction at the local section.'},
    {title:'Reach the surface',text:'Follow the flow cue to the exterior louvres.',focus:'outlet',result:'The direction indication uses a separate illustrative observation. Smoke behaviour, capacity and noise need project-specific evidence.'},
  ],
  build:ventBuild,
};

function railVehicle(k,parent,position,full) {
  const {box,cylinder,group}=k;
  const car=group(parent,'illustrative-train',position);
  box(car,[4.76,.22,1.91],[0,.66,0],C.dark,'vehicle-underframe');
  box(car,[4.56,1.15,1.90],[0,1.27,0],0xc3cbc9,'vehicle-shell');
  box(car,[4.35,.19,1.78],[.03,1.93,0],C.ash,'roof-panel');
  const nose=box(car,[.35,1.11,1.84],[2.34,1.27,0],C.glass,'cab-front');
  nose.rotation.z=-.080;
  for(const side of [-1,1]){
    box(car,[4.56,.136,.04],[0,.895,side*.962],C.utility,'vehicle-waist-line');
    for(const i of [-1.57,-.82,-.06,.70,1.47]) box(car,[.51,.42,.025],[i,1.50,side*.957],C.glass,'saloon-window');
    box(car,[.51,.41,.037],[2.52,1.48,side*.49],C.black,'cab-window').rotation.y=Math.PI/2;
  }
  box(car,[.56,.17,.45],[.26,1.98,0],C.steel,'roof-equipment-envelope');
  const axles=[];
  for(const x of [-1.7,-1.05,1.03,1.68]){
    const axle=group(car,'wheelset',[x,.34,0]);
    axles.push(axle);
    cylinder(axle,.063,1.58,[0,0,0],C.steel,'z','fixed-wheel-spacing-axle');
    for(const z of [-.72,.72]){
      cylinder(axle,.34,.113,[0,0,z],C.ash,'z','rolling-wheel');
      cylinder(axle,.295,.047,[0,0,z+(z<0?.062:-.062)],C.foil,'z','stylised-wheel-face');
      if(full) box(axle,[.018,.17,.02],[0,.12,z+(z<0?-.061:.061)],C.pale,'wheel-index-mark');
    }
  }
  box(car,[.48,.047,.18],[.73,.238,1.20],C.black,'collector-shoe');
  box(car,[.14,.35,.095],[.73,.39,1.09],C.foil,'shoe-support');
  return {car,axles};
}

function waterAndServices(k,drainage,collector,communications,condition,extent,datum,z,detail){
  const {box,cylinder,path}=k;
  const side=z+1.47;
  box(drainage,[extent,.05,.33],[0,datum-.24,side],C.ash,'channel-invert');
  for(const dz of [-.155,.155]) box(drainage,[extent,.15,.052],[0,datum-.18,side+dz],C.concrete,'channel-edge');
  const collectorX=6.4;
  box(collector,[.75,.09,.59],[collectorX,datum-.30,side],C.black,'collector-chamber-base');
  for(const dz of [-.30,.30]) box(collector,[.78,.27,.055],[collectorX,datum-.19,side+dz],C.ash,'chamber-side');
  for(let i=0;i<5;i++) box(collector,[.046,.027,.57],[collectorX-.33+i*.17,datum-.043,side],C.foil,'channel-grate-bar');
  const cableZ=z-(k.variant==='tunnel'?1.885:1.54);
  const trayY=datum+(k.variant==='tunnel'?.78:.31);
  box(communications,[extent,.067,.19],[0,trayY,cableZ],C.steel,'cable-tray');
  for(const off of [-.052,0,.052]) path(communications,[[-extent/2,trayY+.042,cableZ+off],[extent/2,trayY+.042,cableZ+off]],off===0?C.signal:C.utility,.018,'separate-cable');
  const step=detail?1.2:2.4;
  for(let x=-extent/2+step/2;x<extent/2;x+=step) {
    if(k.variant==='tunnel'){
      box(communications,[.102,.091,.54],[x,trayY-.077,cableZ-.158],C.ash,'lining mounted tray bracket');
    } else {
      const foot=datum-(k.variant==='surface'?.576:.29);
      box(communications,[.096,trayY-foot,.163],[x,(trayY+foot)/2,cableZ],C.ash,'tray-support');
      box(communications,[.22,.04,.20],[x,foot+.02,cableZ],C.steel,'tray base plate');
    }
  }
  // The signal reports an illustrative level at the collector, independently
  // of the pictured amber inspection state and authority to move a train.
  const cabinetY=datum+(k.variant==='tunnel'?1.32:.92);
  box(condition,[.51,.80,.38],[7.25,cabinetY,cableZ],C.steel,'condition-indicator-cabinet');
  box(condition,[.12,cabinetY-trayY,.13],[7.25,(trayY+cabinetY)/2,cableZ],C.ash,'cabinet support stem');
  box(condition,[.49,.72,.045],[7.25,cabinetY+.04,cableZ+.209],C.foil,'cabinet-face');
  cylinder(condition,.028,.029,[7.37,cabinetY+.15,cableZ+.247],C.black,'z','cabinet-catch');
  const lamp=box(condition,[.15,.11,.045],[7.22,cabinetY+.27,cableZ+.242],new k.T.MeshStandardMaterial({color:C.green}),'condition-witness');
  box(condition,[.10,.61,.11],[collectorX,datum+.085,side+.21],C.steel,'level-witness-probe');
  const pool=box(drainage,[2.65,.035,.26],[5.20,datum-.19,side],C.water,'illustrative-collected-water');
  path(communications,[[collectorX,datum+.07,side+.19],[collectorX,datum-.30,side+.19],[collectorX,datum-.30,cableZ],[collectorX,trayY,cableZ],[7.24,trayY,cableZ],[7.24,cabinetY,cableZ]],C.utility,.025,'probe-cable-crossing');
  return {lamp,pool,side,cableZ,collectorX,cabinetY,trayY};
}

const CIVIL = {
  surface:{code:'surface',datum:0.0,lane:2.16,placeY:-.68},
  elevated:{code:'elevated',datum:4.52,lane:2.16,placeY:-.16},
  tunnel:{code:'tunnel',datum:-3.25,lane:3.25,placeY:1.16},
};

function guidewayBuild(k) {
  const {root,group,item,box,cylinder,sphere,path,sign,person,fit,update,flow,level,scenario}=k;
  const {code,datum,lane,placeY}=CIVIL[k.variant]||CIVIL.elevated;
  const bored=code==='tunnel', elevated=code==='elevated', detail=level>=2;
  const track=item(root,'track','Rails, seats and wheel contact','Each rail head carries a wheel contact. Rail seats support both rails and maintain alignment within the track system.',[0,0,0],[-4,datum+.13,lane+.7]);
  const structure=item(root,'structure',bored?'Segmental tunnel and invert':elevated?'Segmental concrete span':'Ballast and formation','Inspect how the selected arrangement takes vertical support and spreads loads into the supporting structure or ground.',[0,0,0],[-1,bored?datum+2.19:datum-.54,lane+.48]);
  const foundation=item(root,'ground',bored?'Surrounding ground':elevated?'Pier and foundation':'Formation and subgrade','The geometry illustrates the relationship between structure and the ground. Locate the bearing plates at each elevated pier, the granular shoulder at grade or the curved infill below the tunnel slab. These illustrative interfaces require project-specific assessment.',[0,0,0],[elevated?8.52:-.6,placeY+.12,1.31]);
  const passage=item(root,'walkway','Walkway and access boundary','A footway is arranged beside the track system. Clearance, access and egress depend on the installed railway and rules.',[0,0,0],[1.25,datum+.33,bored?lane-1.49:0]);
  const drainage=item(root,'drainage','Drainage channel','The shallow channel takes water towards a collector. Capacity and grade are omitted.',[0,0,0],[3.28,datum+.04,lane+1.47]);
  const collector=item(root,'collector','Covered drainage collector','The chamber collects runoff. Compare a viaduct downpipe, a surface channel and an invert collection point. The final outfall lies outside this section.',[0,0,0],[6.4,datum+.06,lane+1.47]);
  const power=item(root,'power','DC collection and return','The extra conductor rail supplies the vehicle’s shoe. Current returns through the running-rail circuit in this teaching configuration.',[0,0,0],[-.9,datum+.27,lane+1.20]);
  const communications=item(root,'communications','Cable route and support','A separate supported route carries the illustrated observation path to a cabinet.',[0,0,0],[2.07,datum+.48,lane-1.63]);
  const condition=item(root,'condition','Local condition witness','The illustrated condition report has a separate meaning from a train’s movement authority.',[0,0,0],[7.25,datum+1.0,lane-1.63]);

  const extent=27.8;
  const sectionBase=elevated?-1.57:bored?datum-2.24:-.995;
  box(foundation,[30,.29,14.0],[0,sectionBase,0],C.bed,'ground-section-base');
  if(bored){
    const centre=datum+.94;
    box(foundation,[28.0,.48,12.55],[0,datum-1.98,0],0xa2937e,'ground-under-invert');
    box(foundation,[28.0,2.25,.42],[0,datum-1.04,-6.05],0xa69985,'undisturbed-far-ground');
    const leftAndRight=level===0 ? [-10.57,10.55] : [-12.85,12.85];
    for(const x of leftAndRight) {
      const ext=level===0?6.9:2.12;
      box(foundation,[ext,.35,13.52],[x,placeY-.10,0],C.ground,'surface-terrace');
      box(foundation,[ext,1.13,.62],[x,.35,-5.77],0xa69985,'far-overburden-stratum');
    }
    for(const z of [-lane,lane]){
      for(let i=0;i<13;i++){
        const x=(i-6)*2.14;
        const closed=(i===0||i===12)||level===0&&i<3;
        for(let j=0;j<3;j++){
          const start=closed?0:1.63,end=closed?tau:4.89;
          const a=start+j*(end-start)/3+.008;
          const b=start+(j+1)*(end-start)/3-.008;
          ring(k,structure,'jointed-tunnel-ring',[x,centre,z],2.102,2.33,2.55,a,b,
            (i+j)%3===1?C.concrete:C.pale);
        }
        if(level===3&&Math.abs(x)<=3.0){
          for(const a of [2.0,2.30,3.12,3.88,4.33]){
            const y=centre+2.329*Math.sin(a),zz=z+2.329*Math.cos(a);
            cylinder(structure,.060,.043,[x+.81,y,zz],C.joint,'x','illustrative-recess-point');
          }
        }
      }
      // Close the void under the slab with a shaped invert, leaving the
      // running zone above it visible and the raised service walk separate.
      const soffit=[];
      for(let j=0;j<=16;j++){
        const off=(j-8)*.208;
        soffit.push([z+off,centre-Math.sqrt(2.33**2-off**2)]);
      }
      prism(k,structure,'invert infill',-extent/2,extent,[[z-1.664,datum-.544],...soffit,[z+1.664,datum-.544]],[],C.pale);
      box(structure,[extent,.26,2.69],[0,datum-.414,z],C.concrete,'track-bearing-invert');
      box(structure,[extent,.25,.435],[0,datum-.415,z+1.51],C.concrete,'drainage ledge');
      for(let x=-13.25;x<13.5;x+=1.64){
        box(passage,[.095,.59,.40],[x,datum-.25,z-1.42],C.zinc,'footway pedestal');
        if(detail){
          box(passage,[.29,.12,.12],[x,datum+1.06,z-2.18],C.steel,'wall handrail bracket');
          box(passage,[.12,.12,.42],[x,datum+1.06,z-2.10],C.steel,'handrail offset');
        }
      }
      if(detail){
        path(passage,[[-13.87,datum+1.06,z-1.92],[13.87,datum+1.06,z-1.92]],C.caution,.036,'wall handrail');
        for(let x=-12.78;x<13;x+=4.28){
          box(passage,[.94,.11,.15],[x,datum+1.93,z-2.04],C.steel,'wall light housing');
          box(passage,[.85,.056,.031],[x,datum+1.91,z-1.96],0xffefd0,'walkway diffuser');
        }
      }
      box(passage,[extent,.19,.58],[0,datum+.13,z-1.43],C.pale,'side-footway');
      box(passage,[extent,.021,.046],[0,datum+.233,z-1.15],C.caution,'marked-walkway-edge');
    }
    if(level===0){
      for(const x of [-12.9,11.4]) {
        box(structure,[1.03,1.06,1.0],[x,placeY+.59,-.34],C.pale,'surface-access-head');
        box(structure,[1.22,.077,1.17],[x,placeY+1.17,-.34],C.foil,'access-capping');
      }
      person(root,[9.18,placeY+.09,1.87],C.steel);
    } else{
      person(root,[.34,datum+.23,lane-1.44],C.glass);
    }
  } else if(elevated){
    box(foundation,[30,.27,14.0],[0,placeY-.1,0],C.ground,'viaduct-site-ground');
    const section=[
      [-4.08,datum-.29],[4.08,datum-.29],[4.08,datum-.52],[2.02,datum-.88],
      [1.63,datum-1.73],[-1.63,datum-1.73],[-2.02,datum-.88],[-4.08,datum-.52],
    ];
    const cell=[
      [-1.57,datum-.57],[1.57,datum-.57],[1.33,datum-1.50],[-1.33,datum-1.50],
    ];
    for(let i=0;i<14;i++){
      const from=-14+i*2;
      prism(k,structure,'walled-precast-span-segment',from,1.982,section,[cell],i%3===2?C.concrete:C.pale);
    }
    for(const x of [-8.55,8.55]){
      const top=datum-1.73;
      box(structure,[1.57,.25,3.41],[x,top-.19,0],C.concrete,'pier-head');
      // The bearing stack bridges the soffit-to-head gap. Separate
      // plates distinguish the two interfaces of the resilient layer.
      for(const z of [-1.04,1.04]){
        box(structure,[1.36,.016,.87],[x,top-.008,z],C.foil,'bearing top plate');
        box(structure,[1.16,.033,.73],[x,top-.0325,z],C.black,'illustrative-bearing-zone');
        box(structure,[1.36,.016,.87],[x,top-.057,z],C.zinc,'bearing sole plate');
        if(detail)for(const dx of [-.608,.608])for(const dz of [-.33,.33]){
          cylinder(structure,.027,.048,[x+dx,top-.04,z+dz],C.steel,'y','bearing anchor');
        }
      }
      if(detail){
        const seat=group(structure,'section at pier',[x,datum,0]);
        for(const z of [-1.86,1.86])box(seat,[.36,.25,.08],[0,-1.05,z],C.zinc,'deck inspection datum');
      }
      const columnHeight=top-.315;
      cylinder(structure,.57,columnHeight,[x,columnHeight/2,0],C.pale,'y','continuous-pier');
      box(foundation,[2.72,.32,2.66],[x,-.16,0],C.concrete,'ground-coupling-head');
      if(level>=1){
        for(const z of [-.79,.79]) for(const dx of [-.79,.79]) cylinder(foundation,.182,1.26,[x+dx,-.83,z],C.concrete,'y','illustrative-piles');
      }
    }
    box(passage,[extent,.17,.8],[0,datum-.09,0],C.pale,'central-footway');
    for(let x=-13.45;x<13.8;x+=1.86)box(passage,[.24,.115,.75],[x,datum-.2325,0],C.concrete,'deck walkway bearing');
    // A visible runoff connection ends at a labelled section boundary.
    const end=group(collector,'viaduct collector outlet',[6.4,datum, lane+1.47]);
    path(end,[[0,-.28,0],[0,-1.22,0],[2.16,-1.39,0],[2.16,-1.39,-1.12],[2.16,-2.33,-1.12],[2.16,-2.33,-2.9],[2.16,-4.57,-2.9]],C.water,.084,'collector downpipe');
    for(const h of [-2.56,-3.39,-4.11])box(end,[.23,.067,.30],[2.16,h,-2.982],C.steel,'downpipe saddle');
    for(const z of [-.39,.39]) box(passage,[extent,.017,.036],[0,datum,z],C.caution,'footway-edge');
    for(const z of [-4.03,4.03]){
      box(structure,[extent,.38,.11],[0,datum-.11,z],C.concrete,'outer-parapet');
      for(let x=-13.5;x<=13.5;x+=2.25) cylinder(passage,.024,.59,[x,datum+.32,z],C.steel,'y','parapet-post');
      box(passage,[extent,.05,.052],[0,datum+.59,z],C.steel,'parapet-handrail');
    }
    if(level<=1){
      box(foundation,[27.9,.04,2.39],[0,-.052,4.96],0x7f857e,'street-below');
      for(let x=-13;x<14;x+=2.75) box(foundation,[.83,.013,.042],[x,-.025,4.94],C.pale,'street-marking');
      person(root,[7.4,-.015,3.63],C.glass);
    } else{
      person(root,[-.35,datum+.002,0],C.glass);
    }
  } else {
    box(foundation,[28.1,.28,10.12],[0,-.80,0],0xa59f87,'subgrade');
    box(foundation,[28.06,.086,9.0],[0,-.619,0],C.ground,'formation-mat');
    for(const z of [-lane,lane]){
      prism(k,structure,'formed-ballast-shoulder',-14,28,
        [[z-1.69,-.59],[z+1.69,-.59],[z+1.16,-.245],[z-1.16,-.245]],[],C.ballast);
      if(detail){
        for(let i=0;i<49;i++){
          const x=(i-24)*.52,side=i%2?1:-1;
          const stone=box(structure,[.13,.045,.125],[x,-.26,z+side*(1.0+(i%4)*.045)],i%3===0?C.ash:C.concrete,'ballast-witness-stone');
          stone.rotation.y=.13+(i%5)*.64;
        }
      }
    }
    box(passage,[extent,.093,.72],[0,-.279,0],C.pale,'at-grade-walkway');
    box(passage,[extent,.247,.69],[0,-.45,0],C.concrete,'walkway foundation strip');
    for (const side of [-1,1]) {
      const edge=side*4.09;
      box(foundation,[extent,.045,.50],[0,-.547,edge],C.ash,'formation drain bed');
      for(const off of [-.24,.24])box(foundation,[extent,.154,.052],[0,-.46,edge+off],C.concrete,'formation drain curb');
      if(detail)for(let x=-13.54;x<14;x+=1.85)box(foundation,[.082,.041,.42],[x,-.392,edge],C.zinc,'service drain crosspiece');
    }
    box(collector,[.82,.265,.62],[6.4,-.44,lane+1.47],C.concrete,'collector founding pad');
    path(collector,[[6.4,-.17,lane+1.47],[6.4,-.17,4.07],[6.4,-.38,4.07]],C.water,.063,'surface collector discharge');
    box(passage,[extent,.016,.04],[0,-.225,.36],C.caution,'walkway-boundary');
    for(const z of [-4.45,4.45]){
      for(let x=-13.6;x<=13.6;x+=2.26) cylinder(passage,.03,1.26,[x,.038,z],C.steel,'y','corridor-post');
      for(const y of [.16,.48]) box(passage,[extent,.033,.035],[0,y,z],C.steel,'corridor-fence');
    }
    person(root,[-.35,-.229,0],C.glass);
  }
  if(level===0&&!bored){
    for(const x of [-12.1,-9.86,-6.7,9.67,12.52]) {
      cylinder(root,.052,1.68,[x,placeY+.88,-5.24],C.ash,'y','landscape-trunk');
      sphere(root,.50,[x,placeY+1.82,-5.24],C.green,'tree-crown');
    }
  }

  for(const z of [-lane,lane]) runningTrack(k,track,extent,z,datum,code==='surface'?'ballasted':'slab',detail);
  const conductorZ=lane+1.20;
  box(power,[extent,.103,.111],[0,datum+.135,conductorZ],C.zinc,'separate-conductor-rail');
  box(power,[extent,.035,.154],[0,datum+.197,conductorZ],C.ash,'conductor-rail-head');
  for(let x=-13.3;x<13.9;x+=detail?1.05:1.75){
    cylinder(power,.069,.185,[x,datum+.005,conductorZ],C.pale,'y','conductor-rail-insulator');
    box(power,[.18,.048,.32],[x,datum-.10,conductorZ],C.steel,'conductor-support');
    box(power,[.148,.17,.154],[x,datum-.207,conductorZ],C.ash,'conductor support upstand');
    if(!bored&&!elevated)box(power,[.31,.30,.20],[x,datum-.43,conductorZ],C.concrete,'conductor support base');
  }

  const services=waterAndServices(k,drainage,collector,communications,condition,extent,datum,lane,detail);
  if(level<=3) sign(condition,'DRAINAGE WITNESS',[7.24,services.cabinetY+.53,services.cableZ+.25],1.45,.25);
  if(level===1&&bored) sign(passage,'SIDE FOOTWAY',[3.42,datum+.36,lane-1.44],1.52,.24,C.dark,0xffffff,'floor');
  if(level===2&&elevated) sign(passage,'DECK FOOTWAY',[2.03,datum+.035,0],1.5,.26,C.dark,0xffffff,'floor');
  if(level===3&&bored) fit([-1.3,datum+.68,lane-.75],13.5,[1.21,.55,1.32]);
  if(level===3&&!bored) fit([elevated?5.7:-.4,datum-(elevated?1.12:.28),.83],elevated?20:15.6,[1.1,.66,1.48]);
  if(level===2) fit([2.41,datum+.42,lane-1.01],21,[1.08,.87,1.74]);
  if(level===1) fit([0,bored?datum+.56:datum-(elevated?2:.29),0],33.4,[1.02,.8,1.48]);

  const {car,axles}=railVehicle(k,root,[-5.0,datum,lane],detail);
  if(level===3) car.visible=false;
  if(level===2) car.visible=false;
  update(t=>{
    const p=level>=4?t:1;
    const unreviewed=scenario===1||scenario===2&&p<.31;
    services.lamp.material.color.setHex(unreviewed?C.warning:C.green);
    services.pool.position.y=datum+(unreviewed?-.115:-.194);
    if(level<4)return;
    const moved=scenario===1?ramp(t,.10,.48)*9.12:scenario===2?ramp(t,.34,.985)*19.80:ramp(t,.10,.90)*19.80;
    car.position.x=-10.15+moved;
    for(const axle of axles) axle.rotation.z=-moved/.34;
  });

  if(level>=4){
    const inspection=group(root,'condition-path');
    const monitorTargets=[[6.4,datum+.04,services.side],[6.4,datum-.29,services.side],[6.4,datum-.29,services.cableZ],[6.4,services.trayY+.08,services.cableZ],[7.25,services.trayY+.08,services.cableZ],[7.25,services.cabinetY+.27,services.cableZ+.25]];
    flow(inspection,'collector','condition',monitorTargets,scenario===1?C.warning:C.signal,[.55,.75],'Observation to the condition cabinet');
    if(scenario===1){
      box(inspection,[4.89,.026,.048],[4.48,datum+.006,lane+.0],C.warning,'illustrative-area-under-review');
    }else{
      const support=elevated?8.55:0;
      flow(inspection,'track','structure',[[support,datum+.12,lane+.72],[support,datum-.25,lane+.72],[support,datum-.50,lane+.72]],C.utility,[.28,.46],'Support through the rail seat');
      if(elevated) flow(inspection,'structure','ground',[[8.55,datum-.50,lane+.72],[8.55,datum-1.64,1.02],[8.55,datum-1.78,1.04],[8.55,datum-1.90,0],[8.55,-.48,0]],C.utility,[.46,.66],'Span to pier and foundation');
      if(bored) flow(inspection,'structure','ground',[[0,datum-.5,lane+.72],[0,datum-1.11,lane+.72],[0,datum-1.72,lane+1.06]],C.utility,[.46,.66],'Invert support into ground');
      if(code==='surface') flow(inspection,'structure','ground',[[0,datum-.48,lane+.72],[0,datum-.65,lane+.91],[0,datum-.91,lane+1.2]],C.utility,[.46,.66],'Ballast into formation');
      flow(inspection,'drainage','collector',[[-9.8,datum-.13,services.side],[6.4,datum-.13,services.side]],C.water,[.69,.93],'Water towards the collector');
    }
    if(scenario===2){
      const evidence=group(root,'rechecked-observation');
      flow(evidence,'communications','condition',[[1.9,services.trayY+.11,services.cableZ],[6.4,services.trayY+.11,services.cableZ],[7.25,services.cabinetY+.27,services.cableZ+.25]],C.signal,[.19,.34],'Separate confirmation');
      update(t=>{evidence.visible=t>=.19;});
    }
  }
}

const guideway={
  id:'guideway',
  title:'Guideway and tunnel infrastructure',
  subtitle:'Compare where track loads go and where the power, access and drainage systems fit around a train.',
  variants:[
    {id:'elevated',label:'Elevated span'},
    {id:'surface',label:'At-grade formation'},
    {id:'tunnel',label:'Bored tunnel'},
  ],
  contexts:['guideway','elevated-guideway','track-support','infrastructure-assets','infrastructure-care'],
  sources:[
    {label:'Province of British Columbia · Elevated guideway',url:'https://surreylangleyskytrain.gov.bc.ca/elevated-guideway/',scope:'Documents the sequence from foundation and columns to grouped precast segments. The display uses invented spans and bearing dimensions.'},
    {label:'Crossrail Learning Legacy · Precast tunnel linings',url:'https://learninglegacy.crossrail.co.uk/documents/design-of-crossrails-precast-tunnel-linings-for-fire/',scope:'Documents a segmentally lined twin-bore running-tunnel arrangement and the separate need for structural verification. The illustrated geometry is generic.'},
    {label:'Network Rail · Third rail',url:'https://www.networkrail.co.uk/our-work/looking-after-the-railway/track/third-rail/',scope:'Describes DC top-contact collection beside the running rails. The three civil variants do not identify the electrification or wheelset of a named line.'},
  ],
  levels:[
    {title:'Place the corridor',text:'Compare a span above a street, an at-grade formation and a railway in paired bores. Each carries the same illustrative railway systems through a different civil setting.',focus:'structure'},
    {title:'Read through the structure',text:'Find the column and pile group, the layers below the ballast or the tunnel lining and track-bearing invert. Follow the interface into the surrounding ground.',focus:'ground'},
    {title:'Inspect the installed systems',text:'Locate the walkway, drainage, supported cables and conductor beside the running rails. Compare the width available to each system across the three sections.',focus:'walkway'},
    {title:'Inspect the support details',text:'Zoom to the rail sections, seats and the adjacent structural layer. The tunnel opening exposes the wall thickness and circumferential joints. Select the elevated or surface case to compare the bearing or ballast support.',focus:'track',see:'#explore/track/rail-fastening/track-rail-clip/60e1-most',seeLabel:'Inspect the separate ballastless rail seat'},
    {title:'Follow movement and support',text:'Move the train past the viewing section and trace the model’s load and drainage paths. The train and route change illustrate relationships without calculating stresses or speeds.',focus:'structure'},
    {title:'Review a reported condition',text:'Use the normal, hold and rechecked scenarios to compare movement with the state of the local witness. An operating decision depends on evidence and governing rules beyond this model.',focus:'condition',see:'#explore/track/infrastructure-assets/route-drainage/assets',seeLabel:'Study the bridge and culvert'},
  ],
  scenarios:[
    {title:'Normal service',text:'The illustrative train passes while the model traces support through the structure and drainage to a collector.',evidence:'The animation shows the selected arrangement and direction cues. It does not quantify rail stress, flow capacity or actual speed.'},
    {title:'Condition under review',text:'An amber cabinet witness represents a drainage observation that still needs assessment. The example holds the train short of the marked area.',evidence:'The observation and the resulting example hold are different facts. This case is neither a level threshold nor a rule for operating through floods.',steps:[
      {title:'Spot the area under review',text:'Find the amber marker and the approach position of the train.',focus:'condition',result:'The marked area defines the illustrative scenario boundary.'},
      {title:'Watch the approach',text:'The train approaches along the same track and receives the same physical rail support.',focus:'track',result:'The geometry supports the train independently of a decision to pass the area.'},
      {title:'Find the held vehicle',text:'The train stops short of the amber extent in this example.',focus:'track',result:'The hold is a modeled operating decision. No stopping distance has been calculated.'},
      {title:'Follow the observation',text:'Trace the collector probe’s report to the amber cabinet witness.',focus:'collector',result:'The observation describes a local condition. It does not show the condition of all track or drainage assets.'},
      {title:'Keep the case unresolved',text:'The train remains held and the condition witness remains amber.',focus:'condition',result:'Evidence for an authorised return is outside this held case.'},
    ]},
    {title:'Condition rechecked',text:'The example receives additional evidence before it resumes passage. The previous observation remains part of the story.',evidence:'A changed local report and an authorised return to service require different evidence. This animation assumes both only for the teaching case.',steps:[
      {title:'Start with the reported condition',text:'Find the amber cabinet witness and the train waiting on approach.',focus:'condition',result:'The animation preserves the prior observation at the start of recovery.'},
      {title:'Follow additional evidence',text:'Trace the separate confirmation towards the cabinet.',focus:'communications',result:'Evidence arriving on a cable and permission for movement are different interfaces.'},
      {title:'Observe the resumed passage',text:'The train advances after the model changes the witness and assumes an authorised release.',focus:'track',result:'This teaching sequence assumes acceptance. It supplies no release criteria.'},
      {title:'Follow the collector and report',text:'Inspect the reassessed local witness and the channel leading to the collector.',focus:'collector',result:'This illustrates two connected systems without calculating water depth or drainage performance.'},
      {title:'Record the outcome',text:'Compare the final witness and train position with the held case.',focus:'condition',result:'The model ties the resumed passage to the evidenced and authorised transition.'},
    ]},
  ],
  steps:[
    {title:'Vehicle approaches',text:'Find the running-rail pair, the shoe and the supported conductor beside it.',focus:'power',result:'The illustrated electrical interface is one DC collection arrangement.'},
    {title:'Support at the wheel',text:'Follow the running wheel over the rail head and the rail seat into ballast, slab or invert.',focus:'track',result:'The wheel-contact path is continuous as the train moves. The visible marks are not stress measurements.'},
    {title:'Transfer to the ground',text:'Trace the support path into a pier or a ground interface. Compare the three sections to see what supplies support below the track.',focus:'ground',result:'The support cues show where loads can pass. Geometry alone supplies no bearing-capacity or settlement result.'},
    {title:'Separate water and information',text:'Follow the channel to its collector. The nearby observation travels on a separate cable route.',focus:'drainage',result:'Collected water and a reported condition are different things. Neither path establishes adequate drainage capacity.'},
    {title:'Review the condition witness',text:'Compare the cabinet state with the train position. Change the scenario and repeat the same observation.',focus:'condition',result:'The timing is illustrative. A local indication alone cannot establish movement authority.'},
  ],
  build:guidewayBuild,
};

export const facilities=[ventilation,guideway];
