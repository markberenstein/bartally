;(function(){var slug="bar",MB="";if(window.__sh)return;window.__sh=1;
var ver=0,base=null,busy=false,lastKey=0,inited=false;
function st(x){if(x===undefined)return"u";if(x===null||typeof x!=="object")return JSON.stringify(x);if(Array.isArray(x))return"["+x.map(st).join(",")+"]";return"{"+Object.keys(x).sort().map(function(k){return JSON.stringify(k)+":"+st(x[k])}).join(",")+"}"}
function ob(x){return x&&typeof x==="object"&&!Array.isArray(x)}
function kf(e){return ob(e)?(e.id!==undefined?"i"+e.id:e.code!==undefined?"c"+e.code:e.name!==undefined?"n"+e.name:null):null}
function keyed(a){return Array.isArray(a)&&a.length>0&&a.every(function(e){return kf(e)!==null})}
function merge(b,l,r,k){
if(st(l)===st(b))return r;if(st(r)===st(b))return l;if(st(l)===st(r))return l;
if(k==="nextId"&&typeof l==="number"&&typeof r==="number")return Math.max(l,r);
if(ob(l)&&ob(r)){var b0=ob(b)?b:{},o={},ks={};Object.keys(b0).concat(Object.keys(l),Object.keys(r)).forEach(function(x){ks[x]=1});Object.keys(ks).forEach(function(x){var v=merge(b0[x],l[x],r[x],x);if(v!==undefined)o[x]=v});return o}
if(Array.isArray(l)&&Array.isArray(r)){var ba=Array.isArray(b)?b:[];
if((keyed(l)||!l.length)&&(keyed(r)||!r.length)&&(keyed(ba)||!ba.length)&&(l.length||r.length)){var M=function(a){var m={};a.forEach(function(e){m[kf(e)]=e});return m},bm=M(ba),lm=M(l),rm=M(r),seen={},out=[];
r.concat(l).forEach(function(e){var key=kf(e);if(seen[key])return;seen[key]=1;var bv=bm[key],lv=lm[key],rv=rm[key];
if(lv===undefined){if(bv!==undefined)return;out.push(rv);return}
if(rv===undefined){if(bv!==undefined)return;out.push(lv);return}
if(bv===undefined&&st(lv)!==st(rv)){out.push(rv);var c=JSON.parse(JSON.stringify(lv));if(c.id!==undefined)c.id="x"+Date.now().toString(36)+Math.floor(Math.random()*1e4);out.push(c);return}
out.push(merge(bv,lv,rv))});return out}
return l}
return l}
function fix(d){try{var m=0;(d.products||[]).forEach(function(p){var x=/^p(\d+)$/.exec(p.id);if(x)m=Math.max(m,+x[1])});if(typeof d.nextId==="number"&&d.nextId<=m)d.nextId=m+1}catch(e){}return d}
window.__shMerge=function(b,l,r){return fix(merge(b,l,r))};
function pass(){try{return localStorage.getItem("inv-pass")||""}catch(e){return""}}
function api(path,opt){opt=opt||{};opt.headers=Object.assign({"Content-Type":"application/json","x-passcode":pass()},opt.headers||{});return fetch(MB+path,opt).then(function(r){return r.json().then(function(j){return{s:r.status,j:j}})})}
document.addEventListener("keydown",function(){lastKey=Date.now()},true);document.addEventListener("pointerdown",function(){lastKey=Date.now()},true);
function quiet(){var a=document.activeElement,t=a&&a.tagName;return !(document.getElementById("modal"))&&!(t==="INPUT"||t==="TEXTAREA"||t==="SELECT")&&Date.now()-lastKey>2500&&(typeof U==="undefined"||U.buf==null)}
function tick(){var A=window.InventoryApp;if(busy||!A||!A.S||!A.S.data||!A.S.data[slug]||!navigator.onLine)return;busy=true;
var loc=st(A.S.data[slug]);
api("/app/api/shared/"+slug+"?v="+ver).then(function(g){
if(g.s!==200)throw 0;
var remote=g.j;
if(!inited){inited=true;if(remote.ver===0){return api("/app/api/shared/"+slug,{method:"POST",body:JSON.stringify({ver:0,data:A.S.data[slug]})}).then(function(p){if(p.s===200){ver=p.j.ver;base=JSON.stringify(A.S.data[slug])}})}
try{localStorage.setItem("inv-pre-"+slug,JSON.stringify(A.S.data[slug]))}catch(e){}
if(quiet()){apply(A,remote.data);ver=remote.ver;base=JSON.stringify(remote.data)}else inited=false;return}
if(base===null)return;
var dirty=loc!==st(JSON.parse(base)),newer=remote.ver!==ver;
if(!dirty&&!newer)return;
var remData=newer?remote.data:JSON.parse(base),merged=newer?window.__shMerge(JSON.parse(base),A.S.data[slug],remData):A.S.data[slug];
var changedLocal=st(merged)!==loc;
if(changedLocal&&!quiet())return;
var rv=newer?remote.ver:ver;
return api("/app/api/shared/"+slug,{method:"POST",body:JSON.stringify({ver:rv,data:merged})}).then(function(p){
if(p.s===200){ver=p.j.ver;base=JSON.stringify(merged);if(changedLocal&&st(A.S.data[slug])===loc)apply(A,merged)}
})
}).catch(function(){}).then(function(){busy=false})}
function apply(A,d){window.__sa=1;try{A.S.data[slug]=d;if(typeof save==="function")save();if(typeof render==="function")render()}catch(e){}window.__sa=0}
setInterval(tick,5000);setTimeout(tick,300)})();

