/* ===================== 数字门 · B站 Toy 排行榜 =====================
   1 号榜：最高分。B站单个分数最多 16,777,215：1600 万以内照实记，超过的按对数压缩（名次照样按大小排）。
   不在 B站 里打开时自动跳过。 */
const TOY={timeout(p,ms){return Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))])}};
const LB={cache:{},T:16000000,S:95370,   /* 1.5：超过 1600 万改成按比例记（最高能记到约 2000 万亿），以前按「万」记最多只到 77.88 亿 */
 ok(){return !!(window.toy&&toy.getRankList&&toy.submitScore)},
 enc(v){v=Math.max(0,Math.floor(+v||0));if(v<=this.T)return v;return Math.min(16777214,this.T+Math.round(this.S*Math.log10(v/this.T)))},
 dec(e){e=Math.floor(+e||0);if(e<=this.T)return e;if(e>=16777215)return 7788150000;return Math.round(this.T*Math.pow(10,(e-this.T)/this.S))},
 fmt(v){v=+v||0;return v>=1e8?(Math.floor(v/1e6)/100).toFixed(2)+" 亿":v.toLocaleString()},
 NOTE:"小字：B站排行榜单个分数最多只能存到 1677 万（平台上限）。超过 1600 万的分数按比例压缩存，榜上显示的大分可能和实际差万分之一以内。1.5 以前的旧分数（最多 77.88 亿）会在你打出新纪录后自动更新。",
 submit(b,score){score=Math.floor(+score||0);if(score<=0||!this.ok())return;MT.lbPend=MT.lbPend||{};if(score>(MT.lbPend[b]||0))MT.lbPend[b]=score;saveMeta();
  TOY.timeout(toy.submitScore({board:b,score:this.enc(score)}),10000).then(()=>{if(MT.lbPend[b]<=score)delete MT.lbPend[b];saveMeta();this.cache={}}).catch(()=>{})},
 resend(){if(!this.ok())return;for(const b in (MT.lbPend||{}))this.submit(+b,MT.lbPend[b]);if(MT.best&&!MT.lbSync){MT.lbSync=1;this.submit(1,MT.best)}},
 async get(per){const k=per,c=this.cache[k];if(c&&Date.now()-c.t<60000)return c;const o={t:Date.now(),list:[],me:null};
  try{o.list=await TOY.timeout(toy.getRankList({board:1,period:per,limit:50}),8000)||[];o.me=toy.getMyRank?await TOY.timeout(toy.getMyRank({board:1,period:per}),8000).catch(()=>null):null}catch(e){o.err=1}if(!o.err)this.cache[k]=o;return o}};
const cleanName=s=>String(s||"奶蛙").replace(/[<>&"]/g,"").slice(0,12);
async function rankScreen(){let per="all";try{LB.resend()}catch(e){}
 const draw=async()=>{ov(`<div class="box rank"><h2>排行榜 · 最高分</h2><div class="rkTabs">${[["all","总榜"],["week","本周"]].map(([k,v])=>`<button class="btn sm ${k===per?"gold":"dark"}" data-p="${k}">${v}</button>`).join("")}</div>
  <p class="rkMe">我的最高分：<b>${LB.fmt(MT.best)}</b></p><div class="rkList" id="rkList">${LB.ok()?"<p>正在读取……</p>":"<p>在 B站 里打开游戏，就能看到全服排行榜。</p>"}</div><button class="btn" id="rkOk">关上</button></div>`);
  $$(".rkTabs [data-p]").forEach(b=>b.onclick=()=>{per=b.dataset.p;draw()});$("#rkOk").onclick=titleScreen;
  if(!LB.ok())return;const o=await LB.get(per);const el=$("#rkList");if(!el)return;if(o.err){el.innerHTML="<p>全服榜暂时连不上，稍后再试。</p>";return}
  el.innerHTML=(o.list.length?o.list.map((r,i)=>`<div class="rkRow"><b>${r.rank||i+1}</b><span>${cleanName(r.nickname)}</span><em>${LB.fmt(LB.dec(r.score))}</em></div>`).join(""):"<p>还没有人上榜，第一名就是你。</p>")+`<p class="rkNote">${LB.NOTE}</p>`};draw()}
addEventListener("load",()=>{setTimeout(()=>{try{LB.resend()}catch(e){}},3000)});
