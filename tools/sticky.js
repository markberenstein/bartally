;(function(){var tries=0;function init(){if(window.__sticky)return;if(typeof cur!=="function"||typeof renderSummary!=="function"||typeof padHTML!=="function"||typeof save!=="function"||typeof render!=="function"){if(tries++<60)setTimeout(init,250);return}window.__sticky=1;
var BT=!!window.__bt,MB="__MB__",slug=location.pathname.split("/")[1],who="";
function q(s,e){return (e||document).querySelector(s)}
function E(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function say(m){try{toast(m)}catch(e){}}
if(BT){fetch("/api/state",{credentials:"same-origin"}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&j.user&&j.user.email)who=j.user.email.split("@")[0]}).catch(function(){})}
var css=document.createElement("style");css.textContent=
".stk-board{background:#fff;border-radius:14px;padding:12px 14px;margin:0 0 14px;box-shadow:0 1px 3px rgba(0,0,0,.06)}"+
".stk-head{display:flex;align-items:center;gap:10px;margin-bottom:8px}.stk-head b{color:#1F3864;font-size:16px;flex:1}"+
".stk-add,.stk-padbtn{border:1px solid #E6C200;background:#FFF59D;color:#5A4A00;border-radius:10px;padding:9px 14px;font-weight:700;font-size:14px;cursor:pointer}"+
".stk-padbtn{display:block;width:100%;margin-top:10px;padding:11px}"+
".stk-row{display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start;padding:4px 2px 6px}"+
".stk-note{position:relative;width:220px;min-height:130px;display:flex;flex-direction:column;box-sizing:border-box;background:#FFF59D;padding:14px 12px 8px;box-shadow:0 4px 10px rgba(0,0,0,.15);font:17px/1.35 'Marker Felt','Bradley Hand','Segoe Print','Comic Sans MS',cursive;color:#2b2b2b;cursor:default}"+
".stk-note:before{content:'';position:absolute;top:-8px;left:50%;width:60px;height:16px;margin-left:-30px;background:rgba(255,255,255,.55);box-shadow:0 1px 2px rgba(0,0,0,.08)}"+
".stk-txt{white-space:pre-wrap;word-wrap:break-word;flex:1}.stk-foot{display:flex;align-items:flex-end;gap:6px;margin-top:10px}.stk-meta{flex:1;font:12px/1.3 system-ui,sans-serif;color:#7a6a20}"+
".stk-act{display:flex;gap:0;flex:none}.stk-act button{border:0;background:none;font-size:17px;color:#5A4A00;padding:4px 6px;cursor:pointer;border-radius:6px}.stk-act button:hover{background:rgba(0,0,0,.07)}"+
".stk-empty{margin:4px 0}.stk-done{margin-top:6px;font-size:14px}.stk-done summary{cursor:pointer;color:#5B6B7F}.stk-dl{padding:6px 0;border-bottom:1px solid #eef0f3;opacity:.7}"+
".stk-modal{position:fixed;inset:0;z-index:9998;background:rgba(20,28,40,.6);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:14px}"+
".stk-wrap{filter:drop-shadow(0 10px 24px rgba(0,0,0,.35));width:min(680px,100%)}"+
".stk-paper{position:relative;background:#FFF59D repeating-linear-gradient(#FFF59D 0 34px,#E9D86A 34px 35px);height:min(62vh,520px);border-radius:0 0 6px 6px}"+
".stk-paper canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}"+
".stk-paper textarea{position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;border:0;background:transparent;padding:30px 20px 12px;font:22px/35px 'Marker Felt','Bradley Hand','Segoe Print','Comic Sans MS',cursive;color:#2b2b2b;resize:none;outline:none}"+
".stk-hint{position:absolute;top:14px;left:20px;font:14px system-ui,sans-serif;color:#9a8a30;pointer-events:none}"+
".stk-bar{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:12px;width:min(680px,100%)}"+
".stk-bar button{border:0;border-radius:10px;padding:12px 16px;font-size:15px;font-weight:600;cursor:pointer;background:#fff;color:#1F3864}"+
".stk-bar .go{background:#1B7F79;color:#fff;flex:1;min-width:140px}"+
".stk-bar .lnk{background:none;color:#fff;text-decoration:underline;font-weight:400}"+
".stk-check{background:#fff;border-radius:14px;padding:16px;width:min(560px,100%);box-sizing:border-box}"+
".stk-check h3{margin:0 0 8px;color:#1F3864}.stk-check textarea{width:100%;box-sizing:border-box;min-height:110px;border:1px solid #D5DBE3;border-radius:10px;padding:10px;font:16px/1.4 system-ui,sans-serif}"+
".stk-check img{max-width:100%;max-height:140px;border:1px solid #eee;border-radius:8px;margin-top:8px;background:#fff}"+
".stk-view{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.85);display:flex;align-items:center;justify-content:center;touch-action:none}"+
".stk-view img{max-width:94vw;max-height:86vh;background:#fff;border-radius:6px;transform-origin:center center;will-change:transform}";
document.head.appendChild(css);
function notes(){var t=cur();if(!Array.isArray(t.notes))t.notes=[];return t.notes}
function prune(){var a=notes(),cut=Date.now()-30*864e5,b=a.filter(function(x){return !(x.done&&x.doneTs&&new Date(x.doneTs).getTime()<cut)});if(b.length!==a.length){cur().notes=b;save()}}
function when(iso){var d=new Date(iso);return d.toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})+", "+d.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"})}
function boardHTML(){prune();var a=notes(),open=a.filter(function(x){return !x.done}).sort(function(x,y){return x.ts<y.ts?1:-1}),dn=a.filter(function(x){return x.done});
var h='<section class="stk-board"><div class="stk-head"><b>Sticky reminders</b><button class="stk-add" type="button" data-stk-new>+ Sticky reminder</button></div><div class="stk-row">';
if(!open.length)h+='<p class="muted stk-empty">No reminders. Tap “+ Sticky reminder” to leave one for the team.</p>';
open.forEach(function(x,i){h+='<div class="stk-note" style="transform:rotate('+(((i%3)-1)*1.4)+'deg)"><div class="stk-txt">'+E(x.text||"(handwritten note)")+'</div><div class="stk-foot"><div class="stk-meta">'+E(when(x.ts))+(x.by?"<br>"+E(x.by):"")+'</div><div class="stk-act">'+(x.img?'<button type="button" title="See the handwriting" data-stk-img="'+E(x.id)+'">&#9998;</button>':'')+'<button type="button" title="Done" data-stk-done="'+E(x.id)+'">&#10003;</button><button type="button" title="Remove" data-stk-del="'+E(x.id)+'">&#10005;</button></div></div></div>'});
h+='</div>';
if(dn.length)h+='<details class="stk-done"><summary>Done ('+dn.length+')</summary>'+dn.sort(function(x,y){return (x.doneTs||"")<(y.doneTs||"")?1:-1}).map(function(x){return '<div class="stk-dl">'+E(x.text||"(handwritten note)")+' <span class="muted">'+E(when(x.ts))+'</span> <button type="button" class="link" data-stk-undo="'+E(x.id)+'">Put back</button></div>'}).join("")+'</details>';
return h+'</section>'}
var oS=renderSummary;renderSummary=function(){var r=oS.apply(this,arguments);try{var m=q("#main");if(m&&!q(".stk-board",m))m.insertAdjacentHTML("afterbegin",boardHTML())}catch(e){}return r};
var oP=padHTML;padHTML=function(){return oP.apply(this,arguments)+'<button type="button" class="stk-padbtn" data-stk-new>Sticky reminder</button>'};
function refresh(){try{render()}catch(e){}}
function find(id){return notes().filter(function(x){return x.id===id})[0]}
function add(text,img){var n={id:"n"+Date.now().toString(36)+Math.floor(Math.random()*1e4),text:String(text||"").trim().slice(0,600),ts:new Date().toISOString(),done:false};if(img)n.img=img;if(who)n.by=who;notes().push(n);save();refresh();say("Sticky reminder saved. It's on the Summary screen.")}
function transcribe(image){
if(BT)return fetch("api/pos",{method:"POST",credentials:"same-origin",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind:"note",image:image})}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||"Could not read it.");return j.text||""})});
var pass="";try{pass=localStorage.getItem("inv-pass")||""}catch(e){}
return fetch(MB+"/api/note",{method:"POST",headers:{"Content-Type":"application/json","x-passcode":pass},body:JSON.stringify({slug:slug,image:image})}).then(function(r){return r.json().then(function(j){if(!r.ok)throw new Error(j.error||"Could not read it.");return j.text||""})})}
function shrink(cv,maxW,q1){var w=Math.min(maxW,cv.width),h=Math.round(cv.height*w/cv.width),o=document.createElement("canvas");o.width=w;o.height=h;var g=o.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,w,h);g.drawImage(cv,0,0,w,h);return o.toDataURL("image/jpeg",q1)}
function trimmed(cv){var g=cv.getContext("2d"),d=g.getImageData(0,0,cv.width,cv.height).data,x0=cv.width,y0=cv.height,x1=-1,y1=-1;for(var y=0;y<cv.height;y+=2)for(var x=0;x<cv.width;x+=2){if(d[(y*cv.width+x)*4+3]>0){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}if(x1<0)return null;var p=24;x0=Math.max(0,x0-p);y0=Math.max(0,y0-p);x1=Math.min(cv.width,x1+p);y1=Math.min(cv.height,y1+p);var o=document.createElement("canvas");o.width=x1-x0;o.height=y1-y0;o.getContext("2d").drawImage(cv,x0,y0,o.width,o.height,0,0,o.width,o.height);return o}
function torn(){var pts=["0% 100%","100% 100%"],n=28;for(var i=n;i>=0;i--){pts.push((i*100/n).toFixed(2)+"% "+(i%2?(3+Math.random()*7):Math.random()*4).toFixed(1)+"px")}return "polygon("+pts.join(",")+")"}
function openWriter(){try{var mm=q("#jMenu")||q("#btMenu");mm&&mm.remove()}catch(e){}
var w=document.createElement("div");w.className="stk-modal";w.id="modal";
w.innerHTML='<div class="stk-wrap"><div class="stk-paper" style="clip-path:'+torn()+'"><span class="stk-hint">Write your reminder with your finger or pencil</span><canvas></canvas></div></div><div class="stk-bar"><button type="button" data-a="cancel">Cancel</button><button type="button" data-a="clear">Clear</button><button type="button" class="go" data-a="done">Done</button><button type="button" class="lnk" data-a="type">Type instead</button></div>';
document.body.appendChild(w);
var paper=q(".stk-paper",w),cv=q("canvas",w),g=cv.getContext("2d"),dpr=Math.max(1,window.devicePixelRatio||1),ink=false,typing=false,pts={},last=null;
function size(){var r=paper.getBoundingClientRect();cv.width=Math.round(r.width*dpr);cv.height=Math.round(r.height*dpr);g.lineCap="round";g.lineJoin="round";g.strokeStyle="#1c2733";g.lineWidth=3.2*dpr}size();
cv.addEventListener("pointerdown",function(e){e.preventDefault();cv.setPointerCapture(e.pointerId);var r=cv.getBoundingClientRect();last={x:(e.clientX-r.left)*dpr,y:(e.clientY-r.top)*dpr};g.beginPath();g.arc(last.x,last.y,g.lineWidth/2,0,7);g.fillStyle="#1c2733";g.fill();ink=true;var h=q(".stk-hint",w);h&&(h.style.display="none")});
cv.addEventListener("pointermove",function(e){if(!last||!e.buttons&&e.pointerType==="mouse")return;var r=cv.getBoundingClientRect(),p={x:(e.clientX-r.left)*dpr,y:(e.clientY-r.top)*dpr};g.beginPath();g.moveTo(last.x,last.y);g.lineTo(p.x,p.y);g.stroke();last=p});
["pointerup","pointercancel","pointerleave"].forEach(function(t){cv.addEventListener(t,function(){last=null})});
function close(){w.remove()}
function check(text,img,err){w.innerHTML='<div class="stk-check"><h3>Check your reminder</h3>'+(err?'<p class="muted" style="margin:0 0 8px">'+E(err)+'</p>':'')+'<textarea>'+E(text)+'</textarea>'+(img?'<img alt="Your handwriting" src="'+img+'">':'')+'<div class="stk-bar" style="width:100%;margin-top:12px"><button type="button" data-b="cancel" style="background:#EEF1F5">Cancel</button><button type="button" class="go" data-b="save">Save reminder</button></div></div>';
q("[data-b=cancel]",w).onclick=close;q("[data-b=save]",w).onclick=function(){var t=q("textarea",w).value;if(!t.trim()&&!img){say("Write something first.");return}close();add(t,img)};var ta=q("textarea",w);ta.focus()}
w.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-a]");if(!b)return;var a=b.getAttribute("data-a");
if(a==="cancel")return close();
if(a==="clear"){if(typing){q("textarea",w).value=""}else{g.clearRect(0,0,cv.width,cv.height);ink=false}return}
if(a==="type"){typing=true;cv.remove();var h=q(".stk-hint",w);h&&h.remove();paper.insertAdjacentHTML("beforeend",'<textarea placeholder="Type your reminder"></textarea>');b.remove();q("textarea",w).focus();return}
if(a==="done"){if(typing){var t=q("textarea",w).value;if(!t.trim()){say("Type something first.");return}close();add(t,null);return}
if(!ink){say("Write something first, or tap Type instead.");return}
var tc=trimmed(cv)||cv,full=shrink(tc,1000,.85),thumb=shrink(tc,420,.6);b.disabled=true;b.textContent="Reading your note...";
transcribe(full).then(function(t){check(t,thumb,"")}).catch(function(err){check("",thumb,(err&&err.message?err.message+" ":"")+"You can type the words here, or save the handwriting as it is.")})}});
addEventListener("resize",function(){if(!typing&&!ink&&document.body.contains(cv))size()},{once:true})}
function viewImg(src){var v=document.createElement("div");v.className="stk-view";v.innerHTML='<img alt="Handwritten reminder" src="'+src+'">';document.body.appendChild(v);var im=q("img",v),P={},d0=0,s=1,c0=null,moved=false;
function dist(){var k=Object.keys(P);if(k.length<2)return 0;var a=P[k[0]],b=P[k[1]];return Math.hypot(a.x-b.x,a.y-b.y)}
function mid(){var k=Object.keys(P),a=P[k[0]],b=P[k[1]];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2}}
v.addEventListener("pointerdown",function(e){P[e.pointerId]={x:e.clientX,y:e.clientY};if(Object.keys(P).length===2){d0=dist();c0=mid();im.style.transition="none"}});
v.addEventListener("pointermove",function(e){if(!P[e.pointerId])return;P[e.pointerId]={x:e.clientX,y:e.clientY};if(Object.keys(P).length>=2&&d0){moved=true;s=Math.max(1,Math.min(5,dist()/d0));var m=mid();im.style.transform="translate("+(m.x-c0.x)+"px,"+(m.y-c0.y)+"px) scale("+s+")"}});
function up(e){delete P[e.pointerId];if(Object.keys(P).length<2&&d0){d0=0;im.style.transition="transform .25s ease";im.style.transform="none";s=1}}
v.addEventListener("pointerup",function(e){var was=Object.keys(P).length;up(e);if(was===1&&!moved)v.remove();if(!Object.keys(P).length)moved=false});v.addEventListener("pointercancel",up)}
document.addEventListener("click",function(e){var t=e.target;if(!t.closest)return;
if(t.closest("[data-stk-new]")){e.preventDefault();e.stopPropagation();openWriter();return}
var b=t.closest("[data-stk-done]");if(b){var n=find(b.getAttribute("data-stk-done"));if(n){n.done=true;n.doneTs=new Date().toISOString();save();refresh()}return}
b=t.closest("[data-stk-undo]");if(b){var n2=find(b.getAttribute("data-stk-undo"));if(n2){n2.done=false;delete n2.doneTs;save();refresh()}return}
b=t.closest("[data-stk-del]");if(b){var id=b.getAttribute("data-stk-del");cur().notes=notes().filter(function(x){return x.id!==id});save();refresh();say("Reminder removed. Undo brings it back.");return}
b=t.closest("[data-stk-img]");if(b){var n3=find(b.getAttribute("data-stk-img"));if(n3&&n3.img)viewImg(n3.img);return}},true);
try{if(typeof U!=="undefined"&&(U.tab==="summary"||U.tab==="sum"))refresh()}catch(e){}}init()})();
