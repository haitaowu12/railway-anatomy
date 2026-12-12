// ContiTech DE202011110308U1 fig. 1. Radial coordinates are illustrative.
import {createEquipmentDetails} from './equipment-details.js';

export const SUSPENSION_VIEWS={'secondary-suspension':{camera:[1.8,1.12,5.8],target:[0,.87,0],distance:8}};
const SOURCE='N-AIRSPRING';
const STROKE=.22;
const SECTION=Math.PI;

export function buildSuspensionView(id,api){
  const {THREE,startModel,part,group,mat,mesh,box,cylinder,registerAnimator}=api;
  const E=createEquipmentDetails(api);
  const root=E.inspect(part(startModel(id),id),'ContiTech secondary spring section',{sources:[SOURCE]});
  root.userData.explorationAssembly=id;
  const fixed=group(root,'spring-fixed');
  const body=group(root,'spring-body-carrier',[0,1.19,0]);
  const steel=mat(0x687785,.42,.58), machined=mat(0xaab2bf,.34,.55), rubber=mat(0x303036,.77,.07), rubberCut=mat(0x46454b,.81,.05), buffCut=mat(0x937163,.74,.06);
  const buff=mat(0x6c5145,.71,.12), cut=mat(0x78818e,.63,.36);
  const section=(p,name,label,description,profile,material)=>{
    const n=E.inspect(group(p,name),label,{sources:[SOURCE],description});
    const points=profile.map(([r,y])=>new THREE.Vector2(r,y));
    const g=new THREE.LatheGeometry(points,48,Math.PI/2,SECTION);
    mesh(n,g,material);
    for(const side of [-1,1]){
      const face=new THREE.Shape(points.map(v=>new THREE.Vector2(side*v.x,v.y)));
      face.closePath();
      const cap=mesh(n,new THREE.ShapeGeometry(face),material===rubber?rubberCut:material===buff?buffCut:cut);
      cap.material.side=THREE.DoubleSide;
    }
    return n;
  };
  box(fixed,[2.05,.15,1.32],steel,[0,.075,-.06]);
  cylinder(fixed,.61,.075,machined,[0,.1875,0],null,48);
  const series=section(fixed,'spring-series-elastomer','Lower series elastomer','This rubber spring sits below the air chamber. Both support paths pass through it to the bogie. Its own compression is held fixed here.',[[0,.225],[.49,.225],[.572,.26],[.60,.35],[.57,.44],[.49,.475],[0,.475]],rubber);
  const rim=section(fixed,'spring-lower-rim','Bogie-side rim','Retains the lower bead. Its central seat faces the cover-mounted bump stop.',[[0,.475],[.52,.475],[.59,.485],[.62,.515],[.61,.565],[.50,.565],[.50,.55],[0,.55]],machined);
  const cover=section(body,'spring-cover-reservoir','Cover and auxiliary air volume','The upper cover moves with the carbody. The recesses either side of the stop are sections through one annular air volume connected to the bellows.',[[0,.20],[.73,.20],[.73,-.04],[.61,-.04],[.61,.13],[.21,.13],[.21,0],[0,0]],steel);
  box(body,[1.84,.10,1.02],steel,[0,.25,-.07]);
  for(const x of [-.65,.65])for(const z of [-.33,.12]){
    cylinder(body,.035,.11,machined,[x,.26,z],null,6);
    cylinder(fixed,.036,.10,machined,[x,.16,z],null,6);
  }
  const bumper=section(body,'spring-emergency-bumper','Cover-mounted bump stop','This design carries the rubber stop on the cover. When the gap closes, the stop bears on the rim. Figure 3 in the source shows a different design with the stop mounted below.',[[0,0],[.29,0],[.284,-.16],[.23,-.38],[.18,-.42],[0,-.42]],buff);
  const bellows=E.inspect(group(root,'spring-bellows'),'Rolling bellows',{sources:[SOURCE],description:'This flexible wall encloses the working volume. Its rolling lobe remains connected to both beads as the cover moves.'});
  const bellowsMesh=mesh(bellows,new THREE.LatheGeometry([],48),rubber);
  // Cap both cut edges of the moving lobe. The fixed and moving beads
  // must meet the rim and cover at every intermediate pose.
  const edges=[-1,1].map(side=>{
    const cap=mesh(bellows,new THREE.BufferGeometry(),rubberCut);
    cap.material.side=THREE.DoubleSide;
    return {side,cap};
  });
  let last;
  const witness=(name,color)=>{
    const g=group(root,name);
    const m=new THREE.MeshBasicMaterial({color,depthTest:true});
    for(let i=0;i<5;i++)cylinder(g,.026,.055,m,[0,0,.10],null,12).castShadow=false;
    return g;
  };
  const air=witness('spring-air-load-cue',0x6abafa);
  const emergency=witness('spring-stop-load-cue',0xffb168);
  const lower=witness('spring-common-load-cue',0xc1cad6);
  const pose=p=>{
    const u=Math.min(1,p/.8);
    const ratio=u*u*(3-2*u),contact=ratio===1;
    if(ratio===last)return;
    last=ratio;
    body.position.y=1.19-STROKE*ratio;
    const high=body.position.y-.04;
    const profile=[[.60,.545],[.63,.537],[.655,.51],[.70,.49],[.77,.52],[.825,.57],[.85,.64],[.845,.74],[.83,.84],[.80,.93],[.76,.986],[.73,1],[.69,1],[.66,1]]
      .map(([radius,f],i)=>new THREE.Vector2(radius, i<3?f:.51+(high-.51)*Math.max(0,Math.min(1,(f-.49)/.51))));
    const inner=profile.map(({x,y},i)=>{
      // Offset along the local normal, especially at the horizontal ends.
      const before=profile[Math.max(0,i-1)],after=profile[Math.min(profile.length-1,i+1)];
      const normal=new THREE.Vector2(before.y-after.y,after.x-before.x).normalize();
      return new THREE.Vector2(x,y).addScaledVector(normal,.027);
    });
    const all=[...profile,...inner.reverse(),profile[0]];
    for(const {side,cap} of edges){
      const section=new THREE.Shape(all.map(({x,y})=>new THREE.Vector2(side*x,y)));
      cap.geometry.dispose();
      cap.geometry=new THREE.ShapeGeometry(section);
    }
    bellowsMesh.geometry.dispose();
    bellowsMesh.geometry=new THREE.LatheGeometry(all,56,Math.PI/2,SECTION);
    const stops=[...air.children,...emergency.children,...lower.children];
    for(let i=0;i<5;i++){
      const t=(i+.5)/5;
      stops[i].position.set(.43,.55+(body.position.y+.13-.55)*t,.05);
      stops[5+i].position.set(0,.55+(body.position.y-.55)*t,.05);
      stops[10+i].position.set(0,.225+(.55-.225)*t,.05);
    }
    air.visible=!contact; emergency.visible=contact;
  };
  pose(0);
  registerAnimator(s=>pose(Math.max(0,Math.min(1,Number(s.phase||0)/5))));
  root.userData.functionalPaths=[
    {id:'normal-spring-support',label:'Normal air support',description:'Cover, enclosed air and lower rim act through the lower series elastomer.',steps:[{label:'Cover and auxiliary volume',nodeName:cover.name},{label:'Bellows / air volume',nodeName:bellows.name},{label:'Lower rim',nodeName:rim.name},{label:'Series elastomer',nodeName:series.name}],sources:[SOURCE]},
    {id:'alternate-spring-support',label:'Alternate bump-stop support',description:'After settlement, the cover bears on the rim through its internal elastomer stop. The lower series elastomer stays in the stack.',steps:[{label:'Cover',nodeName:cover.name},{label:'Internal stop',nodeName:bumper.name},{label:'Contact seat',nodeName:rim.name},{label:'Series elastomer',nodeName:series.name}],sources:[SOURCE]}
  ];
}
