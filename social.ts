// Sign in with Google and Sign in with Apple.
// Website: normal redirect sign-in, then a session cookie.
// Phone app (1.1+): sign-in opens in the phone's secure browser sheet (or the native Apple sheet on iPhone);
// the server then hands the app a one-time code that the app's web view trades for its own session cookie.
type Ctx = { db: any; sha: (s: string) => string; rnd: () => string; J: (o: unknown, s?: number, h?: Record<string, string>) => Response; appUrl: string };

const GOOGLE_ID = Bun.env.GOOGLE_CLIENT_ID || "", GOOGLE_SECRET = Bun.env.GOOGLE_CLIENT_SECRET || "";
const APPLE_TEAM = Bun.env.APPLE_TEAM_ID || "", APPLE_SERVICE = Bun.env.APPLE_SERVICES_ID || "", APPLE_KEY_ID = Bun.env.APPLE_KEY_ID || "";
const APPLE_PK = (Bun.env.APPLE_PRIVATE_KEY || "").replace(/\\n/g, "\n");
const APPLE_BUNDLE = Bun.env.APPLE_BUNDLE_ID || "ai.nearune.bartally";
const APP_SCHEME = "bartally://auth";

export const providers = () => ({ google: !!(GOOGLE_ID && GOOGLE_SECRET), apple: !!(APPLE_TEAM && APPLE_SERVICE && APPLE_KEY_ID && APPLE_PK), appleNative: !!APPLE_BUNDLE });

const b64u = (b: ArrayBuffer | Uint8Array | string) => Buffer.from(typeof b === "string" ? b : b instanceof Uint8Array ? b : new Uint8Array(b)).toString("base64url");
const claims = (jwt: string) => JSON.parse(Buffer.from(String(jwt).split(".")[1] || "", "base64url").toString("utf8"));

async function appleSecret() {
  const pem = APPLE_PK.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const key = await crypto.subtle.importKey("pkcs8", Buffer.from(pem, "base64"), { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: "ES256", kid: APPLE_KEY_ID })), body = b64u(JSON.stringify({ iss: APPLE_TEAM, iat: now, exp: now + 300, aud: "https://appleid.apple.com", sub: APPLE_SERVICE }));
  const sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, key, new TextEncoder().encode(head + "." + body));
  return head + "." + body + "." + b64u(sig);
}

let jwks: { at: number; keys: any[] } = { at: 0, keys: [] };
async function verifyApple(token: string, aud: string) {
  const [h, p, s] = String(token).split(".");
  if (!h || !p || !s) throw new Error("Bad Apple token");
  const head = JSON.parse(Buffer.from(h, "base64url").toString("utf8"));
  if (Date.now() - jwks.at > 3600e3 || !jwks.keys.some((k) => k.kid === head.kid)) { const r = await fetch("https://appleid.apple.com/auth/keys"); jwks = { at: Date.now(), keys: ((await r.json()) as any).keys || [] }; }
  const jwk = jwks.keys.find((k) => k.kid === head.kid);
  if (!jwk) throw new Error("Unknown Apple key");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, Buffer.from(s, "base64url"), new TextEncoder().encode(h + "." + p));
  const c = claims(token);
  if (!ok || c.iss !== "https://appleid.apple.com" || c.aud !== aud || c.exp * 1000 < Date.now()) throw new Error("Apple sign-in could not be verified");
  return c;
}

