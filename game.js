/* ===================== 数字门 · 奶蛙军团 =====================
   竖屏 720×1280。一队奶蛙往前跑，左右拖动选门：+N、×N、−N、÷N、家族门。
   闯关：7 个世界 × 4 关（第 4 关打首领），每个世界有自己的机关；每关随机 1~2 个突发事件。
   无尽：打过第 2 关解锁，一关接一关，分数上排行榜。
   画面：一张 canvas 画伪 3D 的路和所有东西；按钮和弹窗用 DOM。 */
const W=720,F=4320,ZC=6,RW=300,SPEED=15,FAR=120,HUD_H=130;
let H=1280,HY=330;   // 高屏手机上舞台会拉长：H 最多 1600，地平线跟着往下挪
const VER="1.5.1";
const FAM={frog:{n:"奶蛙",img:"nw",c:"#7bd06b"},cat:{n:"奶猫",img:"ct",c:"#ff8fb1"},chick:{n:"奶鸡",img:"ck",c:"#ffd23f"},horse:{n:"奶马",img:"hr",c:"#f0a54a"}};
const FAM_K=["frog","cat","chick","horse"];
const FOE_IMG=["e_v_ms","e_sne","e_dga","e_hrl","e_ckb","e_hs","e_egs","e_v_ck"];
const BOSS_IMG=["xg","v_champ","v_brock","v_lava","v_snowk2","v_bdragon","bx"];
const BOSS_N=["大肚奶蛙","奶蛙斗士","岩甲奶蛙","熔岩奶蛙","雪球大王","深渊龙蛙","奶蛙大魔王"];
const BGS=["sky","swamp","ice","teaarena","sea","low2","gears","lava","mirror","throne"];
const STACK_T=[0,5,15,30,60,100,200,400,800,1600],STACK_M=[1,1.2,1.5,2,3,4,5,7,10,15];

/* ---------- 世界和关卡 ---------- */
const LV_PER=4,CAMP_N=40;   /* 1.5：7 个世界 → 10 个世界 */
const WORLDS=[
 {n:"天空遗迹",mech:null,tip:"先熟悉一下数字门"},
 {n:"毒沼泽",mech:"mud",tip:"泥潭占半条路：踩进去会掉人、变慢"},
 {n:"冰原",mech:"ice",tip:"地面打滑，左右移动刹不住"},
 {n:"茶会竞技场",mech:"brawl",tip:"敌人小队特别多"},
 {n:"深海",mech:"wave",tip:"海浪会把队伍推来推去"},
 {n:"低语地带",mech:"dark",tip:"天黑了，门要走近才看得清"},
 {n:"齿轮工厂",mech:"gear",tip:"门会左右滑，还有大锤砸下来"},
 /* 1.5 新世界：难度明显往上走 */
 {n:"熔岩裂谷",mech:"lava",tip:"到处是熔岩坑，奶鸡只能带 3 只飞过"},
 {n:"镜之迷宫",mech:"mirror",tip:"镜子门很多：进去翻倍，但左右会反过来"},
 {n:"奶蛙王座",mech:"chaos",tip:"最后的世界：会滑的门、大锤、打滑的地面一起来"}];
/* 天气：和地形叠在一起，影响奶蛙怎么走 */
const WX={wind:{n:"大风",d:"一阵阵横风，看箭头提前顶住"},rain:{n:"暴雨",d:"路滑，转向变慢"},fog:{n:"大雾",d:"远处的门看不清"},thunder:{n:"雷暴",d:"闪电会劈半边路，看黄区躲开"},snow:{n:"暴雪",d:"走得慢，路也滑"},heat:{n:"热浪",d:"奶蛙会慢慢晒化，快点过关"}};
const WPOOL=[["wind","fog"],["rain","fog"],["snow","wind"],["heat","thunder"],["rain","thunder"],["fog","thunder"],["heat","wind"],["heat","thunder"],["fog","wind"],["thunder","wind","rain"]];
const worldOf=lv=>Math.floor(lv/LV_PER)%WORLDS.length,subOf=lv=>lv%LV_PER,isBossLv=lv=>subOf(lv)===LV_PER-1;
const lvName=lv=>`${worldOf(lv)+1}-${subOf(lv)+1}`;

/* ---------- 突发事件 ---------- */
const EV={
 q:{n:"问号门",d:"进去才知道是什么"},
 flip:{n:"会变的门",d:"看准时机再进"},
 coin:{n:"赌一把",d:"正面翻倍，反面砍半"},
 rain:{n:"奶蛙雨",d:"左右移动去接"},
 chest:{n:"宝箱",d:"撞开有惊喜"},
 chase:{n:"背后偷袭",d:"冲刺甩掉，或回头打"},
 gold:{n:"黄金时间",d:"接下来全是好门"},
 mini:{n:"首领拦路",d:"小首领挡在路中间"},
 merchant:{n:"金奶蛙商人",d:"交一点人头，换一个大翻倍"},
 mimic:{n:"宝箱怪",d:"一半是宝贝，一半会咬人"},
 double:{n:"双倍时间",d:"接下来几秒，好门效果翻倍"}};
const EV_INTRO={1:"q",2:"coin",3:"rain",4:"chest",5:"flip",6:"chase",9:"gold",10:"mini",13:"merchant",17:"double",21:"mimic"};   // 闯关第几关第一次出现
function levelEvents(lv){const pool=Object.keys(EV).filter(k=>{for(const i in EV_INTRO)if(EV_INTRO[i]===k)return +i<=lv;return false});
 if(!pool.length)return[];const out=[];const intro=EV_INTRO[lv];if(intro)out.push(intro);
 const want=lv<4?1:lv>=28?(rnd()<.5?3:2):(rnd()<.55?2:1);while(out.length<want){const k=pick(pool);if(!out.includes(k))out.push(k);if(out.length>=pool.length)break}
 if(R&&R.up.rain&&!out.includes("rain"))out.push("rain");return out.filter(k=>!(k==="mini"&&isBossLv(lv)))}

