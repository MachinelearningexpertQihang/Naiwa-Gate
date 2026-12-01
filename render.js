/* ===================== 数字门 · 画面 =====================
   美术方向跟奶蛙之塔走：红 / 黑 / 白，斜切的漫画面板，网点，毛笔大字。
   - 天空：场景画压暗 + 红色地平线光 + 网点
   - 地面：红黑相间、往后飞的速度带
   - 跑道：白石板 + 黑粗描边 + 红白路沿
   - 门：斜切面板。好门白底黑字（红色错位影），坏门红底白字，家族门黑底 + 头像
   - 角色：白描边 + 黑色错位阴影，像贴纸 */
let CTX=null;
const SPR={};
const INK="#0d0b12",RED="#e5191c",RED2="#a3101a",CREAM="#fbeee0",GOLD="#ffd84a";
const BRUSH="'NW Brush','NW Black',serif",BLACK="'NW Black','PingFang SC',sans-serif";
function sprite(key,tint){const id=key+(tint||"");if(SPR[id])return SPR[id];const im=IMGS[key];if(!im||!im.width)return null;
 const S=140,pad=12;const c=document.createElement("canvas");c.width=c.height=S;const g=c.getContext("2d");
 const sc=(S-pad*2)/Math.max(im.width,im.height),w=im.width*sc,h=im.height*sc,x=(S-w)/2-3,y=S-pad-h-3;
 const sil=col=>{const t=document.createElement("canvas");t.width=t.height=S;const tg=t.getContext("2d");tg.drawImage(im,x,y,w,h);tg.globalCompositeOperation="source-in";tg.fillStyle=col;tg.fillRect(0,0,S,S);return t};
 // 黑色错位影 → 白描边 → 本体
 const blk=sil(INK),wht=sil(tint?INK:"#fff");
 for(let a=0;a<8;a++){const dx=Math.cos(a/8*Math.PI*2)*4+6,dy=Math.sin(a/8*Math.PI*2)*4+6;g.drawImage(blk,dx,dy)}
 for(let a=0;a<8;a++){const dx=Math.cos(a/8*Math.PI*2)*4,dy=Math.sin(a/8*Math.PI*2)*4;g.drawImage(wht,dx,dy)}
 g.drawImage(im,x,y,w,h);
 if(tint){g.globalCompositeOperation="source-atop";g.fillStyle=tint;g.globalAlpha=.42;g.fillRect(0,0,S,S);g.globalAlpha=1;g.globalCompositeOperation="source-over"}
 SPR[id]=c;return c}

/* 网点纹理（一张小图平铺） */
let WD=null;function wdots(){if(WD)return WD;const c=document.createElement("canvas");c.width=c.height=12;const g=c.getContext("2d");g.fillStyle="rgba(255,255,255,.6)";g.beginPath();g.arc(6,6,2,0,7);g.fill();WD=CTX.createPattern(c,"repeat");return WD}
let DOTS=null;function dots(){if(DOTS)return DOTS;const c=document.createElement("canvas");c.width=c.height=12;const g=c.getContext("2d");g.fillStyle="rgba(0,0,0,.35)";g.beginPath();g.arc(6,6,2.2,0,7);g.fill();DOTS=CTX.createPattern(c,"repeat");return DOTS}

