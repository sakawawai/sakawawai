# زفّة · Zaffa

Arabic and English digital invitations: one link, a door that opens, date, map, countdown and guest replies.

- Runs on Vercel with a Postgres database. `vercel.json` sets the region, `api/index.mjs` is the function, `public/` is served by Vercel.
- Runs anywhere with Node 24 too: `node server.mjs`, then open http://localhost:9101. Without `DATABASE_URL` it keeps a SQLite file in `DATA_DIR`.
- `npm test` runs the full flow in a browser against a fake PayPal verifier. With `DATABASE_URL` pointing at a local throwaway Postgres it tests the Vercel function instead.
- `node test/og.mjs http://localhost:9101` redraws the link-preview images.

Settings (environment): `DATABASE_URL` (Postgres), `PAYPAL_BUSINESS` (receiving account: email or merchant ID), `ADMIN_KEY` (opens `/admin?k=...`), `PRICE` (USD, 2.99), `BASE_URL` (defaults to the project's production address on Vercel), `IPN_URL` (only when notifications go to another address), `TRUST_PROXY=1` behind your own proxy.

Payments use a PayPal Buy Now redirect. The invitation unlocks only after PayPal verifies its own notification (IPN), and the receiver, currency and amount match.

Fonts are from Google Fonts under the SIL Open Font License.
