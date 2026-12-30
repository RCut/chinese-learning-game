/*
 * THE LEARNING JOURNEY (screens) — the path of units, and inside a unit: Meet · Listen · Say · Write · Use · Test.
 * Shown instead of the stage when Settings → Game mode is "Learning journey". Logic and exercises: js/game/journey.js.
 * Layout rule everywhere: what you do next sits UNDER what you just read or answered (top to bottom).
 */
(function (MSC) {
  const U = MSC.util, D = MSC.dict, S = MSC.state, J = MSC.journey, UI = MSC.ui, WR = MSC.writing;
  const JU = (MSC.journeyUI = {});
  const STEP_LABEL = { meet: ['👋', 'Meet'], listen: ['🎧', 'Listen'], say: ['🗣️', 'Say'], write: ['✍️', 'Write'], use: ['🔁', 'Use'], test: ['📝', 'Test'] };
  let extraSel = new Set();   // optional characters ticked in Write
  let reviewSel = null, reviewLevel = 1;   // units ticked in the level review (kept while you repeat it)
  let view = 'path', uid = null, step = 'meet', meetI = 1, dlgN = 1, run = null, last = null;   // dlgN: how many of the unit's conversations Meet shows so far
  const root = () => document.getElementById('journey-root');
  const shown = () => { const v = document.getElementById('view-journey'); return v && !v.classList.contains('hidden'); };
  const unit = () => J.unit(uid);
  const avatar = (id) => (MSC.art.has(id) ? MSC.art.img(id, 3, true) : '🧭');
  const say = (t, el) => MSC.speech.say(t, el);
  const top = () => { const h = document.querySelector('.app-header'); window.scrollTo({ top: Math.max(0, root().getBoundingClientRect().top + window.scrollY - (h ? h.offsetHeight : 0) - 8) }); };

  // ───────────── the path ─────────────
  /** optional characters of a unit that are not written yet — shown on the path and the Write tab, even after the test is passed */
  const skippedN = (u) => (J.ready(u) && J.passed(u.id) && u.extra.length ? J.charStatus(u).extraLeft.length : 0);   // only once the unit is passed
  /** the same small badge on the path and inside the unit: 字 and how many optional characters are still unwritten */
  const skippedBadge = (u) => { const n = skippedN(u); return n ? `<span class="jy-skipped" title="${n} optional character${n === 1 ? '' : 's'} not written yet" aria-label="${n} optional characters left"><span class="hz">字</span>${n}</span>` : ''; };
  const dots = (u) => { const st = J.state(u.id); return ['meet', 'listen', 'say', 'write', 'use'].map((s) => `<i class="${st.passed || st.steps[s] ? 'on' : ''}"></i>`).join(''); };
  function unitCard(u, i, nextId) {
    const ready = J.ready(u), p = ready ? J.progress(u) : null;
    const status = !ready ? '<span class="jy-tag">Coming soon</span>' : p.passed ? `<span class="jy-tag ok">✓ Passed${p.best ? ` · ${p.best}%` : ''}</span>` : p.done ? `<span class="jy-tag">In progress · ${p.done}/5</span>` : u.id === nextId ? '<span class="jy-tag next">Next up</span>' : '';
    return `<div class="jy-unit ${ready ? '' : 'soon'} ${u.id === nextId ? 'next' : ''} ${p && p.passed ? 'passed' : ''}">${ready ? skippedBadge(u) : ''}
      <div class="jy-num">${p && p.passed ? '✓' : i + 1}</div>
      <div class="jy-unit-main"><div class="jy-unit-title">${U.esc(u.title)} ${status}</div><div class="sub">${U.esc(u.blurb)}</div>
        ${ready ? `<div class="jy-dots">${dots(u)}</div>` : ''}</div>
      ${ready ? `<div class="jy-unit-actions"><button type="button" class="btn ${u.id === nextId ? 'btn-primary' : 'btn-ghost'} btn-sm" data-click="jy-open" data-arg="${u.id}">${p.passed ? 'Review' : p.done ? 'Continue' : 'Start'}</button>${p.passed ? '' : `<button type="button" class="btn btn-ghost btn-sm" data-click="jy-testout" data-arg="${u.id}" title="Take the test now. Pass it to skip the unit.">Test out</button>`}</div>` : ''}
    </div>`;
  }
  function pathView() {
    const next = J.next();
    const levels = J.levels().map((L) => `<div class="jy-level"><h3>${U.esc(L.title)}</h3><div class="sub">${U.esc(L.blurb)}</div></div>
      <div class="jy-units">${J.units(L.level).map((u, i) => unitCard(u, i, next && next.id)).join('')}${reviewCard(L)}</div>`).join('');
    return `<div class="jy stack">
      <div class="box"><h2 class="jy-h">🧭 Learning journey</h2>
        <div class="sub">One small situation at a time: meet a few words, hear them, say them, write the simplest characters, use them — then a short test (pass at 70%). Each unit builds on the one before.</div>
        ${next ? `<div class="actions" style="margin-top:10px"><button type="button" class="btn btn-primary grow" data-click="jy-open" data-arg="${next.id}">${J.progress(next).done ? 'Continue' : 'Start'}: ${U.esc(next.title)} →</button></div>` : '<div class="box green box-sm" style="margin-top:10px">You have finished every unit that is ready. More are coming!</div>'}</div>
      ${levels}</div>`;
  }
  /** the level review card, after a level's units */
  const reviewCard = (L) => {
    const ready = J.units(L.level).filter((u) => J.ready(u)); if (!ready.length) return '';
    const n = ready.filter((u) => J.passed(u.id)).length;
    return `<div class="jy-unit jy-review-card"><div class="jy-num">🏁</div><div class="jy-unit-main"><div class="jy-unit-title">Level ${L.level} review</div><div class="sub">A big mixed practice from the units you choose — as often as you like, new questions every time. ${n} of ${ready.length} units passed.</div></div><div class="jy-unit-actions"><button type="button" class="btn ${n === ready.length ? 'btn-primary' : 'btn-ghost'} btn-sm" data-click="jy-review" data-arg="${L.level}">Practise</button></div></div>`;
  };
  const reviewSetupView = () => {
    const L = J.levels().find((x) => x.level === reviewLevel) || {}, ready = J.units(reviewLevel).filter((u) => J.ready(u));
    const per = J.reviewPerUnit(reviewSel.size);
    const rows = ready.map((u) => `<button type="button" class="jy-rv-row ${reviewSel.has(u.id) ? 'on' : ''}" role="checkbox" aria-checked="${reviewSel.has(u.id)}" data-click="jy-review-toggle" data-arg="${u.id}"><span class="jy-rv-box">${reviewSel.has(u.id) ? '✓' : ''}</span><span class="jy-rv-t"><b>${U.esc(u.title)}</b> ${J.passed(u.id) ? '<span class="jy-tag ok">✓ Passed</span>' : '<span class="jy-tag">Not passed yet</span>'}</span></button>`).join('');
    return `<div class="jy stack"><div class="box"><h2 class="jy-h">🏁 ${U.esc(L.title || 'Level')} review</h2><div class="sub">Tick the units to practise — passed units are ticked for you. You get ${per} mixed questions from each, in random order. Practise as many times as you like.</div></div>
      <div class="box jy-rv-list">${rows}</div>
      <div class="actions"><button type="button" class="btn btn-ghost" data-click="jy-path">☰ Path</button><button type="button" class="btn btn-ghost" data-click="jy-review-all">${reviewSel.size === ready.length ? 'Untick all' : 'Tick all'}</button><button type="button" class="btn btn-primary grow" data-click="jy-review-start" ${reviewSel.size ? '' : 'disabled'}>Start · ${reviewSel.size * per} questions →</button></div></div>`;
  };

  // ───────────── a unit ─────────────
  const header = (u) => `<div class="pane-head jy-head"><div class="row"><div class="avatar">${avatar(u.npc.id)}</div>
      <div><h3>${U.esc(u.title)} <span class="hz">(${U.esc(u.npc.hanzi)})</span></h3><div class="sub">${U.esc(u.goal)}</div></div></div>
    <div class="row"><button type="button" class="btn btn-ghost btn-sm" data-click="jy-path">☰ <span class="lbl">Path</span></button></div></div>`;
  const stepper = (u) => `<div class="jy-steps">${J.STEPS.map((s) => `<button type="button" class="jy-step ${s === step ? 'on' : ''} ${J.stepDone(u.id, s) ? 'done' : ''}" data-click="jy-step" data-arg="${s}"><span>${J.stepDone(u.id, s) ? '✓' : STEP_LABEL[s][0]}</span><b>${STEP_LABEL[s][1]}</b>${s === 'write' ? skippedBadge(u) : ''}</button>`).join('')}</div>`;
  const nextStepBtn = (u, from) => { const i = J.STEPS.indexOf(from); const nx = J.STEPS[i + 1]; return nx ? `<button type="button" class="btn btn-primary grow" data-click="jy-step" data-arg="${nx}">Continue to ${STEP_LABEL[nx][1]} →</button>` : ''; };

  const wordCard = (w) => { const e = D.get(w); if (!e) return ''; return `<button type="button" class="jy-word" data-say="${U.esc(w)}" title="Tap to hear"><span class="hz">${U.esc(S.displayMode === 1 ? e.pinyin : w)}</span>${S.displayMode === 3 ? '' : S.displayMode === 1 ? '' : `<small>${U.esc(e.pinyin)}</small>`}<em>${U.esc(J.short(w))}</em></button>`; };

  /** the unit's words that first appear in scene line i (the last line also introduces any word only the phrases use) */
  const introduces = (u, i) => {
    const text = (k) => u.scene[k].hanzi;
    const before = u.scene.slice(0, i).map((l) => l.hanzi).join('|');
    const all = u.scene.map((l) => l.hanzi).join('|');
    const out = u.words.filter((w) => text(i).includes(w) && !before.includes(w));
    if (i === u.scene.length - 1) out.push(...u.words.filter((w) => !all.includes(w)));
    return out;
  };

  // 💡 real-life tips: the button sits under the scene line that introduces what the tip is about
  const openTips = new Set();
  /** where a tip's 💡 goes: 'i' = scene line i, 'd:k' = dialogue d line k (when the scene never says it), else the last scene line */
  const tipLine = (u, t) => {
    const i = u.scene.findIndex((l) => l.hanzi.includes(t.about));
    if (i >= 0) return i;
    for (const [d, dl] of (u.dialogues || []).entries()) { const k = dl.lines.findIndex((l) => l.hanzi.includes(t.about)); if (k >= 0) return `${d}:${k}`; }
    return u.scene.length - 1;
  };
  const tipKey = (u, t) => `${u.id}:${t.about}`;
  const tipCard = (u, t) => {
    const ex = (x) => `<div class="jy-tip-ex ${x.bad ? 'bad' : ''}"><span class="mk">${x.bad ? '✗' : '✓'}</span><span><span class="hz">${UI.signHtml(x.hanzi)}</span><small>${U.esc(D.sentencePinyin(x.hanzi))}</small><em>${U.esc(x.english)}</em></span></div>`;
    const list = (t.list || []).map((x) => `<div class="jy-tip-ex"><span class="mk">•</span><span><span class="hz">${UI.signHtml(x.hanzi)}</span><small>${U.esc(D.sentencePinyin(x.hanzi.replace(/[\/]/g, ' ')))}</small><em>${U.esc(x.when)} — ${U.esc(x.english)}</em></span></div>`).join('');
    return `<div class="box amber jy-tip-card"><b>${UI.zhInline(t.title)}</b><div class="box-sm">${UI.zhInline(t.text, J.isNewIn(u))}</div>${list}${(t.examples || []).map(ex).join('')}</div>`;
  };
  /**
   * Grammar frames are paced: each point sits right after the first line (scene, then conversations) that mentions its `about`;
   * two points never share a line — a later one moves to the next line.
   */
  const gramAnchors = (u) => {
    const order = [...u.scene.map((l, i) => ({ key: i, hanzi: l.hanzi })), ...(u.dialogues || []).flatMap((d, di) => d.lines.map((l, k) => ({ key: `${di}:${k}`, hanzi: l.hanzi })))];
    let prev = -1;
    return J.grammar(u).map((g) => {
      let pos = g.about ? order.findIndex((x) => x.hanzi.includes(g.about)) : -1;
      if (pos < 0) pos = u.scene.length - 1;
      pos = Math.min(Math.max(pos, prev + 1), order.length - 1); prev = pos;
      return { g, key: order[pos].key };
    });
  };
  const grammarFor = (u, i) => { const cs = gramAnchors(u).filter((x) => x.key === i); return cs.length ? `<div class="jy-grammar">${cs.map((x) => UI.grammarCard(x.g, { isNew: J.isNewIn(u) })).join('')}</div>` : ''; };
  const tipsFor = (u, i) => (u.tips || []).filter((t) => tipLine(u, t) === i).map((t) => {
    const k = tipKey(u, t), on = openTips.has(k);
    return `<div class="jy-tip"><button type="button" class="jy-tip-btn ${on ? 'on' : ''}" data-click="jy-tip" data-arg="${U.esc(k)}" aria-expanded="${on}"><span class="jy-tip-ico">💡</span><span class="jy-tip-title">${UI.zhInline(t.title)}</span><span class="jy-tip-chev" aria-hidden="true">${on ? '▴' : '▾'}</span></button>${on ? tipCard(u, t) : ''}</div>`;
  }).join('');

  /** one of the unit's short extra conversations (the same words in another everyday situation): ▶ plays it all */
  const speaker = (who) => `<span class="jy-who"><b class="hz">${U.esc(who)}</b> ${U.esc(D.sentencePinyin(who))} <em>· ${U.esc((J.speakers || {})[who] || '')}</em></span>`;
  function dialogueCard(u, d, di) {
    const lines = d.lines.map((l, k) => `<div class="jy-dline">${speaker(l.who)}${UI.sentence(l, { size: 'md', discover: false })}${tipsFor(u, `${di}:${k}`)}${grammarFor(u, `${di}:${k}`)}</div>`).join('');
    const n = (u.dialogues || []).length;
    return `<div class="box jy-dlg"><div class="jy-dlg-head"><div><div class="kicker">More conversations · ${di + 1} of ${n}</div><b>${U.esc(d.title)}</b></div><button type="button" class="btn btn-ghost btn-sm" data-click="jy-dlg-play" data-arg="${di}">▶ Play</button></div>${lines}</div>`;
  }

  function meetView(u) {
    const lines = u.scene.slice(0, meetI).map((l, i) => {
      const nw = introduces(u, i);
      const body = l.who === 'npc'
        ? `<div class="box">${UI.sentence(l, { size: 'lg', discover: false })}</div>`
        : `<div class="box sky"><span class="kicker">You say</span>${UI.sentence(l, { size: 'lg', discover: false })}</div>`;
      return `<div class="jy-line ${l.who}">${body}${nw.length ? `<div class="jy-new"><span class="kicker">New</span><div class="jy-words">${nw.map(wordCard).join('')}</div></div>` : ''}${tipsFor(u, i)}${grammarFor(u, i)}</div>`;
    }).join('');
    const done = meetI >= u.scene.length;
    // after the scene the unit's conversations follow one after another: the first one appears by itself,
    // a small Next under the newest one brings the next (and goes away); Continue comes after the last one
    const ds = u.dialogues || [], shownN = Math.min(dlgN, ds.length);
    const more = shownN < ds.length ? '<div class="jy-dlg-more"><button type="button" class="btn btn-ghost btn-sm" data-click="jy-dlg-next">Next →</button></div>' : '';
    const dlgs = done && ds.length ? `<div class="jy-dlgs">${ds.slice(0, shownN).map((d, k) => dialogueCard(u, d, k)).join('')}${more}</div>` : '';
    const next = !done ? '<button type="button" class="btn btn-primary grow" data-click="jy-more">Next →</button>' : more ? '' : nextStepBtn(u, 'meet');
    return `${lines}${dlgs}<div class="actions">${next}</div>`;
  }

  const intro = (u, s) => {
    const done = J.stepDone(u.id, s);
    const texts = {
      listen: ['🎧 Listen', `Hear ${Math.min(8, u.words.length)} words, a few phrases and a short conversation, and pick what they mean. Nothing here counts against you.`],
      say: ['🗣️ Say it', `Build each of the ${u.phrases.length} phrases from word tiles. Use 💡 if you get stuck — you are practising, not being tested.`],
      use: ['🔁 Use it', 'A short mix from this situation: read, fill the gap, build, and follow a short conversation. Translations are blurred — tap 👀 Peek if you need them.'],
      test: ['📝 Unit test', `${J.TEST_SIZE} questions: hearing, reading, building, a short conversation${u.core.length ? ' and your new characters' : ''}. Translations are blurred; a peek costs half a point. Pass at ${Math.round(J.PASS * 100)}%. You can retry as often as you like.`],
    }[s];
    const st = J.state(u.id);
    return `<div class="box"><div class="box-title">${texts[0]}</div><div class="box-sm">${U.esc(texts[1])}</div>${s === 'test' && st.best ? `<div class="sub" style="margin-top:6px">Your best so far: ${st.best}%</div>` : ''}</div>
      <div class="actions"><button type="button" class="btn btn-primary grow" data-click="jy-start" data-arg="${s}">${done && s !== 'test' ? 'Do it again ↺' : s === 'test' ? (st.tries ? 'Take the test again' : 'Start the test') : 'Start →'}</button></div>
      ${done && s !== 'test' ? `<div class="actions">${nextStepBtn(u, s)}</div>` : ''}`;
  }

  function writeView(u) {
    const cs = J.charStatus(u), info = (c) => WR.info(c) || {};
    if (!u.core.length && !u.extra.length) return `<div class="box"><div class="box-sm">No new characters in this unit — time to use what you have written.</div></div><div class="actions">${nextStepBtn(u, 'write')}</div>`;
    // every card can be tapped to write that one character — learned or not
    const card = (x, pick) => `<button type="button" class="jy-char ${x.done ? 'done' : ''} ${pick && extraSel.has(x.c) ? 'sel' : ''}" data-click="${pick ? 'jy-extra-toggle' : 'jy-write-one'}" data-arg="${U.esc(x.c)}" ${pick ? `aria-pressed="${extraSel.has(x.c)}"` : ''} title="${pick ? 'Tick to write it' : x.done ? 'Write it again' : 'Write it'}"><div class="jy-char-hz hz">${U.esc(x.c)}</div><div class="jy-char-meta"><b>${U.esc(info(x.c).pinyin || '')}</b> ${U.esc(WR.meaning(x.c))}${x.done ? ' ✓' : ''}</div></button>`;
    if (!cs.core.length) { /* only extras */ }
    return `<div class="box"><div class="box-title">✍️ Write ${cs.core.length ? 'these characters' : 'extra characters'}</div>
        <div class="box-sm">${cs.core.length ? 'The simplest characters of this unit. Master Wang shows you how, stroke by stroke; the test asks for these.' : 'Optional.'}</div>
        <div class="jy-chars">${cs.core.map(card).join('')}</div>
        <div class="actions" style="margin-top:8px">${cs.coreDone ? `<span class="grow sub" style="align-self:center">All written ✓</span><button type="button" class="btn btn-ghost" data-click="jy-write" data-arg="core-again">✍️ ${J.lessonIsFor(u.core) ? 'Continue the lesson' : 'Write them again'}</button>` : `<button type="button" class="btn btn-primary grow" data-click="jy-write" data-arg="core">✍️ ${J.lessonIsFor(cs.coreLeft) ? 'Continue the lesson' : `Write ${Math.min(4, cs.coreLeft.length)} character${cs.coreLeft.length === 1 ? '' : 's'}`}</button>`}</div></div>
      ${cs.extra.length ? `<div class="box jy-extras ${skippedN(u) ? 'has-left' : ''}"><div class="box-title">➕ Also in this unit <span class="sub">(optional — not in the test)</span></div>
        <div class="box-sm">${cs.extraLeft.length ? `${cs.extraLeft.length} not written yet — tap the ones you want to learn.` : 'All written ✓ — tap any to write it again.'}</div>
        <div class="jy-chars">${cs.extra.map((x) => card(x, true)).join('')}</div>
        ${extraSel.size ? `<div class="actions" style="margin-top:8px"><button type="button" class="btn btn-primary grow" data-click="jy-write" data-arg="picked">✍️ Write ${extraSel.size} selected</button></div>` : ''}</div>` : ''}
      <div class="actions">${cs.coreDone ? nextStepBtn(u, 'write') : `<button type="button" class="btn btn-ghost grow" data-click="jy-step" data-arg="use">Skip for now →</button>`}</div>`;
  }

  function unitView() {
    const u = unit();
    const body = step === 'meet' ? meetView(u) : step === 'write' ? writeView(u) : intro(u, step);
    return `<div class="jy stack">${header(u)}${stepper(u)}${body}</div>`;
  }

  // ───────────── running exercises ─────────────
  const cur = () => run && run.qs[run.i];
  /** the answer shown after a question: the sentence/word with its meaning — or, for a dialogue, just the answer (the dialogue is already on screen) */
  const revealHtml = (q, size) => q.reveal.hanzi ? UI.sentence({ hanzi: q.reveal.hanzi, english: q.reveal.english }, { size, plain: true, discover: false }) : `<b>${U.esc(q.reveal.english)}</b>`;
  const label = (h) => UI.wordLabel(h, true);
  /** a word with its meaning underneath: in the journey you must always be able to connect a Chinese word to its translation */
  /**
   * A translation that stays blurred until you peek: tapping one shows only that one; 👀 Peek shows them all.
   * Every veil in a question has its own id; st.open holds the ones shown.
   */
  const isOpen = (st, id) => st.done || st.all || st.open.has(id);
  const veil = (st, id, text, cls = '') => { const o = isOpen(st, id); return `<span class="jy-veil ${cls} ${o ? 'open' : ''}" ${o ? '' : `data-click="jy-peek" data-arg="${id}"`} title="Tap to peek">${U.esc(text)}</span>`; };
  const glossed = (st, id, h) => `${UI.wordLabel(h, true)}${veil(st, id, J.short(h), 'jy-gloss')}`;
  const hasVeil = (q) => ['gap', 'build', 'dialogue', 'hear-words'].includes(q.type);
  function qBody(q, st) {
    const fb = st.done ? `<div class="box ${st.ok ? 'green' : 'amber'} jy-fb"><b>${st.ok ? '✓ Right!' : (run.exam ? 'Not this time' : '✓ Got it')}</b>${st.ok && st.peeked ? `<span class="sub"> · 👀 peeked${run.exam ? ' — half a point' : ''}</span>` : ''}<div style="margin-top:4px">${revealHtml(q, 'md')}</div></div>` : (st.msg ? `<div class="pr-msg">${U.esc(st.msg)}</div>` : '');
    let prompt = '', area = '';
    // several right answers: toggle chips, then Check
    const chip = (html, i) => {
      const right = q.answer.includes(i), on = st.sel.has(i);
      const cls = st.done ? (right ? (on ? 'ok' : 'missed') : on ? 'bad' : '') : (st.wrong.includes(i) ? 'bad' : on ? 'on' : '');
      return `<button type="button" class="popt jy-chip ${cls}" data-click="jy-toggle" data-arg="${i}" aria-pressed="${on}" ${st.done || st.wrong.includes(i) ? 'disabled' : ''}>${html}</button>`;
    };
    const opt = (html, i, extraCls = '') => `<button type="button" class="popt ${extraCls} ${st.done && i === q.answer ? 'ok' : ''} ${st.wrong.includes(i) || (st.done && !st.ok && st.picked === i) ? 'bad' : ''}" data-click="jy-pick" data-arg="${i}" ${st.done || st.wrong.includes(i) ? 'disabled' : ''}>${html}</button>`;
    if (q.type === 'listen' || q.type === 'phrase-listen') {
      prompt = `<div class="pq">🎧 ${U.esc(q.prompt)}</div><div class="row" style="gap:8px;justify-content:center"><button type="button" class="btn btn-ghost" data-click="jy-play">🔁 Again</button><button type="button" class="btn btn-ghost" data-click="jy-play" data-arg="slow">🐢 Slowly</button></div>`;
      area = `<div class="popts">${q.options.map((o, i) => opt(U.esc(o), i)).join('')}</div>`;
    } else if (q.type === 'dialogue') {
      const d = q.dialogue;
      const lines = d.lines.map((l, k) => `<div class="jy-dline">${speaker(l.who)}<div class="hz jy-dl-hz">${U.esc(l.hanzi)}</div><div class="sub">${U.esc(D.sentencePinyin(l.hanzi))}</div>${veil(st, `l${k}`, l.english, 'jy-dl-en')}</div>`).join('');
      prompt = `<div class="pq">🎧 ${U.esc(d.title)}</div><div style="text-align:center"><button type="button" class="btn btn-ghost btn-sm" data-click="jy-play">▶ Play the conversation</button></div><div class="box jy-dlg">${lines}</div><div class="pq">${U.esc(q.prompt)}${q.multi ? ' <span class="sub">(tap all that fit)</span>' : ''}</div>`;
      area = q.multi ? `<div class="popts jy-chips">${q.options.map((o, i) => chip(glossed(st, `o${i}`, o), i)).join('')}</div>` : `<div class="popts">${q.options.map((o, i) => opt(U.esc(o), i)).join('')}</div>`;
    } else if (q.type === 'hear-words') {
      prompt = `<div class="pq">🎧 ${U.esc(q.prompt)}</div><div class="row" style="gap:8px;justify-content:center"><button type="button" class="btn btn-ghost" data-click="jy-play">🔁 Again</button><button type="button" class="btn btn-ghost" data-click="jy-play" data-arg="slow">🐢 Slowly</button></div>`;
      area = `<div class="popts jy-chips">${q.options.map((o, i) => chip(glossed(st, `o${i}`, o), i)).join('')}</div>`;
    } else if (q.type === 'read') {
      // hanzi and pinyin only — no hold-for-meaning here, that would give the answer away
      prompt = `<div class="pq">${U.esc(q.prompt)}</div><div class="jy-read"><div class="hz">${U.esc(q.hanzi)}</div><div class="sub">${U.esc(D.sentencePinyin(q.hanzi))}</div><button type="button" class="say-btn" data-say="${U.esc(q.hanzi)}" aria-label="Hear it">🔊</button></div>`;
      area = `<div class="popts">${q.options.map((o, i) => opt(U.esc(o), i)).join('')}</div>`;
    } else if (q.type === 'char-read') {
      const toks = q.tokens.map((t) => `<span class="cr-w${t.bare ? ' cr-bare' : ''}"><span class="cr-py">${U.esc(t.py || '')}</span><span class="hz">${U.esc(t.zh)}</span></span>`).join('');
      prompt = `<div class="pq">${U.esc(q.prompt)}</div><div class="jy-cr">${toks}</div><div class="sub" style="text-align:center">Characters you have written come without pinyin.</div>`;
      area = `<div class="popts">${q.options.map((o, i) => opt(U.esc(o), i)).join('')}</div>`;
    } else if (q.type === 'pick-zh') {
      prompt = `<div class="pq">${U.esc(q.prompt)}</div><div class="jy-read"><div class="jy-pick-en">“${U.esc(q.english)}”</div></div>`;
      area = `<div class="popts">${q.options.map((o, i) => opt(`<span class="hz">${U.esc(o)}</span><span class="sub">${U.esc(D.sentencePinyin(o))}</span>`, i)).join('')}</div>`;
    } else if (q.type === 'gap') {
      const gap = q.tokens.map((t) => (t === null ? '<span class="jy-blank">＿＿</span>' : U.esc(t))).join('');
      const py = D.segment(q.phrase.hanzi).map((t) => (t.kind === 'text' ? t.text.trim() : t.hanzi === q.blank ? '＿＿' : D.tokenPinyin(t))).filter(Boolean).join(' ');
      prompt = `<div class="pq">${U.esc(q.prompt)}</div><div class="pgap hz">${gap}</div><div class="sub" style="text-align:center">${U.esc(py)}</div><div class="sub" style="text-align:center">${veil(st, 'en', q.phrase.english, 'jy-gap-en')}</div>`;
      area = `<div class="popts">${q.options.map((o, i) => opt(glossed(st, `o${i}`, o), i)).join('')}</div>`;
    } else if (q.type === 'char') {
      prompt = `<div class="pq">${U.esc(q.prompt)}</div>`;
      area = `<div class="popts jy-charopts">${q.options.map((o, i) => opt(`<span class="hz jy-bigchar">${U.esc(o)}</span>`, i)).join('')}</div>`;
    } else if (q.type === 'build') {
      const used = new Set(st.tray);
      const tray = st.tray.length ? st.tray.map((ti, k) => `<button type="button" class="tile-btn picked" data-click="jy-untile" data-arg="${k}">${label(q.tiles[ti])}</button>`).join('') : '<span class="tray-empty">Tap the tiles in order…</span>';
      const bank = q.tiles.map((t, i) => `<button type="button" class="tile-btn jy-tile ${used.has(i) ? 'used' : ''}" data-click="jy-tile" data-arg="${i}" ${st.done ? 'disabled' : ''}>${glossed(st, `t${i}`, t)}</button>`).join('');
      const hint = st.hint ? `<div class="box sky box-sm">💡 ${st.hint >= 2 ? `Pinyin: <b>${U.esc(D.sentencePinyin(q.phrase.hanzi))}</b>` : `It starts with <b class="hz">${U.esc(q.target[0])}</b>`}</div>` : '';
      prompt = `<div class="pq">Say it in Chinese: <b>“${U.esc(q.phrase.english)}”</b></div><div style="text-align:center"><button type="button" class="btn btn-ghost btn-sm" data-click="jy-play">🔊 Hear it</button></div>`;
      area = `<div class="tray">${tray}</div><div class="bank">${bank}</div>${hint}`;
    }
    const check = (q.type === 'build' || q.multi) && !st.done;
    const hintBtn = (q.type === 'build' && !st.done && !run.exam ? `<button type="button" class="btn btn-hint ${st.hint >= 2 ? 'invisible' : ''}" data-click="jy-hint">${st.hint ? '💡 More' : '💡 Hint'}</button>` : '')
      + (hasVeil(q) && !st.done && !st.all ? `<button type="button" class="btn btn-ghost jy-peek-btn" data-click="jy-peek" title="Show the translations${run.exam ? ' (a right answer then counts half)' : ''}">👀 Peek</button>` : '');
    return `<div class="pr-body">${prompt}${area}</div>${fb}
      <div class="actions">${hintBtn}${st.done ? `<button type="button" class="btn btn-primary grow" data-click="jy-next">${run.i === run.qs.length - 1 ? (run.exam ? 'See my result →' : 'Finish →') : 'Next →'}</button>` : check ? '<button type="button" class="btn btn-primary grow" data-click="jy-check">Check</button>' : '<span class="grow"></span>'}</div>`;
  }
  function runView() {
    const u = run.review ? { title: 'Level review' } : unit(), q = cur();
    // a counter, and ten sections that fill in proportion to the questions answered (works for 8 questions or 80)
    const total = run.qs.length, answered = run.i + (run.st.done ? 1 : 0);
    const bar = Array.from({ length: 10 }, (_, k) => `<span class="jy-seg"><i style="width:${Math.round(Math.max(0, Math.min(1, (answered / total) * 10 - k)) * 100)}%"></i></span>`).join('');
    return `<div class="jy stack"><div class="pr-head jy-run-head"><b>${run.review ? '🏁 Review' : run.exam ? '📝 Test' : `${STEP_LABEL[run.step][0]} ${STEP_LABEL[run.step][1]}`} · ${U.esc(u.title)}</b><span class="jy-count">${run.i + 1}/${total}</span><div class="jy-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${answered}">${bar}</div><button type="button" class="w-x" data-click="jy-quit" aria-label="Leave">✕</button></div>${qBody(q, run.st)}</div>`;
  }
  // peeked: any translation shown (scores like a hint) · all: 👀 Peek pressed · open: the veils tapped one by one · sel: chips picked
  const newState = () => ({ done: false, ok: false, picked: -1, wrong: [], tray: [], hint: 0, mistakes: 0, msg: '', peeked: false, all: false, open: new Set(), sel: new Set() });
  function begin(s, exam, skipped) {
    const u = unit();
    const qs = J.questions(u, s);
    if (!qs.length) { MSC.log.say('Nothing to practise here yet.'); return; }
    run = { step: s, qs, i: 0, st: newState(), exam: !!exam, skipped: !!skipped, correct: 0, missed: [] };
    view = 'run'; render();
    autoplay();
  }
  function beginReview() {
    const qs = J.reviewQuestions([...reviewSel]);
    if (!qs.length) { MSC.log.say('Tick at least one unit first.'); return; }
    run = { step: 'use', qs, i: 0, st: newState(), exam: false, review: true, skipped: false, correct: 0, missed: [] };
    view = 'run'; render(); autoplay();
  }
  function autoplay() { const q = cur(); if (q && q.say) setTimeout(() => { if (cur() === q && !run.st.done) say(q.say); }, 300); }

  function answer(ok) {
    const q = cur(), st = run.st;
    st.done = true; st.ok = ok;
    // right first time = 1 point; with a peek: half a point in the test, and not "first time" in practice
    const clean = ok && st.mistakes === 0 && st.hint === 0;
    const pts = clean ? (st.peeked ? (run.exam ? 0.5 : 0) : 1) : 0;
    run.correct += pts;
    if (pts < 1) run.missed.push(q);
    J.record(q, { mistakes: ok ? st.mistakes : st.mistakes + 1, hint: ok ? Math.max(st.hint, st.peeked ? 1 : 0) : 3 });
    if (q.reveal && q.reveal.hanzi && q.type !== 'dialogue' && (ok || run.exam)) say(q.reveal.hanzi);   // a dialogue is not read out again after the answer
    render();
  }
  function wrong(msg) { run.st.mistakes++; run.st.msg = msg; if (run.st.mistakes >= 2 && cur().type === 'build') run.st.hint = Math.max(run.st.hint, 1); render(); }

  function finishRun() {
    if (run.review) { last = { review: true, total: run.qs.length, correct: run.correct, missed: run.missed }; run = null; view = 'result'; render(); top(); return; }
    const u = unit();
    if (run.exam) {
      const res = J.finishTest(u, run.correct, run.qs.length, { skipped: run.skipped });
      last = { exam: true, res, missed: run.missed, total: run.qs.length, correct: run.correct, skipped: run.skipped };
    } else {
      J.markStep(u.id, run.step);
      if (run.step === 'say') J.introduce({ ...u, words: [] });          // the phrases go into the phrase book
      last = { exam: false, step: run.step, total: run.qs.length, correct: run.correct };
    }
    run = null; view = 'result'; render(); top();
  }

  const fmt = (n) => (Number.isInteger(n) ? String(n) : n.toFixed(1));
  function resultView() {
    const r = last;
    if (r.review) {
      const pct = r.total ? Math.round((r.correct / r.total) * 100) : 0;
      return `<div class="jy stack"><div class="box green"><div class="box-title">🏁 Review done</div><div class="jy-score">${pct}%</div><div class="box-sm">${fmt(r.correct)} of ${r.total} right first time. Your word scores are updated.</div></div>
        ${r.missed.length ? `<div class="box"><div class="box-title">Worth another look</div>${r.missed.map((q) => `<div class="jy-miss">${revealHtml(q, 'sm')}</div>`).join('')}</div>` : ''}
        <div class="actions"><button type="button" class="btn btn-ghost" data-click="jy-review">Change units</button><button type="button" class="btn btn-ghost" data-click="jy-path">☰ Path</button><button type="button" class="btn btn-primary grow" data-click="jy-review-start">↺ Practise again</button></div></div>`;
    }
    const u = unit();
    if (r.exam) {
      const nextUnit = J.units().filter((x) => J.ready(x)).find((x, i, a) => a[i - 1] && a[i - 1].id === u.id);
      const miss = r.missed.map((q) => `<div class="jy-miss">${revealHtml(q, 'sm')}</div>`).join('');
      return `<div class="jy stack">${header(u)}
        <div class="box ${r.res.passed ? 'green' : 'amber'}"><div class="box-title">${r.res.passed ? (r.skipped ? '✓ You tested out of this unit!' : '🎉 Unit passed!') : 'Not quite yet'}</div>
          <div class="jy-score">${r.res.pct}%</div><div class="box-sm">${fmt(r.correct)} of ${r.total} right first time · pass mark ${Math.round(J.PASS * 100)}%${r.res.first ? ' · +XP' : ''}</div></div>
        ${r.missed.length ? `<div class="box"><div class="box-title">Worth another look</div>${miss}</div>` : ''}
        <div class="actions">${r.res.passed
          ? (nextUnit ? `<button type="button" class="btn btn-primary grow" data-click="jy-open" data-arg="${nextUnit.id}">Next unit: ${U.esc(nextUnit.title)} →</button>` : '<button type="button" class="btn btn-primary grow" data-click="jy-path">Back to the path →</button>')
          : `<button type="button" class="btn btn-ghost grow" data-click="jy-step" data-arg="meet">Review the unit</button><button type="button" class="btn btn-primary grow" data-click="jy-start" data-arg="test">Try the test again</button>`}</div>
        ${r.res.passed ? '<div class="actions"><button type="button" class="btn btn-ghost grow" data-click="jy-path">☰ Path</button></div>' : ''}</div>`;
    }
    const nx = J.STEPS[J.STEPS.indexOf(r.step) + 1];
    return `<div class="jy stack">${header(u)}
      <div class="box green"><div class="box-title">✓ ${STEP_LABEL[r.step][1]} complete</div><div class="box-sm">${fmt(r.correct)} of ${r.total} right first time. ${r.step === 'say' ? 'The phrases are in your phrase book now.' : 'Your word scores are updated.'}</div></div>
      <div class="actions"><button type="button" class="btn btn-ghost" data-click="jy-start" data-arg="${r.step}">↺ Again</button>${nx ? `<button type="button" class="btn btn-primary grow" data-click="jy-step" data-arg="${nx}">Continue to ${STEP_LABEL[nx][1]} →</button>` : ''}</div></div>`;
  }

  // ───────────── render + actions ─────────────
  function render() {
    if (!root()) return;
    root().innerHTML = view === 'path' ? pathView() : view === 'review' ? reviewSetupView() : view === 'unit' ? unitView() : view === 'run' ? runView() : resultView();
  }
  JU.render = render;
  JU.show = () => { render(); window.scrollTo({ top: 0 }); };
  JU.current = () => cur();
  /** show one question on its own (used by the tests) */
  JU.preview = (id, q) => { uid = id; run = { step: 'use', qs: [q], i: 0, st: newState(), exam: false, skipped: false, correct: 0, missed: [] }; view = 'run'; render(); };
  JU.state = () => ({ view, uid, step, running: !!run, exam: !!(run && run.exam), correct: run ? run.correct : 0 });

  const A = MSC.actions;
  A['jy-open'] = (id) => {
    const u = J.unit(id); if (!J.ready(u)) return;
    uid = id; step = J.passed(id) ? 'meet' : J.nextStep(u); view = 'unit'; run = null; dlgN = 1; extraSel = new Set();
    meetI = J.stepDone(id, 'meet') ? u.scene.length : 1;
    render(); top();
    if (step === 'meet' && !J.stepDone(id, 'meet')) introduceLine();
  };
  A['jy-path'] = () => { view = 'path'; run = null; render(); top(); };
  A['jy-review'] = (level) => {
    if (level != null && level !== '') { reviewLevel = Number(level) || 1; reviewSel = new Set(J.units(reviewLevel).filter((u) => J.ready(u) && J.passed(u.id)).map((u) => u.id)); }
    if (!reviewSel) reviewSel = new Set();
    view = 'review'; run = null; render(); top();
  };
  A['jy-review-toggle'] = (id) => { if (!reviewSel) return; if (reviewSel.has(id)) reviewSel.delete(id); else reviewSel.add(id); render(); };
  A['jy-review-all'] = () => { const ready = J.units(reviewLevel).filter((u) => J.ready(u)); reviewSel = reviewSel.size === ready.length ? new Set() : new Set(ready.map((u) => u.id)); render(); };
  A['jy-review-start'] = () => { if (reviewSel) beginReview(); };
  A['jy-step'] = (s) => { if (!uid) return; step = s; view = 'unit'; run = null; if (s === 'meet') { meetI = J.stepDone(uid, 'meet') ? unit().scene.length : Math.max(1, meetI); dlgN = 1; } render(); top(); };
  A['jy-start'] = (s) => { if (!uid) return; step = s; begin(s, s === 'test', false); };
  A['jy-testout'] = (id) => { uid = id; step = 'test'; begin('test', true, true); };
  A['jy-quit'] = () => { const rv = run && run.review; run = null; view = rv ? 'review' : 'unit'; render(); };
  A['jy-tip'] = (k) => { if (openTips.has(k)) openTips.delete(k); else openTips.add(k); render(); };
  JU.tips = (id) => ((J.unit(id) || {}).tips || []);
  A['jy-more'] = () => { const u = unit(); if (meetI < u.scene.length) meetI++; introduceLine(); render(); revealEnd(); };
  function introduceLine() {
    const u = unit(); if (!u) return;
    const l = u.scene[meetI - 1];
    introduces(u, meetI - 1).forEach((w) => { MSC.vocab.discover(w); MSC.mastery.seen(w); });
    if (l && l.who === 'npc') say(l.hanzi);
    if (meetI >= u.scene.length) J.markStep(u.id, 'meet');
  }
  function revealEnd() { requestAnimationFrame(() => { const a = [...root().querySelectorAll('.jy > .actions')].pop(); if (a && MSC.panel && MSC.panel.revealBottom) MSC.panel.revealBottom(a); }); }
  A['jy-extra-toggle'] = (c) => { if (extraSel.has(c)) extraSel.delete(c); else extraSel.add(c); render(); };
  A['jy-write'] = (which) => {
    const u = unit(), cs = J.charStatus(u);
    const chars = { core: cs.coreLeft, 'core-again': u.core, picked: u.extra.filter((c) => extraSel.has(c)) }[which] || cs.coreLeft;
    const sess = J.startWriting(chars);
    if (which === 'picked') extraSel = new Set();
    if (sess) MSC.writer.begin(sess);
  };
  /** write one character of the unit (again) */
  A['jy-write-one'] = (c) => { const u = unit(); if (!u || ![...u.core, ...u.extra].includes(c)) return; const sess = WR.lessonChars().includes(c) ? WR.continueSession() : J.startWriting([c]); if (sess) MSC.writer.begin(sess); };   // a lesson with it is under way: carry on with that
  A['jy-play'] = (slow) => { const q = cur(); if (!q) return; const t = q.say || (q.phrase && q.phrase.hanzi) || q.hanzi; const r = S.rate; if (slow === 'slow') S.rate = 0.55; say(t); S.rate = r; };
  A['jy-pick'] = (i) => {
    const q = cur(); if (!q || run.st.done) return; i = Number(i);
    run.st.picked = i;
    if (i === q.answer) return answer(true);
    if (run.exam) return answer(false);
    run.st.wrong.push(i); wrong('Not that one — try again.');
  };
  A['jy-tile'] = (i) => { const q = cur(); if (!q || run.st.done) return; i = Number(i); if (!run.st.tray.includes(i)) run.st.tray.push(i); render(); };
  A['jy-untile'] = (k) => { const q = cur(); if (!q || run.st.done) return; run.st.tray.splice(Number(k), 1); render(); };
  /** with an id: show that one translation; without: show them all */
  A['jy-peek'] = (id) => { const q = cur(), st = run && run.st; if (!q || st.done) return; st.peeked = true; if (id) st.open.add(id); else st.all = true; render(); };
  A['jy-toggle'] = (i) => { const q = cur(), st = run && run.st; if (!q || !q.multi || st.done) return; i = Number(i); if (st.wrong.includes(i)) return; if (st.sel.has(i)) st.sel.delete(i); else st.sel.add(i); st.msg = ''; render(); };
  A['jy-dlg-next'] = () => {
    const u = unit(); if (!u) return;
    dlgN = Math.min(dlgN + 1, (u.dialogues || []).length); render();
    requestAnimationFrame(() => { const c = [...root().querySelectorAll('.jy-dlg')].pop(); if (!c) return; const h = document.querySelector('.app-header'); window.scrollTo({ top: Math.max(0, c.getBoundingClientRect().top + window.scrollY - (h ? h.offsetHeight : 0) - 8), behavior: 'smooth' }); });
  };
  A['jy-dlg-play'] = (di) => { const u = unit(), d = u && (u.dialogues || [])[Number(di)]; if (d) say(d.lines.map((l) => l.hanzi).join(' ')); };
  A['jy-hint'] = () => { const q = cur(); if (!q || run.st.done || run.exam) return; run.st.hint = Math.min(2, run.st.hint + 1); render(); };
  A['jy-check'] = () => {
    const q = cur(); if (!q || run.st.done) return;
    if (q.multi) {
      const st = run.st;
      if (!st.sel.size) { st.msg = 'Tap the ones that fit first.'; return render(); }
      const bad = [...st.sel].filter((i) => !q.answer.includes(i)), missing = q.answer.filter((i) => !st.sel.has(i));
      if (!bad.length && !missing.length) return answer(true);
      if (run.exam) return answer(false);
      bad.forEach((i) => { st.sel.delete(i); st.wrong.push(i); });     // practice: wrong picks are struck out, try again
      return wrong(bad.length ? `Not quite — ${bad.length === 1 ? 'one of those is' : 'some of those are'} wrong.` : `Almost — ${missing.length === 1 ? 'one more fits' : `${missing.length} more fit`}.`);
    }
    const built = run.st.tray.map((i) => q.tiles[i]).join('');
    if (!built) { run.st.msg = 'Tap some tiles first.'; return render(); }
    if (built === q.target.join('')) return answer(true);
    run.st.tray = [];
    if (run.exam) return answer(false);
    wrong('Not quite — try again.');
  };
  A['jy-next'] = () => {
    if (!run || !run.st.done) return;
    if (run.i >= run.qs.length - 1) return finishRun();
    run.i++; run.st = newState(); render(); autoplay();
  };

  // coming back from Master Wang: the Write step may be complete now
  const refreshWrite = () => { if (!shown() || view !== 'unit' || step !== 'write') return; J.checkWrite(unit()); render(); };
  MSC.on('writer-closed', refreshWrite);
  MSC.on('writing-changed', refreshWrite);
  MSC.on('journey-changed', () => { if (shown() && view === 'path') render(); });
})(window.MSC = window.MSC || {});
