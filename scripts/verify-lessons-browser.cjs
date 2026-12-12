const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.ANATOMY_URL || 'http://127.0.0.1:8843/';

async function runLesson(page, lesson) {
  const {id, launch, question, choices, feedback, answer, prediction, transfer} = lesson;
  const marker = 'My prediction «' + id + '»';
  await page.waitForURL(url => url.hash === '#learn/' + id);
  const prompt = page.locator('.lesson-predict:visible');
  await prompt.waitFor();
  assert.ok((await prompt.textContent()).includes(prediction));
  if (!await prompt.locator('textarea').isVisible()) await prompt.locator('summary').click();
  await prompt.locator('textarea').fill(marker);
  const phase = page.locator('#phase');
  const before = await phase.inputValue();
  const sketch=page.locator('[data-lesson-sketch="'+id+'"]:visible');
  const choicesInSketch=sketch.locator('input[type=radio]');
  assert.equal(await choicesInSketch.count(),2,id);
  await choicesInSketch.first().focus();
  for(const [key,index] of [['ArrowRight',1],['ArrowLeft',0]]){
    await page.keyboard.press(key);
    assert(await choicesInSketch.nth(index).isChecked(),id);
    assert.equal(await sketch.locator('.lv-caption:visible').getAttribute('id'),
      await choicesInSketch.nth(index).getAttribute('aria-describedby'),id);
    assert.equal(await sketch.locator('svg:visible').count(),1,id);
    assert.equal(await page.locator('.answer-choice input:checked').count(),0,id);
    assert.equal(await phase.inputValue(),before,id);
  }
  const launchButton = prompt.locator('[data-launch-lesson]');
  await launchButton.click();
  if (launch.kind === 'compare') {
    const dialog = page.locator('#comparison-dialog');
    await dialog.waitFor();
    assert.ok(await dialog.locator('[data-choose-case]').count() >= 2);
    if (id === 'detect-reference') {
      // Running Compare a second time must preserve the learner's selected example.
      await dialog.locator('[data-choose-case="balise"][aria-current=true]').waitFor();
      const selected = dialog.locator('[data-choose-case="axle-counter-stopped"]');
      await selected.click();
      await dialog.waitFor({state:'hidden'});
      if (!await launchButton.isVisible()) await prompt.locator('summary').click();
      await launchButton.click();
      await dialog.waitFor();
      assert.equal(await selected.getAttribute('aria-current'), 'true');
    }
    await page.keyboard.press('Escape');
  } else {
    if (launch.kind === 'step') {
      await page.waitForFunction(v => document.querySelector('#phase').value !== v, before);
    }
    const targets = {
      diagram: '#connections-view', process: '.process-content', interface: '#control-interface-explorer',
      inspect: '#viewer', model: '#viewer'
    };
    const target = launch.target ? '#' + launch.target : targets[launch.kind];
    if (target) {
      await page.locator(target).waitFor();
      assert.ok(await page.evaluate(sel => document.activeElement.closest(sel) !== null, target),
        'Launch should move focus to ' + target);
    }
  }
  assert.equal((await page.locator('#quiz-title').innerText()).trim(), question);
  const options = page.locator('label.answer-choice');
  assert.equal(await options.count(), 3);
  // Exercise both misconceptions before the successful answer and its transfer task.
  for (const index of [(answer + 1) % 3, (answer + 2) % 3, answer]) {
    const option = options.nth(index);
    assert.equal((await option.innerText()).trim(), choices[index]);
    await option.evaluate(el => el.click());
    await page.locator('#check-answer').evaluate(el => el.click());
    const response = await page.locator('#quiz-feedback').innerText();
    for (const expected of [feedback[index], marker, index === answer ? transfer : prediction]) {
      assert.ok(response.includes(expected), 'Missing feedback text ' + expected);
    }
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Page overflow');
}

(async () => {
  const {TOURS, LESSON_GROUPS} = await import('../dist/tours.js');
  assert.equal(TOURS.length, 32);
  const browser = await chromium.launch({executablePath: process.env.BROWSER_EXECUTABLE});
  try {
    const context = await browser.newContext({viewport: {width:390, height:844}, reducedMotion:'reduce', hasTouch:true});
    const errors = [];
    async function open(url) {
      const page = await context.newPage();
      page.on('pageerror', e => errors.push(e.message));
      await page.goto(url, {waitUntil:'domcontentloaded'});
      page.setDefaultTimeout(12000);
      return page;
    }
    let page = await open(new URL('#learn/' + TOURS[0].id, base).href);
    for (const [i, lesson] of TOURS.entries()) {
      try {
        // Check history restoration and bound browser memory at chapter boundaries.
        if (!process.env.CONTINUOUS_LESSONS && i && LESSON_GROUPS.some(([, ids]) => ids[0] === lesson.id)) {
          await page.waitForURL(url => url.hash === '#learn/' + lesson.id);
          const bookmark = page.url();
          await page.close();
          page = await open(bookmark);
        }
        await runLesson(page, lesson);
        assert.deepEqual(errors, []);
        console.log('PASS', i + 1, lesson.id, lesson.launch.kind);
        if (i + 1 < TOURS.length) await page.locator('#next-lesson').evaluate(el => el.click());
      } catch (error) {
        console.error('FAIL', lesson.id, page.url());
        throw error;
      }
    }
  } finally {
    await browser.close();
  }
})().catch(error => {console.error(error); process.exitCode = 1;});
