;(function(){if(window.__jmenu||window.__bt)return;window.__jmenu=1;
var q=function(s){return document.querySelector(s)};
var BIZ=[["plate88","Plate 88"],["saloon1848","Saloon 1848"],["slice","Slice on Main Street"]],slug=location.pathname.split("/")[1];
var css=document.createElement("style");css.textContent=".brand,header.top .bizname{cursor:pointer;position:relative}header.top .bizname::after{content:\" \\25BE\";font-size:.8em;opacity:.8}#jMenu{position:fixed;z-index:9999;min-width:220px;background:#fff;border:1px solid #D5DBE3;border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:6px;font-size:15px}#jMenu a,#jMenu button{display:block;width:100%;text-align:left;padding:11px 12px;border:0;background:none;color:#1c2733;text-decoration:none;border-radius:8px;font:inherit;cursor:pointer;box-sizing:border-box}#jMenu a:hover,#jMenu button:hover{background:#EEF1F5}#jMenu .cur{font-weight:700;color:#1B7F79}#jMenu hr{border:0;border-top:1px solid #EEF1F5;margin:4px 0}";document.head.appendChild(css);
function tab(label){var b=[].slice.call(document.querySelectorAll("nav.tabs button")).filter(function(x){return x.textContent.trim()===label})[0];if(b&&!b.classList.contains("on"))b.click()}
function close(){var m=q("#jMenu");m&&m.remove()}
function open(el){close();var r=el.getBoundingClientRect(),m=document.createElement("div");m.id="jMenu";m.setAttribute("role","menu");
var h='<button type="button" data-jt="Summary">Home</button><button type="button" data-jt="Print Sheet">Print Sheet</button><button type="button" data-jt="Setup">Setup</button><hr>';
BIZ.forEach(function(b){var c=b[0]===slug;h+='<a href="/'+b[0]+'/"'+(c?' class="cur"':'')+'>'+b[1]+(c?' \u2713':'')+'</a>'});
h+='<hr><a href="https://inventory-master-production.up.railway.app/" target="_blank" rel="noopener">Inventory Master</a>';
m.innerHTML=h;m.style.top=(r.bottom+6)+"px";m.style.left=Math.max(8,Math.min(r.left,innerWidth-236))+"px";document.body.appendChild(m)}
document.addEventListener("click",function(e){var t=e.target;var jt=t.closest&&t.closest("[data-jt]");if(jt){e.preventDefault();close();tab(jt.getAttribute("data-jt"));return}
var b=t.closest&&t.closest("header.top .brand,header.top .bizname");if(b){e.preventDefault();e.stopPropagation();if(q("#jMenu")){close();return}tab("Summary");setTimeout(function(){var nb=q("header.top .bizname");if(!nb||!nb.offsetWidth)nb=q("header.top .brand");nb&&open(nb)},60);return}
if(!(t.closest&&t.closest("#jMenu")))close()},true);
addEventListener("keydown",function(e){if(e.key==="Escape")close()});addEventListener("scroll",close,true);
})();
