import assert from 'node:assert/strict';
import {JOURNEYS,tripKey,tripAt} from '../dist/journeys.js';
import {journeyFrame,studyFigure} from '../dist/journey-figures.js';
import {PASSAGE_EVENTS} from '../dist/detection-passage.js';
import {fitGeometry} from '../dist/depot-fit.js';

let steps=0,cases=0,moving=0,samples=0;
const invalid=/undefined|NaN|Infinity|\[object Object\]/;
for(const trip of JOURNEYS)for(const [i,step] of trip.stages.entries()){
  steps++;
  const choices=step.alt?[0,step.choices?1<<i:2]:[0];
  for(const branch of choices){
    const key=tripKey(trip.id,i,branch),scene=journeyFrame(key,0);
    assert.equal(tripAt(key).step.question,branch?step.alt.question:step.question);
    assert(studyFigure(key).includes('data-journey-figure="'+key+'"'));
    cases++;
    const positions=new Set();
    for(const f of [0,.12,.24,.45,.56,.61,.87,1,...scene.frames.map(a=>a[0])]){
      const {picture,caption}=journeyFrame(key,f);
      samples++;
      assert(f>=0&&f<=1,key);
      assert.match(picture,/^<svg role="img" aria-label=".+?" viewBox="0 0 340 156"/,key);
      assert(!invalid.test(picture+caption),key);
      assert(caption.length>=15,key);
      positions.add(picture);
    }
    if(scene.frames.length){
      if(!branch)moving++;
      assert(positions.size>1,key+' should change');
      assert(scene.frames.every(([f],j,a)=>!j||f>a[j-1][0]),key+' out of sequence');
    }
  }
}
assert.deepEqual([JOURNEYS.length,steps,cases,moving],[4,22,28,11]);
const fig=(key,f)=>journeyFrame(key,f).picture;
const counts=(key,f)=>[...fig(key,f).matchAll(/font-size="23"[^>]*>(\d+)<\/text>/g)].map(a=>+a[1]);
assert.deepEqual(counts('points.4.0',PASSAGE_EVENTS.firstOut),[2,1,1]);
assert.deepEqual(counts('points.4.0',1),[2,2,0]);
assert.deepEqual(counts('points.4.16',1),[2,1,1]);
for(const [f,status] of [[0,'A'],[.45,'Neither'],[1,'B']])assert(fig('points.1.0',f).includes('>'+status+'</text>'));
assert(fig('points.1.2',1).includes('>Neither</text>'));
assert.match(journeyFrame('traction.5.0',.7).caption,/stopped.*contact/);
assert.equal(new Set(journeyFrame('traction.1.0').frames.map(([f])=>journeyFrame('traction.1.0',f).caption)).size,6);
assert.match(journeyFrame('depot.0.0',.45).caption,/straddles/);
assert.match(journeyFrame('depot.2.0',.38).caption,/still outside/);
assert.deepEqual(fitGeometry('short',1).axles,fitGeometry('long',1).axles);
assert.match(fig('depot.3.0',1),/6 of 8 axle centres/);
assert.match(fig('depot.3.8',1),/8 of 8 axle centres/);
assert.equal(studyFigure('depot.1.0').match(/data-road=/g).length,6);
console.log('PASS',steps,'illustrated stages,',cases,'cases,',moving,'stages with shared playback and',samples,'drawing samples');
