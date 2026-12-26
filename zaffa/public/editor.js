import { OCC } from './texts.mjs';
import { clean, esc } from './invite.mjs';
import { toggle } from './music.mjs';
const $ = s => document.querySelector(s), f = $('#ef'), pf = $('#pf'), en = document.documentElement.lang === 'en', t = (a, e) => (en ? e : a), P = en ? '/en' : '';
const qs = new URLSearchParams(location.search), key = location.hash.slice(1), id = qs.get('id'), DK = 'zaffa:draft';
const F = ['a', 'b', 'intro', 'body', 'date', 'time', 'venue', 'map', 'label1', 'label2', 'venue2', 'time2', 'map2', 'note', 'by', 'tz'], B = ['kids', 'photo', 'gifts', 'rsvp'], R = ['type', 'lang', 'theme', 'music'];
let ready = false, touched = false, last = '';
const get = () => {
  const d = {}; for (const k of F) d[k] = $('#' + k).value; for (const k of B) d[k] = $('#' + k).checked; for (const k of R) d[k] = f.elements[k].value;
  if (!$('#split').checked) d.label1 = d.label2 = d.venue2 = d.time2 = d.map2 = '';
  return d;
};
const zoneOpt = z => { const s = $('#tz'); if (z && ![...s.options].some(o => o.value === z)) s.add(new Option(z.split('/').pop().replaceAll('_', ' '), z)); if (z) s.value = z; };
const set = d => { zoneOpt(d.tz); for (const k of F) if (d[k] != null && !(k.startsWith('label') && !d[k])) $('#' + k).value = d[k]; for (const k of B) if (k in d) $('#' + k).checked = !!d[k]; for (const k of R) if (d[k]) f.elements[k].value = d[k]; $('#split').checked = !!d.venue2; };
const show = to => { ready && pf.contentWindow.postMessage({ zaffa: get(), to }, location.origin); };
const sugg = () => { const o = OCC[f.elements.type.value], inv = f.elements.lang.value; const L = inv === 'en' ? [[t('نص إنجليزي', 'Classic'), o.tEn]] : o.t; $('#sug').innerHTML = L.map(([h, x], i) => `<button type="button" data-i="${i}"><b>${esc(h)}</b><span>${esc(fill(x))}</span></button>`).join(''); return L; };
const isStock = v => !v || Object.values(OCC).some(o => o.tEn === v || o.t.some(x => x[1] === v || fill(x[1]) === v));
const fill = x => x.replace('آل {١} وآل {٢}', 'أهل العروسين');
const sync = (newType) => {
  const o = OCC[f.elements.type.value]; $('#fb').hidden = !o.c; $('#second').hidden = !$('#split').checked; $('#byw').hidden = !$('#rsvp').checked; const L = sugg();
  if (newType) { if (isStock($('#body').value)) $('#body').value = fill(L[0][1]); if (newType === 'type' && !touched) f.elements.theme.value = o.theme; }
};
$('#sug').onclick = e => { const b = e.target.closest('button'); if (!b) return; const o = OCC[f.elements.type.value]; $('#body').value = f.elements.lang.value === 'en' ? o.tEn : fill(o.t[+b.dataset.i][1]); save(); show('.cover'); };
const save = () => { if (!id) try { localStorage[DK] = JSON.stringify(get()); } catch {} };
f.addEventListener('input', e => { const n = e.target.name; if (n === 'theme') touched = true; sync(n === 'type' || n === 'lang' ? n : ''); save(); const sec = ['date', 'time', 'tz'].includes(n) ? '.when' : ['venue', 'map', 'split', 'venue2', 'label1', 'label2', 'time2', 'map2'].includes(n) ? '.where' : ['kids', 'photo', 'gifts', 'note'].includes(n) ? '.notes' : ['rsvp', 'by'].includes(n) ? '.rsvp' : '.cover'; show(sec !== last || ['type', 'theme'].includes(n) ? sec : ''); last = sec; });
addEventListener('message', e => { if (e.origin === location.origin && e.data?.zaffaReady) { ready = true; show(); } }); pf.src = '/frame';
$('#hear').onclick = () => { const k = f.elements.music.value; if (k === 'none') { f.elements.music.value = 'oud'; save(); } $('#hear').textContent = toggle(f.elements.music.value) ? t('أوقفها', 'Stop') : t('اسمعها', 'Listen'); };
$('#peek').onclick = () => { const on = document.body.classList.toggle('peeking'); $('#peek').textContent = on ? t('ارجع للكتابة', 'Back to editing') : t('شاهد الدعوة', 'See it'); };
const fail = m => { const e = $('#err'); e.textContent = m; e.hidden = !m; };
f.onsubmit = async e => {
  e.preventDefault(); fail(''); const d = get();
  if (!d.a.trim()) { fail(t('اكتب الاسم أولاً.', 'Add a name first.')); $('#a').focus(); return; }
  if (!d.date) { fail(t('اختر تاريخ المناسبة.', 'Pick the date.')); $('#date').focus(); return; }
  for (const k of ['map', 'map2']) if (d[k] && !clean({ ...d }).map && k === 'map' || d[k] && k === 'map2' && !clean(d).map2) { fail(t('رابط الخريطة لازم يكون من Google Maps أو Apple Maps أو Waze.', 'The map link must be from Google Maps, Apple Maps or Waze.')); $('#' + k).focus(); return; }
  const b = $('#pub'); b.disabled = true;
  try {
    const r = await fetch('/api/invites' + (id ? '/' + id : ''), { method: id ? 'PUT' : 'POST', headers: { 'content-type': 'application/json', ...(id ? { 'x-key': key } : {}) }, body: JSON.stringify({ data: d, ref: (() => { try { return sessionStorage.zref || ''; } catch { return ''; } })() }) });
    const j = await r.json(); if (!r.ok) throw Error(j.error);
    if (!id) { try { const mine = JSON.parse(localStorage['zaffa:mine'] || '[]'); mine.unshift({ id: j.id, key: j.key, n: [d.a, OCC[d.type].c ? d.b : ''].filter(Boolean).join(d.lang === 'en' ? ' & ' : ' و '), type: d.type }); localStorage['zaffa:mine'] = JSON.stringify(mine.slice(0, 50)); localStorage.removeItem(DK); } catch {} }
    location.href = `${P}/m/${id || j.id}#${id ? key : j.key}`;
  } catch (x) { fail(x.message || t('تعذّر النشر، تأكد من الاتصال وجرّب مرة ثانية.', 'Could not publish. Check your connection and try again.')); b.disabled = false; }
};
const init = async () => {
  $('#rsvp').checked = true; try { zoneOpt(Intl.DateTimeFormat().resolvedOptions().timeZone); } catch {} $('#date').min = $('#by').min = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  if (id) {
    const r = await fetch('/api/invites/' + id, { headers: { 'x-key': key } }), j = await r.json(); if (!r.ok) { fail(j.error); return; }
    touched = true; $('#date').min = $('#by').min = ''; set(j.data); $('#pub').textContent = t('احفظ التعديلات', 'Save changes'); sync(); show(); return;
  }
  let draft = null; try { draft = JSON.parse(localStorage[DK] || 'null'); } catch {}
  if (draft && !qs.has('a') && !qs.has('type') && !qs.has('theme')) { set(draft); touched = true; sync(); }
  else {
    const o = OCC[f.elements.type.value]; f.elements.theme.value = o.theme; $('#time').value = '20:30'; for (const k of ['a', 'b']) if (qs.get(k)) $('#' + k).value = qs.get(k);
    if (qs.get('theme')) { f.elements.theme.value = qs.get('theme'); touched = true; } if (!f.elements.theme.value) f.elements.theme.value = o.theme; sync('type');
    const i = qs.get('text'); if (i !== null && o.t[+i]) $('#body').value = fill(o.t[+i][1]);
  }
  show();
};
init();
