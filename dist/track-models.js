import {createEquipmentDetails} from './equipment-details.js';
import {buildRailSeatReference} from './rail-seat-reference.js';
import { createMechanicalDetails } from './mechanical-details.js';
import { pointMachineState } from './point-machine.js';
import { buildPointMachine } from './point-machine-model.js';
import { TURNOUT, branchCentre, branchSlope, crossoverBranchCentre, turnoutPosition } from './turnout-journey.js';
/*
 * Original, dimensionless teaching geometry for Railway Anatomy.
 * Rail profiles and mechanism proportions are illustrative, not product CAD.
 * Only the requested view is constructed. No private or installed-system data.
 */

export const ELEVATED_GUIDEWAY_FOCUS = {
    'elevated-guideway/span': {group:'public-elevated-span',camera:[12,7.6,14],target:[0,2.12,0],bounds:{min:[-6.83,0,-2.24],max:[6.83,3.63,2.24]}},
    'elevated-guideway/deck': {group:'public-elevated-span',camera:[9,6.5,4.2],target:[2.4,3.48,0],bounds:{min:[-.8,3.06,-2.24],max:[6.83,3.63,2.24]}},
};

export const TRACK_VIEWS = {
  'elevated-guideway': { camera: [12, 8.8, 14.4], target: [0, 2.45, 0], distance: 28 },
  'track-support': { camera: [9.5, 7.8, 10.5], target: [0, .9, 0], distance: 22 },
  'rail-fastening': { camera: [4.8, 4.4, 5.4], target: [0, 1, 0], distance: 12 },
  turnout: { camera: [10, 16, -17], target: [0, .65, 1.2], distance: 34 },
  'switch-drive': { camera: [-5.5, 10, -5.8], target: [-.5, .8, -.4], distance: 19 },
  crossing: { camera: [8.2, 8.6, 10], target: [0, .85, .7], distance: 23 },
};

