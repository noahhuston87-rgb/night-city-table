const { chromium } = require('playwright'); const fs=require('fs'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']}); const ctx=await b.newContext({viewport:{width:1440,height:900}});
await ctx.route('**/*',r=>r.request().url().startsWith('http://localhost')?r.continue():r.abort());
await ctx.addInitScript(fs.readFileSync('test/fakepeer.js','utf8'));
const errs=[]; const check=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) errs.push('FAIL '+m); };
const gm=await ctx.newPage(); gm.on('pageerror',e=>errs.push('GM '+e.message));
await gm.goto('http://localhost:8123/'); await gm.fill('#myName','DM'); await gm.click('#createBtn'); await gm.waitForSelector('#table:not(.hidden)'); await gm.evaluate(()=>window.__nctAllowWeb()); await sleep(200);
await gm.click('#tabs button[data-tab=maps]'); await gm.click('text=+ Blank grid'); await sleep(300);
// random NPCs
await gm.click('.tapp[title^="NPC.db"]'); await sleep(300);
await gm.selectOption('.npcgen select >> nth=0','solo'); await gm.selectOption('.npcgen select >> nth=1','elite'); await gm.fill('#overlay input[type=number]','2');
await gm.click('.npcgen button:has-text("GENERATE")'); await sleep(600); await gm.keyboard.press('Escape'); await sleep(200);
const npcs=await gm.evaluate(()=>Object.values(window.__nctTest.state().sheets).filter(s=>!s.ownerId).map(s=>({n:s.name,h:s.handle,w:s.weapons.length,a:s.armor.length,c:s.cyberware.length,ref:s.stats.REF.base})));
console.log(JSON.stringify(npcs)); check(npcs.length===2 && npcs.every(n=>n.w>0&&n.a>0),'random NPCs have weapons and armor');
check(await gm.evaluate(()=>Object.values(window.__nctTest.state().maps)[0] && Object.keys(Object.values(window.__nctTest.state().maps)[0].tokens).length===2),'random NPCs placed on the map');
// player joins
const code=await gm.evaluate(()=>location.hash.split('=')[1]);
const pl=await ctx.newPage(); pl.on('pageerror',e=>errs.push('PL '+e.message));
await pl.addInitScript(()=>{ if(!sessionStorage.getItem('x')){ sessionStorage.setItem('x','1'); localStorage.setItem('nct-id','"uP1"'); localStorage.setItem('nct-name','"Ann"'); } });
await pl.goto('http://localhost:8123/#join='+code); await pl.waitForFunction(()=>document.querySelector('#netText').textContent==='Connected');
await pl.click('#tabs button[data-tab=sheets]'); await pl.click('text=+ New character'); await sleep(900);
const pid=await pl.evaluate(()=>Object.values(window.__nctTest.state().sheets).find(s=>s.ownerId)?.id);
check(!!pid,'player sheet exists');
// lifepath
await pl.click('.sheettabs button:has-text("Notes")'); await sleep(200);
await pl.click('button:has-text("ROLL LIFEPATH")'); await sleep(200); await pl.fill('.subov input','22'); await pl.click('.subov button:has-text("OK")'); await sleep(700);
const lp=await pl.$eval('.box:has-text("LIFEPATH") textarea',e=>e.value); check(/LIFE EVENTS/.test(lp) && /Age 22/.test(lp),'lifepath rolled with events to age 22'); console.log(lp.split('\n').slice(0,6).join('\n'));
check(await pl.$$eval('.sheettabs',e=>e.length)===1,'sheet still open after the small window');
// a second character to act as the medic (you can't stabilize yourself)
await pl.keyboard.press('Escape'); await sleep(200); await pl.click('text=+ New character'); await sleep(900); await pl.keyboard.press('Escape'); await sleep(200);
await gm.evaluate(pid=>{ for(const x of Object.values(window.__nctTest.state().sheets)) if(x.ownerId && x.id!==pid){ const s=JSON.parse(JSON.stringify(x)); s.name='Doc'; s.role='medtech'; s.specialAbility=8; s.stats.TECH.base=10; window.__nctTest.req({type:'sheet.upsert',sheet:s}); } },pid); await sleep(500);
await pl.click('#sheetsPane .item:has-text("Ann") >> text=Open'); await sleep(500);
// medical box
await gm.evaluate(id=>{ const s=JSON.parse(JSON.stringify(window.__nctTest.state().sheets[id])); s.damage=22; s.role='medtech'; s.specialAbility=7; s.stats.TECH.base=8; window.__nctTest.req({type:'sheet.upsert',sheet:s}); },pid); await sleep(500);
await pl.click('.sheettabs button:has-text("Combat")'); await sleep(300);
const med=await pl.textContent('.medbox'); check(/DYING/.test(med) && /STABILIZE/.test(med),'medical box shows dying + stabilize'); console.log(med.replace(/\s+/g,' ').slice(0,260));
for(let i=0;i<25;i++){ const st=await pl.evaluate(id=>window.__nctTest.state().sheets[id].stable,pid); if(st) break; const btn=await pl.$('.medbox button:has-text("STABILIZE")'); if(!btn) break; await btn.click(); await sleep(250); }
check(await pl.evaluate(id=>window.__nctTest.state().sheets[id].stable,pid),'stabilized via button');
await pl.screenshot({path:'test/nf-medical.png'});
// IP: DM awards from the log app, player spends
await gm.click('.tapp[title^="SESSION.log"]'); await sleep(300);
await gm.click('#overlay button:has-text("START NEW SESSION")'); await sleep(200); await gm.click('.subov button:has-text("OK")'); await sleep(400);
await gm.click('#overlay button:has-text("AWARD IP")'); await sleep(200); await gm.fill('.subov input[type=number]','30'); await gm.click('.subov button:has-text("AWARD")'); await sleep(500);
check(await pl.evaluate(id=>window.__nctTest.state().sheets[id].ip,pid)===30,'player got 30 IP');
await pl.click('.sheettabs button:has-text("Skills")'); await sleep(300);
const before=await pl.evaluate(id=>window.__nctTest.state().sheets[id].skills.find(k=>k.name==='Awareness/Notice'||k.name==='Awareness')?.value,pid);
await pl.selectOption('.ipbox select >> nth=0',{label:(await pl.$$eval('.ipbox select >> nth=0 >> option',o=>o.map(x=>x.textContent))).find(t=>/^Awareness/.test(t))}); await sleep(100);
await pl.click('.ipbox button:has-text("RAISE")'); await sleep(700);
const ipAfter=await pl.evaluate(id=>window.__nctTest.state().sheets[id].ip,pid); check(ipAfter===20,'raising a 0 skill cost 10 IP (now '+ipAfter+')');
// log has entries
await gm.selectOption('#overlay select >> nth=0','*'); await sleep(300); await gm.click('#overlay button:has-text("medical")'); await sleep(300);
const logTxt=await gm.textContent('.logrows').catch(()=>''); console.log('LOG KINDS', await gm.evaluate(()=>JSON.stringify(window.__nctTest.state().log.map(e=>e.k+':'+e.txt.slice(0,40)).slice(0,12)))); check(/stabiliz/i.test(logTxt),'session log lists the medical rolls');
await gm.screenshot({path:'test/nf-log.png'}); await gm.keyboard.press('Escape'); await sleep(200);
// humanity therapy
await pl.click('.sheettabs button:has-text("Cyberware")'); await sleep(300);
await gm.evaluate(id=>{ const s=JSON.parse(JSON.stringify(window.__nctTest.state().sheets[id])); s.humanityOther=35; s.eddies=5000; window.__nctTest.req({type:'sheet.upsert',sheet:s}); },pid); await sleep(500);
check(/UNSTABLE|ON THE EDGE/.test(await pl.textContent('.sheet')),'low humanity warning shows');
const gmAlert=await gm.evaluate(()=>window.__nctTest.state().chat.some(m=>/slipping/.test(m.text||''))); check(gmAlert,'DM got the humanity warning');
await pl.click('button:has-text("THERAPY")'); await sleep(200); await pl.click('.subov button:has-text("OK")'); await sleep(600);
check(await pl.evaluate(id=>window.__nctTest.state().sheets[id].eddies,pid)===4000,'therapy charged 1000');
await pl.keyboard.press('Escape'); await sleep(200);
// place player token, give vehicle, run chase
await pl.click('#sheetsPane >> text=Place'); await sleep(500);
await gm.evaluate(id=>{ const s=JSON.parse(JSON.stringify(window.__nctTest.state().sheets[id])); s.vehicles=[{name:'Sports Car',type:'Car',mph:210,sp:5,sdp:30,sdpMax:30,man:2}]; s.weapons=[{name:'Frag Grenade',type:'Grenade',damage:'7d6',shots:'1',range:'Throw',notes:'5m radius',left:1},{name:'SMG',type:'SMG',damage:'2d6+1',shots:'50',range:'150',skill:'Submachinegun',left:50}]; s.damage=0; window.__nctTest.req({type:'sheet.upsert',sheet:s}); },pid); await sleep(500);
await gm.click('.tapp[title^="CHASE"]'); await sleep(300); await gm.click('#overlay button:has-text("NEW CHASE")'); await sleep(900);
await gm.click('#overlay button:has-text("+ ADD")'); await sleep(900);
await gm.selectOption('#overlay .box select >> nth=3','chase'); await gm.click('#overlay button:has-text("+ ADD")'); await sleep(900);
await gm.click('#overlay button:has-text("START")'); await sleep(900);
await gm.screenshot({path:'test/nf-chase.png'}); await gm.keyboard.press('Escape'); await sleep(200);
await pl.click('.tapp[title^="CHASE"]'); await sleep(900);
check(await pl.$$eval('#overlay button:has-text("🎲 ROLL")',e=>e.length)>=1,'player can roll for their car');
await pl.click('#overlay button:has-text("🎲 ROLL") >> nth=0'); await sleep(900);
console.log('TOASTS', await pl.$$eval('#toast div',e=>e.map(x=>x.textContent))); console.log('CHASE', await pl.evaluate(()=>JSON.stringify(window.__nctTest.state().chase)));
const clog=await pl.evaluate(()=>window.__nctTest.state().chase.log); check(clog.length>0,'chase roll logged: '+clog[0]);
await pl.screenshot({path:'test/nf-chase-player.png'}); await pl.keyboard.press('Escape'); await sleep(200);
// grenade from the combat bar flow: open attack with the grenade chosen → blast tool → click map
const npcTok=await pl.evaluate(()=>{ const m=Object.values(window.__nctTest.state().maps)[0]; return Object.values(m.tokens).find(t=>!t.ownerId && !window.__nctTest.state().sheets[t.sheetId]); });
await pl.evaluate(()=>{}); 
// fog: DM hides everything → player can't see NPC tokens
await gm.click('#tools button[data-tool=fog]'); await sleep(200); check(!!(await gm.$('#fogbar')),'fog bar shows for the DM');
await gm.click('#fogbar button:has-text("Hide all")'); await sleep(600);
const seenHidden=await pl.evaluate(()=>{ const m=Object.values(window.__nctTest.state().maps)[0]; return m.fog && m.fog.on && m.fog.rects.length===0; }); check(seenHidden,'fog on, nothing revealed');
await pl.bringToFront(); await sleep(300); await pl.screenshot({path:'test/nf-fog-player.png'});
await gm.bringToFront(); await gm.screenshot({path:'test/nf-fog-gm.png'});
// reveal a box by dragging
const cvr=await gm.evaluate(()=>{ const r=document.querySelector('#canvas').getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; });
await gm.mouse.move(cvr.x+cvr.w/2-200,cvr.y+cvr.h/2-150); await gm.mouse.down(); await gm.mouse.move(cvr.x+cvr.w/2+200,cvr.y+cvr.h/2+150,{steps:5}); await gm.mouse.up(); await sleep(600);
check(await gm.evaluate(()=>Object.values(window.__nctTest.state().maps)[0].fog.rects.length===1),'dragging revealed an area');
// walls
await gm.click('#tools button[data-tool=wall]'); await sleep(200);
await gm.mouse.click(cvr.x+cvr.w/2-100,cvr.y+cvr.h/2-100); await gm.mouse.click(cvr.x+cvr.w/2-100,cvr.y+cvr.h/2+100); await gm.mouse.click(cvr.x+cvr.w/2-100,cvr.y+cvr.h/2+100); await sleep(600);
const wl=await gm.evaluate(()=>{ const m=Object.values(window.__nctTest.state().maps)[0]; return [m.walls.length,m.los]; }); check(wl[0]===1&&wl[1]===true,'wall drawn, sight lines on '+JSON.stringify(wl));
await gm.screenshot({path:'test/nf-walls.png'});
await gm.click('#tools button[data-tool=move]'); await sleep(200);
// grenade
await pl.bringToFront();
await pl.evaluate(()=>{});
const cv2=await pl.evaluate(()=>{ const r=document.querySelector('#canvas').getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; });
await pl.click('#tabs button[data-tab=sheets]'); await sleep(200);
// open attack with grenade: use the combat-bar attack function via sheet combat tab weapons? simulate via the attack window
await pl.evaluate(()=>{ window.__nctTest.req; });
const chats0=await pl.evaluate(()=>window.__nctTest.state().chat.length);
await pl.evaluate(pid=>{ /* no-op */ },pid);
// direct: area request through the same path the map click uses
const myTok=await pl.evaluate(id=>{ const m=Object.values(window.__nctTest.state().maps)[0]; return Object.values(m.tokens).find(t=>t.sheetId===id).id; },pid);
await pl.evaluate(([tk])=>{ const m=Object.values(window.__nctTest.state().maps)[0]; window.__nctTest.req({type:'attack.area',mapId:m.id,attackerToken:tk,weapon:0,x:m.tokens[tk].x+300,y:m.tokens[tk].y,radius:5}); },[myTok]); await sleep(700);
const lastC=await pl.evaluate(()=>{ const c=window.__nctTest.state().chat; return c[c.length-1].combat; }); check(lastC && /area/.test(lastC.title),'grenade resolved: '+(lastC&&lastC.plain.slice(0,2).join(' / ')));
console.log('errors:', errs); await b.close(); process.exit(errs.length?1:0); })();
