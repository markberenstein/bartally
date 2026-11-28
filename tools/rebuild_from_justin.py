import shutil
F='/tmp/fork/';B='/tmp/barapp/baseline/';O='/home/claude/bartally/'
def rep(s,a,b):
    assert s.count(a)>=1,('missing',a[:80]); return s.replace(a,b,1)
s=open(F+'app.js').read()
i=s.index('const ALL_BIZ='); j=s.index('function newBusiness')
s=s[:i]+'const ALL_BIZ=[{id:"bar",name:BT.name,short:BT.name}],SLUG="bar",BUSINESSES=ALL_BIZ,DEFAULT_TYPES=BT.types,DEFAULT_VENDORS=[];'+s[j:]
k=s.index('t.data[e.id]=e.id==="plate88"?'); end=':newBusiness(e.id)'; k2=s.index(end,k)
s=s[:k]+'t.data[e.id]=newBusiness(e.id,[],BT.locations.slice())'+s[k2+len(end):]
s=rep(s,'const DB="inventory-app-"+BUSINESSES.map(t=>t.id).join("-")','const DB="bartally-"+BT.id')
s=rep(s,'<img class="logoimg" src="logo.png"','<img class="logoimg" src="logo.png" onerror="this.style.display=\'none\'"')
absorb='''function absorb(){try{const P=BT.pending||[];if(!P.length)return;const t=cur(),have={};t.products.forEach(p=>have[p.name.toLowerCase()]=p);
const vc=n=>{n=String(n||"").trim();if(!n)return"";const f=t.vendors.find(v=>v.name.toLowerCase()===n.toLowerCase()||v.code.toLowerCase()===n.toLowerCase());if(f)return f.code;const c=(n.split(/\\s+/).map(w=>w[0]).join("").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,4)||n.slice(0,3).toUpperCase());let k=c,i=2;while(t.vendors.some(v=>v.code===k))k=c+i++;t.vendors.push({code:k,name:n});return k};
P.forEach(x=>{if(!t.types.some(y=>y.name===x.type))t.types.push({name:x.type,servings:((BT.types.find(a=>a[0]===x.type))||[0,1])[1]});const p=have[x.name.toLowerCase()];if(p){if(x.vendor&&!p.vendor)p.vendor=vc(x.vendor);if(x.cost!=null&&(p.cost==null||p.cost===""))p.cost=x.cost;if(x.retail!=null&&(p.retail==null||p.retail===""))p.retail=x.retail;if(x.par!=null&&(p.par==null||p.par===""))p.par=x.par;return}
const id="p"+t.nextId++,np={id,type:x.type,name:x.name,vendor:vc(x.vendor),cost:x.cost,retail:x.retail,par:x.par,isNew:!0};t.products.push(np);have[x.name.toLowerCase()]=np;if(t.order&&t.order.length)t.order.push(id)});
save();const ids=P.map(x=>x.id);BT.pending=[];fetch("api/taken",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ids})}).catch(()=>{})}catch(e){}}
'''
s=rep(s,'window.InventoryApp={',absorb+'window.InventoryApp={')
s=rep(s,'(load().then(render),','(load().then(()=>{absorb();render()}),')
open(O+'public/app/app.js','w').write(s)
shutil.copy(F+'style.css',O+'public/app/style.css'); shutil.copy(F+'icon.svg',O+'public/app/icon.svg')
open(O+'public/app/sw.js','w').write(open(F+'sw.js').read().replace('inv-fk','bt-1'))
h='<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>BarTally</title><link rel="manifest" href="manifest.json"><meta name="theme-color" content="#1F3864"><link rel="icon" href="icon.svg"><link rel="stylesheet" href="style.css"><!--BT--></head><body><div id="app"></div><script src="https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"></script><script src="app.js"></script><script src="pos.js"></script><script src="bt.js"></script><script src="sync.js" defer></script></body></html>'
open(O+'public/app/index.html','w').write(h)
p=open(B+'POSJS.js').read()
a=p.index(';(function(){if(window.__cp||typeof renderSetup'); p=p[:a]
p=rep(p,'(n>NP[S.biz]||S.biz==="saloon1848"&&t.sortv!==2)','(n>NP[S.biz])')
p=rep(p,'at the Saloon?','at the bar?')
open(O+'public/app/pos.js','w').write(p)
# APPJS
ap=open(B+'APPJS.js').read()
ap=rep(ap,'const sl=location.pathname.split("/")[1]||"",NM={plate88:"Plate 88",saloon1848:"Saloon 1848",slice:"Slice on Main Street"},CFG={plate88:{bg:"#050915",crop:[5,5,-5,-5],fill:.86},saloon1848:{bg:"#1e1813",crop:[0,0,58,56],fill:.88,boost:1},slice:{bg:"#ffffff",crop:null,fill:.8}};','const sl="bar",NM={bar:BT.name},CFG={bar:{bg:"#ffffff",crop:null,fill:.8}};')
ap=rep(ap,'location.origin+"/"+sl+"/"','location.origin+"/app/"')
rp=open(B+'RPTJS.js').read()
# SYNC2 from master source saved earlier
m=open('/tmp/sync2.js').read() if __import__('os').path.exists('/tmp/sync2.js') else None
print('sync2 file' , m is not None)
open('/tmp/apjs_patched.js','w').write(ap)
