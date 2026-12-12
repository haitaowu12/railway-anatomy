import {studies as power} from './depth-power.js';
import {studies as track} from './depth-track.js';
import {studies as train} from './depth-train.js';
import {studies as operations} from './depth-operations.js';
import {studies as station} from './depth-station.js';
import {studies as depot} from './depth-depot.js';

// Keep the authored records separate from the rendering and search layers.
export const studyById=new Map();
for(const pack of [power,track,train,operations,station,depot]){
  for(const [id,record] of Object.entries(pack)){
    if(studyById.has(id))throw Error('Repeated study '+id);
    const [input,mechanism,output,why,predict,result,evidence,source,question,lookFor,change]=record;
    studyById.set(id,{id,path:[input,mechanism,output],why,predict,result,evidence,reading:{source,question,lookFor},change});
  }
}
export function studySearch(id){
  const a=studyById.get(id);
  return a?[...a.path,a.why,a.predict,a.result,a.evidence,a.reading.question,a.reading.lookFor].join(' '):'';
}
