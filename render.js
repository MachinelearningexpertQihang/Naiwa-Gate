/* ===================== 数字门 · 画面（像素风） =====================
   跟奶蛙牌一套：像素字、深色描边、厚边招牌、红黑金。
   - 整个画面先按一半分辨率画到小画布上，再「不平滑」放大 → 一颗颗像素点
   - 地面和跑道的颜色从每关的背景图里取，和背景是一家人
   - 门：像素招牌，上亮下暗的厚边。好门蓝（奶蛙牌的筹码蓝），坏门红，家族门用家族色 */
let CTX=null;
const PX=2;                      // 像素块大小：2 = 半分辨率
const SPR={};
const INK="#140d0a",GOLD="#ffc83d",CHIP="#2f8cff",MULT="#ef5a6f";
const PIX="'NPixel','PingFang SC',monospace";
let LO=null,LG=null;
function lowCanvas(){if(!LO||LO.height!==Math.ceil(H/PX)){LO=document.createElement("canvas");LO.width=W/PX;LO.height=Math.ceil(H/PX);LG=LO.getContext("2d")}return LG}

/* 角色贴图：深色描边 + 落影（每种只画一次） */
function sprite(key,tint){const id=key+(tint||"");if(SPR[id])return SPR[id];const im=IMGS[key];if(!im||!im.width)return null;
 const S=140,pad=12;const c=document.createElement("canvas");c.width=c.height=S;const g=c.getContext("2d");
 const sc=(S-pad*2)/Math.max(im.width,im.height),w=im.width*sc,h=im.height*sc,x=(S-w)/2,y=S-pad-h;
 const sil=col=>{const t=document.createElement("canvas");t.width=t.height=S;const tg=t.getContext("2d");tg.drawImage(im,x,y,w,h);tg.globalCompositeOperation="source-in";tg.fillStyle=col;tg.fillRect(0,0,S,S);return t};
 const blk=sil(INK);g.globalAlpha=.35;g.drawImage(blk,5,6);g.globalAlpha=1;
 for(let a=0;a<8;a++)g.drawImage(blk,Math.round(Math.cos(a/8*Math.PI*2)*4),Math.round(Math.sin(a/8*Math.PI*2)*4));
 g.drawImage(im,x,y,w,h);
 if(tint){g.globalCompositeOperation="source-atop";g.fillStyle=tint;g.globalAlpha=.45;g.fillRect(0,0,S,S);g.globalAlpha=1;g.globalCompositeOperation="source-over"}
 SPR[id]=c;return c}

/* ---------- 从背景图里取色 ---------- */
const PAL={};
function hsl(r,g,b){r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);let h=0,s=0,l=(mx+mn)/2;if(mx!==mn){const d=mx-mn;s=l>.5?d/(2-mx-mn):d/(mx+mn);h=mx===r?(g-b)/d+(g<b?6:0):mx===g?(b-r)/d+2:(r-g)/d+4;h/=6}return[h*360,s*100,l*100]}
const col=(h,s,l)=>`hsl(${Math.round(h)},${Math.round(Math.max(0,Math.min(100,s)))}%,${Math.round(Math.max(0,Math.min(100,l)))}%)`;
/* 每张背景图下半部分的平均色（h,s,l），用 tools 里的脚本预先算好，免得运行时读像素 */
const BG_HSL={"sky":[221,40,46,"#4c618d"],"swamp":[154,18,19,"#161a1a"],"ice":[210,46,49,"#2d547e"],"teaarena":[31,62,47,"#674931"],"sea":[203,58,33,"#11273e"],"low2":[205,36,39,"#2f495e"],"gears":[26,65,26,"#2a1309"],"lava":[11,73,33,"#60160f"],"mirror":[244,34,46,"#3b3b65"],"throne":[28,29,37,"#5d5451"]};
/* 1.5：路、地面、路沿、地平线雾都跟着背景图的色相走（以前路面几乎是白灰色，和背景对不上） */
function palOf(bg){if(PAL[bg])return PAL[bg];let [h,s,l,bot]=BG_HSL[bg]||[30,30,40,"#3a3030"];
 s=Math.min(60,Math.max(24,s));const dk=l<30;   // 暗背景：路也压暗一点，不然一条白路很跳
 return PAL[bg]={g1:col(h,s*.9,Math.max(16,Math.min(38,l*.8))),g2:col(h,s,Math.max(11,Math.min(31,l*.62))),
  road1:col(h,s*.55,dk?60:70),road2:col(h,s*.6,dk?53:63),seam:col(h,s*.7,dk?38:46),
  curb1:col(h,s*.95,dk?20:26),curb2:col(h,s*.35,dk?78:86),mid:col(h,s*.6,48),
  hor:bot}}

