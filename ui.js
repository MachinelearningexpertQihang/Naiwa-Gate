/* ===================== 数字门 · 界面和流程 ===================== */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const MT=Object.assign({best:0,runs:0,bestLv:0,hint:0,stars:{},cup:{},cups:[],quip:{}},(()=>{try{return JSON.parse(localStorage.getItem("ng-meta")||"{}")}catch(e){return{}}})());
const saveMeta=()=>{try{localStorage.setItem("ng-meta",JSON.stringify(MT))}catch(e){}};

/* ---------- 声音：在奶蛙牌那套采样上加几个这里用的 ---------- */
Object.assign(SFX,{
 gateGood:op=>{if(op==="x"){sx("gem",.7,1.1);tone(660,.12,"triangle",.07,1320)}else{sx("coin",.55,1.2);tone(880,.08,"triangle",.05,1100)}},
 gateBad:()=>{sx("thud",.6,.9);tone(220,.18,"sawtooth",.05,110)},
 blade:()=>{sx("glass",.5,1.6);noise(AU.ctx?AU.ctx.currentTime:0,.25,.2,"highpass",3000)},
 fall:()=>{sx("whoosh",.5,.7);tone(500,.4,"sine",.06,120)},
 flap:()=>{for(let i=0;i<4;i++)snap(i*.07,.25,1800)},
 clash:()=>{sx("punchH",.6,1);sx("thud",.5,1.1,.05)},
 hit:()=>{snap(0,.25,2600+Math.random()*1200)},
 win2:()=>{sx("levelup",.4,1.2)},
 bossIn:()=>{sx("thud",.8,.6);tone(80,.6,"sine",.3,40)},
 bossDown:()=>{SFX.boom();sx("levelup",.6,1)},
 stackUp:lv=>{tone(392*Math.pow(1.1225,lv*2),.16,"triangle",.08,null);sx("tick",.5,1+lv*.1)},
 lose:()=>{sx("thud",.7,.7);tone(196,.5,"sawtooth",.06,98)},
 hammer:()=>{sx("thud",.9,.6);tone(70,.4,"sine",.4,30)},
 mud:()=>{sx("whoosh",.4,.5);tone(140,.3,"sine",.15,70)},
 coinWin:()=>{sx("coin",.7,1);sx("coin",.6,1.3,.08);tone(988,.12,"triangle",.07,1976)},
 catch_:()=>{sx("coin",.4,1.5);tone(1200,.06,"triangle",.05,1600)},
 gold:()=>{sx("levelup",.6,1.3);sx("gem",.6,1.2,.1)},
 warn:()=>{tone(880,.12,"square",.05);tone(660,.14,"square",.05,null,.15)},
 cheer:()=>{sx("laugh",.6,1.2);sx("levelup",.4,1.4)}});
/* 每种门自己的声音 */
SFX.gate=(g,orig,gold)=>{const d=orig.op==="?"?.16:0;
 if(orig.op==="?"){tone(523,.09,"triangle",.08);tone(784,.14,"triangle",.08,null,.08)}
 if(gold)sx("gem",.35,1.6,d);
 if(g.op==="+"&&g.fam==="cat"){tone(700,.18,"triangle",.09,1150,d);tone(1150,.28,"triangle",.08,720,d+.17);sx("coin",.3,1.2,d)}
 else if(g.op==="+"&&g.fam==="chick"){for(let i=0;i<4;i++)tone(2100+i*120,.05,"square",.035,2900,d+i*.07);sx("coin",.3,1.4,d)}
 else if(g.op==="+"&&g.fam==="horse"){for(let i=0;i<4;i++)snap(d+i*.09,.35,i%2?900:700);tone(620,.4,"sawtooth",.03,940,d+.1)}
 else if(g.op==="+"){const n=Math.min(6,1+Math.floor(g.v/8));for(let i=0;i<n;i++)sx("coin",.42,1.05+i*.09,d+i*.05);tone(880,.08,"triangle",.05,1100,d)}
 else if(g.op==="x"){const big=g.v+R.up.xb>=3;const ns=big?[523,659,784,1047,1319]:[523,659,784,1047];ns.forEach((f,i)=>tone(f,.16,"triangle",.07,null,d+i*.06));sx("gem",.7,big?1.25:1.05,d);if(big)sx("levelup",.5,1.3,d+.15)}
 else if(g.op==="-"){sx("thud",.65,.95,d);tone(330,.22,"square",.045,160,d)}
 else if(g.op==="/"){sx("glass",.55,.9,d);[440,370,311,262].forEach((f,i)=>tone(f,.18,"square",.04,null,d+i*.08));tone(110,.5,"sawtooth",.05,55,d)}};
/* 队伍壮大 / 缩小：变化越大，声音越多越响 */
SFX.thunder=()=>{const c=AU.ctx;if(!c)return;noise(c.currentTime,.9,.55,"lowpass",900,.7,90);tone(60,1,"sine",.5,30);sx("glass",.4,.6)};
SFX.surge=()=>{const c=AU.ctx;if(!c)return;noise(c.currentTime,1.6,.25,"lowpass",600,.8,2400);sx("whoosh",.5,.6)};
SFX.merge=()=>{[392,523,659,784,1047].forEach((f,i)=>tone(f,.14,"triangle",.08,null,i*.05));tone(110,.5,"sine",.35,55);sx("gem",.7,.8,.05);sx("laugh",.5,.8,.2)};
SFX.split=()=>{for(let i=0;i<5;i++)snap(i*.03,.3,2200-i*200);tone(500,.25,"triangle",.05,250)};
SFX.size=r=>{if(r>1){const n=Math.min(10,2+Math.round(Math.log2(r)*3));for(let i=0;i<n;i++){snap(.08+i*.035,.18,1800+i*260);tone(600*Math.pow(1.12,i),.07,"triangle",.035,null,.08+i*.035)}if(r>=2.5)sx("laugh",.45,1.45,.2)}
 else{const n=Math.min(8,2+Math.round(-Math.log2(Math.max(.01,r))*3));for(let i=0;i<n;i++)tone(700*Math.pow(.9,i),.09,"sine",.05,350*Math.pow(.9,i),.08+i*.045);if(r<=.6)tone(500,.45,"sawtooth",.035,240,.12)}};
{const _w=SFX.win;SFX.win=()=>{_w();if(!(L&&L.demo))sx("laugh",.9,1,.25)}}   // 过关：奶蛙的笑声（抓奶蛙里的）

