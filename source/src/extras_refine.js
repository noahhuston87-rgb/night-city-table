  // ================= REFINEMENTS: phone layout, quick start, tidy bars, cheaper turn ring =================

  // ---- character quick start (Statistics tab, until dismissed) ----
  function quickStart(s, canEd) {
    if (!canEd || s.quickDone) return null;
    const fresh = N.STATS.every(k => Number(s.stats[k].base) === 5);
    const step = (n, title, desc, btn, fn, done) => el('div', { class: 'qs-step' + (done ? ' done' : '') }, el('b', { text: (done ? '✓ ' : n + '. ') + title }), el('div', { class: 'dim', text: desc }), btn ? el('button', { class: 'small' + (done ? '' : ' primary'), text: btn, onclick: fn }) : null);
    const rollStats = () => { // the book's Fast method: 1d10 per stat, re-roll anything 2 or less
      const out = []; for (const k of N.STATS) { let v; do { v = 1 + Math.floor(Math.random() * 10); } while (v <= 2); s.stats[k].base = v; out.push(k + ' ' + v); }
      toast('Rolled: ' + out.join(', ')); request({ type: 'chat', text: '🎲 ' + s.name + ' rolled stats (1d10 each, re-rolling 1s and 2s): ' + out.join(', ') }); sheetSaved(); };
    return el('div', { class: 'box qsbox' }, el('h3', null, '🚀 QUICK START', el('button', { class: 'small ghost', style: 'float:right', text: '✕ Hide', title: 'Hide this for this character', onclick: () => { s.quickDone = true; sheetSaved(); } })),
      el('div', { class: 'qs-steps' },
        step(1, 'Stats', 'Roll them (1d10 each, 1s and 2s re-rolled) or type your own with the ⚙ on Main Statistics.', fresh ? '🎲 Roll stats' : 'Re-roll', () => { if (fresh || confirm('Re-roll all stats? Your current ones are replaced.')) rollStats(); }, !fresh),
        step(2, 'Role', 'Solo, Netrunner, Medtech… It sets your special ability.', 'Pick role ↑', () => { const sel = $('.dossier select'); if (sel) { openSheetModal(s.id, 'header'); setTimeout(() => { const x = $('.dossier select'); if (x) { x.focus(); x.scrollIntoView({ block: 'center' }); } }, 50); } }, s.role && s.role !== 'solo'),
        step(3, 'Skills', 'Spend your points on skills. Click a skill to roll it later.', 'Go to Skills', () => { sheetTab = 'skills'; renderSheetModal(false); }, (s.skills || []).some(k => k.value > 0)),
        step(4, 'Lifepath', 'Who you are, where you come from, who wants you dead.', '🎲 Roll lifepath', () => { s.lifepath = rollLifepath(s.name, 20); sheetTab = 'notes'; sheetSaved(); }, !!s.lifepath),
        step(5, 'Gear', 'Weapons, armor and chrome. Buy them in the Gear and Cyberware tabs.', 'Go to Gear', () => { sheetTab = 'gear'; renderSheetModal(false); }, (s.weapons || []).length > 0)));
  }

  // ---- phone: apps drawer and a "more" menu in the top bar ----
  $('#appsBtn') && $('#appsBtn').addEventListener('click', e => { e.stopPropagation(); document.body.classList.toggle('appsopen'); });
  document.addEventListener('click', e => { if (document.body.classList.contains('appsopen') && !e.target.closest('#toolapps') && e.target.id !== 'appsBtn') document.body.classList.remove('appsopen'); });
  document.addEventListener('click', e => { if (e.target.closest('#toolapps .tapp')) document.body.classList.remove('appsopen'); }, true);
  $('#moreBtn') && $('#moreBtn').addEventListener('click', e => {
    e.stopPropagation(); let mm = $('#moremenu'); if (mm) { mm.remove(); return; }
    mm = el('div', { id: 'moremenu', class: 'frame' }); const it = (label, fn) => el('button', { text: label, onclick: () => { mm.remove(); fn(); } });
    const wb = $('#webBtn'), ab = $('#annBtn'), au = $('#audioBtn'), bb = $('#backupBtn'), st = $('#settingsBtn'), dy = $('#tbDay');
    if (wb && !wb.classList.contains('hidden')) mm.append(it(wb.textContent, () => wb.click()));
    if (ab) mm.append(it('📣 Announcements', () => ab.click()));
    if (au) mm.append(it('🔊 Sound & music', () => au.click()));
    if (dy) mm.append(it('📅 ' + dy.textContent + (isGM() ? ' (change)' : ''), () => dy.click()));
    if (bb && !bb.classList.contains('hidden')) mm.append(it('💾 Backup', () => bb.click()));
    if (st) mm.append(it('⚙ Settings', () => st.click()));
    mm.append(it('⌨ Shortcuts', () => openShortcuts()));
    document.body.append(mm); setTimeout(() => document.addEventListener('click', function off(ev) { if (!ev.target.closest('#moremenu')) { mm.remove(); document.removeEventListener('click', off); } }), 0);
  });

  // ---- left bar: labels under the map tools ----
  const TOOL_LABELS = { move: 'Move', ruler: 'Ruler', ping: 'Ping', target: 'Target', fog: 'Fog', wall: 'Walls' };
  $$('#tools button[data-tool]').forEach(b => { if (TOOL_LABELS[b.dataset.tool]) b.dataset.label = TOOL_LABELS[b.dataset.tool]; });
  if ($('#centerBtn')) $('#centerBtn').dataset.label = 'Fit';

  // ---- left bar: apps in groups, hide the ones you don't use ----
  const APP_GROUP = { NPC: 'Game', NCPD: 'Shops & lore', B4CK: 'Shops & lore', SHOP: 'Shops & lore', CHASE: 'Game', LOG: 'Game', DICE: 'Game', RULES: 'Shops & lore', LORE: 'Shops & lore' };
  const GROUPS = ['Game', 'Shops & lore', 'Tools'];
  renderDesk = function () {
    const tools = $('#tools'); if (!tools) return; let d = $('#toolapps');
    if (!S) { if (d) d.remove(); deskFor = null; return; }
    const hidden = settings.hiddenApps || []; const key = me.id + '|' + isGM() + '|' + hidden.join(','); if (d && deskFor === key) return; deskFor = key;
    if (!d) { d = el('div', { id: 'toolapps' }); tools.append(d); } d.textContent = '';
    const apps = deskApps(); const shown = apps.filter(a => !hidden.includes(a[1]));
    for (const g of GROUPS) {
      const list = shown.filter(a => (APP_GROUP[a[1]] || 'Tools') === g); if (!list.length) continue;
      d.append(el('div', { class: 'appgroup', text: g }));
      for (const [name, short, ico, col, fn] of list) { const b = el('button', { class: 'tapp', title: name + '  (right-click to hide)', onclick: fn, style: '--ac:' + col, oncontextmenu: e => { e.preventDefault(); settings.hiddenApps = (settings.hiddenApps || []).concat([short]); saveSettings(); renderDesk(); toast(short + ' hidden. Bring it back with "Apps…" at the bottom of the bar.'); } }); b.innerHTML = svgIco(ico, col); b.append(el('span', { text: short })); d.append(b); }
    }
    d.append(el('button', { class: 'tapp appsmore', title: 'Show or hide apps in this bar', onclick: () => openAppPicker() }, el('span', { text: '⋯ Apps' })));
  };
  function openAppPicker() {
    const m = modal('Apps in the left bar'); const hidden = new Set(settings.hiddenApps || []);
    m.append(el('div', { class: 'dim', style: 'margin-bottom:8px', text: 'Untick the apps you don\'t use. You can also right-click an app to hide it.' }),
      el('div', { class: 'col', style: 'gap:4px' }, ...deskApps().map(([name, short]) => el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: !hidden.has(short), onchange: e => { e.target.checked ? hidden.delete(short) : hidden.add(short); settings.hiddenApps = [...hidden]; saveSettings(); renderDesk(); } }), el('b', { text: short }), el('span', { class: 'dim', text: name.split(':').slice(1).join(':') || '' })))));
  }
  deskFor = null;

  // ---- right panel: a hint in an empty chat ----
  function chatEmptyHint() {
    const log = $('#chatlog'); if (!log) return; let h = $('#chathint');
    const empty = !log.children.length || (log.children.length === 1 && log.firstChild.id === 'chathint');
    if (empty && !h) log.append(el('div', { id: 'chathint', class: 'dim' }, el('b', { text: 'Nothing here yet.' }), el('div', { text: 'Type a message, or roll dice with /r — for example /r 1d10!+5. The buttons above the box roll common dice. Click any stat or skill on a sheet to roll it.' })));
    if (!empty && h) h.remove();
  }
  setInterval(chatEmptyHint, 1200);

  // ---- turn ring: a CSS-animated ring over the token, so the map isn't redrawn 11 times a second ----
  drawTurnRing = function (m, v) {
    let r = $('#turnring'); const st = $('#stage'); if (!st) return;
    const hide = () => { if (r) r.style.display = 'none'; };
    const init = S && S.init; if (!init || !init.list || !init.list.length) return hide(); const cur = init.list[init.turn]; if (!cur) return hide();
    const t = Object.values(m.tokens).find(x => (cur.sheetId && x.sheetId === cur.sheetId) || (!cur.sheetId && x.name === cur.name)); if (!t || !seenToken(m, t) || (t.hidden && !isGM())) return hide();
    if (!r) { r = el('div', { id: 'turnring' }); st.append(r); }
    const p = tokenPx(t, m); let x = t.x, y = t.y; if (drag && drag.id === t.id) { x = drag.x; y = drag.y; }
    const pad = 8, sz = p * v.z + pad * 2; r.style.display = 'block'; r.style.width = r.style.height = sz + 'px';
    r.style.left = (v.x + x * v.z - pad) + 'px'; r.style.top = (v.y + y * v.z - pad) + 'px';
  };
