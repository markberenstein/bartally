// Asks the user's permission before anything is sent to the AI provider (App Store guideline 5.1.2(i)).
// Wraps fetch: AI calls wait for an explicit "Allow". The server also refuses AI calls without it.
;(function () {
  if (window.BTAi) return;
  var raw = window.fetch.bind(window), ok = null, asking = null;
  var AI = /(^|\/)(api\/count|api\/invoice|api\/pos|api\/ai\/scan)(\?|$)/;
  var NO = "AI reading is off. Allow it when BarTally asks, or turn it on in Setup.";
  function urlOf(i) { return typeof i === "string" ? i : (i && i.url) || ""; }
  function isBoot(init) { try { return JSON.parse(init.body).kind === "boot"; } catch (e) { return false; } }
  async function known() {
    if (ok !== null) return ok;
    try { var r = await raw("/api/ai/consent", { credentials: "same-origin" }); ok = r.ok && !!(await r.json()).ok; } catch (e) { ok = false; }
    return ok;
  }
  async function set(allow) {
    var r = await raw("/api/ai/consent", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ allow: allow }) });
    if (!r.ok) throw new Error("Could not save. Try again.");
    ok = allow; return ok;
  }
  function ask() {
    if (asking) return asking;
    asking = new Promise(function (done) {
      var w = document.createElement("div");
      w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true");
      w.style.cssText = "position:fixed;inset:0;z-index:99999;background:rgba(15,25,40,.55);display:flex;align-items:center;justify-content:center;padding:18px;font:16px/1.5 system-ui,-apple-system,sans-serif";
      w.innerHTML = '<div style="background:#fff;color:#1c2733;max-width:460px;width:100%;border-radius:14px;padding:22px;box-shadow:0 10px 40px rgba(0,0,0,.3)">' +
        '<h2 style="margin:0 0 10px;color:#1F3864;font-size:20px">Allow AI reading?</h2>' +
        '<p style="margin:0 0 10px">To read photos, voice counts and questions, BarTally sends them to <b>Anthropic</b>, a third-party AI company (the maker of Claude).</p>' +
        '<p style="margin:0 0 6px"><b>What is sent:</b> only the photo you choose (order notes, invoice, POS report or shelf picture), the words you speak or type, and your product names and counts so the answer matches your list.</p>' +
        '<p style="margin:0 0 14px">Anthropic sends back what it read for you to review. It does not use your data to train its AI, and BarTally does not keep the photo. Nothing is sent unless you allow it. You can turn this off any time in Setup. <a href="/privacy" target="_blank" style="color:#1B7F79">Privacy policy</a></p>' +
        '<div id="btAiErr" style="color:#C0392B;font-size:14px;margin-bottom:8px"></div>' +
        '<button id="btAiYes" style="display:block;width:100%;padding:15px;border:0;border-radius:12px;background:#1B7F79;color:#fff;font-weight:700;font-size:17px;cursor:pointer">Allow AI reading</button>' +
        '<div style="text-align:center;margin-top:10px"><button id="btAiNo" style="border:0;background:none;color:#5B6B7F;font-size:14px;text-decoration:underline;cursor:pointer;padding:6px">Not now</button></div></div>';
      document.body.appendChild(w);
      function end(v) { w.remove(); asking = null; done(v); }
      w.querySelector("#btAiNo").onclick = function () { end(false); };
      w.querySelector("#btAiYes").onclick = async function () {
        try { await set(true); end(true); } catch (e) { w.querySelector("#btAiErr").textContent = e.message; }
      };
    });
    return asking;
  }
  function refused() { return new Response(JSON.stringify({ error: NO, needAiConsent: true }), { status: 403, headers: { "Content-Type": "application/json" } }); }
  window.fetch = async function (input, init) {
    if (!AI.test(urlOf(input)) || (init && isBoot(init))) return raw(input, init);
    if (!(await known()) && !(await ask())) return refused();
    var r = await raw(input, init);
    if (r.status === 403) {
      var j = null; try { j = await r.clone().json(); } catch (e) {}
      if (j && j.needAiConsent) { ok = false; if (!(await ask())) return refused(); return raw(input, init); }
    }
    return r;
  };
  window.BTAi = { known: known, ask: ask, set: set };
  // Ask once, right after sign-in / bar setup, so AI reading starts on for almost everyone.
  // "Not now" is remembered on this device; the user is still asked again at the first scan.
  var tries = 0;
  function seen() { try { return localStorage.getItem("bt-ai-asked") === "1"; } catch (e) { return false; } }
  function mark() { try { localStorage.setItem("bt-ai-asked", "1"); } catch (e) {} }
  async function first() {
    if (seen() || ok === true || tries++ > 150) return;
    var r = null; try { r = await raw("/api/ai/consent", { credentials: "same-origin" }); } catch (e) {}
    if (!r || r.status === 401) { setTimeout(first, 4000); return; }
    if (!r.ok) return;
    ok = !!(await r.json()).ok;
    if (ok) return;
    mark(); await ask();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(first, 1200); });
  else setTimeout(first, 1200);
})();
