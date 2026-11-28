;(function(){var slug="bar",MB="";if(window.__sh)return;window.__sh=1;
var ver=0,base=null,busy=false,lastKey=Date.now(),inited=false;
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
setInterval(tick,5000);setTimeout(tick,2500)})();
