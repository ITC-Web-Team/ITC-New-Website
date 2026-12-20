const { launch, record } = require('./vt.cjs');
const B='https://tech-iitb.org';
const wheelDown = async p => { await p.mouse.move(960,540); await p.mouse.wheel(0,400); await p.waitForTimeout(3500); };
const J = {
  hero:      { url:B+'/', frames:180, settle:15000 },
  about:     { url:B+'/', frames:120, settle:14000, prep:wheelDown, onlyCanvas:true },
  events_v:  { url:B+'/events', frames:150, settle:14000, w:1080, h:1920, portrait:true, onlyCanvas:true },
  ach_v:     { url:B+'/achievements', frames:120, settle:14000, w:1080, h:1920, portrait:true, onlyCanvas:true },
  hof_v:     { url:B+'/halloffame', frames:150, settle:16000, w:1080, h:1920, portrait:true, onlyCanvas:true },
  team_v:    { url:B+'/team', frames:120, settle:16000, w:1080, h:1920, portrait:true, onlyCanvas:true },
  tech_v:    { url:B+'/techteams', frames:120, settle:16000, w:1080, h:1920, portrait:true, onlyCanvas:true },
  hero_v:    { url:B+'/', frames:150, settle:15000, w:1080, h:1920, portrait:true, onlyCanvas:true },
  gojo:      { url:B+'/team', frames:110, settle:14000, vtimers:true, scale:2,
               prep: async p=>{ await p.evaluate(()=>window.scrollTo(0, window.innerHeight)); await p.waitForTimeout(3000); },
               perFrame: async (p,i)=>{ if(i===0){ const a=await p.getByText('Pratyaksh Bhardwaj').first().boundingBox(); const c=await p.getByText('Akshat',{exact:true}).first().boundingBox(); p.__a=a; p.__c=c; console.log('boxes',JSON.stringify(a),JSON.stringify(c)); }
                 if(i===12 && p.__a) await p.mouse.move(p.__a.x+p.__a.width/2, p.__a.y-110, {steps:1});
                 if(i===62 && p.__c) await p.mouse.move(p.__c.x+20, p.__c.y-110, {steps:1}); } },
};
for (let k=0;k<12;k++) J['club'+k] = { url:B+'/clubs', frames:54, settle:3000, prep: async p=>{ for(let j=0;j<k;j++){ await p.keyboard.press('ArrowRight'); await p.waitForTimeout(250);} await p.waitForTimeout(14000); await p.mouse.move(960,300); } };
(async()=>{ const names=process.argv.slice(2); const b=await launch();
  for (const n of names) { const t=Date.now(); try { await record(b,{ ...J[n], out:'frames/'+n }); console.log(n,'ok',Math.round((Date.now()-t)/1000)+'s'); } catch(e){ console.log(n,'FAIL',String(e).slice(0,200)); } }
  await b.close(); })();
