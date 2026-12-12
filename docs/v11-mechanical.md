# Track and vehicle review

The review covers 38 track and 45 vehicle concepts, with one observation, one interpretation limit and linked references per concept. Eleven records also correct or clarify their core explanation. The scope follows the primary view for each concept. The 18 views have 29 named variant entries across 12 views and six further default views. These counts exclude combinations of independent supply, control and propulsion choices.

| Area | Views and comparisons reviewed |
| --- | --- |
| Track construction | Rail fastening on sleeper, direct fixation and 60E1 on KE1/4 MOST. Ballasted, slab and embedded track support. Guideway rail roles. |
| Special trackwork | Straight and diverging turnout routes, crossover, fixed crossing and diamond. Point drive with successful throw, incomplete movement and missing detection. |
| Structures | Bridge and culvert section. Inspection, work, completion and follow-up states. Elevated span from below and walkway from above. |
| Vehicle interfaces | Vehicle, bogie, linear motor, auxiliary services and whole-system braking energy. Conductor rails and overhead collection, separate and wheel return, rotary drive and short-primary LIM. |
| Moving assemblies | Rolling, spin, slide, slide protection and sanding. Secondary air spring section, axle-disc caliper and trailer bogie lift. |

## Evidence and corrections

The slab view shows seats on plinths. K09 gives a comparison with embedded support blocks outside that view. The revised text removes claims of simulated pad compression, subgrade settlement and particle motion. K10 documents one continuous embedded rail system. M11-USP distinguishes a sleeper pad from a rail pad.

N-CONTACT Figure 2 shows a trailing passage, so the wing and nose sequence reverses in the facing example. TW03 covers the distinct movable nose. PM03 identifies open and closed blade detection. The diamond view is a layout study.

N-SF7-TRAILER pages 11 and 12 distinguish trailer axle discs from powered bogie tread brakes. N-AXLEACT-WZT page 3 identifies a separate caliper example. N-AIRSPRING Figure 1 identifies the stop and lower elastomer. EL08 section 3.1 illustrates a conductor arrangement different from the teaching model. P02 identifies the vehicle-mounted primary. M11-SLIP chapter 3 supports the ideal slip relationship only and supplies no train performance figures. Public checks targeted these distinctions and the examples above. They did not independently certify each supplier assembly.

## Motion verification

The wheel study imposes equal centre travel to isolate rotational behaviour. Angular position integrates a speed history so release allows the wheel to recover relative to travel before moderated reapplication. H02 supports the distinction between slide protection and sanding. The profiles are illustrative. No adhesion coefficient, control thresholds, stop distance or guaranteed sanding benefit can be inferred.

Run `node scripts/check-adhesion-motion.mjs` for 505 sampled poses, disc registration, pad gaps, actuator and sand clearances, wheel marker coverage, relative speed, rewind and captions. The study, vehicle motion, depth mechanics, turnout journey, trailer bogie, point machine and point learning checks also passed. Chromium inspection covered the protection view in Studio and illustrated modes. The remaining view review was based on effective content, geometry, variant definitions and targeted regressions. It did not include a screenshot review of every technology combination.