/* ---------- 屏幕适配：竖屏舞台 720×1280；横屏两边是模糊的背景 ---------- */
/* 安卓系统「字体大小」调大后，App 内置浏览器把页面文字整体放大（textZoom），按钮挤成一列一个字、溢出到屏幕外。
   测出放大倍数，把样式表里的 px 字号按比例缩回去（canvas 画的不受影响） */
(function fixTextZoom(){const p=document.createElement("i");p.style.cssText="position:absolute;left:-999px;top:0;display:inline-block;width:1em;height:1px;font-size:100px;visibility:hidden";document.documentElement.appendChild(p);
 const r=p.getBoundingClientRect().width/100;p.remove();window.TZ=r;if(!(r>0)||Math.abs(r-1)<.03)return;
 const walk=rs=>{for(const x of rs){if(x.cssRules&&!x.style){walk(x.cssRules);continue}if(!x.style)continue;const m=(x.style.fontSize||"").match(/^([\d.]+)px$/);if(m)x.style.setProperty("font-size",(parseFloat(m[1])/r).toFixed(2)+"px",x.style.getPropertyPriority("font-size"))}};
 for(const sh of document.styleSheets){try{walk(sh.cssRules)}catch(e){}}})();
/* 1.6.1：部分手机内置浏览器刚打开时报的屏幕宽度不准（之后才变对），只算一次就会整个画面偏到一边。
   取几种宽高里最靠谱的值，并在打开后的几秒里多算几次 */
function vpSize(){const de=document.documentElement,vv=window.visualViewport;const ws=[innerWidth,de.clientWidth,vv&&vv.width,screen.width].filter(x=>x>0),hs=[innerHeight,de.clientHeight,vv&&vv.height].filter(x=>x>0);return{w:Math.min(...ws),h:Math.min(...hs)}}
function fit(){const st=$("#stage"),cv=$("#cv");const V=vpSize(),w=V.w,h=V.h;const nh=Math.round(Math.max(1280,Math.min(1600,h*720/w)));
 if(nh!==H){H=nh;HY=330+Math.round((H-1280)*.6);cv.height=H;cv.style.height=H+"px";st.style.height=H+"px";for(const k in SKY)delete SKY[k]}
 const s=Math.min(w/720,h/H);st.style.transform=`translate(${(w-720*s)/2}px,${(h-H*s)/2}px) scale(${s})`;st._s=s}
addEventListener("resize",fit);addEventListener("orientationchange",()=>setTimeout(fit,300));if(window.visualViewport)visualViewport.addEventListener("resize",fit);addEventListener("load",()=>[200,800,2000,4000].forEach(t=>setTimeout(fit,t)));document.addEventListener("visibilitychange",()=>{if(!document.hidden)setTimeout(fit,200)});

/* ---------- 画面 ---------- */
function ov(html,cls=""){const q=$("#quip");if(q)q.classList.remove("on");const o=$("#ov");o.className="on "+cls;o.innerHTML=html}
function closeOv(){const o=$("#ov");o.className="";o.innerHTML=""}
let RAF=0,LAST=0,PAUSED=false;
let SZ={l:null,n:0,t:0};
function loop(t){RAF=requestAnimationFrame(loop);MU.hype=!!(L&&!L.demo&&(L.goldT>0||L.combo>=10));const dt=Math.min(.05,(t-(LAST||t))/1000);LAST=t;if(!PAUSED&&L){if(window.__BOT||L.demo)botStep();step(dt);onMode();sizeSfx(dt)}draw();hud()}
function sizeSfx(dt){const n=total(L.c);if(SZ.l!==L){SZ={l:L,n,t:0};return}SZ.t-=dt;if(L.demo||L.mode!=="run"){SZ.n=n;return}
 if(SZ.n>0&&n!==SZ.n&&SZ.t<=0){const r=n/SZ.n;if(Math.abs(r-1)>.06){SFX.size(r);SZ.t=.15}}SZ.n=n}
const lvLabel=()=>R.mode==="camp"?`第 ${lvName(R.lv)} 关`:R.mode==="daily"?`每日 ${R.lv+1}`:`无尽 ${R.lv+1}`;
function hud(){if(!R||(L&&L.demo))return;$("#hLv").textContent=lvLabel();const sc=R.score.toLocaleString();if($("#hSc").textContent!==sc){$("#hSc").textContent=sc;bump($("#hSc"))}const p=L?Math.min(1,L.d/L.len):0;$("#hProg i").style.width=(p*100)+"%";$("#hProg .me").style.left=(p*100)+"%"}
function bump(el){el.classList.remove("bump");void el.offsetWidth;el.classList.add("bump")}
let SHOWN=null;
function onMode(){if(!L||L.mode===SHOWN)return;SHOWN=L.mode;
 if(L.demo){if(L.mode==="dead"||L.mode==="clear")setTimeout(()=>{if(L&&L.demo)demo()},900);return}
 if(L.mode==="dead")setTimeout(gameOver,600);
 if(L.mode==="clear")setTimeout(levelClear,1400);
 if(L.mode==="boss")bgm("boss");}

function demo(){newRunState("endless");R.lv=Math.floor(Math.random()*3);R.up.start=12;startLevel();L.demo=1;L.goldFrog=false;SHOWN=null}
const campUnl=()=>{let n=0;for(const k in MT.stars)n=Math.max(n,+k+1);return Math.min(CAMP_N-1,n)};
const starSum=()=>Object.values(MT.stars).reduce((a,b)=>a+b,0);
const endlessOpen=()=>!!MT.stars[1];
function titleScreen(){MU.run=false;demo();PAUSED=false;$("#hud").classList.remove("on");evBtns(false);bgm("title");const st=starSum();
 ov(`<div class="tBox"><div class="tLogo"><small>奶蛙工作室 出品</small><div class="lg"><b class="l1">数</b><b class="l2">字</b><b class="l3">门</b></div><em>奶蛙军团</em></div>
 <div class="tGates"><span class="gg">+10</span><span class="gg">×2</span><span class="gr">÷2</span></div>
 <button class="btn gold big tGo" id="tGo">${st?"闯关":"出发！"}</button>
 <div class="tBest">${st?`<span>闯关<b>★ ${st}</b></span><span>无尽最高<b>${endlessOpen()?(MT.best||0).toLocaleString():"未解锁"}</b></span>`:`<span class="first">左右拖动，带奶蛙穿过数字门</span>`}</div>
 ${endlessOpen()?`<div class="tRow"><button class="btn sm" id="tEnd">无尽模式</button><button class="btn sm" id="tDay">每日挑战</button></div>`:""}<div class="tRow"><button class="btn dark sm" id="tHat">换装</button><button class="btn dark sm" id="tAch">成就</button><button class="btn dark sm" id="tRank">排行榜</button><button class="btn dark sm" id="tSet">设置</button></div><div class="tVer">v${VER}</div></div>`,"title");
 $("#tGo").onclick=()=>{au();SFX.click();st?mapScreen():playCamp(0)};$("#tSet").onclick=()=>{au();settings()};$("#tRank").onclick=()=>{au();SFX.click();rankScreen()};
 if($("#tEnd"))$("#tEnd").onclick=()=>{au();SFX.click();startEndless()};if($("#tDay"))$("#tDay").onclick=()=>{au();SFX.click();dailyBox()};$("#tAch").onclick=()=>{au();SFX.click();achScreen()};$("#tHat").onclick=()=>{au();SFX.click();achScreen("h")}}
