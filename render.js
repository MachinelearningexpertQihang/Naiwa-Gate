/* ===================== 数字门 · 画面 =====================
   美术方向：明亮、糖果色、一眼看懂。
   - 角色先预渲染成「白描边 + 落影」的小画布（每种只画一次），跑起来只是贴图，手机上也顺
   - 门是两根柱子 + 横幅：绿色 +/×、红色 −/÷、家族门用家族色 + 头像
   - 奶蛙队：每只上下颠、左右交替；人数变多会「鼓」一下，变少会「缩」一下 */
let CTX=null;
const SPR={};
function sprite(key,tint){const id=key+(tint||"");if(SPR[id])return SPR[id];const im=IMGS[key];if(!im||!im.width)return null;
 const S=128,pad=8;const c=document.createElement("canvas");c.width=c.height=S;const g=c.getContext("2d");
 const sc=(S-pad*2)/Math.max(im.width,im.height),w=im.width*sc,h=im.height*sc,x=(S-w)/2,y=S-pad-h;
 // 描边：同一张图往 8 个方向挪一点涂成白色
 const t=document.createElement("canvas");t.width=t.height=S;const tg=t.getContext("2d");tg.drawImage(im,x,y,w,h);tg.globalCompositeOperation="source-in";tg.fillStyle=tint?"#3a0a10":"#fff";tg.fillRect(0,0,S,S);
 for(let a=0;a<8;a++){const dx=Math.cos(a/8*Math.PI*2)*4,dy=Math.sin(a/8*Math.PI*2)*4;g.drawImage(t,dx,dy)}
 g.drawImage(im,x,y,w,h);
 if(tint){g.globalCompositeOperation="source-atop";g.fillStyle=tint;g.globalAlpha=.38;g.fillRect(0,0,S,S);g.globalAlpha=1;g.globalCompositeOperation="source-over"}
 SPR[id]=c;return c}

function draw(){const g=CTX;if(!g)return;if(!L){g.fillStyle="#9fd8ff";g.fillRect(0,0,W,H);return}
 g.save();if(L.shake)g.translate((Math.random()-.5)*L.shake,(Math.random()-.5)*L.shake);
 drawSky(g);drawGround(g);drawRoad(g);
 const vis=L.objs.filter(o=>{const rz=o.z-L.d;return rz>-3&&rz<FAR&&!(o.type!=="boss"&&o.type!=="pit"&&o.type!=="gates"&&o.done)}).sort((a,b)=>b.z-a.z);
 for(const o of vis){const rz=o.z-L.d;if(o.type==="gates")drawGates(g,o,rz);else if(o.type==="blade")drawBlade(g,o,rz);else if(o.type==="squad")drawSquad(g,o,rz,o.n);else if(o.type==="boss"&&L.mode!=="stack"&&L.mode!=="clear")drawBoss(g,o,Math.max(6,rz))}
 if(L.mode==="fight")drawSquad(g,L.fight.o,1.6,L.fight.n,true);
 if(L.mode==="stack"||L.mode==="clear")drawStack(g);else if(!L.demo)drawCrowd(g);else drawCrowd(g,true);
 drawPops(g);
 if(L.flash){g.globalAlpha=.22*(1-L.flash.t/.35);g.fillStyle=L.flash.c;g.fillRect(0,0,W,H);g.globalAlpha=1}
 g.restore()}

// 天空（背景图 + 雾）每关只画一次，存成一张小画布，之后每帧贴上去
const SKY={};
function drawSky(g){let c=SKY[L.bg];if(!c){const im=IMGS["bg_"+L.bg];if(!im||!im.width){g.fillStyle="#9fd8ff";g.fillRect(0,0,W,HY+20);return}
  c=document.createElement("canvas");c.width=W;c.height=HY+20;const x=c.getContext("2d");const gr=x.createLinearGradient(0,0,0,HY+20);gr.addColorStop(0,"#4fb6ff");gr.addColorStop(1,"#c9ecff");x.fillStyle=gr;x.fillRect(0,0,W,HY+20);
  const s=Math.max(W/im.width,(HY+60)/im.height)*1.05;const iw=im.width*s,ih=im.height*s;x.globalAlpha=.85;x.drawImage(im,(W-iw)/2,HY+30-ih,iw,ih);x.globalAlpha=1;
  const fg=x.createLinearGradient(0,HY-80,0,HY+30);fg.addColorStop(0,"rgba(220,245,255,0)");fg.addColorStop(1,"rgba(220,245,255,.95)");x.fillStyle=fg;x.fillRect(0,HY-80,W,110);SKY[L.bg]=c}
 g.drawImage(c,0,0)}
