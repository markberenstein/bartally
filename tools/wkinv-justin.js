/*wkinv*/
;(function(){var n=0;function init(){if(window.__wkinv||window.__bt)return;if(typeof renderMaster!=="function"||typeof cur!=="function"){if(n++<60)setTimeout(init,250);return}window.__wkinv=1;
var W=[["wk1","Weekly Inventory 1","Week 1"],["wk2","Weekly Inventory 2","Week 2"],["wk3","Weekly Inventory 3","Week 3"]];
function cnt(t,k,id){var c=(t.period||"end")===k?t.counts:((t.periods||{})[k]||{}).counts;c=c&&c[id];if(!c)return"";var a=Object.keys(c).map(function(x){return c[x]}).filter(function(v){return typeof v==="number"});if(!a.length)return"";var s=a.reduce(function(x,y){return x+y},0);return String(Math.round(s*100)/100)}
function add(){var tb=document.querySelector("table.sheet.master");if(!tb||tb.querySelector(".wkinv"))return;var ths=[].slice.call(tb.querySelectorAll("thead tr:first-child th")),idx=-1;ths.forEach(function(h,i){if(idx<0&&/^Inventory Period End/.test(h.textContent.trim()))idx=i});if(idx<0)return;var t=cur();
function ins(row,html){if(!row)return;var ref=row.children[idx];if(ref)ref.insertAdjacentHTML("beforebegin",html);else row.insertAdjacentHTML("beforeend",html)}
ins(tb.querySelector("thead tr"),W.map(function(w){return '<th class="h-in wkinv" title="Total counted on the Print Sheet in '+w[2]+'">'+w[1]+'</th>'}).join(""));
[].forEach.call(tb.querySelectorAll("tbody tr[data-id]"),function(tr){var id=tr.getAttribute("data-id");ins(tr,W.map(function(w){return '<td class="in wkinv"><input class="cellin lk" readonly tabindex="-1" value="'+cnt(t,w[0],id)+'"></td>'}).join(""))});
[].forEach.call(tb.querySelectorAll("tfoot tr"),function(tr){ins(tr,'<td class="wkinv"></td><td class="wkinv"></td><td class="wkinv"></td>')})}
var o=renderMaster;renderMaster=function(){var r=o.apply(this,arguments);try{add()}catch(e){}return r};
try{add()}catch(e){}}init()})();