function draw(){const C=CTX;if(!C)return;if(!L){C.fillStyle=INK;C.fillRect(0,0,W,H);return}
 const g=lowCanvas();g.setTransform(1/PX,0,0,1/PX,0,0);g.imageSmoothingEnabled=true;
 g.save();if(L.shake)g.translate(Math.round((Math.random()-.5)*L.shake/PX)*PX,Math.round((Math.random()-.5)*L.shake/PX)*PX);
 drawSky(g);drawGround(g);drawRoad(g);
 const vis=L.objs.filter(o=>{const rz=o.z-L.d;if(o.gone)return false;if(o.type==="boss"&&o.mini&&o.done&&!(L.mode==="boss"&&L.bossFx&&L.bossFx.o===o))return false;return rz>-3&&rz<FAR&&!(o.type!=="boss"&&o.type!=="pit"&&o.type!=="gates"&&o.type!=="chest"&&o.done)}).sort((a,b)=>b.z-a.z);
 for(const o of vis){const rz=o.z-L.d;if(o.type==="gates")drawGates(g,o,rz);else if(o.type==="blade")drawBlade(g,o,rz);else if(o.type==="hammer")drawHammer(g,o,rz);else if(o.type==="squad")drawSquad(g,o,rz,o.n,!!(L.clash&&L.clash.o===o));else if(o.type==="coin")drawCoin(g,o,rz);else if(o.type==="drop")drawDrop(g,o,rz);else if(o.type==="chest")drawChest(g,o,rz);else if(o.type==="gold")drawGoldSign(g,o,rz);else if(o.type==="boss"&&L.mode!=="stack"&&L.mode!=="clear")drawBoss(g,o,Math.max(6,rz))}
 if(L.clash&&L.clash.back)drawSquad(g,L.clash.o,-1.2,L.clash.n,true);
 if(L.chase)drawSquad(g,{x:L.x,img:L.chase.img},L.chase.back,L.chase.n,false);
 if(L.mode==="stack"||L.mode==="clear")drawStack(g);else drawCrowd(g,!!L.demo);
 drawFly(g);
 if(L.mode==="boss"&&L.bossFx&&L.bossFx.tele)drawTele(g,L.bossFx.tele);
 if(L.mech==="dark")drawDark(g);
 if(L.combo>=3&&L.mode==="run"&&!L.demo){const k=Math.min(1,L.combo/12);const fs=48+Math.round(k*24);ptext(g,`连对 ×${L.combo}`,W-24,HUD_H+90,fs,L.combo>=10?"#ff8fd8":GOLD,INK,"right")}
 if(L.goldFrog&&L.mode==="run")ptext(g,"金奶蛙在队里：到终点分数 ×2",24,HUD_H+90,26,GOLD,INK,"left");
 if(L.frozen>0&&L.mode==="boss")ptext(g,`冻住了 ${Math.ceil(L.frozen)}`,W/2,pY(0)+70,40,"#bfe6ff",INK);
 drawWx(g);
 if(L.goldT>0)drawGoldTime(g);
 drawPops(g);
 if(L.flash){const a=1-L.flash.t/.35;g.globalAlpha=.3*a;g.fillStyle=L.flash.c;g.fillRect(0,0,W,H);g.globalAlpha=1}
 g.restore();
 C.imageSmoothingEnabled=false;C.drawImage(LO,0,0,LO.width,LO.height,0,0,W,LO.height*PX);
 // 很淡的像素扫描线
 C.fillStyle=SCAN||(SCAN=scan(C));C.fillRect(0,0,W,H)}
let SCAN=null;function scan(C){const c=document.createElement("canvas");c.width=4;c.height=4;const g=c.getContext("2d");g.fillStyle="rgba(0,0,0,.07)";g.fillRect(0,0,4,2);return C.createPattern(c,"repeat")}

/* 天空：背景图原色，地平线一层同色系的雾 */
const SKY={};
function drawSky(g){const key=L.bg+"_"+H;let c=SKY[key];if(!c){c=document.createElement("canvas");c.width=W;c.height=HY+30;const x=c.getContext("2d");
  x.fillStyle=INK;x.fillRect(0,0,W,HY+30);const im=IMGS["bg_"+L.bg];
  if(im&&im.width){const s=Math.max(W/im.width,(HY+60)/im.height)*1.08;const iw=im.width*s,ih=im.height*s;x.drawImage(im,(W-iw)/2,HY+40-ih,iw,ih)}
  const P=palOf(L.bg);const fg=x.createLinearGradient(0,HY-90,0,HY+30);fg.addColorStop(0,P.hor+"00");fg.addColorStop(.75,P.hor+"cc");fg.addColorStop(1,P.g1);x.fillStyle=fg;x.fillRect(0,HY-110,W,140);
  SKY[key]=c}
 g.drawImage(c,0,0)}
/* 地面：背景色系的两种深浅，一条条往镜头方向跑 */
function drawGround(g){const P=palOf(L.bg);g.fillStyle=P.g1;g.fillRect(0,HY+20,W,H-HY);
 for(let i=60;i>=-2;i--){const z0=i*2-(L.d%4);if(Math.floor((i*2+L.d-(L.d%4))/2)%2)continue;const z1=z0+2;if(z1<-3)continue;const y0=pY(Math.max(-3,z0)),y1=pY(z1);g.fillStyle=P.g2;g.fillRect(0,y1,W,y0-y1+1)}}
