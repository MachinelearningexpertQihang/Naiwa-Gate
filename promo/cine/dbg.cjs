const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:720,height:1280}})).newPage();
await p.goto('http://localhost:8791/index.html');await p.waitForTimeout(3000);
console.log(await p.evaluate(()=>{MT.hint=1;cancelAnimationFrame(RAF);PAUSED=true;newRunState("camp");R.lv=0;startLevel();L.c={frog:1,cat:0,chick:0,horse:0};L.disp=1;const a=JSON.stringify(L.c);for(let i=0;i<30;i++){botStep();step(1/30)}return a+' -> '+JSON.stringify(L.c)+' objs '+L.objs.filter(o=>o.z-L.d<30&&!o.done).map(o=>o.type+(o.ev||'')).join(',')}));
await b.close()})();
