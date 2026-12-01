/* ===================== 数字门 · 成就、帽子、每日挑战、排行榜、分享图 ===================== */

/* ---------- 帽子：像素画（每格一个颜色字母，"." 透明），描边自动加 ---------- */
const HAT_PAL={Y:"#f6dc8e",y:"#d9ad4f",r:"#e05a4a",R:"#c0406a",w:"#ffffff",W:"#d8dde4",c:"#ff8fb1",b:"#2f8cff",g:"#ffc83d",G:"#c98a10",
 s:"#c8d0da",S:"#8c96a3",k:"#140d0a",p:"#8a5cf0",P:"#5a34b0",n:"#2e2436",N:"#4a3d56",L:"#7bd06b",l:"#4e9a3e",o:"#8a5a2a",e:"#55c8ff"};
const HATS={
 leaf:{n:"叶子帽",g:["...lo...","..LLLL..",".LLlLLL.","LLLlLLLL",".LLLlLL."],w:.95,dy:.06},
 straw:{n:"草帽",g:["....YYYYYYYY....","...YyyyyyyyyY...","...rrrrrrrrrr...","YYYYYYYYYYYYYYYY","yyyyyyyyyyyyyyyy",".yyyyyyyyyyyyyy."],w:1.7,dy:.07},
 party:{n:"派对帽",g:["...ww...","...cc...","..cbcc..","..ccbc..",".cbccbc.",".ccbccc.","cbccbccb","gggggggg"],w:.85,dy:.04},
 bow:{n:"蝴蝶结",g:["cc....cc","cccwwccc","ccccRccc","cccRRccc","ccc..ccc","cc....cc"],w:.9,dy:.07},
 chef:{n:"厨师帽",g:[".ww.www.ww.","wwwwwwwwwww","wwwwwwwwwww",".wwwwwwwww.",".WWWWWWWWW.",".wwwwwwwww.",".wwwwwwwww."],w:1.1,dy:.06},
 knight:{n:"骑士头盔",g:["....rrr.....","...rrrr.....","..ssssssss..",".ssSsssssss.",".ssssssssss.",".kkkkkkkkkk.",".ssssssssss.",".sSssssssSs.","..ssssssss.."],w:1.25,dy:.2},
 tophat:{n:"礼帽",g:["..nnnnnnnn..","..nNnnnnnn..","..nNnnnnnn..","..nnnnnnnn..","..rrrrrrrr..","..nnnnnnnn..","nnnnnnnnnnnn",".nnnnnnnnnn."],w:1.3,dy:.06},
 wizard:{n:"魔法帽",g:[".......pp...","......ppp...",".....pppp...","....ppgpp...","....ppppp...","...pppppp...","...ppgpppp..","..ppppppppp.","..ppppgpppp.","GGGGGGGGGGGG","pppppppppppp"],w:1.35,dy:.07},
 halo:{n:"光环",g:[".gggggggggg.","gG........Gg","gG........Gg",".gggggggggg."],w:1.15,dy:-.04},
 crown:{n:"皇冠",g:["g....g....g","gg..ggg..gg","ggg.ggg.ggg","ggggggggggg","grgggbgggrg","ggggggggggg","GGGGGGGGGGG"],w:1.1,dy:.06}};

