const { chromium } = require('playwright'); const fs=require('fs'); const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{ const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']}); const ctx=await b.newContext({viewport:{width:1440,height:900}});
await ctx.route('**/*',r=>r.request().url().startsWith('http://localhost')?r.continue():r.abort());
await ctx.addInitScript(fs.readFileSync('test/fakepeer.js','utf8'));
const errs=[]; const check=(c,m)=>{ console.log((c?'ok   ':'FAIL ')+m); if(!c) errs.push('FAIL '+m); };
const gm=await ctx.newPage(); gm.on('pageerror',e=>errs.push('GM '+e.message));
await gm.goto('http://localhost:8123/'); await gm.fill('#myName','DM'); await gm.click('#createBtn'); await gm.waitForSelector('#table:not(.hidden)'); await sleep(200);
await gm.click('#tabs button[data-tab=maps]'); await gm.click('text=+ Blank grid'); await sleep(300);
await gm.click('#tabs button[data-tab=sheets]'); await gm.click('text=+ New NPC'); await sleep(500); await gm.keyboard.press('Escape'); await sleep(200);
const S=()=>gm.evaluate(()=>{ const s=window.__nctTest.state(); const m=Object.values(s.maps)[0]; return {toks:Object.values(m.tokens).map(t=>({id:t.id,x:t.x,y:t.y,n:t.name,h:!!t.hidden})),g:m.grid.size}; });
// drag a sheet onto the map
const cv=await gm.evaluate(()=>{ const r=document.querySelector('#canvas').getBoundingClientRect(); return {x:r.x,y:r.y,w:r.width,h:r.height}; });
await gm.dragAndDrop('#sheetsPane .item[draggable="true"]','#canvas',{targetPosition:{x:200,y:200}}); await sleep(500);
let st=await S(); check(st.toks.length===1,'drag from Sheets placed a token');
// place 2 more plain tokens
await gm.click('#tabs button[data-tab=maps]'); for(const n of ['A','B']){ await gm.fill('input[placeholder^="Name, e.g."]',n); await gm.click('#pane-maps button:has-text("Place")'); await sleep(250); }
st=await S(); check(st.toks.length===3,'three tokens');
// click a token → action bar
const tokScreen=async id=>gm.evaluate(([id])=>{ const s=window.__nctTest.state(); const m=Object.values(s.maps)[0]; const t=m.tokens[id]; return {x:t.x,y:t.y,p:t.size*m.grid.size}; },[id]);
const toScr=async(wx,wy)=>gm.evaluate(([wx,wy])=>{ return window.__nctW2S?window.__nctW2S(wx,wy):null; },[wx,wy]);
// use keyboard: pick a token by clicking at its screen spot — find by scanning
async function clickTok(name){ const t=(await S()).toks.find(x=>x.n===name); for(let dx=-300;dx<=300;dx+=12) for(let dy=-250;dy<=250;dy+=12){ await gm.mouse.click(cv.x+cv.w/2+dx,cv.y+cv.h/2+dy); const sel=await gm.$('#tokenhud:not(.hidden) .tn'); if(sel && (await sel.textContent())===name) return true; } return false; }
check(await clickTok('A'),'clicked token A');
check(await gm.$$eval('.hudacts .hudact',e=>e.length)>=4,'token action bar shows ('+await gm.$$eval('.hudacts .hudact',e=>e.map(x=>x.innerText.replace(/\n/,' ')).join(', '))+')');
await gm.screenshot({path:'test/sm-hud.png'});
const a0=(await S()).toks.find(x=>x.n==='A'); await gm.keyboard.press('ArrowRight'); await sleep(400); const a1=(await S()).toks.find(x=>x.n==='A');
check(a1.x-a0.x===st.g,'arrow key moved one square ('+(a1.x-a0.x)+')');
await gm.keyboard.press('h'); await sleep(400); check((await S()).toks.find(x=>x.n==='A').h,'H hides the token');
// box select all and drag group
await gm.keyboard.press('Escape'); await gm.keyboard.down('Shift'); await gm.mouse.move(cv.x+30,cv.y+130); await gm.mouse.down(); await gm.mouse.move(cv.x+cv.w-30,cv.y+cv.h-30,{steps:6}); await gm.mouse.up(); await gm.keyboard.up('Shift'); await sleep(300);
const before=(await S()).toks; await gm.keyboard.press('ArrowDown'); await sleep(500); const after=(await S()).toks;
check(after.every(t=>t.y-before.find(q=>q.id===t.id).y===st.g),'box-selected tokens all moved down together');
await gm.keyboard.press('?'); await sleep(300); check(!!(await gm.$('.shortcuts')),'? shows the shortcut list'); await gm.screenshot({path:'test/sm-keys.png'}); await gm.keyboard.press('Escape');
console.log('errors:', errs); await b.close(); process.exit(errs.length?1:0); })();
