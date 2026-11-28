# Rebuild BarTally from Justin's apps

Justin's apps are the leader. To refresh BarTally after a change:
1. Put the latest Justin sources in /tmp/fork (app.js, style.css, icon.svg, sw.js) and /tmp/barapp/baseline (APPJS.js, RPTJS.js, POSJS.js).
2. Run rebuild_from_justin.py (applies the BarTally patches: single bar, per-bar saving, pending products, no Justin data).
3. Rebuild public/app/sync.js = tools/sync2_head.js + RPTJS.js + patched APPJS (see rebuild script output /tmp/apjs_patched.js).
4. Test locally, commit, push. Railway redeploys.

Note: Justin's master app appends a "no Undo/Redo buttons" style to /sync.js (NOUNDO in the inventory-master function).
BarTally has the same rule in public/app/sync.js (the /*noundo*/ block). Keep it when rebuilding sync.js from Justin's APPJS.