/* ---------- 成就 ---------- */
const ACH=[
 {k:"c_first",n:"第一步",d:"第一次过关",hat:"leaf"},
 ...WORLDS.map((w,i)=>({k:"c_w"+(i+1),n:"征服"+w.n,d:`通关世界 ${i+1}「${w.n}」`,hat:{0:"straw",3:"knight",5:"wizard",6:"crown"}[i]})),
 {k:"c_star",n:"满天星",d:"闯关拿满 84 颗星",hat:"halo"},
 {k:"n_1k",n:"千蛙过境",d:"队伍到 1,000 只"},
 {k:"n_10k",n:"万蛙朝宗",d:"队伍到 10,000 只",hat:"tophat"},
 {k:"n_100k",n:"奶蛙海洋",d:"队伍到 100,000 只"},
 {k:"n_last",n:"最后的奶蛙",d:"只剩 1 只奶蛙还过关了"},
 {k:"g_100",n:"门门精通",d:"一局里过 100 道门"},
 {k:"g_combo10",n:"连对十次",d:"连续 10 道好门",hat:"party"},
 {k:"g_combo20",n:"选门大师",d:"连续 20 道好门"},
 {k:"g_q3",n:"开盲盒大吉",d:"问号门开出 ×3"},
 {k:"g_coin2",n:"欧皇奶蛙",d:"硬币连续两次正面"},
 {k:"e_rain",n:"接蛙达人",d:"一次奶蛙雨全接住（9 只）",hat:"bow"},
 {k:"e_sprint",n:"溜了溜了",d:"冲刺甩掉背后偷袭"},
 {k:"e_back",n:"回马枪",d:"回头打赢背后偷袭"},
 {k:"e_gold",n:"黄金矿工",d:"一次黄金时间里过 4 道门"},
 {k:"e_chest",n:"开箱狂魔",d:"累计开 10 个宝箱"},
 {k:"b_all",n:"首领收集家",d:"7 个首领都打倒过"},
 {k:"b_dodge",n:"一根毛都没碰到",d:"躲开首领的每一次技能（至少 2 次）打倒它"},
 {k:"s_15",n:"通天罗汉",d:"叠罗汉叠到 ×15（1,600 只）",hat:"chef"},
 {k:"s_gold",n:"金奶蛙回家",d:"把金奶蛙带到终点"},
 {k:"s_gold5",n:"点蛙成金",d:"累计 5 次把金奶蛙带到终点"},
 {k:"x_10",n:"无尽十关",d:"无尽模式打到第 10 关"},
 {k:"x_30",n:"无尽三十关",d:"无尽模式打到第 30 关"},
 {k:"d_1",n:"每日打卡",d:"玩一次每日挑战"},
 {k:"f_hammer",n:"锤子专业户",d:"被大锤砸 10 次"},
 {k:"f_mud",n:"泥里打滚的奶蛙",d:"掉进泥潭 10 次"},
 {k:"f_tails",n:"赌狗奶蛙",d:"硬币反面砍半 5 次"},
 {k:"f_share",n:"晒一晒",d:"分享一次战绩"}];
MT.ach=MT.ach||{};MT.st=MT.st||{};MT.bk=MT.bk||[];if(MT.hat===undefined)MT.hat=null;
HAT_ON=MT.hat;
const hatsOwned=()=>ACH.filter(a=>a.hat&&MT.ach[a.k]).map(a=>a.hat);
const achCount=()=>ACH.filter(a=>MT.ach[a.k]).length;
const AQ=[];let AQT=0;
function achGive(k){if(MT.ach[k])return;const a=ACH.find(x=>x.k===k);if(!a)return;MT.ach[k]=Date.now();
 if(a.hat&&!MT.hat){MT.hat=a.hat;HAT_ON=a.hat}saveMeta();AQ.push(a);if(!AQT)achNext()}
function achNext(){const a=AQ.shift();const el=$("#achT");if(!a||!el){AQT=0;return}
 el.innerHTML=`<i>★</i><div><small>解锁成就</small><b>${a.n}</b>${a.hat?`<em>得到帽子：${HATS[a.hat].n}${MT.hat===a.hat?"（已戴上）":""}</em>`:`<em>${a.d}</em>`}</div>`;
 el.classList.remove("on");void el.offsetWidth;el.classList.add("on");try{sx("levelup",.55,1.5);tone(1047,.12,"triangle",.07);tone(1319,.18,"triangle",.07,null,.1)}catch(e){}
 AQT=setTimeout(achNext,2800)}
