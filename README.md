# ShopLedger

ShopLedger is a small internal point-of-sale and shop-management application for a grocery and wholesale store. It helps staff create bills, track stock, manage customer credit accounts (Khata), calculate GST, and print invoices.

## What the app does

The app provides a browser dashboard where a shop operator can:

- Create new customer orders from the product catalog.
- Check available inventory before confirming an order.
- Calculate subtotals, coupon discounts, and GST.
- Accept cash-style payments or charge a registered customer account using Khata credit.
- View order history and cancel orders.
- Generate printable GST invoices.
- View customer balances and record settlements.
- Review stock levels and reorder warnings.
- Compare order totals with invoice totals through a GST reconciliation report.

The project is configured for the example shop **Corner Shop Kirana & Wholesale** in Pune.

## Frontend preview

The live dashboard combines the product catalog, current bill desk, inventory summary, order history, customer Khata, and GST audit views in one responsive interface.

![ShopLedger frontend dashboard](./docs/frontend.png)

## Module map

```text
ShopLedger
├── server.js              Express server and route registration
├── config.js              Shop settings, tax slabs, coupons, and inventory defaults
├── data/
│   └── db.json            JSON data store for products, orders, customers, and audit logs
├── routes/
│   ├── products.js        Product catalog and coupon APIs
│   ├── orders.js          Order creation, lookup, and cancellation APIs
│   ├── customers.js       Khata customers and settlement APIs
│   └── reports.js         Dashboard, pricing preview, reconciliation, and export APIs
├── lib/
│   ├── store.js           Reads and writes the JSON data store
│   ├── inventory.js       Stock checks, reservations, releases, and summaries
│   ├── orders.js          Order creation, listing, and cancellation logic
│   ├── pricing.js         Subtotals, discounts, and totals
│   ├── tax.js             HSN-based GST calculations
│   ├── coupons.js         Coupon validation and discount calculations
│   ├── ledger.js          Customer Khata balances and settlements
│   ├── invoice.js         Printable invoice rendering
│   ├── reports.js         Dashboard and GST reconciliation calculations
│   └── dates.js            Date and financial-year helpers
├── public/
│   ├── index.html         Main dashboard layout
│   ├── js/app.js          Frontend behavior and API calls
│   └── css/style.css      Dashboard styling
└── package.json           Node.js dependencies and start command
```

## What happens when an order is placed

1. The operator selects products and quantities in the **New Order (POS)** screen.
2. The frontend sends the selected items to `POST /api/orders`.
3. The backend resolves each product from the catalog and checks stock availability.
4. The order subtotal is calculated.
5. Any coupon is normalized and validated against the subtotal.
6. GST is calculated from each product's HSN code.
7. If the payment mode is **Khata**, the selected customer's available credit is checked and the order total is added to that account.
8. Inventory is reserved for the order.
9. The order and an audit entry are written to `data/db.json`.
10. The frontend refreshes the dashboard and provides a link to the printable GST invoice.

If an order is cancelled later, the cancellation is recorded and the reserved inventory is released.

## Technology

- Node.js
- Express 4
- Plain HTML, CSS, and JavaScript
- JSON file storage instead of a separate database

Install dependencies and start the app with:

```powershell
npm install
npm start
```

Then open [http://localhost:3000](http://localhost:3000).

## I am sure

- The backend entry point is `server.js`.
- The frontend is served from the `public` directory.
- The app stores its data in `data/db.json`.
- Orders, products, customers, reports, and invoice functionality are implemented through the route and library modules listed above.
- The project has a `start` script that runs `node server.js`.

## I suspect / things to review

- This is a legacy application and does not appear to have a formal automated test suite.
- Data is stored in one local JSON file, so concurrent writes, backups, and multi-user deployment may be unreliable.
- The administrator export key is configured in `config.js`; it should be moved to an environment variable and protected before production use.
- Authentication and role-based access control are not apparent in the current application structure.
- GST, invoice, coupon, and credit calculations should be reviewed by the shop's accountant before being used for real filings.
- The project uses older Express-era dependencies and should be reviewed before public deployment.

## Current scope

ShopLedger is best treated as a local shop-management prototype or legacy internal tool. It is useful for demonstrating POS billing, inventory reservation, GST calculation, and Khata workflows, but it should receive security, persistence, testing, and accounting review before being exposed to the internet or used as the system of record for a business.
