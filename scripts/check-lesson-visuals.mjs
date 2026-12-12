import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {TOURS} from '../dist/tours.js';
import {lessonVisual} from '../dist/lesson-visuals.js';

const drawings = new Set(), notes = new Set();
for (const lesson of TOURS) {
  const {id} = lesson;
  const html = lessonVisual(lesson);
  assert(html.includes('data-lesson-sketch="' + id + '"'), 'Missing sketch for ' + id);
  assert.doesNotMatch(html, /NaN|undefined|Infinity|<script|onchange=/, id);
  assert.match(html, /<fieldset><legend>[^<]+<\/legend>/, id);
  const choices = [...html.matchAll(/<label>(<input [^>]+>)<span>([^<]+)<\/span><\/label>/g)];
  const views = [...html.matchAll(/<div class="lv-view lv-view-(\d)">\s*(<svg [\s\S]*?<\/svg>)\s*<div class="lv-caption" id="[^"]+">([^<]+)<\/div>/g)];
  assert.equal(choices.length, 2, id);
  assert.equal(views.length, 2, id);
  assert.notEqual(choices[0][2], choices[1][2], id);
  for (const [i, [, index, svg, caption]] of views.entries()) {
    const input = choices[i][1];
    assert.equal(index, String(i), id);
    assert(input.includes('type="radio"') && input.includes('name="lv-' + id + '"') &&
      input.includes('value="' + index + '"'), id);
    assert.equal(input.includes(' checked'), i === 0, id);
    const description = 'lv-' + id + '-note-' + index;
    assert(input.includes('aria-describedby="' + description + '"'), id);
    assert(html.includes('id="' + description + '">' + caption), id);
    assert.match(svg, /<text [^>]+>[^<]+<\/text>/, id);
    assert.match(svg, /<(path|circle|rect) /, id);
    assert(!drawings.has(svg), 'Repeated drawing in ' + id);
    assert(!notes.has(caption), 'Repeated caption in ' + id);
    drawings.add(svg);
    notes.add(caption);
    if (id === 'odometry-error') {
      const [reference, estimate] = [...svg.matchAll(/<rect [^>]*width="(\d+)"/g)].map(m => Number(m[1]));
      const metres = i ? 90 : 110;
      assert.equal(estimate * 100, reference * metres, 'Bar length must match the stated wheel bias');
      assert(svg.includes('>' + metres + ' m<'), id);
    }
  }
}
assert.equal(lessonVisual({id:'__proto__'}), '');
assert.equal(lessonVisual(), '');
const css = await readFile(new URL('../dist/lesson-visuals.css', import.meta.url), 'utf8');
assert(css.includes('input:focus-visible'));
assert(css.includes(':has(input[value="1"]:checked) .lv-view-1'));
console.log('Checked ' + drawings.size + ' lesson sketches and captions across ' + TOURS.length + ' lessons.');
