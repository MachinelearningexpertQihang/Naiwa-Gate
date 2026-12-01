/* ===================== 数字门 · 奶蛙军团 =====================
   竖屏 720×1280。一队奶蛙往前跑，左右拖动选门：+N、×N、−N、÷N、家族门。
   路上有刀片、坑、敌人小队；终点打首领，打完剩下的奶蛙叠罗汉，叠得越高倍数越大。
   画面：一张 canvas 画伪 3D 的路和所有东西；按钮和弹窗用 DOM。 */
const W=720,F=4320,ZC=6,RW=300,SPEED=15,FAR=120,HUD_H=130;
let H=1280,HY=330;   // 高屏手机上舞台会拉长：H 最多 1600，地平线跟着往下挪
const VER="0.1";
const FAM={frog:{n:"奶蛙",img:"nw",c:"#7bd06b"},cat:{n:"奶猫",img:"ct",c:"#ff8fb1"},chick:{n:"奶鸡",img:"ck",c:"#ffd23f"},horse:{n:"奶马",img:"hr",c:"#f0a54a"}};
const FAM_K=["frog","cat","chick","horse"];
const FOE_IMG=["e_v_ms","e_sne","e_dga","e_hrl","e_ckb","e_hs","e_egs","e_v_ck"];
const BOSS_IMG=["xg","v_champ","v_brock","v_lava","v_snowk2","v_bdragon","bx"];
const BOSS_N=["大肚奶蛙","奶蛙斗士","岩甲奶蛙","熔岩奶蛙","雪球大王","深渊龙蛙","奶蛙大魔王"];
const BGS=["sky","swamp","ice","teaarena","sea","low2","gears"];
const STACK_T=[0,5,15,30,60,100,200,400,800,1600],STACK_M=[1,1.2,1.5,2,3,4,5,7,10,15];

/* ---------- 图片 ---------- */
const IMGS={};function loadImgs(done){const ks=new Set([...Object.values(FAM).map(f=>f.img),...FOE_IMG,...BOSS_IMG]);let n=ks.size+BGS.length;const ok=()=>{if(--n<=0)done()};
 for(const k of ks){const im=new Image();im.onload=ok;im.onerror=ok;im.src="img/"+k+".webp";IMGS[k]=im}
 for(const k of BGS){const im=new Image();im.onload=ok;im.onerror=ok;im.src="img/bg/"+k+".jpg";IMGS["bg_"+k]=im}}