/* ---------- 图片 ---------- */
const IMGS={};function loadImgs(done){const ks=new Set([...Object.values(FAM).map(f=>f.img),...FOE_IMG,...BOSS_IMG]);let n=ks.size+BGS.length;const ok=()=>{if(--n<=0)done()};
 for(const k of ks){const im=new Image();im.onload=ok;im.onerror=ok;im.src="img/"+k+".webp";IMGS[k]=im}
 for(const k of BGS){const im=new Image();im.onload=ok;im.onerror=ok;im.src="img/bg/"+k+".jpg";IMGS["bg_"+k]=im}}

/* ---------- 随机 ---------- */
let RND=Math.random;
function seeded(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rnd=()=>RND(),ri=n=>Math.floor(rnd()*n),pick=a=>a[ri(a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- 一局的状态 ---------- */
let R=null;   // run：分数、升级、第几关、模式（camp 闯关 / endless 无尽）
let L=null;   // level：这一关的路、奶蛙、敌人
const UP0=()=>({start:5,horse:0,chick:0,cat:0,xb:0,pb:0,boss:1,shield:0,blade:1,stack:1,
 echo:0,magnet:0,lucky:0,slow:0,charge:0,alarm:0,cash:0,combo2:0,revive:0,twin:0,thrift:0,goldk:0,mirror:0,vamp:0,rage:0,rain:0,gguard:0,piggy:0,mirX:0,thornX:0,mimX:0,dblX:0,lavaX:0,grip:0,dragon:0});
function newRunState(mode,up,seed){R={mode:mode||"endless",lv:0,score:0,maxCrowd:0,bosses:0,gates:0,maxCombo:0,golds:0,up:Object.assign(UP0(),up||{}),ups:[]};RND=seed?seeded(seed):Math.random}
/* 首领技能：先在左边或右边亮红区，1 秒后砸下来，躲开就没事 */
const BOSS_SK=[["肚子弹","dmg"],["冲锋","dmg"],["岩甲回血","heal"],["喷火","dmg"],["冰冻","freeze"],["龙息","dmg"],["魔王拳","dmg"]];
const total=c=>c.frog+c.cat+c.chick+c.horse;
const power=c=>c.frog+c.cat+c.chick+c.horse*2;
/* 1.5：以前每种奶蛙最多 999 万只，人多了以后 ×4 门进去看着没 ×4，就是被这个上限截了 */
function capC(c){for(const k of FAM_K)c[k]=clamp(Math.floor(c[k]),0,1e13)}
/* 损失：先掉奶蛙，再掉奶猫、奶鸡，最后才是奶马 */
function lose(c,n,byPower){n=Math.max(0,Math.ceil(n));const out={};for(const k of FAM_K){if(n<=0)break;const per=byPower&&k==="horse"?2:1;const take=Math.min(c[k],Math.ceil(n/per));c[k]-=take;out[k]=take;n-=take*per}return out}
const loseFrac=(c,f)=>{const n=Math.max(1,Math.ceil(total(c)*f));lose(c,n);return n};

/* 会变的门：每秒在 + 和 − 之间跳 */
const flipNeg=g=>Math.floor((L?L.t/(L.flipP||1):0)+(g.ph||0))%2===1;
function gateNow(g){if(g.op==="?")return g.real;if(g.flip)return flipNeg(g)?{op:"-",v:Math.ceil(g.v*.5)}:{op:"+",v:g.v};return g}
/* 一道门作用在奶蛙队上，返回飘字 */
function gateApply(g0,c,sim){const g=sim&&g0.op==="?"?{op:"+",v:0}:gateNow(g0);const t0=total(c);let txt="";
 if(g.op==="+"){const v=Math.round(g.v*(1+0.5*R.up.pb));c[g.fam||"frog"]+=v;txt=`+${v}${g.fam&&g.fam!=="frog"?" "+FAM[g.fam].n:""}`}
 else if(g.op==="x"){const v=g.v+R.up.xb;for(const k of FAM_K)c[k]*=v;txt=`×${v}`}
 else if(g.op==="-"){if(!sim&&L&&L.shield>0){L.shield--;return{txt:"护盾挡住了",good:1}}const v=R.up.thrift?Math.ceil(g.v/2):g.v;lose(c,v);txt=`−${v}`}
 else if(g.op==="/"){if(!sim&&L&&L.shield>0){L.shield--;return{txt:"护盾挡住了",good:1}}for(const k of FAM_K)c[k]=Math.floor(c[k]/g.v);txt=`÷${g.v}`}
 // 奶猫：每过一道 + / × 门，额外多来几只奶蛙
 if((g.op==="+"||g.op==="x")&&g.v>0&&c.cat>0){const b=Math.max(1,Math.floor(c.cat/5));c.frog+=b;txt+=`  奶猫 +${b}`}
 if(g0.thorn){const tk=g0.thorn*(R.up.thornX?.5:1);const n=Math.ceil(total(c)*tk);lose(c,n);txt+=`  带刺 −${n.toLocaleString()}`}
 if(g0.pig&&!sim&&L){const p=g0.pig*(R.up.piggy?2:1);L.pig=(L.pig||0)+p;txt=`存钱罐 +${Math.round(p*100)}% 过关分`}
 if(g0.mir&&!sim&&L&&!R.up.mirX){L.mirT=5;txt+="  镜子！左右反了"}
 if(g0.op==="?")txt="问号门："+txt;
 capC(c);return{txt,good:g0.pig||g0.thorn?true:total(c)>=t0}}
function gateLabel(g){const b=gateLabel0(g);if(g.pig)return`存+${Math.round(g.pig*(R.up.piggy?2:1)*100)}%`;if(g.thorn)return b+`−${Math.round(g.thorn*(R.up.thornX?.5:1)*100)}%`;if(g.mir&&!R.up.mirX)return b+"镜";return b}
function gateLabel0(g){if(g.op==="?")return"?";const n=gateNow(g);return n.op==="+"?`+${Math.round(n.v*(1+0.5*R.up.pb))}`:n.op==="x"?`×${n.v+R.up.xb}`:n.op==="-"?`−${R.up.thrift?Math.ceil(n.v/2):n.v}`:`÷${n.v}`}
const gateGood=g=>{if(g.op==="?")return true;const n=gateNow(g);return n.op==="+"||n.op==="x"};

/* ---------- 生成一关：一边生成一边按「每次都选对」模拟，用来定敌人和首领的强度 ---------- */
function genLevel(lv,wd){if(wd==null)wd=worldOf(lv);const mech=WORLDS[wd].mech,boss=isBossLv(lv);
 const wxP=R.mode==="camp"?(lv<4?0:Math.min(.7,.25+lv*.015)):(lv<2?0:.6);const wx=rnd()<wxP?pick(WPOOL[wd]):null;
 const rows=8+Math.min(18,Math.floor(lv*.65))+(boss?0:1);const objs=[];let z=30;
 /* 1.5 难度：第 8 个世界起（第 29 关）明显变难；无尽整体也更难 */
 const hk=(lv>=28?1.12+Math.min(.5,(lv-28)*.045):1)*(R.mode==="endless"?1.1+Math.min(.35,lv*.008):1);
 const c={frog:R.up.start,cat:R.up.cat,chick:R.up.chick,horse:R.up.horse};
 const sim=g=>{const t={...c};gateApply(g,t,true);return t};
 const evs=levelEvents(lv);const evAt={};const slots=[];for(let r=2;r<rows-1;r++)slots.push(r);
 for(const k of evs){if(!slots.length)break;const r=slots.splice(ri(slots.length),1)[0];evAt[r]=k;slots.splice(0,slots.length,...slots.filter(x=>Math.abs(x-r)>1))}
 let goldRows=0;const eff=1-Math.min(.3,Math.max(0,lv-8)*.016);   // 后期有天气、会动的门：别按「每道都选对」去算敌人
 const mk=(good,lvl)=>{if(good){/* 1.5 新门 */const sp=rnd();
   if(lv>=11&&sp<(mech==="mirror"?.3:.07))return{op:"x",v:2,mir:1};
   if(lv>=15&&sp<.12)return{op:"x",v:rnd()<.6?3:4,thorn:.25+.05*ri(3)};
   if(lv>=19&&sp<.16)return{op:"+",v:0,pig:.2+.1*ri(2)};
   const q=rnd();if(q<.42)return{op:"x",v:rnd()<.8?2:3};if(q<.62){const fam=pick(["cat","chick","horse"]);return{op:"+",v:2+ri(3)+Math.floor(lvl/2),fam}}return{op:"+",v:5+ri(6)+lvl*3}}
  const q=rnd();if(q<.5)return{op:"-",v:3+ri(5)+lvl*2};return{op:"/",v:rnd()<.75?2:3}};
 const pushGates=(a,b,extra)=>{const left=rnd()<.5;const g=Object.assign({type:"gates",z,L:left?a:b,R:left?b:a},extra||{});
  if(((mech==="gear"||mech==="chaos")&&rnd()<.45)||(lv>=12&&rnd()<Math.min(.25,(lv-12)*.02))){g.mv=1;g.ph=rnd()*6}
  if(!g.ev&&!g.gold&&lv>=6&&rnd()<Math.min(.2,(lv-6)*.012)){const sd=gateGood(g.L)?"L":"R";const o=g[sd];if(o.op==="+"&&!o.fam){o.flip=1;o.ph=rnd()*2}}objs.push(g);
  const ra=sim(g.L),rb=sim(g.R);const best=power(ra)>=power(rb)?ra:rb;Object.assign(c,best);z+=30;return g};
 for(let r=0;r<rows;r++){
  /* ---- 突发事件 ---- */
  const ev=evAt[r];
  if(ev==="q"){const real=rnd()<.5?{op:"x",v:3}:{op:"/",v:2};const other=rnd()<.6?mk(true,lv):{op:"+",v:3+ri(4)+lv};pushGates({op:"?",real},other,{ev});continue}
  if(ev==="flip"){const v=10+lv*3;pushGates({op:"+",v,flip:1,ph:rnd()*2},rnd()<.5?mk(true,lv):mk(false,lv),{ev});continue}
  if(ev==="coin"){objs.push({type:"coin",z,x:pick([-.45,.45]),ev});z+=22;continue}
  if(ev==="rain"){const dv=Math.max(1,Math.round(total(c)*.04));let x=pick([-.5,.5]);objs.push({type:"mark",z,ev});
   for(let i=0;i<9;i++){x=clamp(x+(rnd()-.5)*.9,-.7,.7);objs.push({type:"drop",z:z+4+i*4.5,x,v:dv,ph:rnd()*6})}c.frog+=Math.round(dv*9*.5);z+=48;continue}
  if(ev==="chest"){objs.push({type:"chest",z,x:pick([-.55,.55]),ev});z+=22;continue}
  if(ev==="chase"){const n=Math.max(4,Math.round(power(c)*.35));objs.push({type:"chase",z,n,img:pick(FOE_IMG),ev});lose(c,n*.6,true);z+=40;pushGates(mk(true,lv),mk(false,lv));continue}
  if(ev==="gold"){objs.push({type:"gold",z,ev});z+=8;goldRows=4;continue}
  if(ev==="merchant"){pushGates({op:"x",v:3,thorn:.4},{op:"+",v:3+ri(4)+lv},{ev});continue}
  if(ev==="mimic"){objs.push({type:"chest",mim:1,z,x:pick([-.55,.55]),ev});z+=22;continue}
  if(ev==="double"){objs.push({type:"dbl",z,ev});z+=8;continue}
  if(ev==="mini"){const bp=power(c);const bi=ri(BOSS_IMG.length);const o={type:"boss",mini:1,z:z+6,hp:Math.max(10,Math.round(bp*.3)),atk:Math.max(1,Math.round(bp*.12)),img:BOSS_IMG[bi],n:"小首领 "+BOSS_N[bi],ev};o.max=o.hp;objs.push(o);lose(c,o.hp*o.atk/(bp*.9)*.9,true);z+=34;continue}
  if(goldRows>0){goldRows--;pushGates(mk(true,lv),mk(true,lv),{gold:1});z-=6;continue}
  /* ---- 普通的一行 ---- */
  const roll=rnd();const sqP=(mech==="brawl"?.28:.16)+Math.min(.1,lv*.004);
  if(r>1&&roll<sqP){const n=Math.max(3,Math.round(power(c)*eff*Math.min(.62,(lv<2?.2:.26+.012*Math.min(lv,20))*hk)*(mech==="brawl"?.65:1)));objs.push({type:"squad",z,n,img:pick(FOE_IMG)});lose(c,n,true);z+=26;continue}
  if(r>0&&roll<sqP+(mech==="lava"?.2:.1)){if(mech==="mud"&&rnd()<.75){objs.push({type:"mud",z,len:7,side:pick([-1,1])});z+=26;continue}
   objs.push({type:"pit",z,len:5,lava:mech==="lava"?1:0});const safe=c.chick*4;const t=total(c);if(t>safe)lose(c,(t-safe)*.5);z+=24;continue}
  if(r>0&&roll<sqP+.22+Math.min(.08,lv*.003)){const x=pick([-.5,0,.5]);if((mech==="gear"||mech==="chaos")&&rnd()<.6){objs.push({type:"hammer",z,x:pick([-.5,.5]),per:1.5+rnd()*.6,ph:rnd()*3});z+=24;continue}
   objs.push({type:"blade",z,x,w:.32,sp:rnd()<.5?0:(.6+rnd()*.6),ph:rnd()*6});z+=22;continue}
  const both=rnd()<Math.max(.14,.3-.007*lv),bad2=!both&&lv>=8&&rnd()<Math.min(.12,(lv-8)*.008);pushGates(bad2?mk(false,lv):mk(true,lv),both?mk(true,lv):mk(false,lv))}
 const bp=power(c)*eff,bn=total(c)*eff;
 if(boss){const k=Math.min(.82,Math.min(.64,.45+.009*lv)*hk);const bi=wd%BOSS_IMG.length;
  const o={type:"boss",z:z+20,hp:Math.max(20,Math.round(bp*k)),atk:Math.max(1,Math.round(bp*(.22+.01*Math.min(lv,15))*Math.min(1.5,hk))),img:BOSS_IMG[bi],n:BOSS_N[bi],bi};o.max=o.hp;objs.push(o);
  return{objs,len:o.z,bestPower:bp,bestN:Math.max(1,bn*.35),mech,wx,wd}}
 objs.push({type:"finish",z:z+12});
 return{objs,len:z+12,bestPower:bp,bestN:Math.max(1,bn),mech,wx,wd}}

/* ---------- 开一关 ---------- */
function startLevel(){const lv=R.lv,U=R.up;const wd0=R.mode==="camp"?worldOf(lv):(lv<1?0:ri(WORLDS.length));const g=genLevel(R.lv,wd0);L={objs:g.objs,len:g.len,d:0,x:0,tx:0,vx:0,c:{frog:R.up.start,cat:R.up.cat,chick:R.up.chick,horse:R.up.horse},
 mode:"run",shield:R.up.shield,pops:[],disp:0,shake:0,fight:null,bossFx:null,stack:null,t:0,bg:BGS[g.wd],wd:g.wd,wx:g.wx,wxT:2.5,gust:null,surge:null,bolt:null,heatT:0,dead:false,best:g.bestPower,bestN:g.bestN,mech:g.mech,
 push:0,goldT:0,chase:null,cheer:0,cheered:0,fast:1,clash:null,fly:[],tierMax:0,combo:0,maxCombo:0,goldFrog:R.lv>0&&rnd()<(U.goldk?.75:.35),goldHP:2+(U.gguard?2:0),pig:0,mirT:0,dblT:0,frozen:0,
 spd:SPEED*(1+Math.min(R.mode==="camp"?.6:.8,lv*.022)),flipP:Math.max(.45,1-.02*lv)*(U.slow?1.6:1),mvS:(1.3+Math.min(1.2,lv*.04))*(U.slow?.6:1),hamK:U.slow?1.35:1,goodN:0,rage:0,revived:0};
 if(U.twin)for(const k of FAM_K)L.c[k]=Math.round(L.c[k]*1.5);
 if(L.wx==="snow")L.spd*=.88;
 L.disp=total(L.c);}
const hook=(k,a,b)=>{try{if(typeof evHook==="function")evHook(k,a,b)}catch(e){}};

/* ---------- 每帧推进 ---------- */
function step(dt){if(!L)return;L.t+=dt;L.shake=Math.max(0,L.shake-dt*30);
 if(L.mode!=="run"){L.bolt=null;L.gust=null;L.surge=null}   /* 1.5 修：进首领战、叠罗汉以后，天上那道闪电还挂着一直劈 */
 L.push=0;if(L.mode==="run"&&!L.demo)wxStep(dt);
 L.mirT=Math.max(0,(L.mirT||0)-dt);L.dblT=Math.max(0,(L.dblT||0)-dt);
 const tgt=clamp(L.tx+L.push,-.98,.98);const slip=R&&R.up.grip?null:L.mech==="ice"?[14,.18]:L.mech==="chaos"?[20,.1]:L.wx==="snow"?[18,.12]:L.wx==="rain"?[24,.07]:null;
 if(slip){L.vx+=(tgt-L.x)*dt*slip[0];L.vx*=Math.pow(slip[1],dt);L.x=clamp(L.x+L.vx*dt,-.98,.98)}else L.x+=(tgt-L.x)*Math.min(1,dt*10);
 if(L.flash){L.flash.t+=dt;if(L.flash.t>.35)L.flash=null}L.squash=(L.squash||0)*Math.pow(.02,dt);L.camX=(L.camX||0)+((L.x*.35)-(L.camX||0))*Math.min(1,dt*4);
 const tot=total(L.c);if(R&&tot>R.maxCrowd)R.maxCrowd=tot;L.disp+=(tot-L.disp)*Math.min(1,dt*6);if(Math.abs(L.disp-tot)<.5)L.disp=tot;
 // 彩蛋：人数第一次过 500 / 1000 / 5000 / 2 万，大家欢呼跳一下
 const CH=[500,1000,5000,20000];if(L.cheered<CH.length&&tot>=CH[L.cheered]&&L.mode==="run"){L.cheer=1.2;hook("cheer",CH[L.cheered]);L.cheered++}
 L.cheer=Math.max(0,L.cheer-dt);L.goldT=Math.max(0,L.goldT-dt);
 if(L.fly&&L.fly.length){for(const f of L.fly){f.t+=dt;f.vy+=2600*dt*(f.big?.45:1);f.x+=f.vx*dt;f.y+=f.vy*dt;f.r+=f.vr*dt}L.fly=L.fly.filter(f=>f.t<(f.big?2.2:1.4)&&f.y<H+200)}
 {const D=Math.round(L.disp),tier=Math.min(5,Math.floor(D/10000))*10+Math.min(9,Math.floor((D%10000)/1000));if(tier>L.tierMax&&L.mode==="run"){if(L.tierMax>=0)hook("merge",tier);L.tierMax=tier}else if(tier<L.tierMax-0&&L.tierMax>0&&tier<L.tierShown){hook("split",tier)}L.tierShown=tier}
 for(const p of L.pops)p.t+=dt;L.pops=L.pops.filter(p=>p.t<1.1);
 if(L.mode==="run"){L.d+=(L.spd||SPEED)*dt*(L.fast||1);
  // 背后偷袭：敌人从后面追上来
  if(L.chase){const C=L.chase;C.t+=dt;if(C.sprint){C.back=Math.max(-4,C.back+dt*.6)}else C.back=Math.min(-.2,C.back+dt*1.6);
   if(!C.sprint&&C.t>=C.catchT){L.chase=null;L.fast=1;startClash({n:C.n,img:C.img,x:L.x},true);hook("chaseCaught")}}
  if(L.clash)clashStep(dt);if(L.mode!=="run")return;
  for(const o of L.objs){if(o.done)continue;const rz=o.z-L.d;
   if(o.ev&&!o.warned&&rz<44){o.warned=1;hook("warn",o.ev,o)}
   if(o.type==="blade"&&o.sp){o.x=Math.sin(L.t*o.sp*2+o.ph)*.55}
   if(o.type==="squad"&&rz<36){o.x=(o.x||0)+(L.x*.85-(o.x||0))*Math.min(1,dt*1.2)}
   if(o.type==="gates"&&rz<=0){o.done=1;const sh=gShift(o);const side=L.x<sh?o.L:o.R;o.took=L.x<sh?"L":"R";const isQ=side.op==="?",isF=!!side.flip;if(isQ&&R.up.lucky)side.real=rnd()<.7?{op:"x",v:3}:{op:"/",v:2};const gn=gateNow(side);
    if(!gateGood(side)&&R.up.mirror&&Math.random()<.25){R.gates++;popW("恶魔契约：这道坏门不算","good");SFX.gold();continue}
    const t0g=total(L.c);const dbl=L.dblT>0&&(gn.op==="+"||gn.op==="x")&&!side.pig;const r=gateApply(dbl?Object.assign({},side,{op:gn.op,v:gn.op==="+"?gn.v*2:gn.v+1,real:undefined,flip:0}):side,L.c);if(dbl)r.txt="双倍！"+r.txt;R.gates++;
    if(r.good&&(gn.op==="+"||gn.op==="x")){if(L.rage&&R.up.rage){const ex=Math.round((total(L.c)-t0g)*.5);L.c.frog+=ex;capC(L.c);r.txt+=`  怒气 +${ex}`;L.rage=0}
     L.goodN++;if(R.up.echo&&L.goodN%5===0){const g2=gn.op==="+"?{op:"+",v:Math.ceil(gn.v/2),fam:gn.fam}:gn;const e=gateApply(g2,L.c);L.pops.push({t:-.35,txt:"回声！"+e.txt,cls:"good",x:L.x});SFX.gold()}}
    else L.rage=1;
    L.flash={c:r.good?"#ffffff":"#3a0a1a",t:0};L.squash=r.good?1:-1;popW(r.txt,r.good?"good":"bad");SFX.gate(gn,side,L.goldT>0);if(!r.good)L.shake=6;
    if(isQ)hook("quip","q");if(isF)hook("quip","flip");if(o.mv)hook("quip","move");
    if(r.good&&(gn.op==="+"||gn.op==="x")){L.combo++;L.maxCombo=Math.max(L.maxCombo,L.combo);R.maxCombo=Math.max(R.maxCombo,L.combo);if(L.combo>=3)hook("combo",L.combo)}else{if(L.combo>=3)hook("comboBreak",L.combo);L.combo=0}
    hook("gate",{good:r.good,q:isQ?gn:null,gold:L.goldT>0});
    if(L.chase&&L.chase.sprint){L.chase=null;L.fast=1;popW("门关上了，甩掉了！","good");hook("escaped")}checkDead()}
   else if(o.type==="blade"&&rz<=0){o.done=1;if(Math.abs(L.x-o.x)<o.w+crowdR()/RW*.9){const n=Math.max(1,Math.ceil(total(L.c)*.15*R.up.blade));lose(L.c,n);L.rage=1;popW(`刀片 −${n}`,"bad");SFX.blade();L.shake=10;flyN("me",null,L.x,0,Math.min(8,2+Math.floor(n/10)));loseGold();checkDead()}}
   else if(o.type==="hammer"&&rz<=0){o.done=1;if(hammerDown(o)&&Math.abs(L.x-o.x)<.5){const n=loseFrac(L.c,.22*R.up.blade);L.rage=1;popW(`大锤 −${n}`,"bad");SFX.hammer();L.shake=16;flyN("me",null,L.x,0,Math.min(10,3+Math.floor(n/10)));hook("quip","hammer");hook("hammerHit");loseGold();checkDead()}else{popW("躲过大锤！","good")}}
   else if(o.type==="pit"&&rz<=0){o.done=1;const t=total(L.c),safe=pitSafe(o);if(t>safe){const n=Math.ceil((t-safe)*.5);lose(L.c,n);L.rage=1;popW(`掉坑 −${n}`,"bad");SFX.fall();L.shake=8;loseGold()}else{popW("奶鸡带着大家飞过去了！","good");SFX.flap()}checkDead()}
   else if(o.type==="mud"){if(rz<=0&&rz>-o.len){const inMud=o.side<0?L.x<0:L.x>0;if(inMud){L.fast=.55;if(!o.hit){o.hit=1;const n=loseFrac(L.c,.12);L.rage=1;popW(`陷进泥里 −${n}`,"bad");SFX.mud();hook("quip","mud");hook("mudHit");checkDead()}}else if(!L.chase)L.fast=1}
    else if(rz<=-o.len){o.done=1;if(!L.chase)L.fast=1}}
   else if(o.type==="squad"&&rz<=1.5&&!o.hitting&&!L.clash){o.hitting=1;startClash(o,false)}
   else if(o.type==="squad"&&o.hitting){o.z=L.d+1.2}
   else if(o.type==="coin"&&rz<=0){o.done=1;if(Math.abs(L.x-o.x)<.38){const head=rnd()<(R.up.lucky?.7:.5);const t0=total(L.c);if(head){for(const k of FAM_K)L.c[k]*=2;capC(L.c);popW(`正面！×2`,"good");SFX.coinWin()}else{for(const k of FAM_K)L.c[k]=Math.max(k==="frog"?1:0,Math.floor(L.c[k]/2));popW(`反面…÷2`,"bad");SFX.gateBad();L.shake=8}hook("quip","coin");hook("coin",head)}}
   else if(o.type==="drop"&&rz<=0){o.done=1;if(Math.abs(L.x-o.x)<(R.up.magnet?.62:.32)){L.c.frog+=o.v;capC(L.c);o.got=1;popW(`接住 +${o.v}`,"good");SFX.catch_();hook("drop")}}
   else if(o.type==="mark"&&rz<=0){o.done=1;hook("quip",o.ev)}
   else if(o.type==="chest"&&rz<=0){o.done=1;if(Math.abs(L.x-o.x)<(R.up.magnet?.8:.4)){o.open=1;
     if(o.mim&&!R.up.mimX&&rnd()<.5){o.gone=1;const n=Math.max(3,Math.round(power(L.c)*.3));popW("是宝箱怪！咬人了","bad");L.shake=10;loseGold("被宝箱怪咬了");startClash({n,img:"e_bx",x:L.x},true);hook("quip","mimic")}
     else{hook("quip","chest");hook("chest",o)}}}
   else if(o.type==="dbl"&&rz<=0){o.done=1;L.dblT=6+(R.up.dblX?4:0);L.flash={c:"#9fe8ff",t:0};SFX.gold();hook("dbl")}
   else if(o.type==="chase"&&rz<=0){o.done=1;L.chase={n:o.n,img:o.img,t:0,catchT:2.4,back:-4};hook("quip","chase");hook("chase",o)}
   else if(o.type==="gold"&&rz<=0){o.done=1;L.goldT=5;L.flash={c:"#ffc83d",t:0};SFX.gold();hook("quip","gold");hook("gold")}
   else if(o.type==="finish"&&rz<=0){o.done=1;toStack()}
   else if(o.type==="boss"&&rz<=6){o.done=1;L.mode="boss";L.bossFx={o,hp:o.hp,t:0,acc:0};SFX.bossIn();if(o.mini)hook("quip","mini")}}}
 else if(L.mode==="fight"){const F_=L.fight;F_.t+=dt;const rate=Math.max(6,F_.o.n*1.6);const k=Math.min(F_.n,rate*dt);
  const p=power(L.c);if(p<=0){L.mode="dead";return}const used=Math.min(k,p);F_.n-=used;F_.acc=(F_.acc||0)+used;if(F_.acc>=1){const q=Math.floor(F_.acc);F_.acc-=q;lose(L.c,q,true)}if(Math.random()<dt*14)SFX.hit();
  if(total(L.c)<=0){L.mode="dead";SFX.lose();return}if(F_.n<=0.001){if(F_.acc>0.5)lose(L.c,1,true);if(total(L.c)<=0){L.mode="dead";SFX.lose();return}L.mode="run";popW(F_.back?"打退了偷袭！":"小队打赢了！","good");SFX.win2();hook("fightWin",{back:!!F_.back});if(L.goldFrog&&Math.random()<.15)loseGold("被敌人撞飞了")}}
 else if(L.mode==="boss"){const B=L.bossFx;B.t+=dt;const slow=B.o.mini?3:6;L.frozen=Math.max(0,L.frozen-dt);const dps=power(L.c)*.9*R.up.boss/slow*(L.frozen>0?.65:1);B.hp-=dps*dt;B.acc+=B.o.atk*dt*.9/slow;
  if(!B.o.mini&&B.hp>0){if(!B.tele){B.next=(B.next==null?.7:B.next)-dt;if(B.next<=0){const sk=BOSS_SK[B.o.bi||0];B.tele={side:Math.random()<.5?-1:1,t:0,dur:Math.max(.75,1.05-.01*R.lv)+(R.up.alarm?.6:0),n:sk[0],kind:sk[1]};SFX.warn();hook("skillWarn",B.tele)}}
   else{const T=B.tele;T.t+=dt;if(T.t>=T.dur){const inZ=T.side<0?L.x<0:L.x>0;B.tele=null;B.next=Math.max(.9,1.6-.025*R.lv)+Math.random()*.6;
    if(inZ){if(T.kind==="dmg"){const n=loseFrac(L.c,.13);popW(`${T.n} −${n}`,"bad");SFX.hammer();L.shake=18;loseGold()}else if(T.kind==="freeze"){L.frozen=3;popW("冻住了！输出变慢","bad");SFX.freeze()}else{B.hp=Math.min(B.o.max,B.hp+B.o.max*.15);popW("岩甲回血 +15%","bad");SFX.gateBad()}hook("skill",{hit:1})}
    else{popW("躲开了！","good");SFX.flap();hook("skill",{hit:0})}}}}if(B.acc>=1){const n=Math.floor(B.acc);B.acc-=n;lose(L.c,n,true);B.fa=(B.fa||0)+n}
  L.d+=SPEED*.28*dt;B.o.z=L.d+6;B.ft=(B.ft||0)-dt;if(B.ft<=0){B.ft=.07;flyN("me",null,L.x,0,B.fa>0?Math.min(3,1+Math.floor(B.fa/Math.max(1,total(L.c)/20))):0);B.fa=0;if(Math.random()<.5)flyN("foe",FOE_IMG[0],0,6,0)}
  if(Math.random()<dt*10)SFX.hit();
  if(total(L.c)<=0&&!tryRevive()){L.mode="dead";SFX.lose();return}
  if(B.hp<=0){B.hp=0;R.bosses++;if(R.up.dragon){for(const k of FAM_K)L.c[k]=Math.round(L.c[k]*1.3);capC(L.c);popW("龙骑冲锋！全队 ×1.3","good")}SFX.bossDown();L.shake=16;popW(`打倒了 ${B.o.n}！`,"good");hook("bossDown",B.o);{const s6=pS(6);L.fly.push({img:B.o.img,big:1,x:pX(0,6),y:pY(6),vx:(Math.random()<.5?-1:1)*220,vy:-1500,r:0,vr:(Math.random()<.5?-1:1)*7,sz:(B.o.mini?380:560)*s6,t:0})}B.o.gone=1;if(B.o.mini){L.mode="run";L.bossFx=null}else toStack()}}
 else if(L.mode==="stack"){const S=L.stack;S.t+=dt;const target=S.n;S.h=Math.min(target,S.h+Math.max(8,target*.9)*dt);
  const lvl=stackLevel(Math.floor(S.h));if(lvl!==S.lvl){S.lvl=lvl;SFX.stackUp(lvl)}
  if(S.h>=target&&S.t>1.2&&!S.done){S.done=1;S.mult=STACK_M[stackLevel(target)]*R.up.stack;S.combo=L.maxCombo;S.cmul=1+Math.min(1,L.maxCombo*(R.up.combo2?.1:.05));S.gold=L.goldFrog?2:1;S.pig=L.pig||0;S.gain=Math.round(target*S.mult*S.cmul*S.gold*(1+.25*(R.up.cash||0))*(1+S.pig));R.score+=S.gain;if(S.gold>1)R.golds++;
   const ratio=target/L.bestN;S.stars=ratio>=.8?3:ratio>=.4?2:1;L.mode="clear";SFX.win();hook("stackDone",S)}}
}
/* 1.5：金奶蛙能扛 2 下（金蛙保镖再 +2），第 3 下才丢；以前碰一下就没 */
function loseGold(why){if(!L.goldFrog)return;if(L.goldHP>0){L.goldHP--;L.pops.push({t:-.2,txt:`金奶蛙挨了一下（还能扛 ${L.goldHP} 下）`,cls:"bad",x:L.x});return}L.goldFrog=false;L.pops.push({t:0,txt:"金奶蛙没了！",cls:"bad",x:L.x});hook("goldLost",why)}
/* 海浪、阵风、闪电、热浪 */
function wxStep(dt){
 if(L.mech==="wave"){L.push+=Math.sin(L.t*.9)*.16;const S=L.surge;
  if(!S){L.wxW=(L.wxW==null?2.2:L.wxW)-dt;if(L.wxW<=0){L.surge={dir:Math.random()<.5?-1:1,t:0,hit:0};hook("surge")}}
  else{S.t+=dt;if(S.t>.85&&S.t<1.85){const k=Math.sin((S.t-.85)/1*Math.PI);L.push+=S.dir*1.05*k;if(!S.hit&&Math.abs(L.x)>.88&&Math.sign(L.x)===S.dir){S.hit=1;const n=loseFrac(L.c,.09);L.rage=1;popW(`被浪卷走 −${n}`,"bad");SFX.fall();flyN("me",null,L.x,0,Math.min(8,2+Math.floor(n/8)));checkDead()}}
   if(S.t>2){L.surge=null;L.wxW=3.2+Math.random()*2}}}
 if(L.wx==="wind"){const G=L.gust;if(!G){L.wxT-=dt;if(L.wxT<=0){L.gust={dir:Math.random()<.5?-1:1,t:0};hook("gust")}}
  else{G.t+=dt;if(G.t>.8&&G.t<2){L.push+=G.dir*.75*Math.sin((G.t-.8)/1.2*Math.PI)}if(G.t>2){L.gust=null;L.wxT=2.2+Math.random()*1.6}}}
 if(L.wx==="thunder"){const B=L.bolt;if(!B){L.wxT-=dt;if(L.wxT<=0){L.bolt={side:Math.random()<.5?-1:1,t:0};SFX.warn()}}
  else{B.t+=dt;if(B.t>=.95&&!B.done){B.done=1;L.flash={c:"#fff8c0",t:0};L.shake=14;SFX.thunder();if(B.side<0?L.x<0:L.x>0){const n=loseFrac(L.c,.1);L.rage=1;popW(`被雷劈了 −${n}`,"bad");flyN("me",null,L.x,0,Math.min(8,2+Math.floor(n/8)));loseGold();checkDead()}else popW("躲开闪电！","good")}
   if(B.t>1.3){L.bolt=null;L.wxT=2.6+Math.random()*2}}}
 if(L.wx==="heat"){L.heatT+=dt;if(L.heatT>=1.6){L.heatT=0;const t=total(L.c);if(t>3){const n=Math.max(1,Math.round(t*.012));lose(L.c,n);popW(`晒化了 −${n}`,"bad");checkDead()}}}}
function toStack(){if(L.goldFrog){popW("金奶蛙到终点！分数 ×2","good");hook("goldHome")}L.mode="stack";L.fast=1;L.chase=null;L.bossFx=null;L.stack={n:total(L.c),t:0,h:0,c:{...L.c}}}
/* 背后偷袭的两个选择 */
function chaseSprint(){const C=L&&L.chase;if(!C||C.sprint)return;C.sprint=1;L.fast=1.9;const n=loseFrac(L.c,.1);popW(`冲刺！累倒 ${n} 只`,"bad");hook("sprint");checkDead()}
function chaseFight(){const C=L&&L.chase;if(!C||C.sprint||L.clash)return;L.chase=null;L.fast=1;const n=Math.max(1,Math.round(C.n*.6));startClash({n,img:C.img,x:L.x},true);popW("回头打！","good")}
/* 撞上去：队伍不停，半秒内两边对撞，被撞掉的都飞出去 */
function startClash(o,back){if(!back&&R.up.charge){o.n=Math.max(1,Math.round(o.n*.75))}L.clash={o,n:o.n,n0:o.n,t:0,back,acc:0};L.fast=.8;SFX.clash();L.shake=8}
function clashStep(dt){const C=L.clash;C.t+=dt;const rate=Math.max(24,C.n0/.45);const k=Math.min(C.n,rate*dt);const p=power(L.c);
 const used=Math.min(k,p);C.n-=used;C.acc+=used;let lost=0;if(C.acc>=1){lost=Math.floor(C.acc);C.acc-=lost;lose(L.c,lost,true)}
 const rz=C.back?-1.2:1.2;C.o.n=Math.max(0,C.n);
 if(used>0){flyN("foe",C.o.img,C.o.x||L.x,rz,Math.min(4,Math.ceil(used/Math.max(1,C.n0/14))))}if(lost>0)flyN("me",null,L.x,0,Math.min(4,Math.ceil(lost/Math.max(1,total(L.c)/25+1))));
 if(Math.random()<dt*16)SFX.hit();
 if(total(L.c)<=0){if(tryRevive())return;L.clash=null;L.mode="dead";SFX.lose();return}
 if(C.n<=0.001){if(C.acc>0.5)lose(L.c,1,true);if(total(L.c)<=0){if(tryRevive())return;L.clash=null;L.mode="dead";SFX.lose();return}
  if(!C.back)C.o.done=1;L.clash=null;L.fast=1;popW(C.back?"打退了偷袭！":"撞飞了！","good");if(R.up.vamp&&!C.back){const v=Math.max(1,Math.round(C.n0*.2));L.c.frog+=v;capC(L.c);L.pops.push({t:-.3,txt:`吸血 +${v}`,cls:"good",x:L.x})}SFX.win2();hook("fightWin",{back:!!C.back});if(L.goldFrog&&Math.random()<.15)loseGold("被敌人撞飞了")}}
/* 飞出去的小家伙：屏幕坐标里的抛物线 */
const FAMI=()=>{const t=total(L.c)||1;const r=Math.random()*t;let a=0;for(const k of FAM_K){a+=L.c[k];if(r<a)return FAM[k].img}return"nw"};
function flyN(side,img,x,rz,n){if(!L.fly)return;const s=pS(rz),sx=pX(x,rz),sy=pY(rz);for(let i=0;i<n&&L.fly.length<110;i++){const dir=Math.random()<.5?-1:1;
 L.fly.push({img:side==="me"?FAMI():img,foe:side==="foe",x:sx+(Math.random()-.5)*120*s,y:sy-30*s,vx:dir*(250+Math.random()*650),vy:-(800+Math.random()*700),r:0,vr:(Math.random()-.5)*16,sz:(side==="me"?84:86*Math.max(.8,s)),t:0})}}
const gShift=o=>o.mv?Math.sin(L.t*(L.mvS||1.3)+o.ph)*.45:0;
const hammerDown=o=>{const per=o.per*(L.hamK||1);return((L.t+o.ph)%per)/per>.55};
function stackLevel(n){let i=0;while(i+1<STACK_T.length&&n>=STACK_T[i+1])i++;return i}
/* 1.5 修：复活时，正在撞的那队敌人一起清掉——以前清了对撞却没清敌人，敌人粘在队伍前面一路跟着走，人也打不死 */
function clearClash(){if(L.clash&&L.clash.o){L.clash.o.done=1;L.clash.o.gone=1;L.clash.o.n=0}L.clash=null;L.fast=1}
function tryRevive(){if(R.up.revive&&!L.revived&&total(L.c)<=0){L.revived=1;L.c.frog=Math.max(5,Math.round((L.bestN||10)*.05));clearClash();if(L.mode!=="boss")L.mode="run";L.pops.push({t:0,txt:"死神也收不走！复活！",cls:"good",x:L.x});SFX.gold();L.flash={c:"#ffffff",t:0};return true}return false}
function pitSafe(o){return L.c.chick*((o&&o.lava?3:4)+(R.up.lavaX?2*R.up.lavaX:0))}
function checkDead(){if(total(L.c)<=0&&!tryRevive()){L.mode="dead";SFX.lose()}}
function popW(t,cls){L.pops.push({t:0,txt:t,cls,x:L.x});L.squash=cls==="good"?1:-1}
function crowdR(){const n=Math.min(70,Math.max(1,Math.round(L.disp)));return 26+Math.sqrt(n)*17}

/* ---------- 投影 ---------- */
const pY=z=>HY+F/(z+ZC),pS=z=>ZC/(z+ZC),pX=(x,z)=>W/2+(x-((L&&L.camX)||0))*RW*pS(z);

if(typeof module!=="undefined")module.exports={get R(){return R},get L(){return L},newRunState,startLevel,step,total,power,gateApply,genLevel,setRnd:f=>RND=f,seeded,chaseFight,chaseSprint,gateNow,gShift,hammerDown};
