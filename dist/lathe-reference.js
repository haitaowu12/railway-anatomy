// Product exterior informed by the named U2000-400 catalogue photograph.
// Internal arrangements and centre distances are qualitative teaching geometry.
export function buildLatheReference(parent,api,E){
  const {THREE,part,group,mat,box,cylinder,roundedPanel,tube,mesh}=api;
  const source=['N-U2000','N-BLS-UFL'];
  const p=E.inspect(part(parent,'depot-wheel-lathe'),'U2000-400 underfloor lathe',{sources:source,description:'Compare what holds, turns, measures and profiles the same wheelset.'});
  p.name='u2000-reference';p.userData.explorationAssembly='depot-wheel-lathe';
  p.position.y=.5;
  const inspect=(parent,name,label,description,at)=>E.inspect(group(parent,name,at),label,{description,sources:source});
  const light=mat(0xc0b396,.68,.24), burnt=mat(0x83392e,.61,.22), shade=mat(0x393b44,.76,.19),
    flange=mat(0x9da9b4,.37,.66), steel=mat(0x626875,.52,.57), dark=mat(0x2e333a,.62,.31),
    guide=mat(0xd4a747,.62,.21), floor=mat(0x99928a,.94,0), glass=mat(0x273e51,.33,.37);
  const base=inspect(p,'u2000-foundation','Fixed bed and recess','The bed holds the machine below the track datum while the wheelset spans the two workstations.');
  box(base,[6.9,.17,4.5],floor,[0,-1.43,0]).renderOrder=-105;
  roundedPanel(base,4.75,.55,1.83,light,[0,-.96,-.05],.046);
  for(const side of [-1,1]){
    const x=side*1.72;
    roundedPanel(base,1.58,.61,1.54,light,[x,-.63,-.16],.036);
    for(const dx of [-.49,0,.49]) roundedPanel(base,.11,.53,.14,light,[x+dx,-.71,.65],.018);
    roundedPanel(base,1.48,.20,1.70,burnt,[side*2.12,.02,-.06],.027);
    roundedPanel(base,.49,.51,1.89,burnt,[side*2.85,-.11,-.06],.043);
    for(const z of [-.69,.67]) roundedPanel(base,1.65,.053,.09,dark,[side*2.16,.158,z],.012);
    tube(base,[[side*2.69,.152,-.53],[side*2.24,.154,-.53],[side*1.97,.154,-.32],[side*1.71,.155,-.32]],.022,flange);
    for(const z of [-.69,.63])for(const dx of [-.57,.57]) cylinder(base,.032,.028,steel,[side*2.12+dx,.14,z],null,8);
    const stairs=inspect(base,'u2000-side-steps-'+side,'Side access and guarding','The catalogue exterior shows dark service steps and handrails alongside the machine.',[side*2.08,0,0]);
    for(let i=0;i<5;i++)box(stairs,[.61,.065,.22],steel,[0,-1.25+.16*i,1.94-i*.21]);
    for(const xg of [-.33,.33]){
      tube(stairs,[[xg,-1.23,2.09],[xg,-.36,1.10],[xg,-.36,.96]],.029,dark);
      tube(stairs,[[xg,-.76,2.05],[xg,.16,1.08],[xg,.16,.85]],.027,dark);
      for(const [y,z]of [[-.59,1.86],[.13,1.06]])cylinder(stairs,.022,.59,dark,[xg,y-.164,z],null,12);
    }
    box(stairs,[.55,.04,.04],guide,[0,.04,.95]);
    const mount=inspect(base,'u2000-side-support-'+side,'Stationary side head','External side support shown from the product photograph. Its internal restraint and adjustment details are not rendered.');
    roundedPanel(mount,.42,.58,.49,dark,[side*1.72,.23,-.015],.070);
    cylinder(mount,.146,.15,flange,[side*1.51,.48,0],[0,0,Math.PI/2],24);
  }
  const deck=inspect(base,'u2000-central-deck','Central step and control panel','The supplier photograph shows a front station between the two service stairs.');
  box(deck,[1.17,.07,.70],shade,[0,-.41,.88]);
  for(let i=0;i<2;i++)box(deck,[.81,.057,.25],steel,[0,-1.23+.14*i,1.57-.24*i]);
  const panel=group(deck,'u2000-screen-mount',[.69,-.62,1.21]);panel.rotation.x=-.17;
  roundedPanel(panel,.53,.49,.115,dark,[0,0,0],.025);
  box(panel,[.39,.24,.015],glass,[0,.061,.062]);for(const x of [-.16,0,.16])box(panel,[.048,.04,.012],flange,[x,-.12,.066]);
  const y=.48, R=.55, r=.19, spacing=1.08, zoff=.43, yy=y-Math.sqrt((R+r)**2-zoff**2);
  const shaft=[0,0,Math.PI/2];
  const wheelset=inspect(p,'u2000-wheelset','Wheelset','The two wheels rotate on a common axis. Supports and measurement tooling do not rotate with them.',[0,y,0]);
  cylinder(wheelset,.102,3.05,steel,[0,0,0],shaft,40);
  const rollers=[], probes=[],rotations=[];
  for(const side of [-1,1]){
    const x=side*spacing;
    cylinder(wheelset,.535,.157,dark,[x,0,0],shaft,64);
    cylinder(wheelset,R,.115,flange,[x,0,0],shaft,64).name='u2000-wheel-tread';
    cylinder(wheelset,.563,.032,steel,[x-side*.071,0,0],shaft,64);
    cylinder(wheelset,.19,.237,steel,[x,0,0],shaft,40);
    for(let j=0;j<5;j++){
      const t=j*2*Math.PI/5;
      cylinder(wheelset,.019,.023,flange,[x+side*.115,.145*Math.sin(t),.145*Math.cos(t)],shaft,8);
    }
    box(wheelset,[.021,.085,.019],guide,[x+side*.09,.443,.045]);
    const drive=inspect(p,'u2000-roller-station-'+side,'Support and drive rollers','The rollers meet the tread from below. Their positions are fixed during this illustration, while the contact surfaces turn.');
    for(const z of [-zoff,zoff]){
      roundedPanel(drive,.41,.43,.33,light,[x,yy-.24,z],.025);
      const roll=group(drive,'u2000-rolling-support',[x,yy,z]);
      cylinder(roll,r,.114,steel,[0,0,0],shaft,48);
      box(roll,[.015,.020,.071],guide,[side*.061,0,.133]);rollers.push(roll);
    }
    const tool=inspect(p,'u2000-profile-slide-'+side,'Profile tool slide','The fixed workstation carries the profiling tool. The stage identifies its role; no machining settings or cutting simulation are shown.',[x,-.29,.69]);
    roundedPanel(tool,.39,.29,.35,burnt,[0,0,0],.024);
    box(tool,[.17,.13,.24],steel,[0,.15,-.17]);
    const measure=inspect(p,'u2000-measuring-head-'+side,'Separate measuring head','The manufacturer documents separate automatic measurement. The head and its shown displacement are illustrative.',[x,.05,-.67]);
    roundedPanel(measure,.20,.16,.22,light,[0,0,0],.025);
    cylinder(measure,.033,.13,flange,[0,0,.14],[Math.PI/2,0,0],18);
    probes.push(measure);
    for(const z of [-zoff,zoff]){
      const c=group(p,'u2000-contact-cue',[x+side*.086,y+(yy-y)*R/(R+r),z*R/(R+r)]);
      mesh(c,new THREE.SphereGeometry(.023,12,8),new THREE.MeshBasicMaterial({color:0xf4b768})).castShadow=false;rotations.push(c);
    }
  }
  p.userData.contactGeometry={R,r};
  p.userData.functionalPaths=[{id:'lathe-rotation',label:'Support, drive and reference',description:'The fixed bed carries the rollers. The rollers support and turn the wheelset independently of the fixed profiling tool and measuring station.',steps:[{label:'Bed',nodeName:base.name},{label:'Drive',nodeName:'u2000-roller-station-1'},{label:'Wheelset',nodeName:wheelset.name},{label:'Measurement',nodeName:'u2000-measuring-head-1'}],sources:source}];
  return fraction=>{
    const u=Math.max(0,Math.min(1,(fraction-.14)/.52));
    const turn=u*Math.PI*1.5;wheelset.rotation.x=turn;
    for(const roll of rollers)roll.rotation.x=-turn*R/r;
    const f=Math.max(0,1-Math.abs(fraction-.82)/.16);
    for(const probe of probes)probe.position.z=-.67+.095*f;
    for(const witness of rotations)witness.visible=fraction>=.14&&fraction<=.66;
  };
}
