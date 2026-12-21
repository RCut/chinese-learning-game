/* Start-up, header controls and keyboard input. */
(function (MSC) {
  const S = MSC.state;

  function updateStats(info) {
    document.getElementById('money-val').textContent = `¥${S.money}`;
    document.getElementById('xp-val').textContent = `${S.xp} XP`;
    document.getElementById('vocab-count').textContent = S.vocab.length;
    if (S.nbTab === 'words') document.getElementById('nb-total').textContent = S.vocab.length;   // the other tabs count their own
    if (info && info.moneyChanged) {
      const chip = document.getElementById('money-chip');
      chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump');
    }
  }
  MSC.on('stats', updateStats);

  function setTier(n) {
    S.displayMode = Number(n);
    document.querySelectorAll('#tier-seg button').forEach((b) => b.classList.toggle('on', Number(b.dataset.arg) === S.displayMode));
    MSC.progress.save();
    MSC.stage.refresh();
    MSC.panel.render(false);
    MSC.notebook.render();
  }

  /** 'stage' | 'notebook' | 'settings' — "stage" is the map in the open world, or the path of units in the learning journey */
  function showTab(tab) {
    if (tab !== 'settings') S.lastTab = tab;
    const journey = S.mode === 'journey';
    document.getElementById('view-stage').classList.toggle('hidden', !(tab === 'stage' && !journey));
    document.getElementById('view-journey').classList.toggle('hidden', !(tab === 'stage' && journey));
    document.getElementById('view-notebook').classList.toggle('hidden', tab !== 'notebook');
    document.getElementById('view-settings').classList.toggle('hidden', tab !== 'settings');
    document.getElementById('tab-stage').classList.toggle('on', tab === 'stage');
    document.getElementById('tab-notebook').classList.toggle('on', tab === 'notebook');
    document.getElementById('tab-settings').classList.toggle('on', tab === 'settings');
    if (tab === 'notebook') MSC.notebook.render();
    if (tab === 'stage' && journey) MSC.journeyUI.render();
    if (tab === 'settings') window.scrollTo({ top: 0 });
  }
  function applyMode() {
    document.getElementById('tab-stage').textContent = S.mode === 'journey' ? '🧭 Journey' : '🗺️ Stage';
    document.querySelectorAll('#mode-seg button').forEach((b) => b.classList.toggle('on', b.dataset.arg === S.mode));
  }
  MSC.actions.mode = (m) => { S.mode = m === 'journey' ? 'journey' : 'world'; MSC.progress.save(); applyMode(); showTab('stage'); window.scrollTo({ top: 0 }); };

  MSC.actions.tab = showTab;
  MSC.actions.tier = setTier;
  MSC.actions.settings = () => showTab(S.lastTab && !document.getElementById('view-settings').classList.contains('hidden') ? S.lastTab : 'settings');
  // Reset progress: ask first, then wipe and reload
  MSC.actions['reset-ask'] = () => document.getElementById('reset-dialog').classList.add('show');
  MSC.actions['reset-cancel'] = () => document.getElementById('reset-dialog').classList.remove('show');
  MSC.actions['reset-go'] = () => { document.getElementById('reset-dialog').classList.remove('show'); MSC.progress.reset(); };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') document.getElementById('reset-dialog').classList.remove('show'); });
  // Install as an app (home-screen shortcut): Chrome/Android offers a real prompt; elsewhere we explain the browser's own way
  let installEvt = null;
  const standalone = () => window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  const installUI = () => {
    const sec = document.getElementById('install-sec'), note = document.getElementById('install-note'), btn = document.getElementById('install-btn');
    if (!sec) return;
    sec.classList.toggle('hidden', standalone());
    btn.textContent = installEvt ? '📲 Add to home screen' : '📲 How to add it';
  };
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; installUI(); });
  window.addEventListener('appinstalled', () => { installEvt = null; MSC.log.say('Installed! Look for 街角 on your home screen.'); installUI(); });
  /** the steps (or the reason it can't install here) in a box under the button, so it is always visible */
  const installHelp = (html) => {
    const box = document.getElementById('install-help');
    box.innerHTML = html; box.classList.remove('hidden');
    MSC.log.say(box.textContent.slice(0, 120));
    box.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  MSC.actions.install = (arg, btn) => {
    if (btn) btn.blur();
    if (installEvt) {                                              // Chrome / Edge / Samsung Internet: the real prompt (must be called from the tap itself)
      const e = installEvt; installEvt = null;
      try {
        e.prompt();
        Promise.resolve(e.userChoice).then((c) => { if (c && c.outcome === 'dismissed') installHelp('You closed the install prompt. You can still add it from the browser menu (⋮) → “Install app” / “Add to Home screen”.'); }).catch(() => {}).then(installUI);
      } catch (x) { installHelp('The browser would not open its install prompt. Use its menu (⋮) → “Install app” / “Add to Home screen”.'); installUI(); }
      return;
    }
    const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (location.protocol === 'file:' || !window.isSecureContext) {
      installHelp('Installing needs the game to be opened from a secure web address (https://…). From a plain http:// address or a file the browser can’t make a real app — you can still add a shortcut with the browser menu (⋮) → “Add to Home screen”.');
    } else if (ios) installHelp('On iPhone / iPad: tap the Share button in Safari, then “Add to Home Screen”.');
    else installHelp('Open your browser’s menu (⋮ or ⋯) and choose “Install app” or “Add to Home screen”. If you don’t see it, the game may already be installed, or the browser needs a moment — try again after using the game for a few seconds.');
  };
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  MSC.actions.rate = (v) => MSC.speech.setRate(Number(v));
  MSC.actions['test-voice'] = (a, el) => MSC.speech.say('你好，欢迎来到中文街角！', el);

  window.addEventListener('keydown', (e) => {
    const t = e.target;
    if (t && ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return;
    if (document.getElementById('view-stage').classList.contains('hidden')) return;     // arrow keys only move you on the stage
    if (MSC.writer && MSC.writer.isOpen()) return;                 // the tray owns the keyboard while it is open
    const k = e.key.toLowerCase();
    const dir = { arrowup: [0, -1], w: [0, -1], arrowdown: [0, 1], s: [0, 1], arrowleft: [-1, 0], a: [-1, 0], arrowright: [1, 0], d: [1, 0] }[k];
    if (dir) { e.preventDefault(); MSC.stage.move(dir[0], dir[1]); }
    else if (k === 'e') { e.preventDefault(); MSC.stage.interact(); }
  });

  window.addEventListener('DOMContentLoaded', () => {
    MSC.progress.load();
    MSC.economy.init();
    MSC.speech.initVoices();
    MSC.gestures.setup();
    MSC.stage.build();
    updateStats();
    setTier(S.displayMode || 2);
    applyMode();
    MSC.speech.syncRate();
    const sfx = document.getElementById('sfx-on');
    if (sfx) { sfx.checked = !MSC.sfx.muted; sfx.addEventListener('change', () => { MSC.sfx.muted = !sfx.checked; MSC.progress.save(); if (sfx.checked) MSC.sfx.enter('home'); }); }
    installUI();
    showTab('stage');
  });
})(window.MSC = window.MSC || {});
