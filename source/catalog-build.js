// turns data/site_*.txt (copied from cyberpunk2020character.com with the creator's permission) into the catalog the sheet uses
const fs = require('fs'); const path = require('path');
const rows = f => fs.readFileSync(path.join(__dirname, 'data', f), 'utf8').split('\n').map(l => l.trim()).filter(Boolean).map(l => l.split(' ¦ ').map(x => x.trim()));
const num = v => { const n = Number(String(v).replace(/[^\d.\-]/g, '')); return isFinite(n) ? n : 0; };
const LOCMAP = { 'Torso': ['torso'], 'Head': ['head'], 'Legs': ['rLeg', 'lLeg'], 'Arms': ['rArm', 'lArm'], 'Whole Body': ['head', 'torso', 'rArm', 'lArm', 'rLeg', 'lLeg'] };
const covers = s => { const out = []; String(s || '').split(',').map(x => x.trim()).forEach(p => (LOCMAP[p] || []).forEach(l => out.includes(l) || out.push(l))); return out; };
function build() {
  const cyber = rows('site_cyber.txt').map(([cat, name, code, desc, cost, hl, surg, loc, ev]) => ({ cat, name, code, desc, cost: num(cost), hl: num(hl), surg, loc, ev: ev ? num(ev) : 0 }));
  const chips = rows('site_chips.txt').map(([name, type, stat, cost]) => ({ name, type, stat: stat === '-' ? '' : stat, cost: num(cost) }));
  const weapons = rows('site_weapons.txt').map(r => {
    const [name, a, b, desc] = r; const m = a.match(/^(.+?) \| DMG: (.+?) \| WA: \+?\+?(-?\d+)/) || [];
    const type = m[1] || a; let ammo = '', shots = '', rof = '1', range = '', cost = 0;
    const bm = b.match(/^(.*?) \| (\d+) shots \| ROF: (\d+) \| Range: (.+?)m? \| (\d+)$/); const mm = b.match(/^Range: (.+?)m? \| (\d+)$/);
    if (bm) { ammo = bm[1]; shots = bm[2]; rof = bm[3]; range = bm[4]; cost = num(bm[5]); } else if (mm) { range = mm[1]; cost = num(mm[2]); }
    return { name, type, dmg: m[2] || '', wa: num(m[3] || 0), ammo: ammo === '-' ? '' : ammo, shots: shots === '0' ? '' : shots, rof, range: range === 'Throw' ? 'Throw' : range === 'NA' ? '' : range, cost, desc: desc || '' };
  });
  const gear = rows('site_gear.txt').map(r => {
    const name = r[0]; const info = r[1]; const cost = num(r[r.length - 1]); const desc = r.length > 3 ? r[2] : '';
    const parts = info.split(' | '); const cat = parts[0]; const sp = (info.match(/SP: (\d+)/) || [])[1]; const ev = (info.match(/EV: (-?\d+)/) || [])[1];
    const where = parts.filter(p => !/^SP:|^EV:/.test(p)).slice(1).join(', ');
    return { name, cat, sp: sp ? Number(sp) : 0, ev: ev ? Number(ev) : 0, where, covers: sp ? covers(where) : [], desc, cost };
  });
  const ammo = rows('site_ammo.txt').map(([name, per, cost]) => ({ name, per: num(per), cost: num(cost) }));
  const vehicles = rows('site_vehicles.txt').map(([name, type, mph, sp, cost, acc, man, sdp, cargo, crew, pass, desc]) => ({ name, type, mph: num(mph), sp: num(sp), cost: num(cost), acc, man: num(man), sdp: num(sdp), cargo: num(cargo), crew: num(crew), pass: num(pass), desc }));
  const crafting = rows('site_crafting.txt').map(([name, head, dc, ing, result, price]) => { const [cat, time] = head.split(' | ');
    return { name, cat: cat.replace(/\b\w/g, c => c).toLowerCase(), time, dc: num(dc), ing: ing.split('; ').map(x => { const i = x.lastIndexOf('='); return { name: x.slice(0, i), cost: num(x.slice(i + 1)) }; }), result, price: num(price) }; });
  const expenses = rows('site_expenses.txt').map(([cat, name, desc, cost, cycle]) => ({ cat, name, desc, cost: num(cost), cycle: num(cycle) }));
  return { cyber, chips, weapons, gear, ammo, vehicles, crafting, expenses };
}
module.exports = () => '  const CAT = ' + JSON.stringify(build()) + ';\n';
if (require.main === module) { const c = build(); console.log(Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v.length]))); console.log(c.weapons[0], c.weapons.find(w => w.type === 'Melee'), c.gear[6], c.crafting[0], c.cyber[0]); }