/* ---------- 选关地图：7 个世界，每个 4 关 ---------- */
function mapScreen(){MU.run=false;demo();PAUSED=false;$("#hud").classList.remove("on");evBtns(false);bgm("shop");const unl=campUnl(),eo=endlessOpen();
 const node=lv=>{const w=worldOf(lv),j=subOf(lv),lock=lv>unl,st=MT.stars[lv]||0,boss=isBossLv(lv);
  return `<button class="node${lock?" lock":""}${boss?" boss":""}${lv===unl&&!st?" cur":""}" data-lv="${lv}" ${lock?"disabled":""}>${boss?`<img src="img/${BOSS_IMG[w%BOSS_IMG.length]}.webp">`:""}<b>${w+1}-${j+1}</b><i>${lock?"未解锁":[0,1,2].map(k=>k<st?"★":"☆").join("")}</i></button>`};
 ov(`<div class="map"><div class="mapTop pan"><button class="btn dark sm" id="mBack">返回</button><b>★ ${starSum()} / ${CAMP_N*3}</b><span>伙伴 ${MT.cups.length}</span></div>
 <div class="mapList" id="mapList">
 <div class="endl pan${eo?"":" lock"}"><div><b>无尽模式</b><small>${eo?`一路打下去，分数上排行榜 · 最高 ${(MT.best||0).toLocaleString()}`:"打过第 2 关解锁"}</small></div>${eo?`<button class="btn gold sm" id="mEnd">开始</button>`:`<span class="lk">未解锁</span>`}</div>
 ${WORLDS.map((w,i)=>{const lock=i*LV_PER>unl;return `<div class="wld pan${lock?" lock":""}" id="w${i}"><div class="wBg" style="background-image:url(img/bg/${BGS[i]}.jpg)"><span>世界 ${i+1}</span><b>${w.n}</b></div><small class="wTip">${w.tip}</small><div class="wLv">${[0,1,2,3].map(j=>node(i*LV_PER+j)).join("")}</div></div>`}).join("")}
 </div></div>`,"map");
 $("#mBack").onclick=()=>{SFX.click();titleScreen()};if($("#mEnd"))$("#mEnd").onclick=()=>{SFX.click();startEndless()};
 $$(".node[data-lv]").forEach(b=>b.onclick=()=>{if(b.disabled)return;SFX.click();playCamp(+b.dataset.lv)});
 const cur=$(`#w${worldOf(unl)}`);if(cur)$("#mapList").scrollTop=Math.max(0,cur.offsetTop-160)}
function playCamp(lv){newRunState("camp",MT.cup);R.lv=lv;MT.runs++;saveMeta();go()}
function startEndless(){newRunState("endless");MT.runs++;saveMeta();go()}
function startRun(){R&&R.mode==="camp"?playCamp(R.lv):startEndless()}
let OVHTML=null;function gameOverShown(){if(OVHTML){const o=$("#ov");o.className="on over";o.innerHTML=OVHTML;$$(".ovBtns button").forEach(b=>{const id=b.id;b.onclick=()=>{SFX.click();if(id==="oAgain")R.mode==="daily"?startDaily():startEndless();else if(id==="oShare")sharePoster("run",gameOverShown);else titleScreen()}})}}
/* 1.6：第 1 关（战役 1-1、无尽 / 每日的第 1 关）免费，之后要先关注 UP 主（只在 B站 里） */
function go(){if(R&&R.lv>=1&&typeof window.FOLLOW_GATE==="function"){const r0=R,p0=PAUSED;PAUSED=true;window.FOLLOW_GATE({ok:()=>{PAUSED=p0;if(R===r0)go0()},no:()=>{PAUSED=p0;if(R!==r0)return;R.mode==="camp"?mapScreen():titleScreen()},noTxt:R.mode==="camp"?"返回地图":"返回主页"});return}go0()}
function go0(){PAUSED=false;MU.run=true;startLevel();SHOWN=null;closeOv();evBtns(false);$("#hud").classList.add("on");const boss=isBossLv(R.lv),wd=WORLDS[L.wd];
 $("#hProg .flag").textContent=boss?"首领":"终点";
 const evs=[...new Set(L.objs.filter(o=>o.ev).map(o=>EV[o.ev].n))];
 const wxs=L.wx?`${WX[L.wx].n}：${WX[L.wx].d}`:"";const sub=boss?`首领：${L.objs[L.objs.length-1].n}${L.wx?" · "+WX[L.wx].n:""}`:(wxs||(R.mode!=="camp"&&wd.mech?wd.n+"："+wd.tip:subOf(R.lv)===0&&wd.mech?wd.tip:evs.length?`小心：${evs.join("、")}`:R.lv?"":"左右拖动，选好门"));
 banner(R.mode==="camp"?`${lvName(R.lv)}${boss?" 首领关":""}`:`${R.mode==="daily"?"每日":"无尽"} 第 ${R.lv+1} 关`,sub);bgm(boss?(L.wd===6?"final":"boss"):R.mode!=="camp"&&R.lv%3===2?"endless":WORLD_BGM[L.wd]);
 if(L.goldFrog){const l0=L;setTimeout(()=>{if(L===l0){if(MT.quip.goldf)popW("金奶蛙在队里！","good");else quipOnce("goldf")}},1500)}
 if(wd.mech&&["ice","wave","dark"].includes(wd.mech)){const l0=L;setTimeout(()=>{if(L===l0&&L.mode==="run")quipOnce(wd.mech)},2200)}
 if(L.wx){const l0=L;setTimeout(()=>{if(L===l0&&L.mode==="run")quipOnce("wx_"+L.wx)},3600)}
 if(!MT.hint){MT.hint=1;saveMeta();PAUSED=true;ov(`<div class="box hint"><h2>怎么玩</h2><p>手指在屏幕上<b>左右拖</b>，带着奶蛙穿过数字门。</p><p><span class="gd">蓝门</span>是好门（+、×），<span class="bd">粉门</span>是坏门（−、÷）。</p>
  <p><b>奶猫</b>：过好门多拉几只　<b>奶鸡</b>：带大家飞过坑（1 只带 4 只）　<b>奶马</b>：打架一只顶两只</p><p>躲开刀片，打赢小队，跑到终点<b>叠罗汉</b>，叠得越高分越多。每个世界第 4 关打首领。</p><button class="btn gold" id="hOk">开跑</button></div>`);$("#hOk").onclick=()=>{closeOv();PAUSED=false}}}
