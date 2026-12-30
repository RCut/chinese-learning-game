// node tests/e2e-journey.js — the learning journey: mode switch, the path, a whole unit (Meet → Listen → Say → Write → Use → Test), skipping, persistence.
const { chromium, devices } = require('playwright');
const H = require('./e2e-helpers.js');
let fails = 0;
const ok = (n, c, x = '') => { console.log(c ? '  ok  ' : '  FAIL', n, c ? '' : x); if (!c) fails++; };

/** answer every question of the running exercise; the first `wrongFirst` questions are answered wrongly on purpose */
async function solve(p, wrongFirst = 0) {
  let n = 0;
  for (let guard = 0; guard < 40; guard++) {
    const q = await p.evaluate(() => { const c = MSC.journeyUI.current(); return c && { type: c.type, multi: !!c.multi, answer: c.answer, tiles: c.tiles, target: c.target, nOpts: c.options && c.options.length }; });
    if (!q) break;
    const bad = n < wrongFirst; n++;
    if (q.multi) {
      const tog = async (i) => p.click(`#journey-root [data-click="jy-toggle"][data-arg="${i}"]`, { position: { x: 12, y: 6 } });   // the top edge: the middle can be a blurred gloss (tap = peek)
      if (bad) { await tog(q.answer[0]); await p.click('[data-click="jy-check"]'); }        // too few: wrong in the test, "almost" in practice
      if (await p.$('[data-click="jy-next"]') === null) {
        for (const i of q.answer) if (!(bad && i === q.answer[0])) await tog(i);
        await p.click('[data-click="jy-check"]');
      }
    } else if (q.type === 'build') {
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
  ok('Level 1 has 10 units and the first is next up; Level 2 is coming soon', await p.evaluate(() => document.querySelectorAll('.jy-unit:not(.jy-review-card)').length === 20 && document.querySelector('.jy-unit.next .jy-unit-title').textContent.includes('Hello') && document.querySelectorAll('.jy-unit.soon').length === 10));
  await p.click('.jy-unit.next [data-click="jy-open"]'); await p.waitForTimeout(300);
  ok('opening a unit shows its six steps', (await p.$$('.jy-step')).length === 6 && (await view(p)).step === 'meet');

  console.log('— Meet');
  ok('the scene starts with one line and a Next button under it', (await p.$$('.jy-line')).length === 1 && !!(await p.$('[data-click="jy-more"]')));
  const newCards = await p.$$eval('.jy-word', (w) => w.length);
  ok('new words are shown as cards under the line that introduces them', newCards >= 2, String(newCards));
  const nLines = await p.evaluate(() => MSC.journey.unit('l1u1').scene.length);
  for (let i = 1; i < nLines; i++) { await p.click('[data-click="jy-more"]'); await p.waitForTimeout(50); }
  ok('at the end: the grammar box, then the first conversation', !!(await p.$('.jy-grammar')) && (await p.$$('.jy-dlg')).length === 1);
  ok('…the unit\'s words are in the notebook now', await p.evaluate(() => MSC.journey.unit('l1u1').words.every((w) => MSC.vocab.has(w))));
  ok('…and the Meet step is done', await p.evaluate(() => MSC.journey.stepDone('l1u1', 'meet')));

  console.log('— Listen, Say');
  await p.click('[data-click="jy-step"][data-arg="listen"]'); await p.click('[data-click="jy-start"]'); await p.waitForTimeout(200);
  ok('Listen asks what you heard (or to tap the words you hear)', /What did you hear|Tap every word you hear|Play the conversation/.test(await text(p)));
  await solve(p, 2);
  ok('a wrong answer in practice only asks you to try again — the step still completes', await p.evaluate(() => MSC.journey.stepDone('l1u1', 'listen')) && /Listen complete/.test(await text(p)));
  await p.click('[data-click="jy-step"][data-arg="say"]'); await p.click('[data-click="jy-start"]'); await p.waitForTimeout(200);
  ok('Say builds phrases from word tiles', !!(await p.$('.tile-btn')));
  await solve(p, 1);
  ok('…and the phrases are in the phrase book afterwards', await p.evaluate(() => MSC.journey.unit('l1u1').phrases.every((x) => { const f = MSC.phrases.find(x.hanzi)[0]; return f && MSC.phrases.has(f.id); }) && MSC.journey.stepDone('l1u1', 'say')));
  ok('…and the words gained a first mastery score', await p.evaluate(() => MSC.mastery.score('你好') > 0 || MSC.mastery.score('好') > 0));

  await p.evaluate(() => { const u = MSC.journey.unit('l1u1'); let q; for (let k = 0; k < 50 && !q; k++) q = MSC.journey.questions(u, 'use').find((x) => x.type === 'gap'); MSC.journeyUI.preview('l1u1', q); });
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
  ok('a test has 20 questions and one try each', await p.evaluate(() => MSC.journeyUI.state().running) && (await p.$$('.jy-run-head .jy-seg')).length === 10 && (await p.textContent('.jy-count')) === '1/20');
  await solve(p, 8);                                                           // 4 wrong → 60%: not passed
  let t = await text(p);
  ok('8 wrong of 20 is not a pass (60%), with the missed ones listed', /Not quite yet/.test(t) && /60%/.test(t) && /Worth another look/.test(t), t.slice(0, 200));
  ok('…the unit is not passed and you can try again', await p.evaluate(() => !MSC.journey.passed('l1u1')) && !!(await p.$('[data-click="jy-start"][data-arg="test"]')));
  const xp0 = await p.evaluate(() => MSC.state.xp);
  await p.click('[data-click="jy-start"][data-arg="test"]'); await p.waitForTimeout(200);
  await solve(p, 6);                                                           // 3 wrong → 70%: passed
  t = await text(p);
  ok('6 wrong of 20 is a pass (70%)', /Unit passed/.test(t) && /70%/.test(t), t.slice(0, 200));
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
  ok('the scene’s tip buttons show under the whole scene', await m.evaluate(() => document.querySelectorAll('.jy-tip-btn').length === 2));
  ok('tips start closed', await m.evaluate(() => !document.querySelector('.jy-tip-card')));
  await m.click('.jy-tip-btn'); await m.waitForTimeout(100);
  ok('tapping a tip opens its card with examples', await m.evaluate(() => { const c = document.querySelector('.jy-tip-card'); return !!c && /是/.test(c.textContent); }));
  await fits('an open tip');
  ok('opening a tip does not add words to the notebook', await m.evaluate(() => !MSC.vocab.has('吃了吗') ));
  await m.click('.jy-tip-btn.on'); await m.waitForTimeout(100);
  ok('tapping again closes it', await m.evaluate(() => !document.querySelector('.jy-tip-card')));
  ok('a tip about a word only a conversation uses (你好吗) appears with that conversation', await m.evaluate(() => {
    const first = [...document.querySelectorAll('.jy-dlg .jy-tip-btn')].length;
    MSC.actions['jy-dlg-next'](); const second = [...document.querySelectorAll('.jy-dlg:last-of-type .jy-tip-btn, .jy-dlg .jy-tip-btn')].length;
    return first === 0 && second === 1 && /你好吗/.test(document.querySelector('.jy-dlg .jy-tip-btn').textContent);
  }));

  console.log('— writing lessons belong to their unit');
  ok('an unfinished lesson from another unit is dropped: Write starts this unit’s characters', await m.evaluate(() => {
    MSC.writing.abandonLesson(true);
    MSC.writing.startLesson(['要', '茶']);                         // half-done café lesson (as from Master Wang or unit 3)
    MSC.actions['jy-open']('l1u4'); MSC.actions['jy-step']('write');
    const label = document.querySelector('[data-click="jy-write"][data-arg="core"]').textContent;
    const u = MSC.journey.unit('l1u4'), cs = MSC.journey.charStatus(u);
    const sess = MSC.journey.startWriting(cs.coreLeft);
    const chars = MSC.writing.lessonChars();
    return !/Continue/.test(label) && !!sess && chars.length > 0 && chars.every((c) => u.core.includes(c)) && !chars.includes('要');
  }));
  ok('…while this unit’s own unfinished lesson is continued', await m.evaluate(() => {
    MSC.actions['jy-step']('write');
    const label = document.querySelector('[data-click="jy-write"][data-arg="core"]').textContent;
    const before = MSC.writing.lessonChars().join('');
    MSC.journey.startWriting(MSC.journey.charStatus(MSC.journey.unit('l1u4')).coreLeft);
    return /Continue the lesson/.test(label) && MSC.writing.lessonChars().join('') === before;
  }));
  await m.evaluate(() => MSC.writing.abandonLesson(true));
  ok('learned characters can be written again: “Write them again”, and every card is tappable', await m.evaluate(() => {
    const u = MSC.journey.unit('l1u4');
    [...u.core, ...u.extra].forEach((c) => { MSC.state.writing.mastered[c] = { last: Date.now() }; }); MSC.emit('writing-changed');
    MSC.actions['jy-step']('write');
    const again = document.querySelector('[data-click="jy-write"][data-arg="core-again"]');
    const cards = document.querySelectorAll('button.jy-char[data-click="jy-write-one"]').length + document.querySelectorAll('button.jy-char[data-click="jy-extra-toggle"]').length;
    MSC.actions['jy-write']('core-again'); const a = MSC.writing.lessonChars().slice().sort().join('');
    MSC.writing.abandonLesson(true); document.querySelector('[data-click="writer-close"]') && document.querySelector('[data-click="writer-close"]').click();
    MSC.actions['jy-extra-toggle'](u.extra[0]); const btn = document.querySelector('[data-click="jy-write"][data-arg="picked"]'); MSC.actions['jy-write']('picked'); const b = MSC.writing.lessonChars().join('');
    MSC.writing.abandonLesson(true); document.querySelector('[data-click="writer-close"]') && document.querySelector('[data-click="writer-close"]').click();
    return !!again && /Write them again/.test(again.textContent) && !!btn && cards === u.core.length + u.extra.length && a === u.core.slice().sort().join('') && b === u.extra[0];
  }));

  console.log('— optional characters: multiselect, and the skipped ones stay marked');
  ok('optional characters have no “continue / learn next” buttons: tick them, then a button appears', await m.evaluate(() => {
    const u = MSC.journey.unit('l1u4'); MSC.state.writing.mastered = {}; MSC.emit('writing-changed'); MSC.writing.abandonLesson(true);
    MSC.actions['jy-open']('l1u4'); MSC.actions['jy-step']('write');
    const box = () => document.querySelector('.jy-extras');
    const none = !box().querySelector('[data-click="jy-write"]') && !box().querySelector('.btn');
    MSC.actions['jy-extra-toggle'](u.extra[0]); const one = box().querySelectorAll('.jy-char.sel').length === 1 && /Write 1 selected/.test(box().textContent);
    MSC.actions['jy-extra-toggle'](u.extra[1]); const two = /Write 2 selected/.test(box().textContent);
    MSC.actions['jy-extra-toggle'](u.extra[0]); MSC.actions['jy-extra-toggle'](u.extra[1]); const gone = !box().querySelector('.btn');
    return none && one && two && gone;
  }));
  ok('skipped optional characters are a small 字 + number badge on the path and the Write tab, only once the unit is passed', await m.evaluate(() => {
    const u = MSC.journey.unit('l1u4'); MSC.state.journey.units.l1u4 = { steps: { meet: 1, listen: 1, say: 1, write: 1, use: 1 }, passed: true, best: 90, tries: 1 };
    u.core.forEach((c) => { MSC.state.writing.mastered[c] = { last: Date.now() }; }); MSC.emit('writing-changed');
    MSC.actions['jy-open']('l1u4');
    const n = String(MSC.journey.charStatus(u).extraLeft.length);
    const tab = document.querySelector('.jy-step[data-arg="write"] .jy-skipped');
    MSC.actions['jy-path']();
    const card = document.querySelector('.jy-unit.passed .jy-skipped');
    const same = !!tab && !!card && tab.textContent === card.textContent && card.textContent === '字' + n;
    // not passed → no badge anywhere
    MSC.state.journey.units.l1u4.passed = false; MSC.actions['jy-path'](); const gone = !document.querySelector('.jy-skipped');
    MSC.state.journey.units.l1u4.passed = true;
    return same && gone;
  }));

  console.log('— staying inside the unit');
  ok('every exercise of every unit uses only that unit’s own sentences', await m.evaluate(() => MSC.data.journey.units.filter((u) => u.ready !== false).every((u) => {
    const mine = new Set(MSC.journey.sentences(u).map((x) => x.hanzi));
    return ['listen', 'use', 'test'].every((st) => MSC.journey.questions(u, st).every((q) => q.gen || !q.phrase || mine.has(q.phrase.hanzi)));
  })));
  ok('words asked about are the unit’s own, or older ones its sentences use', await m.evaluate(() => MSC.data.journey.units.filter((u) => u.ready !== false).every((u) => {
    const ok = new Set([...u.words, ...MSC.journey.unitWords(u)]);
    return ['use', 'test'].every((st) => MSC.journey.questions(u, st).filter((q) => q.type === 'read' && !q.gen).every((q) => ok.has(q.hanzi)));
  })));
  ok('the café unit never brings up numbers drills or greetings out of nowhere', await m.evaluate(() => { const u = MSC.journey.unit('l1u3'); return MSC.journey.questions(u, 'test').every((q) => !q.phrase || !/你好吗|一，二，三/.test(q.phrase.hanzi)); }));
  ok('the Use step and the test each have a dialogue question', await m.evaluate(() => { const u = MSC.journey.unit('l1u3'); return ['use', 'test'].every((st) => MSC.journey.questions(u, st).some((q) => q.type === 'dialogue')); }));
  ok('a test has 20 questions', await m.evaluate(() => MSC.data.journey.units.filter((u) => u.ready !== false).every((u) => MSC.journey.questions(u, 'test').length === 20)));

  console.log('— more conversations');
  await m.evaluate(() => { MSC.actions['jy-open']('l1u3'); MSC.actions['jy-step']('meet'); for (let i = 0; i < 9; i++) MSC.actions['jy-more'](); }); await m.waitForTimeout(150);
  ok('after the scene the first conversation appears by itself (one only), with speakers and “1 of 2”', await m.evaluate(() => document.querySelectorAll('.jy-dlg').length === 1 && /Xiao Hong/.test(document.querySelector('.jy-dlg').textContent) && /More conversations · 1 of 2/.test(document.querySelector('.jy-dlg').textContent) && !/Overheard/i.test(document.body.innerText)));
  ok('…a small Next sits right under it, and there is no Continue yet, no nav panel', await m.evaluate(() => { const b = document.querySelector('.jy-dlg-more [data-click="jy-dlg-next"]'); return !!b && !b.classList.contains('btn-primary') && document.querySelector('.jy-dlg').nextElementSibling === b.parentElement && !document.querySelector('.btn-primary[data-click="jy-step"][data-arg="listen"]') && !/Previous/.test(document.body.innerText); }));
  await m.click('[data-click="jy-dlg-next"]'); await m.waitForTimeout(100);
  ok('Next brings the second conversation below the first, and the Next button is gone', await m.evaluate(() => document.querySelectorAll('.jy-dlg').length === 2 && /2 of 2/.test(document.querySelectorAll('.jy-dlg')[1].textContent) && !document.querySelector('[data-click="jy-dlg-next"]')));
  ok('after the last conversation the button continues to Listen', await m.evaluate(() => !!document.querySelector('.btn-primary[data-click="jy-step"][data-arg="listen"]')));
  await fits('Meet with dialogues');

  console.log('— blurred translations and peeking');
  const preview = (type, multi = false) => m.evaluate(([t, mu]) => {
    const u = MSC.journey.unit('l1u3');
    for (let k = 0; k < 50; k++) { const q = MSC.journey.questions(u, 'use').concat(MSC.journey.questions(u, 'test')).find((x) => x.type === t && !!x.multi === mu); if (q) { MSC.journeyUI.preview('l1u3', q); return true; } }
    return false;
  }, [type, multi]);
  await preview('gap');
  ok('gap: the sentence’s English and the options’ meanings are blurred', await m.evaluate(() => document.querySelector('.jy-gap-en:not(.open)') && document.querySelectorAll('.popt .jy-veil:not(.open)').length >= 3));
  ok('gap: the pinyin of the sentence stays visible', await m.evaluate(() => /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/.test(document.querySelector('.pr-body').innerText)));
  await m.click('.jy-peek-btn'); await m.waitForTimeout(80);
  ok('👀 Peek shows every translation', await m.evaluate(() => !document.querySelector('.jy-veil:not(.open)') && !document.querySelector('.jy-peek-btn')));
  await m.evaluate(() => MSC.actions['jy-pick'](MSC.journeyUI.current().answer)); await m.waitForTimeout(80);
  ok('a right answer after a peek is marked as peeked', await m.evaluate(() => /peeked/.test(document.querySelector('.jy-fb').textContent)));
  await preview('build');
  ok('build: the tiles’ meanings are blurred', await m.evaluate(() => document.querySelectorAll('.jy-tile .jy-veil:not(.open)').length > 0));
  await preview('dialogue');
  ok('dialogue question: lines in hanzi + pinyin, English blurred, a question in English', await m.evaluate(() => document.querySelectorAll('.jy-dline').length >= 2 && document.querySelectorAll('.jy-dl-en:not(.open)').length >= 2 && document.querySelectorAll('.popt').length === 3));
  await m.click('.jy-dl-en'); await m.waitForTimeout(80);
  ok('tapping a blurred line shows only that line', await m.evaluate(() => { const l = [...document.querySelectorAll('.jy-dl-en')]; return l[0].classList.contains('open') && l.slice(1).every((x) => !x.classList.contains('open')); }));
  ok('…and 👀 Peek is still there for the rest', await m.evaluate(() => !!document.querySelector('.jy-peek-btn')));
  await fits('a dialogue question');
  await preview('gap');
  await m.click('.popt .jy-gloss'); await m.waitForTimeout(80);
  ok('gap: tapping one option’s blurred meaning shows only that one (and does not answer)', await m.evaluate(() => document.querySelectorAll('.popt .jy-gloss.open').length === 1 && !document.querySelector('.jy-fb') && !!document.querySelector('.jy-gap-en:not(.open)')));

  console.log('— tap all that fit');
  ok('a dialogue with several right items can be asked as “tap all that fit”', await preview('dialogue', true));
  ok('…its items are Chinese words with blurred meanings', await m.evaluate(() => document.querySelectorAll('.jy-chip').length >= 4 && document.querySelectorAll('.jy-chip .jy-gloss:not(.open)').length >= 4));
  const multiAns = () => m.evaluate(() => MSC.journeyUI.current().answer);
  let ans = await multiAns();
  await m.click(`[data-click="jy-toggle"][data-arg="${ans[0]}"]`, { position: { x: 12, y: 6 } }); await m.click('[data-click="jy-check"]'); await m.waitForTimeout(80);
  ok('practice: too few picked → “almost”, not done', await m.evaluate(() => /Almost/.test(document.querySelector('.pr-msg').textContent) && !document.querySelector('.jy-fb')));
  const wrongIdx = await m.evaluate(() => { const q = MSC.journeyUI.current(); return q.options.findIndex((o, i) => !q.answer.includes(i)); });
  await m.click(`[data-click="jy-toggle"][data-arg="${wrongIdx}"]`, { position: { x: 12, y: 6 } }); await m.click('[data-click="jy-check"]'); await m.waitForTimeout(80);
  ok('practice: a wrong pick is struck out', await m.evaluate((w) => document.querySelector(`[data-click="jy-toggle"][data-arg="${w}"]`).classList.contains('bad'), wrongIdx));
  for (const i of ans.slice(1)) await m.click(`[data-click="jy-toggle"][data-arg="${i}"]`, { position: { x: 12, y: 6 } });
  await m.click('[data-click="jy-check"]'); await m.waitForTimeout(80);
  ok('all the right ones → done', await m.evaluate(() => !!document.querySelector('.jy-fb')));
  await fits('a tap-all question');
  ok('“tap every word you hear”: every unit can ask it', await m.evaluate(() => MSC.data.journey.units.filter((u) => u.ready !== false).every((u) => MSC.journey.questions(u, 'use').some((q) => q.type === 'hear-words'))));
  ok('…and its right answers are exactly the words of the sentence', await m.evaluate(() => { const u = MSC.journey.unit('l1u4'); const q = MSC.journey.questions(u, 'use').find((x) => x.type === 'hear-words'); return q.answer.length >= 2 && q.answer.every((i) => q.phrase.hanzi.includes(q.options[i])) && q.options.every((o, i) => q.answer.includes(i) || !q.phrase.hanzi.includes(o)); }));
  ok('in the test, a tap-all question is wrong unless every right one (and nothing else) is picked', await m.evaluate(() => {
    MSC.actions['jy-open']('l1u4'); MSC.actions['jy-start']('test');
    for (let i = 0; i < 20; i++) {                     // skip (answer wrong on purpose) until the tap-all question
      const q = MSC.journeyUI.current();
      if (q.multi) { const before = MSC.journeyUI.state().correct; MSC.actions['jy-toggle'](q.answer[0]); MSC.actions['jy-check'](); return MSC.journeyUI.state().correct === before && /Not this time/.test(document.querySelector('.jy-fb').textContent); }
      if (q.type === 'build') { MSC.actions['jy-tile'](0); MSC.actions['jy-check'](); } else MSC.actions['jy-pick']((q.answer + 1) % q.options.length);
      MSC.actions['jy-next']();
    }
    return 'no tap-all question in the test';
  }) === true);

  await preview('read');
  ok('read: no hold-for-meaning on the word (it would give the answer away)', await m.evaluate(() => !document.querySelector('.pr-body [data-tip-en]')));
  ok('in the test a peeked right answer is worth half a point', await m.evaluate(() => {
    MSC.actions['jy-open']('l1u3'); MSC.actions['jy-start']('test');
    for (let i = 0; i < 10; i++) {                     // answer right; peek at the first gap or dialogue question
      const q = MSC.journeyUI.current();
      if (q.multi) { MSC.actions['jy-peek'](); q.answer.forEach((k) => MSC.actions['jy-toggle'](k)); MSC.actions['jy-check'](); break; }
      if (q.type === 'gap' || q.type === 'dialogue') { MSC.actions['jy-peek'](); MSC.actions['jy-pick'](q.answer); break; }
      if (q.type === 'build') { const used = new Set(); q.target.forEach((w) => { const k = q.tiles.findIndex((t, n) => t === w && !used.has(n)); used.add(k); MSC.actions['jy-tile'](k); }); MSC.actions['jy-check'](); }
      else MSC.actions['jy-pick'](q.answer);
      MSC.actions['jy-next']();
    }
    const st = MSC.journeyUI.state();
    return st.exam && st.correct % 1 === 0.5;
  }));

  console.log('— gap questions have exactly one fitting answer');
  ok('gap options: no other word of the answer’s kind (so “她 / 你 + 是谁？” can never both be offered), always 4 options', await p.evaluate(() => {
    for (const u of MSC.data.journey.units.filter((x) => x.ready !== false)) for (let k = 0; k < 6; k++) for (const q of MSC.journey.questions(u, 'use').concat(MSC.journey.questions(u, 'test'))) {
      if (q.type !== 'gap') continue;
      const pos = MSC.dict.get(q.blank).pos;
      if (q.options.length !== 4 || q.options.some((o) => o !== q.blank && MSC.dict.get(o).pos === pos)) return false;
    }
    return true;
  }));

  ok('answering a dialogue question does not read the dialogue out again', await p.evaluate(async () => {
    const u = MSC.journey.unit('l1u3'); let q;
    for (let k = 0; k < 60 && !q; k++) q = MSC.journey.questions(u, 'use').find((x) => x.type === 'dialogue' && !x.multi);
    if (!q) return false;
    MSC.journeyUI.preview('l1u3', q); window.__said.length = 0;
    MSC.actions['jy-pick'](q.answer);
    return window.__said.filter((t) => /[\u4e00-\u9fff]/.test(t)).length === 0;
  }));

  ok('a character that only lives inside a word is read aloud as that word (什 → 什么, not “shí”)', await p.evaluate(() => MSC.writing.spoken('什') === '什么' && MSC.writing.spoken('咖') === '咖啡' && MSC.writing.spoken('我') === '我'));

  console.log('— new words in tips and grammar are explained in place');
  ok('a tip writes out pinyin and meaning for words met for the first time, not for older ones; its header stays concise', await p.evaluate(() => {
    const u = MSC.journey.unit('l1u2'); MSC.actions['jy-open']('l1u2'); for (let i = 0; i < 12; i++) MSC.actions['jy-more']();
    document.querySelectorAll('.jy-tip-btn:not(.on)').forEach((e) => e.click());
    const card = document.querySelector('.jy-tip-card'); if (!card) return false;
    const notes = [...card.querySelectorAll('.zi-note')].map((n) => n.textContent);
    const header = document.querySelector('.jy-tip-btn'); const isNew = MSC.journey.isNewIn(u);
    return notes.length >= 1 && notes.every((t) => /[a-zāáǎàēéěèīíǐìōóǒòūúǔùü]/i.test(t)) && !header.querySelector('.zi-note') && isNew('几') && !isNew('你');
  }));

  console.log('— grammar frames are paced');
  ok('each grammar point comes after the first line that mentions it, never two frames on one line', await p.evaluate(() => {
    for (const u of MSC.data.journey.units.filter((x) => x.ready !== false)) {
      MSC.state.journey.units = {}; MSC.actions['jy-open'](u.id); MSC.journey.markStep(u.id, 'meet'); MSC.actions['jy-open'](u.id); MSC.actions['jy-step']('meet');
      for (let i = 0; i < u.dialogues.length; i++) MSC.actions['jy-dlg-next']();
      const frames = [...document.querySelectorAll('#journey-root .gram-card')];
      const n = MSC.journey.grammar(u).length;
      if (frames.length !== n) return false;
      const holders = frames.map((f) => f.closest('.jy-line, .jy-dline')); if (new Set(holders).size !== n || holders.some((h) => !h)) return false;
      const g = MSC.journey.grammar(u)[0]; const line = holders[0]; if (!line.textContent.includes(g.about) && n && !u.scene.some((l) => l.hanzi.includes(g.about))) return false;
    }
    return true;
  }));
  ok('while the scene is still unfolding, only the frames of lines already shown are there', await p.evaluate(() => {
    MSC.state.journey.units = {}; MSC.actions['jy-open']('l1u1'); const none = document.querySelectorAll('#journey-root .gram-card').length === 0;
    for (let i = 0; i < 3; i++) MSC.actions['jy-more']();                  // up to the line with 吗
    return none && document.querySelectorAll('#journey-root .gram-card').length === 1;
  }));

  ok('Numbers: all of 一…十 are mandatory characters (core), written four at a time', await p.evaluate(() => {
    const u = MSC.journey.unit('l1u2'); const ten = [...'一二三四五六七八九十'];
    if (!ten.every((c) => u.core.includes(c))) return false;
    MSC.state.journey.units = {}; MSC.actions['jy-open']('l1u2'); MSC.actions['jy-step']('write');
    const cards = document.querySelectorAll('#journey-root .jy-chars')[0].querySelectorAll('button.jy-char').length;
    const sess = MSC.journey.startWriting(MSC.journey.charStatus(u).coreLeft);
    return cards === u.core.length && !!sess && MSC.writing.lessonChars().length === 4;
  }));

  ok('exercises are doubled and new every time: ≥20 in Use, 20 in the test, fresh sentences differ between runs', await p.evaluate(() => {
    const J = MSC.journey, u = J.unit('l1u2');
    const a = J.questions(u, 'use'), b = J.questions(u, 'use');
    const keys = (qs) => qs.filter((q) => q.gen).map((q) => q.key).sort().join('|');
    return a.length >= 24 && J.questions(u, 'test').length === 20 && a.filter((q) => q.gen).length >= 8 && keys(a) !== keys(b);
  }));
  ok('“What did you hear?” offers near-misses: a phone number comes with other numbers, a time with other times', await p.evaluate(() => {
    const J = MSC.journey; const v = J.numberVariants('My phone number is 139 8765 4321.', 3);
    const t = J.numberVariants('It is 6:40 now.', 3);
    return v.length === 3 && v.every((x) => /^My phone number is \d{3} \d{4} \d{4}\.$/.test(x)) && t.length >= 2 && t.every((x) => /^It is \d{1,2}:\d{2} now\.$/.test(x));
  }));

  ok('characters in the wild: nothing is asked before you have written characters, and only units 1–3 have it', await p.evaluate(() => {
    const J = MSC.journey; MSC.state.writing.mastered = {};
    return J.wildQuestions(J.unit('l1u2'), 3).length === 0 && J.wildQuestions(J.unit('l1u4'), 3).length === 0;
  }));
  ok('…once 二 三 十 一 五 are written, those come bare and every other word keeps its pinyin; the right answer is among the options', await p.evaluate(() => {
    const J = MSC.journey, W = MSC.writing;
    ['二', '三', '十', '一', '五'].forEach((c) => { MSC.state.writing.mastered[c] = { n: 3 }; });
    let seen = 0;
    for (let r = 0; r < 6; r++) for (const q of J.wildQuestions(J.unit('l1u2'), 3)) {
      seen++;
      if (q.type !== 'char-read' || !q.options[q.answer]) return 'bad question';
      for (const t of q.tokens) { if (t.punct) continue; const learned = [...t.zh].every((c) => W.isMastered(c)); if (learned !== (t.bare && !t.py) || (!learned && !t.py)) return 'pinyin wrong for ' + t.zh; }
    }
    MSC.state.writing.mastered = {};
    return seen > 0;
  }) === true);

  ok('level review: the path has a review card; passed units are ticked by default, others are not', await p.evaluate(() => {
    const st = MSC.state.journey; st.units = {}; st.units.l1u1 = { passed: true, steps: {} }; st.units.l1u2 = { passed: true, steps: {} };
    MSC.actions['jy-path'](); if (!document.querySelector('.jy-review-card')) return 'no card';
    MSC.actions['jy-review'](1);
    const rows = [...document.querySelectorAll('.jy-rv-row')];
    return rows.length === 10 && rows.filter((r) => r.classList.contains('on')).length === 2 && rows[0].classList.contains('on') && !rows[2].classList.contains('on');
  }) === true);
  ok('…ticking a unit changes the count; a run mixes 4–8 questions per unit in random order', await p.evaluate(() => {
    MSC.actions['jy-review-toggle']('l1u3');
    const J = MSC.journey, ids = ['l1u1', 'l1u2', 'l1u3'];
    const qs = J.reviewQuestions(ids); const per = ids.map((id) => qs.filter((q) => q.unitId === id).length);
    const orders = new Set(Array.from({ length: 4 }, () => J.reviewQuestions(ids).map((q) => q.key).join('|')));
    const mixed = qs.some((q, i) => i && q.unitId !== qs[i - 1].unitId);
    return per.every((n) => n >= 4 && n <= 8) && J.reviewPerUnit(1) === 8 && J.reviewPerUnit(10) === 6 && orders.size > 1 && mixed;
  }));
  ok('…repeating keeps the chosen units, with new questions; leaving returns to the setup', await p.evaluate(() => {
    MSC.actions['jy-review-start'](); if (!MSC.journeyUI.state().running) return 'did not start';
    const q1 = MSC.journeyUI.current().key;
    for (let g = 0; g < 200 && MSC.journeyUI.state().running; g++) { const q = MSC.journeyUI.current(); if (q.type === 'build') { const used = new Set(); q.target.forEach((t) => { const i = q.tiles.findIndex((x, k) => x === t && !used.has(k)); used.add(i); MSC.actions['jy-tile'](i); }); MSC.actions['jy-check'](); } else if (q.multi) { q.answer.forEach((a) => MSC.actions['jy-toggle'](a)); MSC.actions['jy-check'](); } else MSC.actions['jy-pick'](q.answer); MSC.actions['jy-next'](); }
    if (!/Review done/.test(document.querySelector('#journey-root').textContent)) return 'no result';
    MSC.actions['jy-review-start'](); const running = MSC.journeyUI.state().running;
    const n = Number(document.querySelector('.jy-count').textContent.split('/')[1]);
    MSC.actions['jy-quit']();
    return running && n >= 12 && document.querySelectorAll('.jy-rv-row.on').length === 3;
  }) === true);

  console.log('— holding a word inside a tip row shows its meaning and does not open/close the tip');
  await p.evaluate(() => { MSC.actions.mode('journey'); MSC.actions['jy-open']('l1u1'); MSC.actions['jy-tip'] && document.querySelectorAll('.jy-tip-btn.on').forEach((e) => e.click()); for (let i = 0; i < 9; i++) MSC.actions['jy-more'](); });
  ok('a tip row with a word in its title: holding the word → tooltip, tip stays closed; tapping the row opens it', await (async () => {
    const hz = await p.$('.jy-tip-btn:has(.zi) .zi'); if (!hz) return false;
    await hz.scrollIntoViewIfNeeded(); const r = await hz.boundingBox();
    await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(450);
    const tip = await p.evaluate(() => document.getElementById('tooltip').classList.contains('show')); await p.mouse.up(); await p.waitForTimeout(100);
    const closed = await p.evaluate(() => document.querySelectorAll('.jy-tip-btn.on').length === 0);
    await p.waitForTimeout(500);
    const row = await p.$('.jy-tip-btn:has(.zi)'); const b = await row.boundingBox(); await p.mouse.click(b.x + 30, b.y + b.height / 2); await p.waitForTimeout(100);
    return tip && closed && await p.evaluate(() => document.querySelectorAll('.jy-tip-btn.on').length === 1);
  })());

  console.log('— grammar points: orange frames, and the notebook’s Grammar tab');
  ok('every ready level-1 unit has at least one grammar point; some have two', await m.evaluate(() => { const us = MSC.journey.units(1).filter(MSC.journey.ready); return us.every((u) => MSC.journey.grammar(u).length >= 1) && us.filter((u) => MSC.journey.grammar(u).length > 1).length >= 4; }));
  await m.evaluate(() => { MSC.state.journey.units = {}; MSC.journey.markStep('l1u3', 'meet'); MSC.actions.mode('journey'); MSC.actions['jy-open']('l1u3'); MSC.actions['jy-step']('meet'); }); await m.waitForTimeout(150);
  ok('Meet shows each grammar point in its own orange frame', await m.evaluate(() => { const c = document.querySelectorAll('.jy-grammar .gram-card'); return c.length === 2 && c[0].closest('.jy-line') !== c[1].closest('.jy-line') && getComputedStyle(c[0]).borderTopColor === 'rgb(249, 115, 22)' && /可以/.test(c[1].textContent); }));
  await m.evaluate(() => { MSC.actions.tab('notebook'); MSC.actions['nb-tab']('grammar'); }); await m.waitForTimeout(150);
  ok('the notebook has a Grammar tab', await m.evaluate(() => document.getElementById('nb-title').textContent === 'My Grammar' && !!document.querySelector('#nb-head [data-arg="grammar"].on')));
  ok('…it shows the points of units you met, locked titles for the rest', await m.evaluate(() => document.querySelectorAll('#vgrid .gram-card').length === 2 && document.querySelectorAll('#vgrid .gram-unit.is-locked').length >= 8 && document.getElementById('nb-total').textContent === '2'));
  ok('…its examples discover nothing and read aloud like everywhere else', await m.evaluate(() => document.querySelectorAll('#vgrid .gram-card .sentence, #vgrid .gram-card [data-click]').length > 0));
  await fits('the Grammar tab');
  await m.fill('#vocab-search', '可以'); await m.waitForTimeout(150);
  ok('…search narrows it to the matching points', await m.evaluate(() => document.querySelectorAll('#vgrid .gram-card').length === 1 && /可以/.test(document.querySelector('#vgrid .gram-card').textContent)));
  await m.fill('#vocab-search', ''); await m.waitForTimeout(100);
  await m.evaluate(() => MSC.actions['gram-unit']('l1u3')); await m.waitForTimeout(150);
  ok('“Open the unit” goes back to its Meet step', await m.evaluate(() => !document.getElementById('view-journey').classList.contains('hidden') && document.querySelectorAll('#journey-root .jy-grammar .gram-card').length === 2));
  await m.evaluate(() => { MSC.actions.tab('notebook'); MSC.actions['nb-tab']('words'); MSC.actions.tab('stage'); });

  for (const pg of [p, m]) ok('no page errors', pg.errors.length === 0, pg.errors.join('; '));
  await b.close();
  console.log(fails ? `${fails} FAILED` : 'all passed');
  process.exit(fails ? 1 : 0);
})();
