const assert = require('assert');
require('../src/core.js'); const N = globalThis.NCT;
// dice
for (let i=0;i<500;i++){ const r=N.roll('1d10!+7'); assert(r.total>=8); }
let r=N.roll('3d6'); assert(r.total>=3&&r.total<=18);
r=N.roll('4d6kh3'); assert(r.parts[0].rolls.length===4 && r.total<=18);
r=N.roll('2d6+1d10-3'); assert(r.parts.length===3);
assert.throws(()=>N.roll('2x6')); assert.throws(()=>N.roll('1000d6'));
let crit=0,fum=0; for(let i=0;i<5000;i++){const q=N.roll('1d10!'); if(q.crit)crit++; if(q.fumble)fum++;} assert(crit>300&&fum>300);
console.log('roll text:', N.rollToText(N.roll('1d10!+12')));
// campaign + permissions
const st=N.newCampaign('Test','gm1','DM'); st.players.p1={id:'p1',name:'Ann'};
const apply=(res)=>{ assert(!res.error, res.error); res.ops.forEach(o=>N.apply(st,o)); return res; };
apply(N.handleRequest(st,{type:'map.add',name:'Bar',w:1000,h:800},{id:'gm1',isGM:true}));
assert(st.activeMapId);
assert(N.handleRequest(st,{type:'map.add',name:'x'},{id:'p1'}).error);
apply(N.handleRequest(st,{type:'sheet.upsert',sheet:N.blankSheet()},{id:'p1'}));
const sid=Object.keys(st.sheets)[0]; assert.equal(st.sheets[sid].ownerId,'p1');
apply(N.handleRequest(st,{type:'token.add',mapId:st.activeMapId,token:{x:10,y:10,sheetId:sid,name:'Ann'}},{id:'p1'}));
const tid=Object.keys(st.maps[st.activeMapId].tokens)[0];
apply(N.handleRequest(st,{type:'token.update',mapId:st.activeMapId,id:tid,patch:{x:99,hidden:true}},{id:'p1'}));
assert.equal(st.maps[st.activeMapId].tokens[tid].x,99); assert.equal(st.maps[st.activeMapId].tokens[tid].hidden,false);
// any player can move and edit any player character (but not NPCs)
st.players.p2={id:'p2'}; assert(!N.handleRequest(st,{type:'token.update',mapId:st.activeMapId,id:tid,patch:{x:1}},{id:'p2'}).error);
{ const r=N.handleRequest(st,{type:'sheet.upsert',sheet:Object.assign({},st.sheets[sid],{name:'Shared'})},{id:'p2'}); assert(!r.error); assert.equal(r.ops[0].sheet.ownerId,'p1','creator stays on the sheet'); }
{ const npc=N.blankSheet(null); npc.name='Goon'; const r=N.handleRequest(st,{type:'sheet.upsert',sheet:npc},{id:'gm',isGM:true}); const nid=r.ops[0].sheet.id; apply(r);
  assert(N.handleRequest(st,{type:'sheet.upsert',sheet:Object.assign({},st.sheets[nid],{name:'hax'})},{id:'p2'}).error,'players cannot edit NPCs'); }
// chat + private roll
apply(N.handleRequest(st,{type:'chat',text:'/gr 1d10! sneaky'},{id:'p1'}));
apply(N.handleRequest(st,{type:'chat',text:'hello <b>'},{id:'p2'}));
assert.equal(N.viewFor(st,'p2').chat.length,1); assert.equal(N.viewFor(st,'gm1').chat.length,2);
apply(N.handleRequest(st,{type:'roll',formula:'1d10!+8',label:'Init',init:{name:'Ann',sheetId:sid}},{id:'p1'}));
assert.equal(st.init.list.length,1);
// derived
const sh=st.sheets[sid]; sh.damage=10; assert.equal(N.woundInfo(10).label,'Critical'); assert.equal(N.effStat(sh,'REF'),3);
assert.equal(N.woundInfo(13).label,'Mortal 0'); assert.equal(N.woundInfo(20).label,'Mortal 1');
// import mapping using the site's field names
const site={id:'1794545210419',name:'Cillian',role:'medtech',attributes:{INT:8,REF:6,TECH:7,COOL:5,ATTR:5,LUCK:4,MA:6,BODY:5,EMP:7},tempModifiers:{REF:1},
 skills:{'First Aid':4,'Awareness/Notice':5,'Diagnose Illness':3,'Pharmaceuticals':2}, customSkills:{'Know Language: Irish':{level:6,stat:'INT'}}, specialAbility:5,
 cyberware:[{name:'Cyberoptics',hl:4,location:'eyes',desc:'Basic'}], inventory:[{name:'Militech Arms Avenger',type:'M. Pistol',wa:0,damage:'2d6+1',shots:10,rof:2,rel:'VR',range:50},{name:'Armor Jacket',sp:14,covers:'Torso, Arms'},{name:'Medkit',quantity:2}],
 humanity:36, woundDamage:3, mainEddies:1200, reputation:2, notes:'Sold to a ripperdoc', affiliations:['Trauma Team']};