export function buildTrackView(id, api) {
  if (!Object.hasOwn(TRACK_VIEWS, id)) return null;
  const {
    THREE, C, M, mat, startModel, group, part, mesh, box, cylinder,
    torus, tube, explode, shell, registerAnimator,
  } = api;
  const D = createMechanicalDetails(api);
  const root = startModel(id);
  // Finite teaching traces share the player's 0..5 scrubber. Phase5 is the
  // demonstrated end; replay is an explicit player action.
  const studyProgress = state => Math.max(0, Math.min(1, Number(state.phase || 0) / 5));
  const concrete = mat(0x89958e, .96, .015);
  const concreteEdge = mat(0x6a7976, .98, .01);
  const rubber = mat(0x244346, .92, .015);
  const railWeb = mat(0x705847,.8,.35);
  const railTread = mat(0xb6bac0,.29,.86);
  const railFoot = mat(0x564c46,.77,.42);
  const insulator = mat(0xd8b87b, .76, .015);
  const aggregate = [mat(0x6f7979, .99, .01), mat(0x85908b, .99, .01), mat(0x586866, .99, .01)];
  const earth = mat(0x46524f, 1, 0);
  const fineStone = mat(0x68746b, 1, 0);
  const paving = mat(0xa6ada4, .98, .01);
  const cueMaterial = mat(C.field, .45, .05);
  const warningMaterial = mat(C.warning, .5, .05);
  const gauge = .9;
  const railHeight = .303;
  const profile = [
    [-.13, 0], [.13, 0], [.13, .052], [.036, .064],
    [.036, .205], [.07, .224], [.07, .281], [.05, .303],
    [-.05, .303], [-.07, .281], [-.07, .224], [-.036, .205],
    [-.036, .064], [-.13, .052],
  ];
  // An illustrative one-sided foot avoids occupying the neighboring running
  // rail's foot space at a close crossing guard. This is not a stock profile.
  const checkSection = profile.map(([z, y]) => [y < .065 ? Math.max(0, z * .60) : z * .60, y * .94]);
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (n, a = 0, b = 1) => Math.max(a, Math.min(b, n));
  const smooth = t => { t = clamp(t); return t * t * (3 - 2 * t); };

  function seeded(seed = 47) {
    return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  }
  function points(x0, x1, z, y, count = 18) {
    return Array.from({ length: count + 1 }, (_, i) => {
      const x = mix(x0, x1, i / count);
      return [x, y, typeof z === 'function' ? z(x) : z];
    });
  }
  function offsetPoint(x, centerline, offset, y) {
    const slope = (centerline(x + .001) - centerline(x - .001)) / .002;
    const n = Math.hypot(1, slope);
    return [x - offset * slope / n, y, centerline(x) + offset / n];
  }
  function offsetPoints(x0, x1, centerline, offset, y, count = 24) {
    return Array.from({ length: count + 1 }, (_, i) => offsetPoint(mix(x0, x1, i / count), centerline, offset, y));
  }
  function offsetAtWorldX(x, centerline, offset, y, x0, x1) {
    let lo = x0, hi = x1;
    for (let i = 0; i < 23; i++) {
      const middle = (lo + hi) / 2;
      if (offsetPoint(middle, centerline, offset, y)[0] < x) lo = middle; else hi = middle;
    }
    const parameter = (lo + hi) / 2;
    return { point: offsetPoint(parameter, centerline, offset, y), parameter };
  }

  // Sweep a real head/web/foot section along a plan path. Unlike a rectangular
  // bar this remains recognizable at rail-seat and wheel-contact scale.
  function rail(parent, path, { taper = null, section = profile, material = null } = {}) {
    const n = section.length;
    const geo = new THREE.BufferGeometry();
    const array = new Float32Array(path.length * n * 3);
    const uv = new Float32Array(path.length * n * 2);
    let along = 0;
    for (let i = 0; i < path.length; i++) {
      if (i) along += Math.hypot(path[i][0]-path[i-1][0],path[i][2]-path[i-1][2]);
      let around = 0;
      for (let j = 0; j < n; j++) {
        if (j) around += Math.hypot(section[j][0]-section[j-1][0],section[j][1]-section[j-1][1]);
        uv[(i*n+j)*2] = along; uv[(i*n+j)*2+1] = around*2;
      }
    }
    const buckets = [[], [], []];
    const caps = THREE.ShapeUtils.triangulateShape(section.map(p => new THREE.Vector2(...p)), []);
    for (const t of caps) buckets[0].push(t[0], t[1], t[2]);
    for (let i = 0; i < path.length - 1; i++) {
      for (let j = 0; j < n; j++) {
        const a = i * n + j, b = i * n + (j + 1) % n;
        const averageY = (section[j][1] + section[(j + 1) % n][1]) / 2;
        const materialIndex = material ? 0 : averageY > .22 ? 1 : averageY < .065 ? 2 : 0;
        buckets[materialIndex].push(a, a + n, b, b, a + n, b + n);
      }
    }
    const last = (path.length - 1) * n;
    for (const t of caps) buckets[0].push(last + t[2], last + t[1], last + t[0]);
    geo.setAttribute('position', new THREE.BufferAttribute(array, 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(buckets.flat());
    if (!material) {
      let cursor = 0;
      buckets.forEach((indices, i) => { geo.addGroup(cursor, indices.length, i); cursor += indices.length; });
    }
    function update(nextPath) {
      for (let i = 0; i < nextPath.length; i++) {
        const a = nextPath[Math.max(0, i - 1)], b = nextPath[Math.min(nextPath.length - 1, i + 1)];
        const dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz) || 1;
        const nx = -dz / len, nz = dx / len;
        const width = taper ? taper(i / (nextPath.length - 1)) : 1;
        for (let j = 0; j < n; j++) {
          const k = (i * n + j) * 3, w = section[j][0] * width;
          array[k] = nextPath[i][0] + nx * w;
          array[k + 1] = nextPath[i][1] + section[j][1];
          array[k + 2] = nextPath[i][2] + nz * w;
        }
      }
      geo.attributes.position.needsUpdate = true;
      geo.computeVertexNormals(); geo.computeBoundingBox(); geo.computeBoundingSphere();
    }
    update(path);
    const node = mesh(parent, geo, material || (api.studio ? [railWeb,railTread,railFoot] : [M.steel,M.aluminum,M.core]));
    node.name = 'profiled-rail';
    return { node, update };
  }

  function bolt(parent, position, radius = .046, long = false) {
    const [x, y, z] = position;
    cylinder(parent, radius * 1.45, .022, M.steel, [x, y, z], null, 12);
    cylinder(parent, radius, .055, M.aluminum, [x, y + .036, z], null, 6);
    if (long) cylinder(parent, radius * .52, .28, M.core, [x, y - .14, z], null, 8);
  }

  // The SVG fallback sorts triangles without a depth buffer. Subdivide broad
  // support faces so a distant triangle centroid cannot paint ballast across
  // the rails above it. Each support remains one mesh with unchanged bounds.
  function supportBox(parent, dimensions, material, position = [0, 0, 0], { background = false } = {}) {
    const [x, y, z] = dimensions;
    const geometry = new THREE.BoxGeometry(x, y, z,
      Math.max(1, Math.ceil(x / .6)), 1, Math.max(1, Math.ceil(z / .6)));
    const support = mesh(parent, geometry, material, position);
    // The atlas camera stays above the track. Foundations must paint behind
    // raised equipment, as the viewer already does for its other decks.
    if (background) {
      support.updateWorldMatrix(true, false);
      support.renderOrder = -100 + new THREE.Vector3(0, y / 2, 0).applyMatrix4(support.matrixWorld).y;
    }
    return support;
  }

  function layer(parent, component, dimensions, position, material, { cut = false, lift = 0, background = false } = {}) {
    const p = part(parent, component, position);
    if (cut) {
      const [x, y, z] = dimensions;
      supportBox(p, [x, y, z * .68], material, [0, 0, -z * .16], { background });
      const front = group(p, 'removable-front-section');
      supportBox(front, [x, y, z * .32], material, [0, 0, z * .34], { background });
      shell(front);
    } else supportBox(p, dimensions, material, [0, 0, 0], { background });
    if (lift) explode(p, [0, lift, 0]);
    return p;
  }

  function seat(parent, x, z, y, { direct = false, detailed = true, lifted = true } = {}) {
    const assembly = group(parent, 'rail-seat', [x, y, z]);
    assembly.userData.explorationAssembly='track-rail-clip';
    D.mark(assembly,'Rail fastening assembly',{sources:['MD05'],function:'The rail seat separates support, elastic restraint and electrical insulation. The shoulders remain attached to the support in the inspection layout.'});
    if (direct) {
      const plate = part(assembly, 'track-baseplate');
      D.mark(plate,'Baseplate and support interface',{sources:['MD05'],interfaces:['Support anchors','Rail pad']});
      box(plate, [.54, .06, .72], M.core, [0, -.075, 0]);
      box(plate, [.57, .035, .76], rubber, [0, -.123, 0]);
      for (const sx of [-.19, .19]) for (const sz of [-.30, .30]) bolt(plate, [sx, -.035, sz], .035, detailed);
      if (lifted) D.move(plate, [0, .14, 0],'Inspect the support interface',[.65,1]);
    }
    const pad = part(assembly, 'track-rail-pad');
    D.mark(pad,'Resilient rail pad',{sources:['MD05'],function:'Distributes rail-seat load into the sleeper or baseplate through a resilient interface.',interfaces:['Rail foot underside','Sleeper or baseplate']});
    box(pad, [.39, .04, .34], rubber, [0, -.02, 0]);
    if (detailed) for (const dx of [-.12, -.04, .04, .12]) box(pad, [.018, .008, .34], concreteEdge, [dx, -.044, 0]);
    const clipFinish=api.studio?mat(0x4b352b,.66,.45):M.teal;
    const clips = part(assembly, 'track-rail-clip');
    const insulation = part(assembly, 'track-insulator');
    D.mark(clips,'Elastic clips and retained shoulders',{sources:['MD05']});D.mark(insulation,'Rail-foot insulating interfaces',{sources:['MD05'],function:'Separates the clip and shoulder interfaces from the steel rail foot.'});
    for (const side of [-1, 1]) {
      const shoulder=D.piece(clips,'retained-shoulder-'+side,'Retained fastening shoulder',[-.025,.027,side*.25],{sources:['MD05'],function:'The anchored shoulder reacts against the elastic clip. It stays on the support while the spring is separated.'});
      box(shoulder,[.18,.035,.15],M.core,[0,-.055,0]);const socket=D.ring(shoulder,.031,.056,.15,M.core);socket.rotation.set(0,0,Math.PI/2);
      const spring=D.piece(clips,'elastic-clip-'+side,'Elastic rail clip',undefined,{sources:['MD05'],function:'The spring bears through the toe insulator on the rail foot and reacts at the shoulder socket.',interfaces:['Shoulder socket','Toe insulator']});
      const ins=D.piece(insulation,'toe-and-side-insulator-'+side,'Toe and side insulator',undefined,{sources:['MD05'],interfaces:['Clip toe','Rail foot','Shoulder side']});
      box(ins, [.21, .029, .078], insulator, [.018, .069, side * .116]);
      box(ins, [.22, .08, .026], insulator, [0, .025, side * .157]);
      if (detailed) {
        tube(spring, [
          [-.11, .045, side * .255], [-.13, .135, side * .285],
          [-.025, .166, side * .31], [.105, .139, side * .268],
          [.117, .107, side * .18], [.047, .099, side * .111],
          [-.06, .095, side * .11],
        ], .024, clipFinish, { segments: 20 });
      } else {
        tube(spring, [[-.10, .045, side * .25], [-.08, .13, side * .29], [.10, .13, side * .23], [.04, .095, side * .11]], .026, clipFinish, { segments: 8 });
      }
      if(lifted)D.move(spring,[0,.60,side*.16],'Separate elastic restraints',[0,.35]);
    }
    if (lifted) { D.move(pad, [0, .30, 0],'Inspect the support interface',[.65,1]);D.move(insulation, [0, .43, 0],'Expose the insulating interfaces',[.35,.65]); }
    assembly.userData.functionalPaths=[{id:'rail-seat-load',label:'Rail support and fastening reactions',description:'Vertical load passes through the pad into the support. Clip restraint reacts through the toe insulator and retained shoulder.',steps:[{label:'Rail foot',conceptId:'running-rail'},{label:'Resilient pad',nodeName:'track-rail-pad'},{label:direct?'Baseplate':'Sleeper',conceptId:direct?'track-baseplate':'track-sleeper'},{label:'Retained shoulder',nodeName:'retained-shoulder-1'},{label:'Elastic clip',nodeName:'elastic-clip-1'},{label:'Toe insulation',nodeName:'toe-and-side-insulator-1'}],sources:['MD05']}];
    return assembly;
  }

  function sleeper(parent, x, top, length = 2.75, centerZ = 0, detailed = false) {
    const s = part(parent, 'track-sleeper', [x, top - .105, centerZ]);
    const shape = new THREE.Shape();
    shape.moveTo(-length / 2, -.105); shape.lineTo(length / 2, -.105);
    shape.lineTo(length / 2 - .10, .075); shape.lineTo(length / 2 - .27, .105);
    shape.lineTo(-length / 2 + .27, .105); shape.lineTo(-length / 2 + .10, .075); shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, { depth: .36, bevelEnabled: false, curveSegments: 1 });
    geometry.translate(0, 0, -.18); geometry.rotateY(Math.PI / 2);
    mesh(s, geometry, concrete);
    if (detailed) {
      box(s, [.36, .025, length - .12], rubber, [0, -.118, 0]);
      for (const z of [-length * .36, length * .36]) box(s, [.22, .008, .15], concreteEdge, [0, .107, z]);
    }
    return s;
  }

  function wheelset(parent, position, { radius = .42, halfGauge = gauge, detail = true } = {}) {
    const p = part(parent, 'track-wheelset', position);
    // Preserve the illustrated tread band [-.08, .16] and inboard flange
    // face at -.103 used by the wing, nose and check-rail witnesses. A
    // recessed web leaves the hub and rotation mark visible from either side.
    const outline = [
      [.075,-.09], [.13,-.09], [.155,-.02], [radius-.09,-.02],
      [radius-.07,-.103], [radius+.037,-.103], [radius+.045,-.095],
      [radius+.045,-.085], [radius,-.08], [radius,.16],
      [radius-.06,.16], [radius-.09,.08], [.155,.08],
      [.135,.147], [.075,.147], [.075,-.09],
    ];
    const profile = new THREE.LatheGeometry(outline.map(([r,y])=>new THREE.Vector2(r,y)),detail?48:32);
    cylinder(p,.075,2*(halfGauge-.09),M.core,[0,0,0],[Math.PI/2,0,0],32);
    const wheels = [];
    for (const side of [-1,1]) {
      const w = group(p,'wheel',[0,0,side*halfGauge]);
      mesh(w,profile,M.steel,[0,0,0],[side*Math.PI/2,0,0]).name='flanged-wheel-profile';
      cylinder(w,.075,.245,M.core,[0,0,side*.0325],[Math.PI/2,0,0],32);
      box(w,[.045,.15,.008],M.yellow,[0,.245,side*.084]).name='rotation-marker';
      wheels.push(w);
    }
    return { root: p, wheels, radius };
  }

  function cueArrow(parent, from, to, color = C.field, width = .075) {
    const start = new THREE.Vector3(...from), end = new THREE.Vector3(...to);
    const direction = end.clone().sub(start), length = direction.length();
    const a = new THREE.ArrowHelper(direction.normalize(), start, length, color, width * 2.4, width);
    parent.add(a); return a;
  }
  function animatedPath(parent, path, color, { radius = .019, beads = 3 } = {}) {
    const material = mat(color, .5, .05);
    const { curve } = tube(parent, path, radius, material, { segments: 18 });
    const balls = [];
    const geometry = new THREE.SphereGeometry(radius * 2.1, 7, 5);
    for (let i = 0; i < beads; i++) balls.push(mesh(parent, geometry, material));
    return phase => balls.forEach((ball, i) => ball.position.copy(curve.getPointAt((phase / 4 + i / beads) % 1)));
  }
  function applyVariants(groups, selected, fallback) {
    const active = Object.hasOwn(groups, selected) ? selected : fallback;
    for (const [name, node] of Object.entries(groups)) node.visible = name === active;
    return active;
  }

  function supportView() {
    const variants = {};
    const length = 8.5, y = 1.08;
    const supportXs = [-3.75, -2.5, -1.25, 0, 1.25, 2.5, 3.75];
    const railPart = part(root, 'running-rail');
    for (const z of [-gauge, gauge]) rail(railPart, points(-length / 2, length / 2, z, y, 2));
    explode(railPart, [0, .85, 0]);

    const ballasted = variants.ballasted = group(root, 'ballasted-support');
    layer(ballasted, 'track-formation', [9, .42, 3.7], [0, .07, 0], earth, { cut: true });
    layer(ballasted, 'track-subballast', [8.9, .23, 3.55], [0, .395, 0], fineStone, { cut: true, lift: .10 });
    const ballast = part(ballasted, 'track-ballast');
    const front = group(ballast, 'removable-ballast-shoulder');
    supportBox(ballast, [8.75, .31, 3.22 * .68], aggregate[2], [0, .67, -3.22 * .16]);
    supportBox(front, [8.75, .31, 3.22 * .32], aggregate[2], [0, .67, 3.22 * .34]);
    shell(front);
    const random = seeded();
    const stone = new THREE.OctahedronGeometry(.13, 0);
    for (let i = 0; i < 210; i++) {
      const x = (random() - .5) * 8.6, z = (random() - .5) * 3.2;
      if (Math.abs(z) < 1.35 && supportXs.some(s => Math.abs(x - s) < .25)) continue;
      const m = mesh(z > .58 ? front : ballast, stone, aggregate[i % 3], [x, .84 + random() * .045, z]);
      m.rotation.set(random(), random(), random());
      m.scale.set(.72 + random() * .7, .55 + random() * .4, .75 + random() * .6);
    }
    explode(ballast, [0, .18, 0]);
    const assembly = part(ballasted, 'track-ballasted');
    for (const x of supportXs) {
      const s = sleeper(assembly, x, 1.04, 2.75, 0, true); explode(s, [0, .30, 0]);
      for (const z of [-gauge, gauge]) seat(assembly, x, z, y, { detailed: x === 0 });
    }

    const slab = variants.slab = group(root, 'slab-support');
    layer(slab, 'track-formation', [9, .34, 3.7], [0, .03, 0], earth, { cut: true });
    layer(slab, 'track-slab', [8.9, .26, 3.55], [0, .33, 0], concreteEdge, { cut: true, lift: .10 });
    const direct = part(slab, 'track-direct-fixation');
    for (const z of [-gauge, gauge]) {
      layer(direct, 'track-plinth', [8.6, .48, .94], [0, .70, z], concrete, { cut: true, lift: .24 });
      for (const x of supportXs) seat(direct, x, z, y, { direct: true, detailed: x === 0 });
    }

    const embedded = variants.embedded = group(root, 'embedded-support');
    layer(embedded, 'track-slab', [8.9, .34, 3.5], [0, .70, 0], concreteEdge, { cut: true });
    const channel = part(embedded, 'track-embedded');
    for (const z of [-gauge, gauge]) {
      supportBox(channel, [8.65, .18, .52], concrete, [0, .96, z]);
      supportBox(channel, [8.6, .055, .44], rubber, [0, 1.0525, z]);
      for (const side of [-1, 1]) supportBox(channel, [8.6, .25, .11], rubber, [0, 1.205, z + side * .205]);
    }
    const surface = group(channel, 'removable-street-surface'); shell(surface);
    supportBox(surface, [8.7, .42, 1.27], paving, [0, 1.14, 0]);
    for (const side of [-1, 1]) supportBox(surface, [8.7, .42, .51], paving, [0, 1.14, side * 1.425]);
    for (let x = -3.75; x < 4; x += 1.25) for (const z of [0, -1.425, 1.425]) box(surface, [.012, .006, z === 0 ? 1.26 : .50], concreteEdge, [x, 1.353, z]);
    explode(surface, [0, .37, 0]);

    const wheel = wheelset(root, [-.1, y + railHeight + .42, 0]);
    explode(wheel.root, [0, 1.3, 0]);
    const cues = group(root, 'qualitative-load-path');
    cueArrow(cues, [-.1, 2.70, gauge], [-.1, y + railHeight + .06, gauge], C.field, .09);
    for (const z of [-gauge, gauge]) for (const dx of [-.75, .75]) cueArrow(cues, [0, 1.00, z], [dx, .42, z * 1.25], C.field, .06);
    const drainage = group(ballasted, 'illustrative-drainage');
    const moveWater = animatedPath(drainage, [[-2.0, .85, .15], [-2.05, .56, .7], [-2.2, .48, 1.7]], C.negative);
    registerAnimator(state => {
      const selected = applyVariants(variants, state.variant, 'ballasted');
      cues.visible = Boolean(state.signals) && state.exploded < .25;
      drainage.visible = Boolean(state.signals) && selected === 'ballasted' && state.exploded < .25;
      moveWater(state.phase || 0);
    });
  }

  function elevatedGuidewayView() {
    const exhibit = group(root, 'public-elevated-span');
    const concreteTones=[0xf0eee7,0xe5e3dc,0xeeede7,0xe7e5de].map(c=>mat(c,.96,.01));
    const deckFinish=mat(0xcdccc4,.96,.01), walkwayFinish=mat(0xdad7ce,.97,.01);
    const ground=mat(0x8a9093,.99,.0), ledge=mat(0x918d85,.97,.01);
    // Original exterior silhouette only: the public photographs do not
    // establish the hidden section or the rail/attachment design.
    const outline=[[-2.18,3.45],[2.18,3.45],[2.18,3.13],[1.68,3.08],[.98,2.24],[-.98,2.24],[-1.68,3.08],[-2.18,3.13]];
    function solid(parent, contour, length, x, material) {
      const outline=new THREE.Shape();contour.forEach(([z,y],i)=>i?outline.lineTo(z,y):outline.moveTo(z,y));outline.closePath();
      const geometry=new THREE.ExtrudeGeometry(outline,{depth:length,bevelEnabled:false});
      geometry.rotateY(Math.PI/2);geometry.translate(x,0,0);
      return mesh(parent, geometry, material);
    }
    box(exhibit,[15,.14,7.4],ground,[0,-.09,0]);
    const supports=part(exhibit,'guideway-columns');
    for(const x of [-5.65,5.65]){
      const pier=group(supports,'guideway-pier',[x,0,0]);
      solid(pier,[[-.55,0],[.55,0],[.67,1.69],[1.01,2.12],[-1.01,2.12],[-.67,1.69]],1.2,-.6,concreteTones[0]);
      box(pier,[1.05,.12,1.70],ledge,[0,2.18,0]);
    }
    const segments=part(exhibit,'guideway-span');
    for(let i=0;i<8;i++){
      const x=-6.8+i*1.7;
      const piece=solid(segments,outline,1.70,x,concreteTones[i%4]);
      piece.name='span-segment-'+(i+1);
    }
    const deck=part(exhibit,'guideway-walkway');
    for(const z of [-1.22,1.22])box(segments,[13.6,.018,1.53],deckFinish,[0,3.46,z]);
    for(let i=0;i<16;i++)box(deck,[.834,.095,.84],walkwayFinish,[-6.375+i*.85,3.498,0]);
    for(const z of [-2.075,2.075])box(segments,[13.6,.10,.20],concreteTones[1],[0,3.48,z]);
  }

  function fasteningView() {
    const variants = {};
    for (const variant of ['sleeper', 'direct']) {
      const v = variants[variant] = group(root, `${variant}-rail-seat`);
      const isDirect = variant === 'direct';
      const bed=layer(v, isDirect ? 'track-slab' : 'track-ballast', [3.7, isDirect ? .28 : .82, 3.25], [0, isDirect ? .06 : .38, 0], isDirect ? concreteEdge : aggregate[2], { cut: true });
      if (isDirect) {
        const plinth = layer(v, 'track-plinth', [2.9, .65, 1.7], [0, .525, 0], concrete, { cut: true, lift: .10 });
        // Generic reinforcement is visible only when the front concrete slice is removed.
        for (const z of [-.40, .40]) cylinder(plinth, .025, 2.65, M.core, [0, -.08, z], [0, 0, Math.PI / 2], 8);
      } else {
        const s = sleeper(v, 0, 1.00, 2.8, 0, true); s.scale.x = 2.7;
        explode(s, [0, .12, 0]);
        if(api.studio){
          const random=seeded(98241);
          const stone=new THREE.DodecahedronGeometry(1,0);
          const front=bed.getObjectByName('removable-front-section');
          for(let i=0;i<320;i++){
            const x=(random()-.5)*3.55,z=(random()-.5)*3.11;
            if(Math.abs(x)<.56&&Math.abs(z)<1.44)continue;
            const size=.04+random()*.055;
            const m=mesh(z>3.25*.18?front:bed,stone,aggregate[i%3],[x,.405+random()*.02,z]);
            if(z>3.25*.18)m.position.sub(front.position);
            m.scale.set(size*(1+random()*.5),size*.53,size*(1+random()*.51));
            m.rotation.set(random()*6,random()*6,random()*6);
          }
        }
      }
      const carrier = part(v, isDirect ? 'track-direct-fixation' : 'track-sleeper');
      const footY = isDirect ? .99 : 1.04;
      seat(carrier, 0, 0, footY, { direct: isDirect, detailed: true });
      const r = part(v, 'running-rail'); rail(r, points(-1.6, 1.6, 0, footY, 2)); explode(r, [0, 1.05, 0]);
      if (isDirect) for (const x of [-1.0, 1.0]) seat(carrier, x, 0, footY, { direct: true, detailed: false });
    }
    const ref=variants['60e1-most']=group(root,'60e1-most-reference');
    buildRailSeatReference(ref,api,createEquipmentDetails(api));
    ref.visible=false;
    const cues = group(root, 'fastening-force-path');
    cueArrow(cues, [0, 2.18, 0], [0, 1.43, 0], C.field, .08);
    for (const side of [-1, 1]) cueArrow(cues, [.07, 1.36, side * .23], [.07, 1.16, side * .13], C.yellow, .045);
    registerAnimator(state => {
      applyVariants(variants, state.variant, 'sleeper');
      cues.visible = state.variant!=='60e1-most' && Boolean(state.signals) && state.exploded < .20;
    });
  }

  function nose(parent, length = .83, slope = .24) {
    const shape = new THREE.Shape();
    shape.moveTo(.04, 0); shape.lineTo(length, -length * slope); shape.lineTo(length, length * slope); shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: .095, bevelEnabled: false, curveSegments: 1 });
    // Shape x/y become plan x/z; extrusion rises vertically after rotation.
    geo.rotateX(Math.PI / 2); geo.translate(0, railHeight, 0);
    mesh(parent, geo, M.aluminum);
    box(parent, [length * .65, .18, .095], M.core, [length * .58, .14, 0]);
  }

  function crossingCore(parent, at, { angle = .38, span = 1.1 } = {}) {
    const g = part(parent, 'track-frog', at);
    const slope = Math.tan(Math.atan(angle) / 2);
    g.rotation.y = -Math.atan(slope);
    const n = part(g, 'track-crossing-nose');n.name='tapered-vee';n.userData.labelAnchor=[.65,railHeight,0];
    nose(n, .65, slope);
    const vee=group(n,'crossing-vee-rails'),wings=part(g,'track-wing-rail');wings.name='crossing-wing-rails';wings.userData.labelAnchor=[-.4,railHeight,.4*slope+.07];
    for (const side of [-1, 1]) {
      rail(vee, points(.56, span, x => side * slope * x, 0, 3));
      rail(wings, [
        [-span, 0, side * slope * span], [-.40, 0, side * (.40 * slope + .07)],
        [-.05, 0, side * .18], [.47, 0, side * (.47 * slope + .18)],
        [.83, 0, side * (.83 * slope + .18)],
      ]);
    }
    box(g, [span * 1.9, .045, .79], M.core, [0, -.026, 0]);
    for (const x of [-.8, .65]) for (const z of [-.31, .31]) bolt(g, [x, .024, z], .030);
    return g;
  }

  function makeSwitch(parent, { small = false, full = false } = {}) {
    const railY = .72, x0 = full ? TURNOUT.approach : -6.8, x1 = full ? TURNOUT.departure : TURNOUT.end;
    const { toe, heel } = TURNOUT;
    const diverge = full ? branchCentre : crossoverBranchCentre;
    const timber = mat(0x6c5443, .88, .04), ballast = mat(0x696971, .94, .02);
    let lo = toe, hi = x1;
    for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (offsetPoint(m, diverge, -gauge, railY)[2] < gauge) lo = m; else hi = m; }
    const crossingParameter = (lo + hi) / 2;
    const crossingX = offsetPoint(crossingParameter, diverge, -gauge, railY)[0];
    const slope = (diverge(crossingParameter + .02) - diverge(crossingParameter - .02)) / .04;
    const halfAngle = Math.atan(slope) / 2, frogSpan = .94;
    const straightGap = frogSpan / Math.cos(halfAngle);
    const branchDx = (offsetPoint(crossingParameter + .01, diverge, -gauge, railY)[0] - offsetPoint(crossingParameter - .01, diverge, -gauge, railY)[0]) / .02;
    const branchGap = frogSpan * Math.cos(2 * halfAngle) / Math.cos(halfAngle) / branchDx;
    const turnout = part(parent, 'track-turnout');
    if (full) {
      // Subdivided shoulder ribbon. The plan widens with the timber fan,
      // then two ballast shoulders emerge where the departures separate.
      const bed=part(turnout,'track-ballast');bed.name='turnout-ballast-shoulders';
      const positions=[],indices=[];
      const span=(from,to,track)=>{
        const start=positions.length/3,steps=Math.ceil((to-from)/.45);
        for(let i=0;i<=steps;i++){
          const x=mix(from,to,i/steps),far=diverge(x);
          const lo=track==='branch'?far:0,hi=track==='shared'?far:lo;
          const inset=track==='shared'?0:Math.max(0,1.7-far/2);
          const left=lo-1.92+inset,right=hi+1.92-(track==='straight'?inset:0);
          positions.push(x,.115,left,x,.25,left,x,.52,left+.45,
            x,.52,right-.45,x,.25,right,x,.115,right);
          if(i)for(let j=0;j<5;j++){const k=start+(i-1)*6+j;indices.push(k,k+1,k+6,k+1,k+7,k+6);}
        }
      };
      span(x0,7.15,'shared');span(7.15,x1,'straight');span(7.15,x1,'branch');
      const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      geometry.setIndex(indices);geometry.computeVertexNormals();
      const shoulder=mesh(bed,geometry,ballast);shoulder.renderOrder=-98;
    } else {
      supportBox(turnout, [14.1, .24, 6.2], M.deck, [0, .14, 1.4], { background: true });
      layer(turnout, 'track-ballast', [13.95, .28, 6.0], [0, .40, 1.4], aggregate[2], { background: true });
    }
    const stock = part(turnout, 'track-stock-rail');
    rail(stock, points(x0, x1, -gauge, railY));
    rail(stock, offsetPoints(x0, x1, diverge, gauge, railY, full ? 110 : 38));
    const closure = part(turnout, 'track-closure-rail');
    rail(closure, points(heel, crossingX - straightGap, gauge, railY, 8));
    rail(closure, points(crossingX + straightGap, x1, gauge, railY, 8));
    rail(closure, offsetPoints(heel, crossingParameter - branchGap, diverge, -gauge, railY, 12));
    rail(closure, offsetPoints(crossingParameter + branchGap, x1, diverge, -gauge, railY, full ? 45 : 12));
    const bladeGroup = part(turnout, 'track-switch-rail');
    const bladePath = (side, movement) => Array.from({ length: 23 }, (_, i) => {
      const t = i / 22, x = mix(toe, heel, t), fade = (1 - t) ** 2;
      if (side < 0) {
        const p = offsetPoint(x, diverge, -gauge, railY);
        p[2] += mix(.29, .07455, movement) * fade;
        return p;
      }
      return [x, railY, gauge - mix(.07455, .29, movement) * fade];
    });
    const taper = t => .07 + .93 * Math.min(1, t * 3.2);
    const blades = [-1, 1].map(side => rail(bladeGroup, bladePath(side, 0), { taper }));
    if(full){
      const timberAt=(x,z,length,yaw=0)=>{
        const t=part(turnout,'track-sleeper',[x,railY-.143,z]);t.rotation.y=yaw;
        box(t,[.34,.206,length],timber);return t;
      };
      const semiPlate=(x,z,yaw=0)=>{
        const holder=group(turnout,'turnout-tie-plate',[x,railY-.021,z]);
        holder.rotation.y=yaw;box(holder,[.31,.042,.39],M.core);
        for(const side of [-1,1])box(holder,[.074,.020,.064],railFoot,[side*.09,.027,side*.151]);
      };
      for(let x=x0+.34;x<x1-.18;x+=.64){
        const upper=offsetAtWorldX(x,diverge,gauge,railY,x0,x1).point[2];
        const split=x>7.15;
        if(Math.abs(x+3.92)>.28){
          if(split){timberAt(x,0,2.68);timberAt(x,diverge(x),2.68,-Math.atan(branchSlope(x)));}
          else timberAt(x,(upper-gauge)/2,upper+gauge+.88);
        }
        semiPlate(x,-gauge);
        if(x<toe)semiPlate(x,gauge);
        else semiPlate(x,upper,split?-Math.atan(branchSlope(x)):0);
        if(x>heel && Math.abs(x-crossingX)>1.18){
          const inner=offsetAtWorldX(x,diverge,-gauge,railY,x0,x1).point[2];
          if(Math.abs(inner-gauge)>.4){semiPlate(x,gauge);semiPlate(x,inner,split?-Math.atan(branchSlope(x)):0);}
        }
      }
    } else for (let x = -6.4; x < 6.7; x += small ? 1.05 : .8) {
      const upper = offsetAtWorldX(x, diverge, gauge, railY, x0, x1);
      sleeper(turnout,x,railY-.04,upper.point[2]+gauge+.92,(upper.point[2]-gauge)/2,false);
    }
    crossingCore(turnout, [crossingX, railY, gauge], { angle: slope, span: frogSpan });
    const guard = part(turnout, 'track-check-rail');guard.name='straight-route-check-rail';guard.userData.labelAnchor=[crossingX-.75,railY+.303,-gauge+.146];
    rail(guard, [
      [crossingX - 1.3, railY, -gauge + .25], [crossingX - .9, railY, -gauge + .146],
      [crossingX + .9, railY, -gauge + .146], [crossingX + 1.3, railY, -gauge + .25],
    ], { section: checkSection });
    const branchGuard = part(turnout,'track-check-rail');branchGuard.name='diverging-route-check-rail';branchGuard.userData.labelAnchor=offsetPoint(crossingParameter-.75,diverge,gauge-.146,railY+.303);
    const guardPath = Array.from({length:17},(_,i)=>{
      const t=i/16,x=mix(crossingParameter-1.3,crossingParameter+1.3,t);
      const flare=Math.max(0,Math.abs(t-.5)-.35)/.15;
      return offsetPoint(x,diverge,gauge-mix(.146,.25,clamp(flare)),railY);
    });
    rail(branchGuard,guardPath,{section:checkSection.map(([z,y])=>[-z,y]).reverse()});
    // Generic teaching linkage only. The named Alstom assembly remains
    // in the drive exhibit, not on this ONR-plan-informed turnout.
    const stretch = part(turnout, 'track-stretcher', [-3.92, railY - .105, 0]);
    stretch.name='under-foot-turnout-linkage';
    box(stretch, [.095, .06, 1.53], M.core);
    box(stretch, [.12, .07, .16], insulator);
    for (const side of [-1, 1]) {
      box(stretch, [.10, .16, .07], M.steel, [0, .060, side * .71]);
      bolt(stretch, [0, .15, side * .71], .025);
    }
    let lastMovement = -1;
    function update(movement, state) {
      if (Math.abs(lastMovement - movement) > .0001) {
        blades.forEach((b, i) => b.update(bladePath(i ? 1 : -1, movement)));
        const fade = (1 - (-3.92 - toe) / (heel - toe)) ** 2;
        stretch.position.z = mix(.106, -.106, movement) * fade;
        lastMovement = movement;
      }
    }
    return { root: turnout, update, railY, diverge, crossingX, x0, x1, toe, heel };
  }

  function turnoutView() {
    const single = group(root, 'single-turnout');
    const assembly = makeSwitch(single, { full: true });
    const train = wheelset(single, [-2.7, assembly.railY + railHeight + .42, 0], { detail: false });
    train.root.name='turnout-running-wheelset';
    const routes = group(single, 'illustrative-running-path');
    const straightCue = group(routes, 'straight-path');
    const divergingCue = group(routes, 'diverging-path');
    tube(straightCue, points(TURNOUT.start, TURNOUT.finish, 0, 1.075, 2), .025, cueMaterial, { segments: 10 });
    tube(divergingCue, points(TURNOUT.start, TURNOUT.finish, assembly.diverge, 1.075, 64), .025, M.yellow, { segments: 32 });
    const crossover = part(root, 'track-crossover'); crossover.scale.setScalar(.49); crossover.position.z = 1.25;
    supportBox(crossover, [29, .23, 9], M.deck, [0, -.01, 0], { background: true });
    layer(crossover, 'track-ballast', [28.8, .42, 8.7], [0, .31, 0], aggregate[2], { background: true });
    const left = group(crossover, 'first-turnout', [-7.3, 0, -3.1]);
    const right = group(crossover, 'second-turnout', [7.3, 0, 3.1]); right.rotation.y = Math.PI;
    const a = makeSwitch(left, { small: true }), b = makeSwitch(right, { small: true });
    const connecting = part(crossover, 'track-closure-rail');
    for (const side of [-1, 1]) {
      rail(connecting, points(-.50, .50, side * gauge, .72, 2));
      rail(connecting, points(-14.1, .50, 3.1 + side * gauge, .72, 2));
      rail(connecting, points(-.50, 14.1, -3.1 + side * gauge, .72, 2));
    }
    for (let x = -13.5; x < 14; x += 1.1) {
      if (x > -.1) sleeper(crossover, x, .68, 2.72, -3.1);
      if (x < .1) sleeper(crossover, x, .68, 2.72, 3.1);
    }
    const linkCue = group(crossover, 'complete-crossover-path');
    const linkPoints = [...points(-6.3, 6.8, a.diverge, 1.10, 28).map(p => [p[0] - 7.3, p[1], p[2] - 3.1]),
      ...points(6.8, -6.3, b.diverge, 1.10, 28).map(p => [7.3 - p[0], p[1], 3.1 - p[2]])];
    tube(linkCue, linkPoints, .05, cueMaterial, { segments: 52 });
    const crossCurve=new THREE.CatmullRomCurve3(linkPoints.map(p=>new THREE.Vector3(...p)));
    const crossTrain=wheelset(crossover,[-13.6,assembly.railY+railHeight+.42,-3.1],{detail:false});
    crossTrain.root.name='crossover-running-wheelset';
    registerAnimator(state => {
      const cross = state.variant === 'crossover', divergent = state.variant === 'diverging';
      single.visible = !cross; crossover.visible = cross;
      assembly.update(divergent ? 1 : 0, state); a.update(1, state); b.update(1, state);
      routes.visible = Boolean(state.signals) && state.exploded < .2;
      straightCue.visible = !divergent; divergingCue.visible = divergent;
      linkCue.visible = Boolean(state.signals);
      const progress=studyProgress(state),pose=turnoutPosition(progress,divergent?'diverging':'straight',Boolean(state.turnoutDetail));
      train.root.position.x=pose.x;train.root.position.z=pose.z;
      train.root.rotation.y=pose.yaw;
      train.wheels.forEach(w=>{w.rotation.z=-pose.distance/train.radius;});
      const p=crossCurve.getPointAt(progress),t=crossCurve.getTangentAt(progress);
      crossTrain.root.position.set(p.x,assembly.railY+railHeight+crossTrain.radius,p.z);
      crossTrain.root.rotation.y=-Math.atan2(t.z,t.x);
      crossTrain.wheels.forEach(w=>{w.rotation.z=-progress*crossCurve.getLength()/crossTrain.radius;});
    });
  }

  function driveView() {
    // The shortened view shares the switch's rail-contact relationships but
    // does not construct the distant crossing or a second full scene.
    const railY = .84, toe = -2.75, heel = 2.25;
    layer(root, 'track-turnout', [7.2, .25, 5.0], [0, .19, -.65], concreteEdge, { cut: true });
    layer(root, 'track-ballast', [7.05, .30, 4.8], [0, .46, -.65], aggregate[2], { cut: true });
    const stock = part(root, 'track-stock-rail');
    rail(stock, points(-3.3, 3.3, -gauge, railY, 2));
    const centerline = x => .57 * smooth((x - toe) / (heel - toe));
    const outer = x => offsetAtWorldX(x, centerline, gauge, railY, -3.3, 3.3);
    rail(stock, offsetPoints(-3.3, 3.3, centerline, gauge, railY, 28));
    for (let x = -3.05; x < 3.3; x += .75) {
      const upper = outer(x), d = upper.point[2] - gauge;
      if(Math.abs(x+2.35)>.65)sleeper(root, x, .80, 2.8 + d, d / 2, false);
      if (x > -.4) {
        seat(root, x, -gauge, railY, { detailed: false, lifted: false });
        const upperSeat = seat(root, x, upper.point[2], railY, { detailed: false, lifted: false });
        upperSeat.rotation.y = -Math.atan((centerline(upper.parameter + .01) - centerline(upper.parameter - .01)) / .02);
      }
    }
    const blades = part(root, 'track-switch-rail');
    const bladePath = (side, movement) => Array.from({ length: 29 }, (_, i) => {
      const x = mix(toe, 3.3, i / 28);
      const t = clamp((x - toe) / (heel - toe)), f = (1 - t) ** 2;
      if (side < 0) {
        const p = offsetPoint(x, centerline, -gauge, railY); p[2] += mix(.29, .07455, movement) * f;
        return p;
      }
      return [x, railY, gauge - mix(.07455, .29, movement) * f];
    });
    const taper = t => .065 + .935 * Math.min(1, t * 3);
    const bladeMeshes = [-1, 1].map(side => rail(blades, bladePath(side, 1), { taper }));
    const bladeAt=(side,x,movement)=>{if(side<0){const at=offsetAtWorldX(x,centerline,-gauge,railY,toe,3.3),fade=(1-clamp((at.parameter-toe)/(heel-toe)))**2;at.point[2]+=mix(.29,.07455,movement)*fade;return at.point;}const fade=(1-clamp((x-toe)/(heel-toe)))**2;return [x,railY,gauge-mix(.07455,.29,movement)*fade];};
    const machine=buildPointMachine(root,api,{position:[-2.35,.59,-2.05],railY,bladeAt});
    let last = -1;
    registerAnimator(state => {
      const {movement, lock:lockFraction, indication}=pointMachineState(studyProgress(state),state.variant);
      if (Math.abs(movement - last) > .0001) {
        bladeMeshes.forEach((b, i) => b.update(bladePath(i ? 1 : -1, movement)));
        last = movement;
      }
      machine.update(movement, {...state,pointLockFraction:lockFraction,pointIndication:indication});
    });
  }

  function interruptedRail(parent, x0, x1, zFn, railY, breaks, clearance = .16) {
    let from = x0;
    for (const center of [...breaks].sort((a, b) => a - b)) {
      const until = center - clearance;
      if (until > from) rail(parent, points(from, until, zFn, railY, 6));
      from = center + clearance;
    }
    if (from < x1) rail(parent, points(from, x1, zFn, railY, 6));
  }

  function crossingView() {
    const variants = {}, railY = .86;
    const frog = variants.frog = group(root, 'frog-and-opposite-check-rail');
    layer(frog,'track-turnout',[8.1,.28,6.7],[0,.21,1.23],mat(0x70747a,.93,.01),{cut:true});
    const gravel=layer(frog,'track-ballast',[7.95,.30,6.5],[0,.48,1.23],mat(0x5b5b61,.99,.01),{cut:true});
    const gravelFront=gravel.getObjectByName('removable-front-section');
    const scatter=seeded(41131), stone=new THREE.IcosahedronGeometry(1,0);
    const rock=stone.getAttribute('position');
    // Both groups share the gravel origin. The removable front begins at
    // local z = 1.17, not at zero. Keep stones inside their own cut section.
    const beds=[{root:gravel,z0:-3.15,z1:1.07},{root:gravelFront,z0:1.27,z1:3.15}];
    for(const {root:bed,z0,z1} of beds){
      const positions=[],colors=[];
      const count=Math.round((z1-z0)*(api.studio?154:58));
      for(let i=0;i<count;i++){
        const x=(scatter()-.5)*7.75,z=mix(z0,z1,scatter()),a=scatter()*6.283;
        const w=.05+scatter()*.048, d=.052+scatter()*.05, h=.026+scatter()*.034;
        const c=new THREE.Color().setHSL(.64,.045,.17+scatter()*.17);
        for(let v=0;v<rock.count;v++){
          const u=rock.getX(v)*w,k=rock.getZ(v)*d;
          positions.push(x+u*Math.cos(a)-k*Math.sin(a),.153+rock.getY(v)*h,z+u*Math.sin(a)+k*Math.cos(a));
          colors.push(c.r,c.g,c.b);
        }
      }
      const surf=new THREE.BufferGeometry();
      surf.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
      surf.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      surf.computeVertexNormals();
      // The illustrated renderer uses material tone, not vertex colours.
      mesh(bed,surf,api.studio
        ? new THREE.MeshStandardMaterial({vertexColors:true,roughness:.98})
        : mat(0x717178,.98,.01));
    }
    stone.dispose();
    const running = part(frog, 'running-rail');
    const opposite = rail(running, points(-3.75, 3.75, -gauge, railY, 2)).node;
    opposite.name = 'crossing-opposite-running-rail';
    const k = .40, branchSpacing = 2 * gauge * Math.hypot(1, k);
    const approach = rail(running, points(-3.75,-1.05,gauge,railY,4)).node;
    approach.name = 'crossing-straight-approach';
    const departure = rail(running,points(1.65,3.75,gauge,railY,4)).node;
    departure.name = 'crossing-straight-departure';
    rail(running,points(-3.75,-1.05,x=>gauge+k*x,railY,4));
    rail(running,points(1.65,3.75,x=>gauge+k*x,railY,4));
    rail(running,points(-3.75,3.75,x=>gauge+branchSpacing+k*x,railY,6));
    const core = part(frog,'track-frog');
    const n = part(core,'track-crossing-nose');
    n.name='crossing-tapered-nose';
    n.userData.labelAnchor=[.58,railY+railHeight,.9];
    const wings=part(core,'track-wing-rail');
    wings.name='crossing-shaped-wing-rails';
    wings.userData.labelAnchor=[-.55,railY+railHeight,1.04];
    const w = rail(wings,[[-1.06,railY,.90],[-.70,railY,.90],[-.30,railY,1.027],
      [-.12,railY,1.028],[.21,railY,1.028],[.29,railY,1.075],[.40,railY,1.24],
      [.64,railY,1.36]]).node;
    w.name='crossing-straight-wing';
    rail(wings,[[-1.06,railY,.476],[-.64,railY,.644],[-.42,railY,.654],
      [-.22,railY,.624],[.25,railY,.552],[.53,railY,.489]]);
    const taper=t=>Math.min(1,.17+t*2.85);
    const noseRail=rail(n,points(.015,1.66,gauge,railY,26),{taper}).node;
    noseRail.name='crossing-straight-nose';
    rail(n,points(.015,1.66,x=>gauge+k*x,railY,26),{taper});
    // Dark casting/base mass below the two running heads; does not bridge the flange passages.
    const cast = [[.06,railY,.905],[.31,railY,.962],[.69,railY,1.04],[1.14,railY,1.13]];
    rail(n,cast,{section:[[-.16,0],[.16,0],[.15,.078],[-.15,.078]],material:M.core,
      taper:t=>.25+.75*t});
    explode(core,[0,.50,0]);
    const check=part(frog,'track-check-rail');
    check.userData.labelAnchor=[-.12,railY+.29,-.75];
    const guide=rail(check,[[-1.62,railY,-.65],[-1.17,railY,-.755],[1.17,railY,-.755],[1.62,railY,-.65]],{section:checkSection}).node;
    guide.name='crossing-flange-back-guide';
    for(const x of [-1.10,0,1.10]){
      box(check,[.14,.06,.16],M.core,[x,railY+.038,-.79]);
      bolt(check,[x,railY+.08,-.69],.023);
    }
    explode(check,[0,.35,.20]);
    for(let x=-3.4;x<3.6;x+=.85){
      const high=gauge+branchSpacing+k*x;
      sleeper(frog,x,railY-.04,high+gauge+.8,(high-gauge)/2,false);
      seat(frog,x,-gauge,railY,{detailed:false,lifted:false});
      if(Math.abs(x)>1.65)seat(frog,x,gauge,railY,{detailed:false,lifted:false});
      if(Math.abs(x)<1.29){
        for(const z of [gauge-.18,gauge+.23]){
          box(frog,[.30,.024,.16],M.core,[x,railY-.012,z]);
          bolt(frog,[x,railY,z],.021);
        }
      }
    }
    const train=wheelset(frog,[-2.8,railY+railHeight+.42,0]);
    train.root.name='crossing-running-wheelset';
    explode(train.root,[0,.85,0]);
    const contact=group(frog,'paired-wheel-contact-markers');
    const treadMaterial=new THREE.MeshBasicMaterial({color:0x1280e7,depthTest:false,depthWrite:false,toneMapped:false});
    const guideMaterial=new THREE.MeshBasicMaterial({color:0xd8880c,depthTest:false,depthWrite:false,toneMapped:false});
    const noseCue=mesh(contact,new THREE.SphereGeometry(.042,14,8),treadMaterial,[0,0,0]);
    const wingCue=mesh(contact,new THREE.SphereGeometry(.042,14,8),treadMaterial,[0,0,0]);
    const oppositeCue=mesh(contact,new THREE.SphereGeometry(.042,14,8),treadMaterial,[0,0,0]);
    const back=mesh(contact,new THREE.SphereGeometry(.035,14,8),guideMaterial,[0,0,0]);
    noseCue.name='nose-tread-witness';wingCue.name='wing-tread-witness';
    oppositeCue.name='opposite-tread-witness';back.name='flange-back-witness';
    // Fine leader extensions make the contact witnesses readable past the
    // wheel silhouette. The inner end remains anchored to the actual hit.
    for(const [marker,dz,finish] of [[wingCue,.17,treadMaterial],[noseCue,-.15,treadMaterial],
      [oppositeCue,-.13,treadMaterial],[back,.15,guideMaterial]]){
      const end=[-.53,.098,dz];
      tube(marker,[[0,0,0],[-.29,.045,dz*.67],end],.014,finish,{segments:8});
      mesh(marker,new THREE.SphereGeometry(.035,10,6),finish,end);
      marker.traverse(n=>{n.renderOrder=96;n.castShadow=false;n.receiveShadow=false;});
    }
    const ray=new THREE.Raycaster(), down=new THREE.Vector3(0,-1,0), alongZ=new THREE.Vector3(0,0,1);
    const to=new THREE.Vector3(), point=new THREE.Vector3(), hits=[];
    const wingTreadBands=[1.027,1.010,.985,.960,.935,.913,.9];
    // Witnesses sit on the rendered surfaces. Test the outer tread band for
    // the wing, not the wheel centre, where there is an intentional gap.
    function pick(node,x,y,z,dir){
      ray.set(frog.localToWorld(to.set(x,y,z)),dir);
      hits.length=0;ray.intersectObject(node,false,hits);
      return hits[0] ? frog.worldToLocal(point.copy(hits[0].point)) : null;
    }
    function place(marker,hit){
      marker.visible=Boolean(hit);
      if(hit)marker.position.copy(hit);
    }

    const diamond = variants.diamond = part(root, 'track-diamond-crossing');
    layer(diamond, 'track-slab', [8.4, .32, 7.7], [0, .19, 0], concreteEdge, { cut: true });
    const main = part(diamond, 'running-rail');
    const angle = .76, slope = Math.tan(angle), normal = Math.sqrt(1 + slope * slope);
    const intersections = [];
    for (const sideA of [-1, 1]) {
      const za = sideA * gauge;
      const xs = [-1, 1].map(sideB => (za - sideB * gauge * normal) / slope);
      interruptedRail(main, -3.75, 3.75, za, railY, xs);
      for (let i = 0; i < xs.length; i++) intersections.push([xs[i], za]);
    }
    for (const side of [-1, 1]) {
      const z = x => slope * x + side * gauge * normal;
      const ends = [-gauge, gauge].map(za => (za - side * gauge * normal) / slope);
      interruptedRail(main, -2.35, 2.35, z, railY, ends);
    }
    for (const [index,[x,z]] of intersections.entries()) {
      const common=Math.abs(x)>1;
      const region=group(diamond,`${common?'Common':'Obtuse'} crossing region ${index+1}`,[x,railY-.02,z]);
      box(region,[.72,.045,.66],common?M.yellow:M.teal);
    }
    for (let x = -3.4; x < 3.5; x += .85) for (const z of [-gauge, gauge]) {
      if (intersections.some(([ix, iz]) => Math.abs(x - ix) < .55 && Math.abs(z - iz) < .1)) continue;
      layer(diamond, 'track-plinth', [.60, .37, .84], [x, .535, z], concrete);
      seat(diamond, x, z, railY, { direct: true, detailed: false, lifted: false });
    }
    for (let x = -2.05; x < 2.2; x += .64) for (const side of [-1, 1]) {
      const z = slope * x + side * gauge * normal;
      if (intersections.some(([ix, iz]) => Math.hypot(x - ix, z - iz) < .58)) continue;
      const support = group(diamond, 'diagonal-direct-support', [x, 0, z]); support.rotation.y = -angle;
      layer(support, 'track-plinth', [.60, .37, .84], [0, .535, 0], concrete);
      seat(support, 0, 0, railY, { direct: true, detailed: false, lifted: false });
    }
    const through = group(diamond, 'separate-through-alignments');
    tube(through, points(-3.5, 3.5, 0, railY + .37, 2), .023, cueMaterial, { segments: 10 });
    tube(through, points(-2.35, 2.35, x => slope * x, railY + .37, 2), .023, M.signal, { segments: 10 });
    registerAnimator(state => {
      const active = applyVariants(variants, state.variant, 'frog');
      const x = -2.8 + studyProgress(state)*5.6;
      train.root.position.x = x;
      for (const w of train.wheels) w.rotation.z = -x / .42;
      const show=Boolean(state.signals)&&active==='frog'&&state.exploded<.001;
      contact.visible=show;
      if(show){
        frog.updateWorldMatrix(true,true);
        const at=railY+railHeight+.074;
        wingCue.visible=false;
        for(const z of wingTreadBands){
          const hit=pick(w,x,at,z,down);
          if(hit&&Math.abs(hit.y-(railY+railHeight))<.005){place(wingCue,hit);break;}
        }
        place(noseCue,pick(x<0?approach:x>1.65?departure:noseRail,x,at,.9,down));
        place(oppositeCue,pick(opposite,x,at,-.9,down));
        const guideHit=pick(guide,x,railY+.270,-.82,alongZ);
        // The tangent flange-back plane is at -.797 for the illustrated axle.
        // Only show the lateral witness beside the close, parallel portion.
        place(back,guideHit&&Math.abs(guideHit.z+.797)<.004 ? guideHit:null);
      }
      through.visible = Boolean(state.signals) && state.exploded < .15;
      core.visible = true;
    });
  }

  if (id === 'elevated-guideway') elevatedGuidewayView();
  else if (id === 'track-support') supportView();
  else if (id === 'rail-fastening') fasteningView();
  else if (id === 'turnout') turnoutView();
  else if (id === 'switch-drive') driveView();
  else if (id === 'crossing') crossingView();
  return root;
}


