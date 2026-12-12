// Each location owns one stack. Route in the corridors between stacks, never
// from centre to centre through an intervening device. A numbered badge belongs
// to one path, including when two paths exchange information in opposite ways.
const cell=384, margin=58, card=cell-2*margin, gap=50;
const byIndex=(a,b)=>a.idx-b.idx;
const key=(a,b)=>[a,b].sort().join(':');
const offset=(i,n,step)=>(i-(n-1)/2)*step;
const group=(list,by)=> {
  const groups=new Map();
  for(const entry of list){
    const k=by(entry);
    if(!groups.has(k))groups.set(k,[]);
    groups.get(k).push(entry);
  }
  return groups;
};
export function layoutTopology(topology){
  const locations=group(topology.nodes,n=>n.location);
  const columns=Math.min(3,locations.size);
  const rows=Math.ceil(locations.size/columns);
  const zones=[],positions=new Map(),width=columns*cell;
  const h=topology.nodes.some(n=>n.status)?144:120;
  let top=0;
  for(let row=0;row<rows;row++){
    const stacks=[...locations].slice(row*columns,(row+1)*columns);
    const count=Math.max(...stacks.map(([,nodes])=>nodes.length));
    const height=86+count*h+(count-1)*gap;
    stacks.forEach(([label,nodes],i)=>{
      const col=row%2?columns-i-1:i;
      const x=col*cell;
      zones.push({x:x+18,y:top+8,w:cell-36,h:height-8,label});
      nodes.forEach((n,index)=>positions.set(n.id,{x:x+margin,y:top+58+index*(h+gap),w:card,h,col,row,index}));
    });
    top+=height+12;
  }
  const links=topology.edges.map((edge,idx)=>{
    const a=positions.get(edge.from), b=positions.get(edge.to);
    const type=a.col===b.col?(a.row!==b.row?'tier':Math.abs(a.index-b.index)===1?'vertical':'bypass')
      :Math.abs(a.col-b.col)>1?'around':a.y===b.y?'direct':'elbow';
    return {edge,idx,a,b,type};
  });

  // Reserve separate side ports for everything in the same corridor at one
  // height. Direct connections need horizontal space for the number and arrows.
  const sidePorts=[];
  const side=(link,node,sign)=>{
    const p={link,node,x:node.x+(sign>0?card:0),sign,bay:node.col+(sign>0?1:0)};
    sidePorts.push(p);
    return p;
  };
  for(const l of links){
    const {a,b,type}=l;
    if(type==='bypass'){
      const sign=a.col===columns-1?1:-1;
      l.start=side(l,a,sign);l.end=side(l,b,sign);
    }else if(type==='direct'||type==='elbow'){
      const sign=Math.sign(b.col-a.col);
      l.start=side(l,a,sign);l.end=side(l,b,-sign);
    }
  }
  for(const ports of group(sidePorts,p=>p.bay+':'+p.node.y).values()){
    const paths=[...new Set(ports.map(p=>p.link))];
    // Place stems aimed upward above straight paths and those aimed down below.
    const opposite=l=>(l.a.y===ports[0].node.y?l.b:l.a).y;
    paths.sort((a,b)=>opposite(a)-opposite(b)||byIndex(a,b));
    for(const p of ports)p.y=p.node.y+h/2+offset(paths.indexOf(p.link),paths.length,Math.min(28,(h-32)/Math.max(1,paths.length-1)));
  }

  for(const stack of group(links.filter(l=>l.type==='bypass'||l.type==='elbow'),l=>l.start.bay).values()){
    // Order the lanes by their left and then right endpoint to avoid loops.
    const left=l=>l.start.x<l.end.x?l.start:l.end;
    const right=l=>l.start.x<l.end.x?l.end:l.start;
    stack.sort((a,b)=>left(b).y-left(a).y||right(a).y-right(b).y);
    stack.forEach((l,i)=>{
      const bay=l.start.bay;
      l.lane=bay*cell+(bay===0?18:bay===columns?-18:0)+offset(i,stack.length,24);
    });
  }
  const outside=links.filter(l=>l.type==='around');
  const pairs=group(links,l=>key(l.edge.from,l.edge.to));
  const lines=links.map(l=>{
    const {a,b,type,start,end}=l;
    const pair=pairs.get(key(l.edge.from,l.edge.to));
    const n=pair.indexOf(l);
    const shift=offset(n,pair.length,34);
    let pts;
    if(type==='tier'||type==='vertical'){
      const down=b.y>a.y;
      // Across tiers, pass to the right of the next location's heading.
      const x=a.x+(type==='tier'?card-34:card/2)+shift;
      pts=[[x,a.y+(down?h:0)],[x,b.y+(down?0:h)]];
    }else if(type==='around'){
      const y=top+12+outside.indexOf(l)*36;
      const enter=p=>{
        if(p.row===0&&p.y+h<Math.max(...[...positions.values()].filter(q=>q.col===p.col).map(q=>q.y+q.h))){
          const sign=p.col===0?-1:1;
          return [[p.x+(sign>0?card:0),p.y+h/2],[sign>0?width-16:16,p.y+h/2],[sign>0?width-16:16,y]];
        }
        const x=p.x+card/2+shift;
        return [[x,p.y+h],[x,y]];
      };
      pts=[...enter(a),...enter(b).reverse()];
    }else if(type==='direct'){
      pts=[[start.x,start.y],[end.x,end.y]];
    }else{
      pts=[[start.x,start.y],[l.lane,start.y],[l.lane,end.y],[end.x,end.y]];
    }
    const segments=pts.slice(1).map(([x,y],i)=>{
      const [x0,y0]=pts[i];
      return {x0,y0,x,y,len:Math.abs(x-x0)+Math.abs(y-y0)};
    });
    return {pts,segments};
  });
  // A crossing is not a junction. Keep label circles off all other strokes.
  const badges=[];
  for(const line of lines){
    const other=lines.filter(e=>e!==line).flatMap(e=>e.segments);
    const options=[];
    for(const s of line.segments){
      for(const f of [.5,.38,.62,.25,.75,.15,.85]){
        const x=s.x0+(s.x-s.x0)*f,y=s.y0+(s.y-s.y0)*f;
        const clearance=Math.min(s.len*Math.min(f,1-f),...other.map(p=>Math.hypot(
          Math.max(0,Math.min(p.x,p.x0)-x,x-Math.max(p.x,p.x0)),
          Math.max(0,Math.min(p.y,p.y0)-y,y-Math.max(p.y,p.y0)))),
          ...badges.map(b=>Math.hypot(x-b.x,y-b.y)-12));
        options.push({x,y,score:Math.min(clearance,30)-Math.abs(.5-f)*3});
      }
    }
    line.badge=options.sort((a,b)=>b.score-a.score)[0];
    badges.push(line.badge);
  }
  return {zones,positions,width,height:top+(outside.length?36*outside.length:0),lines};
}
