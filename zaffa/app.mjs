import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { THEMES, theme } from './public/themes.mjs';
import { clean, render, esc, names, heading, longDate } from './public/invite.mjs';
import * as P from './pages.mjs';
import { REFS } from './kit.mjs';
import { open, taken } from './db.mjs';

const E = process.env, V = !!E.VERCEL; export const PORT = +(E.PORT || 9101);
export const BASE = (E.BASE_URL || (E.VERCEL_PROJECT_PRODUCTION_URL ? 'https://' + E.VERCEL_PROJECT_PRODUCTION_URL : `http://localhost:${PORT}`)).replace(/\/$/, '');
const PRICE = (+(E.PRICE || 2.99)).toFixed(2), BIZ = (E.PAYPAL_BUSINESS || '').toLowerCase(), ADMIN = E.ADMIN_KEY || '';
const PP = E.PAYPAL_WEB || 'https://www.paypal.com', IPN = E.PAYPAL_IPN || 'https://ipnpb.paypal.com/cgi-bin/webscr';
const FREE_RSVP = 15, PUB = path.join(import.meta.dirname, 'public');
export const db = await open(E.DATABASE_URL, E.DATA_DIR || './data');
const q = Object.fromEntries(Object.entries({
  byId: 'get SELECT * FROM invites WHERE id=?', bySlug: 'get SELECT * FROM invites WHERE slug=?', byAlias: 'get SELECT i.* FROM aliases a JOIN invites i ON i.id=a.invite WHERE a.slug=?', alias: 'get SELECT invite FROM aliases WHERE slug=?', aAdd: 'run INSERT INTO aliases VALUES(?,?) ON CONFLICT DO NOTHING', gone: 'run UPDATE invites SET gone=gone+1 WHERE id=?',
  add: 'run INSERT INTO invites(id,slug,key,data,ref,created,updated) VALUES(?,?,?,?,?,?,?)', upd: 'run UPDATE invites SET data=?,updated=? WHERE id=?', slug: 'run UPDATE invites SET slug=? WHERE id=?',
  view: 'run UPDATE invites SET views=views+1 WHERE id=?', flip: 'run UPDATE invites SET paid=1-paid WHERE id=?', del: 'run DELETE FROM invites WHERE id=?',
  rs: 'all SELECT id,name,status,count,note,created FROM rsvps WHERE invite=? ORDER BY id DESC LIMIT 3000', rAdd: 'run INSERT INTO rsvps(invite,name,status,count,note,created) VALUES(?,?,?,?,?,?)', rN: 'get SELECT count(*) AS n FROM rsvps WHERE invite=?', rDel: 'run DELETE FROM rsvps WHERE id=? AND invite=?',
  // Two notices about one payment can arrive together, so the rules live in the statements: "pending" never replaces a later state, and an invitation is on only while a full payment stands.
  pay: "run INSERT INTO payments(txn,invite,status,gross,fee,currency,created) VALUES(?,?,?,?,?,?,?) ON CONFLICT(txn) DO UPDATE SET status=excluded.status, gross=CASE WHEN excluded.gross>0 THEN excluded.gross ELSE payments.gross END, fee=CASE WHEN excluded.fee>0 THEN excluded.fee ELSE payments.fee END WHERE NOT (excluded.status='Pending' AND payments.status IN ('Completed','Refunded','Reversed'))",
  payGet: 'get SELECT * FROM payments WHERE txn=?', payOf: 'get SELECT status FROM payments WHERE invite=? ORDER BY created DESC LIMIT 1',
  on: "run UPDATE invites SET paid=1 WHERE id=? AND paid=0 AND EXISTS(SELECT 1 FROM payments p WHERE p.invite=invites.id AND p.status='Completed' AND p.currency='USD' AND p.gross>=?)", off: "run UPDATE invites SET paid=0 WHERE id=? AND NOT EXISTS(SELECT 1 FROM payments p WHERE p.invite=invites.id AND p.status='Completed' AND p.currency='USD' AND p.gross>=?)",
  msg: 'run INSERT INTO messages(contact,body,created) VALUES(?,?,?)', hit: 'run INSERT INTO stats VALUES(?,?,1) ON CONFLICT(day,ev) DO UPDATE SET n=stats.n+1',
  lim: 'get INSERT INTO limits VALUES(?,?,1) ON CONFLICT(k,hour) DO UPDATE SET n=limits.n+1 RETURNING n', limOld: 'run DELETE FROM limits WHERE hour<?', idx: "get SELECT v FROM meta WHERE k='idx'", idxSet: "run INSERT INTO meta VALUES('idx',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v",
}).map(([k, s]) => [k, (...v) => db[s.slice(0, 3)](s.slice(4), ...v)]));
// Counting must not slow a page down or break it. On Vercel the function is kept alive until these writes finish.
const later = p => { const w = p.catch(e => console.error('later', e.message)); globalThis[Symbol.for('@vercel/request-context')]?.get?.()?.waitUntil?.(w); };
const hit = ev => later(q.hit(new Date().toISOString().slice(0, 10), ev));
const sha = s => createHash('sha256').update(String(s)).digest('hex');
const same = (a, b) => { const x = Buffer.from(sha(a)), y = Buffer.from(sha(b)); return timingSafeEqual(x, y); };
const AB = 'abcdefghjkmnpqrstuvwxyz23456789', rid = n => [...randomBytes(n)].map(b => AB[b % AB.length]).join('');
const find = async s => (await q.bySlug(s)) || (await q.byAlias(s)); // links already sent keep working after a rename
const owner = (row, k) => row && k && same(row.key, sha(k));
const bots = /bot|crawl|spider|preview|whatsapp|facebookexternalhit|telegram|slack|curl|wget|headless/i;

