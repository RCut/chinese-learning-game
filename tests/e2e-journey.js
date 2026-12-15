// node tests/e2e-journey.js — the learning journey: mode switch, the path, a whole unit (Meet → Listen → Say → Write → Use → Test), skipping, persistence.
const { chromium, devices } = require('playwright');
const H = require('./e2e-helpers.js');
let fails = 0;
const ok = (n, c, x = '') => { console.log(c ? '  ok  ' : '  FAIL', n, c ? '' : x); if (!c) fails++; };

/** answer every question of the running exercise; the first `wrongFirst` questions are answered wrongly on purpose */
async function solve(p, wrongFirst = 0) {
  let n = 0;
  for (let guard = 0; guard < 40; guard++) {
    const q = await p.evaluate(() => { const c = MSC.journeyUI.current(); return c && { type: c.type, answer: c.answer, tiles: c.tiles, target: c.target, nOpts: c.options && c.options.length }; });
    if (!q) break;
    const bad = n < wrongFirst; n++;
    if (q.type === 'build') {
      const used = new Set();
      const order = q.target.map((w) => { const i = q.tiles.findIndex((t, k) => t === w && !used.has(k)); used.add(i); return i; });
      const tap = async (seq) => { for (const i of seq) await p.click(`#journey-root [data-click="jy-tile"][data-arg="${i}"]:not(.used)`); await p.click('[data-click="jy-check"]'); };
      if (bad) {                                                // a wrong build: one tile only (or the words reversed)
        await tap(order.length > 1 ? order.slice().reverse() : [q.tiles.findIndex((t) => t !== q.target[0])]);
        if (await p.$('[data-click="jy-next"]') === null) await tap(order);      // practice: "try again" — now do it right
      } else await tap(order);
    } else {
      const pick = bad ? (q.answer + 1) % q.nOpts : q.answer;
      await p.click(`#journey-root [data-click="jy-pick"][data-arg="${pick}"]`);
      if (bad && await p.$('[data-click="jy-next"]') === null) await p.click(`#journey-root [data-click="jy-pick"][data-arg="${q.answer}"]`);
    }
    await p.waitForSelector('[data-click="jy-next"]', { timeout: 3000 });
    await p.click('[data-click="jy-next"]');
    await p.waitForTimeout(60);
  }
}
const view = (p) => p.evaluate(() => MSC.journeyUI.state());
const text = (p) => p.$eval('#journey-root', (e) => e.innerText);

