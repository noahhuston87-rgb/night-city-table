const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}); const c=await b.newContext({viewport:{width:1440,height:900}});
await c.route('**/*',r=>r.request().url().startsWith('http://localhost')?r.continue():r.abort());
await c.addInitScript(fs.readFileSync('test/fakepeer.js','utf8'));
const p=await c.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8123/'); await p.fill('#myName','DM'); await p.click('#createBtn'); await p.waitForSelector('#table:not(.hidden)');
await p.click('#tabs button[data-tab=sheets]'); await p.click('text=+ New character'); await p.waitForTimeout(600);
await p.click('.sheettabs button:has-text("Cyberware")'); await p.waitForTimeout(300);
// humanity slider
const hum=()=>p.$eval('.hum-now',e=>e.textContent);
console.log('humanity start', await hum());
await p.$eval('.hum-range',e=>{e.value=30;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}); await p.waitForTimeout(300);
console.log('after slide', await hum(), 'auto btn', await p.$$eval('button:text-is("AUTO")',e=>e.length));
await p.click('button:text-is("AUTO")'); await p.waitForTimeout(300); console.log('after auto', await hum());
// add + install with HL 4
await p.fill('.pan input.pan-search >> nth=0','Biomonitor').catch(()=>{}); await p.waitForTimeout(200);
await p.click('.dbrow:has-text("Biomonitor") .addbtn'); await p.waitForTimeout(300);
await p.click('button:text-is("INSTALL")'); await p.waitForTimeout(300);
console.log('sheet still open under dialog:', await p.$$eval('.sheettabs',e=>e.length));
await p.click('.subov button:text-is("4")'); console.log('after text', await p.textContent('.subov'));
await p.click('.subov button:has-text("INSTALL (")'); await p.waitForTimeout(400);
await p.screenshot({path:"/tmp/sb-after.png"}); console.log("overlays", await p.$$eval(".overlay",e=>e.map(x=>x.className)), "tab", await p.$eval(".sheettabs button.on",e=>e.textContent).catch(()=>"none")); console.log("humanity after install", await hum());
// custom cyber with effect
await p.click('button:text-is("+ CUSTOM")'); await p.waitForTimeout(300);
await p.fill('.cyform .cfld:has-text("NAME") input','Test Arm'); await p.fill('.cyform .cfld:has-text("COST") input','500'); await p.selectOption('.cyform .cfld:has-text("CATEGORY") select',{index:2}); await p.fill('.cyform .cfld:has-text("HL") input','2');
await p.click('.cyform button:text-is("+ ADD EFFECT")'); await p.selectOption('.cyform select >> nth=3','boost'); await p.selectOption('.cyform select >> nth=4','REF'); await p.fill('.cyform input[type=number] >> nth=1','2');
await p.click('.cyform button:text-is("CREATE ITEM")'); await p.waitForTimeout(300);
console.log('on person has custom:', await p.$$eval('.invrow:has-text("Test Arm")',e=>e.length));
// gear: weapon, L, mod
await p.click('.sheettabs button:has-text("Gear")'); await p.waitForTimeout(300);
await p.click('.dbrow:has-text("BudgetArms C-13") .addbtn'); await p.waitForTimeout(300);
await p.click('.invrow:has-text("BudgetArms") button:text-is("L")'); await p.waitForTimeout(300);
console.log('hand:', await p.$$eval('.handtag',e=>e.map(x=>x.textContent)));
await p.click('.invrow:has-text("BudgetArms") button:has-text("MOD 0/4")'); await p.waitForTimeout(300);
await p.click('.subov .dbrow:has-text("Laser Sight") button'); await p.waitForTimeout(300);
await p.click('.subov .dbrow:has-text("Extended Magazine") button'); await p.waitForTimeout(300);
await p.click('.subov button:text-is("CLOSE")'); await p.waitForTimeout(300);
console.log('mods:', await p.$$eval('.modtag',e=>e.map(x=>x.textContent)), await p.textContent('.invrow:has-text("BudgetArms") button.modbtn'));
await p.click('.invrow:has-text("BudgetArms") button.plus'); await p.waitForTimeout(300);
console.log('weapon rows', await p.$$eval('.invrow:has-text("BudgetArms")',e=>e.length));
console.log('drop share buttons', await p.$$eval('.dropshare button',e=>e.length));
await p.screenshot({path:'/tmp/sb-gear.png'});
await p.click('.sheettabs button:has-text("Combat")'); await p.waitForTimeout(300);
console.log('combat weapon text', (await p.textContent('.sheet')).match(/BudgetArms[^\n]{0,80}/)?.[0]);
console.log('errors', errs); await b.close(); })();
