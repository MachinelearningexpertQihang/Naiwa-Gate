#!/usr/bin/env python3
"""TapTap H5 版：从 B站 包做出 TapTap 用的 zip
- 去掉 B站 SDK、关注门槛、站外引导、排行榜/云存档入口、所有「B站」字样（复用 233 那套 debili 规则）
- 不接任何支付：下掉微信赞赏码和赞助按钮
- 233 的说法换成 TapTap（「233乐园搜…」→「TapTap 搜…」）
- 检查：根目录有 index.html，整包不超过 60MB
用法：python3 mktap.py <game> <B站包.zip> <版本号>"""
import sys,os,re,zipfile,shutil
G,SRC,VER=sys.argv[1],sys.argv[2],sys.argv[3];HERE=os.path.dirname(os.path.abspath(__file__));OUT=os.path.join(HERE,"tap",G)
shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT)
with zipfile.ZipFile(SRC) as z:
    for n in z.namelist():
        if n.endswith("/"):continue
        p=os.path.join(OUT,n);os.makedirs(os.path.dirname(p),exist_ok=True);open(p,"wb").write(z.read(n))
idx=os.path.join(OUT,"index.html");h=open(idx,encoding="utf8").read()
h=re.sub(r'<script (?:async |defer )?src="(https?:)?//s1\.hdslb\.com/bfs/seed/toy/app/sdk/toy-sdk\.js"></script>\n?',"",h)
h=re.sub(r'<script src="(follow|bili)\.js[^"]*"></script>\n?',"",h)
h=h.replace('t.src="https://s1.hdslb.com/bfs/seed/toy/app/sdk/toy-sdk.js"','t.src=""')
for f in ("follow.js","bili.js"):
    if os.path.exists(os.path.join(OUT,f)):os.remove(os.path.join(OUT,f))
open(idx,"w",encoding="utf8").write(h)
rd=lambda f:open(os.path.join(OUT,f),encoding="utf8").read()
wr=lambda f,s:open(os.path.join(OUT,f),"w",encoding="utf8").write(s)
def sub1(s,a,b,what):
    assert s.count(a)==1,("tap",what,s.count(a));return s.replace(a,b)
def rsub1(s,pat,b,what):
    assert len(re.findall(pat,s,flags=re.S))==1,("tap",what);return re.sub(pat,lambda _:b,s,flags=re.S)
# ---------- 下掉赞赏码 / 赞助入口（TapTap 版不收钱） ----------
if G=="tower":
    s=rd("game.js")
    s=sub1(s,'<button class="zsBtn" id="zsBtn"><img src="zanshang.jpg" alt=""><span>赞赏作者</span></button>','',"tower btn")
    s=rsub1(s,r'\{const z=\$\("#zsBtn"\);if\(z\)z\.onclick=\(\)=>\{sfx\("click"\);ach\("thanks"\);ov\(`<div class="zsBox">.*?\$\("#zsX"\)\.onclick=closeOv\}\}','',"tower pop")
    wr("game.js",s);rm=["zanshang.jpg"]
elif G=="pai":
    s=rd("game.js")
    s=sub1(s,'<button class="tZs" id="tZs"><img src="img/zanshang.jpg"><span>赞赏作者</span></button>','<button class="tZs" id="tZs" style="display:none"></button>',"pai btn")
    s=rsub1(s,r'function sponsor\(\)\{SFX\.click\(\);ov\(`<div class="box"><div class="zsBox">.*?</div></div></div>`\)\}','function sponsor(){}',"pai pop")
    wr("game.js",s);rm=["img/zanshang.jpg"]
elif G=="zhua":
    gj=[f for f in os.listdir(OUT) if re.match(r"game\.[0-9a-f]+\.js$",f)][0];s=rd(gj)
    s=sub1(s,'const ZAN="zanshang.jpg";','const ZAN="";',"zhua ZAN")
    s=sub1(s,'function openTip(){SFX.click();$("zanImg").src=ZAN;$("tipModal").hidden=false;setTimeout(()=>$("tipClose").focus(),50)}','function openTip(){}',"zhua open")
    s=rsub1(s,r'<p[^<>]*>作者大大做游戏不易，觉得好玩可以请他喝杯奶茶</p><button class="btn pink" type="button" id="mTip">赞赏作者</button>','',"zhua mTip")
    s=s.replace('$("mTip").onclick=openTip;','')
    wr(gj,s);h=rd("index.html")
    h=sub1(h,'<div class="qr"><img id="zanImg" alt="Kyle 的微信赞赏码"></div>','',"zhua qr")
    h=sub1(h,'<p style="font-size:13px">在微信里打开：长按二维码识别<br>在其他浏览器：截图后用微信「扫一扫」从相册选图</p>','',"zhua qrtip")
    h=h.replace("</head>","<style>#supportBtn,#teaBtn,#tipModal{display:none!important}</style>\n</head>",1)
    wr("index.html",h);rm=["zanshang.jpg"]
elif G=="gates":
    h=rd("index.html");h=re.sub(r'<script src="zan\.js[^"]*"></script>\n?','',h);assert "zan.js" not in h,("tap","gates zan");wr("index.html",h);rm=["zan.js","zanshang.jpg"]
else:rm=[]
for f in rm:
    p=os.path.join(OUT,f)
    if os.path.exists(p):os.remove(p)
