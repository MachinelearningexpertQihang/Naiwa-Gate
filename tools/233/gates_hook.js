{const _go=go;go=function(){try{if(window.IAP233&&!IAP233.owned()&&!(R&&R.mode==="camp"&&R.lv<=1)){const a=arguments,t=this;IAP233.wall("start",()=>_go.apply(t,a),()=>{try{closeOv()}catch(e){}try{titleScreen()}catch(e){}});return}}catch(e){}return _go.apply(this,arguments)}}
/* 看广告复活：全军覆没时（「死神朋友」没救回来）弹窗，每关一次 */
{const _tr=tryRevive;tryRevive=function(){if(_tr.apply(this,arguments))return true;try{if(window.IAA233&&IAA233.supported()&&L&&!L.demo&&!window.__BOT&&!L.adRev&&total(L.c)<=0){L.adRev=1;PAUSED=true;
 IAA233.revive({desc:"奶蛙军团全军覆没了！",once:"每一关只有一次机会",ok:()=>{L.c.frog=Math.max(5,Math.round((L.bestN||10)*.05));if(L.clash&&L.clash.o){L.clash.o.done=1;L.clash.o.gone=1}L.clash=null;L.fast=1;if(L.mode!=="boss")L.mode="run";L.pops.push({t:0,txt:"看完广告，复活！",cls:"good",x:L.x});try{SFX.gold()}catch(e){}L.flash={c:"#ffffff",t:0};LAST=0;PAUSED=false},
  no:()=>{L.clash=null;L.mode="dead";try{SFX.lose()}catch(e){}LAST=0;PAUSED=false}});return true}}catch(e){}return false}}

/* 赞助支持：主页加一个「赞助支持我们」按钮（派对币，纯赞助） */
function _addSp(){try{const v=document.querySelector(".tBox .tVer");if(v&&window.IAP233&&!document.getElementById("tSpon")){const b=document.createElement("button");b.className="btn dark sm";b.id="tSpon";b.style.cssText="margin:8px auto 0;display:block";b.innerHTML="❤ 赞助支持我们";b.onclick=()=>{try{SFX.click()}catch(e){}IAP233.sponsor()};v.before(b)}}catch(e){}}
{const _t=titleScreen;titleScreen=function(){const r=_t.apply(this,arguments);_addSp();return r}}
setTimeout(_addSp,300);addEventListener("load",()=>setTimeout(_addSp,300));
