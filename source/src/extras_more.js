  // ================= SMALL HELPERS =================
  ICO.car = '<path d="M3 16v-4l2-5h14l2 5v4z"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/><path d="M5 12h14"/>';
  ICO.log = '<path d="M5 3h14v18H5z"/><path d="M8 7h8M8 11h8M8 15h5"/>';
  ICO.dna = '<path d="M7 3c0 6 10 6 10 12s-10 6-10 6M17 3c0 6-10 6-10 12"/><path d="M8 7h8M8 17h8"/>';
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const d10 = () => 1 + Math.floor(Math.random() * 10);
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  // a question in a small window on top of whatever is open (the sheet stays open)
  function subAsk(title, fields, cb) {
    const { m, close } = subModal(title); const ins = fields.map(f => el('input', { type: f.type || 'text', value: f.value === undefined ? '' : f.value, placeholder: f.ph || '', style: 'width:100%' }));
    const ok = () => { const vals = ins.map(i => i.value); close(); cb(...vals); };
    ins.forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') ok(); }));
    m.append(...fields.map((f, i) => el('label', { class: 'cfld', style: 'margin:6px 0' }, el('span', { text: f.label }), ins[i])),
      el('div', { class: 'row', style: 'margin-top:10px' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: close }), el('button', { class: 'primary', text: 'OK', onclick: ok })));
    setTimeout(() => { ins[0] && (ins[0].focus(), ins[0].select()); }, 0); return close;
  }
  // grenades & launchers: click the spot on the map
  function aimArea(sh, tok, wi) {
    const w = sh.weapons[wi]; if (!w) return; if (w.jammed) return toast((w.name || 'It') + ' is jammed. Clear it first.', true);
    pendingArea = { tokenId: tok.id, wi, radius: N.blastRadius(w) || 5, sheetId: sh.id }; setTool('blast'); if (isPhone()) selectTab('map');
    toast('💣 Click where ' + (w.name || 'it') + ' should land (' + pendingArea.radius + ' m blast). Esc cancels.');
  }

  // ================= MEDICAL (sheet → Combat tab) =================
  function medicalBox(s, canEd) {
    const wi = N.woundInfo(s.damage), d = N.derived(s); const dead = s.damage >= 41; const dying = wi.mortal != null && !dead;
    const medics = Object.values(S.sheets).filter(canEditSheet).sort((a, b) => Math.max(skv(b, 'Medical Tech'), skv(b, 'First Aid')) - Math.max(skv(a, 'Medical Tech'), skv(a, 'First Aid')));
    let medicId = (medics.find(x => x.id !== s.id && Math.max(skv(x, 'Medical Tech'), skv(x, 'First Aid')) > 0) || medics.find(x => x.id !== s.id) || medics[0] || {}).id;
    const msel = el('select', { onchange: e => { medicId = e.target.value; } }, ...medics.map(x => el('option', { value: x.id, selected: x.id === medicId, text: x.name + (x.id === s.id ? ' (self)' : '') + ' · TECH ' + N.effStat(x, 'TECH') + ', Med Tech ' + skv(x, 'Medical Tech') + ', First Aid ' + skv(x, 'First Aid') })));
    const heal = (act, extra) => request(Object.assign({ type: 'heal', act, patientId: s.id, medicId }, extra || {}));
    const rate = N.healRate(s);
    const status = dead ? '☠ DEAD' : !s.damage ? 'Unhurt' : wi.label + (dying ? (s.stable ? ' · STABLE' : ' · DYING') : '') + (s.treated ? ' · healing ' + rate + '/day' : ' · UNTREATED');
    const place = el('select', { disabled: !canEd, title: 'Bonus to stabilization rolls', onchange: e => heal('place', { place: e.target.value }) }, ...N.MED_PLACES.map(([k, l, b]) => el('option', { value: k, selected: (s.medPlace || '') === k, text: l + (b ? ' (+' + b + ')' : '') })));
    const jammed = (s.weapons || []).map((w, i) => [w, i]).filter(([w]) => w.jammed || w.dropped);
    const wl = !s.damage || dead ? '' : wi.mortal != null ? 'Mortal' : wi.label.split(' ')[0];
    const advice = !s.damage ? 'Nothing to treat.' : dying && !s.stable ? 'DYING: stabilize first. Roll TECH + First Aid or Medical Tech + 1d10, equal to or more than their total damage (' + s.damage + '). Anyone but the patient can try.'
      : !s.treated ? 'UNTREATED: they get 2 points worse every day (infection and shock). Treat them: TECH + First Aid or Medical Tech + 1d10, MORE than their damage (' + s.damage + '). A failed check can be tried again the next day.'
      : 'Recovering ' + rate + ' point' + (rate === 1 ? '' : 's') + ' a day (' + N.healWhy(s) + '). Use REST to pass the days.';
    const box = el('div', { class: 'box medbox' }, el('h3', { text: '🩺 MEDICAL' }),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:10px' }, el('div', { class: 'medstat' + ((dying && !s.stable) || (s.damage && !s.treated && !dead) ? ' dying' : '') }, el('b', { text: status }), el('div', { class: 'dim', text: 'Damage ' + s.damage + '/40' + (dying && !s.stable ? ' · death save ' + d.deathTarget + ' or less each turn' : '') + (s.speedheal ? ' · Speed Heal (REF −' + s.speedheal.ref + ', ' + s.speedheal.days + ' days)' : '') + (s.nano ? ' · nanosurgeons' : '') })),
        el('div', { class: 'grow', style: 'font-size:.75rem' }, el('div', { text: advice }), wl ? el('div', { class: 'dim', style: 'margin-top:3px', text: 'Being patient · ' + N.PATIENT[wl] }) : null)),
      !dead && s.damage ? el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px;margin-top:8px' }, el('label', { text: 'Medic' }), msel,
        dying && !s.stable ? el('button', { class: 'small pink', text: '🩺 STABILIZE', onclick: () => heal('stabilize') }) : null,
        s.treated !== 'medtech' ? el('button', { class: 'small' + (!s.treated ? ' primary' : ''), text: '🩹 FIRST AID', title: 'Success: heals ½ point a day', onclick: () => heal('firstaid') }) : null,
        el('button', { class: 'small' + (!s.treated ? ' primary' : ''), text: '💉 MEDICAL TECH', title: 'Success: heals 1 point a day (replaces First Aid). Not on yourself.', onclick: () => heal('medtech') })) : null,
      !dead && s.damage ? el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px;margin-top:6px' }, el('label', { text: 'Where' }), place,
        canEd ? el('button', { class: 'small', text: '🛏 REST', title: 'Pass days: treated patients heal, untreated ones get worse, dying ones roll death saves', onclick: () => subAsk('Days of rest for ' + s.name, [{ label: 'Days', type: 'number', value: 1 }], v => heal('rest', { days: Number(v) || 1 })) }) : null,
        canEd && !s.speedheal ? el('button', { class: 'small', text: '💊 SPEED HEAL', title: '1,650 eb: +1 point a day, REF −1d6/3 for a week', onclick: () => heal('speedheal') }) : null,
        canEd && !s.nano ? el('button', { class: 'small', text: '🔬 NANOTECH', title: '1,500 eb: +1 point a day (only 1 hospital in 10 has it)', onclick: () => heal('nanotech') }) : null,
        canEd ? el('button', { class: 'small', text: '🚑 TRAUMA TEAM', title: '100 eb a minute; stabilizing in their ambulance gets +3', onclick: () => subAsk('Trauma Team for ' + s.name, [{ label: 'Minutes of service (100 eb a minute)', type: 'number', value: 10 }], v => heal('trauma', { minutes: Number(v) || 10 })) }) : null) : null,
      jammed.length ? el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px;margin-top:8px' }, el('span', { class: 'tag warn', text: 'WEAPON TROUBLE' }), ...jammed.map(([w, i]) => el('button', { class: 'small', text: '🔧 ' + (w.jammed ? 'Unjam ' : 'Pick up ') + (w.name || 'weapon'), disabled: !canEd, onclick: () => request({ type: 'weapon.unjam', sheetId: s.id, wi: i }) }))) : null);
    return box;
  }
  function skv(sh, n) { if (n === 'Medical Tech') return N.medTechVal(sh); const k = (sh.skills || []).find(x => x.name.toLowerCase() === n.toLowerCase()); return k ? Number(k.value) || 0 : 0; }

  // ================= IMPROVEMENT POINTS (sheet → Skills tab) =================
  const ipCost = k => Math.max(1, Number(k.value) || 0) * 10 * (k.ipx || 1);
  function ipBox(s, canEd) {
    const ip = Number(s.ip) || 0; const sk = (s.skills || []).slice().sort((a, b) => a.name.localeCompare(b.name));
    let selName = (sk.find(k => k.value > 0) || sk[0] || {}).name;
    const costEl = el('b'), ipxSel = el('select', { title: 'Skill difficulty: some skills cost double or more (Martial Arts, Pilot, Expert skills…)' }, ...[1, 2, 3, 4, 5].map(n => el('option', { value: n, text: '×' + n })));
    const sel = el('select', null, ...sk.map(k => el('option', { value: k.name, text: k.name + ' (' + k.value + ')' })));
    const upd = () => { const k = s.skills.find(x => x.name === sel.value); if (!k) return; ipxSel.value = String(k.ipx || 1); const c = ipCost(k); costEl.textContent = k.value >= 10 ? 'max' : c + ' IP'; raise.disabled = !canEd || k.value >= 10 || ip < c; };
    const raise = el('button', { class: 'small primary', text: '▲ RAISE', onclick: () => { const k = s.skills.find(x => x.name === sel.value); if (!k) return; const c = ipCost(k); if ((Number(s.ip) || 0) < c) return toast('Not enough IP', true);
      s.ip = (Number(s.ip) || 0) - c; k.value = (Number(k.value) || 0) + 1; s.ipLog = (s.ipLog || []).concat([{ t: Date.now(), n: -c, why: 'Raised ' + k.name + ' to ' + k.value }]); toast(k.name + ' is now ' + k.value + ' (−' + c + ' IP)'); sheetSaved(); } });
    sel.value = selName || ''; sel.onchange = upd; ipxSel.onchange = () => { const k = s.skills.find(x => x.name === sel.value); if (k && canEd) { k.ipx = Number(ipxSel.value); sheetSaved(); } };
    const log = (s.ipLog || []).slice(-5).reverse();
    const box = el('div', { class: 'box ipbox' }, el('h3', { text: '⭐ IMPROVEMENT POINTS' }),
      el('div', { class: 'row', style: 'flex-wrap:wrap;gap:10px;align-items:center' }, el('div', { class: 'ipnum' }, el('b', { text: String(ip) }), el('span', { class: 'dim', text: ' IP to spend' })),
        canEd ? el('div', { class: 'row', style: 'gap:5px;flex-wrap:wrap' }, sel, ipxSel, el('span', { class: 'dim', text: 'cost' }), costEl, raise) : null,
        isGM() ? el('button', { class: 'small', text: '+ AWARD IP', onclick: () => openIpAward([s.id]) }) : null),
      el('div', { class: 'dim', style: 'font-size:.7rem;margin-top:4px', text: 'Raising a skill costs its current level × 10 IP (at least 10), times its difficulty. The DM awards IP after sessions.' }),
      log.length ? el('div', { class: 'iplog' }, ...log.map(x => el('div', { text: (x.n > 0 ? '+' : '') + x.n + ' · ' + x.why }))) : null);
    upd(); return box;
  }
  function openIpAward(pre) {
    if (!isGM()) return; const { m, close } = subModal('⭐ Award Improvement Points');
    const pcs = Object.values(S.sheets).filter(x => x.ownerId).concat(Object.values(S.sheets).filter(x => !x.ownerId && (pre || []).includes(x.id)));
    const checks = pcs.map(x => el('input', { type: 'checkbox', checked: !pre || !pre.length || pre.includes(x.id), value: x.id }));
    const amt = el('input', { type: 'number', value: 10, style: 'width:80px' }), why = el('input', { placeholder: 'What for? (e.g. finished the job, great roleplay)', style: 'width:100%' });
    m.append(el('div', { class: 'col', style: 'gap:4px' }, ...pcs.map((x, i) => el('label', { class: 'row' }, checks[i], x.name + ' (' + (Number(x.ip) || 0) + ' IP)'))),
      el('div', { class: 'row', style: 'margin-top:8px' }, el('label', { text: 'IP each' }), amt), why,
      el('div', { class: 'dim', style: 'font-size:.72rem;margin-top:4px', text: 'Rough guide: 1–3 for a normal session, 4–6 for a big one, plus extra for good play or for using a skill a lot.' }),
      el('div', { class: 'row', style: 'margin-top:10px' }, el('div', { class: 'grow' }), el('button', { class: 'ghost', text: 'Cancel', onclick: close }),
        el('button', { class: 'primary', text: 'AWARD', onclick: () => { const ids = checks.filter(c => c.checked).map(c => c.value); if (!ids.length) return toast('Pick someone', true); request({ type: 'ip.award', sheetIds: ids, amount: Number(amt.value) || 0, reason: why.value }); close(); } })));
  }

  // ================= LIFEPATH (sheet → Notes tab) =================
  const LP = {
    clothes: ['biker leathers', 'blue jeans', 'a corporate suit', 'a jumpsuit', 'a miniskirt', 'high fashion', 'camo', 'plain everyday clothes', 'as little as possible', 'bag-lady chic'],
    hair: ['a mohawk', 'long and ratty hair', 'short spiked hair', 'wild hair everywhere', 'a shaved head', 'striped hair', 'dyed hair', 'neat short hair', 'short curly hair', 'long straight hair'],
    affect: ['tattoos', 'mirrorshades', 'ritual scars', 'spiked gloves', 'nose rings', 'lots of earrings', 'long fingernails', 'spike-heeled boots', 'strange contact lenses', 'fingerless gloves'],
    origin: ['Anglo-American', 'African', 'Japanese / Korean', 'Central European / Russian', 'Pacific Islander', 'Chinese / Southeast Asian', 'Black American', 'Hispanic American', 'Central / South American', 'European'],
    rank: ['corporate executives', 'corporate managers', 'corporate technicians', 'a nomad pack', 'a pirate fleet', 'a gang family', 'a crime lord\'s household', 'the combat-zone poor', 'the urban homeless', 'an arcology family'],
    parents: ['died in a war', 'died in an accident', 'were murdered', 'were wiped from your memory', 'were never known to you', 'are in hiding to protect you', 'left you with relatives', 'left you to grow up on the street', 'gave you up for adoption', 'sold you'],
    famBad: ['lost everything through betrayal', 'lost everything through bad management', 'were exiled or driven from home', 'were imprisoned (you got away)', 'vanished, and you are the only one left', 'were murdered (you survived)', 'are tangled in a long conspiracy', 'are scattered to the winds', 'are cursed with a family feud', 'left you a family debt to pay'],
    child: ['on the street with no adults around', 'in a safe corporate suburb', 'with a nomad pack, town to town', 'in a decaying once-rich neighbourhood', 'in a guarded corporate zone', 'in the middle of the combat zone', 'in a small town far from the city', 'in a huge arcology', 'with a sea-pirate pack', 'on a corporate farm or research site'],
    sibFeel: ['dislikes you', 'likes you', 'is neutral about you', 'worships you', 'hates you'],
    trait: ['shy and secretive', 'rebellious, antisocial and violent', 'arrogant, proud and aloof', 'moody, rash and headstrong', 'picky, fussy and nervous', 'stable and serious', 'silly and scatterbrained', 'sneaky and deceptive', 'intellectual and detached', 'friendly and outgoing'],
    person: ['a parent', 'a brother or sister', 'a lover', 'a friend', 'yourself', 'a pet', 'a teacher or mentor', 'a public figure', 'a personal hero', 'no one'],
    value: ['money', 'honour', 'your word', 'honesty', 'knowledge', 'vengeance', 'love', 'power', 'having a good time', 'friendship'],
    people: ['neutral', 'all right, mostly', 'wonderful', 'tools to use', 'each one worth something', 'obstacles in your way', 'not to be trusted', 'better wiped out', 'wonderful'],
    thing: ['a weapon', 'a tool', 'a piece of clothing', 'a photograph', 'a book or diary', 'a recording', 'a musical instrument', 'a piece of jewellery', 'a toy', 'a letter'],
    bad: () => pick(['Money trouble: lost ' + d10() * 100 + ' eb (or owe it)', 'Locked up for ' + rint(1, 6) + ' months', 'A bad illness or addiction', 'Betrayed by someone close', 'A bad accident: badly scarred or months in hospital', 'Someone you loved was killed', 'Framed for a crime', 'Hunted by the law', 'Hunted by a corporation', 'A mental or physical breakdown']),
    good: () => pick(['Made a contact in a local gang', 'Came into ' + d10() * 100 + ' eb', 'Pulled off a big score', 'Found a teacher (pick up a new skill)', 'Found a mentor who looks out for you', 'A nomad pack took a liking to you', 'Made a friend on the police force', 'A boostergang owes you a favour', 'Found a combat teacher', 'Made a corporate contact']),
    friend: ['like a big brother or sister', 'a partner or co-worker', 'an old lover', 'an old enemy, now a friend', 'like a foster parent', 'a relative', 'a childhood friend you met again', 'someone who shares your interests'],
    enemyWho: ['an ex-friend', 'an ex-lover', 'a relative you fell out with', 'a childhood enemy', 'someone working for you', 'someone you work for', 'a partner or co-worker', 'a corporate exec', 'a government official', 'a boosterganger'],
    enemyWhy: ['one made the other lose face', 'one cost the other a lover, friend or relative', 'one humiliated the other', 'one called the other a coward', 'one deserted or betrayed the other', 'one turned down a job or romance', 'you just can\'t stand each other', 'you were rivals in love', 'one ruined the other\'s plans'],
    enemyDo: ['fly into a murderous rage', 'avoid them', 'stab them in the back', 'ignore them', 'rip into them with words'],
    love: ['A happy love affair', 'A tragic love affair: your lover died, vanished or was locked up', 'A love affair with problems (family, rivals, distance)', 'Fast affairs and hot dates, nothing serious']
  };
  function rollLifepath(name, age) {
    const out = [], A = Math.max(17, Math.min(60, age || 20));
    out.push('▓ LIFEPATH: ' + (name || 'Unknown') + ' (age ' + A + ')', '', 'STYLE: wears ' + pick(LP.clothes) + ', ' + pick(LP.hair) + ', known for ' + pick(LP.affect) + '.', 'ORIGIN: ' + pick(LP.origin) + '.', '');
    out.push('FAMILY: raised by ' + pick(LP.rank) + '.');
    out.push(d10() <= 6 ? 'Parents: both still alive.' : 'Parents: your parents ' + pick(LP.parents) + '.');
    out.push(d10() <= 6 ? 'Family status: your family ' + pick(LP.famBad) + '.' : 'Family status: they are doing all right.');
    out.push('Childhood: grew up ' + pick(LP.child) + '.');
    const ns = d10(); if (ns >= 8) out.push('Siblings: none, you are an only child.');
    else { out.push('Siblings (' + ns + '):'); for (let i = 0; i < ns; i++) out.push('  · ' + pick(['A brother', 'A sister']) + ', ' + pick(['older', 'younger', 'older', 'younger', 'a twin']) + ', who ' + pick(LP.sibFeel) + '.'); }
    out.push('', 'MOTIVATIONS: you are ' + pick(LP.trait) + '. You value ' + pick(LP.person) + ' above anyone, and ' + pick(LP.value) + ' above anything. People are ' + pick(LP.people) + '. Your most treasured thing is ' + pick(LP.thing) + '.', '', 'LIFE EVENTS:');
    for (let y = 17; y <= A; y++) {
      const r = d10(); let e;
      if (r <= 3) e = Math.random() < 0.5 ? 'BIG PROBLEM: ' + LP.bad() + '.' : 'BIG WIN: ' + LP.good() + '.';
      else if (r <= 6) e = Math.random() < 0.5 ? 'FRIEND: made a friend who is ' + pick(LP.friend) + '.' : 'ENEMY: ' + pick(LP.enemyWho) + ' (' + pick(LP.enemyWhy) + '). If you meet, they\'ll ' + pick(LP.enemyDo) + '.';
      else if (r <= 8) e = 'ROMANCE: ' + pick(LP.love) + '.';
      else e = 'Nothing much happened.';
      out.push('  Age ' + y + ': ' + e);
    }
    return out.join('\n');
  }
  function lifepathBox(s, canEd) {
    const ta = el('textarea', { disabled: !canEd, style: 'width:100%;min-height:' + (s.lifepath ? 220 : 60) + 'px', placeholder: 'No lifepath yet. Roll one, or write your own.', value: s.lifepath || '', onchange: e => { s.lifepath = e.target.value; saveSheetSoon(); } });
    return el('div', { class: 'box' }, el('h3', { text: '🧬 LIFEPATH' }),
      canEd ? el('div', { class: 'row', style: 'gap:6px;margin-bottom:6px;flex-wrap:wrap' }, el('button', { class: 'small pink', text: '🎲 ROLL LIFEPATH', onclick: () => subAsk('Roll a lifepath for ' + s.name, [{ label: 'Age (one life event a year from 17)', type: 'number', value: 20 }], v => { s.lifepath = rollLifepath(s.name, Number(v) || 20); sheetSaved(); }) }),
        s.lifepath ? el('button', { class: 'small', text: 'Copy into Notes', onclick: () => { s.notes = (s.notes ? s.notes + '\n\n' : '') + s.lifepath; sheetSaved(); toast('Copied into Notes'); } }) : null,
        el('span', { class: 'dim', style: 'font-size:.72rem', text: 'Style, family, motivations and a life event for every year past 16. Edit anything you like.' })) : null, ta);
  }

  // ================= RANDOM NPC GENERATOR =================
  const NPC_FIRST = ['Jax', 'Rook', 'Mara', 'Vex', 'Dex', 'Kira', 'Tano', 'Lio', 'Nyx', 'Bram', 'Sol', 'Ivy', 'Cruz', 'Zed', 'Rhea', 'Moss', 'Kat', 'Juno', 'Ozzy', 'Pike', 'Sasha', 'Ren', 'Quill', 'Tess', 'Bones', 'Ash', 'Dutch', 'Lux', 'Mako', 'Nova'];
  const NPC_LAST = ['Vance', 'Okafor', 'Reyes', 'Tanaka', 'Kowalski', 'Moreau', 'Singh', 'Duarte', 'Li', 'Haas', 'Ivanova', 'Byrne', 'Castillo', 'Nakamura', 'Osei', 'Petrov', 'Silva', 'Wolfe', 'Kade', 'Marsh'];
  const NPC_TYPES = {
    ganger: { label: 'Ganger', role: 'solo', st: { REF: 1, BODY: 1, COOL: 1 }, sk: { Handgun: 3, Brawling: 3, Melee: 2, Streetwise: 3, Intimidate: 2, Athletics: 2, 'Dodge & Escape': 2 }, w: ['Militech Arms Avenger', 'Dai Lung Streetmaster', 'Switchblade', 'Knife', 'Club'], ar: ['Heavy Leather Jacket', 'Kevlar T-Shirt'], cy: ['Cyberoptic', 'Biomonitor', 'Light Tattoo', 'Muscle and Bone Lace'], eb: [20, 200] },
    booster: { label: 'Boostergang member', role: 'solo', st: { REF: 1, COOL: 1, BODY: 1 }, sk: { Handgun: 3, Brawling: 4, Melee: 3, Streetwise: 2, Intimidate: 3, Athletics: 2 }, w: ['Dai Lung Cybermag 15', 'Federated Arms X-22', 'Kendachi Monoknife', 'Brass Knuckles'], ar: ['Heavy Leather Jacket', 'Light Armor Jacket'], cy: ['Ripper', 'Wolvers', 'Cyberoptic', 'Muscle and Bone Lace', 'Speedware', 'Neural Processor'], eb: [50, 400], cyN: [2, 4] },
    corpsec: { label: 'Corp security', role: 'corporate', st: { REF: 1, BODY: 1, INT: 0 }, sk: { Handgun: 4, Rifle: 3, Submachinegun: 3, 'Martial Arts': 2, Awareness: 4, Athletics: 2, 'Dodge & Escape': 3 }, w: ['Militech Arms Avenger', 'Arasaka Minami 10', 'Militech Ronin Light Assault', 'Stun Baton'], ar: ['Medium Armor Jacket', 'Flak Vest', 'Nylon Helmet'], cy: ['Cyberoptic', 'Interface Plugs', 'Neural Processor', 'Smartgun Link'], eb: [100, 500] },
    cop: { label: 'NCPD patrol', role: 'lawman', st: { REF: 1, COOL: 1 }, sk: { Handgun: 4, Rifle: 2, Shotgun: 3, Awareness: 4, Authority: 3, Driving: 3, Brawling: 2, Interrogation: 2 }, w: ['Militech Arms Avenger', 'Arasaka Rapid Assault Shotgun', 'Stun Baton'], ar: ['Light Armor Jacket', 'Kevlar Vest', 'Nylon Helmet'], cy: ['Cyberoptic', 'Biomonitor', 'Radio Link'], eb: [50, 300] },
    maxtac: { label: 'MaxTac officer', role: 'lawman', st: { REF: 3, BODY: 2, COOL: 2 }, sk: { Handgun: 6, Rifle: 6, Submachinegun: 5, 'Heavy Weapons': 4, 'Martial Arts': 4, Awareness: 6, Authority: 4, Athletics: 4, 'Dodge & Escape': 4 }, w: ['Militech Ronin Light Assault', 'Arasaka Rapid Assault Shotgun', 'Militech Arms Avenger', 'Kendachi Monokatana'], ar: ['Heavy Armor Jacket', 'Steel Helmet', 'Flak Pants'], cy: ['Sandevistan Speedware', 'Cyberoptic', 'Smartgun Link', 'Interface Plugs', 'Neural Processor', 'Muscle and Bone Lace', 'Subdermal Armor'], eb: [200, 1000], cyN: [3, 5], tier: 1 },
    fixer: { label: 'Fixer', role: 'fixer', st: { COOL: 2, INT: 1, ATTR: 1 }, sk: { Streetdeal: 6, Persuasion: 5, 'Human Perception': 4, Handgun: 3, Awareness: 4, Streetwise: 5, Intimidate: 3 }, w: ['Federated Arms X-9mm', 'Dai Lung Streetmaster'], ar: ['Armored Trenchcoat', 'Kevlar T-Shirt'], cy: ['Cyberaudio', 'Voice Stress Analyzer', 'Neural Processor', 'Chipware Socket'], eb: [500, 3000] },
    solo: { label: 'Solo / merc', role: 'solo', st: { REF: 2, BODY: 2, COOL: 1 }, sk: { 'Combat Sense': 5, Handgun: 5, Rifle: 5, Submachinegun: 4, 'Martial Arts': 3, Melee: 3, Awareness: 5, Athletics: 4, 'Dodge & Escape': 4, Stealth: 3 }, w: ['Militech Ronin Light Assault', 'Militech Arms Avenger', 'Kendachi Monoknife', 'Frag Grenade'], ar: ['Medium Armor Jacket', 'Nylon Helmet', 'Flak Pants'], cy: ['Cyberoptic', 'Smartgun Link', 'Interface Plugs', 'Neural Processor', 'Muscle and Bone Lace', 'Speedware', 'Subdermal Armor', 'Cyberarm'], eb: [200, 1500], cyN: [2, 5] },
    nomad: { label: 'Nomad', role: 'nomad', st: { BODY: 1, REF: 1 }, sk: { Driving: 6, Rifle: 3, Shotgun: 3, Brawling: 3, Melee: 2, 'Wilderness Survival': 4, 'Basic Tech': 3, Awareness: 3 }, w: ['Arasaka Rapid Assault Shotgun', 'Militech Arms Avenger', 'Knife'], ar: ['Heavy Leather Jacket', 'Light Armor Jacket'], cy: ['Cyberoptic', 'Interface Plugs', 'Biomonitor'], eb: [50, 400] },
    medtech: { label: 'Street medtech', role: 'medtech', st: { TECH: 2, INT: 1, COOL: 1 }, sk: { 'Medical Tech': 6, 'First Aid': 6, Diagnose: 5, Pharmaceuticals: 4, Handgun: 2, Awareness: 3 }, w: ['Federated Arms X-22'], ar: ['Kevlar T-Shirt'], cy: ['Cyberoptic', 'Nasal Filters', 'Biomonitor'], eb: [100, 800] },
    psycho: { label: 'Cyberpsycho', role: 'solo', st: { REF: 3, BODY: 3, COOL: 2, EMP: -4 }, sk: { Handgun: 5, Rifle: 5, 'Heavy Weapons': 4, 'Martial Arts': 5, Melee: 5, Athletics: 5, Intimidate: 6, 'Dodge & Escape': 4 }, w: ['Militech Ronin Light Assault', 'Kendachi Monokatana', 'Frag Grenade'], ar: ['Heavy Armor Jacket', 'Steel Helmet'], cy: ['Sandevistan Speedware', 'Wolvers', 'Cyberarm', 'Cyberleg', 'Subdermal Armor', 'Body Plating', 'Muscle and Bone Lace', 'Cyberoptic', 'Smartgun Link', 'Neural Processor'], eb: [0, 500], cyN: [5, 8], tier: 2 }
  };
  const NPC_TIERS = [['mook', 'Mook (easy)', 4, 6, 0.6], ['average', 'Average', 5, 7, 1], ['tough', 'Tough', 6, 8, 1.3], ['elite', 'Elite (boss)', 7, 10, 1.7]];
  function genNpc(typeKey, tierKey, idx) {
    const tp = NPC_TYPES[typeKey] || NPC_TYPES.ganger; const tier = NPC_TIERS.find(t => t[0] === tierKey) || NPC_TIERS[1];
    const s = N.blankSheet(null); s.armor = s.armor || []; s.weapons = s.weapons || []; s.cyberware = s.cyberware || []; s.role = tp.role; s.name = pick(NPC_FIRST) + ' ' + pick(NPC_LAST); s.handle = tp.label + (idx ? ' ' + idx : '');
    for (const k of N.STATS) s.stats[k].base = Math.max(2, Math.min(10, rint(tier[2], tier[3]) + (tp.st[k] || 0)));
    for (const [n, v] of Object.entries(tp.sk)) { const val = Math.max(1, Math.min(10, Math.round(v * tier[4]) + rint(-1, 1))); const k = s.skills.find(x => x.name.toLowerCase() === n.toLowerCase()); if (k) k.value = val; else s.skills.push({ name: n, stat: n === 'Medical Tech' || n === 'First Aid' || n === 'Basic Tech' ? 'TECH' : 'REF', value: val }); }
    const nW = tierKey === 'mook' ? 1 : rint(1, 2); const pool = tp.w.slice().sort(() => Math.random() - 0.5);
    for (const wn of pool.slice(0, nW + (tierKey === 'elite' ? 1 : 0))) { const it = CAT.weapons.find(x => x.name.toLowerCase() === wn.toLowerCase()) || CAT.weapons.find(x => x.name.toLowerCase().includes(wn.toLowerCase().split(' ')[0])); if (!it) continue;
      s.weapons.push({ name: it.name, type: it.type, wa: it.wa, damage: it.dmg, rof: it.rof, shots: it.shots, range: it.range, rel: 'ST', skill: N.weaponSkill(it.type), cost: it.cost, notes: [it.ammo, it.desc].filter(Boolean).join(' · '), left: parseInt(it.shots, 10) || 0, mags: it.shots ? 2 : 0 }); }
    const arN = tierKey === 'mook' ? 1 : tierKey === 'elite' ? tp.ar.length : rint(1, tp.ar.length);
    for (const an of tp.ar.slice(0, arN)) { const a = N.ARMOR_CATALOG.find(x => x[0] === an); if (a) s.armor.push({ name: a[0], sp: a[1], covers: N.coversToLocs(a[2]), on: true, dmg: {} }); }
    const [c0, c1] = tp.cyN || [0, 2]; const nC = Math.max(0, Math.round(rint(c0, c1) * (tier[4] > 1 ? 1.2 : tier[4] < 1 ? 0.6 : 1)));
    for (const cn of tp.cy.slice().sort(() => Math.random() - 0.5).slice(0, nC)) { const it = CAT.cyber.find(x => x.name.toLowerCase().startsWith(cn.toLowerCase())) || CAT.cyber.find(x => x.name.toLowerCase().includes(cn.toLowerCase().split(' ')[0])); if (!it) continue;
      s.cyberware.push({ name: it.name, hl: String(it.hl || ''), cost: it.cost || 0, cat: CAT_MAP[it.cat] || 'Other', loc: it.loc || '', state: 'installed', on: true, notes: it.desc || '' }); }
    s.eddies = rint(tp.eb[0], tp.eb[1]); s.notes = 'Random ' + tp.label + ' (' + tier[1] + ').' + (typeKey === 'psycho' ? ' Humanity gone: attacks anything that moves.' : '');
    if (typeKey === 'psycho') s.humanityOther = 200;
    return s;
  }
  function npcGenRow(count, place, hide) {
    const typ = el('select', null, ...Object.entries(NPC_TYPES).map(([k, t]) => el('option', { value: k, text: t.label })));
    const tier = el('select', null, ...NPC_TIERS.map(t => el('option', { value: t[0], text: t[1], selected: t[0] === 'average' })));
    const go = () => { const n = Math.max(1, Math.min(12, Number(count.value) || 1));
      for (let i = 1; i <= n; i++) { const s = genNpc(typ.value, tier.value, n > 1 ? i : 0); if (typeof syncCyberArmor === 'function') syncCyberArmor(s); request({ type: 'sheet.upsert', sheet: s }); if (place.checked && activeMap()) placeToken({ name: s.handle || s.name, color: '#ff2a6d', sheetId: s.id, hidden: hide.checked }); }
      toast('Made ' + n + ' random ' + NPC_TYPES[typ.value].label + (n > 1 ? 's' : '') + (place.checked && activeMap() ? ' on the map' : ' (in Sheets)')); };
    return el('div', { class: 'npcgen' }, el('b', { text: '🎲 RANDOM NPC' }), typ, tier, el('button', { class: 'small pink', text: 'GENERATE', onclick: go }),
      el('span', { class: 'dim', style: 'font-size:.72rem', text: 'Random name, stats, skills, gear, armor and chrome. Uses "How many" and the boxes below.' }));
  }

  // ================= VEHICLE CHASE =================
  let chaseWin = null;
  function openChase() {
    const m0 = modal('🚗 CHASE.exe: vehicle chase', true); const body = el('div'); m0.append(body); let last = '';
    const draw = () => {
      const c = S.chase; const key = JSON.stringify(c || null) + JSON.stringify(Object.values(S.sheets).map(s => (s.vehicles || []).map(v => v.sdp)));
      if (key === last) return; last = key; body.textContent = ''; const gm = isGM();
      const vehOf = car => { const sh = S.sheets[car.sheetId]; return sh && sh.vehicles && sh.vehicles[car.vIdx]; };
      if (!c || !c.cars) {
        body.append(el('p', { class: 'dim', text: gm ? 'Set up a chase: add the vehicles (from character sheets → Vehicles tab), pick who drives and who is running or chasing, then start. Each round every driver rolls 1d10 + REF + their driving skill + the vehicle\'s maneuver against a difficulty you pick.' : 'No chase right now. The DM sets one up.' }));
        if (gm) body.append(el('button', { class: 'pink', text: '+ NEW CHASE', onclick: () => request({ type: 'chase.set', chase: { on: false, round: 1, escape: 100, cars: [], log: [] } }) }));
        return;
      }
      if (gm) { // set-up
        const owners = Object.values(S.sheets).filter(s => (s.vehicles || []).length);
        const osel = el('select', null, ...owners.map(s => el('option', { value: s.id, text: s.name })));
        const vsel = el('select'); const fillV = () => { const s = S.sheets[osel.value]; vsel.textContent = ''; (s ? s.vehicles : []).forEach((v, i) => vsel.append(el('option', { value: i, text: v.name + ' (' + v.mph + 'mph, SDP ' + v.sdp + ')' }))); }; const dsel = el('select', null, ...Object.values(S.sheets).map(s => el('option', { value: s.id, text: s.name })));
        osel.onchange = () => { fillV(); dsel.value = osel.value; }; fillV(); dsel.value = osel.value;
        const side = el('select', null, el('option', { value: 'run', text: 'Running away' }), el('option', { value: 'chase', text: 'Chasing' }));
        const esc = el('input', { type: 'number', value: c.escape, style: 'width:80px', onchange: e => request({ type: 'chase.set', chase: Object.assign({}, c, { escape: Number(e.target.value) || 100 }) }) });
        body.append(el('div', { class: 'box' }, el('h3', { text: 'SET UP (DM)' }),
          owners.length ? el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' }, el('label', { text: 'Vehicle of' }), osel, vsel, el('label', { text: 'Driver' }), dsel, side,
            el('button', { class: 'small primary', text: '+ ADD', onclick: () => { const v = S.sheets[osel.value] && S.sheets[osel.value].vehicles[Number(vsel.value)]; if (!v) return; const drv = S.sheets[dsel.value];
              request({ type: 'chase.set', chase: Object.assign({}, c, { cars: c.cars.concat([{ id: N.uid(), sheetId: osel.value, vIdx: Number(vsel.value), driverId: dsel.value, side: side.value, pos: side.value === 'run' ? 30 : 0, label: v.name + ' (' + (drv ? drv.name : '?') + ')' }]) }) }); } }))
            : el('div', { class: 'dim', text: 'Nobody owns a vehicle yet: add one in a sheet\'s Vehicles tab.' }),
          el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px;margin-top:8px' }, el('label', { text: 'Escape when the gap reaches' }), esc, el('span', { class: 'dim', text: 'm' }), el('div', { class: 'grow' }),
            el('button', { class: 'small' + (c.on ? '' : ' pink'), text: c.on ? '■ PAUSE' : '▶ START', onclick: () => request({ type: 'chase.set', chase: Object.assign({}, c, { on: !c.on }), announce: c.on ? '' : 'A chase begins!' }) }),
            el('button', { class: 'small', text: 'NEXT ROUND', onclick: () => request({ type: 'chase.set', chase: Object.assign({}, c, { round: c.round + 1, log: c.log.concat(['— Round ' + (c.round + 1) + ' —']) }) }) }),
            el('button', { class: 'small', text: 'RESET POSITIONS', onclick: () => request({ type: 'chase.set', chase: Object.assign({}, c, { round: 1, cars: c.cars.map(x => Object.assign({}, x, { pos: x.side === 'run' ? 30 : 0, out: false, last: '' })), log: [] }) }) }),
            el('button', { class: 'small xbtn', text: 'END CHASE', onclick: () => request({ type: 'chase.set', chase: null }) }))));
      }
      // the track
      const all = c.cars.map(x => x.pos); const lo = Math.min(0, ...all), hi = Math.max(c.escape, ...all) + 10;
      const track = el('div', { class: 'box' }, el('h3', { text: 'ROUND ' + c.round + (c.on ? '' : ' · paused') }), el('div', { class: 'dim', style: 'margin-bottom:6px', text: N.chaseStatus(c) || 'Add vehicles to start.' }));
      for (const car of c.cars) {
        const v = vehOf(car); const drv = S.sheets[car.driverId]; const pct = (car.pos - lo) / (hi - lo) * 100;
        const dvSel = el('select', null, ...N.CHASE_DV.map(([n, d]) => el('option', { value: d, text: n + ' (' + d + ')', selected: d === 15 })));
        const canRoll = c.on && !car.out && drv && canEditSheet(drv);
        track.append(el('div', { class: 'chaserow' + (car.out ? ' out' : '') + (car.side === 'run' ? ' run' : '') },
          el('div', { class: 'chasehead' }, el('b', { text: (car.side === 'run' ? '🏃 ' : '🚓 ') + car.label }),
            el('span', { class: 'dim', text: v ? ' ' + v.mph + 'mph · man ' + (v.man >= 0 ? '+' : '') + (v.man || 0) + ' · SDP ' + v.sdp + '/' + v.sdpMax + ' · SP ' + v.sp + ' · ' + N.vehSkill(v) : ' (vehicle missing)' }), car.out ? el('span', { class: 'tag warn', text: ' OUT' }) : null),
          el('div', { class: 'lane' }, el('div', { class: 'car', style: 'left:' + pct + '%', text: car.pos + 'm' })),
          el('div', { class: 'row', style: 'gap:5px;flex-wrap:wrap' }, canRoll ? dvSel : null, canRoll ? el('button', { class: 'small primary', text: '🎲 ROLL', onclick: () => request({ type: 'chase.roll', carId: car.id, dv: Number(dvSel.value) }) }) : null,
            v && drv && (gm || (S.sheets[car.sheetId] || {}).ownerId) ? el('button', { class: 'small', text: '💥 DAMAGE', onclick: () => subAsk('Damage to ' + v.name, [{ label: 'Damage (number or dice like 4d6)', value: '' }], d => { if (d) request({ type: 'chase.hit', sheetId: car.sheetId, vIdx: car.vIdx, dmg: d }); }) }) : null,
            gm ? el('button', { class: 'small ghost', text: 'Remove', onclick: () => request({ type: 'chase.set', chase: Object.assign({}, c, { cars: c.cars.filter(x => x.id !== car.id) }) }) }) : null,
            car.last ? el('span', { class: 'dim', style: 'font-size:.72rem', text: car.last }) : null)));
      }
      body.append(track);
      // crash / ram helper
      const spd = el('input', { type: 'number', value: 60, style: 'width:70px' }), wt = el('select', null, ...[['Very light', 0.5], ['Light (a person)', 1], ['Medium (a bike)', 2], ['Heavy (a car)', 3], ['Very heavy (a truck)', 4]].map(([n, k]) => el('option', { value: k, text: n + ' ×' + k, selected: k === 3 })));
      const res = el('b'); const calc = () => { const dice = Math.max(1, Math.round((Number(spd.value) || 0) / 20 * Number(wt.value))); res.textContent = dice + 'd6 (occupants take half)'; }; spd.oninput = calc; wt.onchange = calc; calc();
      body.append(el('div', { class: 'box' }, el('h3', { text: 'CRASH / RAM DAMAGE' }), el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' }, el('label', { text: 'Speed (mph)' }), spd, el('label', { text: 'Hit by' }), wt, el('span', { text: '→' }), res,
        el('button', { class: 'small', text: '🎲 Roll it', onclick: () => rollReq(res.textContent.split(' ')[0], 'Crash / ram damage') }))));
      if (c.log.length) body.append(el('div', { class: 'box' }, el('h3', { text: 'CHASE LOG' }), el('div', { class: 'chaselog' }, ...c.log.slice().reverse().map(t => el('div', { text: t })))));
    };
    draw(); clearInterval(chaseWin); chaseWin = setInterval(() => { if (!document.body.contains(body)) return clearInterval(chaseWin); draw(); }, 600);
  }

  // ================= SESSION LOG =================
  let logWin = null;
  const LOG_ICON = { roll: '🎲', combat: '⚔', money: '💰', medical: '🩺', ip: '⭐', chase: '🚗', other: '•' };
  function openSessionLog() {
    const m0 = modal('📜 SESSION LOG', true); const body = el('div'); m0.append(body); let last = '', sid = null, kind = 'all', q = '';
    const draw = (force) => {
      const log = S.log || [], ss = S.sessions || []; const key = log.length + '|' + JSON.stringify(ss) + '|' + sid + kind + q;
      if (key === last && !force) return; last = key; const gm = isGM(); body.textContent = '';
      if (sid === null) sid = ss.length ? ss[ss.length - 1].id : '';
      const sess = ss.find(x => x.id === sid);
      const ssel = el('select', { onchange: e => { sid = e.target.value; draw(true); } }, el('option', { value: '*', text: 'Everything', selected: sid === '*' }), el('option', { value: '', text: 'Before the first session', selected: sid === '' }),
        ...ss.map(x => el('option', { value: x.id, text: x.title + ' · ' + new Date(x.start).toLocaleDateString(), selected: x.id === sid })));
      body.append(el('div', { class: 'row', style: 'flex-wrap:wrap;gap:6px' }, ssel,
        gm ? el('button', { class: 'small pink', text: '▶ START NEW SESSION', onclick: () => subAsk('New session', [{ label: 'Title', value: 'Session ' + (ss.length + 1) }], t => { request({ type: 'log.session', title: t }); sid = null; setTimeout(() => draw(true), 300); }) }) : null,
        gm ? el('button', { class: 'small', text: '⭐ AWARD IP', onclick: () => openIpAward() }) : null,
        el('div', { class: 'grow' }),
        el('button', { class: 'small', text: '⬇ EXPORT', onclick: () => { const rows = filtered(); const txt = (sess ? '# ' + sess.title + '\n' + (sess.recap ? '\n' + sess.recap + '\n' : '') + '\n' : '') + rows.map(e => new Date(e.t).toLocaleString() + '  [' + e.k + ']  ' + e.txt).join('\n'); const b = new Blob([txt], { type: 'text/plain' }); const a = el('a', { href: URL.createObjectURL(b), download: (sess ? sess.title : 'session-log').replace(/[^\w-]+/g, '_') + '.txt' }); document.body.append(a); a.click(); a.remove(); } }),
        gm ? el('button', { class: 'small ghost danger', text: 'Clear log', onclick: () => { if (confirm('Clear the whole session log and all sessions?')) request({ type: 'log.clear' }); } }) : null));
      if (sess) { const rec = el('textarea', { disabled: !gm, style: 'width:100%;min-height:90px', placeholder: gm ? 'Recap for the players: what happened, loose ends, who owes who…' : 'The DM hasn\'t written a recap yet.', value: sess.recap || '', onchange: e => request({ type: 'log.recap', id: sess.id, recap: e.target.value }) });
        body.append(el('div', { class: 'box', style: 'margin-top:8px' }, el('h3', { text: '📝 RECAP · ' + sess.title }), rec)); }
      const chips = el('div', { class: 'row', style: 'gap:4px;flex-wrap:wrap;margin:8px 0' }, ...['all'].concat(N.LOG_KINDS).map(k => el('button', { class: 'small' + (kind === k ? ' primary' : ''), text: (LOG_ICON[k] || '') + ' ' + (k === 'all' ? 'All' : k), onclick: () => { kind = k; draw(true); } })),
        el('input', { placeholder: 'Search…', value: q, style: 'width:160px', oninput: e => { q = e.target.value; clearTimeout(logWin && logWin.qt); setTimeout(() => draw(true), 250); } }));
      body.append(chips);
      const rows = filtered();
      body.append(rows.length ? el('div', { class: 'logrows' }, ...rows.slice(-400).reverse().map(e => el('div', { class: 'logrow k-' + e.k }, el('span', { class: 'when', text: new Date(e.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }), el('span', { text: (LOG_ICON[e.k] || '•') + ' ' }), el('span', { text: e.txt }), e.gm ? el('span', { class: 'tag', text: ' DM only' }) : null)))
        : el('div', { class: 'pan-empty', text: 'Nothing logged here yet. Rolls, attacks, healing, purchases, IP and chases are recorded automatically.' }));
      function filtered() { const ql = q.toLowerCase(); return (S.log || []).filter(e => (sid === '*' || (e.sid || '') === sid) && (kind === 'all' || e.k === kind) && (!ql || e.txt.toLowerCase().includes(ql))); }
    };
    draw(true); clearInterval(logWin); logWin = setInterval(() => { if (!document.body.contains(body)) return clearInterval(logWin); if (!body.contains(document.activeElement)) draw(); }, 800);
  }

  // new desk apps
  { const _deskApps = deskApps; deskApps = function () { const list = _deskApps(); const add = [['CHASE.exe: vehicle chases', 'CHASE', 'car', 'var(--t)', () => openChase()], ['SESSION.log: what happened, recaps, IP', 'LOG', 'log', 'var(--s)', () => openSessionLog()]]; list.splice(4, 0, ...add); return list; }; }
  window.__nctTest = { req: r => request(r), state: () => S, tool: () => tool };
