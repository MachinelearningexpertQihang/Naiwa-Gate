/* 推币机 233：右边一列按钮下面加一个「❤ 赞助支持我们」 */
(function(){function add(){if(!window.IAP233||!IAP233.sponsor||document.getElementById("spBtn"))return;const b=document.createElement("button");b.className="side";b.id="spBtn";b.setAttribute("aria-label","赞助支持我们");b.title="赞助支持我们";
 b.innerHTML='<span style="color:#ff6a9a">❤</span>';b.style.top="calc(218px + env(safe-area-inset-top))";b.onclick=()=>{try{IAP233.sponsor()}catch(e){}};document.body.appendChild(b)}
 if(document.readyState==="loading")addEventListener("DOMContentLoaded",add);else add();setTimeout(add,1500)})();
