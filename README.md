# Railway Anatomy

Start with a train, a platform or a control room, then follow the equipment, interfaces and people that keep it working. Railway Anatomy is a growing public reference for graduates, newcomers and anyone moving into another railway discipline. Its models and guides show how the parts fit together and point to public sources for further study.

**[Explore Railway Anatomy](https://railway-anatomy.web.app/)** · [GitHub Pages](https://haitaowu12.github.io/railway-anatomy/) · [GPT Sites](https://rail-systems-atlas.techiesea.chatgpt.site) · [Read the guides and sources](https://railway-anatomy.web.app/reading.html) · [Suggest a correction or addition](https://github.com/haitaowu12/railway-anatomy/issues/new/choose)

This is a young project. Some topics are developed further than others, and railway practice varies between systems. Feedback from learners and practitioners is welcome: a confusing explanation, a missing interface, a misleading model or a better public reference is a useful contribution. You do not need to write code to help.

## Why I am building this

I work in the railway industry, and I often see graduates arrive with strong engineering fundamentals but little exposure to how a railway works as a whole. Much of that picture has to be built on the job: how vehicles, track, power, signalling, communications, stations and the people around them fit together.

I built Railway Anatomy to make that picture easier to explore. You can start with a familiar place or piece of equipment, look inside it, and follow the relationships into other systems. I hope it gives young professionals a useful starting point, and helps experienced practitioners see beyond their own discipline, compare explanations and share what they know.

## Try v14 on this Mac

Open [Open-Railway-Anatomy.command](Open-Railway-Anatomy.command) with Node.js 24 installed. Choose **Learn → Engineering experiments**. Follow a train from the grid to braking, trace a timestamp to the control room or work through an accessible passenger transfer. Each of the six journeys has seven experiments, an evidence comparison and a record you can take to a model or reading.

Select **Facilities → Equipment → Anatomy** to isolate a selected desk, assembly or machine. Move **Section depth** and return it to zero. Switch off **Isolate** to see where the equipment sits. Open **Engineering context** in a component study for its construction, trade-offs, lifecycle and reading path.

[Open the illustrated v14 review](docs/v14/review.html) · [Read the checks and limits](docs/V14.md) · [See how the sources were used](docs/v14/research.md)

The public links at the top point to earlier versions. This v14 branch and its packaged preview are local.

## Learning introduced in v13

Open [Open-Railway-Anatomy.command](Open-Railway-Anatomy.command) on a Mac with Node.js 24. The web links above lead to existing public versions. The v13 build is local.

- In **Explore** or **Field guide**, choose a component and open **Trace the relationship**. Make a prediction, compare your reasoning with the explanation and look for supporting evidence in **Read to answer**.
- In **Learn**, each of the 32 lessons pairs its main subject with a connected function. Use **Further reading for this lesson** to inspect both.
- In **Facilities**, select equipment and use **Compare in the model** to revisit the same item at the same point in normal, degraded and recovery conditions.
- In **Learn → Try the six worked cases**, vary a reading, time or quantity. Compare the effect on the diagram with the limits of the conclusion.

[Read the v13 verification notes](docs/V13.md) · [View the illustrated review](docs/v13/review.html)

## Facilities introduced in v12

Open **Facilities** on the top bar. Choose a site, remove its envelope in **Cutaway**, and select an item to trace it through **Equipment** and **Anatomy**. In **Journey**, pick a connection to see where it occurs. In **Scenarios**, compare Normal, Degraded and Recovery at the same point in time.

On a Mac with Node.js 24, open [Open-Railway-Anatomy.command](Open-Railway-Anatomy.command) from the project folder. From a terminal, run `npm run build` and `node scripts/preview.mjs` with Node.js 24. The preview binds only to this computer. The existing public links above are separate.

[Read the v12 field notes and checks](docs/V12.md) · [Review the screen captures and source register](docs/v12/review.html)

## What to try in the 11.1 baseline

Start in **Explore → Journeys** or **Learn**. The four illustrated journeys connect models across disciplines. In **Inside the depot**, trace six roads and compare two pit lengths at one stopping position. Select **Detector missing** in **Through a junction** and check the route output. Compare the two energy destinations in **From permission to braking**. Follow an unavailable lift from a broken connection to the boarding gap in **A lift out of service**.

Every component has **What to trace** and **What to check**. Use the first to locate a relationship in the model and the second to decide what evidence would justify a conclusion. The reading directory works with JavaScript disabled.

[11.1 visual guide and all 174 captures](docs/V11-1.md) · [11.0 review](docs/V11.md) · [See the model in motion](docs/v11/motion.mp4)

## Start with a question

- **What connects the railway?** Switch between train movements, traction power and information links. Pick a numbered place to see what it does. Use the matching list to reach a place hidden behind another object.
- **Can a section still be occupied after an axle leaves?** Use **Find anything** and enter `second axle stays`. Step through the crossing of the exit head. Open **Compare** to try the complete passage, track circuit and balise cases.
- **Where should I begin?** Open **Learn** for 32 lessons in five groups. The lesson list and **Next** follow the same order. **Field guide** opens the in-app reference. **Read** opens the selected entry in the standalone reading directory.

[Earlier navigation and field guide work in 10.4](docs/FIELD-GUIDE-10.4.md).

## Two ways to see the equipment

**Model options → Drawing** switches between Studio 3D and an ink illustration. The illustrated renderer also works when the browser cannot start WebGL. Both use the same underlying geometry, component identities and animation state definitions. Electrical, information and process diagrams show relationships that are hard to see in equipment views.

The illustrated view adapts April Zhu’s [Colorfigures](https://april-zhu.com/colorfigures) ink and three-tone drawing style. Three.js supplies geometry and interaction. The illustration reuses paths on a 2D canvas when geometry, camera and material stay unchanged. Intersecting surfaces can appear in the wrong order because this renderer has no GPU depth buffer. The Colorfigures MIT notice is included in the static application.

## Explore from the railway to its parts

Begin with the whole railway, then enter a station, train, depot or control centre. Movement, power and information overlays connect those places. From there, inspect an assembly, compare an arrangement or follow an interface into another system. Breadcrumbs, related-component links and return navigation help retain the surrounding context.

Different questions need different representations:

| Representation | What it helps explain | Examples |
|---|---|---|
| **3D equipment and places** | Where equipment sits, how parts fit together and what changes physically | Track fastenings, point drives, bogies, collection equipment, component benches, ventilation plant and communications cabinets |
| **2D information and electrical relationships** | What connects to what, which way information travels and where functions are located | OCC requests and returned indications, field input/output to SCADA, networks, voice and video paths, transformer waveforms and rectifier conduction |
| **2D people and processes** | Who contributes, which information crosses a boundary and what remains unresolved | Configuration change, asset handover, worksite handback, maintenance release, duty handover and incident coordination |
| **Reading and guided exploration** | Why an interface matters and where to investigate further | Component explanations, system guides, public sources and optional learning questions |

Select equipment to frame it or isolate its assembly. Where a cutaway or separation is available, use **Model options** to see inside. Use **Step** to inspect an event or the sequence slider to review the transition. The part key remains available even when pins are hidden for a close-up or playback.

**Browse by topic** connects six study areas across the model. The assembly panel groups parts with their inspection views, physical paths and sources. **Study & check** pairs anatomy questions with applied calculations and evidence cases.

Use **Find anything** (`/` or `Ctrl+K`) to find views, cases, components, processes, interfaces, roles, guides and lessons. **Find a view** filters the sidebar. On phones, **Browse railway** opens the same hierarchy.

The railway also has systems that cross physical boundaries. Power supply reaches trains and stations; communications connect endpoints in several locations; train control combines onboard, trackside and control-centre functions. The navigation and cross-links preserve these relationships instead of giving each component only one place in a rigid tree.

## Learn through selected examples

The models cover track and guideway, vehicles and propulsion, traction power, train control, communications, station plant, control-centre equipment, and depot and maintenance facilities. Connected studies explore wheel–rail behaviour, infrastructure maintenance, accessibility and shared system dependencies.

### Follow a point machine

Choose **Learn → Follow a point machine**, or [open the journey](https://haitaowu12.github.io/railway-anatomy/#learn/point-proof). **Move, lock & detect** follows six stages through two operating rods, two blade detector rods and positive locking. The near blade, far blade, locks and A/B/neither indication readouts follow the illustrated mechanism. Use the stage buttons, previous/next controls or playback.

Compare **Complete throw**, **Stopped short** and **One detector missing**, then choose **Follow the indication** to trace the same outcome into the interlocking. The point condition appears alongside the other required route inputs. Links and history retain the chapter, case and stage.

The [point-machine study notes](docs/POINT-MACHINE-STUDY.md) distinguish this four-rod arrangement from other families, explain the functional internal layout and link the Alstom, voestalpine, Vossloh and Siemens references. The [field guide](https://haitaowu12.github.io/railway-anatomy/reading.html#guide-point-machine) covers the same connections and cases.

### Follow wheels through a turnout

Continue from the point-machine journey with **Follow wheels**, or choose **Learn → Follow wheels through a turnout**. Setting A connects to the straight route and setting B to the diverging route. The selected blades remain locked while the two wheels pass through the switch, closure rails and crossing. Changing the route returns the wheelset to its approach.

Use **Whole turnout** to follow the selected route, then **Crossing close-up** to see what happens at the two wheels. The wing rail and crossing nose support the tread of one wheel. Across the axle, the opposite check rail can guide the back of the other wheel’s flange. You can select the nose, wing rails and wheelset individually.

The [turnout study notes](docs/TURNOUT-STUDY.md) explain the original fixed-crossing geometry and compare Bane NOR, Vossloh and voestalpine references, including movable-nose and self-guarded alternatives. The field guide covers the same routes and connections.

### Collection, supply and return

Four electrification examples distinguish the collection equipment, conversion stages and normal traction return path:

| Teaching example | Collection | Conversion and return shown |
|---|---|---|
| Fourth-rail DC | Supply and return conductor rails with separate shoes | Wayside rectification; a separate return conductor |
| Third-rail DC | Conductor rail and shoe | Wayside rectification; return through wheel connections and running rails |
| Overhead DC | Contact wire and pantograph | Wayside rectification; return through running rails |
| Overhead AC | Contact wire and pantograph | Onboard transformer and line converter; primary-circuit return through running rails |

These are selected schematic arrangements. Their public references and assumptions appear with the explanations. Collection, propulsion and train control remain distinct choices; selecting them together does not establish that a particular commercial combination exists.

### Train control and shared equipment

Conventional signalling, CBTC/urban ATC and ETCS are explained as related families with different purposes and implementations. Protection, automatic operation, supervision, interlocking and train detection are distinguishable functions. Devices such as balises, axle counters or radio equipment can appear in more than one architecture. Supplier examples keep their generation and source scope, rather than defining the whole subject around a product name.

### Stations and control centres

At a platform, choose the **physical edge** independently of the mechanism being studied. Open, half-height and full-height arrangements remain in place when switching between applicable studies; interspace sensing requires a fitted barrier. The boarding illustration separates leaf movement, the closed contact, the lock mechanism and the returned indication. A two-landing lift study shows the relationship between the moving cabin and the fixed landing doors.

The control-centre equipment studies cover the **room, console and technical room**, with mounted displays, computing equipment, cabinet modules and physical cable routes. **Interfaces** explains functional ownership and permitted exchanges; **People & processes** covers roles, coordination and handover. The former OCC application workspace and Locations & connections vignette are [deferred for future development](docs/LEARNING-ROADMAP.md#deferred-occ-application-studies).

### Control, supervision and optional integration

The **Interfaces** workspace separates 15 responsibilities, including communications SCADA, power SCADA, BAS/BMS, tunnel ventilation, station smoke control, fire detection, drainage, platform doors, signalling and communications. A local controller, its native supervisory application, the transport path and an optional common supervisory view have distinct roles. Sharing a software platform does not make them one control function.

Communications SCADA can acquire selected device conditions directly or through native managers. The OCC study compares no telecom SCADA link, monitoring only and a specifically configured request interface. Native PA audio, CCTV video, radio calls and network administration retain their own functions. Published operator and supplier examples support these possibilities without assigning one universal railway architecture.

Compare separate supervision, shared status summaries and selected supervisory requests. Change each function’s common-view connection independently: **not connected**, **monitoring only**, or **selected requests plus monitoring** where the declared function allows it. Follow an indication or a request through normal, lost-link, local-control and missing-feedback conditions. The outcome keeps a command request, its receipt, its acceptance and the observed equipment state separate.

Public project examples show why these allocations vary. Crossrail’s published BMS narrative, MTR’s environmental-control scope and Melbourne’s TVCS/BMS interim-design scope describe different boundaries. The explorer’s patterns are original teaching examples; they do not claim to reproduce these installations.

### People and responsibilities

Eight process studies cover configuration, acceptance, worksite handback, maintenance release, duty handover, event coordination, infrastructure inspection and work-protection interfaces. These use 2D maps; structural assets remain in a separate physical inspection view. Accessible journeys, shared dependencies and test evidence use diagrams that show missing paths or evidence explicitly.

Representative roles connect control-centre, station, onboard, depot, engineering and maintenance work. Process maps show inputs, contributions, outputs, review questions and possible rework. They distinguish, for example, a completed maintenance activity from a decision about returning a vehicle to operation.

The automation comparison explains why GoA4 does not by itself determine station staffing or remove passenger assistance, maintenance and incident-management responsibilities. Role descriptions illustrate contributions, not a staffing plan or a universal allocation of authority. Follow the linked public sources for the relevant context.

## Sources and model scope

Explanations use public references from railway bodies, infrastructure managers, operators, researchers and equipment suppliers, including IRSE material. Source cards describe **what to read** and **how the source is used**. A public abstract, publisher listing or product overview is identified as such; it is not represented as access to the full paper or standard. Supplier examples and jurisdiction-specific guidance retain those limits.

The geometry is original and schematic. Positions, proportions, room arrangements and connections are chosen to explain a relationship, and do not reproduce an installed railway. Animations are teaching illustrations rather than measured simulations. A diagram can show an information exchange or a review boundary without establishing an operating procedure, safety authority or approval sequence.

The public site contains public-source explanations and original educational material. Contributions must also be suitable for public release. Please use public links and remove confidential project information, personal details and restricted material before opening an issue or pull request. See [CONTRIBUTING.md](CONTRIBUTING.md) for practical guidance.

## Help improve the project

Useful contributions include clearer explanations, corrected terminology, missing equipment or interfaces, stronger public references, more legible diagrams, accessible interactions and working model improvements. A concise issue describing the page, the difficulty and a suggested change is enough to start a discussion. A public source is helpful when available; newcomers are welcome to report what they cannot understand.

For a larger addition, explain the learner's question and how it connects to existing content before building a new view. Choose a physical model for equipment relationships and a diagram for information or process relationships. The [next learning studies](docs/LEARNING-ROADMAP.md) identify specific questions beyond the current baseline, with suggested representations and public research starting points. The dated [earlier coverage roadmap](docs/coverage-roadmap-2026-10-31.md) remains as a historical record.

## Run locally

The authored application is a dependency-free static website in `dist/`. For source development, serve it from the repository root:

```bash
python3 -m http.server --directory dist
```

Open [http://localhost:8000](http://localhost:8000). Serving over HTTP allows the browser's JavaScript modules to load consistently. The runtime is included in `dist/vendor/`; no package installation is needed to serve the site.

Use Node.js 24 for the repository checks:

```bash
npm run check
```

Create the same deterministic release artifact used by both hosts with `npm run build`. Serve `build/` to inspect the content-versioned production result; `build/release.json` identifies the artifact.

After changing catalog explanations, guides or sources, regenerate the static reading directory:

```bash
npm run reading
```

Automated checks cover content references, routes, model construction and selected behavioural invariants. Changes to presentation or interaction also need inspection in a browser. Record the viewport, renderer and journeys actually checked; a passing script does not establish visual quality on every device. See the [10.4 field guide review](docs/FIELD-GUIDE-10.4.md) for the current checks. The [revision 10 OCC correction record](docs/OCC-REVISION-10.md) and [browser audit](docs/AUDIT-10.md) describe the earlier changes and evidence. The [revision 9 correction record](docs/REVISION-9.md), [representation inventory](docs/REPRESENTATION-AUDIT.md) and [control-interface review](docs/CONTROL-INTERFACES.md) retain their earlier review context. The [revision 8 release record](docs/REVISION-8.md) maps the assembly, rendering, consolidation and applied-study work to its verification scope. The [revision 7 review](docs/REVISION-7.md) retains its earlier layout comparison and screenshots. The [revision 6 review](docs/REVISION-6.md) remains available for its earlier baseline. Historical review records in `docs/` describe their own revisions and scope.

## Where the code lives

The [content and navigation review](docs/CONTENT-REVIEW.md) records confirmed defects, resolved turnout findings and the next targeted source and journey checks.

| Area | Files |
|---|---|
| Application and navigation | `dist/index.html`, `style.css`, `depth.css`, `app.js`, `navigation.js`, `navigation-search.js`, `explorer.css`, `navigation.css`, `learning-workspaces.js` |
| Physical identity and connected study UI | `dist/assembly-contract.js`, `depth-ui.js`, `labs-ui.js` |
| Detailed shared construction and applied cases | `dist/mechanical-details.js`, `equipment-details.js`, `depth-content.js`, `physical-labs.js`, `evidence-labs.js` |
| Concepts, sources and view configuration | `dist/catalog.js`, `atlas-config.js`, domain-specific `*-data.js` modules |
| Equipment models and interaction | `dist/viewer.js`, `model.js`, `*-models.js`, `network-model.js`, `exploration.js` |
| Technology comparisons | `dist/technology.js`, `electrification.js`, `platform-config.js`, `comparisons.js`, `variant-guide.js` |
| Control responsibilities and optional connections | `dist/control-interfaces-data.js`, `control-interfaces-ui.js`, `control-interfaces.css` |
| Representation choices and dependency diagrams | `dist/representation-guidance.js`, `system-diagrams.js`, `topology-status.css` |
| Information and electrical diagrams | `dist/communications-data.js`, `topology-ui.js`, `electrical-explainers.js` |
| Playback and pins | `dist/interaction-state.js`, `motion-guides.js`, `turnout-journey.js` |
| People and process diagrams | `dist/process-data.js`, `process-extensions.js`, `process-ui.js` |
| System journeys | `dist/journeys.js`, `journey-ui.js`, `journey-figures.js`, `lesson-visuals.js` |
| Component observations and evidence | `dist/review-*.js`, `field-notes.js`, `source-access.js`, `*-sources.js` |
| Learning and reading | `dist/tours.js`, `reading-guides.js`, `reading-search.js`, `reading.html`, `scripts/generate-reading.mjs` |
| Checks | `scripts/check-site.mjs` and the focused `scripts/check-*.mjs` suites |

There is no application account or backend. Saved exploration choices and learning progress remain in the visitor's browser. External reading links open their publishers' sites.

## Publication and licence

[Firebase Hosting](https://railway-anatomy.web.app/) is the primary destination for future releases. [GitHub Pages](https://haitaowu12.github.io/railway-anatomy/) remains available. The repository's Pages workflow checks the source, builds and deploys `build/`. The existing [GPT Site](https://rail-systems-atlas.techiesea.chatgpt.site) receives the same application build through its separate source/version workflow. Both hosts expose `release.json` so matching application versions can be verified; a GitHub commit alone does not update the second host.

Publish the checked `build/` artifact to Firebase with:

```sh
npm run check
npm run build
npm run check:release
firebase deploy --only hosting --project tony-wu-projects
```

The Firebase configuration pins the `railway-anatomy` site on the shared Spark project. The existing Pages workflow and GPT Site remain in service.

Project code and original content are provided under the [MIT licence](LICENSE). Referenced publications and vendored dependencies retain their own licences and rights.

Built by [Tony Wu](https://haitaowu12.github.io/tony-wu-home/) · [More projects](https://tony-wu-home.web.app/#work).

### Automatic Firebase publication

`.github/workflows/firebase-hosting.yml` runs the project checks and packages its public output on pull requests and pushes to `main`. Only a successful `main` build publishes to Firebase. Deployment uses the checked artifact, skips superseded commits and keeps the current live release when checks fail.

The one-time Google connection requires the repository variables `FIREBASE_WORKLOAD_IDENTITY_PROVIDER` and `FIREBASE_DEPLOY_SERVICE_ACCOUNT`. Authentication uses short-lived GitHub identity tokens. A manual run from `main` can retry publication after a connection failure. Find the build and deployment result under **Actions → Firebase Hosting**.