function quad(g,xa,xb,ya,xc,xd,yb){g.beginPath();g.moveTo(xa,ya);g.lineTo(xb,ya);g.lineTo(xd,yb);g.lineTo(xc,yb);g.closePath();g.fill()}
function drawRoad(g){const off=(L.camX||0),P=palOf(L.bg);
 const zF=124,zN=-3,sF=pS(zF),sN=pS(zN),yF=pY(zF),yN=pY(zN),cF=W/2-off*RW*sF,cN=W/2-off*RW*sN;
 g.fillStyle=INK;quad(g,cF-RW*1.18*sF,cF+RW*1.18*sF,yF,cN-RW*1.18*sN,cN+RW*1.18*sN,yN);
 g.fillStyle=P.road1;quad(g,cF-RW*1.04*sF,cF+RW*1.04*sF,yF,cN-RW*1.04*sN,cN+RW*1.04*sN,yN);
 for(let i=62;i>=-2;i--){const z0=i*2-(L.d%4),z1=z0+2;if(z1<-3)continue;const za=Math.max(-3,z0);const y0=pY(za),y1=pY(z1),s0=pS(za),s1=pS(z1);const c0=W/2-off*RW*s0,c1=W/2-off*RW*s1;const odd=Math.floor((i*2+L.d-(L.d%4))/2)%2;
  if(odd){g.fillStyle=P.road2;quad(g,c1-RW*1.04*s1,c1+RW*1.04*s1,y1,c0-RW*1.04*s0,c0+RW*1.04*s0,y0)}
  g.fillStyle=P.seam;g.fillRect(c1-RW*1.04*s1,y1,RW*2.08*s1,Math.max(2,4*s1));
  g.fillStyle=odd?P.curb1:P.curb2;quad(g,c1-RW*1.16*s1,c1-RW*1.04*s1,y1,c0-RW*1.16*s0,c0-RW*1.04*s0,y0);quad(g,c1+RW*1.04*s1,c1+RW*1.16*s1,y1,c0+RW*1.04*s0,c0+RW*1.16*s0,y0);
  if(i%2===0){g.fillStyle=P.mid;quad(g,c1-5*s1,c1+5*s1,y1,c0-5*s0,c0+5*s0,y0)}}
 for(const o of L.objs){if(o.type!=="pit")continue;const rz=o.z-L.d;if(rz+o.len<-3||rz>FAR)continue;const z0=Math.max(-2.5,rz),z1=rz+o.len;const y0=pY(z0),y1=pY(z1),s0=pS(z0),s1=pS(z1);const c0=W/2-off*RW*s0,c1=W/2-off*RW*s1;
  g.fillStyle=GOLD;quad(g,c1-RW*1.1*s1,c1+RW*1.1*s1,y1-6*s1,c0-RW*1.1*s0,c0+RW*1.1*s0,y0+6*s0);
  g.fillStyle=INK;quad(g,c1-RW*1.02*s1,c1+RW*1.02*s1,y1+4*s1,c0-RW*1.02*s0,c0+RW*1.02*s0,y0-2*s0);
  if(rz>3){const sf=pitSafe(o);plate(g,(o.lava?"熔岩坑！":"坑！")+(sf>0?`奶鸡能带 ${sf.toLocaleString()} 只飞过`:"没奶鸡，会掉一半"),c1,y1-30*s1,Math.round(34*s1),INK,o.lava?"#ff7a3d":GOLD,"#fff")}}
 for(const o of L.objs){if(o.type!=="mud"&&o.type!=="finish")continue;const rz=o.z-L.d;const len=o.type==="mud"?o.len:1.2;if(rz+len<-3||rz>FAR)continue;const z0=Math.max(-2.5,rz),z1=rz+len;const y0=pY(z0),y1=pY(z1),s0=pS(z0),s1=pS(z1);const c0=W/2-off*RW*s0,c1=W/2-off*RW*s1;
  if(o.type==="finish"){const n=8;for(let i=0;i<n;i++){const a=-1.04+i*2.08/n,b=a+2.08/n;g.fillStyle=i%2?INK:"#fff";quad(g,c1+RW*a*s1,c1+RW*b*s1,y1,c0+RW*a*s0,c0+RW*b*s0,(y0+y1)/2);g.fillStyle=i%2?"#fff":INK;quad(g,c1+RW*a*s1,c1+RW*b*s1,(y0+y1)/2,c0+RW*a*s0,c0+RW*b*s0,y0)}
   if(rz>2){const h=300*s1;g.fillStyle="#4a3424";g.fillRect(c1-RW*1.1*s1,y1-h,10*s1,h);g.fillRect(c1+RW*1.1*s1-10*s1,y1-h,10*s1,h);bevel(g,c1-RW*1.1*s1,y1-h,RW*2.2*s1,70*s1,GOLD,"#fff3a8","#c98a10",Math.max(3,6*s1));ptext(g,"终点 · 叠罗汉",c1,y1-h+50*s1,Math.round(40*s1),INK,"#fff3a8")}continue}
  const a=o.side<0?-1.04:0,b=o.side<0?0:1.04;
  g.fillStyle="#2a1c10";quad(g,c1+RW*(a-.03)*s1,c1+RW*(b+.03)*s1,y1,c0+RW*(a-.03)*s0,c0+RW*(b+.03)*s0,y0);
  g.fillStyle="#5a4024";quad(g,c1+RW*a*s1,c1+RW*b*s1,y1+3*s1,c0+RW*a*s0,c0+RW*b*s0,y0-3*s0);
  for(let i=0;i<5;i++){const bz=rz+((i*1.37+L.t*.4)%len);if(bz<-2.5)continue;const bs=pS(bz),by=pY(bz),bx=W/2+(((o.side<0?-.52:.52)+Math.sin(i*2.3)*.35)-off)*RW*bs;g.fillStyle="#7a5a34";g.fillRect(bx-10*bs,by-6*bs,20*bs,10*bs)}
  if(rz>3)plate(g,"泥潭",(c1+(c1+RW*(a+b)*s1))/2,y1-24*s1,Math.round(34*s1),"#5a4024","#8a6a40","#fff")}}

/* ---------- 像素字和像素牌子 ---------- */
function ptext(g,t,x,y,size,fill="#fff",sh=INK,align="center"){g.font=`${size}px ${PIX}`;g.textAlign=align;const o=Math.max(2,Math.round(size/12)*2);
 g.fillStyle=sh;for(const [dx,dy] of [[-o/2,0],[o/2,0],[0,-o/2],[0,o/2]])g.fillText(t,x+dx,y+dy);g.fillText(t,x+o,y+o);g.fillStyle=fill;g.fillText(t,x,y)}
