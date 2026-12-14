// 数字门 · 奶蛙军团 —— 电影感宣传片（竖屏 1080×1920，26 秒）
// 用真游戏逐帧录：每个镜头先摆好关卡和奶蛙数量，再一帧一帧推进 step/draw，镜头运动用画布的缩放/平移/倾斜做
// 用法：node cine.cjs [frames|stills t1,t2,...]   （先在 naiwa-gates 根目录起服务：python3 -m http.server 8799）
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const FPS=30,DUR=26;const mode=process.argv[2]||'frames';
const OUT=path.join(__dirname,mode==='frames'?'frames':'stills');fs.mkdirSync(OUT,{recursive:true});
const stills=mode==='stills'?process.argv[3].split(',').map(Number):null;

/* ---------- 镜头表：[开始, 结束, 名字, 慢动作, 镜头(起→止)] ---------- */
// 镜头：s 缩放、x/y 平移（画布像素）、r 倾斜（度）
const C=(s,x,y,r)=>({s,x,y,r:r||0});
const SHOTS=[
 [0.00, 2.60,'one',   t=>t<2.2?.55:1,  C(2.3,0,-330,0),  C(1.75,0,-250,0)],     // 一只奶蛙，慢慢推近
 [2.60, 3.25,'g1',    t=>1,            C(1.55,0,-160,-3), C(1.25,0,-90,-1)],    // 门：×3
 [3.25, 3.90,'g2',    t=>1,            C(1.25,40,40,3),   C(1.08,10,60,1)],     // 冰原：+80
 [3.90, 4.55,'g3',    t=>1,            C(1.2,-30,30,-2),  C(1.05,0,70,0)],     // 深海：×4
 [4.55, 5.30,'g4',    t=>t>.35?.4:1,   C(1.2,0,20,2),     C(1.02,0,80,0)],     // 熔岩：×4 进门慢动作
 [5.30, 6.15,'blade', t=>1,            C(1.35,0,-60,-4),  C(1.2,0,-30,-2)],     // 齿轮工厂：大锤
 [6.15, 7.00,'pit',   t=>t>.3&&t<.65?.45:1, C(1.25,0,-40,3), C(1.4,0,-80,1)],  // 熔岩坑：奶鸡带着飞
 [7.00, 7.85,'clash', t=>t>.25&&t<.6?.5:1,  C(1.5,0,-120,-3),C(1.25,0,-60,0)],  // 撞上敌人小队
 [7.85, 8.70,'mirror',t=>1,            C(1.08,0,60,5),    C(1.2,0,20,-5)],    // 镜之迷宫：左右颠倒
 [8.70,10.60,'gold',  t=>t<1.1?.3:1,   C(1.9,0,-260,0),   C(1.15,0,-60,0)],     // 慢动作：几十万奶蛙冲进 ×4
 [10.60,15.00,'boss', t=>t>3.3&&t<3.9?.4:1, C(1.05,0,40,0), C(1.3,0,-60,0)],    // 首领战
 [15.00,17.60,'stack',t=>1,            C(1.0,0,0,0),      C(1.12,0,-40,0)],     // 叠罗汉
 [17.60,19.10,'flash',t=>1,            C(1.12,0,40,0),    C(1.02,0,90,0)],      // 快切十个世界
 [19.10,26.00,'title',t=>.6,           C(1.25,0,-120,0),  C(1.4,0,-160,0)]];    // 片名
const CARDS=[[.45,2.5,'这是一款','big'],[2.62,4.5,'真正的数字门游戏','slam'],[5.5,8.5,'广告里的门 · 真的能进','low'],[8.95,10.55,'从 1 只 · 到 300 万只','big'],[11.0,13.6,'十个世界 · 十个首领','low'],[15.4,17.4,'叠罗汉 ×15','low']];
const FLASH=[[2.6,.22],[5.3,.18],[8.7,.25],[10.6,.3],[15.0,.25],[17.6,.15],[19.1,.5]];
const ease=k=>k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,lerp=(a,b,k)=>a+(b-a)*k,cl=x=>Math.max(0,Math.min(1,x));
const shotAt=t=>SHOTS.find(s=>t>=s[0]&&t<s[1])||SHOTS[SHOTS.length-1];
function camAt(t){const s=shotAt(t),k=ease(cl((t-s[0])/(s[1]-s[0])));const a=s[4],b=s[5];return{s:lerp(a.s,b.s,k),x:lerp(a.x,b.x,k),y:lerp(a.y,b.y,k),r:lerp(a.r,b.r,k)}}

