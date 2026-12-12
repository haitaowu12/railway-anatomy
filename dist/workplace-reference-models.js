// Published exterior geometry and visible furniture relationships only.
// No actual equipment payload, room plan or operational display is reproduced.
export const VX_IT_5310118=Object.freeze({width:.6,height:2,depth:1.2,railSpacing:.465,levelSpacing:.720,units:42,unitPitch:.04445});
export const CONTROL_DESK_LAYOUT=Object.freeze([
  {id:'traffic',label:'Traffic supervision',x:-2.5,z:-1.05},
  {id:'power',label:'Traction power',x:2.5,z:-1.05},
  {id:'station',label:'Station systems',x:-2.5,z:2.85},
  {id:'comms',label:'Operational communications',x:2.5,z:2.85},
]);
export function buildReferenceRack(parent,api,E){
  const {THREE,group,part,box,cylinder,tube,mat}=api;
  const source=['N-VX-5310118'],mark=(p,name,label,description,refs=source)=>E.inspect(group(p,name),label,{description,sources:refs});
  const root=E.inspect(part(parent,'telecom-rack'),'Rittal VX IT 5310.118',{description:'42U enclosure with one vented front door and two vented rear leaves. The installed equipment is illustrative.',sources:source});
  root.name='vx-reference-rack';root.scale.setScalar(2.5);root.userData.explorationAssembly='telecom-rack';
  const {width:w,height:h,depth:d,railSpacing,levelSpacing,units,unitPitch}=VX_IT_5310118;
  const textured=mat(0x536579,.65,.22), graphite=mat(0x354152,.64,.18), steel=mat(0xc5ced7,.42,.5), vents=mat(0x879eb5,.58,.42), amber=mat(0xffbd54,.56,.14), violet=mat(0xc4adff,.58,.12);
  const led=new THREE.MeshBasicMaterial({color:0xf2c081});
  const frame=mark(root,'vx-frame','42U cabinet and side panels','The cabinet has nominal 600 × 2000 × 1200 mm outside dimensions.');
  for(const y of [.035,h-.035])box(frame,[w,.07,d],textured,[0,y,0]);
  const sidePanels=[-.286,.286].map((x,i)=>{
    const panel=mark(frame,'vx-side-'+i,'Side panel','The cutaway removes this side panel, leaving the hinged doors and equipment in place.');
    box(panel,[.028,h-.14,d-.038],graphite,[x,h/2,0]);return panel;
  });
  for(const x of [-.257,.257])for(const z of [-.55,.55])cylinder(frame,.022,.025,steel,[x,-.012,z],null,12);
  const rails=mark(root,'vx-mounting-levels','Front and rear mounting levels','465 mm across the fastener centres; 720 mm between the illustrated mounting levels.');
  for(const x of [-railSpacing/2,railSpacing/2])for(const z of [-levelSpacing/2,levelSpacing/2]){
    box(rails,[.022,units*unitPitch,.037],steel,[x,1,z]);
    for(let u=0;u<units;u++)box(rails,[.007,.009,.039],graphite,[x,1+(u-20.5)*unitPitch,z]);
  }
  const entry=mark(root,'vx-top-entry','Top cable entry','The technical drawing shows cable entry through the cabinet roof.');
  for(const x of [-.17,.17]){
    box(entry,[.137,.008,.22],steel,[x,h+.002,-.34]);
    for(let i=0;i<9;i++)box(entry,[.115,.012,.007],graphite,[x,h+.006,-.42+i*.02]);
  }
  function door(name,label,x,z,span,sign){
    const p=mark(root,name,label,sign===1?'A single vented front leaf.':'Two individually hinged vented leaves form the rear closure.');
    p.position.set(x,.04,z);
    const leaf=group(p,'vx-door-leaf',[span/2,.96,0]),ww=Math.abs(span),ventWidth=sign===1?.42:.198;
    for(const y of [-.93,.93])box(leaf,[ww,.058,.028],textured,[0,y,0]);
    for(const dx of [-ww/2+.022,ww/2-.022])box(leaf,[.044,1.83,.028],textured,[dx,0,0]);
    const grille=group(leaf,'vx-vent-grille');
    box(grille,[ventWidth+.012,1.82,.008],graphite);
    for(let i=0;i<58;i++)box(grille,[ventWidth,.008,.012],vents,[0,-.885+i*.031,sign*.008]);
    for(let i=0;i<(sign===1?12:5);i++)box(grille,[.004,1.8,.011],vents,[-ventWidth*.46+i*(ventWidth*.92)/(sign===1?11:4),0,sign*.012]);
    const handle=span/2-Math.sign(span)*.024;
    box(leaf,[.025,.13,.017],steel,[handle,.04,sign*.026]);
    box(leaf,[.016,.10,.013],graphite,[handle,.04,sign*.038]);
    for(const y of [.17,1.72])cylinder(p,.013,.08,steel,[0,y,0],null,10);
    return p;
  }
  const front=door('vx-front-door','Vented front door',-.28,.596,.56,1);
  const rearLeft=door('vx-rear-left','Rear left leaf',-.28,-.596,.279,-1);
  const rearRight=door('vx-rear-right','Rear right leaf',.28,-.596,-.279,-1);
  const payload=mark(root,'vx-teaching-payload','Illustrative rack equipment','Example patch panel, switch, blanks and power equipment; payload and cable routing are not specified by the Rittal cabinet drawing.',['CM04','F19']);
  for(const [name,y,hh] of [['Patch panel',1.72,.044],['Access switch',1.55,.044],['Blanking plate',1.36,.133],['Power chassis',.29,.133]]){
    const id={'Patch panel':'fiber-patch-panel','Access switch':'network-switch','Power chassis':'communications-power'}[name];
    const m=id?E.inspect(part(payload,id),name,{sources:['CM04','F19'],description:'Illustrative hardware mounted across the front rails.'}):mark(payload,'vx-blanking-plate',name,'Closes unused mounting space.',['CM04','F19']);
    m.name='vx-'+name.toLowerCase().replaceAll(' ','-');
    box(m,[.481,hh,.022],name==='Blanking plate'?graphite:steel,[0,y,.368]);
    if(name!=='Blanking plate'){
      box(m,[.424,hh*.91,.61],graphite,[0,y,.048]);box(m,[.34,hh*.62,.012],textured,[0,y,.383]);
      for(let i=0;i<10;i++)box(m,[.018,.015,.007],i===9?led:graphite,[-.147+i*.028,y,.392]);
    }
  }
  const cabling=mark(payload,'vx-teaching-cables','Illustrative cable dressing','Data enters at the top and dresses down one side. A separate illustrative power route stays alongside the opposite rail.',['CM04','F19']);
  for(let i=0;i<4;i++)tube(cabling,[[-.17+i*.012,1.96,-.34],[-.215+i*.008,1.71,-.26],[-.22+i*.008,1.06+i*.08,-.28],[-.08+i*.025,1.53,-.28]],.006,violet,{segments:16});
  tube(cabling,[[.18,.29,-.275],[.23,.42,-.27],[.23,1.22,-.33],[.19,1.55,-.259]],.008,amber,{segments:14});
  for(let i=0;i<3;i++)tube(cabling,[[-.13+i*.035,1.72,.40],[-.13+i*.035,1.68,.46],[-.135+i*.035,1.585,.46],[-.134+i*.035,1.55,.40]],.004,violet,{segments:14});
  return {root,pose(side,phase,cutaway){
    const eased=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t);};
    front.rotation.y=-1.56*eased(side==='front'?phase:0);
    rearLeft.rotation.y=1.56*eased(side==='rear'?phase:0);
    rearRight.rotation.y=-1.56*eased(side==='rear'?(phase-.22)/.78:0);
    sidePanels[0].visible=!cutaway||side==='front';sidePanels[1].visible=!cutaway||side==='rear';
  }};
}

