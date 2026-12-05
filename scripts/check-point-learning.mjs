import assert from 'node:assert/strict';
import {pointMachineState} from '../dist/point-machine.js';
import {pointPredictionState, createPointPrediction} from '../dist/point-learning.js';

for (const variant of ['proved', 'unproved', 'detector-missing']) {
  for (const phase of [0, .15, .45, .72, .83, .9, 1]) {
    const current = pointMachineState(phase, variant);
    for (const prediction of ['', 'A', 'B', 'Neither', 'route-clear']) {
      const result = pointPredictionState({phase, variant, prediction, observed:true});
      assert.deepEqual(result.current, current, 'Assessment must use the displayed model state');
      assert.equal(result.assessed, phase === 1 && ['A', 'B', 'Neither'].includes(prediction));
      assert.equal(result.correct, result.assessed ? prediction === current.indication : null);
      assert.equal(result.conditions[0].met, current.near.closed && current.far.open);
      assert.equal(result.conditions[1].met, current.near.locked && current.far.locked);
      assert.equal(result.conditions[2].met, current.near.available && current.far.available);
    }
  }
}
const missing = pointPredictionState({phase:1, variant:'detector-missing', prediction:'B', observed:true});
assert.equal(missing.correct, false);
assert.deepEqual(missing.conditions.map(condition => condition.met), [true, true, false]);
assert.match(missing.explanation, /at B and locked/);
assert.match(missing.explanation, /input is missing/);
const arrived = pointPredictionState({phase:.72, variant:'proved'});
assert.deepEqual(arrived.conditions.map(condition => condition.met), [true, false, true]);
assert.match(arrived.explanation, /locks are not fully engaged/);
assert.match(pointPredictionState({phase:1}).explanation, /other route conditions/);
assert.equal(pointPredictionState({phase:1, prediction:'B'}).correct, null, 'An unobserved prediction is not graded');

// Exercise the shipping controller's actual listeners and updates. Browser
// coverage separately checks rendered markup, focus and the real scene.
class Element {
  constructor() { this.listeners = {}; this.dataset = {}; this.children = []; }
  addEventListener(type, handler) { this.listeners[type] = handler; }
  fire(type) { this.listeners[type]?.(); }
  append(...nodes) { this.children.push(...nodes); }
  replaceChildren(...nodes) { this.children = nodes; }
  focus() { this.focused = true; }
}
const selectors = ['select','[data-prediction-observe]','.point-prediction-result','[data-prediction-verdict]','[data-prediction-reason]','.point-evidence','[data-prediction-hint]','[data-prediction-reset]'];
const nodes = new Map(selectors.map(selector => [selector, new Element()]));
const host = new Element();
host.ownerDocument = {createElement:() => new Element()};
host.querySelector = selector => { assert(nodes.has(selector), `Unknown control ${selector}`); return nodes.get(selector); };
let context = {active:true, phase:0, variant:'proved'}, observations = 0;
const controller = createPointPrediction(host, {
  onObserve() { observations++; context.phase = 1; controller.update(context); },
  onRestart() { context.phase = 0; controller.update(context); },
});
const choice = nodes.get('select'), observe = nodes.get('[data-prediction-observe]');
const result = nodes.get('.point-prediction-result'), verdict = nodes.get('[data-prediction-verdict]');
const choose = value => { choice.value = value; choice.fire('change'); };
controller.update(context);
assert.equal(observe.disabled, true);
observe.fire('click'); assert.equal(observations, 0, 'Unanswered observation should not grade');
choose('B'); observe.fire('click');
assert.equal(result.hidden, false); assert.match(verdict.textContent, /Your prediction matches/);
assert.equal(context.phase, 1);
context.variant = 'detector-missing'; controller.update(context);
assert.equal(choice.value, ''); assert.equal(result.hidden, true); assert.equal(verdict.textContent, '');
choose('B'); observe.fire('click');
assert.match(verdict.textContent, /Compare your prediction/); assert.match(verdict.textContent, /model returns Neither/);
choose('Neither'); assert.equal(result.hidden, true, 'Changing the answer must not retain a previous grade');
observe.fire('click'); assert.match(verdict.textContent, /Your prediction matches/);
context.phase = .72; controller.update(context);
assert.equal(result.hidden, true); assert.equal(verdict.textContent, '', 'Scrubbing must clear the old success');
context.phase = 1; controller.update(context);
assert.equal(result.hidden, true, 'Returning to the end must not resurrect a stale grade');
observe.fire('click'); assert.equal(result.hidden, false);
nodes.get('[data-prediction-reset]').fire('click');
assert.equal(context.phase, 0); assert.equal(choice.value, ''); assert.equal(result.hidden, true); assert(choice.focused);
context.active = false; controller.update(context); assert(host.hidden);
context.active = true; controller.update(context); assert.equal(observe.disabled, true);
console.log('PASS point prediction: shared mechanism truth, three outcomes, arrival before locking, wrong-answer recovery, case/answer/stage invalidation and keyboard reset target');
