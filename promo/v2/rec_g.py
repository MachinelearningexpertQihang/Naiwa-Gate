"""数字门 · 奶蛙军团 · 30 秒宣传片（卡牌铺同款做法）：脚本驱动真实游戏实时录制，画面 CDP screencast + 游戏声音 MediaRecorder"""
import asyncio,base64,json,time,os,sys
from playwright.async_api import async_playwright
OUT='/tmp/promo_g';os.makedirs(OUT,exist_ok=True)
BASE='http://localhost:8799/'
REC_JS=r"""
window.__rec={start(){if(!AU.ctx)auBuild();const c=AU.ctx;if(c.state!=="running")c.resume();const d=c.createMediaStreamDestination();AU.out.connect(d);this.d=d;this.ch=[];this.mr=new MediaRecorder(d.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:160000});this.mr.ondataavailable=e=>{if(e.data.size)this.ch.push(e.data)};this.mr.start(100);return Date.now()/1000},
 stop(){return new Promise(r=>{this.mr.onstop=async()=>{const b=new Blob(this.ch,{type:'audio/webm'});const u=new Uint8Array(await b.arrayBuffer());let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));try{AU.out.disconnect(this.d)}catch(e){}r(btoa(s))};this.mr.stop()})}};
window.__cap=(t,top)=>{let e=document.getElementById('promoCap');if(!e){e=document.createElement('div');e.id='promoCap';(document.getElementById('stage')||document.body).appendChild(e);const st=document.createElement('style');st.textContent=`#promoCap{position:absolute;left:0;right:0;top:220px;z-index:500;text-align:center;pointer-events:none;opacity:0}#promoCap.on{opacity:1;animation:capIn .35s cubic-bezier(.2,1.5,.4,1)}#promoCap b{display:inline-block;padding:12px 24px 14px;border-radius:8px;background:#1A0E2E;color:#fff;font:900 46px/1.1 "NW Black";letter-spacing:2px;box-shadow:0 8px 0 #FFB84D,0 18px 34px rgba(0,0,0,.55)}@keyframes capIn{from{transform:scale(1.35);opacity:0}}`;document.head.appendChild(st)}
 e.style.top=(top||220)+'px';e.innerHTML=t?'<b>'+t+'</b>':'';e.className='';void e.offsetWidth;e.className=t?'on':''};
"""
SETUP=r"""
window.__BOT=1;MT.hint=1;saveMeta();popW=function(){};achGive=function(){};
window.put=(o,dz)=>{o.z=L.d+dz;L.objs.push(o);L.objs.sort((a,b)=>a.z-b.z);return o};
window.clear=(z0,z1)=>{L.objs=L.objs.filter(o=>o.type==="finish"||o.type==="boss"||o.z<L.d+z0||o.z>L.d+z1)};
window.base=(lv,crowd,fam)=>{newRunState("camp");R.lv=lv;R.up.xb=0;R.up.pb=0;MU.run=true;startLevel();SHOWN=null;closeOv();evBtns(false);$("#hud").classList.add("on");L.wx=null;L.goldFrog=false;L.c={frog:crowd,cat:fam?Math.round(crowd*.12):0,chick:fam?Math.round(crowd*.1):0,horse:fam?Math.round(crowd*.08):0};L.disp=total(L.c);L.d=40;L.x=0;L.tx=0;PAUSED=false;
 try{bgm(WORLD_BGM[L.wd])}catch(e){}};
window.v=()=>L.spd||15;
window.BOSSFIX=()=>{if(L&&L.mode==="boss"&&L.bossFx&&!L.bossFx.fix){const B=L.bossFx;B.fix=1;const dps=power(L.c)*.9*R.up.boss/6;B.hp=B.o.max=Math.round(dps*3.2);B.o.atk=Math.round(power(L.c)*.02);B.next=.5}};
"""
async def scene(pg,name,act,dur):
  cdp=await pg.context.new_cdp_session(pg);frames=[]
  def onf(p):
    frames.append((p['metadata']['timestamp'],p['data']));asyncio.ensure_future(cdp.send('Page.screencastFrameAck',{'sessionId':p['sessionId']}))
  cdp.on('Page.screencastFrame',onf)
  a0=await pg.evaluate("__rec.start()")
  await cdp.send('Page.startScreencast',{'format':'jpeg','quality':90,'maxWidth':1080,'maxHeight':1920,'everyNthFrame':1})
  t0=time.time();await act(t0)
  rem=dur-(time.time()-t0)
  if rem>0:await pg.wait_for_timeout(int(rem*1000)+250)
  await cdp.send('Page.stopScreencast');b64=await pg.evaluate("__rec.stop()");await cdp.detach()
  d=f'{OUT}/{name}';os.system(f'rm -rf {d}');os.makedirs(d)
  for i,(ts,data) in enumerate(frames):open(f'{d}/{i:05d}.jpg','wb').write(base64.b64decode(data))
  L=[]
  for i,(ts,data) in enumerate(frames):
    nx=frames[i+1][0] if i+1<len(frames) else ts+.2
    L.append(f"file '{d}/{i:05d}.jpg'\nduration {max(.001,nx-ts):.4f}")
  L.append(f"file '{d}/{len(frames)-1:05d}.jpg'");open(f'{d}/list.txt','w').write('\n'.join(L))
  open(f'{d}/audio.webm','wb').write(base64.b64decode(b64))
  json.dump({'v0':frames[0][0],'a0':a0,'dur':dur,'n':len(frames)},open(f'{d}/meta.json','w'));print(name,len(frames),'frames',flush=True)