// Counted in the database because several copies of the app can run at once. The address is stored only as a keyed hash, for an hour or two.
const limit = async (req, tag, max) => { const h = Math.floor(Date.now() / 36e5), { n } = await q.lim(sha(ADMIN + '|' + tag + '|' + ip(req)).slice(0, 32), h); if (n === 1) later(q.limOld(h - 1)); if (n > max) throw Err(429, 'محاولات كثيرة، جرّب بعد قليل. Too many requests.'); };
const ip = req => {
  const s = (E.TRUST_PROXY || V ? String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() : '') || req.socket.remoteAddress || ''; if (!s.includes(':') || s.includes('.')) return s;
  const [h, t] = s.split('::'), a = h.split(':').filter(Boolean), b = (t || '').split(':').filter(Boolean); return (t === undefined ? a : [...a, ...Array(Math.max(0, 8 - a.length - b.length)).fill('0'), ...b]).slice(0, 4).join(':'); // one IPv6 home or phone is a /64
};
const Err = (code, msg) => Object.assign(Error(msg), { code });

const CSP = `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; object-src 'none'; base-uri 'none'; frame-ancestors 'self'; form-action 'self' https://www.paypal.com`;
const send = (req, res, code, type, body, h = {}) => {
  let b = Buffer.isBuffer(body) ? body : Buffer.from(body); const head = { 'content-type': type, 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin', 'strict-transport-security': 'max-age=31536000', ...h };
  if (/text|json|svg|javascript|xml/.test(type)) { if (!V) head.vary = 'accept-encoding'; if (!V && b.length > 900 && /gzip/.test(req.headers['accept-encoding'] || '')) { b = h.gz || gzipSync(b); head['content-encoding'] = 'gzip'; } } delete head.gz;
  head['content-length'] = b.length; res.writeHead(code, head); res.end(req.method === 'HEAD' ? undefined : b);
};
const html = (req, res, s, code = 200, h = {}) => send(req, res, code, 'text/html; charset=utf-8', s, { 'content-security-policy': CSP, 'cache-control': 'no-cache', ...h });
const json = (req, res, o, code = 200) => send(req, res, code, 'application/json; charset=utf-8', JSON.stringify(o), { 'cache-control': 'no-store' });
const body = (req, max = 2e4) => new Promise((ok, no) => { const c = []; let n = 0; req.on('data', d => { n += d.length; if (n > max) { no(Err(413, 'too large')); req.destroy(); } else c.push(d); }); req.on('end', () => ok(Buffer.concat(c))); req.on('error', no); });
const jbody = async req => { try { return JSON.parse((await body(req)).toString('utf8')); } catch (e) { throw e.code ? e : Err(400, 'bad json'); } };

const MIME = { '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4' };
const files = new Map();
const walk = d => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, f.name); f.isDirectory() ? walk(p) : files.set('/' + path.relative(PUB, p).replaceAll('\\', '/'), p); } }; if (!V) walk(PUB); // Vercel serves public/ itself
export const VER = sha(V ? E.VERCEL_GIT_COMMIT_SHA || E.VERCEL_DEPLOYMENT_ID || E.VERCEL_URL : [...files.values()].map(f => sha(fs.readFileSync(f))).join()).slice(0, 8); P.setup({ BASE, PRICE, VER, FREE_RSVP });
const cache = new Map();
const cached = (k, f) => { let v = cache.get(k); if (!v || E.DEV) { const b = Buffer.from(f()); v = { b, gz: gzipSync(b) }; cache.set(k, v); } return v; };

