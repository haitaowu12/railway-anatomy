import {journey,format} from './lab-data.js';

// Each combination explicitly redefines its boundary. Keep the original lab
// unchanged so the effect of carrying a different upstream value is visible.
const joins={
  traction:['transformer-taps','bridge-mean',(a,b,x,y)=>{
    const v=a.calc(x);
    return ['Use the transformer output',format(v)+' V AC × √2 × cos('+y+'°) = '+format(v*Math.SQRT2*Math.cos(y*Math.PI/180))+' V at this instant.',
      'Substitute the secondary line voltage for the original 550 V. Keep the bridge and source ideal. This value is one point on the waveform.'];
  }],
  movement:['section-passage','position-drift',(a,b,x,y)=>{
    const seconds=a.calc(x);
    return ['Drift over the measured passage',format(seconds)+' s of uncorrected travel gives '+format(b.calc(seconds))+' m of position error.',
      'Apply the same acceleration bias for the complete passage instead of the chosen '+y+' s. The reference motion stays at constant speed.'];
  }],
  passenger:['arrive-on-foot','lift-batch',(a,b,x,y)=>{
    const time=a.calc(x)-b.calc(y);
    return ['Move the rendezvous to the lift',format(a.calc(x))+' s at the gates − '+format(b.calc(y))+' s waiting = '+format(time)+' s remaining.',
      'Assume the lift is beside the gate with no intervening delay. '+(time<0?'The deadline passes before boarding.':'The margin excludes the ride, assistance and onward travel.')];
  }],
  maintenance:['release-dossier','return-window',(a,b,x,y)=>{
    const missing=a.calc(x),slack=b.calc(y);
    return ['Check the record before scheduling',missing?format(missing)+' missing categories. The time available for a complete review is unknown.':format(slack)+' min of slack with all categories represented.',
      'Assume the same job. '+(missing?'The planning calculation presumes complete records. It cannot establish a return time here.':'Category coverage alone establishes neither the quality of evidence nor authorization.')];
  }],
  reporting:['link-serialization','gateway-age',(a,b,x,y)=>{
    const total=y+a.calc(x)/1000;
    return ['Add the switch queue once',format(total)+' s combined delay → '+format(b.calc(total))+' s sample age.',
      'Treat the selected delay as all other delays. Add the queue time to each message. Just missing a sampling boundary can change the most recent available observation by a full interval.'];
  }],
  environment:['duct-traverse','hall-balance',(a,b,x,y)=>{
    const flow=a.calc(x);
    return ['Carry the measured flow to the hall',format(flow)+' m³/s delivered → '+format(b.calc(flow))+' °C at equilibrium.',
      'Assume all measured supply reaches the same hall without leakage or branching. Keep the original 12 kW gain and 18 °C supply.'];
  }]
};
export function joint(lab,run,x){
  const [first,second,fn]=joins[lab.chain];
  const rows=journey(lab.chain),a=rows.find(e=>e.id===first),b=rows.find(e=>e.id===second);
  if(rows.indexOf(lab)<rows.indexOf(b))return;
  const value=e=>e===lab?x:run[rows.indexOf(e)]??e.start;
  const saved=e=>e===lab?'current':run[rows.indexOf(e)]==null?'starting':'recorded';
  return {description:fn(a,b,value(a),value(b)),inputs:[a,b].map(e=>({id:e.id,label:e.control,value:format(value(e))+' '+e.unit,state:saved(e)}))};
}
