# Railway Anatomy 10.4 review

The review started from the December 11 navigation revision `3173e4e`, which follows the December 5 public baseline `52fc1ff`. The site still runs as static files. Existing lesson identifiers and the reading directory remain valid entry points.

![Desktop railway overview with the model, stage explanation and matching destination numbers](field-guide/overview.jpg)

[Phone comparison](field-guide/detection.jpg) · [Brake and axle-counter motion study](field-guide/motion.mp4)

## What to try

**Start at the railway.** Step through train movements, then choose traction power and information links. Find the substation in the numbered list, explore it and return. On a phone the list provides access to places that have no visible pin at the current camera angle.

**Test the meaning of a detection event.** Search for `second axle stays`. Step past the first exit and inspect the rear wheelset and the counter. The final values should read two entries, one exit and one remaining. Open **Compare**, complete the passage in the other axle-counter case, then choose **Balise**. The question has changed from section occupancy to train location. Use **Read** for the sources and return through the model link.

**Inspect an opposed-pad brake.** Search for `axle-disc caliper`. Follow the blue marks on the wheel and rotor. Step between approach, contact and release. The rotor moves with the axle and a fixed bracket supports the caliper. Phase and time are illustrative. A stopping distance would require a separate dynamics model.

**Follow an unproved point.** From **Learn**, open **Follow a point machine**. Compare stopped travel with the missing detector case. Follow the indication to the interlocking, then follow both wheels through the turnout. Use the Dalwhinnie and Grayrigg reading prompts to distinguish position, indication and condition of the mechanism. The cutaway represents one arrangement. Neither accident is reconstructed.

## Findings and changes

| Finding | Change | Evidence to repeat |
|---|---|---|
| At 390 px, ten destinations preceded the opening model. The selected part and its explanation could be far apart. | Put the model and current observation first. Pair the pin numbers with a list, keep a short explanation beside the model and retain keyboard access. | Open the home view at 390 and 1440 px, select a visible pin, then use a named destination. |
| Finding a variant could open a view at its default. The learning index and the next lesson could disagree. | Index cases with their parent view, page long results, use one order for the five groups and 32 lessons, and link to individual reference entries. | Search for the incomplete axle passage. Reload the selected case, open the field guide, reload and return. |
| Closely related cases used different parts of the screen to explain the difference. | Present the observation, explanation and source scope together in 50 comparison views. Six families have additional questions specific to the mechanism. Other cases use their authored descriptions. | Compare 156 rows with the live case definitions. This count includes electrical profiles repeated across views. |
| Motion and explanations could diverge. Examples included a stationary brake disc and wheel counting away from the detection plane. | Drive visible motion and event state from the same geometry. Check wheelset, brake, suspension, damper and door attachment points through travel. | Sample 101 poses in the vehicle checks and both detail modes for detection. Inspect incomplete passage as well as normal clearance. |
| Some overhead sections missed their intended supports. Collection, circuit return and braking destinations could be conflated. | Share wire and support geometry, align the pantograph, follow separate collector and return paths, and add paused electrical phase comparisons. | Check three spans, six rectifier commutations, eight braking routes and 24 paused browser samples. |
| A request, stale feedback and a missing input could produce misleading conclusions. | Name the local source, optional supervisory path, command and feedback. Explain local and shared dependencies through control, station, depot and process examples. | Exercise 360 control traces. Inspect the stale case and loss of the common path separately. |
| Parts, guides and public references were hard to follow in both directions. | Link 366 concepts, 15 guides and all 42 steps in eight processes. Show what to read and why it matters. Retain a static reading path. | Validate 1,374 related-part links, 437 reading destinations into the app and the source-to-guide return journey. |

## Public examples and limits

The [reading directory](../dist/reading.html) is generated from the catalog, guide and domain records. The five question-led readings cover [Dalwhinnie](https://www.gov.uk/government/news/report-102022-wrong-side-signalling-failure-and-derailment-at-dalwhinnie-badenoch-and-strathspey), [Grayrigg](https://www.gov.uk/raib-reports/derailment-at-grayrigg), [ETCS braking curves](https://www.era.europa.eu/domains/european-rail-traffic-management-system/braking-curves), [SkyTrain wheel and rail noise](https://www.translink.ca/-/media/translink/documents/plans-and-projects/skytrain-noise-study/skytrain-noise-study-phase-two-summary-report.pdf#page=5) and [emergency power and passenger evacuation](https://www.tsb.gc.ca/sites/default/files/2025-09/R23D0108-ENG.pdf#page=12). The [Edmonds workshop example](https://buzzer.translink.ca/2026/05/laying-tracks-for-tomorrow-inside-skytrains-omc-overhaul/) connects a change in train length to facility changes. Its location and dimensions do not define the overview geometry.

The catalog has 305 source records and 291 distinct reference URLs, counting page fragments. Link and scope checks validate local relationships. The review sampled external evidence and did not retrieve every publisher page or requalify every supplier configuration. The illustrative models cannot establish operating performance, local rules or compliance.

## Reproduce the checks

Use Node.js 24. Regenerate the static reading directory with `npm run reading` after changing source content. Run the release checks from the repository root.

```sh
npm run check
npm run build
npm run check:release
python3 -m http.server 8843 --directory build
```

With Playwright and Chromium available, run the browser journeys in another shell. Set `BROWSER_EXECUTABLE` when using an external browser binary.

```sh
export ANATOMY_URL=http://127.0.0.1:8843/
for journey in field-guide learning-navigation explorer power reading
do
  node "scripts/verify-${journey}-browser.cjs" || exit 1
done
```

The local 10.4.0 build `b011dfc0138e132d` passed 57 top-level checks and 244 versioned dependency checks. The five browser journeys used headless Chromium with the illustrated fallback, including 390 px phone layouts and a 320 px reading page without JavaScript. The pictures and motion samples use the Studio renderer with software WebGL. The clip samples 101 positions per scene through the app's sequence control. Its playback rate is for review.

## Next review priorities

1. Check touch targeting, pinch zoom, menu focus and WebGL memory pressure on physical iOS and Android devices. Prioritise any case where a learner cannot select a part or recover the full view.
2. Review source availability by publisher, starting with third-party mirrors. Keep each existing identifier when replacing a URL. Escalate differences in equipment family or scope for technical review.
3. Add supplier-specific geometry only where a documented difference changes the explanation. For each addition, name the feature, test the interface through motion and check that the comparison points to the intended example.