const st=(k,n=1)=>(MT.st[k]=(MT.st[k]||0)+n);
/* 游戏里的事件 → 成就 */
function achOn(k,a){if(!L||L.demo||!R)return;
 if(k==="stackDone"){if(R.mode==="camp")achGive("c_first");if(a.n===1)achGive("n_last");if(a.n>=1600)achGive("s_15")}
 else if(k==="goldHome"){const n=st("gold");achGive("s_gold");if(n>=5)achGive("s_gold5")}
 else if(k==="gate"){if(R.gates>=100)achGive("g_100");if(a.q&&a.q.op==="x")achGive("g_q3");if(a.gold&&a.good){L.gg=(L.gg||0)+1;if(L.gg>=4)achGive("e_gold")}}
 else if(k==="combo"){if(a>=10)achGive("g_combo10");if(a>=20)achGive("g_combo20")}
 else if(k==="coin"){if(a){if(st("hs")>=2)achGive("g_coin2")}else{MT.st.hs=0;if(st("tails")>=5)achGive("f_tails")}}
 else if(k==="drop"){L.drops=(L.drops||0)+1;if(L.drops>=9)achGive("e_rain")}
 else if(k==="escaped")achGive("e_sprint");
 else if(k==="fightWin"){if(a.back)achGive("e_back")}
 else if(k==="chest"){if(st("chest")>=10)achGive("e_chest")}
 else if(k==="skill"){L.skN=(L.skN||0)+1;L.skHit=(L.skHit||0)+a.hit}
 else if(k==="bossDown"){if(!a.mini){if(!MT.bk.includes(a.bi))MT.bk.push(a.bi);if(MT.bk.length>=7)achGive("b_all");if((L.skN||0)>=2&&!L.skHit)achGive("b_dodge");L.skN=0;L.skHit=0}}
 else if(k==="hammerHit"){if(st("hammer")>=10)achGive("f_hammer")}
 else if(k==="mudHit"){if(st("mud")>=10)achGive("f_mud")}
 saveMeta()}
{const _h=evHook;evHook=function(k,a,b){_h(k,a,b);try{achOn(k,a,b)}catch(e){}}}
setInterval(()=>{if(!R||!L||L.demo)return;const m=R.maxCrowd;if(m>(MT.maxCrowd||0)){MT.maxCrowd=m;saveMeta()}if(m>=1000)achGive("n_1k");if(m>=10000)achGive("n_10k");if(m>=100000)achGive("n_100k")},800);
/* 过关时：世界通关、满星、无尽关数、星星榜 */
{const _c=levelClear;levelClear=function(){const mode=R&&R.mode,lv=R&&R.lv;_c();if(!R)return;
 if(mode==="camp"){if(subOf(lv)===LV_PER-1)achGive("c_w"+(worldOf(lv)+1));if(starSum()>=CAMP_N*3)achGive("c_star");try{LB.submit(2,starSum())}catch(e){}}
 else{achGive("c_first");if(R.lv>=10)achGive("x_10");if(R.lv>=30)achGive("x_30")}}}