function draw(){const g=CTX;if(!g)return;if(!L){g.fillStyle=INK;g.fillRect(0,0,W,H);return}
 g.save();if(L.shake)g.translate((Math.random()-.5)*L.shake,(Math.random()-.5)*L.shake);
 drawSky(g);drawGround(g);drawRoad(g);
 const vis=L.objs.filter(o=>{const rz=o.z-L.d;return rz>-3&&rz<FAR&&!(o.type!=="boss"&&o.type!=="pit"&&o.type!=="gates"&&o.done)}).sort((a,b)=>b.z-a.z);
 for(const o of vis){const rz=o.z-L.d;if(o.type==="gates")drawGates(g,o,rz);else if(o.type==="blade")drawBlade(g,o,rz);else if(o.type==="squad")drawSquad(g,o,rz,o.n);else if(o.type==="boss"&&L.mode!=="stack"&&L.mode!=="clear")drawBoss(g,o,Math.max(6,rz))}
 if(L.mode==="fight")drawSquad(g,L.fight.o,1.6,L.fight.n,true);
 if(L.mode==="stack"||L.mode==="clear")drawStack(g);else drawCrowd(g,!!L.demo);
 drawPops(g);
 if(L.flash){const a=1-L.flash.t/.35;g.globalAlpha=.28*a;g.fillStyle=L.flash.c;g.fillRect(0,0,W,H);g.globalAlpha=1}
 // 暗角
 const vg=g.createRadialGradient(W/2,H*.55,H*.35,W/2,H*.55,H*.85);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.16)");g.fillStyle=vg;g.fillRect(0,0,W,H);
 g.restore()}

/* 天空：场景画压暗、染一点红，地平线一道红光，上面一层网点。每关只合成一次 */
const SKY={};
function drawSky(g){const key=L.bg+"_"+H;let c=SKY[key];if(!c){c=document.createElement("canvas");c.width=W;c.height=HY+30;const x=c.getContext("2d");
  x.fillStyle=INK;x.fillRect(0,0,W,HY+30);const im=IMGS["bg_"+L.bg];
  if(im&&im.width){const s=Math.max(W/im.width,(HY+60)/im.height)*1.08;const iw=im.width*s,ih=im.height*s;x.drawImage(im,(W-iw)/2,HY+40-ih,iw,ih)}
  const tn=x.createLinearGradient(0,0,0,HY+30);tn.addColorStop(0,"rgba(255,255,255,0)");tn.addColorStop(.6,"rgba(255,240,230,.15)");tn.addColorStop(1,"rgba(255,120,110,.75)");x.fillStyle=tn;x.fillRect(0,0,W,HY+30);
  x.fillStyle=dots();x.globalAlpha=.18;x.fillRect(0,0,W,HY+30);x.globalAlpha=1;
  // 大红太阳（奶蛙之塔标题的那个红圈）
  x.save();x.globalCompositeOperation="source-over";x.fillStyle="rgba(229,25,28,.9)";x.beginPath();x.arc(W*.72,HY-40,150,0,7);x.fill();x.strokeStyle="rgba(255,255,255,.8)";x.lineWidth=6;x.setLineDash([24,14]);x.beginPath();x.arc(W*.72,HY-40,180,0,7);x.stroke();x.restore();
  SKY[key]=c}
 g.drawImage(c,0,0)}
/* 地面：红黑速度带往镜头方向飞 */
function drawGround(g){g.fillStyle="#ff5b4f";g.fillRect(0,HY+20,W,H-HY);
 for(let i=60;i>=-2;i--){const z0=i*2-(L.d%4);if(Math.floor((i*2+L.d-(L.d%4))/2)%2)continue;const z1=z0+2;if(z1<-3)continue;const y0=pY(Math.max(-3,z0)),y1=pY(z1);g.fillStyle=RED;g.fillRect(0,y1,W,y0-y1+1)}
 g.fillStyle=wdots();g.globalAlpha=.35;g.fillRect(0,HY+20,W,H-HY);g.globalAlpha=1;
 // 两侧的斜速度线
 g.strokeStyle="rgba(255,255,255,.28)";g.lineWidth=3;for(let i=0;i<8;i++){const p=((L.t*1.4+i/8)%1);const y=HY+40+p*p*(H-HY);g.beginPath();g.moveTo(30+i*6,y);g.lineTo(-40,y+60*p+10);g.moveTo(W-30-i*6,y);g.lineTo(W+40,y+60*p+10);g.stroke()}}
