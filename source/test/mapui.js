const { chromium } = require('playwright'); const fs=require('fs'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']}); const ctx=await b.newContext({viewport:{width:1440,height:900}});
await ctx.route('**/*',r=>r.request().url().startsWith('http://localhost')?r.continue():r.abort());
await ctx.addInitScript(fs.readFileSync('test/fakepeer.js','utf8'));
const errs=[]; const check=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) errs.push('FAIL '+m); };
const gm=await ctx.newPage(); gm.on('pageerror',e=>errs.push('GM '+e.message));
await gm.goto('http://localhost:8123/'); await gm.fill('#myName','DM'); await gm.click('#createBtn'); await gm.waitForSelector('#table:not(.hidden)'); await sleep(300);
const S=()=>gm.evaluate(()=>window.__nctTest.state());
await gm.click('text=+ Make a blank grid'); await sleep(400);
await gm.click('#tabs button[data-tab=maps]'); await gm.click('#mapsPane button:has-text("+ Blank grid")'); await sleep(400);
check(await gm.$$eval('#mapstrip .mapcard',e=>e.length)===2,'map strip shows both maps');
const cv=await gm.evaluate(()=>{ const r=document.querySelector('#canvas').getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; });
// preview the second map
await gm.click('#mapstrip .mapcard:not(.live)'); await sleep(300);
const st1=await S(); check(await gm.$$eval('#mapstrip .mapcard.viewing:not(.live)',e=>e.length)===1,'DM previews the second map'); check(Object.keys(st1.maps)[0]===st1.activeMapId,'players still on the first map');
// map settings: hex + scale
await gm.click('#mapsPane button:has-text("HEX")'); await sleep(300); await gm.fill('.mapset .cfld:has-text("One square") input','3'); await gm.press('.mapset .cfld:has-text("One square") input','Tab'); await sleep(400);
const m2=Object.values((await S()).maps).find(m=>m.id!==st1.activeMapId); check(m2.grid.type==='hex'&&m2.scale===3,'hex grid and 3 m squares saved');
await gm.screenshot({path:'test/mu-hex.png'});
// draw with the pen on the DM layer
await gm.click('.layerbtn[data-layer=gm]'); await gm.click('#tools button[data-tool=pen]'); await sleep(200);
check(!!(await gm.$('#drawbar')),'draw bar shows');
await gm.mouse.move(cv.x+300,cv.y+300); await gm.mouse.down(); for(let i=0;i<10;i++) await gm.mouse.move(cv.x+300+i*20,cv.y+300+Math.sin(i)*30); await gm.mouse.up(); await sleep(400);
let d=Object.values((await S()).maps).find(m=>m.id===m2.id).drawings||[]; check(d.length===1&&d[0].layer==='gm'&&d[0].pts.length>8,'pen drawing saved on the DM layer');
// rectangle on tokens layer, then erase it
await gm.click('.layerbtn[data-layer=tokens]'); await gm.click('#tools button[data-tool=rect]'); await gm.mouse.move(cv.x+500,cv.y+200); await gm.mouse.down(); await gm.mouse.move(cv.x+650,cv.y+320,{steps:4}); await gm.mouse.up(); await sleep(300);
await gm.click('#tools button[data-tool=erase]'); await gm.mouse.click(cv.x+500,cv.y+260); await sleep(300);
d=Object.values((await S()).maps).find(m=>m.id===m2.id).drawings||[]; check(d.length===1,'erase removed the rectangle');
// pin
await gm.click('#tools button[data-tool=pin]'); await gm.mouse.click(cv.x+400,cv.y+500); await sleep(200); await gm.fill('.subov input >> nth=0','Back door'); await gm.click('.subov button:has-text("Save")'); await sleep(300);
check((Object.values((await S()).maps).find(m=>m.id===m2.id).pins||[]).length===1,'pin placed');
await gm.click('#tools button[data-tool=move]'); await gm.mouse.click(cv.x+400,cv.y+485); await sleep(300); check(!!(await gm.$('#pinpop')),'clicking a pin shows it');
// waypoint ruler
await gm.click('#tools button[data-tool=ruler]'); await gm.mouse.click(cv.x+200,cv.y+600); await gm.mouse.click(cv.x+400,cv.y+600); await gm.mouse.move(cv.x+400,cv.y+750); await sleep(200);
await gm.screenshot({path:'test/mu-ruler.png'});
// bring everyone to map 2
await gm.click('#mapstrip .mapcard.viewing button:has-text("Bring everyone")'); await sleep(300); check((await S()).activeMapId===m2.id,'Bring everyone moved the main map');
// align to grid on a map with a picture
await gm.evaluate(id=>{ const c=document.createElement('canvas'); c.width=900;c.height=600; const x=c.getContext('2d'); x.fillStyle='#223';x.fillRect(0,0,900,600); x.strokeStyle='#cb8';for(let i=17;i<900;i+=50){x.beginPath();x.moveTo(i,0);x.lineTo(i,600);x.stroke();} for(let j=11;j<600;j+=50){x.beginPath();x.moveTo(0,j);x.lineTo(900,j);x.stroke();} window.__nctTest.req({type:'map.update',id,patch:{img:c.toDataURL('image/jpeg',0.8),w:900,h:600}}); },m2.id); await sleep(500);
await gm.click('#mapsPane button:has-text("ALIGN MAP IMAGE")'); await sleep(300); check(!!(await gm.$('#alignbar')),'align bar opens');
await gm.click('#centerBtn'); await sleep(300);
const sc=await gm.evaluate(()=>{ const r=document.querySelector('#canvas').getBoundingClientRect(); return {r:{x:r.x,y:r.y}}; });
// map world→screen: use toWorld inverse by probing
const W2S=await gm.evaluate(()=>{ const r=document.querySelector('#canvas').getBoundingClientRect(); return {x:r.x,y:r.y}; });
await gm.screenshot({path:'test/mu-align1.png'});
console.log('errors:', errs); await b.close(); process.exit(errs.length?1:0); })();