/* ---------- 成就墙 + 衣柜 ---------- */
function achScreen(tab){tab=tab||"a";const own=hatsOwned();
 ov(`<div class="map ach"><div class="mapTop pan"><button class="btn dark sm" id="aBack">返回</button><b>成就 ${achCount()} / ${ACH.length}</b><span>帽子 ${own.length}</span></div>
 <div class="aTabs"><button class="btn sm ${tab==="a"?"gold":"dark"}" data-t="a">成就</button><button class="btn sm ${tab==="h"?"gold":"dark"}" data-t="h">帽子</button><button class="btn sm" id="aShare">晒战绩</button></div>
 <div class="mapList" id="aList">${tab==="a"?ACH.map(a=>`<div class="aRow pan${MT.ach[a.k]?" got":""}"><i>${MT.ach[a.k]?"★":"?"}</i><div><b>${a.n}</b><small>${a.d}</small></div>${a.hat?`<span class="aHat" data-h="${a.hat}"></span>`:""}</div>`).join("")
  :`<div class="hGrid"><button class="hC${!MT.hat?" on":""}" data-h=""><span class="hPv" data-h=""></span><b>不戴</b></button>${Object.keys(HATS).map(h=>{const a=ACH.find(x=>x.hat===h),ok=own.includes(h);return `<button class="hC${MT.hat===h?" on":""}${ok?"":" lock"}" data-h="${h}" ${ok?"":"disabled"}><span class="hPv" data-h="${h}"></span><b>${HATS[h].n}</b><small>${ok?(MT.hat===h?"戴着":"点一下戴上"):"完成「"+a.n+"」"}</small></button>`}).join("")}</div>`}</div></div>`,"map");
 $("#aBack").onclick=()=>{SFX.click();titleScreen()};$("#aShare").onclick=()=>{SFX.click();sharePoster("ach")};
 $$(".aTabs [data-t]").forEach(b=>b.onclick=()=>{SFX.click();achScreen(b.dataset.t)});
 $$(".hC").forEach(b=>b.onclick=()=>{if(b.disabled)return;MT.hat=b.dataset.h||null;HAT_ON=MT.hat;saveMeta();SFX.win2();achScreen("h")});
 // 帽子预览：直接画在小画布上
 $$(".aHat,.hPv").forEach(el=>{const h=el.dataset.h;const c=document.createElement("canvas");const big=el.classList.contains("hPv");c.width=c.height=big?120:72;const g=c.getContext("2d");g.imageSmoothingEnabled=false;
  const sp=sprite("nw");const lock=!hatsOwned().includes(h)&&h;if(sp)g.drawImage(sp,0,c.height*.12,c.width,c.height);if(h)drawHat(g,"nw",0,c.height*.12,c.width,h);
  if(lock){g.globalCompositeOperation="source-atop";g.fillStyle="rgba(20,13,10,.85)";g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation="source-over"}el.appendChild(c)})}

/* ---------- 每日挑战：全服同一张图，一天 3 次，3 号榜（日榜） ---------- */
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const dailySeed=()=>+today().replace(/-/g,"")*7919%2147483647;
const DAILY_N=3;
function dailyInfo(){if(!MT.daily||MT.daily.d!==today())MT.daily={d:today(),n:0,best:0};return MT.daily}
function startDaily(){const D=dailyInfo();if(D.n>=DAILY_N)return;D.n++;saveMeta();newRunState("daily",null,dailySeed());achGive("d_1");go()}
function dailyBox(){const D=dailyInfo(),left=DAILY_N-D.n;
 ov(`<div class="box"><h2>每日挑战</h2><p>今天（${D.d}）全服打<b>同一张图、同一组事件</b>。</p><p>一天能打 <b>${DAILY_N}</b> 次，算最好的一次，冲<b>今日排行榜</b>。</p>
 <div class="ovStats"><span><small>今天最好</small><b>${D.best.toLocaleString()}</b></span><span><small>还能打</small><b>${left} 次</b></span></div>
 <button class="btn gold big" id="dGo" ${left?"":"disabled"}>${left?"开打":"明天再来"}</button><button class="btn dark" id="dBack">返回</button></div>`);
 $("#dGo").onclick=()=>{if(!left)return;SFX.click();startDaily()};$("#dBack").onclick=()=>{SFX.click();titleScreen()}}

