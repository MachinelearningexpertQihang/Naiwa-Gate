/* ===================== 数字门 · 界面和流程 ===================== */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const MT=Object.assign({best:0,runs:0,bestLv:0,hint:0},(()=>{try{return JSON.parse(localStorage.getItem("ng-meta")||"{}")}catch(e){return{}}})());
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
 lose:()=>{sx("thud",.7,.7);tone(196,.5,"sawtooth",.06,98)}});

/* ---------- 屏幕适配：竖屏舞台 720×1280；横屏两边是模糊的背景 ---------- */
function fit(){const st=$("#stage"),cv=$("#cv");const w=innerWidth,h=innerHeight;const nh=Math.round(Math.max(1280,Math.min(1600,h*720/w)));
 if(nh!==H){H=nh;HY=330+Math.round((H-1280)*.6);cv.height=H;cv.style.height=H+"px";st.style.height=H+"px";for(const k in SKY)delete SKY[k]}
 const s=Math.min(w/720,h/H);st.style.transform=`translate(${(w-720*s)/2}px,${(h-H*s)/2}px) scale(${s})`;st._s=s}
addEventListener("resize",fit);

/* ---------- 画面 ---------- */
function ov(html,cls=""){const o=$("#ov");o.className="on "+cls;o.innerHTML=html}
function closeOv(){const o=$("#ov");o.className="";o.innerHTML=""}
let RAF=0,LAST=0,PAUSED=false;
function loop(t){RAF=requestAnimationFrame(loop);const dt=Math.min(.05,(t-(LAST||t))/1000);LAST=t;if(!PAUSED&&L){if(window.__BOT||L.demo)botStep();step(dt);onMode()}draw();hud()}
function hud(){if(!R||(L&&L.demo))return;$("#hLv").textContent=`第 ${R.lv+1} 关`;const sc=R.score.toLocaleString();if($("#hSc").textContent!==sc){$("#hSc").textContent=sc;bump($("#hSc"))}const p=L?Math.min(1,L.d/L.len):0;$("#hProg i").style.width=(p*100)+"%";$("#hProg .me").style.left=(p*100)+"%"}
function bump(el){el.classList.remove("bump");void el.offsetWidth;el.classList.add("bump")}
let SHOWN=null;
function onMode(){if(!L||L.mode===SHOWN)return;SHOWN=L.mode;
 if(L.demo){if(L.mode==="dead"||L.mode==="clear")setTimeout(()=>{if(L&&L.demo)demo()},900);return}
 if(L.mode==="dead")setTimeout(gameOver,600);
 if(L.mode==="clear")setTimeout(levelClear,1400);
 if(L.mode==="boss")bgm("boss");}

function demo(){newRunState();R.lv=Math.floor(Math.random()*3);R.up.start=12;startLevel();L.demo=1;SHOWN=null}
function titleScreen(){demo();PAUSED=false;$("#hud").classList.remove("on");bgm("title");
 ov(`<div class="tBox"><div class="tLogo"><small>奶蛙工作室 出品</small><div class="lg"><b class="l1">数</b><b class="l2">字</b><b class="l3">门</b></div><em>奶蛙军团</em></div>
 <div class="tGates"><span class="gg">+10</span><span class="gg">×2</span><span class="gr">÷2</span></div>
 <button class="btn gold big tGo" id="tGo">出发！</button>
 <div class="tBest">${MT.best?`<span>最高分<b>${MT.best.toLocaleString()}</b></span><span>最远<b>第 ${MT.bestLv} 关</b></span>`:`<span class="first">左右拖动，带奶蛙穿过数字门</span>`}</div>
 <div class="tRow"><button class="btn dark sm" id="tRank">排行榜</button><button class="btn dark sm" id="tSet">设置</button></div><div class="tVer">v${VER}</div></div>`,"title");
 $("#tGo").onclick=()=>{au();SFX.click();startRun()};$("#tSet").onclick=()=>{au();settings()};$("#tRank").onclick=()=>{au();SFX.click();rankScreen()}}
function startRun(){newRunState();MT.runs++;saveMeta();go()}
function go(){startLevel();SHOWN=null;closeOv();$("#hud").classList.add("on");banner(`第 ${R.lv+1} 关`,R.lv?`首领：${L.objs[L.objs.length-1].n}`:"左右拖动，选好门");bgm(["play","forest","sky"][R.lv%3]);
 if(!MT.hint){MT.hint=1;saveMeta();PAUSED=true;ov(`<div class="box hint"><h2>怎么玩</h2><p>手指在屏幕上<b>左右拖</b>，带着奶蛙穿过数字门。</p><p><span class="gd">蓝门</span>是好门（+、×），<span class="bd">红门</span>是坏门（−、÷）。</p>
  <p><b>奶猫</b>：过好门多拉几只　<b>奶鸡</b>：带大家飞过坑（1 只带 3 只）　<b>奶马</b>：打架一只顶两只</p><p>躲开刀片，打赢小队，终点打首领，剩下的奶蛙<b>叠罗汉</b>，叠得越高分越多。</p><button class="btn gold" id="hOk">开跑</button></div>`);$("#hOk").onclick=()=>{closeOv();PAUSED=false}}}
