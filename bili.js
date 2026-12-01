/* ===================== 不在 B站 App 里打开：引导去 B站 =====================
   - 微信 / QQ / 微博 / 钉钉 等 App 内置浏览器：拦住，教玩家「右上角 → 在浏览器打开」，或复制链接
   - 手机普通浏览器：一个大按钮「打开 B站 App」，也可以先在网页里玩
   - 电脑 / B站 App 内：不拦（电脑上 B站网页一样能关注） */
(function(){
 var UA=navigator.userAgent||"";
 var inBili=/BiliApp|bili-universal|bili-inter|bilibili/i.test(UA);
 var inChat=/MicroMessenger|QQ\/|MQQBrowser.*QQ|Weibo|DingTalk|AlipayClient|Lark|Feishu/i.test(UA);
 var mobile=/Android|iPhone|iPad|iPod|Mobile/i.test(UA);
 if(inBili||!mobile)return;
 function el(h){var d=document.createElement("div");d.innerHTML=h;return d.firstChild}
 function copy(t,btn){var ok=function(){btn.textContent="已复制，去浏览器或 B站 打开"};try{navigator.clipboard.writeText(t).then(ok,function(){fb()})}catch(e){fb()}
  function fb(){var i=document.createElement("textarea");i.value=t;document.body.appendChild(i);i.select();try{document.execCommand("copy");ok()}catch(e){btn.textContent="长按地址栏复制链接"}i.remove()}}
 function show(){var st=document.getElementById("stage");if(!st){return setTimeout(show,300)}
  var url=location.href;
  var box=el('<div id="biliGo"><div class="box bgBox">'+
   (inChat?'<div class="bgArrow">点右上角 ··· <br>选「在浏览器打开」<i>↗</i></div>':'')+
   '<img src="img/nw.webp" class="bgPic"><h2>去 B站 玩数字门</h2>'+
   '<p>在 <b>B站 App</b> 里玩：存档、排行榜、成就都在，</p><p>顺手<b>关注奶蛙工作室</b>，新游戏第一时间玩到！</p>'+
   (inChat?'<button class="btn gold big" id="bgCopy">复制游戏链接</button><p class="bgTip">复制后打开 B站 App 或浏览器粘贴打开</p>'
          :'<button class="btn gold big" id="bgOpen">打开 B站 App</button><button class="btn dark" id="bgStay">先在网页里玩</button><p class="bgTip" id="bgTip"></p>')+
   '</div></div>');
  st.appendChild(box);
  var c=document.getElementById("bgCopy");if(c)c.onclick=function(){copy(url,c)};
  var o=document.getElementById("bgOpen");if(o)o.onclick=function(){location.href="bilibili://browser?url="+encodeURIComponent(url);
   setTimeout(function(){if(!document.hidden){var t=document.getElementById("bgTip");if(t)t.innerHTML='没反应？可能还没装 B站：<a href="https://app.bilibili.com" target="_blank">去下载</a>'}},2500)};
  var s=document.getElementById("bgStay");if(s)s.onclick=function(){box.remove()}}
 if(document.readyState==="loading")addEventListener("DOMContentLoaded",show);else show();
})();