;(function(){if(window.RPT)return;
var esc=function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})},
fmt=function(x){return x==null||x===""?"":String(Math.round(x*100)/100)},
money=function(x){return"$"+(Number(x)||0).toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})},
df=function(i){if(!i)return"-";var d=new Date(i);return isNaN(d)?String(i):d.toLocaleDateString("en-US")},
cad=function(t){return Math.min(4,Math.max(1,Number(t.cadence)||4))},
cname=function(n){return n===1?"Weekly (1 week)":n===4?"Every 4 weeks (monthly)":"Every "+n+" weeks"};
function sumC(s){if(!s)return null;var a=Object.keys(s).map(function(k){return s[k]}).filter(function(o){return typeof o==="number"});return a.length?a.reduce(function(x,y){return x+y},0):null}
function endC(t){var p=t.period||"end";return p==="end"?(t.counts||{}):((t.periods&&t.periods.end&&t.periods.end.counts)||{})}
function ordered(t){var ty={};(t.types||[]).forEach(function(s,i){ty[s.name]=i});var d=(t.products||[]).slice().sort(function(a,b){return((ty[a.type]==null?99:ty[a.type])-(ty[b.type]==null?99:ty[b.type]))||String(a.name).localeCompare(String(b.name))});
if(!t.order||!t.order.length)return d;var m={};t.order.forEach(function(x,i){m[x]=i});return d.filter(function(x){return m[x.id]!=null}).sort(function(x,y){return m[x.id]-m[y.id]}).concat(d.filter(function(x){return m[x.id]==null}))}
function model(list){var mx=1;list.forEach(function(b){mx=Math.max(mx,cad(b.t))});var W=[];for(var k=1;k<=mx;k++)W.push("Added Wk "+k);
var head=["Property","Inventory start","Inventory end","Type","Product","Vendor","Bottle cost","Starting"].concat(W,["Total available","End count","Used (bottles)","Used at cost"]),fm=["s","s","s","s","s","s","m","n"].concat(W.map(function(){return"n"}),["n","n","n","m"]),rows=[];
list.forEach(function(b){var t=b.t,E=endC(t),hh=t.history||[],ds=hh.length?df(hh[hh.length-1].date):"first period",de=df(((t.dates||{}).end||{}).c);ordered(t).forEach(function(p){var w=[p.w1,p.w2,p.w3,p.w4],add=0;w.forEach(function(x){add+=Number(x)||0});var tot=(Number(p.start)||0)+add,e=sumC(E[p.id]),used=e==null?null:tot-e;
if(p.start==null&&!add&&e==null)return;
var r=[b.name,ds,de,p.type,p.name,p.vendor||"",Number(p.cost)||0,p.start==null?"":p.start];for(var k=0;k<mx;k++)r.push(w[k]==null?"":w[k]);r.push(tot,e==null?"":e,used==null?"":used,used==null?"":Math.round(used*(Number(p.cost)||0)*100)/100);rows.push(r)})});
return{head:head,fm:fm,nl:6,rows:rows}}
function meta(list){return list.map(function(b){var t=b.t,n=cad(t),h=(t.history||[]),st=h.length?h[h.length-1].date:null,d=(t.dates||{}).end||{},inv=(t.invoices||[]).slice().sort(function(a,c){return String(a.date)<String(c.date)?-1:1});
var s='<div class="rmeta"><h3>'+esc(b.name)+'</h3><p>Cadence: <b>'+cname(n)+'</b>. Inventory start date: <b>'+(st?df(st):"first period (no earlier close)")+'</b>. Inventory end count date: <b>'+df(d.c)+'</b>. Scan date: <b>'+df(d.s)+'</b>.</p>';
s+='<p><b>Order additions this period</b> ('+inv.length+' invoice'+(inv.length===1?"":"s")+'):</p>'+(inv.length?'<table class="sheet"><thead><tr><th class="h-set">Date</th><th class="h-set">Vendor</th><th class="h-set">Invoice #</th><th class="h-set">Week</th></tr></thead><tbody>'+inv.map(function(i){return"<tr><td>"+df(i.date)+"</td><td>"+esc(i.vendor)+"</td><td>"+esc(i.no)+"</td><td>"+(i.wk?"Week "+i.wk:"")+"</td></tr>"}).join("")+"</tbody></table>":'<p class="muted">None entered.</p>');
RPT.reg=RPT.reg||{};RPT.reg[b.name]=t;
if(h.length)s+='<p><b>Closed periods</b></p><table class="sheet"><thead><tr><th class="h-set">Closed</th><th class="h-set">Inventory at cost</th><th class="h-set">Loss at cost</th><th class="h-set">Full counts</th></tr></thead><tbody>'+h.map(function(x,i){return[x,i]}).slice(-12).map(function(z){var x=z[0],i=z[1];return"<tr><td>"+df(x.date)+"</td><td>"+money(x.cost)+"</td><td>"+money(x.lossCost)+"</td><td>"+(x.snap?'<button class="btn" data-hn="'+esc(b.name)+'" data-hi="'+i+'" onclick="RPT.hs(this)">Download CSV</button>':'<span class="muted">not saved</span>')+"</td></tr>"}).join("")+"</tbody></table>";
return s+"</div>"}).join("")}
function table(m){var h='<div class="sheetscroll tall"><table class="sheet"><thead><tr>'+m.head.map(function(x,i){return'<th class="h-set"'+(i>=m.nl?' style="text-align:right"':"")+">"+esc(x)+"</th>"}).join("")+"</tr></thead><tbody>";
m.rows.forEach(function(r){h+="<tr>"+r.map(function(c,i){var f=m.fm[i],v=c===""||c==null?"":f==="m"?money(c):f==="n"?fmt(c):esc(c);return"<td"+(i>=m.nl?' style="text-align:right"':"")+">"+v+"</td>"}).join("")+"</tr>"});
return h+"</tbody></table>"+(m.rows.length?"":'<p class="muted">No inventory numbers entered yet.</p>')+"</div>"}
function csv(m){var q=function(v){v=String(v==null?"":v);return/[",\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};return(m.pre||[]).map(function(r){return r.map(q).join(",")}).concat(m.pre?[""]:[],[m.head.map(q).join(",")],m.rows.map(function(r){return r.map(q).join(",")})).join("\n")}
function dl(m,name){var b=new Blob([csv(m)],{type:"text/csv"}),a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove()}
function hs(btn){var t=RPT.reg[btn.getAttribute("data-hn")],x=t&&t.history[+btn.getAttribute("data-hi")],sn=x&&x.snap;if(!sn)return;var L=sn.locations||[],H=["Type","Product","Vendor","Bottle cost","Starting"].concat(["Added Wk 1","Added Wk 2","Added Wk 3","Added Wk 4"],L.map(function(n){return n+" count"}),["End count total","POS sold"]),R=(sn.products||[]).map(function(p){var c=(sn.counts||{})[p.id]||{},tot=null;L.forEach(function(n,k){if(typeof c[k]==="number")tot=(tot||0)+c[k]});return[p.type,p.name,p.vendor||"",p.cost==null?"":p.cost,p.start==null?"":p.start,p.w1==null?"":p.w1,p.w2==null?"":p.w2,p.w3==null?"":p.w3,p.w4==null?"":p.w4].concat(L.map(function(n,k){return typeof c[k]==="number"?c[k]:""}),[tot==null?"":tot,p.pos==null?"":p.pos])});var sd=sn.dates&&sn.dates.end||{},pi=t.history[+btn.getAttribute("data-hi")-1],pre=[["Property",btn.getAttribute("data-hn")],["Inventory start date",pi?df(pi.date):"first period"],["Inventory closed date",df(x.date)],["End count date",df(sd.c)],["Scan date",df(sd.s)],["Order additions (invoices)"]];(sn.invoices||[]).forEach(function(i){pre.push(["Invoice",df(i.date),i.vendor,i.no,i.wk?"Week "+i.wk:""])});if(!(sn.invoices||[]).length)pre.push(["None entered"]);dl({pre:pre,head:H,rows:R},btn.getAttribute("data-hn")+" Inventory Closed "+String(x.date).slice(0,10)+".csv")}
window.RPT={hs:hs,model:model,meta:meta,table:table,csv:csv,dl:dl,cad:cad,cname:cname}})();

/*mtitle*/
;(function(){if(location.pathname!=="/")return;function ttl(){try{var on=SL.filter(function(s){var d=window.D&&D[s]&&D[s].data;if(!d)return false;if(s!=="slice")return true;return (d.history||[]).length>0||Object.keys(d.counts||{}).length>0});var n=on.map(function(s){return NAMES[s]}),t=n.length<2?"Master Inventory"+(n.length?" for "+n[0]:""):n.length===2?"Master Inventory for "+n[0]+" and "+n[1]:"Master Inventory, "+n.slice(0,-1).join(", ")+", and "+n[n.length-1];if(document.title!==t)document.title=t;var h=document.querySelector("#app h1");if(h&&h.textContent!==t)h.textContent=t}catch(e){}}function tb(){try{var b=document.getElementById("tabo");if(b){var n=TABS.filter(function(t){return !HID[t[0]]}).length+"/"+TABS.length+" Available Tabs \u2699";if(b.textContent!==n)b.textContent=n}var o=document.getElementById("tabcnt");if(o)o.remove();Array.prototype.forEach.call(document.querySelectorAll("#app .bar b"),function(x){if(x.textContent==="Show tabs:")x.textContent="Available Tabs (checked = available):"})}catch(e){}}function ICN(){try{var N=192,c=document.createElement("canvas");c.width=c.height=N;var g=c.getContext("2d");g.fillStyle="#1F3864";g.fillRect(0,0,N,N);g.fillStyle="#fff";g.font="bold 71px Arial,Helvetica,sans-serif";g.textAlign="center";g.fillText("INV",N/2,120);g.fillStyle="#1B7F79";g.fillRect(36,135,120,9);var d=c.toDataURL("image/png");Array.prototype.forEach.call(document.querySelectorAll('link[rel="icon"],link[rel="apple-touch-icon"]'),function(x){x.remove()});["icon","apple-touch-icon"].forEach(function(r){var l=document.createElement("link");l.rel=r;l.href=d;if(r!=="icon")l.setAttribute("sizes","192x192");document.head.appendChild(l)});var m=document.querySelector('meta[name="apple-mobile-web-app-title"]');if(!m){m=document.createElement("meta");m.name="apple-mobile-web-app-title";document.head.appendChild(m)}m.content="Master Inventory"}catch(e){}}ICN();setInterval(tb,400);setInterval(ttl,500)})();

/*histview*/
;(function(){if(typeof cur!=="function"||typeof renderHistory!=="function"||typeof U==="undefined")return;
const Q=s=>document.querySelector(s),E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])),F=n=>String(Math.round(n*100)/100);
const css=document.createElement("style");css.textContent="#hv table{border-collapse:collapse;width:100%;font-size:14px;background:#fff}#hv th,#hv td{border:1px solid #9aa5b1;padding:4px 8px}#hv th{background:#1F3864;color:#fff;text-align:left}#hv td.r,#hv th.r{text-align:right}#hv tr.ng td{border-top:3px solid #1F3864}#hv .row{margin:8px 0}@media print{body.hvp *{visibility:hidden}body.hvp #hv,body.hvp #hv *{visibility:visible}body.hvp #hv{position:absolute;left:0;top:0;width:100%}body.hvp .hvbar{display:none!important}#hv th{background:#ddd!important;color:#000!important}}";document.head.appendChild(css);
window.addEventListener("beforeprint",()=>{if(Q("#hv"))document.body.classList.add("hvp")});window.addEventListener("afterprint",()=>document.body.classList.remove("hvp"));
function view(i){const t=cur(),h=t.history[i],sn=h.snap;U.histView=i;const ord=(typeof sortedProducts==="function"?sortedProducts(t):[]).map(p=>p.id),by={};sn.products.forEach(p=>by[p.id]=p);
const L=ord.filter(id=>by[id]).map(id=>by[id]).concat(sn.products.filter(p=>ord.indexOf(p.id)<0)),loc=sn.locations||[],C=sn.counts||{};let g=null,rows="";
L.forEach(p=>{const c=C[p.id]||{},v=Object.keys(c).map(k=>c[k]).filter(x=>typeof x==="number");rows+='<tr class="'+(p.type!==g?"ng":"")+'"><td>'+(p.type!==g?E(p.type):"")+"</td><td>"+E(p.name)+"</td>"+loc.map((n,k)=>'<td class="r">'+(typeof c[k]==="number"?F(c[k]):"")+"</td>").join("")+'<td class="r"><b>'+(v.length?F(v.reduce((a,x)=>a+x,0)):"")+"</b></td></tr>";g=p.type});
const d=new Date(h.date).toLocaleDateString("en-US",{month:"numeric",day:"numeric",year:"numeric"}),nm=(typeof bizOf==="function"?bizOf(t.id).name:"");
Q("#main").innerHTML='<div id="hv"><div class="hvbar row"><button class="btn" id="hvBack">Back to History</button><button class="btn primary" id="hvPrint">Print</button></div><h1 style="margin:4px 0">Print Sheet - '+E(nm)+'</h1><p style="margin:0 0 8px">Inventory closed '+d+". Read-only copy of the counts saved when the period was closed.</p><table><thead><tr><th>Type</th><th>Liquor</th>"+loc.map(n=>'<th class="r">'+E(n)+" Count</th>").join("")+'<th class="r">Total Count</th></tr></thead><tbody>'+rows+"</tbody></table></div>";
Q("#hvBack").onclick=()=>{U.histView=null;renderHistory()};Q("#hvPrint").onclick=()=>window.print()}
const o=renderHistory;renderHistory=function(){const t=cur(),i=U.histView;if(i!=null&&t.history[i]&&t.history[i].snap){view(i);return}U.histView=null;const r=o.apply(this,arguments);
try{const tb=Q("#main table.mini");if(tb){const rs=Array.from(tb.querySelectorAll("tr")),n=t.history.length;rs.forEach((tr,k)=>{if(!k){const th=document.createElement("th");th.className="r";th.textContent="Print sheet";tr.appendChild(th);return}const idx=n-k,td=document.createElement("td");td.className="r";const s=t.history[idx]&&t.history[idx].snap;if(s){const b=document.createElement("button");b.className="btn";b.textContent="View / print";b.onclick=()=>view(idx);td.appendChild(b)}else{td.className="r muted";td.textContent="Not saved"}tr.appendChild(td)})}}catch(e){}return r};
const r0=render;render=function(){if(U.tab!=="history")U.histView=null;return r0.apply(this,arguments)}})();