/* 厚边牌子：黑边 → 底色 → 上亮下暗 */
function bevel(g,x,y,w,h,base,hi,lo,b){b=b||Math.max(4,Math.round(h*.08));g.fillStyle=INK;g.fillRect(x-b,y-b,w+b*2,h+b*2);g.fillStyle=base;g.fillRect(x,y,w,h);g.fillStyle=hi;g.fillRect(x,y,w,b);g.fillStyle=lo;g.fillRect(x,y+h-b,w,b)}
function plate(g,t,x,y,size,bg,edge,fg){g.font=`${size}px ${PIX}`;const w=g.measureText(t).width+size*.9,h=size*1.4;bevel(g,x-w/2,y-h*.78,w,h,bg,edge,bg,Math.max(3,size*.12));ptext(g,t,x,y+size*.08,size,fg,INK)}
const GC={good:[CHIP,"#7cc0ff","#1a5bb8"],bad:[MULT,"#ffa3b1","#a8324a"],q:["#8a5cf0","#c4a8ff","#5a34b0"],dark:["#3a3448","#5a5468","#221e2c"]};
function famCol(k){const c=FAM[k].c;return[c,"rgba(255,255,255,.6)","rgba(0,0,0,.3)"]}
const gateKind=gt=>gt.op==="?"?"q":gt.fam&&gt.fam!=="frog"?"fam":gateGood(gt)?"good":"bad";
function drawGates(g,o,rz){if(rz<-2)return;const s=pS(rz),y=pY(rz),h=360*s,off=(L.camX||0)*RW*s;const pulse=1+Math.sin(L.t*6)*.04;
 for(const side of ["L","R"]){const gt=o[side];if(o.done)continue;
  const cx=W/2-off,mid=cx+gShift(o)*RW*s;const x0=side==="L"?cx-RW*1.0*s:mid+10*s,x1=side==="L"?mid-10*s:cx+RW*1.0*s;const hid=(L.mech==="dark"&&rz>24)||(L.wx==="fog"&&rz>19);let kind=hid?"dark":gateKind(gt);const C=kind==="fam"?famCol(gt.fam):GC[kind];
  // 木柱子
  g.fillStyle="#4a3424";g.fillRect(x0,y-h*.66,12*s,h*.66);g.fillRect(x1-12*s,y-h*.66,12*s,h*.66);g.fillStyle=INK;g.fillRect(x0,y-h*.66,4*s,h*.66);g.fillRect(x1-4*s,y-h*.66,4*s,h*.66);
  // 门帘：半透明色块
  g.globalAlpha=.25;g.fillStyle=C[0];g.fillRect(x0+12*s,y-h*.62,x1-x0-24*s,h*.62);g.globalAlpha=1;
  // 招牌
  const bh=h*.4,by=y-h*1.0;bevel(g,x0,by,x1-x0,bh,C[0],C[1],C[2],Math.max(3,8*s));
  const tx=(x0+x1)/2,lab=hid?"?":gateLabel(gt),good=kind!=="bad";const fs=Math.round((lab.length>5?70:lab.length>3?92:120)*s*(good?pulse:1));
  if(kind==="fam"){const sp=sprite(FAM[gt.fam].img);const sz=120*s;if(sp)g.drawImage(sp,x0+2*s,by-sz*.3,sz,sz);ptext(g,lab,tx+28*s,by+bh*.66,Math.round(fs*.8),"#fff",INK);ptext(g,FAM[gt.fam].n,tx+28*s,by+bh*.96,Math.round(28*s),"#fff",INK)}
  else ptext(g,lab,tx,by+bh*.7,fs,"#fff",INK);
  const gn=gateNow(gt);const tag=hid?"看不清":kind==="q"?"盲盒":gt.flip?"会变":kind==="good"?(gn.op==="x"?"翻倍":"加人"):(gn.op==="/"?"砍半":"减人");
  if(kind!=="fam")plate(g,tag,tx,by+bh+40*s,Math.round(26*s),INK,C[0],"#fff")}
 if(o.mv&&!o.done&&rz>2)plate(g,"⇆ 会滑",W/2-off+gShift(o)*RW*s,y-h*1.08,Math.round(30*s),INK,GOLD,"#fff")}
