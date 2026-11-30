import { SQL } from "bun";
import { TYPES, STARTER } from "./starter";
import { socialRoutes } from "./social";

const PORT = Number(Bun.env.PORT || 3000);
const APP_URL = (Bun.env.APP_URL || `http://localhost:${PORT}`).replace(/\/$/, "");
const FROM = Bun.env.FROM_EMAIL || "BarTally <signin@bartally.nearune.ai>";
const RESEND = Bun.env.RESEND_API_KEY || "";
const DEV = Bun.env.DEV === "1";
const db = new SQL(Bun.env.DATABASE_URL!);

await db`create table if not exists users(id serial primary key, email text unique not null, created timestamptz not null default now())`;
await db`alter table users add column if not exists ai_ok timestamptz`;
await db`alter table users add column if not exists google_sub text`;
await db`alter table users add column if not exists apple_sub text`;
await db`create unique index if not exists users_google_sub on users(google_sub) where google_sub is not null`;
await db`create unique index if not exists users_apple_sub on users(apple_sub) where apple_sub is not null`;
await db`create table if not exists logins(hash text primary key, email text not null, expires timestamptz not null, used boolean not null default false, created timestamptz not null default now())`;
await db`create table if not exists sessions(hash text primary key, user_id int not null references users(id), expires timestamptz not null)`;
await db`create table if not exists bars(id serial primary key, name text not null, logo text, locations jsonb not null default '[]', created timestamptz not null default now())`;
await db`create table if not exists members(bar_id int not null references bars(id) on delete cascade, user_id int not null references users(id), role text not null default 'owner', primary key(bar_id, user_id))`;
await db`create table if not exists products(id serial primary key, bar_id int not null references bars(id) on delete cascade, type text not null, name text not null, vendor text not null default '', cost numeric, retail numeric, par numeric, created timestamptz not null default now())`;
await db`create index if not exists products_bar on products(bar_id)`;
await db`alter table products add column if not exists taken boolean not null default false`;
await db`create table if not exists shared(bar_id int primary key references bars(id) on delete cascade, ver int not null, data jsonb not null, updated timestamptz not null default now())`;
await db`create table if not exists backups(id bigserial primary key, bar_id int not null, ts timestamptz not null default now(), hash text not null, bytes int not null, data jsonb not null)`;
await db`create table if not exists aiuse(id bigserial primary key, bar_id int not null, ts timestamptz not null default now(), feature text not null, in_tok int not null default 0, out_tok int not null default 0)`;
await db`create table if not exists counts(bar_id int not null references bars(id) on delete cascade, product_id int not null references products(id) on delete cascade, loc int not null, qty numeric not null, updated timestamptz not null default now(), primary key(bar_id, product_id, loc))`;

const J = (o: unknown, s = 200, h: Record<string, string> = {}) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", ...h } });
const sha = (s: string) => new Bun.CryptoHasher("sha256").update(s).digest("hex");
const rnd = () => Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");
const okEmail = (e: string) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(e);
const cookie = (req: Request, k: string) => (req.headers.get("cookie") || "").split(/;\s*/).map((c) => c.split("=")).find((c) => c[0] === k)?.[1] || "";
const num = (v: any) => (v === "" || v == null || isNaN(Number(v)) ? null : Math.round(Number(v) * 100) / 100);
const clip = (v: any, n: number) => String(v == null ? "" : v).trim().slice(0, n);

async function me(req: Request) {
  const t = cookie(req, "bt");
  if (!t) return null;
  const r = await db`select u.id, u.email, u.ai_ok from sessions s join users u on u.id=s.user_id where s.hash=${sha(t)} and s.expires>now()`;
  return r[0] || null;
}
async function barOf(uid: number) {
  const r = await db`select b.id, b.name, b.logo, b.locations, m.role from members m join bars b on b.id=m.bar_id where m.user_id=${uid} order by b.id limit 1`;
  if (!r[0]) return null;
  const loc = typeof r[0].locations === "string" ? JSON.parse(r[0].locations) : r[0].locations;
  return { ...r[0], locations: Array.isArray(loc) ? loc : [] };
}
async function sendLink(email: string, link: string, code = "") {
  if (!RESEND) { console.log("[DEV] sign-in link for " + email + ": " + link); return DEV ? link : null; }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: "Bearer " + RESEND, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [email], subject: "Your BarTally sign-in link", text: (code ? "Your BarTally sign-in code: " + code + "\n\nEnter it in the app, or tap the link below if you are on a computer.\n\n" : "Tap to sign in to BarTally:\n\n") + link + "\n\nThe code and link work once and expire in 15 minutes. If you didn't ask for them, ignore this email." }),
  });
  if (!r.ok) throw new Error("Email service refused the message");
  return null;
}
const cleanLocs = (a: any) => (Array.isArray(a) ? a : []).map((x) => clip(x, 40)).filter(Boolean).slice(0, 12);
const cleanLogo = (l: any) => (typeof l === "string" && /^data:image\/(png|jpeg|webp);base64,/.test(l) && l.length < 450000 ? l : null);
const cleanProd = (p: any) => ({ type: clip(p.type, 40) || "Other", name: clip(p.name, 120), vendor: clip(p.vendor, 60), cost: num(p.cost), retail: num(p.retail), par: num(p.par) });


