"""233 包：下掉微信赞赏码，改成「赞助支持我们」按钮 → 选一档派对币，走 233 支付（iap233.js 里的 IAP233.sponsor）"""
import os,re
SVG='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#ffd84a" stroke="#c58a22" stroke-width="4"/><path d="M32 49C20 40 14 33 14 25.5 14 20 18.3 16 23 16c4 0 7 2.3 9 5.5 2-3.2 5-5.5 9-5.5 4.7 0 9 4 9 9.5C50 33 44 40 32 49z" fill="#ff5a8a" stroke="#fff" stroke-width="2.5"/></svg>'
def sub1(s,a,b,what):
    assert s.count(a)==1,("sponsor",what,s.count(a));return s.replace(a,b)
def rsub1(s,pat,b,what):
    m=re.findall(pat,s,flags=re.S);assert len(m)==1,("sponsor",what,len(m));return re.sub(pat,lambda _:b,s,flags=re.S)
def run(G,OUT):
    rd=lambda f:open(os.path.join(OUT,f),encoding="utf8").read()
    wr=lambda f,s:open(os.path.join(OUT,f),"w",encoding="utf8").write(s)
    if G=="tower":
        s=rd("game.js")
        s=sub1(s,'<button class="zsBtn" id="zsBtn"><img src="zanshang.jpg" alt=""><span>赞赏作者</span></button>','<button class="zsBtn" id="zsBtn"><img src="sponsor.svg" alt=""><span>赞助支持我们</span></button>',"tower btn")
        s=rsub1(s,r'\{const z=\$\("#zsBtn"\);if\(z\)z\.onclick=\(\)=>\{sfx\("click"\);ach\("thanks"\);ov\(`<div class="zsBox">.*?\$\("#zsX"\)\.onclick=closeOv\}\}','{const z=$("#zsBtn");if(z)z.onclick=()=>{sfx("click");ach("thanks");window.IAP233&&IAP233.sponsor()}}',"tower pop")
        wr("game.js",s);open(os.path.join(OUT,"sponsor.svg"),"w").write(SVG);rm=["zanshang.jpg"]
    elif G=="pai":
        s=rd("game.js")
        s=sub1(s,'<button class="tZs" id="tZs"><img src="img/zanshang.jpg"><span>赞赏作者</span></button>','<button class="tZs" id="tZs"><img src="img/sponsor.svg"><span>赞助支持我们</span></button>',"pai btn")
        s=rsub1(s,r'function sponsor\(\)\{SFX\.click\(\);ov\(`<div class="box"><div class="zsBox">.*?</div></div></div>`\)\}','function sponsor(){SFX.click();window.IAP233&&IAP233.sponsor()}',"pai pop")
        wr("game.js",s);open(os.path.join(OUT,"img","sponsor.svg"),"w").write(SVG);rm=["img/zanshang.jpg"]
    elif G=="zhua":
        gj=[f for f in os.listdir(OUT) if re.match(r"game\.[0-9a-f]+\.js$",f)][0];s=rd(gj)
        s=sub1(s,'const ZAN="zanshang.jpg";','const ZAN="";',"zhua ZAN")
        s=sub1(s,'function openTip(){SFX.click();$("zanImg").src=ZAN;$("tipModal").hidden=false;setTimeout(()=>$("tipClose").focus(),50)}','function openTip(){SFX.click();if(window.IAP233)IAP233.sponsor()}',"zhua open")
        s=sub1(s,'id="mTip">赞赏作者</button>','id="mTip">赞助支持我们</button>',"zhua mTip")
        wr(gj,s);h=rd("index.html")
        h=sub1(h,'<b>请作者喝杯奶茶</b><small>喜欢这个游戏的话，就当给我们加点糖</small>','<b>赞助支持我们</b><small>喜欢这个游戏的话，用派对币给我们加点糖</small>',"zhua supcard")
        h=sub1(h,'aria-label="请作者喝杯奶茶"','aria-label="赞助支持我们"',"zhua aria")
        h=re.sub(r'(id="teaBtn"[^>]*>.*?)<small>请喝奶茶</small>',lambda m:m.group(1)+'<small>赞助支持</small>',h,count=1,flags=re.S)
        h=sub1(h,'<div class="qr"><img id="zanImg" alt="Kyle 的微信赞赏码"></div>','',"zhua qr")
        h=sub1(h,'<p style="font-size:13px">在微信里打开：长按二维码识别<br>在其他浏览器：截图后用微信「扫一扫」从相册选图</p>','',"zhua qrtip")
        wr("index.html",h);rm=["zanshang.jpg"]
    elif G=="gates":
        h=rd("index.html");h=re.sub(r'<script src="zan\.js[^"]*"></script>\n?','',h);assert "zan.js" not in h,("sponsor","gates zan");wr("index.html",h);rm=["zan.js","zanshang.jpg"]
    else:rm=[]
    for f in rm:
        p=os.path.join(OUT,f)
        if os.path.exists(p):os.remove(p)
    # 检查：文字文件里不能再有赞赏码
    for root,_,fs in os.walk(OUT):
        for f in fs:
            if not f.endswith((".js",".html",".css")) or re.match(r"(img\d|imgs|sf\d)",f) or f in ("naiwa.html","nettest.html"):continue
            t=open(os.path.join(root,f),encoding="utf8",errors="ignore").read()
            for bad in ("zanshang","赞赏码","微信扫一扫","赞赏作者"):
                assert bad not in t,("sponsor 残留",G,f,bad)
    print(G,"sponsor: 赞赏码已下掉，改成派对币赞助")
