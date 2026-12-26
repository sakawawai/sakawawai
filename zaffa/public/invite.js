import { toggle } from './music.mjs';
const $ = s => document.querySelector(s), inv = $('.inv'), door = $('#door'), mus = $('#mus'), kind = inv.dataset.music;
const ar = inv.lang === 'ar', num = n => (ar ? String(n).replace(/\d/g, c => '٠١٢٣٤٥٦٧٨٩'[c]) : String(n));
const setMus = v => mus?.setAttribute('aria-pressed', v);
if (door) {
  document.documentElement.style.overflow = 'hidden';
  $('#open').onclick = () => { door.classList.add('go'); document.documentElement.style.overflow = ''; setTimeout(() => door.remove(), 1700); if (kind !== 'none') try { setMus(toggle(kind)); } catch { mus.hidden = true; } };
}
if (mus) mus.onclick = () => setMus(toggle(kind));
const utc = +inv.dataset.utc, c = $('#count');
if (c && utc) {
  const tick = () => {
    let s = Math.floor((utc - Date.now()) / 1000);
    if (s <= 0) { const o = $('#over'); c.hidden = true; c.style.display = 'none'; o.hidden = false; o.textContent = s > -43200 ? o.dataset.today : o.dataset.past; return; }
    const v = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in v) c.querySelector(`[data-k=${k}]`).textContent = num(v[k]);
    setTimeout(tick, 1000);
  }; tick();
}
const f = $('#rf');
if (f) {
  const cw = $('#cw'); f.onchange = () => (cw.hidden = f.status.value === 'no');
  f.onsubmit = async e => {
    e.preventDefault(); const b = f.querySelector('button'), p = f.querySelector('.done'); b.disabled = true;
    try {
      if (inv.dataset.demo) { p.textContent = p.dataset.ok; }
      else {
        const r = await fetch(`/api/i/${inv.dataset.slug}/rsvp`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ status: f.status.value, name: f.name.value, count: +f.count.value, note: f.note.value }) });
        const j = await r.json(); if (!r.ok) throw Error(j.error); p.textContent = p.dataset.ok;
      }
      b.hidden = true;
    } catch (x) { p.textContent = x.message || (ar ? 'تعذّر الإرسال، جرّب مرة ثانية' : 'Could not send. Please try again'); b.disabled = false; }
    p.hidden = false;
  };
}