// PayPal resends a notification until it gets a 200, so 200 is only sent once the answer is known and stored.
async function ipn(req, res) {
  const raw = await body(req, 5e4), p = new URLSearchParams(raw.toString('latin1')), g = k => p.get(k) || '', done = (c, ...m) => { console.log('ipn', ...m); send(req, res, c, 'text/plain', ''); };
  let v; for (let i = 0; i < 2 && !v; i++) try { const r = await fetch(IPN, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'zaffa-ipn' }, body: Buffer.concat([Buffer.from('cmd=_notify-validate&'), raw]), signal: AbortSignal.timeout(9000) }); if (r.ok) v = (await r.text()).trim(); } catch {}
  if (v === 'INVALID') return done(200, 'rejected');
  if (v !== 'VERIFIED') return done(503, 'not verified yet, PayPal will resend');
  if (![g('receiver_email'), g('business'), g('receiver_id')].some(x => x.toLowerCase() === BIZ)) return done(200, 'wrong receiver');
  let st = g('payment_status'); const txn = g('parent_txn_id') || g('txn_id'), old = await q.payGet(txn), inv = g('custom') || old?.invite || '', row = await q.byId(inv), sum = +g('mc_gross') || 0;
  if (!txn || !st) return done(200, 'no payment in it');
  if (st === 'Canceled_Reversal') st = 'Completed';
  if (st === 'Refunded' && old && -sum < old.gross - .001) return done(200, 'partial refund', sum); // the invitation stays unlocked
  if (!(await q.pay(txn, inv, st, sum, +g('mc_fee') || 0, g('mc_currency'), Date.now()))) return done(200, 'late notice');
  if (row && st === 'Completed' && (await q.on(inv, +PRICE - .001))) hit('sale'); else if (row && ['Refunded', 'Reversed'].includes(st)) await q.off(inv, +PRICE - .001);
  done(200, st, g('mc_gross'), g('mc_currency'), row ? 'invite ok' : 'unknown invite', g('pending_reason'));
}

const ics = (row, d) => { const z = t => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, ''), x = s => String(s).replace(/([\\,;])/g, '\\$1').replace(/\n/g, '\\n'); return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Zaffa//AR', 'BEGIN:VEVENT', `UID:${row.id}@zaffa`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(d.utc)}`, `DTEND:${z(d.utc + 4 * 36e5)}`, `SUMMARY:${x(heading(d) + ' ' + names(d))}`, `LOCATION:${x(d.venue)}`, `URL:${BASE}/i/${row.slug}`, 'BEGIN:VALARM', 'TRIGGER:-P1D', 'ACTION:DISPLAY', `DESCRIPTION:${x(heading(d))}`, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n'); };
const RESERVED = /^(admin|api|new|demo|test)$/;