/* ---------- 排行榜：1 无尽最高分 / 2 闯关星星 / 3 每日挑战 ---------- */
const BOARDS={1:{n:"无尽",pers:[["week","本周"],["all","总榜"]],me:()=>LB.fmt(MT.best),unit:""},2:{n:"星星",pers:[["all","总榜"]],me:()=>"★ "+starSum(),unit:"★ "},3:{n:"每日",pers:[["day","今日"]],me:()=>dailyInfo().best.toLocaleString(),unit:""}};
LB.get2=async function(b,per){const k=b+per,c=this.cache[k];if(c&&Date.now()-c.t<60000)return c;const o={t:Date.now(),list:[],me:null};
 try{o.list=await TOY.timeout(toy.getRankList({board:b,period:per,limit:50}),8000)||[];o.me=toy.getMyRank?await TOY.timeout(toy.getMyRank({board:b,period:per}),8000).catch(()=>null):null}catch(e){o.err=1}if(!o.err)this.cache[k]=o;return o};
rankScreen=async function(board){board=board||1;let per=BOARDS[board].pers[0][0];try{LB.resend();if(starSum()&&!MT.lb2){MT.lb2=1;LB.submit(2,starSum())}}catch(e){}
 const draw=async()=>{const B=BOARDS[board];ov(`<div class="box rank"><h2>排行榜</h2><div class="rkTabs">${Object.keys(BOARDS).map(k=>`<button class="btn sm ${+k===board?"gold":"dark"}" data-b="${k}">${BOARDS[k].n}</button>`).join("")}</div>
  ${B.pers.length>1?`<div class="rkTabs rkPer">${B.pers.map(([k,v])=>`<button class="btn sm ${k===per?"":"dark"}" data-p="${k}">${v}</button>`).join("")}</div>`:""}
  <p class="rkMe">我的：<b>${B.me()}</b></p><div class="rkList" id="rkList">${LB.ok()?"<p>正在读取……</p>":"<p>在 B站 里打开游戏，就能看到全服排行榜。</p>"}</div><button class="btn" id="rkOk">关上</button></div>`);
  $$(".rkTabs [data-b]").forEach(b=>b.onclick=()=>{board=+b.dataset.b;per=BOARDS[board].pers[0][0];SFX.click();draw()});$$(".rkTabs [data-p]").forEach(b=>b.onclick=()=>{per=b.dataset.p;draw()});$("#rkOk").onclick=titleScreen;
  if(!LB.ok())return;const o=await LB.get2(board,per);const el=$("#rkList");if(!el)return;if(o.err){el.innerHTML="<p>全服榜暂时连不上，稍后再试。</p>";return}
  el.innerHTML=(o.list.length?o.list.map((r,i)=>`<div class="rkRow"><b>${r.rank||i+1}</b><span>${cleanName(r.nickname)}</span><em>${B.unit}${board===2?r.score:LB.fmt(LB.dec(r.score))}</em></div>`).join(""):"<p>还没有人上榜，第一名就是你。</p>")+(board===1?`<p class="rkNote">${LB.NOTE}</p>`:"")};draw()};