function quad(g,xa,xb,ya,xc,xd,yb){g.beginPath();g.moveTo(xa,ya);g.lineTo(xb,ya);g.lineTo(xd,yb);g.lineTo(xc,yb);g.closePath();g.fill()}
function drawRoad(g){const off=(L.camX||0);
 const zF=124,zN=-3,sF=pS(zF),sN=pS(zN),yF=pY(zF),yN=pY(zN),cF=W/2-off*RW*sF,cN=W/2-off*RW*sN;
 // 黑色粗边（比路宽一点）→ 白石板
 g.fillStyle=INK;quad(g,cF-RW*1.17*sF,cF+RW*1.17*sF,yF,cN-RW*1.17*sN,cN+RW*1.17*sN,yN);
 g.fillStyle="#efe3cc";quad(g,cF-RW*1.04*sF,cF+RW*1.04*sF,yF,cN-RW*1.04*sN,cN+RW*1.04*sN,yN);
 for(let i=62;i>=-2;i--){const z0=i*2-(L.d%4),z1=z0+2;if(z1<-3)continue;const za=Math.max(-3,z0);const y0=pY(za),y1=pY(z1),s0=pS(za),s1=pS(z1);const c0=W/2-off*RW*s0,c1=W/2-off*RW*s1;const odd=Math.floor((i*2+L.d-(L.d%4))/2)%2;
  // 石板缝
  g.fillStyle="rgba(13,11,18,.55)";g.fillRect(c1-RW*1.04*s1,y1,RW*2.08*s1,Math.max(1,3*s1));
  if(!odd){g.fillStyle="#f8efdc";quad(g,c1-RW*1.04*s1,c1+RW*1.04*s1,y1,c0-RW*1.04*s0,c0+RW*1.04*s0,y0)}
  // 红白路沿
  g.fillStyle=odd?RED:"#fff";quad(g,c1-RW*1.16*s1,c1-RW*1.04*s1,y1,c0-RW*1.16*s0,c0-RW*1.04*s0,y0);quad(g,c1+RW*1.04*s1,c1+RW*1.16*s1,y1,c0+RW*1.04*s0,c0+RW*1.16*s0,y0);
  // 中线：黑色虚线
  if(i%2===0){g.fillStyle="rgba(13,11,18,.75)";quad(g,c1-4*s1,c1+4*s1,y1,c0-4*s0,c0+4*s0,y0)}}
 // 坑：黑洞 + 红黄警示边
 for(const o of L.objs){if(o.type!=="pit")continue;const rz=o.z-L.d;if(rz+o.len<-3||rz>FAR)continue;const z0=Math.max(-2.5,rz),z1=rz+o.len;const y0=pY(z0),y1=pY(z1),s0=pS(z0),s1=pS(z1);const c0=W/2-off*RW*s0,c1=W/2-off*RW*s1;
  g.fillStyle=RED;quad(g,c1-RW*1.1*s1,c1+RW*1.1*s1,y1-4*s1,c0-RW*1.1*s0,c0+RW*1.1*s0,y0+4*s0);
  g.fillStyle=INK;quad(g,c1-RW*1.02*s1,c1+RW*1.02*s1,y1+4*s1,c0-RW*1.02*s0,c0+RW*1.02*s0,y0-2*s0);
  if(rz>3)tag(g,"坑！奶鸡带大家飞",c1,y1-26*s1,Math.round(34*s1),INK,"#fff",RED)}}
/* 字：粗黑体，黑描边 + 错位影 */
function signText(g,t,x,y,size,fill,stroke=INK,lw,font=BLACK,shadow){g.font=`900 ${size}px ${font}`;g.textAlign="center";g.lineJoin="round";g.lineWidth=lw||Math.max(2,size*.16);
 if(shadow){g.strokeStyle=shadow;g.strokeText(t,x+size*.07,y+size*.07);g.fillStyle=shadow;g.fillText(t,x+size*.07,y+size*.07)}
 g.strokeStyle=stroke;g.strokeText(t,x,y);g.fillStyle=fill;g.fillText(t,x,y)}
