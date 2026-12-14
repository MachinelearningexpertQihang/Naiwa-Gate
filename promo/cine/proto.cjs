const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:720,height:1280},deviceScaleFactor:1.5})).newPage();const er=[];p.on('pageerror',e=>er.push(e.message));
await p.goto('http://localhost:8791/index.html');await p.waitForTimeout(3000);
await p.evaluate(()=>{MT.hint=1;cancelAnimationFrame(RAF);PAUSED=true;window.__BOT=1;document.querySelectorAll('#ov,#hud,#quip,.banner,#evBtns').forEach(e=>e.style.display='none');
 window.SETUP=(mode,lv,crowd)=>{newRunState(mode);R.lv=lv;R.up.xb=1;startLevel();if(crowd){L.c.frog=crowd;L.disp=crowd}L.wx=null};
 window.ADV=(sec,dt=1/30)=>{for(let t=0;t<sec;t+=dt){botStep();step(dt)}draw()}});
const shots=[[0,5,800,2],[29,"camp",30000,4],[33,"camp",5000,3],[37,"camp",200000,6]];
let i=0;for(const [lv,m,c,adv] of [[0,"camp",1,2],[29,"camp",30000,4],[33,"camp",5000,3],[37,"camp",200000,6]]){await p.evaluate(([lv,m,c,adv])=>{SETUP(m,lv,c);ADV(adv)},[lv,m,c,adv]);await p.screenshot({path:`/home/claude/naiwa-gates/promo/cine/p${i++}.jpg`,quality:85,type:'jpeg'})}
console.log(er);await b.close()})();