export function socialRoutes(x: Ctx) {
  const { db, sha, rnd, J } = x;
  const sec = x.appUrl.startsWith("https") ? "; Secure" : "";
  const page = (msg: string, status = 400) => new Response(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font:16px system-ui;max-width:460px;margin:12vh auto;padding:0 18px;color:#1c2733"><h2 style="color:#1F3864">Sign-in did not finish</h2><p>${msg}</p><p><a href="/" style="color:#1B7F79">Back to BarTally</a></p></body>`, { status, headers: { "Content-Type": "text/html; charset=utf-8" } });

  async function saveState(ret: string) { const st = rnd(); await db`insert into logins(hash,email,expires) values (${sha("st:" + st)}, ${ret === "app" ? "app" : "web"}, now()+interval '10 minutes')`; return st; }
  async function takeState(st: string) { const r = await db`update logins set used=true where hash=${sha("st:" + st)} and used=false and expires>now() returning email`; return r.length ? r[0].email : null; }

  async function userFor(provider: "google" | "apple", sub: string, email: string) {
    const col = provider === "google" ? "google_sub" : "apple_sub";
    let u = provider === "google" ? await db`select id from users where google_sub=${sub}` : await db`select id from users where apple_sub=${sub}`;
    if (!u.length) {
      if (!email) throw new Error("No email address came back from " + (provider === "google" ? "Google" : "Apple") + ".");
      await db`insert into users(email) values (${email}) on conflict do nothing`;
      u = await db`select id from users where email=${email}`;
      if (provider === "google") await db`update users set google_sub=${sub} where id=${u[0].id}`; else await db`update users set apple_sub=${sub} where id=${u[0].id}`;
    }
    void col; return u[0].id as number;
  }
  async function session(uid: number) { const s = rnd(); await db`insert into sessions(hash,user_id,expires) values (${sha(s)}, ${uid}, now()+interval '60 days')`; return `bt=${s}; Path=/; HttpOnly; SameSite=Lax; Max-Age=5184000${sec}`; }
  async function handoff(uid: number) { const c = rnd(); await db`insert into logins(hash,email,expires) values (${sha("ho:" + c)}, ${String(uid)}, now()+interval '3 minutes')`; return c; }
  async function finish(uid: number, ret: string) {
    if (ret === "app") return Response.redirect(APP_SCHEME + "?code=" + encodeURIComponent(await handoff(uid)), 302);
    return new Response(null, { status: 302, headers: { Location: "/", "Set-Cookie": await session(uid) } });
  }

  return async function (req: Request, p: string, u: URL): Promise<Response | null> {
    if (p === "/api/auth/providers") return J(providers());

    if (p === "/auth/handoff") {
      const r = await db`update logins set used=true where hash=${sha("ho:" + (u.searchParams.get("code") || ""))} and used=false and expires>now() returning email`;
      if (!r.length) return page("This sign-in has expired. Please try again.");
      return new Response(null, { status: 302, headers: { Location: "/", "Set-Cookie": await session(Number(r[0].email)) } });
    }

    if (p === "/auth/google") {
      if (!providers().google) return page("Google sign-in is not set up yet.", 404);
      const st = await saveState(u.searchParams.get("ret") || "web");
      const q = new URLSearchParams({ client_id: GOOGLE_ID, redirect_uri: x.appUrl + "/auth/google/callback", response_type: "code", scope: "openid email profile", state: st, prompt: "select_account" });
      return Response.redirect("https://accounts.google.com/o/oauth2/v2/auth?" + q, 302);
    }
    if (p === "/auth/google/callback") {
      try {
        const ret = await takeState(u.searchParams.get("state") || "");
        if (!ret) return page("This sign-in link has expired. Please try again.");
        if (!u.searchParams.get("code")) return page("Google sign-in was cancelled.");
        const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ code: u.searchParams.get("code") || "", client_id: GOOGLE_ID, client_secret: GOOGLE_SECRET, redirect_uri: x.appUrl + "/auth/google/callback", grant_type: "authorization_code" }) });
        const j: any = await r.json(); if (!r.ok || !j.id_token) throw new Error(j.error_description || "Google did not confirm the sign-in.");
        const c = claims(j.id_token); // received directly from Google over TLS
        if (c.aud !== GOOGLE_ID || !/accounts\.google\.com$/.test(c.iss) || !c.email || c.email_verified === false) throw new Error("Google did not confirm this email address.");
        return finish(await userFor("google", String(c.sub), String(c.email).toLowerCase()), ret);
      } catch (e: any) { return page(e.message || "Google sign-in failed."); }
    }

    if (p === "/auth/apple") {
      if (!providers().apple) return page("Apple sign-in is not set up yet.", 404);
      const st = await saveState(u.searchParams.get("ret") || "web");
      const q = new URLSearchParams({ client_id: APPLE_SERVICE, redirect_uri: x.appUrl + "/auth/apple/callback", response_type: "code", response_mode: "form_post", scope: "name email", state: st });
      return Response.redirect("https://appleid.apple.com/auth/authorize?" + q, 302);
    }
    if (p === "/auth/apple/callback" && req.method === "POST") {
      try {
        const f = await req.formData();
        const ret = await takeState(String(f.get("state") || ""));
        if (!ret) return page("This sign-in link has expired. Please try again.");
        if (!f.get("code")) return page("Apple sign-in was cancelled.");
        const r = await fetch("https://appleid.apple.com/auth/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ client_id: APPLE_SERVICE, client_secret: await appleSecret(), code: String(f.get("code")), grant_type: "authorization_code", redirect_uri: x.appUrl + "/auth/apple/callback" }) });
        const j: any = await r.json(); if (!r.ok || !j.id_token) throw new Error(j.error || "Apple did not confirm the sign-in.");
        const c = claims(j.id_token); // received directly from Apple over TLS
        if (c.aud !== APPLE_SERVICE || c.iss !== "https://appleid.apple.com") throw new Error("Apple did not confirm the sign-in.");
        return finish(await userFor("apple", String(c.sub), String(c.email || "").toLowerCase()), ret);
      } catch (e: any) { return page(e.message || "Apple sign-in failed."); }
    }

    if (p === "/api/auth/apple-native" && req.method === "POST") {
      try {
        const b: any = await req.json();
        const c = await verifyApple(String(b.identityToken || ""), APPLE_BUNDLE);
        return J({ handoff: await handoff(await userFor("apple", String(c.sub), String(c.email || "").toLowerCase())) });
      } catch (e: any) { return J({ error: "Apple sign-in could not be confirmed. Please try again." }, 401); }
    }
    return null;
  };
}