function drawBlade(g,o,rz){const s=pS(rz),y=pY(rz),x=pX(o.x,rz),r=o.w*RW*s*.85;
 g.fillStyle="rgba(0,0,0,.3)";g.beginPath();g.ellipse(x,y,r,r*.22,0,0,7);g.fill();
 g.fillStyle=INK;g.fillRect(x-6*s,y-r*1.1,12*s,r*1.1);
 g.save();g.translate(x,y-r*1.15);g.rotate(Math.floor(L.t*14*4)/4);g.fillStyle="#d8dde4";g.strokeStyle=INK;g.lineWidth=Math.max(3,8*s);g.beginPath();for(let i=0;i<16;i++){const a=i/16*Math.PI*2,rr=i%2?r*.74:r;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.stroke();g.fill();
 g.fillStyle=MULT;g.fillRect(-r*.3,-r*.3,r*.6,r*.6);g.restore()}
function blob(n){const pts=[];const ga=2.39996;for(let i=0;i<n;i++){const r=Math.sqrt(i+.5)*17;pts.push([Math.cos(i*ga)*r,Math.sin(i*ga)*r*.45,i])}return pts}
const BLOB=blob(80);
function famList(c,n){const t=total(c)||1;const out=[];const order=["horse","chick","cat","frog"];const q={};for(const k of order)q[k]=Math.round(c[k]/t*n);const sum=Object.values(q).reduce((a,b)=>a+b,0);q.frog+=n-sum;for(const k of order)for(let i=0;i<Math.max(0,q[k]);i++)out.push(k);while(out.length<n)out.push("frog");return out.slice(0,n)}
/* 合体：每 1000 只 → 1 只大奶蛙，每 1 万只 → 1 只巨型奶蛙（最多画 5 只巨型 + 9 只大的） */
const GPOS=[[0,-8],[-78,-18],[78,-18],[-44,12],[44,12]];
function drawCrowd(g,demo){const tot=total(L.c);const D=Math.round(L.disp);const gi=Math.min(5,Math.floor(D/10000)),bi=Math.min(9,Math.floor((D%10000)/1000));const merged=gi+bi>0;
 const n=merged?Math.min(46,Math.max(10,Math.round((D%1000)/22)+10)):Math.min(70,Math.max(tot>0?1:0,Math.round(Math.min(L.disp,70))));const cx=pX(L.x,0),cy=pY(0);const fl=famList(L.c,n);
 const sq=L.squash||0;const sx=1+sq*.12,sy=1-sq*.08;
 const r=crowdR();g.fillStyle="rgba(0,0,0,.3)";g.beginPath();g.ellipse(cx+6,cy+8,r*1.15,r*.42,0,0,7);g.fill();
 const off=merged?18:0;const pts=BLOB.slice(off,off+n).map((p,i)=>[p[0]*(merged?1.12:1),p[1]*(merged?1.12:1),fl[i],p[2],1]);
 for(let j=0;j<gi;j++)pts.push([GPOS[j][0],GPOS[j][1]-4,"G",100+j,2.7]);
 for(let j=0;j<bi;j++){const a=j/Math.max(1,bi)*Math.PI*2+.4,rr=gi?118:(bi>1?62:0);pts.push([Math.cos(a)*rr,Math.sin(a)*rr*.42,"B",200+j,1.75])}
 pts.sort((a,b)=>a[1]-b[1]);
 for(const [dx,dy,k0,i,mul] of pts){const big=mul>1;const k=big?"frog":k0;const sp=big&&k0==="G"?sprite("nw"):sprite(FAM[k].img);if(!sp)continue;const ph=L.t*(big?8:14)+i*1.7;const bob=Math.round(Math.abs(Math.sin(ph))*(L.cheer>0?18:5)*(big?1.6:1))*2;const sz=(k==="horse"?96:84)*mul;
  if(k0==="G"){g.fillStyle="rgba(255,200,61,.35)";g.beginPath();g.ellipse(cx+dx*sx,cy+dy+4,sz*.42,sz*.13,0,0,7);g.fill()}
  g.save();g.translate(cx+dx*sx,cy+dy);g.scale(sx,sy);g.drawImage(sp,-sz/2,-sz-bob,sz,sz);if(HAT_ON)drawHat(g,FAM[k].img,-sz/2,-sz-bob,sz);g.restore()}
 if(L.goldFrog){const gs=sprite("nw","#ffd23f");const gz=104,gy=cy+r*.28,gb=Math.round(Math.abs(Math.sin(L.t*12))*6)*2;if(gs){g.drawImage(gs,cx-gz/2,gy-gz-gb,gz,gz);if(HAT_ON)drawHat(g,"nw",cx-gz/2,gy-gz-gb,gz)}
  for(let i=0;i<4;i++){const a=L.t*3+i*1.57;g.fillStyle=i%2?"#fff":GOLD;const q=Math.sin(L.t*8+i)>0?8:4;g.fillRect(Math.round((cx+Math.cos(a)*46)/4)*4,Math.round((gy-60+Math.sin(a)*30)/4)*4,q,q)}}
 if(demo)return;
 // 人数牌：黑底金边，像奶蛙牌的计分牌
 const lab=Math.round(L.disp).toLocaleString();const ty=cy-r*.45-104-(gi?130:bi?52:0);g.font=`60px ${PIX}`;const tw=Math.max(130,g.measureText(lab).width+52);
 bevel(g,cx-tw/2,ty-60,tw,76,INK,GOLD,INK,6);ptext(g,lab,cx,ty,60,"#fff",INK);
 g.fillStyle=GOLD;g.fillRect(cx-10,ty+22,20,8);g.fillRect(cx-4,ty+30,8,8);
 const fams=FAM_K.filter(k=>k!=="frog"&&L.c[k]>0);if(fams.length){let x=cx-(fams.length*104)/2+52;for(const k of fams){const sp=sprite(FAM[k].img);if(sp)g.drawImage(sp,x-50,ty-130,52,52);ptext(g,String(L.c[k]),x+16,ty-88,36,"#fff",INK,"left");x+=104}}}
function drawSquad(g,o,rz,n,fighting){const s=pS(rz),y=pY(rz),sqx=o.x||0,cx=W/2+(sqx-(L.camX||0))*RW*s;const k=Math.min(40,Math.max(1,Math.ceil(n)));const pts=BLOB.slice(0,k).slice().sort((a,b)=>a[1]-b[1]);const sp=sprite(o.img,MULT);
 g.fillStyle="rgba(80,0,0,.3)";g.beginPath();g.ellipse(cx,y+4*s,(40+Math.sqrt(k)*24)*s,(16+Math.sqrt(k)*8)*s,0,0,7);g.fill();
 for(const [dx,dy,i] of pts){const sz=86*s;const bob=fighting?Math.abs(Math.sin(L.t*30+i))*14*s:Math.abs(Math.sin(L.t*5+i))*4*s;if(sp)g.drawImage(sp,cx+dx*s*1.35-sz/2,y+dy*s-sz-bob,sz,sz)}
 const lab=Math.ceil(n).toLocaleString();const fs=Math.round(54*s);g.font=`${fs}px ${PIX}`;const tw=Math.max(100*s,g.measureText(lab).width+44*s);const ty=y-(150+Math.sqrt(k)*10)*s;
 bevel(g,cx-tw/2,ty-fs*1.05,tw,fs*1.35,MULT,"#ffa3b1","#a8324a",Math.max(3,6*s));ptext(g,lab,cx,ty+fs*.12,fs,"#fff",INK);
 if(fighting){for(let i=0;i<5;i++){const a=Math.random()*7,rr2=60+Math.random()*90;g.fillStyle=["#fff",GOLD,MULT,"#fff",INK][i];const q=8+Math.floor(Math.random()*3)*4;g.fillRect(Math.round((cx+Math.cos(a)*rr2)/4)*4,Math.round((y-40+Math.sin(a)*rr2*.4)/4)*4,q,q)}}}
function drawBoss(g,o,rz){const s=pS(rz),y=pY(rz),cx=W/2-(L.camX||0)*RW*s;const sp=sprite(o.img);const sz=560*s;const hit=L.mode==="boss";const shk=hit?Math.round(Math.sin(L.t*50)*3)*2:0;
 g.fillStyle="rgba(0,0,0,.35)";g.beginPath();g.ellipse(cx+8,y+6,sz*.42,sz*.1,0,0,7);g.fill();
 if(sp){g.save();g.translate(cx+shk,y);const br=hit?1+Math.sin(L.t*16)*.03:1+Math.sin(L.t*3)*.02;g.scale(br,1/br);g.drawImage(sp,-sz/2,-sz,sz,sz);g.restore()}
 const hp=L.bossFx?L.bossFx.hp:o.hp;const k=Math.max(.6,s);const bw=460*k,bx=cx-bw/2,by=y-sz-56*k,bh=40*k;
 bevel(g,bx,by,bw,bh,"#3a1418","#5a2028","#22080c",6);g.fillStyle=MULT;g.fillRect(bx,by,Math.max(0,bw*Math.max(0,hp)/o.max),bh);g.fillStyle="#ffa3b1";g.fillRect(bx,by,Math.max(0,bw*Math.max(0,hp)/o.max),6);
 ptext(g,Math.ceil(Math.max(0,hp)).toLocaleString(),cx,by+bh*.8,Math.round(30*k),"#fff",INK);
 plate(g,"首领 "+o.n,cx,by-30*k,Math.round(34*k),"#5b1f78","#b04ad8","#fff")}
function drawStack(g){const S=L.stack;const h=Math.floor(S.h);const baseY=pY(0);const top=stackPx(h);const cam=Math.max(0,top-(baseY-440));
 g.save();g.translate(0,cam);
 g.fillStyle="rgba(255,255,255,.3)";g.fillRect(W/2+64,baseY-stackPx(STACK_T[STACK_T.length-1]),8,stackPx(STACK_T[STACK_T.length-1]));
 for(let i=1;i<STACK_T.length;i++){const yy=baseY-stackPx(STACK_T[i]);if(yy+cam<-80||yy+cam>H+40)continue;const on=h>=STACK_T[i];const m=+(STACK_M[i]*R.up.stack).toFixed(1);
  g.fillStyle=on?GOLD:"rgba(255,255,255,.5)";g.fillRect(W/2+56,yy-4,40,8);bevel(g,W/2+96,yy-28,140,54,on?GOLD:INK,on?"#fff3a8":"#3a2a20",on?"#c98a10":INK,5);ptext(g,`×${m}`,W/2+166,yy+12,36,on?INK:"#fff",on?"#fff3a8":INK)}
 const vis=Math.min(26,Math.max(1,h));const fl=famList(S.c,vis);
 for(let i=0;i<vis;i++){const idx=vis<=1?0:Math.round(i*(Math.max(1,h)-1)/(vis-1));const yy=baseY-stackPx(idx);const k=fl[i%fl.length];const sp=sprite(FAM[k].img);const wob=Math.round(Math.sin(L.t*3+i*.7)*(2+i*.2))*2;if(sp){g.drawImage(sp,W/2-58+wob,yy-104,104,104);if(HAT_ON)drawHat(g,FAM[k].img,W/2-58+wob,yy-104,104)}}
 g.restore();
 if(L.panelOff){if(L.mode==="clear")confetti(g);return}
 const lv=stackLevel(h);const top0=HUD_H+40;
 bevel(g,80,top0,560,170,"#2c1e15","#4a3424",INK,6);
 ptext(g,`叠罗汉 ${h.toLocaleString()} 只`,W/2,top0+80,60,"#fff",INK);
 ptext(g,S.mult?`×${+S.mult.toFixed(2)}  +${S.gain.toLocaleString()} 分`:`×${+(STACK_M[lv]*R.up.stack).toFixed(1)}`,W/2,top0+140,48,GOLD,INK);
 if(L.mode==="clear")confetti(g)}
function stackPx(n){return n<=30?n*30:30*30+Math.log2(n/30)*260}
const CONF=[...Array(70)].map(()=>({x:Math.random()*720,y:-Math.random()*1600,v:220+Math.random()*320,c:[MULT,GOLD,CHIP,"#7dff8a","#fff"][Math.floor(Math.random()*5)],r:Math.random()*6}));
function confetti(g){for(const p of CONF){const y=(p.y+L.t*p.v)%H;g.fillStyle=p.c;const q=Math.sin(L.t*6+p.r)>0?12:8;g.fillRect(Math.round((p.x+Math.sin(L.t*3+p.r)*20)/4)*4,Math.round(y/4)*4,12,q)}}
function drawPops(g){L.pops.slice(-4).forEach((p,i)=>{const a=1-p.t/1.1;const x=pX(p.x!=null?p.x:L.x,0);const y=pY(0)-320-Math.round(p.t*140/4)*4-i*12;const sc=p.t<.12?.6+p.t/.12*.6:1.2-Math.min(.2,(p.t-.12));
  g.font=`60px ${PIX}`;const tw=g.measureText(p.txt).width+16;const fit=Math.min(1,(W-40)/(tw*sc));const hw=tw*sc*fit/2;const xx=clamp(x,20+hw,W-20-hw);
  g.globalAlpha=Math.max(0,Math.min(1,a*1.4));g.save();g.translate(xx,y);g.scale(sc*fit,sc*fit);
  ptext(g,p.txt,0,0,60,p.cls==="good"?GOLD:MULT,INK);g.restore();g.globalAlpha=1})}
function rr(g,x,y,w,h,r){r=Math.min(r,h/2,w/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}

/* ---------- 突发事件和机关 ---------- */
function drawCoin(g,o,rz){const s=pS(rz),y=pY(rz),x=pX(o.x,rz),r=70*s;const w=Math.abs(Math.cos(L.t*4))*r;
 g.fillStyle="rgba(0,0,0,.3)";g.beginPath();g.ellipse(x,y,r,r*.25,0,0,7);g.fill();
 const cy=y-r*1.6+Math.sin(L.t*3)*6*s;g.fillStyle=INK;g.fillRect(x-w-6*s,cy-r-6*s,w*2+12*s,r*2+12*s);g.fillStyle=GOLD;g.fillRect(x-w,cy-r,w*2,r*2);g.fillStyle="#fff3a8";g.fillRect(x-w,cy-r,w*2,r*.3);g.fillStyle="#c98a10";g.fillRect(x-w,cy+r*.7,w*2,r*.3);
 if(w>r*.4)ptext(g,"¥",x,cy+r*.35,Math.round(r*1.1),"#fff",INK);
 if(rz>2)plate(g,"赌一把 ×2 / ÷2",x,cy-r-34*s,Math.round(30*s),INK,GOLD,"#fff")}
function drawDrop(g,o,rz){const s=pS(rz),y=pY(rz),x=pX(o.x,rz);const sp=sprite("nw");const sz=110*s;const fall=Math.max(0,rz-1)*26*s+Math.abs(Math.sin(L.t*6+o.ph))*6*s;
 g.fillStyle="rgba(0,0,0,.3)";g.beginPath();g.ellipse(x,y,sz*.4,sz*.12,0,0,7);g.fill();
 if(sp){g.save();g.translate(x,y-fall);g.rotate(Math.sin(L.t*5+o.ph)*.3);g.drawImage(sp,-sz/2,-sz,sz,sz);g.restore()}
 if(rz<26)ptext(g,"+"+o.v,x,y-fall-sz-6*s,Math.round(40*s),GOLD,INK)}
function drawChest(g,o,rz){const s=pS(rz),y=pY(rz),x=pX(o.x,rz),w=150*s,h=110*s;
 g.fillStyle="rgba(0,0,0,.3)";g.beginPath();g.ellipse(x,y,w*.6,w*.15,0,0,7);g.fill();
 const by=y-h;bevel(g,x-w/2,by,w,h,"#8a5a2a","#b07a40","#5a3818",Math.max(3,8*s));g.fillStyle=GOLD;g.fillRect(x-w/2,by+h*.38,w,10*s);g.fillRect(x-12*s,by+h*.3,24*s,30*s);
 if(o.open){g.fillStyle="#fff3a8";g.globalAlpha=.6+Math.sin(L.t*10)*.2;g.fillRect(x-w*.4,by-60*s,w*.8,60*s);g.globalAlpha=1}
 else if(rz>2)plate(g,"宝箱！撞开",x,by-36*s,Math.round(32*s),INK,GOLD,"#fff")}
function drawGoldSign(g,o,rz){const s=pS(rz),y=pY(rz),off=(L.camX||0)*RW*s,cx=W/2-off;const h=330*s;
 g.fillStyle=GOLD;g.fillRect(cx-RW*1.06*s,y-h,14*s,h);g.fillRect(cx+RW*1.06*s-14*s,y-h,14*s,h);
 bevel(g,cx-RW*1.06*s,y-h,RW*2.12*s,90*s,GOLD,"#fff3a8","#c98a10",Math.max(3,8*s));ptext(g,"★ 黄金时间 ★",cx,y-h+64*s,Math.round(52*s),"#fff","#c98a10")}
function drawGoldTime(g){const a=Math.min(1,L.goldT)*(.55+Math.sin(L.t*8)*.15);g.globalAlpha=a;g.fillStyle=GOLD;const b=18;g.fillRect(0,0,W,b);g.fillRect(0,H-b,W,b);g.fillRect(0,0,b,H);g.fillRect(W-b,0,b,H);g.globalAlpha=1;
 ptext(g,`黄金时间 ${Math.ceil(L.goldT)}`,W/2,HUD_H+70,44,GOLD,INK)}
function drawHammer(g,o,rz){const s=pS(rz),y=pY(rz),x=pX(o.x,rz);const ph=((L.t+o.ph)%o.per)/o.per;const down=ph>.55;const lift=down?0:Math.sin(ph/.55*Math.PI/2)*1;const hh=420*s;
 const hy=y-30*s-lift*260*s;
 g.fillStyle="rgba(0,0,0,.3)";g.beginPath();g.ellipse(x,y,140*s,30*s,0,0,7);g.fill();
 if(down){g.fillStyle="rgba(255,200,61,.5)";g.fillRect(x-150*s,y-8*s,300*s,12*s)}
 g.fillStyle="#4a3424";g.fillRect(x-10*s,hy-hh,20*s,hh-60*s);
 bevel(g,x-110*s,hy-90*s,220*s,90*s,"#8c96a3","#c8d0da","#5a626e",Math.max(3,8*s));g.fillStyle=MULT;g.fillRect(x-110*s,hy-52*s,220*s,12*s);
 if(rz>4)plate(g,"大锤",x,hy-hh-10*s,Math.round(30*s),INK,"#8c96a3","#fff")}
let DARK=null;function drawDark(g){const cx=pX(L.x,0),cy=pY(0)-80;if(!DARK||DARK.height!==H){DARK=document.createElement("canvas");DARK.width=W;DARK.height=H}
 const d=DARK.getContext("2d");d.clearRect(0,0,W,H);d.fillStyle="rgba(6,4,18,.8)";d.fillRect(0,0,W,H);d.globalCompositeOperation="destination-out";
 const gr=d.createRadialGradient(cx,cy,90,cx,cy,380);gr.addColorStop(0,"rgba(0,0,0,1)");gr.addColorStop(1,"rgba(0,0,0,0)");d.fillStyle=gr;d.fillRect(0,0,W,H);d.globalCompositeOperation="source-over";g.drawImage(DARK,0,0)}

/* 首领技能预警：半边路红区，倒计时 */
function drawTele(g,T){const k=T.t/T.dur;const zN=-3,zF=40,off=(L.camX||0);const sN=pS(zN),sF=pS(zF),yN=pY(zN),yF=pY(zF);const cN=W/2-off*RW*sN,cF=W/2-off*RW*sF;
 const a=T.side<0?-1.1:0,b=T.side<0?0:1.1;g.globalAlpha=.25+.35*(Math.floor(T.t*10)%2);g.fillStyle=T.kind==="freeze"?"#7cc0ff":T.kind==="heal"?"#8ad08a":T.kind==="bolt"?GOLD:MULT;
 quad(g,cF+RW*a*sF,cF+RW*b*sF,yF,cN+RW*a*sN,cN+RW*b*sN,yN);g.globalAlpha=1;
 const x=W/2+(T.side*.55-off)*RW*pS(2);ptext(g,`${T.n}！`,x,pY(2)-260,56,"#fff",INK);ptext(g,"快躲到另一边",x,pY(2)-200,30,GOLD,INK);
 g.fillStyle=INK;g.fillRect(x-80,pY(2)-180,160,14);g.fillStyle=GOLD;g.fillRect(x-80,pY(2)-180,160*(1-k),14)}
/* ---------- 帽子：像素画，自动描黑边 ---------- */
const HEAD={nw:[.515,.086,.30],ct:[.545,.119,.36],ck:[.6,.102,.36],hr:[.704,.102,.28]};
let HAT_ON=null;const HATC={};
function hatCanvas(id){if(HATC[id])return HATC[id];const H_=HATS[id];if(!H_)return null;const rows=H_.g,w=rows[0].length,h=rows.length,c=4;
 const cv=document.createElement("canvas");cv.width=(w+2)*c;cv.height=(h+2)*c;const x=cv.getContext("2d");
 const cell=(col,ox,oy)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++){const ch=rows[j][i];if(ch==="."||ch===" ")continue;x.fillStyle=col||HAT_PAL[ch]||"#f0f";x.fillRect((i+1+ox)*c,(j+1+oy)*c,c,c)}};
 for(const [ox,oy] of [[-1,0],[1,0],[0,-1],[0,1],[1,1]])cell(INK,ox,oy);cell(null,0,0);HATC[id]=cv;return cv}