function banner(t,sub){const b=$("#banner");b.innerHTML=`<b>${t}</b><small>${sub||""}</small>`;b.classList.remove("on");void b.offsetWidth;b.classList.add("on")}
function levelClear(){if(!L||L.mode!=="clear")return;L.panelOff=1;R.lv++;if(R.lv>MT.bestLv)MT.bestLv=R.lv;saveMeta();upgradePick()}
const UPS=[
 {k:"start",n:"招兵奶蛙",img:"n2",r:"C",d:"每关开局多 5 只奶蛙",f:u=>u.start+=5},
 {k:"horse",n:"奶马队长",img:"hr",r:"C",d:"开局带 3 只奶马，打架一只顶两只",f:u=>u.horse+=3},
 {k:"chick",n:"奶鸡飞行队",img:"ck",r:"C",d:"开局带 3 只奶鸡，1 只能带 3 只飞过坑",f:u=>u.chick+=3},
 {k:"cat",n:"奶猫拉拉队",img:"ct",r:"C",d:"开局带 5 只奶猫，每过一道好门多来几只",f:u=>u.cat+=5},
 {k:"pb",n:"卖糖小奶鼠",img:"msj",r:"C",d:"+ 门多一半：+10 变成 +15",f:u=>u.pb+=1,max:3},
 {k:"stack",n:"叠罗汉大师",img:"i5",r:"C",d:"叠罗汉的倍数 ×1.2",f:u=>u.stack=+(u.stack*1.2).toFixed(3)},
 {k:"xb",n:"翻倍仙人",img:"v_sage",r:"R",d:"× 门再 +1：×2 变成 ×3",f:u=>u.xb+=1,max:2},
 {k:"boss",n:"不灭的斗士",img:"v_champ",r:"R",d:"打首领的伤害 +20%",f:u=>u.boss=+(u.boss+.2).toFixed(2)},
 {k:"shield",n:"盾斗士",img:"v_shielder",r:"R",d:"每关第一道坏门不算数",f:u=>u.shield+=1,max:2},
 {k:"blade",n:"铁皮骑士",img:"kn",r:"R",d:"刀片少砍一半",f:u=>u.blade=+(u.blade*.5).toFixed(3),max:2}];
const RAR={C:"普通",R:"稀有"};
function upgradePick(){const S=L.stack;const cnt={};for(const x of R.ups)cnt[x]=(cnt[x]||0)+1;const pool=UPS.filter(u=>!u.max||(cnt[u.k]||0)<u.max);const ch=[];while(ch.length<3&&pool.length){ch.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0])}
 ov(`<div class="upBox"><div class="upHead"><small>第 ${R.lv} 关</small><h2>过关！</h2><div class="upStat"><span>叠了<b>${S.n.toLocaleString()}</b>只</span><span>倍数<b>×${+S.mult.toFixed(2)}</b></span><span>得分<b class="cu" data-v="${S.gain}">0</b></span></div></div>
 <p class="upTip">挑一个伙伴，下一关开始帮你</p><div class="upRow">${ch.map((u,i)=>`<button class="upC" data-i="${i}" style="--d:${i*.08}s"><span class="rar r${u.r}">${RAR[u.r]}</span><div class="pc r${u.r}"><div class="pcIn"><i class="pcBg"></i><img src="img/${u.img}.webp"><b class="pcN">${u.n}</b><i class="pcShine"></i></div></div><small>${u.d}</small>${cnt[u.k]?`<em>已有 ${cnt[u.k]}</em>`:""}</button>`).join("")}</div></div>`,"up");
 countUp($(".upStat .cu"));
 $$(".upC").forEach(b=>b.onclick=()=>{const u=ch[+b.dataset.i];b.classList.add("pick");u.f(R.up);R.ups.push(u.k);SFX.win2();setTimeout(go,320)});window.__UPS=ch}
