#!/usr/bin/env python3
"""从 fontsource 的分片字体里挑出游戏用到的字（unicode-range 命中的分片），拷进 fonts/，写 fonts.css
用法：python3 tools/fonts.py <fontsource 解包目录>"""
import os,re,sys,shutil,glob
SRC=sys.argv[1];ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
txt="".join(open(f,encoding="utf8").read() for f in glob.glob(os.path.join(ROOT,"*.js"))+glob.glob(os.path.join(ROOT,"*.html"))+glob.glob(os.path.join(ROOT,"*.css")))
need={ord(c) for c in txt if ord(c)>=0x2000}|set(range(0x20,0x7f))
def blocks(css):
    for m in re.finditer(r"@font-face\s*{([^}]*)}",css):
        b=m.group(1);u=re.search(r"unicode-range:\s*([^;]+);",b);f=re.search(r"url\(\./files/([^)]+\.woff2)\)",b)
        if not u or not f:continue
        rs=[]
        for part in u.group(1).split(","):
            part=part.strip().replace("U+","")
            if "?" in part:lo=int(part.replace("?","0"),16);hi=int(part.replace("?","f"),16)
            elif "-" in part:lo,hi=[int(x,16) for x in part.split("-")]
            else:lo=hi=int(part,16)
            rs.append((lo,hi))
        yield f.group(1),u.group(1).strip(),rs
out=[];os.makedirs(os.path.join(ROOT,"fonts"),exist_ok=True);total=0
for fam,pkg,css in [("NW Brush","fontsource-zhi-mang-xing-5.3.0","400.css"),("NW Black","fontsource-noto-sans-sc-5.3.1","900.css")]:
    base=os.path.join(SRC,pkg,"package");cnt=0
    for fn,ur,rs in blocks(open(os.path.join(base,css),encoding="utf8").read()):
        if not any(lo<=c<=hi for c in need for lo,hi in rs):continue
        shutil.copy(os.path.join(base,"files",fn),os.path.join(ROOT,"fonts",fn));total+=os.path.getsize(os.path.join(ROOT,"fonts",fn));cnt+=1
        out.append(f"@font-face{{font-family:'{fam}';font-style:normal;font-display:block;font-weight:{'400' if fam=='NW Brush' else '900'};src:url(fonts/{fn}) format('woff2');unicode-range:{ur}}}")
    print(fam,cnt,"分片")

# 像素字：Fusion Pixel 12px 比例宽（和奶蛙牌同一套，OFL）。按 Unicode 区块分的片，再用 fonttools 只留用到的字
import subprocess
PX=os.path.join(SRC,"vp","package","dist","12px","proportional","zh_hans")
if os.path.isdir(PX):
    css=open(glob.glob(os.path.join(PX,"*.css"))[0],encoding="utf8").read();n=0
    chars="".join(chr(c) for c in sorted(need))
    tf=os.path.join(ROOT,"tools",".chars.txt");open(tf,"w",encoding="utf8").write(chars)
    for m in re.finditer(r"@font-face\s*{([^}]*)}",css):
        b=m.group(1);f=re.search(r"url\(([^)]+\.woff2)\)",b);u=re.search(r"unicode-range:\s*([^;]+);",b)
        if not f or not u:continue
        rs=[]
        for part in u.group(1).split(","):
            part=part.strip().replace("U+","")
            lo,hi=([int(x,16) for x in part.split("-")]+[None])[:2] if "-" in part else (int(part,16),None)
            rs.append((lo,hi if hi is not None else lo))
        hit=[c for c in need if any(lo<=c<=hi for lo,hi in rs)]
        if not hit:continue
        n+=1;outf=os.path.join(ROOT,"fonts","px%02d.woff2"%n)
        subprocess.run(["pyftsubset",os.path.join(PX,f.group(1)),"--text-file="+tf,"--flavor=woff2","--output-file="+outf,"--layout-features=*"],check=True)
        total+=os.path.getsize(outf)
        out.append(f"@font-face{{font-family:'NPixel';font-style:normal;font-weight:400;font-display:block;src:url(fonts/px{n:02d}.woff2) format('woff2');unicode-range:{u.group(1).strip()}}}")
    print("NPixel",n,"分片")
open(os.path.join(ROOT,"fonts.css"),"w",encoding="utf8").write("/* 自动生成：tools/fonts.py。毛笔字 = 芒行体（Zhi Mang Xing），粗黑 = 思源黑体 Black（Noto Sans SC 900），都是 OFL */\n"+"\n".join(out)+"\n")
print("共",total//1024,"KB")
