import {pointMachineState} from './point-machine.js';

const answers = ['A', 'B', 'Neither'];

// Every visible observation and assessment uses the same state as the rods,
// blades, locks and indication in the shipping scene. No saved pass state.
export function pointPredictionState({phase = 0, variant = 'proved', prediction = '', observed = false} = {}) {
  const current = pointMachineState(phase, variant);
  const bladesAtB = current.near.closed && current.far.open;
  const bothLocked = current.near.locked && current.far.locked;
  const bothAvailable = current.near.available && current.far.available;
  const answered = answers.includes(prediction);
  const assessed = answered && observed && current.phase === 1;
  const explanation = current.proof
    ? 'Both blades are at B, both locks are engaged and both detector inputs are available. B indication is returned. The interlocking still needs its other route conditions.'
    : !bothAvailable
      ? `${bladesAtB && bothLocked ? 'The blades are at B and locked, but' : 'In this case,'} a detector input is missing. Physical position alone cannot return B indication.`
      : !bladesAtB
        ? 'The blades have not reached the B arrangement. B indication requires the near blade closed and the far blade open, with both locks and both detector inputs.'
        : 'The blades have reached B, but the locks are not fully engaged. Arrival alone does not establish B indication.';
  return {
    current, answered, assessed,
    correct: assessed ? prediction === current.indication : null,
    explanation,
    conditions: [
      {id:'blades', label:'B blade positions', met:bladesAtB, detail:`Near ${current.nearPosition.toLowerCase()} · far ${current.farPosition.toLowerCase()}`},
      {id:'locks', label:'Both locks engaged', met:bothLocked, detail:current.locking},
      {id:'detectors', label:'Both detector inputs', met:bothAvailable, detail:bothAvailable ? 'Both available' : 'Far-blade input missing'},
    ],
  };
}

export function createPointPrediction(host, {onObserve, onRestart} = {}) {
  let context = {active:false, phase:0, variant:'proved'}, prediction = '', observed = false;
  host.innerHTML = `<div class="point-prediction-heading"><h2>Predict, then inspect</h2><button type="button" data-prediction-reset>Start again</button></div>
    <label for="point-prediction-choice">At the end of this throw, which indication will be returned?</label>
    <div class="point-prediction-actions"><select id="point-prediction-choice"><option value="">Choose your prediction</option><option value="A">A indication</option><option value="B">B indication</option><option value="Neither">Neither indication</option></select><button type="button" data-prediction-observe disabled>Observe the end</button></div>
    <div class="point-prediction-result" hidden><p data-prediction-verdict role="status" aria-atomic="true"></p><p data-prediction-reason></p><ul class="point-evidence" aria-label="Conditions for B indication"></ul><button type="button" data-point-chapter="interlocking">Trace this indication to the interlocking →</button></div>
    <p class="point-prediction-hint" data-prediction-hint>Choose a prediction, then inspect the end state. You can explore the stages at any time.</p><a class="point-reading-link" href="./reading.html#guide-point-machine">Read the same conditions without motion →</a>`;
  const choice = host.querySelector('select');
  const observe = host.querySelector('[data-prediction-observe]');
  const result = host.querySelector('.point-prediction-result');
  const verdict = host.querySelector('[data-prediction-verdict]');
  const reason = host.querySelector('[data-prediction-reason]');
  const evidence = host.querySelector('.point-evidence');
  const hint = host.querySelector('[data-prediction-hint]');

  function refresh() {
    const assessment = pointPredictionState({...context, prediction, observed});
    host.hidden = !context.active;
    choice.value = prediction;
    observe.disabled = !assessment.answered;
    result.hidden = !assessment.assessed;
    hint.hidden = assessment.assessed;
    if (!assessment.assessed) {
      verdict.textContent = '';
      hint.textContent = assessment.answered
        ? 'Prediction selected. Observe the end to compare it with this case.'
        : 'Choose a prediction, then inspect the end state. You can explore the stages at any time.';
      return;
    }
    verdict.textContent = `${assessment.correct ? 'Your prediction matches.' : 'Compare your prediction.'} You chose ${prediction}; the model returns ${assessment.current.indication}.`;
    reason.textContent = assessment.explanation;
    evidence.replaceChildren(...assessment.conditions.map(condition => {
      const item = host.ownerDocument.createElement('li');
      item.dataset.condition = condition.id;
      item.dataset.met = String(condition.met);
      const label = host.ownerDocument.createElement('strong');
      label.textContent = `${condition.met ? 'Met' : 'Not met'} · ${condition.label}`;
      const detail = host.ownerDocument.createElement('span');
      detail.textContent = condition.detail;
      item.append(label, detail);
      return item;
    }));
  }
  choice.addEventListener('change', () => {
    prediction = answers.includes(choice.value) ? choice.value : '';
    observed = false;
    refresh();
  });
  observe.addEventListener('click', () => {
    if (!answers.includes(prediction)) return;
    observed = true;
    onObserve?.();
    refresh();
  });
  host.querySelector('[data-prediction-reset]').addEventListener('click', () => {
    prediction = ''; observed = false;
    onRestart?.();
    refresh();
    choice.focus({preventScroll:true});
  });
  return {
    update(next) {
      if (next.active === context.active && next.phase === context.phase && next.variant === context.variant) return;
      if (!next.active || next.variant !== context.variant) {
        prediction = ''; observed = false;
      } else if (next.phase < 1) observed = false;
      context = {...next};
      refresh();
    },
  };
}
