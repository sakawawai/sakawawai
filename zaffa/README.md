# زفّة · Zaffa

Arabic and English digital invitations: one link, a door that opens, date, map, countdown and guest replies.

- Node 24, no dependencies. `node server.mjs`, then open http://localhost:9101
- `node test/e2e.mjs` runs the full flow in a browser against a fake PayPal verifier.
- `node test/og.mjs http://localhost:9101` redraws the link-preview images.

Settings (environment): `BASE_URL`, `DATA_DIR`, `PRICE` (USD), `PAYPAL_BUSINESS` (receiving account: email or merchant ID), `IPN_URL` (only when the site is not on port 443), `ADMIN_KEY` (opens `/admin?k=...`), `TRUST_PROXY=1` behind a proxy.

Payments use a PayPal Buy Now redirect. The invitation unlocks only after PayPal verifies its own notification (IPN), and the receiver, currency and amount match.

Fonts are from Google Fonts under the SIL Open Font License.
