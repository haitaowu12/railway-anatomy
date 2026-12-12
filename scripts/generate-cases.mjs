import {caseModelUrl} from '../dist/case-route.js';
import {writeFile} from 'node:fs/promises';
import {CASES} from '../dist/worked-cases.js';
import {figure} from '../dist/case-figures.js';
import {byId} from '../dist/facility-catalog.js';

function article(c,i){
  const start=c.result(c.start);
  const facility=byId.get(c.sites[0]);
  const input=c.choices?`<fieldset><legend>${c.control}</legend>${c.choices.map((s,k)=>`<label><input type="radio" name="${c.id}" value="${k}" ${c.start===k?'checked':''}> ${s}</label>`).join('')}</fieldset>`:
    `<label for="set-${c.id}">${c.control}</label>
     <div class="scale"><input type="range" id="set-${c.id}" min="${c.min}" max="${c.max}" step="${c.step}" value="${c.start}"><output for="set-${c.id}"></output></div>`;
  return `<article id="${c.id}" aria-labelledby="${c.id}-title">
    <div class="brief">
      <div class="eyebrow">Case 0${i+1} / 0${CASES.length} · ${c.short}</div>
      <h2 id="${c.id}-title" tabindex="-1">${c.title}</h2>
      <p class="question">${c.question}</p>
      <p>${c.setup}</p>
      <div class="further">
        <a href="${caseModelUrl(c,c.start).replaceAll('&','&amp;')}">Locate in the model · ${facility.title} →</a>
        <a href="./reading.html#concept-${c.topic}">Study the related component →</a>
      </div>
    </div>
    <div class="trial">
      <div class="figure">${figure(c,c.start)}</div>
      <div class="controls" hidden>${input}
        <div class="choices"><button type="button" data-compare>Try another value</button><button type="button" data-reset>Reset</button></div>
      </div>
      <div class="finding" role="status" aria-atomic="true" data-alert="${start.alert}"><strong>${start.value}</strong><p>${start.summary}</p></div>
    </div>
    <div class="debrief">
      <details><summary>Explain the starting result</summary><p>${c.explain}</p><h3>What would you check next?</h3><p>${c.check}</p></details>
      <section><h3>Follow the evidence</h3><a href="${c.url}" rel="noopener noreferrer" target="_blank">${c.source} ↗</a><p>${c.read}</p></section>
    </div>
  </article>`;
}
export async function generateCases(){
  const html=`<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Worked cases · Railway Anatomy</title>
<link rel="icon" href="./assets/mark.svg" type="image/svg+xml">
<link rel="stylesheet" href="./facilities.css">
<link rel="stylesheet" href="./cases.css">
<script type="module" src="./case-activity.js"></script>
</head>
<body>
<a class="skip" href="#study">Skip to the cases</a>
<header>
  <a class="brand" href="./index.html"><img src="./assets/mark.svg" width="34" height="34" alt=""><span><strong>Railway</strong><small>ANATOMY</small></span></a>
  <nav aria-label="Main navigation"><a href="./index.html">Explore</a><a href="./facilities.html">Facilities</a><a href="./index.html#learn">Learn</a><a href="./cases.html" aria-current="page">Cases</a><a href="./index.html#reference">Field guide</a></nav>
  <a class="return" href="./reading.html">Reading &amp; sources ↗</a>
</header>
<main id="study">
  <h1>Worked cases</h1>
  <a href="./experiments.html">Continue to the engineering experiments →</a>
  <a id="case-return" hidden>Return to the original equipment →</a>
  <p id="subtitle">Predict what will change, then test one assumption. All values are illustrative and have no operational authority.</p>
  <nav id="index" aria-label="Worked cases">${CASES.map(c=>`<a href="#${c.id}">${c.short}</a>`).join('')}</nav>
  <noscript>Each case shows its starting observation. Enable JavaScript to change the values.</noscript>
  ${CASES.map(article).join('\n  ')}
</main>
</body>
</html>
`;
  await writeFile(new URL('../dist/cases.html',import.meta.url),html);
}
