/*phonefit*/
;(function(){if(window.__phoneFit||location.pathname.split("/")[1]==="slice")return;window.__phoneFit=1;
var LAND="(orientation:landscape) and (max-height:500px)";
var st=document.createElement("style");st.id="phonefit";st.textContent=
"@media(max-width:900px),"+LAND+"{.printwrap .padempty{margin:2px 0 4px!important;font-size:13px}.printwrap .padempty .bigicon{display:none}}"+
"@media(max-width:600px),"+LAND+"{.printwrap .plocname{display:none}.printwrap .pname{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:4px}.printwrap .locs{display:flex!important;gap:5px!important;overflow-x:auto;margin-bottom:5px!important}.printwrap .loc{flex:0 0 auto;gap:8px;padding:4px 8px!important;font-size:12px!important}.printwrap .disp,.printwrap input.disp{min-height:0!important;font-size:28px!important;padding-top:2px!important;padding-bottom:2px!important}.printwrap .padpane:has(.pname) .stk-padbtn{display:none}.printwrap .key{height:38px!important}.printwrap #enter{padding-top:8px!important;padding-bottom:8px!important;margin-top:5px!important}}"+"@media "+LAND+"{header.top{min-height:0!important;padding-top:4px!important;padding-bottom:4px!important}"+
"nav.tabs{flex-wrap:nowrap!important;overflow-x:auto!important}nav.tabs button{padding-top:8px!important;padding-bottom:8px!important}"+
"#tabOpt{flex:0 0 auto!important;margin-left:auto!important;border-top:0!important;padding-top:8px!important;padding-bottom:8px!important}"+
"main.m-print{padding-top:6px!important;padding-bottom:6px!important}"+
".printwrap{display:grid!important;grid-template-columns:minmax(0,1fr) 300px!important;grid-template-rows:minmax(0,1fr)!important;gap:8px!important;flex:1 1 0!important;min-height:0!important;height:auto!important;overflow:hidden!important}"+
".printwrap .printleft{display:block!important;overflow-y:auto;min-height:0;-webkit-overflow-scrolling:touch}.printwrap .sheetscroll{flex:none!important}"+
".printwrap .padpane{position:static!important;max-height:none!important;height:auto!important;min-height:0;overflow:auto!important;margin-top:0!important;box-shadow:none!important;padding:6px!important}"+
".printwrap .key{height:29px!important;font-size:17px!important}.printwrap .key.fn{font-size:13px!important}.printwrap .keys{gap:4px!important;margin-top:4px!important}.printwrap #enter{padding-top:6px!important;padding-bottom:6px!important}.printwrap .pname{font-size:14px;margin-bottom:3px}.printwrap .disp{padding-top:4px!important;padding-bottom:4px!important}}";
document.head.appendChild(st);
var mL=matchMedia(LAND),mP=matchMedia("(max-width:900px)"),was=null,raf=0,lastPw=null;
function fit(){raf=0;var pw=document.querySelector(".printwrap"),ss=pw&&pw.querySelector(".sheetscroll"),pad=pw&&pw.querySelector("#pad");if(!ss)return;
var land=mL.matches,act=(typeof U!=="undefined"&&U.pid!=null),box,h;
if(land){box=pw.querySelector(".printleft");h=box.clientHeight-4}
else if(mP.matches){box=pw;h=pw.clientHeight-(pad?pad.offsetHeight:0)-10}
else{ss.style.removeProperty("height");ss.style.removeProperty("max-height");return}
h=Math.max(170,Math.round(h))+"px";if(ss.style.height!==h){ss.style.setProperty("height",h,"important");ss.style.setProperty("max-height","none","important")}
if(box&&(pw!==lastPw||(act&&was===false)))box.scrollTop=box.scrollHeight;lastPw=pw;was=act}
function go(){if(!raf)raf=requestAnimationFrame(fit)}
try{new MutationObserver(go).observe(document.getElementById("app")||document.body,{childList:true,subtree:true})}catch(e){}
addEventListener("resize",go);addEventListener("orientationchange",function(){setTimeout(go,250)});
try{mL.addEventListener("change",go);mP.addEventListener("change",go)}catch(e){}
document.addEventListener("click",function(){setTimeout(go,0)},true);go()})();