function drawHat(g,img,x,y,sz,id){id=id||HAT_ON;const hc=hatCanvas(id);if(!hc)return;const hd=HEAD[img]||HEAD.nw,H_=HATS[id];
 const w=sz*hd[2]*(H_.w||1)*1.2,h=w*hc.height/hc.width;const cx=x+sz*hd[0],top=y+sz*hd[1];const by=top+sz*(H_.dy||.05);g.drawImage(hc,cx-w/2,by-h,w,h)}

/* 被撞飞的：转着圈抛出去；首领被撞飞时更大、飞得更慢 */
function drawFly(g){if(!L.fly)return;for(const f of L.fly){const sp=sprite(f.img,f.foe?MULT:null);if(!sp)continue;const a=f.big?Math.min(1,(2.2-f.t)*2):Math.min(1,(1.4-f.t)*3);
 g.globalAlpha=Math.max(0,a);g.save();g.translate(f.x,f.y);g.rotate(Math.round(f.r*4)/4);g.drawImage(sp,-f.sz/2,-f.sz/2,f.sz,f.sz);if(HAT_ON&&!f.foe&&!f.big)drawHat(g,f.img,-f.sz/2,-f.sz/2,f.sz);g.restore();
 if(f.big&&f.t<1.2){ptext(g,"撞飞！",f.x,f.y-f.sz*.55,64,GOLD,INK)}}g.globalAlpha=1}