function drawGround(g){g.fillStyle="#74cd52";g.fillRect(0,HY+20,W,H-HY)}
function quad(g,xa,xb,ya,xc,xd,yb){g.beginPath();g.moveTo(xa,ya);g.lineTo(xb,ya);g.lineTo(xd,yb);g.lineTo(xc,yb);g.closePath();g.fill()}
function drawRoad(g){const off=(L.camX||0);
 // 先整条路铺一遍底色，再只画「亮」的那一半条纹，路径数量减半
 const zF=124,zN=-3,sF=pS(zF),sN=pS(zN),yF=pY(zF),yN=pY(zN),cF=W/2-off*RW*sF,cN=W/2-off*RW*sN;
 g.fillStyle="#f8e8c8";quad(g,cF-RW*1.05*sF,cF+RW*1.05*sF,yF,cN-RW*1.05*sN,cN+RW*1.05*sN,yN);
 g.fillStyle="#ffffff";quad(g,cF-RW*1.16*sF,cF-RW*1.05*sF,yF,cN-RW*1.16*sN,cN-RW*1.05*sN,yN);quad(g,cF+RW*1.05*sF,cF+RW*1.16*sF,yF,cN+RW*1.05*sN,cN+RW*1.16*sN,yN);
 for(let i=62;i>=-2;i--){const st=Math.floor((i*2+L.d-(L.d%4))/2)%2===0;if(!st)continue;const z0=i*2-(L.d%4),z1=z0+2;if(z1<-3)continue;const za=Math.max(-3,z0);const y0=pY(za),y1=pY(z1),s0=pS(za),s1=pS(z1);const c0=W/2-off*RW*s0,c1=W/2-off*RW*s1;
  g.fillStyle="#86dd62";g.fillRect(0,y1,W,y0-y1+1);
  g.fillStyle="#fff3dc";quad(g,c1-RW*1.05*s1,c1+RW*1.05*s1,y1,c0-RW*1.05*s0,c0+RW*1.05*s0,y0);
  g.fillStyle="#ff5a6e";quad(g,c1-RW*1.16*s1,c1-RW*1.05*s1,y1,c0-RW*1.16*s0,c0-RW*1.05*s0,y0);quad(g,c1+RW*1.05*s1,c1+RW*1.16*s1,y1,c0+RW*1.05*s0,c0+RW*1.16*s0,y0);
  g.fillStyle="rgba(255,190,90,.45)";quad(g,c1-5*s1,c1+5*s1,y1,c0-5*s0,c0+5*s0,y0)}
 // 坑：黑洞 + 黄黑警示边 + 提示字
 for(const o of L.objs){if(o.type!=="pit")continue;const rz=o.z-L.d;if(rz+o.len<-3||rz>FAR)continue;const z0=Math.max(-2.5,rz),z1=rz+o.len;const y0=pY(z0),y1=pY(z1),s0=pS(z0),s1=pS(z1);const c0=W/2-off*RW*s0,c1=W/2-off*RW*s1;
  g.fillStyle="#2a1830";quad(g,c1-RW*1.05*s1,c1+RW*1.05*s1,y1,c0-RW*1.05*s0,c0+RW*1.05*s0,y0);
  g.fillStyle="#140818";quad(g,c1-RW*1.0*s1,c1+RW*1.0*s1,y1+6*s1,c0-RW*1.0*s0,c0+RW*1.0*s0,y0);
  if(rz>3)signText(g,"坑！奶鸡带大家飞",c1,y1-18*s1,Math.round(38*s1),"#ffd23f")}}
