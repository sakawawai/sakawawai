import { render } from './invite.mjs';
const r = document.getElementById('r');
addEventListener('message', e => {
  if (e.origin !== location.origin || !e.data?.zaffa) return;
  r.innerHTML = render(e.data.zaffa, { brand: false });
  for (const f of r.querySelectorAll('form')) f.onsubmit = x => x.preventDefault();
  const c = r.querySelector('#count'), u = +r.querySelector('.inv').dataset.utc; if (c && u) { const d = Math.max(0, (u - Date.now()) / 1000), v = { d: d / 86400, h: d / 3600 % 24, m: d / 60 % 60, s: d % 60 }; for (const k in v) c.querySelector(`[data-k=${k}]`).textContent = Math.floor(v[k]).toLocaleString(e.data.zaffa.lang === 'en' ? 'en' : 'ar-EG'); }
  if (e.data.to) r.querySelector(e.data.to)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
});
parent.postMessage({ zaffaReady: 1 }, location.origin);