/* 每个世界自己的曲子（1.1：整体提速 + 跑酷时多一层鼓和琶音） */
const WORLD_BGM=["sky","forest","ice","castle","sea","void","desert"];
try{const BPM={sky:128,forest:124,ice:116,castle:150,sea:112,void:116,desert:138,endless:146,play:128,boss:150,final:160,title:96,shop:108};for(const k in BPM)if(TRK[k])TRK[k].bpm=BPM[k]}catch(e){}
MU.run=false;MU.hype=false;
/* 跑酷曲：4 段一轮（约一分钟才重复）——A / A+第二乐器 / B 段升两个半音 / 间奏后再冲上去
   再加一条推着走的贝斯和反拍军鼓，更燃 */
{const _sp=samp;samp=function(i,m,...a){return _sp(i,m+(MU.tr||0),...a)};const _sy=syn;syn=function(f,...a){return _sy(f*Math.pow(2,(MU.tr||0)/12),...a)}}
{const _m=muStep;muStep=function(T,P,st,t,sd){if(!MU.run||(T.bar||8)!==8){MU.tr=0;return _m(T,P,st,t,sd)}
  const bar=Math.floor(st/8)%8,s=st%8,sec=MU.loop%4;const brk=sec===3&&bar<4;
  MU.tr=sec===2?2:0;_m(T,P,st,t,sd);
  const C=T.ch[bar],tn=CHQ[C[1]].map(i=>C[0]+i),R0=C[0]-12;
  if(brk){if(s===0)kick(t,.2);if(bar===3){nz(t,sd,.02+s*.012,2000+s*900);if(s>=4)snare(t,.05+s*.015)}MU.tr=0;return}
  // 鼓：四拍底鼓 + 反拍军鼓 + 十六分踩镲；每段最后一小节加花
  if(s%2===0)kick(t,.3);if(s===2||s===6)snare(t,sec===2?.13:.1);hat(t,s%2?.016:.026);hat(t+sd/2,.011);
  if(bar===7&&s>=4){snare(t+sd/2,.07+s*.01);if(s===7)tom(t,180,.25)}
  if(sec===0&&bar===0&&s===0)samp("timpani",45,t,1.2,.3,.2);
  // 推着走的贝斯（八分音符，跳八度）
  note("acoustic_bass",(s%2?R0+12:R0),t,sd*.85,.3,0);
  // 琶音
  const ar=[0,1,2,1,0,2,1,2];note("pizzicato_strings",tn[ar[s]%tn.length]+24,t,sd*.55,(MU.hype?.2:.13)*(sec===2?1.2:1),.1);
  // B 段和最后一段：再来一条高音对位
  if(sec===2||sec===0)if(s%2===0)note("kalimba",tn[(s>>1)%tn.length]+36,t,sd*.9,.12,.25);
  if(MU.hype){note("music_box",tn[(s+1)%tn.length]+36,t,sd*1.5,.13,.3)}
  MU.tr=0}}
   // 第一遍就把第二层乐器加上
/* ---------- 突发事件、彩蛋 ---------- */
const QUIP={q:"问号门？开盲盒咯！",flip:"这门怎么还会变脸？？",coin:"奶蛙的命运，交给一枚硬币",rain:"天上掉奶蛙啦！张嘴接！",chest:"宝箱！里面不会是奶鼠吧",chase:"后面有人！！快跑！",gold:"金光闪闪，全是好门！",mini:"谁在路中间站着？？",
 mud:"鞋都陷进泥里了……",wx_wind:"风好大！看到箭头就往反方向顶！",wx_rain:"下大雨了，路好滑……",wx_fog:"大雾！门要走近了才看得见",wx_thunder:"打雷了！黄色的区域会被劈，快躲开",wx_snow:"好冷，腿都冻僵了，走不快",wx_heat:"好热……奶蛙要晒化了，快跑！",merge:"一千只奶蛙抱成一团，合成了一只大奶蛙！",goldf:"队里混进一只金奶蛙！护送它到终点，分数翻倍！",skill:"首领要放技能了！看红区，躲到另一边！",combo:"连对了！一直选好门，过关分数越滚越高！",hammer:"谁在这放的锤子？？",wave:"大浪会把大家往一边冲，看箭头提前往回顶！",dark:"好黑……门上写的啥？",ice:"地好滑，刹不住车！",move:"门自己会跑？？"};
function quipOnce(k){if(MT.quip[k]||!QUIP[k])return;MT.quip[k]=1;saveMeta();quip(QUIP[k])}
let QT=0;function quip(t,img){const q=$("#quip");q.innerHTML=`<img src="img/${img||"nw"}.webp"><span>${t}</span>`;q.classList.remove("on");void q.offsetWidth;q.classList.add("on");clearTimeout(QT);QT=setTimeout(()=>q.classList.remove("on"),2600)}
function evBtns(on){const e=$("#evBtns");if(!e)return;e.className=on?"on":"";if(!on)return;e.innerHTML=`<button class="btn gold" id="eSp">冲刺！<small>累倒 10%，冲过下一道门就甩掉</small></button><button class="btn" id="eFi">回头打！<small>趁它没站稳，只有六成战力</small></button>`;
 $("#eSp").onpointerdown=e=>{e.stopPropagation();chaseSprint();SFX.click();evBtns(false)};$("#eFi").onpointerdown=e=>{e.stopPropagation();chaseFight();evBtns(false)}}