/* ---------- 天气和海浪 ---------- */
const DROPS=[...Array(70)].map(()=>({x:Math.random()*720,y:Math.random()*1600,v:.7+Math.random()*.6}));
function drawWx(g){const wx=L.wx;if(L.demo&&!wx)return;
 if(wx==="rain"||wx==="thunder"){g.fillStyle="rgba(10,20,40,.18)";g.fillRect(0,0,W,H);g.fillStyle="rgba(190,220,255,.55)";for(const d of DROPS){const y=(d.y+L.t*1500*d.v)%H,x=(d.x+L.t*240*d.v)%W;g.fillRect(Math.round(x/4)*4,Math.round(y/4)*4,4,28)}}
 if(wx==="snow"){g.fillStyle="rgba(255,255,255,.85)";for(const d of DROPS){const y=(d.y+L.t*220*d.v)%H,x=(d.x+Math.sin(L.t*1.5+d.y)*40+720)%W;const q=d.v>1?8:4;g.fillRect(Math.round(x/4)*4,Math.round(y/4)*4,q,q)}}
 if(wx==="fog"){const gr=g.createLinearGradient(0,HY-40,0,pY(19)+40);gr.addColorStop(0,"rgba(225,230,238,.95)");gr.addColorStop(1,"rgba(225,230,238,0)");g.fillStyle=gr;g.fillRect(0,HY-40,W,pY(19)-HY+80)}
 if(wx==="heat"){g.fillStyle="rgba(255,120,40,.12)";g.fillRect(0,0,W,H);if(L.mode==="run")ptext(g,"热浪：奶蛙在晒化",W-24,HUD_H+140,26,"#ffb070",INK,"right")}
 if(wx==="wind"){const G=L.gust;g.fillStyle="rgba(255,255,255,.35)";const dir=G?G.dir:1,sp=G&&G.t>.8?1600:300;for(let i=0;i<14;i++){const d=DROPS[i];const x=((d.x+L.t*sp*dir*d.v)%W+W)%W;g.fillRect(Math.round(x/4)*4,Math.round((HY+d.y%(H-HY))/4)*4,60,4)}
  if(G&&G.t<2){const a=G.dir>0?"→→→":"←←←";ptext(g,G.t<.8?`大风要来了 ${a}`:`大风 ${a}`,W/2,pY(0)+120,44,G.t<.8?GOLD:"#fff",INK)}}
 if(L.mech==="wave"&&L.mode==="run"){const S=L.surge;if(S){const a=S.dir>0?"→→→":"←←←";ptext(g,S.t<.85?`大浪来了 ${a}`:`大浪 ${a}`,W/2,pY(0)+120,48,S.t<.85?GOLD:"#bfe6ff",INK);
   if(S.t>.85&&S.t<1.85){const k=(S.t-.85);const x=S.dir>0?-200+k*1100:W+200-k*1100;g.globalAlpha=.55;g.fillStyle="#5ab0e8";g.fillRect(x-160,pY(0)-80,320,200);g.fillStyle="#e8f6ff";g.fillRect(x+(S.dir>0?120:-160),pY(0)-80,40,200);g.globalAlpha=1}}}
 if(L.bolt){const B=L.bolt,T={side:B.side,t:B.t,dur:.95,n:"闪电",kind:"bolt"};if(B.t<.95)drawTele(g,T);else{const x=W/2+(B.side*.55-(L.camX||0))*RW*pS(1);g.strokeStyle="#fff8c0";g.lineWidth=12;g.beginPath();let y=0,xx=x;g.moveTo(xx,0);while(y<pY(0)){y+=60;xx+=(Math.random()-.5)*80;g.lineTo(xx,y)}g.stroke()}}}