/* 斜切标签：底色 + 黑边 */
function slant(g,x,y,w,h,fill,edge=INK,sk=.18){const k=h*sk;g.beginPath();g.moveTo(x+k,y);g.lineTo(x+w+k,y);g.lineTo(x+w-k,y+h);g.lineTo(x-k,y+h);g.closePath();g.fillStyle=edge;g.fill();
 g.save();g.beginPath();const e=Math.max(2,h*.07);g.moveTo(x+k+e,y+e);g.lineTo(x+w+k-e*1.6,y+e);g.lineTo(x+w-k-e,y+h-e);g.lineTo(x-k+e*1.6,y+h-e);g.closePath();g.fillStyle=fill;g.fill();g.restore()}
function tag(g,t,x,y,size,bg,fg,acc){g.font=`900 ${size}px ${BLACK}`;const w=g.measureText(t).width+size*1.2,h=size*1.45;slant(g,x-w/2,y-h*.78,w,h,bg,INK);if(acc){g.fillStyle=acc;g.fillRect(x-w/2+h*.2,y+h*.45,w-h*.3,Math.max(2,h*.1))}g.font=`900 ${size}px ${BLACK}`;g.textAlign="center";g.fillStyle=fg;g.fillText(t,x,y+size*.1)}

const gateKind=gt=>gt.fam&&gt.fam!=="frog"?"fam":gateGood(gt)?"good":"bad";
function drawGates(g,o,rz){if(rz<-2)return;const s=pS(rz),y=pY(rz),h=360*s,off=(L.camX||0)*RW*s;const pulse=1+Math.sin(L.t*6)*.03;
 for(const side of ["L","R"]){const gt=o[side];if(o.done&&o.took!==side)continue;if(o.done&&o.took===side)continue;
  const cx=W/2-off;const x0=side==="L"?cx-RW*1.02*s:cx+8*s,x1=side==="L"?cx-8*s:cx+RW*1.02*s;const kind=gateKind(gt);
  const bg=kind==="good"?"#fff":kind==="bad"?RED:INK,fg=kind==="good"?INK:"#fff";
  // 柱子
  g.fillStyle=INK;g.fillRect(x0+2*s,y-h*.62,10*s,h*.62);g.fillRect(x1-12*s,y-h*.62,10*s,h*.62);
  // 半透明门帘
  g.globalAlpha=.22;g.fillStyle=kind==="bad"?RED:kind==="fam"?FAM[gt.fam].c:"#fff";g.fillRect(x0,y-h*.62,x1-x0,h*.62);g.globalAlpha=1;
  // 斜切招牌
  const bh=h*.42,by=y-h*.98;slant(g,x0,by,x1-x0,bh,bg,INK,.16);
  if(kind==="fam"){g.fillStyle=FAM[gt.fam].c;g.fillRect(x0+bh*.2,by+bh*.78,x1-x0-bh*.3,bh*.12)}
  if(kind==="good"){g.fillStyle=RED;g.fillRect(x0+bh*.25,by+bh*.8,x1-x0-bh*.35,bh*.08)}
  const good=kind!=="bad",tx=(x0+x1)/2;const lab=gateLabel(gt);const fs=Math.round((lab.length>3?100:124)*s*(good?pulse:1));
  if(kind==="fam"){const sp=sprite(FAM[gt.fam].img);const sz=118*s;if(sp)g.drawImage(sp,x0+6*s,by-sz*.28,sz,sz);signText(g,lab,tx+30*s,by+bh*.66,Math.round(fs*.82),"#fff",INK,0,BLACK,RED);signText(g,FAM[gt.fam].n,tx+30*s,by+bh*.98,Math.round(30*s),FAM[gt.fam].c,INK)}
  else signText(g,lab,tx,by+bh*.7,fs,fg,kind==="good"?"#fff":INK,kind==="good"?2:Math.max(2,fs*.12),BLACK,kind==="good"?RED:INK);
  if(kind!=="fam")tag(g,kind==="good"?(gt.op==="x"?"翻倍":"加人"):(gt.op==="/"?"砍半":"减人"),tx,by+bh+34*s,Math.round(26*s),kind==="good"?INK:"#fff",kind==="good"?"#fff":RED,null)}}