function chestReward(o){const r=Math.random();
 let pool0=null;if(r<.45){const cnt={};for(const x of R.ups)cnt[x]=(cnt[x]||0)+1;pool0=UPS.filter(u=>!u.max||(R.up[u.k]===undefined)||(cnt[u.k]||0)<u.max)}
 if(r<.45&&pool0.length){const pool=pool0;const u=pool[Math.floor(Math.random()*pool.length)];
  u.f(R.up);R.ups.push(u.k);const now={start:["frog",5],horse:["horse",3],chick:["chick",3],cat:["cat",5]}[u.k];if(now){L.c[now[0]]+=now[1]}if(u.k==="shield")L.shield++;if(u.k==="twin")for(const k of FAM_K)L.c[k]=Math.round(L.c[k]*1.5);
  popW(`${u.n} 加入！`,"good");quip(`宝箱里是「${u.n}」！${R.mode==="camp"?"这一关帮你":"这一局都帮你"}：${u.d}`,u.img);SFX.gold();return}
 if(r<.8){const fam=["cat","chick","horse"][Math.floor(Math.random()*3)];const n=Math.max(5,Math.round(total(L.c)*.25));L.c[fam]+=n;popW(`+${n} ${FAM[fam].n}`,"good");SFX.coinWin();return}
 const sc=Math.round(800+R.lv*400);R.score+=sc;popW(`宝箱：+${sc.toLocaleString()} 分`,"good");SFX.coinWin()}
function evHook(k,a,b){if(!L||L.demo)return;
 if(k==="warn"){banner(`⚠${EV[a].n}！`,EV[a].d,"warn");SFX.warn()}
 else if(k==="quip")quipOnce(a);
 else if(k==="cheer"){popW(`${a.toLocaleString()} 只！奶蛙们欢呼！`,"good");SFX.cheer()}
 else if(k==="chest")chestReward(a);
 else if(k==="chase"){evBtns(true);setTimeout(()=>{if(!L||!L.chase)evBtns(false)},2600)}
 else if(k==="chaseCaught"||k==="escaped")evBtns(false);
 else if(k==="gold")banner("黄金时间！","5 秒全是好门");
 else if(k==="dbl")banner("双倍时间！",`${R.up.dblX?10:6} 秒内好门效果翻倍`);
 else if(k==="skillWarn"){quipOnce("skill")}
 else if(k==="combo"){quipOnce("combo");if(a%5===0)tone(784+a*20,.12,"triangle",.07)}
 else if(k==="comboBreak"){popW(`连对断了（${a}）`,"bad");tone(400,.25,"sawtooth",.05,180)}
 else if(k==="merge"){const gi=Math.floor(a/10),bi=a%10;popW(gi?`合体！巨型奶蛙 ×${gi}`:`合体！大奶蛙 ×${bi}`,"good");SFX.merge();L.shake=10;quipOnce("merge")}
 else if(k==="split"){SFX.split()}
 else if(k==="surge"){SFX.surge()}else if(k==="gust"){sx("whoosh",.55,.7);noise(AU.ctx?AU.ctx.currentTime:0,1.2,.12,"bandpass",800,1.5,1600)}
 else if(k==="goldLost"){SFX.gateBad();quip("金奶蛙没了……下一关再找它","nw")}}
function banner(t,sub,cls){const b=$("#banner");b.dataset.k=cls||"";b.innerHTML=`<b>${t}</b><small>${sub||""}</small>`;b.classList.remove("on");void b.offsetWidth;b.classList.add("on")}
function levelClear(){if(!L||L.mode!=="clear")return;PAUSED=false;L.panelOff=1;evBtns(false);
 if(R.mode==="camp"){const lv=R.lv,S=L.stack,old=MT.stars[lv]||0,first=!old;const was=endlessOpen();MT.stars[lv]=Math.max(old,S.stars);saveMeta();campClear(lv,S,first,!was&&endlessOpen());return}
 R.lv++;if(R.lv>MT.bestLv)MT.bestLv=R.lv;saveMeta();upgradePick()}
function bonusHtml(S){const b=[];if(S.combo>=3)b.push(`<span class="bn">最多连对 ${S.combo} · 分数 ×${+S.cmul.toFixed(2)}</span>`);if(S.gold>1)b.push(`<span class="bn gold">金奶蛙到家 · 分数 ×2</span>`);return b.length?`<div class="bns">${b.join("")}</div>`:""}
function starsHtml(n,anim){return `<div class="stars">${[0,1,2].map(i=>`<i class="${i<n?"on":""}" style="--d:${anim?.25+i*.25:0}s">★</i>`).join("")}</div>`}
function campClear(lv,S,first,unlockEnd){const last=lv>=CAMP_N-1;
 const head=`<div class="upHead"><small>${WORLDS[worldOf(lv)].n}</small><h2>${lvName(lv)} 过关！</h2>${starsHtml(S.stars,1)}<div class="upStat"><span>叠了<b>${S.n.toLocaleString()}</b>只</span><span>倍数<b>×${+S.mult.toFixed(2)}</b></span><span>得分<b class="cu" data-v="${S.gain}">0</b></span></div>${bonusHtml(S)}
  ${S.stars<3?`<p class="stTip">剩下的奶蛙越多星越多，回来重打能补星</p>`:""}${unlockEnd?`<p class="unl">无尽模式解锁了！可以冲排行榜了</p>`:""}${last?`<p class="unl">全部通关！你是奶蛙军团总司令</p>`:""}</div>`;
 if(first&&!last){const cnt={};for(const x of MT.cups)cnt[x]=(cnt[x]||0)+1;const ch=drawOffer(cnt,Math.random,MT.lastOffer);MT.lastOffer=ch.map(u=>u.k);if(!ch.length)return fullParty(head,()=>playCamp(lv+1));
  ov(`<div class="upBox">${head}<p class="upTip">挑一个伙伴，永久加入你的队伍</p>${cardRow(ch,cnt)}</div>`,"up");countUp($(".upStat .cu"));
  $$(".upC").forEach(b=>b.onclick=()=>{const u=ch[+b.dataset.i];b.classList.add("pick");u.f(MT.cup=Object.assign(UP0(),MT.cup));MT.cups.push(u.k);saveMeta();SFX.win2();setTimeout(()=>playCamp(lv+1),320)});window.__UPS=ch;return}
 ov(`<div class="upBox">${head}<div class="upBtns">${last?"":`<button class="btn gold big" id="cNext">下一关</button>`}<button class="btn" id="cAgain">再打一次</button><button class="btn dark" id="cMap">地图</button><button class="btn dark" id="cShare">晒战绩</button></div></div>`,"up");$("#cShare").onclick=()=>{SFX.click();sharePoster("camp",mapScreen)};countUp($(".upStat .cu"));
 if($("#cNext"))$("#cNext").onclick=()=>{SFX.click();playCamp(lv+1)};$("#cAgain").onclick=()=>{SFX.click();playCamp(lv)};$("#cMap").onclick=()=>{SFX.click();mapScreen()}}