function signText(g,t,x,y,size,fill,stroke="#3a1a10",lw){g.font=`${size}px NPixel`;g.textAlign="center";g.lineJoin="round";g.lineWidth=lw||Math.max(2,size*.18);g.strokeStyle=stroke;g.strokeText(t,x,y);g.fillStyle=fill;g.fillText(t,x,y)}
function gateCol(gt){if(gt.fam&&gt.fam!=="frog")return FAM[gt.fam].c;return gateGood(gt)?"#3ccf6a":"#ff4a5a"}
function drawGates(g,o,rz){if(rz<-2)return;const s=pS(rz),y=pY(rz),h=360*s,off=(L.camX||0)*RW*s;const pulse=1+Math.sin(L.t*6)*.03;
 for(const side of ["L","R"]){const gt=o[side];const cx=W/2-off;const x0=side==="L"?cx-RW*1.03*s:cx+6*s,x1=side==="L"?cx-6*s:cx+RW*1.03*s;const col=gateCol(gt);const fade=o.done?(o.took===side?0:.35):1;if(fade<=0)continue;g.globalAlpha=fade;
  // 门板（半透明）+ 顶上的横幅
  g.fillStyle=col;g.globalAlpha=fade*.42;g.fillRect(x0,y-h,x1-x0,h);g.globalAlpha=fade;
  g.fillStyle=col;g.fillRect(x0,y-h,x1-x0,h*.36);g.fillStyle="rgba(255,255,255,.28)";g.fillRect(x0,y-h,x1-x0,h*.07);
  // 两边柱子
  g.fillStyle="#ffffff";g.fillRect(x0-5*s,y-h-10*s,10*s,h+10*s);g.fillRect(x1-5*s,y-h-10*s,10*s,h+10*s);
  const good=gateGood(gt),tx=(x0+x1)/2;const lab=gateLabel(gt);const fs=Math.round((lab.length>3?96:120)*s*(good?pulse:1));
  signText(g,lab,tx,y-h+h*.31,fs,"#fff","rgba(0,0,0,.45)",Math.max(2,fs*.14));
  if(gt.fam&&gt.fam!=="frog"){const sp=sprite(FAM[gt.fam].img);const sz=130*s;if(sp)g.drawImage(sp,tx-sz/2,y-h*.6,sz,sz);signText(g,FAM[gt.fam].n,tx,y-h*.06,Math.round(36*s),"#fff","rgba(0,0,0,.5)")}
  else if(good){signText(g,gt.op==="x"?"翻倍":"加人",tx,y-h*.25,Math.round(34*s),"rgba(255,255,255,.9)","rgba(0,0,0,.35)")}else{signText(g,gt.op==="/"?"砍半":"减人",tx,y-h*.25,Math.round(34*s),"rgba(255,255,255,.9)","rgba(0,0,0,.35)")}
  g.globalAlpha=1}}
function drawBlade(g,o,rz){const s=pS(rz),y=pY(rz),x=pX(o.x,rz),r=o.w*RW*s*.85;
 g.fillStyle="rgba(0,0,0,.18)";g.beginPath();g.ellipse(x,y,r,r*.22,0,0,7);g.fill();
 g.fillStyle="#9aa6b4";g.fillRect(x-4*s,y-r*1.1,8*s,r*1.1);
 g.save();g.translate(x,y-r*1.15);g.rotate(L.t*14);g.fillStyle="#e8eef5";g.strokeStyle="#5b6672";g.lineWidth=Math.max(1,4*s);g.beginPath();for(let i=0;i<20;i++){const a=i/20*Math.PI*2,rr=i%2?r*.8:r;g.lineTo(Math.cos(a)*rr,Math.sin(a)*rr)}g.closePath();g.fill();g.stroke();
 g.fillStyle="#ff4a5a";g.beginPath();g.arc(0,0,r*.28,0,7);g.fill();g.restore()}