const imp=N.fromCP2020Site(site,{playerId:'1794545210419'});
assert.equal(imp.role,'medtech'); assert.equal(imp.stats.REF.base,6); assert.equal(imp.stats.REF.mod,1);
assert.equal(imp.skills.find(s=>s.name==='First Aid').value,4); assert.equal(imp.skills.find(s=>s.name==='Know Language: Irish').stat,'INT');
assert.equal(imp.weapons[0].skill,'Handgun'); assert.equal(N.effSP(imp,'torso'),14); assert.equal(N.effSP(imp,'lArm'),14); assert.equal(N.effSP(imp,'head'),0);
// armor: the site's armor list fills in SP + coverage from just a name, layers stack, cyberware armor counts, tempSP adds
{ const st2=Object.assign({},site,{inventory:['Kevlar Vest',{name:'Light Armor Jacket'},{name:'Steel Helmet'}],cyberware:[{name:'Skin Weave',hl:2}],tempSP:{head:2}});
  const a=N.fromCP2020Site(st2,{}); const c=N.sanitizeSheet(a);
  assert.equal(c.armor.length,4,'3 pieces + skin weave');
  assert.equal(N.effSP(c,'torso'),14+4+5-0+0 > 0 ? N.layerSP([14,10,12]) : 0); assert.equal(N.layerSP([14,10,12]),14+5+5,'diff 4 → +5 each');
  assert.equal(N.layerSP([20,12,2,2]),20+4+2,'only 3 layers count'); assert.equal(N.layerSP([30,1]),30);
  assert.equal(N.effSP(c,'head'),N.layerSP([20,12,2]),'helmet + skin weave + temp');
  assert.deepEqual(c.armor.find(x=>x.name==='Light Armor Jacket').covers,['torso','rArm','lArm']);
  // taking the jacket off drops its SP
  c.armor.find(x=>x.name==='Light Armor Jacket').on=false; assert.equal(N.effSP(c,'rArm'),12);
  // wear-down hits the strongest layer at that spot only
  const before=N.effSP(c,'head'); N.ablate(c,'head'); assert.equal(c.armor.find(x=>x.name==='Steel Helmet').dmg.head,1); assert.ok(N.effSP(c,'head')<=before);
  console.log('ARMOR TESTS PASSED'); }
const cleaned=N.sanitizeSheet(imp); assert.equal(cleaned.name,'Cillian');
console.log('ALL CORE TESTS PASSED');
{ const s=N.blankSheet('a'); s.stats.MA.base=10; s.stats.BODY.base=4; s.dmods={run:5,btm:-1,save:2,lift:10,hum:20,emp:1};
  const c=N.sanitizeSheet(s), d=N.derived(c); assert.equal(d.run,35); assert.equal(d.leap,8); assert.equal(d.btm,-2); assert.equal(d.save,6); assert.equal(d.lift,170); assert.equal(N.humanityInfo(c).max,c.stats.EMP.base*10+20);
  assert.equal(N.effStat(c,'EMP'),c.stats.EMP.base+1); console.log('DERIVED ADJUST TESTS PASSED'); }
// cyber stat effects (custom cyberware) and weapon hands/mods survive the server
{ const g = N.createGame ? null : null;
  const sh = N.blankSheet ? N.blankSheet('T') : null;
  if (sh) { sh.stats.REF.base = 6; sh.stats.BODY.base = 5;
    sh.cyberware = [{ name: 'A', state: 'installed', hl: '2', effects: [{ k: 'boost', stat: 'REF', v: 2 }] }, { name: 'B', state: 'installed', hl: '1', effects: [{ k: 'set', stat: 'BODY', v: 12 }] }, { name: 'C', state: 'person', hl: '1', effects: [{ k: 'boost', stat: 'REF', v: 5 }] }];
    assert.strictEqual(N.statVal(sh, 'REF'), 8); assert.strictEqual(N.statVal(sh, 'BODY'), 12);
    assert.strictEqual(N.humanityInfo(sh).cyber, 3); }
}
console.log('cyber effects ok');
