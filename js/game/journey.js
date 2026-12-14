/*
 * THE LEARNING JOURNEY (logic) — a linear path of units (data/journey.js). One unit: Meet → Listen → Say → Write → Use → Test.
 *   · progress per unit lives in S.journey.units[id] = { steps: {meet, listen, say, write, use}, passed, best, tries, skipped }
 *   · the exercises are built here (js/ui/journey.js shows them); a test is passed at 70%
 *   · everything the player learns goes into the same vocabulary / mastery store as the open world
 * Question types: listen · phrase-listen (never score) · read · gap · build · char (score as recognition / production uses)
 */
(function (MSC) {
  const U = MSC.util, D = MSC.dict, S = MSC.state, M = MSC.mastery, PH = MSC.phrases, WR = MSC.writing;
  const DATA = MSC.data.journey;
  const J = (MSC.journey = {});
  S.journey = S.journey || { units: {} };
  J.STEPS = ['meet', 'listen', 'say', 'write', 'use', 'test'];
  J.PASS = 0.7;
  J.TEST_SIZE = 10;
  const PLACE = 'journey';

  const rec = (id) => (S.journey.units[id] = S.journey.units[id] || { steps: {}, passed: false, best: 0, tries: 0, skipped: false });
  const peek = (id) => S.journey.units[id] || { steps: {}, passed: false, best: 0, tries: 0, skipped: false };
  const save = () => { MSC.progress.save(); MSC.emit('journey-changed'); };

  // ───────────── the path ─────────────
  J.levels = () => DATA.levels;
  J.units = (level) => DATA.units.filter((u) => !level || u.level === level);
  J.unit = (id) => DATA.units.find((u) => u.id === id) || null;
  J.ready = (u) => !!u && u.ready !== false;
  J.state = peek;
  J.passed = (id) => !!peek(id).passed;
  J.stepDone = (id, step) => !!peek(id).passed || !!peek(id).steps[step];
  J.markStep = (id, step) => { if (!rec(id).steps[step]) { rec(id).steps[step] = true; save(); } };
  /** steps done out of the five before the test (a passed unit counts as complete) */
  J.progress = (u) => { const st = peek(u.id); const n = ['meet', 'listen', 'say', 'write', 'use'].filter((s) => st.passed || st.steps[s]).length; return { done: n, total: 5, passed: !!st.passed, best: st.best || 0 }; };
  /** the unit to do next: the first ready one that is not passed yet */
  J.next = () => DATA.units.find((u) => J.ready(u) && !J.passed(u.id)) || null;
  J.nextStep = (u) => ['meet', 'listen', 'say', 'write', 'use', 'test'].find((s) => !J.stepDone(u.id, s)) || 'test';

  /** every word introduced up to and including this unit (ready units only, path order) */
  J.known = (u) => {
    const out = [];
    for (const x of DATA.units) { if (J.ready(x)) out.push(...x.words); if (x.id === u.id) break; }
    return [...new Set(out)];
  };
  J.earlierPhrases = (u) => {
    const out = [];
    for (const x of DATA.units) { if (x.id === u.id) break; if (J.ready(x)) out.push(...x.phrases); }
    return out;
  };
  const norm = (t) => String(t || '').replace(/[^\u3400-\u9fff]/g, '');
  const exactPhrase = (hanzi) => PH.find(hanzi).find((x) => x.norm === norm(hanzi)) || null;
  const short = (w) => ((D.get(w) || {}).english || '').split(/[\/;(]/)[0].trim();
  J.short = short;
  const wordsOf = (t) => D.segment(t).flatMap((x) => (x.kind === 'word' ? [x.hanzi] : x.kind === 'number' ? x.parts : []));
  J.wordsOf = wordsOf;

  // ───────────── characters (Master Wang) ─────────────
  J.charStatus = (u) => {
    const core = u.core.map((c) => ({ c, done: WR.isMastered(c) }));
    const extra = u.extra.map((c) => ({ c, done: WR.isMastered(c) }));
    return { core, extra, coreDone: core.every((x) => x.done), coreLeft: core.filter((x) => !x.done).map((x) => x.c), extraLeft: extra.filter((x) => !x.done).map((x) => x.c) };
  };
  J.checkWrite = (u) => { if (J.charStatus(u).coreDone) J.markStep(u.id, 'write'); };
  /** begin (or continue) a writing lesson with these characters */
  J.startWriting = (chars) => {
    if (WR.hasLesson()) return WR.continueSession();
    if (!chars.length) return null;
    return WR.startLesson(chars.slice(0, MSC.data.writing.lessonSize));
  };

  // ───────────── exercises ─────────────
  const optionsFor = (word, pool, n = 3) => {
    const e = D.get(word), eng = short(word);
    const cands = U.shuffle(pool.filter((h) => h !== word && D.get(h) && short(h) !== eng));
    const same = cands.filter((h) => e && D.get(h).pos === e.pos);
    const rest = cands.filter((h) => !same.includes(h));
    return same.concat(rest).slice(0, n);
  };
  const poolFor = (u) => {
    const known = J.known(u);
    return known.length >= 8 ? known : known.concat(U.shuffle(D.hskWords(1).filter((w) => !known.includes(w))).slice(0, 8 - known.length));
  };

  const Q = {
    listen(word, pool) {
      const opts = [word, ...optionsFor(word, pool)];
      const labels = U.shuffle(opts.map((w) => short(w)));
      return { type: 'listen', key: word, say: word, prompt: 'What did you hear?', options: labels, answer: labels.indexOf(short(word)), scored: false, reveal: { hanzi: word, english: short(word) } };
    },
    phraseListen(p, all) {
      const others = U.shuffle(all.filter((x) => x.english !== p.english)).slice(0, 2);
      const labels = U.shuffle([p.english, ...others.map((x) => x.english)]);
      return { type: 'phrase-listen', key: p.hanzi, say: p.hanzi, prompt: 'What did you hear?', options: labels, answer: labels.indexOf(p.english), scored: false, reveal: { hanzi: p.hanzi, english: p.english } };
    },
    read(word, pool) {
      const labels = U.shuffle([short(word), ...optionsFor(word, pool).map(short)]);
      return { type: 'read', key: word, hanzi: word, prompt: 'What does it mean?', options: labels, answer: labels.indexOf(short(word)), scored: true, words: [word], reveal: { hanzi: word, english: short(word) } };
    },
    gap(p, pool, known) {
      const toks = D.segment(p.hanzi);
      const cands = toks.filter((t) => t.kind === 'word' && known.includes(t.hanzi) && D.get(t.hanzi) && t.hanzi.length <= 3);
      if (!cands.length) return null;
      const blank = U.pick(cands).hanzi;
      const opts = U.shuffle([blank, ...optionsFor(blank, pool)]);
      return { type: 'gap', key: p.hanzi, phrase: p, blank, tokens: toks.map((t) => (t.kind === 'text' ? t.text : t.kind === 'word' ? (t.hanzi === blank ? null : t.hanzi) : t.hanzi || '')), prompt: 'Which word fits?', options: opts, answer: opts.indexOf(blank), scored: true, words: [blank], reveal: { hanzi: p.hanzi, english: p.english } };
    },
    build(p, pool) {
      const target = wordsOf(p.hanzi);
      if (!target.length) return null;
      const extra = U.shuffle(pool.filter((h) => !target.includes(h) && D.get(h) && h.length <= 3)).slice(0, 2);
      return { type: 'build', key: p.hanzi, phrase: p, target, tiles: U.shuffle([...target, ...extra]), prompt: 'Build it in Chinese', scored: true, words: target, reveal: { hanzi: p.hanzi, english: p.english } };
    },
    char(c, u) {
      const info = WR.info(c);
      if (!info) return null;
      const pool = [...new Set([...u.core, ...u.extra, ...MSC.data.writing.pool.filter((x) => x.tier === 1).map((x) => x.char)])].filter((x) => x !== c);
      const sim = (info.confusable || []).filter((x) => WR.info(x));
      const opts = U.shuffle([c, ...sim.slice(0, 1), ...U.shuffle(pool.filter((x) => !sim.includes(x))).slice(0, 3 - Math.min(1, sim.length))]).slice(0, 4);
      if (!opts.includes(c)) opts[0] = c;
      const o = U.shuffle(opts);
      return { type: 'char', key: c, prompt: `Which character means “${info.meaning}”?`, options: o, answer: o.indexOf(c), scored: false, reveal: { hanzi: c, english: info.meaning } };
    },
  };

  const allPhrases = (u) => u.phrases.concat(J.earlierPhrases(u));
  const take = (arr, n) => U.shuffle(arr.slice()).slice(0, n);
  const compact = (a) => a.filter(Boolean);

  /** Listen step: hear the new words and phrases, pick the meaning — never scored */
  J.listenQuestions = (u) => {
    const pool = poolFor(u), all = allPhrases(u);
    const words = take(u.words.filter((w) => D.syllables(w)), 8);
    return U.shuffle([...words.map((w) => Q.listen(w, pool)), ...take(u.phrases, 3).map((p) => Q.phraseListen(p, all.length >= 3 ? all : all.concat(u.phrases)))]);
  };
  /** Say step: build each phrase of the unit from word tiles */
  J.sayQuestions = (u) => {
    const pool = poolFor(u);
    return compact(u.phrases.map((p) => Q.build(p, pool)));
  };
  /** Use step: a mix of reading, gaps and building — new words with some from earlier units */
  J.useQuestions = (u) => {
    const pool = poolFor(u), known = J.known(u), all = allPhrases(u);
    const newWords = u.words.length ? u.words : known;
    const older = known.filter((w) => !u.words.includes(w));
    const qs = [
      ...take(newWords, 3).map((w) => Q.read(w, pool)),
      ...compact(take(older, 1).map((w) => Q.read(w, pool))),
      ...compact(take(all, 3).map((p) => Q.gap(p, pool, known))),
      ...compact(take(all, 2).map((p) => Q.build(p, pool))),
      ...take(all, 1).map((p) => Q.phraseListen(p, all.concat(u.phrases))),
    ];
    return U.shuffle(qs);
  };
  /** The unit test: 10 questions across hearing, reading, building and the unit's characters */
  J.testQuestions = (u) => {
    const pool = poolFor(u), known = J.known(u), all = allPhrases(u);
    const mine = u.words.length ? u.words : known;
    const qs = [
      ...take(mine.filter((w) => D.syllables(w)), 2).map((w) => Q.listen(w, pool)),
      ...take(u.phrases.length ? u.phrases : all, 1).map((p) => Q.phraseListen(p, all)),
      ...take(mine, 2).map((w) => Q.read(w, pool)),
      ...compact(take(all, 3).map((p) => Q.gap(p, pool, known))),
      ...compact(take(u.phrases.length ? u.phrases : all, 2).map((p) => Q.build(p, pool))),
    ];
    const chars = take(u.core.length ? u.core : [], 1).map((c) => Q.char(c, u));
    qs.push(...compact(chars));
    while (qs.length < J.TEST_SIZE) { const x = Q.read(U.pick(known), pool); if (x) qs.push(x); }
    return U.shuffle(qs).slice(0, J.TEST_SIZE);
  };
  J.questions = (u, step) => ({ listen: J.listenQuestions, say: J.sayQuestions, use: J.useQuestions, test: J.testQuestions }[step] || (() => []))(u);

  // ───────────── scoring ─────────────
  /** one answered question: scored types feed the word mastery (recognition and building count differently) */
  J.record = (q, { mistakes = 0, hint = 0 }) => {
    if (q.words) {
      const quality = M.quality({ mistakes, hint, tiles: q.type === 'build', recognition: q.type !== 'build' });
      M.record(q.words, quality, PLACE);
      if (q.type === 'build' && q.phrase) { const p = exactPhrase(q.phrase.hanzi); if (p) { if (!PH.has(p.id)) PH.add(p.id); M.record([p.key], quality, PLACE); } }
    } else if (q.key && D.get(q.key)) M.seen(q.key);
  };
  /** introduce everything a passed or skipped unit teaches */
  J.introduce = (u) => {
    u.words.forEach((w) => { MSC.vocab.discover(w); M.seen(w); });
    u.phrases.forEach((p) => { const f = exactPhrase(p.hanzi); if (f && !PH.has(f.id)) PH.add(f.id); });
  };
  /** the result of a test: passed at 70%. Returns { pct, passed, first } */
  J.finishTest = (u, correct, total, { skipped = false } = {}) => {
    const st = rec(u.id), pct = total ? correct / total : 0, passed = pct >= J.PASS;
    st.tries += 1;
    st.best = Math.max(st.best || 0, Math.round(pct * 100));
    const first = passed && !st.passed;
    if (passed) {
      st.passed = true;
      if (skipped) st.skipped = true;
      J.STEPS.forEach((s) => { st.steps[s] = true; });
      if (skipped || first) J.introduce(u);
    }
    save();
    if (first) MSC.addXP(skipped ? 30 : 60, `Journey: ${u.title}`);
    return { pct: Math.round(pct * 100), passed, first };
  };
})(window.MSC = window.MSC || {});
