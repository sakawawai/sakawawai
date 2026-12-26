// Renders one invitation to HTML. Runs on the server and in the editor preview.
import { THEMES, theme, vars } from './themes.mjs';
import { OCC, OCC_KEYS } from './texts.mjs';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const MAPS = /^https:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.|maps\.)?google\.[a-z.]{2,6}|maps\.apple(\.com)?|(www\.|ul\.)?waze\.com)\//i;
const str = (v, n) => (typeof v === 'string' ? v.replace(/[\u0000-\u0009\u000b-\u001f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, n) : '');
const date = v => (/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v) ? v : '');
const time = v => (/^([01]\d|2[0-3]):[0-5]\d$/.test(v) ? v : '');

// Moment of a local date and time in a given country, whatever the clock of the device in use.
const zone = v => { try { return typeof v === 'string' && v.length < 40 && /^[A-Za-z]+(\/[\w+-]+)*$/.test(v) && new Intl.DateTimeFormat('en', { timeZone: v }) ? v : ''; } catch { return ''; } };
const moment = (d, t, tz) => {
  const [y, m, dd] = d.split('-').map(Number), [h, mi] = (t || '20:00').split(':').map(Number), want = Date.UTC(y, m - 1, dd, h, mi), f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' });
  const off = x => { const p = {}; for (const { type, value } of f.formatToParts(x)) p[type] = +value; return Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute) - x; };
  return want - off(want - off(want));
};

export function clean(d = {}) {
  const type = OCC_KEYS.includes(d.type) ? d.type : 'wedding';
  const tz = zone(d.tz), day = date(d.date), utc = day && tz ? moment(day, time(d.time), tz) : Number(d.utc);
  return {
    type, theme: THEMES.some(t => t.id === d.theme) ? d.theme : OCC[type].theme, lang: d.lang === 'en' ? 'en' : 'ar',
    a: str(d.a, 40), b: OCC[type].c ? str(d.b, 40) : '', intro: str(d.intro, 60), body: str(d.body, 420),
    date: day, time: time(d.time), tz, utc: Number.isFinite(utc) && utc > 1.7e12 && utc < 2.6e12 ? utc : 0,
    venue: str(d.venue, 90), map: MAPS.test(d.map || '') ? str(d.map, 400) : '',
    label1: str(d.label1, 30), venue2: str(d.venue2, 90), label2: str(d.label2, 30), time2: time(d.time2), map2: MAPS.test(d.map2 || '') ? str(d.map2, 400) : '',
    kids: !!d.kids, photo: !!d.photo, gifts: !!d.gifts, note: str(d.note, 200),
    music: ['oud', 'duff'].includes(d.music) ? d.music : 'none', rsvp: d.rsvp !== false, by: date(d.by),
  };
}

const L = {
  ar: { and: 'و', open: 'افتح الدعوة', to: 'إلى', you: 'وصلتكم دعوة', when: 'الموعد', where: 'المكان', map: 'الاتجاهات على الخريطة', cal: 'أضف إلى التقويم', at: 'الساعة', d: 'يوم', h: 'ساعة', m: 'دقيقة', s: 'ثانية', past: 'سُعدنا بمن حضر، وشكراً لدعواتكم', today: 'الموعد اليوم، ننتظركم',
    kids: 'نعتذر عن استقبال الأطفال، فجنّة الأطفال منازلهم', photo: 'نرجو عدم التصوير حفاظاً على الخصوصية', gifts: 'حضوركم هو الهدية', notes: 'قبل أن تأتوا', rs: 'هل نحجز مكانكم؟', by: 'نرجو الرد قبل', yes: 'سأحضر', no: 'أعتذر', name: 'الاسم', count: 'عدد الحضور معك', msg: 'كلمة لأصحاب المناسبة (اختياري)', send: 'أرسل الرد', thanks: 'وصل ردّك، شكراً لك', brand: 'صُمّمت على زفّة', mk: 'اصنع دعوتك مجاناً', music: 'الموسيقى', a: 'الاسم', b: 'الاسم الثاني' },
  en: { and: '&', open: 'Open invitation', to: 'To', you: 'You are invited', when: 'When', where: 'Where', map: 'Open in maps', cal: 'Add to calendar', at: 'at', d: 'days', h: 'hours', m: 'min', s: 'sec', past: 'Thank you to everyone who joined us', today: 'It is today. See you there',
    kids: 'We kindly ask for adults only', photo: 'Please keep phones away and enjoy the moment', gifts: 'Your presence is the gift', notes: 'Before you come', rs: 'Will you join us?', by: 'Kindly reply by', yes: 'I will be there', no: 'I can’t make it', name: 'Your name', count: 'Number of guests', msg: 'A note for the hosts (optional)', send: 'Send reply', thanks: 'Your reply is in. Thank you', brand: 'Made with Zaffa', mk: 'Create yours free', music: 'Music', a: 'Name', b: 'Second name' },
};
export const labels = lang => L[lang] || L.ar;