function cardRow(ch,cnt){return `<div class="upRow">${ch.map((u,i)=>`<button class="upC" data-i="${i}" style="--d:${i*.08}s"><span class="rar r${u.r}">${RAR[u.r]}</span><div class="pc r${u.r}"><div class="pcIn"><i class="pcBg"></i><img src="img/${u.img}.webp"><b class="pcN">${u.n}</b><i class="pcShine"></i></div></div><small>${u.d}</small>${cnt[u.k]?`<em>已有 ${cnt[u.k]}</em>`:""}</button>`).join("")}</div>`}
const UPS=[
 {k:"start",n:"招兵奶蛙",img:"n2",r:"C",d:"每关开局多 5 只奶蛙",f:u=>u.start+=5},
 {k:"horse",n:"奶马队长",img:"hr",r:"C",d:"开局带 3 只奶马，打架一只顶两只",f:u=>u.horse+=3},
 {k:"chick",n:"奶鸡飞行队",img:"ck",r:"C",d:"开局带 3 只奶鸡，1 只能带 4 只飞过坑",f:u=>u.chick+=3},
 {k:"cat",n:"奶猫拉拉队",img:"ct",r:"C",d:"开局带 5 只奶猫，每过一道好门多来几只",f:u=>u.cat+=5},
 {k:"pb",n:"卖糖小奶鼠",img:"msj",r:"C",d:"+ 门多一半：+10 变成 +15",f:u=>u.pb+=1,max:3},
 {k:"stack",n:"叠罗汉大师",img:"i5",r:"C",d:"叠罗汉的倍数 ×1.2",f:u=>u.stack=+(u.stack*1.2).toFixed(3)},
 {k:"xb",n:"翻倍仙人",img:"v_sage",r:"R",d:"× 门再 +1：×2 变成 ×3",f:u=>u.xb+=1,max:2},
 {k:"boss",n:"不灭的斗士",img:"v_champ",r:"R",d:"打首领的伤害 +20%",f:u=>u.boss=+(u.boss+.2).toFixed(2)},
 {k:"shield",n:"盾斗士",img:"v_shielder",r:"R",d:"每关第一道坏门不算数",f:u=>u.shield+=1,max:2},
 {k:"blade",n:"铁皮骑士",img:"kn",r:"R",d:"刀片少砍一半",f:u=>u.blade=+(u.blade*.5).toFixed(3),max:2}];
UPS.push(
 {k:"echo",n:"回声奶蛙",img:"n4",r:"R",d:"每过 5 道好门，那道门再生效一次（+ 门减半）",f:u=>u.echo=1,max:1},
 {k:"magnet",n:"接蛙手",img:"xc",r:"C",d:"奶蛙雨、宝箱的接取范围变成两倍",f:u=>u.magnet=1,max:1},
 {k:"lucky",n:"欧皇奶鸡",img:"ckr",r:"R",d:"硬币正面、问号门开出 ×3 的几率变成 70%",f:u=>u.lucky=1,max:1},
 {k:"slow",n:"时停奶猫",img:"ctar",r:"R",d:"会变的门、会滑的门、大锤都变慢",f:u=>u.slow=1,max:1},
 {k:"charge",n:"白马冲锋",img:"hrw",r:"C",d:"撞小队时，敌人少四分之一",f:u=>u.charge=1,max:1},
 {k:"alarm",n:"预言奶蛙",img:"m6",r:"C",d:"首领技能提前 0.6 秒亮红区",f:u=>u.alarm=1,max:1},
 {k:"cash",n:"招财金蛋",img:"egj",r:"C",d:"过关得分 +25%",f:u=>u.cash+=1,max:2},
 {k:"combo2",n:"连击大师",img:"n1",r:"R",d:"连对加分翻倍：每连对一次 +10%",f:u=>u.combo2=1,max:1},
 {k:"revive",n:"死神朋友",img:"v_mhood",r:"E",d:"全军覆没时复活一次（每关一次）",f:u=>u.revive=1,max:1},
 {k:"twin",n:"双胞胎奶蛙",img:"xs",r:"E",d:"每关开局，全队人数 ×1.5",f:u=>u.twin=1,max:1},
 {k:"thrift",n:"抠门奶猫",img:"ctcc",r:"C",d:"− 门只减一半",f:u=>u.thrift=1,max:1},
 {k:"goldk",n:"金鸡饲养员",img:"ckg",r:"C",d:"金奶蛙出现的几率翻倍",f:u=>u.goldk=1,max:1},
 {k:"mirror",n:"恶魔契约",img:"dm",r:"R",d:"每道坏门有 25% 几率不算数",f:u=>u.mirror=1,max:1},
 {k:"vamp",n:"吸血奶蛙",img:"bx",r:"R",d:"撞飞一队敌人，抓回其中 20% 变成自己人",f:u=>u.vamp=1,max:1},
 {k:"rage",n:"怒笑奶蛙",img:"n3",r:"C",d:"每次掉人后，下一道好门效果 +50%",f:u=>u.rage=1,max:1},
 {k:"rain",n:"雨神奶马",img:"hra",r:"C",d:"每关一定会下一场奶蛙雨",f:u=>u.rain=1,max:1},
 /* 1.5 新伙伴：和新门、新事件配套 */
 {k:"gguard",n:"金蛙保镖",img:"nw",r:"C",d:"金奶蛙多扛 2 下才会丢",f:u=>u.gguard=1,max:1},
 {k:"piggy",n:"招财奶糖",img:"pp",r:"C",d:"存钱罐门的加成翻倍",f:u=>u.piggy=1,max:1},
 {k:"mirX",n:"不晕奶马",img:"hrd",r:"C",d:"镜子门不会再让左右反过来",f:u=>u.mirX=1,max:1},
 {k:"thornX",n:"岩甲护卫",img:"v_brock",r:"R",d:"带刺门、金奶蛙商人只扣一半",f:u=>u.thornX=1,max:1},
 {k:"mimX",n:"宝箱驯兽师",img:"e_bx",r:"R",d:"宝箱怪再也不咬人，全是宝贝",f:u=>u.mimX=1,max:1},
 {k:"dblX",n:"双倍大肚钟",img:"xg",r:"R",d:"双倍时间多 4 秒",f:u=>u.dblX=1,max:1},
 {k:"lavaX",n:"熔岩奶龙",img:"v_lava",r:"C",d:"每只奶鸡多带 2 只飞过坑",f:u=>u.lavaX+=1,max:2},
 {k:"grip",n:"雪球大王",img:"v_snowk2",r:"R",d:"冰面、雪地、雨天都不打滑",f:u=>u.grip=1,max:1},
 {k:"dragon",n:"深渊龙骑",img:"v_bdragon",r:"E",d:"每打倒一个首领，全队 ×1.3",f:u=>u.dragon=1,max:1});
