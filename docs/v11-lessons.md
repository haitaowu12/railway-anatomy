# Railway Anatomy v11 guided lessons

The 32 lessons in [tours.js](../dist/tours.js) share one ordered curriculum. The same records supply the lesson list, lesson routes and knowledge checks. The separate [study guides](../dist/studies-learning.js) retain their longer readings. Existing lesson IDs, numbered labels, initial cases and answer positions carry forward. The questions and all 96 response explanations changed. A score on an earlier question does not show how a learner answered the new one.

Each lesson invites a prediction, directs attention to a specific comparison or action, then asks what the observation supports. The two distractors each get a reason to reconsider the inference. The successful answer leads to a different task such as tracing a dependency on a drawing, identifying an unresolved test or explaining what changes for a second vehicle type. Predictions and transfer tasks are for reflection. Only the three-choice check has a scored response.

## Coverage and limits

| Lessons | What to look for | Where the evidence ends |
| --- | --- | --- |
| 01–05 | Trace passenger information and announcements, access to a doorway, platform zones and a train's journey through the depot. | A displayed message does not prove audibility. An accessible platform can still have a boarding barrier. A facility layout cannot establish release for service. |
| 06–12 | Trace rail support, fastening, blade position and indication, the role of each rail, wheel guidance, wheel slide and infrastructure follow-up. | The animation shows an illustrative sequence. It cannot establish tolerances, prove a route safe, predict braking distance or close a maintenance finding. |
| 13–17 | Follow supply and return, induction motor thrust, energy absorption, onboard services and overhead AC and DC conversion. | The motor and supply choices are separate. A drawn energy path does not establish that a real network can accept the available power. |
| 18–24 | Distinguish route protection, supervision and driving. Compare train detection, location references, biased odometry, control system generations and communications. | Counting events assumes valid detection. The wheel-distance bias is imposed for an arithmetic example. Published product architecture does not describe every installation. |
| 25–32 | Compare requests with feedback, fire functions, ventilation objectives, door indication, depot protection, wash plant, common failures and evidence after a change. | A returned indication describes a particular condition. Assess the scope, operating conditions and applicable equipment version before relying on a result. |

The lessons are engineering study examples. Actual maintenance, testing, emergency response and operational decisions require the applicable approved procedures and qualified staff.

## Where the action takes the learner

The initial scene comes from `action`. The follow-up button uses `launch` on the learner's current case. For example, in 20, select the second axle staying inside and reopen Compare. The same row should remain current. Two axles entered, one left and one remains in this example. A balise telegram supplies a location reference without establishing section clearance.

| Action | Lesson numbers | Intended result |
| --- | --- | --- |
| Compare | 01, 02, 03, 06, 08, 11, 13, 17, 20, 22, 23, 24, 26, 27, 30, 31 | Open the case comparison and retain the current case. |
| Step | 04, 10, 14, 28 | Advance the sequence from the current stage. Manual stepping works with reduced motion. |
| Inspect | 07, 09, 16 | Focus the selected component or assembly. |
| Model | 05, 15, 21 | Return to the depot layout, braking destination control or wheel-distance experiment. |
| Connections | 18, 19 | Show the functional connections diagram. |
| Process | 12, 29, 32 | Focus the current process stage or its heading. |
| Interface | 25 | Focus the control interface study. |

## Evidence examples

The lesson records point to component entries via `sourceConcepts`. Each entry identifies its publications in the catalogue. These examples show how the scope of a reference affects the wording.

- **05 and 29** — [Office of Rail and Road, maintenance responsibilities](https://www.orr.gov.uk/guide-rogs/8-entities-charge-maintenance-ecm) gives a Great Britain mainline example of responsibility and documentation for maintenance. Local depot arrangements vary.
- **10 and 11** — [Nortrak guard rails](https://www.voestalpine.com/nortrak/en/products/Guard-Rails-AREMA-Style/) illustrates the rail opposite a crossing. [Knorr-Bremse on adhesion](https://rail.knorr-bremse.com/en/us/portfolio/products-and-systems/braking-systems/adhesion/) describes wheel slide protection. Neither publication supplies parameters for calculating the motion shown here.
- **14 and 15** — [Railway Technical Research Institute](https://risc.rtri.or.jp/risc/en/aboutStandards/proposedIEC62520.jsp) describes vehicle-mounted primaries and track-mounted secondary conductors. [Cressall](https://www.cressall.com/applications/rail-traction-dynamic-braking/) gives examples of braking resistors on vehicles and at the wayside.
- **20 and 23** — Compare [Network Rail on track circuits](https://www.networkrail.co.uk/stories/track-circuits-explained/), [voestalpine on axle counting](https://www.voestalpine.com/railway-systems/en/products/uniac1-axle-counter/) and the [European Commission on ETCS levels and modes](https://transport.ec.europa.eu/transport-modes/rail/ertms/what-ertms-and-how-does-it-work/etcs-levels-and-modes_en). The Level 1 example omits infill. Onboard supervision can continue between updates.
- **30** — [Aquafrisch](https://www.aquafrisch.com/en/stationary-mobile-and-manual-train-washing-systems/) illustrates both moving gantries and stationary wash installations. The water diagram describes possible paths without claiming a recovery rate.

These are selected checks against public technical descriptions. The browser test checks what the learner can reach and read. It cannot validate dimensions, forces, timing, site-specific safety logic, or the continued availability of every publisher link.

## Repeat the lesson checks

Run the checks from the project root with Node.js, Playwright and Chromium available. Serve the matching `dist` directory at the URL used by the test.

```sh
node scripts/check-field-guide.mjs
node scripts/check-learning-surfaces.mjs
node scripts/check-navigation.mjs
ANATOMY_URL=http://127.0.0.1:8843/ node scripts/verify-lessons-browser.cjs
```

Set `BROWSER_EXECUTABLE` for a custom Chromium binary or `PLAYWRIGHT_MODULE` for an alternate Playwright installation. The 390 × 844 reduced-motion sweep follows Next through all 32 lessons, reloads at chapter boundaries to exercise bookmarked routes, enters a prediction, checks the launch destination or sequence advance, checks all answer texts and responses, then tests horizontal page fit. Answer and Next controls receive programmatic clicks, so this does not test tap target size or occlusion. The test also exercises reopening Compare in lesson 20 after a case change. The test reads expected prose from the live curriculum, so an editorial review remains necessary to judge whether the answer and reasoning are sound.
