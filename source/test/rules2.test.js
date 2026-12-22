const assert=require('assert'); require('../src/core.js'); const N=globalThis.NCT;
const st=N.newCampaign('T','gm','DM'); st.players.a={id:'a',name:'Ann'};
const GM={id:'gm',isGM:true}, A={id:'a'};
const run=(r,s)=>{ const res=N.handleRequest(st,r,s); if(!res.error) res.ops.forEach(o=>N.apply(st,o)); return res; };
const last=()=>st.chat[st.chat.length-1];
run({type:'map.add',name:'M',w:20000,h:2000,grid:70},GM); const mid=st.activeMapId;
const me=N.blankSheet(); me.name='Ann'; me.stats.REF.base=8; me.stats.TECH.base=8; me.skills.find(k=>k.name==='Handgun').value=6; me.role='medtech'; me.specialAbility=6; me.skills.find(k=>k.name==='First Aid').value=4;
me.weapons=[{name:'Avenger',type:'M. Pistol',wa:0,damage:'2d6+1',shots:'50',range:'50',skill:'Handgun',left:50},{name:'Frag Grenade',type:'Grenade',damage:'7d6',shots:'1',range:'Throw',notes:'5m radius',left:1},{name:'SMG',type:'SMG',damage:'2d6+1',shots:'200',range:'150',skill:'Submachinegun',left:200}];
me.vehicles=[{name:'Sports Car',type:'Car',mph:210,sp:5,sdp:30,sdpMax:30,man:2}];
run({type:'sheet.upsert',sheet:me},A); const aid=Object.values(st.sheets).find(x=>x.name==='Ann').id;
const mk=(n,x)=>{ const s=N.blankSheet(); s.name=n; run({type:'sheet.upsert',sheet:s},GM); const id=Object.values(st.sheets).find(q=>q.name===n).id; run({type:'token.add',mapId:mid,token:{x,y:0,sheetId:id,name:n}},GM); return id; };
run({type:'token.add',mapId:mid,token:{x:0,y:0,sheetId:aid,name:'Ann'}},A);
const b1=mk('B1',70*5), b2=mk('B2',70*6), b3=mk('B3',70*40);
const tok=id=>Object.values(st.maps[mid].tokens).find(t=>t.sheetId===id);
// suppressive fire hits the two close ones, not the far one
let r=run({type:'attack',mapId:mid,attackerToken:tok(aid).id,targetToken:tok(b1).id,weapon:2,mode:'suppress',rounds:40,width:6},A); assert(!r.error,r.error);
let c=last().combat; console.log(c.title); c.plain.forEach(l=>console.log('  '+l));
assert(/suppressive/.test(c.title)); assert.equal(st.sheets[aid].weapons[2].left,160); assert(!c.plain.join(' ').includes('B3'));
// grenade at a spot: hits B1/B2 area, is used up
r=run({type:'attack.area',mapId:mid,attackerToken:tok(aid).id,weapon:1,x:70*5.5+35,y:35,radius:5},A); assert(!r.error,r.error);
c=last().combat; console.log(c.title); c.plain.forEach(l=>console.log('  '+l)); assert(r.transient.some(t=>t.type==='blast'));
assert.equal(st.sheets[aid].weapons.length,2,'grenade used up');
// fumble table effects (force a fumble with a stubbed random)
const real=Math.random; let seq=[];
// death saves at start of turn: make B3 mortal and put it on initiative
st.sheets[b3].damage=20; run({type:'init.set',init:{list:[{name:'Ann',value:20,sheetId:aid},{name:'B3',value:10,sheetId:b3}],turn:0}},GM);
let deaths=0, alive=0; for(let i=0;i<200;i++){ st.sheets[b3].damage=20; st.sheets[b3].stable=false; st.init.turn=0; run({type:'init.pass'},GM); if(st.sheets[b3].damage>=41) deaths++; else alive++; }
console.log('mortal 2 death saves: died',deaths,'lived',alive); assert(deaths>50&&alive>20);
// stabilize stops death saves
st.sheets[b3].damage=20; st.sheets[b3].stable=false; let ok=false; for(let i=0;i<30&&!ok;i++){ r=run({type:'heal',act:'stabilize',patientId:b3,medicId:aid},GM); assert(!r.error,r.error); ok=st.sheets[b3].stable; }
assert(ok,'stabilized eventually'); st.init.turn=0; run({type:'init.pass'},GM); assert.equal(st.sheets[b3].damage,20,'stable: no death save');
// treatment (must beat the damage) + rest, book rates
st.sheets[b3].damage=8; st.sheets[b3].stable=false; st.sheets[b3].treated='';
for(let i=0;i<40&&st.sheets[b3].treated!=='medtech';i++){ st.sheets[b3].medTry={}; run({type:'heal',act:'medtech',patientId:b3,medicId:aid},GM); }
assert.equal(st.sheets[b3].treated,'medtech'); r=run({type:'heal',act:'rest',patientId:b3,days:3},GM); assert(!r.error,r.error); assert.equal(st.sheets[b3].damage,5); console.log(last().combat.plain.join(' | '));
// failed check can't be retried the same day (players)
const pc=JSON.parse(JSON.stringify(st.sheets[aid])); pc.damage=30; pc.treated=''; run({type:'sheet.upsert',sheet:pc},A);
let tries=0; for(let i=0;i<10;i++){ const rr=run({type:'heal',act:'firstaid',patientId:aid,medicId:aid},A); if(rr.error){ assert(/tomorrow|stabilize|Medical Tech care/.test(rr.error),rr.error); break; } tries++; if(st.sheets[aid].treated) break; }
assert(tries>=1);
assert(/yourself/.test(run({type:'heal',act:'medtech',patientId:aid,medicId:aid},A).error));
// untreated rest gets worse by 2 a day
st.sheets[b3].treated=''; st.sheets[b3].damage=4; run({type:'heal',act:'rest',patientId:b3,days:2},GM); assert.equal(st.sheets[b3].damage,8);
// speed heal + nanotech + medtech = 3 a day
st.sheets[b3].treated='medtech'; st.sheets[b3].eddies=10000; run({type:'heal',act:'speedheal',patientId:b3},GM); run({type:'heal',act:'nanotech',patientId:b3},GM);
assert.equal(N.healRate(st.sheets[b3]),3); assert.equal(st.sheets[b3].eddies,10000-1650-1500); run({type:'heal',act:'rest',patientId:b3,days:2},GM); assert.equal(st.sheets[b3].damage,2);
// trauma team: 100 eb a minute, +3 to stabilize in the ambulance
st.sheets[b3].damage=25; st.sheets[b3].stable=false; st.sheets[b3].eddies=500; run({type:'heal',act:'trauma',patientId:b3,minutes:10},GM); assert.equal(st.sheets[b3].eddies,-500); assert.equal(st.sheets[b3].medPlace,'ambulance');
// stun: a failed save marks the token, and start of turn can clear it
// IP
r=run({type:'ip.award',sheetIds:[aid],amount:25,reason:'the heist'},GM); assert(!r.error); assert.equal(st.sheets[aid].ip,25); assert(run({type:'ip.award',sheetIds:[aid],amount:5},A).error);
// therapy
const ann=st.sheets[aid]; ann.humanityOther=20; ann.eddies=5000; run({type:'sheet.upsert',sheet:JSON.parse(JSON.stringify(ann))},A); const h0=st.sheets[aid].humanity; run({type:'therapy',sheetId:aid,sessions:2},A); assert(st.sheets[aid].humanity>h0); assert.equal(st.sheets[aid].eddies,3000);
// cyberpsychosis alert reaches the DM only
const a2=JSON.parse(JSON.stringify(st.sheets[aid])); a2.humanityOther=200; r=run({type:'sheet.upsert',sheet:a2},A); const alert=st.chat.find(m=>/CYBERPSYCHOSIS/.test(m.text||'')); assert(alert&&alert.to.includes('gm')&&!alert.to.includes('a'));
// chase
run({type:'chase.set',chase:{on:true,escape:100,cars:[{id:'c1',sheetId:aid,vIdx:0,driverId:aid,side:'run',pos:30,label:'Sports Car'},{id:'c2',sheetId:aid,vIdx:0,driverId:aid,side:'chase',pos:0,label:'Cop'}]}},GM);
for(let i=0;i<6;i++){ r=run({type:'chase.roll',carId:'c1',dv:15},A); if(r.error) break; }
console.log('chase:',N.chaseStatus(st.chase), st.chase.log.slice(-2));
r=run({type:'chase.hit',sheetId:aid,vIdx:0,dmg:'15'},A); assert(!r.error,r.error); assert(st.sheets[aid].vehicles[0].sdp<=20);
// session log: entries recorded, private ones hidden from players
run({type:'log.session',title:'S1'},GM); run({type:'roll',formula:'1d10',label:'test'},A); run({type:'roll',formula:'1d10',label:'secret',private:true},GM);
assert(st.log.length>5); const pv=N.viewFor(st,'a'); assert(pv.log.every(e=>!e.gm)); assert(st.log.some(e=>e.gm));
assert(st.log.some(e=>e.k==='medical')&&st.log.some(e=>e.k==='combat')&&st.log.some(e=>e.k==='ip')&&st.log.some(e=>e.k==='chase'));
run({type:'log.recap',id:st.sessions[0].id,recap:'They blew up B1.'},GM); assert.equal(st.sessions[0].recap,'They blew up B1.');
// fog / walls stored
run({type:'map.update',id:mid,patch:{fog:{on:true,rects:[{x:0,y:0,w:100,h:100}]},walls:[[0,0,100,0]],los:true}},GM); assert(st.maps[mid].fog.on&&st.maps[mid].walls.length===1&&st.maps[mid].los);
// jammed weapons refuse to fire until cleared
st.sheets[aid].weapons[0].jammed=true; assert(/jammed/.test(run({type:'attack',mapId:mid,attackerToken:tok(aid).id,targetToken:tok(b1).id,weapon:0},A).error));
run({type:'weapon.unjam',sheetId:aid,wi:0},A); assert(!st.sheets[aid].weapons[0].jammed);
// fumbles: many attacks with REF 0 → fumble lines appear with table results
const f=JSON.parse(JSON.stringify(st.sheets[aid])); f.stats.REF.base=0; f.skills.forEach(k=>k.value=0); f.weapons[0].left=50; run({type:'sheet.upsert',sheet:f},A);
let fum=0; for(let i=0;i<120;i++){ st.sheets[aid].weapons[0].jammed=false; st.sheets[aid].weapons[0].left=50; st.sheets[aid].damage=0; r=run({type:'attack',mapId:mid,attackerToken:tok(aid).id,targetToken:tok(b1).id,weapon:0},A); if(r.error) continue; const cc=last().combat; if(cc.fumble){ fum++; assert(cc.plain.some(l=>/Fumble roll/.test(l))); } }
console.log('fumbles in 120 shots:',fum); assert(fum>3);
console.log('RULES2 TESTS PASSED');
