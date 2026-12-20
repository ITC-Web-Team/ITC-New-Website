// Virtual-time recorder: deterministic 30fps frames of live WebGL/Spline pages.
const { chromium } = require('playwright');
const fs = require('fs');
const INIT = `(()=>{
  const realNow = performance.now.bind(performance); const realDate = Date.now;
  const nRaf = window.requestAnimationFrame.bind(window), nCaf = window.cancelAnimationFrame.bind(window);
  const nST = window.setTimeout.bind(window), nCT = window.clearTimeout.bind(window);
  const nSI = window.setInterval.bind(window), nCI = window.clearInterval.bind(window);
  const known=new WeakSet(); let manual=false, vtimers=false, vt=0, d0=0, id=1e9; const q=new Map(); const tq=new Map();
  performance.now = () => manual ? vt : realNow();
  Date.now = () => manual ? d0 + vt : realDate();
  window.requestAnimationFrame = cb => { if(!manual) return nRaf(cb); const i=++id; q.set(i,cb); return i; };
  window.cancelAnimationFrame = i => { if(i>=1e9) q.delete(i); else nCaf(i); };
  window.setTimeout = (cb, ms=0, ...a) => { if(!vtimers || typeof cb!=='function') return nST(cb, ms, ...a); const i=++id; tq.set(i,{at:vt+Math.max(0,ms||0),cb,a}); return i; };
  window.clearTimeout = i => { if(i>=1e9) tq.delete(i); else nCT(i); };
  window.setInterval = (cb, ms=0, ...a) => { if(!vtimers) return nSI(cb, ms, ...a); const i=++id; const iv=Math.max(1,ms||0); tq.set(i,{at:vt+iv,cb,a,iv}); return i; };
  window.clearInterval = i => { if(i>=1e9) tq.delete(i); else nCI(i); };
  window.__freeze = (timers) => { vt = realNow(); d0 = realDate() - vt; manual = true; vtimers = !!timers;
    try { document.getAnimations().forEach(a=>{a.pause(); known.add(a);}); } catch(e){} };
  if (window.__VT_MANUAL_AT_START) { vt = realNow(); d0 = realDate() - vt; manual = true; vtimers = true; }
  window.__pauseAnims = () => { try { document.getAnimations().forEach(a=>a.pause()); } catch(e){} };
  window.__step = (ms) => { const target = vt + ms;
    for (let guard=0; guard<10000; guard++) { let best=null, bi=0;
      for (const [i,t] of tq) if (t.at<=target && (!best || t.at<best.at)) { best=t; bi=i; }
      if (!best) break; vt = Math.max(vt, best.at);
      if (best.iv) best.at += best.iv; else tq.delete(bi);
      try { best.cb(...best.a); } catch(e){ console.error(e); } }
    vt = target; const cbs=[...q.values()]; q.clear(); cbs.forEach(cb=>{try{cb(vt)}catch(e){console.error(e)}});
    try { document.getAnimations().forEach(a=>{ if (!known.has(a)) { known.add(a); a.pause(); a.currentTime = ms; } else if (a.playState!=='finished') { a.pause(); a.currentTime = (a.currentTime||0) + ms; } }); } catch(e){}
    return new Promise(r=>nRaf(()=>nRaf(r))); };
})();`;
const DRACO = __dirname + '/node_modules/three/examples/jsm/libs/draco/';
const { execSync } = require('child_process');
function unpkgFile(url){ // https://unpkg.com/@scope/name@ver/path  -> served from the npm registry tarball
  const m = url.replace('https://unpkg.com/','').match(/^((?:@[^/]+\/)?[^@/]+)@([^/]+)\/(.*)$/); if(!m) return null;
  const [_, pkg, ver, rest] = m; const dir = __dirname+'/unpkg/'+pkg.replace('/','__')+'@'+ver;
  if (!fs.existsSync(dir)) { fs.mkdirSync(dir,{recursive:true}); execSync(`npm pack ${pkg}@${ver} --silent`, {cwd:dir}); execSync(`tar xzf *.tgz`, {cwd:dir, shell:'/bin/bash'}); }
  const f = dir+'/package/'+rest.split('?')[0]; return fs.existsSync(f) ? f : null; }
async function addDraco(ctx){
  await ctx.route('https://unpkg.com/**', r=>{ try { const f=unpkgFile(r.request().url()); if(!f) return r.fulfill({status:404,body:''});
    const ct=f.endsWith('.wasm')?'application/wasm':f.endsWith('.js')?'application/javascript':'application/octet-stream';
    r.fulfill({status:200, body:fs.readFileSync(f), headers:{'content-type':ct,'access-control-allow-origin':'*'}}); } catch(e){ console.log('unpkg fail', e.message); r.fulfill({status:500,body:''}); } });
  await ctx.route('https://www.gstatic.com/draco/**', r=>{ const f=r.request().url().split('/').pop();
    const ct=f.endsWith('.wasm')?'application/wasm':'application/javascript';
    r.fulfill({status:200, body:fs.readFileSync(DRACO+f), headers:{'content-type':ct,'access-control-allow-origin':'*'}}); });
}
async function launch() {
  return chromium.launch({ args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
}
// opts: url, out, frames, w,h, scale, settle(ms), prep(page) async, perFrame(page,i) async, quality
async function record(browser, o) {
  const ctx = await browser.newContext({ viewport:{width:o.w||1920,height:o.h||1080}, deviceScaleFactor:o.scale||1 });
  if (o.block) await ctx.route(o.block, r=>r.abort());
  await addDraco(ctx);
  if (o.manualAtStart) await ctx.addInitScript('window.__VT_MANUAL_AT_START=true');
  await ctx.addInitScript(INIT);
  if (o.onlyCanvas) await ctx.addInitScript(`document.addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='body *{visibility:hidden !important} canvas{visibility:visible !important}';document.head.appendChild(st);});`);
  if (o.portrait) await ctx.addInitScript(`document.addEventListener('DOMContentLoaded',()=>{const st=document.createElement('style');st.textContent='.z-\\[9999\\]{display:none!important}';document.head.appendChild(st);});`);
  const p = await ctx.newPage();
  await p.goto(o.url, {waitUntil:'domcontentloaded', timeout:120000});
  if (o.skipIntro !== false) { await p.waitForTimeout(1500); await p.keyboard.press('Escape'); await p.mouse.click(3,3); }
  await p.waitForTimeout(o.settle ?? 12000);
  if (o.prep) await o.prep(p);
  if (!o.manualAtStart) await p.evaluate(t=>window.__freeze(t), !!o.vtimers);
  fs.mkdirSync(o.out, {recursive:true});
  const cdp = await ctx.newCDPSession(p);
  for (let i=0;i<o.frames;i++) {
    if (o.perFrame) await o.perFrame(p,i);
    if (i===0 && o.manualAtStart) await p.evaluate(()=>window.__pauseAnims());
    await p.evaluate(ms=>window.__step(ms), 1000/30);
    const { data } = await cdp.send('Page.captureScreenshot', { format:'jpeg', quality:o.quality||92 });
    fs.writeFileSync(`${o.out}/${String(i).padStart(4,'0')}.jpg`, Buffer.from(data,'base64'));
  }
  await ctx.close();
}
module.exports = { launch, record, INIT, addDraco };