/* ---------- 分享图：我的奶蛙军团 ---------- */
async function sharePoster(from,ret){const P=document.createElement("canvas");P.width=720;P.height=1280;const g=P.getContext("2d");g.imageSmoothingEnabled=false;
 const bgk="bg_"+(L&&!L.demo?L.bg:"sky");const im=IMGS[bgk];g.fillStyle=INK;g.fillRect(0,0,720,1280);
 if(im&&im.width){const s=Math.max(720/im.width,1280/im.height);g.drawImage(im,(720-im.width*s)/2,(1280-im.height*s)/2,im.width*s,im.height*s)}
 g.fillStyle="rgba(10,4,8,.45)";g.fillRect(0,0,720,1280);
 ptext(g,"奶蛙工作室 出品",360,110,26,"#fff4e0",INK);ptext(g,"我的奶蛙军团",360,200,84,GOLD,"#7a4a00");
 // 一堆戴帽子的奶蛙
 const pile=BLOB.slice(0,26).slice().sort((a,b)=>a[1]-b[1]);const fam=["horse","chick","cat","frog","frog","frog"];
 g.fillStyle="rgba(0,0,0,.35)";g.beginPath();g.ellipse(360,560,230,60,0,0,7);g.fill();
 pile.forEach(([dx,dy,i])=>{const k=fam[i%fam.length];const sp=sprite(FAM[k].img);if(sp){const sz=k==="horse"?120:104;g.drawImage(sp,360+dx*1.5-sz/2,540+dy*1.4-sz,sz,sz);if(MT.hat)drawHat(g,FAM[k].img,360+dx*1.5-sz/2,540+dy*1.4-sz,sz,MT.hat)}});
 // 数据牌
 const rows=[];if(from==="run"&&R){rows.push([R.mode==="daily"?"每日挑战":"无尽模式",R.score.toLocaleString()+" 分"]);rows.push(["走到",`第 ${R.lv+1} 关`]);rows.push(["队伍最多",R.maxCrowd.toLocaleString()+" 只"])}
 else{rows.push(["无尽最高",(MT.best||0).toLocaleString()+" 分"]);rows.push(["队伍最多",(MT.maxCrowd||0).toLocaleString()+" 只"])}
 rows.push(["闯关星星",`★ ${starSum()} / ${CAMP_N*3}`]);rows.push(["成就",`${achCount()} / ${ACH.length}`]);
 const py=640,ph=70+rows.length*76;bevel(g,70,py,580,ph,"#2c1e15","#7a5530","#1a120c",8);
 rows.forEach(([a,b],i)=>{const y=py+80+i*76;ptext(g,a,110,y,34,"#fff4e0",INK,"left");ptext(g,b,610,y,40,GOLD,INK,"right")});
 // 二维码
 const qy=py+ph+40;let qr=null;try{if(window.toy&&toy.getQrCode){const q=await TOY.timeout(toy.getQrCode({size:220}),4000);qr=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=q.base64})}}catch(e){}
 if(qr){bevel(g,70,qy,200,200,"#fff","#fff","#fff",6);g.drawImage(qr,76,qy+6,188,188);ptext(g,"扫码一起",300,qy+80,40,"#fff",INK,"left");ptext(g,"带奶蛙闯数字门",300,qy+140,40,GOLD,INK,"left")}
 else{ptext(g,"B站搜「数字门 奶蛙军团」",360,qy+80,38,GOLD,INK);ptext(g,"一起带奶蛙闯门！",360,qy+140,34,"#fff",INK)}
 let url=null;try{url=P.toDataURL("image/jpeg",.86)}catch(e){}
 const canSave=window.toy&&toy.isSupport?await toy.isSupport("saveImageToAlbum").catch(()=>false):false;const canShare=window.toy&&toy.isSupport?await toy.isSupport("share").catch(()=>false):false;
  const box=document.createElement("div");box.className="shareBox";box.innerHTML=`<div class="shImg"></div><div class="shBtns">${canSave&&url?`<button class="btn gold" id="shSave">保存到相册</button>`:""}${canShare?`<button class="btn" id="shShare">分享给朋友</button>`:""}<button class="btn dark" id="shX">关上</button></div>${canSave?"":`<p class="shTip">长按图片可以保存</p>`}`;
 const holder=box.querySelector(".shImg");if(url){const i=new Image();i.src=url;holder.appendChild(i)}else holder.appendChild(P);
 const o=$("#ov");o.className="on share";o.innerHTML="";o.appendChild(box);achGive("f_share");
 $("#shX").onclick=()=>{SFX.click();ret?ret():from==="ach"?achScreen():titleScreen()};
 if($("#shSave"))$("#shSave").onclick=async()=>{try{await toy.saveImageToAlbum({base64Data:url,hintMsg:"保存战绩图到相册"});$("#shSave").textContent="已保存"}catch(e){$("#shSave").textContent="没存上，长按图片试试"}};
 if($("#shShare"))$("#shShare").onclick=async()=>{try{await toy.share({path:"index.html"})}catch(e){}};}