const at = d => { const [y, m, dd] = d.split('-').map(Number); return new Date(Date.UTC(y, m - 1, dd, 12)); };
const fmt = (d, loc, o) => { try { return new Intl.DateTimeFormat(loc, { timeZone: 'UTC', ...o }).format(at(d)); } catch { return ''; } };
export const longDate = (d, lang) => !d ? '' : lang === 'en' ? fmt(d, 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : fmt(d, 'ar-SA-u-ca-gregory-nu-arab', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(/،/g, '').replace(/\s*م$/, '');
export const hijri = (d, lang) => !d ? '' : lang === 'en' ? fmt(d, 'en-GB-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }) : fmt(d, 'ar-SA-u-ca-islamic-umalqura-nu-arab', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/\s*هـ?$/, '') + ' هـ';
const ar = s => String(s).replace(/\d/g, c => '٠١٢٣٤٥٦٧٨٩'[c]);
export const clock = (t, lang) => { if (!t) return ''; let [h, m] = t.split(':').map(Number); const pm = h >= 12; h = h % 12 || 12; const s = `${h}:${String(m).padStart(2, '0')}`; return lang === 'en' ? `${s} ${pm ? 'PM' : 'AM'}` : `${ar(s)} ${pm ? 'مساءً' : 'صباحاً'}`; };
const mapUrl = (m, v) => m || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v)}`;
const art = (t, p) => `/art/${t.id}-${p}.svg`;

export const names = d => d.b ? `${d.a} ${labels(d.lang).and} ${d.b}` : d.a;
export const heading = d => (d.lang === 'en' ? OCC[d.type].titleEn : OCC[d.type].title);
const nameSize = d => { const n = Math.max(d.a.length, d.b.length); return n > 22 ? .44 : n > 15 ? .56 : n > 10 ? .7 : n > 7 ? .86 : 1; };

export function cover(d, o = {}) {
  const t = theme(d.theme), l = labels(d.lang), a = d.a || l.a, b = OCC[d.type].c ? d.b || l.b : '';
  return `<section class="cover"><img class="top" src="${art(t, 'top')}" alt=""><div class="mid" style="--fit:${nameSize({ ...d, a, b })}">${d.intro ? `<p class="intro">${esc(d.intro)}</p>` : ''}<p class="body">${esc(d.body).replace(/\n/g, '<br>')}</p><h1 class="names"><span>${esc(a)}</span>${b ? `<i>${l.and}</i><span>${esc(b)}</span>` : ''}</h1><img class="div" src="${art(t, 'div')}" alt=""><p class="date">${d.date ? esc(longDate(d.date, d.lang)) : ''}${d.time ? `<br>${l.at} ${esc(clock(d.time, d.lang))}` : ''}</p>${o.mini && d.venue ? `<p class="date">${esc(d.venue)}</p>` : ''}</div><img class="bot" src="${art(t, 'bottom')}" alt=""></section>`;
}

const place = (l, label, venue, tm, map, lang) => `<div class="place">${label ? `<h3>${esc(label)}</h3>` : ''}<p>${esc(venue)}</p>${tm ? `<p class="sm">${l.at} ${esc(clock(tm, lang))}</p>` : ''}<a class="btn ghost" target="_blank" rel="noopener" href="${esc(mapUrl(map, venue))}">${l.map}</a></div>`;

export function render(raw, o = {}) {
  const d = clean(raw), t = theme(d.theme), l = labels(d.lang), notes = [d.kids && l.kids, d.photo && l.photo, d.gifts && l.gifts, d.note].filter(Boolean);
  return `<div class="inv" dir="${d.lang === 'en' ? 'ltr' : 'rtl'}" lang="${d.lang}" style="${esc(vars(t))}" data-utc="${d.utc}" data-music="${d.music}">
${o.door ? `<div class="door" id="door"><span class="leaf l"><img src="${art(t, 'door')}" alt=""></span><span class="leaf r"><img src="${art(t, 'door')}" alt=""></span><div class="seal"><p>${esc(o.to ? l.to : l.you)}</p><strong>${esc(o.to || heading(d))}</strong><button class="btn" id="open">${l.open}</button></div></div>` : ''}
<div class="col">${cover(d)}
${d.date ? `<section class="sec when"><h2>${l.when}</h2><p class="big">${esc(longDate(d.date, d.lang))}</p><p>${esc(hijri(d.date, d.lang))}</p>${d.utc ? `<div class="count" id="count">${['d', 'h', 'm', 's'].map(k => `<div><b data-k="${k}">--</b><small>${l[k]}</small></div>`).join('')}</div><p class="over" id="over" hidden data-past="${l.past}" data-today="${l.today}"></p>` : ''}${o.slug && d.utc ? `<a class="btn ghost" href="/i/${esc(o.slug)}/cal.ics">${l.cal}</a>` : ''}</section>` : ''}
${d.venue ? `<section class="sec where"><h2>${l.where}</h2><div class="places">${place(l, d.label1, d.venue, d.venue2 ? d.time : '', d.map, d.lang)}${d.venue2 ? place(l, d.label2, d.venue2, d.time2 || d.time, d.map2, d.lang) : ''}</div></section>` : ''}
${notes.length ? `<section class="sec notes"><h2>${l.notes}</h2><ul>${notes.map(n => `<li>${esc(n)}</li>`).join('')}</ul></section>` : ''}
${d.rsvp ? `<section class="sec rsvp" id="rsvp"><h2>${l.rs}</h2>${d.by ? `<p>${l.by} ${esc(longDate(d.by, d.lang))}</p>` : ''}<form id="rf"><div class="pick"><label><input type="radio" name="status" value="yes" checked><span>${l.yes}</span></label><label><input type="radio" name="status" value="no"><span>${l.no}</span></label></div><label for="rn">${l.name}</label><input id="rn" name="name" required maxlength="60" autocomplete="name" value="${esc(o.to || '')}"><div id="cw"><label for="rc">${l.count}</label><select id="rc" name="count">${Array.from({ length: 10 }, (_, i) => `<option value="${i + 1}">${d.lang === 'en' ? i + 1 : ar(i + 1)}</option>`).join('')}</select></div><label for="rm">${l.msg}</label><textarea id="rm" name="note" maxlength="240" rows="2"></textarea><button class="btn">${l.send}</button><p class="done" role="status" hidden data-ok="${l.thanks}"></p></form></section>` : ''}
${o.brand ? `<footer class="brand"><p>${l.brand}</p><a class="btn" href="/${d.lang === 'en' ? 'en' : ''}?ref=inv">${l.mk}</a></footer>` : '<div class="endpad"></div>'}
</div>${d.music !== 'none' && o.door ? `<button class="mus" id="mus" aria-label="${l.music}" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M9 18V5l11-2v13" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="6.5" cy="18" r="3" fill="currentColor"/><circle cx="17.5" cy="16" r="3" fill="currentColor"/></svg></button>` : ''}</div>`;
}
