# BarTally

Inventory counting for bars. Sign in by emailed link, import order notes or photos, count on the Print Sheet.

- `server.ts` Bun server: sign-in, per-bar saved data, AI photo count, invoice scan, POS scan, Suggestions
- `public/index.html` first-time setup and product import (order notes, Excel/CSV, shelf photo, common brands)
- `public/app/` the inventory app (Summary, Master Sheet, Print Sheet, Reorder, Suggestions, History, Report, Legend, Scan Test, Setup, Backup)

Environment: DATABASE_URL, APP_URL, RESEND_API_KEY, FROM_EMAIL, ANTHROPIC_API_KEY, optional AI_DAILY_CAP.
Start: `bun server.ts`