/* ---------- 随机 ---------- */
let RND=Math.random;const rnd=()=>RND(),ri=n=>Math.floor(rnd()*n),pick=a=>a[ri(a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ---------- 一局的状态 ---------- */
let R=null;   // run：分数、升级、第几关
let L=null;   // level：这一关的路、奶蛙、敌人
function newRunState(){R={lv:0,score:0,maxCrowd:0,bosses:0,gates:0,up:{start:5,horse:0,chick:0,cat:0,xb:0,pb:0,boss:1,shield:0,blade:1,stack:1},ups:[]}}
const total=c=>c.frog+c.cat+c.chick+c.horse;
const power=c=>c.frog+c.cat+c.chick+c.horse*2;
function capC(c){for(const k of FAM_K)c[k]=clamp(Math.floor(c[k]),0,9999999)}
/* 损失：先掉奶蛙，再掉奶猫、奶鸡，最后才是奶马 */
function lose(c,n,byPower){n=Math.max(0,Math.ceil(n));const out={};for(const k of FAM_K){if(n<=0)break;const per=byPower&&k==="horse"?2:1;const take=Math.min(c[k],Math.ceil(n/per));c[k]-=take;out[k]=take;n-=take*per}return out}

/* 一道门作用在奶蛙队上，返回飘字 */
function gateApply(g,c,sim){const t0=total(c);let txt="";
 if(g.op==="+"){const v=Math.round(g.v*(1+0.5*R.up.pb));c[g.fam||"frog"]+=v;txt=`+${v}${g.fam&&g.fam!=="frog"?" "+FAM[g.fam].n:""}`}
 else if(g.op==="x"){const v=g.v+R.up.xb;for(const k of FAM_K)c[k]*=v;txt=`×${v}`}
 else if(g.op==="-"){if(!sim&&L&&L.shield>0){L.shield--;return{txt:"护盾挡住了",good:1}}lose(c,g.v);txt=`−${g.v}`}
 else if(g.op==="/"){if(!sim&&L&&L.shield>0){L.shield--;return{txt:"护盾挡住了",good:1}}for(const k of FAM_K)c[k]=Math.floor(c[k]/g.v);txt=`÷${g.v}`}
 // 奶猫：每过一道 + / × 门，额外多来几只奶蛙
 if((g.op==="+"||g.op==="x")&&c.cat>0){const b=Math.max(1,Math.floor(c.cat/5));c.frog+=b;txt+=`  奶猫 +${b}`}
 capC(c);return{txt,good:total(c)>=t0}}
function gateLabel(g){return g.op==="+"?`+${Math.round(g.v*(1+0.5*R.up.pb))}`:g.op==="x"?`×${g.v+R.up.xb}`:g.op==="-"?`−${g.v}`:`÷${g.v}`}
const gateGood=g=>g.op==="+"||g.op==="x";

/* ---------- 生成一关：一边生成一边按「每次都选对」模拟，用来定敌人和首领的强度 ---------- */
function genLevel(lv){const rows=7+Math.min(10,lv);const objs=[];let z=30;
 const c={frog:R.up.start,cat:R.up.cat,chick:R.up.chick,horse:R.up.horse};
 const sim=g=>{const t={...c};gateApply(g,t,true);return t};
 for(let r=0;r<rows;r++){const roll=rnd();
  if(r>1&&roll<.16){const n=Math.max(3,Math.round(power(c)*(lv<2?.2:.28+.025*Math.min(lv,12))));objs.push({type:"squad",z,n,img:pick(FOE_IMG)});lose(c,n,true);z+=26;continue}
  if(r>0&&roll<.26){objs.push({type:"pit",z,len:5});const safe=c.chick*4;const t=total(c);if(t>safe)lose(c,(t-safe)*.5);z+=24;continue}
  if(r>0&&roll<.38){const x=pick([-.5,0,.5]);objs.push({type:"blade",z,x,w:.32,sp:rnd()<.5?0:(.6+rnd()*.6),ph:rnd()*6});z+=22;continue}
  // 一对门
  const mk=good=>{if(good){const q=rnd();if(q<.42)return{op:"x",v:rnd()<.8?2:3};if(q<.62){const fam=pick(["cat","chick","horse"]);return{op:"+",v:2+ri(3)+Math.floor(lv/2),fam}}return{op:"+",v:5+ri(6)+lv*3}}
   const q=rnd();if(q<.5)return{op:"-",v:3+ri(5)+lv*2};return{op:"/",v:rnd()<.75?2:3}};
  const both=rnd()<.3;const a=mk(true),b=both?mk(true):mk(false);const left=rnd()<.5;
  const g={type:"gates",z,L:left?a:b,R:left?b:a};objs.push(g);
  const ra=sim(g.L),rb=sim(g.R);const best=power(ra)>=power(rb)?ra:rb;Object.assign(c,best);z+=30}
 const bp=power(c);const k=Math.min(.85,.5+.03*lv);
 const boss={type:"boss",z:z+20,hp:Math.max(20,Math.round(bp*k*R.up.boss>0?bp*k:20)),atk:Math.max(1,Math.round(bp*(.25+.02*Math.min(lv,15)))),img:BOSS_IMG[lv%BOSS_IMG.length],n:BOSS_N[lv%BOSS_N.length]};
 boss.hp=Math.max(20,Math.round(bp*k));boss.max=boss.hp;objs.push(boss);
 return{objs,len:boss.z,bestPower:bp}}

/* ---------- 开一关 ---------- */
function startLevel(){const g=genLevel(R.lv);L={objs:g.objs,len:g.len,d:0,x:0,tx:0,c:{frog:R.up.start,cat:R.up.cat,chick:R.up.chick,horse:R.up.horse},
 mode:"run",shield:R.up.shield,pops:[],disp:0,shake:0,fight:null,bossFx:null,stack:null,t:0,bg:BGS[R.lv%BGS.length],dead:false,best:g.bestPower};
 L.disp=total(L.c);}

/* ---------- 每帧推进 ---------- */
function step(dt){if(!L)return;L.t+=dt;L.shake=Math.max(0,L.shake-dt*30);
 L.x+=(L.tx-L.x)*Math.min(1,dt*10);
 if(L.flash){L.flash.t+=dt;if(L.flash.t>.35)L.flash=null}L.squash=(L.squash||0)*Math.pow(.02,dt);L.camX=(L.camX||0)+((L.x*.35)-(L.camX||0))*Math.min(1,dt*4);
 const tot=total(L.c);if(R&&tot>R.maxCrowd)R.maxCrowd=tot;L.disp+=(tot-L.disp)*Math.min(1,dt*6);if(Math.abs(L.disp-tot)<.5)L.disp=tot;
 for(const p of L.pops)p.t+=dt;L.pops=L.pops.filter(p=>p.t<1.1);
 if(L.mode==="run"){const d0=L.d;L.d+=SPEED*dt*(L.fast||1);
  for(const o of L.objs){if(o.done)continue;const rz=o.z-L.d;
   if(o.type==="blade"&&o.sp){o.x=Math.sin(L.t*o.sp*2+o.ph)*.55}
   if(o.type==="squad"&&rz<36){o.x=(o.x||0)+(L.x*.85-(o.x||0))*Math.min(1,dt*1.2)}
   if(o.type==="gates"&&rz<=0){o.done=1;const side=L.x<0?o.L:o.R;o.took=L.x<0?"L":"R";const r=gateApply(side,L.c);R.gates++;L.flash={c:r.good?"#ffffff":"#e5191c",t:0};L.squash=r.good?1:-1;popW(r.txt,r.good?"good":"bad");r.good?SFX.gateGood(side.op):SFX.gateBad();if(!r.good)L.shake=6;checkDead()}
   else if(o.type==="blade"&&rz<=0){o.done=1;if(Math.abs(L.x-o.x)<o.w+crowdR()/RW*.9){const n=Math.max(1,Math.ceil(total(L.c)*.15*R.up.blade));lose(L.c,n);popW(`刀片 −${n}`,"bad");SFX.blade();L.shake=10;checkDead()}}
   else if(o.type==="pit"&&rz<=0){o.done=1;const t=total(L.c),safe=L.c.chick*4;if(t>safe){const n=Math.ceil((t-safe)*.5);lose(L.c,n);popW(`掉坑 −${n}`,"bad");SFX.fall();L.shake=8}else{popW("奶鸡带着大家飞过去了！","good");SFX.flap()}checkDead()}
   else if(o.type==="squad"&&rz<=1.5){o.done=1;L.mode="fight";L.fight={o,n:o.n,t:0};SFX.clash()}
   else if(o.type==="boss"&&rz<=6){o.done=1;L.mode="boss";L.bossFx={o,hp:o.hp,t:0,acc:0};SFX.bossIn()}}}
 else if(L.mode==="fight"){const F_=L.fight;F_.t+=dt;const rate=Math.max(6,F_.o.n*1.6);const k=Math.min(F_.n,rate*dt);
  const p=power(L.c);if(p<=0){L.mode="dead";return}const used=Math.min(k,p);F_.n-=used;F_.acc=(F_.acc||0)+used;if(F_.acc>=1){const q=Math.floor(F_.acc);F_.acc-=q;lose(L.c,q,true)}if(Math.random()<dt*14)SFX.hit();
  if(total(L.c)<=0){L.mode="dead";SFX.lose();return}if(F_.n<=0.001){if(F_.acc>0.5)lose(L.c,1,true);if(total(L.c)<=0){L.mode="dead";SFX.lose();return}L.mode="run";popW("小队打赢了！","good");SFX.win2()}}
 else if(L.mode==="boss"){const B=L.bossFx;B.t+=dt;const dps=power(L.c)*.9*R.up.boss;B.hp-=dps*dt;B.acc+=B.o.atk*dt*.9;if(B.acc>=1){const n=Math.floor(B.acc);B.acc-=n;lose(L.c,n,true)}
  if(Math.random()<dt*10)SFX.hit();
  if(total(L.c)<=0){L.mode="dead";SFX.lose();return}
  if(B.hp<=0){B.hp=0;R.bosses++;L.mode="stack";L.stack={n:total(L.c),t:0,h:0,c:{...L.c}};SFX.bossDown();L.shake=16;popW(`打倒了 ${B.o.n}！`,"good")}}
 else if(L.mode==="stack"){const S=L.stack;S.t+=dt;const target=S.n;S.h=Math.min(target,S.h+Math.max(8,target*.9)*dt);
  const lvl=stackLevel(Math.floor(S.h));if(lvl!==S.lvl){S.lvl=lvl;SFX.stackUp(lvl)}
  if(S.h>=target&&S.t>1.2&&!S.done){S.done=1;S.mult=STACK_M[stackLevel(target)]*R.up.stack;S.gain=Math.round(target*10*S.mult);R.score+=S.gain;L.mode="clear";SFX.win()}}
}
function stackLevel(n){let i=0;while(i+1<STACK_T.length&&n>=STACK_T[i+1])i++;return i}
function checkDead(){if(total(L.c)<=0){L.mode="dead";SFX.lose()}}
function popW(t,cls){L.pops.push({t:0,txt:t,cls,x:L.x});L.squash=cls==="good"?1:-1}
function crowdR(){const n=Math.min(70,Math.max(1,Math.round(L.disp)));return 26+Math.sqrt(n)*17}

/* ---------- 投影 ---------- */
const pY=z=>HY+F/(z+ZC),pS=z=>ZC/(z+ZC),pX=(x,z)=>W/2+(x-((L&&L.camX)||0))*RW*pS(z);

if(typeof module!=="undefined")module.exports={get R(){return R},get L(){return L},newRunState,startLevel,step,total,power,gateApply,genLevel,setRnd:f=>RND=f};