async function route(req, res) {
  const u = new URL(req.url, BASE), p = u.pathname, m = req.method, seg = p.split('/').filter(Boolean);
  const get = m === 'GET' || m === 'HEAD';
  if (get && files.has(p)) { const v = cached(p, () => fs.readFileSync(files.get(p))), ext = path.extname(p); if (ext === '.mp4') { const n = v.b.length, r = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || ''), h = { 'accept-ranges': 'bytes', 'cache-control': 'public, max-age=86400' }; if (!r || (!r[1] && !r[2])) return send(req, res, 200, MIME[ext], v.b, h); const a = r[1] ? +r[1] : Math.max(0, n - +r[2]), z = r[1] && r[2] ? Math.min(+r[2], n - 1) : n - 1; if (a > z) { res.writeHead(416, { 'content-range': `bytes */${n}` }); return res.end(); } return send(req, res, 206, MIME[ext], v.b.subarray(a, z + 1), { ...h, 'content-range': `bytes ${a}-${z}/${n}` }); } return send(req, res, 200, MIME[ext] || 'application/octet-stream', v.b, { gz: v.gz, 'cache-control': p.startsWith('/f/') || u.searchParams.has('v') ? 'public, max-age=31536000, immutable' : 'public, max-age=600' }); }
  if (get && seg[0] === 'art') { const k = /^([a-z]+)-(top|bottom|door|div)\.svg$/.exec(seg[1] || ''); const t = k && THEMES.find(t => t.id === k[1]); if (!t) throw Err(404); const v = cached(p, () => t[k[2]]()); return send(req, res, 200, MIME['.svg'], v.b, { gz: v.gz, 'cache-control': 'public, max-age=86400, s-maxage=86400' }); }
  if (get && p === '/healthz') return send(req, res, 200, 'text/plain', 'ok');

  if (get && seg[0] === 'i' && seg[1]) {
    const row = await find(decodeURIComponent(seg[1])); if (!row) return html(req, res, P.notFound(), 404); const d = clean(JSON.parse(row.data));
    if (seg[2] === 'cal.ics' && d.utc) return send(req, res, 200, 'text/calendar; charset=utf-8', ics(row, d), { 'content-disposition': 'attachment; filename="invitation.ics"' });
    if (seg[2]) return html(req, res, P.notFound(), 404);
    if (!bots.test(req.headers['user-agent'] || '')) { later(q.view(row.id)); hit('view'); }
    const to = row.paid ? (u.searchParams.get('to') || '').slice(0, 60) : '';
    return html(req, res, P.invitePage(d, render(d, { door: true, slug: row.slug, brand: !row.paid, to }), row.slug), 200, { 'x-robots-tag': 'noindex', 'cache-control': 'no-store' });
  }
  if (get && seg[0] === 'demo') { const t = THEMES.find(t => t.id === seg[1]); if (!t) return html(req, res, P.notFound(), 404); hit('demo'); return html(req, res, P.demoPage(t, u.searchParams.get('lang') === 'en' ? 'en' : 'ar')); }
  if (get) {
    const lang = seg[0] === 'en' ? 'en' : 'ar', s = lang === 'en' ? seg.slice(1) : seg, page = P.page(lang, s, u.searchParams);
    if (page) { if (!bots.test(req.headers['user-agent'] || '')) { const rf = u.searchParams.get('ref'); if (REFS.includes(rf)) hit('from_' + rf); hit(s[0] === 'new' ? 'editor' : u.searchParams.get('ref') === 'inv' ? 'home_from_invite' : 'site'); } return html(req, res, page); }
    if (p === '/robots.txt') return send(req, res, 200, 'text/plain', `User-agent: *\nAllow: /\nDisallow: /i/\nDisallow: /m/\nDisallow: /admin\nDisallow: /buy/\nSitemap: ${BASE}/sitemap.xml\n`);
    if (p === '/sitemap.xml') return send(req, res, 200, 'application/xml', P.sitemap());
    if (p === '/llms.txt') return send(req, res, 200, 'text/plain; charset=utf-8', P.llms());
    if (p === `/${INDEX_KEY}.txt`) return send(req, res, 200, 'text/plain', INDEX_KEY);
  }
  if (seg[0] === 'buy' && seg[1] && get) {
    const row = await q.byId(seg[1]); if (!row) return html(req, res, P.notFound(), 404); if (!BIZ) throw Err(503, 'الدفع غير متاح حالياً. Payments are not available yet.'); hit('checkout'); const L = u.searchParams.get('lang') === 'en' ? '/en' : '';
    const a = new URLSearchParams({ cmd: '_xclick', business: E.PAYPAL_BUSINESS, item_name: 'Zaffa invitation, full version', item_number: row.id, amount: PRICE, currency_code: 'USD', no_shipping: '1', no_note: '1', charset: 'utf-8', rm: '1', custom: row.id, invoice: `${row.id}-${rid(5)}`, notify_url: E.IPN_URL || `${BASE}/ipn`, return: `${BASE}${L}/m/${row.id}?paid=1`, cancel_return: `${BASE}${L}/m/${row.id}`, lc: L ? 'en_US' : 'ar_EG' });
    res.writeHead(303, { location: `${PP}/cgi-bin/webscr?${a}`, 'cache-control': 'no-store', 'referrer-policy': 'origin' }); return res.end();
  }
  if (p === '/ipn' && m === 'POST') return ipn(req, res);

  if (seg[0] === 'api') {
    if (seg[1] === 'invites' && !seg[2] && m === 'POST') {
      await limit(req, 'new', 60); const j = await jbody(req), d = clean(j.data); if (!d.a) throw Err(400, 'اكتب الاسم أولاً. Add a name first.');
      const id = rid(12), key = rid(24), slug = rid(6), now = Date.now(); await q.add(id, slug, sha(key), JSON.stringify(d), String(j.ref || '').slice(0, 40), now, now); hit('create'); return json(req, res, { id, key, slug });
    }
    if (seg[1] === 'invites' && seg[2]) {
      const row = await q.byId(seg[2]); if (!owner(row, req.headers['x-key'])) throw Err(403, 'رابط الإدارة غير صحيح. This manage link is not valid.');
      if (m === 'GET') { const [rs, last] = await Promise.all([q.rs(row.id), q.payOf(row.id)]), left = Math.max(0, FREE_RSVP - row.gone), shown = row.paid ? rs : left ? rs.slice(-left) : []; return json(req, res, { id: row.id, slug: row.slug, paid: !!row.paid, views: row.views, data: JSON.parse(row.data), rsvps: shown, hidden: rs.length - shown.length, payment: last?.status || '' }); }
      if (m === 'PUT') { await q.upd(JSON.stringify(clean((await jbody(req)).data)), Date.now(), row.id); return json(req, res, { ok: true, slug: row.slug }); }
      if (m === 'DELETE') { await q.del(row.id); return json(req, res, { ok: true }); }
      if (seg[3] === 'slug' && m === 'POST') { if (!row.paid) throw Err(402, 'الرابط المخصّص ضمن النسخة الكاملة. Custom links are in the full version.'); const s = String((await jbody(req)).slug || '').toLowerCase().trim(); if (!/^[a-z0-9][a-z0-9-]{2,38}[a-z0-9]$/.test(s) || RESERVED.test(s)) throw Err(400, 'استخدم حروفاً إنجليزية وأرقاماً وشرطة، من 4 إلى 40. Use 4 to 40 letters, digits or hyphens.'); await limit(req, 'slug', 20); const busy = Err(409, 'هذا الرابط محجوز. That link is taken.'), o = (await q.bySlug(s))?.id || (await q.alias(s))?.invite; if (o && o !== row.id) throw busy; if (s !== row.slug) { await q.aAdd(row.slug, row.id); await q.slug(s, row.id).catch(e => { throw taken(e) ? busy : e; }); } return json(req, res, { slug: s }); }
      if (seg[3] === 'rsvp' && seg[4] && m === 'POST') { const n = +seg[4]; if (Number.isSafeInteger(n) && (await q.rDel(n, row.id)) && !row.paid) await q.gone(row.id); return json(req, res, { ok: true }); }
    }
    if (seg[1] === 'i' && seg[3] === 'rsvp' && m === 'POST') {
      const row = await find(decodeURIComponent(seg[2])); if (!row) throw Err(404, 'not found'); await limit(req, 'rsvp' + row.id, 80); const j = await jbody(req), name = String(j.name || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 60); if (!name) throw Err(400, 'اكتب اسمك. Please add your name.'); if ((await q.rN(row.id)).n >= 3000) throw Err(409, 'full');
      await q.rAdd(row.id, name, j.status === 'no' ? 'no' : 'yes', j.status === 'no' ? 0 : Math.min(10, Math.max(1, Math.floor(+j.count) || 1)), String(j.note || '').trim().slice(0, 240), Date.now()); hit('rsvp'); return json(req, res, { ok: true });
    }
    if (seg[1] === 'contact' && m === 'POST') { await limit(req, 'msg', 6); const j = await jbody(req), b = String(j.body || '').trim().slice(0, 2000); if (b.length < 3) throw Err(400, 'اكتب رسالتك. Please write a message.'); await q.msg(String(j.contact || '').slice(0, 120), b, Date.now()); return json(req, res, { ok: true }); }
    throw Err(404, 'not found');
  }
  if (seg[0] === 'admin' && ADMIN) {
    await limit(req, 'admin', 200); const f = m === 'POST' ? new URLSearchParams((await body(req)).toString()) : null, k = f ? f.get('k') : u.searchParams.get('k');
    if (!k || !same(k, ADMIN)) return html(req, res, P.notFound(), 404);
    if (f) { await q.flip(f.get('id') || ''); res.writeHead(303, { location: `/admin?k=${encodeURIComponent(k)}` }); return res.end(); }
    const [stats, pays, invs, msgs] = await Promise.all(['SELECT * FROM stats ORDER BY day DESC, ev LIMIT 200', 'SELECT * FROM payments ORDER BY created DESC LIMIT 100', 'SELECT i.id,i.slug,i.paid,i.ref,i.views,i.created,i.data,(SELECT count(*) FROM rsvps r WHERE r.invite=i.id) AS rs FROM invites i ORDER BY created DESC LIMIT 200', 'SELECT * FROM messages ORDER BY id DESC LIMIT 100'].map(s => db.all(s)));
    return html(req, res, P.admin({ k, stats, pays, invs, msgs }), 200, { 'x-robots-tag': 'noindex', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer' });
  }
  return html(req, res, P.notFound(), 404);
}
const INDEX_KEY = sha('indexnow' + BASE).slice(0, 32);
// One line per page view, without addresses, names or invitation links.
const note = (req, res) => { const [p, qs] = req.url.split('?'), s = p.split('/'); if (/\.|^\/(healthz|art)/.test(p)) return; const rf = /(?:^|&)ref=([a-z]{1,8})(?:&|$)/.exec(qs || '')?.[1]; console.log('hit', req.method, /^(i|m|buy|admin)$/.test(s[1]) ? '/' + s[1] : s[1] === 'api' ? s.slice(0, 3).join('/') : p.slice(0, 60), res.statusCode, rf ? 'ref=' + rf : '', bots.test(req.headers['user-agent'] || 'bot') ? 'bot' : 'person'); };

// Tell Bing, Yandex and other IndexNow engines about the public pages, once per release, on the first visit to the real address.
let told = !BASE.startsWith('https://') || !!E.NO_INDEXNOW || (V && E.VERCEL_ENV !== 'production');
const announce = async () => {
  if ((await q.idx())?.v === VER) return;
  const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(BASE).host, key: INDEX_KEY, urlList: P.urls() }), signal: AbortSignal.timeout(15000) });
  console.log('indexnow', r.status); if (r.ok) await q.idxSet(VER);
};

export async function handle(req, res) {
  res.on('finish', () => note(req, res));
  if (!told && (req.headers['x-forwarded-host'] || req.headers.host) === new URL(BASE).host) { told = true; later(announce()); }
  try { await route(req, res); } catch (e) {
    const code = e.code >= 400 && e.code < 600 ? e.code : e instanceof URIError || e.code === 'ERR_INVALID_URL' ? 404 : 500; if (code === 500) console.error(e); if (res.headersSent) return res.end();
    req.url.startsWith('/api/') ? json(req, res, { error: code === 500 ? 'حدث خطأ. Something went wrong.' : e.message }, code) : html(req, res, P.notFound(code === 404 || code === 500 ? '' : e.message), code);
  }
}