function drawBlade(g,o,rz){const s=pS(rz),y=pY(rz),x=pX(o.x,rz),r=o.w*RW*s*.85;
 g.fillStyle="rgba(0,0,0,.35)";g.beginPath();g.ellipse(x,y,r,r*.22,0,0,7);g.fill();
 g.fillStyle=INK;g.fillRect(x-5*s,y-r*1.1,10*s,r*1.1);
 g.save();g.translate(x,y-r*1.15);g.rotate(L.t*14);g.fillStyle="#f2f2f2";g.strokeStyle=INK;g.lineWidth=Math.max(2,6*s);g.beginPath();for(let i=0;i<20;i++){const a=i/20*Math.PI*2,rr=i%2?r*.78:r;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill();g.stroke();
 g.fillStyle=RED;g.beginPath();g.arc(0,0,r*.32,0,7);g.fill();g.stroke();g.restore()}
function blob(n){const pts=[];const ga=2.39996;for(let i=0;i<n;i++){const r=Math.sqrt(i+.5)*17;pts.push([Math.cos(i*ga)*r,Math.sin(i*ga)*r*.45,i])}return pts}
const BLOB=blob(80);
function famList(c,n){const t=total(c)||1;const out=[];const order=["horse","chick","cat","frog"];const q={};for(const k of order)q[k]=Math.round(c[k]/t*n);const sum=Object.values(q).reduce((a,b)=>a+b,0);q.frog+=n-sum;for(const k of order)for(let i=0;i<Math.max(0,q[k]);i++)out.push(k);while(out.length<n)out.push("frog");return out.slice(0,n)}
function drawCrowd(g,demo){const tot=total(L.c);const n=Math.min(70,Math.max(tot>0?1:0,Math.round(Math.min(L.disp,70))));const cx=pX(L.x,0),cy=pY(0);const fl=famList(L.c,n);
 const sq=L.squash||0;const sx=1+sq*.12,sy=1-sq*.08;
 const r=crowdR();g.fillStyle="rgba(0,0,0,.45)";g.beginPath();g.ellipse(cx+8,cy+10,r*1.15,r*.42,0,0,7);g.fill();
 const pts=BLOB.slice(0,n).map((p,i)=>[p[0],p[1],fl[i],p[2]]).sort((a,b)=>a[1]-b[1]);const G0=g.getTransform();
 for(const [dx,dy,k,i] of pts){const sp=sprite(FAM[k].img);if(!sp)continue;const ph=L.t*14+i*1.7;const bob=Math.abs(Math.sin(ph))*10;const lean=Math.sin(ph)*.08;const sz=(k==="horse"?96:82)*(1+Math.cos(ph)*.03);
  const co=Math.cos(lean),si=Math.sin(lean);g.setTransform(co*sx,si*sx,-si*sy,co*sy,cx+dx*sx+(G0.e||0),cy+dy+(G0.f||0));g.drawImage(sp,-sz/2,-sz-bob,sz,sz)}g.setTransform(G0)
 if(demo)return;
 // 人数牌：黑色斜切牌 + 白字 + 红线
 const lab=Math.round(L.disp).toLocaleString();const ty=cy-r*.45-100;g.font=`900 56px ${BLACK}`;const tw=Math.max(130,g.measureText(lab).width+60);
 slant(g,cx-tw/2,ty-58,tw,76,INK,"#fff",.2);g.fillStyle=RED;g.fillRect(cx-tw/2+12,ty+4,tw-20,6);
 g.font=`900 56px ${BLACK}`;g.textAlign="center";g.fillStyle="#fff";g.fillText(lab,cx,ty);
 g.fillStyle="#fff";g.beginPath();g.moveTo(cx-12,ty+18);g.lineTo(cx+12,ty+18);g.lineTo(cx,ty+34);g.fill();
 const fams=FAM_K.filter(k=>k!=="frog"&&L.c[k]>0);if(fams.length){let x=cx-(fams.length*100)/2+50;for(const k of fams){const sp=sprite(FAM[k].img);if(sp)g.drawImage(sp,x-48,ty-124,48,48);signText(g,String(L.c[k]),x+14,ty-86,28,"#fff",INK,6);x+=100}}}
function drawSquad(g,o,rz,n,fighting){const s=pS(rz),y=pY(rz),sqx=o.x||0,cx=W/2+(sqx-(L.camX||0))*RW*s;const k=Math.min(40,Math.max(1,Math.ceil(n)));const pts=BLOB.slice(0,k).slice().sort((a,b)=>a[1]-b[1]);const sp=sprite(o.img,RED);
 g.fillStyle="rgba(120,0,0,.45)";g.beginPath();g.ellipse(cx,y+4*s,(40+Math.sqrt(k)*24)*s,(16+Math.sqrt(k)*8)*s,0,0,7);g.fill();
 for(const [dx,dy,i] of pts){const sz=86*s;const bob=fighting?Math.abs(Math.sin(L.t*30+i))*14*s:Math.abs(Math.sin(L.t*5+i))*4*s;if(sp)g.drawImage(sp,cx+dx*s*1.35-sz/2,y+dy*s-sz-bob,sz,sz)}
 const lab=Math.ceil(n).toLocaleString();const fs=Math.round(52*s);g.font=`900 ${fs}px ${BLACK}`;const tw=Math.max(100*s,g.measureText(lab).width+50*s);const ty=y-(150+Math.sqrt(k)*10)*s;
 slant(g,cx-tw/2,ty-fs*1.1,tw,fs*1.45,RED,INK,.2);g.font=`900 ${fs}px ${BLACK}`;g.textAlign="center";g.fillStyle="#fff";g.fillText(lab,cx,ty+fs*.1);
 if(fighting){for(let i=0;i<4;i++){const a=Math.random()*7,rr2=60+Math.random()*80;g.fillStyle=["#fff",RED,GOLD,INK][i];g.save();g.translate(cx+Math.cos(a)*rr2,y-40+Math.sin(a)*rr2*.4);g.rotate(a);g.fillRect(-10,-3,20+Math.random()*16,6);g.restore()}}}
function drawBoss(g,o,rz){const s=pS(rz),y=pY(rz),cx=W/2-(L.camX||0)*RW*s;const sp=sprite(o.img);const sz=560*s;const hit=L.mode==="boss";const shk=hit?Math.sin(L.t*50)*5:0;
 g.fillStyle="rgba(0,0,0,.5)";g.beginPath();g.ellipse(cx+10,y+6,sz*.42,sz*.1,0,0,7);g.fill();
 if(sp){g.save();g.translate(cx+shk,y);const br=hit?1+Math.sin(L.t*16)*.03:1+Math.sin(L.t*3)*.02;g.scale(br,1/br);g.drawImage(sp,-sz/2,-sz,sz,sz);g.restore()}
 const hp=L.bossFx?L.bossFx.hp:o.hp;const k=Math.max(.6,s);const bw=460*k,bx=cx-bw/2,by=y-sz-60*k,bh=40*k;
 slant(g,bx-8,by-8,bw+16,bh+16,INK,"#fff",.25);g.fillStyle="#3a0a10";g.fillRect(bx+6,by,bw-12,bh);g.fillStyle=RED;g.fillRect(bx+6,by,Math.max(0,(bw-12)*Math.max(0,hp)/o.max),bh);
 g.fillStyle="rgba(255,255,255,.25)";g.fillRect(bx+6,by,Math.max(0,(bw-12)*Math.max(0,hp)/o.max),bh*.3);
 signText(g,Math.ceil(Math.max(0,hp)).toLocaleString(),cx,by+bh*.82,Math.round(30*k),"#fff",INK,6);
 tag(g,"首领 · "+o.n,cx,by-34*k,Math.round(34*k),INK,"#fff",RED)}
function drawStack(g){const S=L.stack;const h=Math.floor(S.h);const baseY=pY(0);const top=stackPx(h);const cam=Math.max(0,top-(baseY-440));
 g.save();g.translate(0,cam);
 g.fillStyle="rgba(255,255,255,.25)";g.fillRect(W/2+64,baseY-stackPx(STACK_T[STACK_T.length-1]),8,stackPx(STACK_T[STACK_T.length-1]));
 for(let i=1;i<STACK_T.length;i++){const yy=baseY-stackPx(STACK_T[i]);if(yy+cam<-80||yy+cam>H+40)continue;const on=h>=STACK_T[i];const m=+(STACK_M[i]*R.up.stack).toFixed(1);
  g.fillStyle=on?RED:"rgba(255,255,255,.5)";g.fillRect(W/2+56,yy-3,40,6);slant(g,W/2+90,yy-30,150,58,on?RED:INK,on?"#fff":"rgba(255,255,255,.6)",.25);
  g.font=`900 36px ${BLACK}`;g.textAlign="center";g.fillStyle=on?"#fff":"rgba(255,255,255,.7)";g.fillText(`×${m}`,W/2+165,yy+12)}
 const vis=Math.min(26,Math.max(1,h));const fl=famList(S.c,vis);
 for(let i=0;i<vis;i++){const idx=vis<=1?0:Math.round(i*(Math.max(1,h)-1)/(vis-1));const yy=baseY-stackPx(idx);const k=fl[i%fl.length];const sp=sprite(FAM[k].img);const wob=Math.sin(L.t*3+i*.7)*(4+i*.4);if(sp)g.drawImage(sp,W/2-58+wob,yy-104,104,104)}
 g.restore();
 if(L.panelOff){if(L.mode==="clear")confetti(g);return}
 const lv=stackLevel(h);const top0=HUD_H+40;
 slant(g,70,top0,580,190,INK,"#fff",.12);g.fillStyle=RED;g.fillRect(90,top0+150,540,10);
 signText(g,`叠罗汉 ${h.toLocaleString()} 只`,W/2,top0+90,Math.round(66+Math.sin(L.t*10)*3),"#fff",INK,4,BRUSH,RED);
 signText(g,S.mult?`×${+S.mult.toFixed(2)}  +${S.gain.toLocaleString()} 分`:`×${+(STACK_M[lv]*R.up.stack).toFixed(1)}`,W/2,top0+140,44,GOLD,INK,6);
 if(L.mode==="clear")confetti(g)}
function stackPx(n){return n<=30?n*30:30*30+Math.log2(n/30)*260}
const CONF=[...Array(70)].map(()=>({x:Math.random()*720,y:-Math.random()*1600,v:220+Math.random()*320,c:[RED,"#fff",INK,GOLD][Math.floor(Math.random()*4)],r:Math.random()*6}));
function confetti(g){for(const p of CONF){const y=(p.y+L.t*p.v)%H;g.save();g.translate(p.x+Math.sin(L.t*3+p.r)*20,y);g.rotate(L.t*4+p.r);g.fillStyle=p.c;g.fillRect(-9,-4,18,8);g.restore()}}
function drawPops(g){L.pops.slice(-4).forEach((p,i)=>{const a=1-p.t/1.1;const x=pX(p.x!=null?p.x:L.x,0);const y=pY(0)-320-p.t*140-i*12;const sc=p.t<.12?.5+p.t/.12*.7:1.2-Math.min(.2,(p.t-.12));
  g.globalAlpha=Math.max(0,Math.min(1,a*1.4));g.save();g.translate(x,y);g.scale(sc,sc);g.rotate(-.05);
  if(p.cls==="good")signText(g,p.txt,0,0,64,"#fff",INK,10,BLACK,RED);else signText(g,p.txt,0,0,58,RED,"#fff",10,BLACK,INK);g.restore();g.globalAlpha=1})}
function rr(g,x,y,w,h,r){r=Math.min(r,h/2,w/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
