/* ===================== 数字门 · B站 Toy 排行榜 =====================
   1 号榜：最高分。B站单个分数最多 16,777,215：1600 万以内照实记，超过的部分按「万」记（名次照样按大小排）。
   不在 B站 里打开时自动跳过。 */
const TOY={timeout(p,ms){return Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(new Error("timeout")),ms))])}};
const LB={cache:{},T:16000000,
 ok(){return !!(window.toy&&toy.getRankList&&toy.submitScore)},
 enc(v){v=Math.max(0,Math.floor(+v||0));return v<=this.T?v:Math.min(16777215,this.T+Math.floor((v-this.T)/10000))},
 dec(e){e=+e||0;return e<=this.T?e:this.T+(e-this.T)*10000},
 fmt(v){v=+v||0;return v>=1e8?(Math.floor(v/1e6)/100).toFixed(2)+" 亿":v.toLocaleString()},
 NOTE:"小字：B站排行榜单个分数最多只能记到 1677 万（平台上限）。超过 1600 万的部分按「万」记，所以榜上的大分精确到万位。",
 submit(b,score){score=Math.floor(+score||0);if(score<=0||!this.ok())return;MT.lbPend=MT.lbPend||{};if(score>(MT.lbPend[b]||0))MT.lbPend[b]=score;saveMeta();
  TOY.timeout(toy.submitScore({board:b,score:this.enc(score)}),10000).then(()=>{if(MT.lbPend[b]<=score)delete MT.lbPend[b];saveMeta();this.cache={}}).catch(()=>{})},
 resend(){if(!this.ok())return;for(const b in (MT.lbPend||{}))this.submit(+b,MT.lbPend[b]);if(MT.best&&!MT.lbSync){MT.lbSync=1;this.submit(1,MT.best)}},
 async get(per){const k=per,c=this.cache[k];if(c&&Date.now()-c.t<60000)return c;const o={t:Date.now(),list:[],me:null};
  try{o.list=await TOY.timeout(toy.getRankList({board:1,period:per,limit:50}),8000)||[];o.me=toy.getMyRank?await TOY.timeout(toy.getMyRank({board:1,period:per}),8000).catch(()=>null):null}catch(e){o.err=1}if(!o.err)this.cache[k]=o;return o}};
const cleanName=s=>String(s||"奶蛙").replace(/[<>&"]/g,"").slice(0,12);
async function rankScreen(){let per="week";try{LB.resend()}catch(e){}
 const draw=async()=>{ov(`<div class="box rank"><h2>排行榜 · 最高分</h2><div class="rkTabs">${[["week","本周"],["all","总榜"]].map(([k,v])=>`<button class="btn sm ${k===per?"gold":"dark"}" data-p="${k}">${v}</button>`).join("")}</div>
  <p class="rkMe">我的最高分：<b>${LB.fmt(MT.best)}</b></p><div class="rkList" id="rkList">${LB.ok()?"<p>正在读取……</p>":"<p>在 B站 里打开游戏，就能看到全服排行榜。</p>"}</div><button class="btn" id="rkOk">关上</button></div>`);
  $$(".rkTabs [data-p]").forEach(b=>b.onclick=()=>{per=b.dataset.p;draw()});$("#rkOk").onclick=titleScreen;
  if(!LB.ok())return;const o=await LB.get(per);const el=$("#rkList");if(!el)return;if(o.err){el.innerHTML="<p>全服榜暂时连不上，稍后再试。</p>";return}
  el.innerHTML=(o.list.length?o.list.map((r,i)=>`<div class="rkRow"><b>${r.rank||i+1}</b><span>${cleanName(r.nickname)}</span><em>${LB.fmt(LB.dec(r.score))}</em></div>`).join(""):"<p>还没有人上榜，第一名就是你。</p>")+`<p class="rkNote">${LB.NOTE}</p>`};draw()}
addEventListener("load",()=>{setTimeout(()=>{try{LB.resend()}catch(e){}},3000)});
