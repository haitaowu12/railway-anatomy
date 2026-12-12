import {taskFor} from './facility-exercises.js';

export function readValue(c,value){
  const n=Number(value);
  const lo=c.min??0,hi=c.max??(c.choices.length-1);
  if(value==null||value===''||!Number.isFinite(n)||n<lo||n>hi)return c.start;
  const k=(n-lo)/(c.step||1);
  return Math.abs(k-Math.round(k))<1e-8?n:c.start;
}

// A case can show a measured illustration on static equipment when no journey
// represents that observation. Do not invent a trip, hold or release.
export function casePlace(c,value){
  const n=readValue(c,value);
  const site=c.sites[0],item=c.focus,variant=site==='station'?'underground':'default';
  const [level,condition,note]={
    freshness:[6,n>5?1:0,n>5?'Compare a stale indication with the lost-link example. Age alone cannot diagnose why reports stopped.':'The source meets the example age limit. Agreement still depends on one gateway.'],
    supply:[3,0,'The board locates the measured branch. The meter diagram carries your readings. A fan status alone cannot distinguish a supply loss from a reporting loss.'],
    access:[6,1,'The primary lift remains unavailable. This model shows the local diversion. Your timing calculation concerns assistance at the replacement station.'],
    air:[n>0?6:4,0,n>0?'Compare the exhaust direction with your reading. The markers show the path, without representing the measured speed.':'Inspect the fan section alongside the measured direction. The normal exhaust journey would not represent this reading.'],
    allocation:[6,0,'The completed inspection reaches the work record. The proposed duty is a separate planning check. The later departure in the generic journey assumes its own accepted duty.'],
    water:[3,0,'The treatment equipment separates the streams. The meter diagram shows your water balance. Changing reuse alone does not establish a treatment failure.']
  }[c.id];
  const time=level===6?taskFor(site,item,variant).time:0;
  const route=[site,level,variant,condition,time,item].join('/');
  return {n,site,level,variant,condition,time,item,route,note};
}

export function caseModelUrl(c,n,origin=''){
  const a=casePlace(c,n),q=new URLSearchParams({trial:c.id,value:a.n});
  if(origin)q.set('via',origin);
  return './facilities.html?'+q+'#'+a.route;
}

export function safeOrigin(value){
  return /^[a-z0-9-]+\/[1-6]\/[a-z0-9-]+\/[012]\/\d{1,4}(\/[a-z0-9-]+)?$/.test(value)?value:'';
}
