/*usedlive: Master Sheet Inventory Used follows the latest count (no need to wait for Inventory Period End); negatives are highlighted*/
;(function(){var n=0;function init(){if(window.__usedlive)return;if(typeof masterCalcCells!=="function"||typeof fmt!=="function"){if(n++<60)setTimeout(init,250);return}window.__usedlive=1;
try{if(typeof LEG==="object"&&LEG["Inventory Used"])LEG["Inventory Used"][1]="Total Servings - the latest count for the period picked at the top. Once Inventory Period End is entered, that count is used. Red means negative: the count is higher than expected, so check for a missing invoice or a miscount."}catch(e){}
var o=masterCalcCells;window.masterCalcCells=masterCalcCells=function(t,e){var r=o.apply(this,arguments),c=r&&r._c;if(c&&c.E==null&&c.counted)r.P=fmt(c.K-c.N);return r};
var st=document.createElement("style");st.textContent="td.usedneg{background:#FADBD8!important;color:#B03A2E!important;font-weight:700}";document.head.appendChild(st);
var raf=0;function mark(){raf=0;var tb=document.querySelector("table.sheet.master");if(!tb)return;var th=[].slice.call(tb.querySelectorAll("thead th")),i=-1;th.forEach(function(x,k){if(i<0&&/Inventory Used/.test(x.textContent))i=k});if(i<0)return;
[].forEach.call(tb.querySelectorAll("tbody tr"),function(r){var c=r.children[i];if(!c)return;var neg=/^-\s*[0-9.]/.test(c.textContent.trim().replace("\u2212","-"));if(neg!==c.classList.contains("usedneg"))c.classList.toggle("usedneg",neg);if(neg)c.title="Negative: the count is higher than expected. Check for a missing invoice or a miscount."})}
function go(){if(!raf)raf=requestAnimationFrame(mark)}
try{new MutationObserver(go).observe(document.getElementById("app")||document.body,{childList:true,subtree:true,characterData:true})}catch(e){}go()}
init()})();
