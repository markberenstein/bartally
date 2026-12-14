/*mfit*/
;(function(){if(window.__mFit)return;window.__mFit=1;
var J=true,Q=J?"all":"(max-width:900px),(orientation:landscape) and (max-height:500px)";
var st=document.createElement("style");st.textContent="@media "+Q+"{main.m-master{overflow-y:auto!important;-webkit-overflow-scrolling:touch}main.m-master .datestrip{flex-wrap:nowrap!important;overflow-x:auto}main.m-master .datestrip>*{flex:0 0 auto}main.m-master .sheetscroll{flex:none!important}}";document.head.appendChild(st);
var mq=matchMedia(Q),raf=0,wasOn=false;
function fit(){raf=0;var m=document.querySelector("main.m-master"),ss=m&&m.querySelector(".sheetscroll");if(!ss){wasOn=false;return}if(!mq.matches){ss.style.removeProperty("height");ss.style.removeProperty("max-height");return}
var off=ss.getBoundingClientRect().top-m.getBoundingClientRect().top+m.scrollTop,avail=m.clientHeight-off-8,full=J||avail<360,h=Math.max(200,full?m.clientHeight-8:avail)+"px";
if(ss.style.height!==h){ss.style.setProperty("height",h,"important");ss.style.setProperty("max-height","none","important")}
if(J&&!ss.__mt){ss.__mt=1;ss.addEventListener("scroll",function(){var mx=m.scrollHeight-m.clientHeight;if(ss.scrollTop>4&&m.scrollTop<mx-2)m.scrollTo({top:mx,behavior:"smooth"});else if(ss.scrollTop<=0&&m.scrollTop>2)m.scrollTo({top:0,behavior:"smooth"})},{passive:true})}
if(!J&&full&&!wasOn)m.scrollTop=m.scrollHeight;wasOn=true}
function go(){if(!raf)raf=requestAnimationFrame(fit)}
try{new MutationObserver(go).observe(document.getElementById("app")||document.body,{childList:true,subtree:true})}catch(e){}
addEventListener("resize",go);addEventListener("orientationchange",function(){setTimeout(go,250)});try{mq.addEventListener("change",go)}catch(e){}go()})();
