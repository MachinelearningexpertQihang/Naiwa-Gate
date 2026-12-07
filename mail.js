/* ===================== 数字门 · 信箱 =====================
   新玩家第一次打开主页，自动读到制作人的信；之后主页「信箱」按钮上有未读小红点。 */
const MAILS=[
 {id:"hello",t:"来自制作人的一封信",from:"龙井茉莉 & 乔乔",date:"2026 冬",body:[
  "亲爱的玩家：",
  "你好呀！欢迎来到<b>奶蛙工作室的第四款游戏</b>——《数字门 · 奶蛙军团》。",
  "我们是这个游戏的制作人，<b>龙井茉莉</b>和<b>乔乔</b>。",
  "从抓奶蛙、奶蛙之塔到奶蛙牌，一路上都有你们陪着。也正是因为你们，奶蛙才从一只，慢慢变成了今天的一整支军团。",
  "你可能也在别处刷到过「数字门」的广告：画面很爽，下载下来却完全是另一个游戏。所以我们想认认真真做一个真的——广告里没有的我们不吹，游戏里有的每一道门、每一个关卡、每一次撞飞，都是你实打实能玩到的。",
  "这个小游戏我们一共做了 <b>238 个小时</b>。现在它有 7 个世界、28 个关卡、无尽模式和每日挑战，还有 35 个成就和一整柜子的奶蛙帽子，等你一顶一顶戴上。",
  "我们只有两个人，肯定还有做得不够好的地方。卡关了、遇到 bug、或者想到了什么好玩的点子，都欢迎在 B站 给我们留言，<b>每一条我们都会看</b>。",
  "如果你喜欢这支奶蛙军团，点个关注、分享给朋友，就是对我们最大的支持。",
  "祝你一路好门，奶蛙越带越多！"]},
 {id:"v15",t:"1.5：三个新世界，打开就能玩",from:"奶蛙工作室",date:"1.5 版",body:[
  "这次更新是大家一条一条留言催出来的，谢谢你们！",
  "<b>新内容</b>：新开了三个世界——<b>熔岩裂谷、镜之迷宫、奶蛙王座</b>，一共多了 12 关，从第 29 关开始难度明显往上走，无尽模式也更难了。",
  "<b>新的门</b>：带刺门（翻倍但要扣人）、存钱罐门（过关分加成）、镜子门（翻倍但左右会反过来）。<b>新的事件</b>：金奶蛙商人、宝箱怪、双倍时间。<b>新的伙伴</b>：9 张，金蛙保镖、深渊龙骑……",
  "<b>修好了</b>：伙伴全部抓满以后卡住（无尽 45 关左右）、第一次复活后无敌还带着敌人走、闪电一直劈、×4 进去看着没有 ×4、金奶蛙一碰就丢（现在能扛 2 下）、排行榜卡在 77.88 亿。",
  "<b>不用关注也能玩了</b>：打开就能玩。每局第一次全军覆没时，关注 UP 主可以免费复活一次，已经关注的直接送。",
  "还有哪里不好玩、哪里卡，继续在 B站 留言告诉我们，我们都会看。"]},
 {id:"v13",t:"1.3：无尽模式随时可以退出",from:"奶蛙工作室",date:"1.3 版",body:[
  "有玩家告诉我们：无尽打到一半有事，暂停回了主页，再进来要从第一关重新打，<b>分数也没了</b>。这是我们没做好，对不起！",
  "现在无尽模式<b>每一关开头都会自动存档</b>：回主页、切到后台、直接关掉游戏都没关系，下次点「无尽模式」可以选<b>继续</b>或者<b>重新开始</b>。",
  "<b>随时退出都有分</b>：不管怎么离开，这一局打到的分数都会记进最高分。",
  "打的过程中一超过最高分，就马上存下来，不怕闪退。",
  "每日挑战不能存档继续：中途退出就算用掉这一次，分数照样记上。"]},
 {id:"v121",t:"1.2.1：存档上云了",from:"奶蛙工作室",date:"1.2.1 版",body:[
  "有玩家告诉我们：更新到 1.2 以后，<b>无尽模式的最高分不见了</b>。真的很抱歉！",
  "原因是数字门以前只把存档放在手机里，B站 更新版本时有可能被清掉。",
  "现在加上了<b>云存档</b>：以后换版本、换手机，进度都会跟着你走。",
  "我们还会去 B站 排行榜上把你的<b>无尽最高分找回来</b>；只要你上过榜，无尽模式也会直接打开，不用重打前两关。",
  "排行榜现在默认打开<b>总榜</b>（周榜每周一会清零，看起来像分数没了，其实还在总榜上）。"]},
 {id:"v12",t:"1.2 更新了什么",from:"奶蛙工作室",date:"1.2 版",body:[
  "<b>更难了</b>：后面的世界奶蛙跑得更快，障碍和敌人更多，会变的门跳得更快，首领血更厚、技能更密。",
  "<b>天气</b>：大风、暴雨、大雾、雷暴、暴雪、热浪，和地形叠在一起影响奶蛙。海浪也变成了真的大浪，会把奶蛙卷走。",
  "<b>无尽模式</b>：每一关随机换地图和天气。",
  "<b>16 张新伙伴卡</b>：回声奶蛙、恶魔契约、死神朋友、双胞胎奶蛙……抽卡更不容易重复。",
  "<b>换装</b>：主页就能换奶蛙帽子。",
  "<b>音乐</b>：跑酷曲更燃，一首歌分成好几段，不再听着很短。",
  "还有 1.1 的：撞飞式打架、一千只合体成大奶蛙。玩得开心！"]}];
