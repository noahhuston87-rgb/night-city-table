  // ================= SMOOTHER, ROLL20-STYLE CONTROLS =================
  // Shift+drag a box (or Shift+click) to pick several tokens, then drag any of them to move the group.
  let multi = new Set(), boxSel = null, gdrag = null;
  function groupDown(e, w, m) {
    if (tool !== 'move' || e.button !== 0) return false;
    const t = hitToken(w.x, w.y);
    if (e.shiftKey) {
      if (t && canMoveToken(t)) { if (selected && selected !== t.id && !multi.size) multi.add(selected); multi.has(t.id) ? multi.delete(t.id) : multi.add(t.id); selected = null; renderTokenHud(); draw(); return true; }
      if (!t) { boxSel = { x1: w.x, y1: w.y, x2: w.x, y2: w.y }; draw(); return true; }
    }
    if (t && multi.has(t.id) && multi.size > 1) { const orig = {}; for (const id of multi) if (m.tokens[id]) orig[id] = { x: m.tokens[id].x, y: m.tokens[id].y }; gdrag = { sx: w.x, sy: w.y, dx: 0, dy: 0, orig }; return true; }
    if (multi.size) { multi.clear(); draw(); }
    return false;
  }
  function groupMove(w) {
    if (boxSel) { boxSel.x2 = w.x; boxSel.y2 = w.y; draw(); return true; }
    if (gdrag) { gdrag.dx = w.x - gdrag.sx; gdrag.dy = w.y - gdrag.sy; draw(); return true; }
    return false;
  }
  function groupUp(e, m) {
    if (boxSel) { const r = normRect(boxSel); boxSel = null;
      if (m) for (const t of visibleTokens(m)) { const p = tokenPx(t, m); const cx = t.x + p / 2, cy = t.y + p / 2; if (cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h && canMoveToken(t)) multi.add(t.id); }
      if (multi.size === 1) { selected = [...multi][0]; multi.clear(); renderTokenHud(); } else if (multi.size) { selected = null; renderTokenHud(); toast(multi.size + ' tokens picked: drag one to move them all, arrows nudge, Del removes (DM)'); }
      draw(); return true; }
    if (gdrag) { const g = gdrag; gdrag = null; if (!m) return true; const gs = m.grid.size >= 4 ? m.grid.size : 1;
      const dx = Math.round(g.dx / gs) * gs, dy = Math.round(g.dy / gs) * gs; if (dx || dy) moveGroup(m, [...multi], dx, dy); draw(); return true; }
    return false;
  }
  function moveGroup(m, ids, dx, dy) {
    const toks = ids.map(id => m.tokens[id]).filter(Boolean);
    if (!isGM()) for (const t of toks) { const b = moveBudget(t); if (b && b.limit && N.moveMetres(m, t.x, t.y, t.x + dx, t.y + dy) > b.left + 0.05) return toast((t.name || 'A token') + ' doesn\'t have enough movement left this round (' + b.left + ' m).', true); }
    for (const t of toks) { const x = Math.max(-tokenPx(t, m) / 2, Math.min(m.w - tokenPx(t, m) / 2, t.x + dx)), y = Math.max(-tokenPx(t, m) / 2, Math.min(m.h - tokenPx(t, m) / 2, t.y + dy)); if (isGM()) { t.x = x; t.y = y; } request({ type: 'token.update', mapId: m.id, id: t.id, patch: { x, y } }); }
  }
  function drawGroupSel(m, v) {
    if (multi.size) { ctx.save(); ctx.strokeStyle = hexCol(TH.t, '#ffb000'); ctx.lineWidth = 2 / v.z; ctx.setLineDash([6 / v.z, 4 / v.z]);
      for (const id of multi) { const t = m.tokens[id]; if (!t) continue; const p = tokenPx(t, m); let x = t.x, y = t.y; if (gdrag && gdrag.orig[id]) { x = gdrag.orig[id].x + gdrag.dx; y = gdrag.orig[id].y + gdrag.dy; } ctx.beginPath(); ctx.arc(x + p / 2, y + p / 2, p / 2 + 6 / v.z, 0, Math.PI * 2); ctx.stroke(); }
      ctx.restore(); }
    if (boxSel) { const r = normRect(boxSel); ctx.save(); ctx.fillStyle = 'rgba(255,255,255,.06)'; ctx.strokeStyle = hexCol(TH.t, '#ffb000'); ctx.lineWidth = 1.5 / v.z; ctx.setLineDash([6 / v.z, 4 / v.z]); ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeRect(r.x, r.y, r.w, r.h); ctx.restore(); }
  }
  // whose turn it is: a bright double ring on their token
  function drawTurnRing(m, v) {
    const init = S.init; if (!init || !init.list || !init.list.length) return; const cur = init.list[init.turn]; if (!cur) return;
    const t = Object.values(m.tokens).find(x => (cur.sheetId && x.sheetId === cur.sheetId) || (!cur.sheetId && x.name === cur.name)); if (!t || !seenToken(m, t) || (t.hidden && !isGM())) return;
    const p = tokenPx(t, m); let x = t.x, y = t.y; if (drag && drag.id === t.id) { x = drag.x; y = drag.y; }
    const k = 0.5 + 0.5 * Math.sin(performance.now() / 300); ctx.save(); ctx.strokeStyle = hexCol(TH.t, '#ffb000'); ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 14;
    ctx.globalAlpha = 0.55 + 0.45 * k; ctx.lineWidth = 3 / v.z; ctx.beginPath(); ctx.arc(x + p / 2, y + p / 2, p / 2 + 8 / v.z, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.3; ctx.lineWidth = 1.5 / v.z; ctx.beginPath(); ctx.arc(x + p / 2, y + p / 2, p / 2 + 14 / v.z, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    clearTimeout(drawTurnRing.tm); drawTurnRing.tm = setTimeout(() => draw(), 90);
  }
  // follow the turn: when it becomes a new token's turn, the view glides to it (can be switched off)
  let lastTurnKey = '';
  function followTurn() {
    const init = S && S.init; const m = S && activeMap(); if (!init || !init.list || !init.list.length || !m) { lastTurnKey = ''; return; }
    const cur = init.list[init.turn]; const key = init.round + ':' + init.turn; if (key === lastTurnKey) return; const first = !lastTurnKey; lastTurnKey = key; if (first || settings.followTurn === false) return;
    const t = cur && Object.values(m.tokens).find(x => cur.sheetId && x.sheetId === cur.sheetId); if (t && seenToken(m, t) && (!t.hidden || isGM())) glideTo(t);
  }
  function glideTo(t) {
    const v = view(); const m = activeMap(); if (!m) return; const half = m.grid.size * (t.size || 1) / 2;
    const tx = cv.clientWidth / 2 - (t.x + half) * v.z, ty = cv.clientHeight / 2 - (t.y + half) * v.z, x0 = v.x, y0 = v.y, t0 = performance.now();
    const step = () => { const k = Math.min(1, (performance.now() - t0) / 350), e = 1 - Math.pow(1 - k, 3); v.x = x0 + (tx - x0) * e; v.y = y0 + (ty - y0) * e; draw(); if (k < 1) requestAnimationFrame(step); }; step();
  }
  setInterval(followTurn, 400);

  // drag a character from the Sheets list onto the map to place its token there
  cv.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('text/nct-sheet')) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
  cv.addEventListener('drop', e => {
    const id = e.dataTransfer.getData('text/nct-sheet'); if (!id) return; e.preventDefault(); const s = S.sheets[id]; const m = activeMap(); if (!s || !m) return;
    const r = cv.getBoundingClientRect(); const w = toWorld(e.clientX - r.left, e.clientY - r.top); const g = m.grid.size;
    const ex = Object.values(m.tokens).find(t => t.sheetId === id);
    if (ex && canMoveToken(ex)) { const x = snap(w.x - g / 2, g, m.grid.ox), y = snap(w.y - g / 2, g, m.grid.oy); if (isGM()) { ex.x = x; ex.y = y; } request({ type: 'token.update', mapId: m.id, id: ex.id, patch: { x, y } }); toast(s.name + ' moved here'); return; }
    placeToken({ name: s.name, color: s.ownerId ? playerColor(s.ownerId) : '#ff2a6d', sheetId: s.id, _at: w });
  });

  // token action bar: the common things for the picked token, one click away (like Roll20's token menu)
  const _renderTokenHud = renderTokenHud;
  let hudSizeOpen = false;
  renderTokenHud = function () {
    _renderTokenHud(); const hud = $('#tokenhud'); if (!hud || hud.classList.contains('hidden')) return;
    const m = activeMap(); const t = m && selected && m.tokens[selected]; if (!t) return; const sh = t.sheetId && S.sheets[t.sheetId];
    const sizeBits = [...hud.children].slice(1, -1); sizeBits.forEach(x => x.classList.toggle('hidden', !hudSizeOpen));
    const act = (ico, label, fn, title) => el('button', { class: 'small hudact', title: title || label, onclick: fn }, el('span', { text: ico }), el('small', { text: label }));
    const bar = el('div', { class: 'hudacts' },
      sh ? act('📄', 'Sheet', () => openSheetModal(sh.id), 'Open the character sheet (S)') : null,
      sh && canEditSheet(sh) ? act('⚔', 'Attack', () => openAttack(undefined, sh.id), 'Attack with this character (A)') : null,
      act('🎯', 'Target', () => { setTarget(t); }, 'Make this the target for attacks (T)'),
      sh && canEditSheet(sh) ? act('🎲', 'Init', () => rollInit(sh), 'Roll initiative (I)') : null,
      act('💫', 'Status', () => openConditions(t), 'Conditions: stunned, prone, bleeding… (C)'),
      sh ? act('🩺', 'Heal', () => { sheetTab = 'combat'; openSheetModal(sh.id); }, 'Medical: stabilize, first aid, rest') : null,
      isGM() ? act(t.hidden ? '👁' : '🙈', t.hidden ? 'Show' : 'Hide', () => request({ type: 'token.update', mapId: m.id, id: t.id, patch: { hidden: !t.hidden } }), 'Hide from players / show (H)') : null,
      act('⤢', 'Size', () => { hudSizeOpen = !hudSizeOpen; renderTokenHud(); }, 'Token size'));
    hud.insertBefore(bar, hud.children[1]);
  };

  // keyboard shortcuts on the map (not while typing)
  const typing = e => { const a = document.activeElement; return a && (a.matches('input,textarea,select,[contenteditable="true"]')); };
  document.addEventListener('keydown', e => {
    if (!S || typing(e) || e.ctrlKey || e.metaKey || e.altKey || $('#overlay')) return;
    const m = activeMap(); if (!m) return; const t = selected && m.tokens[selected]; const sh = t && t.sheetId && S.sheets[t.sheetId]; const k = e.key;
    const ids = multi.size ? [...multi] : t ? [t.id] : [];
    const arrows = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    if (arrows[k] && ids.length) { e.preventDefault(); const own = ids.filter(id => m.tokens[id] && canMoveToken(m.tokens[id])); if (own.length) moveGroup(m, own, arrows[k][0] * m.grid.size, arrows[k][1] * m.grid.size); return; }
    if ((k === 'Delete' || k === 'Backspace') && ids.length && isGM()) { e.preventDefault(); for (const id of ids) request({ type: 'token.delete', mapId: m.id, id }); multi.clear(); selected = null; renderTokenHud(); toast(ids.length > 1 ? ids.length + ' tokens removed' : 'Token removed'); return; }
    if (k === 'Escape') { if (multi.size || selected) { multi.clear(); selected = null; renderTokenHud(); draw(); } if (tool !== 'move' && tool !== 'blast') setTool('move'); return; }
    const key = k.toLowerCase();
    if (key === 'v') return setTool('move'); if (key === 'r') return setTool('ruler'); if (key === 'p') return setTool('ping');
    if (key === 'f' && isGM()) return setTool('fog'); if (key === 'w' && isGM()) return setTool('wall');
    if (key === 't') { if (t && t.id !== selfTokenId()) return setTarget(t); return setTool('target'); }
    if (key === 's' && sh) return openSheetModal(sh.id);
    if (key === 'a') { if (sh && canEditSheet(sh)) return openAttack(undefined, sh.id); return openAttack(); }
    if (key === 'i' && sh && canEditSheet(sh)) return rollInit(sh);
    if (key === 'c' && t) return openConditions(t);
    if (key === 'h' && t && isGM()) return request({ type: 'token.update', mapId: m.id, id: t.id, patch: { hidden: !t.hidden } });
    if (key === 'n' && isGM() && S.init && S.init.list && S.init.list.length) return request({ type: 'init.pass' });
    if (key === '?' || (key === '/' && e.shiftKey)) return openShortcuts();
  });
  function openShortcuts() {
    const m = modal('⌨ Shortcuts');
    const rows = [['Click a token', 'pick it (action bar appears)'], ['Shift + drag / Shift + click', 'pick several tokens, then drag one to move them all'], ['Arrow keys', 'move the picked token(s) one square'], ['Double-click a token', 'open its sheet'], ['Right-click a token', 'menu (target, attack, size…)'],
      ['Drag a character from Sheets onto the map', 'place (or move) its token there'], ['Hold still 3 s / Alt + click', 'ping'], ['Scroll / pinch', 'zoom'], ['Drag empty space', 'pan'],
      ['V · R · P · T', 'move · ruler · ping · target tool'], ['A', 'attack with the picked character'], ['S', 'open the picked character\'s sheet'], ['I', 'roll initiative for it'], ['C', 'conditions'], ['Esc', 'drop the selection / back to move'],
      ['DM: F · W', 'fog tool · wall tool'], ['DM: H', 'hide / show the picked token'], ['DM: Delete', 'remove the picked token(s)'], ['DM: N', 'next turn'], ['?', 'this list']];
    m.append(el('div', { class: 'shortcuts' }, ...rows.map(([a, b]) => el('div', { class: 'row' }, el('kbd', { text: a }), el('span', { text: b })))),
      el('label', { class: 'row', style: 'margin-top:10px' }, el('input', { type: 'checkbox', checked: settings.followTurn !== false, onchange: e => { settings.followTurn = e.target.checked; saveSettings(); } }), 'Glide the map to whoever\'s turn it is'));
  }
  // a small "?" on the map for the shortcut list
  { const st = $('#stage'); if (st && !$('#kbdhelp')) st.append(el('button', { id: 'kbdhelp', class: 'small ghost', title: 'Keyboard shortcuts (?)', text: '⌨ ?', onclick: () => openShortcuts() })); }