# ---------- TapTap 能力：云存档（整份 localStorage）+ 看激励视频复活 ----------
SDK=os.path.join(HERE,"tapsdk");IAP=os.path.join(HERE,"iap")
INFO={"pusher":("奶蛙推币机","","portrait"),"tower":("奶蛙之塔","#stage","landscape"),"pai":("奶蛙牌","#stage","landscape"),"zhua":("抓奶蛙","","portrait"),"gates":("数字门 · 奶蛙军团","","portrait")}
import json
ADS=json.load(open(os.path.join(SDK,"ads.json"))) if os.path.exists(os.path.join(SDK,"ads.json")) else {}
LBS=json.load(open(os.path.join(SDK,"lb.json"))) if os.path.exists(os.path.join(SDK,"lb.json")) else {}
name,root,ori=INFO[G];cfg={"game":name,"root":root or None,"ad":ADS.get(G,{}),"lb":LBS.get(G,{})}
open(os.path.join(OUT,"tap_cfg.js"),"w",encoding="utf8").write("window.TAP_CFG="+json.dumps(cfg,ensure_ascii=False)+";\n")
src=open(os.path.join(IAP,"iap233.js"),encoding="utf8").read()
css=re.search(r"const css=`.*?`;",src,re.S).group(0).replace("C.root","(C.root)").replace("C.accent","(C.accent)")
toast=re.search(r"function toast\(t\)\{.*?\}catch\(e\)\{\}\}",src,re.S).group(0)
stub="/* TapTap 版：不收钱。只借用弹窗样式和小提示，给复活窗用 */\n(function(){const C=window.TAP_CFG||{};"+css+"\nfunction addCss(){if(document.getElementById(\"i233css\"))return;const s=document.createElement(\"style\");s.id=\"i233css\";s.textContent=css;document.head.appendChild(s)}\n"+toast+"\nwindow.IAP233={_css:addCss,_toast:toast,pass:()=>true,wall(){},owned:()=>true,plays:()=>0,left:()=>99,sponsor(){}}})();\n"
open(os.path.join(OUT,"tap_ui.js"),"w",encoding="utf8").write(stub)
shutil.copy(os.path.join(SDK,"iaaTap.js"),os.path.join(OUT,"iaaTap.js"));shutil.copy(os.path.join(SDK,"tapcloud.js"),os.path.join(OUT,"tapcloud.js"));shutil.copy(os.path.join(SDK,"taplb.js"),os.path.join(OUT,"taplb.js"))
tags='<script src="tap_ui.js"></script><script src="iaaTap.js"></script>'
hp=os.path.join(IAP,G+"_hook.js")
if os.path.exists(hp):
    hk=open(hp,encoding="utf8").read();i=hk.find("/* 赞助支持");hk=hk[:i] if i>=0 else hk
    open(os.path.join(OUT,"iap_hook.js"),"w",encoding="utf8").write(hk);tags+='<script src="iap_hook.js"></script>'
h=rd("index.html");assert h.count("</body>")==1 and h.count("<head>")==1
h=h.replace("<head>",'<head><script src="tap_cfg.js"></script><script src="tapcloud.js"></script><script src="taplb.js"></script>',1).replace("</body>",tags+"\n</body>")
wr("index.html",h)
if G=="zhua":
    gj=[f for f in os.listdir(OUT) if re.match(r"game\.[0-9a-f]+\.js$",f)][0];s2=rd(gj)
    s2=sub1(s2,'$("mRevive").onclick=()=>{closeModal();doRevive(kind)}','if(window.IAA233)IAA233.bindBtn($("mRevive"),()=>{closeModal();doRevive(kind)});else $("mRevive").onclick=()=>{closeModal();doRevive(kind)}',"zhua revive")
    wr(gj,s2)
sys.path.insert(0,HERE);import debili
debili.run(G,OUT)
# TapTap 有排行榜：把 233 那套「藏排行榜按钮」改成只藏云存档按钮
h=rd("index.html");h=h.replace(debili.COMMON_CSS,"#sCloud,#stCloud,#title #sCloud{display:none!important}");wr("index.html",h)
# ---------- 233 的说法换成 TapTap ----------
for root,_,fs in os.walk(OUT):
    for f in fs:
        if not f.endswith((".js",".html",".css")):continue
        p=os.path.join(root,f);s=open(p,encoding="utf8",errors="ignore").read()
        t=s.replace("233乐园 App","TapTap").replace("233乐园","TapTap ").replace("TapTap  ","TapTap ")
        if t!=s:open(p,"w",encoding="utf8").write(t)
# ---------- 检查 ----------
for root,_,fs in os.walk(OUT):
    for f in fs:
        if not f.endswith((".js",".html",".css")) or re.match(r"(img\d|imgs|sf\d)",f):continue
        t=open(os.path.join(root,f),encoding="utf8",errors="ignore").read()
        for bad in ("zanshang","赞赏码","微信扫一扫","赞赏作者","B站","233乐园","hdslb","H5MetaApi"):
            assert bad not in t,("TapTap 包残留",f,bad)
zp=os.path.join(HERE,"tap",f"{G}-taptap-v{VER}.zip")
if os.path.exists(zp):os.remove(zp)
with zipfile.ZipFile(zp,"w",zipfile.ZIP_DEFLATED) as z:
    for root,_,fs in os.walk(OUT):
        for f in sorted(fs):p=os.path.join(root,f);z.write(p,os.path.relpath(p,OUT))
assert "index.html" in zipfile.ZipFile(zp).namelist()
mb=os.path.getsize(zp)/1e6;assert mb<60,("超过 60MB",mb)
print(G,"TapTap",VER,"->",zp,round(mb,1),"MB")
