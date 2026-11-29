;(function(){var n=0;function init(){if(window.__ctrSel)return;if(typeof centerSel!=="function"){if(n++<60)setTimeout(init,250);return}window.__ctrSel=1;
centerSel=function(){var t=document.querySelector("td.sel"),e=document.querySelector(".sheetscroll");if(!t||!e)return;
var a=e.getBoundingClientRect(),th=e.querySelector("thead"),top=a.top+(th?th.getBoundingClientRect().height:0),bot=a.bottom,s=t.getBoundingClientRect(),pad=document.getElementById("pad"),cover=0;
if(pad){var p=pad.getBoundingClientRect();if(p.width&&p.height&&p.top<a.bottom&&p.bottom>a.top&&p.left<a.right&&p.right>a.left&&p.left<=a.left+40){cover=Math.max(0,a.bottom-p.top);bot=Math.min(bot,p.top)}}
var tb=e.querySelector("table");if(tb){var need=Math.ceil(cover+20)+"px";if(tb.style.marginBottom!==need)tb.style.marginBottom=cover?need:""}
if(bot-top<40)bot=top+40;
if(s.top<top+6||s.bottom>bot-6)e.scrollTop+=s.top-(top+(bot-top)/2-s.height/2)}}init()})();
