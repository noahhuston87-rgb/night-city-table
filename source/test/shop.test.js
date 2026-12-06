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
assert.ok(!N.handleRequest(S, { type: 'shop.buy', itemId: S.shop.items.find(i => i.cost === 0 || i.name === 'Flashlight').id, sheetId: cid }, bob).error, 'any player can use any player character');
run({ type: 'shop.buy', itemId: lace.id, sheetId: cid, free: true }, gm); assert.equal(S.sheets[cid].eddies, 2000, 'DM gift is free'); assert.equal(N.statVal(S.sheets[cid], 'BODY'), N.blankSheet('a').stats.BODY.base + 2, 'lace adds BODY');
run({ type: 'shop.buy', itemId: jacket.id, sheetId: cid }, ann); assert.equal(N.effSP(S.sheets[cid], 'torso'), 14); assert.equal(N.effSP(S.sheets[cid], 'rArm'), 14); assert.ok(S.sheets[cid].armor[0].on, 'bought armor is worn'); assert.equal(S.sheets[cid].eddies, 1850);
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
// ---- black market ----
{ const N2 = N; assert.ok(S.shop.vendors.length >= 12 && S.shop.vendors.every(v => v.stock.length), 'vendors are stocked');
  const v = S.shop.vendors.find(x => x.name === 'Rusty Kowalski'); v.scam = 0; const e = v.stock[0]; const it = S.shop.items.find(i => i.id === e.itemId);
  const ch = S.sheets[cid]; ch.eddies = 99999; const before = ch.eddies;
  run({ type: 'shop.vbuy', vid: v.id, itemId: it.id, sheetId: cid }, ann);
  assert.equal(S.sheets[cid].eddies, before - Math.round(it.cost * 0.75), 'vendor discount applied');
  v.scam = 100; const b2 = S.sheets[cid].eddies, n = S.sheets[cid].weapons.length + S.sheets[cid].gear.length; const e2 = v.stock.find(x => x.qty > 0); const it2 = S.shop.items.find(i => i.id === e2.itemId);
  const r = run({ type: 'shop.vbuy', vid: v.id, itemId: it2.id, sheetId: cid }, ann); assert.ok(r.scammed); assert.equal(S.sheets[cid].weapons.length + S.sheets[cid].gear.length, n, 'scam: no item');
  // fence
  const g = S.sheets[cid].gear.length; S.sheets[cid].gear.push({ name: 'Medkit', notes: '' }); const b3 = S.sheets[cid].eddies;
  run({ type: 'shop.sell', sheetId: cid, list: 'gear', index: g }, ann); assert.equal(S.sheets[cid].eddies, b3 + 15, 'fence pays 30%');
  // orders
  run({ type: 'shop.order', order: { sheetId: cid, text: 'Militech prototype', offer: 1000 } }, ann); const o = S.shop.orders[0];
  assert.equal(N.viewFor(S, 'b').shop.orders.length, 0, 'other players do not see your order');
  assert.ok(N.handleRequest(S, { type: 'shop.order', order: { id: o.id, price: 5 } }, ann).error);
  run({ type: 'shop.order', order: { id: o.id, status: 'ready', price: 2000 } }, gm); const b4 = S.sheets[cid].eddies;
  run({ type: 'shop.order', order: { id: o.id, status: 'paid' } }, ann); assert.equal(S.sheets[cid].eddies, b4 - 2000); assert.equal(S.shop.orders[0].status, 'done');
  // bounty
  const rec = S.ncpd.records.find(x => x.bounty > 0); const b5 = S.sheets[cid].eddies, amt = rec.bounty;
  run({ type: 'ncpd.claim', id: rec.id, sheetId: cid }, gm); assert.equal(S.sheets[cid].eddies, b5 + amt);
  run({ type: 'shop.restock' }, gm); run({ type: 'shop.radio', text: 'Test rumor' }, gm); assert.ok(S.shop.radio.some(r => r.text === 'Test rumor'));
  // old saves get vendors
  const old = N.clone(S); delete old.shop.vendors; N.upgrade(old); assert.ok(old.shop.vendors.length >= 12);
  console.log('BLACK MARKET TESTS PASSED'); }
// ---- combat bar: pass turn ----
{ const pc = Object.values(S.sheets).find(s => s.ownerId === 'a');
  S.init.list = [{ id: 'i1', name: pc.name, value: 20, sheetId: pc.id }, { id: 'i2', name: 'Goon', value: 10, sheetId: null }]; S.init.turn = 0; S.init.round = 1;
  assert.ok(!N.handleRequest(S, { type: 'init.pass' }, bob).error, 'any player can end a player character\'s turn');
  run({ type: 'init.pass' }, ann); assert.equal(S.init.turn, 1);
  assert.ok(N.handleRequest(S, { type: 'init.pass' }, ann).error, 'Ann cannot end the NPC turn');
  run({ type: 'init.pass' }, gm); assert.equal(S.init.turn, 0); assert.equal(S.init.round, 2, 'new round');
  run({ type: 'init.pass', back: true }, gm); assert.equal(S.init.turn, 1); assert.equal(S.init.round, 1);
  console.log('PASS TURN TESTS PASSED'); }
