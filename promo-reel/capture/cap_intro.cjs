const { launch, record } = require('./vt.cjs');
(async()=>{ const b=await launch();
await record(b,{ url:'https://tech-iitb.org/', out:'frames/intro', frames:+process.argv[2]||240, manualAtStart:true, skipIntro:false, settle:4000,
  quality:93 });
await b.close(); })();