function countUp(el,ms=700){if(!el)return;const v=+el.dataset.v,t0=performance.now();const f=t=>{const k=Math.min(1,(t-t0)/ms);el.textContent=Math.round(v*(1-Math.pow(1-k,3))).toLocaleString();if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
function gameOver(){if(!L||L.mode!=="dead")return;$("#hud").classList.remove("on");const rec=R.score>MT.best;if(rec)MT.best=R.score;if(R.lv>MT.bestLv)MT.bestLv=R.lv;saveMeta();try{LB.submit(1,R.score)}catch(e){}
 ov(`<div class="overBox"><img class="ovPic" src="img/${L.objs[L.objs.length-1].img}.webp"><h2>奶蛙都跑没了</h2>
 <div class="ovScore"><small>这一局</small><b class="cu" data-v="${R.score}">0</b>${rec?`<i class="rec">新纪录！</i>`:`<em>最高 ${MT.best.toLocaleString()}</em>`}</div>
 <div class="ovStats"><span><small>走到</small><b>第 ${R.lv+1} 关</b></span><span><small>最多</small><b>${R.maxCrowd.toLocaleString()} 只</b></span><span><small>打倒首领</small><b>${R.bosses}</b></span><span><small>过的门</small><b>${R.gates}</b></span></div>
 <button class="btn gold big" id="oAgain">再来一次</button><button class="btn dark" id="oHome">回主页</button></div>`,"over");countUp($(".ovScore .cu"),900);
 $("#oAgain").onclick=()=>{SFX.click();startRun()};$("#oHome").onclick=()=>{SFX.click();titleScreen()}}
function pause(){if(!L)return;PAUSED=true;ov(`<div class="box"><h2>暂停</h2><button class="btn gold" id="pGo">继续</button><button class="btn dark" id="pSet">设置</button><button class="btn dark" id="pHome">回主页</button></div>`);
 $("#pGo").onclick=()=>{closeOv();PAUSED=false};$("#pSet").onclick=()=>settings(true);$("#pHome").onclick=()=>{PAUSED=false;titleScreen()}}
function settings(inGame){const draw=()=>{ov(`<div class="box"><h2>设置</h2><div class="setRow"><span>音乐</span><button class="btn sm ${MU.on?"gold":"dark"}" id="sMu">${MU.on?"开":"关"}</button></div><div class="setRow"><span>音效</span><button class="btn sm ${AU.on?"gold":"dark"}" id="sFx">${AU.on?"开":"关"}</button></div><button class="btn" id="sOk">好了</button></div>`);
  $("#sMu").onclick=()=>{au();muToggle();draw()};$("#sFx").onclick=()=>{AU.on=!AU.on;try{localStorage.setItem("ng-fx",JSON.stringify(AU.on))}catch(e){}draw()};$("#sOk").onclick=()=>{if(inGame)pause();else titleScreen()}};draw()}
try{if(JSON.parse(localStorage.getItem("ng-fx")||"true")===false)AU.on=false}catch(e){}

/* ---------- 拖动 ---------- */
let DRAG=null;
function bindInput(){const cv=$("#cv");const xOf=e=>{const s=$("#stage")._s||1;return e.clientX/s};
 cv.addEventListener("pointerdown",e=>{au();DRAG={x:xOf(e),tx:L?L.tx:0};cv.setPointerCapture&&cv.setPointerCapture(e.pointerId)});
 cv.addEventListener("pointermove",e=>{if(!DRAG||!L)return;L.tx=clamp(DRAG.tx+(xOf(e)-DRAG.x)/260,-.9,.9)});
 const up=()=>{DRAG=null};cv.addEventListener("pointerup",up);cv.addEventListener("pointercancel",up);
 addEventListener("keydown",e=>{if(!L)return;if(e.key==="ArrowLeft")L.tx=clamp(L.tx-.5,-.9,.9);if(e.key==="ArrowRight")L.tx=clamp(L.tx+.5,-.9,.9)})}

/* ---------- 测试用的自动驾驶：看前面最近的门，选结果更多的那边；躲刀片 ---------- */
function botStep(){if(!L||L.mode!=="run")return;const next=L.objs.filter(o=>!o.done&&o.z-L.d>-0.5&&o.z-L.d<40).sort((a,b)=>a.z-b.z);let tx=L.tx;
 const g=next.find(o=>o.type==="gates");if(g){const a={...L.c},b={...L.c};gateApply(g.L,a,true);gateApply(g.R,b,true);tx=power(a)>=power(b)?-.5:.5}
 const bl=next.find(o=>o.type==="blade"&&o.z-L.d<12);if(bl&&Math.abs(tx-bl.x)<bl.w+.25)tx=bl.x>0?bl.x-.7:bl.x+.7;
 L.tx=clamp(tx,-.9,.9)}

addEventListener("load",()=>{fit();CTX=$("#cv").getContext("2d");bindInput();$("#hPause").onclick=pause;loadImgs(()=>{titleScreen()});requestAnimationFrame(loop)});
