# Station, guideway and ventilation models in v14

These are composite teaching scenes. Each cited precedent supports a particular relationship. None establishes the geometry, operating sequence, clearances, equipment specification or staffing of a particular railway. The drawings are unsuitable for design, inspection, evacuation or service release.

## What to follow

- At the station, follow the traveller through the gate and onto the paid landing. The paid crossing is below the elevated tracks and above both the underground and surface tracks. Watch the lift car and counterweight travel in opposite directions. When a lift is unavailable, compare the fare-line indication with the route actually taken. There is a separate staff entrance, access gallery and plant access. Trace the lighting feed and supply-air outlets to the spaces served.
- At boarding, watch the train doors clear the opening, the illustrative plate cross the gap and the traveller cross the threshold. The plate and sequence are assumptions for this exhibit. Local boarding arrangements vary.
- On the guideway, compare the elevated bearings and drainage collector, tunnel invert and walk lighting, and surface ballast and drainage outlet. Follow the load path from wheel to rail and support. The shoe has a separate contact surface. Compare the water observation with the position of the held train. A change in the observation alone cannot establish permission to move.
- At the ventilation shaft, follow the intake through the damper, past the fan hub and acoustic treatment to the outlet. Compare the request, blade position, fan motion and downstream observation. The question mark means that the model has no confirming observation yet. Only the normal and recovered sequences show confirmed outward flow. Direction, delay and the choice of observation point are illustrative. This exercise does not establish smoke control performance.

## Precedents and limits

| Evidence and locator | Relationship used | Limit |
| --- | --- | --- |
| [Crossrail, The Value of Common Design](https://learninglegacy.crossrail.co.uk/documents/the-value-of-common-design-c100-crossrail-architectural-components/), figure 10 and following discussion | Coordinate signs, lighting and passenger equipment with the station architecture. | Concourse and service layouts are original. |
| [Perkins Eastman, Metrotown SkyTrain Station](https://www.perkinseastman.com/projects/metrotown-skytrain-station-upgrades-expansion/), project description, and [TransLink, Elevators](https://www.translink.ca/elevators), Expo Line Elevator Replacement Program | Multiple entrances, lifts, escalators and lighting serve circulation. Lift availability changes accessible journey planning. | The exhibit's alternate lift is a teaching choice. Actual alternatives depend on the station. |
| [KONE glossary](https://www.kone.com.au/tools-downloads/glossary/), car sling, counterweight and balancing factor entries | Link suspension, guidance and the opposing movement of car and counterweight. | Rope travel, mass and drive details are schematic. |
| [EP4289700A1](https://patents.google.com/patent/EP4289700A1/en), prior-art discussion of fixed and movable gap fillers | Distinguish the doorway from the device spanning the gap. | A patent description supplies a concept only. It provides no evidence of installation or approval here. |
| [Crossrail, HVAC control narratives](https://learninglegacy.crossrail.co.uk/documents/control-narratives-heating-ventilation-air-conditioning-system-stations-shafts-portals/), air-handling unit description and fan differential-pressure feedback | Show air treatment and distinguish a request from evidence of response. | The shaft's observation marker is a teaching abstraction. It does not specify instrumentation or thresholds. |
| [Crossrail, fixed-installation noise assurance](https://learninglegacy.crossrail.co.uk/documents/the-management-processes-adopted-to-deliver-the-assurances-given-for-noise-from-fixed-installations/), shaft ventilation description and attenuation measures | Place acoustic treatment in the context of shaft fan noise. | No acoustic rating or life-safety inference. |
| [Province of British Columbia, Elevated Guideway](https://surreylangleyskytrain.gov.bc.ca/elevated-guideway/), construction sequence for foundations, columns and spans | Carry a span on discrete supports. | Bearing plates, drainage and spacing are schematic. |
| [Crossrail, precast tunnel linings](https://learninglegacy.crossrail.co.uk/documents/design-of-crossrails-precast-tunnel-linings-for-fire/), introduction to segmental running tunnels | Relate the cylindrical lining to the track space and invert. | Section details are illustrative. Structural and fire performance require project-specific evidence. |
| [Network Rail, track](https://www.networkrail.co.uk/our-work/looking-after-the-railway/track/), tampers and ballast regulators, and [third rail](https://www.networkrail.co.uk/our-work/looking-after-the-railway/track/third-rail/), shoegear and insulator descriptions | Distinguish sleeper support by ballast from the separately supported contact rail. | This top-contact example does not represent all electrification systems. |

## Reproducing the geometry checks

Use Node 24 from the repository root.

```sh
node scripts/check-civil-models14.mjs
node scripts/check-facilities.mjs
```

The focused check samples 501 times across three operating states and three station arrangements, for 4,509 passenger positions. It checks an axis-aligned 0.61 by 1.60 by 0.61 scene-unit body against visible model obstacles, excluding the rider and instructional overlays. It also checks lift and boarding relationships, vehicle contact and hold positions, and the ventilation observation sequence. The sampled ventilation path excludes moving blades and teaching markers. The broader facility check covers registry and scene integration.

These checks can catch model regressions. They cannot establish physical accessibility, equipment clearances, continuous swept volumes, airflow rates, passenger capacity or a field procedure. Browser rendering, device interaction and professional engineering review are separate checks.
