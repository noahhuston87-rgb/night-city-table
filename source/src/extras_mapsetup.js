  // ================= MAP SETUP, ROLL20-STYLE: map strip, layers, drawing, pins, waypoint ruler, settings, align to grid, image drop =================
  let curLayer = 'tokens'; // DM: which layer clicks and new things go to
  const layerOf = t => t.layer || 'tokens';
  const LAYERS = [['map', 'MAP', 'Map layer: background art. Locked from the other layers'], ['tokens', 'TOKENS', 'Tokens layer: characters and things players can see'], ['gm', 'DM', 'DM layer: notes, hidden enemies and drawings only you see']];

  // ---- layers: order, look and what you can click ----
  visibleTokens = function (m) {
    const order = { map: 0, tokens: 1, gm: 2 };
    return Object.values(m.tokens).filter(t => (!t.hidden || isGM()) && (layerOf(t) !== 'gm' || isGM()) && seenToken(m, t)).sort((a, b) => order[layerOf(a)] - order[layerOf(b)]);
  };
  const _hitToken = hitToken;
  hitToken = function (wx, wy) {
    const m = activeMap(); if (!m) return null; const want = isGM() ? curLayer : 'tokens';
    if (want === 'map') { const list = visibleTokens(m).filter(t => layerOf(t) === 'map'); for (let i = list.length - 1; i >= 0; i--) { const t = list[i], b = artBox(t, m); if (wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h) return t; } return null; }
    const t = _hitToken(wx, wy); if (t && layerOf(t) === want) return t;
    if (t) { const list = visibleTokens(m).filter(x => layerOf(x) === want); for (let i = list.length - 1; i >= 0; i--) { const x = list[i]; const p = tokenPx(x, m); if ((wx - x.x - p / 2) ** 2 + (wy - x.y - p / 2) ** 2 <= (p / 2) ** 2) return x; } }
    return null;
  };
  const artBox = (t, m) => ({ x: t.x, y: t.y, w: (t.w || t.size) * m.grid.size, h: (t.h || t.size) * m.grid.size });
  const _drawToken = drawToken;
  drawToken = function (t, m, v) {
    const L = layerOf(t);
    if (L === 'map') { // map art: a plain picture (any shape), no ring, no name
      const b = artBox(t, m); let x = b.x, y = b.y; if (drag && drag.id === t.id) { x = drag.x; y = drag.y; }
      const im = getImg(t.img); ctx.save(); if (isGM() && curLayer !== 'map') ctx.globalAlpha = 1;
      if (im && im.complete && im.naturalWidth) ctx.drawImage(im, x, y, b.w, b.h); else { ctx.fillStyle = t.color + '55'; ctx.fillRect(x, y, b.w, b.h); }
      if (isGM() && curLayer === 'map') { ctx.strokeStyle = hexCol(TH.t, '#ffb000'); ctx.lineWidth = (selected === t.id ? 3 : 1) / v.z; ctx.setLineDash([6 / v.z, 4 / v.z]); ctx.strokeRect(x, y, b.w, b.h); }
      ctx.restore(); return;
    }
    if (L === 'gm') { ctx.save(); ctx.globalAlpha = curLayer === 'gm' ? 0.85 : 0.5; _drawToken(t, m, v); ctx.restore(); return; }
    if (isGM() && curLayer !== 'tokens') { ctx.save(); ctx.globalAlpha = 0.75; _drawToken(t, m, v); ctx.restore(); return; }
    _drawToken(t, m, v);
  };
  const _placeToken = placeToken;
  placeToken = function (t) { if (isGM() && curLayer !== 'tokens' && !t.sheetId) t.layer = curLayer; return _placeToken(t); };

  // ---- the DM's layer switch and the new tools in the left bar ----
  function mkTool(name, label, svg, title) { const b = el('button', { 'data-tool': name, title, 'data-label': label }); b.innerHTML = svg; b.onclick = () => { tool = name; $$('#tools button[data-tool]').forEach(x => x.classList.toggle('on', x === b)); renderFogBar(); renderDrawBar(); draw(); }; return b; }
  const S_ = '<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">';
  (function addTools() {
    const tools = $('#tools'); if (!tools) return; const wall = $('#tools button[data-tool=wall]');
    const lay = el('div', { id: 'layerbox', class: 'gmtool hidden' }, el('div', { class: 'appgroup', text: 'Layer' }),
      ...LAYERS.map(([k, l, t]) => el('button', { class: 'layerbtn' + (k === curLayer ? ' on' : ''), 'data-layer': k, title: t, text: l, onclick: () => { curLayer = k; selected = null; renderTokenHud(); $$('.layerbtn').forEach(b => b.classList.toggle('on', b.dataset.layer === k)); draw(); toast(t.split(':')[0] + ': new things and clicks go here'); } })));
    const draws = [mkTool('pen', 'Pen', S_ + '<path d="M3 21l4-1 11-11-3-3L4 17z"/></svg>', 'Draw freehand on the map'), mkTool('line', 'Line', S_ + '<path d="M4 20L20 4"/></svg>', 'Draw a straight line'),
      mkTool('rect', 'Box', S_ + '<rect x="4" y="6" width="16" height="12"/></svg>', 'Draw a rectangle'), mkTool('circle', 'Circle', S_ + '<circle cx="12" cy="12" r="8"/></svg>', 'Draw a circle'),
      mkTool('text', 'Text', S_ + '<path d="M5 6h14M12 6v13"/></svg>', 'Write text on the map'), mkTool('erase', 'Erase', S_ + '<path d="M16 3l5 5-11 11H5v-5z"/><path d="M5 19h14"/></svg>', 'Erase a drawing (click it)'),
      mkTool('pin', 'Pin', S_ + '<path d="M12 21s7-6 7-12a7 7 0 10-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>', 'DM: put a pin with a note on the map')];
    draws[draws.length - 1].classList.add('gmtool', 'hidden');
    const grp = el('div', { class: 'appgroup', text: 'Draw' });
    const anchor = wall ? wall.nextSibling : null; tools.insertBefore(lay, $('#tools button[data-tool=move]')); for (const b of [grp, ...draws]) tools.insertBefore(b, anchor);
    $$('#tools button[data-tool]').forEach(b => b.addEventListener('click', () => { wp = null; drawing = null; const pp = $('#pinpop'); if (pp) pp.remove(); renderDrawBar(); draw(); }));
  })();

  // ---- drawing ----
  let drawing = null; const drawStyle = Object.assign({ color: '#ffb000', width: 4, fill: false }, LS.get('nct-drawstyle', {}));
  const DRAW_TOOLS = ['pen', 'line', 'rect', 'circle', 'text', 'erase', 'pin'];
  function drawLayerFor() { return isGM() ? curLayer : 'tokens'; }
  function renderDrawBar() {
    let bar = $('#drawbar'); if (!S || !DRAW_TOOLS.includes(tool)) { if (bar) bar.remove(); return; }
    if (!bar) { bar = el('div', { id: 'drawbar', class: 'frame' }); $('#stage').append(bar); } bar.textContent = '';
    const sw = c => el('button', { class: 'swatch' + (drawStyle.color === c ? ' on' : ''), style: 'background:' + c, title: c, 'aria-label': 'Colour ' + c, onclick: () => { drawStyle.color = c; LS.set('nct-drawstyle', drawStyle); renderDrawBar(); } });
    bar.append(el('b', { text: tool === 'erase' ? '⌫ ERASE' : tool === 'pin' ? '📍 PIN' : '✎ DRAW' }));
    if (!['erase', 'pin'].includes(tool)) bar.append(...['#ffb000', '#ff3344', '#39ff6a', '#33c3ff', '#ff3bd4', '#ffffff'].map(sw),
      el('input', { type: 'color', value: drawStyle.color, title: 'Any colour', onchange: e => { drawStyle.color = e.target.value; LS.set('nct-drawstyle', drawStyle); } }),
      el('label', { class: 'row' }, 'Width', el('input', { type: 'range', min: 1, max: 20, value: drawStyle.width, oninput: e => { drawStyle.width = Number(e.target.value); LS.set('nct-drawstyle', drawStyle); } })),
      ['rect', 'circle'].includes(tool) ? el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: drawStyle.fill, onchange: e => { drawStyle.fill = e.target.checked; LS.set('nct-drawstyle', drawStyle); } }), 'Filled') : null);
    bar.append(el('span', { class: 'dim', text: tool === 'erase' ? 'Click a drawing to remove it' + (isGM() ? '' : ' (your own)') : tool === 'pin' ? 'Click the map to place a pin' : 'On the ' + (LAYERS.find(l => l[0] === drawLayerFor()) || [0, 'TOKENS'])[1] + ' layer' }));
    if (isGM()) bar.append(el('button', { class: 'small ghost danger', text: 'Clear layer', title: 'Remove every drawing on the current layer', onclick: () => { const m = activeMap(); if (m) askConfirm('Clear all drawings on the ' + curLayer.toUpperCase() + ' layer?', 'Pins and tokens stay.', 'Clear', () => request({ type: 'draw.delete', mapId: m.id, id: '*', layer: curLayer })); } }));
  }
  function drawShape(d, v, alpha) {
    const p = d.pts; ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = d.color; ctx.fillStyle = d.color; ctx.lineWidth = d.width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (d.kind === 'pen') { ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]); ctx.stroke(); }
    else if (d.kind === 'line') { ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(p[2], p[3]); ctx.stroke(); }
    else if (d.kind === 'rect') { const x = Math.min(p[0], p[2]), y = Math.min(p[1], p[3]), w = Math.abs(p[2] - p[0]), h = Math.abs(p[3] - p[1]); if (d.fill) { ctx.globalAlpha = alpha * 0.35; ctx.fillRect(x, y, w, h); ctx.globalAlpha = alpha; } ctx.strokeRect(x, y, w, h); }
    else if (d.kind === 'circle') { const r = Math.hypot(p[2] - p[0], p[3] - p[1]); ctx.beginPath(); ctx.arc(p[0], p[1], r, 0, Math.PI * 2); if (d.fill) { ctx.globalAlpha = alpha * 0.35; ctx.fill(); ctx.globalAlpha = alpha; } ctx.stroke(); }
    else if (d.kind === 'text') { ctx.font = 'bold ' + d.size + 'px "Share Tech Mono", monospace'; ctx.lineWidth = Math.max(2, d.size / 8); ctx.strokeStyle = '#000'; ctx.strokeText(d.text, p[0], p[1]); ctx.fillText(d.text, p[0], p[1]); }
    ctx.restore();
  }
  function drawDrawings(m, v, which) {
    const list = (m.drawings || []).filter(d => which === 'map' ? d.layer === 'map' : d.layer !== 'map');
    for (const d of list) { if (!isGM() && d.layer === 'gm') continue; if (!isGM() && !revealedAt(m, d.pts[0], d.pts[1])) continue; drawShape(d, v, d.layer === 'gm' ? 0.6 : 1); }
    if (which !== 'map' && drawing && drawing.pts.length >= 4) drawShape(Object.assign({}, drawStyle, drawing), v, 0.8);
  }
  function hitDrawing(m, x, y) {
    const tol = 10 / view().z; const list = (m.drawings || []).filter(d => isGM() ? true : d.layer === 'tokens');
    const segD = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy || 1; const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)); return Math.hypot(px - ax - t * dx, py - ay - t * dy); };
    for (let i = list.length - 1; i >= 0; i--) { const d = list[i], p = d.pts; let hit = false;
      if (d.kind === 'pen') { for (let j = 2; j < p.length && !hit; j += 2) hit = segD(x, y, p[j - 2], p[j - 1], p[j], p[j + 1]) < tol + d.width / 2; }
      else if (d.kind === 'line') hit = segD(x, y, p[0], p[1], p[2], p[3]) < tol + d.width / 2;
      else if (d.kind === 'rect') { const x1 = Math.min(p[0], p[2]), x2 = Math.max(p[0], p[2]), y1 = Math.min(p[1], p[3]), y2 = Math.max(p[1], p[3]); hit = d.fill ? (x >= x1 && x <= x2 && y >= y1 && y <= y2) : [segD(x, y, x1, y1, x2, y1), segD(x, y, x2, y1, x2, y2), segD(x, y, x2, y2, x1, y2), segD(x, y, x1, y2, x1, y1)].some(q => q < tol + d.width / 2); }
      else if (d.kind === 'circle') { const r = Math.hypot(p[2] - p[0], p[3] - p[1]), dd = Math.hypot(x - p[0], y - p[1]); hit = d.fill ? dd <= r : Math.abs(dd - r) < tol + d.width / 2; }
      else if (d.kind === 'text') { ctx.font = 'bold ' + d.size + 'px monospace'; const w = ctx.measureText(d.text).width; hit = x >= p[0] && x <= p[0] + w && y <= p[1] + 4 && y >= p[1] - d.size; }
      if (hit && (isGM() || d.by === me.id)) return d; }
    return null;
  }

  // ---- pins ----
  function pinAt(m, x, y) { const r = 16 / view().z; return (m.pins || []).slice().reverse().find(p => (isGM() || !p.gm) && Math.hypot(p.x - x, p.y - y - r * 0.6) < r) || null; }
  function drawPins(m, v) {
    for (const p of m.pins || []) { if (p.gm && !isGM()) continue; if (!isGM() && !revealedAt(m, p.x, p.y)) continue; const s = 1 / v.z;
      ctx.save(); ctx.translate(p.x, p.y); ctx.scale(s, s); ctx.globalAlpha = p.gm ? 0.7 : 1; ctx.fillStyle = p.color; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-14, -16, -12, -34, 0, -34); ctx.bezierCurveTo(12, -34, 14, -16, 0, 0); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(0, -22, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.font = 'bold 13px "Share Tech Mono", monospace'; const tw = ctx.measureText(p.title).width; ctx.fillStyle = 'rgba(0,0,0,.8)'; ctx.fillRect(12, -32, tw + 10, 18); ctx.fillStyle = p.color; ctx.fillText(p.title, 17, -18);
      ctx.restore(); }
  }
  function showPin(m, p, sx, sy) {
    let pop = $('#pinpop'); if (pop) pop.remove(); pop = el('div', { id: 'pinpop', class: 'frame', style: 'left:' + Math.min(sx + 12, cv.clientWidth - 280) + 'px;top:' + Math.max(8, sy - 20) + 'px' });
    const entry = p.entryId && S.journal && S.journal.entries && S.journal.entries[p.entryId];
    pop.append(...[el('div', { class: 'row' }, el('b', { class: 'grow', text: p.title + (p.gm ? ' (DM only)' : '') }), el('button', { class: 'small ghost', text: '✕', 'aria-label': 'Close', onclick: () => pop.remove() })),
      p.text ? el('div', { style: 'white-space:pre-wrap;font-size:.82rem;margin:6px 0', text: p.text }) : null,
      el('div', { class: 'row', style: 'gap:5px;flex-wrap:wrap' }, entry ? el('button', { class: 'small', text: '📓 Open "' + entry.title + '"', onclick: () => { pop.remove(); selectTab('journal'); setTimeout(() => { try { openEntry(p.entryId); } catch (e) { } }, 60); } }) : null,
        isGM() ? el('button', { class: 'small', text: 'Edit', onclick: () => { pop.remove(); editPin(m, p); } }) : null,
        isGM() ? el('button', { class: 'small ghost danger', text: 'Delete', onclick: () => { pop.remove(); request({ type: 'pin.delete', mapId: m.id, id: p.id }); } }) : null)].filter(Boolean));
    $('#stage').append(pop);
  }
  function editPin(m, p) {
    const { m: box, close } = subModal(p.id ? 'Edit pin' : 'New pin'); const title = el('input', { value: p.title || '', placeholder: 'Back door · locked', style: 'width:100%' });
    const text = el('textarea', { rows: 3, style: 'width:100%', placeholder: 'Notes (optional)', value: p.text || '' }); const gm = el('input', { type: 'checkbox', checked: p.gm !== false && !!(p.gm || !p.id) });
    const entries = Object.values((S.journal && S.journal.entries) || {}); const ent = el('select', null, el('option', { value: '', text: '— no journal entry —' }), ...entries.map(e => el('option', { value: e.id, text: e.title, selected: e.id === p.entryId })));
    const col = el('input', { type: 'color', value: p.color || '#ff3344' });
    box.append(el('label', { class: 'cfld' }, el('span', { text: 'Title' }), title), el('label', { class: 'cfld' }, el('span', { text: 'Notes' }), text), el('label', { class: 'cfld' }, el('span', { text: 'Link to journal entry' }), ent),
      el('div', { class: 'row', style: 'margin-top:6px' }, el('label', { class: 'row' }, gm, 'DM only'), el('label', { class: 'row' }, 'Colour', col)),
      el('div', { class: 'row', style: 'margin-top:10px' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: close }),
        el('button', { class: 'primary', text: 'Save', onclick: () => { request({ type: 'pin.set', mapId: m.id, pin: Object.assign({}, p, { title: title.value || 'Pin', text: text.value, gm: gm.checked, entryId: ent.value, color: col.value }) }); close(); } })));
    setTimeout(() => title.focus(), 0);
  }

  // ---- waypoint ruler: click to add points, Esc or click the last point to finish ----
  let wp = null;
  function waypointDown(w, e) {
    const m = activeMap(); if (!m) return; const p = { x: w.x, y: w.y };
    if (!wp || wp.done) { wp = { pts: [p], cur: p, done: false }; draw(); return; }
    const last = wp.pts[wp.pts.length - 1]; if (Math.hypot(p.x - last.x, p.y - last.y) < 8 / view().z || e.detail >= 2) { wp.done = true; const ref = wp; setTimeout(() => { if (wp === ref) { wp = null; draw(); } }, 4000); draw(); return; }
    wp.pts.push(p); draw();
  }
  function drawWaypoints(m, v) {
    if (!wp) return; const pts = wp.done ? wp.pts : wp.pts.concat([wp.cur]); let tot = 0; for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
    const metres = Math.round(tot / m.grid.size * N.scaleOf(m) * 10) / 10; const col = hexCol(TH.t, '#ffb000');
    ctx.save(); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 3 / v.z; ctx.setLineDash([10 / v.z, 6 / v.z]); ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); for (const p of pts.slice(1)) ctx.lineTo(p.x, p.y); ctx.stroke(); ctx.setLineDash([]);
    for (const p of wp.pts) { ctx.beginPath(); ctx.arc(p.x, p.y, 5 / v.z, 0, Math.PI * 2); ctx.fill(); }
    const end = pts[pts.length - 1]; const t = selected && m.tokens[selected]; const b = t ? moveBudget(t) : null;
    const lines = [metres + ' m · ' + (wp.pts.length - (wp.done ? 1 : 0)) + ' waypoint' + (wp.pts.length - (wp.done ? 1 : 0) === 1 ? '' : 's') + ' · ' + (Math.round(tot / m.grid.size * 10) / 10) + ' squares'];
    if (b && b.run) lines.push((t.name || 'Token') + ' runs ' + b.run + ' m/turn: ' + (b.left - metres >= 0 ? Math.round((b.left - metres) * 10) / 10 + ' m left' : Math.round((metres - b.left) * 10) / 10 + ' m too far'));
    if (!wp.done) lines.push('Click: add point · click it again or Esc: finish');
    ctx.font = 'bold ' + (15 / v.z) + 'px "Share Tech Mono", monospace'; const tw = Math.max(...lines.map(l => ctx.measureText(l).width)); const lh = 19 / v.z;
    let bx = end.x + 12 / v.z, by = end.y - 22 / v.z; const bw = tw + 14 / v.z, bh = lh * lines.length + 8 / v.z;
    if ((bx + bw) * v.z + v.x > cv.clientWidth - 8) bx = end.x - 12 / v.z - bw; if ((by + bh) * v.z + v.y > cv.clientHeight - 8) by = end.y - 12 / v.z - bh;
    bx = Math.max((8 - v.x) / v.z, Math.min(bx, (cv.clientWidth - 8 - v.x) / v.z - bw)); by = Math.max((8 - v.y) / v.z, by);
    ctx.fillStyle = 'rgba(0,0,0,.85)'; ctx.fillRect(bx, by, bw, bh); ctx.strokeRect(bx, by, bw, bh);
    lines.forEach((l, i) => { ctx.fillStyle = i === 1 && b && b.left - metres < 0 ? '#ff3344' : i === 2 ? '#aaa' : col; ctx.fillText(l, bx + 7 / v.z, by + 17 / v.z + i * lh); });
    ctx.restore();
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && wp && !wp.done) { wp.done = true; const ref = wp; wp.pts.length > 1 ? setTimeout(() => { if (wp === ref) { wp = null; draw(); } }, 4000) : (wp = null); draw(); } });

  // ---- hook drawing into the map's draw and pointer handling ----
  const _drawFogAndFx = drawFogAndFx;
  drawFogAndFx = function (m, v, phase) {
    if (phase === 'fog') { drawDrawings(m, v, 'map'); _drawFogAndFx(m, v, phase); return; }
    drawDrawings(m, v, 'upper'); drawPins(m, v); drawWaypoints(m, v); _drawFogAndFx(m, v, phase); renderMapStrip();
  };
  const _extraToolDown = extraToolDown, _extraToolMove = extraToolMove, _extraToolUp = extraToolUp;
  extraToolDown = function (e, w, m) {
    $('#pinpop') && !e.target.closest('#pinpop') && $('#pinpop').remove();
    if (e.button === 0 && (tool === 'move' || tool === 'target')) { const p = pinAt(m, w.x, w.y); if (p) { showPin(m, p, e.offsetX, e.offsetY); return true; } }
    if (e.button !== 0) return _extraToolDown(e, w, m);
    if (tool === 'erase') { const d = hitDrawing(m, w.x, w.y); if (d) request({ type: 'draw.delete', mapId: m.id, id: d.id }); else toast('No drawing there' + (isGM() ? '' : ' that you made'), true); return true; }
    if (tool === 'pin') { if (isGM()) editPin(m, { x: w.x, y: w.y, gm: true }); return true; }
    if (tool === 'text') { subAsk('Text on the map', [{ label: 'Text', value: '' }, { label: 'Size', type: 'number', value: 28 }], (t, sz) => { if (t.trim()) request({ type: 'draw.add', mapId: m.id, d: { kind: 'text', pts: [w.x, w.y, w.x, w.y], text: t, size: Number(sz) || 28, color: drawStyle.color, layer: drawLayerFor() } }); }); return true; }
    if (['pen', 'line', 'rect', 'circle'].includes(tool)) { drawing = { kind: tool, pts: [w.x, w.y, w.x, w.y], layer: drawLayerFor() }; draw(); return true; }
    return _extraToolDown(e, w, m);
  };
  extraToolMove = function (w) {
    if (wp && !wp.done && tool === 'ruler') { wp.cur = { x: w.x, y: w.y }; draw(); }
    if (drawing) { if (drawing.kind === 'pen') { const p = drawing.pts; const lx = p[p.length - 2], ly = p[p.length - 1]; if (Math.hypot(w.x - lx, w.y - ly) > 2 / view().z) p.push(Math.round(w.x * 10) / 10, Math.round(w.y * 10) / 10); } else { drawing.pts[2] = w.x; drawing.pts[3] = w.y; } draw(); return true; }
    return _extraToolMove(w);
  };
  extraToolUp = function (e, m) {
    if (drawing) { const d = drawing; drawing = null; const p = d.pts; if (m && (p.length > 4 || Math.hypot(p[2] - p[0], p[3] - p[1]) > 3)) { if (p.length === 4 && d.kind === 'pen') p.push(p[2] + 0.1, p[3]); request({ type: 'draw.add', mapId: m.id, d: Object.assign({ color: drawStyle.color, width: drawStyle.width, fill: drawStyle.fill }, d) }); } draw(); return true; }
    return _extraToolUp(e, m);
  };

  // ---- the map strip (DM): every map, who is where, preview without moving players ----
  let stripKey = '', stripOpen = settings.mapStrip !== false;
  function renderMapStrip() {
    const st = $('#stage'); if (!st) return; let bar = $('#mapstrip');
    if (!S || !isGM() || isPhone()) { if (bar) bar.remove(); stripKey = ''; return; }
    const maps = Object.values(S.maps); const pm = S.playerMaps || {}; const players = Object.values(S.players).filter(p => !p.isGM);
    const key = JSON.stringify([maps.map(m => [m.id, m.name, !!m.img]), S.activeMapId, gmView, pm, players.map(p => p.id + p.name), stripOpen, [...(net.online || [])]]);
    if (bar && key === stripKey) return; stripKey = key;
    if (!bar) { bar = el('div', { id: 'mapstrip' }); st.append(bar); } bar.textContent = ''; bar.classList.toggle('closed', !stripOpen);
    bar.append(el('button', { class: 'small ghost stripToggle', text: stripOpen ? '▴ MAPS' : '▾ MAPS', title: 'Show or hide the map strip', onclick: () => { stripOpen = !stripOpen; settings.mapStrip = stripOpen; saveSettings(); stripKey = ''; renderMapStrip(); } }));
    if (!stripOpen) return;
    const viewing = activeMap(); const where = p => pm[p.id] && S.maps[pm[p.id]] ? pm[p.id] : S.activeMapId;
    for (const m of maps) {
      const here = players.filter(p => where(p) === m.id); const live = m.id === S.activeMapId; const isView = viewing && viewing.id === m.id;
      const thumb = el('div', { class: 'thumb', style: m.img ? 'background-image:url("' + m.img.replace(/"/g, '%22') + '")' : '' });
      const card = el('div', { class: 'mapcard' + (isView ? ' viewing' : '') + (live ? ' live' : ''), title: live ? 'The main map: everyone not split off is here' : 'Click to look at and set up this map. Players don\'t see it until you bring them.',
        onclick: e => { if (e.target.closest('button,.pchip')) return; gmView = live ? null : m.id; selected = null; renderAll(); draw(); },
        ondragover: e => { if ([...e.dataTransfer.types].includes('text/nct-player')) { e.preventDefault(); card.classList.add('drop'); } }, ondragleave: () => card.classList.remove('drop'),
        ondrop: e => { const pid = e.dataTransfer.getData('text/nct-player'); card.classList.remove('drop'); if (pid) { e.preventDefault(); request({ type: 'player.map', pid, mapId: m.id === S.activeMapId ? null : m.id }); } } },
        thumb, el('div', { class: 'mc-body' }, el('b', { text: m.name }),
          el('span', { class: 'mc-sub', text: (live ? '● MAIN · ' : '') + (here.length ? here.length + ' here' : 'nobody here') + (isView && !live ? ' · you are looking' : '') }),
          el('div', { class: 'pchips' }, ...here.map(p => el('span', { class: 'pchip' + ((net.online || new Set()).has(p.id) ? ' on' : ''), draggable: 'true', title: 'Drag ' + p.name + ' onto another map to move just them', style: '--pc:' + (p.color || '#8aa0c2'), text: p.name, ondragstart: e => { e.dataTransfer.setData('text/nct-player', p.id); e.dataTransfer.effectAllowed = 'move'; } })))),
        !live ? el('button', { class: 'small', text: 'Bring everyone', title: 'Make this the main map for all players', onclick: () => { gmView = null; request({ type: 'map.activate', id: m.id }); } }) : null);
      bar.append(card);
    }
    bar.append(el('button', { class: 'small newmap', text: '+ NEW MAP', onclick: () => { selectTab('maps'); } }));
    if (players.length) bar.append(el('span', { class: 'dim striphint', text: 'Drag a player onto a map to split them off' }));
  }

  // ---- the map settings (Maps tab) ----
  function mapSettingsBox(m, up) {
    const g = m.grid; const sq = v => Math.round(v / g.size * 10) / 10; const box = el('div', { class: 'mapset' });
    const fld = (label, input) => el('label', { class: 'cfld' }, el('span', { text: label }), input);
    const wSq = el('input', { type: 'number', min: 1, max: 400, step: 1, value: sq(m.w) }), hSq = el('input', { type: 'number', min: 1, max: 400, step: 1, value: sq(m.h) });
    const resize = () => up({ w: Math.round((Number(wSq.value) || 1) * g.size), h: Math.round((Number(hSq.value) || 1) * g.size) }); wSq.onchange = resize; hSq.onchange = resize;
    const scale = el('input', { type: 'number', min: 0.1, step: 0.5, value: N.scaleOf(m), onchange: e => up({ scale: Number(e.target.value) || 2 }) });
    const cell = el('input', { type: 'number', min: 10, max: 400, step: 1, value: g.size, onchange: e => up({ grid: { size: Number(e.target.value) || 70 } }) });
    const type = g.type || 'square'; const tbtn = (k, l) => el('button', { class: 'small' + (type === k ? ' primary' : ''), text: l, onclick: () => up({ grid: { type: k } }) });
    const chk = (label, val, fn, title) => el('label', { class: 'row', title: title || '' }, el('input', { type: 'checkbox', checked: !!val, onchange: e => fn(e.target.checked) }), label);
    box.append(el('div', { class: 'section-h', text: 'MAP SETTINGS' + (gmView ? ' · PREVIEW (players don\'t see this map)' : '') }),
      fld('Name', el('input', { value: m.name, onchange: e => up({ name: e.target.value }) })),
      el('div', { class: 'mapgrid2' }, fld('Width (squares)', wSq), fld('Height (squares)', hSq), fld('One square = (metres)', scale), fld('Square size (px)', cell)),
      el('div', { class: 'cfld' }, el('span', { text: 'Grid type' }), el('div', { class: 'row', style: 'gap:4px' }, tbtn('square', 'SQUARE'), tbtn('hex', 'HEX'), tbtn('none', 'NONE'))),
      chk('Snap tokens to the grid', g.snap !== false, v => up({ grid: { snap: v } })),
      el('div', { class: 'row' }, chk('Show grid', g.show, v => up({ grid: { show: v } })), el('div', { class: 'grow' }),
        el('input', { type: 'color', value: g.color || TH.p, title: 'Grid colour', onchange: e => up({ grid: { color: e.target.value } }), style: 'width:36px;height:26px;padding:0' }),
        el('input', { type: 'range', min: 0.05, max: 1, step: 0.05, value: g.alpha, onchange: e => up({ grid: { alpha: Number(e.target.value) } }), title: 'Grid opacity', style: 'width:90px' })),
      el('div', { class: 'mapgrid2' }, fld('Grid shift ←→ (px)', el('input', { type: 'number', value: g.ox, onchange: e => up({ grid: { ox: Number(e.target.value) || 0 } }) })), fld('Grid shift ↑↓ (px)', el('input', { type: 'number', value: g.oy, onchange: e => up({ grid: { oy: Number(e.target.value) || 0 } }) }))),
      chk('Fog of war', m.fog && m.fog.on, v => request({ type: 'map.update', id: m.id, patch: { fog: { on: v, rects: (m.fog && m.fog.rects) || [] } } }), 'Players only see what you reveal (🌫 tool)'),
      chk('Walls block sight', m.los, v => request({ type: 'map.update', id: m.id, patch: { los: v } }), 'Draw walls with the 🧱 tool'),
      el('div', { class: 'row' }, el('span', { class: 'grow', text: 'Background colour' }), el('input', { type: 'color', value: m.bg || '#0b0f1a', onchange: e => up({ bg: e.target.value }), style: 'width:36px;height:26px;padding:0' })),
      el('button', { class: 'pink', style: 'width:100%;margin-top:6px', text: '⊞ ALIGN MAP IMAGE TO GRID', disabled: !m.img, title: m.img ? 'For a map picture that already has a grid drawn on it' : 'Give the map a picture first', onclick: () => startAlign(m) }),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:5px;margin-top:6px' },
        el('button', { class: 'small', text: m.img ? '🖼 Change picture' : '🖼 Add picture', onclick: () => pickImage(4096, (url, w, h) => up({ img: url, w, h })) }),
        m.img ? el('button', { class: 'small', text: 'Fit map to picture', title: 'Set the map size to the picture\'s size', onclick: () => { const im = getImg(m.img); if (im && im.naturalWidth) up({ w: im.naturalWidth, h: im.naturalHeight }); else toast('Picture still loading, try again', true); } }) : null,
        m.img ? el('button', { class: 'small ghost', text: 'Remove picture', onclick: () => up({ img: '' }) }) : null,
        el('button', { class: 'small', text: '⧉ Duplicate map', onclick: () => request({ type: 'map.add', name: m.name + ' (copy)', w: m.w, h: m.h, dupOf: m.id }) }),
        el('button', { class: 'small', text: '📐 Exact size…', onclick: () => openMapSize(m) }),
        el('button', { class: 'small ghost', text: 'Use as default for new maps', title: 'New maps get this map\'s square size in metres, grid type, snapping, fog and walls settings', onclick: () => { request({ type: 'map.defaults', d: { scale: N.scaleOf(m), gridType: g.type || 'square', snap: g.snap !== false, fog: !!(m.fog && m.fog.on), los: !!m.los } }); toast('New maps will start like this one'); } })),
      el('div', { class: 'dim', style: 'font-size:.72rem;margin-top:6px', text: 'Layers (left bar): MAP holds background art and stays put while you work with tokens; DM is only visible to you. Put a picture on a layer by picking the layer first, or drop an image on the map.' }));
    return box;
  }

  // ---- align to grid: drag a box over N × N of the picture's own squares, nudge, apply ----
  let align = null;
  function startAlign(m) {
    if (isPhone()) selectTab('map'); gmView = m.id === S.activeMapId ? null : m.id; setTool('move');
    align = { m, step: 1, n: 3, box: null, size: m.grid.size, ox: m.grid.ox || 0, oy: m.grid.oy || 0, hideGrid: true };
    renderAlignBar(); draw(); toast('Drag a box over 3 × 3 of the squares drawn on the picture');
  }
  function renderAlignBar() {
    let bar = $('#alignbar'); if (!align) { if (bar) bar.remove(); return; }
    if (!bar) { bar = el('div', { id: 'alignbar', class: 'frame' }); $('#stage').append(bar); } bar.textContent = ''; const a = align;
    const nudge = (k, d) => el('button', { class: 'small', text: k, onclick: () => { if (d.size) a.size = Math.max(5, Math.round((a.size + d.size) * 100) / 100); if (d.ox) a.ox += d.ox; if (d.oy) a.oy += d.oy; renderAlignBar(); draw(); } });
    if (a.step === 1) bar.append(el('b', { text: '⊞ ALIGN 1/3' }), el('span', { text: 'Drag a box over' }), el('input', { type: 'number', min: 1, max: 20, value: a.n, style: 'width:52px', onchange: e => { a.n = Math.max(1, Number(e.target.value) || 3); } }), el('span', { text: '× that many squares on the picture (more = more accurate)' }), el('button', { class: 'small ghost', text: 'Cancel', onclick: () => { align = null; renderAlignBar(); draw(); } }));
    else if (a.step === 2) bar.append(el('b', { text: '⊞ ALIGN 2/3' }), el('span', { class: 'dim', text: 'Nudge until the red lines sit on the picture\'s lines:' }),
      nudge('◀', { ox: -1 }), nudge('▶', { ox: 1 }), nudge('▲', { oy: -1 }), nudge('▼', { oy: 1 }), nudge('− size', { size: -0.25 }), nudge('+ size', { size: 0.25 }),
      el('span', { class: 'mono', text: a.size + ' px' }), el('button', { class: 'small primary', text: 'Next ▸', onclick: () => { a.step = 3; renderAlignBar(); } }), el('button', { class: 'small ghost', text: 'Cancel', onclick: () => { align = null; renderAlignBar(); draw(); } }));
    else { const m = a.m; bar.append(el('b', { text: '⊞ ALIGN 3/3' }), el('span', { text: 'Square ' + a.size + ' px · ' + Math.round(m.w / a.size * 10) / 10 + ' × ' + Math.round(m.h / a.size * 10) / 10 + ' squares' }),
      el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: a.hideGrid, onchange: e => { a.hideGrid = e.target.checked; } }), 'Hide the app grid (the picture has one)'),
      el('button', { class: 'small primary', text: 'APPLY', onclick: () => { request({ type: 'map.update', id: m.id, patch: { grid: { size: a.size, ox: Math.round(((a.ox % a.size) + a.size) % a.size * 100) / 100, oy: Math.round(((a.oy % a.size) + a.size) % a.size * 100) / 100, show: !a.hideGrid, type: 'square' } } }); align = null; renderAlignBar(); toast('Grid aligned'); } }),
      el('button', { class: 'small ghost', text: '◂ Back', onclick: () => { a.step = 2; renderAlignBar(); } })); }
  }
  // align: drawing its box and preview grid, catching the drag
  const _drawFogAndFx2 = drawFogAndFx;
  drawFogAndFx = function (m, v, phase) {
    _drawFogAndFx2(m, v, phase); if (phase !== 'fx' || !align || align.m.id !== m.id) return; const a = align;
    ctx.save(); if (a.box) { const r = normRect(a.box); ctx.strokeStyle = '#ffb000'; ctx.fillStyle = 'rgba(255,176,0,.12)'; ctx.lineWidth = 2 / v.z; ctx.setLineDash([8 / v.z, 5 / v.z]); ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeRect(r.x, r.y, r.w, r.h); }
    if (a.step >= 2) { ctx.strokeStyle = 'rgba(255,51,68,.9)'; ctx.lineWidth = 1.5 / v.z; ctx.setLineDash([]); ctx.beginPath(); const ox = ((a.ox % a.size) + a.size) % a.size, oy = ((a.oy % a.size) + a.size) % a.size;
      for (let x = ox; x <= m.w; x += a.size) { ctx.moveTo(x, 0); ctx.lineTo(x, m.h); } for (let y = oy; y <= m.h; y += a.size) { ctx.moveTo(0, y); ctx.lineTo(m.w, y); } ctx.stroke(); }
    ctx.restore();
  };
  const _groupDown = groupDown, _groupMove = groupMove, _groupUp = groupUp;
  groupDown = function (e, w, m) { if (align && align.step === 1 && e.button === 0) { align.box = { x1: w.x, y1: w.y, x2: w.x, y2: w.y, on: true }; draw(); return true; } return _groupDown(e, w, m); };
  groupMove = function (w) { if (align && align.box && align.box.on) { align.box.x2 = w.x; align.box.y2 = w.y; draw(); return true; } return _groupMove(w); };
  groupUp = function (e, m) {
    if (align && align.box && align.box.on) { align.box.on = false; const r = normRect(align.box); if (r.w > 10 && r.h > 10) { const sz = Math.round((r.w + r.h) / 2 / align.n * 100) / 100; align.size = sz; align.ox = r.x; align.oy = r.y; align.step = 2; renderAlignBar(); toast('Now nudge the red grid until it matches'); } draw(); return true; }
    return _groupUp(e, m);
  };

  // ---- drop an image file on the map: background, token or map art ----
  cv.addEventListener('dragover', e => { if ([...e.dataTransfer.types].includes('Files') && isGM()) { e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; } });
  cv.addEventListener('drop', e => {
    const f = e.dataTransfer.files && e.dataTransfer.files[0]; if (!f || !/^image\//.test(f.type) || !isGM()) return; e.preventDefault();
    const r = cv.getBoundingClientRect(); const w = toWorld(e.clientX - r.left, e.clientY - r.top); const m = activeMap();
    const { m: box, close } = subModal('Use this picture as…');
    const go = async (kind) => { close(); try { const im = await loadImage(f, kind === 'bg' ? 4096 : kind === 'art' ? 2048 : 256);
      if (kind === 'bg') { if (!m) request({ type: 'map.add', name: f.name.replace(/\.[^.]+$/, ''), img: im.url, w: im.w, h: im.h, grid: Math.max(30, Math.round(Math.max(im.w, im.h) / 30)) }); else request({ type: 'map.update', id: m.id, patch: { img: im.url, w: im.w, h: im.h } }); toast('Map picture set. Use "Align map image to grid" if it has its own grid.'); }
      else if (!m) toast('Make a map first', true);
      else if (kind === 'token') placeToken({ name: f.name.replace(/\.[^.]+$/, '').slice(0, 40), color: '#ff2a6d', img: im.url, _at: w, layer: curLayer === 'map' ? undefined : curLayer === 'gm' ? 'gm' : undefined });
      else { const sqW = Math.max(1, Math.round(im.w / m.grid.size)), sqH = Math.max(1, Math.round(im.h / m.grid.size)); request({ type: 'token.add', mapId: m.id, token: { name: f.name.slice(0, 40), img: im.url, x: w.x - sqW * m.grid.size / 2, y: w.y - sqH * m.grid.size / 2, size: 1, w: sqW, h: sqH, layer: 'map', color: '#333333' } }); }
    } catch (er) { toast('Could not read that image', true); } };
    box.append(el('div', { class: 'col', style: 'gap:6px' }, el('button', { class: 'primary', text: '🗺 Map background' + (m && m.img ? ' (replace)' : ''), onclick: () => go('bg') }), el('button', { text: '🪙 Token here', onclick: () => go('token') }), el('button', { text: '🧱 Map art here (on the map layer)', onclick: () => go('art') })));
  });