async def at(t0,sec):
  w=sec-(time.time()-t0)
  if w>0:await asyncio.sleep(w)
async def fresh(pg):
  await pg.goto(BASE+'index.html');await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(2500)
  for i in range(4):
    if await pg.query_selector('#ltOk'):
      await pg.click('#ltOk');await pg.wait_for_timeout(700)
  await pg.evaluate(REC_JS);await pg.evaluate("if(!AU.ctx)auBuild();AU.ctx.resume()");await pg.evaluate(SETUP)
async def main(which):
  async with async_playwright() as p:
    b=await p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required','--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist']);ctx=await b.new_context(viewport={'width':720,'height':1280},device_scale_factor=1.5);pg=await ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    if 'hook' in which:
      await fresh(pg)
      await pg.evaluate("base(2,5);clear(-5,260);put({type:'gates',L:{op:'x',v:3},R:{op:'-',v:4}},v()*.9);put({type:'gates',L:{op:'/',v:2},R:{op:'x',v:4}},v()*2.0)")
      async def a(t0):
        await pg.evaluate("__cap('广告里的数字门')")
        await at(t0,1.6);await pg.evaluate("__cap('这次，真的能玩')")
      await scene(pg,'g_hook',a,3.4)
    if 'title' in which:
      await fresh(pg)
      async def a(t0):
        await pg.evaluate("titleScreen()")
      await scene(pg,'g_title',a,2.3)
    if 'gates' in which:
      await fresh(pg)
      await pg.evaluate("base(8,9,1);clear(0,200);put({type:'gates',L:{op:'+',v:80},R:{op:'-',v:30}},v()*.5)")
      async def a(t0):
        await pg.evaluate("__cap('选对门，一只变一万只')")
        await at(t0,1.7);await pg.evaluate("base(16,600,1);clear(0,200);put({type:'gates',L:{op:'/',v:2},R:{op:'x',v:4}},v()*.5)")
        await at(t0,3.5);await pg.evaluate("base(28,2400,1);clear(0,200);put({type:'gates',L:{op:'x',v:4},R:{op:'-',v:999}},v()*.5)")
      await scene(pg,'g_gates',a,5.6)
    if 'obst' in which:
      await fresh(pg)
      await pg.evaluate("base(24,9000,1);clear(0,200);put({type:'hammer',x:-.5,per:1.6,ph:.2},v()*.5);put({type:'gates',L:{op:'x',v:2},R:{op:'-',v:300}},v()*.95)")
      async def a(t0):
        await pg.evaluate("__cap('大锤、熔岩坑、敌人小队')")
        await at(t0,1.6);await pg.evaluate("base(30,40000,1);L.c.chick=12000;clear(0,200);put({type:'pit',len:5,lava:1},v()*.4)")
        await at(t0,3.1);await pg.evaluate("base(26,60000,1);clear(0,200);put({type:'squad',n:30000,img:FOE_IMG[2]},v()*.35)")
      await scene(pg,'g_obst',a,4.6)
    if 'worlds' in which:
      await fresh(pg)
      async def a(t0):
        await pg.evaluate("__cap('十个世界，十种风景')")
        for i in range(10):
          await at(t0,i*.3);await pg.evaluate(f"base({i*4+1},{5000+i*40000},1);L.d={30+i*7};L.objs=L.objs.filter(o=>o.type==='gates'||o.type==='finish')")
      await scene(pg,'g_worlds',a,3.1)
    if 'boss' in which:
      await fresh(pg)
      await pg.evaluate("base(39,900000,1);clear(-5,400);const bo=L.objs.find(o=>o.type==='boss');L.d=bo.z-6-v()*.9;setInterval(BOSSFIX,50)")
      async def a(t0):
        await pg.evaluate("__cap('每个世界尽头，都有首领')")
      await scene(pg,'g_boss',a,5.2)
    if 'stack' in which:
      await fresh(pg)
      await pg.evaluate("base(37,2600000,1);clear(-5,999);toStack()")
      async def a(t0):
        await pg.evaluate("__cap('终点叠罗汉')")
      await scene(pg,'g_stack',a,3.2)
    if 'map' in which:
      await fresh(pg)
      async def a(t0):
        await pg.evaluate("mapScreen();__cap('闯关 · 无尽 · 每日挑战',1080)")
      await scene(pg,'g_map',a,1.8)
    if 'end' in which:
      await pg.goto(BASE+'promo/v2/endg.html');await pg.wait_for_timeout(300)
      await pg.goto(BASE+'index.html');await pg.wait_for_timeout(1500);await pg.evaluate(REC_JS);await pg.evaluate("if(!AU.ctx)auBuild();AU.ctx.resume()")
      async def a(t0):
        await pg.evaluate("""(async()=>{const f=document.createElement('iframe');f.src='promo/v2/endg.html';f.style.cssText='position:fixed;inset:0;width:720px;height:1280px;border:0;z-index:9999';document.body.appendChild(f)})()""")
        await at(t0,.7);await pg.evaluate("try{bgm&&bgm('title')}catch(e){};sx('laugh',.9,1)")
      await scene(pg,'g_end',a,3.3)
    print('ERR',errs);await b.close()
asyncio.run(main(sys.argv[1:]))
