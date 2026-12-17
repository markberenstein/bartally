# Rebuild BarTally from Justin's apps

Justin's apps are the leader. To refresh BarTally after a change:
1. Put the latest Justin sources in /tmp/fork (app.js, style.css, icon.svg, sw.js) and /tmp/barapp/baseline (APPJS.js, RPTJS.js, POSJS.js).
2. Run rebuild_from_justin.py (applies the BarTally patches: single bar, per-bar saving, pending products, no Justin data).
3. Rebuild public/app/sync.js = tools/sync2_head.js + RPTJS.js + patched APPJS (see rebuild script output /tmp/apjs_patched.js).
4. Test locally, commit, push. Railway redeploys.

Note: Justin's master app appends NOUNDO to /sync.js (inventory-master function): hides the header Undo/Redo buttons and adds Undo/Redo to the Print Sheet keypad.
BarTally has the same code in public/app/sync.js (the /*noundo*/ and /*padundo*/ blocks). Keep it when rebuilding sync.js from Justin's APPJS.

Justin's logo menu (JMENU in the inventory-master function) is kept in tools/justin-logo-menu.js. BarTally has its own menu in public/app/bt.js.

Sticky reminders: tools/sticky.js is the shared copy. BarTally appends it to public/app/sync.js; Justin's master appends it (STICKY) to /sync.js with __MB__ replaced by the master address.

## phonefit (Print Sheet on phones)
- BarTally: appended to public/app/sync.js as /*phonefit*/ (copy in tools/phonefit.js).
- Justin's apps: tools/phonefit-justin.js (same code, skips Slice). It is appended to the end of the
  inventory-master STICKYJS variable, after sticky.js, so it ships in inventory-master's /sync.js
  without a code change. To update sticky or phonefit, set STICKYJS = sticky.js + "\n" + phonefit-justin.js.

## wkinv (Justin's apps only)
tools/wkinv-justin.js adds Weekly Inventory 1-3 columns to the Master Sheet and its Excel backup sheet (read-only, the Print Sheet
total for Week 1/2/3). Appended after phonefit in inventory-master's STICKYJS:
STICKYJS = sticky.js + "\n" + phonefit-justin.js + "\n" + wkinv-justin.js
Also hides Week 4 from the Inventory period menu (shown only if a device is already on Week 4).

## mfit (Master Sheet on phones)
tools/mfit.js: BarTally appends it to public/app/sync.js; Justin gets it at the end of STICKYJS (after wkinv).
Justin copy: tools/mfit-justin.js (J=true: top of Master Sheet scrolls away at all screen sizes).

## ordcol (Justin only)
tools/ordcol-justin.js: Order box after each location count on the Print Sheet (current period, per location) and after Weekly Inventory 1-3 and Inventory Period End on the Master Sheet (per period). Stored in t.ordx[period][productId][loc|all]. Current-period checks join the Reorder list; Order columns in the Excel backup. Appended after mfit in STICKYJS.
pdfinv.js: Scan invoice accepts a multi-page PDF (pdf.js from jsdelivr). Same block for Justin apps (RPTJS) and BarTally (bt.js).
hbar-justin.js (in STICKYJS6 with pdfinv): pinned bottom scroll bar on Justin Master Sheet.
usedlive.js: Master Sheet Inventory Used follows latest count; negatives red. In STICKYJS6 (Justin) and bt.js (BarTally).
