/* Original public teaching geometry. Room dimensions, equipment quantities and
 * software deployment are illustrative. This module builds physical workplace
 * equipment; functional responsibilities belong in Interfaces. */
import {buildReferenceConsole,CONTROL_DESK_LAYOUT} from './workplace-reference-models.js';
import {createEquipmentDetails} from './equipment-details.js';
import {createCommunicationsAssemblies} from './communications-models.js';
import {plateWithOpenings,perforatedPanel} from './precision-geometry.js';
export const OCC_VIEWS = {
  'operations-centre':{camera:[18,13,22],target:[0,1.3,0],distance:39},
  'occ-workplace':{camera:[7,5.4,10],target:[0,1.6,.2],distance:20},
  'occ-equipment':{camera:[13,9.5,17],target:[0,1.8,0],distance:30},
  // Compatibility only: this route opens People & processes.
  'occ-incident':{camera:[8,6.4,10],target:[0,1.7,.1],distance:19},
};
export function buildOccView(id,api){
  if(!OCC_VIEWS[id])return null;
  const {THREE,M,mat,startModel,group,part,mesh,box,cylinder,tube,roundedPanel,shell,explode,registerAnimator}=api;
  const root=startModel(id),updates=[],F=createCommunicationsAssemblies(api),E=createEquipmentDetails(api);
  const P={dark:mat(0x1c303b,.8,.08),frame:mat(0x526b74,.76,.18),pale:mat(0xcbd7d4,.82,.08),
    blue:mat(0x89a9b4,.76,.13),board:mat(0x42746c,.8,.1),muted:mat(0x52616a,.85,.03),
    cyan:new THREE.MeshBasicMaterial({color:0x84bdc7}),amber:new THREE.MeshBasicMaterial({color:0xd7b36d}),
    white:new THREE.MeshBasicMaterial({color:0xd5dfd9}),red:new THREE.MeshBasicMaterial({color:0xc78b78})};
  const sourceFor=node=>{for(let n=node;n;n=n.parent){const id=n.userData.component||'';if(/radio/.test(id))return ['O14'];if(/power/.test(id))return ['F19','DP03'];if(/workplace-environment/.test(id))return ['OC02','OC06'];if(/equipment|cable/.test(id))return ['OC16','DP03'];if(/operations-centre|occ-console/.test(id))return ['OC02','OC16'];if(/gateway/.test(id))return ['OC10','OC11'];if(/client|kvm|input/.test(id))return ['OC08','OC16'];if(/display/.test(id))return ['OC09'];}return ['OC16'];};
  const separate=(node,delta,label)=>E.separate(node,label,delta,{sources:sourceFor(node),stage:/cover|enclosure/i.test(label)?'Open enclosure':/keyboard|pointing|handset/i.test(label)?'Workplace interfaces':'Display and computing electronics',range:/cover|enclosure/i.test(label)?[0,.3]:[.35,1]});
  const physicalNames={'operations-centre':'Control-room layout','operations-equipment-room':'Technical equipment room','occ-console':'Control-room console','occ-task-display':'Task display','occ-shared-display':'Shared display wall','occ-workstation-input':'Keyboard and pointing device','operations-radio-dispatch':'Radio dispatch terminal','occ-client-computer':'Local workstation computer','occ-kvm-interface':'Remote workplace receiver','occ-display-controller':'Display distribution controller','occ-equipment-cabinet':'Equipment rack','occ-field-gateway':'Field interface gateway','occ-uninterruptible-power':'Uninterruptible power supply','occ-cable-route':'Cable containment and supply routes','occ-workplace-environment':'Room lighting and enclosure'};
  const assembly=(parent,component,at=[0,0,0],scale=1)=>{const p=part(parent,component,at);p.userData.explorationAssembly=component;p.scale.setScalar(scale);E.inspect(p,physicalNames[component]||'Installed equipment',{sources:sourceFor(p)});return p;};
  const floor=(parent,w,d)=>{const node=box(parent,[w,.15,d],mat(0xd7d0bf,.9,.02),[0,-.08,0]);node.renderOrder=-100;return node;};
  const indicator=(parent,name,at,size=.1)=>F.indicator(parent,name,at,size);
  const cable=(parent,points,material=P.dark,radius=.027)=>tube(parent,points,radius,material,{segments:12});
  const enclosed=(...nodes)=>nodes.forEach(node=>node.traverse(o=>{if(o.isMesh)o.userData.concealedWhenAssembled=true;}));

  // Display content is a single non-interactive image surface. No alarm,
  // authority, request or recording concept becomes a tiny physical component.
  // Select the application workspace to read those functions at useful scale.
  function displaySurface(parent,w,h){
    const p=group(parent,'illustrative-screen-image');p.userData.decorativeScreen=true;
    mesh(p,new THREE.PlaneGeometry(w,h,12,8),new THREE.MeshBasicMaterial({color:0x233d48}),[0,0,.014]);
    return {node:p,set(_t,{available=true}={}){p.visible=available;}};
  }
  function monitor(parent,component,at=[0,0,0],w=2.3,h=1.3,mode='traffic',options={}){
    const p=assembly(parent,component,at),back=group(p,'monitor-back-enclosure');
    const bezel=group(p,'fixed-display-bezel');
    for(const y of [-h/2,h/2])box(bezel,[w+.06,.065,.12],P.dark,[0,y,.075]);
    for(const x of [-w/2,w/2])box(bezel,[.065,h,.12],P.dark,[x,0,.075]);
    const vents=mesh(back,perforatedPanel(THREE,{width:w-.035,height:h-.035,thickness:.04,columns:8,rows:2,holeRadius:.018,openingWidth:w*.52,openingHeight:h*.12,openingOffset:[0,h*.32]}),P.frame,[0,0,-.15]);vents.name='display-vent-panel';
    for(const y of [-h/2+.035,h/2-.035])box(back,[w-.035,.035,.22],P.frame,[0,y,-.025]);
    for(const x of [-w/2+.035,w/2-.035])box(back,[.035,h-.035,.22],P.frame,[x,0,-.025]);
    // Rear heat vents and the VESA-sized mounting boss give the enclosure a
    // physical front/back distinction without inventing a software component.
    box(back,[.29,.29,.055],P.dark,[0,0,-.19]);
    for(const x of [-.105,.105])for(const y of [-.105,.105])cylinder(back,.018,.015,M.steel,[x,y,-.224],[Math.PI/2,0,0],8);
    shell(back);separate(back,[0,0,-.65],'Monitor rear enclosure');
    const pcb=F.board(p,'monitor-controller-board',w*.49,h*.56,[w*.12,0,-.065]);separate(pcb,[w*.45,0,-.45],'Monitor controller board');
    const supply=group(p,'monitor-power-board',[-w*.3,-h*.13,-.03]);box(supply,[w*.21,h*.42,.055],P.board);
    for(const y of [-.12,.12])cylinder(supply,.055,.13,M.copper,[0,y,.07],[Math.PI/2,0,0],10);separate(supply,[-w*.4,.1,-.45],'Monitor power board');
    const panel=group(p,'monitor-lcd-panel');box(panel,[w*.97,h*.95,.035],P.dark,[0,0,.1]);separate(panel,[0,0,.44],'LCD panel');
    const display=displaySurface(panel,w*.91,h*.87);display.node.position.z=.125;
    if(options.wallMounted){
      const mount=group(p,'display-wall-bracket');
      for(const x of [-w*.28,w*.28])box(mount,[.09,h*.72,.065],M.steel,[x,0,-.25]);
      for(const y of [-h*.25,h*.25])box(mount,[w*.69,.075,.07],M.steel,[0,y,-.3]);
    }else{
      const stand=group(p,'monitor-stand');
      box(stand,[.13,h/2+.43,.105],M.steel,[0,-h/4-.21,-.29]);
      cylinder(stand,.095,.25,P.dark,[0,-.02,-.2],[Math.PI/2,0,0],12);
      const base=mesh(stand,plateWithOpenings(THREE,{width:w*.36,depth:.48,thickness:.045,radius:.12}),P.dark,[0,-h/2-.45,-.15]);base.name='weighted-monitor-foot';
    }
    E.port(p,{name:'monitor-video-input',label:'Monitor video input',at:[-w*.25,-h*.34,-.19],kind:'data',sources:['OC08','OC09']});
    E.port(p,{name:'monitor-power-input',label:'Monitor electrical supply',at:[w*.24,-h*.34,-.19],kind:'power',sources:['DP03']});
    const videoLead=E.route(p,{name:'monitor-video-controller',label:'Video input to display controller',points:[[-w*.25,-h*.34,-.19],[-w*.25,0,-.08],[w*.12,0,-.065]],kind:'data',from:'Video input',to:'Display controller board',sources:['OC08','OC09']});
    const supplyLead=E.route(p,{name:'monitor-supply-board',label:'Supply to monitor power board',points:[[w*.24,-h*.34,-.19],[w*.24,-h*.4,-.08],[-w*.3,-h*.4,-.08],[-w*.3,-h*.13,-.03]],kind:'power',from:'Supply inlet',to:'Power board',sources:['DP03']});
    enclosed(pcb,supply,videoLead,supplyLead);
    E.paths(p,[{id:'display-frame',label:'Video to visible frame',description:'A video interface, controller and panel are distinct from the display power supply.',steps:[{label:'Video input',nodeName:'monitor-video-input'},{label:'Controller',nodeName:'monitor-controller-board'},{label:'Panel',nodeName:'monitor-lcd-panel'}],sources:['OC08','OC09']},{id:'display-supply',label:'Display supply',description:'The power inlet supplies the power board independently of the video signal.',steps:[{label:'Power inlet',nodeName:'monitor-power-input'},{label:'Power board',nodeName:'monitor-power-board'}],sources:['DP03']}]);
    return {node:p,display,pcb,panel,supply};
  }
  function chair(parent,at){
    const p=group(parent,'empty-console-chair',at);
    mesh(p,plateWithOpenings(THREE,{width:.73,depth:.67,thickness:.11,radius:.2}),P.blue,[0,.72,0]);
    roundedPanel(p,.69,.63,.13,P.blue,[0,1.08,.29],.12);box(p,[.13,.44,.1],P.dark,[0,.82,.36]);
    cylinder(p,.065,.49,M.steel,[0,.4,0],null,12);cylinder(p,.11,.22,P.dark,[0,.25,0],null,12);
    for(const x of [-.41,.41]){box(p,[.055,.31,.055],P.dark,[x,.78,.08]);box(p,[.12,.065,.43],P.dark,[x,.96,-.04]);}
    for(let i=0;i<5;i++){
      const leg=group(p,'chair-leg');leg.rotation.y=i*Math.PI*2/5;
      box(leg,[.075,.055,.48],M.steel,[0,.13,.2]);
      for(const x of [-.045,.045])cylinder(leg,.06,.035,P.dark,[x,.075,.43],[0,0,Math.PI/2],10);
    }return p;
  }
  function clientComputer(parent,at=[0,0,0],remote=false){
    const p=assembly(parent,remote?'occ-kvm-interface':'occ-client-computer',at),w=remote?.78:1.1,h=remote?.25:.55,d=remote?.55:.8;
    box(p,[w,.045,d],M.steel,[0,-h/2,0]);for(const x of [-w/2,w/2])box(p,[.035,h,d],P.frame,[x,0,0]);
    const lid=group(p,remote?'kvm-receiver-cover':'client-computer-cover');box(lid,[w,.04,d],P.blue,[0,h/2,0]);shell(lid);separate(lid,[0,.5,0],remote?'KVM receiver cover':'Client computer cover');
    const pcb=F.board(p,remote?'kvm-interface-board':'client-computer-board',w*.8,d*.7,[0,-h*.3,0]);pcb.rotation.x=-Math.PI/2;separate(pcb,[0,.3,.2],remote?'KVM interface board':'Client computer board');
    enclosed(pcb);
    for(let i=0;i<3;i++)box(p,[w*.16,h*.3,.045],P.dark,[-w*.27+i*w*.27,0,d/2+.01]);
    const active=indicator(p,remote?'kvm-received-frame':'client-rendered-frame',[-w*.35,h*.2,d/2+.04],.065);
    for(const [i,label,kind]of [[0,'Input devices','data'],[1,remote?'Remote workplace link':'Application network','data'],[2,'Display video','data'],[3,'Equipment supply','power']])E.port(p,{name:'client-interface-'+i,label,at:[-w*.35+i*w*.23,0,-d/2-.06],kind,scale:remote?.6:.8,sources:kind==='power'?['DP03']:['OC08']});
    E.paths(p,[{id:'workplace-computing',label:remote?'Remote workplace interfaces':'Local computer interfaces',description:remote?'The receiver transports input and video; the remote host executes the application.':'The local computer accepts inputs and renders a frame for the display.',steps:[{label:'Input',nodeName:'client-interface-0'},{label:remote?'Remote link':'Network',nodeName:'client-interface-1'},{label:'Electronics',nodeName:remote?'kvm-interface-board':'client-computer-board'},{label:'Video',nodeName:'client-interface-2'}],sources:['OC08']}]);
    return {node:p,active};
  }
  // A picture distributor and a KVM receiver can coexist in real systems.
  // Only the receiver in this example carries keyboard and pointer input.
  function pictureDistributor(p){
    const board=F.board(p,'display-distribution-board',.72,.39,[0,-.03,0]);
    board.rotation.x=-Math.PI/2;
    box(p,[.82,.035,.54],M.steel,[0,-.115,0]);
    for(const x of [-.39,.39])box(p,[.04,.22,.54],P.frame,[x,0,0]);
    const lid=group(p,'picture-distributor-enclosure');
    box(lid,[.82,.04,.54],P.blue,[0,.123,0]);
    shell(lid);separate(lid,[0,.4,0],'Display controller cover');
    separate(board,[0,.19,.2],'Display distribution board');enclosed(board);
    for(const [name,label,x,kind] of [
      ['source','Picture source',-.28,'data'],['left','Display output A',-.1,'data'],
      ['right','Display output B',.09,'data'],['supply','Controller supply',.28,'power']
    ])E.port(p,{name:'distributor-'+name,label,at:[x,0,.26],kind,scale:.55,sources:[kind==='power'?'DP03':'OC09']});
    E.paths(p,[{id:'picture-distribution',label:'Source to shared displays',description:'The presentation controller distributes pictures to the wall. The desk receiver also handles operator input.',steps:[{label:'Source',nodeName:'distributor-source'},{label:'Controller',nodeName:'display-distribution-board'},{label:'Output A',nodeName:'distributor-left'},{label:'Output B',nodeName:'distributor-right'}],sources:['OC09']}]);
    return {active:indicator(p,'picture-distributor-status',[0,.072,.265],.04)};
  }
  function consoleAssembly(parent,at=[0,0,0],scale=1,{mode='traffic',information=false,legacy=false,remote=false}={}){
    const p=assembly(parent,'occ-console',at,scale);p.name='physical-console';
    const desktop=mesh(p,plateWithOpenings(THREE,{width:4.8,depth:1.95,thickness:.13,radius:.24,holes:[[-1.65,-.72,.11],[1.5,-.72,.11]]}),P.blue,[0,1.25,0]);desktop.name='desktop-with-cable-grommets';
    for(const x of [-1.95,1.95]){
      box(p,[.14,1.12,.78],M.core,[x,.62,0]).name='console-support-leg';
      mesh(p,plateWithOpenings(THREE,{width:.5,depth:1.6,thickness:.075,radius:.12}),M.steel,[x,.08,0]);
      for(const z of [-.65,.65])cylinder(p,.07,.055,P.dark,[x,.025,z],null,10);
    }
    box(p,[3.9,.22,.08],M.core,[0,1.06,-.62]);
    const cableChannel=group(p,'under-desk-cable-channel');
    box(cableChannel,[2.72,.04,.3],M.steel,[0,1.06,-.76]);box(cableChannel,[3.25,.18,.035],M.steel,[.12,1.13,-.9]);
    const tray=group(p,'client-computer-mounting-tray');tray.visible=!remote;
    box(tray,[1.24,.045,.9],M.steel,[-1.20,.49,-.18]);
    for(const x of [-1.80,-.60])box(tray,[.04,.695,.44],M.steel,[x,.8375,-.18]);
    const controls=assembly(p,'occ-workstation-input');
    const keyboard=group(controls,'removable-keyboard',[-.63,1.37,.4]);box(keyboard,[1.26,.055,.4],P.dark);
    for(let j=0;j<4;j++)for(let i=0;i<9;i++)box(keyboard,[.09,.014,.044],P.muted,[-.49+i*.12,.035,-.13+j*.08]);separate(keyboard,[0,.4,.4],'Keyboard');
    const pointing=group(controls,'pointing-device',[.43,1.38,.4]);box(pointing,[.37,.025,.41],P.frame);box(pointing,[.14,.07,.22],P.dark,[0,.05,0]);separate(pointing,[.4,.4,.4],'Pointing device');
    const radio=assembly(p,'operations-radio-dispatch',[1.75,1.4,.25]);box(radio,[.5,.16,.51],P.dark);box(radio,[.29,.14,.27],P.blue,[0,.12,-.04]);
    const hand=group(radio,'communications-handset',[.35,.19,0]);box(hand,[.14,.52,.14],P.dark);
    for(const y of [-.22,.22])box(hand,[.21,.13,.19],P.blue,[0,y,0]);separate(hand,[.35,.4,.2],'Communications handset');cable(radio,[[.3,0,0],[.2,-.07,.3],[-.12,.1,.16]],P.dark,.017);
    const main=monitor(p,'occ-task-display',[-.73,2.48,-.47],2.45,1.37,mode,{information,legacy});main.node.name='task-monitor';
    const side=monitor(p,'occ-task-display',[1.35,2.42,-.13],1.42,1.25,'station');side.node.name='event-monitor';
    const local=clientComputer(p,[-1.20,.81,-.18],false),receiver=clientComputer(p,[-1.84,1.4625,-.12],true);
    local.node.visible=!remote;receiver.node.visible=remote;
    const hostAt=(remote?receiver:local).node.position.toArray(),hostWidth=remote?.78:1.1,hostDepth=remote?.55:.8;
    E.route(p,{name:'console-video-cable',label:remote?'KVM receiver to task display':'Local computer to task display',points:remote?[[hostAt[0]+hostWidth*.11,hostAt[1],hostAt[2]-hostDepth/2-.06],[-1.42,1.67,-.72],[-1.3425,2.0142,-.66]]:[[hostAt[0]+hostWidth*.11,hostAt[1],hostAt[2]-hostDepth/2-.06],[-1.60,1.02,-.72],[-1.60,1.14,-.72],[-1.60,1.39,-.72],[-1.60,1.51,-.72],[-1.3425,2.0142,-.66]],kind:'data',from:remote?'KVM video output':'Computer video output',to:'Task monitor video input',sources:['OC08']});
    E.route(p,{name:'console-input-cable',label:'Keyboard input connection',points:remote?[[-.63,1.38,.2],[-1.30,1.42,.07],[-1.40,1.45,-.51],[hostAt[0]-hostWidth*.35,hostAt[1],hostAt[2]-hostDepth/2-.06]]:[[-.63,1.38,.2],[-1.39,1.39,-.14],[-1.70,1.46,-.72],[-1.70,1.38,-.72],[-1.70,1.14,-.72],[-1.70,1.02,-.72],[hostAt[0]-hostWidth*.35,hostAt[1],hostAt[2]-hostDepth/2-.06]],kind:'data',from:'Keyboard',to:remote?'KVM input':'Computer input',sources:['OC08']});
    const powerStrip=group(p,'console-supply-distribution',[.65,.92,-.71]);E.inspect(powerStrip,'Console power distribution',{sources:['DP03']});
    box(powerStrip,[1.1,.12,.17],P.dark);
    for(const x of [-.49,.49])box(powerStrip,[.07,.06,.16],M.steel,[x,.09,0]);
    for(let i=0;i<3;i++){
      const socket=group(powerStrip,'console-supply-socket-'+i,[(i-1)*.3,-.065,0]);
      box(socket,[.18,.014,.12],P.pale);for(const x of [-.035,.035])box(socket,[.018,.018,.04],P.dark,[x,-.01,0]);
    }
    E.route(p,{name:'console-display-supply',label:'Task monitor supply lead',points:[[.65,.85,-.71],[.65,.76,-.76],[1.50,.88,-.72],[1.50,1.12,-.72],[1.50,1.38,-.72],[1.50,1.46,-.72],[.84,1.52,-.83],[.12,1.76,-.78],[-.142,2.0142,-.66]],kind:'power',from:'Console power distribution',to:'Task monitor supply',sources:['DP03']});
    E.paths(p,[{id:'console-input-to-frame',label:remote?'Remote workstation path':'Local workstation path',description:'The input lead connects the keyboard to the computer or remote interface. A separate video lead carries the picture to the monitor.',steps:[{label:'Keyboard',nodeName:'removable-keyboard'},{label:'Input lead',nodeName:'console-input-cable'},{label:remote?'KVM receiver':'Local computer',conceptId:remote?'occ-kvm-interface':'occ-client-computer',nodeName:remote?'occ-kvm-interface':'occ-client-computer'},{label:'Video lead',nodeName:'console-video-cable'},{label:'Task monitor',nodeName:'task-monitor'}],sources:['OC08','OC09']}]);
    chair(p,[-.65,0,1.65]);
    return {node:p,main,side,local,receiver,set(){main.display.set(0);side.display.set(0);local.active.set(true);receiver.active.set(true);}};
  }
  function sharedWall(parent,at=[0,0,0],scale=1){
    const p=assembly(parent,'occ-shared-display',at,scale);
    for(const x of [-2.7,2.7])box(p,[.14,3.4,.2],M.steel,[x,1.7,0]);box(p,[6.5,2.5,.18],P.frame,[0,2.4,0]);
    const displays=[];for(const [x,mode]of [[-1.6,'traffic'],[1.6,'power']]){const m=monitor(p,'occ-shared-display',[x,2.5,.38],3.02,1.9,mode,{wallMounted:true});m.node.name='shared-display-panel';displays.push({...m,mode});}
    const controllerOwner=assembly(p,'occ-display-controller',[0,.65,.05]);
    box(controllerOwner,[.92,.035,.68],P.frame,[0,-.15,0]);
    const controller=pictureDistributor(controllerOwner);
    return {node:p,set(){for(const m of displays)m.display.set(0);controller.active.set(true);}};
  }
  function cabinet(parent,at=[0,0,0],scale=1){
    const p=assembly(parent,'occ-equipment-cabinet',at,scale);
    for(const x of [-1.35,1.35])for(const z of [-.85,.85])box(p,[.09,5.35,.09],M.steel,[x,2.73,z]);
    for(const y of [.08,5.4])box(p,[2.85,.12,1.85],P.frame,[0,y,0]);
    const side=group(p,'rack-side-enclosure');box(side,[.045,5.3,1.8],P.blue,[-1.43,2.72,0]);box(side,[2.85,5.3,.045],P.frame,[0,2.72,-.93]);shell(side);separate(side,[-.65,.1,-.5],'Rack side and rear enclosure');E.rackServices(p,{width:2.85,height:5.4,depth:1.85});return p;
  }
  function systems(parent,{at=[0,0,0],scale=1}={}){
    const p=assembly(parent,'operations-equipment-room',at,scale);
    box(p,[9.65,.06,2.08],M.deck,[0,-.02,0]);
    const compute=cabinet(p,[-3.3,0,0]),network=cabinet(p,[0,0,0]),power=cabinet(p,[3.3,0,0]);
    const a=F.server(compute,'occ-application-service',[0,.35,0],.9);a.node.name='application-host-a';
    const b=F.server(compute,'occ-alternate-service',[0,2.8,0],.9);b.node.name='application-host-b';
    const sw=F.networkSwitch(network,[0,4.6,0],2.6,'occ-supervisory-network');
    const gatewayOwner=assembly(network,'occ-field-gateway',[0,3.5,0]),gateway=F.router(gatewayOwner,[0,0,0]);
    for(const x of [-1.36,1.36])box(gatewayOwner,[.16,.48,.12],M.steel,[x,0,.6]);
    const patch=F.patchPanel(network,[0,2.55,0]),recorder=F.server(network,'operations-event-recording',[0,.25,0],.9,true);recorder.node.name='event-recorder-hardware';
    const ups=assembly(power,'occ-uninterruptible-power',[0,1.05,0]),unit=F.powerUnit(ups);unit.node.name='ups-conversion-and-storage';
    box(ups,[2.72,.08,1.38],P.frame,[0,-.5,0]);
    const displayOwner=assembly(power,'occ-display-controller',[0,3.05,.05]),controller=pictureDistributor(displayOwner);
    box(displayOwner,[.92,.035,.68],P.frame,[0,-.15,0]);
    const supply=part(power,'occ-cable-route');for(const yy of [1.2,3,4.7])cable(supply,[[1.05,.55,-.4],[1.12,yy,-.5],[.35,yy,-.5]],M.copper,.035);
    cable(network,[[-1.1,4.6,.65],[-1.24,4.3,1.02],[-.8,3.5,.65]],P.cyan,.025);cable(network,[[.6,3.5,.65],[1.12,3.1,1.03],[.7,2.55,.75]],P.amber,.025);
    return {node:p,a,b,recorder,sw,gateway,patch,ups,unit,set(){
      a.state.set(true);b.state.set(true);recorder.state.set(true);controller.active.set(true);
    }};
  }
  function cableTray(parent,points){
    const p=assembly(parent,'occ-cable-route');
    for(let i=1;i<points.length;i++){
      const a=new THREE.Vector3(...points[i-1]),b=new THREE.Vector3(...points[i]),mid=a.clone().add(b).multiplyScalar(.5),delta=b.clone().sub(a),length=delta.length();
      const rail=group(p,'cable-tray-section',mid.toArray());rail.rotation.y=-Math.atan2(delta.z,delta.x);box(rail,[length,.06,.38],P.frame);
      for(const z of [-.18,.18])box(rail,[length,.15,.025],M.steel,[0,.065,z]);
      for(const z of [-.08,0,.08])box(rail,[length,.025,.025],z?P.dark:M.copper,[0,.052,z]);
    }return p;
  }
  if(id==='operations-centre'){
    const envelope=group(root,'occ-overview-layers');
    const physical=group(envelope,'occ-equipment-layout');
    const room=assembly(physical,'operations-centre');floor(room,18,12.6);
    const exhibit=assembly(envelope,'operations-centre');
    exhibit.name='occ-room-exhibit';
    const ref=['N-JST-ROOM-CUES','N-NR-NOC','N-CR-RCC'];
    E.inspect(exhibit,'Control room exhibit',{sources:ref,description:'An original room composed to show the separation between local and shared information. Furniture appearance is photo-informed.'});
    const graphite=mat(0x333843,.74,.18),ink=mat(0x1f2537,.59,.19),oak=mat(0xcaa577,.66,.09);
    const fabric=mat(0x70798d,.92,.05),soft=mat(0xafbacd,.92,.08),alum=mat(0x8894a8,.67,.27),glass=mat(0xa7bbd2,.49,.17);
    const lamp=new THREE.MeshStandardMaterial({color:0xf3e8d6,emissive:0xe7f1ff,emissiveIntensity:.55,roughness:.4});
    const monitorField=new THREE.MeshBasicMaterial({color:0x31465e}),indigo=new THREE.MeshBasicMaterial({color:0x7591bb}),slate=new THREE.MeshBasicMaterial({color:0x52757c});
    box(exhibit,[18,.16,12.6],fabric,[0,-.08,0]);
    for(let x=-8.4;x<8.9;x+=.7)box(exhibit,[.01,.009,12.53],graphite,[x,.002,0]);
    for(let z=-5.6;z<6;z+=.7)box(exhibit,[17.93,.008,.013],graphite,[0,.003,z]);
    const wall2=E.inspect(part(exhibit,'occ-shared-display',[-3.1,0,-4.5]),'Shared display wall',{sources:ref});
    box(wall2,[9.6,4.22,.24],soft,[0,2.11,-.24]);
    box(wall2,[7.94,2.65,.27],ink,[0,2.54,0]);
    function panel(parent,x,y,z,w,h,index,shared=false){
      const panel=group(parent,'occ-abstract-panel',[x,y,z]);panel.userData.decorativeScreen=true;
      box(panel,[w,h,.079],ink);box(panel,[w-.045,h-.045,.013],monitorField,[0,0,.045]);
      // Abstract columns only: no real displays, text, routes or control state.
      for(let i=0;i<(shared?7:4);i++){
        const bw=w/(shared?9:6),height=h*(.18+((i*11+index*3)%9)*.046);
        box(panel,[bw*.59,height,.009],i%2?indigo:slate,[-w*.34+i*bw,-h*.27+height*.5,.057]);
      }
      return panel;
    }
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)panel(wall2,(i-1)*2.51,2.0+j*1.12,.16,2.47,1.08,i+j*3,true);
    for(const side of [-1,1])for(let i=0;i<4;i++)box(wall2,[.038,3.65,.12],alum,[side*(4.09+i*.17),1.91,-.08]);
    const positions=CONTROL_DESK_LAYOUT.map(d=>({...d,at:[d.x-3.2,0,d.z+.45]}));
    for(const {id:position,label,at} of positions){
      const desk=E.inspect(part(exhibit,'occ-console',at),label+' desk and local task monitors',{sources:ref});
      desk.userData.consoleRole=position;
      desk.scale.set(.86,.86,.86);
      const shape=new THREE.Shape();shape.moveTo(-2.13,-.49);
      shape.quadraticCurveTo(0,-.87,2.13,-.49);shape.lineTo(2.13,.69);
      shape.quadraticCurveTo(0,.29,-2.13,.69);shape.closePath();
      // Invert the planar profile as it rotates to horizontal.
      const top=mesh(desk,new THREE.ExtrudeGeometry(shape,{depth:.068,bevelEnabled:true,bevelThickness:.017,bevelSize:.022,bevelSegments:2,curveSegments:20}),oak,[0,1.04,0],[-Math.PI/2,0,0]);
      top.name='occ-curved-work-edge';
      for(const x of [-1.77,1.77]){
        box(desk,[.15,1.05,.64],graphite,[x,.535,.02]);box(desk,[.24,.055,.92],ink,[x,.056,.03]);
        box(desk,[.37,.66,.46],graphite,[x*.66,.38,-.19]);
      }
      box(desk,[3.6,.29,.14],graphite,[0,.83,-.35]);
      const bank=E.inspect(part(desk,'occ-task-display'),'Local monitor bank',{sources:ref});
      for(let i=0;i<3;i++){
        const x=(i-1)*1.11,z=.0-Math.abs(i-1)*.10;
        const screen=panel(bank,x,1.52,z,1.035,.57,i);screen.rotation.y=(1-i)*.20;
        box(bank,[.075,.32,.08],alum,[x,1.25,z-.07]);box(bank,[.27,.035,.23],ink,[x,1.12,z+.05]);
      }
      box(desk,[.62,.03,.205],ink,[-.20,1.13,.42]);
      box(desk,[.10,.032,.16],ink,[.40,1.13,.40]);chair(desk,[0,0,1.48]);
      for(const x of [-1.05,1.05])cylinder(exhibit,.014,.68,alum,[at[0]+x,3.54,at[2]-.05],null,8);
      roundedPanel(exhibit,3.12,.09,.41,alum,[at[0],3.2,at[2]-.05],.038);
      box(exhibit,[2.94,.013,.32],lamp,[at[0],3.147,at[2]-.05]);
    }
    for(let i=0;i<7;i++){
      box(exhibit,[.12,3.95,.09],ink,[-8.81,2,-3.59+i*1.10]);
      box(exhibit,[.065,2.73,1.02],glass,[-8.87,2.52,-3.04+i*1.10]);
    }
    box(exhibit,[.13,1.17,9.15],soft,[-8.82,.62,-.1]);
    box(exhibit,[.16,.08,9.12],alum,[-8.82,1.21,-.1]);
    const enclosure=group(room,'room-cutaway-enclosure');box(enclosure,[18,3.6,.12],P.pale,[0,1.8,-6.3]);box(enclosure,[.12,3.6,12.6],P.pale,[-9,1.8,0]);shell(enclosure);separate(enclosure,[0,.6,-.5],'Room enclosure');
    const wall=sharedWall(room,[-3.1,0,-4.5],.95);
    const desks=positions.map(({id:position,label,at})=>{
      const desk=consoleAssembly(room,at,.78,{mode:position,remote:true});
      desk.node.userData.consoleRole=position;
      E.inspect(desk.node,label+' desk',{sources:ref});
      return desk;
    });
    const technical=systems(room,{at:[5.5,0,-1.8],scale:.53});
    const boundary=group(room,'technical-room-boundary');box(boundary,[.13,1,8.8],P.frame,[2.45,.5,-1.6]);for(const z of [-4.6,2.1])box(boundary,[.12,3.5,.12],P.frame,[2.45,1.75,z]);
    cableTray(room,[[5.5,.1,2.0],[1.2,.1,2.0],[1.2,.1,-2.2],[-5.7,.1,-2.2]]);
    const perimeter=group(exhibit,'technical-room-glazing');
    for(const z of [-4.2,2.65])box(perimeter,[.11,3.28,.11],ink,[2.45,1.64,z]);
    box(perimeter,[.10,.82,6.85],graphite,[2.45,.41,-.775]);
    box(perimeter,[.09,.11,6.85],alum,[2.45,.87,-.775]);
    for(const x of [3.75,5.5,7.25]){
      box(exhibit,[1.32,2.7,1.02],graphite,[x,1.35,-1.8]);
      for(let shelf=0;shelf<9;shelf++)box(exhibit,[1.14,.028,.025],alum,[x,.32+shelf*.23,-1.283]);
    }
    updates.push(s=>{const view=s.variant==='room';exhibit.visible=view;physical.visible=!view;desks.forEach(d=>d.set());wall.set();technical.set();});
  }else if(id==='occ-equipment'){
    const room=assembly(root,'operations-equipment-room');floor(room,14.7,8.1);
    const technical=systems(room,{at:[1.2,0,-.75]}),console=consoleAssembly(room,[-5.2,0,1.8],.58,{remote:true});
    cableTray(room,[[-5.2,.13,.3],[-5.2,.13,-2.2],[4.4,.13,-2.2]]);
    updates.push(()=>{technical.set();console.set();});
  }else{
    const workplace=id==='occ-workplace',legacy=id==='occ-incident';
    const environment=assembly(root,'occ-workplace-environment');floor(environment,8.8,6.8);
    const reference=workplace?buildReferenceConsole(root,api,E):null;
    const variants=group(environment,'fixed-workplace-equipment'),desks={};
    for(const mode of workplace?['task','shared']:['shared']){const g=group(variants,'workplace-arrangement-'+mode);desks[mode]=consoleAssembly(g,[0,0,.45],1,{remote:mode==='shared'});}
    const wall=sharedWall(environment,[0,0,-2.85],.72);
    const light=group(environment,'room-lighting-and-enclosure');E.inspect(light,'Room lighting and enclosure',{sources:['OC02','OC06']});for(const x of [-3.9,3.9]){box(light,[.1,3.6,.1],P.frame,[x,1.8,-1.8]);box(light,[.75,1.8,.12],P.muted,[x,2.1,-1.9]);}box(light,[7.9,.1,.25],P.pale,[0,3.6,-1.8]);
    updates.push(s=>{
      const referenceView=workplace&&['room-reference','seat-reference'].includes(s.variant);
      if(reference)reference.visible=referenceView;
      environment.visible=!referenceView;
      const mode=workplace&&s.variant!=='shared'?'task':'shared';
      for(const [key,d]of Object.entries(desks)){d.node.parent.visible=key===mode;d.set();}
      wall.node.visible=workplace&&mode==='shared';wall.set();
    });
  }
  registerAnimator(s=>{for(const update of updates)update(s);});
  for(const update of updates)update({phase:0,variant:id==='occ-workplace'?'task':id==='occ-equipment'?'normal':'traffic'});
  return root;
}