export function buildReferenceConsole(parent,api,E){
  const {THREE,part,group,box,cylinder,mesh,tube,mat}=api;
  const refs=['N-NR-NOC','N-CR-RCC'],root=E.inspect(part(parent,'occ-console'),'Reference-led control desk',{sources:refs,description:'A synthetic workplace showing the relationship between task monitors, a shared wall and an operator position.'});
  root.name='noc-reference-console';root.userData.explorationAssembly='occ-console';
  const mark=(p,id,label,description)=>E.inspect(group(p,id),label,{sources:refs,description});
  const navy=mat(0x282d3a,.7,.14), oak=mat(0xaf8b68,.7,.08), textile=mat(0x636b81,.92,.02), warmGrey=mat(0xa99e92,.92,.04), alloy=mat(0x858b98,.44,.42), white=mat(0xe1d9ce,.75,.08), black=mat(0x19202d,.53,.26);
  const glow=new THREE.MeshBasicMaterial({color:0xe4a760}), ice=new THREE.MeshBasicMaterial({color:0x83aec8}), soft=new THREE.MeshBasicMaterial({color:0xa79ed0});
  box(root,[7.5,.16,6.4],warmGrey,[0,-.08,0]);
  for(let x=-3.45;x<3.6;x+=.6)box(root,[.008,.008,6.38],textile,[x,.003,0]);
  for(let z=-3;z<3.1;z+=.6)box(root,[7.48,.008,.008],textile,[0,.004,z]);
  const wall=E.inspect(part(root,'occ-shared-display'),'Shared display wall',{sources:refs,description:'The shared wall is above and beyond the task monitors. Its drawn content is fictional and read-only.'});
  wall.name='noc-reference-wall';
  box(wall,[7.5,3.95,.135],navy,[0,1.97,-3.08]);
  for(const side of [-1,1])for(let i=0;i<7;i++)box(wall,[.034,3.69,.101],oak,[side*(2.58+i*.155),1.9,-2.98]);
  box(wall,[6.6,.048,.067],white,[0,3.65,-2.95]);
  function display(parent,w,h,x,y,z,i){
    const p=group(parent,'noc-display',[x,y,z]);
    box(p,[w,h,.085],black);box(p,[w-.055,h-.055,.013],navy,[0,0,.05]);
    const art=group(p,'noc-synthetic-screen');art.userData.decorativeScreen=true;
    box(art,[w*.86,.011,.009],ice,[0,h*.38,.064]);
    if(i%3===0){
      tube(art,[[-w*.4,-h*.2,.068],[-w*.22,-h*.2,.068],[-w*.04,h*.10,.068],[w*.37,h*.10,.068]],.009,soft,{segments:12});
      for(let j=0;j<6;j++)box(art,[.024,.025,.009],j%2?ice:glow,[-w*.36+j*w*.14,j<3?-h*.15:h*.10,.07]);
    }else if(i%3===1){
      for(let j=0;j<6;j++){const rh=h*(.13+(j*7%9)*.046);box(art,[w*.067,rh,.012],j%2?soft:ice,[-w*.35+j*w*.14,-h*.32+rh/2,.066]);}
    }else{
      for(let j=0;j<4;j++){box(art,[.04,.016,.008],j===1?glow:ice,[-w*.36,h*.2-j*h*.13,.068]);box(art,[w*(.45-j*.063),.012,.008],soft,[-w*.05,h*.2-j*h*.13,.066]);}
    }
    return p;
  }
  for(let j=0;j<2;j++)for(let i=0;i<3;i++)display(wall,1.54,.79,(i-1)*1.585,2.20+j*.827,-2.94,i+3*j);
  const desk=mark(root,'noc-task-desk','Task desk and local monitors','The near displays and input devices belong to the operator desk; they are distinct from the common wall.');
  // Bring the keyboard and local display tops down relative to the
  // fixed eye point. Shorten the legs so their feet still meet the floor.
  desk.position.y=-.31;
  box(desk,[4.35,.085,1.18],white,[0,1.08,.45]);
  box(desk,[4.14,.1,.14],oak,[0,1.056,1.033]);
  for(const x of [-1.84,1.84]){
    box(desk,[.103,.66,.25],alloy,[x,.68,.51]);box(desk,[.14,.08,1.03],navy,[x,.35,.51]);
  }
  box(desk,[3.6,.255,.068],navy,[0,.90,.029]);
  const monitors=E.inspect(part(desk,'occ-task-display'),'Local task monitors',{sources:refs,description:'The desk monitor bank is near the seated operator and below the shared wall.'});
  for(let i=0;i<3;i++){
    const x=(i-1)*1.04;
    display(monitors,1.01,.57,x,1.54,.27,i).rotation.y=(1-i)*.135;
    box(desk,[.067,.24,.063],alloy,[x,1.211,.21]);box(desk,[.37,.027,.25],navy,[x,1.14,.34]);
  }
  box(desk,[.69,.029,.24],black,[-.22,1.14,.78]);
  for(let i=0;i<12;i++)for(let j=0;j<4;j++)box(desk,[.041,.009,.043],alloy,[-.527+i*.056,1.159,.694+j*.056]);
  box(desk,[.18,.027,.22],navy,[.37,1.142,.78]);box(desk,[.14,.047,.18],black,[1.56,1.149,.73]);
  const chair=mark(root,'noc-operator-position','Operator position','Compare the room overview and the seated sightline without rearranging the desk or displays.');
  box(chair,[.57,.1,.53],textile,[0,.57,1.89]);box(chair,[.52,.58,.085],textile,[0,.87,2.15]);
  cylinder(chair,.057,.42,alloy,[0,.315,1.87],null,14);
  for(let i=0;i<5;i++){
    const leg=group(chair,'noc-chair-base',[0,.1,1.87]);leg.rotation.y=i*Math.PI*.4;box(leg,[.044,.036,.39],navy,[0,0,.19]);
    cylinder(leg,.045,.03,black,[0,-.025,.37],[0,0,Math.PI/2],12);
  }
  const aisle=mark(root,'noc-aisle','Clear aisle behind the desk','The section leaves floor space behind the seated position. No surveyed dimensions are implied.');
  for(const x of [-2.46,2.46])box(aisle,[.033,.014,2.37],oak,[x,.013,1.83]);
  return root;
}

