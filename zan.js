/* ===================== 数字门 · 赞赏作者（只在 B站 版里） =====================
   主页多一个「赞赏作者」按钮，点开是微信赞赏码；1.5 的更新信末尾加一句。
   233 / TapTap 打包时整个文件会被拿掉（换成派对币赞助 / 不放）。 */
(function(){
 try{const m=MAILS.find(x=>x.id==="v15");if(m)m.body.push("P.S. 主页多了一个「赞赏作者」按钮。我们只有两个人在做，喜欢的话可以请我们喝杯奶茶，<b>不赞赏也完全不影响游戏</b>，玩得开心最重要～")}catch(e){}
 const st=document.createElement("style");st.textContent=`
 .tZan{display:inline-flex;align-items:center;gap:6px}.tZan img{width:22px;height:22px;border-radius:5px;object-fit:cover;border:2px solid #fff}
 .zanBox{text-align:center;max-width:560px}.zanBox h2{margin:4px 0 6px}.zanBox p{font-size:24px;line-height:1.5;margin:6px 0;opacity:.92}
 .zanBox .zq{display:inline-block;margin:10px auto 4px;padding:12px;background:#fff;border-radius:18px;box-shadow:0 6px 0 rgba(0,0,0,.35)}
 .zanBox .zq img{display:block;width:440px!important;max-width:78vw!important;height:auto!important;image-rendering:auto;border-radius:8px}
 .zanBox small{display:block;font-size:20px;opacity:.75;margin:6px 0 12px}`;document.head.appendChild(st);
 function open(){try{au();SFX.click()}catch(e){}
  ov(`<div class="box zanBox"><h2>请作者喝杯奶茶</h2><p>喜欢这支奶蛙军团的话，<br>就当给我们加点糖 🧋</p><div class="zq"><img src="zanshang.jpg" alt="微信赞赏码"></div><small>在微信里打开：长按二维码识别<br>在其他地方：截图后用微信「扫一扫」从相册选图</small><div class="ltBtns"><button class="btn gold" id="zanOk">好的</button></div></div>`,"mail");
  $("#zanOk").onclick=()=>{try{SFX.click()}catch(e){}closeOv();try{titleScreen()}catch(e){}}}
 const _t=titleScreen;titleScreen=function(){_t.apply(this,arguments);try{if($("#tZan"))return;const row=$$(".tRow");const r=row[row.length-1];if(!r)return;
  const b=document.createElement("button");b.className="btn dark sm tZan";b.id="tZan";b.innerHTML=`<img src="zanshang.jpg" alt="">赞赏`;b.onclick=open;r.appendChild(b)}catch(e){}};
 window.ZAN={open};
})();
