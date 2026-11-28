# Delivery & fulfilment

1. Buyer pays the SKU's Stripe payment link (PLN, email required at checkout).
2. `checkout.session.completed` matches `metadata.sku`, mints a 7-day SigV4 zip URL, mails it.
3. The same page is the `after_completion` target: `thanks/<sku>.html`, price shown.
4. Every plink is `active=true`, read 200, and redirects to its own thanks page.

Data: `data/prices.json`, `data/skus.json`, `data/checkout.json` (101 SKUs each).
