/*
 * THE LEARNING JOURNEY (logic) — a linear path of units (data/journey.js). One unit: Meet → Listen → Say → Write → Use → Test.
 *   · progress per unit lives in S.journey.units[id] = { steps: {meet, listen, say, write, use}, passed, best, tries, skipped }
 *   · the exercises are built here (js/ui/journey.js shows them); a test is passed at 70%
 *   · everything the player learns goes into the same vocabulary / mastery store as the open world
 * Question types: listen · phrase-listen · dialogue (never score words) · read · gap · build · hear-words · char (score as recognition / production uses)
 * Multiple-answer questions (q.multi, q.answer = [indices]): hear-words, and a dialogue with `pick`.
 * Every exercise stays inside the unit: its words, its scene, phrases and dialogues. Older words only come up where the unit's own sentences use them.
 */
(function (MSC) {
  const U = MSC.util, D = MSC.dict, S = MSC.state, M = MSC.mastery, PH = MSC.phrases, WR = MSC.writing;
  const DATA = MSC.data.journey;
  const J = (MSC.journey = {});
  J.speakers = DATA.speakers || {};
  S.journey = S.journey || { units: {} };
  J.STEPS = ['meet', 'listen', 'say', 'write', 'use', 'test'];
  J.PASS = 0.7;
  J.TEST_SIZE = 20;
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
  /** a unit's grammar points (data may hold one point or a list) */
  J.grammar = (u) => (!u || !u.grammar ? [] : Array.isArray(u.grammar) ? u.grammar : [u.grammar]);
  /** is this word met for the first time in unit u? (not part of any earlier unit) — its pinyin and meaning are written out in tips and grammar */
  J.isNewIn = (u) => { const before = new Set(DATA.units.slice(0, DATA.units.indexOf(u)).flatMap((x) => x.words || [])); return (w) => !before.has(w); };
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
  /** every Chinese sentence of the unit: phrases, scene lines and dialogue lines ({ hanzi, english }), without repeats */
  J.sentences = (u) => {
    const seen = new Set(), out = [];
    [...u.phrases, ...u.scene, ...(u.dialogues || []).flatMap((d) => d.lines)].forEach((l) => { if (!seen.has(l.hanzi)) { seen.add(l.hanzi); out.push({ hanzi: l.hanzi, english: l.english }); } });
    return out;
  };
  /** the words the unit's sentences use (new and older ones) */
  J.unitWords = (u) => [...new Set(J.sentences(u).flatMap((l) => wordsOf(l.hanzi)).filter((w) => D.get(w)))];
  /** older words that this unit uses naturally — the only review a unit does */
  J.reviewWords = (u) => J.unitWords(u).filter((w) => !u.words.includes(w) && J.known(u).includes(w) && !(DATA.names || []).includes(w));
  const norm = (t) => String(t || '').replace(/[^\u3400-\u9fff]/g, '');
  const exactPhrase = (hanzi) => PH.find(hanzi).find((x) => x.norm === norm(hanzi)) || null;
  const short = (w) => ((D.get(w) || {}).english || '').split(/ \/ |[;(]/)[0].trim();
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
  /** is the unfinished writing lesson (if any) made of these characters? Only then does Write continue it */
  J.lessonIsFor = (chars) => { const L = WR.lessonChars(); return L.length > 0 && L.every((c) => chars.includes(c)); };
  /** continue this unit's unfinished lesson, or drop any other unfinished one (another unit's, Master Wang's) and start fresh */
  J.startWriting = (chars) => {
    if (WR.hasLesson()) { if (J.lessonIsFor(chars)) return WR.continueSession(); WR.abandonLesson(true); }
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
  /**
   * Distractors for a gap: exactly one option must fit. So (1) no other word of the same kind as the answer (another pronoun,
   * noun, number… would fit just as well: 她/你 + 是谁？), and (2) never a word that makes another sentence the course itself teaches.
   */
  let sentenceSet = null;
  const taught = () => sentenceSet || (sentenceSet = new Set(DATA.units.filter(J.ready).flatMap((x) => J.sentences(x).map((l) => l.hanzi))));
  const gapOptions = (blank, hanzi, pool, n = 3) => {
    const e = D.get(blank), eng = short(blank);
    const fits = (h) => taught().has(hanzi.replace(blank, h));
    const cands = U.shuffle(pool.filter((h) => h !== blank && D.get(h) && short(h) !== eng && !fits(h) && h.length <= 3));
    const other = cands.filter((h) => !e || D.get(h).pos !== e.pos);
    const same = cands.filter((h) => !other.includes(h));
    return other.concat(same).slice(0, n);
  };
  /** distractors: the unit's own words first, then the words its sentences use, then the nearest earlier units */
  const poolFor = (u) => {
    const out = [...u.words, ...J.unitWords(u)];
    const earlier = DATA.units.slice(0, DATA.units.indexOf(u)).filter(J.ready).reverse();
    for (const x of earlier) { if (new Set(out).size >= 12) break; out.push(...x.words); }
    return [...new Set(out)].filter((w) => !(DATA.names || []).includes(w));
  };

  // ───────────── wrong options that sound alike ─────────────
  /** the same sentence with one number nudged (a digit, a swap, ±1…), so the ear has to decide */
  const numberVariants = (en, n) => {
    const runs = [...en.matchAll(/\d+/g)].map((m) => ({ i: m.index, t: m[0] }));
    const out = new Set();
    for (let k = 0; k < 40 && out.size < n; k++) {
      const r = U.pick(runs), before = en[r.i - 1], after = en[r.i + r.t.length];
      let v;
      if (r.t.length >= 3) { const d = r.t.split(''), j = Math.floor(Math.random() * d.length); if (Math.random() < 0.35 && j < d.length - 1 && d[j] !== d[j + 1]) [d[j], d[j + 1]] = [d[j + 1], d[j]]; else if (j > 0 || r.i === 0 || before === ' ') d[j] = String((Number(d[j]) + 1 + Math.floor(Math.random() * 8)) % 10); v = d.join(''); if (v[0] === '0' && r.t[0] !== '0') continue; }
      else { const x = Number(r.t), isMin = before === ':', isHour = after === ':'; const c = [x + 1, x - 1, x + 10, x - 10, x + 2, x - 2, (x % 10) * 10 + Math.floor(x / 10)].filter((y) => y !== x && y >= (isMin ? 0 : 1) && y <= (isMin ? 55 : isHour ? 12 : 99)); if (!c.length) continue; v = String(U.pick(c)); if (isMin) v = v.padStart(2, '0'); }
      if (v === r.t) continue;
      out.add(en.slice(0, r.i) + v + en.slice(r.i + r.t.length));
    }
    return [...out];
  };
  /** wrong English options for a heard sentence: other numbers, or the most similar sentences (shared words, same length) */
  const closeEnglish = (p, all) => {
    if (/\d/.test(p.english)) { const v = numberVariants(p.english, 3); if (v.length >= 2) return v; }
    const mine = new Set(wordsOf(p.hanzi)), len = [...norm(p.hanzi)].length;
    const scored = all.filter((x) => x.english !== p.english).map((x) => {
      const shared = wordsOf(x.hanzi).filter((w) => mine.has(w)).length, dl = Math.abs([...norm(x.hanzi)].length - len);
      return { x, sc: shared * 2 - dl + Math.random() };
    }).sort((a, b) => b.sc - a.sc);
    return scored.slice(0, 3).map((o) => o.x.english);
  };
  J.numberVariants = numberVariants;

  const Q = {
    listen(word, pool) {
      const opts = [word, ...optionsFor(word, pool)];
      const labels = U.shuffle(opts.map((w) => short(w)));
      return { type: 'listen', key: word, say: word, prompt: 'What did you hear?', options: labels, answer: labels.indexOf(short(word)), scored: false, reveal: { hanzi: word, english: short(word) } };
    },
    phraseListen(p, all) {
      const labels = U.shuffle([p.english, ...closeEnglish(p, all)]);
      return { type: 'phrase-listen', key: p.hanzi, say: p.hanzi, prompt: 'What did you hear?', options: labels, answer: labels.indexOf(p.english), scored: false, reveal: { hanzi: p.hanzi, english: p.english } };
    },
    read(word, pool) {
      const labels = U.shuffle([short(word), ...optionsFor(word, pool).map(short)]);
      return { type: 'read', key: word, hanzi: word, prompt: 'What does it mean?', options: labels, answer: labels.indexOf(short(word)), scored: true, words: [word], reveal: { hanzi: word, english: short(word) } };
    },
    gap(p, pool, known, prefer = []) {
      const toks = D.segment(p.hanzi);
      const cands = toks.filter((t) => t.kind === 'word' && known.includes(t.hanzi) && D.get(t.hanzi) && t.hanzi.length <= 3 && !(DATA.names || []).includes(t.hanzi));
      if (!cands.length) return null;
      const fav = cands.filter((t) => prefer.includes(t.hanzi));
      const blank = U.pick(fav.length ? fav : cands).hanzi;
      const opts = U.shuffle([blank, ...gapOptions(blank, p.hanzi, pool)]);
      return { type: 'gap', key: p.hanzi, phrase: p, blank, tokens: toks.map((t) => (t.kind === 'text' ? t.text : t.kind === 'word' ? (t.hanzi === blank ? null : t.hanzi) : t.hanzi || '')), prompt: 'Which word fits?', options: opts, answer: opts.indexOf(blank), scored: true, words: [blank], reveal: { hanzi: p.hanzi, english: p.english } };
    },
    build(p, pool) {
      const target = wordsOf(p.hanzi);
      if (!target.length) return null;
      const extra = U.shuffle(pool.filter((h) => !target.includes(h) && D.get(h) && h.length <= 3)).slice(0, 2);
      return { type: 'build', key: p.hanzi, phrase: p, target, tiles: U.shuffle([...target, ...extra]), prompt: 'Build it in Chinese', scored: true, words: target, reveal: { hanzi: p.hanzi, english: p.english } };
    },
    /** hear a sentence, tap every word in it (it has 2+ of them, among a few others) */
    hearWords(p, pool) {
      const names = DATA.names || [];
      const right = [...new Set(wordsOf(p.hanzi).filter((w) => D.get(w) && !names.includes(w)))];
      if (right.length < 2) return null;
      const wrong = U.shuffle(pool.filter((w) => !right.includes(w) && !p.hanzi.includes(w) && D.get(w) && w.length <= 3)).slice(0, Math.max(3, 6 - right.length));
      const options = U.shuffle([...right.slice(0, 5), ...wrong]);
      const answer = right.slice(0, 5).map((w) => options.indexOf(w));
      return { type: 'hear-words', multi: true, key: p.hanzi, phrase: p, say: p.hanzi, prompt: 'Tap every word you hear', options, answer, scored: true, words: right.slice(0, 5), reveal: { hanzi: p.hanzi, english: p.english } };
    },
    /** an overheard dialogue: listen (or read), then answer a question about it in English */
    dialogue(d) {
      const say = d.lines.map((l) => l.hanzi).join(' ');
      if (d.pick && (!d.question || Math.random() < 0.5)) {        // several right answers: tap every item that fits
        const options = U.shuffle([...d.pick.right, ...d.pick.wrong]);
        const answer = d.pick.right.map((w) => options.indexOf(w));
        return { type: 'dialogue', multi: true, key: d.title, dialogue: d, say, prompt: d.pick.english, options, answer, scored: false, reveal: { hanzi: d.pick.right.join('、'), english: d.pick.right.map(short).join(' · ') } };   // just the answer — not the whole dialogue again
      }
      const right = d.question.options[0];
      const options = U.shuffle(d.question.options.slice());
      return { type: 'dialogue', key: d.title, dialogue: d, say: d.lines.map((l) => l.hanzi).join(' '), prompt: d.question.english, options, answer: options.indexOf(right), scored: false, reveal: { hanzi: '', english: right } };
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

  const allPhrases = (u) => u.phrases.concat(u.scene.filter((l) => !u.phrases.some((p) => p.hanzi === l.hanzi)).map((l) => ({ hanzi: l.hanzi, english: l.english })));
  const take = (arr, n) => U.shuffle(arr.slice()).slice(0, n);
  const compact = (a) => a.filter(Boolean);

  // ───────────── fresh sentences (data/journey-gen.js): new numbers, drinks, times… on every run ─────────────
  const GEN = () => (MSC.data && MSC.data.journeyGen) || null;
  const realWords = (h) => [...new Set(wordsOf(h).filter((w) => D.get(w) && !(DATA.names || []).includes(w)))];
  const genQ = {
    /** read a new sentence, pick the meaning among near-misses (other number, other drink, other time) */
    read(i) {
      const near = GEN().near(i, 3); if (near.length < 2) return null;
      const options = U.shuffle([i.english, ...near.map((x) => x.english)]);
      return { type: 'read', gen: true, key: i.hanzi, hanzi: i.hanzi, prompt: 'What does it mean?', options, answer: options.indexOf(i.english), scored: true, words: realWords(i.hanzi), reveal: { hanzi: i.hanzi, english: i.english } };
    },
    /** hear a new sentence, pick the meaning among near-misses */
    listen(i) {
      const near = GEN().near(i, 3); if (near.length < 2) return null;
      const options = U.shuffle([i.english, ...near.map((x) => x.english)]);
      return { type: 'phrase-listen', gen: true, key: i.hanzi, say: i.hanzi, prompt: 'What did you hear?', options, answer: options.indexOf(i.english), scored: false, reveal: { hanzi: i.hanzi, english: i.english } };
    },
    /** an English sentence — pick the Chinese that says exactly that, among near-misses */
    pick(i) {
      const near = GEN().near(i, 3); if (near.length < 2) return null;
      const options = U.shuffle([i.hanzi, ...near.map((x) => x.hanzi)]);
      return { type: 'pick-zh', gen: true, key: i.hanzi, say: '', prompt: 'Which one says this?', english: i.english, options, answer: options.indexOf(i.hanzi), scored: true, words: realWords(i.hanzi), reveal: { hanzi: i.hanzi, english: i.english } };
    },
  };
  /** n fresh questions of one kind, never two with the same sentence (avoid: sentences already used in this run) */
  const fresh = (u, n, kind, avoid, pool, known, mine) => {
    const G = GEN(); if (!G) return [];
    const out = [];
    for (let k = 0; k < n * 6 && out.length < n; k++) {
      const i = G.make(u.id, avoid); if (!i) break;
      if (kind === 'build' && i.digits) continue;                     // a phone number is too many tiles
      const q = kind === 'build' ? Q.build(i, pool) : kind === 'gap' ? Q.gap(i, pool, known, mine) : genQ[kind](i);
      if (!q) continue;
      q.gen = true; avoid.add(i.hanzi); out.push(q);
    }
    return out;
  };

  // ───────────── characters in the wild: sentences where only the characters you have written come without pinyin ─────────────
  const isLearned = (c) => WR.isMastered(c);
  const wordLearned = (w) => [...w].every(isLearned);
  /** a sentence as tokens: learned words bare, every other word with its pinyin above */
  const wildTokens = (hanzi) => {
    const out = [];
    D.segment(hanzi).forEach((t) => {
      if (t.kind === 'word') out.push({ zh: t.hanzi, py: wordLearned(t.hanzi) ? '' : (t.entry.pinyin || ''), bare: wordLearned(t.hanzi) });
      else if (t.kind === 'number') t.parts.forEach((d) => out.push({ zh: d, py: isLearned(d) ? '' : ((D.get(d) || {}).pinyin || ''), bare: isLearned(d) }));
      else if (t.kind === 'text') { const x = t.text.trim(); if (x) out.push({ zh: x, py: '', bare: true, punct: true }); }
      else if (t.hanzi) out.push({ zh: t.hanzi, py: D.tokenPinyin ? D.tokenPinyin(t) : '', bare: false });
    });
    return out;
  };
  const wildOk = (hanzi) => wildTokens(hanzi).some((t) => t.bare && !t.punct);         // at least one learned word to read unaided
  /** unit flag `wild: true`; asks only when you have written some characters that appear in the unit's sentences */
  J.wildQuestions = (u, n) => {
    if (!u.wild) return [];
    const pool = poolFor(u), all = allPhrases(u), out = [], used = new Set();
    const mk = (p, near, fresh) => {
      const options = U.shuffle([p.english, ...near]);
      return { type: 'char-read', gen: !!fresh, key: p.hanzi, tokens: wildTokens(p.hanzi), prompt: 'Read it — what does it say?', options, answer: options.indexOf(p.english), scored: false, reveal: { hanzi: p.hanzi, english: p.english } };
    };
    const G = GEN();
    // new sentences first (best for “thinking” in Chinese), then the unit's own
    for (let k = 0; k < 80 && out.length < n - 1 && G; k++) {
      const i = G.make(u.id, used); if (!i || !wildOk(i.hanzi)) continue;
      const near = G.near(i, 3); if (near.length < 2) continue;
      used.add(i.hanzi); out.push(mk(i, near.map((x) => x.english), true));
    }
    take(J.sentences(u).filter((p) => wildOk(p.hanzi) && !used.has(p.hanzi)), n).forEach((p) => { if (out.length < n) { used.add(p.hanzi); out.push(mk(p, closeEnglish(p, all), false)); } });
    // a dialogue: read the question, choose the reply that fits
    const dq = take((u.dialogues || []).filter((d) => d.lines.length >= 2 && /[？?]$/.test(d.lines[0].hanzi) && wildOk(d.lines[0].hanzi)), 1)[0];
    if (dq) {
      const q0 = dq.lines[0], a0 = dq.lines[1];
      const wrong = U.shuffle(all.filter((x) => !/[？?]$/.test(x.hanzi) && x.english !== a0.english)).slice(0, 2).map((x) => x.english);
      if (wrong.length === 2) { const options = U.shuffle([a0.english, ...wrong]); out.push({ type: 'char-read', dialogue: true, key: q0.hanzi, tokens: wildTokens(q0.hanzi), prompt: 'Read the question — which reply fits?', options, answer: options.indexOf(a0.english), scored: false, reveal: { hanzi: q0.hanzi, english: `${q0.english} → ${a0.english}` } }); }
    }
    return U.shuffle(out).slice(0, n);
  };

  /** Listen step: hear the new words and phrases, pick the meaning — never scored */
  J.listenQuestions = (u) => {
    const pool = poolFor(u), all = allPhrases(u);
    const words = take(u.words.filter((w) => D.syllables(w)), 10), used = new Set(), known = J.known(u);
    const dlg = take(u.dialogues || [], 2).map((d) => Q.dialogue(d));
    const hear = compact(take(multiWord(u.phrases), 2).map((p) => Q.hearWords(p, pool)));
    const novel = fresh(u, 8, 'listen', used, pool, known, []);
    return [...U.shuffle([...words.map((w) => Q.listen(w, pool)), ...take(u.phrases, 3).map((p) => Q.phraseListen(p, all)), ...hear, ...novel]), ...dlg];
  };
  /** Say step: build each phrase of the unit from word tiles */
  J.sayQuestions = (u) => {
    const pool = poolFor(u), used = new Set();
    // the unit's own phrases, then the same number of brand-new sentences built from the same words
    return [...compact(U.shuffle(u.phrases.slice()).map((p) => Q.build(p, pool))), ...fresh(u, Math.min(8, Math.max(4, u.phrases.length)), 'build', used, pool, J.known(u), [])];
  };
  /** sentences with at least two different words (for “tap every word you hear”) */
  const multiWord = (list) => list.filter((p) => new Set(wordsOf(p.hanzi).filter((w) => D.get(w) && !(DATA.names || []).includes(w))).size >= 2);
  const mineOf = (u) => (u.words.length ? u.words : J.unitWords(u));
  /** Use step: reading, gaps, building and a dialogue — all from this unit's situation (older words only as its sentences use them) */
  J.useQuestions = (u) => {
    const pool = poolFor(u), known = J.known(u), all = allPhrases(u), sents = J.sentences(u), mine = mineOf(u);
    const used = new Set();
    const qs = [
      ...take(mine, 4).map((w) => Q.read(w, pool)),
      ...compact(take(J.reviewWords(u), 1).map((w) => Q.read(w, pool))),
      ...compact(take(multiWord(sents), 3).map((p) => Q.gap(p, pool, known, mine))),
      ...compact(take(u.phrases, 2).map((p) => Q.build(p, pool))),
      ...take(all, 1).map((p) => Q.phraseListen(p, all)),
      ...compact(take(multiWord(J.sentences(u)), 1).map((p) => Q.hearWords(p, pool))),
      ...take(u.dialogues || [], 1).map((d) => Q.dialogue(d)),
      // new sentences every time: read, pick the Chinese for an English line, hear, fill a gap, build
      ...fresh(u, 4, 'read', used, pool, known, mine), ...fresh(u, 3, 'pick', used, pool, known, mine), ...fresh(u, 2, 'listen', used, pool, known, mine),
      ...fresh(u, 3, 'gap', used, pool, known, mine), ...fresh(u, 3, 'build', used, pool, known, mine),
      ...J.wildQuestions(u, 3),
    ];
    return U.shuffle(qs);
  };
  /** The unit test: 10 questions across hearing, reading, building and the unit's characters */
  J.testQuestions = (u) => {
    const pool = poolFor(u), known = J.known(u), all = allPhrases(u), sents = J.sentences(u), mine = mineOf(u);
    const used = new Set();
    const qs = [
      ...compact(take(u.core, 2).map((c) => Q.char(c, u))),
      ...J.wildQuestions(u, 3),
      ...take(u.dialogues || [], 1).map((d) => Q.dialogue(d)),
      ...take(mine.filter((w) => D.syllables(w)), 1).map((w) => Q.listen(w, pool)),
      ...take(u.phrases, 1).map((p) => Q.phraseListen(p, all)),
      ...compact(take(u.phrases, 1).map((p) => Q.build(p, pool))),
      ...compact(take(multiWord(sents), 1).map((p) => Q.gap(p, pool, known, mine))),
      ...compact(take(multiWord(sents), 1).map((p) => Q.hearWords(p, pool))),
      // the rest are sentences nobody has seen before
      ...fresh(u, 3, 'read', used, pool, known, mine), ...fresh(u, 3, 'pick', used, pool, known, mine), ...fresh(u, 2, 'listen', used, pool, known, mine),
      ...fresh(u, 2, 'gap', used, pool, known, mine), ...fresh(u, 2, 'build', used, pool, known, mine),
    ];
    const reads = U.shuffle(mine.slice());
    while (qs.length < J.TEST_SIZE && reads.length) qs.push(Q.read(reads.pop(), pool));
    return U.shuffle(qs.slice(0, J.TEST_SIZE));
  };
  /** The level review: 4–8 mixed questions from each chosen unit (fewer per unit when many are chosen), shuffled together; new questions every call */
  J.REVIEW_TOTAL = 60;
  J.reviewPerUnit = (nUnits) => Math.max(4, Math.min(8, Math.round(J.REVIEW_TOTAL / Math.max(1, nUnits))));
  J.reviewQuestions = (ids) => {
    const units = ids.map((id) => J.unit(id)).filter((u) => u && J.ready(u));
    const per = J.reviewPerUnit(units.length);
    return U.shuffle(units.flatMap((u) => {
      const qs = J.useQuestions(u), seen = new Set(), pick = [];
      for (const q of U.shuffle(qs.slice())) { if (pick.length >= per) break; if (seen.has(q.key)) continue; seen.add(q.key); pick.push(Object.assign(q, { unitId: u.id })); }
      return pick;
    }));
  };
  J.questions = (u, step) => ({ listen: J.listenQuestions, say: J.sayQuestions, use: J.useQuestions, test: J.testQuestions }[step] || (() => []))(u);

  // ───────────── scoring ─────────────
  /** one answered question: scored types feed the word mastery (recognition and building count differently) */
  J.record = (q, { mistakes = 0, hint = 0 }) => {
    if (q.words) {
      const quality = M.quality({ mistakes, hint, tiles: q.type === 'build', recognition: q.type !== 'build' });
      M.record(q.words, quality, PLACE);
      if (q.type === 'build' && q.phrase) { const p = exactPhrase(q.phrase.hanzi); if (p) { if (!PH.has(p.id)) PH.add(p.id); M.record([p.key], quality, PLACE); } }
    } else if (q.type !== 'dialogue' && q.key && D.get(q.key)) M.seen(q.key);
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
