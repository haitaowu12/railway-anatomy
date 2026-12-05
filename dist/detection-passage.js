// A replayable teaching example, not detector timing, logic or recovery settings.
export const DETECTION_BOUNDARIES = Object.freeze([-2.5, 2.5]);
export const AXLE_OFFSETS = Object.freeze([-.65, .65]);
export function detectionPassage(phase, interrupted = false) {
  const progress = Math.max(0, Math.min(1, (Number(phase) || 0) / 5));
  const [entry, exit] = DETECTION_BOUNDARIES;
  const position = Math.min(interrupted ? 2.62 : 4.65, -4.65 + 9.3 * progress);
  const axles = AXLE_OFFSETS.map(offset => position + offset);
  const entered = axles.filter(x => x > entry).length;
  const exited = axles.filter(x => x > exit).length;
  return { position, axles, entered, exited, remaining: entered - exited, occupied: entered !== exited };
}
