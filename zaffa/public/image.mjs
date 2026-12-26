// Draws the invitation as a 1080x1920 picture for WhatsApp status and Instagram stories.
import { theme } from './themes.mjs';
import { clean, labels, longDate, clock } from './invite.mjs';
import { OCC } from './texts.mjs';
const img = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
export async function picture(raw, brand) {
  const d = clean(raw), t = theme(d.theme), l = labels(d.lang), W = 1080, H = 1920, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = W; c.height = H;
  const [top, bot, div] = await Promise.all(['top', 'bottom', 'div'].map(p => img(`/art/${t.id}-${p}.svg`)));
  const nf = `"${t.nf}",Tajawal,serif`, bf = `"${t.font}",Tajawal,sans-serif`, all = d.a + d.b + d.body + d.venue + l.and + '٠١٢٣٤٥٦٧٨٩';
  await Promise.all([`700 90px ${nf}`, `400 90px ${nf}`, `500 40px ${bf}`, `700 40px ${bf}`].map(f => document.fonts.load(f, all)));
  x.fillStyle = t.v.bg; x.fillRect(0, 0, W, H); const th = W * top.height / top.width, bh = W * bot.height / bot.width; x.drawImage(top, 0, 0, W, th); x.drawImage(bot, 0, H - bh, W, bh);
  x.textAlign = 'center'; x.direction = d.lang === 'en' ? 'ltr' : 'rtl';
  const wrap = (s, f, max) => { x.font = f; return s.split('\n').flatMap(p => { const o = []; let q = ''; for (const w of p.split(' ')) { const n = q ? q + ' ' + w : w; if (x.measureText(n).width > max && q) { o.push(q); q = w; } else q = n; } o.push(q); return o; }); };
  const ns = [d.a, OCC[d.type].c ? d.b : ''].filter(Boolean), rows = []; const add = (s, f, col, lh) => rows.push({ s, f, col, lh });
  const B = `500 44px ${bf}`, BB = `700 46px ${bf}`; if (d.intro) add(d.intro, BB, t.v.ac, 84);
  for (const s of wrap(d.body, B, 820)) add(s, B, t.v.ink, 74); rows.push({ gap: 36 });
  ns.forEach((n, i) => { let z = 168 * t.ns; do { x.font = `700 ${z}px ${nf}`; z -= 6; } while (x.measureText(n).width > 900 && z > 50); if (i) add(l.and, `700 72px ${nf}`, t.v.ink, 96); add(n, `700 ${z}px ${nf}`, t.v.ac, z * 1.24); });
  rows.push({ div: 1, lh: 90 }); if (d.date) add(longDate(d.date, d.lang), BB, t.v.ink, 70); if (d.time) add(`${l.at} ${clock(d.time, d.lang)}`, BB, t.v.ink, 70); if (d.venue) for (const s of wrap(d.venue, BB, 820)) add(s, BB, t.v.ink, 70);
  const tot = rows.reduce((a, r) => a + (r.gap || r.lh), 0), free = [th * (t.id === 'andalus' ? .5 : .82), H - bh * .9]; const k = Math.min(1, (free[1] - free[0]) / tot); let y = (free[0] + free[1] - tot * k) / 2;
  x.save(); for (const r of rows) { const h = (r.gap || r.lh) * k; if (r.div) x.drawImage(div, W / 2 - 220 * k, y + 16 * k, 440 * k, 55 * k); else if (r.s) { x.font = r.f.replace(/([\d.]+)px/, (_, n) => `${n * k}px`); x.fillStyle = r.col; x.textBaseline = 'middle'; x.fillText(r.s, W / 2, y + h / 2); } y += h; } x.restore();
  if (brand) { x.font = '700 30px Tajawal'; const s = brand, w = x.measureText(s).width + 48; x.fillStyle = t.v.bt; x.beginPath(); x.roundRect(W / 2 - w / 2, H - 84, w, 56, 28); x.fill(); x.fillStyle = t.v.bi; x.textBaseline = 'middle'; x.fillText(s, W / 2, H - 55); }
  return new Promise(ok => c.toBlob(ok, 'image/jpeg', .92));
}
