/* ===================== 数字门 1.3 · 无尽随时退出 =====================
   - 无尽：每一关开头自动存一份（第几关、分数、伙伴卡和 buff）。回主页、切后台、关掉游戏都不怕，
     下次点「无尽模式」可以选「继续第 N 关」或「重新开始」。存档跟着云存档走。
   - 随时退出都有分：回主页、切后台、关游戏时，这一局的分数都会记进最高分和排行榜。
   - 打的过程中一超过最高分，马上写进存档（闪退也不丢）。
   - 每日挑战不能存档继续：中途退出就算用掉这一次，分数照样记上。 */
const ENDV={
 get(){const s=MT.endSave;if(!s||!s.r||!(s.t>(MT.endDone||0)))return null;return s},
 put(){MT.endSave={t:Date.now(),r:JSON.parse(JSON.stringify(R))};saveMeta()},
 drop(){const s=MT.endSave;MT.endDone=Math.max(MT.endDone||0,s&&s.t||0,1);delete MT.endSave;saveMeta()},
 live(){return !!(R&&L&&L.mode!=="dead"&&(R.mode==="endless"||R.mode==="daily"))}};
/* 把这一局现在的分数记下来（最高分 + 排行榜）。重复调用没关系：只会往高了记 */
function runRecord(sc){if(!R)return;sc=Math.floor(sc==null?R.score||0:sc);
 if(R.mode==="daily"){const D=dailyInfo();if(sc>D.best)D.best=sc;try{LB.submit(3,sc)}catch(e){}}
 else if(R.mode==="endless"){if(sc>(MT.best||0))MT.best=sc;try{LB.submit(1,sc)}catch(e){}}
 else return;
 if(R.lv>(MT.bestLv||0))MT.bestLv=R.lv;saveMeta()}
/* 每关开头存档（只存无尽） */
{const _go=go;go=function(){try{if(R&&R.mode==="endless")ENDV.put()}catch(e){}return _go.apply(this,arguments)}}
/* 奶蛙跑没了：这一局正常结束，存档作废 */
{const _o=gameOver;gameOver=function(){try{if(L&&L.mode==="dead"&&R&&R.mode==="endless"&&MT.endSave)ENDV.drop()}catch(e){}return _o.apply(this,arguments)}}
/* 打到新高马上写进存档 */
setInterval(()=>{try{if(!ENDV.live())return;const sc=Math.floor(R.score||0);
 if(R.mode==="endless"&&sc>(MT.best||0)){MT.best=sc;saveMeta()}
 else if(R.mode==="daily"){const D=dailyInfo();if(sc>D.best){D.best=sc;saveMeta()}}}catch(e){}},1000);
/* 切后台、关游戏：分数上排行榜 */
const endHide=()=>{try{if(ENDV.live())runRecord()}catch(e){}};
document.addEventListener("visibilitychange",()=>{if(document.hidden)endHide()});addEventListener("pagehide",endHide);
/* 暂停 → 回主页：先问一句 */
{const _p=pause;pause=function(){const r=_p.apply(this,arguments);try{const b=$("#pHome");if(b&&R&&(R.mode==="endless"||R.mode==="daily"))b.onclick=()=>{SFX.click();endAsk()}}catch(e){}return r}}
function endAsk(){const sc=Math.floor(R.score||0),n=R.lv+1;
 if(R.mode==="daily"){ov(`<div class="box endAsk"><h2>结束这次挑战？</h2><p>现在 <b>${sc.toLocaleString()}</b> 分。回主页会结束这一次每日挑战，分数会记下来。</p>
   <button class="btn gold" id="eBack">接着玩</button><button class="btn dark" id="eEnd">结束并记分</button></div>`);
  $("#eBack").onclick=()=>{SFX.click();pause()};$("#eEnd").onclick=()=>{SFX.click();runRecord();PAUSED=false;titleScreen()};return}
 const s=ENDV.get();const ss=s?Math.floor(s.r.score||0):0;
 ov(`<div class="box endAsk"><h2>要回主页吗？</h2><p>这一局打到第 <b>${n}</b> 关，现在 <b>${sc.toLocaleString()}</b> 分，这个分数会先记下来。</p>
  <p class="eTip">「先存着」：下次点无尽模式，从第 ${n} 关开头接着打（${ss.toLocaleString()} 分）。</p>
  <button class="btn gold" id="eKeep">先存着，下次继续</button><button class="btn dark" id="eEnd">结束并记分</button><button class="btn dark" id="eBack">接着玩</button></div>`);
 $("#eKeep").onclick=()=>{SFX.click();runRecord();PAUSED=false;titleScreen();endToast(`已存档：下次从第 ${n} 关继续`)};
 $("#eEnd").onclick=()=>{SFX.click();runRecord();ENDV.drop();PAUSED=false;titleScreen();endToast(`这一局结束，记下 ${sc.toLocaleString()} 分`)};
 $("#eBack").onclick=()=>{SFX.click();pause()}}
