/*hbar: Master Sheet gets a scroll bar pinned to the bottom of the screen when the sheet's own bar is below the fold*/
;(function(){if(window.__hbar||window.__bt)return;window.__hbar=1;
var rail=document.createElement("div"),sp=document.createElement("div"),lock=0,raf=0;
rail.id="hrail";rail.style.cssText="position:fixed;bottom:0;height:20px;overflow-x:scroll;overflow-y:hidden;z-index:60;background:#EEF1F5;border-top:1px solid #D5DBE3;display:none";sp.style.cssText="height:1px";rail.appendChild(sp);document.body.appendChild(rail);
function ss(){var m=document.querySelector("main.m-master");return m&&m.querySelector(".sheetscroll")}
function upd(){raf=0;var s=ss();if(!s){rail.style.display="none";return}var r=s.getBoundingClientRect();if(s.scrollWidth<=s.clientWidth+2||r.bottom<=innerHeight+1||r.top>=innerHeight){rail.style.display="none";return}
rail.style.display="block";rail.style.left=r.left+"px";rail.style.width=s.clientWidth+"px";sp.style.width=s.scrollWidth+"px";if(!lock&&Math.abs(rail.scrollLeft-s.scrollLeft)>1)rail.scrollLeft=s.scrollLeft;
if(!s.__hb){s.__hb=1;s.addEventListener("scroll",function(){if(lock)return;lock=1;rail.scrollLeft=s.scrollLeft;setTimeout(function(){lock=0},30)},{passive:true})}}
function go(){if(!raf)raf=requestAnimationFrame(upd)}
rail.addEventListener("scroll",function(){var s=ss();if(!s||lock)return;lock=1;s.scrollLeft=rail.scrollLeft;setTimeout(function(){lock=0},30)},{passive:true});
try{new MutationObserver(go).observe(document.getElementById("app")||document.body,{childList:true,subtree:true})}catch(e){}
addEventListener("resize",go);addEventListener("scroll",go,true);setInterval(go,700);go()})();