/*secdrag*/
;(function(){if(typeof cur!=="function"||typeof renderPrint!=="function"||typeof U==="undefined"||typeof save!=="function")return;
const Q=(s,e)=>(e||document).querySelector(s),QA=(s,e)=>Array.from((e||document).querySelectorAll(s));
const css=document.createElement("style");css.textContent=".sh{display:inline-block;cursor:grab;touch-action:none;-webkit-user-select:none;user-select:none;font-size:22px;line-height:40px;min-width:44px;min-height:40px;text-align:center;margin-right:6px;background:#FFF1D6;border:1px solid #C58A00;border-radius:10px;vertical-align:middle;color:#7a5200}tr.secdrag td{background:#ffe3a3!important}";document.head.appendChild(css);
const tyOf=()=>{const m={};cur().products.forEach(p=>m[p.id]=p.type);return m};
const run=(tb,tr,m)=>{const r=QA("tr[data-id]",tb),i=r.indexOf(tr),ty=m[tr.dataset.id];let a=i,b=i;while(a>0&&m[r[a-1].dataset.id]===ty)a--;while(b<r.length-1&&m[r[b+1].dataset.id]===ty)b++;return r.slice(a,b+1)};
function addH(){try{if(U.tab!=="print")return;const tb=Q("table.print tbody");if(!tb)return;const m=tyOf(),rows=QA("tr[data-id]",tb);let prev=null,sig="";rows.forEach(r=>{const t=m[r.dataset.id];if(t!==prev)sig+=r.dataset.id+",";prev=t});if(tb.dataset.sig===sig&&Q(".sh",tb))return;tb.dataset.sig=sig;QA(".sh",tb).forEach(x=>x.remove());prev=null;
rows.forEach(tr=>{const t=m[tr.dataset.id];if(t!==prev){const c=tr.firstElementChild;if(c){const h=document.createElement("span");h.className="sh";h.textContent="⇅";h.title="Hold and drag to move this whole section ("+t+")";c.insertBefore(h,c.firstChild);h.addEventListener("pointerdown",e=>start(e,tr,tb))}}prev=t})}catch(e){}}
function start(e,tr,tb){e.preventDefault();e.stopPropagation();const m=tyOf();let grp=run(tb,tr,m);grp.forEach(r=>r.classList.add("secdrag"));let moved=0;
const mv=ev=>{const el=document.elementFromPoint(ev.clientX,ev.clientY),o=el&&el.closest&&el.closest("tr[data-id]");const sc=Q(".sheetscroll"),sr=sc&&sc.getBoundingClientRect();if(sr){if(ev.clientY<sr.top+50)sc.scrollTop-=14;else if(ev.clientY>sr.bottom-50)sc.scrollTop+=14}
if(!o||o.parentNode!==tb||grp.indexOf(o)>=0)return;const tg=run(tb,o,m),f=tg[0].getBoundingClientRect(),l=tg[tg.length-1].getBoundingClientRect(),mid=(f.top+l.bottom)/2;
if(ev.clientY<mid){grp.forEach(r=>tb.insertBefore(r,tg[0]))}else{const ref=tg[tg.length-1].nextSibling;grp.forEach(r=>tb.insertBefore(r,ref))}moved=1};
const up=()=>{document.removeEventListener("pointermove",mv);document.removeEventListener("pointerup",up);document.removeEventListener("pointercancel",up);grp.forEach(r=>r.classList.remove("secdrag"));
if(moved){const t=cur(),ids=QA("tr[data-id]",tb).map(r=>r.dataset.id);if(U.ordLoc==null||U.ordLoc<0)t.order=ids;else{t.locOrder=t.locOrder||{};t.locOrder[t.locations[U.ordLoc]]=ids}t.sortv=2;save();if(typeof toast==="function")toast("Section moved.");renderPrint()}};
document.addEventListener("pointermove",mv);document.addEventListener("pointerup",up);document.addEventListener("pointercancel",up)}
const o=renderPrint;renderPrint=function(){const r=o.apply(this,arguments);setTimeout(addH,0);return r};setInterval(addH,1000)})();

/*undoback*/
;(function(){if(typeof cur!=="function"||typeof U==="undefined")return;
const c=document.createElement("style");c.textContent=".undobar{display:flex!important;gap:4px;margin-left:8px;align-items:center}.undobar #hUndo,.undobar #hRedo{display:inline-flex!important;align-items:center;justify-content:center;min-width:38px;min-height:36px;padding:0 8px!important;font-size:0!important}.undobar #hUndo:before{content:\"\\21B6\";font-size:22px;line-height:1}.undobar #hRedo:before{content:\"\\21B7\";font-size:22px;line-height:1}.undobar button:disabled{opacity:.35}@media(max-width:700px){.undobar{display:none!important}}";document.head.appendChild(c);
window.addEventListener("keydown",e=>{try{const k=(e.key||"").toLowerCase();if(!(e.ctrlKey||e.metaKey))return;if(e.target&&e.target.tagName==="TEXTAREA")return;let id=null;if(k==="z")id=e.shiftKey?"hRedo":"hUndo";else if(k==="y")id="hRedo";if(!id)return;e.preventDefault();const b=document.getElementById(id);if(b&&!b.disabled)b.click();else if(typeof toast==="function")toast(id==="hUndo"?"Nothing to undo":"Nothing to redo")}catch(x){}},true)})();

