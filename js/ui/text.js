/*
 * Text rendering: interactive word tokens, sentences with a 🔊 button + veiled translation,
 * and labels for tiles / options that follow the Pinyin · Hybrid · Hanzi display mode.
 */
(function (MSC) {
  const U = MSC.util, D = MSC.dict, S = MSC.state;
  const UI = (MSC.ui = MSC.ui || {});

  function tokenHtml(tok) {
    const tier = S.displayMode;
    if (tok.kind === 'text') return U.esc(tok.text);
    if (tok.kind === 'unknown') return `<span class="zt">${U.esc(tok.hanzi)}</span>`;
    const hanzi = tok.hanzi;
    const py = D.tokenPinyin(tok);
    const parts = tok.kind === 'word' ? [hanzi] : tok.parts;
    let isNew = false;
    parts.forEach((p) => { MSC.vocab.discover(p); if (S.fresh.has(p)) isNew = true; });
    const tipZh = `${hanzi} (${py})${isNew ? '  ✨ new' : ''}`;
    return `<span class="zt ${isNew ? 'zt-new' : ''} ${tier === 1 ? 'py' : ''}" data-zh-interactive="1" data-speak="${U.esc(hanzi)}" data-tip-zh="${U.esc(tipZh)}" data-tip-en="${U.esc(D.tokenEnglish(tok))}">${U.esc(tier === 1 ? py : hanzi)}</span>`;
  }

  /** Chinese in a board sign: tap to hear it, hold for the meaning — without adding anything to the notebook (nothing is "learned" by a sign you haven't looked at). */
  UI.signHtml = (text) => D.segment(text).map((tok) => {
    if (tok.kind === 'text') return U.esc(tok.text);
    if (tok.kind === 'unknown') return U.esc(tok.hanzi);
    return `<span class="zt sign-zt" data-zh-interactive="1" data-speak="${U.esc(tok.hanzi)}" data-tip-zh="${U.esc(`${tok.hanzi} (${D.tokenPinyin(tok)})`)}" data-tip-en="${U.esc(D.tokenEnglish(tok))}">${U.esc(tok.hanzi)}</span>`;
  }).join('');

  /** English prose with Chinese in it, for learners who can't read hanzi yet: every Chinese run is shown as plain hanzi (tap to hear, press and hold — or hover — for its pinyin and meaning; nothing is spelled out, word-by-word glosses mislead for longer phrases). Discovers nothing. */
  UI.zhInline = (text, isNew) => {
    const toks = D.segment(text); let out = '', run = [], ti = 0;
    const flush = () => {
      if (!run.length) return;
      const hz = run.map((t) => t.hanzi).join('');
      const py = run.map((t) => D.tokenPinyin(t)).join(' ');
      const en = run.map((t) => D.tokenEnglish(t)).filter(Boolean).join(' · ');
      // isNew(word): words met for the first time — their pinyin and meaning are written out right after them (no tapping needed)
      const fresh = isNew ? run.filter((t) => isNew(t.hanzi)) : [];
      const note = fresh.length ? `<span class="zi-note"><span class="zi-py">${U.esc(py)}</span> <span class="zi-en">${U.esc(fresh.map((t) => D.tokenEnglish(t).split(/ \/ |[;(]/)[0].trim()).filter(Boolean).join(' · '))}</span></span>` : '';
      out += `<span class="zi zt sign-zt" data-zh-interactive="1" data-speak="${U.esc(hz)}" data-tip-zh="${U.esc(`${hz} (${py})`)}" data-tip-en="${U.esc(en)}"><b class="hz">${U.esc(hz)}</b></span>${note}`;
      run = [];
    };
    toks.forEach((t) => { ti++; if (t.kind === 'text') { flush(); out += U.esc(t.text); } else if (t.kind === 'unknown') { flush(); out += U.esc(t.hanzi); } else run.push(t); });
    flush();
    return out;
  };

  /** A grammar point { title, text, examples } in its orange frame (journey Meet step and the notebook's Grammar tab). Discovers nothing; opts.plain shows the translations unblurred. */
  UI.grammarCard = (g, opts = {}) => `<div class="box gram-card"><div class="kicker gram-kicker">📐 Grammar</div><b class="gram-title">${UI.zhInline(g.title)}</b><div class="box-sm">${UI.zhInline(g.text, opts.isNew)}</div>${(g.examples || []).map((x) => UI.sentence(x, { size: 'md', discover: false, plain: !!opts.plain })).join('')}</div>`;

  /** Mixed English/Chinese text (hints). Chinese runs become tappable tokens. */
  UI.richText = (text) => D.segment(text).map(tokenHtml).join('');

  /**
   * A line of dialogue.
   * opts: size 'lg'|'md'|'sm' · translation (default true) · speaker (default true)
   * Translation is always present but blurred, so revealing it never changes the layout.
   */
  /** Word-by-word English for text we have no real translation of (e.g. what the speech recogniser heard). */
  UI.gloss = (hanzi) => D.segment(hanzi).filter((t) => t.kind !== 'text').map((t) => D.tokenEnglish(t)).filter(Boolean).join(' · ');

  UI.sentence = (line, opts = {}) => {
    if (opts.discover !== false && MSC.phrases) MSC.phrases.scan(line.hanzi);     // meeting a phrase in a line adds it to the phrase book
    const size = opts.size || 'md';
    const tier = S.displayMode;
    const main = D.segment(line.hanzi).map(tokenHtml).join('');
    const pyLine = tier === 2 ? `<div class="sentence-py">${U.esc(D.sentencePinyin(line.hanzi))}</div>` : '';
    const key = U.esc(line.english || '');
    const en = opts.translation === false || !line.english ? '' :
      `<div class="sentence-en ${opts.plain || S.revealed.has(line.english) ? '' : 'veiled'}" data-reveal="${key}" title="Tap to show the translation">${U.esc(line.english)}</div>`;
    const spk = opts.speaker === false ? '' :
      `<button type="button" class="say-btn" data-say="${U.esc(line.hanzi)}" aria-label="Play the whole sentence" title="Play the whole sentence">🔊</button>`;
    // a phrase met here that you haven't learned yet stands out, with a way to learn it now
    const fresh = opts.discover !== false && MSC.phrases ? MSC.phrases.find(line.hanzi).filter((p) => MSC.phrases.queued(p.id)) : [];
    const newPh = fresh.length ? `<div class="new-phrases">${fresh.map((p) => `<button type="button" class="new-phrase" data-click="teach-open" data-arg="${p.id}">✨ New phrase · <span class="hz">${U.esc(p.hanzi)}</span> — learn it</button>`).join('')}</div>` : '';
    return `<div class="sentence ${size}"><div class="sentence-body"><div class="sentence-main hz">${main}</div>${pyLine}${en}${newPh}</div>${spk}</div>`;
  };

  // once a phrase is learned its "✨ New phrase — learn it" button turns into a note that it is in the phrase book (no redraw needed)
  MSC.on('phrase', (id) => {
    if (!MSC.phrases || !MSC.phrases.has(id)) return;                 // (also fired when a phrase is only queued)
    const p = MSC.phrases.get(id);
    document.querySelectorAll('.new-phrase').forEach((b) => {
      if (b.dataset.arg !== id) return;
      const note = document.createElement('button');
      note.type = 'button'; note.className = 'new-phrase learned';
      note.setAttribute('data-click', 'open-phrase'); note.setAttribute('data-arg', id);
      note.innerHTML = `✅ Learned · <span class="hz">${U.esc(p.hanzi)}</span> — added to your phrase book`;
      b.replaceWith(note);
    });
  });

  /** What the speech recogniser heard, shown like an NPC line: tappable words, pinyin under it (per the display mode), plain English. */
  UI.heardBox = (heard) => !heard
    ? '<div id="live" class="mic-box">Say your answer in Mandarin.</div>'
    : `<div id="live" class="box heard"><span class="kicker">You said</span>${UI.sentence({ hanzi: heard, english: UI.gloss(heard) }, { size: 'lg', plain: true })}</div>`;

  /** Single-word label (tiles) following the display mode. */
  UI.wordLabel = (hanzi, compact) => {
    const e = D.get(hanzi);
    const py = e ? e.pinyin : D.segment(hanzi).map(D.tokenPinyin).join('');       // numbers like 二十 are not dictionary words
    const tier = S.displayMode;
    if (tier === 1) return `<span class="wl wl-only-py">${U.esc(py)}</span>`;
    if (tier === 3) return `<span class="wl ${compact ? 'compact' : ''}"><span class="wl-hz hz">${U.esc(hanzi)}</span></span>`;
    return `<span class="wl ${compact ? 'compact' : ''}"><span class="wl-hz hz">${U.esc(hanzi)}</span><span class="wl-py">${U.esc(py)}</span></span>`;
  };

  /** Multi-word label (answer options, menu lines). */
  UI.phraseLabel = (hanzi) => {
    const py = D.sentencePinyin(hanzi);
    const tier = S.displayMode;
    if (tier === 1) return `<span class="wl wl-only-py" style="align-items:flex-start">${U.esc(py)}</span>`;
    if (tier === 3) return `<span class="wl" style="align-items:flex-start"><span class="wl-hz hz">${U.esc(hanzi)}</span></span>`;
    return `<span class="wl" style="align-items:flex-start"><span class="wl-hz hz">${U.esc(hanzi)}</span><span class="wl-py">${U.esc(py)}</span></span>`;
  };

  /** Attributes that make an element tappable (speak) and holdable (tooltip). */
  UI.interactAttrs = (hanzi, tipZh, tipEn, action, arg) => {
    const words = D.wordsIn(hanzi);
    words.forEach((w) => MSC.vocab.discover(w));
    return `data-zh-interactive="1" data-speak="${U.esc(hanzi)}" data-tip-zh="${U.esc(tipZh || '')}" data-tip-en="${U.esc(tipEn || '')}"${action ? ` data-action="${action}" data-arg="${U.esc(arg)}"` : ''}`;
  };
})(window.MSC = window.MSC || {});
