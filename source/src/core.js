/* ===== Night City Table — core game logic (no DOM) ===== */
(function (root) {
  'use strict';

  // ---------- utils ----------
  function rnd(n) { // uniform 1..n
    const g = (root.crypto && root.crypto.getRandomValues) ? root.crypto : null;
    if (g) { const a = new Uint32Array(1); const lim = Math.floor(0x100000000 / n) * n; let v; do { g.getRandomValues(a); v = a[0]; } while (v >= lim); return (v % n) + 1; }
    return Math.floor(Math.random() * n) + 1;
  }
  function uid(len) { const c = 'abcdefghijkmnpqrstuvwxyz23456789'; let s = ''; for (let i = 0; i < (len || 10); i++) s += c[rnd(c.length) - 1]; return s; }
  function code(len) { const c = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; for (let i = 0; i < (len || 6); i++) s += c[rnd(c.length) - 1]; return s; }
  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function clamp(v, a, b) { v = Number(v); if (!isFinite(v)) v = (a <= 0 && b >= 0) ? 0 : a; return Math.max(a, Math.min(b, v)); } // missing numbers become 0 when 0 is allowed
  function str(v, max) { return String(v == null ? '' : v).slice(0, max || 200); }
  function isImg(u) { return typeof u === 'string' && (u.startsWith('data:image/') || u.startsWith('https://')); }

  // ---------- CP2020 rules data ----------
  const STATS = ['INT', 'REF', 'TECH', 'COOL', 'ATTR', 'LUCK', 'MA', 'BODY', 'EMP'];
  const SKILLS_BY_STAT = {
    ATTR: ['Personal Grooming', 'Wardrobe & Style'],
    BODY: ['Endurance', 'Strength Feat', 'Swimming'],
    COOL: ['Interrogation', 'Intimidate', 'Oratory', 'Resist Torture/Drugs', 'Streetwise'],
    EMP: ['Human Perception', 'Interview', 'Leadership', 'Seduction', 'Social', 'Persuasion & Fast Talk', 'Perform'],
    INT: ['Accounting', 'Anthropology', 'Awareness/Notice', 'Biology', 'Botany', 'Chemistry', 'Composition', 'Diagnose Illness', 'Education & Gen. Knowledge', 'Expert', 'Gamble', 'Geology', 'Hide/Evade', 'History', 'Know Language', 'Library Search', 'Mathematics', 'Physics', 'Programming', 'Shadow/Track', 'Stock Market', 'System Knowledge', 'Teaching', 'Wilderness Survival', 'Zoology'],
    REF: ['Archery', 'Athletics', 'Brawling', 'Dance', 'Dodge & Escape', 'Driving', 'Fencing', 'Handgun', 'Heavy Weapons', 'Martial Arts', 'Melee', 'Motorcycle', 'Operate Hvy. Machinery', 'Pilot (Gyro)', 'Pilot (Fixed Wing)', 'Pilot (Dirigible)', 'Pilot (Vec. Thrust)', 'Rifle', 'Stealth', 'Submachinegun'],
    TECH: ['Aero Tech', 'AV Tech', 'Basic Tech', 'Cryotank Operation', 'Cyberdeck Design', 'Cybertech', 'Demolitions', 'Disguise', 'Electronics', 'Electronic Security', 'First Aid', 'Forgery', 'Gyro Tech', 'Paint or Draw', 'Photo & Film', 'Pharmaceuticals', 'Pick Lock', 'Pick Pocket', 'Play Instrument', 'Weaponsmith']
  };
  const SKILL_STAT = {};
  for (const s in SKILLS_BY_STAT) for (const n of SKILLS_BY_STAT[s]) SKILL_STAT[n.toLowerCase()] = s;
  const ROLES = {
    solo: { label: 'Solo', ability: 'Combat Sense', stat: '' },
    rocker: { label: 'Rockerboy', ability: 'Charismatic Leadership', stat: 'COOL' },
    netrunner: { label: 'Netrunner', ability: 'Interface', stat: 'INT' },
    media: { label: 'Media', ability: 'Credibility', stat: 'INT' },
    nomad: { label: 'Nomad', ability: 'Family', stat: 'INT' },
    fixer: { label: 'Fixer', ability: 'Streetdeal', stat: 'COOL' },
    cop: { label: 'Cop', ability: 'Authority', stat: 'COOL' },
    corp: { label: 'Corporate', ability: 'Resources', stat: 'INT' },
    techie: { label: 'Techie', ability: 'Jury Rig', stat: 'TECH' },
    medtech: { label: 'Medtechie', ability: 'Medical Tech', stat: 'TECH' }
  };
  const LOCS = [['head', 'Head', '1'], ['torso', 'Torso', '2-4'], ['rArm', 'R. Arm', '5'], ['lArm', 'L. Arm', '6'], ['rLeg', 'R. Leg', '7-8'], ['lLeg', 'L. Leg', '9-0']];
  // weapon type -> skill
  function weaponSkill(type) {
    const t = String(type || '').toLowerCase();
    if (/pistol|handgun/.test(t)) return 'Handgun';
    if (/smg|submachine/.test(t)) return 'Submachinegun';
    if (/rifle|shotgun|carbine|assault|sniper/.test(t)) return 'Rifle';
    if (/heavy|launcher|cannon|grenade|flamethrower|lmg|mg/.test(t)) return 'Heavy Weapons';
    if (/bow|archery|crossbow/.test(t)) return 'Archery';
    if (/fenc|sword|katana/.test(t)) return 'Fencing';
    if (/melee|knife|club|blade|axe|baton|chain|monokat/.test(t)) return 'Melee';
    if (/brawl|fist|unarmed/.test(t)) return 'Brawling';
    return 'Handgun';
  }

  function blankSheet(ownerId) {
    const stats = {}; for (const s of STATS) stats[s] = { base: 5, mod: 0, cyber: 0 };
    const skills = [];
    for (const st in SKILLS_BY_STAT) for (const n of SKILLS_BY_STAT[st]) skills.push({ name: n, stat: st, value: 0 });
    skills.sort((a, b) => a.name.localeCompare(b.name));
    return {
      id: uid(), ownerId: ownerId || null, name: 'New Character', handle: '', role: 'solo', portrait: '',
      stats, skills, specialAbility: 0, humanity: 50, humanityOther: 0, damage: 0,
      sp: { head: 0, torso: 0, rArm: 0, lArm: 0, rLeg: 0, lLeg: 0 },
      weapons: [], cyberware: [], gear: [], eddies: 0, rep: 0, notes: '', source: null, updatedAt: Date.now(),
      macros: [], mods: DEFAULT_MODS.map(m => Object.assign({ id: uid() }, m, { on: false }))
    };
  }

  // ready-made roll modifiers (Cyberpunk 2020 combat), switched on/off per character
  const DEFAULT_MODS = [
    { name: 'Aiming', value: '+1', applies: 'hit' }, { name: 'Smartgun link', value: '+2', applies: 'hit' }, { name: 'Laser sight', value: '+1', applies: 'hit' },
    { name: 'Target immobile', value: '+4', applies: 'hit' }, { name: 'Ambush', value: '+5', applies: 'hit' }, { name: 'Running', value: '-3', applies: 'hit' },
    { name: 'Fast draw', value: '-3', applies: 'hit' }, { name: 'Called shot', value: '-4', applies: 'hit' }, { name: 'Off hand', value: '-3', applies: 'hit' },
    { name: 'Blinded / smoke', value: '-3', applies: 'hit' }, { name: 'Large target', value: '+4', applies: 'hit' }, { name: 'Target silhouetted', value: '+2', applies: 'hit' },
    { name: 'Smartgoggles', value: '+2', applies: 'hit' }, { name: 'Targeting scope', value: '+2', applies: 'hit' }, { name: 'Turret mounted', value: '+2', applies: 'hit' },
    { name: 'Target dodging', value: '-2', applies: 'hit' }, { name: 'Turning to face', value: '-2', applies: 'hit' },
    { name: 'Extra damage die', value: '+1d6', applies: 'dmg' }
  ];
  function strBonus(body) { return body <= 2 ? -2 : body <= 4 ? -1 : body <= 7 ? 0 : body <= 9 ? 1 : body === 10 ? 2 : body <= 12 ? 4 : body <= 14 ? 6 : 8; }
  function cleanModValue(v) {
    v = String(v == null ? '' : v).replace(/\s+/g, '').toLowerCase(); if (!v) return '+0';
    if (!/^[+-]/.test(v)) v = '+' + v;
    try { roll('0' + v); } catch (e) { return null; }
    return v.slice(0, 20);
  }
  // cyberware that is switched on can raise a stat (e.g. a cyberarm's BODY); capped at +10 total like the CYBER column
  function cyberStatBonus(sheet, s) { let t = 0; for (const c of sheet.cyberware || []) { if (!c || c.on === false || (c.state && c.state !== 'installed')) continue; if (c.bonus && c.bonus.stat === s) t += Number(c.bonus.v) || 0;
    for (const e of c.effects || []) if (e.stat === s) { if (e.k === 'boost') t += Number(e.v) || 0; else if (e.k === 'reduce') t -= Number(e.v) || 0; } } return t; }
  function cyberSet(sheet, s) { let v = null; for (const c of sheet.cyberware || []) { if (!c || c.on === false || (c.state && c.state !== 'installed')) continue; for (const e of c.effects || []) if (e.k === 'set' && e.stat === s) v = Number(e.v) || 0; } return v; }
  function statVal(sheet, s) { const v = sheet.stats && sheet.stats[s]; if (!v) return 0; const set = cyberSet(sheet, s); if (set !== null) return set; const cy = Math.max(-10, Math.min(10, (Number(v.cyber) || 0) + cyberStatBonus(sheet, s))); return (Number(v.base) || 0) + (Number(v.mod) || 0) + cy; }
  function woundInfo(dmg) {
    dmg = Number(dmg) || 0;
    if (dmg <= 0) return { label: 'Uninjured', level: -1 };
    if (dmg <= 4) return { label: 'Light', level: 0 };
    if (dmg <= 8) return { label: 'Serious', level: 1 };
    if (dmg <= 12) return { label: 'Critical', level: 2 };
    if (dmg >= 41) return { label: 'Dead', level: 99 };
    const m = Math.floor((dmg - 13) / 4);
    return { label: 'Mortal ' + m, level: 3 + m, mortal: m };
  }
  // effective stat after wound penalties
  // ---------- Humanity & EMP (2020: EMP × 10 Humanity; every full 10 points lost costs 1 EMP) ----------
  const CYBER_CATS = ['Fashionware', 'Neuralware', 'Cyberoptics', 'Cyberaudio', 'Cyberlimbs', 'Implants', 'Body armor & plating', 'Bioware', 'Weapons', 'Other'];
  function guessCyberCat(n) {
    n = String(n || '').toLowerCase();
    if (/neural|processor|plug|chip|kerenzikov|sandevistan|reflex|booster|interface|pain editor|tactile|vehicle link|smartgun link|olfactory|machine/.test(n)) return 'Neuralware';
    if (/optic|eye|lens|times square|targeting|thermo|low.?light|teleoptic|ir\b|anti.?dazzle|micro.?optic|image enhance/.test(n)) return 'Cyberoptics';
    if (/audio|ear|radio|phone|scrambler|bug detect|voice stress|amplified hearing|sound editor|wide band/.test(n)) return 'Cyberaudio';
    if (/\b(cyber)?(arms?|legs?|hands?|foot|feet|limbs?)\b/.test(n)) return 'Cyberlimbs';
    if (/plate|plating|subdermal|armou?r|skinweave|carapace/.test(n)) return 'Body armor & plating';
    if (/ripper|scratcher|wolvers|slice|claw|popup|pop.?up|spike|blade|gun\b/.test(n)) return 'Weapons';
    if (/bio(?!monitor)|gland|grafted|muscle|nanosurg|toxin binder|enhanced antibod|lace/.test(n)) return 'Bioware';
    if (/light tattoo|shift tac|chemskin|techhair|fashion/.test(n)) return 'Fashionware';
    if (/implant|pocket|contraceptive|nasal|gill|independent air|skinwatch|biomonitor/.test(n)) return 'Implants';
    return 'Other';
  }
  // ---------- SHOP & LIVING (starter values the DM can edit) ----------
  // cyberware: [name, sub-category, location, cost, HL]
  const SHOP_CYBER = [
    ['Neural link (processor)', 'Neuralware', 'Brain', 1000, '2d6'], ['Interface plugs', 'Neuralware', 'Head', 200, '1d6'], ['Smartgun link', 'Neuralware', 'Brain', 100, '2'],
    ['Chipware socket', 'Neuralware', 'Head', 200, '1'], ['Vehicle link', 'Neuralware', 'Brain', 300, '2'], ['Machine / tech link', 'Neuralware', 'Brain', 300, '2'],
    ['Kerenzikov boosted reflexes (+1 initiative)', 'Neuralware', 'Brain', 500, '1d6'], ['Kerenzikov boosted reflexes (+2 initiative)', 'Neuralware', 'Brain', 1000, '1d6'],
    ['Sandevistan speedware (+3 initiative)', 'Neuralware', 'Brain', 1600, '1d6'], ['Pain editor', 'Neuralware', 'Brain', 200, '2d6'], ['Tactile boost', 'Neuralware', 'Brain', 100, '2'],
    ['Cyberoptic (basic, per eye)', 'Cyberoptics', 'Eyes', 500, '2d6'], ['Infrared', 'Cyberoptics', 'Eyes', 200, '2'], ['Low-light', 'Cyberoptics', 'Eyes', 200, '2'],
    ['Thermograph', 'Cyberoptics', 'Eyes', 200, '2'], ['Teleoptics', 'Cyberoptics', 'Eyes', 150, '2'], ['Targeting scope', 'Cyberoptics', 'Eyes', 300, '1d6'],
    ['Anti-dazzle', 'Cyberoptics', 'Eyes', 200, '1'], ['Image enhancement', 'Cyberoptics', 'Eyes', 300, '1d6/2'], ['Times Square Marquee', 'Cyberoptics', 'Eyes', 300, '1'],
    ['Cyberaudio (basic)', 'Cyberaudio', 'Ears', 500, '2d6'], ['Radio link', 'Cyberaudio', 'Ears', 100, '2'], ['Phone link', 'Cyberaudio', 'Ears', 300, '2'],
    ['Scrambler', 'Cyberaudio', 'Ears', 100, '2'], ['Amplified hearing', 'Cyberaudio', 'Ears', 200, '1d6/2'], ['Voice stress analyzer', 'Cyberaudio', 'Ears', 200, '1d6/2'],
    ['Cyberarm (standard)', 'Cyberlimbs', 'Right arm', 3000, '2d6'], ['Cyberhand', 'Cyberlimbs', 'Right hand', 1000, '1d6'], ['Cyberleg (standard)', 'Cyberlimbs', 'Right leg', 2000, '2d6'],
    ['Rippers', 'Weapons', 'Right hand', 400, '2d6'], ['Wolvers', 'Weapons', 'Right hand', 600, '3d6'], ['Scratchers', 'Weapons', 'Right hand', 100, '2'],
    ['Big knucks', 'Weapons', 'Right hand', 100, '1d6/2'], ['Popup gun (cyberarm)', 'Weapons', 'Right arm', 400, '1d6/2'],
    ['Subdermal armor (SP 18)', 'Body armor & plating', 'Torso', 1200, '2d6'], ['Skinweave (SP 12)', 'Body armor & plating', 'Skin', 2000, '2d6'], ['Body plating (SP 25)', 'Body armor & plating', 'Torso', 2400, '4d6'],
    ['Muscle & bone lace (+2 BODY)', 'Bioware', 'Internal', 1500, '1d6'], ['Grafted muscle (+1 BODY)', 'Bioware', 'Internal', 1000, '1d6'], ['Nanosurgeons', 'Bioware', 'Internal', 2500, '1d6/2'],
    ['Toxin binders', 'Bioware', 'Internal', 200, '1d6/2'], ['Enhanced antibodies', 'Bioware', 'Internal', 150, '1d6/2'],
    ['Biomonitor', 'Implants', 'Internal', 100, '0'], ['Nasal filters', 'Implants', 'Head', 60, '1'], ['Independent air supply', 'Implants', 'Torso', 400, '1d6/2'], ['Contraceptive implant', 'Implants', 'Internal', 10, '0'],
    ['Light tattoo', 'Fashionware', 'Skin', 40, '0'], ['Techhair', 'Fashionware', 'Head', 200, '1'], ['Shift-tacts', 'Fashionware', 'Eyes', 200, '0'], ['Chemskin', 'Fashionware', 'Skin', 200, '0']];
  const SHOP_BONUS = { 'Muscle & bone lace (+2 BODY)': ['BODY', 2], 'Grafted muscle (+1 BODY)': ['BODY', 1] };
  // weapons: [name, type, WA, damage, shots, ROF, reliability, range, cost]
  const SHOP_WEAPONS = [
    ['Light pistol', 'Pistol', 0, '1d6+1', '10', '2', 'ST', '50', 150], ['Medium pistol', 'Pistol', 0, '2d6+1', '10', '2', 'VR', '50', 250], ['Heavy pistol', 'Pistol', 0, '3d6', '8', '2', 'ST', '50', 350],
    ['Very heavy pistol', 'Pistol', -1, '4d6+1', '8', '1', 'ST', '50', 450], ['Light SMG', 'SMG', 0, '1d6+2', '30', '25', 'ST', '150', 400], ['Medium SMG', 'SMG', 0, '2d6+3', '35', '30', 'ST', '150', 450],
    ['Heavy SMG', 'SMG', -1, '3d6', '40', '20', 'VR', '150', 500], ['Light assault rifle', 'Rifle', 0, '5d6', '35', '30', 'VR', '400', 450], ['Medium assault rifle', 'Rifle', 0, '5d6', '30', '30', 'ST', '400', 500],
    ['Heavy assault rifle', 'Rifle', 1, '6d6+2', '30', '30', 'VR', '400', 600], ['Sniper rifle', 'Rifle', 1, '6d6+2', '4', '1', 'VR', '800', 900], ['Pump shotgun', 'Shotgun', 0, '4d6', '10', '2', 'ST', '50', 450],
    ['Auto shotgun', 'Shotgun', -1, '4d6', '20', '10', 'ST', '50', 1700], ['Light machine gun', 'Heavy', 0, '6d6', '100', '20', 'VR', '500', 2000], ['Grenade launcher', 'Heavy', 0, '6d6', '6', '1', 'VR', '150', 1500],
    ['Knife', 'Melee', 0, '1d6', '', '1', 'VR', '1', 20], ['Club / bat', 'Melee', 0, '1d6', '', '1', 'VR', '1', 0], ['Sword', 'Melee', 0, '2d6+2', '', '1', 'VR', '1', 200],
    ['Monoknife', 'Melee', 1, '2d6', '', '1', 'VR', '1', 200], ['Monokatana', 'Melee', 1, '4d6', '', '1', 'VR', '1', 1000], ['Stun gun', 'Pistol', -1, 'Stun', '10', '1', 'ST', '10', 100]];
  // armor: [name, SP, covers (locations), cost]
  const SHOP_ARMOR = [['Heavy leather jacket', 4, 'torso,rArm,lArm', 50], ['Kevlar T-shirt / vest', 10, 'torso', 90], ['Steel helmet', 14, 'head', 20], ['Nylon helmet', 20, 'head', 100],
    ['Light armor jacket', 14, 'torso,rArm,lArm', 150], ['Medium armor jacket', 18, 'torso,rArm,lArm', 200], ['Flak vest', 20, 'torso', 200], ['Flak pants', 20, 'rLeg,lLeg', 200],
    ['Heavy armor jacket', 20, 'torso,rArm,lArm', 250], ['Door gunner\'s vest', 25, 'torso', 250], ['MetalGear (full body)', 25, 'head,torso,rArm,lArm,rLeg,lLeg', 600]];
  // gear & services: [category, name, cost, note]
  const SHOP_GEAR = [['gear', 'Agent (personal assistant)', 100, ''], ['gear', 'Cellular phone', 100, ''], ['gear', 'Medkit', 50, 'First Aid supplies'], ['gear', 'Trauma kit', 200, 'Field surgery supplies'],
    ['gear', 'Techscanner', 600, 'Diagnoses electronics'], ['gear', 'Flashlight', 2, ''], ['gear', 'Binoglasses', 200, 'Zoom and low-light'], ['gear', 'Lockpick set', 20, ''],
    ['gear', 'Rope (30 m)', 5, ''], ['gear', 'Grenade (fragmentation)', 30, '7d6, 5 m radius'], ['gear', 'Flashbang grenade', 30, 'Blinds and stuns'], ['gear', 'Smoke grenade', 20, ''],
    ['gear', 'Ammo: 50 pistol rounds', 15, ''], ['gear', 'Ammo: 100 rifle rounds', 40, ''], ['gear', 'Ammo: 25 shotgun shells', 15, ''], ['gear', 'Datachip (blank)', 10, ''],
    ['gear', 'Cyberdeck (basic)', 1000, ''], ['gear', 'Motorcycle', 1500, ''], ['gear', 'Compact car', 2000, ''],
    ['gear', 'Sedan', 6000, ''], ['gear', 'Cargo van', 10000, ''], ['gear', 'Sports car', 20000, ''], ['gear', 'Off-road bike', 3000, ''],
    ['gear', 'Drug: Stim (1 dose)', 50, 'Ignore fatigue for a few hours'], ['gear', 'Drug: Speedheal (1 dose)', 100, 'Heals 1d6 extra damage; DM decides side effects'], ['gear', 'Drug: Boost (1 dose)', 50, '+1 INT for an hour'],
    ['gear', 'Drug: Black Lace (1 dose)', 50, 'Pain resistance, addictive'], ['gear', 'Drug: Synthcoke (1 dose)', 20, '+1 REF for an hour, addictive'], ['gear', 'Poison dose', 150, 'Effect set by the DM'], ['gear', 'Antidote / detox kit', 100, ''],
    ['gear', 'Streetwear outfit', 20, 'Clothing'], ['gear', 'Leisurewear outfit', 40, 'Clothing'], ['gear', 'Businesswear outfit', 60, 'Clothing'], ['gear', 'High fashion outfit', 200, 'Clothing'], ['gear', 'Mirrorshades', 50, ''],
    ['gear', 'Scrap electronics bundle', 30, 'Parts for Tech repairs'], ['gear', 'Used cyberdeck', 500, 'Seen better days'], ['gear', 'Jammer', 300, 'Blocks radio and phone signals nearby'], ['gear', 'Bug detector', 200, ''], ['gear', 'Tiny tracer / bug', 50, ''],
    ['gear', 'Datafile: corporate intel', 500, 'What is on it is up to the DM'], ['gear', 'Security codes (one building)', 1000, ''], ['gear', 'Fake ID card', 500, ''], ['gear', 'New identity (full records)', 5000, 'Records wiped and rebuilt'],
    ['gear', 'Spare organ (cloned)', 1500, 'For surgery; DM decides quality'],
    ['service', 'Cyberware surgery: Negligible (N)', 0, 'Can be done at a mall clinic'], ['service', 'Cyberware surgery: Minor (M)', 500, ''], ['service', 'Cyberware surgery: Major (MA)', 1500, ''], ['service', 'Cyberware surgery: Critical (CR)', 2500, ''],
    ['service', 'Trauma Team: Silver card (per month)', 500, 'Pickup and treatment'], ['service', 'Trauma Team: Gold card (per month)', 1000, 'Faster response, armed team'],
    ['service', 'Medical: hospital stay (per day)', 100, ''], ['service', 'Therapy session', 200, 'Can win back Humanity (DM decides)']];
  // living costs per month: [kind, name, cost]
  const SHOP_LIVING = [['Housing', 'Coffin (nightly, ×30)', 600], ['Housing', 'Cube apartment', 200], ['Housing', 'Apartment, moderate zone (per room)', 200], ['Housing', 'Apartment, corporate zone (per room)', 400],
    ['Housing', 'Condo, executive zone (per room)', 800], ['Housing', 'Living with family / squatting', 0],
    ['Food', 'Kibble', 50], ['Food', 'Generic prepak', 150], ['Food', 'Good prepak', 200], ['Food', 'Fresh food', 300],
    ['Other', 'Utilities (power, water, net)', 100], ['Other', 'Phone / data plan', 50], ['Other', 'Public transit pass', 20], ['Other', 'Vehicle upkeep & fuel', 150]];
  // black market vendors: [name, kind, quote, colour, icon, trust 1-5, discount %, scam %, tags, what they sell (regex on name/category)]
  const SHOP_VENDORS = [
    ['Rusty Kowalski', 'Arms dealer', 'Clean serials cost extra. These ones are free.', '#ff3b3b', '🔫', 3, 25, 0, 'stolen', 'weapon|ammo|grenade'],
    ['Doc Ngata', 'Back-alley ripperdoc', 'Half the price of a clinic, and only a bit more blood.', '#21e6a0', '🩺', 2, 45, 12, 'defective', 'cyberware'],
    ['The Broker', "Fixer's corner", 'Whatever you need, I know a guy. The guy costs extra.', '#ffb000', '🎩', 4, 15, 0, 'exclusive', 'security codes|datafile|fake id|trauma team|identity'],
    ['Kettle Labs', 'Chem lab', 'Bulk pricing on anything that fits in a syringe.', '#b46bff', '⚗️', 3, 35, 8, 'bulk', 'drug|antidote|medkit|trauma kit'],
    ['Corporal Vance', 'Military surplus', 'Fell off a convoy. Repeatedly.', '#3b8cff', '🎖️', 2, 55, 15, 'rare,restricted,stolen', 'rifle|machine gun|launcher|flak|door gunner|metalgear|helmet|grenade|heavy'],
    ['Tamsin "Hotwire" Reyes', 'Stolen vehicle lot', 'Paperwork? Never heard of it.', '#ff7a00', '🚗', 2, 60, 10, 'stolen', 'car|bike|motorcycle|van|sedan'],
    ['Null_Sector', 'Data miner', 'Your data, their data. All data has a price.', '#00e5ff', '💾', 3, 20, 6, 'traceable', 'datafile|security codes|cyberdeck|jammer|bug|tracer'],
    ['Velvet', 'Fashion pirate', 'Runway looks at street prices.', '#ff5fb3', '👗', 3, 70, 0, 'counterfeit,stolen', 'outfit|mirrorshades|fashionware|tattoo|techhair|chemskin|shift-tacts|leather'],
    ['Meathook', 'Organ legger', 'Fresh parts. No waiting list.', '#d0103a', '🫀', 1, 50, 20, 'defective,stolen', 'organ|bioware|antibod|toxin|nanosurg|muscle'],
    ['Scrapjack', 'Tech scavenger', 'One gonk\'s trash is your next upgrade.', '#ffd400', '🔧', 3, 50, 5, 'defective', 'scrap|used|flashlight|techscanner|agent|phone|binoglass|lockpick|rope|cyberoptic|cyberaudio'],
    ['Auntie Viper', 'Exotic chemist', 'Poisons, cures, and things in between.', '#7dff3b', '🐍', 2, 25, 10, 'restricted', 'poison|antidote|drug'],
    ['Ghost', 'Ghost broker', 'Need to disappear? Talk to nobody.', '#9aa0a6', '👻', 4, 0, 0, 'exclusive,traceable', 'identity|fake id|security codes']];
  const VENDOR_TAGS = ['stolen', 'defective', 'counterfeit', 'traceable', 'restricted', 'rare', 'exclusive', 'bulk'];
  function vendorStock(v, items) { // weekly restock: random picks from what this vendor sells
    let re; try { re = new RegExp(v.sells || '.', 'i'); } catch (e) { re = /./; }
    const pool = items.filter(i => re.test(i.name) || re.test(i.cat) || (i.sub && re.test(i.sub)));
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    return pool.slice(0, Math.max(1, Math.min(30, v.size || 10))).map(i => ({ itemId: i.id, qty: 1 + Math.floor(Math.random() * 3) }));
  }
  const RADIO_SEED = ['Word on the street: Maelstrom are buying up military chrome. Prices are climbing in Watson.', 'NCPD sweep planned for Kabuki this week. Keep your head down.',
    'Somebody is paying good eddies for Arasaka security badges. No questions asked.', 'Scavs hit a clinic in Heywood. Check your ripperdoc\'s reviews.', 'Trauma Team response times up 20% in the Combat Zone. Don\'t get shot there.'];
  let shopSeq = 0;
  const sid = p => p + '-' + (++shopSeq).toString(36);
  function defaultShop() {
    shopSeq = 0;
    const items = [];
    for (const [name, sub, loc, cost, hl] of SHOP_CYBER) { const b = SHOP_BONUS[name]; items.push({ id: sid('c'), cat: 'cyberware', name, sub, loc, cost, hl, bonus: b ? { stat: b[0], v: b[1] } : null, notes: '' }); }
    for (const [name, type, wa, damage, shots, rof, rel, range, cost] of SHOP_WEAPONS) items.push({ id: sid('w'), cat: 'weapon', name, cost, w: { type, wa, damage, shots, rof, rel, range }, notes: '' });
    for (const [name, sp, covers, cost] of SHOP_ARMOR) items.push({ id: sid('a'), cat: 'armor', name, cost, sp, covers, notes: '' });
    for (const [cat, name, cost, notes] of SHOP_GEAR) items.push({ id: sid(cat[0]), cat, name, cost, notes });
    const living = SHOP_LIVING.map(([kind, name, cost]) => ({ id: sid('l'), kind, name, cost }));
    const vendors = SHOP_VENDORS.map(([name, kind, quote, color, icon, trust, discount, scam, tags, sells]) => { const v = { id: sid('v'), name, kind, quote, color, icon, trust, discount, scam, tags: tags.split(','), sells, size: 10, online: true }; v.stock = vendorStock(v, items); return v; });
    return { items, living, vendors, fence: 30, orders: [], radio: RADIO_SEED.map((t, i) => ({ id: 'r' + i, text: t, ts: Date.now() - (i + 1) * 3600e3 })), open: true, v: 1 };
  }
  const SHOP_CATS = ['cyberware', 'weapon', 'armor', 'gear', 'service'];
  function cleanShopItem(x) {
    const cat = SHOP_CATS.includes(x.cat) ? x.cat : 'gear';
    const o = { id: str(x.id || uid(), 24), cat, name: str(x.name || 'Item', 100), cost: clamp(x.cost, 0, 1e9), notes: str(x.notes || '', 400), hidden: !!x.hidden, stock: x.stock === undefined || x.stock === null || x.stock === '' ? -1 : clamp(x.stock, -1, 9999) };
    if (cat === 'cyberware') { o.sub = CYBER_CATS.includes(x.sub) ? x.sub : guessCyberCat(x.name); o.loc = str(x.loc || '', 30); o.hl = str(x.hl || '', 12); o.bonus = x.bonus && STATS.includes(x.bonus.stat) && Number(x.bonus.v) ? { stat: x.bonus.stat, v: clamp(x.bonus.v, -10, 10) } : null; }
    if (cat === 'weapon') { const w = x.w || {}; o.w = { type: str(w.type || 'Pistol', 20), wa: clamp(w.wa, -10, 10), damage: str(w.damage || '1d6', 20), shots: str(w.shots || '', 8), rof: str(w.rof || '1', 8), rel: str(w.rel || 'ST', 6), range: str(w.range || '50', 10) }; }
    if (cat === 'armor') { o.sp = clamp(x.sp, 0, 60); o.covers = String(x.covers || 'torso').split(',').filter(l => LOCS.some(L => L[0] === l)).join(',') || 'torso'; }
    return o;
  }
  function cleanShop(sh) {
    sh = sh || {};
    const items = (Array.isArray(sh.items) ? sh.items : []).slice(0, 800).map(cleanShopItem), ids = new Set(items.map(i => i.id));
    const vendors = (Array.isArray(sh.vendors) ? sh.vendors : []).slice(0, 40).map(v => ({ id: str(v.id || uid(), 24), name: str(v.name || 'Vendor', 60), kind: str(v.kind || '', 60), quote: str(v.quote || '', 200),
      color: /^#[0-9a-f]{3,8}$/i.test(v.color) ? v.color : '#ff2a6d', icon: str(v.icon || '🕶', 8), trust: clamp(v.trust, 1, 5), discount: clamp(v.discount, -200, 95), scam: clamp(v.scam, 0, 100),
      tags: (Array.isArray(v.tags) ? v.tags : []).filter(t => VENDOR_TAGS.includes(t)), sells: str(v.sells || '', 300), size: clamp(v.size || 10, 1, 30), online: v.online !== false,
      stock: (Array.isArray(v.stock) ? v.stock : []).filter(x => ids.has(x.itemId)).slice(0, 60).map(x => ({ itemId: str(x.itemId, 24), qty: clamp(x.qty, 0, 99) })) }));
    const orders = (Array.isArray(sh.orders) ? sh.orders : []).slice(-60).map(o => ({ id: str(o.id || uid(), 24), sheetId: str(o.sheetId || '', 24), by: str(o.by || '', 24), text: str(o.text || '', 300), offer: clamp(o.offer, 0, 1e9), price: clamp(o.price, 0, 1e9), status: ['open', 'ready', 'done', 'declined'].includes(o.status) ? o.status : 'open', ts: Number(o.ts) || Date.now() }));
    const radio = (Array.isArray(sh.radio) ? sh.radio : []).slice(-50).map(r => ({ id: str(r.id || uid(), 24), text: str(r.text || '', 400), ts: Number(r.ts) || Date.now() }));
    return { items, vendors, orders, radio, fence: clamp(sh.fence === undefined ? 30 : sh.fence, 0, 100), living: (Array.isArray(sh.living) ? sh.living : []).slice(0, 60).map(l => ({ id: str(l.id || uid(), 24), kind: ['Housing', 'Food', 'Other'].includes(l.kind) ? l.kind : 'Other', name: str(l.name || 'Cost', 80), cost: clamp(l.cost, 0, 1e7) })), open: sh.open !== false, v: 1 };
  }
  // what buying puts on the character sheet
  function giveItem(sheet, it, qty) {
    const note = [];
    for (let n = 0; n < qty; n++) {
      if (it.cat === 'cyberware') sheet.cyberware.push({ name: it.name, cat: it.sub, loc: it.loc || '', hl: it.hl || '', cost: it.cost, on: true, bonus: it.bonus ? clone(it.bonus) : null, notes: it.notes || '' });
      else if (it.cat === 'weapon') sheet.weapons.push(Object.assign({ name: it.name, skill: weaponSkill(it.w.type), notes: it.notes || '', left: parseInt(it.w.shots, 10) || 0, mags: 0 }, clone(it.w)));
      else if (it.cat === 'armor') { sheet.armor = sheet.armor || []; sheet.armor.push({ name: it.name, sp: it.sp, covers: it.covers.split(','), on: n === 0, dmg: {}, notes: it.notes || '' }); if (n === 0) note.push('worn'); }
      else if (/^ammo:/i.test(it.name) || /^grenade|grenade$/i.test(it.name) || /^drug:/i.test(it.name)) { // stackables go to Ammo & supplies
        const m = it.name.match(/^ammo:\s*(\d+)\s+(.+)$/i); const nm = m ? m[2].replace(/^\w/, c => c.toUpperCase()) : it.name.replace(/^drug:\s*/i, '').replace(/\s*\(1 dose\)/i, ''); const add = m ? Number(m[1]) : 1;
        sheet.supplies = sheet.supplies || []; const ex = sheet.supplies.find(x => x.name.toLowerCase() === nm.toLowerCase()); if (ex) ex.qty += add; else sheet.supplies.push({ name: nm, qty: add, notes: it.notes || '' }); }
      else sheet.gear.push({ name: it.name, notes: it.notes || '' });
    }
    return note;
  }

  // ---------- NCPD DATABASE (lore as of 2077; the DM can change anything) ----------
  const NCPD_KINDS = ['person', 'gang', 'corp', 'other'];
  const NCPD_STATUS = ['wanted', 'person of interest', 'at large', 'in custody', 'deceased', 'cleared', 'unknown'];
  const NCPD_SEED = [
    // gangs
    ['gang', 'Maelstrom', 'Northside, Watson', 'at large', 5, 0, 'Heavily chromed gang that treats cyberware as a path past being human. Runs out of abandoned industrial sites in Northside. Extreme violence, arms and cyberware trafficking.', true],
    ['gang', 'Tyger Claws', 'Japantown, Westbrook; Kabuki, Watson', 'at large', 4, 0, 'Organized gang with Japanese roots. Racketeering, braindance and sex trade, illegal implants. Known for katanas and fast bikes.', true],
    ['gang', 'Valentinos', 'Heywood', 'at large', 3, 0, 'Gang built on loyalty, family and tradition, rooted in Heywood. Smuggling, protection rackets, car theft.', true],
    ['gang', '6th Street', 'Santo Domingo; parts of Heywood', 'at large', 3, 0, 'Founded by veterans after the Unification War. Acts as a self-appointed militia; extortion, arms dealing.', true],
    ['gang', 'Animals', 'Pacifica; Grand Imperial Mall', 'at large', 4, 0, 'Gang devoted to raw strength, using hormones, implants and drugs to bulk up. Often hired as muscle and bouncers.', true],
    ['gang', 'Voodoo Boys', 'Pacifica', 'at large', 4, 0, 'Netrunner gang with Haitian roots, obsessed with what lies beyond the Blackwall. Tight-knit and secretive.', true],
    ['gang', 'Mox', 'Kabuki, Watson', 'at large', 2, 0, 'Formed to protect sex workers after a deadly incident at Lizzie\'s Bar. Defensive rather than expansionist.', true],
    ['gang', 'Scavengers', 'Citywide', 'wanted', 4, 2000, 'Loose crews that kidnap people to strip their cyberware and organs for resale. Shoot on sight.', true],
    ['gang', 'Wraiths', 'Badlands', 'at large', 3, 0, 'Raiders made up largely of ex-Nomads. Ambush convoys, run smuggling routes across the Badlands.', true],
    ['gang', 'Barghest', 'Dogtown, Pacifica', 'at large', 4, 0, 'Paramilitary force running the walled-off district of Dogtown under Kurt Hansen. Arms trade, black-market goods.', true],
    ['gang', 'Bozos', 'Combat Zone (2020 era)', 'unknown', 2, 0, 'Boostergang from the 2020 era known for clown makeup and cosmetic body sculpting.', true],
    ['gang', 'Inquisitors', 'Combat Zone (2020 era)', 'unknown', 3, 0, 'Anti-technology zealots from the 2020 era who attacked the chromed and tore cyberware out of victims.', true],
    // corporations
    ['corp', 'Arasaka Corporation', 'Tokyo; Night City office', 'person of interest', 5, 0, 'Japanese security, banking and manufacturing megacorp. Its Night City tower was destroyed by a nuclear blast in 2023; it returned to the city after the Unification War.', true],
    ['corp', 'Militech', 'Washington, D.C.', 'cleared', 4, 0, 'American arms and security megacorp, closely tied to the US government since the Fourth Corporate War.', true],
    ['corp', 'Kang Tao', 'China', 'cleared', 3, 0, 'Chinese arms maker known for smart weapons; a fast-rising player in the 2070s.', true],
    ['corp', 'Trauma Team International', 'Worldwide', 'cleared', 2, 0, 'Armed medical response for paying subscribers. Do not interfere with a Trauma Team pickup.', true],
    ['corp', 'NetWatch', 'Worldwide', 'cleared', 3, 0, 'Polices the Net and guards the Blackwall that holds back rogue AIs.', true],
    ['corp', 'Night Corp', 'Night City', 'cleared', 3, 0, 'Founded on Richard Night\'s legacy; deeply involved in the city\'s rebuilding and politics.', true],
    // people
    ['person', 'Johnny Silverhand', 'Rockerboy, leader of Samurai', 'deceased', 5, 0, 'Rockerboy behind the 2023 raid on Arasaka Tower that ended in a nuclear blast. Officially dead since 2023.', true],
    ['person', 'Morgan Blackhand', 'Legendary solo', 'unknown', 5, 0, 'Solo linked to the 2023 Arasaka Tower raid. Whereabouts unknown.', false],
    ['person', 'Rache Bartmoss', 'Netrunner', 'deceased', 5, 0, 'Netrunner whose DataKrash viruses brought down the old Net in 2022. Deceased.', false],
    ['person', 'Adam Smasher', 'Arasaka full-body conversion', 'person of interest', 5, 0, 'Almost entirely cybernetic enforcer working for Arasaka. Extremely dangerous; corporate-protected.', false],
    ['person', 'Kurt Hansen', 'Colonel, Barghest', 'wanted', 5, 0, 'Former military officer who runs Dogtown. Wanted by federal authorities.', false],
    ['person', 'Dexter DeShawn', 'Fixer', 'deceased', 3, 0, 'Well-known Night City fixer. Found dead in 2077.', false]];
  function seedNcpd() {
    return { records: NCPD_SEED.map(([kind, name, affil, status, threat, bounty, desc, pub], i) => ({ id: 'ncpd' + i, kind, name, alias: '', affil, status, threat, bounty, desc, crimes: '', dmNotes: '', img: '', public: pub })) };
  }
  function cleanRecord(r) {
    return { id: str(r.id || uid(), 24), kind: NCPD_KINDS.includes(r.kind) ? r.kind : 'person', name: str(r.name || 'Unknown', 80), alias: str(r.alias || '', 80), affil: str(r.affil || '', 120),
      status: NCPD_STATUS.includes(r.status) ? r.status : 'unknown', threat: clamp(r.threat, 0, 5), bounty: clamp(r.bounty, 0, 1e9), desc: str(r.desc || '', 3000), crimes: str(r.crimes || '', 2000),
      dmNotes: str(r.dmNotes || '', 3000), img: isImg(r.img) && String(r.img).length <= 300000 ? r.img : '', public: !!r.public, sheetId: r.sheetId ? str(r.sheetId, 24) : null };
  }

  // ---------- ARMOR: worn pieces layer up per body part (Cyberpunk 2020 layering) ----------
  // the armor list used by cyberpunk2020character.com, so imported items get the same SP and coverage
  const ARMOR_CATALOG = [['Heavy Leather Jacket', 4, 'Torso, Arms'], ['Heavy Leather Pants', 4, 'Legs'], ['Kevlar T-Shirt', 10, 'Torso'], ['Kevlar Vest', 10, 'Torso'], ['Light Armor Jacket', 14, 'Torso, Arms'],
    ['Nylon Helmet', 14, 'Head'], ['Medium Armor Jacket', 18, 'Torso, Arms'], ['Steel Helmet', 20, 'Head'], ['Flak Vest', 20, 'Torso'], ['Flak Pants', 20, 'Legs'], ['Heavy Armor Jacket', 20, 'Torso, Arms'],
    ['Door Gunner Vest', 25, 'Torso'], ['Metal Gear', 25, 'Whole Body'], ['Metalgear Helmet', 25, 'Head'], ['Dragonskin Vest', 30, 'Torso'], ['Armored Trenchcoat', 16, 'Torso, Arms'], ['Militech Protective Headgear Insert', 4, 'Head']];
  const ALL_LOCS = ['head', 'torso', 'rArm', 'lArm', 'rLeg', 'lLeg'];
  function coversToLocs(c) {
    if (Array.isArray(c)) return c.filter(l => ALL_LOCS.includes(l));
    const t = String(c || '').toLowerCase(); if (/whole|full|all\b|entire/.test(t)) return ALL_LOCS.slice();
    const out = []; if (/head|helmet|face/.test(t)) out.push('head'); if (/torso|chest|body|vest/.test(t)) out.push('torso');
    if (/right arm|r\.? ?arm|rarm/.test(t)) out.push('rArm'); if (/left arm|l\.? ?arm|larm/.test(t)) out.push('lArm'); if (/\barms?\b/.test(t) && !/right|left|r\.|l\./.test(t)) out.push('rArm', 'lArm');
    if (/right leg|r\.? ?leg|rleg/.test(t)) out.push('rLeg'); if (/left leg|l\.? ?leg|lleg/.test(t)) out.push('lLeg'); if (/\blegs?\b|pants/.test(t) && !/right|left|r\.|l\./.test(t)) out.push('rLeg', 'lLeg');
    return [...new Set(out)];
  }
  const layerBonus = d => d <= 4 ? 5 : d <= 8 ? 4 : d <= 14 ? 3 : d <= 20 ? 2 : d <= 26 ? 1 : 0;
  function layerSP(sps) { const l = sps.filter(x => x > 0).sort((a, b) => b - a); if (!l.length) return 0; let t = l[0]; for (let i = 1; i < Math.min(l.length, 3); i++) t += layerBonus(l[0] - l[i]); return t; }
  function armorLayers(sheet, loc) { // [{name, sp, i}] worn pieces at one body part, plus the sheet's own extra SP there
    const out = []; (sheet.armor || []).forEach((a, i) => { if (a.on && a.covers.includes(loc)) { const sp = Math.max(0, a.sp - ((a.dmg && a.dmg[loc]) || 0)); if (sp > 0) out.push({ name: a.name, sp, i }); } });
    const base = Number(sheet.sp && sheet.sp[loc]) || 0; if (base > 0) out.push({ name: 'Other SP', sp: base, i: -1 });
    return out.sort((a, b) => b.sp - a.sp);
  }
  function effSP(sheet, loc) { return layerSP(armorLayers(sheet, loc).map(x => x.sp)); }
  function ablate(sheet, loc) { // a hit that gets through wears the outer (strongest) layer down by 1
    const top = armorLayers(sheet, loc)[0]; if (!top) return false;
    if (top.i < 0) sheet.sp[loc] = Math.max(0, sheet.sp[loc] - 1);
    else { const a = sheet.armor[top.i]; a.dmg = a.dmg || {}; a.dmg[loc] = (a.dmg[loc] || 0) + 1; }
    return true;
  }
  function cleanArmor(list) {
    return (Array.isArray(list) ? list : []).slice(0, 40).map(a => { const covers = coversToLocs(a.covers); const dmg = {};
      for (const l of covers) if (a.dmg && Number(a.dmg[l]) > 0) dmg[l] = clamp(a.dmg[l], 0, 100);
      return { name: str(a.name || 'Armor', 80), sp: clamp(a.sp, 0, 100), covers, on: a.on !== false, dmg, cyber: !!a.cyber, fromCyber: !!a.fromCyber, notes: str(a.notes || '', 300) }; });
  }
  const DMOD_KEYS = ['run', 'leap', 'lift', 'carry', 'btm', 'save', 'hum', 'emp'];
  const dmod = (sheet, k) => Number(sheet && sheet.dmods && sheet.dmods[k]) || 0; // the player's own adjustment to a derived stat
  function humanityMax(sheet) { const v = (sheet.stats && sheet.stats.EMP) || {}; return Math.max(0, ((Number(v.base) || 0) + (Number(v.mod) || 0)) * 10 + dmod(sheet, 'hum')); }
  function cyberLoss(sheet) { // adds up the HL column; dice like "2d6" still need rolling
    let total = 0; const unrolled = [];
    for (const c of sheet.cyberware || []) { if (c.state && c.state !== 'installed') continue; const h = String(c.hl || '').trim(); if (!h) continue; if (/^\d+(\.\d+)?$/.test(h)) total += Number(h); else if (/d/i.test(h)) unrolled.push(c.name || h); else { const n = parseFloat(h); if (!isNaN(n)) total += n; } }
    return { total: Math.round(total * 10) / 10, unrolled };
  }
  function humanityInfo(sheet) {
    const max = humanityMax(sheet), cy = cyberLoss(sheet), other = Number(sheet.humanityOther) || 0;
    const now = sheet.humanityOther === undefined ? Number(sheet.humanity) : max - cy.total - other;
    const lost = Math.max(0, max - now), empLoss = Math.floor(lost / 10);
    return { max, cyber: cy.total, unrolled: cy.unrolled, other, now, lost, empLoss, psycho: now <= 0 && max > 0 };
  }
  function effStat(sheet, s) {
    let v = statVal(sheet, s);
    if (s === 'EMP') v = Math.max(0, v - humanityInfo(sheet).empLoss + dmod(sheet, 'emp')); // lost Humanity lowers EMP
    const w = woundInfo(sheet.damage);
    if (w.level === 1 && s === 'REF') v -= 2;
    if (w.level === 2 && (s === 'REF' || s === 'INT' || s === 'COOL')) v = Math.ceil(v / 2);
    if (w.level >= 3 && (s === 'REF' || s === 'INT' || s === 'COOL')) v = Math.ceil(v / 3);
    return v;
  }
  function derived(sheet) {
    const body = statVal(sheet, 'BODY'), ma = statVal(sheet, 'MA');
    const btm = (body <= 2 ? 0 : body <= 4 ? -1 : body <= 7 ? -2 : body <= 9 ? -3 : body === 10 ? -4 : -5) + dmod(sheet, 'btm');
    const w = woundInfo(sheet.damage);
    const save = body + dmod(sheet, 'save');
    const stunTarget = save - Math.max(0, w.level);
    const deathTarget = w.mortal != null ? save - w.mortal : null;
    const run = Math.max(0, ma * 3 + dmod(sheet, 'run'));
    return { run, leap: Math.max(0, Math.floor(run / 4) + dmod(sheet, 'leap')), lift: Math.max(0, body * 40 + dmod(sheet, 'lift')), carry: Math.max(0, body * 10 + dmod(sheet, 'carry')), btm, save, wound: w, stunTarget, deathTarget };
  }
  function skillTotal(sheet, sk) { return (Number(sk.value) || 0) + (sk.stat ? effStat(sheet, sk.stat) : 0); }

  // ---------- dice ----------
  // supports: NdM, NdM! (CP2020 exploding: 10s add another die), d10!, kh/kl, + - integers
  function roll(expr) {
    const src = String(expr || '').replace(/\s+/g, '').toLowerCase();
    if (!src) throw new Error('empty roll');
    if (src.length > 80) throw new Error('roll too long');
    const re = /([+-]?)(?:(\d*)d(\d+)(!|kh\d+|kl\d+)?|(\d+))/gy;
    const parts = []; let total = 0; let m; let pos = 0; let fumble = false; let crit = false;
    re.lastIndex = 0;
    while (pos < src.length) {
      re.lastIndex = pos; m = re.exec(src);
      if (!m || m.index !== pos || m[0] === '' ) throw new Error('bad roll: ' + expr);
      pos = re.lastIndex;
      const sign = m[1] === '-' ? -1 : 1;
      if (m[5] !== undefined) { const n = Number(m[5]); total += sign * n; parts.push({ kind: 'num', sign, value: n }); continue; }
      const count = m[2] === '' ? 1 : Number(m[2]); const sides = Number(m[3]); const flag = m[4] || '';
      if (count < 1 || count > 100 || sides < 2 || sides > 1000) throw new Error('dice out of range');
      let rolls = [];
      if (flag === '!') {
        for (let i = 0; i < count; i++) {
          let r = rnd(sides); const chain = [r];
          if (count === 1 && r === 1) fumble = true;
          let guard = 0; while (r === sides && guard++ < 20) { crit = true; r = rnd(sides); chain.push(r); }
          rolls.push(chain);
        }
      } else { for (let i = 0; i < count; i++) rolls.push([rnd(sides)]); }
      let kept = rolls.map(c => c.reduce((a, b) => a + b, 0));
      let dropped = [];
      if (flag.startsWith('kh') || flag.startsWith('kl')) {
        const k = Math.max(1, Math.min(count, Number(flag.slice(2))));
        const idx = kept.map((v, i) => [v, i]).sort((a, b) => flag.startsWith('kh') ? b[0] - a[0] : a[0] - b[0]);
        const keep = new Set(idx.slice(0, k).map(x => x[1]));
        dropped = kept.map((v, i) => !keep.has(i));
        kept = kept.filter((v, i) => keep.has(i));
      }
      const sum = kept.reduce((a, b) => a + b, 0);
      total += sign * sum;
      parts.push({ kind: 'dice', sign, label: count + 'd' + sides + flag, rolls, dropped, sum, sides });
    }
    return { expr: src, total, parts, fumble, crit };
  }
  function rollToText(r) {
    return r.parts.map((p, i) => {
      const s = (i === 0 && p.sign > 0) ? '' : (p.sign < 0 ? ' - ' : ' + ');
      if (p.kind === 'num') return s + p.value;
      return s + p.label + '[' + p.rolls.map((c, j) => (p.dropped[j] ? '~' : '') + c.join('+')).join(', ') + ']';
    }).join('') + ' = ' + r.total;
  }

  // ---------- state ----------
  function newCampaign(name, gmId, gmName) {
    return {
      v: 1, id: code(6), name: str(name || 'New Campaign', 80), createdAt: Date.now(), gmId,
      players: { [gmId]: { id: gmId, name: str(gmName || 'GM', 40), color: '#ff2a6d', isGM: true } },
      maps: {}, activeMapId: null, chat: [], sheets: {}, init: { list: [], turn: 0, round: 1, moved: {}, rules: { limit: true, turnOnly: false } },
      journal: { folders: {}, entries: {} },
      audio: { tracks: {}, music: { playing: false, track: null, startedAt: 0, offset: 0, loop: true, volume: 0.6 } },
      shop: defaultShop(), ncpd: seedNcpd()
    };
  }
  // older saves don't have the newer sections
  function upgrade(state) {
    if (!state.init) state.init = { list: [], turn: 0 };
    if (typeof state.allowWeb !== 'boolean') state.allowWeb = false; // the DM must switch on web-browser joining
    if (!state.init.moved) state.init.moved = {};
    if (!state.init.rules) state.init.rules = { limit: true, turnOnly: false };
    if (!state.init.round) state.init.round = 1;
    if (!state.journal) state.journal = { folders: {}, entries: {} };
    if (!state.journal.folders) state.journal.folders = {};
    if (!state.journal.entries) state.journal.entries = {};
    if (!state.audio) state.audio = { tracks: {}, music: { playing: false, track: null, startedAt: 0, offset: 0, loop: true, volume: 0.6 } };
    if (!state.audio.tracks) state.audio.tracks = {};
    if (!state.audio.music) state.audio.music = { playing: false, track: null, startedAt: 0, offset: 0, loop: true, volume: 0.6 };
    if (!state.shop) state.shop = defaultShop();
    if (!state.shop.vendors) { const d = defaultShop(); state.shop.vendors = d.vendors.map(v => Object.assign(v, { stock: vendorStock(v, state.shop.items) })); state.shop.orders = []; state.shop.radio = d.radio; state.shop.fence = 30; }
    if (!state.ncpd) state.ncpd = seedNcpd();
    return state;
  }
  function newMap(name, img, w, h) {
    return { id: uid(), name: str(name || 'Map', 80), img: img || '', w: w || 2000, h: h || 1400, grid: { size: 70, show: true, ox: 0, oy: 0, color: '', alpha: 0.25 }, tokens: {}, bg: '#0b0f1a' };
  }

  const MAX_CHAT = 400;
  // apply a committed op (host and clients run the same thing)
  function apply(state, op) {
    switch (op.type) {
      case 'chat': state.chat.push(op.msg); if (state.chat.length > MAX_CHAT) state.chat.splice(0, state.chat.length - MAX_CHAT); break;
      case 'player.upsert': state.players[op.player.id] = Object.assign(state.players[op.player.id] || {}, op.player); break;
      case 'meta': if (op.name) state.name = op.name; if (op.theme !== undefined) state.theme = op.theme; if (op.day) state.day = op.day; break;
      case 'map.add': state.maps[op.map.id] = op.map; if (!state.activeMapId) state.activeMapId = op.map.id; break;
      case 'map.update': if (state.maps[op.id]) { const m = state.maps[op.id]; if (op.patch.grid) m.grid = Object.assign({}, m.grid, op.patch.grid); for (const k of ['name', 'bg', 'img', 'w', 'h', 'fog', 'walls', 'los', 'scale']) if (op.patch[k] !== undefined) m[k] = op.patch[k]; } break;
      case 'map.delete': delete state.maps[op.id]; if (state.activeMapId === op.id) state.activeMapId = Object.keys(state.maps)[0] || null; if (state.playerMaps) for (const k in state.playerMaps) if (state.playerMaps[k] === op.id) delete state.playerMaps[k]; break;
      case 'map.activate': if (state.maps[op.id]) { state.activeMapId = op.id; if (!op.keepSplit) state.playerMaps = {}; } break;
      case 'player.map': state.playerMaps = state.playerMaps || {}; if (op.mapId && state.maps[op.mapId] && op.mapId !== state.activeMapId) state.playerMaps[op.pid] = op.mapId; else delete state.playerMaps[op.pid]; break;
      case 'map.defaults': state.mapDefaults = op.d; break;
      case 'draw.add': { const m = state.maps[op.mapId]; if (m) { m.drawings = m.drawings || []; m.drawings.push(op.d); if (m.drawings.length > 600) m.drawings.shift(); } break; }
      case 'draw.delete': { const m = state.maps[op.mapId]; if (m && m.drawings) m.drawings = op.id === '*' ? m.drawings.filter(d => op.layer && d.layer !== op.layer) : m.drawings.filter(d => d.id !== op.id); break; }
      case 'pin.set': { const m = state.maps[op.mapId]; if (m) { m.pins = (m.pins || []).filter(x => x.id !== op.pin.id); m.pins.push(op.pin); } break; }
      case 'pin.delete': { const m = state.maps[op.mapId]; if (m && m.pins) m.pins = m.pins.filter(x => x.id !== op.id); break; }
      case 'token.add': if (state.maps[op.mapId]) state.maps[op.mapId].tokens[op.token.id] = op.token; break;
      case 'token.update': { const m = state.maps[op.mapId]; if (m && m.tokens[op.id]) Object.assign(m.tokens[op.id], op.patch); break; }
      case 'token.delete': { const m = state.maps[op.mapId]; if (m) delete m.tokens[op.id]; break; }
      case 'sheet.upsert': state.sheets[op.sheet.id] = op.sheet; break;
      case 'sheet.delete': delete state.sheets[op.id]; for (const mid in state.maps) for (const tid in state.maps[mid].tokens) if (state.maps[mid].tokens[tid].sheetId === op.id) state.maps[mid].tokens[tid].sheetId = null; break;
      case 'init.set': state.init = op.init; break;
      case 'chase.set': state.chase = op.chase; break;
      case 'log.add': state.log = state.log || []; state.log.push(op.e); if (state.log.length > 3000) state.log.splice(0, state.log.length - 3000); break;
      case 'log.session': state.sessions = (state.sessions || []).concat([op.s]).slice(-200); break;
      case 'log.recap': { const ss = (state.sessions || []).find(x => x.id === op.id); if (ss) { ss.recap = op.recap; if (op.title !== undefined) ss.title = op.title; } break; }
      case 'log.clear': state.log = []; state.sessions = []; break;
      case 'web.allow': state.allowWeb = !!op.on; break;
      case 'drop.put': state.deadDrop = (state.deadDrop || []).concat([op.item]).slice(-200); break;
      case 'drop.take': state.deadDrop = (state.deadDrop || []).filter(x => x.id !== op.id); break;
      case 'shop.set': state.shop = op.shop; break;
      case 'shop.vstock': { const v = state.shop && (state.shop.vendors || []).find(x => x.id === op.vid); const e = v && v.stock.find(x => x.itemId === op.itemId); if (e) e.qty = op.qty; break; }
      case 'shop.stock': { const it = state.shop && state.shop.items.find(x => x.id === op.id); if (it) it.stock = op.stock; break; }
      case 'ncpd.put': { state.ncpd = state.ncpd || { records: [] }; const i = state.ncpd.records.findIndex(r => r.id === op.rec.id); if (i >= 0) state.ncpd.records[i] = op.rec; else state.ncpd.records.push(op.rec); break; }
      case 'ncpd.delete': if (state.ncpd) state.ncpd.records = state.ncpd.records.filter(r => r.id !== op.id); break;
      case 'notepad.set': state.notepads = state.notepads || {}; if (op.text) state.notepads[op.pid] = op.text; else delete state.notepads[op.pid]; break;
      case 'ic.add': state.ic = state.ic || []; state.ic.push(op.msg); if (state.ic.length > 400) state.ic.splice(0, state.ic.length - 400); break;
      case 'ic.clear': state.ic = []; break;
      case 'announce.add': state.announcements = state.announcements || []; state.announcements.push(op.a); if (state.announcements.length > 50) state.announcements.splice(0, state.announcements.length - 50); break;
      case 'announce.delete': state.announcements = (state.announcements || []).filter(a => a.id !== op.id); break;
      case 'rules.set': state.houseRules = state.houseRules || {}; if (op.sections) state.houseRules[op.line] = op.sections; else delete state.houseRules[op.line]; break;
      case 'journal.folder.upsert': upgrade(state); state.journal.folders[op.folder.id] = op.folder; break;
      case 'journal.folder.delete': upgrade(state); delete state.journal.folders[op.id]; for (const id in state.journal.entries) if (state.journal.entries[id].folderId === op.id) state.journal.entries[id].folderId = null; break;
      case 'journal.entry.upsert': upgrade(state); state.journal.entries[op.entry.id] = op.entry; break;
      case 'journal.entry.delete': upgrade(state); delete state.journal.entries[op.id]; break;
      case 'audio.track.upsert': upgrade(state); state.audio.tracks[op.track.id] = op.track; break;
      case 'audio.track.delete': upgrade(state); delete state.audio.tracks[op.id]; break;
      case 'music.set': upgrade(state); state.audio.music = op.music; break;
    }
    return state;
  }

  // conditions a token can show (key, label, badge)
  const CONDITIONS = [['stunned', 'Stunned', '💫'], ['prone', 'Prone', '⬇'], ['bleeding', 'Bleeding', '🩸'], ['unconscious', 'Unconscious', '💤'], ['dead', 'Dead', '☠'], ['fire', 'On fire', '🔥'],
    ['grappled', 'Grappled', '✊'], ['aiming', 'Aiming', '🎯'], ['hidden', 'Hidden', '🙈'], ['cover', 'In cover', '🛡'], ['poisoned', 'Poisoned', '☣'], ['blinded', 'Blinded', '🕶'],
    ['slowed', 'Slowed', '🐌'], ['shocked', 'Shocked', '⚡'], ['marked', 'Marked', '❗'], ['jacked', 'Jacked in', '🔌']];
  const COND_KEYS = CONDITIONS.map(c => c[0]);
  function cleanFaces(f) { return (Array.isArray(f) ? f : []).filter(x => x && isImg(x.img) && String(x.img).length <= 600000).slice(0, 8).map(x => ({ name: str(x.name || 'Face', 40), img: x.img })); }
  function cleanConds(c) { return [...new Set((Array.isArray(c) ? c : []).filter(k => COND_KEYS.includes(k)))]; }
  function tokenLook(t) { return { rot: ((Math.round(Number(t.rot) || 0) % 360) + 360) % 360, flip: !!t.flip, faces: cleanFaces(t.faces), face: clamp(t.face || 0, 0, 8), conds: cleanConds(t.conds) }; }
  function sanitizeToken(t, ownerId) {
    return Object.assign(tokenLook(t), {
      id: str(t.id || uid(), 20), x: clamp(t.x, -100000, 100000), y: clamp(t.y, -100000, 100000), size: clamp(t.size || 1, 0.25, 10),
      name: str(t.name, 60), color: /^#[0-9a-f]{6}$/i.test(t.color) ? t.color : '#05d9e8', img: isImg(t.img) ? t.img : '',
      sheetId: t.sheetId ? str(t.sheetId, 20) : null, hidden: !!t.hidden, ownerId: ownerId === undefined ? (t.ownerId || null) : ownerId, layer: ['map', 'gm'].includes(t.layer) ? t.layer : undefined, w: t.w ? clamp(t.w, 0.25, 200) : undefined, h: t.h ? clamp(t.h, 0.25, 200) : undefined
    });
  }
  function sanitizeSheet(s) {
    const b = blankSheet(s.ownerId);
    const out = Object.assign(b, {
      id: str(s.id || uid(), 20), ownerId: s.ownerId || null, name: str(s.name, 80) || 'Unnamed', handle: str(s.handle, 80),
      role: ROLES[s.role] ? s.role : str(s.role, 30), portrait: isImg(s.portrait) && String(s.portrait).length <= 1048576 ? s.portrait : '',
      specialAbility: clamp(s.specialAbility, 0, 10), humanity: clamp(s.humanity, -100, 200), damage: clamp(s.damage, 0, 41),
      eddies: clamp(s.eddies, -1e9, 1e12), rep: clamp(s.rep, -20, 20), notes: str(s.notes, 20000), source: s.source ? clone(s.source) : null, updatedAt: Date.now()
    });
    for (const st of STATS) { const v = (s.stats && s.stats[st]) || {}; out.stats[st] = { base: clamp(v.base, 0, 30), mod: clamp(v.mod, -20, 20), cyber: clamp(v.cyber || 0, -10, 10) }; }
    if (Array.isArray(s.skills)) out.skills = s.skills.slice(0, 300).map(k => ({ name: str(k.name, 60), stat: STATS.includes(k.stat) ? k.stat : '', value: clamp(k.value, 0, 20), ipx: clamp(k.ipx || 1, 1, 5) }));
    for (const [k] of LOCS) out.sp[k] = clamp(s.sp && s.sp[k], 0, 100);
    out.weapons = (Array.isArray(s.weapons) ? s.weapons : []).slice(0, 60).map(w => ({ name: str(w.name, 80), type: str(w.type, 40), wa: clamp(w.wa, -10, 10), damage: str(w.damage, 30), rof: str(w.rof, 10), shots: str(w.shots, 10), range: str(w.range, 12), rel: str(w.rel, 6), skill: str(w.skill || weaponSkill(w.type), 40), notes: str(w.notes, 300),
      left: (w.left === undefined || w.left === null || w.left === '') ? (parseInt(w.shots, 10) || 0) : clamp(w.left, 0, 9999), mags: clamp(w.mags || 0, 0, 999),
      hand: ['L', 'R'].includes(w.hand) ? w.hand : '', cost: clamp(w.cost || 0, 0, 1e8),
      mods: (Array.isArray(w.mods) ? w.mods : []).slice(0, 4).map(m => ({ name: str(m.name, 40), desc: str(m.desc || '', 80), wa: clamp(m.wa || 0, -5, 5), prevShots: str(m.prevShots || '', 10) })), jammed: !!w.jammed }));
    out.cyberware = (Array.isArray(s.cyberware) ? s.cyberware : []).slice(0, 100).map(c => ({ state: ['installed', 'person', 'stored'].includes(c.state) ? c.state : 'installed', where: str(c.where || '', 40), name: str(c.name, 80), hl: str(c.hl, 10), notes: str(c.notes, 400),
      cat: CYBER_CATS.includes(c.cat) ? c.cat : guessCyberCat(c.name), loc: str(c.loc || '', 30), cost: clamp(c.cost, 0, 1e8), on: c.on !== false,
      bonus: c.bonus && STATS.includes(c.bonus.stat) && Number(c.bonus.v) ? { stat: c.bonus.stat, v: clamp(c.bonus.v, -10, 10) } : null,
      code: str(c.code || '', 12), surg: ['N', 'M', 'MA', 'CR'].includes(c.surg) ? c.surg : '', desc: str(c.desc || '', 300),
      effects: (Array.isArray(c.effects) ? c.effects : []).slice(0, 8).filter(e => e && ['boost', 'reduce', 'armor', 'set'].includes(e.k)).map(e => ({ k: e.k, stat: str(e.stat || '', 20), v: clamp(e.v, -100, 100) })) }));
    out.gear = (Array.isArray(s.gear) ? s.gear : []).slice(0, 200).map(g => ({ name: str(g.name, 80), notes: str(g.notes, 400), qty: clamp(g.qty === undefined ? 1 : g.qty, 1, 9999), cost: clamp(g.cost || 0, 0, 1e9) }));
    out.armor = cleanArmor(s.armor);
    out.vehicles = (Array.isArray(s.vehicles) ? s.vehicles : []).slice(0, 30).map(v => ({ name: str(v.name || 'Vehicle', 60), type: str(v.type || '', 30), mph: clamp(v.mph, 0, 2000), sp: clamp(v.sp, 0, 500), sdp: clamp(v.sdp === undefined ? 0 : v.sdp, 0, 2000), sdpMax: clamp(v.sdpMax || v.sdp || 0, 0, 2000), cost: clamp(v.cost, 0, 1e9), notes: str(v.notes || '', 300), acc: str(v.acc || '', 12), man: clamp(v.man || 0, -10, 10), cargo: clamp(v.cargo || 0, 0, 1e6), crew: clamp(v.crew || 0, 0, 50), pass: clamp(v.pass || 0, 0, 100) }));
    out.expenses = (Array.isArray(s.expenses) ? s.expenses : []).slice(0, 40).map(x => ({ name: str(x.name || 'Expense', 60), cat: str(x.cat || 'Custom', 20), cost: clamp(x.cost, 0, 1e8), cycle: clamp(x.cycle || 30, 1, 365), paidDay: clamp(x.paidDay || 1, -99999, 99999) }));
    out.storage = (Array.isArray(s.storage) ? s.storage : []).slice(0, 300).map(g => ({ kind: ['weapon', 'armor', 'gear', 'ammo', 'cyber'].includes(g.kind) ? g.kind : 'gear', where: str(g.where || 'Apartment', 40), data: g.data && typeof g.data === 'object' ? JSON.parse(JSON.stringify(g.data).slice(0, 4000)) : { name: str(g.name || 'Item', 80) } }));
    out.storageLocs = (Array.isArray(s.storageLocs) && s.storageLocs.length ? s.storageLocs : ['Apartment', 'Vehicle']).slice(0, 20).map(x => str(x, 40));
    // ammo on person: rounds by type (old "supplies" that look like ammo move here; the rest become gear with a count)
    let sup = Array.isArray(s.supplies) ? s.supplies : [];
    out.ammo = (Array.isArray(s.ammo) ? s.ammo : []).slice(0, 40).map(a => ({ name: str(a.name || 'Rounds', 60), rounds: clamp(a.rounds, 0, 99999), cost: clamp(a.cost || 0, 0, 1e6), per: clamp(a.per || 0, 0, 1000) }));
    for (const x of sup) { if (!x || !x.name) continue; if (/round|shell|ammo|bolt|arrow|pellet|reload|\bmm\b|cal\b|\.\d/i.test(x.name)) out.ammo.push({ name: str(x.name, 60), rounds: clamp(x.qty, 0, 99999), cost: 0, per: 0 }); else out.gear.push({ name: str(x.name, 80), notes: str(x.notes || '', 400), qty: clamp(x.qty || 1, 1, 9999), cost: 0 }); }
    out.chips = (Array.isArray(s.chips) ? s.chips : []).slice(0, 20).map(c => ({ name: str(c.name || 'Chip', 60), lvl: clamp(c.lvl || 1, 1, 10), stat: str(c.stat || '', 6), type: str(c.type || '', 10), cost: clamp(c.cost || 0, 0, 1e6) }));
    out.supplies = [];
    out.stable = !!s.stable && woundInfo(out.damage).mortal != null; out.treated = ['medtech', 'firstaid'].includes(s.treated) && out.damage > 0 ? s.treated : ''; out.healPool = clamp(s.healPool || 0, 0, 1);
    out.medPlace = MED_PLACES.some(x => x[0] === s.medPlace) ? s.medPlace : ''; out.nano = !!s.nano && out.damage > 0;
    out.speedheal = s.speedheal && typeof s.speedheal === 'object' ? { ref: clamp(s.speedheal.ref || 0, 0, 3), days: clamp(s.speedheal.days || 0, 0, 7) } : null;
    out.medTry = {}; for (const k of ['firstaid', 'medtech']) if (s.medTry && s.medTry[k] !== undefined) out.medTry[k] = clamp(s.medTry[k], -9999, 99999);
    out.ip = clamp(s.ip || 0, 0, 1e6); out.ipLog = (Array.isArray(s.ipLog) ? s.ipLog : []).slice(-60).map(x => ({ t: clamp(x.t || 0, 0, 1e14), n: clamp(x.n, -1e6, 1e6), why: str(x.why || '', 120) }));
    out.lifepath = str(s.lifepath || '', 8000); out.quickDone = !!s.quickDone;
    out.dmods = {}; for (const k of DMOD_KEYS) { const v = Number(s.dmods && s.dmods[k]) || 0; if (v) out.dmods[k] = clamp(v, -9999, 9999); }
    out.living = (Array.isArray(s.living) ? s.living : []).slice(0, 20).map(x => str(x, 24));
    if (Array.isArray(s.macros)) out.macros = s.macros.slice(0, 60).map(m => ({ id: str(m.id || uid(), 20), name: str(m.name || 'Macro', 40), formula: str(m.formula, 200), kind: ['hit', 'dmg'].includes(m.kind) ? m.kind : '' }));
    // Humanity is worked out automatically: EMP × 10, minus every cyberware's Humanity Loss, minus any other loss
    // (therapy can make that negative). Sheets from before this keep their current Humanity.
    { const hmax = humanityMax(out), cy = cyberLoss(out).total;
      const other = s.humanityOther !== undefined && s.humanityOther !== null && s.humanityOther !== '' ? clamp(s.humanityOther, -300, 600) : clamp(hmax - cy - (s.humanity === undefined ? hmax - cy : clamp(s.humanity, -100, 200)), -300, 600);
      out.humanityOther = other; out.humanity = hmax - cy - other; }
    if (Array.isArray(s.mods)) out.mods = s.mods.filter(m => m && m.auto !== 'str').slice(0, 60).map(m => ({ id: str(m.id || uid(), 20), name: str(m.name || 'Modifier', 40), value: cleanModValue(m.value) || '+0', applies: ['hit', 'dmg', 'both'].includes(m.applies) ? m.applies : 'hit', on: !!m.on, auto: m.auto === 'str' ? 'str' : undefined }));
    return out;
  }

  // ---------- movement in combat ----------
  // While anyone is on the initiative tracker, a token linked to a character can move up to its run
  // distance (MA x 3 m) per round, split across as many moves as it likes. One grid square = 2 m.
  function combatOn(state) { return !!(state.init && state.init.list && state.init.list.length); }
  function tokenRun(state, t) { const sh = t && t.sheetId && state.sheets[t.sheetId]; return sh ? derived(sh).run : null; }
  function mapFor(state, pid) { return (state.playerMaps && state.playerMaps[pid] && state.maps[state.playerMaps[pid]]) ? state.playerMaps[pid] : state.activeMapId; }
  function scaleOf(m) { return (m && Number(m.scale)) || 2; } // metres per grid square (Roll20's "one square =")
  function moveMetres(m, x1, y1, x2, y2) { return Math.round(Math.hypot(x2 - x1, y2 - y1) / m.grid.size * scaleOf(m) * 10) / 10; }
  function movedThisRound(state, t) { upgrade(state); return Number(state.init.moved[t.id]) || 0; }
  function isTokensTurn(state, t) { const cur = state.init.list[state.init.turn]; return !!(cur && t.sheetId && cur.sheetId === t.sheetId); }

  // ---------- attacks against a target ----------
  const RANGE_BANDS = [['Point blank', 10], ['Close', 15], ['Medium', 20], ['Long', 25], ['Extreme', 30]];
  const COVER = [['Sheetrock', 5], ['Wood door', 5], ['Concrete', 10], ['Car body', 10], ['Heavy wood', 15], ['Steel door', 20], ['Brick wall', 25], ['Mailbox', 25], ['Curb', 25], ['Stone wall', 30], ['Tree / pole', 30], ['Engine block', 35], ['Hydrant', 35]];
  const UNARMED = { punch: { name: 'Punch', dmg: '1d6', half: true }, strike: { name: 'Strike', dmg: '1d6', half: true }, kick: { name: 'Kick', dmg: '1d6', half: false } };
  const MELEE_SKILLS = ['melee', 'fencing', 'brawling', 'martial arts'];
  function isMeleeWeapon(w) { return !!w && (MELEE_SKILLS.includes(String(w.skill || '').toLowerCase()) || /melee|knife|sword|club|blade|axe|katana|baton|fist|unarmed/i.test(w.type || '')); }
  // weapon range in metres: the number on the weapon, or the usual range for its type
  function weaponRange(w, sheet) {
    const n = parseFloat(String(w && w.range || '').replace(/[^0-9.]/g, ''));
    if (n > 0) return n;
    const t = String((w && (w.type + ' ' + w.skill)) || '').toLowerCase();
    if (/thrown|grenade/.test(t)) return statVal(sheet, 'BODY') * 10;
    if (/smg|submachine/.test(t)) return 150;
    if (/shotgun/.test(t)) return 50;
    if (/rifle|sniper|assault|heavy/.test(t)) return 400;
    return 50; // pistols and anything else
  }
  function rangeBand(dist, range) {
    if (dist <= 3) return 0;                 // point blank: right next to them, diagonals included
    if (dist <= range / 4) return 1;
    if (dist <= range / 2) return 2;
    if (dist <= range) return 3;
    if (dist <= range * 2) return 4;
    return -1;                               // out of range
  }
  function tokenCentre(t, m) { const p = t.size * m.grid.size; return [t.x + p / 2, t.y + p / 2]; }
  function tokenDistance(m, a, b) { const [x1, y1] = tokenCentre(a, m), [x2, y2] = tokenCentre(b, m); return Math.round(Math.hypot(x2 - x1, y2 - y1) / m.grid.size * scaleOf(m) * 10) / 10; }
  function locName(k) { const l = LOCS.find(x => x[0] === k); return l ? l[1] : k; }
  function rollLocation() { const r = rnd(10); return r === 1 ? 'head' : r <= 4 ? 'torso' : r === 5 ? 'rArm' : r === 6 ? 'lArm' : r <= 8 ? 'rLeg' : 'lLeg'; }
  function skillVal(sheet, name) { const k = (sheet.skills || []).find(x => x.name.toLowerCase() === String(name || '').toLowerCase()); return k ? Number(k.value) || 0 : 0; }
  // Cyberpunk 2020 strength damage bonus (melee and unarmed), from BODY
  function strengthBonus(body) { return body <= 2 ? -2 : body <= 4 ? -1 : body <= 7 ? 0 : body <= 9 ? 1 : body === 10 ? 2 : body <= 12 ? 4 : body <= 14 ? 6 : 8; }
  function safeFormula(f) { f = String(f || '').replace(/\s+/g, ''); if (!f) return ''; if (!/^[+-]/.test(f)) f = '+' + f; try { roll('0' + f); return f; } catch (e) { return null; } }

  // the whole attack, rolled by the DM's app: to-hit vs range (or the target's dodge in melee), then damage
  function resolveAttack(state, req, sender) {
    upgrade(state);
    const m = state.maps[req.mapId]; if (!m) return { error: 'No map' };
    const at = m.tokens[req.attackerToken], tt = m.tokens[req.targetToken];
    if (!at || !tt) return { error: 'Pick a target on the map first' };
    if (at.id === tt.id) return { error: "You can't target yourself" };
    const ash = at.sheetId && state.sheets[at.sheetId]; if (!ash) return { error: 'Your token needs to be linked to your character' };
    if (!sender.isGM && !ash.ownerId) return { error: 'Only the DM can attack with NPCs' };
    const tsh = tt.sheetId && state.sheets[tt.sheetId];
    const attacker = clone(ash), target = tsh ? clone(tsh) : null;
    const tName = (target && target.name) || tt.name || 'the target';
    const lines = []; const dist = tokenDistance(m, at, tt);
    // the weapon (or bare hands)
    let w, wi = -1, unarmed = null;
    if (String(req.weapon).startsWith('unarmed:')) { unarmed = UNARMED[String(req.weapon).slice(8)] || UNARMED.punch; }
    else { wi = Number(req.weapon); w = attacker.weapons[wi]; if (!w) return { error: 'Pick a weapon' }; }
    const melee = !!unarmed || isMeleeWeapon(w);
    const wName = unarmed ? unarmed.name : (w.name || 'weapon');
    if (melee && dist > 3) return { error: 'Too far for a melee attack (' + dist + ' m). Move next to them first.' };
    if (w && w.jammed) return { error: (w.name || 'The weapon') + ' is jammed. Clear it first (Combat tab → UNJAM, or reload).' };
    if (!melee && req.mode === 'suppress') return resolveSuppress(state, req, m, at, tt, attacker, w, wName, dist, lines);
    // mode & ammo
    let mode = melee ? 'single' : (['single', 'burst', 'auto'].includes(req.mode) ? req.mode : 'single');
    const mag = w ? (parseInt(w.shots, 10) || 0) : 0;
    let rounds = mode === 'burst' ? 3 : mode === 'auto' ? clamp(req.rounds || 10, 1, 200) : 1;
    if (!melee && mag > 0) {
      const left = clamp(w.left === undefined ? mag : w.left, 0, 9999);
      if (left <= 0) return { error: '*Click* ' + wName + ' is empty. Reload first.' };
      if (rounds > left) { lines.push('Only ' + left + ' round' + (left === 1 ? '' : 's') + ' left, firing those'); rounds = left; }
      w.left = left - rounds;
    }
    // to-hit
    const skillName = unarmed ? (skillVal(attacker, 'Martial Arts') > skillVal(attacker, 'Brawling') ? 'Martial Arts' : 'Brawling') : (w.skill || weaponSkill(w.type));
    const skill = skillVal(attacker, skillName);
    // the stat the skill uses (REF normally; whatever the player picked on their sheet)
    const skObj = (attacker.skills || []).find(x => x.name.toLowerCase() === String(skillName).toLowerCase());
    const atkStat = skObj && STATS.includes(skObj.stat) ? skObj.stat : 'REF';
    const ref = effStat(attacker, atkStat);
    const wa = unarmed ? 0 : (Number(w.wa) || 0);
    const hitMod = safeFormula(req.hitMod); if (hitMod === null) return { error: 'Bad to-hit modifier' };
    const dmgMod = safeFormula(req.dmgMod); if (dmgMod === null) return { error: 'Bad damage modifier' };
    let bonus = ref + skill + wa; const parts = [atkStat + ' ' + ref, skillName + ' ' + skill]; if (wa) parts.push('WA ' + (wa > 0 ? '+' : '') + wa);
    let band = -1, dv = null, range = null;
    if (!melee) {
      range = weaponRange(w, attacker); band = rangeBand(dist, range);
      if (band < 0) return { error: tName + ' is out of range: ' + dist + ' m, ' + wName + ' reaches ' + (range * 2) + ' m at most' };
      dv = RANGE_BANDS[band][1];
      if (mode === 'burst' && (band === 1 || band === 2)) { bonus += 3; parts.push('burst +3'); }
      if (mode === 'auto') { const k = Math.floor(rounds / 10); if (k) { const v = band <= 1 ? k : -k; bonus += v; parts.push('full auto ' + (v > 0 ? '+' : '') + v); } }
    }
    const called = LOCS.some(l => l[0] === req.called) ? req.called : '';
    if (called) { bonus -= 4; parts.push('called shot −4'); }
    const atk = roll('1d10!' + (bonus >= 0 ? '+' : '') + bonus + (hitMod || ''));
    lines.push('Attack: ' + rollToText(atk) + '  (' + parts.join(' + ').replace(/\+ -/g, '− ') + (hitMod ? ' + modifiers ' + hitMod : '') + ')' + (req.hitNote ? '  [' + str(req.hitNote, 200) + ']' : ''));
    let hit, margin;
    if (melee) {
      if (target) {
        const dodge = Math.max(skillVal(target, 'Dodge & Escape'), skillVal(target, 'Dodge/Escape'));
        const def = roll('1d10!+' + (effStat(target, 'REF') + dodge));
        lines.push(tName + ' dodges: ' + rollToText(def) + ' (REF + Dodge & Escape)');
        hit = !atk.fumble && atk.total > def.total; margin = atk.total - def.total;
      } else { dv = 15; hit = !atk.fumble && atk.total >= dv; margin = atk.total - dv; lines.push('Needs ' + dv + ' (target has no sheet)'); }
    } else {
      lines.push('Range: ' + dist + ' m · ' + RANGE_BANDS[band][0] + ' (weapon range ' + range + ' m) → needs ' + dv);
      hit = !atk.fumble && atk.total >= dv; margin = atk.total - dv;
    }
    const fOps = [], fPlain = [];
    if (atk.fumble) rollFumble(state, m, at, attacker, w, unarmed, tt, lines, fPlain, fOps);
    const need = melee && target ? null : dv;
    // how many bullets land
    let hits = 0;
    if (hit) {
      if (mode === 'burst') { const r = roll('1d6'); hits = Math.ceil(r.total / 2); lines.push('Burst: 1d6[' + r.total + '] ÷ 2 → ' + hits + ' round' + (hits === 1 ? '' : 's') + ' hit'); }
      else if (mode === 'auto') { hits = Math.min(rounds, Math.max(1, margin)); lines.push('Full auto: beat the roll by ' + margin + ' → ' + hits + ' of ' + rounds + ' rounds hit'); }
      else hits = 1;
    }
    // damage, one hit at a time
    let totalWounds = 0; const hitDetail = [];
    const cover = clamp(req.cover || 0, 0, 100);
    const mono = melee && !unarmed && /mono/i.test((w.name || '') + ' ' + (w.type || ''));
    const ap = !!req.ap || mono; // monoblades cut through armor: SP counts half
    const maBonus = unarmed && skillName === 'Martial Arts' ? skill : 0;
    const sdb = melee ? strengthBonus(statVal(attacker, 'BODY')) : 0;
    if (melee && sdb) lines.push('Strength bonus (BODY ' + statVal(attacker, 'BODY') + '): ' + (sdb > 0 ? '+' : '') + sdb + ' damage');
    if (mono) lines.push('Monoblade: armor counts half');
    const plain = [];
    for (let h = 0; h < hits; h++) {
      const loc = called || rollLocation();
      let dmgRoll; try { dmgRoll = roll((unarmed ? unarmed.dmg : String(w.damage || '1d6').replace(/D/g, 'd')) + (dmgMod || '') + (maBonus ? '+' + maBonus : '') + (sdb ? (sdb > 0 ? '+' : '') + sdb : '')); } catch (e) { return { error: 'The damage "' + (w && w.damage) + '" isn\'t a dice roll like 2d6+3' }; }
      let dmg = Math.max(0, dmgRoll.total); if (unarmed && unarmed.half) dmg = Math.max(1, Math.ceil(dmg / 2));
      const d = { loc, rolled: dmg, text: rollToText(dmgRoll) + (unarmed && unarmed.half ? ' ÷ 2 = ' + dmg : '') };
      if (target) {
        let sp = effSP(target, loc) + cover; if (ap) sp = Math.floor(sp / 2);
        let through = Math.max(0, dmg - sp);
        const btm = derived(target).btm;
        const undoubled = through > 0 ? Math.max(1, through + btm) : 0; // what the hit does before the head doubling
        if (through > 0 && loc === 'head') through *= 2;
        const wounds = through > 0 ? Math.max(1, through + btm) : 0;
        const spBefore = effSP(target, loc);
        if (through > 0 && ablate(target, loc)) d.wear = true; // armor that gets punched through loses 1 SP there
        target.damage = Math.min(41, target.damage + wounds); totalWounds += wounds; if (wounds > 0) { target.stable = false; target.treated = ''; }
        Object.assign(d, { sp, through, btm, wounds, spAfter: effSP(target, loc) });
        // 2020: more than 8 damage to the head in one hit kills; to a limb, it is severed (death save at Mortal 0)
        if (wounds > 8 && loc === 'head') { d.note = 'More than 8 to the head: killed outright'; target.damage = 41; }
        else if (wounds > 8 && loc !== 'torso') d.note = 'Limb took more than 8: severed or crushed. Death save at Mortal 0';
        plain.push(wounds > 0 ? locName(loc) + ': ' + dmg + ' damage beat the armor (SP ' + sp + '). ' + tName + ' takes ' + wounds + ' wound' + (wounds === 1 ? '' : 's') + (d.wear ? '. Armor there drops to SP ' + d.spAfter : '') + '.' + (d.note ? ' ' + d.note + '!' : '')
          : locName(loc) + ': ' + dmg + ' damage, but the armor (SP ' + sp + ') stopped it all.');
      } else plain.push(locName(loc) + ': ' + dmg + ' damage (no character sheet, so nothing is marked off).');
      hitDetail.push(d);
      lines.push('Hit ' + (h + 1) + ' · ' + locName(loc) + ': ' + d.text + (target ? '  − SP ' + d.sp + (ap ? ' (AP)' : '') + (d.through > 0 && loc === 'head' ? ' → ×2 head' : '') + ' − BTM ' + (-d.btm) + ' = ' + d.wounds + ' wound' + (d.wounds === 1 ? '' : 's') + (d.wear ? ' (armor −1 SP)' : '') : '') + (d.note ? '  ⚠ ' + d.note : ''));
    }
    // stun save for the target (a failed one marks the token Stunned; dead marks it Dead)
    const ops = [], tailPlain = [];
    if (target && totalWounds > 0) afterDamage(state, m, tt, target, tName, lines, tailPlain, ops);
    if (w) ops.push({ type: 'sheet.upsert', sheet: sanitizeSheet(attacker) });
    if (target && totalWounds > 0) ops.push({ type: 'sheet.upsert', sheet: sanitizeSheet(target) });
    ops.push(...fOps);
    const title = attacker.name + ' → ' + tName + ' · ' + wName + (mode === 'burst' ? ' (3-round burst)' : mode === 'auto' ? ' (full auto, ' + rounds + ' rounds)' : '');
    // the short, plain-English version at the top of the result
    const head = atk.fumble ? 'Rolled a 1: fumble! The attack goes wrong.' : !hit ? 'Missed: rolled ' + atk.total + (melee && target ? ', ' + tName + ' dodged with ' + (atk.total - margin) : ', needed ' + dv) + '.'
      : 'Hit! Rolled ' + atk.total + (melee && target ? ' vs dodge ' + (atk.total - margin) : ' (needed ' + dv + ')') + (called ? ', aimed at the ' + locName(called).toLowerCase() : '') + '.';
    const en = explodeNote(atk);
    return { ops, combat: { title, hit, hits, wounds: totalWounds, lines, plain: [head].concat(en ? [en] : [], fPlain, plain, tailPlain), attack: atk.total, dv, fumble: atk.fumble, crit: atk.crit } };
  }

  // ---------- journal visibility ----------
  // vis.mode: 'gm' (DM only), 'all' (everyone), 'some' (DM + the players in vis.ids). Owners always see their own.
  function canSeeEntry(state, e, pid) {
    if (!e) return false;
    if (pid === state.gmId || e.ownerId === pid) return true;
    const v = e.vis || {};
    return v.mode === 'all' || (v.mode === 'some' && Array.isArray(v.ids) && v.ids.includes(pid));
  }
  function journalView(state, pid) {
    upgrade(state);
    const entries = new Set(), folders = new Set();
    for (const id in state.journal.entries) { const e = state.journal.entries[id]; if (canSeeEntry(state, e, pid)) { entries.add(id); if (e.folderId && state.journal.folders[e.folderId]) folders.add(e.folderId); } }
    if (pid === state.gmId) for (const id in state.journal.folders) folders.add(id);
    return { entries, folders };
  }
  // what to send one player after journal changes: only what they're allowed to see, and removals for what they lost
  function journalDiff(state, before, pid, changed) {
    const after = journalView(state, pid); const out = [];
    for (const id of after.folders) if (!before.folders.has(id) || changed.has('f:' + id)) out.push({ type: 'journal.folder.upsert', folder: state.journal.folders[id] });
    for (const id of after.entries) if (!before.entries.has(id) || changed.has('e:' + id)) out.push({ type: 'journal.entry.upsert', entry: state.journal.entries[id] });
    for (const id of before.entries) if (!after.entries.has(id)) out.push({ type: 'journal.entry.delete', id });
    for (const id of before.folders) if (!after.folders.has(id)) out.push({ type: 'journal.folder.delete', id });
    return out;
  }
  function cleanVis(v, state) {
    v = v || {}; const mode = ['gm', 'all', 'some'].includes(v.mode) ? v.mode : 'gm';
    return { mode, ids: mode === 'some' ? (Array.isArray(v.ids) ? v.ids : []).filter(id => state.players[id]).slice(0, 50) : [] };
  }
  function cleanTrack(t) {
    const out = { id: str(t.id || uid(), 20), name: str(t.name || 'Track', 80), kind: t.kind === 'sound' ? 'sound' : 'music', url: /^https:\/\//.test(String(t.url || '')) ? str(t.url, 2000) : '', file: !!t.file, size: clamp(t.size || 0, 0, 1e9) };
    // songs found on YouTube for a Spotify link: [{ v: video id, d: seconds, n: name }]
    if (Array.isArray(t.queue)) { const q = t.queue.filter(x => x && /^[\w-]{11}$/.test(String(x.v))).slice(0, 100).map(x => ({ v: String(x.v), d: clamp(Number(x.d) || 0, 0, 36000), n: str(x.n || '', 120) })); if (q.length) out.queue = q; }
    if (/^https:\/\/open\.spotify\.com\//.test(String(t.src || ''))) out.src = str(t.src, 300);
    return out;
  }

  // ================= MORE COMBAT RULES (fumbles, saves, suppressive fire, blasts) =================
  // one hit of damage on a sheet: armor (and cover) stops some, BTM lowers it, a head hit doubles. Changes the sheet.
  function hitOne(target, dmgExpr, loc, ap, cover) {
    let r; try { r = roll(String(dmgExpr || '1d6').replace(/D/g, 'd')); } catch (e) { r = roll('1d6'); }
    const dmg = Math.max(0, r.total); let sp = effSP(target, loc) + (cover || 0); if (ap) sp = Math.floor(sp / 2);
    let through = Math.max(0, dmg - sp); if (through > 0 && loc === 'head') through *= 2;
    const btm = derived(target).btm; const wounds = through > 0 ? Math.max(1, through + btm) : 0;
    if (through > 0) ablate(target, loc);
    target.damage = Math.min(41, (Number(target.damage) || 0) + wounds); if (wounds > 0) { target.stable = false; target.treated = ''; }
    let note = ''; if (wounds > 8 && loc === 'head') { note = 'killed outright (more than 8 to the head)'; target.damage = 41; } else if (wounds > 8 && loc !== 'torso') note = 'limb severed or crushed';
    return { loc, dmg, sp, wounds, note, text: rollToText(r) + ' − SP ' + sp + (ap ? ' (AP)' : '') + (loc === 'head' && through > 0 ? ' ×2 head' : '') + ' − BTM ' + (-btm) + ' = ' + wounds + ' wound' + (wounds === 1 ? '' : 's') };
  }
  const hitPlain = (name, d) => locName(d.loc) + ': ' + d.dmg + ' damage vs SP ' + d.sp + ' → ' + (d.wounds ? name + ' takes ' + d.wounds + ' wound' + (d.wounds === 1 ? '' : 's') : 'armor stopped it') + (d.note ? ' (' + d.note + ')' : '') + '.';
  // after damage: stun save, and the token markers that go with it
  function afterDamage(state, m, tok, target, name, lines, plain, ops) {
    if (target.damage >= 41) { lines.push('☠ ' + name + ' is DEAD.'); plain.push(name + ' is dead.'); if (tok) ops.push({ type: 'token.update', mapId: m.id, id: tok.id, patch: { conds: [...new Set((tok.conds || []).filter(c => c !== 'stunned').concat('dead'))] } }); return; }
    const dd = derived(target); const st = roll('1d10'); const ok = st.total <= dd.stunTarget;
    lines.push(name + ' is now ' + woundInfo(target.damage).label + ' (' + target.damage + '/40). Stun save: 1d10[' + st.total + '] vs ' + dd.stunTarget + ' or less → ' + (ok ? 'stays up' : 'STUNNED'));
    plain.push(name + ' is ' + woundInfo(target.damage).label.toLowerCase() + ' (' + target.damage + '/40). Stun save ' + st.total + ' vs ' + dd.stunTarget + ': ' + (ok ? 'stays on their feet.' : 'STUNNED and out of action until they recover.'));
    if (!ok && tok) ops.push({ type: 'token.update', mapId: m.id, id: tok.id, patch: { conds: [...new Set((tok.conds || []).concat('stunned'))] } });
    if (dd.deathTarget !== null && !target.stable) { lines.push('Mortally wounded: death save every turn (' + dd.deathTarget + ' or less on 1d10) until stabilized.'); plain.push(name + ' is dying: they roll a death save at the start of each of their turns until someone stabilizes them.'); }
  }
  // Cyberpunk 2020 combat fumble table (rolled on a natural 1)
  const FUMBLES = [[4, 'Just a bad miss, nothing else goes wrong.'], [5, 'Drops the weapon.'], [6, 'The weapon goes off wild (or hits something harmless). A round is wasted.'], [7, 'The weapon jams (or gets stuck). Clear it before using it again.'], [8, 'Hurts themself!'], [10, 'Hits someone on their own side!']];
  function rollFumble(state, m, at, attacker, w, unarmed, tt, lines, plain, ops) {
    const f = roll('1d10').total; const row = FUMBLES.find(x => f <= x[0]); const name = attacker.name;
    lines.push('Fumble table: 1d10[' + f + '] → ' + row[1]); plain.push('Fumble roll ' + f + ': ' + row[1]);
    const dmgExpr = unarmed ? unarmed.dmg : String((w && w.damage) || '1d6');
    if (f === 5 && w) { w.hand = ''; w.dropped = true; plain.push(name + ' has to spend an action picking it up.'); }
    if (f === 6 && w && parseInt(w.shots, 10) > 0) w.left = Math.max(0, (Number(w.left) || 0) - 1);
    if (f === 7 && w) w.jammed = true;
    if (f === 8) { const d = hitOne(attacker, dmgExpr, rollLocation(), false, 0); lines.push('Self-hit · ' + locName(d.loc) + ': ' + d.text); plain.push(hitPlain(name, d)); afterDamage(state, m, at, attacker, name, lines, plain, ops); }
    if (f >= 9) { // nearest other character token that isn't the target
      const [ax, ay] = tokenCentre(at, m); let best = null, bd = 1e9;
      for (const t of Object.values(m.tokens)) { if (t.id === at.id || t.id === tt.id || !t.sheetId || !state.sheets[t.sheetId]) continue; const [x, y] = tokenCentre(t, m); const dd = Math.hypot(x - ax, y - ay); if (dd < bd) { bd = dd; best = t; } }
      if (!best) plain.push('Nobody else is close enough, so the shot goes wild.');
      else { const s2 = clone(state.sheets[best.sheetId]); const d = hitOne(s2, dmgExpr, rollLocation(), false, 0); lines.push('Hits ' + s2.name + ' · ' + locName(d.loc) + ': ' + d.text); plain.push(hitPlain(s2.name, d)); afterDamage(state, m, best, s2, s2.name, lines, plain, ops); ops.push({ type: 'sheet.upsert', sheet: sanitizeSheet(s2) }); }
    }
  }
  // "rolled a 10, it exploded: 10 + 4" for the plain summary
  function explodeNote(r) { const d = r.parts.find(p => p.kind === 'dice' && p.label.endsWith('!')); if (!d) return ''; const ch = d.rolls[0] || []; return ch.length > 1 ? 'The d10 exploded: ' + ch.join(' + ') + ' = ' + ch.reduce((a, b) => a + b, 0) + '.' : ''; }
  // suppressive fire: hose an area. Everyone in it saves (1d10 + REF + Athletics) against rounds ÷ width, or takes 1d6 of the rounds.
  function resolveSuppress(state, req, m, at, tt, attacker, w, wName, dist, lines) {
    const width = clamp(req.width || 4, 1, 40); const mag = parseInt(w.shots, 10) || 0;
    let rounds = clamp(req.rounds || 20, 1, 200); if (mag > 0) { const left = clamp(w.left === undefined ? mag : w.left, 0, 9999); if (left <= 0) return { error: '*Click* ' + wName + ' is empty. Reload first.' }; rounds = Math.min(rounds, left); w.left = left - rounds; }
    const dv = Math.max(1, Math.ceil(rounds / width)); const [cx, cy] = tokenCentre(tt, m); const ppm = m.grid.size / scaleOf(m); const ops = [], plain = [];
    lines.push('Suppressive fire: ' + rounds + ' rounds over ' + width + ' m. Anyone in the zone saves 1d10 + REF + Athletics against ' + dv + '.');
    plain.push(attacker.name + ' sprays ' + rounds + ' rounds across a ' + width + ' m zone. Everyone caught in it must beat ' + dv + ' (1d10 + REF + Athletics) or get hit.');
    let wounds = 0, nHit = 0;
    for (const t of Object.values(m.tokens)) {
      if (t.id === at.id) continue; const [x, y] = tokenCentre(t, m); if (Math.hypot(x - cx, y - cy) / ppm > width / 2 + 0.01) continue;
      const sh = t.sheetId && state.sheets[t.sheetId]; const name = (sh && sh.name) || t.name || 'someone';
      if (!sh) { plain.push(name + ' is in the zone (no sheet: the DM decides).'); continue; }
      const s2 = clone(sh); const sv = roll('1d10!+' + (effStat(s2, 'REF') + skillVal(s2, 'Athletics')));
      if (sv.total >= dv) { lines.push(name + ' save ' + rollToText(sv) + ' ≥ ' + dv + ' → safe'); plain.push(name + ' dives clear (' + sv.total + ').'); continue; }
      const n = Math.min(rounds, roll('1d6').total); nHit++; lines.push(name + ' save ' + rollToText(sv) + ' < ' + dv + ' → hit by ' + n + ' round' + (n === 1 ? '' : 's'));
      plain.push(name + ' fails the save (' + sv.total + ') and is hit ' + n + ' time' + (n === 1 ? '' : 's') + '.');
      for (let i = 0; i < n; i++) { const d = hitOne(s2, w.damage, rollLocation(), !!req.ap, 0); wounds += d.wounds; lines.push('  · ' + locName(d.loc) + ': ' + d.text); plain.push('  ' + hitPlain(name, d)); }
      afterDamage(state, m, t, s2, name, lines, plain, ops); ops.push({ type: 'sheet.upsert', sheet: sanitizeSheet(s2) });
    }
    ops.unshift({ type: 'sheet.upsert', sheet: sanitizeSheet(attacker) });
    return { ops, transient: [{ type: 'blast', mapId: m.id, x: cx, y: cy, r: width / 2 * ppm, kind: 'suppress' }], combat: { title: attacker.name + ' · ' + wName + ' (suppressive fire, ' + rounds + ' rounds)', hit: nHit > 0, hits: nHit, wounds, lines, plain, attack: 0, dv } };
  }
  function blastRadius(w) { const t = (w.notes || '') + ' ' + (w.type || '') + ' ' + (w.name || ''); const mm = t.match(/(\d+(?:\.\d+)?)\s*m(?:etre|eter)?s?\s*radius/i) || t.match(/radius\s*(\d+(?:\.\d+)?)/i); return mm ? Number(mm[1]) : /grenade|rocket|missile|explosive|rpg|launcher|c-?6|plastique/i.test(t) ? 5 : 0; }
  // a grenade / rocket / explosive at a spot on the map: roll to hit the spot, scatter on a miss, then everyone in the radius takes damage
  function resolveArea(state, req, sender) {
    upgrade(state); const m = state.maps[req.mapId]; if (!m) return { error: 'No map' };
    const at = m.tokens[req.attackerToken]; if (!at) return { error: 'Your token is not on this map' };
    const ash = at.sheetId && state.sheets[at.sheetId]; if (!ash) return { error: 'Your token needs to be linked to your character' };
    if (!sender.isGM && !ash.ownerId) return { error: 'Only the DM can attack with NPCs' };
    const attacker = clone(ash); const wi = Number(req.weapon); const w = attacker.weapons[wi]; if (!w) return { error: 'Pick a weapon' };
    if (w.jammed) return { error: (w.name || 'The weapon') + ' is jammed. Clear it first.' };
    const radius = clamp(req.radius || blastRadius(w) || 5, 0.5, 60); const ppm = m.grid.size / scaleOf(m);
    let x = clamp(req.x, -1e5, 1e5), y = clamp(req.y, -1e5, 1e5); const [ax, ay] = tokenCentre(at, m);
    const dist = Math.round(Math.hypot(x - ax, y - ay) / ppm * 10) / 10;
    const thrown = /grenade/i.test((w.type || '') + ' ' + (w.name || '')) && !/launcher/i.test(w.name || '');
    const range = thrown ? statVal(attacker, 'BODY') * 10 : weaponRange(w, attacker); const band = rangeBand(dist, range);
    if (band < 0) return { error: 'Too far: ' + dist + ' m, ' + (w.name || 'this') + ' reaches ' + range * 2 + ' m at most' + (thrown ? ' (throwing range = BODY × 10 m)' : '') };
    const skillName = thrown ? 'Athletics' : (w.skill || weaponSkill(w.type)); const skill = skillVal(attacker, skillName); const ref = effStat(attacker, 'REF'); const wa = Number(w.wa) || 0;
    const dv = RANGE_BANDS[band][1]; const atk = roll('1d10!+' + (ref + skill + wa)); const lines = [], plain = [], ops = [];
    lines.push('Attack on the spot: ' + rollToText(atk) + ' (REF ' + ref + ' + ' + skillName + ' ' + skill + (wa ? ' + WA ' + wa : '') + ') vs ' + dv + ' (' + RANGE_BANDS[band][0] + ', ' + dist + ' m)');
    const hit = !atk.fumble && atk.total >= dv;
    if (!hit) { const dir = rnd(8) - 1, off = rnd(10); const a = dir * Math.PI / 4; x += Math.cos(a) * off * ppm; y += Math.sin(a) * off * ppm; const DIRS = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east'];
      lines.push('Missed: it scatters ' + off + ' m to the ' + DIRS[dir]); plain.push('Missed the spot (rolled ' + atk.total + ', needed ' + dv + '): it lands ' + off + ' m to the ' + DIRS[dir] + '.'); }
    else plain.push('Right on target (rolled ' + atk.total + ', needed ' + dv + ').');
    const en = explodeNote(atk); if (en) plain.push(en);
    // ammo / the grenade is used up
    const mag = parseInt(w.shots, 10) || 0;
    if (thrown || (mag <= 1 && /grenade|explosive|c-?6|plastique/i.test(w.type + ' ' + w.name))) attacker.weapons.splice(wi, 1);
    else if (mag > 0) { const left = clamp(w.left === undefined ? mag : w.left, 0, 9999); if (left <= 0) return { error: '*Click* ' + (w.name || 'The weapon') + ' is empty. Reload first.' }; w.left = left - 1; }
    const dmgR = roll(String(w.damage || '4d6').replace(/D/g, 'd')); lines.push('Blast damage: ' + rollToText(dmgR) + ', radius ' + radius + ' m');
    plain.push('BOOM: ' + dmgR.total + ' damage to everyone within ' + radius + ' m.');
    let wounds = 0, n = 0;
    for (const t of Object.values(m.tokens)) {
      const [tx, ty] = tokenCentre(t, m); if (Math.hypot(tx - x, ty - y) / ppm > radius + 0.01) continue;
      const sh = t.id === at.id ? attacker : t.sheetId && state.sheets[t.sheetId]; const name = (sh && sh.name) || t.name || 'someone'; n++;
      if (!sh) { plain.push(name + ' is caught in it (no sheet: the DM decides).'); continue; }
      const s2 = t.id === at.id ? attacker : clone(sh); const loc = rollLocation(); let sp = effSP(s2, loc); let through = Math.max(0, dmgR.total - sp); if (through > 0 && loc === 'head') through *= 2;
      const btm = derived(s2).btm; const wd = through > 0 ? Math.max(1, through + btm) : 0; if (through > 0) ablate(s2, loc); s2.damage = Math.min(41, (Number(s2.damage) || 0) + wd); if (wd) { s2.stable = false; s2.treated = ''; } wounds += wd;
      const d = { loc, dmg: dmgR.total, sp, wounds: wd, note: '' }; if (wd > 8 && loc === 'head') { d.note = 'killed outright (more than 8 to the head)'; s2.damage = 41; } else if (wd > 8 && loc !== 'torso') d.note = 'limb severed or crushed'; lines.push('  · ' + name + ' ' + locName(loc) + ': ' + dmgR.total + ' − SP ' + sp + ' − BTM ' + (-btm) + ' = ' + wd); plain.push(hitPlain(name, d));
      if (wd) afterDamage(state, m, t, s2, name, lines, plain, ops); if (s2 !== attacker) ops.push({ type: 'sheet.upsert', sheet: sanitizeSheet(s2) });
    }
    if (!n) plain.push('Nobody was in the blast.');
    ops.unshift({ type: 'sheet.upsert', sheet: sanitizeSheet(attacker) });
    return { ops, transient: [{ type: 'blast', mapId: m.id, x, y, r: radius * ppm, kind: 'blast' }], combat: { title: attacker.name + ' · ' + (w.name || 'Explosive') + ' (area ' + radius + ' m)', hit: n > 0, hits: n, wounds, lines, plain, attack: atk.total, dv, fumble: atk.fumble, crit: atk.crit } };
  }

  // ================= MEDICAL =================
  // Cyberpunk 2020, Friday Night Firefight: HEALING RATES (points a day) and stabilization modifiers
  const HEAL_RATE = { medtech: 1, firstaid: 0.5 };
  const MED_PLACES = [['', 'In the field', 0], ['ambulance', 'Trauma Team ambulance', 3], ['tank', 'Life suspension tank', 3], ['hospital', 'Full hospital & surgery', 5]];
  const medPlaceBonus = p => (MED_PLACES.find(x => x[0] === p.medPlace) || [0, 0, 0])[2];
  function healRate(p) { if (!p.treated) return 0; return HEAL_RATE[p.treated] + (p.speedheal ? 1 : 0) + (p.nano ? 1 : 0); }
  function healWhy(p) { return [p.treated === 'medtech' ? 'Medical Tech 1' : 'First Aid ½', p.speedheal ? 'Speed Heal +1' : '', p.nano ? 'nanotech +1' : ''].filter(Boolean).join(', '); }
  // Being Patient: what each wound state allows
  const PATIENT = { Light: 'Light: fully up and about, minor pain.', Serious: 'Serious: up and about, dressings changed daily, −2 REF on everything.', Critical: 'Critical: half of each day in bed to recover, only simple tasks at −4 REF, dressings twice a day, needs nursing care.', Mortal: 'Mortal: bedridden. From Mortal 3 on, usually in a coma (about half the time) and on life support.' };
  // Medical Tech is the Medtech's special ability (or a skill of that name if the sheet has one)
  function medTechVal(sh) { return Math.max(skillVal(sh, 'Medical Tech'), String(sh.role || '').toLowerCase() === 'medtech' ? (Number(sh.specialAbility) || 0) : 0); }
  function medSkill(sh, which) { return which === 'firstaid' ? skillVal(sh, 'First Aid') : which === 'medtech' ? medTechVal(sh) : Math.max(skillVal(sh, 'First Aid'), medTechVal(sh)); }
  function medSkillName(sh, which) { return which === 'firstaid' ? 'First Aid' : which === 'medtech' ? 'Medical Tech' : (medTechVal(sh) >= skillVal(sh, 'First Aid') ? 'Medical Tech' : 'First Aid'); }

  // ================= CHASES =================
  const CHASE_DV = [['Easy', 10], ['Average', 15], ['Difficult', 20], ['Very difficult', 25], ['Nearly impossible', 30]];
  function vehSkill(v) { const t = String((v && v.type) || ''); return /motorcycle|bike/i.test(t) ? 'Motorcycle' : /aerodyne|av-/i.test(t) ? 'Pilot (Vect. Thrust)' : /heli|gyro/i.test(t) ? 'Pilot (Gyro)' : /tank|apc|military/i.test(t) ? 'Operate Hvy. Machinery' : /boat/i.test(t) ? 'Pilot (Boat)' : 'Driving'; }
  function cleanChase(c, state) {
    c = c || {}; return { on: !!c.on, round: clamp(c.round || 1, 1, 999), escape: clamp(c.escape || 100, 10, 5000),
      cars: (Array.isArray(c.cars) ? c.cars : []).slice(0, 12).map(x => ({ id: str(x.id || uid(), 20), sheetId: str(x.sheetId || '', 20), vIdx: clamp(x.vIdx || 0, 0, 29), driverId: str(x.driverId || x.sheetId || '', 20), side: x.side === 'chase' ? 'chase' : 'run', pos: clamp(x.pos || 0, -9999, 99999), out: !!x.out, label: str(x.label || '', 60), last: str(x.last || '', 200) })),
      log: (Array.isArray(c.log) ? c.log : []).slice(-60).map(x => str(x, 300)) };
  }
  function chaseStatus(c) {
    const run = c.cars.filter(x => x.side === 'run' && !x.out), ch = c.cars.filter(x => x.side === 'chase' && !x.out);
    if (!run.length) return ch.length ? 'The chase is over: nobody is left running.' : '';
    if (!ch.length) return 'Escaped! Every pursuer is out of the chase.';
    const lead = Math.max(...run.map(x => x.pos)), best = Math.max(...ch.map(x => x.pos));
    const caught = run.filter(r => ch.some(p => p.pos >= r.pos)); if (caught.length) return 'CAUGHT: the pursuers have caught up with ' + caught.map(x => x.label).join(', ') + '.';
    if (lead - best >= c.escape) return 'ESCAPED: ' + lead + ' − ' + best + ' = ' + (lead - best) + ' m ahead (needed ' + c.escape + ').';
    return 'Gap: ' + (lead - best) + ' m (escape at ' + c.escape + ' m).';
  }

  // ================= LIFEPATH & NPCS (shared tables) =================
  // session log entry kinds
  const LOG_KINDS = ['roll', 'combat', 'money', 'medical', 'ip', 'chase', 'other'];
  function logKind(req, msg) { const t = req.type || ''; if (/^(heal|therapy)/.test(t)) return 'medical'; if (/^chase/.test(t)) return 'chase'; if (msg.combat) return 'combat'; if (/^(heal|therapy)/.test(t)) return 'medical'; if (/^ip\./.test(t)) return 'ip'; if (/^chase/.test(t)) return 'chase'; if (/^(shop|ncpd)/.test(t)) return 'money'; if (/^init/.test(t)) return 'combat'; if (msg.roll) return 'roll'; return 'other'; }
  function logText(msg) { if (msg.combat) return msg.combat.title + ': ' + ((msg.combat.plain || [])[0] || ''); if (msg.roll) return msg.name + ' rolled ' + (msg.label ? msg.label + ': ' : '') + msg.roll.total + ' (' + msg.roll.expr + ')'; return String(msg.text || '').slice(0, 400); }

  // whoever's turn starts: dying characters roll a death save, stunned ones try to shake it off
  function startOfTurn(state, e, out, chatMsg) {
    const sh = e && e.sheetId && state.sheets[e.sheetId]; if (!sh || sh.damage >= 41) return;
    const d = derived(sh); let tok = null, tm = null;
    for (const mid in state.maps) { const t = Object.values(state.maps[mid].tokens).find(x => x.sheetId === sh.id); if (t) { tok = t; tm = state.maps[mid]; if (mid === state.activeMapId) break; } }
    if (d.deathTarget !== null && !sh.stable) {
      const r = roll('1d10'); const ok = r.total <= d.deathTarget;
      if (!ok) { const ns = clone(sh); ns.damage = 41; const c = sanitizeSheet(ns); c.id = sh.id; c.ownerId = sh.ownerId; out.ops.push({ type: 'sheet.upsert', sheet: c }); if (tok) out.ops.push({ type: 'token.update', mapId: tm.id, id: tok.id, patch: { conds: [...new Set((tok.conds || []).filter(x => x !== 'stunned').concat('dead'))] } }); }
      out.ops.push({ type: 'chat', msg: chatMsg({ combat: { title: '☠ Death save · ' + sh.name, hit: ok, hits: 0, wounds: 0, lines: ['Death save: 1d10[' + r.total + '] vs ' + d.deathTarget + ' or less (' + woundInfo(sh.damage).label + ')'], plain: [ok ? sh.name + ' clings on (' + r.total + ' vs ' + d.deathTarget + '). Still dying: someone needs to stabilize them.' : sh.name + ' fails the death save (' + r.total + ' vs ' + d.deathTarget + ') and DIES.'] } }) });
      if (!ok) return;
    }
    if (tok && (tok.conds || []).includes('stunned')) {
      const r = roll('1d10'); const ok = r.total <= d.stunTarget;
      if (ok) out.ops.push({ type: 'token.update', mapId: tm.id, id: tok.id, patch: { conds: (tok.conds || []).filter(x => x !== 'stunned') } });
      out.ops.push({ type: 'chat', msg: chatMsg({ text: '💫 ' + sh.name + ' tries to recover from stun: 1d10[' + r.total + '] vs ' + d.stunTarget + ' → ' + (ok ? 'back in action!' : 'still stunned (loses this turn).') }) });
    }
  }
  // ---------- host: turn a request into committed ops ----------
  // sender = { id, isGM, name }
  function handleRequest(state, req, sender) {
    const out = handleRequestInner(state, req, sender);
    if (!out.error && req && req.type !== 'ic.say') {
      const ss = state.sessions || []; const sid = ss.length ? ss[ss.length - 1].id : '';
      for (const o of out.ops.slice()) { if (o.type !== 'chat') continue; const msg = o.msg; if (req.type === 'chat' && !msg.roll) continue; if (msg.talk) continue;
        out.ops.push({ type: 'log.add', e: { id: uid(), t: msg.ts || Date.now(), k: logKind(req, msg), txt: logText(msg), by: msg.name || '', sid, gm: !!msg.to } }); }
    }
    return out;
  }
  function handleRequestInner(state, req, sender) {
    const out = { ops: [], transient: [], error: null };
    const isGM = !!sender.isGM;
    const deny = (why) => { out.error = why || 'Not allowed'; return out; };
    const chatMsg = (extra) => Object.assign({ id: uid(), ts: Date.now(), from: sender.id, name: (state.players[sender.id] && state.players[sender.id].name) || sender.name || '?' }, extra);
    switch (req.type) {
      case 'chat': {
        const text = str(req.text, 2000).trim(); if (!text) return out;
        const m = text.match(/^\/(r|roll|gr|gmroll)\s+(\S+)\s*(.*)$/i);
        if (m) return handleRequestInner(state, { type: 'roll', formula: m[2], label: m[3], private: /^g/i.test(m[1]) }, sender);
        out.ops.push({ type: 'chat', msg: chatMsg({ text }) }); return out;
      }
      case 'roll': {
        let r; try { r = roll(req.formula); } catch (e) { return deny(e.message); }
        const priv = !!req.private;
        const msg = chatMsg({ label: str(req.label, 200), roll: r, private: priv, to: priv ? [sender.id, state.gmId] : null, kind: ['hit', 'dmg'].includes(req.kind) ? req.kind : '', ap: !!req.ap,
          target: (req.target !== undefined && req.target !== null && isFinite(Number(req.target))) ? clamp(req.target, -99, 999) : null });
        out.ops.push({ type: 'chat', msg });
        if (req.init && req.init.name) {
          upgrade(state); const init = clone(state.init);
          const key = req.init.sheetId || req.init.name;
          init.list = init.list.filter(e => (e.sheetId || e.name) !== key);
          init.list.push({ id: uid(), name: str(req.init.name, 60), value: r.total, sheetId: req.init.sheetId || null });
          init.list.sort((a, b) => b.value - a.value);
          out.ops.push({ type: 'init.set', init });
        }
        return out;
      }
      case 'player.upsert': {
        const p = state.players[sender.id] || {};
        out.ops.push({ type: 'player.upsert', player: { id: sender.id, name: str(req.name || p.name || 'Player', 40), color: /^#[0-9a-f]{6}$/i.test(req.color) ? req.color : (p.color || '#05d9e8'), isGM: sender.id === state.gmId } });
        return out;
      }
      case 'meta': {
        if (!isGM) return deny(); const op = { type: 'meta' };
        if (req.name) op.name = str(req.name, 80);
        if (req.day) op.day = clamp(req.day, 1, 99999);
        if (req.theme === null) op.theme = null;
        else if (req.theme) { const t = {}; for (const k of ['p', 's', 't', 'd', 'bg']) if (/^#[0-9a-f]{6}$/i.test(req.theme[k])) t[k] = req.theme[k]; if (t.p && t.bg) op.theme = t; }
        out.ops.push(op); return out;
      }
      case 'map.add': {
        if (!isGM) return deny();
        const m = newMap(req.name, isImg(req.img) ? req.img : '', clamp(req.w, 100, 16000), clamp(req.h, 100, 16000));
        if (req.grid) m.grid.size = clamp(req.grid, 10, 400);
        const dfl = state.mapDefaults || {}; if (dfl.scale) m.scale = dfl.scale; if (dfl.gridType) m.grid.type = dfl.gridType; if (dfl.snap === false) m.grid.snap = false; if (dfl.fog) m.fog = { on: true, rects: [] }; if (dfl.los) m.los = true;
        if (req.dupOf && state.maps[req.dupOf]) { const o = clone(state.maps[req.dupOf]); Object.assign(m, { img: o.img, w: o.w, h: o.h, grid: o.grid, bg: o.bg, scale: o.scale, fog: o.fog, walls: o.walls, los: o.los, drawings: o.drawings, pins: o.pins, name: str(req.name || o.name + ' (copy)', 80) }); for (const t of Object.values(o.tokens)) { if (t.sheetId && state.sheets[t.sheetId] && state.sheets[t.sheetId].ownerId) continue; const nt = Object.assign({}, t, { id: uid() }); m.tokens[nt.id] = nt; } }
        out.ops.push({ type: 'map.add', map: m }); return out;
      }
      case 'map.update': {
        if (!isGM || !state.maps[req.id]) return deny();
        const p = {}; const q = req.patch || {};
        if (q.name !== undefined) p.name = str(q.name, 80);
        if (q.bg !== undefined && /^#[0-9a-f]{6}$/i.test(q.bg)) p.bg = q.bg;
        if (q.grid) { p.grid = {}; if (q.grid.size !== undefined) p.grid.size = Math.round(clamp(q.grid.size, 10, 400) * 100) / 100; if (q.grid.show !== undefined) p.grid.show = !!q.grid.show; if (q.grid.ox !== undefined) p.grid.ox = clamp(q.grid.ox, -400, 400); if (q.grid.oy !== undefined) p.grid.oy = clamp(q.grid.oy, -400, 400); if (q.grid.alpha !== undefined) p.grid.alpha = clamp(q.grid.alpha, 0, 1); if (q.grid.color !== undefined && /^#[0-9a-f]{6}$/i.test(q.grid.color)) p.grid.color = q.grid.color; }
        if (q.w !== undefined) p.w = Math.round(clamp(q.w, 100, 16000)); if (q.h !== undefined) p.h = Math.round(clamp(q.h, 100, 16000));
        if (q.fog !== undefined) { const f = q.fog || {}; p.fog = { on: !!f.on, rects: (Array.isArray(f.rects) ? f.rects : []).slice(-400).map(r => ({ x: Math.round(clamp(r.x, -1e5, 1e5)), y: Math.round(clamp(r.y, -1e5, 1e5)), w: Math.round(clamp(r.w, 1, 2e5)), h: Math.round(clamp(r.h, 1, 2e5)), hide: !!r.hide })) }; }
        if (q.walls !== undefined) p.walls = (Array.isArray(q.walls) ? q.walls : []).slice(-800).filter(w => Array.isArray(w) && w.length === 4).map(w => w.map(v => Math.round(clamp(v, -1e5, 1e5))));
        if (q.los !== undefined) p.los = !!q.los;
        if (q.scale !== undefined) p.scale = Math.round(clamp(q.scale, 0.1, 1000) * 100) / 100;
        if (q.img !== undefined) p.img = isImg(q.img) ? q.img : '';
        if (q.grid && p.grid) { if (q.grid.type !== undefined) p.grid.type = ['square', 'hex', 'none'].includes(q.grid.type) ? q.grid.type : 'square'; if (q.grid.snap !== undefined) p.grid.snap = !!q.grid.snap; }
        if (q.grid && !p.grid) p.grid = {};
        if (q.grid && q.grid.type !== undefined && p.grid.type === undefined) p.grid.type = ['square', 'hex', 'none'].includes(q.grid.type) ? q.grid.type : 'square';
        if (q.grid && q.grid.snap !== undefined && p.grid.snap === undefined) p.grid.snap = !!q.grid.snap;
        out.ops.push({ type: 'map.update', id: req.id, patch: p }); return out;
      }
      case 'map.delete': if (!isGM) return deny(); out.ops.push({ type: 'map.delete', id: str(req.id, 20) }); return out;
      case 'map.activate': if (!isGM) return deny(); out.ops.push({ type: 'map.activate', id: str(req.id, 20) }); return out;
      case 'player.map': { if (!isGM) return deny(); const pid = str(req.pid, 40); if (!state.players[pid]) return deny('No such player'); const mid = req.mapId && state.maps[req.mapId] ? req.mapId : null;
        out.ops.push({ type: 'player.map', pid, mapId: mid, main: state.activeMapId }); out.ops.push({ type: 'chat', msg: chatMsg({ text: '🗺 ' + state.players[pid].name + ' moves to ' + (mid ? state.maps[mid].name : state.maps[state.activeMapId] ? state.maps[state.activeMapId].name : 'the main map') + '.' }) }); return out; }
      case 'map.defaults': { if (!isGM) return deny(); const d = req.d || {}; out.ops.push({ type: 'map.defaults', d: { scale: clamp(d.scale || 2, 0.1, 1000), gridType: ['square', 'hex', 'none'].includes(d.gridType) ? d.gridType : 'square', snap: d.snap !== false, fog: !!d.fog, los: !!d.los } }); return out; }
      case 'draw.add': {
        const m = state.maps[req.mapId]; if (!m) return deny('No such map'); const d = req.d || {};
        const layer = ['map', 'tokens', 'gm'].includes(d.layer) ? d.layer : 'tokens'; if (!isGM && layer !== 'tokens') return deny('Only the DM can draw on that layer');
        if (!isGM && req.mapId !== mapFor(state, sender.id)) return deny();
        const kind = ['pen', 'line', 'rect', 'circle', 'text'].includes(d.kind) ? d.kind : 'pen';
        const pts = (Array.isArray(d.pts) ? d.pts : []).slice(0, 2000).map(v => Math.round(clamp(v, -1e5, 1e5) * 10) / 10); if (pts.length < 4 || pts.length % 2) return deny('Nothing drawn');
        out.ops.push({ type: 'draw.add', mapId: m.id, d: { id: uid(), kind, layer, pts, color: /^#[0-9a-f]{6}$/i.test(d.color) ? d.color : '#ffb000', width: clamp(d.width || 3, 1, 40), fill: !!d.fill, text: str(d.text || '', 200), size: clamp(d.size || 24, 8, 200), by: sender.id } });
        return out;
      }
      case 'draw.delete': {
        const m = state.maps[req.mapId]; if (!m) return deny();
        if (req.id === '*') { if (!isGM) return deny(); out.ops.push({ type: 'draw.delete', mapId: m.id, id: '*', layer: ['map', 'tokens', 'gm'].includes(req.layer) ? req.layer : null }); return out; }
        const d = (m.drawings || []).find(x => x.id === req.id); if (!d) return deny(); if (!isGM && d.by !== sender.id) return deny('You can only erase your own drawings');
        out.ops.push({ type: 'draw.delete', mapId: m.id, id: d.id }); return out;
      }
      case 'pin.set': {
        if (!isGM) return deny('Only the DM can place pins'); const m = state.maps[req.mapId]; if (!m) return deny(); const q = req.pin || {};
        out.ops.push({ type: 'pin.set', mapId: m.id, pin: { id: str(q.id || uid(), 20), x: clamp(q.x, -1e5, 1e5), y: clamp(q.y, -1e5, 1e5), title: str(q.title || 'Pin', 80), text: str(q.text || '', 1000), entryId: q.entryId ? str(q.entryId, 20) : '', gm: !!q.gm, color: /^#[0-9a-f]{6}$/i.test(q.color) ? q.color : '#ff3344' } }); return out;
      }
      case 'pin.delete': { if (!isGM) return deny(); out.ops.push({ type: 'pin.delete', mapId: str(req.mapId, 20), id: str(req.id, 20) }); return out; }
      case 'token.add': {
        const m = state.maps[req.mapId]; if (!m) return deny('No such map');
        const t = req.token || {};
        let ownerId = null;
        if (t.sheetId && state.sheets[t.sheetId]) ownerId = state.sheets[t.sheetId].ownerId || null;
        if (!isGM) { if (!t.sheetId || !state.sheets[t.sheetId] || !state.sheets[t.sheetId].ownerId) return deny('You can only place player characters'); if (req.mapId !== mapFor(state, sender.id)) return deny(); }
        const tok = sanitizeToken(Object.assign({}, t, { id: uid() }), ownerId);
        if (!isGM) tok.hidden = false;
        out.ops.push({ type: 'token.add', mapId: req.mapId, token: tok }); return out;
      }
      case 'token.update': {
        const m = state.maps[req.mapId]; const t = m && m.tokens[req.id]; if (!t) return deny();
        const owner = !!t.ownerId; // any player can move any player character's token
        if (!isGM && !owner) return deny();
        const q = req.patch || {}; const p = {};
        if (q.x !== undefined) p.x = clamp(q.x, -100000, 100000); if (q.y !== undefined) p.y = clamp(q.y, -100000, 100000);
        if (q.size !== undefined) p.size = clamp(q.size, 0.25, 10);
        if (q.name !== undefined) p.name = str(q.name, 60);
        if (q.color !== undefined && /^#[0-9a-f]{6}$/i.test(q.color)) p.color = q.color;
        if (q.img !== undefined) p.img = isImg(q.img) ? q.img : '';
        // facing, mirror, transformation faces and condition markers: the token's owner or the DM
        if (q.rot !== undefined) p.rot = ((Math.round(Number(q.rot) || 0) % 360) + 360) % 360;
        if (q.flip !== undefined) p.flip = !!q.flip;
        if (q.faces !== undefined) p.faces = cleanFaces(q.faces);
        if (q.face !== undefined) p.face = clamp(q.face, 0, 8);
        if (q.conds !== undefined) p.conds = cleanConds(q.conds);
        if (isGM) { if (q.layer !== undefined) p.layer = ['map', 'gm'].includes(q.layer) ? q.layer : undefined; if (q.w !== undefined) p.w = q.w ? clamp(q.w, 0.25, 200) : undefined; if (q.h !== undefined) p.h = q.h ? clamp(q.h, 0.25, 200) : undefined; if (q.hidden !== undefined) p.hidden = !!q.hidden; if (q.sheetId !== undefined) { p.sheetId = q.sheetId && state.sheets[q.sheetId] ? q.sheetId : null; p.ownerId = p.sheetId ? (state.sheets[p.sheetId].ownerId || null) : null; } }
        const moving = (p.x !== undefined && p.x !== t.x) || (p.y !== undefined && p.y !== t.y);
        if (moving && combatOn(state) && t.sheetId && state.sheets[t.sheetId]) {
          upgrade(state);
          const dist = moveMetres(m, t.x, t.y, p.x ?? t.x, p.y ?? t.y);
          const run = tokenRun(state, t); const used = movedThisRound(state, t);
          if (!isGM) {
            if (state.init.rules.turnOnly && !isTokensTurn(state, t)) return deny("It's not your turn. Wait for your turn in initiative to move.");
            if (state.init.rules.limit && run !== null && used + dist > run + 0.05) return deny('Not enough movement left this round: ' + Math.max(0, Math.round((run - used) * 10) / 10) + ' m of ' + run + ' m');
          }
          const init = clone(state.init); init.moved[t.id] = Math.round((used + dist) * 10) / 10;
          out.ops.push({ type: 'token.update', mapId: req.mapId, id: req.id, patch: p }, { type: 'init.set', init });
          return out;
        }
        if (p.layer !== t.layer && 'layer' in p) { const full = Object.assign({}, t, p); if (!full.layer) delete full.layer; out.ops.push({ type: 'token.delete', mapId: req.mapId, id: req.id }, { type: 'token.add', mapId: req.mapId, token: full }); return out; }
        out.ops.push({ type: 'token.update', mapId: req.mapId, id: req.id, patch: p }); return out;
      }
      case 'token.delete': {
        const m = state.maps[req.mapId]; const t = m && m.tokens[req.id]; if (!t) return out;
        if (!isGM && !t.ownerId) return deny();
        out.ops.push({ type: 'token.delete', mapId: req.mapId, id: req.id }); return out;
      }
      case 'sheet.upsert': {
        const s = req.sheet || {}; const existing = s.id && state.sheets[s.id];
        if (existing && !isGM && !existing.ownerId) return deny('Only the DM can edit NPCs'); // player characters can be edited by anyone
        const clean = sanitizeSheet(s);
        if (!existing) clean.id = isGM && /^[\w-]{6,20}$/.test(String(s.id || '')) ? String(s.id) : uid(); // the DM may pick the id (NPC library places tokens linked to it)
        if (!isGM) clean.ownerId = existing ? existing.ownerId : sender.id;
        else if (s.ownerId !== undefined) clean.ownerId = s.ownerId && state.players[s.ownerId] ? s.ownerId : null;
        else if (existing) clean.ownerId = existing.ownerId;
        out.ops.push({ type: 'sheet.upsert', sheet: clean });
        if (existing) { const h0 = humanityInfo(existing).now, h1 = humanityInfo(clean).now; // cyberpsychosis warnings when Humanity crosses a line
          if (h1 <= 0 && h0 > 0) out.ops.push({ type: 'chat', msg: chatMsg({ text: '🧠⚠ CYBERPSYCHOSIS: ' + clean.name + "'s Humanity has hit " + h1 + '. They are a cyberpsycho: the DM takes over (or decides what happens).', to: [state.gmId], private: true, alert: true }) });
          else if (h1 <= 20 && h0 > 20) out.ops.push({ type: 'chat', msg: chatMsg({ text: '🧠 ' + clean.name + ' is slipping: Humanity ' + h1 + ' (EMP ' + Math.max(0, Math.ceil(h1 / 10)) + '). Below 20 they are unstable; at 0 they go cyberpsycho. Therapy helps.', to: [state.gmId, sender.id].filter((v, i, a) => a.indexOf(v) === i), private: true }) }); }
        // keep linked tokens' owner in sync
        if (existing && existing.ownerId !== clean.ownerId) for (const mid in state.maps) for (const tid in state.maps[mid].tokens) if (state.maps[mid].tokens[tid].sheetId === clean.id) out.ops.push({ type: 'token.update', mapId: mid, id: tid, patch: { ownerId: clean.ownerId } });
        return out;
      }
      case 'sheet.delete': {
        const s = state.sheets[req.id]; if (!s) return out;
        if (!isGM && s.ownerId !== sender.id) return deny();
        out.ops.push({ type: 'sheet.delete', id: req.id }); return out;
      }
      case 'drop.put': { const it = req.item || {}; const kind = ['weapon', 'armor', 'gear', 'ammo', 'cyber'].includes(it.kind) ? it.kind : 'gear';
        out.ops.push({ type: 'drop.put', item: { id: uid(), kind, data: it.data && typeof it.data === 'object' ? JSON.parse(JSON.stringify(it.data).slice(0, 4000)) : { name: 'Item' }, from: str(req.fromName || '', 60), ts: Date.now() } });
        out.ops.push({ type: 'chat', msg: chatMsg({ text: '📦 ' + (req.fromName || 'Someone') + ' left ' + str((it.data && it.data.name) || 'an item', 80) + ' in the dead-drop.' }) }); return out; }
      case 'drop.take': { const x = (state.deadDrop || []).find(d => d.id === req.id); if (!x) return deny('Someone already took it'); out.ops.push({ type: 'drop.take', id: x.id }); out.taken = x; return out; }
      case 'shop.set': { if (!isGM) return deny('Only the DM can change the shop'); out.ops.push({ type: 'shop.set', shop: req.reset ? defaultShop() : cleanShop(req.shop) }); return out; }
      case 'shop.buy': { // buy an item for a character: eddies come off, the item goes on the sheet
        upgrade(state); const it = state.shop.items.find(x => x.id === req.itemId); if (!it) return deny('That item is gone');
        if (!isGM && (!state.shop.open || it.hidden)) return deny('The shop is closed');
        const sh = state.sheets[req.sheetId]; if (!sh) return deny('Pick a character'); if (!isGM && !sh.ownerId) return deny('Only the DM can buy for NPCs');
        const qty = Math.max(1, Math.min(99, Math.round(Number(req.qty) || 1)));
        if (it.stock >= 0 && it.stock < qty) return deny(it.stock ? 'Only ' + it.stock + ' left' : 'Sold out');
        const total = it.cost * qty, free = isGM && req.free;
        if (!free && (Number(sh.eddies) || 0) < total) return deny('Not enough eddies: ' + (sh.name || 'this character') + ' has ' + (Number(sh.eddies) || 0) + ' eb, this costs ' + total + ' eb');
        const ns = clone(sh); if (!free) ns.eddies = (Number(ns.eddies) || 0) - total;
        const worn = giveItem(ns, it, qty);
        const clean = sanitizeSheet(ns); clean.id = sh.id; clean.ownerId = sh.ownerId;
        out.ops.push({ type: 'sheet.upsert', sheet: clean });
        if (it.stock >= 0) out.ops.push({ type: 'shop.stock', id: it.id, stock: it.stock - qty });
        out.ops.push({ type: 'chat', msg: chatMsg({ text: '🛒 ' + (sh.name || 'Someone') + ' bought ' + (qty > 1 ? qty + ' × ' : '') + it.name + (free ? ' (free, from the DM)' : ' for ' + total.toLocaleString() + ' eb') + (it.cat === 'cyberware' && /d/i.test(it.hl) ? '. Roll ' + it.hl + ' Humanity Loss on the Cyberware tab.' : '') + (worn.length ? ' Armor put on.' : '') }) });
        return out;
      }
      case 'shop.vbuy': { // buy from a black-market vendor: cheaper, but risky
        upgrade(state); const v = (state.shop.vendors || []).find(x => x.id === req.vid); if (!v || (!v.online && !isGM)) return deny('That vendor is offline');
        const e = v.stock.find(x => x.itemId === req.itemId), it = state.shop.items.find(x => x.id === req.itemId); if (!e || !it) return deny('Not in stock'); if (e.qty < 1) return deny('Sold out');
        const sh = state.sheets[req.sheetId]; if (!sh) return deny('Pick a character'); if (!isGM && !sh.ownerId) return deny('Only the DM can buy for NPCs');
        const price = Math.max(0, Math.round(it.cost * (1 - v.discount / 100))); if ((Number(sh.eddies) || 0) < price) return deny('Not enough eddies: ' + (sh.name || '') + ' has ' + (Number(sh.eddies) || 0) + ' eb, this costs ' + price + ' eb');
        const ns = clone(sh); ns.eddies = (Number(ns.eddies) || 0) - price; const who = sh.name || 'Someone';
        out.ops.push({ type: 'shop.vstock', vid: v.id, itemId: it.id, qty: e.qty - 1 });
        if (Math.random() * 100 < v.scam) { const clean = sanitizeSheet(ns); clean.id = sh.id; clean.ownerId = sh.ownerId; out.ops.push({ type: 'sheet.upsert', sheet: clean });
          out.ops.push({ type: 'chat', msg: chatMsg({ text: '🕶 ' + who + ' paid ' + v.name + ' ' + price.toLocaleString() + ' eb for ' + it.name + '… and got scammed. The package was empty.' }) }); out.scammed = true; return out; }
        const bad = [], g = clone(it); if (v.tags.includes('defective') && Math.random() < 0.25) { bad.push('DEFECTIVE'); if (g.w) g.w.rel = 'UR'; }
        if (v.tags.includes('counterfeit') && Math.random() < 0.35) bad.push('counterfeit'); if (v.tags.includes('stolen')) bad.push('stolen'); if (v.tags.includes('traceable')) bad.push('traceable');
        if (bad.length) g.notes = [g.notes, bad.join(', ') + ' (from ' + v.name + ')'].filter(Boolean).join(' · '); giveItem(ns, g, 1);
        const clean = sanitizeSheet(ns); clean.id = sh.id; clean.ownerId = sh.ownerId; out.ops.push({ type: 'sheet.upsert', sheet: clean });
        out.ops.push({ type: 'chat', msg: chatMsg({ text: '🕶 ' + who + ' bought ' + it.name + ' from ' + v.name + ' for ' + price.toLocaleString() + ' eb' + (bad.includes('DEFECTIVE') ? '. It turned out defective.' : '.') + (it.cat === 'cyberware' && /d/i.test(it.hl) ? ' Roll ' + it.hl + ' Humanity Loss.' : '') }) });
        return out;
      }
      case 'shop.restock': { if (!isGM) return deny(); upgrade(state); const sh = clone(state.shop); for (const v of sh.vendors) if (!req.vid || v.id === req.vid) v.stock = vendorStock(v, sh.items); out.ops.push({ type: 'shop.set', shop: cleanShop(sh) });
        out.ops.push({ type: 'chat', msg: chatMsg({ text: '🕶 The black market has restocked.' }) }); return out; }
      case 'shop.sell': { // fence an item from a sheet
        upgrade(state); const sh = state.sheets[req.sheetId]; if (!sh) return deny('Pick a character'); if (!isGM && !sh.ownerId) return deny('Only the DM can do that for NPCs');
        const list = ['weapons', 'cyberware', 'armor'].includes(req.list) ? req.list : 'gear'; const x = (sh[list] || [])[req.index]; if (!x) return deny('That item is gone');
        const base = String(x.name || '').replace(/\s*\(SP \d+\)$/, '').toLowerCase(); const it = state.shop.items.find(i => i.name.toLowerCase() === base) || state.shop.items.find(i => base && i.name.toLowerCase().startsWith(base));
        let value = it ? it.cost : (Number(x.cost) || 0); if (!value) return deny('The fence does not know what that is worth. Ask the DM.');
        if (/DEFECTIVE|counterfeit/i.test(x.notes || '')) value = value / 2; const pay = Math.round(value * state.shop.fence / 100);
        const ns = clone(sh); ns[list].splice(req.index, 1); ns.eddies = (Number(ns.eddies) || 0) + pay; const clean = sanitizeSheet(ns); clean.id = sh.id; clean.ownerId = sh.ownerId;
        out.ops.push({ type: 'sheet.upsert', sheet: clean }); out.ops.push({ type: 'chat', msg: chatMsg({ text: '🕶 ' + (sh.name || 'Someone') + ' fenced ' + x.name + ' for ' + pay.toLocaleString() + ' eb.' }) }); return out;
      }
      case 'shop.order': { // special order: player asks, DM prices it, player pays
        upgrade(state); const sh = clone(state.shop); const o = req.order || {};
        if (o.id) { const cur = sh.orders.find(x => x.id === o.id); if (!cur) return deny('Order gone');
          if (o.status === 'paid') { const ch = state.sheets[cur.sheetId]; if (!ch || (!isGM && !ch.ownerId)) return deny('Only the DM can pay for NPCs'); if (cur.status !== 'ready') return deny('Not ready yet');
            if ((Number(ch.eddies) || 0) < cur.price) return deny('Not enough eddies'); const ns = clone(ch); ns.eddies -= cur.price; ns.gear.push({ name: cur.text.slice(0, 80), notes: 'Special order' }); const clean = sanitizeSheet(ns); clean.id = ch.id; clean.ownerId = ch.ownerId;
            out.ops.push({ type: 'sheet.upsert', sheet: clean }); cur.status = 'done'; out.ops.push({ type: 'chat', msg: chatMsg({ text: '🕶 ' + (ch.name || '') + ' picked up a special order: ' + cur.text + ' (' + cur.price.toLocaleString() + ' eb).' }) }); }
          else { if (!isGM) return deny('Only the DM can price orders'); if (o.status) cur.status = o.status; if (o.price !== undefined) cur.price = Number(o.price) || 0; }
        } else { const ch = state.sheets[o.sheetId]; if (!ch || (!isGM && !ch.ownerId)) return deny('Pick a player character'); if (!String(o.text || '').trim()) return deny('Say what you want');
          sh.orders.push({ id: uid(), sheetId: ch.id, by: sender.id, text: o.text, offer: Number(o.offer) || 0, price: 0, status: 'open', ts: Date.now() }); }
        out.ops.push({ type: 'shop.set', shop: cleanShop(sh) }); return out;
      }
      case 'shop.radio': { if (!isGM) return deny(); upgrade(state); const sh = clone(state.shop);
        if (req.del) sh.radio = sh.radio.filter(r => r.id !== req.del); else if (String(req.text || '').trim()) sh.radio.push({ id: uid(), text: req.text, ts: Date.now() });
        out.ops.push({ type: 'shop.set', shop: cleanShop(sh) }); return out; }
      case 'ncpd.claim': { // DM pays out a bounty
        if (!isGM) return deny(); upgrade(state); const r = state.ncpd.records.find(x => x.id === req.id); const ch = state.sheets[req.sheetId]; if (!r || !ch) return deny('Pick a record and a character');
        const ns = clone(ch); ns.eddies = (Number(ns.eddies) || 0) + r.bounty; const clean = sanitizeSheet(ns); clean.id = ch.id; clean.ownerId = ch.ownerId; out.ops.push({ type: 'sheet.upsert', sheet: clean });
        out.ops.push({ type: 'ncpd.put', rec: Object.assign({}, r, { status: NCPD_STATUS.includes(req.status) ? req.status : 'in custody', bounty: 0 }) });
        out.ops.push({ type: 'chat', msg: chatMsg({ text: '🚓 Bounty on ' + r.name + ' paid to ' + (ch.name || '') + ': ' + r.bounty.toLocaleString() + ' eb.' }) }); return out;
      }
      case 'shop.living': { // choose a character's monthly costs
        const sh = state.sheets[req.sheetId]; if (!sh) return deny('Pick a character'); if (!isGM && !sh.ownerId) return deny('Only the DM can do that for NPCs');
        const ns = clone(sh); ns.living = (Array.isArray(req.ids) ? req.ids : []).slice(0, 20).map(x => str(x, 24)); const clean = sanitizeSheet(ns); clean.id = sh.id; clean.ownerId = sh.ownerId;
        out.ops.push({ type: 'sheet.upsert', sheet: clean }); return out;
      }
      case 'shop.charge': { // DM: everyone pays their living costs for a number of months
        if (!isGM) return deny('Only the DM can charge living costs'); upgrade(state);
        const months = Math.max(1, Math.min(12, Math.round(Number(req.months) || 1))); const lines = [];
        for (const sh of Object.values(state.sheets)) {
          const items = (sh.living || []).map(id => state.shop.living.find(l => l.id === id)).filter(Boolean); if (!items.length) continue;
          const cost = items.reduce((a, l) => a + l.cost, 0) * months; if (!cost) continue;
          const ns = clone(sh); ns.eddies = (Number(ns.eddies) || 0) - cost; const clean = sanitizeSheet(ns); clean.id = sh.id; clean.ownerId = sh.ownerId;
          out.ops.push({ type: 'sheet.upsert', sheet: clean }); lines.push((sh.name || '?') + ' −' + cost.toLocaleString() + ' eb' + (clean.eddies < 0 ? ' (in debt: ' + clean.eddies.toLocaleString() + ' eb)' : ''));
        }
        out.ops.push({ type: 'chat', msg: chatMsg({ text: '💸 Living costs for ' + months + ' month' + (months > 1 ? 's' : '') + ': ' + (lines.length ? lines.join(' · ') : 'nobody has living costs set') }) }); return out;
      }
      case 'ncpd.put': { if (!isGM) return deny('Only the DM can edit NCPD records'); out.ops.push({ type: 'ncpd.put', rec: cleanRecord(req.rec || {}) }); return out; }
      case 'ncpd.delete': { if (!isGM) return deny(); out.ops.push({ type: 'ncpd.delete', id: str(req.id, 24) }); return out; }
      case 'notepad.set': out.ops.push({ type: 'notepad.set', pid: sender.id, text: str(req.text || '', 50000) }); return out;
      case 'ic.say': { // in-character talk: players speak as any player character, the DM as anyone (NPCs, narrator)
        const text = str(req.text || '', 2000).trim(); if (!text) return out;
        let name, sheetId = null;
        if (req.narrator) { if (!isGM) return deny('Only the DM can speak as the narrator'); name = 'Narrator'; }
        else if (req.sheetId) {
          const sh = state.sheets[req.sheetId]; if (!sh) return deny('That character is gone');
          if (!isGM && !sh.ownerId) return deny('Only the DM can speak as NPCs'); // players may speak as any player's character
          name = sh.name || 'Unknown'; sheetId = sh.id;
        } else if (isGM && req.name) name = str(req.name, 40);
        else name = (state.players[sender.id] && state.players[sender.id].name) || 'Someone';
        const pic = isImg(req.pic) && String(req.pic).length <= 40000 ? req.pic : '';
        const kind = ['say', 'emote', 'shout', 'whisper'].includes(req.kind) ? req.kind : 'say';
        out.ops.push({ type: 'ic.add', msg: { id: uid(), ts: Date.now(), from: sender.id, sheetId, name: str(name, 40), pic, kind, text, narrator: !!req.narrator } }); return out;
      }
      case 'ic.clear': if (!isGM) return deny(); out.ops.push({ type: 'ic.clear' }); return out;
      case 'announce.send': { // DM: a message with pictures, to everyone or chosen players
        if (!isGM) return deny('Only the DM can send announcements');
        const imgs = (Array.isArray(req.imgs) ? req.imgs : []).filter(u => isImg(u) && String(u).length <= 2000000).slice(0, 6);
        const text = str(req.text || '', 4000).trim(), title = str(req.title || '', 120).trim();
        if (!text && !imgs.length && !title) return deny('Write something or add a picture');
        const to = Array.isArray(req.to) && req.to.length ? req.to.map(x => str(x, 40)).slice(0, 50) : null;
        out.ops.push({ type: 'announce.add', a: { id: uid(), ts: Date.now(), from: str((state.players[sender.id] && state.players[sender.id].name) || 'DM', 40), title, text, imgs, to } }); return out;
      }
      case 'announce.delete': if (!isGM) return deny(); out.ops.push({ type: 'announce.delete', id: str(req.id, 20) }); return out;
      case 'rules.set': { // DM's own version of the quick rules (house rules); null = back to the original
        if (!isGM) return deny('Only the DM can change the rules');
        const line = req.line === 'red' ? 'red' : '2020';
        const sections = Array.isArray(req.sections) ? req.sections.slice(0, 80).map(x => [str(x && x[0], 80) || 'Rules', (Array.isArray(x && x[1]) ? x[1] : []).slice(0, 60).map(l => str(l, 1500)).filter(l => l.trim())]).filter(x => x[1].length) : null;
        out.ops.push({ type: 'rules.set', line, sections }); return out;
      }
      case 'web.allow': { if (!isGM) return deny('Only the DM can change this'); out.ops.push({ type: 'web.allow', on: !!req.on }); return out; }
      case 'init.set': {
        if (!isGM) return deny();
        upgrade(state);
        const i = req.init || {}; const list = (Array.isArray(i.list) ? i.list : []).slice(0, 60).map(e => ({ id: str(e.id || uid(), 20), name: str(e.name, 60), value: clamp(e.value, -99, 999), sheetId: e.sheetId || null }));
        const rules = i.rules ? { limit: i.rules.limit !== false, turnOnly: !!i.rules.turnOnly } : state.init.rules;
        let round = clamp(state.init.round || 1, 1, 9999), moved = clone(state.init.moved) || {};
        if (req.newRound) { round += 1; moved = {}; }
        if (!list.length) { round = 1; moved = {}; }
        if (i.resetToken) delete moved[i.resetToken];
        out.ops.push({ type: 'init.set', init: { list, turn: clamp(i.turn || 0, 0, Math.max(0, list.length - 1)), round, moved, rules } }); return out;
      }
      case 'init.pass': { // end the current turn: the DM, or whoever owns the character that is up
        upgrade(state); const init = state.init; if (!init.list.length) return deny('No combat right now');
        const cur = init.list[init.turn]; const sh = cur && cur.sheetId && state.sheets[cur.sheetId];
        if (!isGM && !(sh && sh.ownerId)) return deny("Only the DM can end an NPC's turn");
        if (req.back) { if (!isGM) return deny(); const t = init.turn > 0 ? init.turn - 1 : init.list.length - 1; out.ops.push({ type: 'init.set', init: Object.assign(clone(init), { turn: t, round: init.turn > 0 ? init.round : Math.max(1, init.round - 1) }) }); return out; }
        const t = (init.turn + 1) % init.list.length, wrap = t === 0;
        out.ops.push({ type: 'init.set', init: Object.assign(clone(init), { turn: t, round: wrap ? init.round + 1 : init.round, moved: wrap ? {} : init.moved }) });
        const nx = init.list[t]; out.ops.push({ type: 'chat', msg: chatMsg({ text: (wrap ? '⚔ Round ' + (init.round + 1) + '. ' : '') + '▶ ' + (cur ? cur.name : '?') + ' ended their turn. ' + (nx ? nx.name : '?') + ' is up.' }) });
        startOfTurn(state, nx, out, chatMsg);
        return out;
      }
      case 'journal.folder.upsert': {
        if (!isGM) return deny(); upgrade(state);
        const f = req.folder || {}; const ex = f.id && state.journal.folders[f.id];
        out.ops.push({ type: 'journal.folder.upsert', folder: { id: ex ? ex.id : uid(), name: str(f.name || 'Folder', 80), order: clamp(f.order ?? (ex ? ex.order : Date.now()), 0, 1e15) } }); return out;
      }
      case 'journal.folder.delete': if (!isGM) return deny(); out.ops.push({ type: 'journal.folder.delete', id: str(req.id, 20) }); return out;
      case 'journal.folder.vis': { // show/hide everything in a folder at once
        if (!isGM) return deny(); upgrade(state);
        const vis = cleanVis(req.vis, state);
        for (const id in state.journal.entries) { const e = state.journal.entries[id]; if (e.folderId === req.id && e.ownerId === state.gmId) out.ops.push({ type: 'journal.entry.upsert', entry: Object.assign({}, e, { vis, updatedAt: Date.now() }) }); }
        return out;
      }
      case 'journal.entry.upsert': {
        upgrade(state);
        const e = req.entry || {}; const ex = e.id && state.journal.entries[e.id];
        if (ex && !isGM && ex.ownerId !== sender.id) return deny('Only the person who wrote this (or the DM) can change it');
        if (!ex && e.id && !isGM) { /* new entry: id is assigned below */ }
        const folderId = e.folderId && state.journal.folders[e.folderId] ? e.folderId : null;
        const entry = {
          id: ex ? ex.id : uid(), title: str(e.title || 'Untitled', 120), body: str(e.body, 50000),
          img: isImg(e.img) && String(e.img).length < 2000000 ? e.img : '', folderId: isGM ? folderId : (ex ? ex.folderId : null),
          ownerId: ex ? ex.ownerId : sender.id, vis: cleanVis(e.vis, state), updatedAt: Date.now(), createdAt: ex ? ex.createdAt : Date.now()
        };
        out.ops.push({ type: 'journal.entry.upsert', entry }); return out;
      }
      case 'journal.entry.delete': {
        upgrade(state); const ex = state.journal.entries[req.id]; if (!ex) return out;
        if (!isGM && ex.ownerId !== sender.id) return deny();
        out.ops.push({ type: 'journal.entry.delete', id: ex.id }); return out;
      }
      case 'audio.track.add': if (!isGM) return deny(); { const t = cleanTrack(req.track || {}); if (!t.url && !t.file) return deny('Paste a link that starts with https://'); out.ops.push({ type: 'audio.track.upsert', track: t }); } return out;
      case 'audio.track.rename': if (!isGM || !state.audio || !state.audio.tracks[req.id]) return deny(); out.ops.push({ type: 'audio.track.upsert', track: Object.assign({}, state.audio.tracks[req.id], { name: str(req.name, 80) }) }); return out;
      case 'audio.track.delete': if (!isGM) return deny(); upgrade(state); out.ops.push({ type: 'audio.track.delete', id: str(req.id, 20) });
        if (state.audio.music.track && state.audio.music.track.id === req.id) out.ops.push({ type: 'music.set', music: Object.assign({}, state.audio.music, { playing: false, track: null }) });
        return out;
      case 'music.play': {
        if (!isGM) return deny(); upgrade(state); const t = state.audio.tracks[req.id]; if (!t) return deny('No such track');
        out.ops.push({ type: 'music.set', music: { playing: true, track: Object.assign({ id: t.id, name: t.name, url: t.url, file: t.file }, t.queue ? { queue: t.queue } : {}), startedAt: Date.now(), offset: clamp(req.offset || 0, 0, 1e6), loop: req.loop !== false, volume: clamp(req.volume ?? state.audio.music.volume ?? 0.6, 0, 1) } }); return out;
      }
      case 'music.stop': if (!isGM) return deny(); upgrade(state); out.ops.push({ type: 'music.set', music: Object.assign({}, state.audio.music, { playing: false, paused: false }) }); return out;
      case 'music.pause': { // DM only: remember where the song is so Resume carries on from there
        if (!isGM) return deny('Only the DM can pause the music'); upgrade(state); const m = state.audio.music; if (!m.playing || !m.track) return out;
        const pos = (m.offset || 0) + Math.max(0, (Date.now() - (m.startedAt || Date.now())) / 1000);
        out.ops.push({ type: 'music.set', music: Object.assign({}, m, { playing: false, paused: true, offset: pos }) }); return out;
      }
      case 'music.resume': {
        if (!isGM) return deny('Only the DM can play the music'); upgrade(state); const m = state.audio.music; if (!m.paused || !m.track) return out;
        out.ops.push({ type: 'music.set', music: Object.assign({}, m, { playing: true, paused: false, startedAt: Date.now() }) }); return out;
      }
      case 'music.volume': if (!isGM) return deny(); upgrade(state); out.ops.push({ type: 'music.set', music: Object.assign({}, state.audio.music, { volume: clamp(req.volume, 0, 1) }) }); return out;
      case 'sound.play': {
        if (!isGM) return deny(); upgrade(state); const t = state.audio.tracks[req.id]; if (!t) return deny('No such sound');
        out.transient.push({ type: 'sound', track: { id: t.id, name: t.name, url: t.url, file: t.file }, volume: clamp(req.volume ?? 1, 0, 1) }); return out;
      }
      case 'attack': {
        const r = resolveAttack(state, req, sender); if (r.error) return deny(r.error);
        out.ops.push(...r.ops, { type: 'chat', msg: chatMsg({ combat: r.combat }) }); return out;
      }
      case 'attack.area': {
        const r = resolveArea(state, req, sender); if (r.error) return deny(r.error);
        out.ops.push(...r.ops, { type: 'chat', msg: chatMsg({ combat: r.combat }) }); out.transient.push(...(r.transient || [])); return out;
      }
      case 'weapon.unjam': {
        const sh = state.sheets[req.sheetId]; if (!sh) return deny(); if (!isGM && !sh.ownerId) return deny('Only the DM can use NPCs');
        const ns = clone(sh); const w = ns.weapons[Number(req.wi)]; if (!w) return deny('No such weapon'); w.jammed = false; w.dropped = false;
        out.ops.push({ type: 'sheet.upsert', sheet: sanitizeSheet(ns) }, { type: 'chat', msg: chatMsg({ text: '🔧 ' + ns.name + ' clears ' + (w.name || 'their weapon') + ' (takes their action this turn).' }) }); return out;
      }
      case 'heal': { // Cyberpunk 2020 healing (Friday Night Firefight): stabilize, First Aid, Medical Tech, speed heal, nanotech, rest, Trauma Team
        const pat = state.sheets[req.patientId]; if (!pat) return deny('Pick the patient');
        const act = ['stabilize', 'firstaid', 'medtech', 'rest', 'trauma', 'speedheal', 'nanotech', 'place'].includes(req.act) ? req.act : 'firstaid';
        if (!isGM && !pat.ownerId && !['stabilize', 'firstaid', 'medtech'].includes(act)) return deny('Only the DM can do that for NPCs');
        const p = clone(pat); const w = woundInfo(p.damage); const lines = [], plain = []; let ok = true; let title; const today = clamp(state.day || 1, -9999, 99999);
        if (p.damage >= 41 && act !== 'place') return deny(p.name + ' is dead');
        const bill = (n, what) => { const have = Number(p.eddies) || 0; p.eddies = have - n; plain.push(what + ': ' + n.toLocaleString() + ' eb' + (have < n ? ' (now ' + (n - have).toLocaleString() + ' eb in debt)' : '') + '.'); };
        if (act === 'place') { p.medPlace = MED_PLACES.some(x => x[0] === req.place) ? req.place : ''; title = '🏥 ' + p.name + ': ' + (MED_PLACES.find(x => x[0] === p.medPlace) || ['', 'In the field'])[1]; plain.push('Stabilization rolls for ' + p.name + ' now get ' + (medPlaceBonus(p) ? '+' + medPlaceBonus(p) : 'no bonus') + '.'); }
        else if (act === 'rest') {
          const days = clamp(req.days || 1, 1, 365); const before = p.damage; let healed = 0, lost = 0, died = false; const saves = [];
          for (let dIdx = 0; dIdx < days && p.damage > 0; dIdx++) {
            const wi = woundInfo(p.damage);
            if (wi.mortal != null && !p.stable) { const dt = derived(p).deathTarget; const r = roll('1d10').total; saves.push(r + ' vs ' + dt); if (r > dt) { p.damage = 41; died = true; break; } }
            if (p.treated) { const rate = healRate(p); const pool = (Number(p.healPool) || 0) + rate; const h = Math.min(p.damage, Math.floor(pool)); p.damage -= h; healed += h; p.healPool = pool - h; }
            else { p.damage = Math.min(41, p.damage + 2); lost += 2; if (p.damage >= 41) { died = true; break; } }
            if (p.speedheal && p.speedheal.days > 0) { p.speedheal.days--; if (!p.speedheal.days) { p.stats.REF.mod = (Number(p.stats.REF.mod) || 0) + (p.speedheal.ref || 0); plain.push('Speed Heal wears off: REF back to normal.'); p.speedheal = null; } }
          }
          if (!p.damage) { p.treated = ''; p.healPool = 0; p.nano = false; p.stable = false; }
          title = '🛏 ' + p.name + ' rests ' + days + ' day' + (days === 1 ? '' : 's');
          if (saves.length) lines.push('Daily death saves (1d10, need the number or less): ' + saves.join(', '));
          plain.unshift(died ? p.name + ' does not make it: ' + (lost ? 'untreated wounds (infection and shock, 2 points a day) killed them.' : 'they failed a daily death save.')
            : lost ? 'Untreated: infection and shock make ' + p.name + ' WORSE by 2 points a day (−' + lost + '). ' + before + ' → ' + p.damage + '/40. Get them a successful First Aid or Medical Tech check!'
            : p.name + ' heals ' + healed + ' point' + (healed === 1 ? '' : 's') + ' at ' + healRate(pat) + ' a day (' + healWhy(pat) + '). ' + before + ' → ' + p.damage + '/40' + (p.damage ? ', ' + woundInfo(p.damage).label.toLowerCase() : ', fully healed') + '.');
          ok = !died && !lost;
        } else if (act === 'trauma') {
          const mins = clamp(req.minutes || 10, 1, 600); title = '🚑 Trauma Team for ' + p.name;
          p.medPlace = 'ambulance'; bill(mins * 100, 'Trauma Team: ' + mins + ' minute' + (mins === 1 ? '' : 's') + ' at 100 eb a minute');
          plain.unshift('Trauma Team arrives (they aim for 7 minutes). Stabilization rolls in the ambulance get +3.' + ((p.gear || []).some(g => /trauma\s*team/i.test(g.name)) ? '' : ' (A Trauma Team account is 500 eb a month in advance: no account, and they may not come at all. DM\'s call.)'));
        } else if (act === 'speedheal' || act === 'nanotech') {
          if (!p.damage) return deny(p.name + ' is not hurt');
          if (act === 'speedheal') { if (p.speedheal) return deny(p.name + ' is already on Speed Heal'); const r = roll('1d6'); const red = Math.floor(r.total / 3); p.speedheal = { ref: red, days: 7 }; p.stats.REF.mod = (Number(p.stats.REF.mod) || 0) - red; title = '💊 Speed Heal for ' + p.name; bill(1650, 'Speed Heal treatment');
            plain.unshift('+1 healing point a day. Side effect: REF −' + red + ' (1d6[' + r.total + '] ÷ 3) for a week.'); }
          else { if (p.nano) return deny(p.name + ' already has nanosurgeons'); p.nano = true; title = '🔬 Nanotech for ' + p.name; bill(1500, 'Nanotech treatment'); plain.unshift('Nanosurgeons: +1 healing point a day. (Only about 1 hospital in 10 has them.)'); }
          if (!p.treated) plain.push('Healing only starts after a successful First Aid or Medical Tech check.');
        } else {
          const med = state.sheets[req.medicId]; if (!med) return deny('Pick who does the medical work');
          if (!isGM && !med.ownerId) return deny('Only the DM can use NPCs');
          if (!p.damage) return deny(p.name + ' is not hurt');
          const self = med.id === p.id;
          if (self && act === 'stabilize') return deny('You can\'t stabilize yourself: someone else has to');
          if (self && act === 'medtech') return deny('You can\'t perform Medical Tech on yourself');
          const which = act === 'stabilize' ? '' : act; const skN = medSkillName(med, which); const sk = medSkill(med, which); const tech = effStat(med, 'TECH');
          let dv, bonus = 0;
          if (act === 'stabilize') { if (w.mortal == null) return deny(p.name + ' is not mortally wounded, so they don\'t need stabilizing. Use First Aid or Medical Tech.'); if (p.stable) return deny(p.name + ' is already stable'); dv = p.damage; bonus = medPlaceBonus(p); }
          else { dv = p.damage + 1; const tried = (p.medTry || {})[act]; if (tried === today && !isGM) return deny('A failed ' + (act === 'medtech' ? 'Medical Tech' : 'First Aid') + ' check can only be tried again tomorrow (next day)'); if (p.treated === 'medtech' && act === 'firstaid') return deny(p.name + ' already has Medical Tech care, which is better than First Aid'); }
          const r = roll('1d10!+' + (tech + sk + bonus)); ok = !r.fumble && r.total >= dv;
          lines.push(med.name + ': ' + rollToText(r) + ' (TECH ' + tech + ' + ' + skN + ' ' + sk + (bonus ? ' + ' + (MED_PLACES.find(x => x[0] === p.medPlace) || ['', 'place'])[1] + ' ' + bonus : '') + ') vs ' + (act === 'stabilize' ? dv + ' (equal to their ' + p.damage + ' damage or more)' : 'more than their ' + p.damage + ' damage'));
          title = (act === 'stabilize' ? '🩺 ' + med.name + ' tries to stabilize ' : act === 'medtech' ? '💉 ' + med.name + ' gives Medical Tech care to ' : '🩹 ' + med.name + ' gives First Aid to ') + p.name;
          if (act === 'stabilize') { if (ok) p.stable = true; plain.push(ok ? 'Stabilized! ' + r.total + ' vs ' + p.damage + ' damage. ' + p.name + ' stops making death saves.' : 'Failed: ' + r.total + ', needed ' + p.damage + ' or more. ' + p.name + ' keeps rolling death saves. Try again.'); }
          else { if (ok) p.treated = act; else p.medTry = Object.assign({}, p.medTry, { [act]: today });
            plain.push(ok ? 'Success: ' + r.total + ' beats ' + p.damage + ' damage. ' + p.name + ' now recovers ' + healRate(p) + ' point' + (healRate(p) === 1 ? '' : 's') + ' a day (' + healWhy(p) + ').' : 'Failed: ' + r.total + ', needed more than ' + p.damage + '. Can try again tomorrow. Until treated, ' + p.name + ' gets 2 points WORSE every day.');
            if (self) plain.push('First Aid on yourself is allowed only if the DM agrees.');
            if (ok && w.mortal != null && !p.stable) plain.push('They are still dying: stabilize them too.'); }
          const en = explodeNote(r); if (en) plain.unshift(en);
        }
        const clean = sanitizeSheet(p); clean.id = pat.id; clean.ownerId = pat.ownerId;
        out.ops.push({ type: 'sheet.upsert', sheet: clean }, { type: 'chat', msg: chatMsg({ combat: { title, hit: ok, hits: 0, wounds: 0, lines: lines.length ? lines : plain.slice(), plain, med: true } }) });
        return out;
      }
      case 'therapy': {
        const sh = state.sheets[req.sheetId]; if (!sh) return deny(); if (!isGM && !sh.ownerId) return deny('Only the DM can use NPCs');
        const n = clamp(req.sessions || 1, 1, 52); const cost = clamp(req.cost === undefined ? 1000 : req.cost, 0, 1e7) * n; const ns = clone(sh);
        if (!isGM && (Number(ns.eddies) || 0) < cost) return deny('Not enough eddies: therapy costs ' + cost.toLocaleString() + ' eb');
        const hi = humanityInfo(ns); const r = roll(n + 'd6'); const gain = Math.min(r.total, Math.max(0, hi.max - hi.now));
        ns.eddies = (Number(ns.eddies) || 0) - cost; ns.humanityOther = (Number(ns.humanityOther) || 0) - gain;
        const clean = sanitizeSheet(ns); clean.id = sh.id; clean.ownerId = sh.ownerId;
        out.ops.push({ type: 'sheet.upsert', sheet: clean }, { type: 'chat', msg: chatMsg({ text: '🧠 ' + ns.name + ' does ' + n + ' week' + (n === 1 ? '' : 's') + ' of therapy (' + cost.toLocaleString() + ' eb): ' + rollToText(r) + ' → +' + gain + ' Humanity (now ' + clean.humanity + ' of ' + hi.max + ').' }) });
        return out;
      }
      case 'ip.award': { // DM hands out Improvement Points
        if (!isGM) return deny('Only the DM can award IP');
        const n = clamp(req.amount, -1e5, 1e5); if (!n) return deny('How many IP?'); const why = str(req.reason || '', 120); const names = [];
        for (const id of (Array.isArray(req.sheetIds) ? req.sheetIds : []).slice(0, 30)) { const sh = state.sheets[id]; if (!sh) continue; const ns = clone(sh); ns.ip = Math.max(0, (Number(ns.ip) || 0) + n); ns.ipLog = (ns.ipLog || []).concat([{ t: Date.now(), n, why: why || 'Award from the DM' }]); const c = sanitizeSheet(ns); c.id = sh.id; c.ownerId = sh.ownerId; out.ops.push({ type: 'sheet.upsert', sheet: c }); names.push(sh.name); }
        if (!names.length) return deny('Pick characters');
        out.ops.push({ type: 'chat', msg: chatMsg({ text: '⭐ The DM awards ' + n + ' IP to ' + names.join(', ') + (why ? ' for ' + why : '') + '.' }) }); return out;
      }
      case 'chase.set': { if (!isGM) return deny('Only the DM can set up the chase'); const c = req.chase ? cleanChase(req.chase, state) : null; out.ops.push({ type: 'chase.set', chase: c }); if (c && req.announce) out.ops.push({ type: 'chat', msg: chatMsg({ text: '🚗 ' + str(req.announce, 200) }) }); return out; }
      case 'chase.roll': {
        const c = state.chase && clone(state.chase); if (!c || !c.on) return deny('No chase running');
        const car = c.cars.find(x => x.id === req.carId); if (!car) return deny('No such vehicle'); if (car.out) return deny('That vehicle is out of the chase');
        const drv = state.sheets[car.driverId]; if (!drv) return deny('This vehicle has no driver'); if (!isGM && !drv.ownerId) return deny("Only the DM rolls for NPC drivers");
        const own = state.sheets[car.sheetId]; const v = own && own.vehicles && own.vehicles[car.vIdx]; if (!v) return deny('The vehicle is gone from its sheet');
        if (v.sdp <= 0) { car.out = true; out.ops.push({ type: 'chase.set', chase: c }); return deny(v.name + ' is wrecked'); }
        const dv = clamp(req.dv || 15, 5, 40); const skN = vehSkill(v); const sk = skillVal(drv, skN) || (skN !== 'Driving' ? 0 : 0); const ref = effStat(drv, 'REF'); const man = Number(v.man) || 0;
        const r = roll('1d10!+' + (ref + sk + man)); const base = Math.max(1, Math.round((Number(v.mph) || 60) / 10)); let txt;
        const lines = ['Driving check: ' + rollToText(r) + ' (REF ' + ref + ' + ' + skN + ' ' + sk + ' + maneuver ' + (man >= 0 ? '+' : '') + man + ') vs ' + dv];
        if (!r.fumble && r.total >= dv) { const gain = base + (r.total - dv) * 2; car.pos += gain; txt = car.label + ' makes it (' + r.total + ' vs ' + dv + '): +' + gain + ' m.'; }
        else {
          let cl = roll('1d6').total + (/motorcycle|bike/i.test(v.type) ? -1 : 0); cl = Math.max(1, cl); const ownC = clone(own); const vv = ownC.vehicles[car.vIdx];
          if (cl <= 2) { car.pos += Math.floor(base / 2); txt = car.label + ' fails (' + r.total + ' vs ' + dv + ') and skids: control loss ' + cl + ', only +' + Math.floor(base / 2) + ' m.'; }
          else if (cl <= 4) { const back = roll('1d10').total * 3; car.pos -= back; txt = car.label + ' fails (' + r.total + ' vs ' + dv + '): MAJOR SKID (' + cl + '), slides and loses ' + back + ' m.'; }
          else { const d = roll('5d6'); const loss = Math.max(0, d.total - (Number(vv.sp) || 0)); vv.sdp = Math.max(0, vv.sdp - loss); car.out = true; txt = car.label + ' fails (' + r.total + ' vs ' + dv + '): ROLLOVER (' + cl + ')! Out of the chase. Vehicle takes ' + d.total + ' − SP ' + (vv.sp || 0) + ' = ' + loss + ' SDP (' + vv.sdp + ' left). Everyone inside takes 5d6 (' + d.total + ') damage: the DM applies it.';
            const cc = sanitizeSheet(ownC); cc.id = own.id; cc.ownerId = own.ownerId; out.ops.push({ type: 'sheet.upsert', sheet: cc }); }
          lines.push('Control loss: 1d6 → ' + cl);
        }
        car.last = txt; const st = chaseStatus(c); c.log.push('Round ' + c.round + ': ' + txt); if (st) c.log.push(st); c.log = c.log.slice(-60);
        out.ops.push({ type: 'chase.set', chase: c }, { type: 'chat', msg: chatMsg({ combat: { title: '🚗 Chase · ' + car.label + ' (' + drv.name + ' driving)', hit: !r.fumble && r.total >= dv, hits: 0, wounds: 0, lines, plain: [txt].concat(st ? [st] : []) } }) });
        return out;
      }
      case 'chase.hit': { // damage to a vehicle: minus its SP, off its SDP
        const own = state.sheets[req.sheetId]; if (!own) return deny(); if (!isGM && !own.ownerId) return deny('Only the DM can change NPC vehicles');
        const ns = clone(own); const v = ns.vehicles[Number(req.vIdx)]; if (!v) return deny('No such vehicle');
        let dmg; try { dmg = roll(String(req.dmg || '0')).total; } catch (e) { return deny('Damage must be a number or dice like 4d6'); }
        const sp = req.ap ? Math.floor((v.sp || 0) / 2) : (v.sp || 0); const loss = Math.max(0, dmg - sp); v.sdp = Math.max(0, v.sdp - loss);
        const cc = sanitizeSheet(ns); cc.id = own.id; cc.ownerId = own.ownerId; out.ops.push({ type: 'sheet.upsert', sheet: cc });
        if (state.chase && v.sdp <= 0) { const c = clone(state.chase); c.cars.forEach(x => { if (x.sheetId === own.id && x.vIdx === Number(req.vIdx)) x.out = true; }); out.ops.push({ type: 'chase.set', chase: c }); }
        out.ops.push({ type: 'chat', msg: chatMsg({ text: '💥 ' + v.name + ' takes ' + dmg + ' damage − SP ' + sp + ' = ' + loss + ' SDP. ' + (v.sdp <= 0 ? 'WRECKED!' : v.sdp + '/' + v.sdpMax + ' left.') }) }); return out;
      }
      case 'log.session': { if (!isGM) return deny(); const ss = state.sessions || []; const n = ss.length + 1; out.ops.push({ type: 'log.session', s: { id: uid(), n, start: Date.now(), recap: '', title: str(req.title || 'Session ' + n, 80) } }, { type: 'chat', msg: chatMsg({ text: '📅 ' + str(req.title || 'Session ' + n, 80) + ' starts.' }) }); return out; }
      case 'log.recap': { if (!isGM) return deny(); out.ops.push({ type: 'log.recap', id: str(req.id, 20), recap: str(req.recap || '', 20000), title: req.title !== undefined ? str(req.title, 80) : undefined }); return out; }
      case 'log.clear': { if (!isGM) return deny(); out.ops.push({ type: 'log.clear' }); return out; }
      case 'ping': out.transient.push({ type: 'ping', x: clamp(req.x, -1e5, 1e5), y: clamp(req.y, -1e5, 1e5), mapId: str(req.mapId, 20), by: sender.id }); return out;
      default: return deny('Unknown action');
    }
  }

  // what a given player may see in a snapshot
  // players never receive secret rolls meant for others, or the DM's NPC sheets
  function viewFor(state, playerId) {
    const s = clone(state);
    s.chat = s.chat.filter(m => !m.to || m.to.includes(playerId));
    if (playerId !== s.gmId && s.log) s.log = s.log.filter(e => !e.gm);
    if (playerId !== s.gmId) { s.activeMapId = mapFor(s, playerId); for (const mid in s.maps) { const m = s.maps[mid]; for (const tid in m.tokens) if (m.tokens[tid].layer === 'gm') delete m.tokens[tid]; if (m.drawings) m.drawings = m.drawings.filter(d => d.layer !== 'gm'); if (m.pins) m.pins = m.pins.filter(p => !p.gm); } }
    if (playerId !== s.gmId) s.announcements = (s.announcements || []).filter(a => !a.to || a.to.includes(playerId));
    { const own = s.notepads && s.notepads[playerId]; s.notepads = own ? { [playerId]: own } : {}; } // everyone only gets their own notepad
    if (playerId !== s.gmId) {
      if (s.ncpd) s.ncpd = { records: s.ncpd.records.filter(r => r.public).map(r => Object.assign({}, r, { dmNotes: '' })) };
      if (s.shop) s.shop = Object.assign({}, s.shop, { items: s.shop.items.filter(i => !i.hidden), vendors: (s.shop.vendors || []).filter(v => v.online), orders: (s.shop.orders || []).filter(o => o.by === playerId) });
    }
    for (const id in s.sheets) if (!s.sheets[id].ownerId) delete s.sheets[id];
    upgrade(s);
    if (playerId !== s.gmId) {
      const v = journalView(state, playerId);
      for (const id in s.journal.entries) if (!v.entries.has(id)) delete s.journal.entries[id];
      for (const id in s.journal.folders) if (!v.folders.has(id)) delete s.journal.folders[id];
      s.audio.tracks = {}; // players don't get the DM's sound library, only what's playing
    }
    return s;
  }
  function canSeeMsg(msg, playerId) { return !msg.to || msg.to.includes(playerId); }
  function opsFor(ops, playerId) {
    const out = [];
    for (const o of ops) {
      if (o.type === 'chat' && !canSeeMsg(o.msg, playerId)) continue;
      if (o.type === 'log.add' && o.e.gm) continue; // DM-only entries (private rolls, alerts) stay with the DM
      if (o.type === 'player.map') { if (o.pid === playerId) out.push({ type: 'map.activate', id: o.mapId || o.main, keepSplit: true }); continue; } // a player only learns where THEY are
      if (o.type === 'token.add' && o.token && o.token.layer === 'gm') continue;
      if (o.type === 'draw.add' && o.d.layer === 'gm') continue;
      if (o.type === 'pin.set' && o.pin.gm) { out.push({ type: 'pin.delete', mapId: o.mapId, id: o.pin.id }); continue; }
      if (o.type === 'announce.add' && o.a.to && !o.a.to.includes(playerId)) continue;
      if (o.type === 'notepad.set' && o.pid !== playerId) continue;
      if (o.type === 'ncpd.put' && !o.rec.public) { out.push({ type: 'ncpd.delete', id: o.rec.id }); continue; }
      if (o.type === 'ncpd.put') { out.push({ type: 'ncpd.put', rec: Object.assign({}, o.rec, { dmNotes: '' }) }); continue; }
      if (o.type === 'shop.set') { out.push({ type: 'shop.set', shop: Object.assign({}, o.shop, { items: o.shop.items.filter(i => !i.hidden), vendors: (o.shop.vendors || []).filter(v => v.online), orders: (o.shop.orders || []).filter(x => x.by === playerId) }) }); continue; }
      if (o.type === 'sheet.upsert' && !o.sheet.ownerId) { out.push({ type: 'sheet.delete', id: o.sheet.id }); continue; }
      if (o.type.startsWith('journal.') || o.type.startsWith('audio.track.')) continue; // journal goes out through journalDiff; the library stays with the DM
      out.push(o);
    }
    return out;
  }

  // ---------- import from cyberpunk2020character.com ----------
  const STAT_ALIASES = { BT: 'BODY', BOD: 'BODY', BODY: 'BODY', ATT: 'ATTR', ATTR: 'ATTR', INT: 'INT', REF: 'REF', TECH: 'TECH', TEC: 'TECH', COOL: 'COOL', CL: 'COOL', LUCK: 'LUCK', LK: 'LUCK', MA: 'MA', EMP: 'EMP' };
  function num(v, d) { const n = Number(v); return isFinite(n) ? n : (d || 0); }
  function guessRole(r) {
    const t = String(r || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!t) return 'solo';
    if (t.startsWith('med')) return 'medtech';
    if (t.startsWith('rock')) return 'rocker';
    if (t.startsWith('net')) return 'netrunner';
    if (t.startsWith('corp')) return 'corp';
    if (t.startsWith('tech')) return 'techie';
    if (ROLES[t]) return t;
    return String(r).slice(0, 30);
  }
  function fromCP2020Site(c, meta) {
    if (!c || typeof c !== 'object') throw new Error('No character data found');
    const s = blankSheet(null);
    s.name = str(c.name || c.handle || 'Imported Character', 80);
    s.handle = str(c.handle || c.alias || '', 80);
    s.role = guessRole(c.role);
    const attrs = c.attributes || c.stats || {};
    const temps = c.tempModifiers || {};
    for (const k in attrs) { const st = STAT_ALIASES[String(k).toUpperCase()]; if (!st) continue; const v = attrs[k]; s.stats[st].base = num(v && typeof v === 'object' ? (v.base ?? v.value) : v, 5); }
    for (const k in temps) { const st = STAT_ALIASES[String(k).toUpperCase()]; if (st) s.stats[st].mod = num(temps[k], 0); }
    // skills: start from full list, then overlay
    const byName = {}; for (const sk of s.skills) byName[sk.name.toLowerCase()] = sk;
    const addSkill = (name, value, stat) => {
      name = str(name, 60); if (!name) return;
      const key = name.toLowerCase();
      if (byName[key]) { byName[key].value = num(value, 0); if (stat && STATS.includes(stat)) byName[key].stat = stat; return; }
      const sk = { name, stat: STATS.includes(stat) ? stat : (SKILL_STAT[key] || ''), value: num(value, 0) };
      s.skills.push(sk); byName[key] = sk;
    };
    const skills = c.skills || {};
    if (Array.isArray(skills)) skills.forEach(k => addSkill(k.name, k.value ?? k.level, k.stat && STAT_ALIASES[String(k.stat).toUpperCase()]));
    else for (const n in skills) { const v = skills[n]; if (v && typeof v === 'object') addSkill(n, v.value ?? v.level, v.stat && STAT_ALIASES[String(v.stat).toUpperCase()]); else addSkill(n, v); }
    const cs = c.customSkills || {};
    if (Array.isArray(cs)) cs.forEach(k => addSkill(k.name, k.value ?? k.level, k.stat && STAT_ALIASES[String(k.stat).toUpperCase()]));
    else for (const n in cs) { const v = cs[n]; if (v && typeof v === 'object') addSkill(v.name || n, v.value ?? v.level, v.stat && STAT_ALIASES[String(v.stat).toUpperCase()]); else addSkill(n, v); }
    s.skills.sort((a, b) => a.name.localeCompare(b.name));
    s.specialAbility = num(c.specialAbility, 0);
    if (c.humanity !== undefined) s.humanity = num(c.humanity, 50);
    s.damage = num(c.woundDamage ?? c.damage, 0);
    s.eddies = num(c.mainEddies ?? c.eddies ?? c.tradingEddies, 0);
    s.rep = num(c.reputation, 0);
    // cyberware
    (Array.isArray(c.cyberware) ? c.cyberware : []).forEach(cw => {
      if (!cw) return; if (typeof cw === 'string') { s.cyberware.push({ name: cw, hl: '', notes: '' }); return; }
      s.cyberware.push({ name: str(cw.name, 80), hl: str(cw.hl ?? cw.humanityLoss ?? '', 10), notes: str([cw.location, cw.desc || cw.notes].filter(Boolean).join(' — '), 400) });
    });
    // inventory: weapons / armor / gear
    const spLoc = (covers) => {
      const t = String(covers || '').toLowerCase(); const out = [];
      if (/all|full|whole|body/.test(t)) return ['head', 'torso', 'rArm', 'lArm', 'rLeg', 'lLeg'];
      if (/head|helmet/.test(t)) out.push('head');
      if (/torso|chest|vest|jacket/.test(t)) out.push('torso');
      if (/arm/.test(t)) out.push('rArm', 'lArm');
      if (/leg/.test(t)) out.push('rLeg', 'lLeg');
      return out;
    };
    // armor: the site's own list gives SP and coverage (its inventory is what the character has equipped)
    s.armor = [];
    const armorOf = it => { const nm = String(typeof it === 'string' ? it : (it.name || it.item || '')).toLowerCase(); const cat = ARMOR_CATALOG.filter(a => nm.includes(a[0].toLowerCase())).sort((a, b) => b[0].length - a[0].length)[0];
      const sp = typeof it === 'object' && num(it.sp, 0) > 0 ? num(it.sp, 0) : cat ? cat[1] : 0; const cov = coversToLocs((typeof it === 'object' && it.covers) || (cat && cat[2]) || '');
      return sp > 0 && cov.length ? { sp, covers: cov } : null; };
    const items = [].concat(Array.isArray(c.inventory) ? c.inventory : [], Array.isArray(c.weapons) ? c.weapons : [], Array.isArray(c.gear) ? c.gear : []);
    items.forEach(it => {
      if (!it) return;
      if (typeof it === 'string') { const a = armorOf(it); if (a) s.armor.push({ name: str(it, 80), sp: a.sp, covers: a.covers, on: true, dmg: {}, notes: '' }); else s.gear.push({ name: it, notes: '' }); return; }
      const name = str(it.name || it.item || 'Item', 80);
      const qty = it.quantity || it.qty;
      if (it.damage) {
        s.weapons.push({ name, type: str(it.type || it.category, 40), wa: num(it.wa ?? it.accuracy, 0), damage: str(it.damage, 30), rof: str(it.rof ?? '', 10), shots: str(it.shots ?? '', 10), range: str(it.range ?? '', 12), rel: str(it.rel ?? it.reliability ?? '', 6), skill: weaponSkill(it.type || it.category), notes: str([it.ammo, it.con && ('Conc ' + it.con)].filter(Boolean).join(', '), 300) });
      } else if (armorOf(it)) {
        const a = armorOf(it); s.armor.push({ name, sp: a.sp, covers: a.covers, on: it.equipped !== false && it.worn !== false, dmg: {}, notes: str(it.notes || '', 300) });
      } else {
        s.gear.push({ name: name + (qty > 1 ? ' ×' + qty : ''), notes: str(it.notes || it.desc || '', 400) });
      }
    });
    (Array.isArray(c.cyberware) ? c.cyberware : []).forEach(cw => {
      if (!cw || !cw.name) return; const n = String(cw.name).toLowerCase(), L = String(cw.location || ''); const add = (covers, sp, nm) => s.armor.push({ name: nm, sp, covers, on: true, dmg: {}, cyber: true, notes: 'Cyberware' });
      if (n.includes('cowl')) add(['head'], 25, 'Cowl'); if (n.includes('faceplate')) add(['head'], 25, 'Faceplate'); if (n.includes('torso plate')) add(['torso'], 25, 'Torso Plate');
      if (n.includes('subdermal armor')) add(['torso'], 18, 'Subdermal Armor'); if (n.includes('skin weave') || n.includes('skinweave')) add(ALL_LOCS.slice(), 12, 'Skin Weave');
      if (/arm|leg/.test(L)) { const locs = [].concat(L === 'right_arm' || L === 'arms' ? ['rArm'] : [], L === 'left_arm' || L === 'arms' ? ['lArm'] : [], L === 'right_leg' || L === 'legs' ? ['rLeg'] : [], L === 'left_leg' || L === 'legs' ? ['lLeg'] : []);
        if (locs.length) { if (n.includes('armor')) add(locs, 20, 'Cyberlimb Armor'); if (n.includes('thickened myomar')) add(locs, 25, 'Thickened Myomar'); if (n.includes('hydraulic ram')) add(locs, 30, 'Hydraulic Rams'); if (n.includes('reinforced joint')) add(locs, 5, 'Reinforced Joints'); } }
      (Array.isArray(cw.effects) ? cw.effects : []).filter(e => e && e.verb === 'armors').forEach(e => add(e.target === 'all' ? ALL_LOCS.slice() : coversToLocs(e.target === 'rArm' || e.target === 'lArm' || e.target === 'rLeg' || e.target === 'lLeg' ? [e.target] : e.target), num(e.value, 0), cw.name));
    });
    (Array.isArray(c.inventory) ? c.inventory : []).forEach(it => { if (!it || typeof it !== 'object' || !Array.isArray(it.mods) || !it.arm) return; const loc = it.arm === 'right' ? 'rArm' : it.arm === 'left' ? 'lArm' : null; if (!loc) return;
      it.mods.forEach(m => { const d = String(m).toLowerCase(); if (d.includes('armor')) s.armor.push({ name: 'BattleGlove Armor', sp: 20, covers: [loc], on: true, dmg: {}, cyber: true, notes: '' }); if (d.includes('thickened myomar')) s.armor.push({ name: 'BattleGlove Myomar', sp: 25, covers: [loc], on: true, dmg: {}, cyber: true, notes: '' }); if (d.includes('reinforced joint')) s.armor.push({ name: 'BattleGlove Joints', sp: 5, covers: [loc], on: true, dmg: {}, cyber: true, notes: '' }); }); });
    if (c.tempSP && typeof c.tempSP === 'object') {
      const map = { head: 'head', torso: 'torso', rarm: 'rArm', larm: 'lArm', rleg: 'rLeg', lleg: 'lLeg', right_arm: 'rArm', left_arm: 'lArm', right_leg: 'rLeg', left_leg: 'lLeg' };
      for (const k in c.tempSP) { const l = map[String(k).toLowerCase()]; if (l) s.sp[l] += num(c.tempSP[k], 0); }
    }
    const noteBits = [];
    if (c.notes) noteBits.push(String(c.notes));
    if (Array.isArray(c.affiliations) && c.affiliations.length) noteBits.push('Affiliations: ' + c.affiliations.map(a => typeof a === 'string' ? a : (a.name || JSON.stringify(a))).join(', '));
    if (Array.isArray(c.enemies) && c.enemies.length) noteBits.push('Enemies: ' + c.enemies.map(a => typeof a === 'string' ? a : (a.name || JSON.stringify(a))).join(', '));
    s.notes = str(noteBits.join('\n\n'), 20000);
    if (isImg(c.profilePic)) s.portrait = c.profilePic;
    s.source = { site: 'cyberpunk2020character.com', playerId: (meta && meta.playerId) || c.id || null, importedAt: Date.now() };
    return s;
  }

  root.NCT = { uid, code, clone, roll, rollToText, STATS, SKILLS_BY_STAT, SKILL_STAT, ROLES, LOCS, weaponSkill, blankSheet, statVal, effStat, derived, woundInfo, skillTotal,
    DEFAULT_MODS, CONDITIONS, medTechVal, scaleOf, mapFor, FUMBLES, HEAL_RATE, MED_PLACES, healRate, healWhy, PATIENT, CHASE_DV, vehSkill, chaseStatus, blastRadius, LOG_KINDS, hitOne, strengthBonus, ARMOR_CATALOG, effSP, layerSP, armorLayers, ablate, coversToLocs, SHOP_CATS, NCPD_KINDS, NCPD_STATUS, defaultShop, cleanShop, seedNcpd, CYBER_CATS, guessCyberCat, cyberStatBonus, humanityInfo, humanityMax, cyberLoss, strBonus, cleanModValue, RANGE_BANDS, COVER, UNARMED, isMeleeWeapon, weaponRange, rangeBand, tokenDistance, newCampaign, newMap, upgrade, apply, combatOn, tokenRun, moveMetres, movedThisRound, isTokensTurn, canSeeEntry, journalView, journalDiff, handleRequest, viewFor, canSeeMsg, opsFor, sanitizeSheet, sanitizeToken, fromCP2020Site, isImg };
})(typeof window !== 'undefined' ? window : globalThis);