/* 点「无尽模式」：有存档就问继续还是重新开始 */
{const _s=startEndless;startEndless=function(){const s=ENDV.get();if(!s)return _s.apply(this,arguments);const a=arguments,t=this;
 const n=(s.r.lv||0)+1,sc=Math.floor(s.r.score||0);
 ov(`<div class="box endAsk"><h2>无尽模式</h2><p>上次打到第 <b>${n}</b> 关，<b>${sc.toLocaleString()}</b> 分。</p>
  <button class="btn gold big" id="eCont">继续第 ${n} 关（${sc.toLocaleString()} 分）</button><button class="btn dark" id="eNew">重新开始</button><button class="btn dark" id="eX">返回</button></div>`);
 $("#eCont").onclick=()=>{SFX.click();R=JSON.parse(JSON.stringify(s.r));R.up=Object.assign(UP0(),R.up||{});R.ups=R.ups||[];RND=Math.random;go()};
 $("#eNew").onclick=()=>{SFX.click();const keep=R;R=s.r;runRecord(sc);R=keep;ENDV.drop();_s.apply(t,a)};
 $("#eX").onclick=()=>{SFX.click();closeOv()}}}
function endToast(h){try{const d=document.createElement("div");d.innerHTML=h;d.style.cssText="position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:9999;background:#fff6dd;color:#3a2418;border:3px solid #e8b04a;border-radius:14px;padding:10px 16px;font-size:15px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.3);max-width:86vw;text-align:center;pointer-events:none";document.body.appendChild(d);setTimeout(()=>d.remove(),2600)}catch(e){}}

/* 1.5：不再强制关注才能玩。每局第一次全军覆没时，B站里弹「关注 UP 主，免费复活一次」（已关注的直接送） */
{const _tr=tryRevive;tryRevive=function(){if(_tr.apply(this,arguments))return true;
 try{if(window.FOLLOW_REV&&R&&!R.fRev&&L&&!L.demo&&!window.__BOT&&total(L.c)<=0){R.fRev=1;if(L.clash&&L.clash.o){L.clash.o.done=1;L.clash.o.gone=1}L.clash=null;L.fast=1;PAUSED=true;
  const ok=FOLLOW_REV.offer({what:"复活",ok:()=>{L.c.frog=Math.max(8,Math.round((L.bestN||10)*.1));if(L.mode!=="boss")L.mode="run";L.pops.push({t:0,txt:"关注福利，复活！",cls:"good",x:L.x});try{SFX.gold()}catch(e){}L.flash={c:"#ffffff",t:0};LAST=0;PAUSED=false},
   no:()=>{L.mode="dead";try{SFX.lose()}catch(e){}LAST=0;PAUSED=false}});
  if(ok)return true;PAUSED=false}}catch(e){}return false}}
