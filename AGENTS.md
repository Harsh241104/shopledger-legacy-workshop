# AGENTS.md

## Project overview

ShopLedger is a legacy Node.js and Express application for point-of-sale billing, inventory, GST calculation, printable invoices, and customer Khata credit accounts.

## Project structure

- `server.js` is the Express entry point and registers static files and API routes.
- `routes/` contains Express route handlers for products, orders, customers, and reports.
- `lib/` contains business logic for storage, inventory, pricing, tax, coupons, orders, Khata, invoices, dates, and reports.
- `public/` contains the browser UI: `index.html`, `js/app.js`, and `css/style.css`.
- `config.js` contains port, shop, tax, coupon, and inventory defaults.
- `data/db.json` is the application’s local JSON data store.
- `docs/` contains project documentation and diagrams.

## Development commands

```powershell
npm install
npm start
```

The server listens on `http://localhost:3000` by default. There is currently no automated test suite configured; `npm test` is a placeholder that exits with an error.

## Coding guidance

- Preserve the existing CommonJS style and JavaScript syntax unless a task explicitly requests a migration.
- Keep business rules in the relevant `lib/` module rather than duplicating calculations in route handlers or frontend code.
- Reuse existing helpers for pricing, tax, coupons, inventory, orders, Khata, and JSON storage.
- Keep API response shapes compatible with the existing frontend in `public/js/app.js`.
- When changing order behavior, consider stock reservation/release, customer credit, audit logging, invoice totals, and cancellation behavior together.
- Keep user-facing shop settings and tax/coupon defaults centralized in `config.js`.

## Data and safety

- Treat `data/db.json` as application data. Do not reset, delete, or rewrite it unless the user explicitly asks.
- Do not commit secrets. The administrator key currently lives in `config.js`; use environment variables if improving authentication or deployment security.
- Avoid destructive commands and broad file rewrites.
- Do not modify unrelated files or generated dependencies while working on a task.

## Verification

- After backend changes, run the server and verify the affected endpoint or workflow.
- After frontend changes, check the related dashboard flow against the API response shape.
- Validate JSON files after editing them.
- Report clearly when a behavior is inferred because no automated tests exist.