MT.mail=MT.mail||{};
const mailUnread=()=>MAILS.filter(m=>!MT.mail[m.id]).length;
function mailOpen(id,back){const m=MAILS.find(x=>x.id===id)||MAILS[0];MT.mail[m.id]=1;saveMeta();try{sx("card",.5,1);snap(0,.3,3000)}catch(e){}
 ov(`<div class="letter"><div class="ltPaper"><div class="ltHead"><b>${m.t}</b><small>${m.date}</small></div><div class="ltBody">${m.body.map(p=>`<p>${p}</p>`).join("")}</div><div class="ltSign">—— ${m.from}<img src="img/nw.webp"></div></div>
  <div class="ltBtns"><button class="btn gold" id="ltOk">${back==="list"?"返回信箱":"收下了"}</button>${window.toy&&m.id==="hello"?`<button class="btn" id="ltShare">分享给朋友</button>`:""}</div></div>`,"mail");
 $("#ltOk").onclick=()=>{SFX.click();back==="list"?mailBox():titleScreen()};
 if($("#ltShare"))$("#ltShare").onclick=async()=>{try{if(await toy.isSupport("share"))await toy.share({path:"index.html"})}catch(e){}}}
function mailBox(){ov(`<div class="box mailBox"><h2>信箱</h2>${MAILS.map(m=>`<button class="mlRow${MT.mail[m.id]?"":" new"}" data-id="${m.id}"><i>✉</i><span><b>${m.t}</b><small>${m.from}</small></span>${MT.mail[m.id]?"":"<em>新</em>"}</button>`).join("")}<button class="btn" id="mbBack">返回</button></div>`);
 $$(".mlRow").forEach(b=>b.onclick=()=>{SFX.click();mailOpen(b.dataset.id,"list")});$("#mbBack").onclick=()=>{SFX.click();titleScreen()}}
/* 主页加「信箱」按钮；第一次打开自动读信 */
{const _t=titleScreen;titleScreen=function(){_t();const row=$$(".tRow");const r=row[row.length-1];if(r){const b=document.createElement("button");b.className="btn dark sm tMail";b.id="tMail";b.innerHTML=`信箱${mailUnread()?`<i>${mailUnread()}</i>`:""}`;r.insertBefore(b,r.firstChild);b.onclick=()=>{au();SFX.click();mailBox()}}
 if(!MT.mail.hello&&!window.__noMail){setTimeout(()=>{if($("#tMail"))mailOpen("hello")},900)}
 else if(!MT.mail.v15&&!window.__noMail){setTimeout(()=>{if($("#tMail"))mailOpen("v15")},900)}}}   /* 老玩家：自动读到这次的更新信 */
