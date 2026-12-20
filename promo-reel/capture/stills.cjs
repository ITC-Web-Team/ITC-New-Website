const { launch, addDraco } = require('./vt.cjs');
const layout={}; const fs=require('fs'); const B='https://tech-iitb.org'; const OUT='stills/'; fs.mkdirSync(OUT,{recursive:true});
async function page(b, path, scale=2){ const ctx=await b.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:scale}); await addDraco(ctx);
  await ctx.route('https://prod.spline.design/**', ()=>{}); // stall 3D: cutouts only
  const p=await ctx.newPage(); await p.goto(B+path,{waitUntil:'domcontentloaded',timeout:120000}); await p.waitForTimeout(2000); await p.keyboard.press('Escape'); await p.waitForTimeout(12000); return {ctx,p}; }
const secBy = (p, title) => p.locator('section').filter({ has: p.getByRole('heading', { name: title, exact:true }) }).first();
async function shot(loc, name){ try {
    await loc.evaluate(el=>el.scrollIntoView({block:'center'}), null, {timeout:30000}); await loc.page().waitForTimeout(1800);
    const bb = await loc.evaluate(el=>{ const r=el.getBoundingClientRect(); return {x:r.left+window.scrollX, y:r.top+window.scrollY, width:r.width, height:r.height}; }, null, {timeout:30000});
    const cdp = await loc.page().context().newCDPSession(loc.page());
    const { data } = await cdp.send('Page.captureScreenshot', { format:'png', clip:{...bb, scale:1}, captureBeyondViewport:false });
    fs.writeFileSync(OUT+name+'.png', Buffer.from(data,'base64')); await cdp.detach(); layout[name]=bb; console.log('ok',name, JSON.stringify(bb)); } catch(e){ console.log('FAIL',name,String(e).slice(0,140)); } }
(async()=>{ const b=await launch();
  // HOME
  let {ctx,p}=await page(b,'/');
  await p.mouse.move(960,540); await p.mouse.wheel(0,400); await p.waitForTimeout(3500);
  
  await p.mouse.wheel(0,400); await p.waitForTimeout(1500); await p.evaluate(()=>{document.body.style.overflow='';document.documentElement.style.overflow='';});
  for (const [t,n] of [['Our family','family'],['Recent achievements','achievements'],['Latest Inter IIT Tech Meet','interiit'],['Work reports','workreports']]) await shot(secBy(p,t), 'home_'+n);
  // individual cards
  const fam = secBy(p,'Our family'); const tiles = fam.locator('a.card'); const nT = await tiles.count(); console.log('tiles',nT);
  for (let i=0;i<nT;i++) await shot(tiles.nth(i), 'tile_'+String(i).padStart(2,'0'));
  const ach = secBy(p,'Recent achievements').locator('.card'); const nA=await ach.count();
  for (let i=0;i<nA;i++) await shot(ach.nth(i), 'ach_'+i);
  const ex = secBy(p,'Find your place at ITC').locator('a.card'); for (let i=0;i<await ex.count();i++) await shot(ex.nth(i),'explore_'+i);
  const wr = secBy(p,'Work reports').locator('a.card'); for (let i=0;i<await wr.count();i++) await shot(wr.nth(i),'report_'+i);
  await shot(secBy(p,'Latest Inter IIT Tech Meet').locator('.card').first(),'interiit_card');
  await ctx.close();
  // EVENTS
  ({ctx,p}=await page(b,'/events'));
  await p.evaluate(()=>window.scrollTo(0,1000)); await p.waitForTimeout(3000);
  await p.screenshot({path:OUT+'events_view.png'});
  const cards = p.locator('.card'); console.log('event cards', await cards.count());
  for (let i=0;i<Math.min(await cards.count(),4);i++) await shot(cards.nth(i),'events_card_'+i);
  await ctx.close();
  // PORTALS
  ({ctx,p}=await page(b,'/portals'));
  const pc = p.locator('a.card, .card'); console.log('portal cards', await pc.count());
  for (let i=0;i<Math.min(await pc.count(),6);i++) await shot(pc.nth(i),'portal_'+i);
  await ctx.close();
  // TECH TEAMS cards
  ({ctx,p}=await page(b,'/techteams'));
  const tc = p.locator('.card'); console.log('tech cards', await tc.count());
  for (let i=0;i<Math.min(await tc.count(),6);i++) await shot(tc.nth(i),'techteam_'+i);
  await ctx.close();
  fs.writeFileSync(OUT+'layout.json', JSON.stringify(layout,null,1));
  await b.close(); })();