const KEY = Bun.env.ANTHROPIC_API_KEY || "", MODEL = Bun.env.CLAUDE_MODEL || "claude-sonnet-5-5";
const KW: [RegExp, string][] = [[/vodka|tito|absolut|grey goose|ketel|smirnoff|svedka/i, "Vodka"], [/bourbon|maker'?s|jim beam|woodford|buffalo trace|four roses|knob creek|bulleit bourbon/i, "Bourbon"], [/whisk|scotch|rye|jameson|crown royal|jack daniel|dewar|johnnie|glenfiddich|macallan/i, "Whiskey"], [/\brum\b|bacardi|captain morgan|malibu|kraken|mount gay|havana/i, "Rum"], [/\bgin\b|tanqueray|bombay|beefeater|hendrick/i, "Gin"], [/tequila|mezcal|patron|don julio|casamigos|cuervo|espolon|herradura/i, "Tequila"], [/liqueur|baileys|kahlua|triple sec|cointreau|amaretto|jager|fireball|aperol|campari|vermouth|schnapps|chambord|st\.? germain/i, "Liqueur"], [/\bkeg\b|draft|on tap/i, "Beer Keg"], [/sparkling|prosecco|champagne|brut|cava/i, "Wine - Sparkling"], [/chardonnay|pinot grigio|sauvignon blanc|riesling|white wine|moscato|rose\b/i, "Wine - White"], [/cabernet|merlot|pinot noir|malbec|zinfandel|red wine|syrah|shiraz|red blend/i, "Wine - Red"], [/beer|lager|ipa|ale\b|stout|pilsner|corona|heineken|budweiser|bud light|coors|miller|modelo|michelob|blue moon|hard seltzer|white claw|truly/i, "Bottle Beer"]];
const kwType = (n: string) => { for (const [r, t] of KW) if (r.test(n)) return t; return ""; };
const TYPE_LIST = Object.keys(TYPES).join(", ");
async function claude(content: any[]) {
  if (!KEY) throw new Error("AI is not set up on the server yet.");
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" }, body: JSON.stringify({ model: MODEL, max_tokens: 4000, messages: [{ role: "user", content }] }) });
  const j: any = await r.json(); if (!r.ok) throw new Error(j.error?.message || "AI error");
  const t = (j.content || []).map((c: any) => c.text || "").join(""), a = t.indexOf("{"), z = t.lastIndexOf("}");
  return JSON.parse(t.slice(a, z + 1));
}
const fixType = (t: any) => (TYPES[String(t)] ? String(t) : "Other");
async function classify(items: any[], useAI = true) {
  const out = items.map((x) => ({ ...cleanProd(x), confidence: "high" as string, note: "" }));
  const todo = out.filter((x) => !(x.type && TYPES[x.type]) ).map((x) => x);
  for (const x of out) { const k = kwType(x.name); if (k) { x.type = k; } }
  const unknown = out.filter((x) => !(x.type && TYPES[x.type]));
  if (unknown.length && KEY && useAI) {
    try {
      const r = await claude([{ type: "text", text: `Classify these bar products. Allowed types: ${TYPE_LIST}, Other. Return only JSON {"items":[{"i":number,"type":string,"confidence":"high|medium|low"}]}.\n` + unknown.map((x, i) => `${i} | ${x.name}`).join("\n") }]);
      (r.items || []).forEach((q: any) => { const x = unknown[q.i]; if (x) { x.type = fixType(q.type); x.confidence = q.confidence || "medium"; } });
    } catch (e) { }
  }
  for (const x of out) if (!TYPES[x.type]) { x.type = "Other"; x.confidence = "low"; x.note = "Check the type"; }
  return out;
}

const page = Bun.file(import.meta.dir + "/public/index.html");

const codeFails = new Map<string, number[]>();
const SUPPORT = Bun.env.SUPPORT_EMAIL || "support@bartally.nearune.ai";
async function reviewLogin(e: string) {
  await db`insert into users(email) values (${e}) on conflict do nothing`;
  const uid = (await db`select id from users where email=${e}`)[0].id;
  if (!(await barOf(uid))) {
    const bar = (await db`insert into bars(name,locations) values ('Demo Tavern', ${JSON.stringify(["Front bar", "Back bar", "Storage"])}::jsonb) returning id`)[0];
    await db`insert into members(bar_id,user_id,role) values (${bar.id}, ${uid}, 'owner')`;
    for (const [name, type, vendor, cost] of [["Tito's Handmade Vodka", "Vodka", "Demo Distributing", 14.5], ["Jameson Irish Whiskey", "Whiskey", "Demo Distributing", 19], ["Bud Light", "Bottle Beer", "Demo Beer Co", 1.1], ["Cabernet Sauvignon", "Wine - Red", "Demo Wine", 9]] as any[]) await db`insert into products(bar_id,type,name,vendor,cost) values (${bar.id}, ${type}, ${name}, ${vendor}, ${cost})`;
  }
  const s = rnd();
  await db`insert into sessions(hash,user_id,expires) values (${sha(s)}, ${uid}, now()+interval '7 days')`;
  const sec = APP_URL.startsWith("https") ? "; Secure" : "";
  return J({ ok: true }, 200, { "Set-Cookie": `bt=${s}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${sec}` });
}
const REVIEW_EMAIL = (Bun.env.REVIEW_EMAIL || "").toLowerCase(), REVIEW_CODE = Bun.env.REVIEW_CODE || "";
const legalPage = (title: string, body: string) => new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} - BarTally</title><style>body{font:16px/1.55 system-ui,sans-serif;max-width:720px;margin:0 auto;padding:24px 18px;color:#1c2733}h1{color:#1F3864}h2{color:#1F3864;margin-top:26px}a{color:#1B7F79}</style></head><body><h1>${title}</h1>${body}<p style="margin-top:30px;color:#5B6B7F;font-size:14px">BarTally is operated by JHB Enterprises LLC, San Mateo, California. Questions: <a href="mailto:${SUPPORT}">${SUPPORT}</a></p></body></html>`, { headers: { "Content-Type": "text/html; charset=utf-8" } });
const AI_NEED = "AI reading is off. Allow it when BarTally asks, or turn it on in Setup.";
const PRIVACY = `<p>Last updated November 27, 2026.</p><h2>What we collect</h2><p>Your email address (to sign you in), your bar's name, logo and counting places, the products, vendors, prices and counts you enter, and the photos or files you choose to upload for scanning or import.</p><h2>How we use it</h2><p>To run the app for your bar: sign-in, saving and syncing your inventory, and reading photos or files you upload.</p><h2>AI reading and your permission</h2><p>Some features use artificial intelligence from a third party, Anthropic PBC (the maker of Claude). Before anything is sent to Anthropic, the app asks for your permission. If you allow it, BarTally sends Anthropic only what the feature needs: the photo you choose (order notes, an invoice, a POS sales report or a picture of your shelves), the words of a voice count or a question you type, and your bar's product names and inventory numbers so the answer matches your list. Anthropic returns the products, quantities, prices or answer, which you review before saving. BarTally does not keep the photo after the result comes back. Under its commercial terms, Anthropic does not use this data to train its AI models, and it protects the data at least as well as this policy does. You can turn AI reading off at any time in Setup; the rest of the app keeps working, and you can enter everything by hand.</p><h2>Who sees it</h2><p>Only you, when signed in to your account. We do not sell your data and we do not show ads. Service providers that help us run BarTally process data only to provide the service and are required to protect it: Railway (hosting and database), Resend (sign-in emails) and Anthropic (AI reading, only with your permission).</p><h2>Keeping and deleting your data</h2><p>You can delete your account and all of your bar's data at any time inside the app (Setup, then Delete my account). Deleting is permanent. You can also email us to ask for deletion.</p><h2>Security</h2><p>Sign-in uses one-time emailed links. Data is sent over an encrypted connection.</p><h2>Children</h2><p>BarTally is for business use by adults and is not directed to children.</p><h2>Changes</h2><p>If this policy changes, the date above changes.</p>`;
const TERMS = `<p>Last updated November 27, 2026.</p><h2>Using BarTally</h2><p>BarTally helps bars count and track inventory. You are responsible for the accuracy of the numbers you enter and for your own business decisions. Counts, loss figures and AI suggestions are estimates and are not accounting, tax or legal advice.</p><h2>Your account</h2><p>Keep your email account secure; anyone who can open your sign-in email can open your bar. You may delete your account at any time.</p><h2>AI features</h2><p>Photo reading can make mistakes. Review everything before you save it.</p><h2>Subscriptions</h2><p>Paid plans, trials and prices are shown and managed on our website, not inside the mobile app. You can cancel on the website at any time.</p><h2>Availability</h2><p>We work to keep BarTally running but cannot promise it will always be available. Back up your data using the Backup tab.</p><h2>Limits</h2><p>To the extent the law allows, BarTally is provided as is, and our liability is limited to the amount you paid in the prior 12 months.</p>`;
const SUPPORTPG = `<p>Need help? Email <a href="mailto:${SUPPORT}">${SUPPORT}</a> and tell us your bar's name and what you were doing.</p><h2>Common questions</h2><p><b>I did not get the sign-in email.</b> Check spam. Links expire in 15 minutes; request a new one.</p><p><b>How do I add products fast?</b> In the app, open Setup and choose Import order notes (photo or Excel/CSV).</p><p><b>How do I turn AI reading on or off?</b> Tap your bar logo at the top left, then AI reading on/off.</p><p><b>How do I delete my account?</b> Setup, then Delete my account.</p>`;
const PUB = import.meta.dir + "/public/app/";
const MIME: Record<string, string> = { js: "text/javascript", css: "text/css", svg: "image/svg+xml", html: "text/html" };
const AIDAILY = Number(Bun.env.AI_DAILY_CAP || 150);
const BT_TYPES: [string, number][] = [...Object.entries(TYPES).map(([k, v]) => [k, v.servings] as [string, number]), ["Other", 1]];
const AF: any = Object.getPrototypeOf(async function () {}).constructor;
async function ai(barId: number, feature: string, content: any[], max = 4000, system = "") {
  if (!KEY) throw new Error("AI is not set up on the server yet.");
  const n = await db`select count(*)::int c from aiuse where bar_id=${barId} and ts>now()-interval '1 day'`;
  if (n[0].c >= AIDAILY) throw new Error("Daily AI limit reached. Try again tomorrow.");
  const r = await fetch("https://api.anthropic.com/v1/messages", { method: "POST", headers: { "x-api-key": KEY, "anthropic-version": "2023-06-01", "content-type": "application/json" }, body: JSON.stringify({ model: MODEL, max_tokens: max, ...(system ? { system } : {}), messages: [{ role: "user", content }] }) });
  const j: any = await r.json(); if (!r.ok) throw new Error(j.error?.message || "AI error");
  await db`insert into aiuse(bar_id,feature,in_tok,out_tok) values (${barId}, ${feature}, ${Number(j.usage?.input_tokens) || 0}, ${Number(j.usage?.output_tokens) || 0})`;
  return (j.content || []).map((c: any) => c.text || "").join("");
}
const jsonOf = (t: string) => JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1));
const imgPart = (data: string) => { const m = /^data:(image\/\w+);base64,(.+)$/.exec(data || ""); if (!m) throw new Error("Bad image"); return { type: "image", source: { type: "base64", media_type: m[1], data: m[2] } }; };
async function aiCount(bar: any, b: any) {
  const list = (b.products || []).map((p: any) => `${p.id} | ${p.type} | ${p.name}`).join("\n");
  const prompt = `You are helping count bar inventory for ${bar.name}, location "${clip(b.location, 60)}". Look at the photo and, for each product from the list that you can see, estimate how many bottles/units are visible. Use decimals for partly full bottles (0.5 = half full). Then, separately, give "est": your best estimate of ADDITIONAL bottles of that same product probably hidden from view (behind the front bottles, based on shelf depth, spacing and how the rows look), 0 if none are likely. Never put hidden bottles into "count". Only use ids from the list. Do not guess products you cannot read. Respond with ONLY JSON: {"items":[{"id":"p1","count":2,"est":1,"confidence":"high|medium|low","note":"short"}],"new":[{"name":"brand and product as printed on the label","type":"one of the allowed types","count":1,"confidence":"high|medium|low"}],"notes":"anything hard to see"}\n\nAlso list any bottles or products you can clearly read that are NOT in the product list under "new". Never repeat a product that is already in the list. Allowed types: ${(b.types || []).join(", ")}.\n\nProduct list (id | type | name):\n${list}`;
  const o = jsonOf(await ai(bar.id, "count", [imgPart(b.image), { type: "text", text: prompt }]));
  const ids = new Set((b.products || []).map((p: any) => p.id));
  o.items = (o.items || []).filter((i: any) => ids.has(i.id) && typeof i.count === "number" && i.count >= 0).map((i: any) => ({ ...i, est: typeof i.est === "number" && i.est > 0 ? Math.min(i.est, 50) : 0 }));
  o.new = (Array.isArray(o.new) ? o.new : []).filter((i: any) => i && typeof i.name === "string" && i.name.trim() && typeof i.count === "number" && i.count >= 0).slice(0, 40);
  return o;
}
async function aiInvoice(bar: any, b: any) {
  const ps = b.products || [];
  const list = ps.map((p: any) => `${p.id} | ${p.type} | ${p.name}`).join("\n"), vl = (b.vendors || []).map((v: any) => `${v.code} = ${v.name}`).join("; ");
  const prompt = `You are reading a vendor/distributor invoice for the bar/restaurant "${bar.name}". Extract the vendor and every liquor, wine, beer or mixer line item. For each line give the quantity in INDIVIDUAL bottles/units/kegs (if the invoice shows cases, multiply by the pack size, e.g. 2 cases of 12 = 24) and the wholesale cost for ONE bottle/unit after any discount (if the invoice shows a case price, divide by the pack size). If you cannot tell the pack size, assume the quantity is already bottles and say so in notes. Match each line to a product id from the product list when it is clearly the same product (same brand, same flavor; size differences are fine), otherwise use null. Skip taxes, fees, deposits and totals. Respond with ONLY JSON: {"vendor":{"name":"vendor name as printed"},"invoiceNo":"string or empty","date":"as printed or empty","lines":[{"description":"line text as printed","id":"p1 or null","qty":12,"unitCost":18.5,"type":"one of the allowed types"}],"notes":"anything uncertain"}\n\nExisting vendors (code = name): ${vl}\nAllowed types: ${(b.types || []).join(", ")}.\n\nProduct list (id | type | name):\n${list}`;
  const o = jsonOf(await ai(bar.id, "invoice", [imgPart(b.image), { type: "text", text: prompt }], 6000));
  const ids = new Set(ps.map((p: any) => p.id));
  o.lines = (Array.isArray(o.lines) ? o.lines : []).filter((l: any) => l && typeof l.qty === "number" && l.qty > 0).map((l: any) => ({ ...l, id: ids.has(l.id) ? l.id : null, unitCost: typeof l.unitCost === "number" ? l.unitCost : null })).slice(0, 150);
  return o;
}
const NOTE_PROMPT = "This is a handwritten reminder left by staff at a bar. Transcribe it exactly as written, keeping line breaks. Correct a word only when you are sure what was meant. Return only the text, with no quotes or comments. If nothing is readable, return nothing.";
async function aiPos(bar: any, b: any) {
  const k = b.kind;
  if (k === "boot") return { ok: true };
  if (k === "note") return { text: (await ai(bar.id, "note", [imgPart(b.image), { type: "text", text: NOTE_PROMPT }], 600)).trim() };
  const facts = JSON.stringify(b.facts || {}).slice(0, 60000);
  const sys = "You help a bar owner understand inventory numbers. Use only the facts given. Be brief, plain, friendly. Dollar amounts need two decimals. No markdown, no emoji.";
  if (k === "loss") return { text: await ai(bar.id, "loss", [{ type: "text", text: "Explain in a short paragraph or two where this bar is losing the most money and the most likely reasons (over-pouring, comps, waste, theft, miscounts, missing POS entries). End with two simple things to do this week.\n\nFacts:\n" + facts }], 900, sys) };
  if (k === "ask") return { text: await ai(bar.id, "ask", [{ type: "text", text: "Answer this question using only the facts. If the facts do not contain the answer, say so.\n\nQuestion: " + clip(b.q, 400) + "\n\nFacts:\n" + facts }], 900, sys) };
  if (k === "email") return { text: await ai(bar.id, "email", [{ type: "text", text: "Write a short email from the bar manager to the owner summarizing this inventory period: inventory value, biggest losses, what needs reordering. First line must be 'Subject: ...' then a blank line then the body.\n\nFacts:\n" + facts }], 1200, sys) };
  if (k === "voice") return { text: await ai(bar.id, "voice", [{ type: "text", text: `Someone counted bar stock out loud at location "${clip(b.facts?.location, 60)}". Turn what they said into counts. Match each spoken item to a product id from the list when it is clearly the same product, otherwise id null. Use decimals for partly full bottles (half = 0.5). Respond with ONLY JSON {"lines":[{"said":"words heard","id":"p1 or null","qty":2}]}.\n\nWhat they said:\n${clip(b.q, 4000)}\n\nProducts (id | name | type):\n${(b.facts?.products || []).join("\n")}` }], 2000) };
  const list = (b.products || []).map((p: any) => `${p.id} | ${p.type} | ${p.name}`).join("\n");
  const o = jsonOf(await ai(bar.id, "pos", [imgPart(b.image), { type: "text", text: `This is a photo of a POS item sales report for the bar "${bar.name}". Extract each item line with the quantity sold (servings, drinks or units sold). Match each line to a product id from the product list when it is clearly the same product, otherwise id null. Skip totals, taxes, tips and non-liquor lines. Respond with ONLY JSON {"lines":[{"description":"as printed","id":"p1 or null","qty":12}],"notes":"anything uncertain"}\n\nProduct list (id | type | name):\n${list}` }], 6000));
  const ids = new Set((b.products || []).map((p: any) => p.id));
  o.lines = (Array.isArray(o.lines) ? o.lines : []).filter((l: any) => l && typeof l.qty === "number" && l.qty >= 0).map((l: any) => ({ ...l, id: ids.has(l.id) ? l.id : null })).slice(0, 300);
  return o;
}
const jsStr = (o: unknown) => JSON.stringify(o).replace(/</g, "\\u003c");
const gzc = new Map<string, Uint8Array>();
const serveFile = async (name: string, req?: Request) => {
  const f = Bun.file(PUB + name); if (!(await f.exists())) return new Response("Not found", { status: 404 });
  const ext = name.split(".").pop() || "", et = '"' + f.size.toString(36) + "-" + Math.round(f.lastModified).toString(36) + '"';
  const h: Record<string, string> = { "Content-Type": (MIME[ext] || "application/octet-stream") + "; charset=utf-8", "Cache-Control": "no-cache", ETag: et, Vary: "Accept-Encoding" };
  if (req && req.headers.get("if-none-match") === et) return new Response(null, { status: 304, headers: h });
  if (req && /gzip/.test(req.headers.get("accept-encoding") || "") && /^(js|css|svg|html|json)$/.test(ext)) {
    let g = gzc.get(name + et); if (!g) { g = Bun.gzipSync(new Uint8Array(await f.arrayBuffer())); gzc.set(name + et, g); }
    return new Response(g, { headers: { ...h, "Content-Encoding": "gzip" } });
  }
  return new Response(f, { headers: h });
};
const social = socialRoutes({ db, sha, rnd, J, appUrl: APP_URL });
Bun.serve({
  port: PORT, maxRequestBodySize: 8e6,
  async fetch(req) {
    const u = new URL(req.url), p = u.pathname;
    try {
      if (p === "/api/health") return J({ ok: true });
      { const sr = await social(req, p, u); if (sr) return sr; }
      if ((p === "/" || p === "/index.html") && !u.search) {
        const su = await me(req), sb = su && await barOf(su.id);
        if (sb && (await db`select 1 from products where bar_id=${sb.id} limit 1`).length) return new Response(null, { status: 302, headers: { Location: "/app/", "Cache-Control": "no-store" } });
      }
      if (p === "/" || p === "/index.html") return new Response((await page.exists()) ? page : "BarTally", { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" } });

      if (p === "/api/auth/request" && req.method === "POST") {
        const email = clip((await req.json()).email, 254).toLowerCase();
        if (!okEmail(email)) return J({ error: "Enter a valid email address." }, 400);
        if (REVIEW_EMAIL && REVIEW_CODE && email === REVIEW_EMAIL) return J({ ok: true });
        const n = await db`select count(*)::int c from logins where email=${email} and created>now()-interval '1 hour'`;
        if (n[0].c >= 5) return J({ error: "Too many requests. Try again in an hour." }, 429);
        const t = rnd();
        await db`insert into logins(hash,email,expires) values (${sha(t)}, ${email}, now()+interval '15 minutes')`;
        const code = String(100000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 900000));
        await db`insert into logins(hash,email,expires) values (${sha("code:" + email + ":" + code)}, ${email}, now()+interval '15 minutes')`;
        const dev = await sendLink(email, APP_URL + "/auth/verify?token=" + t, code);
        return J({ ok: true, ...(dev ? { devLink: dev, devCode: code } : {}) });
      }
      if (p === "/auth/verify") {
        const t = u.searchParams.get("token") || "";
        const r = await db`update logins set used=true where hash=${sha(t)} and used=false and expires>now() returning email`;
        if (!r.length) return new Response("This sign-in link has expired or was already used. Go back and request a new one.", { status: 400 });
        const e = r[0].email;
        await db`insert into users(email) values (${e}) on conflict do nothing`;
        const uid = (await db`select id from users where email=${e}`)[0].id, s = rnd();
        await db`insert into sessions(hash,user_id,expires) values (${sha(s)}, ${uid}, now()+interval '60 days')`;
        const sec = APP_URL.startsWith("https") ? "; Secure" : "";
        return new Response(null, { status: 302, headers: { Location: "/", "Set-Cookie": `bt=${s}; Path=/; HttpOnly; SameSite=Lax; Max-Age=5184000${sec}` } });
      }

      if (p === "/consent.js") return serveFile("consent.js", req);
      if (p === "/privacy") return legalPage("Privacy Policy", PRIVACY);
      if (p === "/terms") return legalPage("Terms of Use", TERMS);
      if (p === "/support") return legalPage("Support", SUPPORTPG);
      if (p === "/api/auth/review" && req.method === "POST") {
        if (!REVIEW_EMAIL || !REVIEW_CODE) return J({ error: "Not available." }, 404);
        const b = await req.json(), e = clip(b.email, 254).toLowerCase(), c = String(b.code || "");
        const n = await db`select count(*)::int c from logins where email=${"review:" + REVIEW_EMAIL} and created>now()-interval '1 hour'`;
        if (n[0].c >= 30) return J({ error: "Too many tries." }, 429);
        await db`insert into logins(hash,email,expires,used) values (${sha(rnd())}, ${"review:" + REVIEW_EMAIL}, now(), true)`;
        if (e !== REVIEW_EMAIL || c !== REVIEW_CODE) return J({ error: "That email or code is not right." }, 401);
        return reviewLogin(e);
      }
      if (p === "/api/auth/code" && req.method === "POST") {
        const b = await req.json(), email = clip(b.email, 254).toLowerCase(), code = String(b.code || "").replace(/\D/g, "");
        const f = (codeFails.get(email) || []).filter((t) => Date.now() - t < 15 * 60 * 1000);
        if (f.length >= 6) return J({ error: "Too many wrong codes. Request a new one in 15 minutes." }, 429);
        if (REVIEW_EMAIL && REVIEW_CODE && email === REVIEW_EMAIL) {
          if (code === REVIEW_CODE.replace(/\D/g, "")) return reviewLogin(email);
          f.push(Date.now()); codeFails.set(email, f); return J({ error: "That code is not right or has expired." }, 401);
        }
        const r = await db`update logins set used=true where hash=${sha("code:" + email + ":" + code)} and used=false and expires>now() returning email`;
        if (!r.length) { f.push(Date.now()); codeFails.set(email, f); return J({ error: "That code is not right or has expired." }, 401); }
        await db`insert into users(email) values (${email}) on conflict do nothing`;
        const uid = (await db`select id from users where email=${email}`)[0].id, s2 = rnd();
        await db`insert into sessions(hash,user_id,expires) values (${sha(s2)}, ${uid}, now()+interval '60 days')`;
        const sec = APP_URL.startsWith("https") ? "; Secure" : "";
        return J({ ok: true }, 200, { "Set-Cookie": `bt=${s2}; Path=/; HttpOnly; SameSite=Lax; Max-Age=5184000${sec}` });
      }
      if (p === "/api/auth/logout" && req.method === "POST") {
        const t = cookie(req, "bt"); if (t) await db`delete from sessions where hash=${sha(t)}`;
        return J({ ok: true }, 200, { "Set-Cookie": "bt=; Path=/; Max-Age=0" });
      }

      if (p === "/app") return Response.redirect(APP_URL + "/app/", 302);
      if (p.startsWith("/app/")) {
        const rest = p.slice(5);
        if (["app.js", "style.css", "sw.js", "icon.svg", "pos.js", "sync.js", "bt.js", "consent.js"].includes(rest)) return serveFile(rest, req);
        const user = await me(req);
        if (!user) return rest === "" ? Response.redirect(APP_URL + "/", 302) : J({ error: "Sign in required" }, 401);
        const bar = await barOf(user.id);
        if (!bar) return rest === "" ? Response.redirect(APP_URL + "/", 302) : J({ error: "Set up your bar first." }, 400);
        if (rest === "" || rest === "index.html") {
          const pend = await db`select id, type, name, vendor, cost, retail, par from products where bar_id=${bar.id} and taken=false order by id`;
          const bt = { id: bar.id, name: bar.name, email: user.email, types: BT_TYPES, locations: bar.locations, pending: pend.map((x: any) => ({ id: x.id, type: x.type, name: x.name, vendor: x.vendor || "", cost: x.cost == null ? null : Number(x.cost), retail: x.retail == null ? null : Number(x.retail), par: x.par == null ? null : Number(x.par) })) };
          const html = (await Bun.file(PUB + "index.html").text()).replace("<!--BT-->", "<script>window.BT=" + jsStr(bt) + "</script>").replace("<title>BarTally</title>", "<title>" + bar.name.replace(/[<>&"]/g, "") + " Inventory</title>");
          return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" } });
        }
        if (rest === "logo.png") {
          const m = /^data:(image\/\w+);base64,(.+)$/.exec(bar.logo || "");
          return m ? new Response(Buffer.from(m[2], "base64"), { headers: { "Content-Type": m[1], "Cache-Control": "no-cache" } }) : new Response("", { status: 404 });
        }
        if (rest === "manifest.json") return J({ name: bar.name + " Inventory", short_name: bar.name.slice(0, 20), start_url: "/app/", scope: "/app/", display: "standalone", background_color: "#1F3864", theme_color: "#1F3864", icons: [{ src: bar.logo ? "logo.png" : "icon.svg", sizes: "any", type: bar.logo ? "image/png" : "image/svg+xml", purpose: "any" }] });
        if (rest === "api/taken" && req.method === "POST") {
          const ids = ((await req.json()).ids || []).map(Number).filter((n: number) => n > 0).slice(0, 2000);
          for (const id of ids) await db`update products set taken=true where id=${id} and bar_id=${bar.id}`;
          return J({ ok: true });
        }
        if (["api/count", "api/invoice", "api/pos"].includes(rest) && req.method === "POST") {
          const b = await req.json();
          if (!user.ai_ok && !(rest === "api/pos" && b.kind === "boot")) return J({ error: AI_NEED, needAiConsent: true }, 403);
          try {
            if (rest === "api/count") return J(await aiCount(bar, b));
            if (rest === "api/invoice") return J(await aiInvoice(bar, b));
            return J(await aiPos(bar, b));
          } catch (e: any) { return J({ error: e.message || "Could not read that." }, 500); }
        }
        if (rest.startsWith("api/shared/") && ["GET", "POST"].includes(req.method)) {
          const parse = (d: any) => (typeof d === "string" ? JSON.parse(d) : d);
          const getRow = () => db`select ver, data from shared where bar_id=${bar.id}`;
          if (req.method === "GET") {
            const r = await getRow(); if (!r.length) return J({ ver: 0 });
            if (Number(u.searchParams.get("v")) === Number(r[0].ver)) return J({ ver: r[0].ver });
            return J({ ver: r[0].ver, data: parse(r[0].data) });
          }
          const b = await req.json(), v = Number(b.ver) || 0;
          if (!b.data || typeof b.data !== "object") return J({ error: "No data" }, 400);
          const txt = JSON.stringify(b.data);
          let ok: any[] = [];
          if (v === 0) ok = await db`insert into shared(bar_id,ver,data) values (${bar.id}, 1, ${txt}::jsonb) on conflict do nothing returning ver`;
          else ok = await db`update shared set ver=ver+1, data=${txt}::jsonb, updated=now() where bar_id=${bar.id} and ver=${v} returning ver`;
          if (!ok.length) { const c = await getRow(); return J({ error: "Out of date", ver: c.length ? c[0].ver : 0 }, 409); }
          try {
            const h = String(Bun.hash(txt)), last = await db`select hash, ts from backups where bar_id=${bar.id} order by id desc limit 1`;
            if (!last.length || (last[0].hash !== h && Date.now() - new Date(last[0].ts).getTime() > 20 * 60 * 1000)) {
              await db`insert into backups(bar_id,hash,bytes,data) values (${bar.id}, ${h}, ${txt.length}, ${txt}::jsonb)`;
              await db`delete from backups where bar_id=${bar.id} and id not in (select id from backups where bar_id=${bar.id} order by id desc limit 40)`;
            }
          } catch (e) {}
          return J({ ok: true, ver: ok[0].ver });
        }
        return new Response("Not found", { status: 404 });
      }

      const user = await me(req);
      if (!user) return J({ error: "Sign in required" }, 401);

      if (p === "/api/ai/consent") {
        if (req.method === "POST") {
          const allow = (await req.json()).allow === true;
          await db`update users set ai_ok=${allow ? new Date() : null} where id=${user.id}`;
          return J({ ok: allow });
        }
        return J({ ok: !!user.ai_ok });
      }
      if (p === "/api/account/delete" && req.method === "POST") {
        if ((await req.json()).confirm !== "DELETE") return J({ error: "Type DELETE to confirm." }, 400);
        const bars = await db`select b.id from members m join bars b on b.id=m.bar_id where m.user_id=${user.id} and m.role='owner'`;
        for (const b of bars) { await db`delete from backups where bar_id=${b.id}`; await db`delete from aiuse where bar_id=${b.id}`; await db`delete from bars where id=${b.id}`; }
        await db`delete from members where user_id=${user.id}`;
        await db`delete from sessions where user_id=${user.id}`;
        await db`delete from logins where email=${user.email}`;
        await db`delete from users where id=${user.id}`;
        return J({ ok: true }, 200, { "Set-Cookie": "bt=; Path=/; Max-Age=0" });
      }
      if (p === "/api/state") {
        const bar = await barOf(user.id);
        const products = bar ? await db`select id, type, name, vendor, cost, retail, par from products where bar_id=${bar.id} order by type, name` : [];
        const cr = bar ? await db`select product_id, loc, qty from counts where bar_id=${bar.id}` : [], counts: Record<string, Record<string, number>> = {};
        for (const c of cr) (counts[c.product_id] = counts[c.product_id] || {})[c.loc] = Number(c.qty);
        return J({ user, bar, products, counts, types: TYPES, starter: STARTER.map(([name, type]) => ({ name, type })) });
      }
      if (p === "/api/bar" && req.method === "POST") {
        if (await barOf(user.id)) return J({ error: "You already have a bar." }, 400);
        const b = await req.json(), name = clip(b.name, 80);
        if (!name) return J({ error: "Enter your bar's name." }, 400);
        const locs = cleanLocs(b.locations);
        if (!locs.length) return J({ error: "Add at least one counting location." }, 400);
        const bar = (await db`insert into bars(name,logo,locations) values (${name}, ${cleanLogo(b.logo)}, ${JSON.stringify(locs)}::jsonb) returning id`)[0];
        await db`insert into members(bar_id,user_id,role) values (${bar.id}, ${user.id}, 'owner')`;
        return J({ ok: true });
      }
      const bar = await barOf(user.id);
      if (!bar) return J({ error: "Set up your bar first." }, 400);
      const owner = bar.role === "owner";

      if (p === "/api/bar" && req.method === "PUT") {
        if (!owner) return J({ error: "Only the owner can change this." }, 403);
        const b = await req.json(), name = clip(b.name, 80) || bar.name, locs = cleanLocs(b.locations);
        const logo = "logo" in b ? cleanLogo(b.logo) : bar.logo;
        await db`update bars set name=${name}, logo=${logo}, locations=${JSON.stringify(locs.length ? locs : bar.locations)}::jsonb where id=${bar.id}`;
        return J({ ok: true });
      }
      if (p === "/api/products" && req.method === "POST") {
        if (!owner) return J({ error: "Only the owner can add products." }, 403);
        const b = await req.json(), list = (Array.isArray(b.items) ? b.items : [b]).slice(0, 1000).map(cleanProd).filter((x) => x.name);
        if (!list.length) return J({ error: "Nothing to add." }, 400);
        const have = new Map((await db`select id, lower(name) n from products where bar_id=${bar.id}`).map((r: any) => [r.n, r.id]));
        let added = 0, updated = 0;
        for (const x of list) {
          const k = x.name.toLowerCase(), id = have.get(k);
          if (id) {
            if (x.vendor || x.cost != null) { await db`update products set vendor=coalesce(nullif(${x.vendor},''), vendor), cost=coalesce(${x.cost}, cost), taken=false where id=${id} and bar_id=${bar.id}`; updated++; }
            continue;
          }
          const r = await db`insert into products(bar_id,type,name,vendor,cost,retail,par) values (${bar.id}, ${x.type}, ${x.name}, ${x.vendor}, ${x.cost}, ${x.retail}, ${x.par}) returning id`;
          have.set(k, r[0].id); added++;
        }
        return J({ ok: true, added, updated, skipped: list.length - added - updated });
      }
      if (p === "/api/counts" && req.method === "PUT") {
        const b = await req.json(), cells = (Array.isArray(b.cells) ? b.cells : []).slice(0, 2000), nloc = (bar.locations || []).length;
        const ids = new Set((await db`select id from products where bar_id=${bar.id}`).map((r: any) => r.id));
        for (const c of cells) {
          const pid = Number(c.pid), loc = Number(c.loc), q = c.qty === null || c.qty === "" ? null : Number(c.qty);
          if (!ids.has(pid) || !(loc >= 0 && loc < nloc) || (q !== null && !(q >= 0 && q < 100000))) continue;
          if (q === null) await db`delete from counts where bar_id=${bar.id} and product_id=${pid} and loc=${loc}`;
          else await db`insert into counts(bar_id,product_id,loc,qty) values (${bar.id}, ${pid}, ${loc}, ${Math.round(q * 100) / 100}) on conflict (bar_id,product_id,loc) do update set qty=excluded.qty, updated=now()`;
        }
        return J({ ok: true });
      }
      if (p === "/api/ai/classify" && req.method === "POST") {
        const b = await req.json(); const items = (Array.isArray(b.items) ? b.items : []).slice(0, 500);
        return J({ items: await classify(items, !!user.ai_ok) });
      }
      if (p === "/api/ai/scan" && req.method === "POST") {
        const b = await req.json(), mm = /^data:(image\/(?:png|jpeg|webp));base64,(.+)$/.exec(b.image || "");
        if (!user.ai_ok) return J({ error: AI_NEED, needAiConsent: true }, 403);
        if (!mm) return J({ error: "That photo could not be read." }, 400);
        const what = b.kind === "shelf" ? "a photo of bottles or kegs on a bar shelf. List each distinct product you can identify by its label" : "a photo of order notes, an invoice or a price list from a liquor distributor. List every product line. Capture the vendor or distributor name and the wholesale price per bottle, case or keg exactly as shown";
        try {
          const r = await claude([{ type: "image", source: { type: "base64", media_type: mm[1], data: mm[2] } }, { type: "text", text: `This is ${what}. Return only JSON {"vendor":string,"items":[{"name":string,"type":string,"vendor":string,"cost":number|null,"confidence":"high|medium|low","note":string}]}. type must be one of: ${TYPE_LIST}, Other. Use the same vendor for lines under one vendor heading. cost is a plain number, no currency symbol; null if not shown. Put anything unclear in note. Do not invent products or prices.` }]);
          const items = (r.items || []).slice(0, 300).map((x: any) => ({ ...cleanProd({ ...x, vendor: x.vendor || r.vendor }), type: fixType(x.type), confidence: ["high", "medium", "low"].includes(x.confidence) ? x.confidence : "medium", note: clip(x.note, 120) }));
          return J({ items });
        } catch (e: any) { return J({ error: e.message || "Could not read that photo." }, 502); }
      }
      const m = /^\/api\/products\/(\d+)$/.exec(p);
      if (m && req.method === "PUT") {
        if (!owner) return J({ error: "Only the owner can change products." }, 403);
        const x = cleanProd(await req.json());
        await db`update products set type=${x.type}, name=${x.name}, vendor=${x.vendor}, cost=${x.cost}, retail=${x.retail}, par=${x.par} where id=${Number(m[1])} and bar_id=${bar.id}`;
        return J({ ok: true });
      }
      if (m && req.method === "DELETE") {
        if (!owner) return J({ error: "Only the owner can remove products." }, 403);
        await db`delete from products where id=${Number(m[1])} and bar_id=${bar.id}`;
        return J({ ok: true });
      }
    } catch (e: any) { console.error(e); return J({ error: "Something went wrong. Try again." }, 500); }
    return J({ error: "Not found" }, 404);
  },
});
console.log("BarTally listening on " + PORT);
