/* ===================== TapTap 激励视频：看广告复活一次 =====================
   和 233 包的 IAA233 同一套接口（复活钩子不用改）：support / supported / revive / bindBtn
   - 广告位在 TAP_CFG.ad 里按横竖屏填（TapTap 后台申请）；没填、不在 TapTap 里、广告出错 → 当作「不支持」
   - 不支持时：复活钩子走游戏原来的逻辑；抓奶蛙的复活按钮退回「免费复活」
   - 只有 onClose 回来 isEnded=true 才算看完 */
(function(){
const C=window.TAP_CFG||{};let ad=null,sup=null,busy=false,cb=null;
function unit(){const L=innerWidth>innerHeight;return(C.ad||{})[L?"landscape":"portrait"]||(C.ad||{}).any||""}
function init(){if(ad||sup===false)return;try{if(typeof tap==="undefined"||!tap.createRewardedVideoAd||!unit()){sup=false;return}
 ad=tap.createRewardedVideoAd({adUnitId:unit(),orientation:innerWidth>innerHeight?"landscape":"portrait"});
 ad.onLoad(()=>{sup=true});ad.onError(()=>{if(sup===null)sup=false});
 ad.onClose(r=>{const f=cb;cb=null;busy=false;f&&f(r&&r.isEnded?"ok":"close")});
 ad.load().then(()=>{sup=true}).catch(()=>{if(sup===null)sup=false})}catch(e){sup=false}}
setTimeout(init,800);
function support(){init();return new Promise(res=>{const t0=Date.now();(function w(){if(sup!==null)return res(sup);if(Date.now()-t0>4000)return res(false);setTimeout(w,150)})()})}
function play(){return new Promise(res=>{if(busy||!ad)return res(busy?"busy":"err");busy=true;cb=res;
 ad.show().catch(()=>ad.load().then(()=>ad.show()).catch(()=>{busy=false;cb=null;res("err")}))})}
const why=v=>v==="close"?"广告没看完，这次没有复活":v==="busy"?"广告正在播放":"广告暂时加载不出来，可以再试一次";
const toast=t=>{try{window.IAP233&&IAP233._toast(t)}catch(e){}};
function bindBtn(b,ok,label){if(!b)return;const L=label||"▶ 观看激励视频复活";const old=b.textContent;
 support().then(s=>{if(!b.isConnected)return;if(!s){b.textContent=old;b.disabled=false;b.onclick=()=>{try{ok()}catch(e){}};return}
  b.textContent=L;b.disabled=false;b.onclick=async()=>{if(b.disabled)return;b.disabled=true;b.textContent="广告加载中…";const v=await play();
   if(v==="ok"){try{ok()}catch(e){}return}b.disabled=false;b.textContent=L;toast(why(v))}})}
async function revive(o){const s=await support();if(!s){try{o.no&&o.no()}catch(e){}return}
 try{window.IAP233&&IAP233._css()}catch(e){}
 const host=C.root&&document.querySelector(C.root)||document.body;const d=document.createElement("div");d.className="i233 w a"+(C.root?" st":"");
 d.innerHTML=`<div class="ib" role="dialog" aria-modal="true"><div class="iq">奶蛙工作室</div><h3>${o.head||"要复活吗？"}</h3>
  <p class="id">${o.desc||""}<br>看完一段<b>激励视频</b>就能复活，${o.once||"这一局只有一次机会"}。</p>
  <button class="ig" type="button">▶ 观看激励视频复活</button><button class="in" type="button">不用了</button><p class="is" aria-live="polite"></p></div>`;
 host.appendChild(d);const go=d.querySelector(".ig"),no=d.querySelector(".in"),st=d.querySelector(".is");
 no.onclick=()=>{if(busy)return;d.remove();try{o.no&&o.no()}catch(e){}};
 go.onclick=async()=>{if(busy)return;go.disabled=true;no.disabled=true;go.textContent="广告加载中…";st.textContent="";const v=await play();go.disabled=false;no.disabled=false;go.textContent="▶ 观看激励视频复活";
  if(v==="ok"){d.remove();try{o.ok&&o.ok()}catch(e){}toast("复活成功！");return}st.textContent=why(v)}}
/* 通用：看完一段激励视频拿奖励（推币机：补奶蛙币）。o={head,desc,btn,ok,no,nosup} */
async function reward(o){const s=await support();if(!s){try{window.IAP233&&IAP233._toast(o.nosup||"当前环境暂时看不了广告")}catch(e){}try{o.no&&o.no()}catch(e){}return}
 try{window.IAP233&&IAP233._css()}catch(e){}const L=o.btn||"▶ 观看激励视频";
 const host=C.root&&document.querySelector(C.root)||document.body;const d=document.createElement("div");d.className="i233 w a"+(C.root?" st":"");
 d.innerHTML=`<div class="ib" role="dialog" aria-modal="true"><div class="iq">奶蛙工作室</div><h3>${o.head||"看广告领奖励"}</h3><p class="id">${o.desc||""}</p>
  <button class="ig" type="button">${L}</button><button class="in" type="button">${o.cancel||"不用了"}</button><p class="is" aria-live="polite"></p></div>`;
 host.appendChild(d);const go=d.querySelector(".ig"),no=d.querySelector(".in"),st=d.querySelector(".is");
 no.onclick=()=>{if(busy)return;d.remove();try{o.no&&o.no()}catch(e){}};
 go.onclick=async()=>{if(busy)return;go.disabled=true;no.disabled=true;go.textContent="广告加载中…";st.textContent="";const v=await play();go.disabled=false;no.disabled=false;go.textContent=L;
  if(v==="ok"){d.remove();try{o.ok&&o.ok()}catch(e){}return}st.textContent=v==="close"||v==="skip"?"广告没看完，这次没有奖励":v==="busy"?"广告正在播放":"广告暂时加载不出来，可以再试一次"}}
window.IAA233={support,revive,bindBtn,reward,supported:()=>sup===true};
})();
