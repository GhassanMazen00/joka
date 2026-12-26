# JOKA Casual Wear

Arabic-first bilingual retail demonstration for a Cairo womenswear manufacturer. All 15 listings, commercial terms, discounts, inventory counts and sample orders are illustrative. See [SOURCES.md](SOURCES.md) for image provenance.

## Run

Open index.html in a modern browser or serve this folder with `python3 -m http.server 8080`. No runtime dependencies, Shopify, accounts or API keys are required. To create one standalone HTML file with embedded pictures and fonts, run `python3 pack.py`.

## Walkthrough

1. Change language with EN or عربي. Browse categories, sort, search, save a favourite, and choose a colour and size.
2. Add an item to the bag. Demo checkout uses fictional delivery details and simulates cash on delivery.
3. Open لوحة التحكم from the top bar or go to `#admin` in the same browser. View orders, update status, edit discounts and inventory, create a product with a local photo or modify the delivery fees.
4. Reset the demonstration from the dashboard to restore the initial catalogue.

The dashboard is intentionally public and browser-local. Local storage is specific to the browser, profile and site, and may be unavailable in private or file mode. Stock is tracked per product. No contact data, payments, notifications, shipping requests or real orders are sent. A production store requires an authenticated admin, server-side pricing, order and stock persistence, confirmed policies and real service integrations. Do not enter customer information or private data.