function blob(n){const pts=[];const ga=2.39996;for(let i=0;i<n;i++){const r=Math.sqrt(i+.5)*17;pts.push([Math.cos(i*ga)*r,Math.sin(i*ga)*r*.45,i])}return pts}
const BLOB=blob(80);
function famList(c,n){const t=total(c)||1;const out=[];const order=["horse","chick","cat","frog"];const q={};for(const k of order)q[k]=Math.round(c[k]/t*n);const sum=Object.values(q).reduce((a,b)=>a+b,0);q.frog+=n-sum;for(const k of order)for(let i=0;i<Math.max(0,q[k]);i++)out.push(k);while(out.length<n)out.push("frog");return out.slice(0,n)}
function drawCrowd(g,demo){const tot=total(L.c);const n=Math.min(70,Math.max(tot>0?1:0,Math.round(Math.min(L.disp,70))));const cx=pX(L.x,0),cy=pY(0);const fl=famList(L.c,n);
 const sq=L.squash||0;const sx=1+sq*.12,sy=1-sq*.08;
 const r=crowdR();g.fillStyle="rgba(40,80,20,.28)";g.beginPath();g.ellipse(cx,cy+6,r*1.15,r*.42,0,0,7);g.fill();
 const pts=BLOB.slice(0,n).map((p,i)=>[p[0],p[1],fl[i],p[2]]).sort((a,b)=>a[1]-b[1]);const G0=g.getTransform();
 for(const [dx,dy,k,i] of pts){const sp=sprite(FAM[k].img);if(!sp)continue;const ph=L.t*14+i*1.7;const bob=Math.abs(Math.sin(ph))*10;const lean=Math.sin(ph)*.08;const sz=(k==="horse"?92:78)*(1+Math.cos(ph)*.03);
  const co=Math.cos(lean),si=Math.sin(lean);g.setTransform(co*sx,si*sx,-si*sy,co*sy,cx+dx*sx+(G0.e||0),cy+dy+(G0.f||0));g.drawImage(sp,-sz/2,-sz-bob,sz,sz)}g.setTransform(G0)
 if(demo)return;
 // 人数牌
 const lab=Math.round(L.disp).toLocaleString();const ty=cy-r*.45-96;g.font="54px NPixel";const tw=Math.max(110,g.measureText(lab).width+44);
 g.fillStyle="#fff";rr(g,cx-tw/2,ty-52,tw,70,35);g.fill();g.fillStyle="#3ccf6a";rr(g,cx-tw/2+5,ty-47,tw-10,60,30);g.fill();
 g.beginPath();g.moveTo(cx-12,ty+17);g.lineTo(cx+12,ty+17);g.lineTo(cx,ty+32);g.fillStyle="#fff";g.fill();
 signText(g,lab,cx,ty,54,"#fff","#1f7a3d",8);
 const fams=FAM_K.filter(k=>k!=="frog"&&L.c[k]>0);if(fams.length){let x=cx-(fams.length*96)/2+48;for(const k of fams){const sp=sprite(FAM[k].img);if(sp)g.drawImage(sp,x-44,ty-112,40,40);signText(g,String(L.c[k]),x+12,ty-80,28,"#fff","#000",6);x+=96}}}
function drawSquad(g,o,rz,n,fighting){const s=pS(rz),y=pY(rz),cx=W/2-(L.camX||0)*RW*s;const k=Math.min(40,Math.max(1,Math.ceil(n)));const pts=BLOB.slice(0,k).slice().sort((a,b)=>a[1]-b[1]);const sp=sprite(o.img,"#ff3040");
 g.fillStyle="rgba(80,0,0,.22)";g.beginPath();g.ellipse(cx,y+4*s,(40+Math.sqrt(k)*24)*s,(16+Math.sqrt(k)*8)*s,0,0,7);g.fill();
 for(const [dx,dy,i] of pts){const sz=82*s;const bob=fighting?Math.abs(Math.sin(L.t*30+i))*14*s:Math.abs(Math.sin(L.t*5+i))*4*s;if(sp)g.drawImage(sp,cx+dx*s*1.35-sz/2,y+dy*s-sz-bob,sz,sz)}
 const lab=Math.ceil(n).toLocaleString();g.font=`${Math.round(50*s)}px NPixel`;const tw=Math.max(90*s,g.measureText(lab).width+40*s);const ty=y-(140+Math.sqrt(k)*10)*s;
 g.fillStyle="#fff";rr(g,cx-tw/2,ty-46*s,tw,62*s,31*s);g.fill();g.fillStyle="#ff4a5a";rr(g,cx-tw/2+4*s,ty-42*s,tw-8*s,54*s,27*s);g.fill();signText(g,lab,cx,ty,Math.round(50*s),"#fff","#8a1020",Math.max(2,7*s));
 if(fighting){for(let i=0;i<3;i++){const a=Math.random()*7,rr2=60+Math.random()*80;g.fillStyle=["#fff","#ffd23f","#ff8a3d"][i];g.beginPath();g.arc(cx+Math.cos(a)*rr2,y-40+Math.sin(a)*rr2*.4,6+Math.random()*8,0,7);g.fill()}}}
function drawBoss(g,o,rz){const s=pS(rz),y=pY(rz),cx=W/2-(L.camX||0)*RW*s;const sp=sprite(o.img);const sz=560*s;const hit=L.mode==="boss";const shk=hit?Math.sin(L.t*50)*5:0;
 g.fillStyle="rgba(40,0,40,.3)";g.beginPath();g.ellipse(cx,y,sz*.42,sz*.1,0,0,7);g.fill();
 if(sp){g.save();g.translate(cx+shk,y);const br=hit?1+Math.sin(L.t*16)*.03:1+Math.sin(L.t*3)*.02;g.scale(br,1/br);g.drawImage(sp,-sz/2,-sz,sz,sz);g.restore()}
 const hp=L.bossFx?L.bossFx.hp:o.hp;const k=Math.max(.55,s);const bw=440*k,bx=cx-bw/2,by=y-sz-70*k;
 g.fillStyle="#fff";rr(g,bx-6,by-6,bw+12,40*k+12,20*k+6);g.fill();g.fillStyle="#3a1a2a";rr(g,bx,by,bw,40*k,20*k);g.fill();
 g.fillStyle="#ff4a5a";rr(g,bx,by,Math.max(40*k,bw*Math.max(0,hp)/o.max),40*k,20*k);g.fill();
 signText(g,`${o.n}`,cx,by-18*k,Math.round(40*k),"#fff","#3a1a2a",7);signText(g,Math.ceil(Math.max(0,hp)).toLocaleString(),cx,by+31*k,Math.round(30*k),"#fff","#3a1a2a",5)}
