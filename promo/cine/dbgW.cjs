const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:2276,height:1280}})).newPage();
await p.goto('http://localhost:8799/index.html');await p.waitForTimeout(3000);
console.log(await p.evaluate(()=>{const c=document.getElementById('cv'),s=document.getElementById('stage');return JSON.stringify({cw:c.width,ch:c.height,cr:c.getBoundingClientRect(),sr:s.getBoundingClientRect(),st:s.style.cssText,cs:c.style.cssText,W})}));
await b.close()})();