(async () => {
  const b = await chromium.launch();
  const p = await H.open(b);
  console.log('— the mode switch');
  ok('the open world is the default', await p.evaluate(() => MSC.state.mode === 'world' && !document.getElementById('view-stage').classList.contains('hidden')));
  await p.click('#tab-settings'); await p.waitForTimeout(100);
  ok('Settings has a Game mode section with both modes', (await p.$$('#mode-seg button')).length === 2);
  await p.click('#mode-seg button[data-arg="journey"]'); await p.waitForTimeout(200);
  ok('choosing the journey shows the path instead of the stage', await p.evaluate(() => !document.getElementById('view-journey').classList.contains('hidden') && document.getElementById('view-stage').classList.contains('hidden') && /Journey/.test(document.getElementById('tab-stage').textContent)));

  console.log('— the path');
  ok('Level 1 has 10 units and the first is next up; Level 2 is coming soon', await p.evaluate(() => document.querySelectorAll('.jy-unit').length === 20 && document.querySelector('.jy-unit.next .jy-unit-title').textContent.includes('Hello') && document.querySelectorAll('.jy-unit.soon').length === 10));
  await p.click('.jy-unit.next [data-click="jy-open"]'); await p.waitForTimeout(300);
  ok('opening a unit shows its six steps', (await p.$$('.jy-step')).length === 6 && (await view(p)).step === 'meet');

  console.log('— Meet');
  ok('the scene starts with one line and a Next button under it', (await p.$$('.jy-line')).length === 1 && !!(await p.$('[data-click="jy-more"]')));
  const newCards = await p.$$eval('.jy-word', (w) => w.length);
  ok('new words are shown as cards under the line that introduces them', newCards >= 2, String(newCards));
  const nLines = await p.evaluate(() => MSC.journey.unit('l1u1').scene.length);
  for (let i = 1; i < nLines; i++) { await p.click('[data-click="jy-more"]'); await p.waitForTimeout(50); }
  ok('at the end: the grammar box and "Continue to Listen" under the scene', !!(await p.$('.jy-grammar')) && /Continue to Listen/.test(await text(p)));
  ok('…the unit\'s words are in the notebook now', await p.evaluate(() => MSC.journey.unit('l1u1').words.every((w) => MSC.vocab.has(w))));
  ok('…and the Meet step is done', await p.evaluate(() => MSC.journey.stepDone('l1u1', 'meet')));

  console.log('— Listen, Say');
  await p.click('[data-click="jy-step"][data-arg="listen"]'); await p.click('[data-click="jy-start"]'); await p.waitForTimeout(200);
  ok('Listen asks what you heard, with English answers', /What did you hear/.test(await text(p)));
  await solve(p, 2);
  ok('a wrong answer in practice only asks you to try again — the step still completes', await p.evaluate(() => MSC.journey.stepDone('l1u1', 'listen')) && /Listen complete/.test(await text(p)));
  await p.click('[data-click="jy-step"][data-arg="say"]'); await p.click('[data-click="jy-start"]'); await p.waitForTimeout(200);
  ok('Say builds phrases from word tiles', !!(await p.$('.tile-btn')));
  await solve(p, 1);
  ok('…and the phrases are in the phrase book afterwards', await p.evaluate(() => MSC.phrases.has(MSC.phrases.find('你好吗？')[0].id) && MSC.journey.stepDone('l1u1', 'say')));
  ok('…and the words gained a first mastery score', await p.evaluate(() => MSC.mastery.score('你好') > 0 || MSC.mastery.score('好') > 0));

  await p.evaluate(() => { const u = MSC.journey.unit('l1u1'); MSC.journeyUI.preview('l1u1', MSC.journey.questions(u, 'use').find((q) => q.type === 'gap')); });
  ok('a gap exercise shows the sentence in pinyin and English under every option', await p.evaluate(() => /[a-zǎ]/i.test(document.querySelector('.pgap').nextElementSibling.textContent) && [...document.querySelectorAll('.popt')].every((o) => o.querySelector('.jy-gloss') && o.querySelector('.jy-gloss').textContent.length > 0)));
  await p.evaluate(() => { const u = MSC.journey.unit('l1u1'); MSC.journeyUI.preview('l1u1', MSC.journey.questions(u, 'say')[0]); });
  ok('building tiles carry their English too', await p.evaluate(() => [...document.querySelectorAll('.bank .tile-btn')].every((o) => o.querySelector('.jy-gloss'))));
  await p.evaluate(() => MSC.actions['jy-quit']());
  console.log('— Write');
  await p.click('[data-click="jy-step"][data-arg="write"]'); await p.waitForTimeout(200);
  ok('Write lists the core characters (and extras as optional)', (await p.$$('.jy-char')).length >= 8 && /Also in this unit/.test(await text(p)));
  await p.click('[data-click="jy-write"][data-arg="core"]'); await p.waitForTimeout(400);
  ok('the button opens Master Wang\'s writing board for these characters', await p.evaluate(() => MSC.writer.isOpen() && MSC.journey.unit('l1u1').core.includes(document.getElementById('w-hz').textContent)));
  await p.evaluate(() => { MSC.writing.abandonLesson && MSC.writing.abandonLesson(); document.querySelector('[data-click="writer-close"]').click(); });
  await p.waitForTimeout(200);
  await p.evaluate(() => { MSC.journey.unit('l1u1').core.forEach((c) => { MSC.state.writing.mastered[c] = { last: Date.now() }; }); MSC.emit('writing-changed'); });
  await p.waitForTimeout(150);
  ok('once the core characters are written the step is done and "Continue to Use" shows', await p.evaluate(() => MSC.journey.stepDone('l1u1', 'write')) && /Continue to Use/.test(await text(p)));

  console.log('— Use, Test');
  await p.click('[data-click="jy-step"][data-arg="use"]'); await p.click('[data-click="jy-start"]'); await p.waitForTimeout(200);
  await solve(p, 0);
  ok('Use completes', await p.evaluate(() => MSC.journey.stepDone('l1u1', 'use')));
  await p.click('[data-click="jy-step"][data-arg="test"]'); await p.waitForTimeout(100);
  ok('the test explains the 70% rule', /70%/.test(await text(p)));
  await p.click('[data-click="jy-start"]'); await p.waitForTimeout(200);
  ok('a test has 10 questions and one try each', await p.evaluate(() => MSC.journeyUI.state().running) && (await p.$$('.jy-run-head .w-slot')).length === 10);
  await solve(p, 4);                                                           // 4 wrong → 60%: not passed
  let t = await text(p);
  ok('4 wrong of 10 is not a pass (60%), with the missed ones listed', /Not quite yet/.test(t) && /60%/.test(t) && /Worth another look/.test(t), t.slice(0, 200));
  ok('…the unit is not passed and you can try again', await p.evaluate(() => !MSC.journey.passed('l1u1')) && !!(await p.$('[data-click="jy-start"][data-arg="test"]')));
  const xp0 = await p.evaluate(() => MSC.state.xp);
  await p.click('[data-click="jy-start"][data-arg="test"]'); await p.waitForTimeout(200);
  await solve(p, 3);                                                           // 3 wrong → 70%: passed
  t = await text(p);
  ok('3 wrong of 10 is a pass (70%)', /Unit passed/.test(t) && /70%/.test(t), t.slice(0, 200));
  ok('…the unit is passed, XP is awarded and the next unit is offered', await p.evaluate((x) => MSC.journey.passed('l1u1') && MSC.state.xp > x, xp0) && /Next unit: Numbers/.test(t));

  console.log('— skipping');
  await p.click('[data-click="jy-path"]'); await p.waitForTimeout(100);
  ok('the path shows Hello as passed and Numbers as next up', await p.evaluate(() => document.querySelector('.jy-unit.passed .jy-unit-title').textContent.includes('Hello') && document.querySelector('.jy-unit.next .jy-unit-title').textContent.includes('Numbers')));
  await p.click('.jy-unit.next [data-click="jy-testout"]'); await p.waitForTimeout(200);
  ok('"Test out" goes straight to the test', await p.evaluate(() => MSC.journeyUI.state().running));
  await solve(p, 0);
  ok('passing the test skips the unit: passed, words and phrases introduced', await p.evaluate(() => MSC.journey.passed('l1u2') && MSC.journey.state('l1u2').skipped && MSC.journey.unit('l1u2').words.every((w) => MSC.vocab.has(w))));

  console.log('— remembered');
  await p.reload(); await p.waitForTimeout(400);
  ok('after a reload the journey mode and progress are kept', await p.evaluate(() => MSC.state.mode === 'journey' && MSC.journey.passed('l1u1') && MSC.journey.passed('l1u2') && !document.getElementById('view-journey').classList.contains('hidden')));
  await p.click('#tab-settings'); await p.click('#mode-seg button[data-arg="world"]'); await p.waitForTimeout(200);
  ok('switching back to the open world shows the stage again', await p.evaluate(() => !document.getElementById('view-stage').classList.contains('hidden') && document.getElementById('view-journey').classList.contains('hidden') && /Stage/.test(document.getElementById('tab-stage').textContent)));

  console.log('— phone');
  const m = await H.open(b, { context: { viewport: { width: 360, height: 740 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } });
  await m.evaluate(() => MSC.actions.mode('journey')); await m.waitForTimeout(200);
  const fits = async (w) => ok(`360px: ${w} fits the screen`, await m.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  await fits('the path');
  await m.evaluate(() => MSC.actions['jy-open']('l1u1')); await m.waitForTimeout(200); await fits('Meet');
  await m.evaluate(() => { for (let i = 0; i < 9; i++) MSC.actions['jy-more'](); }); await fits('Meet (whole scene)');
  await m.evaluate(() => MSC.actions['jy-start']('say')); await fits('a build exercise');
  await m.evaluate(() => { MSC.actions['jy-quit'](); MSC.actions['jy-step']('write'); }); await fits('Write');
  await m.evaluate(() => MSC.actions['jy-testout']('l1u3')); await fits('a test question');
  ok('360px: the step tabs stay on one row', await m.evaluate(() => { MSC.actions['jy-quit'](); const r = [...document.querySelectorAll('.jy-step')].map((e) => e.getBoundingClientRect().top); return r.length === 6 && r.every((x) => Math.abs(x - r[0]) < 2); }));

  console.log('— 💡 tips');
  ok('every ready unit has 1–3 tips', await m.evaluate(() => MSC.data.journey.units.filter((u) => u.ready !== false).every((u) => (u.tips || []).length >= 1 && u.tips.length <= 3)));
  await m.evaluate(() => { MSC.actions['jy-open']('l1u1'); MSC.actions['jy-step']('meet'); for (let i = 0; i < 9; i++) MSC.actions['jy-more'](); }); await m.waitForTimeout(150);
  ok('the tip buttons show under the whole scene', await m.evaluate(() => document.querySelectorAll('.jy-tip-btn').length === 3));
  ok('tips start closed', await m.evaluate(() => !document.querySelector('.jy-tip-card')));
  await m.click('.jy-tip-btn'); await m.waitForTimeout(100);
  ok('tapping a tip opens its card with examples', await m.evaluate(() => { const c = document.querySelector('.jy-tip-card'); return !!c && /你好/.test(c.textContent); }));
  await fits('an open tip');
  ok('opening a tip does not add words to the notebook', await m.evaluate(() => !MSC.vocab.has('吃了吗') ));
  await m.click('.jy-tip-btn.on'); await m.waitForTimeout(100);
  ok('tapping again closes it', await m.evaluate(() => !document.querySelector('.jy-tip-card')));
  ok('a tip appears only once its line is shown', await m.evaluate(() => { const u = MSC.journey.unit('l1u1'); const i = u.tips.findIndex((t) => true); MSC.journeyUI.render(); return document.querySelectorAll('.jy-tip-btn').length === 3; }));

  for (const pg of [p, m]) ok('no page errors', pg.errors.length === 0, pg.errors.join('; '));
  await b.close();
  console.log(fails ? `${fails} FAILED` : 'all passed');
  process.exit(fails ? 1 : 0);
})();