function drawStack(g){const S=L.stack;const h=Math.floor(S.h);const baseY=pY(0);const top=stackPx(h);const cam=Math.max(0,top-(baseY-420));
 g.save();g.translate(0,cam);
 // 刻度尺
 g.fillStyle="rgba(255,255,255,.35)";g.fillRect(W/2+64,baseY-stackPx(STACK_T[STACK_T.length-1]),8,stackPx(STACK_T[STACK_T.length-1]));
 for(let i=1;i<STACK_T.length;i++){const yy=baseY-stackPx(STACK_T[i]);if(yy+cam<-80||yy+cam>H+40)continue;const on=h>=STACK_T[i];const m=+(STACK_M[i]*R.up.stack).toFixed(1);
  g.fillStyle=on?"#ffd23f":"rgba(255,255,255,.5)";rr(g,W/2+84,yy-30,150,56,28);g.fill();signText(g,`×${m}`,W/2+159,yy+10,38,on?"#3a1a10":"#fff",on?"#fff3c0":"rgba(0,0,0,.4)",5);
  g.fillRect(W/2+56,yy-3,40,6)}
 const vis=Math.min(26,Math.max(1,h));const fl=famList(S.c,vis);
 for(let i=0;i<vis;i++){const idx=vis<=1?0:Math.round(i*(Math.max(1,h)-1)/(vis-1));const yy=baseY-stackPx(idx);const k=fl[i%fl.length];const sp=sprite(FAM[k].img);const wob=Math.sin(L.t*3+i*.7)*(4+i*.4);if(sp)g.drawImage(sp,W/2-56+wob,yy-100,100,100)}
 g.restore();
 const lv=stackLevel(h);const big=Math.round(64+Math.sin(L.t*10)*3);
 g.fillStyle="rgba(0,0,0,.35)";rr(g,90,150,540,190,30);g.fill();
 signText(g,`叠罗汉 ${h.toLocaleString()} 只`,W/2,230,big,"#fff","#3a1a10",9);
 signText(g,S.mult?`×${+S.mult.toFixed(2)}  +${S.gain.toLocaleString()} 分`:`×${+(STACK_M[lv]*R.up.stack).toFixed(1)}`,W/2,310,52,"#ffd23f","#3a1a10",8);
 if(L.mode==="clear")confetti(g)}
function stackPx(n){return n<=30?n*30:30*30+Math.log2(n/30)*260}
const CONF=[...Array(60)].map(()=>({x:Math.random()*W,y:-Math.random()*H,v:200+Math.random()*300,c:["#ff4a5a","#ffd23f","#3ccf6a","#4fb6ff","#ff8fb1"][Math.floor(Math.random()*5)],r:Math.random()*6}));
function confetti(g){for(const p of CONF){const y=(p.y+L.t*p.v)%H;g.save();g.translate(p.x+Math.sin(L.t*3+p.r)*20,y);g.rotate(L.t*4+p.r);g.fillStyle=p.c;g.fillRect(-7,-4,14,8);g.restore()}}
function drawPops(g){L.pops.slice(-4).forEach((p,i)=>{const a=1-p.t/1.1;const x=pX(p.x!=null?p.x:L.x,0);const y=pY(0)-300-p.t*140-i*12;const sc=p.t<.12?.5+p.t/.12*.7:1.2-Math.min(.2,(p.t-.12));
  g.globalAlpha=Math.max(0,Math.min(1,a*1.4));g.save();g.translate(x,y);g.scale(sc,sc);signText(g,p.txt,0,0,p.cls==="good"?64:58,p.cls==="good"?"#7dff8a":"#ff6070",p.cls==="good"?"#0f5a26":"#5a0a14",10);g.restore();g.globalAlpha=1})}
function rr(g,x,y,w,h,r){r=Math.min(r,h/2,w/2);g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
