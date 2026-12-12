// One coordinate set for both facility scales, the route drawing and the travel checks.
// Coordinates are compressed teaching units, not a track design. Increasing z is
// toward the front of the model. Each list is ordered from the network toward a stop.
export const DEPOT_ROADS={H1:-15.76,H2:-12.74,W:-4.2,S1:-.8,S2:2.6,S3:6};
export const DEPOT_GATE=-42.5;
export const DEPOT_STOP=20.5;
export const DEPOT_ENTRY=-51.5;
const centre=DEPOT_ROADS.W;
const piece=(id,from,to,height,startsAtTurnout=false)=>{
  const n=typeof height==='number'?1:Math.ceil((to-from)/.4);
  const nodes=Array.from({length:n+1},(_,i)=>{
    const x=i===n?to:from+(to-from)*i/n;
    return [x,typeof height==='number'?height:height(x)];
  });
  return {id,nodes,startsAtTurnout};
};
const lead=piece('reception',DEPOT_ENTRY,-32,centre);
const waist=piece('shared',-32,-24,centre);
const wash=piece('W',-24,DEPOT_STOP,centre);
const segments=[lead,waist,wash];
const paths={W:[lead,waist,wash]};
// A ladder runs tangent after a short entry curve. Each peel-off flattens
// onto its own parallel straight. Only one physical pair of rails is drawn
// where several destination paths share a length of the ladder.
function ladder(prefix,stem,start,m,branches){
  const along=x=>centre+m*(x-start-2);
  const entry=piece(prefix+'-entry',start,start+4,x=>centre+m*(x-start)**2/8,true);
  const via=[...stem,entry];
  segments.push(entry);
  let cursor=start+4;
  for(const [id,fork] of branches){
    const tangent=piece(id+'-lead',cursor,fork,along);
    via.push(tangent);cursor=fork;
    const z=DEPOT_ROADS[id];
    const length=2*(z-along(fork))/m;
    const curve=piece(id+'-return',fork,fork+length,x=>z-m*(fork+length-x)**2/(2*length),id!==branches.at(-1)[0]);
    const road=piece(id,fork+length,DEPOT_STOP,z);
    segments.push(tangent,curve,road);
    paths[id]=[...via,curve,road];
  }
}
ladder('H',[lead],-32,-.7,[['H2',-20],['H1',-15.5]]);
ladder('S',[lead,waist],-24,.45,[['S1',-24+3.4/.45],['S2',-24+6.8/.45],['S3',-24+10.2/.45]]);
export const DEPOT_SEGMENTS=segments;
export const DEPOT_ROUTES=Object.fromEntries(Object.keys(DEPOT_ROADS).map(id=>[
  id,paths[id].flatMap(({nodes},i)=>i?nodes.slice(1):nodes)
]));

// Study time is a normalized playhead rather than a timetable or a speed limit.
// Values are vehicle centres in the same world frame as the route drawing.
export function depotPosition(variant,fraction) {
  const ease=t=>{const u=Math.min(1,Math.max(0,t));return u*u*(3-2*u);};
  if(variant==='reception')return -46.8+8.8*ease((fraction-.045)/.775);
  if(variant==='hall-arrival')return -11.1+14.6*ease(fraction/.86);
  if(variant==='dispatch')return 12-3.5*ease((fraction-.045)/.775);
  throw new RangeError('Unknown depot movement '+variant);
}
