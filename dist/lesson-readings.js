import {studyById} from './study-data.js';
import {readingPicksMarkup} from './reading-guides.js';

// Start with the focal concept, then test its limits at one connected interface.
// Both choices must come from the lesson's own component list.
const connections={
  'station-context':'station-scada',
  'accessible-journey':'access-assistance',
  'platform-zones':'platform-gap-detector',
  'station-announcements':'communications-power',
  'depot-journey':'depot-maintenance-release',
  'track-foundations':'track-formation',
  'rail-seat':'track-rail-pad',
  'point-proof':'track-point-detection',
  'four-rail-roles':'lim-primary',
  'turnout-wheels':'track-check-rail',
  'wheel-rail-response':'adhesion-brake',
  'infrastructure-follow-up':'route-work-boundary',
  'energy-journey':'rectifier',
  'linear-motor':'motor-slip',
  'braking-destinations':'regeneration',
  'onboard-services':'vehicle-battery',
  'electrification-chain':'study-return',
  'control-responsibilities':'ato',
  'cbtc-layers':'movement-authority',
  'detect-reference':'axle-counter',
  'odometry-error':'adhesion-contact',
  'seltrac-generations':'seltrac-loop',
  'etcs-supervision':'etcs-level-2',
  'communications-roles':'train-radio',
  'supervisory-boundaries':'power-scada',
  'fire-functions':'fire-detector',
  'ventilation-objectives':'tunnel-damper',
  'platform-feedback':'platform-gap-detector',
  'depot-energy':'depot-energy-isolation',
  'depot-water':'depot-water-recovery',
  'shared-dependencies':'dependency-network',
  'configuration-evidence':'change-requirement'
};
export const lessonTopics=t=>[t.component,connections[t.id]];
export function lessonReadings(t,parts,sources,escape){
  const steps=lessonTopics(t).map((id,i)=>{
    const study=studyById.get(id);
    return `<section><h4>${i?'Follow the connection':'Start here'} · ${escape(parts.get(id).label)}</h4>
      ${readingPicksMarkup([study.reading],sources,escape)}
      <a class="facility-study" href="./reading.html#concept-${id}">Try the component exercise →</a></section>`;
  });
  return '<details class="context-reading lesson-readings"><summary>Further reading for this lesson</summary>'+steps.join('')+'</details>';
}
