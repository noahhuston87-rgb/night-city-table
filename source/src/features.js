  // ================= THEMES & SETTINGS (look of cyberpunk2020character.com) =================
  const BASIC_THEMES = {
    'dataterm': { p: '#ff2a2a', s: '#ff6b6b', t: '#ffb000', d: '#3a0000', bg: '#140303', label: 'DATATERM RED' },
    'retro-green': { p: '#00ff00', s: '#00aa00', d: '#004400', bg: '#0d1a0d', label: 'TERMINAL GREEN' },
    'neon-amber': { p: '#ffaa00', s: '#aa7700', d: '#443300', bg: '#1a150d', label: 'B33H1VE' },
    'cyber-cyan': { p: '#00ffff', s: '#00aaaa', d: '#004444', bg: '#0d1a1a', label: 'CYBER CYAN' },
    'retro-red': { p: '#ff3333', s: '#aa2222', d: '#440000', bg: '#1a0d0d', label: 'BLEEDING EDGE' },
    'neon-purple': { p: '#cc66ff', s: '#9944cc', d: '#330044', bg: '#150d1a', label: 'NEON NIGHTS' },
    'retro-blue': { p: '#3399ff', s: '#2266aa', d: '#002244', bg: '#0d121a', label: 'ELECTRIC BLUE' },
    'clean-white': { p: '#ffffff', s: '#aaaaaa', d: '#444444', bg: '#1a1a1a', label: 'CLEAN WHITE' },
    'hot-pink': { p: '#ff69b4', s: '#cc5599', d: '#441133', bg: '#1a0d15', label: 'HOT PINK' },
    'toxic-yellow': { p: '#ffff00', s: '#aaaa00', d: '#444400', bg: '#1a1a0d', label: 'TOXIC YELLOW' },
    'matrix-green': { p: '#39ff14', s: '#2eb810', d: '#1a4d0a', bg: '#0a1a05', label: 'MATRIX' }
  };
  const CUSTOM_THEMES = {
    'night-city-neon': { p: '#ff00ff', s: '#00ffff', t: '#ffff00', d: '#1a0033', bg: '#0a0014', label: 'NIGHT CITY NEON' },
    'arasaka-corporate': { p: '#ff0040', s: '#ffffff', t: '#cccccc', d: '#330011', bg: '#0d0005', label: 'ARASAKA CORP' },
    'militech-tactical': { p: '#00ff00', s: '#ff6600', t: '#ffcc00', d: '#1a2200', bg: '#0a0f05', label: 'MILITECH OPS' },
    'netrunner-ice': { p: '#00ffff', s: '#0088ff', t: '#ffffff', d: '#002244', bg: '#000a14', label: 'NETRUNNER ICE' },
    'trauma-team': { p: '#ff3333', s: '#ffffff', t: '#00ff00', d: '#440000', bg: '#0f0505', label: 'TRAUMA TEAM' },
    'johnny-silverhand': { p: '#ffaa00', s: '#ff3333', t: '#ffffff', d: '#332200', bg: '#0f0a00', label: 'SILVERHAND' },
    'maelstrom-chrome': { p: '#ff3300', s: '#cccccc', t: '#ff0000', d: '#331100', bg: '#0a0500', label: 'MAELSTROM' },
    'tyger-claws': { p: '#ff66ff', s: '#00ff88', t: '#ffff00', d: '#330033', bg: '#0a000a', label: 'TYGER CLAWS' },
    'valentinos': { p: '#ff0066', s: '#ffcc00', t: '#ffffff', d: '#330022', bg: '#0f0008', label: 'VALENTINOS' },
    'voodoo-boys': { p: '#00ffaa', s: '#ff00ff', t: '#ffff00', d: '#003322', bg: '#000a08', label: 'VOODOO BOYS' },
    '6th-street': { p: '#ff6600', s: '#3366ff', t: '#ffffff', d: '#332200', bg: '#0a0500', label: '6TH STREET' },
    'synthwave-sunset': { p: '#ff6699', s: '#9933ff', t: '#ffcc00', d: '#330033', bg: '#0a0010', label: 'SYNTHWAVE' }
  };
  const SET_DEFAULT = { desktop: true, theme: 'dataterm', custom: { p: '#00ff00', s: '#00aa00', t: '#ffff00', d: '#004400', bg: '#0d1a0d' }, fontSize: 16, font: 'terminal', glow: true, crt: false, grid: true, round: false, side: 400, followDM: true };
  let settings = Object.assign({}, SET_DEFAULT, LS.get('nct-settings', {}));
  let TH = { p: '#00ff00', s: '#00aa00', t: '#ffff00', d: '#004400', bg: '#0d1a0d' };
  const saveSettings = () => LS.set('nct-settings', settings);
  function hexA(hex, a) { const n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')'; }
  function currentTheme() {
    if (S && S.theme && settings.followDM && !isGM()) return S.theme;
    if (settings.theme === 'custom') return settings.custom;
    return BASIC_THEMES[settings.theme] || CUSTOM_THEMES[settings.theme] || BASIC_THEMES['retro-green'];
  }
  function applyTheme() {
    const t = currentTheme();
    TH = { p: t.p, s: t.s || t.p, t: t.t || 'var(--t)', d: t.d || '#004400', bg: t.bg || '#0d1a0d' };
    const r = document.documentElement.style;
    r.setProperty('--p', TH.p); r.setProperty('--s', TH.s); r.setProperty('--t', TH.t); r.setProperty('--d', TH.d); r.setProperty('--bg', TH.bg);
    r.setProperty('--glow', hexA(TH.p, 0.4)); r.setProperty('--fs', settings.fontSize + 'px'); r.setProperty('--side', settings.side + 'px');
    const b = document.body.classList;
    b.toggle('desktop', settings.desktop !== false); drawSkyline(); renderDesk();
    b.toggle('clean-font', settings.font === 'clean'); b.toggle('no-glow', !settings.glow); b.toggle('crt', !!settings.crt); b.toggle('gridbg', !!settings.grid); b.toggle('round', !!settings.round);
    const mc = document.querySelector('meta[name=theme-color]'); if (mc) mc.setAttribute('content', TH.bg);
    if (!$('#table').classList.contains('hidden')) resizeCanvas();
  }
  function openSettings(tab) {
    const m = modal('Customization', true); m.classList.add('frame');
    const tabs = ['Themes', 'Create your own', 'Display']; tab = tab || 'Themes';
    m.append(el('div', { class: 'stabs' }, ...tabs.map(t => el('button', { class: t === tab ? 'on' : '', text: t, onclick: () => openSettings(t) }))));
    const set = (patch, followOff) => { Object.assign(settings, patch); if (followOff) settings.followDM = false; saveSettings(); applyTheme(); openSettings(tab); };
    if (tab === 'Themes') {
      if (S && isGM()) m.append(el('div', { class: 'sharebox' }, 'Your look is saved on this computer. Share it to make it the look for everyone at the table (players can still pick their own).',
        el('div', { class: 'row', style: 'margin-top:8px' }, el('button', { class: 'primary grow', text: 'Share theme with players', onclick: () => { request({ type: 'meta', theme: currentTheme() }); toast('Theme shared with players'); } }),
          S.theme ? el('button', { text: 'Stop sharing', onclick: () => { request({ type: 'meta', theme: null }); toast('Players see their own themes again'); } }) : null)));
      if (S && !isGM() && S.theme) m.append(el('div', { class: 'sharebox' }, el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: settings.followDM, onchange: e => set({ followDM: e.target.checked }) }), "Use the DM's theme for this game")));
      const active = !(S && S.theme && settings.followDM && !isGM()) ? settings.theme : null;
      m.append(el('label', { text: 'Basic colors' }), el('div', { class: 'basicthemes' }, ...Object.entries(BASIC_THEMES).map(([k, t]) =>
        el('button', { class: k === active ? 'on' : '', style: 'color:' + t.p + ';border-color:' + t.p + (k === active ? ';background:' + hexA(t.p, 0.15) : ''), text: t.label, onclick: () => set({ theme: k }, true) }))));
      m.append(el('label', { text: 'Custom themes' }), el('div', { class: 'customthemes' }, ...Object.entries(CUSTOM_THEMES).map(([k, t]) =>
        el('button', { class: 'tcard' + (k === active ? ' on' : ''), style: 'color:' + t.p + ';border-color:' + hexA(t.p, k === active ? 1 : 0.4) + ';background:' + (k === active ? hexA(t.p, 0.12) : t.bg), onclick: () => set({ theme: k }, true) },
          t.label, el('div', { class: 'sw' }, ...[t.p, t.s, t.t].map(c => el('i', { style: 'background:' + c })))))));
    } else if (tab === 'Create your own') {
      const c = Object.assign({}, settings.custom);
      const pick = (k, label) => el('div', { class: 'setrow' }, el('span', { text: label }), el('input', { type: 'color', value: c[k], oninput: e => { c[k] = e.target.value; settings.custom = Object.assign({}, c); settings.theme = 'custom'; settings.followDM = false; saveSettings(); applyTheme(); } }));
      m.append(el('p', { class: 'dim', text: 'Pick your own colours. Changes show right away.' }),
        pick('p', 'Main colour (text, borders, glow)'), pick('s', 'Second colour (buttons, highlights)'), pick('t', 'Accent (criticals, warnings)'), pick('bg', 'Background tint'), pick('d', 'Dim colour (empty bars)'),
        el('div', { class: 'row' }, el('button', { text: 'Start from current theme', onclick: () => { settings.custom = Object.assign({}, TH); set({ theme: 'custom' }, true); } })));
    } else {
      const row = (label, ctrl) => el('div', { class: 'setrow' }, el('span', { text: label }), ctrl);
      m.append(
        row('Text size: ' + settings.fontSize + 'px', el('input', { type: 'range', min: 12, max: 22, step: 1, value: settings.fontSize, onchange: e => set({ fontSize: Number(e.target.value) }) })),
        row('Font', el('select', { onchange: e => set({ font: e.target.value }) }, el('option', { value: 'terminal', text: 'Terminal (like the character site)', selected: settings.font === 'terminal' }), el('option', { value: 'clean', text: 'Clean (easier to read)', selected: settings.font === 'clean' }))),
        row('Glow effects', el('input', { type: 'checkbox', checked: settings.glow, onchange: e => set({ glow: e.target.checked }) })),
        row('CRT scanlines', el('input', { type: 'checkbox', checked: settings.crt, onchange: e => set({ crt: e.target.checked }) })),
        row('Datatem look (window bars, skyline)', el('input', { type: 'checkbox', checked: settings.desktop !== false, onchange: e => set({ desktop: e.target.checked }) })),
        row('Grid background', el('input', { type: 'checkbox', checked: settings.grid, onchange: e => set({ grid: e.target.checked }) })),
        row('Rounded corners', el('input', { type: 'checkbox', checked: settings.round, onchange: e => set({ round: e.target.checked }) })),
        row('Side panel width: ' + settings.side + 'px (or drag its edge)', el('input', { type: 'range', min: 300, max: 760, step: 10, value: settings.side, onchange: e => set({ side: Number(e.target.value) }) })),
        el('div', { class: 'row', style: 'margin-top:12px' }, el('div', { class: 'grow' }), el('button', { class: 'danger', text: 'Reset everything', onclick: () => { settings = Object.assign({}, SET_DEFAULT); saveSettings(); applyTheme(); openSettings(tab); } })));
    }
  }
  $('#settingsBtn').onclick = () => openSettings();
  $('#homeSettings').onclick = () => openSettings();
  // drag the edge of the side panel to resize it
  (function () {
    const sp = $('#splitter'); let drag = null;
    sp.addEventListener('pointerdown', e => { drag = { x: e.clientX, w: settings.side }; sp.setPointerCapture(e.pointerId); });
    sp.addEventListener('pointermove', e => { if (!drag) return; settings.side = Math.max(300, Math.min(Math.round(innerWidth * 0.7), drag.w - (e.clientX - drag.x))); document.documentElement.style.setProperty('--side', settings.side + 'px'); resizeCanvas(); });
    sp.addEventListener('pointerup', () => { if (drag) { drag = null; saveSettings(); } });
  })();

  // ================= MUSIC & SOUND =================
  const vol = Object.assign({ music: 0.8, sfx: 0.9, mute: false }, LS.get('nct-vol', {}));
  const musicEl = new Audio(); musicEl.preload = 'auto';
  const srcCache = new Map(); // track id -> playable url
  let audioBlocked = false;
  function dataToBlobUrl(data) {
    const [head, b64] = String(data).split(','); const mime = (head.match(/data:([^;]+)/) || [])[1] || 'audio/mpeg';
    const bin = atob(b64); const arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return URL.createObjectURL(new Blob([arr], { type: mime }));
  }
  async function trackSrc(track) {
    if (!track) return null;
    if (track.url) return track.url;
    if (srcCache.has(track.id)) return srcCache.get(track.id);
    let data = null;
    if (role === 'host') { try { const rec = await DB.get(track.id, 'audio'); data = rec && rec.data; } catch (e) { } } // players keep sounds in memory only
    if (!data && role === 'client' && net.conn && net.conn.open) {
      data = await new Promise(res => { audioWaiters.set(track.id, res); net.conn.send({ t: 'audio.get', id: track.id }); setTimeout(() => { if (audioWaiters.has(track.id)) { audioWaiters.delete(track.id); res(null); } }, 120000); });
    }
    if (!data) return null;
    const u = dataToBlobUrl(data); srcCache.set(track.id, u); return u;
  }
  function tryPlay(a) { const p = a.play(); if (p && p.catch) p.catch(() => { audioBlocked = true; renderNowPlaying(); }); }
  // ---- YouTube and Spotify links: played through their own embedded players ----
  function streamKind(u) {
    u = String(u || '');
    let x = u.match(/(?:youtube\.com\/(?:watch\?[^#]*v=|embed\/|shorts\/|live\/)|youtu\.be\/|music\.youtube\.com\/watch\?[^#]*v=)([\w-]{11})/);
    const list = (u.match(/[?&]list=([\w-]+)/) || [])[1];
    if (x || (list && /youtube\.com/.test(u))) return { type: 'youtube', id: x ? x[1] : null, list: list || null };
    x = u.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)/) || u.match(/^spotify:(track|album|playlist|episode|show|artist):([A-Za-z0-9]+)/);
    if (x) return { type: 'spotify', kind: x[1], id: x[2], uri: 'spotify:' + x[1] + ':' + x[2] };
    return null;
  }
  // Spotify → YouTube, like Discord music bots: read the song names from Spotify, find each on YouTube.
  const canLookup = () => !!(window.nctDesktop && window.nctDesktop.fetchText);
  function parseLen(t) { const p = String(t || '').split(':').map(Number); if (p.some(isNaN)) return 0; return p.reduce((a, x) => a * 60 + x, 0); }
  async function spotifySongs(sk) {
    const html = await window.nctDesktop.fetchText('https://open.spotify.com/embed/' + sk.kind + '/' + sk.id);
    const m = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
    if (!m) throw new Error("Couldn't read that Spotify link");
    const e = JSON.parse(m[1]).props.pageProps.state.data.entity;
    if (Array.isArray(e.trackList) && e.trackList.length) return { name: e.name || e.title || 'Spotify ' + sk.kind, songs: e.trackList.map(t => ({ title: t.title, artist: t.subtitle || '', ms: t.duration || 0 })) };
    const artist = (e.artists || []).map(a => a.name).join(', ');
    return { name: (artist ? artist + ' – ' : '') + (e.title || e.name || 'Song'), songs: [{ title: e.title || e.name, artist, ms: e.duration || 0 }] };
  }
  async function youtubeFind(song) {
    const q = song.title + ' ' + song.artist + ' audio';
    const html = await window.nctDesktop.fetchText('https://www.youtube.com/results?search_query=' + encodeURIComponent(q));
    const parts = html.split('"videoRenderer":{"videoId":"').slice(1, 8);
    const found = parts.map(c => ({ v: c.slice(0, 11), d: parseLen((c.slice(0, 4000).match(/"lengthText":\{[^}]*?\}\},"simpleText":"([\d:]+)"/) || [])[1]) })).filter(x => /^[\w-]{11}$/.test(x.v));
    if (!found.length) return null;
    const want = (song.ms || 0) / 1000;
    if (want) { const close = found.find(x => x.d && Math.abs(x.d - want) <= 20); if (close) return close; }
    return found.find(x => x.d && x.d < 1200) || found[0];
  }
  async function spotifyToYouTube(sk, onProgress) {
    const info = await spotifySongs(sk);
    const songs = info.songs.slice(0, 100), queue = new Array(songs.length).fill(null);
    let next = 0, done = 0;
    const worker = async () => { while (next < songs.length) { const i = next++; try { const r = await youtubeFind(songs[i]); if (r) queue[i] = { v: r.v, d: r.d || Math.round((songs[i].ms || 0) / 1000), n: (songs[i].artist ? songs[i].artist + ' – ' : '') + songs[i].title }; } catch (e) { } onProgress && onProgress(++done, songs.length); } };
    await Promise.all([worker(), worker(), worker(), worker()]);
    return { name: info.name, queue: queue.filter(Boolean), total: songs.length };
  }
  const stream = { key: '', type: '', yt: null, sp: null, box: null, min: LS.get('nct-player-min', false) };
  function loadScriptOnce(src, readyName) {
    window.__nctScripts = window.__nctScripts || {};
    if (!window.__nctScripts[src]) window.__nctScripts[src] = new Promise(res => { const prev = window[readyName]; window[readyName] = function (a) { if (prev) try { prev(a); } catch (e) { } res(a); }; const sc = document.createElement('script'); sc.src = src; sc.async = true; sc.onerror = () => res(null); document.head.appendChild(sc); });
    return window.__nctScripts[src];
  }
  function streamBox() {
    if (stream.box) return stream.box;
    const b = el('div', { id: 'streamplayer', class: stream.min ? 'min' : '' },
      el('div', { class: 'sp-head' }, el('span', { class: 'grow', id: 'spTitle', text: '♪' }),
        isGM() ? el('button', { class: 'small', id: 'spPause', text: '⏸', title: 'Pause for everyone', onclick: () => request({ type: 'music.pause' }) }) : null,
        el('button', { class: 'small ghost', text: '–', title: 'Hide the player (music keeps playing)', onclick: () => { stream.min = true; LS.set('nct-player-min', true); b.classList.add('min'); renderNowPlaying(); } })),
      el('div', { class: 'sp-vol' }, el('span', { text: '🔊' }), el('input', { type: 'range', min: 0, max: 1, step: 0.05, value: vol.music, title: 'Your music volume (only you)', oninput: ev => { vol.music = Number(ev.target.value); LS.set('nct-vol', vol); applyMusic(); } })),
      el('div', { id: 'spSlot' }), el('div', { class: 'sp-shield', title: isGM() ? 'Use ⏸ above, or the Audio tab' : 'Only the DM can pause or change the music. Use 🔊 for your volume.' }));
    document.body.appendChild(b); stream.box = b; return b;
  }
  function showStreamPlayer() { stream.min = false; LS.set('nct-player-min', false); if (stream.box) stream.box.classList.remove('min'); renderNowPlaying(); }
  function stopStream() {
    try { stream.yt && stream.yt.destroy(); } catch (e) { } try { stream.sp && stream.sp.destroy(); } catch (e) { }
    stream.yt = stream.sp = null; stream.key = ''; stream.type = '';
    if (stream.box) { stream.box.remove(); stream.box = null; }
  }
  function streamVolume(m) { return vol.mute ? 0 : Math.round(Math.max(0, Math.min(1, (m.volume ?? 0.6) * vol.music)) * 100); }
  function streamPos(m) { return Math.max(0, (m.offset || 0) + (Date.now() + clockSkew - m.startedAt) / 1000); }
  function watchBlocked(check) { setTimeout(() => { if (!check()) { audioBlocked = true; renderNowPlaying(); } }, 3500); }
  async function playStream(m, sk) {
    const key = m.track.id + '@' + m.startedAt;
    if (stream.key === key) { if (stream.yt && stream.yt.setVolume) { stream.yt.setVolume(streamVolume(m)); vol.mute ? stream.yt.mute() : stream.yt.unMute(); } return; }
    stopStream(); musicEl.pause(); stream.key = key; stream.type = sk.type;
    const b = streamBox(); $('#spTitle', b).textContent = '♪ ' + m.track.name;
    const slot = el('div'); $('#spSlot', b).append(slot);
    b.style.setProperty('--shield-h', (sk.type === 'youtube' ? 158 : (sk.kind === 'track' || sk.kind === 'episode' ? 80 : 152)) + 'px');
    if (sk.type === 'youtube') {
      const YT = await loadScriptOnce('https://www.youtube.com/iframe_api', 'onYouTubeIframeAPIReady').then(() => window.YT);
      if (!YT || !YT.Player || stream.key !== key) { if (!YT) renderNowPlaying("Couldn't reach YouTube"); return; }
      const vars = { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1, controls: 0, disablekb: 1, fs: 0, origin: location.origin.startsWith('http') ? location.origin : undefined };
      if (sk.list) { vars.listType = 'playlist'; vars.list = sk.list; vars.loop = 1; }
      const queue = (m.track.queue || []).filter(x => x && x.v);
      // where everyone is in the song list right now
      let qi = 0, qt = streamPos(m);
      if (queue.length > 1) { const total = queue.reduce((a, x) => a + (x.d || 0), 0); if (total > 0) { if (m.loop) qt = qt % total; while (qi < queue.length - 1 && qt >= (queue[qi].d || 0)) { qt -= queue[qi].d || 0; qi++; } } }
      const firstId = queue.length ? queue[qi].v : (sk.id || undefined);
      stream.yt = new YT.Player(slot, { width: 280, height: 158, videoId: firstId, playerVars: vars, events: {
        onReady: e => {
          const p = e.target; p.setVolume(streamVolume(m)); if (vol.mute) p.mute();
          if (queue.length > 1) { p.loadPlaylist(queue.map(x => x.v), qi, Math.max(0, qt)); p.setLoop(!!m.loop); }
          else { const d = p.getDuration() || 0; let t = streamPos(m); if (m.loop && d > 0) t = t % d; if (t > 1) p.seekTo(t, true); p.playVideo(); }
          watchBlocked(() => p.getPlayerState && p.getPlayerState() === 1);
        },
        onStateChange: e => { if (e.data === 2 && S && S.audio.music.playing) { try { e.target.playVideo(); } catch (er) { } }
          if (e.data === 1 && queue.length > 1) { try { const i = e.target.getPlaylistIndex(); if (queue[i]) $('#spTitle', stream.box).textContent = '♪ ' + queue[i].n; } catch (er) { } }
          if (e.data === 0 && m.loop && sk.id && !sk.list && queue.length <= 1) { e.target.seekTo(0, true); e.target.playVideo(); } if (e.data === 1 && audioBlocked) { audioBlocked = false; renderNowPlaying(); } },
        onError: () => renderNowPlaying("YouTube won't play this one here (the owner may block embedding)") } });
    } else {
      const API = await loadScriptOnce('https://open.spotify.com/embed/iframe-api/v1', 'onSpotifyIframeApiReady');
      if (!API || stream.key !== key) { if (!API) renderNowPlaying("Couldn't reach Spotify"); return; }
      let playing = false;
      API.createController(slot, { uri: sk.uri, width: 280, height: sk.kind === 'track' || sk.kind === 'episode' ? 80 : 152 }, c => {
        if (stream.key !== key) { try { c.destroy(); } catch (e) { } return; }
        stream.sp = c;
        c.addListener('playback_update', e => { const d = e.data || {}; if (d.isPaused === false) { playing = true; if (audioBlocked) { audioBlocked = false; renderNowPlaying(); } } if (m.loop && d.duration && d.position >= d.duration - 400 && !d.isPaused) { c.seek(0); } });
        c.addListener('ready', () => { c.play(); const t = streamPos(m); if (t > 2 && (sk.kind === 'track' || sk.kind === 'episode')) setTimeout(() => { try { c.seek(t); } catch (e) { } }, 800); watchBlocked(() => playing); });
      });
    }
    renderNowPlaying();
  }
  function resumeStream() {
    if (stream.yt && stream.yt.playVideo) stream.yt.playVideo();
    if (stream.sp) { try { stream.sp.resume ? stream.sp.resume() : stream.sp.play(); } catch (e) { } showStreamPlayer(); }
  }
  async function applyMusic() {
    if (!S || !S.audio) return;
    const m = S.audio.music;
    musicEl.volume = vol.mute ? 0 : Math.max(0, Math.min(1, (m.volume ?? 0.6) * vol.music));
    if (!m.playing || !m.track) { musicEl.pause(); stopStream(); renderNowPlaying(); return; }
    const sk = streamKind(m.track.url);
    if (sk) { await playStream(m, sk); return; }
    stopStream();
    const src = await trackSrc(m.track);
    if (!src) { renderNowPlaying("Couldn't load " + m.track.name); return; }
    if (S.audio.music !== m) return; // changed while loading
    musicEl.loop = !!m.loop;
    const pos = () => { let t = (m.offset || 0) + (Date.now() + clockSkew - m.startedAt) / 1000; if (m.loop && musicEl.duration > 0 && isFinite(musicEl.duration)) t = t % musicEl.duration; return Math.max(0, t); };
    if (musicEl.dataset.key !== m.track.id + '@' + m.startedAt) {
      musicEl.dataset.key = m.track.id + '@' + m.startedAt; musicEl.src = src;
      musicEl.onloadedmetadata = () => { try { const t = pos(); if (!m.loop && musicEl.duration && t >= musicEl.duration) return; musicEl.currentTime = t; } catch (e) { } tryPlay(musicEl); };
    } else if (musicEl.paused) tryPlay(musicEl);
    renderNowPlaying();
  }
  async function playSound(track, v) {
    const src = await trackSrc(track); if (!src) return;
    const a = new Audio(src); a.volume = vol.mute ? 0 : Math.max(0, Math.min(1, (v ?? 1) * vol.sfx)); tryPlay(a);
  }
  function stopAllAudio() { stopStream(); musicEl.pause(); musicEl.removeAttribute('src'); musicEl.dataset.key = ''; renderNowPlaying(); }
  function renderNowPlaying(msg) {
    const box = $('#nowplaying'); box.textContent = '';
    const m = S && S.audio && S.audio.music;
    if (audioBlocked && m && m.playing) { box.classList.remove('hidden'); box.append(el('button', { class: 'small primary', text: '🔊 Tap to turn on sound', onclick: () => { audioBlocked = false; if (stream.type) resumeStream(); else tryPlay(musicEl); renderNowPlaying(); } })); return; }
    if (m && m.paused && m.track) { box.classList.remove('hidden'); box.append('⏸ ' + m.track.name + ' (paused)'); return; }
    if (!m || !m.playing || !m.track) { box.classList.add('hidden'); return; }
    box.classList.remove('hidden'); box.append('♪ ' + (msg || m.track.name));
    if (stream.type && stream.min) box.append(el('button', { class: 'small ghost', text: 'Show player', onclick: showStreamPlayer }));
  }
  $('#audioBtn').onclick = e => {
    const old = $('.popover'); if (old) { old.remove(); return; }
    const r = e.target.getBoundingClientRect();
    const box = el('div', { class: 'popover', style: 'top:' + (r.bottom + 6) + 'px;right:' + Math.max(8, innerWidth - r.right) + 'px' });
    const slider = (k, label) => el('div', { class: 'setrow' }, el('span', { text: label }), el('input', { type: 'range', min: 0, max: 1, step: 0.05, value: vol[k], oninput: ev => { vol[k] = Number(ev.target.value); LS.set('nct-vol', vol); applyMusic(); } }));
    const m = S && S.audio && S.audio.music;
    box.append(el('div', { class: 'section-h', text: 'Your volume' }), slider('music', 'Music'), slider('sfx', 'Sound effects'),
      el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: vol.mute, onchange: ev => { vol.mute = ev.target.checked; LS.set('nct-vol', vol); applyMusic(); } }), 'Mute everything'),
      el('div', { class: 'dim', style: 'font-size:.8rem;margin-top:6px', text: m && m.playing && m.track ? 'Now playing: ' + m.track.name : 'Nothing playing right now.' }));
    document.body.appendChild(box);
    setTimeout(() => document.addEventListener('pointerdown', function off(ev) { if (!box.contains(ev.target) && ev.target !== $('#audioBtn')) { box.remove(); document.removeEventListener('pointerdown', off); } }), 0);
  };
  function fixAudioLink(u) {
    u = String(u || '').trim();
    if (/dropbox\.com/.test(u)) u = u.replace(/[?&]dl=0/, '').replace(/\?$/, '') + (u.includes('?') ? '&' : '?') + 'raw=1';
    const g = u.match(/drive\.google\.com\/file\/d\/([^/]+)/); if (g) u = 'https://drive.google.com/uc?export=download&id=' + g[1];
    return u;
  }
  function addAudioFiles(kind) {
    const inp = el('input', { type: 'file', accept: 'audio/*,.mp3,.wav,.ogg,.m4a,.flac,.webm', multiple: true });
    inp.onchange = async () => {
      const max = kind === 'sound' ? 8 : 25;
      for (const f of inp.files) {
        if (f.size > max * 1048576) { toast(f.name + ' is too big (max ' + max + ' MB). For long music, use a link instead.', true); continue; }
        const data = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(f); });
        const id = N.uid();
        try { await DB.put({ id, data, name: f.name, size: f.size }, 'audio'); } catch (e) { toast('Not enough space to save ' + f.name, true); continue; }
        request({ type: 'audio.track.add', track: { id, name: f.name.replace(/\.[^.]+$/, ''), kind, file: true, size: f.size } });
      }
      toast('Added ' + inp.files.length + ' file' + (inp.files.length === 1 ? '' : 's'));
    };
    inp.click();
  }
  function renderAudio() {
    const box = $('#audioPane'); box.textContent = ''; if (!isGM()) return;
    const tracks = Object.values(S.audio.tracks); const m = S.audio.music;
    const music = tracks.filter(t => t.kind === 'music'), sounds = tracks.filter(t => t.kind === 'sound');
    const nm = el('input', { class: 'grow', placeholder: 'Name, e.g. Afterlife bar' }), url = el('input', { class: 'grow', placeholder: 'Link to an audio file (https://…mp3)' });
    const addLink = kind => { let u = fixAudioLink(url.value); const sk = streamKind(u);
      if (sk && kind === 'sound') { toast('YouTube and Spotify links work for music. For sound effects, upload a file or use a direct .mp3 link.', true); return; }
      if (!sk && /youtube\.com|youtu\.be|spotify\.com|soundcloud\.com/.test(u)) { toast("That link isn't a song, video or playlist. Copy the link from the Share button.", true); return; }
      if (sk && sk.type === 'spotify') u = 'https://open.spotify.com/' + sk.kind + '/' + sk.id;
      if (sk && sk.type === 'spotify' && canLookup()) {
        const typed = nm.value.trim(); nm.value = ''; url.value = '';
        toast('Reading the Spotify link…');
        spotifyToYouTube(sk, (d, n) => { if (n > 1 && (d % 5 === 0 || d === n)) toast('Finding songs on YouTube: ' + d + ' / ' + n); })
          .then(r => {
            if (!r.queue.length) return toast("Couldn't find those songs on YouTube", true);
            request({ type: 'audio.track.add', track: { name: typed || r.name, kind: 'music', url: 'https://www.youtube.com/watch?v=' + r.queue[0].v, queue: r.queue, src: u } });
            toast('Added ' + (typed || r.name) + (r.total > 1 ? ' (' + r.queue.length + ' of ' + r.total + ' songs found)' : ''));
          })
          .catch(e => toast("Couldn't read that Spotify link: " + (e && e.message || e), true));
        return;
      }
      if (sk && !nm.value.trim()) nm.value = sk.type === 'youtube' ? (sk.list && !sk.id ? 'YouTube playlist' : 'YouTube video') : 'Spotify ' + sk.kind; request({ type: 'audio.track.add', track: { name: nm.value.trim() || u.split('/').pop().split('?')[0] || 'Track', kind, url: u } }); nm.value = ''; url.value = ''; };
    box.append(el('div', { class: 'section-h', text: 'Music (plays for everyone, loops)' }),
      el('div', { class: 'col' }, nm, url, el('div', { class: 'row' }, el('button', { class: 'primary grow', text: '+ Add music link', onclick: () => addLink('music') }), el('button', { class: 'grow', text: '⬆ Upload music', onclick: () => addAudioFiles('music') }))),
      el('div', { class: 'setrow' }, el('span', { text: 'Music volume for everyone' }), el('input', { type: 'range', min: 0, max: 1, step: 0.05, value: m.volume ?? 0.6, onchange: e => request({ type: 'music.volume', volume: Number(e.target.value) }) })));
    if ((m.playing || m.paused) && m.track) box.append(el('div', { class: 'row' }, el('span', { class: 'grow', text: (m.paused ? '⏸ Paused: ' : '♪ Now playing: ') + m.track.name }),
      m.paused ? el('button', { class: 'primary', text: '▶ Play', onclick: () => request({ type: 'music.resume' }) }) : el('button', { text: '⏸ Pause', onclick: () => request({ type: 'music.pause' }) }),
      el('button', { class: 'danger', text: '■ Stop', onclick: () => request({ type: 'music.stop' }) })));
    box.append(el('div', { class: 'dim', style: 'font-size:.8rem', text: 'Links can be YouTube videos or playlists, Spotify songs, albums or playlists, or an mp3 (Dropbox and Google Drive share links work). Spotify links are played from YouTube, so everyone hears whole songs (in the web version, Spotify plays 30-second previews for people not logged in).' }));
    for (const t of music) box.append(el('div', { class: 'track' + (m.playing && m.track && m.track.id === t.id ? ' playing' : '') },
      el('span', { class: 'nm', text: (t.src ? '🟢▶️ ' : streamKind(t.url) ? (streamKind(t.url).type === 'youtube' ? '▶️ ' : '🟢 ') : t.url ? '🔗 ' : '♪ ') + t.name + (t.queue && t.queue.length > 1 ? ' · ' + t.queue.length + ' songs' : ''), title: t.src ? 'Spotify link, played from YouTube' : (t.url || 'uploaded file') }),
      el('button', { class: 'small primary', text: '▶', title: 'Play for everyone', onclick: () => request({ type: 'music.play', id: t.id, loop: true }) }),
      el('button', { class: 'small ghost', text: '✎', title: 'Rename', onclick: () => askText('Rename', t.name, n => request({ type: 'audio.track.rename', id: t.id, name: n })) }),
      el('button', { class: 'small ghost danger', text: '✕', onclick: () => askConfirm('Delete "' + t.name + '"?', '', 'Delete', () => { request({ type: 'audio.track.delete', id: t.id }); if (t.file) DB.del(t.id, 'audio').catch(() => { }); }) })));
    box.append(el('div', { class: 'section-h', text: 'Sound effects (click to play for everyone)' }),
      el('div', { class: 'row' }, el('button', { class: 'primary grow', text: '⬆ Upload sounds (mp3, wav, ogg)', onclick: () => addAudioFiles('sound') }), el('button', { class: 'grow', text: '+ From the link above', onclick: () => addLink('sound') })));
    if (!sounds.length) box.append(el('div', { class: 'dim', text: 'No sounds yet. Upload gunshots, alarms, door sounds… Right-click a sound to rename or delete it.' }));
    box.append(el('div', { class: 'soundgrid' }, ...sounds.map(t => el('button', { text: '🔊 ' + t.name, title: 'Play for everyone (right-click for options)', onclick: () => request({ type: 'sound.play', id: t.id }),
      oncontextmenu: e => { e.preventDefault(); askConfirm('Sound: ' + t.name, 'Rename or delete this sound.', 'Delete', () => { request({ type: 'audio.track.delete', id: t.id }); if (t.file) DB.del(t.id, 'audio').catch(() => { }); }); const mm = $('#overlay .modal .row'); if (mm) mm.prepend(el('button', { text: 'Rename', onclick: () => { closeModal(); askText('Rename sound', t.name, n => request({ type: 'audio.track.rename', id: t.id, name: n })); } })); } }))));
    box.append(el('p', { class: 'dim', style: 'font-size:.8rem', text: "Uploaded files are stored on your computer and sent to players the first time they're played (players keep a copy after that, so it's instant next time). Players control their own volume with the 🔊 button." }));
  }

  // ================= JOURNAL (shared, with show/hide) & PRIVATE NOTEPAD =================
  const visLabel = e => e.vis.mode === 'all' ? ['EVERYONE', 'vis-all'] : e.vis.mode === 'some' ? [(e.vis.ids || []).map(playerName).join(', ') || 'CHOSEN PLAYERS', 'vis-some'] : [e.ownerId === S.gmId ? 'DM ONLY' : (e.ownerId === me.id ? 'YOU + DM' : 'ONLY YOU'), 'vis-gm'];
  const folderOpen = LS.get('nct-folders-open', {});
  function renderJournal() {
    const box = $('#journalPane'); box.textContent = '';
    const J = S.journal; const entries = Object.values(J.entries).sort((a, b) => a.title.localeCompare(b.title));
    box.append(el('div', { class: 'row', style: 'flex-wrap:wrap' },
      el('button', { class: 'primary grow', text: '+ New entry', onclick: () => openEntry(null) }),
      isGM() ? el('button', { class: 'grow', text: '+ Folder', onclick: () => askText('New folder name', '', n => request({ type: 'journal.folder.upsert', folder: { name: n } })) }) : null,
));
    const entryRow = e => { const [vl, vc] = visLabel(e); return el('div', { class: 'entry', onclick: () => openEntry(e.id) },
      e.img ? el('span', { text: '🖼' }) : el('span', { text: '▤' }), el('span', { class: 'nm', text: e.title }),
      e.ownerId !== S.gmId ? el('span', { class: 'dim', style: 'font-size:.72rem', text: playerName(e.ownerId) }) : null,
      (isGM() || e.ownerId === me.id) ? el('span', { class: 'badge b-vis ' + vc, text: vl }) : null); };
    const folders = Object.values(J.folders).sort((a, b) => (a.order || 0) - (b.order || 0));
    for (const f of folders) {
      const inF = entries.filter(e => e.folderId === f.id); const open = folderOpen[f.id] !== false;
      const allShown = inF.length && inF.every(e => e.vis.mode === 'all');
      box.append(el('div', { class: 'folder' },
        el('div', { class: 'fh', onclick: () => { folderOpen[f.id] = !open; LS.set('nct-folders-open', folderOpen); renderJournal(); } },
          el('span', { text: (open ? '▾ ' : '▸ ') + f.name, class: 'grow' }), el('span', { class: 'dim', text: String(inF.length) }),
          isGM() ? el('button', { class: 'small', text: allShown ? 'Hide all' : 'Show all', title: allShown ? 'Hide everything in this folder from players' : 'Show everything in this folder to all players', onclick: ev => { ev.stopPropagation(); request({ type: 'journal.folder.vis', id: f.id, vis: { mode: allShown ? 'gm' : 'all' } }); } }) : null,
          isGM() ? el('button', { class: 'small ghost', text: '✎', onclick: ev => { ev.stopPropagation(); askText('Rename folder', f.name, n => request({ type: 'journal.folder.upsert', folder: { id: f.id, name: n } })); } }) : null,
          isGM() ? el('button', { class: 'small ghost danger', text: '✕', onclick: ev => { ev.stopPropagation(); askConfirm('Delete folder "' + f.name + '"?', "Entries inside aren't deleted. They move to Unsorted.", 'Delete', () => request({ type: 'journal.folder.delete', id: f.id })); } }) : null),
        open ? el('div', { class: 'fb' }, ...(inF.length ? inF.map(entryRow) : [el('div', { class: 'dim', style: 'font-size:.8rem', text: 'Empty' })])) : null));
    }
    const loose = entries.filter(e => !e.folderId || !J.folders[e.folderId]);
    const dmLoose = loose.filter(e => e.ownerId === S.gmId), plLoose = loose.filter(e => e.ownerId !== S.gmId);
    if (dmLoose.length) box.append(el('div', { class: 'section-h', text: isGM() ? 'Unsorted' : 'From the DM' }), ...dmLoose.map(entryRow));
    if (plLoose.length) box.append(el('div', { class: 'section-h', text: 'Player notes' }), ...plLoose.map(entryRow));
    if (!entries.length && !folders.length) box.append(el('p', { class: 'dim', text: isGM() ? 'Write handouts, NPC files, clues and maps here. Each one can be DM only, shown to everyone, or shown to chosen players, and you can change that any time.' : 'Handouts the DM shows you appear here. You can also write notes for everyone, or just for you and the DM.' }));
  }
  function openEntry(id) {
    const ex = id && S.journal.entries[id];
    const mine = !ex || ex.ownerId === me.id || isGM();
    const e = ex ? N.clone(ex) : { title: '', body: '', img: '', folderId: null, vis: { mode: isGM() ? 'gm' : 'gm', ids: [] } };
    openEntryId = ex ? ex.id : null;
    const m = modal(ex ? e.title : 'New entry', true); m.classList.add('frame');
    if (!mine) { // read-only handout
      if (e.img) m.append(el('img', { src: e.img, style: 'max-width:100%;max-height:60vh;display:block;margin:0 auto 12px;border:2px solid var(--p)' }));
      m.append(el('div', { style: 'white-space:pre-wrap;line-height:1.5', text: e.body || '' }), el('p', { class: 'dim', style: 'font-size:.8rem;margin-top:14px', text: 'Written by ' + playerName(e.ownerId) }));
      return;
    }
    const title = el('input', { class: 'grow', value: e.title, placeholder: 'Title', style: 'font-size:1.1rem' });
    const body = el('textarea', { style: 'width:100%;min-height:260px;line-height:1.5', value: e.body, placeholder: isGM() ? 'Handout text, clue, NPC file…' : 'Your note…' });
    let img = e.img;
    const imgBox = el('div');
    const drawImg = () => { imgBox.textContent = ''; if (img) imgBox.append(el('img', { src: img, style: 'max-width:100%;max-height:300px;display:block;border:2px solid var(--p);margin-bottom:6px' }), el('button', { class: 'small danger', text: 'Remove picture', onclick: () => { img = ''; drawImg(); } })); };
    drawImg();
    const mode = el('select', null,
      el('option', { value: 'gm', text: isGM() ? 'Hidden: DM only' : 'Only me and the DM', selected: e.vis.mode === 'gm' }),
      el('option', { value: 'all', text: 'Shown to everyone', selected: e.vis.mode === 'all' }),
      el('option', { value: 'some', text: 'Shown to chosen players…', selected: e.vis.mode === 'some' }));
    const picks = el('div', { class: 'row', style: 'flex-wrap:wrap' });
    const chosen = new Set(e.vis.ids || []);
    const drawPicks = () => { picks.textContent = ''; if (mode.value !== 'some') return; const ps = Object.values(S.players).filter(p => p.id !== S.gmId && p.id !== me.id); if (!ps.length) picks.append(el('span', { class: 'dim', text: 'No players have joined yet.' })); for (const p of ps) picks.append(el('label', { class: 'row' }, el('input', { type: 'checkbox', checked: chosen.has(p.id), onchange: ev => { ev.target.checked ? chosen.add(p.id) : chosen.delete(p.id); } }), p.name)); };
    mode.onchange = drawPicks; drawPicks();
    const folder = isGM() ? el('select', null, el('option', { value: '', text: '— Unsorted —' }), ...Object.values(S.journal.folders).map(f => el('option', { value: f.id, text: f.name, selected: f.id === e.folderId }))) : null;
    const save = () => { request({ type: 'journal.entry.upsert', entry: { id: ex ? ex.id : undefined, title: title.value.trim() || 'Untitled', body: body.value, img, folderId: folder ? (folder.value || null) : e.folderId, vis: { mode: mode.value, ids: [...chosen] } } }); closeModal(); openEntryId = null; toast('Saved'); };
    m.append(el('div', { class: 'row', style: 'margin-bottom:10px' }, title),
      el('div', { class: 'row', style: 'flex-wrap:wrap;margin-bottom:6px' }, el('label', { text: 'Who can see it' }), mode, folder ? el('label', { text: 'Folder' }) : null, folder), picks,
      el('div', { style: 'margin:10px 0' }, imgBox, el('button', { class: 'small', text: '🖼 Add / change picture', onclick: () => pickImage(1600, u => { img = u; drawImg(); }) })),
      body,
      el('div', { class: 'row', style: 'margin-top:10px' },
        ex ? el('button', { class: 'danger', text: 'Delete', onclick: () => askConfirm('Delete "' + e.title + '"?', '', 'Delete', () => { request({ type: 'journal.entry.delete', id: ex.id }); openEntryId = null; }) }) : null,
        el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: () => { closeModal(); openEntryId = null; } }), el('button', { class: 'primary', text: 'Save', onclick: save })));
    setTimeout(() => (ex ? body : title).focus(), 0);
  }
  function refreshOpenEntry() { /* another person changed the entry you are reading: show the new version if you're only reading */ const ov = $('#overlay'); if (ov && !ov.querySelector('textarea')) openEntry(openEntryId); }
  // private notepad: kept in the DM's game (players store nothing), shown only to its writer
  function openNotepad() {
    if (!S) return;
    const m = modal('My notepad (private)', true); m.classList.add('frame');
    const ta = el('textarea', { style: 'width:100%;min-height:55vh;line-height:1.5', value: (S.notepads && S.notepads[me.id]) || '', placeholder: 'Anything you like: plans, suspicions, names, phone numbers…' });
    let t = null; ta.oninput = () => { clearTimeout(t); t = setTimeout(() => request({ type: 'notepad.set', text: ta.value }), 500); };
    m.append(el('p', { class: 'dim', style: 'font-size:.8rem', text: isGM() ? 'Saved with this game. Only you see it in the app.' : 'Saved with this game on the DM\'s side, so it is there on any device you join from. Only you see it in the app.' }), ta);
    setTimeout(() => ta.focus(), 0);
  }
  // old notepads from before this update: hand them to the game once, then forget them here
  function migrateNotepad() {
    if (!S) return; const key = 'nct-notepad-' + S.id; const old = LS.get(key, '');
    if (old && !(S.notepads && S.notepads[me.id])) { request({ type: 'notepad.set', text: old }); }
    if (old) LS.del(key);
  }
  // players don't keep the DM's sound files: clear anything an older version cached
  try { DB.tx('audiocache', 'readwrite', st => st.clear()).catch(() => { }); } catch (e) { }
  applyTheme();

  // ================= MACROS, MODIFIER TOGGLES & DAMAGE =================
  // Macro formulas use dice plus @tokens: @REF (a stat), @Handgun or @{Dodge & Escape} (a skill), @SA (special ability), @BTM, @STR (melee strength bonus)
  function resolveFormula(sh, f) {
    let bad = null;
    const val = name => {
      const n = name.trim(); const up = n.toUpperCase();
      if (N.STATS.includes(up)) return N.effStat(sh, up);
      if (up === 'BT' || up === 'BOD') return N.effStat(sh, 'BODY');
      if (up === 'SA' || up === 'SPECIAL') return sh.specialAbility || 0;
      if (up === 'BTM') return N.derived(sh).btm;
      if (up === 'STR') return N.strBonus(N.statVal(sh, 'BODY'));
      const sk = sh.skills.find(k => k.name.toLowerCase() === n.toLowerCase()) || sh.skills.find(k => k.name.toLowerCase().startsWith(n.toLowerCase()));
      if (sk) return Number(sk.value) || 0;
      bad = n; return 0;
    };
    let out = String(f || '').replace(/@\{([^}]+)\}|@([A-Za-z][A-Za-z/]*)/g, (m, a, b) => '(' + val(a || b) + ')');
    out = out.replace(/\(\s*(-?\d+)\s*\)/g, (m, n) => n).replace(/\s+/g, '').replace(/\+\+/g, '+').replace(/\+-/g, '-').replace(/--/g, '+').replace(/-\+/g, '-');
    if (bad) throw new Error('Unknown @' + bad + '. Use a stat (@REF), a skill (@Handgun or @{Dodge & Escape}), @SA, @BTM or @STR');
    return out;
  }
  function modValue(sh, m) { return m.auto === 'str' ? sign(N.strBonus(N.statVal(sh, 'BODY'))) : m.value; }
  function activeMods(sh, kind) { return (sh.mods || []).filter(m => m.on && (m.applies === kind || m.applies === 'both') && modValue(sh, m) !== '+0'); }
  // rolls a formula with the character's switched-on modifiers added automatically
  function rollWithMods(sh, formula, label, kind, extra) {
    let f; try { f = resolveFormula(sh, formula); } catch (e) { toast(e.message, true); return; }
    const mods = kind ? activeMods(sh, kind) : [];
    for (const m of mods) f += modValue(sh, m);
    try { N.roll(f); } catch (e) { toast('"' + formula + '" isn\'t a roll like 1d10! + @REF + 2', true); return; }
    rollReq(f, label + (mods.length ? ' [' + mods.map(m => m.name + ' ' + modValue(sh, m)).join(', ') + ']' : ''), Object.assign({ kind, sheetId: sh.id }, extra || {}));
  }
  function saveSheetNow(sh) { request({ type: 'sheet.upsert', sheet: N.clone(sh) }); }
  function toggleMod(sh, id) { const m = (sh.mods || []).find(x => x.id === id); if (!m) return; m.on = !m.on; saveSheetNow(sh); }
  function modChips(sh, editable, onChange) {
    const wrap = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' });
    for (const m of sh.mods || []) {
      const v = modValue(sh, m);
      wrap.append(el('button', { class: 'small' + (m.on ? ' primary' : ' ghost'), title: (m.applies === 'hit' ? 'Added to to-hit rolls' : m.applies === 'dmg' ? 'Added to damage rolls' : 'Added to to-hit and damage rolls') + (editable ? ' · click to switch on/off' : ''),
        style: 'text-transform:none', disabled: !editable, onclick: () => { m.on = !m.on; onChange(); } },
        (m.on ? '● ' : '○ ') + m.name + ' ' + v + (m.applies === 'dmg' ? ' dmg' : m.applies === 'both' ? ' all' : '')));
    }
    return wrap;
  }
  function editModsDialog(sh, done) {
    const m = modal('Roll modifiers: ' + sh.name, true);
    const list = el('div', { class: 'col' });
    const draw = () => {
      list.textContent = '';
      (sh.mods || []).forEach((md, i) => list.append(el('div', { class: 'row' },
        el('input', { type: 'checkbox', checked: md.on, title: 'On', onchange: e => { md.on = e.target.checked; } }),
        el('input', { class: 'grow', value: md.name, oninput: e => { md.name = e.target.value; } }),
        md.auto === 'str' ? el('span', { class: 'mono', style: 'width:80px', text: modValue(sh, md) + ' (BODY)' }) : el('input', { value: md.value, style: 'width:80px', title: 'e.g. +2, -3, +1d6', oninput: e => { md.value = e.target.value; } }),
        el('select', { onchange: e => { md.applies = e.target.value; } }, ...[['hit', 'To-hit'], ['dmg', 'Damage'], ['both', 'Both']].map(([v, l]) => el('option', { value: v, text: l, selected: md.applies === v }))),
        el('button', { class: 'small ghost danger', text: '✕', onclick: () => { sh.mods.splice(i, 1); draw(); } }))));
    };
    draw();
    m.append(el('p', { class: 'dim', style: 'font-size:.85rem', text: "Switched-on modifiers are added to this character's rolls automatically: to-hit ones to attacks, damage ones to damage. Values can be numbers (+2, -3) or dice (+1d6)." }), list,
      el('div', { class: 'row', style: 'margin-top:10px' },
        el('button', { text: '+ Add modifier', onclick: () => { sh.mods = sh.mods || []; sh.mods.push({ id: N.uid(), name: 'New modifier', value: '+1', applies: 'hit', on: true }); draw(); } }),
        el('button', { class: 'ghost', text: 'Add the standard ones back', onclick: () => { sh.mods = sh.mods || []; for (const d of N.DEFAULT_MODS) if (!sh.mods.some(x => x.name === d.name)) sh.mods.push(Object.assign({ id: N.uid(), on: false }, d)); draw(); } }),
        el('div', { class: 'grow' }),
        el('button', { class: 'primary', text: 'Save', onclick: () => { for (const md of sh.mods) { const v = N.cleanModValue(md.value); if (v === null) { toast('"' + md.value + '" isn\'t a modifier like +2 or +1d6', true); return; } md.value = v; } saveSheetNow(sh); closeModal(); if (done) done(); } })));
  }
  function editMacroDialog(sh, macro, done) {
    const isNew = !macro; macro = macro || { id: N.uid(), name: '', formula: '1d10! + @REF + @Handgun', kind: 'hit' };
    const m = modal(isNew ? 'New macro' : 'Edit macro');
    const name = el('input', { class: 'grow', value: macro.name, placeholder: 'Button name, e.g. Shoot' });
    const f = el('input', { class: 'grow mono', value: macro.formula });
    const kind = el('select', null, ...[['hit', 'To-hit roll (adds to-hit toggles)'], ['dmg', 'Damage roll (adds damage toggles)'], ['', 'Other roll (no toggles)']].map(([v, l]) => el('option', { value: v, text: l, selected: macro.kind === v })));
    const preview = el('div', { class: 'mono dim', style: 'font-size:.85rem;min-height:1.2em' });
    const upd = () => { try { const r = resolveFormula(sh, f.value); N.roll(r); preview.textContent = '= ' + r; preview.style.color = ''; } catch (e) { preview.textContent = e.message || 'Not a valid roll yet'; preview.style.color = 'var(--red)'; } };
    f.oninput = upd; upd();
    m.append(el('div', { class: 'col' }, name, f, preview, kind,
      el('div', { class: 'dim', style: 'font-size:.8rem;line-height:1.6' }, 'Examples: ', el('span', { class: 'mono', text: '1d10! + @REF + @Handgun' }), ' · ', el('span', { class: 'mono', text: '1d10! + @INT + @{Awareness/Notice}' }), ' · ', el('span', { class: 'mono', text: '4d6 + @STR' }), ' · ', el('span', { class: 'mono', text: '1d10! + @COOL + @SA' }),
        el('br'), 'Tokens: @REF/@INT/… (stats, wound penalties included), @SkillName or @{Skill Name}, @SA (special ability), @BTM, @STR (melee strength bonus). 1d10! explodes on a 10.')),
      el('div', { class: 'row', style: 'margin-top:12px' },
        isNew ? null : el('button', { class: 'danger', text: 'Delete', onclick: () => { sh.macros = sh.macros.filter(x => x.id !== macro.id); saveSheetNow(sh); closeModal(); if (done) done(); } }),
        el('div', { class: 'grow' }),
        el('button', { class: 'primary', text: 'Save', onclick: () => { try { N.roll(resolveFormula(sh, f.value)); } catch (e) { toast(e.message || 'Not a valid roll', true); return; } macro.name = name.value.trim() || 'Roll'; macro.formula = f.value; macro.kind = kind.value; sh.macros = sh.macros || []; if (isNew) sh.macros.push(macro); saveSheetNow(sh); closeModal(); if (done) done(); } })));
    setTimeout(() => name.focus(), 0);
  }
  function runMacro(sh, mc) { rollWithMods(sh, mc.formula, sh.name + ': ' + mc.name, mc.kind); }

  // macro bar above the chat box: pick one of your characters, click its macros, flip its toggles
  let macroChipsOpen = false;
  function renderMacroBar() {
    const bar = $('#macrobar'); if (!bar) return; bar.textContent = '';
    if (!S) return;
    const mine = Object.values(S.sheets).filter(x => canEditSheet(x));
    if (!mine.length) { bar.classList.add('hidden'); return; }
    bar.classList.remove('hidden');
    const key = 'nct-active-sheet-' + S.id; let cur = S.sheets[LS.get(key, '')]; if (!cur || !canEditSheet(cur)) cur = mine[0];
    const sel = el('select', { style: 'max-width:140px;font-size:.8rem;padding:2px 4px', onchange: e => { LS.set(key, e.target.value); renderMacroBar(); } }, ...mine.map(x => el('option', { value: x.id, text: x.name, selected: x.id === cur.id })));
    const sh = N.clone(cur);
    const macros = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...(sh.macros || []).map(mc => el('button', { class: 'small primary', style: 'text-transform:none', title: mc.formula, text: '▶ ' + mc.name, onclick: () => runMacro(sh, mc), oncontextmenu: e => { e.preventDefault(); editMacroDialog(sh, mc, renderMacroBar); } })),
      el('button', { class: 'small ghost', text: '+ Macro', title: 'Make a roll button', onclick: () => editMacroDialog(sh, null, renderMacroBar) }),
      el('button', { class: 'small pink', text: '🎯 Attack', title: 'Attack your target (pick one with the 🎯 tool or right-click → Target)', onclick: () => openAttack() }));
    const on = (sh.mods || []).filter(m => m.on);
    bar.append(...[el('div', { class: 'row', style: 'gap:6px' }, sel, macros),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px;margin-top:4px' },
        el('button', { class: 'small' + (macroChipsOpen ? ' primary' : ' ghost'), text: '⚙ Toggles' + (on.length ? ' (' + on.length + ' on)' : ''), onclick: () => { macroChipsOpen = !macroChipsOpen; renderMacroBar(); } }),
        ...(macroChipsOpen ? [] : on.map(m => el('span', { class: 'badge b-vis', style: 'color:var(--p)', text: m.name + ' ' + modValue(sh, m) })))),
      macroChipsOpen ? el('div', { style: 'margin-top:4px' }, modChips(sh, true, () => { saveSheetNow(sh); setTimeout(renderMacroBar, 30); }), el('button', { class: 'small ghost', style: 'margin-top:4px', text: 'Edit toggles…', onclick: () => editModsDialog(sh, renderMacroBar) })) : null].filter(Boolean));
  }

  // damage calculator: SP of the hit location, head ×2, BTM, armor wear, then onto the wound track
  function applyDamageDialog(msg) {
    const targets = Object.values(S.sheets).filter(x => canEditSheet(x));
    if (!targets.length) return toast('There are no characters you can apply damage to', true);
    const m = modal('Apply damage: ' + msg.roll.total);
    const dmg = el('input', { type: 'number', value: msg.roll.total, style: 'width:80px' });
    const tgt = el('select', { class: 'grow' }, ...targets.map(x => el('option', { value: x.id, text: x.name + ' (' + N.woundInfo(x.damage).label + ')' })));
    const loc = el('select', null, el('option', { value: 'roll', text: 'Roll hit location' }), ...N.LOCS.map(([k, l]) => el('option', { value: k, text: l })));
    const ap = el('input', { type: 'checkbox', checked: !!msg.ap }), wear = el('input', { type: 'checkbox', checked: true }), cover = el('input', { type: 'number', value: 0, style: 'width:60px' });
    const calc = el('div', { class: 'mono', style: 'background:var(--field);border:1px solid var(--line);padding:10px;margin:10px 0;line-height:1.7;white-space:pre-wrap' });
    let rolledLoc = null;
    const compute = () => {
      const sh = S.sheets[tgt.value]; if (!sh) return null;
      let l = loc.value; if (l === 'roll') { if (!rolledLoc) { const r = Math.floor(Math.random() * 10) + 1; rolledLoc = r === 1 ? 'head' : r <= 4 ? 'torso' : r === 5 ? 'rArm' : r === 6 ? 'lArm' : r <= 8 ? 'rLeg' : 'lLeg'; } l = rolledLoc; }
      const lname = N.LOCS.find(x => x[0] === l)[1];
      let sp = N.effSP(sh, l) + (Number(cover.value) || 0); if (ap.checked) sp = Math.floor(sp / 2);
      const d = Math.max(0, Number(dmg.value) || 0); let through = Math.max(0, d - sp);
      const lines = ['Damage rolled        ' + d, 'Hit location         ' + lname + (loc.value === 'roll' ? ' (rolled)' : ''), '− Armor SP           ' + sp + (ap.checked ? ' (AP: half)' : '') + (Number(cover.value) ? ' incl. cover ' + cover.value : '')];
      if (through > 0 && l === 'head') { through *= 2; lines.push('× 2 head hit         ' + through); }
      const btm = N.derived(sh).btm; let final = through > 0 ? Math.max(1, through + btm) : 0;
      lines.push('− Body type (BTM ' + btm + ')'); lines.push('= Wounds taken        ' + final);
      const after = Math.min(41, sh.damage + final); lines.push('Wound track          ' + sh.damage + ' → ' + after + ' (' + N.woundInfo(after).label + ')');
      if (final > 0 && wear.checked && N.effSP(sh, l) > 0) lines.push('Armor at ' + lname + ' wears down by 1 (outer layer)');
      if (final > 0 && final >= 8 && l === 'head') lines.push('⚠ 8+ to the head: the target is killed outright (CP2020 rule).');
      if (final > 0 && final >= 8 && l !== 'head' && l !== 'torso') lines.push('⚠ 8+ to a limb: it is severed or crushed. Mortal 0, make a death save.');
      calc.textContent = lines.join('\n');
      return { sh, l, lname, final, after };
    };
    [dmg, tgt, loc, ap, wear, cover].forEach(x => x.addEventListener('input', () => { if (x === loc) rolledLoc = null; compute(); }));
    m.append(el('div', { class: 'col' },
      el('div', { class: 'row' }, el('label', { text: 'Damage' }), dmg, el('label', { text: 'Target' }), tgt),
      el('div', { class: 'row', style: 'flex-wrap:wrap' }, el('label', { text: 'Location' }), loc, el('label', { text: 'Cover SP' }), cover),
      el('label', { class: 'row' }, ap, 'Armor-piercing (halves armor)'), el('label', { class: 'row' }, wear, 'Armor loses 1 SP when it is beaten')), calc,
      el('div', { class: 'row' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: closeModal }),
        el('button', { class: 'pink', text: 'Apply damage', onclick: () => {
          const r = compute(); if (!r) return; const sh = N.clone(r.sh);
          sh.damage = r.after; if (r.final > 0 && wear.checked) N.ablate(sh, r.l);
          request({ type: 'sheet.upsert', sheet: sh });
          request({ type: 'chat', text: '💥 ' + sh.name + ' takes ' + r.final + ' wound' + (r.final === 1 ? '' : 's') + ' to the ' + r.lname + ' (' + N.woundInfo(r.after).label + ')' });
          closeModal();
        } })));
    compute();
  }

  // ================= LIBRARY: your own rulebooks + quick reference =================
  // Books are the person's own PDFs, stored only on their computer. Nothing from the books ships with the app.
  const BOOK_LINES = { '2020': 'Cyberpunk 2020', red: 'Cyberpunk RED', other: 'Other / homebrew' };
  let pdfLib = null;
  function loadPdfLib() {
    if (pdfLib) return Promise.resolve(pdfLib);
    const tryLoad = (src, worker) => new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = src; sc.onload = () => window.pdfjsLib ? res(worker) : rej(); sc.onerror = rej; document.head.appendChild(sc); });
    return tryLoad('pdf.min.js', 'pdf.worker.min.js')
      .catch(() => tryLoad('https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.min.js', 'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js'))
      .then(worker => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = worker; pdfLib = window.pdfjsLib; return pdfLib; });
  }
  const bookList = () => LS.get('nct-books', []);
  const saveBookList = l => LS.set('nct-books', l);
  const openPdfs = new Map();
  async function getPdf(id) {
    if (openPdfs.has(id)) return openPdfs.get(id);
    const rec = await DB.get(id, 'books'); if (!rec) throw new Error('That book is no longer on this computer');
    const lib = await loadPdfLib();
    const pdf = await lib.getDocument({ data: new Uint8Array(rec.data), isEvalSupported: false, disableFontFace: false }).promise;
    openPdfs.set(id, pdf); return pdf;
  }
  async function bookText(id, onProgress) { // every page's text, worked out once and kept for searching
    const cached = await DB.get(id, 'booktext').catch(() => null); if (cached) return cached.pages;
    const pdf = await getPdf(id); const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const pg = await pdf.getPage(i); const tc = await pg.getTextContent();
      pages.push(tc.items.map(x => x.str + (x.hasEOL ? '\n' : ' ')).join('').replace(/[ \t]+/g, ' '));
      if (onProgress && i % 5 === 0) onProgress(i, pdf.numPages);
    }
    await DB.put({ id, pages }, 'booktext').catch(() => { });
    return pages;
  }
  function addBookFiles(line) {
    const inp = el('input', { type: 'file', accept: 'application/pdf,.pdf', multiple: true });
    inp.onchange = async () => {
      for (const f of inp.files) {
        const id = N.uid(); toast('Adding ' + f.name + '…');
        try { await DB.put({ id, data: await f.arrayBuffer() }, 'books'); }
        catch (e) { toast('Not enough space on this computer for ' + f.name, true); continue; }
        const l = bookList(); l.push({ id, name: f.name.replace(/\.pdf$/i, ''), line, size: f.size, added: Date.now() }); saveBookList(l);
      }
      renderBooks();
    };
    inp.click();
  }
  function renderBooks() {
    const box = $('#booksPane'); if (!box) return; box.textContent = '';
    const q = el('input', { class: 'grow', placeholder: 'Search all my books, e.g. autofire, stun save' });
    const results = el('div', { class: 'col' });
    const doSearch = async () => {
      const term = q.value.trim().toLowerCase(); results.textContent = ''; if (term.length < 3) return;
      const books = bookList(); if (!books.length) { results.append(el('div', { class: 'dim', text: 'Add a book first.' })); return; }
      const status = el('div', { class: 'dim', style: 'font-size:.8rem', text: 'Searching…' }); results.append(status);
      let hits = 0;
      for (const b of books) {
        if (b.url) continue;
        let pages; try { pages = await bookText(b.id, (i, n) => { status.textContent = 'Reading ' + b.name + ' for the first time… page ' + i + '/' + n; }); } catch (e) { continue; }
        pages.forEach((t, i) => {
          const at = t.toLowerCase().indexOf(term); if (at < 0 || hits >= 60) return; hits++;
          const snip = (at > 60 ? '…' : '') + t.slice(Math.max(0, at - 60), at + term.length + 90).replace(/\s+/g, ' ') + '…';
          results.append(el('div', { class: 'entry', style: 'flex-direction:column;align-items:flex-start', onclick: () => openReader(b.id, i + 1, term) },
            el('div', { style: 'color:var(--p);font-weight:700;font-size:.8rem', text: b.name + ' · page ' + (i + 1) }), el('div', { class: 'dim', style: 'font-size:.8rem', text: snip })));
        });
      }
      status.textContent = hits ? hits + (hits >= 60 ? '+' : '') + ' result' + (hits === 1 ? '' : 's') : 'Nothing found.';
    };
    q.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });
    box.append(el('div', { class: 'section-h', text: 'Search' }), el('div', { class: 'row' }, q, el('button', { text: 'Go', onclick: doSearch })), results,
      el('div', { class: 'section-h', text: 'My books' }));
    const books = bookList();
    for (const [line, label] of Object.entries(BOOK_LINES)) {
      const inLine = books.filter(b => b.line === line);
      box.append(el('div', { class: 'folder' },
        el('div', { class: 'fh' }, el('span', { class: 'grow', text: label }), el('span', { class: 'dim', text: String(inLine.length) }),
          el('button', { class: 'small', text: '+ PDF', title: 'Add your own PDF copy of a ' + label + ' book', onclick: ev => { ev.stopPropagation(); addBookFiles(line); } }),
          el('button', { class: 'small ghost', text: '+ Link', title: 'Add a link (opens in your web browser)', onclick: ev => { ev.stopPropagation(); askText('Link to the book (https://…)', '', u => { if (!/^https:\/\//.test(u)) return toast('Links must start with https://', true); askText('Name for this book', '', n => { const l = bookList(); l.push({ id: N.uid(), name: n || u, line, url: u, added: Date.now() }); saveBookList(l); renderBooks(); }); }); } })),
        el('div', { class: 'fb' }, ...(inLine.length ? inLine.map(b => el('div', { class: 'entry', onclick: () => b.url ? window.open(b.url, '_blank', 'noopener') : openReader(b.id, 1) },
          el('span', { text: b.url ? '🔗' : '📕' }), el('span', { class: 'nm', text: b.name }), b.size ? el('span', { class: 'dim', style: 'font-size:.72rem', text: Math.round(b.size / 1048576) + ' MB' }) : null,
          el('button', { class: 'small ghost', text: '✎', onclick: ev => { ev.stopPropagation(); askText('Rename book', b.name, n => { const l = bookList(); const x = l.find(y => y.id === b.id); if (x) x.name = n; saveBookList(l); renderBooks(); }); } }),
          el('button', { class: 'small ghost danger', text: '✕', onclick: ev => { ev.stopPropagation(); askConfirm('Remove "' + b.name + '"?', 'It is removed from this computer only.', 'Remove', () => { saveBookList(bookList().filter(x => x.id !== b.id)); DB.del(b.id, 'books').catch(() => { }); DB.del(b.id, 'booktext').catch(() => { }); openPdfs.delete(b.id); renderBooks(); }); } })))
          : [el('div', { class: 'dim', style: 'font-size:.8rem', text: 'No books yet.' })]))));
    }
    box.append(el('p', { class: 'dim', style: 'font-size:.78rem', text: 'Your books stay on this computer. Each player adds their own copies. The quick reference is a short summary in our own words. Your rulebook and your DM have the final say.' }));
  }
  async function openReader(id, page, highlight) {
    const meta = bookList().find(b => b.id === id); if (!meta) return;
    const m = modal(meta.name, true); m.style.width = 'min(1400px,100%)';
    const toc = el('div', { style: 'width:280px;flex:none;max-height:78vh;overflow:auto;border-right:1px solid var(--line);padding-right:8px;font-size:.85rem' }, el('div', { class: 'dim', text: 'Loading…' }));
    const canvas = el('canvas', { style: 'max-width:100%;border:1px solid var(--line);background:#fff' });
    const pnum = el('input', { type: 'number', min: 1, style: 'width:70px' }); const total = el('span', { class: 'dim' });
    let pdf, cur = page || 1, zoom = LS.get('nct-reader-zoom', 1.4), rendering = null;
    const view = el('div', { style: 'flex:1;min-width:0;max-height:78vh;overflow:auto;text-align:center' }, canvas);
    const go = async n => {
      if (!pdf) return; cur = Math.max(1, Math.min(pdf.numPages, n)); pnum.value = cur;
      const pg = await pdf.getPage(cur); const vp = pg.getViewport({ scale: zoom * (window.devicePixelRatio || 1) });
      canvas.width = vp.width; canvas.height = vp.height; canvas.style.width = (vp.width / (window.devicePixelRatio || 1)) + 'px';
      if (rendering) { try { rendering.cancel(); } catch (e) { } }
      rendering = pg.render({ canvasContext: canvas.getContext('2d'), viewport: vp }); try { await rendering.promise; } catch (e) { } view.scrollTop = 0;
    };
    const findIn = el('input', { class: 'grow', placeholder: 'Search this book', value: highlight || '' });
    const findRes = el('div', { class: 'col', style: 'gap:2px;margin:6px 0' });
    const doFind = async () => {
      const term = findIn.value.trim().toLowerCase(); findRes.textContent = ''; if (term.length < 3) return;
      findRes.append(el('div', { class: 'dim', text: 'Searching…' }));
      const pages = await bookText(id, (i, n) => { findRes.firstChild.textContent = 'Reading page ' + i + '/' + n + '…'; }); findRes.textContent = '';
      let n = 0; pages.forEach((t, i) => { if (n < 80 && t.toLowerCase().includes(term)) { n++; findRes.append(el('button', { class: 'small ghost', style: 'text-align:left;text-transform:none', text: 'p.' + (i + 1) + ' ' + t.slice(Math.max(0, t.toLowerCase().indexOf(term) - 20), t.toLowerCase().indexOf(term) + 40).replace(/\s+/g, ' '), onclick: () => go(i + 1) })); } });
      if (!n) findRes.append(el('div', { class: 'dim', text: 'Not found' }));
    };
    findIn.addEventListener('keydown', e => { if (e.key === 'Enter') doFind(); });
    m.append(el('div', { class: 'row', style: 'flex-wrap:wrap;margin-bottom:8px' },
      el('button', { text: '◀', onclick: () => go(cur - 1) }), el('span', { text: 'Page' }), pnum, el('span', null, '/ ', total), el('button', { text: '▶', onclick: () => go(cur + 1) }),
      el('button', { class: 'small', text: '−', onclick: () => { zoom = Math.max(0.5, zoom - 0.2); LS.set('nct-reader-zoom', zoom); go(cur); } }), el('button', { class: 'small', text: '+', onclick: () => { zoom = Math.min(4, zoom + 0.2); LS.set('nct-reader-zoom', zoom); go(cur); } }),
      el('div', { class: 'grow' }), findIn, el('button', { text: 'Find', onclick: doFind })),
      el('div', { class: 'row', style: 'align-items:flex-start;gap:12px' }, el('div', { class: 'col', style: 'width:280px;flex:none;gap:0' }, findRes, toc), view));
    toc.previousSibling;
    pnum.onchange = () => go(Number(pnum.value));
    try { pdf = await getPdf(id); } catch (e) { toc.textContent = e.message || 'Could not open this PDF'; return; }
    total.textContent = String(pdf.numPages);
    go(cur); if (highlight) doFind();
    // the book's own table of contents, sorted into chapters
    toc.textContent = '';
    const outline = await pdf.getOutline().catch(() => null);
    if (!outline || !outline.length) { toc.append(el('div', { class: 'dim', text: "This PDF has no chapter list. Use search instead." })); return; }
    const pageOf = async dest => { try { const d = typeof dest === 'string' ? await pdf.getDestination(dest) : dest; return d ? (await pdf.getPageIndex(d[0])) + 1 : null; } catch (e) { return null; } };
    const draw = (items, depth, into) => { for (const it of items) {
      const b = el('div', { class: 'entry', style: 'padding:3px 6px;margin-left:' + (depth * 12) + 'px;border:0', text: it.title, onclick: async () => { const pg = await pageOf(it.dest); if (pg) go(pg); } });
      into.append(b); if (it.items && it.items.length && depth < 3) draw(it.items, depth + 1, into); } };
    toc.append(el('div', { class: 'section-h', text: 'Chapters' })); draw(outline, 0, toc);
  }
  // short rules summaries, written for this app (not copied from the books)
  const QUICK_REF = {
    '2020': [
      ['Skill checks', ['Roll 1d10 + STAT + SKILL. Beat the difficulty: Easy 10 · Average 15 · Difficult 20 · Very Difficult 25 · Nearly Impossible 30.', 'A natural 10 explodes: roll again and add it. A natural 1 is a fumble, and the DM decides what goes wrong.', 'Contested checks: both sides roll and the higher total wins.']],
      ['Turn order', ['Initiative: 1d10 + REF (Solos add Combat Sense). Highest goes first.', 'A turn is about 3 seconds: move, plus one action. Each extra action in a turn is −3.']],
      ['Ranged attacks', ['Roll 1d10 + REF + weapon skill + weapon accuracy (WA) against the range difficulty:', 'Point blank 10 · Close (up to ¼ range) 15 · Medium (½ range) 20 · Long (full range) 25 · Extreme (up to 2× range) 30.', 'Common modifiers: aiming +1 per turn (max +3), ambush +5, target not moving +4, running −3, fast draw −3, called shot −4, off hand −3.', 'Three-round burst: +3 at close and medium range. If it hits, half of 1d6 rounds hit (round up).', 'Full auto: each point you beat the difficulty by is one more bullet hitting (up to the rounds fired). Close range gets +1 per 10 rounds; longer ranges −1 per 10.']],
      ['Weapon ranges', ['Pistol 50 m · SMG 150 m · Shotgun 50 m · Rifle 400 m · Thrown BODY × 10 m.', 'Range bands from the weapon\'s range: Point blank (next to them) 10 · Close (¼) 15 · Medium (½) 20 · Long (full) 25 · Extreme (2×) 30.']],
      ['Attack modifiers', ['Ambush +5 · Target immobile +4 · Large target +4 · 3-round burst +3 (close/medium) · Smartgun link +2 · Smartgoggles +2 · Targeting scope +2 · Target silhouetted +2 · Turret mounted +2 · Laser sight +1 · Aiming +1 per round (max +3).', 'Target dodging −2 · Turning to face −2 · Running −3 · Fast draw −3 · Off hand −3 · Called shot −4.']],
      ['Cover SP', ['Sheetrock 5 · Wood door 5 · Concrete 10 · Car body 10 · Heavy wood 15 · Steel door 20 · Brick wall 25 · Mailbox 25 · Curb 25 · Stone wall 30 · Tree/pole 30 · Engine block 35 · Hydrant 35.']],
      ['Unarmed', ['Punch or strike 1d6 ÷ 2 · Kick 1d6. Add the strength damage bonus. Martial Arts adds its skill level to the damage.']],
      ['Melee', ['Attacker: 1d10 + REF + melee skill. Defender: 1d10 + REF + Dodge & Escape (or their melee skill). Higher wins.', 'Strength damage bonus by BODY: 2 → −2 · 3-4 → −1 · 5-7 → 0 · 8-9 → +1 · 10 → +2 · 11-12 → +4 · 13-14 → +6 · 15+ → +8.']],
      ['Hit location (1d10)', ['1 Head · 2-4 Torso · 5 Right arm · 6 Left arm · 7-8 Right leg · 9-10 Left leg.']],
      ['Damage, step by step', ['1. Roll weapon damage.', '2. Subtract the armor SP at the hit location.', '3. Head hit: double what got through.', '4. Subtract the Body Type Modifier (BTM). If anything got past the armor, at least 1 point still lands.', '5. Mark it on the wound track. Armor that was beaten loses 1 SP.', 'More than 8 points to a limb in one hit: the limb is lost, and the character makes a death save at Mortal 0. A head hit doing 8 or more before doubling kills outright.']],
      ['Wounds', ['4 boxes per level. Light (1-4): no penalty. Serious (5-8): REF −2. Critical (9-12): REF, INT and COOL halved.', 'Mortal 0-6 (13-40): REF, INT and COOL ÷3, and you make a death save every turn. 41+: dead.']],
      ['Saves', ['Stun/Shock save (whenever you take damage): roll 1d10, you need BODY or less. Subtract the wound penalty first: Serious −1, Critical −2, Mortal 0 −3, and so on. Fail and you are out of the fight.', 'Death save (when mortally wounded, every turn): 1d10, you need BODY minus your Mortal level or less. Fail and you die.']],
      ['Body type', ['BTM by BODY: 2 → 0 · 3-4 → −1 · 5-7 → −2 · 8-9 → −3 · 10 → −4 · 11+ → −5.', 'Run = MA × 3 metres per turn. Leap = Run ÷ 4. Lift = BODY × 40 kg.']],
      ['Humanity & cyberware', ['Humanity = EMP × 10. Every implant costs Humanity Loss (HL).', 'For every full 10 points of Humanity lost, EMP drops by 1. At EMP 0 the character is a cyberpsycho and becomes the DM\'s.']]
    ],
    red: [
      ['Skill checks', ['Roll 1d10 + STAT + SKILL against a Difficulty Value (DV): Simple 9 · Everyday 13 · Difficult 15 · Professional 17 · Heroic 21 · Incredible 24 · Legendary 29.', 'A natural 10: roll again and add it. A natural 1: roll again and subtract it.', 'Contested checks: both sides roll and the higher total wins. Ties go to the defender.']],
      ['Turn order', ['Initiative: 1d10 + REF.', 'On your turn: one Move Action (up to MOVE × 2 metres) and one Action.']],
      ['Ranged attacks', ['Roll 1d10 + REF + weapon skill against the DV from your weapon type\'s range table (core rulebook).', 'A target with REF 8 or more can choose to dodge with DEX + Evasion instead of using the DV.', 'Aimed shot: −8 to hit. On the head, damage that gets through armor is doubled.']],
      ['Melee', ['Attacker: 1d10 + DEX + melee skill. Defender: 1d10 + DEX + Evasion.']],
      ['Damage', ['Roll the weapon\'s dice and subtract the SP of the head or body armor. What gets through comes off Hit Points.', 'Armor that is beaten loses 1 SP (ablation).', 'Two or more 6s on the damage dice is a Critical Injury: 5 extra damage that ignores armor, plus an injury from the table.']],
      ['Weapon damage by type', ['Medium pistol 2d6 · Heavy pistol 3d6 · Very heavy pistol 4d6 · SMG 2d6 · Heavy SMG 3d6.', 'Shotgun 5d6 · Assault rifle 5d6 · Sniper rifle 5d6 · Bow or crossbow 4d6 · Grenade launcher 6d6 · Rocket launcher 8d6.', 'Melee: light 1d6 · medium 2d6 · heavy 3d6 · very heavy 4d6.']],
      ['Armor (SP)', ['Leathers 4 · Kevlar 7 · Light armorjack 11 · Bodyweight suit 11 · Medium armorjack 12 · Heavy armorjack 13 · Flak 15 · Metalgear 18.']],
      ['Hit Points & wounds', ['HP = 10 + 5 × ((BODY + WILL) ÷ 2, rounded up).', 'Seriously Wounded (under half HP): −2 to all actions.', 'Mortally Wounded (under 1 HP): −4 to all actions, −6 MOVE, and a death save at the start of every turn. Roll 1d10 and you must get under your BODY. Each save makes the next one harder.']],
      ['Humanity & cyberware', ['Humanity = EMP × 10. Installing cyberware costs Humanity Loss.', 'EMP drops 1 for every full 10 Humanity lost. Run out and you are a cyberpsycho.']]
    ]
  };
  function rulesFor(line) { return (S && S.houseRules && S.houseRules[line]) || QUICK_REF[line]; }
  function openQuickRef(line, editing) {
    line = line === 'red' || line === '2020' ? line : LS.get('nct-qref', '2020'); LS.set('nct-qref', line);
    const custom = !!(S && S.houseRules && S.houseRules[line]);
    const m = modal((line === 'red' ? 'Cyberpunk RED' : 'Cyberpunk 2020') + ': rules quick reference' + (custom ? ' (house rules)' : ''), true);
    if (editing && isGM()) return editQuickRef(m, line);
    const q = el('input', { class: 'grow', placeholder: 'Filter, e.g. head, autofire, death' });
    const body = el('div', { class: 'col', style: 'gap:12px' });
    const draw = () => { body.textContent = ''; const t = q.value.trim().toLowerCase();
      for (const [title, lines] of rulesFor(line)) { const ls = t ? lines.filter(x => (title + ' ' + x).toLowerCase().includes(t)) : lines; if (!ls.length) continue;
        body.append(el('div', { class: 'box', style: 'border:1px solid var(--line);padding:10px' }, el('div', { class: 'section-h', style: 'margin:0 0 6px', text: title }), ...ls.map(x => el('div', { style: 'margin:3px 0;line-height:1.45;white-space:pre-wrap', text: x })))); }
      if (!body.children.length) body.append(el('div', { class: 'dim', text: 'Nothing matches.' })); };
    q.oninput = draw; draw();
    m.append(el('div', { class: 'row', style: 'margin-bottom:10px' }, q,
        isGM() ? el('button', { class: 'small pink', text: '✏ Edit rules', title: 'Change these rules for your game (players see your version)', onclick: () => openQuickRef(line, true) }) : null,
        el('button', { class: 'small', text: line === 'red' ? 'Switch to 2020' : 'Switch to RED', onclick: () => openQuickRef(line === 'red' ? '2020' : 'red') })), body,
      el('p', { class: 'dim', style: 'font-size:.78rem;margin-top:12px', text: custom ? "These are your DM's house rules for this game." : 'A short summary written for Night City Table. For full rules, open your rulebook in the Books tab. Your DM\'s ruling always wins.' }));
  }
  function editQuickRef(m, line) {
    const work = rulesFor(line).map(([t, ls]) => [t, ls.slice()]);
    const body = el('div', { class: 'col', style: 'gap:10px' });
    const draw = () => {
      body.textContent = '';
      work.forEach((sec, i) => {
        const title = el('input', { class: 'grow', value: sec[0], placeholder: 'Section title', oninput: e => { sec[0] = e.target.value; } });
        const ta = el('textarea', { style: 'width:100%;min-height:' + Math.min(260, 40 + sec[1].length * 38) + 'px;line-height:1.45', value: sec[1].join('\n'), placeholder: 'One rule per line', oninput: e => { sec[1] = e.target.value.split('\n'); } });
        body.append(el('div', { style: 'border:1px solid var(--line);padding:8px' },
          el('div', { class: 'row', style: 'margin-bottom:6px' }, title,
            el('button', { class: 'small ghost', text: '↑', title: 'Move up', disabled: i === 0, onclick: () => { work.splice(i - 1, 0, work.splice(i, 1)[0]); draw(); } }),
            el('button', { class: 'small ghost', text: '↓', title: 'Move down', disabled: i === work.length - 1, onclick: () => { work.splice(i + 1, 0, work.splice(i, 1)[0]); draw(); } }),
            el('button', { class: 'small danger', text: '✕', title: 'Delete this section', onclick: () => askConfirm('Delete this section?', '"' + (sec[0] || 'untitled') + '" and its rules will be removed when you save.', 'Delete', () => { work.splice(i, 1); draw(); }) })),
          ta));
      });
    };
    const save = () => { request({ type: 'rules.set', line, sections: work.map(([t, ls]) => [t.trim(), ls.map(x => x.trim()).filter(Boolean)]).filter(x => x[1].length) }); toast('House rules saved. Players see your version.'); setTimeout(() => openQuickRef(line), 150); };
    m.append(el('p', { class: 'dim', text: 'Change, add or remove anything. Each line in a box is one rule. Players see your version in this game.' }), body,
      el('div', { class: 'row', style: 'margin-top:12px;flex-wrap:wrap' },
        el('button', { text: '+ Add section', onclick: () => { work.push(['New rules', ['']]); draw(); setTimeout(() => { const ins = body.querySelectorAll('input'); ins[ins.length - 1].select(); }, 0); } }),
        el('button', { class: 'ghost', text: '↺ Reset to original', onclick: () => askConfirm('Go back to the original rules?', 'Your house rules for this game will be replaced with the original quick reference.', 'Reset', () => { request({ type: 'rules.set', line, sections: null }); toast('Back to the original rules'); setTimeout(() => openQuickRef(line), 150); }) }),
        el('div', { class: 'grow' }),
        el('button', { class: 'ghost', text: 'Cancel', onclick: () => openQuickRef(line) }),
        el('button', { class: 'primary', text: '✓ Save house rules', onclick: save })));
    draw();
  }

  // ================= TOKEN SIZE & AMMO TRACKER =================
  const SIZE_PRESETS = [[0.5, '½'], [1, '1'], [2, '2'], [3, '3'], [4, '4']];
  function setTokenSize(t, size) { const m = activeMap(); if (!m) return; size = Math.max(0.25, Math.min(10, Math.round(size * 4) / 4)); t.size = size; draw(); request({ type: 'token.update', mapId: m.id, id: t.id, patch: { size } }); }
  function renderTokenHud() {
    const hud = $('#tokenhud'); if (!hud) return;
    const m = S && activeMap(); const t = m && selected && m.tokens[selected];
    if (!t || !canMoveToken(t)) { hud.classList.add('hidden'); return; }
    if (hud.contains(document.activeElement) && document.activeElement.type === 'range') return;
    hud.classList.remove('hidden'); hud.textContent = '';
    const sh = t.sheetId && S.sheets[t.sheetId];
    hud.append(el('span', { class: 'tn', text: t.name || (sh && sh.name) || 'Token' }), el('span', { class: 'dim', text: 'Size' }),
      el('button', { class: 'small', text: '−', title: 'Smaller', onclick: () => setTokenSize(t, t.size - (t.size <= 1 ? 0.25 : 1)) }),
      el('span', { class: 'sz', text: (t.size % 1 ? t.size : t.size) + (t.size === 1 ? ' sq' : ' sq') }),
      el('button', { class: 'small', text: '+', title: 'Bigger', onclick: () => setTokenSize(t, t.size + (t.size < 1 ? 0.25 : 1)) }),
      el('input', { type: 'range', min: 0.25, max: 10, step: 0.25, value: t.size, title: 'Drag to resize', oninput: e => { t.size = Number(e.target.value); draw(); hud.querySelector('.sz').textContent = t.size + ' sq'; }, onchange: e => setTokenSize(t, Number(e.target.value)) }),
      ...SIZE_PRESETS.map(([v, l]) => el('button', { class: 'small' + (t.size === v ? ' primary' : ' ghost'), text: l, title: v + ' square' + (v === 1 ? '' : 's') + ' wide', onclick: () => setTokenSize(t, v) })),
      el('button', { class: 'small ghost', text: '✕', title: 'Deselect', onclick: () => { selected = null; draw(); renderTokenHud(); } }));
  }
  function openTokenSize(t) {
    const m = modal('Token size: ' + (t.name || 'token'));
    const val = el('div', { style: 'font-family:var(--display);font-size:2rem;color:var(--p);text-align:center', text: t.size + ' squares' });
    const r = el('input', { type: 'range', min: 0.25, max: 10, step: 0.25, value: t.size, style: 'width:100%', oninput: e => { t.size = Number(e.target.value); val.textContent = t.size + ' squares'; draw(); } });
    m.append(val, r, el('div', { class: 'row', style: 'flex-wrap:wrap;margin:10px 0' }, ...[[0.5, 'Tiny ½'], [1, 'Normal 1'], [2, 'Large 2'], [3, 'Huge 3'], [4, 'Vehicle 4'], [6, 'Big vehicle 6']].map(([v, l]) => el('button', { class: 'small', text: l, onclick: () => { r.value = v; r.oninput({ target: r }); } }))),
      el('p', { class: 'dim', style: 'font-size:.8rem', text: 'Size is how many grid squares wide the token is. One square is about 2 metres.' }),
      el('div', { class: 'row' }, el('div', { class: 'grow' }), el('button', { class: 'primary', text: 'Done', onclick: () => { setTokenSize(t, t.size); closeModal(); } })));
  }

  // ammo: rounds left in each gun, shown outside the sheet for your active character
  const magSize = w => parseInt(w.shots, 10) || 0;
  function ammoSheet() {
    if (!S) return null;
    const mine = Object.values(S.sheets).filter(x => canEditSheet(x)); if (!mine.length) return null;
    let cur = S.sheets[LS.get('nct-active-sheet-' + S.id, '')]; if (!cur || !canEditSheet(cur)) cur = mine[0];
    return cur;
  }
  function useAmmo(sh, wi, n, quiet) {
    const s2 = N.clone(sh); const w = s2.weapons[wi]; if (!w || !magSize(w)) return true;
    if (w.left <= 0) { toast('*Click* ' + (w.name || 'Weapon') + ' is empty. Reload!', true); return false; }
    const used = Math.min(n, w.left); w.left -= used; request({ type: 'sheet.upsert', sheet: s2 });
    if (!quiet && used < n) toast('Only ' + used + ' round' + (used === 1 ? '' : 's') + ' left to fire');
    return true;
  }
  function reload(sh, wi) {
    const s2 = N.clone(sh); const w = s2.weapons[wi]; if (!w) return;
    if (w.mags > 0) w.mags -= 1; else toast('Reloaded (no spare magazines tracked)');
    w.left = magSize(w); w.jammed = false; request({ type: 'sheet.upsert', sheet: s2 });
  }
  let ammoOpen = LS.get('nct-ammo-open', true);
  function renderAmmoBar() {
    const bar = $('#ammobar'); if (!bar) return;
    const sh = ammoSheet(); const guns = sh ? sh.weapons.map((w, i) => [w, i]).filter(([w]) => magSize(w) > 0) : [];
    if (!guns.length) { bar.classList.add('hidden'); return; }
    if (bar.contains(document.activeElement) && document.activeElement.matches('input')) return;
    bar.classList.remove('hidden'); bar.textContent = '';
    bar.append(el('div', { class: 'row', style: 'cursor:pointer', onclick: () => { ammoOpen = !ammoOpen; LS.set('nct-ammo-open', ammoOpen); renderAmmoBar(); } },
      el('span', { class: 'section-h grow', style: 'margin:0', text: (ammoOpen ? '▾ ' : '▸ ') + 'Ammo · ' + sh.name }),
      ammoOpen ? null : el('span', { class: 'dim', style: 'font-size:.75rem', text: guns.map(([w]) => w.left + '/' + magSize(w)).join('  ') })));
    if (!ammoOpen) return;
    for (const [w, i] of guns) {
      const max = magSize(w), left = Math.max(0, Math.min(w.left, max));
      bar.append(el('div', { class: 'ammo' },
        el('span', { class: 'an', text: w.name || 'Weapon', title: w.name }),
        el('span', { class: 'ac' + (left === 0 ? ' empty' : left <= Math.ceil(max / 4) ? ' low' : ''), text: left + ' / ' + max + (w.mags ? '  +' + w.mags + ' mag' + (w.mags === 1 ? '' : 's') : '') }),
        max <= 60 ? el('div', { class: 'rounds' }, ...Array.from({ length: max }, (_, k) => el('i', { class: k < left ? '' : 'e' }))) : null,
        el('div', { class: 'ab' },
          el('button', { class: 'small pink', text: '🎯', title: 'Attack your target with this gun', onclick: () => openAttack(i) }),
          el('button', { class: 'small', text: '−1', title: 'Fire one round', onclick: () => useAmmo(sh, i, 1) }),
          el('button', { class: 'small', text: '−3', title: 'Three-round burst', onclick: () => useAmmo(sh, i, 3) }),
          el('button', { class: 'small', text: '−10', title: 'Full auto (10 rounds)', onclick: () => useAmmo(sh, i, 10) }),
          el('button', { class: 'small ghost', text: '−?', title: 'Fire a chosen number of rounds', onclick: () => askText('How many rounds?', String(Number(w.rof) || 10), v => { const n = parseInt(v, 10); if (n > 0) useAmmo(sh, i, n); }) }),
          el('button', { class: 'small primary', text: '⟳ Reload', onclick: () => reload(sh, i) }),
          el('button', { class: 'small ghost', text: 'mags −', title: 'One fewer spare magazine', onclick: () => { const s2 = N.clone(sh); s2.weapons[i].mags = Math.max(0, (s2.weapons[i].mags || 0) - 1); request({ type: 'sheet.upsert', sheet: s2 }); } }),
          el('button', { class: 'small ghost', text: 'mags +', title: 'One more spare magazine', onclick: () => { const s2 = N.clone(sh); s2.weapons[i].mags = (s2.weapons[i].mags || 0) + 1; request({ type: 'sheet.upsert', sheet: s2 }); } }))));
    }
  }

  // ================= TARGETING & ATTACKS =================
  let targetId = null;
  function myTokenOnMap() {
    const m = activeMap(); const sh = ammoSheet(); if (!m || !sh) return null;
    return Object.values(m.tokens).find(t => t.sheetId === sh.id) || null;
  }
  function setTarget(t) { targetId = t ? t.id : null; draw(); renderAmmoBar(); if (t) toast('🎯 Target: ' + (t.name || (S.sheets[t.sheetId] && S.sheets[t.sheetId].name) || 'token'));
    if (t && pendingAttack) { const pa = pendingAttack; pendingAttack = null; setTool('move'); setTimeout(() => openAttack(pa.weaponChoice, pa.sheetId), 50); } }
  function drawTargeting(m, v) {
    const t = targetId && m.tokens[targetId]; if (!t || (t.hidden && !isGM())) return;
    const g = m.grid.size, p = t.size * g, cx = t.x + p / 2, cy = t.y + p / 2, r = p / 2 + 6 / v.z;
    ctx.save(); ctx.strokeStyle = '#ff3344'; ctx.lineWidth = 2.5 / v.z; ctx.shadowColor = '#ff3344'; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
    for (const a of [0, 1, 2, 3]) { const ang = a * Math.PI / 2; ctx.beginPath(); ctx.moveTo(cx + Math.cos(ang) * (r - 8 / v.z), cy + Math.sin(ang) * (r - 8 / v.z)); ctx.lineTo(cx + Math.cos(ang) * (r + 10 / v.z), cy + Math.sin(ang) * (r + 10 / v.z)); ctx.stroke(); }
    const mine = myTokenOnMap();
    if (mine && mine.id !== t.id) {
      const q = mine.size * g, x1 = mine.x + q / 2, y1 = mine.y + q / 2; const dist = N.tokenDistance(m, mine, t);
      ctx.setLineDash([6 / v.z, 6 / v.z]); ctx.globalAlpha = 0.7; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(cx, cy); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.shadowBlur = 0;
      const label = '🎯 ' + dist + ' m'; ctx.font = 'bold ' + (14 / v.z) + 'px "Share Tech Mono", monospace'; const tw = ctx.measureText(label).width;
      const lx = (x1 + cx) / 2 - tw / 2, ly = (y1 + cy) / 2 - 8 / v.z;
      ctx.fillStyle = '#000d'; ctx.fillRect(lx - 4 / v.z, ly - 14 / v.z, tw + 8 / v.z, 19 / v.z); ctx.fillStyle = '#ff3344'; ctx.fillText(label, lx, ly);
    }
    ctx.restore();
  }
  let pendingAttack = null; // waiting for the player to click who to attack
  function openAttack(weaponChoice, sheetId) {
    const m = activeMap(); if (!m) return toast('Put up a map first', true);
    // who attacks: the character whose turn it is (if you can use it), else your active character
    const init = S.init; const curE = init && init.list && init.list[init.turn]; const turnSheet = curE && curE.sheetId && S.sheets[curE.sheetId];
    const sh = (sheetId && S.sheets[sheetId]) || (turnSheet && canEditSheet(turnSheet) && Object.values(m.tokens).some(t => t.sheetId === turnSheet.id) ? turnSheet : null) || ammoSheet();
    if (!sh) return toast('Make or import a character first', true);
    const me2 = Object.values(m.tokens).find(t => t.sheetId === sh.id); if (!me2) return toast('Place ' + sh.name + ' on the map first (Sheets → Place)', true);
    { const wc = weaponChoice !== undefined && !String(weaponChoice).startsWith('unarmed') ? sh.weapons[Number(weaponChoice)] : null; // grenades & launchers: pick a spot, not a token
      if (wc && N.blastRadius(wc) > 0 && !N.isMeleeWeapon(wc)) return aimArea(sh, me2, Number(weaponChoice)); }
    const tgt = targetId && m.tokens[targetId];
    if (!tgt || tgt.id === me2.id) { pendingAttack = { weaponChoice, sheetId: sh.id }; setTool('target'); return toast('🎯 Click the token ' + sh.name + ' should attack', false); }
    pendingAttack = null;
    const tsh = tgt.sheetId && S.sheets[tgt.sheetId]; const tName = (tsh && tsh.name) || tgt.name || 'target';
    const dist = N.tokenDistance(m, me2, tgt);
    const mm = modal('🎯 ' + sh.name + ' attacks ' + tName, true);
    const wsel = el('select', { class: 'grow' }, ...sh.weapons.map((w, i) => el('option', { value: String(i), text: (w.name || 'Weapon') + ' · ' + (w.damage || '?') + (parseInt(w.shots, 10) ? ' · ' + (w.left ?? w.shots) + '/' + w.shots + ' rds' : '') , selected: String(weaponChoice) === String(i) })),
      el('option', { value: 'unarmed:punch', text: 'Unarmed: Punch (1d6/2)', selected: weaponChoice === 'unarmed:punch' }), el('option', { value: 'unarmed:kick', text: 'Unarmed: Kick (1d6)' }), el('option', { value: 'unarmed:strike', text: 'Unarmed: Strike (1d6/2)' }));
    if (weaponChoice === undefined && !sh.weapons.length) wsel.value = 'unarmed:punch';
    const mode = el('select', null, el('option', { value: 'single', text: 'Single shot' }), el('option', { value: 'burst', text: '3-round burst (+3 close/medium)' }), el('option', { value: 'auto', text: 'Full auto' }), el('option', { value: 'suppress', text: 'Suppressive fire (hose an area)' }));
    const width = el('input', { type: 'number', value: 4, min: 1, max: 40, style: 'width:64px', title: 'Width of the zone in metres' });
    const areaBtn = el('button', { class: 'pink hidden', text: '💣 Throw / fire at a spot', onclick: () => { closeModal(); aimArea(sh, me2, Number(wsel.value)); } });
    const unjamBtn = el('button', { class: 'hidden', text: '🔧 UNJAM', onclick: () => { request({ type: 'weapon.unjam', sheetId: sh.id, wi: Number(wsel.value) }); closeModal(); } });
    const rounds = el('input', { type: 'number', value: 10, min: 1, max: 200, style: 'width:70px', title: 'Rounds fired' });
    const called = el('select', { class: 'hidden' }, el('option', { value: '', text: 'Random (roll 1d10)' }), ...N.LOCS.map(([k, l]) => el('option', { value: k, text: 'Called shot: ' + l + ' (−4)' })));
    // aim: click a body part on the target (−4 to hit), or leave it to the dice
    const body = el('div', { class: 'aimbody' });
    const drawBody = () => { body.textContent = ''; const spAt = k => tsh ? N.effSP(tsh, k) : null;
      const part = (k, l) => el('button', { class: 'aim-' + k + (called.value === k ? ' on' : ''), title: (called.value === k ? 'Aiming here. Click again to stop aiming.' : 'Aim at the ' + l.toLowerCase() + ' (−4 to hit)') + (tsh ? ' · armor SP ' + spAt(k) : ''), onclick: () => { called.value = called.value === k ? '' : k; drawBody(); update(); } },
        el('span', { text: l }), tsh ? el('small', { text: 'SP ' + spAt(k) }) : null);
      body.append(part('head', 'Head'), part('rArm', 'R.Arm'), part('torso', 'Torso'), part('lArm', 'L.Arm'), part('rLeg', 'R.Leg'), part('lLeg', 'L.Leg'),
        el('button', { class: 'aim-any' + (!called.value ? ' on' : ''), text: 'Anywhere (dice pick)', onclick: () => { called.value = ''; drawBody(); update(); } })); };
    drawBody();
    const cover = el('select', null, el('option', { value: '0', text: 'No cover' }), ...N.COVER.map(([n, v]) => el('option', { value: String(v), text: n + ' (SP ' + v + ')' })));
    const ap = el('input', { type: 'checkbox' });
    const extra = el('input', { value: '', placeholder: 'e.g. +2 or -3', style: 'width:110px', title: 'Anything else the DM says' });
    const draft = N.clone(sh);
    const chips = el('div');
    const preview = el('div', { class: 'mono', style: 'background:var(--field);border:1px solid var(--line);padding:10px;line-height:1.7;white-space:pre-wrap;margin-top:10px' });
    const modsStr = kind => activeMods(draft, kind).map(md => modValue(draft, md)).join('');
    const update = () => {
      const wv = wsel.value; const w = wv.startsWith('unarmed:') ? null : draft.weapons[Number(wv)];
      const melee = !w || N.isMeleeWeapon(w);
      mode.disabled = melee; rounds.style.display = (mode.value === 'auto' || mode.value === 'suppress') && !melee ? '' : 'none'; width.style.display = mode.value === 'suppress' && !melee ? '' : 'none';
      areaBtn.classList.toggle('hidden', !(w && !melee && N.blastRadius(w) > 0)); unjamBtn.classList.toggle('hidden', !(w && w.jammed));
      const lines = ['Distance to ' + tName + ': ' + dist + ' m'];
      if (w && w.jammed) lines.push('⚠ ' + (w.name || 'This weapon') + ' is JAMMED. Clear it first (UNJAM uses your action).');
      if (!melee && mode.value === 'suppress') lines.push('Suppressive fire: ' + rounds.value + ' rounds across ' + width.value + ' m around ' + tName + '. Everyone in the zone must beat ' + Math.ceil((Number(rounds.value) || 1) / (Number(width.value) || 1)) + ' on 1d10 + REF + Athletics or take 1d6 hits.');
      if (w && !melee && N.blastRadius(w) > 0) lines.push('💣 This is an area weapon (' + N.blastRadius(w) + ' m blast). Use "Throw / fire at a spot" to aim at the ground.');
      if (melee) { lines.push(dist > 3 ? '⚠ Too far for melee: move next to them first' : 'Melee: your roll vs their REF + Dodge & Escape (they roll automatically)'); }
      else {
        const range = N.weaponRange(w, draft), band = N.rangeBand(dist, range);
        lines.push('Weapon range ' + range + ' m → ' + (band < 0 ? '⚠ OUT OF RANGE (max ' + range * 2 + ' m)' : N.RANGE_BANDS[band][0] + ': you need ' + N.RANGE_BANDS[band][1] + ' or more'));
        const mag = parseInt(w.shots, 10) || 0; if (mag) lines.push('Ammo: ' + (w.left ?? mag) + ' / ' + mag + (mode.value === 'burst' ? ' → uses 3' : mode.value === 'auto' ? ' → uses ' + rounds.value : ' → uses 1'));
      }
      const skillName = w ? (w.skill || N.weaponSkill(w.type)) : (((draft.skills.find(k => k.name === 'Martial Arts') || {}).value || 0) > ((draft.skills.find(k => k.name === 'Brawling') || {}).value || 0) ? 'Martial Arts' : 'Brawling');
      const sk = (draft.skills.find(k => k.name.toLowerCase() === skillName.toLowerCase()) || { value: 0 }).value;
      const tog = modsStr('hit');
      const skO = draft.skills.find(k => k.name.toLowerCase() === skillName.toLowerCase()); const aSt = skO && N.STATS.includes(skO.stat) ? skO.stat : 'REF';
      lines.push('Your roll: 1d10! + ' + aSt + ' ' + N.effStat(draft, aSt) + ' + ' + skillName + ' ' + sk + (w && Number(w.wa) ? ' + WA ' + w.wa : '') + (called.value ? ' − 4 called shot' : '') + (tog ? ' ' + tog + ' (toggles)' : '') + (extra.value ? ' ' + extra.value : ''));
      const sdb = melee ? N.strBonus(N.statVal(draft, 'BODY')) : 0;
      const dt = modsStr('dmg'); lines.push('Damage on a hit: ' + (w ? w.damage : (wv === 'unarmed:kick' ? '1d6' : '1d6 ÷ 2')) + (sdb ? ' ' + sign(sdb) + ' strength (BODY)' : '') + (w && melee && /mono/i.test(w.name + ' ' + w.type) ? ' · monoblade: armor counts half' : '') + (dt ? ' ' + dt + ' (toggles)' : '') + (Number(cover.value) ? ' · target behind SP ' + cover.value + ' cover' : '') + (ap.checked ? ' · AP (armor halved)' : ''));
      if (tsh) lines.push(tName + ': SP ' + N.LOCS.map(([k, l]) => l + ' ' + N.effSP(tsh, k)).join(', ') + ' · BTM ' + N.derived(tsh).btm);
      else if (tgt.sheetId) lines.push(tName + " is the DM's character: their armor and wounds are worked out by the DM's app.");
      else lines.push(tName + ' has no character sheet, so damage is only reported (not applied).');
      preview.textContent = lines.join('\n');
      chips.textContent = ''; chips.append(el('div', { class: 'dim', style: 'font-size:.75rem;margin:6px 0 3px', text: 'Toggles (click to switch on/off):' }), modChips(draft, true, () => { saveSheetNow(draft); update(); }));
    };
    [wsel, mode, rounds, width, called, cover, ap, extra].forEach(x => x.addEventListener('input', update));
    const go = () => {
      const x = (extra.value || '').trim(); if (x && N.cleanModValue(x) === null) return toast('"' + x + '" isn\'t a modifier like +2 or -3', true);
      const names = activeMods(draft, 'hit').map(md => md.name + ' ' + modValue(draft, md)).concat(x ? ['DM ' + N.cleanModValue(x)] : []);
      request({ type: 'attack', mapId: m.id, attackerToken: me2.id, targetToken: tgt.id, weapon: wsel.value, mode: mode.value, rounds: Number(rounds.value) || 10, width: Number(width.value) || 4,
        called: called.value, cover: Number(cover.value) || 0, ap: ap.checked, hitMod: modsStr('hit') + (x ? N.cleanModValue(x) : ''), dmgMod: modsStr('dmg'), hitNote: names.join(', ') });
      closeModal(); if (curTab !== 'chat') flashChat();
    };
    mm.append(el('div', { class: 'col' },
      el('div', { class: 'row' }, el('label', { text: 'Weapon' }), wsel),
      el('div', { class: 'row', style: 'flex-wrap:wrap' }, el('label', { text: 'Fire' }), mode, rounds, width, areaBtn, unjamBtn),
      el('div', { class: 'aimwrap' }, el('div', null, el('b', { text: 'Aim at' }), el('div', { class: 'dim', style: 'font-size:.72rem;max-width:200px', text: 'Pick a body part to aim at (−4 to hit), or let the dice pick. A head hit does double damage.' })), body, called),
      el('div', { class: 'row', style: 'flex-wrap:wrap' }, el('label', { text: 'Target cover' }), cover, el('label', { class: 'row' }, ap, 'Armor-piercing ammo'), el('label', { text: 'Extra' }), extra)),
      chips, preview,
      el('div', { class: 'row', style: 'margin-top:12px' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: closeModal }), el('button', { class: 'pink', style: 'padding:10px 22px', text: '🎯 ATTACK', onclick: go })));
    update();
  }
  function combatMsgEl(m) {
    const c = m.combat;
    const d = el('div', { class: 'msg combat' + (c.hit ? ' hit' : ' miss'), style: '--c:' + (c.hit ? 'var(--red)' : 'var(--dim)') },
      el('span', { class: 'when', text: timeStr(m.ts) }), el('div', { class: 'who', text: '🎯 ' + c.title }),
      el('div', { class: 'total' }, c.hit ? (c.hits > 1 ? c.hits + ' HITS' : 'HIT') : 'MISS',
        c.hit && c.wounds ? el('span', { class: 'badge b-fail', text: c.wounds + ' WOUND' + (c.wounds === 1 ? '' : 'S') }) : null,
        c.hit && !c.wounds ? el('span', { class: 'badge b-vis', text: 'ARMOR STOPPED IT' }) : null,
        c.crit ? el('span', { class: 'badge b-crit', text: 'CRITICAL!' }) : null, c.fumble ? el('span', { class: 'badge b-fum', text: 'FUMBLE' }) : null),
      c.plain ? el('div', { class: 'plain' }, ...c.plain.map(t => el('div', { text: t }))) : null,
      c.plain ? el('details', { class: 'brk' }, el('summary', { text: 'Show the dice and math' }), el('div', { style: 'white-space:pre-wrap', text: c.lines.join('\n') }))
        : el('div', { class: 'brk', style: 'white-space:pre-wrap', text: c.lines.join('\n') }));
    return d;
  }

  // ================= RIGHT-CLICK: only the game's own menus =================
  // (text boxes keep the normal copy / paste menu)
  document.addEventListener('contextmenu', e => { if (!(e.target.closest && e.target.closest('input,textarea,[contenteditable="true"]'))) e.preventDefault(); });

  // ================= TOKEN: TURN / FLIP =================
  function tokenNow(t) { const m = activeMap(); return m && m.tokens[t.id]; }
  function updTok(t, patch) { const m = activeMap(); if (m) request({ type: 'token.update', mapId: m.id, id: t.id, patch }); }
  function openTurn(t0) {
    const m = modal('Turn / flip: ' + (t0.name || 'token'));
    const dirs = [['↖', 315], ['↑', 0], ['↗', 45], ['←', 270], ['', null], ['→', 90], ['↙', 225], ['↓', 180], ['↘', 135]];
    const slider = el('input', { type: 'range', min: 0, max: 359, step: 1, value: t0.rot || 0, class: 'grow' });
    const deg = el('span', { class: 'mono', style: 'width:48px', text: (t0.rot || 0) + '°' });
    const set = rot => { slider.value = rot; deg.textContent = rot + '°'; updTok(t0, { rot }); };
    slider.oninput = () => { deg.textContent = slider.value + '°'; };
    slider.onchange = () => set(Number(slider.value));
    m.append(el('p', { class: 'dim', text: 'Point the token the way it faces. Tip: select a token and press Q / E to turn it 45° (hold Shift for 15°), F to flip.' }),
      el('div', { class: 'turngrid' }, ...dirs.map(([a, r]) => r === null ? el('div', { class: 'turnc', text: '◎' }) : el('button', { class: 'turnb', text: a, title: r + '°', onclick: () => set(r) }))),
      el('div', { class: 'row', style: 'margin-top:10px' }, el('label', { text: 'Exact' }), slider, deg),
      el('div', { class: 'row', style: 'margin-top:10px' },
        el('button', { text: '⟲ 45°', onclick: () => set((((tokenNow(t0) || t0).rot || 0) + 315) % 360) }),
        el('button', { text: '⟳ 45°', onclick: () => set((((tokenNow(t0) || t0).rot || 0) + 45) % 360) }),
        el('button', { class: 'pink', text: '⇋ Flip (mirror)', onclick: () => updTok(t0, { flip: !(tokenNow(t0) || t0).flip }) }),
        el('div', { class: 'grow' }),
        el('button', { class: 'ghost', text: 'Reset', onclick: () => { set(0); updTok(t0, { flip: false }); } })));
  }

  // ================= TOKEN: FACES (transformations) =================
  function openFaces(t0) {
    const m = modal('Faces / transform: ' + (t0.name || 'token'), true);
    const list = el('div', { class: 'faces' });
    const sh = t0.sheetId && S.sheets[t0.sheetId];
    const draw = () => {
      const t = tokenNow(t0) || t0; const faces = t.faces || []; list.textContent = '';
      const card = (img, name, idx) => el('div', { class: 'facecard' + ((t.face || 0) === idx ? ' on' : ''), title: 'Switch to ' + name, onclick: () => { updTok(t, { face: idx }); setTimeout(draw, 80); } },
        img ? el('img', { src: img }) : el('div', { class: 'faceblank', text: (t.name || '?').slice(0, 2).toUpperCase() }), el('div', { class: 'fn', text: name }),
        idx > 0 ? el('button', { class: 'small ghost fx', text: '✕', title: 'Remove this face', onclick: e => { e.stopPropagation(); const nf = faces.filter((_, i) => i !== idx - 1); updTok(t, { faces: nf, face: (t.face === idx ? 0 : t.face > idx ? t.face - 1 : t.face) }); setTimeout(draw, 80); } }) : null);
      list.append(card(t.img || (sh && sh.portrait) || '', 'Normal', 0));
      faces.forEach((f, i) => list.append(card(f.img, f.name, i + 1)));
    };
    const addFace = url => { const t = tokenNow(t0) || t0; const faces = (t.faces || []).slice(); if (faces.length >= 8) return toast('A token can have up to 8 extra faces', true);
      askText('Name this face (e.g. "Combat mode", "Wolf form")', 'Face ' + (faces.length + 1), name => { faces.push({ name: name || 'Face', img: url }); updTok(t, { faces, face: faces.length }); setTimeout(() => openFaces(t0), 120); }); };
    m.append(el('p', { class: 'dim', text: 'Give this token extra looks for transformations, disguises or cyber-modes. Click a face to switch to it; everyone sees the change.' }), list,
      el('div', { class: 'row', style: 'margin-top:12px' },
        el('button', { class: 'primary', text: '+ Add face from a picture…', onclick: () => pickImage(320, url => addFace(url)) }),
        el('button', { class: 'pink', text: '🪙 Make one in the token maker…', onclick: () => openTokenMaker(url => addFace(url)) })));
    draw();
  }

  // ================= TOKEN: CONDITIONS =================
  function openConditions(t0) {
    const m = modal('Conditions: ' + (t0.name || 'token'));
    const box = el('div', { class: 'condgrid' });
    const draw = () => {
      const t = tokenNow(t0) || t0; const on = new Set(t.conds || []); box.textContent = '';
      for (const [k, label, icon] of N.CONDITIONS) box.append(el('button', { class: 'cond' + (on.has(k) ? ' on' : ''), onclick: () => { const n = new Set((tokenNow(t0) || t0).conds || []); n.has(k) ? n.delete(k) : n.add(k); updTok(t0, { conds: [...n] }); setTimeout(draw, 80); } },
        el('span', { class: 'ci', text: icon }), label));
    };
    m.append(el('p', { class: 'dim', text: 'Markers show as badges on the token for everyone.' }), box,
      el('div', { class: 'row', style: 'margin-top:10px' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Clear all', onclick: () => { updTok(t0, { conds: [] }); setTimeout(draw, 80); } })));
    draw();
  }

  // ================= TOKEN MAKER (TokenStamp-style) =================
  function openTokenMaker(onDone, opts) {
    opts = opts || {};
    const OUT = 320, P = 400; // saved size, preview size
    const m = modal('🪙 Token maker', true);
    const cv2 = el('canvas', { width: P, height: P, class: 'tm-canvas', title: 'Drag to move the picture, scroll (or pinch) to zoom' });
    const g = cv2.getContext('2d');
    const st = Object.assign({ img: null, x: 0, y: 0, z: 1, rot: 0, shape: 'circle', border: 'neon', color: LS.get('nct-tm-color', '#05d9e8'), color2: LS.get('nct-tm-color2', '#ff2a6d'), width: 10, bg: '#0b0f1a' }, LS.get('nct-tm', {}), { img: null });
    const SHAPES = [['circle', '● Circle'], ['square', '■ Square'], ['hex', '⬢ Hex']];
    const BORDERS = [['neon', 'Neon glow'], ['solid', 'Solid'], ['double', 'Double ring'], ['tech', 'Tech segments'], ['notch', 'Corner brackets'], ['none', 'No border']];
    function path(c, cx, cy, r) {
      c.beginPath();
      if (st.shape === 'circle') c.arc(cx, cy, r, 0, Math.PI * 2);
      else if (st.shape === 'square') { const k = r * 0.12; c.roundRect ? c.roundRect(cx - r, cy - r, 2 * r, 2 * r, k) : c.rect(cx - r, cy - r, 2 * r, 2 * r); }
      else { for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; c[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * r, cy + Math.sin(a) * r); } c.closePath(); }
    }
    function render(c, S2) {
      const k = S2 / P, cx = S2 / 2, cy = S2 / 2, bw = st.border === 'none' ? 0 : st.width * k, r = S2 / 2 - bw / 2 - (st.border === 'neon' ? 10 * k : 2 * k);
      c.clearRect(0, 0, S2, S2);
      c.save(); path(c, cx, cy, r); c.fillStyle = st.bg; c.fill(); c.clip();
      if (st.img) { c.translate(cx + st.x * k, cy + st.y * k); c.rotate(st.rot * Math.PI / 180); const base = Math.max((2 * r) / st.img.naturalWidth, (2 * r) / st.img.naturalHeight) * st.z; c.drawImage(st.img, -st.img.naturalWidth * base / 2, -st.img.naturalHeight * base / 2, st.img.naturalWidth * base, st.img.naturalHeight * base); }
      c.restore();
      if (!bw) return;
      c.save(); c.lineWidth = bw; c.strokeStyle = st.color; c.lineJoin = 'round';
      if (st.border === 'neon') { c.shadowColor = st.color; c.shadowBlur = 14 * k; path(c, cx, cy, r); c.stroke(); c.shadowBlur = 0; c.lineWidth = Math.max(1, bw * 0.3); c.strokeStyle = '#ffffffcc'; path(c, cx, cy, r); c.stroke(); }
      else if (st.border === 'solid') { path(c, cx, cy, r); c.stroke(); }
      else if (st.border === 'double') { path(c, cx, cy, r); c.stroke(); c.lineWidth = Math.max(1, bw * 0.45); c.strokeStyle = st.color2; path(c, cx, cy, r - bw * 1.1); c.stroke(); }
      else if (st.border === 'tech') { path(c, cx, cy, r); c.strokeStyle = '#000'; c.stroke(); c.strokeStyle = st.color; c.setLineDash([r * 0.42, r * 0.12]); path(c, cx, cy, r); c.stroke(); c.setLineDash([]); c.lineWidth = Math.max(1, bw * 0.3); c.strokeStyle = st.color2; path(c, cx, cy, r - bw * 0.9); c.stroke(); }
      else if (st.border === 'notch') { path(c, cx, cy, r); c.lineWidth = Math.max(1, bw * 0.35); c.stroke(); c.lineWidth = bw; c.strokeStyle = st.color2;
        for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; c.beginPath(); if (st.shape === 'circle' || st.shape === 'hex') c.arc(cx, cy, r, a - 0.28, a + 0.28); else { const sx = Math.sign(Math.cos(a)), sy = Math.sign(Math.sin(a)), L = r * 0.45; c.moveTo(cx + sx * r, cy + sy * (r - L)); c.lineTo(cx + sx * r, cy + sy * r); c.lineTo(cx + sx * (r - L), cy + sy * r); } c.stroke(); } }
      c.restore();
    }
    const draw = () => { render(g, P); if (!st.img) { g.fillStyle = '#8aa0c2'; g.font = '16px "Share Tech Mono", monospace'; g.textAlign = 'center'; g.fillText('Pick a picture (or paste one)', P / 2, P / 2); } };
    const setImg = src => { const im = new Image(); im.onload = () => { st.img = im; st.x = st.y = 0; st.z = 1; st.rot = 0; zoom.value = 1; draw(); }; im.onerror = () => toast("Couldn't open that picture", true); im.src = src; };
    const fromFile = f => { if (!f || !/^image\//.test(f.type)) return toast('That is not a picture', true); const rd = new FileReader(); rd.onload = () => setImg(rd.result); rd.readAsDataURL(f); };
    // drag & zoom
    let dragP = null;
    cv2.addEventListener('pointerdown', e => { if (!st.img) return; dragP = { x: e.clientX, y: e.clientY, ox: st.x, oy: st.y }; try { cv2.setPointerCapture(e.pointerId); } catch (er) { } });
    cv2.addEventListener('pointermove', e => { if (!dragP) return; const sc = P / cv2.getBoundingClientRect().width; st.x = dragP.ox + (e.clientX - dragP.x) * sc; st.y = dragP.oy + (e.clientY - dragP.y) * sc; draw(); });
    cv2.addEventListener('pointerup', () => { dragP = null; });
    cv2.addEventListener('wheel', e => { if (!st.img) return; e.preventDefault(); st.z = Math.max(0.2, Math.min(8, st.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08))); zoom.value = st.z; draw(); }, { passive: false });
    cv2.addEventListener('dragover', e => e.preventDefault());
    cv2.addEventListener('drop', e => { e.preventDefault(); fromFile(e.dataTransfer.files[0]); });
    const onPaste = e => { const it = [...(e.clipboardData || {}).items || []].find(i => i.type.startsWith('image/')); if (it) fromFile(it.getAsFile()); };
    document.addEventListener('paste', onPaste);
    const zoom = el('input', { type: 'range', min: 0.2, max: 6, step: 0.01, value: 1, class: 'grow', oninput: e => { st.z = Number(e.target.value); draw(); } });
    const rotI = el('input', { type: 'range', min: -180, max: 180, step: 1, value: 0, class: 'grow', oninput: e => { st.rot = Number(e.target.value); draw(); } });
    const save = () => { LS.set('nct-tm', { shape: st.shape, border: st.border, color: st.color, color2: st.color2, width: st.width, bg: st.bg }); };
    const chooser = (list, key) => el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...list.map(([k, l]) => { const b = el('button', { class: 'small' + (st[key] === k ? ' primary' : ''), text: l, onclick: () => { st[key] = k; save(); [...b.parentNode.children].forEach(x => x.classList.remove('primary')); b.classList.add('primary'); draw(); } }); return b; }));
    const color = (key, title) => el('input', { type: 'color', value: st[key], title, oninput: e => { st[key] = e.target.value; save(); draw(); } });
    const file = el('input', { type: 'file', accept: 'image/*', class: 'hidden', onchange: e => fromFile(e.target.files[0]) });
    const finish = () => {
      if (!st.img) return toast('Pick a picture first', true);
      const out = el('canvas', { width: OUT, height: OUT }); render(out.getContext('2d'), OUT);
      let url; try { url = out.toDataURL('image/png'); if (url.length > 500000) url = out.toDataURL('image/webp', 0.9); } catch (e) { return toast("That picture can't be used (the website it came from blocks it). Save it to your computer and pick the file instead.", true); }
      document.removeEventListener('paste', onPaste); closeModal(); onDone && onDone(url);
    };
    const dl = () => { if (!st.img) return toast('Pick a picture first', true); const out = el('canvas', { width: 512, height: 512 }); render(out.getContext('2d'), 512); const a = el('a', { href: out.toDataURL('image/png'), download: 'token.png' }); document.body.append(a); a.click(); a.remove(); };
    m.append(el('div', { class: 'tm' },
      el('div', { class: 'tm-left' }, cv2,
        el('div', { class: 'row' }, el('button', { class: 'primary grow', text: '🖼 Pick a picture…', onclick: () => file.click() }), file),
        el('div', { class: 'dim', style: 'font-size:.75rem;text-align:center', text: 'Drag to move · scroll to zoom · drop or paste (Ctrl+V) a picture' })),
      el('div', { class: 'tm-right col' },
        el('label', { text: 'Zoom' }), el('div', { class: 'row' }, zoom),
        el('label', { text: 'Rotate picture' }), el('div', { class: 'row' }, rotI),
        el('label', { text: 'Shape' }), chooser(SHAPES, 'shape'),
        el('label', { text: 'Border' }), chooser(BORDERS, 'border'),
        el('div', { class: 'row' }, el('label', { text: 'Colours' }), color('color', 'Main border colour'), color('color2', 'Accent colour'), el('label', { text: 'Background' }), color('bg', 'Colour behind see-through pictures')),
        el('label', { text: 'Border thickness' }), el('div', { class: 'row' }, el('input', { type: 'range', min: 2, max: 30, step: 1, value: st.width, class: 'grow', oninput: e => { st.width = Number(e.target.value); save(); draw(); } })),
        el('div', { class: 'row', style: 'margin-top:12px' }, el('button', { class: 'ghost', text: '⬇ Download PNG', onclick: dl }), el('div', { class: 'grow' }),
          el('button', { class: 'pink', style: 'padding:10px 20px', text: opts.saveLabel || '✓ Use this token', onclick: finish })))));
    const obs = new MutationObserver(() => { if (!document.body.contains(cv2)) { document.removeEventListener('paste', onPaste); obs.disconnect(); } }); obs.observe(document.body, { childList: true, subtree: true });
    draw();
    if (opts.src) setImg(opts.src);
  }

  // ================= NPC LIBRARY (DM only) =================
  // Generic Cyberpunk 2020-style opponents with ready sheets. Stats order: INT REF TECH COOL ATTR LUCK MA BODY EMP.
  // sp: [head, torso, arms, legs]. Weapons: [name, type, WA, damage, shots, ROF, reliability, range(m)].
  const W_ = {
    knife: ['Knife', 'Melee', 0, '1d6', '', '1', 'VR', '1'], club: ['Club / bat', 'Melee', 0, '1d6+2', '', '1', 'VR', '1'], chain: ['Chain', 'Melee', 0, '1d6+1', '', '1', 'VR', '2'],
    sword: ['Sword', 'Melee', 0, '2d6+2', '', '1', 'VR', '1'], mono: ['Monoknife', 'Melee', 1, '2d6', '', '1', 'VR', '1'], cyberclaws: ['Rippers (cyber claws)', 'Melee', 0, '1d6+3', '', '1', 'VR', '1'],
    lpistol: ['Light pistol', 'Pistol', 0, '1d6+1', '8', '2', 'ST', '50'], mpistol: ['Medium pistol', 'Pistol', 0, '2d6+1', '10', '2', 'ST', '50'], hpistol: ['Heavy pistol', 'Pistol', 0, '3d6', '8', '2', 'ST', '50'], vhpistol: ['Very heavy pistol', 'Pistol', -1, '4d6', '8', '1', 'ST', '50'],
    lsmg: ['Light SMG', 'SMG', 0, '1d6+2', '30', '25', 'ST', '150'], msmg: ['Medium SMG', 'SMG', 0, '2d6+1', '40', '20', 'ST', '150'], hsmg: ['Heavy SMG', 'SMG', -1, '3d6', '35', '15', 'UR', '150'],
    ar: ['Assault rifle', 'Rifle', 0, '5d6', '30', '30', 'VR', '400'], shotgun: ['Pump shotgun', 'Shotgun', 0, '4d6', '8', '1', 'ST', '50'], autoshot: ['Auto shotgun', 'Shotgun', -1, '4d6', '20', '10', 'ST', '50'],
    sniper: ['Sniper rifle', 'Rifle', 1, '6d6', '4', '1', 'VR', '800'], lmg: ['Light machine gun', 'Heavy', 0, '6d6', '100', '20', 'VR', '500'], gl: ['Grenade launcher', 'Heavy', 0, '6d6', '6', '1', 'VR', '150'],
    flame: ['Flamethrower', 'Heavy', -2, '2d10', '10', '1', 'ST', '50'], taser: ['Stun gun', 'Pistol', -1, 'Stun', '10', '1', 'ST', '10']
  };
  const NPC_LIB = [
    // ---- street ----
    { cat: 'Street', name: 'Boostergang punk', role: 'solo', st: [4, 6, 4, 5, 4, 4, 6, 6, 4], sa: 1, sk: { Brawling: 3, Handgun: 3, Melee: 3, 'Dodge & Escape': 2, Streetwise: 3, Intimidate: 2, Athletics: 2 }, sp: [0, 10, 10, 4], w: ['lpistol', 'chain'], cy: ['Cyberoptic: Times Square Marquee', 'Neural link'], note: 'Cheap chrome, loud and hopped up. Breaks and runs when half the gang is down.' },
    { cat: 'Street', name: 'Booster lieutenant', role: 'solo', st: [5, 8, 4, 7, 5, 5, 7, 7, 3], sa: 3, sk: { Brawling: 4, Submachinegun: 5, Handgun: 4, Melee: 4, 'Dodge & Escape': 3, Streetwise: 5, Intimidate: 4, Leadership: 3, 'Awareness/Notice': 3 }, sp: [10, 14, 14, 10], w: ['msmg', 'mono'], cy: ['Boosted reflexes (Kerenzikov) +1 initiative', 'Smartgun link', 'Muscle & bone lace (BODY +2)'], note: 'Runs a crew of 4–8 punks. Fights from cover and sends the punks in first.' },
    { cat: 'Street', name: 'Street thug', role: 'solo', st: [4, 5, 3, 5, 4, 4, 5, 7, 4], sa: 0, sk: { Brawling: 4, Melee: 3, Handgun: 2, Streetwise: 3, Intimidate: 3 }, sp: [0, 4, 0, 4], w: ['club', 'lpistol'], cy: [], note: 'Muscle for hire. Usually unchromed.' },
    { cat: 'Street', name: 'Chromed brawler', role: 'solo', st: [4, 7, 3, 6, 3, 4, 7, 10, 3], sa: 2, sk: { Brawling: 6, 'Martial Arts': 3, Melee: 4, 'Dodge & Escape': 4, Intimidate: 5, Athletics: 4, 'Strength Feat': 4 }, sp: [4, 14, 14, 10], w: ['cyberclaws'], cy: ['Cyberarm (x2) with rippers', 'Muscle & bone lace', 'Subdermal armor (SP 14 torso)'], note: 'Closes the distance fast. Hits hard: add the strength damage bonus.' },
    { cat: 'Street', name: 'Gang shooter', role: 'solo', st: [5, 7, 4, 6, 4, 5, 6, 6, 4], sa: 2, sk: { Handgun: 5, Rifle: 3, Submachinegun: 4, 'Dodge & Escape': 3, Stealth: 3, 'Awareness/Notice': 3, Streetwise: 3 }, sp: [0, 14, 14, 10], w: ['hpistol', 'lsmg'], cy: ['Cyberoptic: targeting scope'], note: 'The gang\'s best shot. Stays back and uses cover.' },
    { cat: 'Street', name: 'Organ legger (scav)', role: 'medtech', st: [6, 6, 7, 6, 3, 4, 6, 6, 2], sa: 2, sk: { 'First Aid': 5, Handgun: 3, Melee: 4, Stealth: 4, Pharmaceuticals: 4, 'Hide/Evade': 3, Streetwise: 4 }, sp: [0, 10, 10, 4], w: ['taser', 'knife', 'mpistol'], cy: ['Cyberoptic: IR'], note: 'Hunts the injured and helpless. Stuns first, cuts later. Flees from a real fight.' },
    // ---- corporate ----
    { cat: 'Corporate', name: 'Corp security guard', role: 'solo', st: [5, 6, 5, 6, 5, 5, 6, 7, 5], sa: 2, sk: { Handgun: 4, Submachinegun: 4, Brawling: 3, 'Awareness/Notice': 4, 'Dodge & Escape': 2, Driving: 2 }, sp: [14, 18, 14, 10], w: ['msmg', 'mpistol', 'taser'], cy: ['Neural link', 'Interface plugs', 'Radio link'], note: 'Calls for backup within a turn of trouble. Response team arrives in 1d6+2 turns.' },
    { cat: 'Corporate', name: 'Corp security elite', role: 'solo', st: [6, 9, 5, 8, 5, 5, 8, 8, 3], sa: 5, sk: { Rifle: 6, Handgun: 6, Submachinegun: 5, 'Martial Arts': 4, 'Dodge & Escape': 5, 'Awareness/Notice': 6, Athletics: 4, Stealth: 3 }, sp: [20, 20, 20, 14], w: ['ar', 'hpistol'], cy: ['Smartgun link', 'Boosted reflexes (Sandevistan) +3 initiative', 'Cyberoptic: low-light, targeting scope', 'Radio link'], note: 'Professional, works in fire teams of 3–4 with overlapping fields of fire.' },
    { cat: 'Corporate', name: 'Corporate exec', role: 'corp', st: [8, 5, 5, 8, 7, 6, 5, 5, 6], sa: 5, sk: { 'Human Perception': 5, 'Persuasion & Fast Talk': 6, Leadership: 5, Handgun: 2, Accounting: 5, 'Stock Market': 4, Social: 6, 'Wardrobe & Style': 5 }, sp: [0, 14, 14, 0], w: ['lpistol'], cy: ['Neural link', 'Cyberaudio: phone link', 'Biomonitor (calls Trauma Team)'], note: 'Never alone: has 2 guards. Trauma Team arrives 1d6 turns after the exec is hurt.' },
    { cat: 'Corporate', name: 'Corporate netrunner', role: 'netrunner', st: [9, 6, 7, 6, 4, 5, 5, 5, 4], sa: 6, sk: { Programming: 6, 'System Knowledge': 7, 'Electronic Security': 5, 'Cyberdeck Design': 3, Handgun: 2, 'Awareness/Notice': 4 }, sp: [0, 10, 10, 0], w: ['lpistol'], cy: ['Interface plugs', 'Neural link', 'Cyberdeck (5 programs)'], note: 'Usually in a secure room nearby. Can lock doors, cut lights and turn turrets on intruders.' },
    { cat: 'Corporate', name: 'Corporate assassin', role: 'solo', st: [7, 10, 5, 9, 6, 6, 8, 7, 2], sa: 7, sk: { Handgun: 7, Rifle: 6, Melee: 6, 'Martial Arts': 5, Stealth: 7, 'Dodge & Escape': 6, 'Awareness/Notice': 6, Disguise: 4, 'Shadow/Track': 5 }, sp: [10, 20, 20, 14], w: ['sniper', 'vhpistol', 'mono'], cy: ['Smartgun link', 'Boosted reflexes +3', 'Cyberoptics: thermo, low-light, targeting', 'Skinweave SP 12'], note: 'Works alone, from range first. Withdraws if spotted and tries again later.' },
    // ---- law ----
    { cat: 'Law', name: 'Beat cop', role: 'cop', st: [5, 6, 5, 6, 5, 5, 6, 6, 5], sa: 3, sk: { Handgun: 4, Rifle: 3, Brawling: 3, 'Awareness/Notice': 4, Driving: 3, Streetwise: 3, Interrogation: 2 }, sp: [0, 14, 14, 0], w: ['hpistol', 'shotgun', 'taser'], cy: ['Radio link'], note: 'Works in pairs. Calls it in and waits for backup against heavy chrome.' },
    { cat: 'Law', name: 'C-SWAT officer', role: 'cop', st: [6, 8, 5, 7, 5, 5, 7, 8, 4], sa: 5, sk: { Rifle: 6, Handgun: 5, 'Heavy Weapons': 3, Brawling: 4, 'Dodge & Escape': 4, Athletics: 4, 'Awareness/Notice': 5 }, sp: [20, 25, 20, 20], w: ['ar', 'autoshot', 'gl'], cy: ['Smartgun link', 'Radio link', 'Cyberoptic: low-light'], note: 'Arrives in a team of 4–6 with an AV. Uses gas and flashbangs before entering.' },
    { cat: 'Law', name: 'Psycho squad trooper', role: 'cop', st: [6, 9, 5, 8, 4, 5, 8, 9, 3], sa: 6, sk: { Rifle: 7, 'Heavy Weapons': 5, Handgun: 5, 'Martial Arts': 4, 'Dodge & Escape': 5, 'Awareness/Notice': 5 }, sp: [25, 25, 20, 20], w: ['lmg', 'vhpistol'], cy: ['Smartgun link', 'Boosted reflexes +2', 'Muscle & bone lace', 'Subdermal armor'], note: 'Hunts cyberpsychos. Fights to finish the target, not to arrest.' },
    { cat: 'Law', name: 'Detective', role: 'cop', st: [7, 6, 5, 7, 5, 6, 6, 6, 6], sa: 4, sk: { Handgun: 5, Interrogation: 5, 'Human Perception': 5, 'Awareness/Notice': 6, Streetwise: 5, 'Shadow/Track': 4, 'Library Search': 4 }, sp: [0, 14, 14, 0], w: ['hpistol'], cy: ['Cyberaudio: voice stress analyzer'], note: 'Asks questions first. Knows who in the area owes them favours.' },
    // ---- other ----
    { cat: 'Other', name: 'Nomad raider', role: 'nomad', st: [5, 7, 6, 6, 4, 5, 7, 7, 5], sa: 3, sk: { Rifle: 5, Driving: 6, Motorcycle: 5, Brawling: 4, Melee: 3, 'Wilderness Survival': 4, 'Basic Tech': 4 }, sp: [10, 14, 14, 10], w: ['shotgun', 'ar', 'knife'], cy: ['Cyberoptic: low-light'], note: 'Strikes from vehicles and leaves fast. Loyal to the family above all.' },
    { cat: 'Other', name: 'Mercenary veteran', role: 'solo', st: [6, 8, 5, 8, 4, 5, 7, 8, 3], sa: 5, sk: { Rifle: 6, 'Heavy Weapons': 4, Handgun: 5, Brawling: 4, 'Dodge & Escape': 4, 'Awareness/Notice': 5, 'First Aid': 3, Demolitions: 3 }, sp: [14, 20, 14, 14], w: ['ar', 'hpistol', 'knife'], cy: ['Smartgun link', 'Cyberarm with popup gun', 'Cyberoptic: targeting scope'], note: 'Fights for pay, not glory. Will take a better offer mid-fight.' },
    { cat: 'Other', name: 'Freelance netrunner', role: 'netrunner', st: [8, 6, 7, 6, 5, 6, 5, 4, 5], sa: 5, sk: { Programming: 5, 'System Knowledge': 6, 'Electronic Security': 4, Stealth: 3, Handgun: 2, Streetwise: 3 }, sp: [0, 10, 4, 0], w: ['lpistol'], cy: ['Interface plugs', 'Neural link', 'Cyberdeck'], note: 'Usually protected by a solo or two while jacked in.' },
    { cat: 'Other', name: 'Fixer', role: 'fixer', st: [7, 6, 5, 7, 6, 7, 6, 5, 6], sa: 5, sk: { Streetwise: 7, 'Persuasion & Fast Talk': 6, 'Human Perception': 5, Handgun: 4, Intimidate: 3, 'Awareness/Notice': 4 }, sp: [0, 14, 14, 0], w: ['mpistol'], cy: ['Cyberaudio: phone link, scrambler'], note: 'Has a bodyguard and a way out of every room.' },
    { cat: 'Other', name: 'Cyberpsycho', role: 'solo', st: [4, 10, 4, 10, 2, 5, 9, 11, 0], sa: 6, sk: { Brawling: 6, 'Martial Arts': 5, 'Heavy Weapons': 5, Rifle: 6, Melee: 6, 'Dodge & Escape': 5, Athletics: 5, Intimidate: 8 }, sp: [20, 25, 25, 20], w: ['lmg', 'cyberclaws', 'vhpistol'], cy: ['Two cyberarms with rippers and a popup gun', 'Boosted reflexes +3', 'Muscle & bone lace', 'Subdermal armor', 'Pain editor (ignores stun until mortal)'], note: 'Humanity gone. Attacks anything nearby. A job for the Psycho squad.' },
    { cat: 'Other', name: 'Trauma Team medic', role: 'medtech', st: [7, 7, 7, 7, 5, 5, 6, 6, 5], sa: 5, sk: { 'First Aid': 7, Pharmaceuticals: 5, Rifle: 4, Handgun: 4, 'Awareness/Notice': 4, 'Dodge & Escape': 3 }, sp: [20, 20, 20, 14], w: ['msmg'], cy: ['Biomonitor', 'Radio link'], note: 'Here to save one client, not to fight. Their gunner will shoot anyone in the way.' }
  ];
  function npcSheet(tp, name) {
    const s = N.blankSheet(null); s.name = name || tp.name; s.role = tp.role; s.specialAbility = tp.sa || 0;
    N.STATS.forEach((k, i) => { s.stats[k].base = tp.st[i]; });
    for (const [n, v] of Object.entries(tp.sk || {})) { const k = s.skills.find(x => x.name === n); if (k) k.value = v; else s.skills.push({ name: n, stat: '', value: v }); }
    s.sp = { head: tp.sp[0], torso: tp.sp[1], rArm: tp.sp[2], lArm: tp.sp[2], rLeg: tp.sp[3], lLeg: tp.sp[3] };
    s.weapons = (tp.w || []).map(k => { const [nm, type, wa, damage, shots, rof, rel, range] = W_[k]; return { name: nm, type, wa, damage, shots, rof, rel, range, skill: N.weaponSkill(type), notes: '', left: parseInt(shots, 10) || 0, mags: shots ? 2 : 0 }; });
    s.cyberware = (tp.cy || []).map(c => ({ name: c, hl: '', notes: '' }));
    s.notes = tp.note || ''; s.humanity = Math.max(0, tp.st[8] * 10 - (tp.cy || []).length * 6);
    return s;
  }
  function openNpcLibrary() {
    if (!isGM()) return;
    const m = modal('📚 NPC library (DM only)', true);
    const q = el('input', { placeholder: 'Search…', class: 'grow' });
    const count = el('input', { type: 'number', value: 1, min: 1, max: 12, style: 'width:64px', title: 'How many to add' });
    const place = el('input', { type: 'checkbox', checked: !!activeMap() });
    const hide = el('input', { type: 'checkbox', checked: false });
    const list = el('div', { class: 'npclist' });
    const add = tp => {
      const n = Math.max(1, Math.min(12, Number(count.value) || 1));
      for (let i = 1; i <= n; i++) {
        const s = npcSheet(tp, n > 1 ? tp.name + ' ' + i : tp.name);
        request({ type: 'sheet.upsert', sheet: s });
        if (place.checked && activeMap()) placeToken({ name: s.name, color: '#ff2a6d', sheetId: s.id, hidden: hide.checked });
      }
      toast('Added ' + n + ' × ' + tp.name + (place.checked && activeMap() ? ' to the map' : ' to Sheets'));
    };
    const draw = () => {
      list.textContent = ''; const f = q.value.trim().toLowerCase();
      for (const cat of ['Street', 'Corporate', 'Law', 'Other']) {
        const items = NPC_LIB.filter(t => t.cat === cat && (!f || (t.name + ' ' + t.note + ' ' + t.cy.join(' ')).toLowerCase().includes(f)));
        if (!items.length) continue;
        list.append(el('div', { class: 'section-h', text: cat }));
        for (const tp of items) {
          const sp = 'SP ' + tp.sp[0] + '/' + tp.sp[1], wpn = (tp.w || []).map(k => W_[k][0] + ' ' + W_[k][3]).join(', ');
          list.append(el('div', { class: 'npcrow' },
            el('div', { class: 'grow' }, el('b', { text: tp.name }), el('span', { class: 'dim', text: '  ' + ((N.ROLES[tp.role] || {}).label || tp.role) + ' · REF ' + tp.st[1] + ' · BODY ' + tp.st[7] + ' · ' + sp + ' head/torso' }),
              el('div', { class: 'dim', style: 'font-size:.8rem', text: wpn + (tp.cy.length ? ' · ' + tp.cy.length + ' cyberware' : '') }), el('div', { style: 'font-size:.8rem', text: tp.note })),
            el('button', { class: 'small ghost', text: 'Preview', onclick: () => { const s = npcSheet(tp); s.id = 'preview'; previewNpc(s); } }),
            el('button', { class: 'small primary', text: '+ Add', onclick: () => add(tp) })));
        }
      }
    };
    q.oninput = draw;
    m.append(el('p', { class: 'dim', text: 'Ready-made opponents with full sheets. Added NPCs are only visible to you, and you can edit them like any sheet.' }),
      el('div', { class: 'row', style: 'flex-wrap:wrap' }, q, el('label', { text: 'How many' }), count, el('label', { class: 'row' }, place, 'Place on the map'), el('label', { class: 'row' }, hide, 'Hidden from players')),
      npcGenRow(count, place, hide), list);
    draw();
  }
  function previewNpc(s) {
    const d = N.derived(s);
    const m = modal('Preview: ' + s.name);
    m.append(el('div', { class: 'mono', style: 'white-space:pre-wrap;line-height:1.6', text:
      N.STATS.map(k => k + ' ' + N.statVal(s, k)).join('  ') + '\nBTM ' + d.btm + ' · Save ' + d.save + ' · Run ' + d.run + ' m\n\nSkills: ' + s.skills.filter(k => k.value).map(k => k.name + ' ' + k.value).join(', ') +
      '\n\nArmor: ' + N.LOCS.map(([k, l]) => l + ' ' + N.effSP(s, k)).join(', ') + '\n\nWeapons:\n' + s.weapons.map(w => '  ' + w.name + ' (' + w.type + ') WA ' + w.wa + ' · ' + w.damage + (w.shots ? ' · ' + w.shots + ' rds · ROF ' + w.rof : '') + ' · ' + w.range + ' m').join('\n') +
      (s.cyberware.length ? '\n\nCyberware:\n' + s.cyberware.map(c => '  ' + c.name).join('\n') : '') + '\n\n' + s.notes }));
  }

  // ================= LORE TIMELINE (DM only) =================
  // A summary of the canon Cyberpunk history (2020, RED and 2077 eras), written for Night City Table.
  const TIMELINE = [
    ['The road to the Collapse (1990s)', [
      ['Early 1990s', 'A shadow alliance of US intelligence and police agencies (the "Gang of Four") quietly takes control of the federal government.'],
      ['Early 1990s', 'Developer Richard Night lines up corporate backing for a planned, crime-free city on cheap land at Del Coronado Bay, a ghost town after a boostergang massacre.'],
      ['1994', 'The world stock market crashes after the US is caught rigging markets. Construction of Coronado City is under way and the city is incorporated.'],
      ['Mid-1990s', 'The Collapse: the US economy and government fall apart. Millions lose their homes and take to the roads as Nomads.'],
      ['1997', 'The Mideast Meltdown: a limited nuclear exchange wrecks much of the Middle East and cuts world oil supply sharply.'],
      ['20 Sept 1998', 'Richard Night is shot dead in his penthouse. The killer is never found. Coronado City is renamed Night City in his honour.'],
      ['1999', 'His widow Miriam Night turns his company into the Night foundation (later Night Corp) to keep his vision alive.']]],
    ['Mob rule and the corporations (1999–2020)', [
      ['1999–2009', 'Organised crime runs Night City. Gangs carve out turf and the streets become a war zone.'],
      ['2009–2011', 'The Mob War, the deadliest years in the city\'s history, ends when the megacorps (Arasaka at the front) send in paramilitary forces. The corps keep a firm grip on the city afterwards.'],
      ['2000s–2010s', 'A series of Corporate Wars, each more open than the last, as megacorps fight with their own armies over markets.'],
      ['2020', 'The Cyberpunk 2020 era: corporate Night City, booster gangs, cyberware everywhere, and Arasaka Tower over downtown.']]],
    ['The Fourth Corporate War (2021–2025)', [
      ['2021', 'Two ocean megacorps, CINO and OTEC, fight over a failing sea-shipping company. Arasaka backs CINO and Militech backs OTEC, and it grows into open war.'],
      ['2022', 'The war goes hot around the world and in orbit. Rache Bartmoss\'s DataKrash viruses are released and the old worldwide NET collapses.'],
      ['20 Aug 2023', 'A team including rockerboy Johnny Silverhand and solo Morgan Blackhand raids Arasaka Tower. A nuclear device destroys the tower and much of downtown: the Night City Holocaust.'],
      ['2023–2025', 'The war winds down. Arasaka is thrown out of the US and pulls back to Japan; the US government takes over Militech.']]],
    ['The Time of the Red (2025–2045)', [
      ['2025 onward', 'Smoke and fallout turn skies red for years, giving the era its name. Without a working NET, data moves on local networks and by hand.'],
      ['2025 onward', 'Night City rebuilds with Night Corp, smaller corporations and Nomad families doing the work. The bombed downtown becomes the Hot Zone.'],
      ['2045', 'The Cyberpunk RED era: a scarred city getting back on its feet, with Edgerunners doing the dirty work.']]],
    ['Toward 2077', [
      ['2045–2069', 'Night City keeps rebuilding. Arasaka slowly works its way back into the city.'],
      ['2069–2070', 'The Unification War (the "Metal Wars"): President Rosalind Myers tries to bring the Free States back under federal rule. Arasaka steps in to defend Night City, and the Treaty of Unification (the Arvin Accord) ends the war. Night City comes out of it a free, independent city.'],
      ['2077', 'The Cyberpunk 2077 era. A heist at Arasaka\'s Konpeki Plaza goes wrong: Saburo Arasaka dies at his son Yorinobu\'s hands, and mercenary V ends up with a chip holding Johnny Silverhand\'s mind. The same night, Mayor Lucius Rhyne, a hero of the Unification War, dies.'],
      ['2077', 'In Dogtown, a walled-off district run by Kurt Hansen, federal agents work to save President Myers after her plane goes down (Phantom Liberty).']]],
    ['Your campaign', [['2079', 'Two years after the events of 2077. Anything after this point is yours to decide.']]]
  ];
  function openTimeline() {
    if (!isGM()) return;
    const m = modal('🗓 Lore timeline (DM only)', true);
    const q = el('input', { class: 'grow', placeholder: 'Search, e.g. Arasaka, Night, 2023' });
    const body = el('div', { class: 'col', style: 'gap:12px' });
    const draw = () => { body.textContent = ''; const f = q.value.trim().toLowerCase();
      for (const [era, items] of TIMELINE) { const ls = items.filter(([y, t]) => !f || (era + ' ' + y + ' ' + t).toLowerCase().includes(f)); if (!ls.length) continue;
        body.append(el('div', { style: 'border:1px solid var(--line);padding:10px' }, el('div', { class: 'section-h', style: 'margin:0 0 6px', text: era }),
          ...ls.map(([y, t]) => el('div', { class: 'tl-row' }, el('b', { class: 'tl-y', text: y }), el('span', { text: t }), el('button', { class: 'small ghost', text: 'Share', title: 'Post this to the chat for everyone', onclick: () => request({ type: 'chat', text: '📜 ' + y + ': ' + t }) }))))); }
      if (!body.children.length) body.append(el('div', { class: 'dim', text: 'Nothing matches.' })); };
    q.oninput = draw; draw();
    m.append(el('div', { class: 'row', style: 'margin-bottom:10px' }, q), body,
      el('p', { class: 'dim', style: 'font-size:.78rem;margin-top:12px', text: 'A short summary of the official Cyberpunk history (2020, RED and 2077), written for Night City Table. Some early dates differ between books; your table\'s version always wins.' }));
  }

  // ================= ANNOUNCEMENTS (DM → players, text + pictures) =================
  const annSeenKey = () => 'nct-ann-seen-' + (S && S.id);
  const annSeen = () => new Set(LS.get(annSeenKey(), []));
  const markSeen = ids => { const s = annSeen(); ids.forEach(i => s.add(i)); LS.set(annSeenKey(), [...s].slice(-200)); };
  let annShowing = false;
  function checkAnnouncements() {
    if (!S) return;
    const list = S.announcements || [], seen = annSeen();
    if (isGM()) markSeen(list.filter(a => !seen.has(a.id)).map(a => a.id)); // the DM wrote them
    const unseen = list.filter(a => !annSeen().has(a.id));
    const badge = $('#annBadge'); if (badge) { badge.textContent = unseen.length || ''; badge.classList.toggle('hidden', !unseen.length); }
    if (unseen.length && !annShowing && !document.querySelector('#overlay:not(.hidden) .modal')) showAnnouncements(unseen.slice().reverse(), true);
  }
  function annCard(a, opts) {
    const who = a.to ? 'To: ' + a.to.map(id => (S.players[id] && S.players[id].name) || 'player').join(', ') : 'To: everyone';
    return el('div', { class: 'ann' },
      el('div', { class: 'ann-head' }, el('b', { class: 'grow', text: a.title || 'Announcement' }), el('span', { class: 'dim', text: new Date(a.ts).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) })),
      isGM() ? el('div', { class: 'dim', style: 'font-size:.75rem', text: who }) : null,
      a.text ? el('div', { class: 'ann-text', text: a.text }) : null,
      a.imgs && a.imgs.length ? el('div', { class: 'ann-imgs' + (a.imgs.length === 1 ? ' one' : '') }, ...a.imgs.map(u => el('img', { src: u, title: 'Click to see it full size', onclick: () => viewPicture(u) }))) : null,
      opts && opts.del && isGM() ? el('div', { class: 'row', style: 'margin-top:6px' }, el('div', { class: 'grow' }), el('button', { class: 'small danger', text: 'Delete', onclick: () => askConfirm('Delete this announcement?', 'It disappears for everyone.', 'Delete', () => { request({ type: 'announce.delete', id: a.id }); setTimeout(openAnnouncements, 150); }) })) : null);
  }
  function viewPicture(u) {
    const box = el('div', { class: 'picview', onclick: () => box.remove() }, el('img', { src: u }), el('div', { class: 'dim', text: 'Click anywhere to close' }));
    document.body.append(box);
  }
  function showAnnouncements(items, isNew) {
    annShowing = true;
    const m = modal('📣 ' + (items.length > 1 ? items.length + ' new announcements' : 'Announcement from ' + (items[0].from || 'the DM')), true);
    m.classList.add('ann-modal');
    m.append(...items.map(a => annCard(a)), el('div', { class: 'row', style: 'margin-top:12px' }, el('div', { class: 'grow' }), el('button', { class: 'primary', style: 'padding:10px 24px', text: 'Got it', onclick: () => closeModal() })));
    markSeen(items.map(a => a.id));
    const badge = $('#annBadge'); if (badge) badge.classList.add('hidden');
    const obs = new MutationObserver(() => { if (!document.body.contains(m)) { annShowing = false; obs.disconnect(); setTimeout(checkAnnouncements, 50); } }); obs.observe(document.body, { childList: true, subtree: true });
  }
  function openAnnouncements() {
    const list = ((S && S.announcements) || []).slice().reverse();
    const m = modal('📣 Announcements', true);
    if (isGM()) m.append(el('button', { class: 'pink', style: 'width:100%;padding:12px;margin-bottom:10px', text: '+ New announcement', onclick: composeAnnouncement }));
    if (!list.length) m.append(el('p', { class: 'dim', text: isGM() ? 'Nothing sent yet. Send your players news, pictures, handouts or session times.' : 'No announcements from your DM yet.' }));
    m.append(...list.map(a => annCard(a, { del: true })));
    markSeen(list.map(a => a.id)); checkAnnouncements();
  }
  // shrink big photos so they travel fast (max 1600 px, JPEG); keeps small pictures and see-through PNGs as they are
  function shrinkPicture(file) {
    return new Promise((res, rej) => {
      const rd = new FileReader(); rd.onerror = rej;
      rd.onload = () => { const src = rd.result; if (src.length < 350000) return res(src);
        const im = new Image(); im.onerror = () => rej(new Error('not a picture'));
        im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)); const c = el('canvas', { width: Math.round(im.naturalWidth * k), height: Math.round(im.naturalHeight * k) }); const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); let out = c.toDataURL('image/jpeg', 0.85); if (out.length > 1900000) out = c.toDataURL('image/jpeg', 0.6); res(out); };
        im.src = src; };
      rd.readAsDataURL(file);
    });
  }
  function composeAnnouncement() {
    if (!isGM()) return;
    const m = modal('📣 New announcement', true);
    const title = el('input', { placeholder: 'Title (optional), e.g. "Next session: Saturday 7pm"', style: 'width:100%' });
    const text = el('textarea', { placeholder: 'Your message…', style: 'width:100%;min-height:120px' });
    const imgs = [];
    const strip = el('div', { class: 'ann-imgs edit' });
    const drawImgs = () => { strip.textContent = ''; imgs.forEach((u, i) => strip.append(el('div', { class: 'ann-thumb' }, el('img', { src: u }), el('button', { class: 'small danger', text: '✕', title: 'Remove', onclick: () => { imgs.splice(i, 1); drawImgs(); } })))); };
    const addFiles = async files => { for (const f of [...files]) { if (!/^image\//.test(f.type)) { toast(f.name + " isn't a picture", true); continue; } if (imgs.length >= 6) { toast('Up to 6 pictures per announcement', true); break; } try { imgs.push(await shrinkPicture(f)); } catch (e) { toast("Couldn't open " + f.name, true); } } drawImgs(); };
    const file = el('input', { type: 'file', accept: 'image/*', multiple: true, class: 'hidden', onchange: e => addFiles(e.target.files) });
    const onPaste = e => { const fs = [...((e.clipboardData || {}).items || [])].filter(i => i.type.startsWith('image/')).map(i => i.getAsFile()); if (fs.length) { e.preventDefault(); addFiles(fs); } };
    document.addEventListener('paste', onPaste);
    const drop = el('div', { class: 'ann-drop', text: '🖼 Drop pictures here, paste them (Ctrl+V), or click to choose', onclick: () => file.click() });
    drop.addEventListener('dragover', e => { e.preventDefault(); drop.classList.add('over'); }); drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', e => { e.preventDefault(); drop.classList.remove('over'); addFiles(e.dataTransfer.files); });
    const players = Object.entries(S.players).filter(([id]) => id !== S.gmId);
    const everyone = el('input', { type: 'radio', name: 'annto', checked: true });
    const some = el('input', { type: 'radio', name: 'annto' });
    const picks = el('div', { class: 'row hidden', style: 'flex-wrap:wrap;gap:10px;margin-left:24px' }, ...players.map(([id, p]) => el('label', { class: 'row' }, el('input', { type: 'checkbox', value: id }), p.name || 'Player')));
    everyone.onchange = some.onchange = () => picks.classList.toggle('hidden', !some.checked);
    const send = () => {
      const to = some.checked ? [...picks.querySelectorAll('input:checked')].map(x => x.value) : null;
      if (to && !to.length) return toast('Tick who should get it, or choose Everyone', true);
      if (!text.value.trim() && !title.value.trim() && !imgs.length) return toast('Write something or add a picture', true);
      request({ type: 'announce.send', title: title.value, text: text.value, imgs: imgs.slice(), to });
      document.removeEventListener('paste', onPaste); closeModal(); toast('Announcement sent' + (to ? ' to ' + to.length + ' player' + (to.length > 1 ? 's' : '') : ' to everyone'));
    };
    const obs = new MutationObserver(() => { if (!document.body.contains(text)) { document.removeEventListener('paste', onPaste); obs.disconnect(); } }); obs.observe(document.body, { childList: true, subtree: true });
    m.append(el('div', { class: 'col', style: 'gap:8px' }, title, text, drop, file, strip,
      el('div', { class: 'section-h', text: 'Send to' }),
      el('label', { class: 'row' }, everyone, 'Everyone'),
      players.length ? el('label', { class: 'row' }, some, 'Only some players') : el('div', { class: 'dim', style: 'font-size:.8rem', text: 'Players who join later will still see it.' }), picks,
      el('div', { class: 'row', style: 'margin-top:8px' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: closeModal }), el('button', { class: 'pink', style: 'padding:10px 22px', text: '📣 Send', onclick: send }))));
    setTimeout(() => text.focus(), 50);
  }
  { const b = document.getElementById('annBtn'); if (b) b.onclick = () => { if (S) openAnnouncements(); }; }

  // ================= MAP SIZE (pixels / squares, like Roll20's page settings) =================
  function openMapSize(m0) {
    const m = activeMap() || m0; if (!m || !isGM()) return;
    const im = m.img ? getImg(m.img) : null;
    const pic = im && im.naturalWidth ? { w: im.naturalWidth, h: im.naturalHeight } : null;
    const st = { g: m.grid.size, w: m.w, h: m.h, mode: 'squares', lock: !!m.img, moveTokens: true };
    const dlg = modal('📐 Map size: ' + m.name);
    const gIn = el('input', { type: 'number', min: 10, max: 400, step: 1, value: st.g, style: 'width:90px' });
    const wIn = el('input', { type: 'number', style: 'width:100px' }), hIn = el('input', { type: 'number', style: 'width:100px' });
    const unit = el('span', { class: 'dim' });
    const lock = el('input', { type: 'checkbox', checked: st.lock });
    const moveT = el('input', { type: 'checkbox', checked: true });
    const across = el('input', { type: 'number', min: 1, max: 400, placeholder: 'e.g. 30', style: 'width:90px' });
    const info = el('div', { class: 'mono', style: 'background:var(--field);border:1px solid var(--line);padding:10px;line-height:1.7' });
    const ratio = pic ? pic.h / pic.w : m.h / m.w;
    const show = () => {
      const sq = st.mode === 'squares';
      wIn.value = sq ? Math.round(st.w / st.g * 100) / 100 : st.w; hIn.value = sq ? Math.round(st.h / st.g * 100) / 100 : st.h;
      wIn.step = hIn.step = sq ? '0.5' : '1'; unit.textContent = sq ? 'squares' : 'pixels';
      modeBtns.forEach(b => b.classList.toggle('primary', b.dataset.m === st.mode));
      info.textContent = 'Map: ' + Math.round(st.w) + ' × ' + Math.round(st.h) + ' pixels\n' +
        'Grid: ' + st.g + ' px per square → ' + (Math.round(st.w / st.g * 10) / 10) + ' × ' + (Math.round(st.h / st.g * 10) / 10) + ' squares\n' +
        'In the game: ' + Math.round(st.w / st.g * 2) + ' × ' + Math.round(st.h / st.g * 2) + ' metres (2 m per square)' +
        (pic ? '\nPicture: ' + pic.w + ' × ' + pic.h + ' px' + (Math.round(st.w) !== pic.w || Math.round(st.h) !== pic.h ? ' (stretched to fit)' : ' (actual size)') : '');
    };
    const readWH = (which) => {
      const sq = st.mode === 'squares', k = sq ? st.g : 1;
      let w = Number(wIn.value) * k, h = Number(hIn.value) * k;
      if (st.lock) { if (which === 'w') h = w * ratio; else w = h / ratio; }
      st.w = Math.max(100, Math.min(16000, w)); st.h = Math.max(100, Math.min(16000, h)); show();
    };
    wIn.onchange = () => readWH('w'); hIn.onchange = () => readWH('h');
    gIn.onchange = () => { const old = st.g; st.g = Math.max(10, Math.min(400, Number(gIn.value) || 70)); gIn.value = st.g;
      if (st.mode === 'squares') { st.w = Math.min(16000, st.w / old * st.g); st.h = Math.min(16000, st.h / old * st.g); } show(); };
    lock.onchange = () => { st.lock = lock.checked; if (st.lock) { st.h = st.w * ratio; show(); } };
    const modeBtns = ['squares', 'pixels'].map(k => el('button', { class: 'small', 'data-m': k, text: k === 'squares' ? 'In squares' : 'In pixels', onclick: () => { st.mode = k; show(); } }));
    const preset = n => el('button', { class: 'small ghost', text: n + ' px', onclick: () => { gIn.value = n; gIn.onchange(); } });
    const apply = () => {
      const sx = st.w / m.w, sy = st.h / m.h;
      request({ type: 'map.update', id: m.id, patch: { w: Math.round(st.w), h: Math.round(st.h), grid: { size: st.g } } });
      if (moveT.checked && (Math.abs(sx - 1) > 0.001 || Math.abs(sy - 1) > 0.001))
        for (const t of Object.values(m.tokens)) request({ type: 'token.update', mapId: m.id, id: t.id, patch: { x: Math.round(t.x * sx), y: Math.round(t.y * sy) } });
      closeModal(); toast('Map is now ' + Math.round(st.w) + ' × ' + Math.round(st.h) + ' px, ' + (Math.round(st.w / st.g * 10) / 10) + ' × ' + (Math.round(st.h / st.g * 10) / 10) + ' squares');
      setTimeout(() => { fitView(true); draw(); }, 100);
    };
    dlg.append(
      el('div', { class: 'section-h', text: 'Grid square' }),
      el('div', { class: 'row', style: 'flex-wrap:wrap' }, gIn, el('span', { class: 'dim', text: 'pixels per square' }), el('div', { class: 'grow' }), preset(50), preset(70), preset(100), preset(140)),
      el('div', { class: 'dim', style: 'font-size:.8rem', text: 'Roll20 uses 70 px per square. Bigger squares mean bigger tokens.' }),
      el('div', { class: 'section-h', text: 'Map size' }),
      el('div', { class: 'row', style: 'margin-bottom:6px' }, ...modeBtns),
      el('div', { class: 'row', style: 'flex-wrap:wrap' }, el('label', { text: 'Width' }), wIn, el('label', { text: 'Height' }), hIn, unit),
      el('label', { class: 'row', style: 'margin-top:6px' }, lock, m.img ? 'Keep the picture\'s shape' : 'Keep the shape'),
      pic ? el('div', { class: 'row', style: 'flex-wrap:wrap;margin-top:6px' },
        el('button', { class: 'small', text: 'Picture\'s real size', onclick: () => { st.w = Math.min(16000, pic.w); st.h = Math.min(16000, pic.h); show(); } }),
        el('span', { class: 'dim', text: 'Picture already has a grid? It is' }), across, el('span', { class: 'dim', text: 'squares across' }),
        el('button', { class: 'small primary', text: 'Match it', onclick: () => { const n = Number(across.value); if (!n) return toast('Type how many squares across the picture is', true); st.g = Math.max(10, Math.min(400, Math.round(st.w / n * 100) / 100)); gIn.value = st.g; show(); } })) : null,
      el('label', { class: 'row', style: 'margin-top:8px' }, moveT, 'Move tokens with the map when it changes size'),
      info,
      el('div', { class: 'row', style: 'margin-top:12px' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: closeModal }), el('button', { class: 'primary', style: 'padding:10px 22px', text: '✓ Apply', onclick: apply })));
    show();
  }

  // ================= TALK: in-character messages =================
  const TALK_KINDS = [['say', '💬', 'Say'], ['emote', '✋', 'Do (action)'], ['shout', '📢', 'Shout'], ['whisper', '🤫', 'Whisper']];
  let talkKind = 'say';
  const talkRendered = new Set();
  const thumbCache = {};
  function talkThumb(src) { // a tiny round portrait to send with the message (NPC sheets stay hidden from players)
    if (!src) return Promise.resolve('');
    if (thumbCache[src]) return Promise.resolve(thumbCache[src]);
    return new Promise(res => { const im = new Image(); im.onload = () => { try { const c = el('canvas', { width: 72, height: 72 }); const g = c.getContext('2d'); const k = Math.max(72 / im.naturalWidth, 72 / im.naturalHeight); g.drawImage(im, 36 - im.naturalWidth * k / 2, 36 - im.naturalHeight * k / 2, im.naturalWidth * k, im.naturalHeight * k); res(thumbCache[src] = c.toDataURL('image/jpeg', 0.8)); } catch (e) { res(''); } }; im.onerror = () => res(''); im.src = src; });
  }
  function talkOptions() {
    const sel = $('#talkAs'); if (!sel || !S) return;
    const keep = sel.value || LS.get('nct-talk-as-' + S.id, '');
    const mine = Object.values(S.sheets).filter(s => s.ownerId === me.id);
    const pcs = Object.values(S.sheets).filter(s => s.ownerId && s.ownerId !== me.id); // other players' characters: anyone can speak as them
    const opts = mine.map(s => [s.id, s.name || 'My character']).concat(pcs.map(s => [s.id, '🧍 ' + (s.name || 'PC')]));
    if (isGM()) { const npcs = Object.values(S.sheets).filter(s => !s.ownerId);
      opts.unshift(['@narrator', '📜 Narrator']); opts.push(...npcs.map(s => [s.id, '👤 ' + (s.name || 'NPC')]), ['@custom', '✏ Someone else (type a name)…']); }
    if (!opts.length) opts.push(['@me', me.name + ' (no character yet)']);
    const sig = opts.map(o => o.join(':')).join('|'); if (sel.dataset.sig === sig) return; sel.dataset.sig = sig;
    sel.textContent = ''; opts.forEach(([v, l]) => sel.append(el('option', { value: v, text: l })));
    sel.value = opts.some(o => o[0] === keep) ? keep : opts[0][0];
  }
  function talkMsgEl(m) {
    const sh = m.sheetId && S.sheets[m.sheetId];
    const pic = m.pic || (sh && sh.portrait) || '';
    const mineMsg = m.from === me.id;
    const av = m.narrator ? el('div', { class: 'talk-av narr', text: '📜' }) : pic ? el('img', { class: 'talk-av', src: pic }) : el('div', { class: 'talk-av', text: (m.name || '?').slice(0, 2).toUpperCase() });
    const who = S.players[m.from]; const color = (who && who.color) || 'var(--p)';
    const body = m.kind === 'emote' ? el('div', { class: 'talk-text emote', text: '* ' + m.name + ' ' + m.text + ' *' })
      : el('div', { class: 'talk-text ' + m.kind, text: m.narrator ? m.text : '“' + m.text + '”' });
    return el('div', { class: 'talk-msg' + (mineMsg ? ' mine' : '') + (m.narrator ? ' narrator' : ''), style: '--c:' + color },
      av, el('div', { class: 'talk-bubble' },
        el('div', { class: 'talk-name' }, el('b', { text: m.narrator ? 'Narrator' : m.name }),
          m.kind !== 'say' && m.kind !== 'emote' ? el('span', { class: 'dim', text: ' ' + (m.kind === 'shout' ? 'shouts' : 'whispers') }) : null,
          el('span', { class: 'when', text: timeStr(m.ts) })), body));
  }
  function renderTalk(full) {
    const log = $('#talklog'); if (!log || !S) return;
    talkOptions();
    if (full) { log.textContent = ''; talkRendered.clear(); }
    const list = S.ic || [];
    if (!list.length && !log.children.length) log.append(el('div', { class: 'dim talk-empty', text: 'Talk in character here. Pick who you are speaking as below.' }));
    const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 60;
    let added = 0;
    for (const m of list) { if (talkRendered.has(m.id)) continue; talkRendered.add(m.id); const e = log.querySelector('.talk-empty'); if (e) e.remove(); log.append(talkMsgEl(m)); added++; }
    if (list.length < talkRendered.size) { talkRendered.clear(); log.textContent = ''; return renderTalk(false); } // the DM cleared it
    if (added && (atBottom || full)) log.scrollTop = log.scrollHeight;
    if (added && !full && curTab !== 'talk') { const b = $('#tabs button[data-tab=talk]'); if (b) b.classList.add('unread'); }
  }
  function drawTalkKinds() {
    const box = $('#talkKinds'); if (!box) return; box.textContent = '';
    TALK_KINDS.forEach(([k, i, l]) => box.append(el('button', { class: 'small' + (talkKind === k ? ' primary' : ''), title: l, text: i, onclick: () => { talkKind = k; drawTalkKinds(); $('#talkSend').textContent = l.split(' ')[0]; $('#talkInput').focus(); } })));
    if (isGM()) box.append(el('button', { class: 'small ghost', text: '🗑', title: 'Clear the talk log for everyone', onclick: () => askConfirm('Clear the Talk log?', 'All in-character messages are removed for everyone.', 'Clear', () => request({ type: 'ic.clear' })) }));
  }
  async function sendTalk() {
    const inp = $('#talkInput'); let text = inp.value.trim(); if (!text || !S) return;
    let kind = talkKind; if (/^\/me\s+/i.test(text)) { kind = 'emote'; text = text.replace(/^\/me\s+/i, ''); }
    const v = $('#talkAs').value; LS.set('nct-talk-as-' + S.id, v);
    const req = { type: 'ic.say', text, kind };
    if (v === '@narrator') req.narrator = true;
    else if (v === '@custom') { return askText('Speak as who?', LS.get('nct-talk-custom', 'Stranger'), n => { if (!n) return; LS.set('nct-talk-custom', n); request(Object.assign(req, { name: n })); inp.value = ''; }); }
    else if (v !== '@me') { req.sheetId = v; req.pic = await talkThumb(S.sheets[v] && S.sheets[v].portrait); }
    request(req); inp.value = ''; inp.focus();
  }
  { const sb = document.getElementById('talkSend'), ti = document.getElementById('talkInput');
    if (sb) sb.onclick = sendTalk; if (ti) ti.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); sendTalk(); } });
    const tb = document.querySelector('#tabs button[data-tab=talk]'); if (tb) tb.addEventListener('click', () => { tb.classList.remove('unread'); drawTalkKinds(); const l = $('#talklog'); if (l) l.scrollTop = l.scrollHeight; }); }

  // ================= MY LIBRARY: characters, NPCs (DM) and tokens, kept on this device for every game =================
  const LIB = { all: () => DB.all('library').catch(() => []), put: x => DB.put(x, 'library'), del: id => DB.del(id, 'library') };
  async function libSave(kind, name, data, picSrc) {
    const item = { id: N.uid ? N.uid() : Math.random().toString(36).slice(2, 12), kind, name: String(name || 'Untitled').slice(0, 80), ts: Date.now(), thumb: await talkThumb(picSrc || ''), data };
    try { await LIB.put(item); toast('Saved "' + item.name + '" to your library'); } catch (e) { toast("Couldn't save to the library: " + (e && e.message || e), true); }
  }
  function saveSheetToLibrary(sh) {
    if (!sh) return;
    const data = N.clone(sh); delete data.id; delete data.ownerId; delete data.source;
    libSave(!sh.ownerId && isGM() ? 'npc' : 'character', sh.name, data, sh.portrait);
  }
  function saveTokenToLibrary(t) {
    const face = t.face > 0 && t.faces && t.faces[t.face - 1];
    const sh = t.sheetId && S.sheets[t.sheetId];
    const img = t.img || (sh && sh.portrait) || '';
    libSave('token', t.name || (sh && sh.name) || 'Token', { name: t.name || (sh && sh.name) || 'Token', color: t.color, img, size: t.size, faces: t.faces || [], rot: t.rot || 0, flip: !!t.flip }, (face && face.img) || img);
  }
  function exportLibrary(items) {
    const blob = new Blob([JSON.stringify({ type: 'nct-library', version: 1, items })], { type: 'application/json' });
    const a = el('a', { href: URL.createObjectURL(blob), download: 'night-city-library.json' }); document.body.append(a); a.click(); a.remove();
  }
  function openLibrary(tab) {
    const kinds = [['character', '🧍 Characters'], ...(isGM() ? [['npc', '👤 NPCs']] : []), ['token', '🪙 Tokens']];
    let cur = kinds.some(k => k[0] === tab) ? tab : LS.get('nct-lib-tab', 'character'); if (!kinds.some(k => k[0] === cur)) cur = 'character';
    const m = modal('📦 My library', true);
    const q = el('input', { class: 'grow', placeholder: 'Search…' });
    const tabs = el('div', { class: 'row', style: 'gap:4px' });
    const grid = el('div', { class: 'libgrid' });
    const imp = el('input', { type: 'file', accept: '.json', class: 'hidden', onchange: async e => {
      const f = e.target.files[0]; if (!f) return;
      try { const j = JSON.parse(await f.text()); if (!j || j.type !== 'nct-library' || !Array.isArray(j.items)) throw new Error('not a library file');
        let n = 0; for (const it of j.items) if (it && it.kind && it.data) { await LIB.put(Object.assign({}, it, { id: it.id || Math.random().toString(36).slice(2, 12) })); n++; }
        toast('Added ' + n + ' item' + (n === 1 ? '' : 's') + ' to your library'); draw(); } catch (er) { toast("That isn't a Night City Table library file", true); } } });
    const myTokens = () => { const mp = activeMap(); return mp ? Object.values(mp.tokens).filter(t => t.sheetId && S.sheets[t.sheetId] && S.sheets[t.sheetId].ownerId === me.id) : []; };
    const useItem = (it, how) => {
      if (it.kind === 'character' || it.kind === 'npc') {
        const sh = Object.assign(N.blankSheet(isGM() && it.kind === 'npc' ? null : me.id), N.clone(it.data));
        sh.id = N.blankSheet(null).id; sh.ownerId = isGM() && (it.kind === 'npc' || how === 'npc') ? null : me.id;
        const before = new Set(Object.keys(S.sheets));
        request({ type: 'sheet.upsert', sheet: sh });
        if (how === 'place' && activeMap()) {
          if (isGM()) placeToken({ name: sh.name, color: sh.ownerId ? me.color : '#ff2a6d', sheetId: sh.id });
          else { const t0 = Date.now(); const iv = setInterval(() => { const n = Object.values(S.sheets).find(x => !before.has(x.id) && x.ownerId === me.id); if (n) { clearInterval(iv); placeToken({ name: n.name, color: me.color, sheetId: n.id }); } else if (Date.now() - t0 > 8000) clearInterval(iv); }, 200); } // the DM's app gives the new sheet its id
        }
        toast(sh.name + ' is now in this game' + (how === 'place' ? ' and on the map' : '')); return;
      }
      const d = it.data;
      if (how === 'place') { if (!activeMap()) return toast('Put up a map first', true); placeToken({ name: d.name, color: d.color || '#ff2a6d', img: d.img, size: d.size || 1, faces: d.faces || [], rot: d.rot || 0, flip: !!d.flip }); toast('Placed ' + d.name); return; }
      if (how === 'portrait') { const mine = Object.values(S.sheets).filter(x => x.ownerId === me.id); if (!mine.length) return toast('Make a character first', true); const sh = mine[0]; sh.portrait = d.img; request({ type: 'sheet.upsert', sheet: N.clone(sh) }); toast(sh.name + "'s picture changed"); return; }
      const toks = myTokens(); if (!toks.length) return toast('Place your character on the map first (Sheets → Place)', true);
      const apply = t => { request({ type: 'token.update', mapId: activeMap().id, id: t.id, patch: { img: d.img, faces: d.faces || [], face: 0, rot: d.rot || 0, flip: !!d.flip } }); if (d.size && d.size !== t.size) request({ type: 'token.update', mapId: activeMap().id, id: t.id, patch: { size: d.size } }); toast('Your token now uses "' + it.name + '"'); };
      if (toks.length === 1) apply(toks[0]);
      else { const mm = modal('Which token?'); mm.append(...toks.map(t => el('button', { style: 'width:100%;margin:3px 0', text: t.name || 'Token', onclick: () => { closeModal(); apply(t); } }))); }
    };
    const card = it => {
      const acts = [];
      if (it.kind === 'character') { acts.push(['Add to game', () => useItem(it)]); if (activeMap()) acts.push(['Add + place', () => useItem(it, 'place')]); if (isGM()) acts.push(['Add as NPC', () => useItem(it, 'npc')]); }
      if (it.kind === 'npc') { acts.push(['Add to game', () => useItem(it)]); if (activeMap()) acts.push(['Add + place', () => useItem(it, 'place')]); }
      if (it.kind === 'token') { if (isGM()) acts.push(['Place on map', () => useItem(it, 'place')]); acts.push(['Use on my token', () => useItem(it, 'apply')]); acts.push(['Use as my character picture', () => useItem(it, 'portrait')]); }
      const sub = it.kind === 'token' ? ((it.data.faces || []).length ? (it.data.faces.length + 1) + ' faces' : 'token') + (it.data.size && it.data.size !== 1 ? ' · size ' + it.data.size : '')
        : ((N.ROLES[it.data.role] || {}).label || it.data.role || '') + ' · REF ' + (((it.data.stats || {}).REF || {}).base ?? '?') + ' · BODY ' + (((it.data.stats || {}).BODY || {}).base ?? '?');
      return el('div', { class: 'libcard' },
        it.thumb ? el('img', { src: it.thumb }) : el('div', { class: 'libblank', text: (it.name || '?').slice(0, 2).toUpperCase() }),
        el('div', { class: 'grow', style: 'min-width:0' }, el('b', { class: 'libname', text: it.name }), el('div', { class: 'dim', style: 'font-size:.75rem', text: sub }), el('div', { class: 'dim', style: 'font-size:.7rem', text: 'Saved ' + new Date(it.ts).toLocaleDateString() }),
          el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px;margin-top:6px' }, ...acts.map(([l, f], i) => el('button', { class: 'small' + (i === 0 ? ' primary' : ''), text: l, onclick: f })),
            el('button', { class: 'small ghost', text: '✎', title: 'Rename', onclick: () => askText('New name', it.name, async n => { if (!n) return; it.name = n.slice(0, 80); if (it.data && it.kind !== 'token') it.data.name = it.name; await LIB.put(it); openLibrary(cur); }) }),
            el('button', { class: 'small ghost', text: '⬇', title: 'Download just this one', onclick: () => exportLibrary([it]) }),
            el('button', { class: 'small ghost danger', text: '✕', title: 'Delete from your library', onclick: () => askConfirm('Delete "' + it.name + '" from your library?', 'This only removes your saved copy. Nothing in any game changes.', 'Delete', async () => { await LIB.del(it.id); openLibrary(cur); }) }))));
    };
    let items = [];
    const draw = async () => {
      items = await LIB.all();
      tabs.textContent = ''; kinds.forEach(([k, l]) => tabs.append(el('button', { class: 'small' + (k === cur ? ' primary' : ''), text: l + ' (' + items.filter(i => i.kind === k).length + ')', onclick: () => { cur = k; LS.set('nct-lib-tab', k); draw(); } })));
      const f = q.value.trim().toLowerCase();
      const list = items.filter(i => i.kind === cur && (!f || i.name.toLowerCase().includes(f))).sort((a, b) => b.ts - a.ts);
      grid.textContent = '';
      if (!list.length) grid.append(el('p', { class: 'dim', text: cur === 'token' ? 'No saved tokens yet. Right-click a token on the map → "Save token to my library".' : cur === 'npc' ? 'No saved NPCs yet. Open an NPC\'s sheet and press "Save to library" under its picture.' : 'No saved characters yet. Open a character\'s sheet and press "Save to library" under the picture.' }));
      list.forEach(it => grid.append(card(it)));
    };
    q.oninput = draw;
    m.append(el('p', { class: 'dim', text: 'Your library is kept on this ' + (DESKTOP ? 'computer' : 'device') + ' and works in every game you join or host. Download it to move it to another device.' }),
      el('div', { class: 'row', style: 'flex-wrap:wrap;margin-bottom:8px' }, tabs, q),
      grid,
      el('div', { class: 'row', style: 'margin-top:12px;flex-wrap:wrap' },
        el('button', { class: 'ghost', text: '⬇ Download whole library', onclick: async () => exportLibrary(await LIB.all()) }),
        el('button', { class: 'ghost', text: '⬆ Load a library file…', onclick: () => imp.click() }), imp));
    draw();
  }

  // ================= CYBERWARE TAB =================
  const CYBER_ICON = { Fashionware: '✨', Neuralware: '🧠', Cyberoptics: '👁', Cyberaudio: '👂', Cyberlimbs: '🦾', Implants: '💊', 'Body armor & plating': '🛡', Bioware: '🧬', Weapons: '🗡', Other: '⚙' };
  const CYBER_LOCS = ['Brain', 'Head', 'Eyes', 'Ears', 'Torso', 'Right arm', 'Left arm', 'Both arms', 'Right hand', 'Left hand', 'Right leg', 'Left leg', 'Both legs', 'Skin', 'Internal'];
  const CYBER_PRESETS = [ // name, category, usual location (HL and cost come from your rulebook)
    ['Neural link', 'Neuralware', 'Brain'], ['Interface plugs', 'Neuralware', 'Head'], ['Smartgun link', 'Neuralware', 'Brain'], ['Chipware socket', 'Neuralware', 'Head'],
    ['Kerenzikov boosted reflexes', 'Neuralware', 'Brain'], ['Sandevistan speedware', 'Neuralware', 'Brain'], ['Pain editor', 'Neuralware', 'Brain'], ['Vehicle link', 'Neuralware', 'Brain'], ['Machine/tech link', 'Neuralware', 'Brain'],
    ['Cyberoptic', 'Cyberoptics', 'Eyes'], ['Targeting scope', 'Cyberoptics', 'Eyes'], ['Low-light', 'Cyberoptics', 'Eyes'], ['Thermograph sensor', 'Cyberoptics', 'Eyes'], ['Teleoptics', 'Cyberoptics', 'Eyes'], ['Anti-dazzle', 'Cyberoptics', 'Eyes'], ['Times Square Marquee', 'Cyberoptics', 'Eyes'],
    ['Cyberaudio', 'Cyberaudio', 'Ears'], ['Radio link', 'Cyberaudio', 'Ears'], ['Phone link', 'Cyberaudio', 'Ears'], ['Scrambler', 'Cyberaudio', 'Ears'], ['Amplified hearing', 'Cyberaudio', 'Ears'], ['Voice stress analyzer', 'Cyberaudio', 'Ears'],
    ['Cyberarm', 'Cyberlimbs', 'Right arm'], ['Cyberhand', 'Cyberlimbs', 'Right hand'], ['Cyberleg', 'Cyberlimbs', 'Right leg'],
    ['Rippers', 'Weapons', 'Right hand'], ['Wolvers', 'Weapons', 'Right hand'], ['Scratchers', 'Weapons', 'Right hand'], ['Popup gun', 'Weapons', 'Right arm'], ['Big knucks', 'Weapons', 'Right hand'],
    ['Subdermal armor', 'Body armor & plating', 'Torso'], ['Skinweave', 'Body armor & plating', 'Skin'], ['Body plating', 'Body armor & plating', 'Torso'],
    ['Muscle & bone lace', 'Bioware', 'Internal'], ['Grafted muscle', 'Bioware', 'Internal'], ['Nanosurgeons', 'Bioware', 'Internal'], ['Toxin binders', 'Bioware', 'Internal'],
    ['Biomonitor', 'Implants', 'Internal'], ['Nasal filters', 'Implants', 'Head'], ['Independent air supply', 'Implants', 'Torso'], ['Contraceptive implant', 'Implants', 'Internal'],
    ['Light tattoo', 'Fashionware', 'Skin'], ['Techhair', 'Fashionware', 'Head'], ['Shift-tacts', 'Fashionware', 'Eyes'], ['Chemskin', 'Fashionware', 'Skin']];
  function cyberwareBox(s, ed, change) {
    const hi = N.humanityInfo(s);
    const list = s.cyberware;
    const box = el('div', { class: 'box full cyberbox' });
    const totalCost = list.reduce((a, c) => a + (Number(c.cost) || 0), 0);
    const bonuses = {}; list.forEach(c => { if (c.on !== false && c.bonus) bonuses[c.bonus.stat] = (bonuses[c.bonus.stat] || 0) + Number(c.bonus.v); });
    const rollHL = (c, silent) => { const h = String(c.hl || '').trim(); let r; try { r = N.roll(h); } catch (e) { return toast('"' + h + '" is not dice like 2d6', true); }
      c.hl = String(r.total); if (!silent) request({ type: 'chat', text: '🎲 ' + s.name + ' rolled ' + h + ' Humanity Loss for ' + (c.name || 'cyberware') + ': ' + r.total }); return r.total; };
    // summary
    box.append(...[el('h3', { text: 'CYBERWARE' }),
      el('div', { class: 'cyber-sum' },
        el('div', { class: 'cs' + (hi.psycho ? ' bad' : '') }, el('span', { text: 'HUMANITY' }), el('b', { text: (Math.round(hi.now * 10) / 10) + ' / ' + hi.max })),
        el('div', { class: 'cs' }, el('span', { text: 'CYBERWARE HL' }), el('b', { text: String(hi.cyber) })),
        el('div', { class: 'cs' }, el('span', { text: 'EMP' }), el('b', { text: N.statVal(s, 'EMP') === N.effStat(s, 'EMP') ? String(N.effStat(s, 'EMP')) : N.statVal(s, 'EMP') + ' → ' + N.effStat(s, 'EMP') })),
        el('div', { class: 'cs' }, el('span', { text: 'COST' }), el('b', { text: totalCost.toLocaleString() + ' eb' })),
        Object.keys(bonuses).length ? el('div', { class: 'cs' }, el('span', { text: 'STAT BONUSES' }), el('b', { text: Object.entries(bonuses).map(([k, v]) => (v > 0 ? '+' : '') + v + ' ' + k).join(', ') })) : null),
      hi.psycho ? el('div', { class: 'notice', style: 'border-color:var(--red);color:var(--red)', text: '⚠ Humanity is at 0 or below: this character is a cyberpsycho. Time to talk to the DM.' }) : null,
      hi.unrolled.length ? el('div', { class: 'row', style: 'margin:6px 0' }, el('span', { class: 'dim grow', text: '🎲 Not rolled yet: ' + hi.unrolled.join(', ') + '. Their Humanity Loss is not counted until rolled.' }),
        ed ? el('button', { class: 'small pink', text: 'Roll them all', onclick: () => { list.forEach(c => { if (/d/i.test(String(c.hl || '')) && !/^\d+(\.\d+)?$/.test(String(c.hl).trim())) rollHL(c); }); saveSheetSoon(); renderSheetModal(false); } }) : null) : null].filter(Boolean));
    box.append(el('div', { class: 'row', style: 'margin:4px 0' }, el('div', { class: 'grow' }), el('button', { class: 'small pink', text: '🛒 Buy cyberware', onclick: () => openShop('cyberware', s.id) })));
    // add
    if (ed) {
      const dl = el('datalist', { id: 'cyberPresets' }, ...CYBER_PRESETS.map(p => el('option', { value: p[0] })));
      const nm = el('input', { class: 'grow', list: 'cyberPresets', placeholder: 'Add cyberware: type or pick, e.g. Cyberarm, Neural link, Rippers…' });
      const add = () => { const n = nm.value.trim(); if (!n) return toast('Type or pick a piece of cyberware', true); const p = CYBER_PRESETS.find(x => x[0].toLowerCase() === n.toLowerCase());
        list.push({ name: n, cat: p ? p[1] : N.guessCyberCat(n), loc: p ? p[2] : '', hl: '', cost: 0, on: true, bonus: null, notes: '' }); saveSheetSoon(); renderSheetModal(false); toast('Added ' + n + ': fill in its HL and cost from your book'); };
      nm.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); add(); } });
      box.append(el('div', { class: 'row', style: 'margin:8px 0' }, nm, dl, el('button', { class: 'primary', text: '+ Add', onclick: add })));
    }
    if (!list.length) { box.append(el('div', { class: 'dim', text: ed ? 'No cyberware yet. Add some above.' : 'No cyberware.' })); return box; }
    // grouped by category
    const groups = {}; list.forEach((c, i) => { const g = c.cat || N.guessCyberCat(c.name); (groups[g] = groups[g] || []).push([c, i]); });
    const grid = el('div', { class: 'cybergrid' });
    for (const g of N.CYBER_CATS.filter(k => groups[k])) {
      const sec = el('div', { class: 'skgroup' }, el('div', { class: 'skhead' }, el('span', { text: CYBER_ICON[g] || '⚙' }), el('b', { text: g.toUpperCase() }), el('span', { class: 'dim', text: groups[g].length + ' installed' })));
      for (const [c, i] of groups[g]) {
        const isDice = /d/i.test(String(c.hl || '')) && !/^\d+(\.\d+)?$/.test(String(c.hl).trim());
        if (!ed) {
          sec.append(el('div', { class: 'cyw' + (c.on === false ? ' off' : ''), 'data-name': c.name },
            el('div', { class: 'cyw-top' }, el('b', { text: c.name || 'Unnamed' }), c.on === false ? el('span', { class: 'tag', text: 'OFF' }) : null),
            el('div', { class: 'cyw-tags' }, c.loc ? el('span', { class: 'tag', text: c.loc }) : null, el('span', { class: 'tag' + (isDice ? ' warn' : ''), text: 'HL ' + (c.hl || '0') + (isDice ? ' (not rolled)' : '') }),
              c.cost ? el('span', { class: 'tag', text: Number(c.cost).toLocaleString() + ' eb' }) : null, c.bonus ? el('span', { class: 'tag good', text: (c.bonus.v > 0 ? '+' : '') + c.bonus.v + ' ' + c.bonus.stat }) : null),
            c.notes ? el('div', { class: 'cyw-notes', text: c.notes }) : null));
          continue;
        }
        const set = (k, conv) => change(v => { c[k] = conv ? conv(v) : v; });
        sec.append(el('div', { class: 'cyw edit' + (c.on === false ? ' off' : ''), 'data-name': c.name },
          el('div', { class: 'row', style: 'gap:6px' },
            el('label', { class: 'switch', title: c.on === false ? 'Switched off: its stat bonus is not counted' : 'Switched on' }, el('input', { type: 'checkbox', checked: c.on !== false, onchange: e => { c.on = e.target.checked; saveSheetSoon(); renderSheetModal(false); } }), el('span')),
            el('input', { class: 'grow', value: c.name, placeholder: 'Name', list: 'cyberPresets', onchange: set('name') }),
            el('select', { title: 'Category', class: 'cy-cat', onchange: set('cat') }, ...N.CYBER_CATS.map(k => el('option', { value: k, text: (CYBER_ICON[k] || '') + ' ' + k, selected: k === (c.cat || 'Other') }))),
            el('button', { class: 'small ghost danger', text: '✕', title: 'Remove (click twice)', onclick: e => { const b = e.currentTarget; if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Remove?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = '✕'; } }, 3000); return; } list.splice(i, 1); saveSheetSoon(); renderSheetModal(false); } })),
          el('div', { class: 'cyw-fields' },
            el('label', null, 'Location', el('input', { value: c.loc || '', list: 'cyberLocs', placeholder: 'e.g. Right arm', onchange: set('loc') })),
            el('label', null, 'HL', el('span', { class: 'row', style: 'gap:3px' }, el('input', { value: c.hl || '', placeholder: '3 or 2d6', style: 'width:70px', title: 'Humanity Loss: a number, or dice like 2d6 to roll', onchange: set('hl') }),
              isDice ? el('button', { class: 'small pink', text: '🎲', title: 'Roll ' + c.hl + ' and keep the result', onclick: () => { rollHL(c); saveSheetSoon(); renderSheetModal(false); } }) : null)),
            el('label', null, 'Cost (eb)', el('input', { type: 'number', min: 0, value: c.cost || 0, style: 'width:90px', onchange: set('cost', Number) })),
            el('label', null, 'Stat bonus', el('span', { class: 'row', style: 'gap:3px' },
              el('select', { onchange: change(v => { c.bonus = v ? { stat: v, v: (c.bonus && c.bonus.v) || 1 } : null; }) }, el('option', { value: '', text: 'none' }), ...N.STATS.map(st => el('option', { value: st, text: st, selected: c.bonus && c.bonus.stat === st }))),
              c.bonus ? el('input', { type: 'number', min: -10, max: 10, value: c.bonus.v, style: 'width:56px', onchange: change(v => { c.bonus.v = Number(v) || 0; }) }) : null)),
            el('label', { class: 'wide' }, 'Notes', el('input', { value: c.notes || '', placeholder: 'What it does, options, model…', onchange: set('notes') })))));
      }
      grid.append(sec);
    }
    box.append(grid, el('datalist', { id: 'cyberLocs' }, ...CYBER_LOCS.map(l => el('option', { value: l }))));
    return box;
  }

  // ================= SHOP & LIVING COSTS =================
  const SHOP_TABS = [['cyberware', '🦾 Cyberware'], ['weapon', '🔫 Weapons'], ['armor', '🛡 Armor'], ['gear', '🎒 Gear'], ['service', '🏥 Services'], ['living', '🏠 Living costs']];
  const eb = n => (Number(n) || 0).toLocaleString() + ' eb';
  function shopBuyers() { return Object.values(S.sheets).filter(x => isGM() || x.ownerId).sort((a, b) => (b.ownerId === me.id) - (a.ownerId === me.id) || a.name.localeCompare(b.name)); }
  function itemDetail(it) {
    if (it.cat === 'cyberware') return [it.sub, it.loc, 'HL ' + (it.hl || '0'), it.bonus ? (it.bonus.v > 0 ? '+' : '') + it.bonus.v + ' ' + it.bonus.stat : ''].filter(Boolean).join(' · ');
    if (it.cat === 'weapon') return [it.w.type, 'WA ' + it.w.wa, it.w.damage, it.w.shots ? it.w.shots + ' rds · ROF ' + it.w.rof : '', it.w.range + ' m', it.w.rel].filter(Boolean).join(' · ');
    if (it.cat === 'armor') return 'SP ' + it.sp + ' · ' + it.covers.split(',').map(k => (N.LOCS.find(L => L[0] === k) || [k, k])[1]).join(', ');
    return it.notes || '';
  }
  function openShop(tab, buyerId) {
    if (!S) return; N.upgrade(S);
    let cur = tab || LS.get('nct-shop-tab', 'cyberware'), editing = false;
    const m = modal('🛒 Shop', true); m.classList.add('shop-modal');
    const buyers = shopBuyers();
    const buyerSel = el('select', { class: 'grow' }, ...buyers.map(b => el('option', { value: b.id, text: b.name + ' · ' + eb(b.eddies), selected: b.id === buyerId })));
    if (!buyers.length) buyerSel.append(el('option', { value: '', text: 'Make a character first' }));
    const buyer = () => S.sheets[buyerSel.value];
    const q = el('input', { class: 'grow', placeholder: 'Search…' });
    const tabs = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' });
    const body = el('div', { class: 'shoplist' });
    const tools = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' });
    const refreshBuyers = () => { const v = buyerSel.value; buyerSel.textContent = ''; shopBuyers().forEach(b => buyerSel.append(el('option', { value: b.id, text: b.name + ' · ' + eb(b.eddies), selected: b.id === v }))); };
    const buy = (it, qty, free) => { const b = buyer(); if (!b) return toast('Pick who is buying', true);
      request({ type: 'shop.buy', itemId: it.id, sheetId: b.id, qty, free: !!free }); setTimeout(() => { refreshBuyers(); draw(); }, 250); };
    const saveShop = shop => { request({ type: 'shop.set', shop }); setTimeout(draw, 150); };
    const draw = () => {
      tabs.textContent = ''; SHOP_TABS.forEach(([k, l]) => tabs.append(el('button', { class: 'small' + (k === cur ? ' primary' : ''), text: l, onclick: () => { cur = k; LS.set('nct-shop-tab', k); draw(); } })))
      tabs.append(el('button', { class: 'small pink', text: '🕶 Black market', onclick: () => openBlackMarket() }));
      tools.textContent = '';
      if (isGM()) tools.append(el('button', { class: 'small' + (editing ? ' primary' : ' pink'), text: editing ? '✓ Done editing' : '✎ Edit shop', onclick: () => { editing = !editing; draw(); } }),
        el('label', { class: 'row small', style: 'gap:4px' }, el('input', { type: 'checkbox', checked: S.shop.open, onchange: e => { const sh = N.clone(S.shop); sh.open = e.target.checked; saveShop(sh); } }), 'Open to players'),
        editing ? el('button', { class: 'small', text: '📋 Paste a price list…', onclick: () => openShopImport(cur === 'living' ? 'gear' : cur) }) : null,
        editing ? el('button', { class: 'small ghost', text: '↺ Starter list', onclick: () => askConfirm('Reset the shop to the starter list?', 'Your own items and price changes are replaced. Characters keep what they bought.', 'Reset', () => { request({ type: 'shop.set', reset: true }); setTimeout(() => openShop(cur), 200); }) }) : null);
      body.textContent = '';
      if (!S.shop.open && !isGM()) { body.append(el('p', { class: 'notice', text: 'The shop is closed right now. Ask your DM.' })); }
      if (cur === 'living') return drawLiving();
      const f = q.value.trim().toLowerCase();
      let items = S.shop.items.filter(i => i.cat === cur && (!f || (i.name + ' ' + itemDetail(i)).toLowerCase().includes(f)));
      if (cur === 'cyberware') items.sort((a, b) => N.CYBER_CATS.indexOf(a.sub) - N.CYBER_CATS.indexOf(b.sub) || a.name.localeCompare(b.name));
      let lastSub = null;
      for (const it of items) {
        if (cur === 'cyberware' && it.sub !== lastSub) { lastSub = it.sub; body.append(el('div', { class: 'shop-sub', text: (CYBER_ICON[it.sub] || '') + ' ' + it.sub.toUpperCase() })); }
        if (editing) { body.append(editRow(it)); continue; }
        const qty = el('input', { type: 'number', min: 1, max: 99, value: 1, class: 'shop-qty', title: 'How many' });
        const out = it.stock === 0, b = buyer(), afford = b && (Number(b.eddies) || 0) >= it.cost;
        body.append(el('div', { class: 'shoprow' + (it.hidden ? ' hiddenitem' : '') },
          el('div', { class: 'grow', style: 'min-width:0' }, el('b', { text: it.name }), it.hidden ? el('span', { class: 'tag', text: 'HIDDEN' }) : null, it.stock >= 0 ? el('span', { class: 'tag' + (out ? ' warn' : ''), text: out ? 'SOLD OUT' : it.stock + ' left' }) : null,
            el('div', { class: 'dim', style: 'font-size:.78rem', text: itemDetail(it) })),
          el('b', { class: 'price', text: eb(it.cost) }),
          ['gear', 'service'].includes(it.cat) ? qty : null,
          el('button', { class: 'small primary', text: 'Buy', disabled: out || !b, title: !b ? 'Pick who is buying' : afford ? 'Buy for ' + b.name : b.name + ' is short of eddies', onclick: () => buy(it, Number(qty.value) || 1) }),
          isGM() ? el('button', { class: 'small ghost', text: 'Give', title: 'Give it for free', disabled: out || !b, onclick: () => buy(it, Number(qty.value) || 1, true) }) : null));
      }
      if (editing) body.append(el('button', { class: 'small', style: 'margin-top:8px', text: '+ Add an item here', onclick: () => { const sh = N.clone(S.shop); sh.items.push({ id: 'x' + Date.now().toString(36), cat: cur, name: 'New item', cost: 0, sub: 'Other', w: {}, sp: 10, covers: 'torso' }); saveShop(sh); } }));
      else if (!items.length) body.append(el('p', { class: 'dim', text: 'Nothing here' + (f ? ' matches.' : ' yet.') }));
    };
    const editRow = it => {
      const upd = patch => { const sh = N.clone(S.shop); Object.assign(sh.items.find(x => x.id === it.id), patch); saveShop(sh); };
      return el('div', { class: 'shoprow edit' },
        el('input', { class: 'grow', value: it.name, onchange: e => upd({ name: e.target.value }) }),
        it.cat === 'cyberware' ? el('input', { value: it.hl || '', placeholder: 'HL', title: 'Humanity Loss (number or dice)', style: 'width:64px', onchange: e => upd({ hl: e.target.value }) }) : null,
        it.cat === 'cyberware' ? el('select', { title: 'Category', class: 'cy-cat', onchange: e => upd({ sub: e.target.value }) }, ...N.CYBER_CATS.map(k => el('option', { value: k, text: k, selected: k === it.sub }))) : null,
        it.cat === 'weapon' ? el('input', { value: it.w.damage, title: 'Damage', style: 'width:70px', onchange: e => upd({ w: Object.assign({}, it.w, { damage: e.target.value }) }) }) : null,
        it.cat === 'armor' ? el('input', { type: 'number', value: it.sp, title: 'SP', style: 'width:56px', onchange: e => upd({ sp: Number(e.target.value) }) }) : null,
        el('input', { type: 'number', value: it.cost, min: 0, title: 'Price (eb)', style: 'width:90px', onchange: e => upd({ cost: Number(e.target.value) }) }),
        el('input', { type: 'number', value: it.stock < 0 ? '' : it.stock, min: 0, placeholder: '∞', title: 'Stock (empty = unlimited)', style: 'width:56px', onchange: e => upd({ stock: e.target.value === '' ? -1 : Number(e.target.value) }) }),
        el('label', { class: 'row', title: 'Hidden from players', style: 'gap:3px;font-size:.75rem' }, el('input', { type: 'checkbox', checked: !!it.hidden, onchange: e => upd({ hidden: e.target.checked }) }), 'hide'),
        el('button', { class: 'small ghost danger', text: '✕', title: 'Remove from the shop', onclick: () => { const sh = N.clone(S.shop); sh.items = sh.items.filter(x => x.id !== it.id); saveShop(sh); } }));
    };
    const drawLiving = () => {
      const b = buyer(); const chosen = new Set((b && b.living) || []);
      const monthly = S.shop.living.filter(l => chosen.has(l.id)).reduce((a, l) => a + l.cost, 0);
      body.append(el('p', { class: 'dim', text: 'Pick what ' + (b ? b.name : 'your character') + ' pays for each month. When the DM charges a month, it comes off their eddies.' }));
      for (const kind of ['Housing', 'Food', 'Other']) {
        body.append(el('div', { class: 'shop-sub', text: kind.toUpperCase() }));
        for (const l of S.shop.living.filter(x => x.kind === kind)) {
          if (editing) { const upd = patch => { const sh = N.clone(S.shop); Object.assign(sh.living.find(x => x.id === l.id), patch); saveShop(sh); };
            body.append(el('div', { class: 'shoprow edit' }, el('input', { class: 'grow', value: l.name, onchange: e => upd({ name: e.target.value }) }), el('input', { type: 'number', value: l.cost, style: 'width:90px', title: 'Per month (eb)', onchange: e => upd({ cost: Number(e.target.value) }) }),
              el('button', { class: 'small ghost danger', text: '✕', onclick: () => { const sh = N.clone(S.shop); sh.living = sh.living.filter(x => x.id !== l.id); saveShop(sh); } }))); continue; }
          body.append(el('label', { class: 'shoprow living' }, el('input', { type: 'checkbox', checked: chosen.has(l.id), disabled: !b, onchange: e => { const ids = new Set((buyer() && buyer().living) || []); e.target.checked ? ids.add(l.id) : ids.delete(l.id); request({ type: 'shop.living', sheetId: b.id, ids: [...ids] }); setTimeout(draw, 200); } }),
            el('span', { class: 'grow', text: l.name }), el('b', { class: 'price', text: eb(l.cost) + ' / month' })));
        }
        if (editing) body.append(el('button', { class: 'small', text: '+ Add ' + kind.toLowerCase() + ' cost', onclick: () => { const sh = N.clone(S.shop); sh.living.push({ id: 'l' + Date.now().toString(36), kind, name: 'New cost', cost: 0 }); saveShop(sh); } }));
      }
      if (!editing) body.append(el('div', { class: 'living-total' }, el('span', { text: 'MONTHLY TOTAL' }), el('b', { text: eb(monthly) })));
      if (isGM() && !editing) { const months = el('input', { type: 'number', min: 1, max: 12, value: 1, style: 'width:56px' });
        body.append(el('div', { class: 'row', style: 'margin-top:10px' }, el('div', { class: 'grow' }), el('span', { class: 'dim', text: 'Charge everyone for' }), months, el('span', { class: 'dim', text: 'month(s)' }),
          el('button', { class: 'pink', text: '💸 Charge living costs', onclick: () => askConfirm('Charge everyone ' + months.value + ' month(s) of living costs?', 'Each character pays the total of what they picked. Anyone short goes into debt (negative eddies).', 'Charge', () => { request({ type: 'shop.charge', months: Number(months.value) || 1 }); setTimeout(() => openShop('living'), 300); }) }))); }
    };
    buyerSel.onchange = draw; q.oninput = draw;
    m.append(el('div', { class: 'row', style: 'flex-wrap:wrap;margin-bottom:6px' }, el('span', { class: 'dim', text: isGM() ? 'BUYING FOR' : 'BUYER' }), buyerSel, q),
      tabs, tools, body,
      el('p', { class: 'dim', style: 'font-size:.72rem;margin-top:8px', text: 'Starter prices and Humanity Loss follow Cyberpunk 2020; the DM can change any of them. Bought cyberware lands on the Cyberware tab with its HL dice ready to roll.' }));
    draw();
  }
  // ---- paste a price list (e.g. copied from another site's black market) ----
  function parsePriceList(text, forceCat) {
    const lines = String(text || '').split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const preRe = /(?:€\$|e\$|\$)\s*(\d[\d,]*(?:\.\d+)?)/i, postRe = /(?:^|[^\dd])(\d[\d,]*(?:\.\d+)?)\s*(?:€\$|e\$|eb\b|eddies|ed\b)/i;
    const weaponRe = /pistol|revolver|smg|submachine|rifle|shotgun|carbine|launcher|machine ?gun|\blmg\b|katana|sword|knife|blade|machete|club|\bbat\b|axe|hammer|bow\b|crossbow/i;
    const skip = /casino|blackjack|roulette|slots?\b|poker|wager|jackpot|place a bet|\bbet\b/i;
    const out = []; let pendingName = null;
    for (const line of lines) {
      if (skip.test(line)) { pendingName = null; continue; }
      let m = line.match(preRe), idx = m ? m.index : -1;
      if (!m) { m = line.match(postRe); if (m) idx = m.index + (m[0].length - m[0].replace(/^[^\d]/, '').length); }
      if (!m) { if (line.length >= 3 && line.length <= 80 && /[a-z]/i.test(line)) pendingName = line; continue; }
      const cost = Number(String(m[1]).replace(/[,\s]/g, '')) || 0;
      let name = line.slice(0, idx).replace(/\bHL[:\s]*[0-9]+d[0-9]+(?:[+\-\/][0-9]+)?|\bHL[:\s]*[0-9.]+|\bSP[:\s]*\d+|\b\d+d\d+(?:[+\-]\d+)?\b/gi, '').replace(/[\s:–—\-|·•.()]+$/, '').replace(/\s{2,}/g, ' ').trim();
      if (!name || name.length < 2) name = pendingName || '';
      pendingName = null; if (!name) continue;
      const hl = (line.match(/\bHL[:\s]*([0-9]+d[0-9]+(?:[+\-\/][0-9]+)?|[0-9.]+)/i) || [])[1] || '';
      const dmg = (line.match(/\b(\d+d\d+(?:[+\-]\d+)?)\b/) || [])[1] || '';
      const sp = (line.match(/\bSP[:\s]*(\d+)/i) || [])[1];
      let cat = forceCat && forceCat !== 'auto' ? forceCat : hl ? 'cyberware' : sp || /armor|armour|kevlar|vest|helmet|flak/i.test(name) ? 'armor' : weaponRe.test(name) || (dmg && !/grenade/i.test(name)) ? 'weapon' : N.guessCyberCat(name) !== 'Other' ? 'cyberware' : 'gear';
      out.push({ name: name.slice(0, 100), cost, cat, hl, dmg, sp: sp ? Number(sp) : 10 });
    }
    return out;
  }
  function openShopImport(defCat) {
    const m = modal('📋 Paste a price list', true);
    const ta = el('textarea', { style: 'width:100%;min-height:200px', placeholder: 'Paste here. Example:\nMonowire ............ 1,200 eb\nKiroshi Optics (HL 2d6) 3500eb\nSmartgun link: €$100' });
    const cat = el('select', null, el('option', { value: 'auto', text: 'Work out each category' }), ...SHOP_TABS.filter(t => t[0] !== 'living').map(([k, l]) => el('option', { value: k, text: 'All are: ' + l, selected: false })));
    const prev = el('div', { class: 'shoplist', style: 'max-height:36vh' });
    let rows = [];
    const show = () => { rows = parsePriceList(ta.value, cat.value); prev.textContent = '';
      if (!rows.length) { prev.append(el('p', { class: 'dim', text: ta.value.trim() ? 'No prices found. Each item needs a price with eb, €$ or $ next to it.' : 'Paste a list to see what will be added.' })); return; }
      rows.forEach(r => { r.keep = r.keep !== false; prev.append(el('label', { class: 'shoprow' }, el('input', { type: 'checkbox', checked: r.keep, onchange: e => { r.keep = e.target.checked; } }),
        el('span', { class: 'grow', text: r.name }), el('select', { onchange: e => { r.cat = e.target.value; } }, ...SHOP_TABS.filter(t => t[0] !== 'living').map(([k, l]) => el('option', { value: k, text: l, selected: k === r.cat }))),
        r.hl ? el('span', { class: 'tag', text: 'HL ' + r.hl }) : null, el('b', { class: 'price', text: eb(r.cost) }))); }); };
    ta.oninput = show; cat.onchange = show;
    m.append(el('p', { class: 'dim', text: 'Open the price list (for example your black market page), select everything with Ctrl+A, copy with Ctrl+C, and paste it below. Each line with a price becomes an item. Casino lines are skipped.' }),
      ta, el('div', { class: 'row', style: 'margin:6px 0' }, cat), prev,
      el('div', { class: 'row', style: 'margin-top:10px' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: () => openShop(defCat) }),
        el('button', { class: 'primary', text: '+ Add to the shop', onclick: () => { const keep = rows.filter(r => r.keep); if (!keep.length) return toast('Nothing to add', true);
          const sh = N.clone(S.shop); keep.forEach((r, i) => sh.items.push({ id: 'p' + Date.now().toString(36) + i, cat: r.cat, name: r.name, cost: r.cost, hl: r.hl, sub: N.guessCyberCat(r.name), sp: r.sp, covers: 'torso', w: { type: /shotgun/i.test(r.name) ? 'Shotgun' : /rifle/i.test(r.name) ? 'Rifle' : /smg|submachine/i.test(r.name) ? 'SMG' : /knife|sword|katana|blade|club|bat/i.test(r.name) ? 'Melee' : 'Pistol', damage: r.dmg || '1d6', wa: 0, shots: '', rof: '1', rel: 'ST', range: '50' } }));
          request({ type: 'shop.set', shop: sh }); toast('Added ' + keep.length + ' item' + (keep.length > 1 ? 's' : '') + ' to the shop'); setTimeout(() => openShop(keep[0].cat), 250); } })));
    show(); setTimeout(() => ta.focus(), 50);
  }

  // ================= NCPD DATABASE =================
  const NCPD_COL = { wanted: 'var(--red)', 'person of interest': 'var(--t)', 'at large': 'var(--t)', 'in custody': 'var(--s)', deceased: '#888', cleared: 'var(--p)', unknown: '#aaa' };
  const NCPD_ICON = { person: '👤', gang: '🏴', corp: '🏢', other: '📁' };
  function openNcpd(focusId) {
    if (!S) return; N.upgrade(S);
    const m = modal('🚓 NCPD CRIMINAL DATABASE', true); m.classList.add('ncpd');
    const q = el('input', { class: 'grow', placeholder: 'Search name, alias, gang…' });
    let kind = 'all', status = 'all';
    const kinds = el('div', { class: 'row', style: 'gap:4px;flex-wrap:wrap' }), list = el('div', { class: 'ncpd-list' });
    const statusSel = el('select', null, el('option', { value: 'all', text: 'Any status' }), ...N.NCPD_STATUS.map(st => el('option', { value: st, text: st })));
    statusSel.onchange = () => { status = statusSel.value; draw(); };
    const draw = () => {
      kinds.textContent = ''; [['all', 'All'], ['person', '👤 People'], ['gang', '🏴 Gangs'], ['corp', '🏢 Corps'], ['other', '📁 Other']].forEach(([k, l]) => kinds.append(el('button', { class: 'small' + (kind === k ? ' primary' : ''), text: l, onclick: () => { kind = k; draw(); } })));
      const f = q.value.trim().toLowerCase(); list.textContent = '';
      const recs = (S.ncpd.records || []).filter(r => (kind === 'all' || r.kind === kind) && (status === 'all' || r.status === status) && (!f || (r.name + ' ' + r.alias + ' ' + r.affil + ' ' + r.desc).toLowerCase().includes(f)))
        .sort((a, b) => (b.status === 'wanted') - (a.status === 'wanted') || b.threat - a.threat || a.name.localeCompare(b.name));
      for (const r of recs) list.append(el('div', { class: 'ncpd-card', onclick: () => showRec(r) },
        r.img ? el('img', { src: r.img }) : el('div', { class: 'ncpd-ph', text: NCPD_ICON[r.kind] || '📁' }),
        el('div', { class: 'grow', style: 'min-width:0' }, el('div', { class: 'row', style: 'gap:6px' }, el('b', { class: 'grow', text: r.name }), isGM() && !r.public ? el('span', { class: 'tag', text: 'DM ONLY' }) : null),
          r.alias ? el('div', { class: 'dim', style: 'font-size:.75rem', text: 'aka ' + r.alias }) : null,
          el('div', { class: 'row', style: 'gap:6px;margin-top:4px;flex-wrap:wrap' }, el('span', { class: 'ncpd-st', style: '--c:' + (NCPD_COL[r.status] || '#aaa'), text: r.status.toUpperCase() }),
            el('span', { class: 'ncpd-thr', text: '★'.repeat(r.threat) + '☆'.repeat(5 - r.threat) }), r.bounty ? el('span', { class: 'tag warn', text: 'BOUNTY ' + eb(r.bounty) }) : null),
          r.affil ? el('div', { class: 'dim', style: 'font-size:.75rem;margin-top:3px', text: r.affil }) : null)));
      if (!recs.length) list.append(el('p', { class: 'dim', text: 'No records match.' }));
    };
    const showRec = r => {
      const d = modal((NCPD_ICON[r.kind] || '') + ' ' + r.name.toUpperCase(), true); d.classList.add('ncpd');
      d.append(el('div', { class: 'ncpd-detail' }, r.img ? el('img', { src: r.img, onclick: () => viewPicture(r.img) }) : el('div', { class: 'ncpd-ph big', text: NCPD_ICON[r.kind] || '📁' }),
        el('div', { class: 'grow' },
          el('div', { class: 'row', style: 'gap:8px;flex-wrap:wrap' }, el('span', { class: 'ncpd-st', style: '--c:' + (NCPD_COL[r.status] || '#aaa'), text: r.status.toUpperCase() }), el('span', { class: 'ncpd-thr', text: 'THREAT ' + '★'.repeat(r.threat) + '☆'.repeat(5 - r.threat) }), r.bounty ? el('span', { class: 'tag warn', text: 'BOUNTY ' + eb(r.bounty) }) : null),
          r.alias ? el('p', null, el('b', { text: 'Alias: ' }), r.alias) : null, r.affil ? el('p', null, el('b', { text: r.kind === 'person' ? 'Affiliation: ' : 'Territory / base: ' }), r.affil) : null,
          r.crimes ? el('p', null, el('b', { text: 'Charges: ' }), r.crimes) : null, el('p', { style: 'white-space:pre-wrap;line-height:1.5', text: r.desc || 'No details on file.' }),
          isGM() && r.dmNotes ? el('p', { class: 'notice', style: 'white-space:pre-wrap', text: 'DM notes: ' + r.dmNotes }) : null)),
        el('div', { class: 'row', style: 'margin-top:12px;flex-wrap:wrap' }, el('button', { class: 'ghost', text: '← Back', onclick: () => openNcpd() }), el('div', { class: 'grow' }),
          isGM() ? el('button', { class: 'small', text: '📣 Post wanted notice', onclick: () => request({ type: 'announce.send', title: 'NCPD ' + (r.status === 'wanted' ? 'WANTED' : 'NOTICE') + ': ' + r.name, text: [r.alias && 'Alias: ' + r.alias, r.affil, r.crimes && 'Charges: ' + r.crimes, r.bounty ? 'Bounty: ' + eb(r.bounty) : '', r.desc].filter(Boolean).join('\n'), imgs: r.img ? [r.img] : [] }) }) : null,
          isGM() ? el('button', { class: 'pink', text: '✎ Edit record', onclick: () => editRec(r) }) : null));
    };
    const editRec = r0 => {
      const r = Object.assign({ id: 'n' + Date.now().toString(36), kind: kind === 'all' ? 'person' : kind, name: '', alias: '', affil: '', status: 'wanted', threat: 2, bounty: 0, desc: '', crimes: '', dmNotes: '', img: '', public: true }, r0 ? N.clone(r0) : {});
      const d = modal(r0 ? 'Edit record: ' + r0.name : 'New NCPD record', true);
      const f = (label, node) => el('label', { class: 'col', style: 'gap:2px;font-size:.75rem;color:var(--d)' }, label, node);
      const pic = el('div', { class: 'ncpd-ph big', style: r.img ? 'background:url(' + r.img + ') center/cover' : '', text: r.img ? '' : '📷', title: 'Click to add a mugshot', onclick: () => pickImage(512, u => { r.img = u; pic.style.background = 'url(' + u + ') center/cover'; pic.textContent = ''; }) });
      const inp = (k, ph) => el('input', { value: r[k] || '', placeholder: ph || '', oninput: e => { r[k] = e.target.value; } });
      d.append(el('div', { class: 'ncpd-detail' }, el('div', { class: 'col', style: 'gap:4px;align-items:center' }, pic, el('span', { class: 'dim', style: 'font-size:.7rem', text: 'click for mugshot' })),
        el('div', { class: 'grow col', style: 'gap:8px' },
          el('div', { class: 'row', style: 'gap:8px;flex-wrap:wrap' }, f('Name', inp('name', 'Name')), f('Alias', inp('alias', 'Street name')),
            f('Type', el('select', { onchange: e => { r.kind = e.target.value; } }, ...N.NCPD_KINDS.map(k => el('option', { value: k, text: k, selected: k === r.kind }))))),
          el('div', { class: 'row', style: 'gap:8px;flex-wrap:wrap' },
            f('Status', el('select', { onchange: e => { r.status = e.target.value; } }, ...N.NCPD_STATUS.map(k => el('option', { value: k, text: k, selected: k === r.status })))),
            f('Threat (0–5)', el('input', { type: 'number', min: 0, max: 5, value: r.threat, style: 'width:70px', oninput: e => { r.threat = Number(e.target.value); } })),
            f('Bounty (eb)', el('input', { type: 'number', min: 0, value: r.bounty, style: 'width:110px', oninput: e => { r.bounty = Number(e.target.value); } }))),
          f('Affiliation / territory', inp('affil', 'Gang, corp, district…')), f('Charges', inp('crimes', 'e.g. Murder, arms trafficking')),
          f('Record (players see this)', el('textarea', { value: r.desc, style: 'min-height:90px', oninput: e => { r.desc = e.target.value; } })),
          f('DM notes (never shown to players)', el('textarea', { value: r.dmNotes, style: 'min-height:60px', oninput: e => { r.dmNotes = e.target.value; } })),
          el('label', { class: 'row', style: 'gap:6px' }, el('input', { type: 'checkbox', checked: r.public, onchange: e => { r.public = e.target.checked; } }), 'Players can see this record'))),
        el('div', { class: 'row', style: 'margin-top:12px' }, r0 ? el('button', { class: 'small danger', text: 'Delete record', onclick: () => askConfirm('Delete the record for ' + r0.name + '?', 'This cannot be undone.', 'Delete', () => { request({ type: 'ncpd.delete', id: r0.id }); setTimeout(() => openNcpd(), 150); }) }) : null,
          el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: () => openNcpd() }),
          el('button', { class: 'primary', text: '✓ Save record', onclick: () => { if (!r.name.trim()) return toast('Give the record a name', true); request({ type: 'ncpd.put', rec: r }); setTimeout(() => openNcpd(), 150); } })));
    };
    q.oninput = draw;
    m.append(el('div', { class: 'ncpd-banner', text: 'NIGHT CITY POLICE DEPARTMENT · CENTRAL RECORDS' + (isGM() ? ' · DM ACCESS' : ' · PUBLIC ACCESS') }),
      el('div', { class: 'row', style: 'flex-wrap:wrap;margin:8px 0' }, q, statusSel, isGM() ? el('button', { class: 'pink', text: '+ New record', onclick: () => editRec(null) }) : null),
      kinds, list,
      el('p', { class: 'dim', style: 'font-size:.72rem;margin-top:8px', text: 'Records start filled in from Cyberpunk lore (as of 2077, written for Night City Table).' + (isGM() ? ' Edit anything; only records marked for players are shown to them.' : '') }));
    draw();
    if (focusId) { const r = S.ncpd.records.find(x => x.id === focusId); if (r) showRec(r); }
  }

  // ================= DATATERM DESKTOP LOOK (taskbar, desktop icons, window bars) =================
  // line icons drawn in the app's own style
  const ICO = {
    db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
    people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.6c2.8.2 4.8 2 5.5 5"/>',
    shield: '<path d="M12 2l8 3v6c0 5-3.4 9-8 11-4.6-2-8-6-8-11V5z"/><path d="M9 12l2 2 4-4"/>',
    bag: '<rect x="3" y="7" width="18" height="14" rx="1"/><path d="M8 7V5a4 4 0 0 1 8 0v2"/>',
    lock: '<rect x="4" y="10" width="16" height="11" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.5"/>',
    dice: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.3"/><circle cx="16" cy="8" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="8" cy="16" r="1.3"/><circle cx="16" cy="16" r="1.3"/>',
    book: '<path d="M4 4h7a3 3 0 0 1 3 3v14a2.5 2.5 0 0 0-2.5-2.5H4z"/><path d="M20 4h-4a2 2 0 0 0-2 2"/><path d="M20 4v14.5h-6"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 1v5M12 18v5M1 12h5M18 12h5"/>',
    map: '<path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15M15 6v15"/>',
    note: '<path d="M5 3h10l4 4v14H5z"/><path d="M15 3v4h4M8 12h8M8 16h6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>',
    folder: '<path d="M3 6h6l2 2h10v12H3z"/>',
    chat: '<path d="M4 4h16v12H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
    brush: '<path d="M18 3l3 3-9 9-3-3z"/><path d="M9 12c-3 0-4 2-4 4s-1 3-3 3c3 2 8 1 9-2 .4-1.2.2-2.4-.5-3.2"/>',
    calc: '<rect x="5" y="2" width="14" height="20" rx="1"/><rect x="8" y="5" width="8" height="4"/><path d="M8 13h.01M12 13h.01M16 13h.01M8 17h.01M12 17h.01M16 17h.01"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
    mega: '<path d="M3 10v4h4l7 5V5L7 10z"/><path d="M18 8a5 5 0 0 1 0 8"/>',
    face: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.2-7 8-7s7 2.5 8 7"/>',
    trash: '<path d="M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15"/>'
  };
  const svgIco = (k, c) => '<svg viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + (ICO[k] || ICO.folder) + '</svg>';
  function deskApps() {
    const gm = S && isGM();
    return [ // [full name, short label, icon, colour, open, DM only]
      ['NPC.db: premade enemies', 'NPC', 'people', 'var(--t)', () => openNpcLibrary(), true],
      ['NCPD.db: police database', 'NCPD', 'shield', 'var(--s)', () => openNcpd()],
      ['Backd88r: black market', 'B4CK', 'lock', 'var(--red)', () => openBlackMarket()],
      ['SHOP.exe: shop & living costs', 'SHOP', 'bag', 'var(--p)', () => openShop()],
      ['D1C3_R0LL.exe: dice', 'DICE', 'dice', 'var(--s)', () => openDiceApp()],
      ['quick_ref.txt: rules', 'RULES', 'book', 'var(--p)', () => openQuickRef()],
      ['LORE.dat: lore timeline', 'LORE', 'clock', 'var(--t)', () => openTimeline(), true],
      ['notepad.txt: my private notes', 'NOTES', 'note', 'var(--s)', () => openNotepad()],
      ['LIBRARY: my saved characters & tokens', 'LIB', 'folder', 'var(--t)', () => openLibrary()],
      ['TOKEN_MKR.exe: token maker', 'TOKEN', 'face', 'var(--s)', () => openTokenMaker(tokenMakerDone)],
      ['CALC.exe: calculator', 'CALC', 'calc', 'var(--p)', () => openCalc()]
    ].filter(a => !a[5] || gm);
  }
  // the apps live in the bar on the far left, under the map tools
  var deskFor = null;
  function renderDesk() {
    const tools = $('#tools'); if (!tools) return;
    let d = $('#toolapps');
    if (!S) { if (d) d.remove(); deskFor = null; return; }
    const key = me.id + '|' + isGM(); if (d && deskFor === key) return; deskFor = key;
    if (!d) { d = el('div', { id: 'toolapps' }); tools.append(d); }
    d.textContent = '';
    for (const [name, short, ico, col, fn] of deskApps()) { const b = el('button', { class: 'tapp', title: name, onclick: fn, style: '--ac:' + col }); b.innerHTML = svgIco(ico, col); b.append(el('span', { text: short })); d.append(b); }
  }
  function drawSkyline() {
    let k = $('#skyline'); if (settings.desktop === false) { if (k) k.remove(); return; }
    if (!k) { k = el('div', { id: 'skyline' }); document.body.prepend(k); }
    const c = TH.p, line = (pts, o, w) => '<polyline points="' + pts + '" fill="none" stroke="' + c + '" stroke-opacity="' + o + '" stroke-width="' + w + '"/>';
    k.innerHTML = '<svg viewBox="0 0 1600 400" preserveAspectRatio="none">' +
      line('0,330 120,240 230,300 390,170 520,240 680,110 790,170 920,70 1050,150 1180,85 1320,140 1440,110 1600,170', .35, 1.5) +
      line('0,380 150,300 260,330 370,250 470,280 600,200 710,240 840,170 970,220 1100,190 1230,245 1370,205 1490,260 1600,240', .55, 2) +
      line('0,395 300,385 700,378 1100,372 1600,380', .5, 1.5) + '</svg>';
  }
  // in-game day + clock, in the top bar (no extra bar taking map space)
  function renderDayClock() {
    const tb = $('#topbar'); if (!tb || !S) return;
    let dc = $('#dayclock');
    if (!dc) { dc = el('div', { id: 'dayclock' }, el('button', { class: 'small', id: 'tbDay', onclick: () => { if (!isGM()) return; askText('Which in-game day is it?', String((S && S.day) || 1), v => { const n = parseInt(v, 10); if (n > 0) request({ type: 'meta', day: n }); }); } }), el('span', { id: 'tbClock' }));
      tb.insertBefore(dc, $('#people')); }
    $('#tbDay').textContent = 'DAY ' + (S.day || 1); $('#tbDay').title = isGM() ? 'Change the in-game day' : 'In-game day';
    $('#tbClock').textContent = new Date().toLocaleTimeString([], { hour12: false });
  }
  setInterval(() => { renderDayClock(); renderDesk(); }, 1000);
  // small apps
  function openDiceApp() {
    const m = modal('D1C3_R0LL.exe', true); const f = el('input', { value: '1d10', class: 'grow' });
    const roll = x => { rollReq(x || f.value); toast('Rolled ' + (x || f.value) + ' (see chat)'); };
    m.append(el('div', { class: 'dice-grid' }, ...['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100'].map(d => el('div', { class: 'dice-row' }, el('b', { text: d }),
      ...Array.from({ length: 10 }, (_, i) => el('button', { text: String(i + 1), title: 'Roll ' + (i + 1) + d, onclick: () => roll((i + 1) + d) }))))),
      el('div', { class: 'row', style: 'margin-top:10px' }, el('button', { class: 'pink', text: 'd10! (Cyberpunk)', title: 'A d10 that explodes on a 10', onclick: () => roll('1d10!') }), f, el('button', { class: 'primary', text: 'Roll', onclick: () => roll() })),
      el('p', { class: 'dim', style: 'font-size:.75rem', text: 'Click a number to roll that many dice. Results go to the chat (tick 🔒 Secret by the chat box to roll secretly). You can also type things like 3d6+2.' }));
    f.onkeydown = e => { if (e.key === 'Enter') roll(); };
  }
  function openCalc() {
    const m = modal('CALC.exe'); const out = el('div', { class: 'calc-out', text: '0' }); let expr = '';
    const press = k => { if (k === 'C') expr = ''; else if (k === '=') { try { expr = /^[\d+\-*/(). ]+$/.test(expr) ? String(Math.round(Function('return (' + expr + ')')() * 1e6) / 1e6) : ''; } catch (e) { expr = 'ERR'; } } else { if (expr === 'ERR') expr = ''; expr += k; } out.textContent = expr || '0'; };
    m.append(out, el('div', { class: 'calc-keys' }, ...'789/456*123-0.=+'.split('').concat(['C', '(', ')']).map(k => el('button', { text: k, onclick: () => press(k) }))));
  }

  // ================= BACKD88R: the black market =================
  const BM_TAG_COL = { stolen: 'var(--red)', defective: 'var(--t)', counterfeit: 'var(--s)', traceable: 'var(--t)', restricted: 'var(--red)', rare: 'var(--s)', exclusive: 'var(--t)', bulk: 'var(--p)' };
  function openBlackMarket(tab, vid) {
    if (!S) return; N.upgrade(S); tab = tab || 'vendors';
    const m = modal('BACKD88R', true); m.classList.add('bm');
    const buyers = shopBuyers(); const sel = el('select', null, ...buyers.map(b => el('option', { value: b.id, text: b.name + ' · ' + eb(b.eddies) })));
    if (!buyers.length) sel.append(el('option', { value: '', text: 'Make a character first' }));
    const buyer = () => S.sheets[sel.value];
    const orders = (S.shop.orders || []); const nOrd = isGM() ? orders.filter(o => o.status === 'open').length : orders.filter(o => o.status === 'ready').length;
    const bounties = (S.ncpd.records || []).filter(r => r.bounty > 0 && (r.public || isGM()));
    m.append(el('div', { class: 'bm-tabs' }, ...[['vendors', 'VENDORS'], ['fence', 'FENCE'], ['orders', 'ORDERS (' + nOrd + ')'], ['bounties', 'BOUNTIES (' + bounties.length + ')'], ['radio', 'RADIO']].map(([k, l]) =>
      el('button', { class: k === tab ? 'on' : '', text: l, onclick: () => openBlackMarket(k) })), el('div', { class: 'grow' }),
      isGM() && tab === 'vendors' ? el('button', { class: 'small', text: '↻ Restock all', title: 'New stock for every vendor', onclick: () => { request({ type: 'shop.restock' }); setTimeout(() => openBlackMarket('vendors'), 250); } }) : null),
      el('div', { class: 'row bm-who' }, el('span', { class: 'dim', text: 'RUNNER' }), sel));
    const body = el('div', { class: 'bm-body' }); m.append(body);
    sel.onchange = () => openBlackMarket(tab, vid);
    if (tab === 'vendors') {
      const vs = (S.shop.vendors || []);
      if (vid) { const v = vs.find(x => x.id === vid); if (v) return vendorView(body, v, buyer, sel); }
      body.append(el('div', { class: 'bm-logo', text: 'BACKD88R' }), el('div', { class: 'bm-sub', text: 'NIGHT CITY UNDERGROUND MARKETPLACE · ' + vs.filter(v => v.online).length + ' vendors online' }));
      const grid = el('div', { class: 'bm-grid' }); body.append(grid);
      vs.forEach((v, i) => grid.append(el('div', { class: 'bm-card' + (v.online ? '' : ' off'), style: '--c:var(--p)' },
        el('div', { class: 'bm-node' }, el('span', { class: 'bm-dot' }), 'NODE_' + String(i + 1).padStart(3, '0'), el('span', { class: 'grow' }), v.online ? '[ENCRYPTED]' : '[OFFLINE]'),
        el('div', { class: 'row', style: 'align-items:flex-start;gap:10px' }, el('div', { class: 'bm-ava', text: v.icon }),
          el('div', { class: 'grow' }, el('b', { class: 'bm-name', text: v.name }), el('div', { class: 'bm-kind', text: '◆ ' + v.kind.toUpperCase() }), el('i', { class: 'bm-quote', text: '"' + v.quote + '"' }))),
        el('div', { class: 'bm-stats' }, el('div', null, el('span', { text: 'TRUST' }), el('b', { class: 'bm-trust', text: '█'.repeat(v.trust) + '░'.repeat(5 - v.trust) })),
          el('div', null, el('span', { text: 'DISCOUNT' }), el('b', { style: 'color:var(--p)', text: (v.discount >= 0 ? '−' : '+') + Math.abs(v.discount) + '%' }))),
        el('div', { class: 'bm-risk' }, el('span', { text: 'RISK FACTORS:' }), ...v.tags.map(t => el('span', { class: 'bm-tag', style: '--t:' + (BM_TAG_COL[t] || '#aaa'), text: t.toUpperCase() })),
          v.scam ? el('span', { class: 'bm-tag', style: '--t:' + (v.scam >= 12 ? 'var(--red)' : 'var(--t)'), text: (v.scam >= 12 ? 'HIGH' : 'MED') + ' SCAM ' + v.scam + '%' }) : null, !v.tags.length && !v.scam ? el('span', { class: 'dim', text: 'none' }) : null),
        el('button', { class: 'bm-open', text: '▸ ACCESS INVENTORY ◂', onclick: () => openBlackMarket('vendors', v.id) }),
        isGM() ? el('div', { class: 'row', style: 'gap:4px;margin-top:6px' }, el('button', { class: 'small ghost grow', text: v.online ? 'Take offline' : 'Bring online', onclick: () => editVendor(v, { online: !v.online }) }), el('button', { class: 'small ghost grow', text: '✎ Edit', onclick: () => vendorEditor(v) })) : null)));
      if (isGM()) grid.append(el('button', { class: 'bm-card bm-new', text: '+ NEW VENDOR', onclick: () => vendorEditor(null) }));
    }
    if (tab === 'fence') {
      const b = buyer(); body.append(el('p', { class: 'dim', text: 'The fence pays ' + S.shop.fence + '% of the street price. Defective or counterfeit items fetch half that.' }));
      if (isGM()) body.append(el('div', { class: 'row' }, el('span', { class: 'dim', text: 'Fence pays' }), el('input', { type: 'number', value: S.shop.fence, min: 0, max: 100, style: 'width:70px', onchange: e => { const sh = N.clone(S.shop); sh.fence = Number(e.target.value); request({ type: 'shop.set', shop: sh }); } }), el('span', { class: 'dim', text: '% of the price' })));
      if (!b) return body.append(el('p', { text: 'Pick a character above.' }));
      const rows = [];
      for (const list of ['weapons', 'armor', 'gear', 'cyberware']) (b[list] || []).forEach((x, i) => { const base = String(x.name).replace(/\s*\(SP \d+\)$/, '').toLowerCase(); const it = S.shop.items.find(t => t.name.toLowerCase() === base) || S.shop.items.find(t => base && t.name.toLowerCase().startsWith(base));
        let val = it ? it.cost : (Number(x.cost) || 0); if (/DEFECTIVE|counterfeit/i.test(x.notes || '')) val /= 2; rows.push([list, i, x, Math.round(val * S.shop.fence / 100)]); });
      if (!rows.length) body.append(el('p', { class: 'dim', text: b.name + ' has nothing to sell.' }));
      for (const [list, i, x, pay] of rows) body.append(el('div', { class: 'shoprow' }, el('span', { class: 'tag', text: list === 'cyberware' ? 'CHROME' : list === 'weapons' ? 'WEAPON' : list === 'armor' ? 'ARMOR' : 'GEAR' }), el('div', { class: 'grow' }, el('b', { text: x.name }), x.notes ? el('div', { class: 'dim', style: 'font-size:.75rem', text: x.notes }) : null),
        el('b', { class: 'price', text: pay ? eb(pay) : '?' }), el('button', { class: 'small primary', text: 'Sell', disabled: !pay, title: pay ? '' : 'The fence does not know this item. Ask the DM.', onclick: () => askConfirm('Sell ' + x.name + ' for ' + eb(pay) + '?', 'It is removed from ' + b.name + "'s sheet.", 'Sell', () => { request({ type: 'shop.sell', sheetId: b.id, list, index: i }); setTimeout(() => openBlackMarket('fence'), 300); }) })));
    }
    if (tab === 'orders') {
      const b = buyer(); body.append(el('p', { class: 'dim', text: "Can't find it on the market? Put in a special order. The DM sets the price; you pay when it's ready." }));
      const txt = el('input', { class: 'grow', placeholder: 'What do you want? e.g. Militech prototype smartgun' }), offer = el('input', { type: 'number', placeholder: 'Offer (eb)', style: 'width:120px' });
      body.append(el('div', { class: 'row', style: 'flex-wrap:wrap' }, txt, offer, el('button', { class: 'primary', text: 'Place order', disabled: !b, onclick: () => { request({ type: 'shop.order', order: { sheetId: b.id, text: txt.value, offer: Number(offer.value) || 0 } }); setTimeout(() => openBlackMarket('orders'), 300); } })));
      const list = (S.shop.orders || []).slice().reverse(); if (!list.length) body.append(el('p', { class: 'dim', text: 'No orders yet.' }));
      for (const o of list) { const ch = S.sheets[o.sheetId]; const price = el('input', { type: 'number', value: o.price || o.offer || '', style: 'width:100px', placeholder: 'Price' });
        body.append(el('div', { class: 'shoprow' }, el('span', { class: 'bm-tag', style: '--t:' + ({ open: 'var(--t)', ready: 'var(--p)', done: '#888', declined: 'var(--red)' })[o.status], text: o.status.toUpperCase() }),
          el('div', { class: 'grow' }, el('b', { text: o.text }), el('div', { class: 'dim', style: 'font-size:.75rem', text: (ch ? ch.name : '?') + (o.offer ? ' · offered ' + eb(o.offer) : '') + (o.price ? ' · price ' + eb(o.price) : '') })),
          isGM() && o.status === 'open' ? price : null,
          isGM() && o.status === 'open' ? el('button', { class: 'small primary', text: 'Ready', onclick: () => { request({ type: 'shop.order', order: { id: o.id, status: 'ready', price: Number(price.value) || 0 } }); setTimeout(() => openBlackMarket('orders'), 250); } }) : null,
          isGM() && o.status === 'open' ? el('button', { class: 'small ghost', text: 'Decline', onclick: () => { request({ type: 'shop.order', order: { id: o.id, status: 'declined' } }); setTimeout(() => openBlackMarket('orders'), 250); } }) : null,
          o.status === 'ready' && (isGM() || (ch && ch.ownerId)) ? el('button', { class: 'small primary', text: 'Pay ' + eb(o.price), onclick: () => { request({ type: 'shop.order', order: { id: o.id, status: 'paid' } }); setTimeout(() => openBlackMarket('orders'), 300); } }) : null)); }
    }
    if (tab === 'bounties') {
      body.append(el('p', { class: 'dim', text: 'Open bounties from the NCPD database. Bring them in and the DM pays out.' }));
      if (!bounties.length) body.append(el('p', { class: 'dim', text: 'No bounties posted.' }));
      for (const r of bounties.sort((a, b) => b.bounty - a.bounty)) body.append(el('div', { class: 'shoprow' }, el('span', { class: 'ncpd-st', style: '--c:' + (NCPD_COL[r.status] || '#aaa'), text: r.status.toUpperCase() }),
        el('div', { class: 'grow' }, el('b', { text: r.name }), el('div', { class: 'dim', style: 'font-size:.75rem', text: [r.affil, r.crimes].filter(Boolean).join(' · ') })), el('b', { class: 'price', text: eb(r.bounty) }),
        el('button', { class: 'small ghost', text: 'File', onclick: () => openNcpd(r.id) }),
        isGM() ? el('button', { class: 'small primary', text: 'Pay out', disabled: !buyer(), title: 'Pay the bounty to the runner picked above', onclick: () => askConfirm('Pay the ' + eb(r.bounty) + ' bounty on ' + r.name + ' to ' + buyer().name + '?', 'The record is marked in custody.', 'Pay out', () => { request({ type: 'ncpd.claim', id: r.id, sheetId: buyer().id }); setTimeout(() => openBlackMarket('bounties'), 300); }) }) : null));
    }
    if (tab === 'radio') {
      body.append(el('div', { class: 'bm-radio-head', text: '📻 STREET RADIO · 88.7 PIRATE FM' }));
      if (isGM()) { const t = el('input', { class: 'grow', placeholder: 'New rumor or street news…' }); body.append(el('div', { class: 'row' }, t, el('button', { class: 'primary', text: 'Broadcast', onclick: () => { request({ type: 'shop.radio', text: t.value }); setTimeout(() => openBlackMarket('radio'), 250); } }))); }
      for (const r of (S.shop.radio || []).slice().reverse()) body.append(el('div', { class: 'bm-radio' }, el('span', { class: 'dim', text: new Date(r.ts).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) }), el('span', { class: 'grow', text: r.text }),
        isGM() ? el('button', { class: 'small ghost', text: '✕', onclick: () => { request({ type: 'shop.radio', del: r.id }); setTimeout(() => openBlackMarket('radio'), 250); } }) : null));
    }
  }
  function vendorView(body, v, buyer) {
    body.append(el('div', { class: 'bm-vhead', style: '--c:var(--p)' }, el('button', { class: 'small ghost', text: '← ALL VENDORS', onclick: () => openBlackMarket('vendors') }), el('span', { class: 'bm-ava', text: v.icon }),
      el('div', { class: 'grow' }, el('b', { class: 'bm-name', text: v.name }), el('div', { class: 'bm-kind', text: '◆ ' + v.kind.toUpperCase() + ' · DISCOUNT ' + v.discount + '%' + (v.scam ? ' · SCAM RISK ' + v.scam + '%' : '') })),
      isGM() ? el('button', { class: 'small', text: '↻ Restock', onclick: () => { request({ type: 'shop.restock', vid: v.id }); setTimeout(() => openBlackMarket('vendors', v.id), 250); } }) : null));
    const items = v.stock.map(e => [e, S.shop.items.find(i => i.id === e.itemId)]).filter(x => x[1]);
    if (!items.length) body.append(el('p', { class: 'dim', text: 'Nothing in stock right now.' }));
    for (const [e, it] of items) { const price = Math.max(0, Math.round(it.cost * (1 - v.discount / 100))); const b = buyer();
      body.append(el('div', { class: 'shoprow' }, el('div', { class: 'grow' }, el('b', { text: it.name }), el('div', { class: 'dim', style: 'font-size:.75rem', text: itemDetail(it) })),
        el('span', { class: 'tag' + (e.qty ? '' : ' warn'), text: e.qty ? e.qty + ' left' : 'SOLD OUT' }), price !== it.cost ? el('s', { class: 'dim', text: eb(it.cost) }) : null, el('b', { class: 'price', text: eb(price) }),
        el('button', { class: 'small primary', text: 'Buy', disabled: !e.qty || !b, onclick: () => { request({ type: 'shop.vbuy', vid: v.id, itemId: it.id, sheetId: b.id }); setTimeout(() => openBlackMarket('vendors', v.id), 300); } }))); }
    body.append(el('p', { class: 'dim', style: 'font-size:.72rem;margin-top:8px', text: 'Black-market deals can go wrong: a scam takes your eddies and leaves you nothing, and items can turn up defective, counterfeit, stolen or traceable.' }));
  }
  function editVendor(v, patch) { const sh = N.clone(S.shop); Object.assign(sh.vendors.find(x => x.id === v.id), patch); request({ type: 'shop.set', shop: sh }); setTimeout(() => openBlackMarket('vendors'), 200); }
  function vendorEditor(v0) {
    const v = Object.assign({ id: 'v' + Date.now().toString(36), name: '', kind: '', quote: '', color: '#ff2a6d', icon: '🕶', trust: 3, discount: 20, scam: 0, tags: [], sells: 'gear', size: 10, online: true, stock: [] }, v0 ? N.clone(v0) : {});
    const m = modal(v0 ? 'Edit vendor' : 'New vendor', true); const f = (l, n) => el('label', { class: 'col', style: 'gap:2px;font-size:.75rem;color:var(--d)' }, l, n);
    const inp = (k, o) => el('input', Object.assign({ value: v[k], oninput: e => { v[k] = o && o.type === 'number' ? Number(e.target.value) : e.target.value; } }, o || {}));
    m.append(el('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px' }, f('Name', inp('name')), f('What they are', inp('kind', { placeholder: 'Arms dealer' })), f('Icon', inp('icon', { style: 'width:60px' })), f('Colour', inp('color', { type: 'color' }))),
      f('Catchphrase', inp('quote')),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px' }, f('Trust (1–5)', inp('trust', { type: 'number', min: 1, max: 5, style: 'width:70px' })), f('Discount %', inp('discount', { type: 'number', style: 'width:80px' })), f('Scam chance %', inp('scam', { type: 'number', min: 0, max: 100, style: 'width:80px' })), f('Items in stock', inp('size', { type: 'number', min: 1, max: 30, style: 'width:70px' }))),
      f('Sells (words to match item names or categories, separated by |)', inp('sells', { placeholder: 'weapon|ammo|cyberware' })),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:8px;margin:8px 0' }, ...Object.keys(BM_TAG_COL).map(t => el('label', { class: 'row', style: 'gap:3px' }, el('input', { type: 'checkbox', checked: v.tags.includes(t), onchange: e => { v.tags = e.target.checked ? v.tags.concat(t) : v.tags.filter(x => x !== t); } }), t))),
      el('div', { class: 'row' }, v0 ? el('button', { class: 'small danger', text: 'Delete vendor', onclick: () => { const sh = N.clone(S.shop); sh.vendors = sh.vendors.filter(x => x.id !== v.id); request({ type: 'shop.set', shop: sh }); setTimeout(() => openBlackMarket('vendors'), 200); } }) : null, el('div', { class: 'grow' }),
        el('button', { class: 'ghost', text: 'Cancel', onclick: () => openBlackMarket('vendors') }),
        el('button', { class: 'primary', text: '✓ Save vendor', onclick: () => { if (!v.name.trim()) return toast('Give the vendor a name', true); const sh = N.clone(S.shop); const i = sh.vendors.findIndex(x => x.id === v.id); if (i >= 0) sh.vendors[i] = v; else sh.vendors.push(v);
          request({ type: 'shop.set', shop: sh }); if (!v0) setTimeout(() => request({ type: 'shop.restock', vid: v.id }), 150); setTimeout(() => openBlackMarket('vendors'), 400); } })));
  }

  // ================= COMBAT BAR (who is up, across the top of the map) =================
  function renderCombatBar() {
    const stage = $('#stage'); if (!stage) return;
    let bar = $('#combatbar'); const init = S && S.init;
    if (!S || !init || !init.list || !init.list.length) { if (bar) bar.remove(); return; }
    if (!bar) { bar = el('div', { id: 'combatbar' }); stage.append(bar); }
    const m = S.maps && S.maps[S.activeMapId];
    const cur = init.list[init.turn]; const curSheet = cur && cur.sheetId && S.sheets[cur.sheetId];
    const myTurn = isGM() || !!(curSheet && curSheet.ownerId);
    const key = JSON.stringify([init.list.map(e => [e.id, e.name, e.value]), init.turn, init.round, myTurn, isGM(), m && Object.keys(m.tokens).length]);
    if (bar.dataset.key === key) return; bar.dataset.key = key; bar.textContent = '';
    const look = e => { const t = m && e.sheetId ? Object.values(m.tokens).find(x => x.sheetId === e.sheetId) : null; const sh = e.sheetId && S.sheets[e.sheetId];
      return { img: (t && t.img) || (sh && sh.portrait) || '', color: (t && t.color) || '#888', mine: sh && sh.ownerId === me.id, npc: sh ? !sh.ownerId : !e.sheetId }; };
    bar.append(el('div', { class: 'cb-side' }, el('div', { class: 'cb-round', text: 'ROUND' }, el('b', { text: String(init.round) })),
      isGM() ? el('button', { class: 'cb-btn', title: 'Back one turn', text: '‹', onclick: () => request({ type: 'init.pass', back: true }) }) : null));
    const cards = el('div', { class: 'cb-cards' });
    // show the order starting from whoever is up
    const order = init.list.map((e, i) => [e, i]); const rot = order.slice(init.turn).concat(order.slice(0, init.turn));
    rot.forEach(([e, i], k) => { const L = look(e);
      cards.append(el('div', { class: 'cb-card' + (k === 0 ? ' now' : '') + (L.mine ? ' mine' : '') + (L.npc ? ' npc' : ''), style: '--tc:' + L.color, title: e.name + ' · initiative ' + e.value + (k === 0 ? ' · their turn' : ''),
        onclick: () => { const t = m && e.sheetId ? Object.values(m.tokens).find(x => x.sheetId === e.sheetId) : null; if (t && typeof centerOn === 'function') centerOn(t); } },
        L.img ? el('div', { class: 'cb-img', style: 'background-image:url(' + L.img + ')' }) : el('div', { class: 'cb-img cb-init', text: e.name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase() }),
        el('span', { class: 'cb-val', text: String(e.value) }), el('span', { class: 'cb-name', text: e.name }), k === 0 ? el('span', { class: 'cb-up', text: 'UP NOW' }) : null)); });
    bar.append(cards);
    const canAtk = curSheet && canEditSheet(curSheet) && m && Object.values(m.tokens).some(t => t.sheetId === curSheet.id);
    bar.append(el('div', { class: 'cb-side' }, canAtk ? el('button', { class: 'cb-atk', title: 'Attack with ' + curSheet.name + ': pick a target and everything is rolled for you', text: '⚔ ATTACK', onclick: () => openAttack(undefined, curSheet.id) }) : null, myTurn ? el('button', { class: 'cb-end', title: 'End this turn and pass to the next in line', text: isGM() && !(curSheet && curSheet.ownerId) ? 'NEXT ▶' : 'END TURN ▶', onclick: () => request({ type: 'init.pass' }) })
      : el('div', { class: 'cb-wait', text: (cur ? cur.name : '') + "'s turn" })));
    if (cur && curSheet && curSheet.ownerId === me.id && bar.dataset.turnFor !== cur.id + '|' + init.round) { bar.dataset.turnFor = cur.id + '|' + init.round; toast("⚔ It's your turn, " + cur.name + '!'); if (navigator.vibrate) navigator.vibrate([30, 40, 30]); }
  }
  setInterval(() => { try { renderCombatBar(); } catch (e) { } }, 400);

  // ================= CONNECTION: relay (TURN) server =================
  function openRelaySettings() {
    const m = modal('Connection settings', true);
    const cur = LS.get('nct-relay', '');
    const ta = el('textarea', { style: 'width:100%;min-height:90px', placeholder: 'https://YOURAPP.metered.live/api/v1/turn/credentials?apiKey=…\n\nor the ICE servers array:  [{"urls":"turn:…","username":"…","credential":"…"}, …]', value: cur });
    const out = el('div', { class: 'notice', style: 'display:none' });
    const say = (t, bad) => { out.style.display = ''; out.style.borderColor = bad ? 'var(--red)' : 'var(--green, var(--p))'; out.textContent = t; };
    const test = async () => {
      const v = ta.value.trim(); const old = LS.get('nct-relay', ''); LS.set('nct-relay', v); iceCache = null;
      say('Testing… (up to 10 seconds)');
      try {
        const list = await iceServers(); const turn = list.filter(x => /^turns?:/.test([].concat(x.urls)[0] || ''));
        if (!turn.length) { say(v ? "Couldn't read any relay servers from that. Check you copied the whole link or list." : 'No relay set. Paste one above first.', true); LS.set('nct-relay', old); iceCache = null; return; }
        const pc = new RTCPeerConnection({ iceServers: turn, iceTransportPolicy: 'relay' }); pc.createDataChannel('t');
        const ok = await new Promise(res => { const tm = setTimeout(() => res(false), 10000); pc.onicecandidate = e => { if (e.candidate && / relay /.test(e.candidate.candidate)) { clearTimeout(tm); res(true); } }; pc.createOffer().then(o => pc.setLocalDescription(o)); });
        pc.close(); LS.set('nct-relay', old); iceCache = null;
        say(ok ? '✓ The relay server works. Press Save.' : "✗ The relay server didn't answer. The key may be wrong, or the free monthly allowance is used up.", !ok);
      } catch (e) { LS.set('nct-relay', old); iceCache = null; say('✗ ' + e.message, true); }
    };
    m.append(el('p', { text: 'If a player sits on "Connecting…" or keeps dropping, their network (a strict router, school or work Wi-Fi, or phone data) is blocking direct connections. A relay server passes the game traffic through instead.' }),
      el('div', { class: 'section-h', text: 'Set up a free relay (once, about 2 minutes)' }),
      el('ol', { style: 'line-height:1.7;padding-left:20px' },
        el('li', null, 'Make a free account at ', el('b', { class: 'mono', text: 'metered.ca/stun-turn' }), ' (Open Relay: 20 GB a month free, far more than a tabletop game uses).'),
        el('li', null, 'In their dashboard, open the TURN server page and create a credential.'),
        el('li', null, 'Copy either the credentials API link (it ends in ', el('span', { class: 'mono', text: '?apiKey=…' }), ') or the ICE servers array, and paste it below.'),
        el('li', null, 'Press Test, then Save. Your invite links and messages then carry it, so players pick it up when they join.')),
      ta, el('div', { class: 'row', style: 'margin-top:8px' }, el('button', { class: 'ghost', text: 'Remove relay', onclick: () => { LS.del('nct-relay'); iceCache = null; ta.value = ''; say('Relay removed.'); } }), el('div', { class: 'grow' }),
        el('button', { text: 'Test', onclick: test }),
        el('button', { class: 'primary', text: '✓ Save', onclick: () => { const v = ta.value.trim(); if (v) LS.set('nct-relay', v); else LS.del('nct-relay'); iceCache = null;
          say(v ? 'Saved. ' + (role === 'host' ? 'Players who join from your new invite get it automatically. Restarting the connection…' : 'Rejoin the game to use it.') : 'No relay saved.');
          if (role === 'host' && net.peer) { try { net.peer.destroy(); } catch (e) { } startHostPeer(); } } })),
      out,
      el('p', { class: 'dim', style: 'font-size:.75rem;margin-top:10px', text: 'Players: if your DM sent a link or message with a relay in it, it is picked up automatically. You can also paste one here. Status right now: ' + (cur ? 'relay set' : 'no relay (direct connections only)') + '.' }));
  }

  // what to do with a token made from the left bar
  function tokenMakerDone(url) {
    const mp = activeMap(); const sel = mp && selected && mp.tokens[selected];
    const mine = mp ? Object.values(mp.tokens).filter(t => isGM() || t.ownerId) : [];
    const m = modal('Use this token');
    m.append(el('div', { style: 'text-align:center' }, el('img', { src: url, style: 'width:120px;height:120px' })));
    const btn = (t, f, cls) => el('button', { class: cls || '', style: 'width:100%;margin:3px 0', text: t, onclick: () => { closeModal(); f(); } });
    if (sel && (isGM() || sel.ownerId)) m.append(btn('Put it on the selected token (' + (sel.name || 'token') + ')', () => request({ type: 'token.update', mapId: mp.id, id: sel.id, patch: { img: url } }), 'primary'));
    if (mine.length) m.append(el('div', { class: 'section-h', text: 'Or put it on a token on this map' }), ...mine.slice(0, 12).map(t => btn(t.name || 'Token', () => request({ type: 'token.update', mapId: mp.id, id: t.id, patch: { img: url } }))));
    const pcs = Object.values(S.sheets).filter(x => isGM() || x.ownerId);
    if (pcs.length) m.append(el('div', { class: 'section-h', text: 'Use as a character picture' }), el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...pcs.slice(0, 12).map(x => el('button', { class: 'small', text: x.name, onclick: () => { closeModal(); const c = N.clone(x); c.portrait = url; request({ type: 'sheet.upsert', sheet: c }); toast(x.name + "'s picture changed"); } }))));
    m.append(el('div', { class: 'section-h', text: 'Keep it' }), btn('📦 Save to my library', () => saveTokenToLibrary({ name: 'Token', img: url, size: 1, faces: [] })),
      isGM() && mp ? btn('Place it on the map as a new token', () => placeToken({ name: 'Token', color: '#ff2a6d', img: url })) : null);
  }
  function setTool(t) { const b = $('#tools [data-tool="' + t + '"]'); if (b) b.click(); }
  // the token that can't be its own target: the attacker waiting to attack, else your active character's token
  function selfTokenId() { const m = activeMap(); if (pendingAttack && m) { const t = Object.values(m.tokens).find(x => x.sheetId === pendingAttack.sheetId); if (t) return t.id; } const t = myTokenOnMap(); return t ? t.id : null; }

  const CRAFT_SKILL = { drugs: ['Pharmaceuticals', 'INT'], demolitions: ['Demolitions', 'TECH'], weaponsmith: ['Weaponsmith', 'TECH'], cybertech: ['Cybertech', 'TECH'], electronics: ['Electronics', 'TECH'], 'jury rig': ['Basic Tech', 'TECH'] };
  const DRUG_POS = [['Increase REF', 15, true, '+Strength to REF'], ['Increase INT', 15, true, '+Strength to INT'], ['Increase COOL', 15, true, '+Strength to COOL'], ['Enhanced Perception', 10, true, '+Strength to Awareness checks'], ['Healing Boost', 15, true, '+1 healing/day per Strength'], ['Antidote', 15, true, '+Strength to Save vs poisons'], ['Increased Endurance', 10, true, '+Strength to Endurance checks'], ['Pain Negation', 10, true, '+Strength to Stun Saves'], ['Euphoric', 10, false, 'Makes you feel good'], ['Hallucinogenic', 10, false, 'Makes you see things'], ['Reduce Stun', 10, true, '+Strength to Stun Saves'], ['Soporific', 5, true, '-Strength to Save vs Sleep'], ['Aphrodisiac', 10, true, '-Strength to resist Seduction'], ['Contraceptive', 5, false, 'Male or female contraceptive'], ['Antibiotic', 10, true, '+Strength to Saves vs disease'], ['Depressant', 5, true, '-Strength to Awareness']];
  const DRUG_SIDE = [['Physiological Addiction', 10, 'Must roll < BODY each hour or 2D6 damage'], ['Psychological Addiction', 8, 'Must roll < COOL each hour or extreme anxiety'], ['Hallucinations', 5, 'Unable to function normally, bad trips'], ['Tremors', 2, '-2 to REF from hand/face tremors'], ['Paranoia', 3, 'Thinks "they" are after him, defensive actions only'], ['Delusions', 5, 'Believes untrue things are real'], ['Death Risk', 15, 'Death Save with -(Strength-1) modifier each use'], ['Reduced REF', 5, '-1 REF per dose (cumulative)'], ['Reduced INT', 5, '-1 INT per dose (cumulative)'], ['Sterility', 8, '3 in 10 chance of permanent sterility'], ['Carcinogenic', 10, 'Cancer (3 in 10). 1 point permanent damage unless cured'], ['Psychotic Rage', 10, 'Fly into psychotic rage, attack anyone within range'], ['Aggressive Behavior', 12, 'Irritable/aggressive. 5 in 10 chance to fight nearest person'], ['Irrational Fear', 12, 'Inordinately fearful, cower in near catatonia until worn off'], ['Nerve Degeneration', 15, 'Severe nerve damage. -2 REF lost permanently']];

  // ================= SHEET PAGES copied from cyberpunk2020character.com (with the creator's permission) =================
  const CAT_MAP = { Fashionware: 'Fashionware', Neuralware: 'Neuralware', Implants: 'Implants', Bioware: 'Bioware', Cyberweapons: 'Weapons', Cyberoptics: 'Cyberoptics', Cyberaudio: 'Cyberaudio', Cyberarm: 'Cyberlimbs', Cyberleg: 'Cyberlimbs', 'Hands & Feet': 'Cyberlimbs', 'Built-ins': 'Cyberlimbs', 'Limb Weapons': 'Weapons', 'Linear Frames': 'Other', 'Body Plating': 'Body armor & plating' };
  const LOC_MAP = { BODY: 'Internal', HEAD: 'Head', EYES: 'Eyes', TORSO: 'Torso', 'RIGHT ARM': 'Right arm', 'LEFT ARM': 'Left arm', ARMS: 'Both arms', LEGS: 'Both legs', 'RIGHT LEG': 'Right leg', 'LEFT LEG': 'Left leg', HANDS: 'Right hand', FEET: 'Both legs' };
  const CYBER_ARMOR = { 'subdermal armor': [['torso'], 18], 'skin weave': [['head', 'torso', 'rArm', 'lArm', 'rLeg', 'lLeg'], 12], cowl: [['head'], 25], faceplate: [['head'], 25], 'torso plate': [['torso'], 25] };
  const ebs = n => '€' + (Number(n) || 0).toLocaleString();
  const sheetSaved = () => { saveSheetSoon(); renderSheetModal(false); };
  const pane = (title, color, ...kids) => el('div', { class: 'pan ' + (color || 'green') }, title ? el('div', { class: 'pan-h' }, ...[].concat(title)) : null, ...kids);
  const cols2 = (...k) => el('div', { class: 'cols2' }, ...k);
  // search + category chips + list (the site's "database" panels)
  const dbState = {};
  function dbList(key, items, catOf, rowFn, extraTop) {
    const st = dbState[key] = dbState[key] || { q: '', cat: 'ALL', n: 60 };
    const q = el('input', { class: 'grow pan-search', placeholder: 'Search…', value: st.q });
    const chips = el('div', { class: 'dbchips' }), list = el('div', { class: 'dblist' });
    const cats = ['ALL'].concat([...new Set(items.map(catOf))]);
    const draw = () => { chips.textContent = ''; cats.forEach(c => chips.append(el('button', { class: 'small' + (c === st.cat ? ' on' : ''), text: c === 'ALL' ? 'ALL' : c.toUpperCase(), onclick: () => { st.cat = c; st.n = 60; draw(); } })));
      const f = st.q.trim().toLowerCase(); const rows = items.filter(it => (st.cat === 'ALL' || catOf(it) === st.cat) && (!f || JSON.stringify(it).toLowerCase().includes(f)));
      list.textContent = ''; rows.slice(0, st.n).forEach(it => list.append(rowFn(it))); if (!rows.length) list.append(el('div', { class: 'dim', style: 'padding:10px;text-align:center', text: 'Nothing matches.' }));
      if (rows.length > st.n) list.append(el('button', { class: 'small', style: 'width:100%', text: 'Show more (' + (rows.length - st.n) + ')', onclick: () => { st.n += 100; draw(); } })); };
    q.oninput = () => { st.q = q.value; st.n = 60; draw(); }; draw();
    return [extraTop || null, el('div', { class: 'row' }, q), chips, list];
  }
  const addB = (canEd, fn, label) => canEd ? el('button', { class: 'small addbtn', text: label || '+ ADD', onclick: fn }) : null;

  // ---------------- CYBERWARE ----------------
  let cyLocFilter = null, cyCustomOpen = false;
  const locKey = loc => { const l = String(loc || '').toLowerCase(); return /head|brain|ear|eye/.test(l) ? 'head' : /arm|hand/.test(l) ? 'arms' : /leg|foot|feet/.test(l) ? 'legs' : 'torso'; };
  function subModal(title) { // a small window on top of the sheet (the sheet stays open)
    const ov = el('div', { class: 'overlay subov', onclick: e => { if (e.target === ov) close(); } }); const close = () => ov.remove();
    const m = el('div', { class: 'modal frame' }, el('button', { class: 'small ghost x', text: '✕', title: 'Close', onclick: close }), el('h2', { text: title }));
    ov.append(m); document.body.append(ov); return { m, close };
  }
  function syncCyberArmor(s) { // armored chrome adds its SP only while installed
    s.armor = (s.armor || []).filter(a => !a.fromCyber && !(a.cyber && Object.keys(CYBER_ARMOR).some(n => String(a.name).toLowerCase().includes(n))));
    const LOCK = { head: ['head'], eyes: ['head'], ears: ['head'], body: ['torso'], torso: ['torso'], internal: ['torso'], arms: ['rArm', 'lArm'], 'both arms': ['rArm', 'lArm'], hands: ['rArm', 'lArm'], 'right arm': ['rArm'], 'left arm': ['lArm'], 'right hand': ['rArm'], 'left hand': ['lArm'], legs: ['rLeg', 'lLeg'], 'both legs': ['rLeg', 'lLeg'], feet: ['rLeg', 'lLeg'], 'right leg': ['rLeg'], 'left leg': ['lLeg'] };
    for (const c of s.cyberware) { if (c.state && c.state !== 'installed') continue; for (const e of c.effects || []) if (e.k === 'armor' && e.v > 0) s.armor.push({ name: c.name, sp: e.v, covers: (LOCK[String(c.loc || '').toLowerCase()] || ['torso']).slice(), on: true, dmg: {}, cyber: true, fromCyber: true, notes: 'Cyberware armor' }); }
    for (const c of s.cyberware) { if (c.state && c.state !== 'installed') continue; const k = Object.keys(CYBER_ARMOR).find(n => String(c.name).toLowerCase().includes(n)); if (k) s.armor.push({ name: c.name, sp: CYBER_ARMOR[k][1], covers: CYBER_ARMOR[k][0].slice(), on: true, dmg: {}, cyber: true, fromCyber: true, notes: 'Cyberware' }); }
  }
  function cyberTab(s, canEd) {
    s.chips = s.chips || [];
    const hi = N.humanityInfo(s); const pct = hi.max ? Math.max(0, Math.min(100, hi.now / hi.max * 100)) : 0;
    const humanity = pane([el('b', { text: '◆ HUMANITY' }), el('div', { class: 'grow' }), el('b', { class: 'hum-now', text: (Math.round(hi.now * 10) / 10).toFixed(1) })], 'green',
      el('div', { class: 'dim', style: 'font-size:.72rem', text: 'Base EMP × 10 = ' + hi.max + ' | Current: ' + (Math.round(hi.now * 10) / 10).toFixed(1) + ' | Lost: ' + (Math.round(hi.lost * 10) / 10).toFixed(1) }),
      el('div', { class: 'hum-bar' }, el('div', { class: 'hum-mark', style: 'left:' + pct + '%' }),
        canEd ? el('input', { type: 'range', class: 'hum-range', min: 0, max: hi.max, step: 0.5, value: Math.max(0, Math.min(hi.max, hi.now)), title: 'Set automatically from installed cyberware. Drag to change it.',
          oninput: e => { const v = Number(e.target.value); const bar = e.target.parentElement; bar.querySelector('.hum-mark').style.left = (hi.max ? v / hi.max * 100 : 0) + '%'; const big = bar.closest('.pan').querySelector('.hum-now'); if (big) big.textContent = v.toFixed(1); },
          onchange: e => { s.humanityOther = Math.round((hi.max - hi.cyber - Number(e.target.value)) * 10) / 10; sheetSaved(); } }) : null),
      canEd && hi.other ? el('div', { class: 'row', style: 'margin-top:4px' }, el('span', { class: 'dim grow', style: 'font-size:.7rem', text: 'Changed by hand: ' + (hi.other > 0 ? '−' : '+') + Math.abs(hi.other) + ' compared with your cyberware' }), el('button', { class: 'small', text: 'AUTO', title: 'Go back to the value worked out from cyberware', onclick: () => { s.humanityOther = 0; sheetSaved(); } })) : null,
      hi.now <= 20 ? el('div', { class: 'psychowarn' + (hi.now <= 0 ? ' psycho' : '') }, el('b', { text: hi.now <= 0 ? '☠ CYBERPSYCHO' : hi.now <= 10 ? '⚠ ON THE EDGE' : '⚠ UNSTABLE' }),
        el('div', { text: hi.now <= 0 ? 'Humanity has hit 0: this character has lost it. The DM decides what they do now.' : 'Humanity ' + hi.now.toFixed(1) + ': cold, distant, losing touch (EMP ' + Math.max(0, Math.ceil(hi.now / 10)) + '). At 0 they go cyberpsycho.' })) : null,
      canEd ? el('div', { class: 'row', style: 'margin-top:6px' }, el('span', { class: 'dim grow', style: 'font-size:.7rem', text: 'Therapy: 1,000 eb a week, gets back 1d6 Humanity per week.' }),
        el('button', { class: 'small', text: '🧠 THERAPY', onclick: () => subAsk('Therapy for ' + s.name, [{ label: 'Weeks (1,000 eb each, +1d6 Humanity per week)', type: 'number', value: 1 }], v => { const n = Math.max(1, Math.min(52, parseInt(v, 10) || 0)); if (n) request({ type: 'therapy', sheetId: s.id, sessions: n }); }) })) : null,
      el('div', { class: 'hum-lab' }, el('span', { style: 'color:var(--red)', text: '0 - CYBERPSYCHO' }), el('span', { style: 'color:var(--t)', text: '10-20 UNSTABLE' }), el('span', { style: 'color:var(--p)', text: hi.max + ' - STABLE' })),
      hi.unrolled.length && canEd ? el('div', { class: 'row', style: 'margin-top:6px' }, el('span', { class: 'dim grow', text: 'Not rolled yet: ' + hi.unrolled.join(', ') }), el('button', { class: 'small pink', text: '🎲 Roll HL', onclick: () => { s.cyberware.forEach(c => { const h = String(c.hl || ''); if ((!c.state || c.state === 'installed') && /d/i.test(h)) { try { const r = N.roll(h); request({ type: 'chat', text: '🎲 ' + s.name + ' rolled ' + h + ' Humanity Loss for ' + c.name + ': ' + r.total }); c.hl = String(r.total); } catch (e) { } } }); sheetSaved(); } })) : null);
    const inst = s.cyberware.filter(c => !c.state || c.state === 'installed'), person = s.cyberware.filter(c => c.state === 'person'), stored = (s.storage || []).filter(x => x.kind === 'cyber');
    const totHL = inst.reduce((a, c) => a + (Number(c.hl) || 0), 0);
    const fl = c => !cyLocFilter || locKey(c.loc) === cyLocFilter;
    const part = (k, el2) => { el2.setAttribute('class', 'bm-part' + (cyLocFilter === k ? ' on' : '') + (inst.some(c => locKey(c.loc) === k) ? ' has' : '')); el2.addEventListener('click', () => { cyLocFilter = cyLocFilter === k ? null : k; renderSheetModal(false); }); return el2; };
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 120 230'); svg.setAttribute('class', 'bodymap');
    const sh = (tag, attrs) => { const e = document.createElementNS('http://www.w3.org/2000/svg', tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
    svg.append(part('head', sh('ellipse', { cx: 60, cy: 22, rx: 15, ry: 18 })), part('torso', sh('rect', { x: 40, y: 44, width: 40, height: 66, rx: 4 })),
      part('arms', sh('path', { d: 'M38 48 L22 70 L16 110 L24 112 L30 74 L40 62 Z M82 48 L98 70 L104 110 L96 112 L90 74 L80 62 Z' })),
      part('legs', sh('path', { d: 'M42 112 L40 200 L52 200 L58 112 Z M62 112 L68 200 L80 200 L78 112 Z' })));
    const bodyMap = pane('◆ BODY MAP', 'green', el('div', { class: 'bm-wrap' }, svg, el('div', { class: 'bm-info' },
      el('div', { class: 'dim', text: 'Click a body part to filter cyberware by location' + (cyLocFilter ? ' · showing ' + cyLocFilter.toUpperCase() + ' (click again for all)' : '') }),
      el('div', null, 'INSTALLED: ', el('b', { text: String(inst.length) })), el('div', null, 'ON PERSON: ', el('b', { style: 'color:var(--t)', text: String(person.length) })),
      el('div', null, 'IN STORAGE: ', el('b', { style: 'color:var(--s)', text: String(stored.length) })), el('div', null, 'TOTAL HL: ', el('b', { text: totHL.toFixed(1) })))));
    const install = c => { const { m, close } = subModal('INSTALL CYBERWARE'); const dice = /d/i.test(String(c.hl || '')); let hl = dice ? 0 : Number(c.hl) || 0;
      const after = el('b'), num = el('input', { type: 'number', step: 0.5, min: 0, value: hl, style: 'width:80px' }), go = el('button', { class: 'primary' });
      const upd = () => { after.textContent = (hi.now - hl).toFixed(1); go.textContent = 'INSTALL (' + hl + ' HL)'; num.value = hl; [...chips.children].forEach(b => b.classList.toggle('on', Number(b.dataset.v) === hl)); };
      const chips = el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...[0, 0.5, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12].map(v => el('button', { class: 'small', 'data-v': v, text: String(v), onclick: () => { hl = v; upd(); } })));
      num.oninput = () => { hl = Math.max(0, Number(num.value) || 0); upd(); };
      m.append(...[el('b', { text: c.name }), el('div', { class: 'dbmeta', text: (c.loc || '') + (c.surg ? ' | Surgery: ' + c.surg : '') }),
        el('div', { class: 'pan-h', style: 'margin-top:10px' }, 'HUMANITY LOSS'),
        el('div', { class: 'dim', style: 'font-size:.75rem', text: 'Default HL: ' + (c.hl || 0) + (dice ? ' (dice: roll it or pick the number you rolled)' : '') }),
        dice ? el('button', { class: 'small pink', style: 'margin:6px 0', text: '🎲 Roll ' + c.hl, onclick: () => { try { const r = N.roll(c.hl); hl = r.total; request({ type: 'chat', text: '🎲 ' + s.name + ' rolled ' + c.hl + ' Humanity Loss for ' + c.name + ': ' + r.total }); upd(); } catch (e) { } } }) : null,
        el('label', { text: 'HL to deduct' }), chips, num,
        el('div', { class: 'row', style: 'margin-top:8px;gap:16px' }, el('span', null, 'Current Humanity: ', el('b', { text: hi.now.toFixed(1) })), el('span', null, 'After Install: ', after)),
        el('div', { class: 'row', style: 'margin-top:10px' }, el('button', { text: 'CANCEL', onclick: () => close() }), el('div', { class: 'grow' }), go)].filter(Boolean));
      go.onclick = () => { c.hl = String(hl); c.state = 'installed'; syncCyberArmor(s); close(); toast(c.name + ' installed (' + hl + ' HL)'); sheetSaved(); }; upd(); };
    const storeCy = c => { s.cyberware.splice(s.cyberware.indexOf(c), 1); (s.storage = s.storage || []).push({ kind: 'cyber', where: storeTo(s), data: Object.assign({}, c, { state: 'stored' }) }); syncCyberArmor(s); sheetSaved(); };
    const onPerson = pane('◆ ON PERSON (' + person.length + ')', 'amber', person.filter(fl).length ? el('div', { class: 'dblist' }, ...person.filter(fl).map(c => el('div', { class: 'invrow' },
      el('div', { class: 'grow' }, el('b', { text: c.name }), el('div', { class: 'dbmeta', text: (c.cat || '') + ' | HL: ' + (c.hl || 0) + ' | ' + (c.loc || '') + ' | ' + ebs(c.cost) })),
      canEd ? el('button', { class: 'small primary', text: 'INSTALL', onclick: () => install(c) }) : null, canEd ? el('button', { class: 'small storebtn', text: 'STORE', onclick: () => storeCy(c) }) : null,
      canEd ? el('button', { class: 'small xbtn', text: 'X', onclick: () => { s.cyberware.splice(s.cyberware.indexOf(c), 1); sheetSaved(); } }) : null))) : el('div', { class: 'pan-empty', text: 'No cyberware on person' }));
    // database
    const addCy = it => { s.cyberware.push({ name: it.name, cat: CAT_MAP[it.cat] || 'Other', loc: LOC_MAP[it.loc] || 'Internal', hl: String(it.hl), cost: it.cost, on: true, state: 'person',
      bonus: /^MBL$/.test(it.code) ? { stat: 'BODY', v: 2 } : /^AMBL(\d)$/.test(it.code) ? { stat: 'BODY', v: Number(it.code.slice(4)) } : null, notes: it.desc + ' · Surgery ' + it.surg + ' · ' + it.code }); toast(it.name + ' added to On Person'); sheetSaved(); };
    let custom = null;
    if (cyCustomOpen && canEd) { const f = {}; const fld = (lab, e) => el('label', { class: 'cfld' }, el('span', { text: lab }), e); const effs = [];
      f.name = el('input', { placeholder: 'Name' }); f.cost = el('input', { type: 'number', placeholder: '0' }); f.cat = el('select', null, el('option', { value: '', text: '-- Select --' }), ...Object.keys(CAT_MAP).map(k => el('option', { value: k, text: k.toUpperCase() })));
      f.code = el('input', { placeholder: 'e.g. CYB' }); f.hl = el('input', { placeholder: '2 or 1d6' }); f.surg = el('select', null, ...[['N', 'N (None)'], ['M', 'M (Minor)'], ['MA', 'MA (Major)'], ['CR', 'CR (Critical)']].map(([v, t]) => el('option', { value: v, text: t })));
      f.loc = el('select', null, ...['Head', 'Eyes', 'Ears', 'Body', 'Torso', 'Arms', 'Hands', 'Legs', 'Feet'].map(k => el('option', { text: k }))); f.desc = el('textarea', { rows: 2, placeholder: 'Effect description...' }); f.notes = el('textarea', { rows: 2, placeholder: 'Additional notes...' });
      const effBox = el('div', { class: 'col', style: 'gap:4px' });
      const addEff = () => { const e = { k: el('select', null, ...[['boost', 'Boosts'], ['reduce', 'Reduces'], ['armor', 'Armors'], ['set', 'Sets']].map(([v, t]) => el('option', { value: v, text: t }))), stat: el('select', null, ...['BODY', 'REF', 'MA', 'COOL', 'INT', 'TECH', 'EMP', 'ATTR', 'LUCK', 'Initiative', 'Death Save', 'Skill...'].map(k => el('option', { text: k }))), v: el('input', { type: 'number', value: 1, style: 'width:60px' }) };
        const row = el('div', { class: 'row', style: 'gap:4px' }, e.k, e.stat, e.v, el('button', { class: 'small xbtn', text: '×', onclick: () => { effs.splice(effs.indexOf(e), 1); row.remove(); } })); effs.push(e); effBox.append(row); };
      custom = el('div', { class: 'cyform' }, el('div', { class: 'pan-h' }, 'CREATE CUSTOM CYBERWARE'),
        el('div', { class: 'cfgrid' }, fld('NAME *', f.name), fld('COST (eb) *', f.cost), fld('CATEGORY *', f.cat), fld('CODE', f.code), fld('HL *', f.hl), fld('SURGERY', f.surg), fld('LOCATION', f.loc)),
        fld('DESCRIPTION', f.desc), el('div', { class: 'row' }, el('span', { class: 'dim grow', text: 'STAT EFFECTS' }), el('button', { class: 'small', text: '+ ADD EFFECT', onclick: addEff })), effBox, fld('NOTES', f.notes),
        el('div', { class: 'row', style: 'margin-top:6px' }, el('button', { class: 'small', text: 'CANCEL', onclick: () => { cyCustomOpen = false; renderSheetModal(false); } }), el('div', { class: 'grow' }),
          el('button', { class: 'small primary', text: 'CREATE ITEM', onclick: () => { if (!f.name.value.trim() || !f.cat.value || f.hl.value === '') return toast('Fill in name, category and HL', true);
            const effects = effs.map(e => ({ k: e.k.value, stat: e.stat.value, v: Number(e.v.value) || 0 }));
            s.cyberware.push({ name: f.name.value.trim(), cat: CAT_MAP[f.cat.value] || 'Other', loc: f.loc.value, hl: f.hl.value, cost: Number(f.cost.value) || 0, on: true, state: 'person', bonus: null, code: f.code.value, surg: f.surg.value, desc: f.desc.value, effects,
              notes: [f.desc.value, effects.map(e => e.k + ' ' + e.stat + ' ' + e.v).join(', '), f.notes.value, 'Custom'].filter(Boolean).join(' · ') });
            cyCustomOpen = false; toast('Created ' + f.name.value + ' (On Person)'); sheetSaved(); } }))); }
    const cyDB = pane([el('b', { text: '◆ CYBERWARE DATABASE' }), el('div', { class: 'grow' }), canEd ? el('button', { class: 'small custbtn', text: '+ CUSTOM', onclick: () => { cyCustomOpen = !cyCustomOpen; renderSheetModal(false); } }) : null], 'green',
      ...dbList('cy', CAT.cyber, it => it.cat, it => el('div', { class: 'dbrow' }, el('div', { class: 'grow' }, el('b', { text: it.name }), el('span', { class: 'dim', text: ' (' + it.code + ')' }), el('div', { class: 'dbdesc', text: it.desc }),
        el('div', { class: 'dbmeta', text: 'Cost: ' + ebs(it.cost) + ' | HL: ' + Number(it.hl).toFixed(1) + ' | Surgery: ' + it.surg + ' | ' + it.loc + (it.ev ? ' | EV: ' + it.ev : '') })), addB(canEd, () => addCy(it))), custom));
    const installed = pane('◆ INSTALLED CYBERWARE (' + inst.length + ')', 'green', inst.filter(fl).length ? el('div', { class: 'dblist' }, ...inst.filter(fl).map(c => { const dice = /d/i.test(String(c.hl || ''));
      return el('div', { class: 'invrow' }, el('div', { class: 'grow' }, el('b', { text: c.name }), el('div', { class: 'dbmeta', text: (c.cat || '') + ' | ' + (c.loc || '') + ' | HL: ' + (c.hl || 0) + (dice ? ' (roll it)' : '') + ' | ' + ebs(c.cost) + (c.bonus ? ' | ' + (c.bonus.v > 0 ? '+' : '') + c.bonus.v + ' ' + c.bonus.stat : '') }), c.notes ? el('div', { class: 'dbdesc', text: c.notes }) : null),
        c.bonus && canEd ? el('button', { class: 'small' + (c.on !== false ? ' primary' : ''), text: c.on !== false ? 'ON' : 'OFF', title: 'Switch its stat bonus on or off', onclick: () => { c.on = c.on === false; sheetSaved(); } }) : null,
        dice && canEd ? el('button', { class: 'small pink', text: '🎲 HL', onclick: () => { try { const r = N.roll(c.hl); request({ type: 'chat', text: '🎲 ' + s.name + ' rolled ' + c.hl + ' Humanity Loss for ' + c.name + ': ' + r.total }); c.hl = String(r.total); sheetSaved(); } catch (e) { toast('Not dice', true); } } }) : null,
        canEd ? el('button', { class: 'small', text: 'REMOVE', title: 'Take it out (back to On Person)', onclick: () => { c.state = 'person'; syncCyberArmor(s); sheetSaved(); } }) : null,
        canEd ? el('button', { class: 'small xbtn', text: 'X', onclick: () => { s.cyberware.splice(s.cyberware.indexOf(c), 1); syncCyberArmor(s); sheetSaved(); } }) : null); })) : el('div', { class: 'pan-empty', html: '' }, 'No cyberware installed', el('br'), '- meat body -'));
    // chipware
    const proc = inst.some(c => /neural processor/i.test(c.name)), sock = inst.find(c => /chipware socket|interface plugs/i.test(c.name)); const maxChips = N.effStat(s, 'INT');
    const chipBar = pane(null, 'green', el('div', { class: 'row' }, el('div', { class: 'grow' }, el('b', { text: 'CHIPWARE' }), el('div', { class: 'dim', style: 'font-size:.72rem', text: 'Active: ' + s.chips.length + '/' + maxChips + ' (INT) | Neural Processor: ' + (proc ? 'INSTALLED' : 'MISSING') + ' | Socket: ' + (sock ? sock.name : 'none') })),
      !proc ? el('div', { class: 'warnbox', text: 'NEURAL PROCESSOR REQUIRED - Install from Neuralware' }) : null));
    const chipDB = pane('CHIP DATABASE', 'green', ...dbList('chip', CAT.chips, it => it.type === 'SPECIAL' ? 'SPECIAL CHIPS' : it.stat + ' SKILLS', it => { let lvl = 1; const lv = el('span', { class: 'chiplvl', text: '1' }), cost = el('span', { class: 'dbmeta', text: it.cost + 'eb' });
      return el('div', { class: 'dbrow' }, el('div', { class: 'grow' }, el('b', { text: it.name }), el('div', { class: 'dbmeta', text: it.type + ' | ' + (it.stat || '-') + ' | ' + it.cost + 'eb/lvl' })),
        canEd ? el('button', { class: 'small', text: '-', onclick: () => { lvl = Math.max(1, lvl - 1); lv.textContent = lvl; cost.textContent = it.cost * lvl + 'eb'; } }) : null, canEd ? lv : null, canEd ? el('button', { class: 'small', text: '+', onclick: () => { lvl = Math.min(10, lvl + 1); lv.textContent = lvl; cost.textContent = it.cost * lvl + 'eb'; } }) : null, cost,
        addB(canEd, () => { if (s.chips.length >= maxChips) return toast('No free chip slots (INT ' + maxChips + ')', true); if (!proc) toast('Heads up: no Neural Processor installed yet'); s.chips.push({ name: it.name, lvl, stat: it.stat, type: it.type, cost: it.cost * lvl }); sheetSaved(); }, 'ADD')); }));
    const chipInst = pane('INSTALLED CHIPS (' + s.chips.length + '/' + maxChips + ')', 'green', s.chips.length ? el('div', { class: 'dblist' }, ...s.chips.map((c, i) => el('div', { class: 'invrow' }, el('div', { class: 'grow' }, el('b', { text: c.name + ' +' + c.lvl }), el('div', { class: 'dbmeta', text: c.type + ' | ' + (c.stat || '-') + ' | ' + ebs(c.cost) })),
      canEd ? el('button', { class: 'small xbtn', text: 'X', onclick: () => { s.chips.splice(i, 1); sheetSaved(); } }) : null))) : el('div', { class: 'pan-empty', text: 'No chips installed' }));
    return [el('div', { class: 'full sitepage' }, humanity, cols2(bodyMap, onPerson), cols2(cyDB, installed), chipBar, cols2(chipDB, chipInst))];
  }

  // ---------------- GEAR ----------------
  let invFilter = 'ALL', wCustomOpen = false, gCustomOpen = false;
  const storeTo = s => LS.get('nct-store-to', '') && (s.storageLocs || []).includes(LS.get('nct-store-to', '')) ? LS.get('nct-store-to', '') : ((s.storageLocs || ['Apartment'])[0]);
  const wSkill = t => /grenade/i.test(t) ? 'Athletics' : /explosive/i.test(t) ? 'Heavy Weapons' : /bow/i.test(t) ? 'Archery' : N.weaponSkill(t);
  function catCost(name) { const n = String(name).toLowerCase().replace(/\s*\(sp.*$/, ''); const it = CAT.gear.find(c => c.name.toLowerCase() === n) || CAT.weapons.find(c => c.name.toLowerCase() === n); return it ? it.cost : 0; }
  const WEAPON_MODS = [['Smartgun Link', 'SGL', '+2 to hit (requires interface plugs)', 400, 2, 0], ['Laser Sight', 'LSR', '+1 to hit', 200, 1, 0], ['Extended Magazine', 'EXT', '+50% ammo capacity', 50, 0, 0.5], ['Suppressor/Silencer', 'SUP', '-4 to Awareness checks to hear shot', 100, 0, 0], ['Holster', 'HOL', 'Carry weapon concealed', 20, 0, 0]];
  function gearTab(s, canEd) {
    s.ammo = s.ammo || []; s.storage = s.storage || []; s.storageLocs = s.storageLocs && s.storageLocs.length ? s.storageLocs : ['Apartment', 'Vehicle'];
    const items = [].concat(s.weapons.map((w, i) => ({ kind: /grenade|explosive/i.test(w.type) ? 'GRENADES' : 'WEAPONS', list: 'weapons', i, name: w.name, cost: w.cost || catCost(w.name), qty: 1, obj: w })),
      (s.armor || []).filter(a => !a.fromCyber && !a.cyber).map(a => ({ kind: 'ARMOR', list: 'armor', i: s.armor.indexOf(a), name: a.name + ' (SP:' + a.sp + ')', cost: catCost(a.name), qty: 1, obj: a })),
      s.gear.map((g, i) => ({ kind: /grenade/i.test(g.name) ? 'GRENADES' : 'OTHER', list: 'gear', i, name: g.name, cost: g.cost || catCost(g.name), qty: g.qty || 1, obj: g })));
    const kindOf = { weapons: 'weapon', armor: 'armor', gear: 'gear' };
    const setHand = (w, h) => { if (w.hand === h) w.hand = ''; else { s.weapons.forEach(x => { if (x.hand === h) x.hand = ''; }); w.hand = h; } sheetSaved(); };
    const openMods = w => { const { m, close } = subModal('MODIFY ITEM'); w.mods = w.mods || [];
      const draw = () => { m.querySelectorAll('.moddyn').forEach(x => x.remove());
        m.append(el('div', { class: 'moddyn' }, el('div', { class: 'dim', text: w.name }), el('div', { class: 'pan-h', style: 'margin-top:8px' }, 'INSTALLED MODIFICATIONS (' + w.mods.length + '/4 slots)'),
          w.mods.length ? el('div', null, ...w.mods.map(md => el('div', { class: 'invrow' }, el('div', { class: 'grow' }, el('b', { text: md.name }), el('div', { class: 'dbmeta', text: md.desc })),
            el('button', { class: 'small xbtn', text: 'REMOVE', onclick: () => { w.mods.splice(w.mods.indexOf(md), 1); w.wa = (Number(w.wa) || 0) - (md.wa || 0); if (md.prevShots) { w.shots = md.prevShots; w.left = Math.min(w.left || 0, parseInt(w.shots, 10) || 0); } sheetSaved(); draw(); } })))) : el('div', { class: 'pan-empty', text: 'No modifications installed' }),
          el('div', { class: 'pan-h', style: 'margin-top:8px' }, 'AVAILABLE MODIFICATIONS'),
          el('div', null, ...WEAPON_MODS.filter(x => !w.mods.some(md => md.name === x[0])).map(([name, code, desc, cost, wa, mag]) => el('div', { class: 'dbrow' }, el('div', { class: 'grow' }, el('b', { text: name + ' (' + code + ')' }), el('div', { class: 'dbmeta', text: desc }), el('b', { style: 'color:var(--t)', text: ebs(cost) })),
            el('button', { class: 'small primary', text: 'INSTALL', onclick: () => { if (w.mods.length >= 4) return toast('All 4 slots are full', true); const md = { name, desc, wa: wa || 0, prevShots: '' };
              if (mag) { const n = parseInt(w.shots, 10) || 0; md.prevShots = String(w.shots || ''); w.shots = String(Math.round(n * (1 + mag))); }
              w.wa = (Number(w.wa) || 0) + (wa || 0); w.mods.push(md); sheetSaved(); draw(); } })))),
          el('div', { class: 'dim', style: 'font-size:.7rem;margin-top:8px', text: 'Note: Item modifications do not cost Humanity. BattleGloves can accept cyberarm options except Hydraulic Rams.' }),
          el('div', { class: 'row', style: 'margin-top:8px' }, el('div', { class: 'grow' }), el('button', { text: 'CLOSE', onclick: close })))); };
      draw(); };
    const store = it => { s[it.list].splice(s[it.list].indexOf(it.obj), 1); s.storage.push({ kind: kindOf[it.list], where: storeTo(s), data: it.obj }); sheetSaved(); };
    const dropShare = it => { s[it.list].splice(s[it.list].indexOf(it.obj), 1); request({ type: 'drop.put', item: { kind: kindOf[it.list], data: it.obj }, fromName: s.name }); sheetSaved(); };
    const custom = el('input', { placeholder: 'Add custom item...', class: 'grow', onkeydown: e => { if (e.key === 'Enter' && e.target.value.trim()) { s.gear.push({ name: e.target.value.trim(), notes: '', qty: 1, cost: 0 }); sheetSaved(); } } });
    const shown = items.filter(it => invFilter === 'ALL' || it.kind === invFilter);
    const onPerson = pane([el('b', { text: 'ON-PERSON (' + items.length + ' items)' }), el('span', { class: 'dim', style: 'font-size:.65rem;margin-left:8px', text: 'Shows in Combat' })], 'green',
      el('div', { class: 'dbchips' }, ...['ALL', 'WEAPONS', 'ARMOR', 'GRENADES', 'OTHER'].map(f => el('button', { class: 'small' + (invFilter === f ? ' on' : ''), text: f, onclick: () => { invFilter = f; renderSheetModal(false); } }))),
      canEd ? el('div', { class: 'row' }, custom) : null,
      canEd ? el('div', { class: 'row', style: 'font-size:.7rem;margin-top:4px' }, el('span', { class: 'dim', text: 'STORE sends to:' }), el('select', { onchange: e => { LS.set('nct-store-to', e.target.value); } }, ...s.storageLocs.map(l => el('option', { value: l, text: l, selected: l === storeTo(s) })))) : null,
      shown.length ? el('div', { class: 'dblist' }, ...shown.map(it => el('div', { class: 'invrow', style: 'flex-wrap:wrap' }, el('div', { class: 'grow' }, el('div', { text: it.name + (it.cost ? ' - ' + it.cost : '') }),
          it.obj.hand ? el('div', { class: 'handtag', text: it.obj.hand === 'L' ? 'LEFT HAND' : 'RIGHT HAND' }) : null, ...(it.obj.mods || []).map(m => el('div', { class: 'modtag', text: '+' + m.name }))),
        canEd ? el('button', { class: 'small minus', text: '-', onclick: () => { if (it.list === 'gear' && it.obj.qty > 1) it.obj.qty--; else s[it.list].splice(s[it.list].indexOf(it.obj), 1); if (it.list === 'armor') syncCyberArmor(s); sheetSaved(); } }) : null,
        el('span', { class: 'qty', text: 'x' + it.qty }),
        canEd ? el('button', { class: 'small plus', text: '+', onclick: () => { if (it.list === 'gear') it.obj.qty = (it.obj.qty || 1) + 1; else { const c = JSON.parse(JSON.stringify(it.obj)); if (it.list === 'weapons') c.hand = ''; if (it.list === 'armor') c.dmg = {}; s[it.list].push(c); } sheetSaved(); } }) : null,
        canEd && it.list === 'weapons' ? el('button', { class: 'small' + (it.obj.hand === 'L' ? ' primary' : ''), text: 'L', title: 'Hold in left hand', onclick: () => setHand(it.obj, 'L') }) : null,
        canEd && it.list === 'weapons' ? el('button', { class: 'small' + (it.obj.hand === 'R' ? ' primary' : ''), text: 'R', title: 'Hold in right hand', onclick: () => setHand(it.obj, 'R') }) : null,
        canEd && it.list === 'weapons' && it.kind === 'WEAPONS' ? el('button', { class: 'small modbtn', text: 'MOD ' + (it.obj.mods || []).length + '/4', onclick: () => openMods(it.obj) }) : null,
        canEd ? el('button', { class: 'small storebtn', text: 'STORE', onclick: () => store(it) }) : null,
        canEd ? el('button', { class: 'small dropbtn', text: 'DROP', title: 'Leave it in the dead-drop for anyone to take', onclick: () => dropShare(it) }) : null,
        canEd ? el('button', { class: 'small xbtn', text: 'X', onclick: () => { s[it.list].splice(s[it.list].indexOf(it.obj), 1); sheetSaved(); } }) : null))) : el('div', { class: 'pan-empty', text: 'No items equipped' }),
      el('div', { class: 'pan-h', style: 'margin-top:10px;color:var(--t)' }, 'AMMO ON-PERSON (' + s.ammo.reduce((a, x) => a + x.rounds, 0) + ' rounds)'),
      ...s.ammo.map((a, i) => el('div', { class: 'ammorow' }, el('div', { class: 'row' }, el('b', { class: 'grow', text: a.name }),
        canEd ? el('button', { class: 'small storebtn', text: 'STORE', onclick: () => { s.ammo.splice(i, 1); s.storage.push({ kind: 'ammo', where: storeTo(s), data: a }); sheetSaved(); } }) : null,
        canEd ? el('button', { class: 'small xbtn', text: 'X', onclick: () => { s.ammo.splice(i, 1); sheetSaved(); } }) : null),
        el('div', { class: 'row' }, el('input', { type: 'range', min: 0, max: Math.max(a.rounds, (a.per || 50) * 4, 1), value: a.rounds, disabled: !canEd, class: 'grow', oninput: e => { e.target.nextSibling.textContent = e.target.value; }, onchange: e => { a.rounds = Number(e.target.value); if (!a.rounds) s.ammo.splice(i, 1); sheetSaved(); } }), el('b', { class: 'ammoct', text: String(a.rounds) })))));
    // databases
    const addW = it => { if (it.type === 'Mod') s.gear.push({ name: it.name, notes: it.desc, qty: 1, cost: it.cost });
      else s.weapons.push({ name: it.name, type: it.type, wa: it.wa, damage: it.dmg, rof: it.rof, shots: it.shots, range: it.range, rel: 'ST', skill: wSkill(it.type), cost: it.cost, notes: [it.ammo, it.desc].filter(Boolean).join(' · '), left: parseInt(it.shots, 10) || 0, mags: 0 });
      toast(it.name + ' added'); sheetSaved(); };
    let wCust = null; if (wCustomOpen && canEd) { const n = el('input', { class: 'grow', placeholder: 'Name' }), d = el('input', { placeholder: 'DMG e.g. 2d6+1', style: 'width:110px' }), t = el('select', null, ...['L. Pistol', 'M. Pistol', 'H. Pistol', 'L. SMG', 'Assault', 'Shotgun', 'Heavy', 'Melee', 'Exotic'].map(x => el('option', { text: x })));
      wCust = el('div', { class: 'row', style: 'flex-wrap:wrap;margin-bottom:6px' }, n, t, d, el('button', { class: 'small primary', text: 'ADD', onclick: () => { if (!n.value.trim()) return; addW({ name: n.value.trim(), type: t.value, dmg: d.value || '1d6', wa: 0, rof: '1', shots: '', range: '', cost: 0, ammo: '', desc: 'Custom' }); wCustomOpen = false; } })); }
    const wDB = pane([el('b', { text: 'WEAPONS DATABASE' }), el('div', { class: 'grow' }), canEd ? el('button', { class: 'small custbtn', text: '+ CUSTOM', onclick: () => { wCustomOpen = !wCustomOpen; renderSheetModal(false); } }) : null], 'red',
      ...dbList('wpn', CAT.weapons, it => /Pistol/.test(it.type) && !/^V\./.test(it.type) ? 'Pistols' : /SMG/.test(it.type) && !/^V\./.test(it.type) ? 'SMGs' : /Shotgun/.test(it.type) && !/^V\./.test(it.type) ? 'Shotguns' : /Assault|Rifle/.test(it.type) && !/^V\./.test(it.type) ? 'Rifles' : /^V\./.test(it.type) ? 'Vintage' : it.type === 'Mod' ? 'Mods' : /Grenade|Explosive/.test(it.type) ? 'Grenades' : it.type,
        it => el('div', { class: 'dbrow' }, el('div', { class: 'grow' }, el('b', { text: it.name }), el('div', { class: 'dbmeta', text: it.type + ' | DMG: ' + (it.dmg || '-') + ' | WA: ' + (it.wa >= 0 ? '+' : '') + it.wa }),
          el('div', { class: 'dbmeta', text: it.shots || it.ammo ? [it.ammo || '-', (it.shots || 0) + ' shots', 'ROF: ' + it.rof, 'Range: ' + (it.range || '0') + 'm', it.cost].join(' | ') : 'Range: ' + (it.range || '0') + 'm | ' + it.cost }), it.desc ? el('div', { class: 'dbdesc', text: it.desc }) : null), (/battleglove/i.test(it.name) && canEd ? el('div', { class: 'col', style: 'gap:3px' }, ...['L', 'R'].map(h => el('button', { class: 'small addbtn', text: '+ ' + h, title: 'Put it on your ' + (h === 'L' ? 'left' : 'right') + ' hand', onclick: () => { addW(it); const w = s.weapons[s.weapons.length - 1]; if (w) { s.weapons.forEach(x => { if (x.hand === h) x.hand = ''; }); w.hand = h; sheetSaved(); } } }))) : addB(canEd, () => addW(it)))), wCust));
    const addG = it => { if (it.sp && it.covers.length) { (s.armor = s.armor || []).push({ name: it.name, sp: it.sp, covers: it.covers.slice(), on: true, dmg: {}, notes: it.ev ? 'EV ' + it.ev : '' }); }
      else { const ex = s.gear.find(g => g.name === it.name); if (ex) ex.qty = (ex.qty || 1) + 1; else s.gear.push({ name: it.name, notes: [it.where, it.desc].filter(Boolean).join(' · '), qty: 1, cost: it.cost }); }
      toast(it.name + ' added'); sheetSaved(); };
    let gCust = null; if (gCustomOpen && canEd) { const n = el('input', { class: 'grow', placeholder: 'Name' }), c = el('input', { type: 'number', placeholder: 'Cost', style: 'width:80px' }), sp = el('input', { type: 'number', placeholder: 'SP (armor)', style: 'width:90px' });
      gCust = el('div', { class: 'row', style: 'flex-wrap:wrap;margin-bottom:6px' }, n, c, sp, el('button', { class: 'small primary', text: 'ADD', onclick: () => { if (!n.value.trim()) return; if (Number(sp.value) > 0) (s.armor = s.armor || []).push({ name: n.value.trim(), sp: Number(sp.value), covers: ['torso'], on: true, dmg: {}, notes: 'Custom' }); else s.gear.push({ name: n.value.trim(), notes: 'Custom', qty: 1, cost: Number(c.value) || 0 }); gCustomOpen = false; sheetSaved(); } })); }
    const gDB = pane([el('b', { text: 'GEAR & EQUIPMENT DATABASE' }), el('div', { class: 'grow' }), canEd ? el('button', { class: 'small custbtn', text: '+ CUSTOM', onclick: () => { gCustomOpen = !gCustomOpen; renderSheetModal(false); } }) : null], 'cyan',
      ...dbList('gear', CAT.gear, it => it.cat, it => el('div', { class: 'dbrow' }, el('div', { class: 'grow' }, el('b', { text: it.name }), el('div', { class: 'dbmeta', text: [it.cat, it.sp ? 'SP: ' + it.sp : '', it.ev ? 'EV: ' + it.ev : '', it.where].filter(Boolean).join(' | ') }), it.desc ? el('div', { class: 'dbdesc', text: it.desc }) : null, el('div', { class: 'dbmeta', text: String(it.cost) })), addB(canEd, () => addG(it))), gCust));
    const aDB = pane([el('b', { text: 'AMMUNITION DATABASE' }), el('span', { class: 'dim', style: 'font-size:.65rem;margin-left:6px', text: 'Add to equipped inventory' })], 'amber',
      el('div', { class: 'dblist' }, ...CAT.ammo.map(it => el('div', { class: 'invrow' }, el('div', { class: 'grow' }, el('b', { text: it.name }), el('div', { class: 'dbmeta', text: it.per + ' rounds per box' })), el('b', { style: 'color:var(--p)', text: String(it.cost) }),
        canEd ? el('button', { class: 'small ammoadd', text: '+ ADD', onclick: () => { const ex = s.ammo.find(a => a.name === it.name); if (ex) { ex.rounds += it.per; ex.per = it.per; } else s.ammo.push({ name: it.name, rounds: it.per, per: it.per, cost: it.cost }); toast(it.per + ' rounds added'); sheetSaved(); } }) : null))),
      el('div', { class: 'warnbox', style: 'margin-top:8px', text: 'SPECIAL AMMO: AP rounds = 3x cost | Brass Cased = 2x cost | Drug/Acid loads = 5x cost' }));
    // storage
    const take = x => { s.storage.splice(s.storage.indexOf(x), 1); if (x.kind === 'weapon') s.weapons.push(x.data); else if (x.kind === 'armor') (s.armor = s.armor || []).push(x.data); else if (x.kind === 'ammo') s.ammo.push(x.data); else if (x.kind === 'cyber') s.cyberware.push(Object.assign({}, x.data, { state: 'person' })); else s.gear.push(x.data); sheetSaved(); };
    const storage = pane([el('b', { text: 'ALL STORAGE' }), el('div', { class: 'grow' }), el('span', { class: 'tag', text: s.storage.length + ' items' }),
      canEd ? el('button', { class: 'small custbtn', text: '+ ADD LOCATION', onclick: () => askText('Name of the new storage place', 'Safehouse', v => { if (v && !s.storageLocs.includes(v)) { s.storageLocs.push(v.slice(0, 40)); sheetSaved(); } }) }) : null], 'amber',
      el('div', { class: 'cols2' }, ...s.storageLocs.map(loc => { const here = s.storage.filter(x => x.where === loc);
        return el('details', { class: 'storeloc', open: true }, el('summary', null, el('b', { text: loc }), el('span', { class: 'dim', text: ' (' + here.length + ')' }),
          canEd && !here.length && s.storageLocs.length > 1 ? el('button', { class: 'small xbtn', style: 'float:right', text: 'X', title: 'Remove this location', onclick: e => { e.preventDefault(); s.storageLocs = s.storageLocs.filter(l => l !== loc); sheetSaved(); } }) : null),
          here.length ? el('div', null, ...here.map(x => el('div', { class: 'invrow' }, el('span', { class: 'tag', text: x.kind.toUpperCase() }), el('div', { class: 'grow', text: (x.data && x.data.name) + (x.kind === 'ammo' ? ' · ' + x.data.rounds + ' rds' : '') }),
            canEd && s.storageLocs.length > 1 ? el('select', { class: 'small', title: 'Move to another place', onchange: e => { if (e.target.value) { x.where = e.target.value; sheetSaved(); } } }, el('option', { value: '', text: 'MOVE TO' }), ...s.storageLocs.filter(l => l !== loc).map(l => el('option', { value: l, text: l }))) : null,
            canEd ? el('button', { class: 'small primary', text: 'TAKE', onclick: () => take(x) }) : null, canEd ? el('button', { class: 'small xbtn', text: 'X', onclick: () => { s.storage.splice(s.storage.indexOf(x), 1); sheetSaved(); } }) : null))) : el('div', { class: 'pan-empty', text: 'Empty - use STORE buttons to move items here' })); })));
    const dd = (S.deadDrop || []);
    const deadDrop = pane([el('b', { text: '▼ DEAD-DROP' }), el('div', { class: 'grow' }), el('span', { class: 'tag', text: dd.length + ' items' })], 'orange',
      el('div', { class: 'dim', style: 'font-size:.7rem', text: 'Shared storage · All players can access. Use DROP on an On-Person item to leave it here.' }),
      canEd && (items.length || s.cyberware.some(c => c.state === 'person')) ? el('div', { class: 'dropshare' }, el('div', { class: 'pan-h' }, 'DROP ITEMS TO SHARE'),
        items.length ? el('div', { class: 'dim', style: 'font-size:.7rem', text: 'On-Person Gear:' }) : null, el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...items.map(it => el('button', { class: 'small', text: it.name, onclick: () => dropShare(it) }))),
        s.cyberware.some(c => c.state === 'person') ? el('div', { class: 'dim', style: 'font-size:.7rem', text: 'Cyberware Carried:' }) : null,
        el('div', { class: 'row', style: 'flex-wrap:wrap;gap:4px' }, ...s.cyberware.filter(c => c.state === 'person').map(c => el('button', { class: 'small', text: c.name, onclick: () => { s.cyberware.splice(s.cyberware.indexOf(c), 1); request({ type: 'drop.put', item: { kind: 'cyber', data: c }, fromName: s.name }); sheetSaved(); } })))) : null,
      dd.length ? el('div', null, ...dd.map(x => el('div', { class: 'invrow' }, el('span', { class: 'tag', text: x.kind.toUpperCase() }), el('div', { class: 'grow' }, el('b', { text: (x.data && x.data.name) || 'Item' }), el('div', { class: 'dbmeta', text: 'left by ' + (x.from || '?') })),
        canEd ? el('button', { class: 'small primary', text: 'TAKE', onclick: () => { take({ kind: x.kind, data: x.data }); request({ type: 'drop.take', id: x.id }); } }) : null))) : el('div', { class: 'pan-empty', text: 'Dead-drop is empty. Items dropped here are visible to all players.' }));
    return [el('div', { class: 'full sitepage' }, cols2(wDB, onPerson), cols2(gDB, aDB), storage, deadDrop)];
  }

  // ---------------- VEHICLES ----------------
  let vCustomOpen = false, vSel = null;
  const manS = m => (m > 0 ? '+' : '') + m;
  function vehiclesTab(s, canEd) {
    s.vehicles = s.vehicles || [];
    const garage = pane([el('b', { class: 'big', text: 'VEHICLE GARAGE' })], 'green', el('div', { class: 'dim', text: 'Owned: ' + s.vehicles.length + ' | Total Value: ' + ebs(s.vehicles.reduce((a, v) => a + (v.cost || 0), 0)) }));
    const VCAT = { Motorcycle: 'MOTORCYCLES', Car: 'CARS', Truck: 'TRUCKS', Aerodyne: 'AERODYNES', Helicopter: 'HELICOPTERS', Boat: 'BOATS' };
    const own = it => ({ name: it.name, type: it.type, mph: it.mph, sp: it.sp, sdp: it.sdp, sdpMax: it.sdp, cost: it.cost, acc: it.acc, man: it.man, cargo: it.cargo, crew: it.crew, pass: it.pass, notes: it.desc });
    let vc = null; if (vCustomOpen && canEd) { const f = {}; const inp2 = (k, ph, w) => (f[k] = el('input', { type: k === 'name' || k === 'acc' || k === 'desc' ? 'text' : 'number', placeholder: ph, style: 'width:' + (w || 70) + 'px' }));
      const t = el('select', null, ...['Motorcycle', 'Car', 'Truck', 'Aerodyne', 'Helicopter', 'Boat', 'APC', 'Military', 'Tank'].map(k => el('option', { text: k })));
      vc = el('div', { class: 'row', style: 'flex-wrap:wrap;margin-bottom:6px' }, inp2('name', 'Name', 140), t, inp2('mph', 'mph'), inp2('acc', 'Acc/Dec', 70), inp2('man', 'Man', 55), inp2('sdp', 'SDP', 60), inp2('sp', 'SP', 55), inp2('cargo', 'Cargo kg', 80), inp2('crew', 'Crew', 55), inp2('pass', 'Pass.', 55), inp2('cost', 'Cost', 90), inp2('desc', 'Notes', 200),
        el('button', { class: 'small primary', text: 'CREATE', onclick: () => { if (!f.name.value.trim()) return; const n = k => Number(f[k].value) || 0; s.vehicles.push({ name: f.name.value.trim(), type: t.value, mph: n('mph'), sp: n('sp'), sdp: n('sdp') || 20, sdpMax: n('sdp') || 20, cost: n('cost'), acc: f.acc.value, man: n('man'), cargo: n('cargo'), crew: n('crew') || 1, pass: n('pass'), notes: f.desc.value || 'Custom' }); vCustomOpen = false; sheetSaved(); } })); }
    const db = pane([el('b', { text: 'VEHICLE DATABASE' }), el('div', { class: 'grow' }), canEd ? el('button', { class: 'small custbtn', text: '+ CREATE CUSTOM', onclick: () => { vCustomOpen = !vCustomOpen; renderSheetModal(false); } }) : null], 'green',
      ...dbList('veh', CAT.vehicles, it => VCAT[it.type] || 'MILITARY', it => el('div', { class: 'dbrow' + (vSel === it.name ? ' sel' : ''), style: 'cursor:pointer', onclick: () => { vSel = it.name; renderSheetModal(false); } },
        el('div', { class: 'grow' }, el('b', { text: it.name }), el('div', { class: 'dbmeta', text: it.type + ' | ' + it.mph + 'mph | SP' + it.sp })),
        el('div', { class: 'col', style: 'align-items:flex-end;gap:3px' }, el('b', { style: 'color:var(--p)', text: ebs(it.cost) }), canEd ? el('button', { class: 'small addbtn', text: 'BUY', onclick: e => { e.stopPropagation(); if ((Number(s.eddies) || 0) < it.cost) return toast('Not enough eddies (' + ebs(s.eddies) + ')', true); s.eddies -= it.cost; s.vehicles.push(own(it)); toast('Bought ' + it.name + ' for ' + ebs(it.cost)); sheetSaved(); } }) : null)), vc));
    const sel = CAT.vehicles.find(v => v.name === vSel);
    const card = sel ? pane([el('b', { class: 'big', text: sel.name })], 'green', el('div', { class: 'vstats' }, ...[['TOP SPEED', sel.mph + ' mph'], ['ACC/DEC', sel.acc], ['MANEUVER', manS(sel.man)], ['SDP', String(sel.sdp)], ['SP (ARMOR)', String(sel.sp)], ['CARGO', sel.cargo + 'kg']].map(([k, v]) => el('div', null, el('span', { text: k }), el('b', { text: v })))),
      el('div', { class: 'dbmeta', style: 'margin-top:6px', text: 'CREW: ' + sel.crew + '   PASSENGERS: ' + sel.pass + '   TYPE: ' + sel.type }), el('div', { class: 'dbdesc', style: 'margin-top:4px', text: sel.desc })) : null;
    const owned = pane([el('b', { text: 'OWNED VEHICLES (' + s.vehicles.length + ')' }), el('div', { class: 'grow' }), canEd && s.vehicles.length ? el('button', { class: 'small xbtn', style: 'color:var(--red)!important;border-color:var(--red)!important', text: 'DELETE ALL', onclick: e => { const b = e.currentTarget; if (b.dataset.sure) { s.vehicles = []; sheetSaved(); } else { b.dataset.sure = 1; b.textContent = 'SURE?'; } } }) : null], 'green',
      s.vehicles.length ? el('div', { class: 'dblist tall' }, ...s.vehicles.map((v, i) => { const set = n => { v.sdp = Math.max(0, Math.min(v.sdpMax, n)); sheetSaved(); };
        return el('div', { class: 'invrow vrow' }, el('div', { class: 'grow' }, el('b', { text: v.name }), el('div', { class: 'dbmeta', text: v.type + ' | ' + v.mph + 'mph | Man: ' + manS(v.man || 0) + (v.acc ? ' | Acc/Dec: ' + v.acc : '') }),
          el('div', { class: 'dbmeta' }, 'SDP: ', el('b', { style: 'color:' + (v.sdp <= 0 ? 'var(--red)' : v.sdp < v.sdpMax / 2 ? 'var(--t)' : 'var(--t)'), text: v.sdp + '/' + v.sdpMax }), '   SP: ', el('b', { style: 'color:var(--s)', text: String(v.sp) }), v.sdp <= 0 ? el('span', { class: 'tag warn', text: ' DESTROYED' }) : null)),
          canEd ? el('div', { class: 'col', style: 'gap:3px;align-items:flex-end' }, el('div', { class: 'row', style: 'gap:2px' }, el('button', { class: 'small minus', text: '-10', onclick: () => set(v.sdp - 10) }), el('button', { class: 'small minus', text: '-1', onclick: () => set(v.sdp - 1) }),
            el('input', { type: 'number', value: v.sdp, style: 'width:46px;padding:1px 3px;font-size:.75rem', onchange: e => set(Number(e.target.value) || 0) }), el('button', { class: 'small plus', text: '+1', onclick: () => set(v.sdp + 1) }), el('button', { class: 'small plus', text: '+10', onclick: () => set(v.sdp + 10) })),
            el('div', { class: 'row', style: 'gap:3px' }, el('button', { class: 'small storebtn', text: 'DROP', title: 'Leave it in the dead-drop for anyone to take', onclick: () => { s.vehicles.splice(i, 1); request({ type: 'drop.put', item: { kind: 'gear', data: { name: v.name + ' (vehicle)', notes: JSON.stringify(v), qty: 1, cost: v.cost } }, fromName: s.name }); sheetSaved(); } }),
              el('button', { class: 'small xbtn', text: 'SELL', title: 'Get rid of it (as on the site, the money is not added: use + DEPOSIT for what you got)', onclick: () => { s.vehicles.splice(i, 1); toast(v.name + ' sold'); sheetSaved(); } }))) : null); }))
        : el('div', { class: 'pan-empty', text: 'No vehicles owned. Purchase from the database.' }));
    const legend = el('div', { class: 'pan green legend', text: 'SDP = Structural Damage Points (vehicle health) · SP = Stopping Power (armor) · Acc/Dec = Acceleration/Deceleration (mph/turn) · Man = Maneuver bonus to driving checks' });
    const skl = (name, note, stat) => { const k = s.skills.find(x => x.name.toLowerCase() === name.toLowerCase()); const v = k ? Number(k.value) || 0 : 0; const st = N.effStat(s, stat);
      return el('div', { class: 'invrow' }, el('div', { class: 'grow' }, el('b', { text: name }), el('span', { class: 'dim', text: ' (' + note + ')' })), el('b', { style: 'color:var(--p)', text: '+' + v }), el('span', { class: 'dim', text: '(' + (v + st) + ')' }),
        el('button', { class: 'small', text: '🎲', onclick: () => rollReq('1d10!' + sign(v + st), s.name + ': ' + name) })); };
    const ref = pane('◆ VEHICLE SKILLS & COMBAT REFERENCE', 'green', cols2(
      el('div', null, el('div', { class: 'pan-h' }, 'YOUR VEHICLE SKILLS'), skl('Driving', 'Cars, trucks, tanks, hovercraft', 'REF'), skl('Motorcycle', 'Bikes, trikes, cyberbikes', 'REF'), skl('Pilot (Gyro)', 'Helicopters, gyrocopters', 'REF'), skl('Pilot (Fixed Wing)', 'Jets, prop planes', 'REF'), skl('Pilot (Vect. Thrust)', 'AV-4, AV-6, hovercars', 'REF'), skl('Operate Hvy. Machinery', 'Tanks, construction', 'REF'), el('div', { class: 'dim', style: 'font-size:.7rem', text: 'Total = Skill + REF (' + N.effStat(s, 'REF') + ') + Vehicle Maneuver' })),
      el('div', null, el('div', { class: 'pan-h' }, 'REPAIR & TECH SKILLS'), skl('Basic Tech', 'Ground vehicle repairs', 'TECH'), skl('AV Tech', 'AV/aerodyne repairs', 'TECH'), skl('Gyro Tech', 'Helicopter/gyro repairs', 'TECH'), skl('Aero Tech', 'Fixed wing repairs', 'TECH'), el('div', { class: 'dim', style: 'font-size:.7rem', text: 'Total = Skill + TECH (' + N.effStat(s, 'TECH') + ')' }))),
      el('div', { class: 'pan-h', style: 'margin-top:10px' }, 'VEHICLE COMBAT RULES'),
      el('div', { class: 'rulegrid' }, ...[['Driving Checks', 'Roll: 1D10 + Driving + REF + Maneuver\nDifficulty based on terrain & speed'], ['Vehicle Damage', 'Damage - SP = SDP loss\n0 SDP = Destroyed/Inoperable'], ['Crash/Ram Damage', 'Dice = (Speed ÷ 20) × Weight Mod\nOccupants take ½ crash damage'], ['Vehicle Weapons', 'Use appropriate weapon skill\nTurret mounts get accuracy bonus']].map(([h, t]) => el('div', { class: 'rulebox' }, el('b', { text: h }), el('div', { class: 'dbdesc', style: 'white-space:pre-wrap', text: t })))),
      el('div', { class: 'warnbox', style: 'margin-top:8px;white-space:pre-wrap', text: '⚠ CONTROL LOSS TABLE (Roll 1D6 on failed driving check)\n1-2: Skid/Slew - No damage, minor control loss\n3-4: Major Skid - Slide 1D10×10ft sideways\n5-6: Rollover - Slide then roll. Take 5D6 damage\nModifiers: Motorcycle -1, Double safe speed -2' }),
      cols2(el('div', { class: 'rulebox' }, el('b', { text: 'CRASH/RAM WEIGHT MODIFIERS' }), el('div', { class: 'dbdesc', style: 'white-space:pre-wrap', text: 'Very Light: ×0.5\nLight (person): ×1\nMedium (bike): ×2\nHeavy (car): ×3\nV.Heavy (truck): ×4' })),
        el('div', { class: 'rulebox' }, el('b', { text: 'SPEED REFERENCE' }), el('div', { class: 'dbdesc', style: 'white-space:pre-wrap', text: 'Walking: 3 mph\nRunning: 15 mph\nCity Street: 30-50 mph\nHighway: 80-120 mph\nCombat Turn: ~3 seconds' }))));
    return [el('div', { class: 'full sitepage' }, garage, cols2(db, el('div', { class: 'col', style: 'gap:12px' }, card, owned)), legend, ref)];
  }

  // ---------------- CRAFTING (+ drug builder) ----------------
  let craftSel = null, drugOpen = false, craftCat = 'ALL'; const drug = { name: '', str: 1, pos: new Set(), side: new Set() };
  function craftingTab(s, canEd) {
    const skv = (name, stat) => { const k = s.skills.find(x => x.name.toLowerCase() === name.toLowerCase()); return { lvl: k ? Number(k.value) || 0 : 0, stat, sv: N.effStat(s, stat) }; };
    const head = pane([el('b', { class: 'big', text: 'CRAFTING REFERENCE' }), el('div', { class: 'grow' }), el('span', { class: 'tag', text: 'TECH: ' + N.effStat(s, 'TECH') }), el('span', { class: 'tag', text: 'INT: ' + N.effStat(s, 'INT') })], 'green',
      el('div', { class: 'dim', text: 'Technical recipes and requirements - GM handles actual crafting rolls' }),
      el('div', { class: 'pan-h', style: 'margin-top:8px' }, 'YOUR CRAFTING SKILLS'),
      el('div', { class: 'skillchips' }, ...[['Pharmaceuticals', 'INT'], ['Demolitions', 'TECH'], ['Weaponsmith', 'TECH'], ['Cybertech', 'TECH'], ['Electronics', 'TECH']].map(([n, st]) => { const k = skv(n, st); return el('div', { class: 'rulebox' }, el('b', { text: n }), el('div', { class: 'dbmeta', text: '+' + k.lvl + ' (' + st + ': ' + k.sv + ')' })); })));
    const cats = ['ALL', 'DRUGS', 'DEMOLITIONS', 'WEAPONSMITH', 'CYBERTECH', 'ELECTRONICS', 'JURY RIG'];
    const chips = el('div', { class: 'dbchips' }, ...cats.map(c => el('button', { class: 'small' + (craftCat === c && !drugOpen ? ' on' : ''), text: c, onclick: () => { craftCat = c; drugOpen = false; renderSheetModal(false); } })),
      el('button', { class: 'small' + (drugOpen ? ' on' : ''), style: 'color:var(--s);border-color:var(--s)', text: '* OPEN DRUG BUILDER', onclick: () => { drugOpen = true; renderSheetModal(false); } }));
    const recipes = CAT.crafting.filter(r => craftCat === 'ALL' || r.cat.toUpperCase() === craftCat);
    const list = pane(null, 'green', el('div', { class: 'dblist tall' }, ...recipes.map(r => el('div', { class: 'dbrow' + (craftSel === r.name && !drugOpen ? ' sel' : ''), style: 'cursor:pointer', onclick: () => { craftSel = r.name; drugOpen = false; renderSheetModal(false); } },
      el('div', { class: 'grow' }, el('b', { text: r.name }), el('div', { class: 'dbmeta', text: (CRAFT_SKILL[r.cat] || ['?'])[0] + ' | $' + r.ing.reduce((a, x) => a + x.cost, 0) + ' materials' })), el('b', { class: 'dcbadge', text: 'DC ' + r.dc })))));
    let right;
    if (drugOpen) right = drugBuilder(s, canEd, skv);
    else { const r = CAT.crafting.find(x => x.name === craftSel);
      if (!r) right = pane(null, 'green', el('div', { class: 'pan-empty', html: '' }, 'Select a recipe to view details', el('br'), 'Or open the Drug Builder to create custom pharmaceuticals'));
      else { const [skn, st] = CRAFT_SKILL[r.cat] || ['Basic Tech', 'TECH']; const k = skv(skn, st); const tot = k.lvl + k.sv; const mat = r.ing.reduce((a, x) => a + x.cost, 0); const [resName, ...resDesc] = r.result.split(' / ');
        const status = tot + 10 < r.dc ? ['X IMPOSSIBLE', 'var(--red)'] : tot + 1 >= r.dc ? ['✓ AUTOMATIC', 'var(--p)'] : ['* CAN ATTEMPT (need ' + (r.dc - tot) + '+)', 'var(--t)'];
        right = pane([el('b', { class: 'big', text: r.name }), el('div', { class: 'grow' }), el('b', { class: 'dcbadge', text: 'DC ' + r.dc })], 'green',
          el('div', { class: 'dbmeta', text: r.cat.toUpperCase() + ' | ' + r.time }),
          el('div', { class: 'row', style: 'margin:6px 0' }, el('span', { text: skn + ': +' + k.lvl }), el('b', { style: 'color:' + status[1], text: status[0] })),
          el('div', { class: 'dbmeta', text: 'Roll: 1D10 + ' + skn + ' (' + k.lvl + ') + ' + st + ' (' + k.sv + ') = 1D10 + ' + tot + ' vs DC ' + r.dc }),
          el('div', { class: 'pan-h', style: 'margin-top:8px' }, 'INGREDIENTS'), ...r.ing.map(x => el('div', { class: 'invrow' }, el('span', { class: 'grow', text: x.name }), el('span', { class: 'dbmeta', text: '$' + x.cost }))),
          el('div', { class: 'invrow', style: 'border-top:1px solid var(--line)' }, el('b', { class: 'grow', text: 'TOTAL MATERIALS' }), el('b', { text: '$' + mat })),
          el('div', { class: 'pan-h', style: 'margin-top:8px' }, 'RESULT'), el('b', { text: resName }), el('div', { class: 'dbdesc', text: resDesc.join(' / ') }),
          el('div', { class: 'invrow' }, el('span', { class: 'grow dim', text: 'Street Price (if sold)' }), el('b', { style: 'color:var(--p)', text: '$' + r.price })),
          el('div', { class: 'row', style: 'margin-top:8px;flex-wrap:wrap' }, el('button', { class: 'small', text: '🎲 ROLL 1D10 + ' + tot, onclick: () => rollReq('1d10' + sign(tot), s.name + ': craft ' + r.name + ' (DC ' + r.dc + ')') }),
            canEd ? el('button', { class: 'craftbtn', text: '> CRAFT -> ADD TO ON-PERSON', onclick: () => { s.gear.push({ name: resName, notes: resDesc.join(' / ') + ' (crafted)', qty: 1, cost: r.price }); toast(resName + ' added to On-Person'); sheetSaved(); } }) : null)); } }
    const note = el('div', { class: 'pan green legend', style: 'white-space:pre-wrap', text: 'REFERENCE ONLY\nThis is a reference database for GM use. Crafting rolls are made by the GM:\n* Roll: 1D10 + Skill + TECH vs DC\n* Fumble (1): Wasted materials, possible mishap\n* Success: Item is crafted\n* Critical (10): Exceptional quality or bonus' });
    return [el('div', { class: 'full sitepage' }, head, chips, cols2(list, right), note)];
  }
  function drugBuilder(s, canEd, skv) {
    const k = skv('Pharmaceuticals', 'INT'); const tot = k.lvl + k.sv;
    const pos = DRUG_POS.filter(p => drug.pos.has(p[0])), side = DRUG_SIDE.filter(p => drug.side.has(p[0]));
    const dc = Math.max(2, drug.str + pos.reduce((a, p) => a + p[1], 0) - side.reduce((a, p) => a + p[1], 0)); const value = dc * 25, need = Math.max(1, dc - 5);
    const redraw = () => renderSheetModal(false);
    const opt = (p, isSide) => { const on = (isSide ? drug.side : drug.pos).has(p[0]); return el('div', { class: 'drugopt' + (isSide ? ' side' : '') + (on ? ' on' : ''), onclick: () => { const set = isSide ? drug.side : drug.pos; on ? set.delete(p[0]) : set.add(p[0]); redraw(); } },
      el('b', { text: (on ? '[x] ' : '[ ] ') + p[0] }), el('span', { class: 'dim', text: isSide ? '-' + p[1] : '+' + p[1] + (p[2] ? '/str' : '') }), el('div', { class: 'dbdesc', text: isSide ? p[2] : p[3] })); };
    return pane([el('b', { class: 'big', style: 'color:var(--s)', text: '* CUSTOM DRUG BUILDER' }), el('span', { class: 'dim', style: 'margin-left:8px;font-size:.7rem', text: 'CP2020 Pharmaceuticals Rules' })], 'pink',
      el('div', { class: 'row', style: 'flex-wrap:wrap' }, el('div', { class: 'col grow' }, el('span', { class: 'dim', style: 'font-size:.65rem', text: 'DRUG NAME' }), el('input', { value: drug.name, placeholder: 'Name your drug', onchange: e => { drug.name = e.target.value; } })),
        el('div', { class: 'col' }, el('span', { class: 'dim', style: 'font-size:.65rem', text: 'STRENGTH' }), el('div', { class: 'row', style: 'gap:3px' }, ...[1, 2, 3].map(n => el('button', { class: 'small' + (drug.str === n ? ' primary' : ''), text: String(n), onclick: () => { drug.str = n; redraw(); } }))))),
      el('div', { class: 'pan-h', style: 'margin-top:8px;color:var(--p)' }, 'POSITIVE EFFECTS (add difficulty)'), el('div', { class: 'drugfx' }, ...DRUG_POS.map(p => opt(p, false))),
      el('div', { class: 'pan-h', style: 'margin-top:8px;color:var(--red)' }, 'SIDE EFFECTS (reduce difficulty)'), el('div', { class: 'drugfx' }, ...DRUG_SIDE.map(p => opt(p, true))),
      el('div', { class: 'drugsum' }, el('div', null, el('span', { text: 'DIFFICULTY' }), el('b', { text: 'DC ' + dc })), el('div', null, el('span', { text: 'STREET VALUE' }), el('b', { text: '$' + value })),
        el('div', null, el('span', { text: 'SKILL REQUIRED' }), el('b', { text: '+' + need })), el('div', null, el('span', { text: 'YOUR SKILL' }), el('b', { text: '+' + k.lvl }))),
      !pos.length ? el('div', { class: 'dim', style: 'margin-top:6px', text: 'Select at least one positive effect to calculate' })
        : el('div', { class: 'row', style: 'margin-top:8px;flex-wrap:wrap' }, el('button', { class: 'small', text: '🎲 ROLL 1D10 + ' + tot + ' vs DC ' + dc, onclick: () => rollReq('1d10' + sign(tot), s.name + ': make ' + (drug.name || 'custom drug') + ' (DC ' + dc + ')') }),
          canEd ? el('button', { class: 'craftbtn', text: '> CRAFT -> ADD TO ON-PERSON', onclick: () => { s.gear.push({ name: (drug.name || 'Custom drug') + ' (str ' + drug.str + ')', notes: pos.map(p => p[0]).concat(side.map(p => p[0] + ' (side)')).join(', '), qty: 1, cost: value }); toast('Added to On-Person'); sheetSaved(); } }) : null));
  }

  // ---------------- LIFESTYLE ----------------
  let expOpen = false;
  function lifestyleTab(s, canEd) {
    s.expenses = s.expenses || []; const today = (S && S.day) || 1;
    const due = x => x.paidDay + x.cycle - today; const monthly = s.expenses.reduce((a, x) => a + x.cost * 30 / x.cycle, 0); const overdue = s.expenses.filter(x => due(x) < 0).length;
    const val = d => d ? (d.cost || catCost(d.name || '')) * (d.qty || 1) : 0;
    const onGear = s.gear.reduce((a, g) => a + val(g), 0) + s.weapons.reduce((a, w) => a + val(w), 0) + (s.armor || []).filter(a => !a.fromCyber).reduce((a, x) => a + catCost(x.name), 0);
    const stored = (s.storage || []).filter(x => x.kind !== 'cyber' && x.kind !== 'ammo').reduce((a, x) => a + val(x.data), 0);
    const cyI = s.cyberware.filter(c => !c.state || c.state === 'installed').reduce((a, c) => a + (Number(c.cost) || 0), 0), cyC = s.cyberware.filter(c => c.state === 'person').reduce((a, c) => a + (Number(c.cost) || 0), 0), cyS = (s.storage || []).filter(x => x.kind === 'cyber').reduce((a, x) => a + (Number(x.data.cost) || 0), 0);
    const veh = (s.vehicles || []).reduce((a, v) => a + (v.cost || 0), 0);
    const ammoV = a => a.per ? Math.round(a.rounds / a.per * (a.cost || 0)) : 0; const amC = (s.ammo || []).reduce((a, x) => a + ammoV(x), 0), amS = (s.storage || []).filter(x => x.kind === 'ammo').reduce((a, x) => a + ammoV(x.data), 0);
    const head = pane([el('b', { class: 'big', text: 'LIFESTYLE MANAGEMENT' }), el('div', { class: 'grow' }), el('span', { class: 'tag', text: 'DAY ' + today })], 'green',
      el('div', { class: 'drugsum' }, el('div', null, el('span', { text: 'MONTHLY EXPENSES' }), el('b', { text: ebs(Math.round(monthly)) })), el('div', null, el('span', { text: 'ACTIVE' }), el('b', { text: String(s.expenses.length) })), el('div', null, el('span', { text: 'OVERDUE' }), el('b', { style: overdue ? 'color:var(--red)' : '', text: String(overdue) }))));
    const assets = pane([el('b', { text: 'ASSET VALUES' }), el('div', { class: 'grow' }), el('span', { class: 'dim', text: 'TOTAL ASSETS ' }), el('b', { style: 'color:var(--p)', text: ebs(onGear + stored + cyI + cyC + cyS + veh + amC + amS) })], 'green',
      el('div', { class: 'rulegrid' }, el('div', { class: 'rulebox' }, el('span', { class: 'dim', text: 'ON-PERSON GEAR' }), el('b', { text: ebs(onGear) })), el('div', { class: 'rulebox' }, el('span', { class: 'dim', text: 'IN STORAGE' }), el('b', { text: ebs(stored) })),
        el('div', { class: 'rulebox' }, el('span', { class: 'dim', text: 'CYBERWARE' }), el('b', { text: ebs(cyI + cyC + cyS) }), el('div', { class: 'dbmeta', text: 'Installed: ' + ebs(cyI) + ' | Carried: ' + ebs(cyC) + ' | Stored: ' + ebs(cyS) })),
        el('div', { class: 'rulebox' }, el('span', { class: 'dim', text: 'VEHICLES' }), el('b', { text: ebs(veh) }), el('div', { class: 'dbmeta', text: (s.vehicles || []).length + ' vehicles owned' })),
        el('div', { class: 'rulebox' }, el('span', { class: 'dim', text: 'AMMO' }), el('b', { text: ebs(amC + amS) }), el('div', { class: 'dbmeta', text: 'Carried: ' + ebs(amC) + ' | Stored: ' + ebs(amS) }))));
    const act = pane([el('b', { text: 'ACTIVE RECURRING EXPENSES' }), el('div', { class: 'grow' }), canEd ? el('button', { class: 'small custbtn', text: expOpen ? 'CLOSE' : '+ ADD EXPENSE', onclick: () => { expOpen = !expOpen; renderSheetModal(false); } }) : null], 'green',
      s.expenses.length ? el('div', null, ...s.expenses.map((x, i) => { const d = due(x); return el('div', { class: 'invrow' + (d < 0 ? ' overdue' : '') }, el('div', { class: 'grow' }, el('b', { text: x.name }), el('div', { class: 'dbmeta', text: x.cat + ' | ' + ebs(x.cost) + ' / ' + x.cycle + 'd | ' + (d < 0 ? 'OVERDUE ' + (-d) + 'd' : d === 0 ? 'DUE TODAY' : 'due in ' + d + 'd') })),
        canEd ? el('button', { class: 'small primary', text: 'PAY', title: 'Resets the billing cycle. Take the eddies off with − SPEND at the top.', onclick: () => { x.paidDay = today; sheetSaved(); } }) : null, canEd ? el('button', { class: 'small xbtn', text: 'X', onclick: () => { s.expenses.splice(i, 1); sheetSaved(); } }) : null); }))
        : el('div', { class: 'pan-empty', text: 'No active expenses. Click "ADD EXPENSE" to track your recurring costs.' }));
    let picker = null;
    if (expOpen && canEd) { const n = el('input', { class: 'grow', placeholder: 'Custom expense name' }), c = el('input', { type: 'number', placeholder: 'Cost', style: 'width:80px' }), cy = el('input', { type: 'number', value: 30, style: 'width:60px', title: 'Cycle (days)' });
      picker = pane([el('b', { text: 'ADD RECURRING EXPENSE' }), el('div', { class: 'grow' }), el('button', { class: 'small', text: 'CLOSE', onclick: () => { expOpen = false; renderSheetModal(false); } })], 'green',
        ...dbList('exp', CAT.expenses, it => it.cat, it => el('div', { class: 'dbrow' }, el('div', { class: 'grow' }, el('b', { text: it.name }), el('div', { class: 'dbdesc', text: it.desc })), el('div', { class: 'col', style: 'align-items:flex-end' }, el('b', { text: ebs(it.cost) }), el('span', { class: 'dbmeta', text: it.cycle + 'd cycle' })),
          addB(canEd, () => { s.expenses.push({ name: it.name, cat: it.cat, cost: it.cost, cycle: it.cycle, paidDay: today }); toast(it.name + ' added'); sheetSaved(); }, 'ADD')),
          el('div', { class: 'row', style: 'flex-wrap:wrap;margin-bottom:6px' }, el('b', { text: 'CUSTOM EXPENSE' }), n, c, cy, el('span', { class: 'dim', text: 'days' }), el('button', { class: 'small primary', text: 'ADD', onclick: () => { if (!n.value.trim()) return; s.expenses.push({ name: n.value.trim(), cat: 'Custom', cost: Number(c.value) || 0, cycle: Number(cy.value) || 30, paidDay: today }); sheetSaved(); } })))); }
    const buy = it => canEd ? el('button', { class: 'small addbtn', text: 'BUY', onclick: () => { if ((Number(s.eddies) || 0) < it.cost) return toast('Not enough eddies', true); s.eddies -= it.cost; s.gear.push({ name: it.name, notes: it.cat, qty: 1, cost: it.cost }); toast('Bought ' + it.name); sheetSaved(); } }) : null;
    const once = pane('ONE-TIME PURCHASES', 'green', ...['Groceries', 'Housing'].map(cat => el('div', null, el('div', { class: 'pan-h' }, cat === 'Housing' ? 'HOUSING (ONE-TIME)' : 'GROCERIES'),
      ...CAT.gear.filter(g => g.cat === cat).map(it => el('div', { class: 'invrow' }, el('span', { class: 'grow', text: it.name }), el('b', { text: ebs(it.cost) }), buy(it))))));
    const how = el('div', { class: 'pan green legend', style: 'white-space:pre-wrap', text: 'HOW IT WORKS\n• Add recurring expenses to track your character\'s monthly costs\n• Each expense has a billing cycle (default 30 days)\n• When an expense becomes due or overdue, click PAY to reset the billing cycle\n• Payment is manual - deduct the cost from your eddies as needed (− SPEND at the top)\n• Overdue expenses are highlighted in red as a reminder' });
    return [el('div', { class: 'full sitepage' }, head, assets, act, picker, once, how)];
  }