for(const u of UPS)if(["start","horse","chick","cat","stack","boss"].includes(u.k)&&!u.max)u.max=4;
const RAR={C:"普通",R:"稀有",E:"史诗"};
/* 抽三张：按稀有度加权；已经有的、上次刚出现过的都很难再抽到 */
function drawOffer(cnt,rr,last){rr=rr||Math.random;last=last||[];const pool=UPS.filter(u=>!u.max||(cnt[u.k]||0)<u.max);const ch=[];
 const w=u=>({C:1,R:.6,E:.22}[u.r])*(cnt[u.k]?.3:1)*(last.includes(u.k)?.25:1);
 while(ch.length<3&&pool.length){const tot=pool.reduce((a,u)=>a+w(u),0);let x=rr()*tot,i=0;for(;i<pool.length-1;i++){x-=w(pool[i]);if(x<=0)break}ch.push(pool.splice(i,1)[0])}
 return ch}
function upgradePick(){const S=L.stack;const cnt={};for(const x of R.ups)cnt[x]=(cnt[x]||0)+1;const ch=drawOffer(cnt,R.mode==="daily"?rnd:Math.random,R.lastOffer);R.lastOffer=ch.map(u=>u.k);
 if(!ch.length){const bonus=Math.round(3000+R.lv*800);R.score+=bonus;return fullParty(`<div class="upHead"><small>${R.mode==="daily"?"每日":"无尽"} 第 ${R.lv} 关</small><h2>过关！</h2><div class="upStat"><span>叠了<b>${S.n.toLocaleString()}</b>只</span><span>得分<b>${S.gain.toLocaleString()}</b></span><span>满员奖励<b>+${bonus.toLocaleString()}</b></span></div></div>`,go)}
 ov(`<div class="upBox"><div class="upHead"><small>${R.mode==="daily"?"每日":"无尽"} 第 ${R.lv} 关</small><h2>过关！</h2><div class="upStat"><span>叠了<b>${S.n.toLocaleString()}</b>只</span><span>倍数<b>×${+S.mult.toFixed(2)}</b></span><span>得分<b class="cu" data-v="${S.gain}">0</b></span></div>${bonusHtml(S)}</div>
 <p class="upTip">挑一个伙伴，这一局一直帮你</p>${cardRow(ch,cnt)}</div>`,"up");
 countUp($(".upStat .cu"));
 $$(".upC").forEach(b=>b.onclick=()=>{const u=ch[+b.dataset.i];b.classList.add("pick");u.f(R.up);R.ups.push(u.k);SFX.win2();setTimeout(go,320)});window.__UPS=ch}
/* 1.5 修：伙伴全部抓满以后，以前三张卡一张都抽不出来，界面上没有按钮，卡死在这里（无尽打到 45 关左右就会遇到） */
function fullParty(head,next){ov(`<div class="upBox">${head}<p class="upTip">伙伴全部到齐了！这一关给你满员奖励</p><div class="upBtns"><button class="btn gold big" id="fpGo">下一关</button></div></div>`,"up");$("#fpGo").onclick=()=>{SFX.win2();next()}}
function countUp(el,ms=700){if(!el)return;const v=+el.dataset.v,t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/ms);el.textContent=Math.round(v*(1-Math.pow(1-k,3))).toLocaleString();if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function gameOver(){if(!L||L.mode!=="dead")return;$("#hud").classList.remove("on");evBtns(false);
 if(R.mode==="camp"){const lv=R.lv;ov(`<div class="overBox"><img class="ovPic" src="img/${pick(FOE_IMG)}.webp"><h2>${lvName(lv)} 没过去</h2><p class="ovTip">${["选门前多看一眼：÷ 门比 − 门狠多了","打不过首领？回前面的关多拿点伙伴","奶鸡能带大家飞过坑，奶马打架一只顶两","背后偷袭的时候，人少就冲刺，人多就回头打"][Math.floor(Math.random()*4)]}</p>
  <div class="ovBtns"><button class="btn gold big" id="oAgain">再来一次</button><button class="btn dark" id="oMap">地图</button></div></div>`,"over");
  $("#oAgain").onclick=()=>{SFX.click();playCamp(lv)};$("#oMap").onclick=()=>{SFX.click();mapScreen()};return}
 const daily=R.mode==="daily";let rec;if(daily){const D=dailyInfo();rec=R.score>D.best;if(rec)D.best=R.score;try{LB.submit(3,R.score)}catch(e){}}else{rec=R.score>MT.best;if(rec)MT.best=R.score;try{LB.submit(1,R.score)}catch(e){}}if(R.lv>MT.bestLv)MT.bestLv=R.lv;saveMeta();const left=daily?DAILY_N-dailyInfo().n:1;
 ov(`<div class="overBox"><img class="ovPic" src="img/${L.objs.filter(o=>o.type==="boss").map(o=>o.img)[0]||"xg"}.webp"><h2>奶蛙都跑没了</h2>
 <div class="ovScore"><small>${daily?"每日挑战":"无尽模式"}</small><b class="cu" data-v="${R.score}">0</b>${rec?`<i class="rec">${daily?"今日最好！":"新纪录！"}</i>`:`<em>${daily?"今天最好":"最高"} ${(daily?dailyInfo().best:MT.best).toLocaleString()}</em>`}</div>
 <div class="ovStats"><span><small>走到</small><b>第 ${R.lv+1} 关</b></span><span><small>最多</small><b>${R.maxCrowd.toLocaleString()} 只</b></span><span><small>打倒首领</small><b>${R.bosses}</b></span><span><small>过的门</small><b>${R.gates}</b></span></div>
 <div class="ovBtns">${left>0?`<button class="btn gold big" id="oAgain">${daily?`再来（剩 ${left} 次）`:"再来一次"}</button>`:`<button class="btn big dark" disabled>今天打完了</button>`}<button class="btn" id="oShare">晒战绩</button><button class="btn dark" id="oHome">回主页</button></div></div>`,"over");countUp($(".ovScore .cu"),900);
 const oS=R.score,oM=R.mode;$("#oShare").onclick=()=>{SFX.click();sharePoster("run",gameOverShown)};
 if($("#oAgain"))$("#oAgain").onclick=()=>{SFX.click();daily?startDaily():startEndless()};$("#oHome").onclick=()=>{SFX.click();titleScreen()};setTimeout(()=>{const o=$("#ov");if(o.classList.contains("over"))OVHTML=o.innerHTML},950)}