;(function(){if(window.__m3||typeof cur!=="function"||typeof render!=="function"||typeof PERIODS==="undefined"||!window.RPT)return;window.__m3=1;
const q=(s,e)=>(e||document).querySelector(s),qa=(s,e)=>Array.from((e||document).querySelectorAll(s));
const ORIG=PERIODS.slice();let SQ="";
const st=document.createElement("style");st.id="m3css";st.textContent=".sq{display:flex;gap:8px;align-items:center;margin:6px 0}.sq .search{flex:1;max-width:420px}.rmeta{background:#fff;border-radius:12px;padding:12px 16px;margin-bottom:12px}.rmeta h3{margin:0 0 6px;color:#1F3864}.rmeta table{margin:6px 0 10px}.m-report{padding:12px;overflow:auto}";document.head.appendChild(st);
const cs=document.createElement("style");cs.id="cadcss";document.head.appendChild(cs);
function cadN(t){return window.RPT.cad(t)}
function applyCad(){const t=cur(),n=cadN(t),L=n>=4?ORIG:n===1?[ORIG[4]]:ORIG.slice(0,n-1).concat([ORIG[4]]);PERIODS.splice(0,PERIODS.length,...L);
let c="";for(let k=n;k<4;k++)c+=".sheet.master th:nth-child("+(5+k)+"),.sheet.master td:nth-child("+(5+k)+"){display:none}";cs.textContent=c;
if(!L.some(x=>x[0]===perOf(t)))setPeriod(t,"end")}
if(typeof dateStrip==="function"){const o=dateStrip;dateStrip=function(t){const h=o(t),a=t.history||[],d=a.length?a[a.length-1].date:null;return h.replace(/<span>Scan -<\/span>/g,"<span>No scan</span>").replace('<div class="datestrip">','<div class="datestrip"><div class="dchip"><b>Period start</b><span>'+(d?new Date(d).toLocaleDateString("en-US",{month:"numeric",day:"numeric"}):"-")+"</span></div>")}}
function filt(){const w=SQ.toLowerCase().split(/\s+/).filter(Boolean),t=cur();qa("tr[data-id]").forEach(tr=>{const p=t.products.find(x=>x.id===tr.dataset.id)||{};const x=((p.type||"")+" "+(p.name||"")+" "+(p.vendor||"")).toLowerCase();tr.style.display=w.every(y=>x.includes(y))?"":"none"})}
function bar(){if(U.tab!=="print"&&U.tab!=="master")return;const h=q(".sheethead");if(!h||q("#sq"))return;const d=document.createElement("div");d.className="sq";d.innerHTML='<input id="sq" class="search" placeholder="Search type, liquor or vendor" value="'+SQ.replace(/"/g,"&quot;")+'" autocomplete="off"><button class="btn" id="sqx">Clear</button>';h.after(d);q("#sq").oninput=e=>{SQ=e.target.value;filt()};q("#sqx").onclick=()=>{SQ="";q("#sq").value="";filt()};filt()}
["renderPrint","renderMaster"].forEach(n=>{if(typeof window[n]!=="function")return;const o=window[n];window[n]=function(){const r=o.apply(this,arguments);try{bar()}catch(e){}return r}});
{const i=TABS.findIndex(x=>x[0]==="history");TABS.splice(i<0?TABS.length:i+1,0,["report","Report"])}
function reportView(){const m=q("#main"),t=cur(),L=[{name:bizOf(t.id).name,t}],M=RPT.model(L);m.className="m-report";m.innerHTML='<div class="row"><h1 style="margin:0">Report</h1><button class="btn primary" id="rpCsv">Export to Excel (CSV)</button></div><p class="muted">Inventory start and end dates, order additions and counts for this period. Cadence is set in Setup.</p>'+RPT.meta(L)+RPT.table(M);q("#rpCsv").onclick=()=>RPT.dl(M,bizOf(t.id).name+" Inventory Report "+new Date().toISOString().slice(0,10)+".csv")}
const oR=render;render=function(){try{applyCad()}catch(e){}if(U.tab!=="report")return oR.apply(this,arguments);U.tab="legend";oR.apply(this,arguments);U.tab="report";qa("[data-tab]").forEach(b=>b.classList.toggle("on",b.dataset.tab==="report"));reportView()};
if(typeof renderSetup==="function"){const o=renderSetup;renderSetup=function(){const r=o.apply(this,arguments);try{const n=q("#main");if(n&&!q("#cadBar")){const t=cur(),c=cadN(t),d=document.createElement("div");d.className="row";d.id="cadBar";d.innerHTML='<label class="perbox">Inventory cadence <select id="cadSel" class="cellsel">'+[1,2,3,4].map(k=>'<option value="'+k+'"'+(k===c?" selected":"")+">"+RPT.cname(k)+"</option>").join("")+'</select></label><span class="muted">Weekly shows only Start and End. Up to 4 weeks.</span>';n.insertBefore(d,n.firstChild);q("#cadSel").onchange=e=>{const k=Number(e.target.value),hid=t.products.some(p=>[p.w1,p.w2,p.w3,p.w4].some((x,i)=>i>=k&&x!=null));if(hid&&!ask("WARNING - some numbers will be hidden","Do you want to change the cadence to "+RPT.cname(k)+"?","Added Inventory numbers in later weeks stay saved and still count in the totals, but their columns are hidden.","Change cadence")){e.target.value=c;return}t.cadence=k;save();render();toast("Cadence set: "+RPT.cname(k))}}}catch(e){}return r}}
const ev=b=>{if(b==null)return null;const p=String(b).split("+").filter(x=>x!==""&&x!==".");return p.length?Math.round(p.reduce((a,x)=>a+(parseFloat(x)||0),0)*100)/100:null};
function gF(p,l){const t=cur(),c=getCount(p,l);if(c==null)return"";const f=t.forms&&t.forms[p]&&t.forms[p][l];return f&&ev(f)===c?f:fmt(c)}
function sF(p,l,v){const t=cur();if(v==null||v===""){if(t.forms&&t.forms[p]){delete t.forms[p][l];if(!Object.keys(t.forms[p]).length)delete t.forms[p]}}else{t.forms=t.forms||{};(t.forms[p]=t.forms[p]||{})[l]=v}}
function put(b){const x=ev(b);U.buf=b;if(b===""||x==null){sF(U.pid,U.loc,null);setCount(U.pid,U.loc,null)}else{sF(U.pid,U.loc,b);setCount(U.pid,U.loc,x)}refreshPrint()}
keyPress=function(k){if(!U.pid)return;const e=getCount(U.pid,U.loc);let b=U.buf;
if(/^\d$/.test(k)||k==="."){if(b==null)b=e==null?"":gF(U.pid,U.loc)+"+";if(k==="."){const s=b.split("+").pop();if(s.includes("."))return;b+=s===""?"0.":"."}else b+=k}
else if(k==="plus"){if(b==null||b===""){if(e==null)return;b=gF(U.pid,U.loc)+"+"}else if(b.endsWith("+"))return;else b+="+"}
else if(k==="bk"){b=(b!=null?b:e==null?"":gF(U.pid,U.loc)).slice(0,-1)}
else if(k==="clr"){U.buf=null;sF(U.pid,U.loc,null);setCount(U.pid,U.loc,null);refreshPrint();return}
else{const s={p1:1,ph:.5,m1:-1}[k];U.buf=null;const v=Math.max(0,(e||0)+s);sF(U.pid,U.loc,fmt(v));setCount(U.pid,U.loc,v);refreshPrint();return}
if(b.length>40)return;put(b)};
if(typeof padHTML==="function"){const o=padHTML;padHTML=function(){const h=o.apply(this,arguments);if(U.buf!=null||!U.pid)return h;const f=gF(U.pid,U.loc);return f?h.replace(/(<input id="dispIn"[^>]*value=")[^"]*(")/,"$1"+f+"$2"):h}}
if(typeof bindPad==="function"){const o=bindPad;bindPad=function(){const r=o.apply(this,arguments),di=q("#dispIn");if(di){di.oninput=()=>{if(!U.pid)return;const v=di.value.replace(/[^0-9.+]/g,"");di.value=v;put(v)};di.onfocus=()=>{if(U.buf==null&&U.pid&&getCount(U.pid,U.loc)!=null){const f=gF(U.pid,U.loc)+"+";di.value=f;U.buf=f;try{di.setSelectionRange(f.length,f.length)}catch(e){}}}}return r}}
if(typeof refreshPrint==="function"){const o=refreshPrint;refreshPrint=function(){const r=o.apply(this,arguments);try{const t=cur();qa("tr[data-id]").forEach(tr=>qa("td.cnt",tr).forEach(td=>{const f=gF(tr.dataset.id,Number(td.dataset.loc));td.title=f&&f.includes("+")?"="+f:""}))}catch(e){}return r}}

const ALLT=TABS.slice(),TK="inv-tabs-hidden";let HID={};try{HID=JSON.parse(localStorage.getItem(TK)||"{}")}catch(e){}
function applyTabs(){const v=ALLT.filter(x=>x[0]==="setup"||!HID[x[0]]);TABS.splice(0,TABS.length,...v);if(!v.some(x=>x[0]===U.tab))U.tab=v[0][0]}
function tabBox(){const m=modal('<h2>Available tabs</h2><p class="muted">Checked tabs are available. Uncheck a tab to hide it. Setup always stays available. This is saved on this device only.</p><div id="tbl">'+ALLT.map(x=>'<label style="display:flex;gap:10px;align-items:center;padding:8px 0;font-size:17px"><input type="checkbox" data-tk="'+x[0]+'" style="width:22px;height:22px"'+(HID[x[0]]?"":" checked")+(x[0]==="setup"?" disabled":"")+'>'+x[1]+'<span class="muted" data-st="'+x[0]+'" style="margin-left:auto;font-size:14px">'+(HID[x[0]]?"Hidden":"Available")+'</span></label>').join("")+'</div><div class="row"><button class="btn primary" id="tbDone">Done</button></div>');
qa("[data-tk]",m).forEach(c=>c.onchange=()=>{if(c.checked)delete HID[c.dataset.tk];else HID[c.dataset.tk]=1;try{q("[data-st="+c.dataset.tk+"]",m).textContent=c.checked?"Available":"Hidden"}catch(e){}try{localStorage.setItem(TK,JSON.stringify(HID))}catch(e){}render();});q("#tbDone",m).onclick=closeModal}
const oR2=render;render=function(){try{applyTabs()}catch(e){}const r=oR2.apply(this,arguments);try{const n=q("nav.tabs");if(n&&!q("#tabOpt")){const b=document.createElement("button");b.id="tabOpt";b.textContent="Available Tabs ⚙";b.title="Check the tabs that should be available";b.style.marginLeft="auto";b.onclick=tabBox;n.appendChild(b)}const tb=q("#tabOpt");if(tb)tb.textContent=ALLT.filter(x=>!HID[x[0]]).length+"/"+ALLT.length+" Available Tabs ⚙"}catch(e){}return r};
U.ordLoc=U.ordLoc==null?-1:U.ordLoc;
function lorder(t){return t.locations[U.ordLoc]}
function applyRowOrder(){const t=cur();if(U.ordLoc<0||!lorder(t))return;const o=(t.locOrder||{})[lorder(t)];if(!o||!o.length)return;const tb=q("table.print tbody");if(!tb)return;const m={};o.forEach((x,i)=>m[x]=i);const rs=qa("tr[data-id]",tb),k=rs.filter(r=>m[r.dataset.id]!=null).sort((a,b)=>m[a.dataset.id]-m[b.dataset.id]),u=rs.filter(r=>m[r.dataset.id]==null);k.concat(u).forEach(r=>tb.appendChild(r))}
function saveRowOrder(){const t=cur(),ids=qa("table.print tbody tr[data-id]").map(r=>r.dataset.id);if(U.ordLoc<0)t.order=ids;else{t.locOrder=t.locOrder||{};t.locOrder[lorder(t)]=ids}t.sortv=2;save();toast(U.ordLoc<0?"Row order saved.":"Row order saved for "+lorder(t)+".")}
function dragRows(){const tb=q("table.print tbody");if(!tb)return;qa("tr[data-id]",tb).forEach(tr=>{const c=tr.firstElementChild;if(!c||q(".rh",c))return;const h=document.createElement("span");h.className="rh";h.textContent="≡";h.title="Hold and drag to move this row";c.insertBefore(h,c.firstChild);
h.addEventListener("pointerdown",e=>{e.preventDefault();e.stopPropagation();tr.classList.add("dragrow");let moved=0;
const mv=ev=>{const el=document.elementFromPoint(ev.clientX,ev.clientY),o=el&&el.closest&&el.closest("tr[data-id]");if(!o||o===tr||o.parentNode!==tb)return;const r=o.getBoundingClientRect();if(ev.clientY<r.top+r.height/2)tb.insertBefore(tr,o);else tb.insertBefore(tr,o.nextSibling);moved=1;const sc=q(".sheetscroll"),sr=sc&&sc.getBoundingClientRect();if(sr){if(ev.clientY<sr.top+50)sc.scrollTop-=14;else if(ev.clientY>sr.bottom-50)sc.scrollTop+=14}};
const up=()=>{document.removeEventListener("pointermove",mv);document.removeEventListener("pointerup",up);document.removeEventListener("pointercancel",up);tr.classList.remove("dragrow");if(moved)saveRowOrder()};document.addEventListener("pointermove",mv);document.addEventListener("pointerup",up);document.addEventListener("pointercancel",up)})})}
const rcs=document.createElement("style");rcs.textContent=".rh{display:inline-block;cursor:grab;touch-action:none;font-size:20px;line-height:1;padding:2px 8px 2px 0;color:#1B7F79;user-select:none}tr.dragrow td{background:#cfe8e6!important}#tabOpt{white-space:nowrap}";document.head.appendChild(rcs);
if(typeof renderPrint==="function"){const o=renderPrint;renderPrint=function(){const r=o.apply(this,arguments);try{const t=cur();if(U.ordLoc>=t.locations.length)U.ordLoc=-1;applyRowOrder();dragRows();const h=q(".sheethead .row");if(h&&!q("#ordLoc")){const l=document.createElement("label");l.className="perbox";l.innerHTML='Row order <select id="ordLoc" class="cellsel"><option value="-1">Same for all locations</option>'+t.locations.map((x,i)=>'<option value="'+i+'"'+(U.ordLoc===i?" selected":"")+'>'+x+' only</option>').join("")+'</select>';h.insertBefore(l,h.firstChild);q("#ordLoc").onchange=e=>{U.ordLoc=Number(e.target.value);renderPrint()}}}catch(e){}return r}}

const CHW=/chard|sauv.*blanc|blanc|pinot gri|grigio|riesling|moscato|ros[eé]|brut|spark|champ|prosecco|cava|white|vinho|albari|viognier|gewurz|chenin|muscat|zinfandel white|asti|pink|blonde/i;
function wineSplit(t){if(!t||!t.types||!t.products)return false;const wp=t.products.filter(p=>p.type==="Wine");if(!wp.length)return false;let i=t.types.findIndex(x=>x.name==="Wine");const base=i>=0?t.types[i]:{};const mk=n=>t.types.find(x=>x.name===n)||(t.types.splice(i>=0?i:t.types.length,0,Object.assign({},base,{name:n})),t.types.find(x=>x.name===n));mk("Wine - Room Temp");mk("Wine - Chilled");
wp.forEach(p=>{p.type=CHW.test(p.name)?"Wine - Chilled":"Wine - Room Temp"});i=t.types.findIndex(x=>x.name==="Wine");if(i>=0)t.types.splice(i,1);
const tn=t.types.map(x=>x.name),r=x=>{const k=tn.indexOf(x.type);return k<0?999:k};if(t.order&&t.order.length){const cur0=sortedProducts(t).slice();t.order=cur0.map((p,k)=>[p,k]).sort((a,b)=>r(a[0])-r(b[0])||a[1]-b[1]).map(x=>x[0].id)}return true}
const oR3=render;render=function(){try{if(!window.__sa&&wineSplit(cur())){save();setTimeout(()=>toast("Wines split into Chilled and Room Temp. Change any wine's Type if it landed in the wrong group."),400)}}catch(e){}return oR3.apply(this,arguments)};

window.__cs={ok:0,err:0};
try{const of=window.fetch;window.fetch=function(u,o){const s=String(u&&u.url||u);const m=s.indexOf("/api/shared/")>=0;const p=of.apply(this,arguments);if(m)p.then(r=>{if(r.ok||r.status===409){window.__cs.ok=Date.now();window.__cs.bad=0}else window.__cs.bad=1}).catch(()=>{window.__cs.bad=1});return p}}catch(e){}
function csTxt(){const c=window.__cs,age=Date.now()-c.ok;if(!c.ok)return['<span class="dot bad"></span>Cloud: connecting...',0];const tm=new Date(c.ok).toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"});if(c.bad||age>45000||!navigator.onLine)return['<span class="dot bad"></span>Cloud: not synced (last '+tm+')',0];return['<span class="dot ok"></span>Synced to cloud '+tm,1]}
if(typeof renderStatus==="function"){const o=renderStatus;renderStatus=function(){const r=o.apply(this,arguments);try{const s=q("#status");if(s){let c=q("#cloudSt",s);if(!c){c=document.createElement("div");c.id="cloudSt";c.style.cssText="font-size:12px;opacity:.9;margin-top:2px";c.title="Open this same link on any device to get this data";s.appendChild(c)}c.innerHTML=csTxt()[0]}}catch(e){}return r}}
setInterval(()=>{try{renderStatus()}catch(e){}},5000);
const norm=t=>{if(t.locked){t.lockedP=t.lockedP||{};if(!t.lockedP.end)t.lockedP.end=t.lockedAt||new Date().toISOString();delete t.locked}return t.lockedP||{}};
const isL=()=>{try{const t=cur();return !!norm(t)[perOf(t)]}catch(e){return false}};
const pn=()=>{try{return perName(cur())}catch(e){return"this period"}};
const oSC=setCount;setCount=function(){if(isL())return;return oSC.apply(this,arguments)};
const oKP=keyPress;keyPress=function(){if(isL())return;return oKP.apply(this,arguments)};
function doLock(){const t=cur(),P=perOf(t);t.lockedP=t.lockedP||{};norm(t);
if(isL()){if(!ask("Unlock "+pn()+"?","Allow count changes in "+pn()+" again?","Anyone with this link will be able to edit "+pn()+" again.","Unlock"))return;delete t.lockedP[P];t.unlockedAt=new Date().toISOString();save();render();toast("Unlocked.");return}
if(!ask("Lock "+pn()+"?","Counts in "+pn()+" will be frozen on every device. Other inventory periods stay open.","You can unlock it any time with the Unlock button. No PIN is needed.","Lock"))return;t.lockedP[P]=new Date().toISOString();save();render();toast(pn()+" is locked.")}
function lockUI(){const t=cur(),L=isL();const mn=q("#main");if(!mn)return;mn.classList.toggle("islocked",L);if(L){qa("#main input.cellin,#main select.cellsel,#main select").forEach(e=>{if(e.id!=="ordLoc"&&e.id!=="cadSel"&&e.id!=="perSel")e.disabled=true});qa("#main .rh").forEach(e=>e.remove())}
if(U.tab!=="print"&&U.tab!=="master")return;const h=q(".sheethead .row");if(h&&!q("#lockBtn")){const b=document.createElement("button");b.className="btn"+(L?" primary":"");b.id="lockBtn";b.textContent=L?"🔒 "+pn()+" locked - Unlock":"Lock this period";b.onclick=doLock;h.insertBefore(b,h.firstChild)}
if(L&&!q("#lockBan")){const d=document.createElement("div");d.id="lockBan";d.style.cssText="background:#FFF4D6;border:1px solid #E0B84C;border-radius:10px;padding:8px 12px;margin:6px 0;font-weight:600";d.textContent=pn()+" locked on "+new Date(norm(t)[perOf(t)]||Date.now()).toLocaleString("en-US")+". Counts in this period cannot be changed until unlocked. Switch the Inventory period to keep entering other periods.";(q(".sheethead")||mn).after(d)}}
const lcs=document.createElement("style");lcs.textContent=".islocked .padpane{opacity:.35;pointer-events:none}.islocked td.cnt{cursor:not-allowed}";document.head.appendChild(lcs);
["renderPrint","renderMaster"].forEach(n=>{if(typeof window[n]!=="function")return;const o=window[n];window[n]=function(){const r=o.apply(this,arguments);try{lockUI()}catch(e){}return r}});

async function countMany(files,loc){const t=cur(),imgs=[],res=[];const m=modal('<h2>Counting '+files.length+' photo'+(files.length>1?"s":"")+'...</h2><div class="spin"></div><p class="muted center" id="scn">Photo 1 of '+files.length+'. This takes a few seconds each.</p>');
for(let i=0;i<files.length;i++){const n=q("#scn");if(n)n.textContent="Photo "+(i+1)+" of "+files.length+". This takes a few seconds each.";let img;try{img=await shrink(files[i],1600)}catch(e){return scanFail("Could not read photo "+(i+1)+".")}imgs.push(img);
const body={image:img,location:t.locations[loc],business:bizOf(t.id).name,types:t.types.map(x=>x.name),products:sortedProducts(t).map(x=>({id:x.id,name:x.name,type:x.type}))};
let c;try{let r=await fetch("api/count",{method:"POST",headers:{"Content-Type":"application/json","x-passcode":U.passcode||""},body:JSON.stringify(body)});if(r.status===401){const p=prompt("Enter the app passcode to use photo counting:");if(!p){closeModal();return}U.passcode=p;try{localStorage.setItem("inv-pass",p)}catch(e){}r=await fetch("api/count",{method:"POST",headers:{"Content-Type":"application/json","x-passcode":p},body:JSON.stringify(body)})}c=await r.json();if(!r.ok)throw new Error(c.error||"Server error")}catch(e){return scanFail(navigator.onLine?"Photo counting is unavailable right now: "+e.message:"You are offline. Photo counting needs an internet connection.")}res.push(c)}
const rk={high:0,medium:1,low:2},mi={},mn={};let notes=[],mock=false;
res.forEach((c,k)=>{if(c.mock)mock=true;if(c.notes)notes.push("Photo "+(k+1)+": "+c.notes);(c.items||[]).forEach(x=>{if(!x||x.id==null)return;const o=mi[x.id];const cnt=Number(x.count)||0;if(!o)mi[x.id]=Object.assign({},x,{count:cnt,_n:1});else{o.count=Math.round((o.count+cnt)*100)/100;o._n++;o.est=Math.round(((Number(o.est)||0)+(Number(x.est)||0))*100)/100;if((rk[x.confidence]??1)>(rk[o.confidence]??1))o.confidence=x.confidence;o.note=(o.note?o.note+"; ":"")+"seen in "+o._n+" photos"}});(c.new||[]).forEach(x=>{if(!x||!x.name)return;const kk=String(x.name).toLowerCase(),o=mn[kk];if(!o)mn[kk]=Object.assign({},x);else o.count=(Number(o.count)||0)+(Number(x.count)||0)})});
const merged={items:Object.values(mi),new:Object.values(mn),notes:(files.length>1?"Counts from all "+files.length+" photos are added together. If photos overlap the same shelf, lower any doubled numbers before Apply. ":"")+notes.join(" "),mock};
reviewScan(imgs[0],merged,loc)}
function scanFail(msg){const s=modal('<h2>Could not count</h2><p>'+msg+'</p><div class="row"><button class="btn primary" id="again">Try again</button><button class="btn" id="x">Close</button></div>');q("#again",s).onclick=()=>openScan();q("#x",s).onclick=closeModal}
openScan=function(){const t=cur(),e=modal('<h2>Scan or upload shelf photos</h2><p class="muted">Take a photo, or choose several photos from this device at once. The app proposes counts and you approve them before anything is saved. If you choose more than one photo, their counts are added together for the location you pick.</p><div class="lab2">Which location are these photos?</div><div class="chips">'+t.locations.map((o,c)=>'<button class="chip '+(c===U.loc?"on":"")+'" data-sloc="'+c+'">'+o+'</button>').join("")+'</div><div class="row"><label class="btn primary big">Take photo<input type="file" id="fcam" accept="image/*" capture="environment" hidden></label><label class="btn big">Upload photos (choose several)<input type="file" id="fgal" accept="image/*" multiple hidden></label></div><div class="row"><button class="btn" id="cancelScan">Cancel</button></div>');let s=U.loc;qa("[data-sloc]",e).forEach(o=>o.onclick=()=>{s=Number(o.dataset.sloc);qa("[data-sloc]",e).forEach(c=>c.classList.toggle("on",c===o))});const go=ev=>{const f=Array.from(ev.target.files||[]);if(f.length)countMany(f,s)};q("#fcam",e).onchange=go;q("#fgal",e).onchange=go;q("#cancelScan",e).onclick=closeModal};
if(typeof renderPrint==="function"){const o=renderPrint;renderPrint=function(){const r=o.apply(this,arguments);try{const b=q("#scanBtn");if(b){Array.from(b.childNodes).forEach(n=>{if(n.nodeType===3)n.textContent="Scan or upload shelf photos"})}}catch(e){}return r}}

if(typeof startNewWeek==="function"){const o=startNewWeek;startNewWeek=function(){const t=cur(),n=(t.history||[]).length;let sn=null;try{sn=JSON.parse(JSON.stringify({locations:t.locations,counts:perOf(t)==="end"?t.counts:((t.periods&&t.periods.end&&t.periods.end.counts)||{}),periods:t.periods||{},scans:t.scans||{},dates:t.dates||{},invoices:t.invoices||[],products:t.products.map(p=>({id:p.id,type:p.type,name:p.name,vendor:p.vendor,cost:p.cost,retail:p.retail,start:p.start,w1:p.w1,w2:p.w2,w3:p.w3,w4:p.w4,pos:p.pos}))}))}catch(e){}const r=o.apply(this,arguments);try{if(sn&&t.history.length>n){t.history[t.history.length-1].snap=sn;t.lockedP={};delete t.locked;save();render();toast("New inventory period started. All periods are unlocked.")}}catch(e){}return r}}
/*addprod*/
{const css=document.createElement("style");css.textContent="tr.newrow td{background:#fff3b0!important;transition:background .3s}tr.newrow input[data-f=name]{outline:3px solid #f5a300;background:#fffbe0}";document.head.appendChild(css);
const isBlank=p=>p.name==="New product"&&!p.vendor&&p.cost==null&&p.retail==null&&p.par==null;
const _rs=renderSetup;
renderSetup=function(){const r=_rs.apply(this,arguments);try{const b=q("#addP");if(b)b.onclick=()=>{const t=cur();let p=t.products.find(isBlank);if(!p){p={id:"p"+t.nextId++,type:t.types[0]?t.types[0].name:"",name:"New product",vendor:"",cost:null,retail:null,par:null};t.products.push(p);save()}U.pqs="New product";U.hiNew=p.id;U.hiDone=null;renderSetup()};
if(U.hiNew){const id=U.hiNew,tr=qa("tr[data-id]").find(x=>x.dataset.id===id);if(tr){tr.classList.add("newrow");const inp=q("input[data-f=name]",tr);if(inp){const clr=()=>{U.hiNew=null;tr.classList.remove("newrow")};inp.addEventListener("input",clr,{once:true});if(!U.hiDone||U.hiDone!==id){U.hiDone=id;setTimeout(()=>{try{tr.scrollIntoView({block:"center"});inp.focus();inp.select()}catch(e){}},50)}}}else{U.hiNew=null}}}catch(e){}return r}}
/*wobs*/
{const unl=()=>{try{qa("table.master tr[data-id] input[data-f]").forEach(i=>{if(/^w[1-4]$/.test(i.dataset.f)&&(i.readOnly||i.disabled||i.classList.contains("lk")||i.hasAttribute("tabindex"))){i.readOnly=false;i.removeAttribute("readonly");i.removeAttribute("tabindex");i.disabled=false;i.classList.remove("lk")}})}catch(e){}};let tm=0;try{new MutationObserver(()=>{clearTimeout(tm);tm=setTimeout(unl,30)}).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["readonly","disabled","class"]})}catch(e){}setInterval(unl,1000)}
/*names*/
{const nm=()=>{try{const t=cur();const n=bizOf(t.id).name+" Inventory";if(document.title!==n)document.title=n}catch(e){}};nm();setInterval(nm,2000)}
/*dragfix*/
{const c=document.createElement("style");c.textContent=".rh{font-size:30px!important;min-width:48px;min-height:44px;line-height:44px;text-align:center;padding:0 6px!important;margin-right:8px;background:#E3F3F1;border:1px solid #1B7F79;border-radius:10px;vertical-align:middle;touch-action:none!important;-webkit-user-select:none}.islocked .rh{pointer-events:auto!important;opacity:1!important}";document.head.appendChild(c);
if(typeof renderPrint==="function"){const o=renderPrint;renderPrint=function(){const r=o.apply(this,arguments);try{applyRowOrder();dragRows()}catch(e){}return r}}
const ro=()=>{try{if(U.tab==="print"&&q("table.print tbody")&&!q(".rh"))dragRows()}catch(e){}};setInterval(ro,1000)}
/*aiest*/
if(typeof reviewScan==="function"){const _rv=reviewScan;reviewScan=function(t,e,s){const r=_rv.apply(this,arguments);try{const a=cur(),rk={high:0,medium:1,low:2},o=(e.items||[]).filter(l=>a.products.some(i=>i.id===l.id));o.sort((l,i)=>(rk[l.confidence]??1)-(rk[i.confidence]??1));let any=0;
o.forEach((l,i)=>{const est=Number(l.est)||0;if(est<=0)return;const inp=q('[data-n="'+i+'"]');if(!inp)return;const row=inp.closest(".rv"),nm=row&&q(".rvname",row);if(!nm)return;any=1;const vis=Number(l.count)||0,rd=x=>Math.round(x*100)/100;inp.value=rd(vis+est);const lab=document.createElement("label");lab.className="aiest";lab.style.cssText="display:flex;gap:6px;align-items:center;font-size:13px;color:#8a5a00;margin-top:3px";lab.innerHTML='<input type="checkbox" data-est="'+i+'" checked style="width:18px;height:18px"> AI Est. +'+rd(est)+' hidden (seen '+rd(vis)+')';nm.appendChild(lab);q("input",lab).onchange=ev=>{inp.value=rd(vis+(ev.target.checked?est:0))}});
if(any){const rl=q(".rvlist");if(rl)rl.insertAdjacentHTML("beforebegin",'<p class="muted" style="color:#8a5a00"><b>AI Est.</b> = bottles the AI thinks are hidden behind the front row. It is a rough guess from the photo. Untick it to count only what is visible.</p>')}}catch(x){}return r}}
/*histfix*/
if(typeof startNewWeek==="function"){const _sh=startNewWeek;startNewWeek=function(){const t=cur(),n=(t.history||[]).length;let c=0,r=0;try{const E=perOf(t)==="end"?t.counts:((t.periods&&t.periods.end&&t.periods.end.counts)||{});t.products.forEach(p=>{const m=E[p.id],v=m?Object.values(m).filter(x=>typeof x==="number"):[],q=v.length?v.reduce((a,x)=>a+x,0):calc(t,p).I;c+=q*(Number(p.cost)||0);r+=q*spuOf(t,p.type)*(Number(p.retail)||0)})}catch(e){c=r=0}const res=_sh.apply(this,arguments);try{if(t.history.length>n&&(c>0||r>0)){const h=t.history[t.history.length-1];h.cost=r2(c);h.retail=r2(r);save();render()}}catch(e){}return res}}
/*hdrfix*/
{const c=document.createElement("style");c.textContent="@media(max-width:700px){header.top{gap:8px!important;padding:6px 10px!important;flex-wrap:nowrap!important}header.top .logoimg{height:34px!important;width:auto!important;max-width:110px;object-fit:contain}header.top .pills{margin-left:0!important;min-width:0}header.top .bizname{font-size:16px!important;margin-left:0!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:34vw;display:block}header.top #status{margin-left:auto!important;display:block!important;font-size:11px!important;line-height:1.25;white-space:nowrap!important;flex-shrink:0}header.top #status #cloudSt{margin-top:0!important;font-size:11px!important}header.top #status .dot{width:7px;height:7px;margin-right:4px}header.top>button,header.top>div:last-child button{padding:6px 8px!important;font-size:12px!important;white-space:nowrap}}";document.head.appendChild(c)}
/*noundo: no Undo/Redo buttons on screen; Ctrl+Z, Ctrl+Y and Ctrl+Shift+Z still work (they click the hidden buttons)*/
{const c=document.createElement("style");c.textContent="header.top .undobar,.undobar,.undobar #hUndo,.undobar #hRedo,#hUndo,#hRedo{display:none!important}";document.head.appendChild(c);window.addEventListener("keydown",e=>{try{const k=(e.key||"").toLowerCase();if((e.ctrlKey||e.metaKey)&&(k==="z"||k==="y"))e.stopImmediatePropagation()}catch(x){}},true)}
/*icons*/
{const sl="bar",NM={bar:BT.name},CFG={bar:{bg:"#ffffff",crop:null,fill:.8}};
const setIcons=(d,nm,start)=>{qa('link[rel="icon"],link[rel="apple-touch-icon"],link[rel="manifest"]').forEach(x=>x.remove());const add=(rel,h,sz)=>{const l=document.createElement("link");l.rel=rel;l.href=h;if(sz)l.setAttribute("sizes",sz);document.head.appendChild(l)};add("icon",d);add("apple-touch-icon",d,"192x192");
add("manifest","data:application/manifest+json,"+encodeURIComponent(JSON.stringify({name:nm+" Inventory",short_name:nm+" Inventory",start_url:start,scope:start,display:"standalone",background_color:"#1F3864",theme_color:"#1F3864",icons:[{src:d,sizes:"192x192",type:"image/png",purpose:"any"}]})));let m=q('meta[name="apple-mobile-web-app-title"]');if(!m){m=document.createElement("meta");m.name="apple-mobile-web-app-title";document.head.appendChild(m)}m.content=nm+" Inventory"};
if(CFG[sl]){const c=CFG[sl],im=new Image();im.onload=()=>{try{const W=im.naturalWidth,H=im.naturalHeight;let sx=0,sy=0,sw=W,sh=H;if(c.crop){sx=c.crop[0];sy=c.crop[1];sw=(c.crop[2]<0?W+c.crop[2]:c.crop[2])-sx;sh=(c.crop[3]<0?H+c.crop[3]:c.crop[3])-sy}
const N=192,cv=document.createElement("canvas");cv.width=cv.height=N;const g=cv.getContext("2d");g.fillStyle=c.bg;g.fillRect(0,0,N,N);const k=N*c.fill/Math.max(sw,sh),dw=sw*k,dh=sh*k;g.imageSmoothingQuality="high";if(c.boost)g.filter="brightness(1.3) contrast(1.25)";g.drawImage(im,sx,sy,sw,sh,(N-dw)/2,(N-dh)/2,dw,dh);setIcons(cv.toDataURL("image/png"),NM[sl],location.origin+"/app/")}catch(e){}};im.src="logo.png"}}
/*ipadfix*/
{const c=document.createElement("style");c.textContent="@media(min-width:600px) and (max-width:1000px){nav.tabs{flex-wrap:wrap!important;overflow-x:visible!important}nav.tabs button{padding-left:10px!important;padding-right:10px!important;font-size:15px!important}#tabOpt{flex:0 0 100%;text-align:right;margin-left:0!important;padding-top:4px!important;padding-bottom:6px!important;border-top:1px solid #e3e8ef}}";document.head.appendChild(c)}
/*nokb*/
if(typeof bindPad==="function"){const _bp=bindPad;bindPad=function(){const r=_bp.apply(this,arguments);try{if(matchMedia("(pointer:coarse)").matches){const d=q("#dispIn");if(d)d.setAttribute("inputmode","none")}}catch(e){}return r}}
/*presets*/
{const gp=t=>(t.rowPresets=t.rowPresets||{});
const o=renderPrint;renderPrint=function(){const r=o.apply(this,arguments);try{const t=cur(),h=q(".sheethead .row");if(h&&!q("#preBox")){const P=gp(t),names=Object.keys(P);
const d=document.createElement("label");d.className="perbox";d.id="preBox";d.appendChild(document.createTextNode("Order preset "));
const sel=document.createElement("select");sel.id="preSel";sel.className="cellsel";const o0=document.createElement("option");o0.value="";o0.textContent=names.length?"Choose a preset...":"No presets saved yet";sel.appendChild(o0);names.forEach(n=>{const x=document.createElement("option");x.value=n;x.textContent=n;sel.appendChild(x)});d.appendChild(sel);if(U.preSel&&P[U.preSel])sel.value=U.preSel;
const sv=document.createElement("button");sv.className="btn";sv.id="preSave";sv.textContent="Save order as preset";const dl=document.createElement("button");dl.className="btn";dl.id="preDel";dl.textContent="Delete preset";
const ol=q("#ordLoc"),anchor=ol&&ol.closest("label");if(anchor){anchor.after(d)}else h.insertBefore(d,h.firstChild);d.after(sv);sv.after(dl);
const scope=()=>U.ordLoc<0?"all locations":cur().locations[U.ordLoc]+" only";
sel.onchange=()=>{const n=sel.value;if(!n)return;const t=cur(),ids=(gp(t)[n]||[]).filter(id=>t.products.some(p=>p.id===id));
if(U.ordLoc<0)t.order=ids;else{t.locOrder=t.locOrder||{};t.locOrder[t.locations[U.ordLoc]]=ids}t.sortv=2;U.preSel=n;save();render();toast("Preset \""+n+"\" applied to "+scope()+".");const at=(t.rowPresetAt||{})[n];if(at)setTimeout(()=>{try{const tr=q("tr[data-id=\""+at+"\"]"),sc=q(".sheetscroll"),th=q("table.print thead");if(tr&&sc)sc.scrollTop+=tr.getBoundingClientRect().top-sc.getBoundingClientRect().top-(th?th.offsetHeight:0)}catch(e){}},150)};
sv.onclick=()=>{const t=cur(),ids=qa("table.print tbody tr[data-id]").map(r=>r.dataset.id);if(!ids.length)return;let n=prompt("Name this row order preset (for example: Friday walk-through):","");if(n==null)return;n=n.trim();if(!n)return;
const P=gp(t);if(P[n]&&!ask("Replace preset \""+n+"\"?","A preset named \""+n+"\" already exists. Replace it with the order shown now?","","Replace"))return;P[n]=ids;U.preSel=n;try{const sc=q(".sheetscroll"),y=sc.getBoundingClientRect().top+((q("table.print thead")||{}).offsetHeight||40)+2,r=qa("table.print tbody tr[data-id]").find(x=>x.getBoundingClientRect().bottom>y);(t.rowPresetAt=t.rowPresetAt||{})[n]=r?r.dataset.id:undefined}catch(e){}save();render();toast("Preset \""+n+"\" saved.")};
dl.onclick=()=>{const n=sel.value;if(!n){toast("Choose a preset in the list first.");return}if(!ask("Delete preset \""+n+"\"?","Remove the saved preset \""+n+"\"? Your current row order does not change.","","Delete"))return;delete gp(cur())[n];if(cur().rowPresetAt)delete cur().rowPresetAt[n];U.preSel=null;save();render();toast("Preset deleted.")}}
qa("#preSel,#preSave,#preDel").forEach(e=>{e.disabled=false})}catch(e){}return r}}
try{if(S&&S.data&&q("header.top"))render()}catch(e){}
})();
/*padundo: Undo/Redo on the Print Sheet keypad*/
;(function(){var n=0;function init(){if(window.__padUndo)return;if(typeof padHTML!=="function"){if(n++<40)setTimeout(init,250);return}window.__padUndo=1;
var st=document.createElement("style");st.textContent=".padundo{display:flex;gap:8px;margin:0 0 10px}.padundo button{flex:1;padding:10px 8px;border:1px solid #C7D0DB;border-radius:10px;background:#fff;color:#1F3864;font-size:15px;font-weight:600;cursor:pointer;touch-action:manipulation}.padundo button:active{background:#EEF1F5}";document.head.appendChild(st);
var o=padHTML;padHTML=function(){var act=typeof U!=="undefined"&&U&&U.pid!=null;return (act?'':'<div class="padundo"><button type="button" data-pu="hUndo">↶ Undo</button><button type="button" data-pu="hRedo">↷ Redo</button></div>')+o.apply(this,arguments)};
function sync(){["hUndo","hRedo"].forEach(function(id){var h=document.getElementById(id);if(h)h.disabled=false})}
document.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest("[data-pu]");if(!b)return;e.preventDefault();e.stopPropagation();var h=document.getElementById(b.getAttribute("data-pu"));if(h){if(typeof h.onclick==="function")h.onclick();else h.click()}},true);
setInterval(sync,400);
try{var p=document.getElementById("pad");if(p&&!p.querySelector(".padundo")&&!(typeof U!=="undefined"&&U&&U.pid!=null))p.insertAdjacentHTML("afterbegin",'<div class="padundo"><button type="button" data-pu="hUndo">↶ Undo</button><button type="button" data-pu="hRedo">↷ Redo</button></div>');sync()}catch(e){}}init()})();
/*sticky: Sticky reminders (Print Sheet keypad, logo menu, Summary board)*/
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
/*centersel: keep the selected count cell visible above the keypad*/
;(function(){var n=0;function init(){if(window.__ctrSel)return;if(typeof centerSel!=="function"){if(n++<60)setTimeout(init,250);return}window.__ctrSel=1;
centerSel=function(){var t=document.querySelector("td.sel"),e=document.querySelector(".sheetscroll");if(!t||!e)return;
var a=e.getBoundingClientRect(),th=e.querySelector("thead"),top=a.top+(th?th.getBoundingClientRect().height:0),bot=a.bottom,s=t.getBoundingClientRect(),pad=document.getElementById("pad"),cover=0;
if(pad){var p=pad.getBoundingClientRect();if(p.width&&p.height&&p.top<a.bottom&&p.bottom>a.top&&p.left<a.right&&p.right>a.left&&p.left<=a.left+40){cover=Math.max(0,a.bottom-p.top);bot=Math.min(bot,p.top)}}
var tb=e.querySelector("table");if(tb){var need=Math.ceil(cover+20)+"px";if(tb.style.marginBottom!==need)tb.style.marginBottom=cover?need:""}
if(bot-top<40)bot=top+40;
if(s.top<top+6||s.bottom>bot-6)e.scrollTop+=s.top-(top+(bot-top)/2-s.height/2)}}init()})();
/*phonefit*/
;(function(){if(window.__phoneFit)return;window.__phoneFit=1;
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
/*wkinv*/
;(function(){var n=0;function init(){if(window.__wkinv)return;if(typeof renderMaster!=="function"||typeof cur!=="function"){if(n++<60)setTimeout(init,250);return}window.__wkinv=1;
var W=[["wk1","Weekly Inventory 1","Week 1"],["wk2","Weekly Inventory 2","Week 2"],["wk3","Weekly Inventory 3","Week 3"]];
function cnt(t,k,id){var c=(t.period||"end")===k?t.counts:((t.periods||{})[k]||{}).counts;c=c&&c[id];if(!c)return"";var a=Object.keys(c).map(function(x){return c[x]}).filter(function(v){return typeof v==="number"});if(!a.length)return"";var s=a.reduce(function(x,y){return x+y},0);return String(Math.round(s*100)/100)}
function add(){var tb=document.querySelector("table.sheet.master");if(!tb||tb.querySelector(".wkinv"))return;var ths=[].slice.call(tb.querySelectorAll("thead tr:first-child th")),idx=-1;ths.forEach(function(h,i){if(idx<0&&/^Inventory Period End/.test(h.textContent.trim()))idx=i});if(idx<0)return;var t=cur();
function ins(row,html){if(!row)return;var ref=row.children[idx];if(ref)ref.insertAdjacentHTML("beforebegin",html);else row.insertAdjacentHTML("beforeend",html)}
ins(tb.querySelector("thead tr"),W.map(function(w){return '<th class="h-in wkinv" title="Total counted on the Print Sheet in '+w[2]+'">'+w[1]+'</th>'}).join(""));
[].forEach.call(tb.querySelectorAll("tbody tr[data-id]"),function(tr){var id=tr.getAttribute("data-id");ins(tr,W.map(function(w){return '<td class="in wkinv"><input class="cellin lk" readonly tabindex="-1" value="'+cnt(t,w[0],id)+'"></td>'}).join(""))});
[].forEach.call(tb.querySelectorAll("tfoot tr"),function(tr){ins(tr,'<td class="wkinv"></td><td class="wkinv"></td><td class="wkinv"></td>')})}
var o=renderMaster;renderMaster=function(){var r=o.apply(this,arguments);try{add()}catch(e){}return r};
if(typeof buildWorkbook==="function"){var ob=buildWorkbook;buildWorkbook=function(){var wb=ob.apply(this,arguments);try{var SS=window.InventoryApp&&InventoryApp.S;if(SS&&typeof XLSX!=="undefined")BUSINESSES.forEach(function(o){var nm=(o.short+" Master Sheet").slice(0,31),ws=wb.Sheets[nm],c=SS.data[o.id];if(!ws||!c)return;var ps=sortedProducts(c),rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:""}),ix=(rows[0]||[]).indexOf("Inventory Period End");if(ix<0)return;rows.forEach(function(r,i){var p=i?ps[i-1]:null,add=W.map(function(w){if(!i)return w[1];var v=p?cnt(c,w[0],p.id):"";return v===""?"":Number(v)});r.splice.apply(r,[ix,0].concat(add))});var nw=XLSX.utils.aoa_to_sheet(rows);nw["!cols"]=[{wch:14},{wch:38}].concat(rows[0].slice(2).map(function(){return {wch:14}}));wb.Sheets[nm]=nw})}catch(e){}return wb}}
if(typeof perHTML==="function"){var oh=perHTML;perHTML=function(t){var h=oh.apply(this,arguments);try{if((t&&t.period||"end")!=="wk4")h=h.replace(/<option value="wk4"[^>]*>[^<]*<\/option>/,"")}catch(e){}return h}}
try{add()}catch(e){}}init()})();
/*mfit*/
;(function(){if(window.__mFit)return;window.__mFit=1;
var Q="(max-width:900px),(orientation:landscape) and (max-height:500px)";
var st=document.createElement("style");st.textContent="@media "+Q+"{main.m-master{overflow-y:auto!important;-webkit-overflow-scrolling:touch}main.m-master .datestrip{flex-wrap:nowrap!important;overflow-x:auto}main.m-master .datestrip>*{flex:0 0 auto}main.m-master .sheetscroll{flex:none!important}}";document.head.appendChild(st);
var mq=matchMedia(Q),raf=0,lastSS=null,wasOn=false;
function fit(){raf=0;var m=document.querySelector("main.m-master"),ss=m&&m.querySelector(".sheetscroll");if(!ss){wasOn=false;return}if(!mq.matches){ss.style.removeProperty("height");ss.style.removeProperty("max-height");return}
var off=ss.getBoundingClientRect().top-m.getBoundingClientRect().top+m.scrollTop,avail=m.clientHeight-off-8,full=avail<360,h=Math.max(200,full?m.clientHeight-8:avail)+"px";
if(ss.style.height!==h){ss.style.setProperty("height",h,"important");ss.style.setProperty("max-height","none","important")}
if(full&&!wasOn)m.scrollTop=m.scrollHeight;wasOn=true}
function go(){if(!raf)raf=requestAnimationFrame(fit)}
try{new MutationObserver(go).observe(document.getElementById("app")||document.body,{childList:true,subtree:true})}catch(e){}
addEventListener("resize",go);addEventListener("orientationchange",function(){setTimeout(go,250)});try{mq.addEventListener("change",go)}catch(e){}go()})();
