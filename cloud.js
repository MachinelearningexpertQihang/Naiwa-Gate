/* ===================== 数字门 1.2.1 · B站 云存档 + 找回无尽最高分 =====================
   1.2 以前存档只放在手机本地，B站 更新版本时可能被清掉（玩家反馈「无尽分没了」）。
   1) 云存档：toy.getCloudStorage / toy.setCloudStorage（和奶蛙之塔同一套）。
      读到云端存档时「合并」而不是覆盖：数字取大、星级/成就/帽子取并集，空存档永远盖不掉云端。
   2) 从 B站 总榜读回自己的最高分：比本地高就补回来；有无尽成绩的玩家直接打开无尽模式。
   不在 B站 里时全部自动跳过。 */
const NGC={st:"off",last:"",busy:false,
 has(){return !!(window.toy&&toy.getCloudStorage&&toy.setCloudStorage)},
 async wait(){if(!document.querySelector('script[src*="toy-sdk"]'))return false;for(let i=0;i<60&&!window.toy;i++)await new Promise(r=>setTimeout(r,300));return !!window.toy},
 merge(a,b){/* 把 b 合进 a：数字取大，对象逐项合并，数组取并集，其他 a 没有才用 b */
  for(const k in b){const x=a[k],y=b[k];
   if(k==="endSave"){if(y&&y.t&&(!x||!x.t||y.t>x.t))a[k]=y;continue}/* 无尽存档整份比较新旧，不拆开合并 */
   if(typeof y==="number"&&typeof x==="number")a[k]=Math.max(x,y);
   else if(Array.isArray(y)){const s=Array.isArray(x)?x.slice():[];y.forEach(v=>{if(!s.some(w=>JSON.stringify(w)===JSON.stringify(v)))s.push(v)});a[k]=s}
   else if(y&&typeof y==="object"){if(!x||typeof x!=="object"||Array.isArray(x))a[k]={};this.merge(a[k],y)}
   else if(x===undefined||x===null)a[k]=y}
  return a},
 refresh(){try{if(!(typeof MU!=="undefined"&&MU.run)&&!$("#ov.on")&&typeof titleScreen==="function")titleScreen()}catch(e){}},
 pack(){return JSON.stringify(MT).replace(/[\u007f-￿]/g,c=>"\\u"+c.charCodeAt(0).toString(16).padStart(4,"0"))},
 async init(){if(this.st!=="off")return;this.st="wait";if(!await this.wait()||!this.has()){this.st="none";return}
  let got=false;
  for(let t=0;t<4&&!got;t++){try{const r=await TOY.timeout(toy.getCloudStorage(["ng_m"]),8000);const m=r&&r.ng_m?JSON.parse(r.ng_m):null;
    if(m&&m.n>0&&m.n<=60){const keys=[...Array(m.n)].map((_,i)=>"ng_"+i);const r2=await TOY.timeout(toy.getCloudStorage(keys),10000);const o=JSON.parse(keys.map(k=>(r2&&r2[k])||"").join(""));
     if(o&&typeof o==="object"){const before=JSON.stringify(MT);this.merge(MT,o);if(JSON.stringify(MT)!==before){saveMeta();this.refresh()}}}
    got=true}catch(e){await new Promise(r=>setTimeout(r,[2000,6000,15000,30000][t]))}}
  if(!got){this.st="none";return}
  this.st="on";await this.fromRank();this.up();
  setInterval(()=>this.up(),20000);document.addEventListener("visibilitychange",()=>{if(document.hidden)this.up()});addEventListener("pagehide",()=>this.up())},
 async fromRank(){/* B站 总榜上自己的最高分 → 补回本地；有成绩就打开无尽 */
  try{if(!toy.getMyRank)return;const me=await TOY.timeout(toy.getMyRank({board:1,period:"all"}),8000);const raw=me&&(typeof me.score==="number"?me.score:+me.score);
   const v=LB.dec(raw||0);if(!(v>0))return;let ch=0;
   if(v>(MT.best||0)){MT.best=v;ch=1}
   if(!MT.stars[1]){MT.stars[0]=Math.max(MT.stars[0]||0,1);MT.stars[1]=1;ch=1}
   MT.lbSync=1;if(ch){saveMeta();this.refresh();this.toast("已从 B站 排行榜找回你的无尽最高分 <b>"+LB.fmt(v)+"</b>")}}catch(e){}},
 toast(h){try{const d=document.createElement("div");d.className="ngcT";d.innerHTML=h;d.style.cssText="position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:9999;background:#fff6dd;color:#3a2418;border:3px solid #e8b04a;border-radius:14px;padding:10px 16px;font-size:15px;font-weight:700;box-shadow:0 6px 20px rgba(0,0,0,.3);max-width:86vw;text-align:center;pointer-events:none";document.body.appendChild(d);setTimeout(()=>d.remove(),3500)}catch(e){}},
 async up(){if(this.st!=="on"||this.busy)return;const s=this.pack();if(s===this.last)return;this.busy=true;
  try{const ch=[];for(let i=0;i<s.length;i+=1000)ch.push(s.slice(i,i+1000));if(ch.length>60)return;const items={};ch.forEach((c,i)=>items["ng_"+i]=c);items.ng_m=JSON.stringify({v:1,n:ch.length,t:Date.now()});
   await TOY.timeout(toy.setCloudStorage(items),10000);this.last=s}catch(e){}finally{this.busy=false}}};
addEventListener("load",()=>setTimeout(()=>NGC.init(),1200));
