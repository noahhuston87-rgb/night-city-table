const assert=require('assert'); require('../src/core.js'); const N=globalThis.NCT;
const st=N.newCampaign('T','gm','DM'); st.players.a={id:'a',name:'Ann'}; st.players.b={id:'b',name:'Bo'};
const GM={id:'gm',isGM:true}, A={id:'a'}, B={id:'b'};
const run=(r,s)=>{ const res=N.handleRequest(st,r,s); if(!res.error) res.ops.forEach(o=>N.apply(st,o)); return res; };
// an OLD saved game (no new fields) still loads and keeps its characters
const old=JSON.parse(JSON.stringify(st)); old.sheets.x={id:'x',name:'Old char',ownerId:'a',stats:{},skills:[]};
const up=N.upgrade(JSON.parse(JSON.stringify(old))); assert(up.sheets.x && up.sheets.x.name==='Old char','old characters survive upgrade');
run({type:'map.add',name:'Main',w:2100,h:1400,grid:70},GM); const m1=st.activeMapId;
run({type:'map.add',name:'Roof',w:2100,h:1400,grid:70},GM); const m2=Object.keys(st.maps).find(k=>k!==m1);
// scale changes distances
assert.equal(N.moveMetres(st.maps[m1],0,0,700,0),20); run({type:'map.update',id:m1,patch:{scale:1.5,grid:{type:'hex',snap:false}}},GM);
assert.equal(N.moveMetres(st.maps[m1],0,0,700,0),15); assert.equal(st.maps[m1].grid.type,'hex'); assert.equal(st.maps[m1].grid.snap,false);
// split the party
run({type:'player.map',pid:'b',mapId:m2},GM); assert.equal(N.mapFor(st,'b'),m2); assert.equal(N.mapFor(st,'a'),m1);
assert.equal(N.viewFor(st,'b').activeMapId,m2); assert.equal(N.viewFor(st,'a').activeMapId,m1);
const ops=N.handleRequest(st,{type:'player.map',pid:'a',mapId:m2},GM).ops; const forA=N.opsFor(ops,'a'), forB=N.opsFor(ops,'b');
assert(forA.some(o=>o.type==='map.activate'&&o.id===m2&&o.keepSplit)); assert(!forB.some(o=>o.type==='map.activate'));
run({type:'map.activate',id:m1},GM); assert.deepEqual(st.playerMaps,{}); 
// drawings: players on tokens layer only, erase own only
let r=run({type:'draw.add',mapId:m1,d:{kind:'pen',pts:[0,0,10,10,20,5],layer:'tokens'}},A); assert(!r.error,r.error);
assert(run({type:'draw.add',mapId:m1,d:{kind:'rect',pts:[0,0,10,10],layer:'gm'}},A).error);
run({type:'draw.add',mapId:m1,d:{kind:'rect',pts:[0,0,10,10],layer:'gm'}},GM);
assert.equal(st.maps[m1].drawings.length,2); const did=st.maps[m1].drawings[0].id;
assert(run({type:'draw.delete',mapId:m1,id:did},B).error); assert(!run({type:'draw.delete',mapId:m1,id:did},A).error);
assert.equal(N.viewFor(st,'a').maps[m1].drawings.length,0,'DM drawings hidden from players');
// pins
run({type:'pin.set',mapId:m1,pin:{x:10,y:10,title:'Secret',gm:true}},GM); run({type:'pin.set',mapId:m1,pin:{x:20,y:10,title:'Door'}},GM);
assert.equal(N.viewFor(st,'a').maps[m1].pins.length,1); assert(run({type:'pin.set',mapId:m1,pin:{x:1,y:1}},A).error);
// gm-layer tokens hidden from players, layer moves re-send
run({type:'token.add',mapId:m1,token:{name:'Sniper',x:0,y:0,layer:'gm'}},GM); const tid=Object.values(st.maps[m1].tokens).find(t=>t.name==='Sniper').id;
assert(!N.viewFor(st,'a').maps[m1].tokens[tid]); const o2=N.handleRequest(st,{type:'token.update',mapId:m1,id:tid,patch:{layer:'tokens'}},GM).ops; assert(o2.some(o=>o.type==='token.add'));
// duplicate map + defaults
run({type:'map.defaults',d:{scale:3,gridType:'hex',fog:true}},GM); run({type:'map.add',name:'New',w:700,h:700},GM); const nm=Object.values(st.maps).find(x=>x.name==='New'); assert.equal(nm.scale,3); assert(nm.fog.on);
run({type:'map.add',dupOf:m1,w:2100,h:1400},GM); assert(Object.values(st.maps).some(x=>/copy/.test(x.name)&&x.pins&&x.pins.length===2));
console.log('MAPSETUP TESTS PASSED');