function pause(){if(!L||L.mode==="clear"||L.mode==="dead"||L.panelOff)return;/* 结算中不让暂停：结算页会盖掉暂停框，暂停状态留着，下一关就卡住 */PAUSED=true;ov(`<div class="box"><h2>暂停</h2><button class="btn gold" id="pGo">继续</button><button class="btn dark" id="pSet">设置</button><button class="btn dark" id="pHome">回主页</button></div>`);
 $("#pGo").onclick=()=>{closeOv();PAUSED=false};$("#pSet").onclick=()=>settings(true);$("#pHome").onclick=()=>{PAUSED=false;R&&R.mode==="camp"?mapScreen():titleScreen()}}
function settings(inGame){const draw=()=>{ov(`<div class="box"><h2>设置</h2><div class="setRow"><span>音乐</span><button class="btn sm ${MU.on?"gold":"dark"}" id="sMu">${MU.on?"开":"关"}</button></div><div class="setRow"><span>音效</span><button class="btn sm ${AU.on?"gold":"dark"}" id="sFx">${AU.on?"开":"关"}</button></div><button class="btn" id="sOk">好了</button></div>`);
  $("#sMu").onclick=()=>{au();muToggle();draw()};$("#sFx").onclick=()=>{AU.on=!AU.on;try{localStorage.setItem("ng-fx",JSON.stringify(AU.on))}catch(e){}draw()};$("#sOk").onclick=()=>{if(inGame)pause();else titleScreen()}};draw()}
try{if(JSON.parse(localStorage.getItem("ng-fx")||"true")===false)AU.on=false}catch(e){}

/* ---------- 拖动 ---------- */
let DRAG=null;
function bindInput(){const cv=$("#cv");const xOf=e=>{const s=$("#stage")._s||1;return e.clientX/s};
 cv.addEventListener("pointerdown",e=>{au();DRAG={x:xOf(e),tx:L?L.tx:0};cv.setPointerCapture&&cv.setPointerCapture(e.pointerId)});
 cv.addEventListener("pointermove",e=>{if(!DRAG||!L)return;L.tx=clamp(DRAG.tx+(xOf(e)-DRAG.x)/260*(L.mirT>0?-1:1),-.9,.9)});   /* 镜子门：左右反过来 */
 const up=()=>{DRAG=null};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
 addEventListener("keydown",e=>{if(!L)return;const m=L.mirT>0?-1:1;if(e.key==="ArrowLeft")L.tx=clamp(L.tx-.5*m,-.9,.9);if(e.key==="ArrowRight")L.tx=clamp(L.tx+.5*m,-.9,.9)})}

/* ---------- 测试用的自动驾驶：看前面最近的门，选结果更多的那边；躲刀片 ---------- */
function botStep(){if(L&&L.mode==="boss"&&L.bossFx&&L.bossFx.tele){L.tx=clamp(-L.bossFx.tele.side*.5-L.push,-.9,.9);return}if(!L||L.mode!=="run")return;const near=L.objs.filter(o=>!o.done&&o.z-L.d>-0.5&&o.z-L.d<40).sort((a,b)=>a.z-b.z);let tx=L.tx+L.push;
 if(L.chase&&!L.chase.sprint&&L.chase.t>.5){(window.__BOTCH||(total(L.c)>L.chase.n*1.5?"f":"s"))==="f"?chaseFight():chaseSprint();evBtns(false)}
 const g=near.find(o=>o.type==="gates");if(g){const a={...L.c},b={...L.c};gateApply(g.L,a,true);gateApply(g.R,b,true);const sh=gShift(g);tx=power(a)>=power(b)?sh-.4:sh+.4}
 const pk=near.find(o=>(o.type==="drop"||o.type==="chest")&&o.z-L.d<9);if(pk)tx=pk.x;
 const cn=near.find(o=>o.type==="coin"&&o.z-L.d<10);if(cn&&Math.abs(tx-cn.x)<.45)tx=cn.x>0?-.4:.4;
 const md=near.find(o=>o.type==="mud"&&o.z-L.d<10);if(md)tx=md.side<0?.5:-.5;
 const hm=near.find(o=>o.type==="hammer"&&o.z-L.d<12);if(hm&&Math.abs(tx-hm.x)<.55)tx=hm.x>0?-.5:.5;
 const bl=near.find(o=>o.type==="blade"&&o.z-L.d<12);if(bl&&Math.abs(tx-bl.x)<bl.w+.25)tx=bl.x>0?bl.x-.7:bl.x+.7;
 if(L.bolt&&L.bolt.t<.95)tx=-L.bolt.side*.5;
 L.tx=clamp(tx-L.push,-.9,.9)}

addEventListener("load",()=>{fit();CTX=$("#cv").getContext("2d");bindInput();$("#hPause").onclick=pause;loadImgs(()=>{titleScreen();sndAuto()});requestAnimationFrame(loop)});
/* 一打开就出声：先直接试着开声音（B站 App 里一般可以）；被浏览器拦住的话，屏幕上提示点一下，点任何地方都会开 */
function sndAuto(){try{au()}catch(e){}setTimeout(()=>{const c=AU.ctx;if(c&&c.state==="running")return;const t=document.createElement("div");t.id="sndTip";t.innerHTML="♪ 点一下屏幕，开声音";$("#stage").appendChild(t);
 const off=()=>{try{au()}catch(e){}t.remove();removeEventListener("pointerdown",off,true)};addEventListener("pointerdown",off,true)},700)}