(async()=>{const b=await chromium.launch();const p=await (await b.newContext({viewport:{width:2276,height:1280},deviceScaleFactor:1920/2276})).newPage();
 const er=[];p.on('pageerror',e=>er.push(e.message));
 await p.goto('http://localhost:8799/index.html');await p.waitForTimeout(3500);
 await p.evaluate(()=>{MT.hint=1;cancelAnimationFrame(RAF);PAUSED=true;window.__BOT=1;
  // 不要 UI，只留画面
  for(const e of [...document.body.children])if(e.id!=="stage")e.style.display="none";
  for(const e of [...document.getElementById("stage").children])if(e.id!=="cv")e.style.visibility="hidden";
  const st=document.createElement("style");st.textContent=`html,body{background:#000;overflow:hidden}#stage{overflow:hidden;background:#000}
  #cv{transform-origin:50% 62%;will-change:transform}
  #tl{position:fixed;inset:0;pointer-events:none;z-index:99;font-family:'NW Black','NW Brush','PingFang SC',sans-serif}
  #tl .vg{position:absolute;inset:0;background:radial-gradient(ellipse 75% 60% at 50% 55%,transparent 55%,rgba(0,0,0,.62) 100%)}
  #tl .gr{position:absolute;inset:-20px;opacity:.07;background-image:var(--grain);mix-blend-mode:overlay}
  #tl .card{position:absolute;left:0;right:0;top:27%;text-align:center;color:#fff;font-size:120px;text-shadow:0 0 40px rgba(255,210,90,.55),0 6px 0 rgba(0,0,0,.65)}
  #tl .dim{position:absolute;inset:0;background:#000}
  #tl .card.low{top:auto;bottom:150px;font-size:64px;letter-spacing:.3em!important;font-family:'NW Black',sans-serif}
  #tl .card.slam{top:36%;font-size:170px;background:linear-gradient(180deg,#fffbe0,#ffe05a 45%,#ff9a1a);-webkit-background-clip:text;color:transparent;-webkit-text-stroke:4px #3a1206;filter:drop-shadow(0 10px 0 #5a2a10) drop-shadow(0 0 40px rgba(255,190,60,.55));text-shadow:none}
  #tl .bar{position:absolute;left:0;right:0;height:120px;background:#000}
  #tl .fl{position:absolute;inset:0;background:#fff}
  #tl .bar{position:absolute;left:0;right:0;height:70px;background:#000}
  #tl .ttl{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 46%,rgba(20,10,40,.72),rgba(6,3,16,.93))}
  #tl .k1{font-family:'NW Black',sans-serif;font-size:230px;line-height:1;letter-spacing:.06em;background:linear-gradient(180deg,#fffbe0,#ffe05a 40%,#ffab1a 75%,#ff7a10);-webkit-background-clip:text;color:transparent;-webkit-text-stroke:4px #3a1206;filter:drop-shadow(0 10px 0 #5a2a10) drop-shadow(0 0 46px rgba(255,190,60,.6))}
  #tl .k2{margin-top:10px;font-family:'NW Brush',sans-serif;font-size:140px;color:#fff;-webkit-text-stroke:3px #1a0e2e;filter:drop-shadow(0 8px 0 #1a0e2e)}
  #tl .sub{margin-top:46px;font-size:54px;color:#ffe9f4;letter-spacing:.22em;text-shadow:0 4px 0 rgba(0,0,0,.6)}
  #tl .tag{margin-top:30px;font-size:42px;color:#1a0e2e;background:linear-gradient(180deg,#ffe27a,#ffb84d);padding:10px 36px;border-radius:999px;box-shadow:0 6px 0 #b9772a}`;document.head.appendChild(st);
  // 胶片颗粒
  const g=document.createElement("canvas");g.width=g.height=160;const gx=g.getContext("2d"),im=gx.createImageData(160,160);for(let i=0;i<im.data.length;i+=4){const v=Math.random()*255;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255}gx.putImageData(im,0,0);
  const d=document.createElement("div");d.id="tl";d.style.setProperty("--grain",`url(${g.toDataURL()})`);document.body.appendChild(d);
  // 记下所有音效（宣传片配音时原样重放）
  window.__T=0;window.__LOG=[];for(const k of Object.keys(SFX)){const f=SFX[k];if(typeof f!=="function")continue;SFX[k]=function(){__LOG.push([k,+__T.toFixed(3),[...arguments].map(a=>typeof a==="object"?null:a)]);try{return f.apply(this,arguments)}catch(e){}}}
  AU.on=false;   // 录画面时不真的出声
  popW=function(){};   // 不要飘字，画面干净
  const put=(o,dz)=>{o.z=L.d+dz;L.objs.push(o);L.objs.sort((a,b)=>a.z-b.z);return o};
  const clear=(z0,z1)=>{L.objs=L.objs.filter(o=>o.type==="finish"||o.type==="boss"||o.z<L.d+z0||o.z>L.d+z1)};
  const base=(lv,crowd,fam)=>{newRunState("camp");R.lv=lv;R.up.xb=0;R.up.pb=0;startLevel();L.wx=null;L.goldFrog=false;L.c={frog:crowd,cat:fam?Math.round(crowd*.12):0,chick:fam?Math.round(crowd*.1):0,horse:fam?Math.round(crowd*.08):0};L.disp=total(L.c);L.d=40;L.x=0;L.tx=0};
  const v=()=>L.spd||15;
  window.SHOT={
   one(){base(0,1);clear(0,200);window.__g0=put({type:"gates",L:{op:"x",v:3},R:{op:"-",v:5}},v()*2.4*.6+1)},
   g1(){base(2,3);clear(0,200);put({type:"gates",L:{op:"x",v:3},R:{op:"/",v:2}},v()*.42)},
   g2(){base(8,9,1);clear(0,200);put({type:"gates",L:{op:"+",v:80},R:{op:"-",v:30}},v()*.38)},
   g3(){base(16,600,1);clear(0,200);put({type:"gates",L:{op:"/",v:2},R:{op:"x",v:4}},v()*.40)},
   g4(){base(28,2400,1);clear(0,200);put({type:"gates",L:{op:"x",v:4},R:{op:"-",v:999}},v()*.36)},
   blade(){base(24,9000,1);clear(0,200);put({type:"hammer",x:-.5,per:1.6,ph:.2},v()*.45);put({type:"gates",L:{op:"x",v:2},R:{op:"-",v:300}},v()*.85)},
   pit(){base(30,40000,1);L.c.chick=12000;clear(0,200);put({type:"pit",len:5,lava:1},v()*.32)},
   clash(){base(26,60000,1);clear(0,200);put({type:"squad",n:30000,img:FOE_IMG[2]},v()*.25)},
   mirror(){base(33,120000,1);clear(0,200);put({type:"gates",L:{op:"x",v:2,mir:1},R:{op:"-",v:5000}},v()*.5)},
   gold(){base(36,800000,1);L.goldFrog=true;L.goldHP=2;clear(0,200);put({type:"gates",L:{op:"x",v:4},R:{op:"/",v:3}},v()*.33*0.3+v()*.08)},
   boss(){base(39,900000,1);clear(-5,400);const bo=L.objs.find(o=>o.type==="boss");L.d=bo.z-6-v()*.9;window.__boss=bo},
   stack(){base(37,2600000,1);clear(-5,999);toStack()},
   flash(){window.__fl=0;base(4,3000,1);clear(0,200)},
   title(){base(31,400000,1);clear(0,200)}};
  // 首领战：血量调到 3.3 秒左右打倒，中间会亮一次红区
  window.BOSSFIX=()=>{if(L.mode==="boss"&&L.bossFx&&!L.bossFx.fix){const B=L.bossFx;B.fix=1;const dps=power(L.c)*.9*R.up.boss/6;B.hp=B.o.max=Math.round(dps*2.9);B.o.atk=Math.round(power(L.c)*.02);B.next=.5}};
  window.FLASHW=t=>{const i=Math.min(9,Math.floor(t/.15));if(i!==window.__fl){window.__fl=i;newRunState("camp");R.lv=i*4+1;R.up.xb=0;startLevel();L.wx=null;L.c={frog:5000+i*40000,cat:600*i,chick:400*i,horse:300*i};L.disp=total(L.c);L.d=30+i*7;L.objs=L.objs.filter(o=>o.type==="gates"||o.type==="finish")}};
 });
 const times=stills||[...Array(FPS*DUR).keys()].map(i=>i/FPS);let cur=null,lt=0;const t0=Date.now();
 for(let fi=0;fi<times.length;fi++){const t=times[fi];const s=shotAt(t);
  if(cur!==s){cur=s;lt=0;await p.evaluate(n=>{SHOT[n]();for(let i=0;i<6;i++){botStep();step(1/30)}},s[2])}
  const lt2=t-s[0];const dt=Math.max(0,lt2-lt);lt=lt2;
  const c=camAt(t);
  await p.evaluate(([dt,ts,c,name,lt,T])=>{__T=T;
   if(name==="flash")FLASHW(lt);
   const n=Math.max(1,Math.round(dt*ts*60));for(let i=0;i<n;i++){botStep();step(dt*ts/n);if(name==="boss")BOSSFIX()}L.pops=[];if(name==="one"&&__g0&&!__g0.done){L.c={frog:1,cat:0,chick:0,horse:0};L.disp=1}draw();
   const sh=L&&L.shake?L.shake*.6:0;document.getElementById("cv").style.transform=`translate(${c.x+(Math.random()-.5)*sh}px,${c.y+(Math.random()-.5)*sh}px) rotate(${c.r}deg) scale(${c.s})`},[dt,s[3](lt2),c,s[2],lt2,t]);
  // 字幕、闪白、片名
  const card=CARDS.find(x=>t>=x[0]&&t<x[1]);const fl=FLASH.reduce((a,[x,d])=>t>=x&&t<x+d?Math.max(a,1-(t-x)/d):a,0);
  const tt=t>=19.1?t-19.1:-1;
  await p.evaluate(([card,fl,tt,t,dimCard])=>{let h='<div class="vg"></div><div class="gr" style="transform:translate('+(Math.random()*20|0)+'px,'+(Math.random()*20|0)+'px)"></div>';
   if(card){const k=card.k,sl=card.kind==='slam';const sc=sl?(k<.08?2.2-1.2*(k/.08):1+.04*(1-k)):(1.1-.1*k);h+=`<div class="dim" style="opacity:${dimCard}"></div><div class="card ${card.kind}" style="opacity:${sl?(k>.85?(1-k)/.15:1):(k<.18?k/.18:k>.8?(1-k)/.2:1)};transform:scale(${sc});letter-spacing:${sl?.08:.35+.2*k}em">${card.txt}</div>`}
   if(t<19.1)h+='<div class="bar" style="top:0"></div><div class="bar" style="bottom:0"></div>';
   if(tt>=0){const e=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);const a=e(tt/.45),b2=e((tt-.35)/.45),c2=e((tt-1.0)/.5),d2=e((tt-1.5)/.4);const out=t>25.2?1-(t-25.2)/.8:1;
    h+=`<div class="ttl" style="opacity:${Math.min(1,tt/.25)*out}"><div class="k1" style="transform:scale(${2.4-1.4*a})">数字门</div><div class="k2" style="opacity:${b2};transform:translateY(${(1-b2)*40}px)">奶蛙军团</div><div class="sub" style="opacity:${c2}">这一次 · 是真的数字门</div><div class="tag" style="opacity:${d2};transform:scale(${.8+.2*d2})">1.5 版本 · 现已上线</div></div>`}
   if(fl)h+=`<div class="fl" style="opacity:${fl}"></div>`;
   if(t>25.2)h+=`<div class="dim" style="opacity:${(t-25.2)/.8}"></div>`;
   document.getElementById("tl").innerHTML=h},[card?{txt:card[2],kind:card[3],k:(t-card[0])/(card[1]-card[0])}:null,fl,tt,t,card?({big:.45,slam:.15,low:0}[card[3]]):0]);
  await p.screenshot({path:path.join(OUT,(stills?'s_'+t:String(fi).padStart(4,'0'))+'.jpg'),type:'jpeg',quality:92});
  if(!stills&&fi%90===0)console.log('frame',fi,'/',times.length,((Date.now()-t0)/1000|0)+'s')}
 if(!stills)fs.writeFileSync(path.join(__dirname,'sfx_log.json'),JSON.stringify(await p.evaluate(()=>__LOG)));
 console.log('errors',er.slice(0,5));await b.close()})();
