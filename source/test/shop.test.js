const assert = require('assert'); require('../src/core.js'); const N = globalThis.NCT;
let S = N.newCampaign('T', 'gm', 'DM'); const gm = { id: 'gm', isGM: true }, ann = { id: 'a', isGM: false }, bob = { id: 'b', isGM: false };
S.players.a = { name: 'Ann' }; S.players.b = { name: 'Bob' };
const run = (req, who) => { const r = N.handleRequest(S, req, who); assert.ok(!r.error, r.error); for (const o of r.ops) N.apply(S, o); return r; };
assert.ok(S.shop.items.length > 80 && S.shop.living.length > 10, 'starter shop is filled in');
const c = N.blankSheet('a'); c.name = 'Cillian'; c.eddies = 5000; run({ type: 'sheet.upsert', sheet: c }, ann); const cid = Object.values(S.sheets).find(s => s.name === 'Cillian').id;
const arm = S.shop.items.find(i => i.name.startsWith('Cyberarm')), lace = S.shop.items.find(i => i.name.startsWith('Muscle')), jacket = S.shop.items.find(i => i.name === 'Light armor jacket'), gun = S.shop.items.find(i => i.name === 'Heavy pistol');
run({ type: 'shop.buy', itemId: arm.id, sheetId: cid }, ann);
assert.equal(S.sheets[cid].eddies, 2000); assert.equal(S.sheets[cid].cyberware[0].hl, '2d6'); assert.equal(S.sheets[cid].cyberware[0].cat, 'Cyberlimbs');
assert.ok(N.handleRequest(S, { type: 'shop.buy', itemId: arm.id, sheetId: cid }, ann).error.includes('Not enough eddies'));
assert.ok(N.handleRequest(S, { type: 'shop.buy', itemId: gun.id, sheetId: cid }, bob).error, 'Bob cannot spend Ann\'s money');
run({ type: 'shop.buy', itemId: lace.id, sheetId: cid, free: true }, gm); assert.equal(S.sheets[cid].eddies, 2000, 'DM gift is free'); assert.equal(N.statVal(S.sheets[cid], 'BODY'), N.blankSheet('a').stats.BODY.base + 2, 'lace adds BODY');
run({ type: 'shop.buy', itemId: jacket.id, sheetId: cid }, ann); assert.equal(S.sheets[cid].sp.torso, 14); assert.equal(S.sheets[cid].sp.rArm, 14); assert.equal(S.sheets[cid].eddies, 1850);
run({ type: 'shop.buy', itemId: gun.id, sheetId: cid }, ann); assert.equal(S.sheets[cid].weapons[0].damage, '3d6');
// stock
const shop = N.clone(S.shop); shop.items.find(i => i.id === gun.id).stock = 1; run({ type: 'shop.set', shop }, gm);
run({ type: 'shop.buy', itemId: gun.id, sheetId: cid }, ann); assert.ok(N.handleRequest(S, { type: 'shop.buy', itemId: gun.id, sheetId: cid }, ann).error.includes('Sold out'));
// hidden items and closed shop
const shop2 = N.clone(S.shop); shop2.items.find(i => i.id === arm.id).hidden = true; run({ type: 'shop.set', shop: shop2 }, gm);
assert.ok(!N.viewFor(S, 'a').shop.items.some(i => i.id === arm.id), 'hidden items stay hidden');
assert.ok(N.handleRequest(S, { type: 'shop.set', reset: true }, ann).error, 'players cannot change the shop');
// living costs
const cube = S.shop.living.find(l => l.name === 'Cube apartment'), kibble = S.shop.living.find(l => l.name === 'Kibble');
run({ type: 'shop.living', sheetId: cid, ids: [cube.id, kibble.id] }, ann);
const before = S.sheets[cid].eddies; run({ type: 'shop.charge', months: 2 }, gm); assert.equal(S.sheets[cid].eddies, before - 2 * (cube.cost + kibble.cost));
assert.ok(N.handleRequest(S, { type: 'shop.charge' }, ann).error, 'only the DM charges');
// NCPD
assert.ok(S.ncpd.records.some(r => r.name === 'Maelstrom'));
const pub = N.viewFor(S, 'a').ncpd.records; assert.ok(pub.every(r => r.public) && !pub.some(r => r.name === 'Adam Smasher'), 'players only see public records');
run({ type: 'ncpd.put', rec: { name: 'Cillian Byrne', kind: 'person', status: 'wanted', bounty: 5000, public: true, dmNotes: 'secret' } }, gm);
const rec = N.viewFor(S, 'a').ncpd.records.find(r => r.name === 'Cillian Byrne'); assert.equal(rec.bounty, 5000); assert.equal(rec.dmNotes, '', 'DM notes never reach players');
assert.ok(N.handleRequest(S, { type: 'ncpd.put', rec: { name: 'x' } }, ann).error, 'players cannot edit records');
console.log('SHOP / LIVING / NCPD TESTS PASSED');