export const CONTROL_WALL_LAYOUT=[['traffic','power','station'],['traffic','station','comms']];
export function drawControlGlyph(k,parent,w,h,type,ink){
  const color={steel:0x546973,pale:0xcde6eb};
  const line=(x,y,s,shade=ink)=>k.box(parent,[s,.017,.011],[x*w,y*h,.045],shade);
  line(0,.35,.85*w,color.steel);
  if(type==='traffic'){
    line(-.17,-.06,.42*w);line(.23,.08,.28*w);line(.04,-.22,.64*w,color.steel);
    const bend=line(.079,.01,.19*w);bend.rotation.z=.48;
    for(const [x,y] of [[-.30,-.06],[-.14,-.06],[.21,.08],[.33,.08]])k.box(parent,[.036,.039,.013],[x*w,y*h,.052],color.pale);
  }else if(type==='power'){
    line(0,-.07,.80*w,ink);
    for(let i=0;i<4;i++){
      const x=(i-1.5)*w*.18;
      k.box(parent,[.014,h*(i%2?.21:.38),.012],[x,-h*.07,.043],ink);
      k.box(parent,[.06,.05,.013],[x,h*(i%2?.09:-.26),.046],color.pale);
    }
  }else if(type==='station'){
    for(const x of [-.21,.19])for(const y of [-.12,.13]){
      k.box(parent,[w*.32,h*.16,.012],[x*w,y*h,.045],color.steel);
      k.box(parent,[.059,.028,.013],[(x-.09)*w,y*h,.055],ink);
    }
  }else{
    for(let j=0;j<4;j++){
      line(.05,.19-j*.13,w*(.50-j*.065));
      k.box(parent,[.039,.027,.014],[-w*.33,h*(.19-j*.13),.045],j===1?ink:color.steel);
    }
  }
}
