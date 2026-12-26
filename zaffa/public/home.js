import { theme, vars } from './themes.mjs';
import { cover, clean } from './invite.mjs';
import { toggle } from './music.mjs';
const $ = s => document.querySelector(s), box = $('#hp .inv'), a = $('#ha'), b = $('#hb'), h = $('#ht'), en = document.documentElement.lang === 'en';
const base = { body: box.querySelector('.body').textContent, d: box.querySelector('.date').innerHTML };
const draw = () => {
  const t = theme(h.value), d = clean({ type: 'wedding', theme: t.id, lang: en ? 'en' : 'ar', a: a.value || a.placeholder, b: b.value || b.placeholder, body: base.body });
  box.style.cssText = vars(t); box.querySelector('.col').innerHTML = cover(d); box.querySelector('.date').innerHTML = base.d;
};
a.oninput = b.oninput = draw;
for (const s of document.querySelectorAll('.sw button')) s.onclick = () => { h.value = s.dataset.t; document.querySelectorAll('.sw button').forEach(x => x.setAttribute('aria-pressed', x === s)); draw(); };
let cur = null; for (const m of document.querySelectorAll('[data-m]')) { const txt = m.textContent; m.onclick = () => { if (cur) { toggle(cur.k); cur.el.textContent = cur.txt; const same = cur.el === m; cur = null; if (same) return; } toggle(m.dataset.m); m.textContent = en ? 'Stop' : 'أوقفها'; cur = { k: m.dataset.m, el: m, txt }; }; }
