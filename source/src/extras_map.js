  // ================= FOG OF WAR, WALLS & SIGHT LINES, BLASTS =================
  const hexCol = (c, f) => (typeof c === 'string' && c[0] === '#') ? c : f;
  let fogDrag = null, wallStart = null, mouseW = null, pendingArea = null, blasts = [];
  let losCache = { key: '', polys: [] };
  const fogCv = document.createElement('canvas'), losCv = document.createElement('canvas');
  function fogOf(m) { return m && m.fog && m.fog.on ? m.fog : null; }
  function revealedAt(m, x, y) { const f = fogOf(m); if (!f) return true; let r = false; for (const q of f.rects) if (x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) r = !q.hide; return r; }
  function isPartyToken(t) { const sh = t.sheetId && S.sheets[t.sheetId]; return !!(sh && sh.ownerId); }
  // what a point can see: cast rays at every wall corner, stop at the nearest wall
  function visPoly(m, ox, oy) {
    const segs = (m.walls || []).concat([[0, 0, m.w, 0], [m.w, 0, m.w, m.h], [m.w, m.h, 0, m.h], [0, m.h, 0, 0]]);
    const angs = []; for (const s of segs) for (const [px, py] of [[s[0], s[1]], [s[2], s[3]]]) { const a = Math.atan2(py - oy, px - ox); angs.push(a - 0.0005, a, a + 0.0005); }
    const pts = [];
    for (const a of angs) {
      const dx = Math.cos(a), dy = Math.sin(a); let best = Infinity;
      for (const s of segs) { const sx = s[2] - s[0], sy = s[3] - s[1]; const den = dx * sy - dy * sx; if (Math.abs(den) < 1e-9) continue;
        const t = ((s[0] - ox) * sy - (s[1] - oy) * sx) / den, u = ((s[0] - ox) * dy - (s[1] - oy) * dx) / den; if (t > 0 && u >= 0 && u <= 1 && t < best) best = t; }
      if (best < Infinity) pts.push([a, ox + dx * best, oy + dy * best]);
    }
    pts.sort((p, q) => p[0] - q[0]); return pts.map(p => [p[1], p[2]]);
  }
  function losPolys(m) {
    if (!m.los || !(m.walls || []).length) return null;
    const viewers = Object.values(m.tokens).filter(isPartyToken); const key = m.id + '|' + JSON.stringify(m.walls).length + '|' + (m.walls || []).length + '|' + viewers.map(t => t.id + t.x + ',' + t.y + ',' + t.size).join(';');
    if (losCache.key !== key) { const g = m.grid.size; losCache = { key, polys: viewers.map(t => visPoly(m, t.x + t.size * g / 2, t.y + t.size * g / 2)) }; }
    return losCache.polys;
  }
  function inPoly(poly, x, y) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (((yi > y) !== (yj > y)) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
  function seenToken(m, t) {
    if (isGM() || isPartyToken(t)) return true;
    const p = t.size * m.grid.size, cx = t.x + p / 2, cy = t.y + p / 2;
    if (!revealedAt(m, cx, cy)) return false;
    const polys = losPolys(m); if (!polys) return true; if (!polys.length) return false;
    return polys.some(pl => inPoly(pl, cx, cy));
  }
  function addBlast(f) { blasts.push(Object.assign({ t0: performance.now() }, f)); draw(); }
  function drawFogAndFx(m, v, phase) {
    if (phase !== 'fx') {
    const f = fogOf(m), polys = losPolys(m), gm = isGM();
    const prep = (c) => { if (c.width !== cv.width || c.height !== cv.height) { c.width = cv.width; c.height = cv.height; } const x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, c.width, c.height); return x; };
    const worldT = x => x.setTransform(DPR * v.z, 0, 0, DPR * v.z, DPR * v.x, DPR * v.y);
    if (polys && !gm) { // out of sight: darkened, enemies there are not shown
      const x = prep(losCv); x.fillStyle = 'rgba(0,0,0,0.72)'; x.fillRect(0, 0, losCv.width, losCv.height); worldT(x); x.globalCompositeOperation = 'destination-out';
      for (const pl of polys) { if (pl.length < 3) continue; x.beginPath(); x.moveTo(pl[0][0], pl[0][1]); for (const p of pl) x.lineTo(p[0], p[1]); x.closePath(); x.fill(); }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(losCv, 0, 0); ctx.restore();
    }
    if (f) { // fog: black where the DM hasn't revealed (the DM sees it as a dark tint)
      const x = prep(fogCv); x.fillStyle = '#000'; x.fillRect(0, 0, fogCv.width, fogCv.height); worldT(x);
      for (const q of f.rects) { x.globalCompositeOperation = q.hide ? 'source-over' : 'destination-out'; x.fillStyle = '#000'; x.fillRect(q.x, q.y, q.w, q.h); }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = gm ? 0.5 : 1; ctx.drawImage(fogCv, 0, 0); ctx.restore();
    }
    if (gm && (tool === 'wall' || tool === 'fog' || (m.walls || []).length && m.los)) { // walls, for the DM
      ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#ff3344'; ctx.lineWidth = 4 / v.z; ctx.globalAlpha = tool === 'wall' ? 0.95 : 0.45;
      ctx.beginPath(); for (const w of m.walls || []) { ctx.moveTo(w[0], w[1]); ctx.lineTo(w[2], w[3]); } ctx.stroke();
      if (tool === 'wall' && wallStart && mouseW) { ctx.setLineDash([8 / v.z, 6 / v.z]); ctx.beginPath(); ctx.moveTo(wallStart.x, wallStart.y); const p = snapPt(m, mouseW); ctx.lineTo(p.x, p.y); ctx.stroke(); }
      ctx.restore();
    }
    }
    if (phase === 'fog') return;
    if (fogDrag) { ctx.save(); const r = normRect(fogDrag); ctx.fillStyle = fogDrag.hide ? 'rgba(0,0,0,.55)' : 'rgba(255,255,255,.12)'; ctx.strokeStyle = hexCol(TH.t, '#ffb000'); ctx.lineWidth = 2 / v.z; ctx.setLineDash([8 / v.z, 5 / v.z]); ctx.fillRect(r.x, r.y, r.w, r.h); ctx.strokeRect(r.x, r.y, r.w, r.h); ctx.restore(); }
    if (tool === 'blast' && pendingArea && mouseW) { // where the explosive will land
      const r = pendingArea.radius * m.grid.size / 2; ctx.save(); ctx.fillStyle = 'rgba(255,51,68,.18)'; ctx.strokeStyle = '#ff3344'; ctx.lineWidth = 2 / v.z; ctx.setLineDash([10 / v.z, 6 / v.z]);
      ctx.beginPath(); ctx.arc(mouseW.x, mouseW.y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.restore();
    }
    const now = performance.now(); blasts = blasts.filter(b => now - b.t0 < 2600 && b.mapId === m.id);
    for (const b of blasts) { const k = (now - b.t0) / 2600; const col = b.kind === 'suppress' ? hexCol(TH.t, '#ffb000') : '#ff3344';
      ctx.save(); ctx.globalAlpha = (1 - k) * 0.55; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * Math.min(1, 0.4 + k * 2), 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1 - k; ctx.strokeStyle = col; ctx.lineWidth = 3 / v.z; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    if (blasts.length) requestAnimationFrame(draw);
  }
  function normRect(d) { return { x: Math.min(d.x1, d.x2), y: Math.min(d.y1, d.y2), w: Math.abs(d.x2 - d.x1), h: Math.abs(d.y2 - d.y1) }; }
  function snapPt(m, p) { const g = m.grid; if (!g.show || g.size < 8) return { x: p.x, y: p.y }; return { x: snap(p.x, g.size, g.ox || 0), y: snap(p.y, g.size, g.oy || 0) }; }
  function setFog(m, fog) { request({ type: 'map.update', id: m.id, patch: { fog } }); }
  function setWalls(m, walls, los) { const patch = { walls }; if (los !== undefined) patch.los = los; request({ type: 'map.update', id: m.id, patch }); }
  function extraToolDown(e, w, m) {
    if (tool === 'blast') {
      if (!pendingArea) { toast('Pick a grenade or launcher in the attack window first', true); setTool('move'); return true; }
      const pa = pendingArea; pendingArea = null; request({ type: 'attack.area', mapId: m.id, attackerToken: pa.tokenId, weapon: pa.wi, x: w.x, y: w.y, radius: pa.radius });
      setTool('move'); if (curTab !== 'chat') flashChat(); return true;
    }
    if (!isGM() || e.button !== 0) return false;
    if (tool === 'fog') { const p = snapPt(m, w); fogDrag = { x1: p.x, y1: p.y, x2: p.x, y2: p.y, hide: e.shiftKey }; draw(); return true; }
    if (tool === 'wall') {
      if (e.shiftKey) { // remove the wall nearest the click
        const walls = (m.walls || []).slice(); let bi = -1, bd = 14 / view().z;
        walls.forEach((s, i) => { const sx = s[2] - s[0], sy = s[3] - s[1]; const L = sx * sx + sy * sy || 1; const t = Math.max(0, Math.min(1, ((w.x - s[0]) * sx + (w.y - s[1]) * sy) / L)); const d = Math.hypot(w.x - (s[0] + t * sx), w.y - (s[1] + t * sy)); if (d < bd) { bd = d; bi = i; } });
        if (bi >= 0) { walls.splice(bi, 1); setWalls(m, walls); } return true;
      }
      const p = snapPt(m, w);
      if (wallStart && Math.hypot(p.x - wallStart.x, p.y - wallStart.y) < 3) { wallStart = null; draw(); return true; } // same spot twice: stop
      if (wallStart) setWalls(m, (m.walls || []).concat([[wallStart.x, wallStart.y, p.x, p.y]]), m.los === undefined ? true : undefined);
      wallStart = p; draw(); return true;
    }
    return false;
  }
  function extraToolMove(w) {
    mouseW = w; if (groupMove(w)) return true;
    if (fogDrag) { const m = activeMap(); const p = m ? snapPt(m, w) : w; fogDrag.x2 = p.x; fogDrag.y2 = p.y; draw(); return true; }
    if ((tool === 'wall' && wallStart) || (tool === 'blast' && pendingArea)) draw();
    return false;
  }
  function extraToolUp(e, m) {
    if (groupUp(e, m)) return true;
    if (!fogDrag) return false;
    const r = normRect(fogDrag); const hide = fogDrag.hide; fogDrag = null;
    if (m && r.w > 4 && r.h > 4) { const f = m.fog || { on: false, rects: [] }; setFog(m, { on: true, rects: (f.rects || []).concat([Object.assign(r, { hide })]) }); }
    draw(); return true;
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { if (wallStart) { wallStart = null; draw(); } if (pendingArea) { pendingArea = null; setTool('move'); toast('Explosive cancelled'); } } });
  // the DM's fog & walls bar, shown while one of those tools is picked
  function renderFogBar() {
    let bar = $('#fogbar'); const m = activeMap();
    if (!S || !isGM() || !m || !['fog', 'wall'].includes(tool)) { if (bar) bar.remove(); return; }
    if (!bar) { bar = el('div', { id: 'fogbar', class: 'frame' }); $('#stage').append(bar); }
    const f = m.fog || { on: false, rects: [] }; bar.textContent = '';
    const b = (t, fn, on, title) => el('button', { class: 'small' + (on ? ' primary' : ''), text: t, title: title || '', onclick: () => { fn(); setTimeout(renderFogBar, 120); } });
    if (tool === 'fog') bar.append(el('b', { text: '🌫 FOG' }),
      b('Fog ' + (f.on ? 'ON' : 'OFF'), () => setFog(m, { on: !f.on, rects: f.rects || [] }), f.on, 'Players only see the areas you reveal'),
      b('Hide all', () => setFog(m, { on: true, rects: [] })), b('Reveal all', () => setFog(m, { on: true, rects: [{ x: 0, y: 0, w: m.w, h: m.h }] })),
      b('Undo', () => setFog(m, { on: f.on, rects: (f.rects || []).slice(0, -1) })),
      el('span', { class: 'dim', text: 'Drag to reveal · Shift+drag to hide' }));
    else bar.append(el('b', { text: '🧱 WALLS' }),
      b('Sight lines ' + (m.los ? 'ON' : 'OFF'), () => setWalls(m, m.walls || [], !m.los), m.los, 'Walls block what players can see'),
      b('Undo', () => setWalls(m, (m.walls || []).slice(0, -1))), b('Clear all', () => askConfirm('Remove all walls?', 'Every wall on this map is removed.', 'Remove', () => setWalls(m, []))),
      el('span', { class: 'dim', text: 'Click corner to corner · Shift+click removes · Esc stops' }));
  }
  $$('#tools button[data-tool]').forEach(b => b.addEventListener('click', () => { wallStart = null; fogDrag = null; if (b.dataset.tool !== 'blast' && pendingArea) pendingArea = null; renderFogBar(); draw(); }));
