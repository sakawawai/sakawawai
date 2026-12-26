// يولّد صفحات HTML وخريطة الموقع: node tools/build.mjs
import { writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const A = require('../dawam/js/awards.js');
const OUT = new URL('../dawam/', import.meta.url);
const BASE = 'https://sakawawai.github.io/sakawawai/dawam/';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const T = {
  ar: {
    dir: 'rtl', other: 'en', otherName: 'English', brand: 'جوائز الدوام ٢٠٢٦',
    title: 'جوائز الدوام ٢٠٢٦ — شهادات مضحكة للموظفين وزملاء الشغل (مجانًا)',
    desc: 'اصنع شهادة مضحكة لزميلك بأقل من دقيقة: اختار اللقب، اكتب الاسم، وابعتها على قروب الشغل. أفكار جاهزة لحفلة نهاية السنة، بدون تسجيل.',
    h1: 'وزّع جوائز آخر السنة على الدوام', lead: 'اختار لقب، اكتب اسم زميلك، وابعت الشهادة على القروب. بدون تسجيل، وكل إشي بضل بجهازك.',
    got: '🎉 وصلتك جائزة! ردّها لصاحبها:', makeown: 'اعمل شهادة لزميلك',
    name: 'اسم الفائز', namePh: 'مثلاً: أبو محمد', gender: 'الصيغة', male: 'مذكر', female: 'مؤنث', award: 'اللقب', dice: 'لقب عشوائي', ctitle: 'عنوان اللقب', cdesc: 'سبب الاستحقاق', cemoji: 'رمز', theme: 'التصميم', format: 'المقاس', post: 'للمشاركة', a4: 'للطباعة A4',
    extras: 'اسم الشركة وشعارها (اختياري)', company: 'اسم الشركة أو القسم', logo: 'الشعار', nofooter: 'شيل رمز الموقع من أسفل الشهادة',
    share: '📤 ابعتها', download: '⬇️ نزّل الصورة', copylink: '🔗 انسخ رابط الشهادة', prohint: 'هاي معاينة لمزايا حزمة الحفلة.',
    teamH: 'حفلة نهاية السنة؟ وزّع على كل الفريق', teamP: 'اكتب أسماء الفريق، كل اسم بسطر، وبنوزّع عليهم ألقاب عشوائية. بتقدر تغيّر أي لقب.', names: 'أحمد\nسارة\nخالد', maketeam: '🎲 وزّع الألقاب', zip: '🗜️ نزّل الكل ZIP', print: '🖨️ اطبع الكل / PDF',
    payH: 'حزمة الحفلة 🎉', f1: 'ثلاث تصاميم زيادة: قرار إداري، ملكي، خبر عاجل', f2: 'اسم شركتك وشعارها على الشهادة', f3: 'كل الفريق بكبسة وحدة: ZIP أو PDF للطباعة', f4: 'بدون رمز الموقع أسفل الشهادة',
    once: 'دفعة وحدة، مش اشتراك', buy: 'افتح الحزمة —', ipaid: 'دفعت ✅ افتح الحزمة', trust: 'بعد الدفع ارجع لهون واكبس الزر. بنثق فيك 🤝', close: 'سكّر', openpack: '★ حزمة الحفلة',
    launch: '🎁 كل المزايا مجانية لفترة الإطلاق.',
    ideas: 'كل أفكار الألقاب', privacy: 'ما بنجمع أي بيانات: الأسماء والشعارات ما بتطلع من جهازك.', preview: 'معاينة الشهادة',
    ideasTitle: 'أكثر من ٣٠ فكرة لألقاب وجوائز مضحكة للموظفين (٢٠٢٦)', ideasDesc: 'قائمة ألقاب مضحكة ومحترمة للموظفين وزملاء الشغل لحفلة نهاية السنة، مع سبب لكل لقب وزر يحوّله لشهادة جاهزة.',
    ideasLead: 'ألقاب خفيفة الدم عن عادات الشغل بس، بدون أي تعليق على الشكل أو الأصل. اكبس على أي لقب وحوّله لشهادة.', make: 'اعمل الشهادة ←', back: 'ارجع لصانع الشهادات',
    tipsH: 'كيف تعمل حفلة جوائز ناجحة بربع ساعة', tips: ['اختار ألقاب بتضحّك صاحبها قبل غيره.', 'وزّع لقب لكل واحد، ما تنسى حدا.', 'خلّي لقب «بطارية الفريق» لحدا بيستاهل فعلاً.', 'اطبع الشهادات A4 وسلّمها مع قهوة وكيك.'],
    cats: { meet: 'الاجتماعات', mail: 'الإيميل والواتساب', food: 'القهوة والأكل', tech: 'التقنية', sales: 'المبيعات والأرقام', mgmt: 'الإدارة', day: 'يوميات الدوام' }
  },
  en: {
    dir: 'ltr', other: 'ar', otherName: 'العربية', brand: 'Office Awards 2026',
    title: 'Office Awards 2026 — Funny Certificate Maker for Coworkers (Free)',
    desc: 'Make a funny award certificate for a coworker in under a minute: pick a title, type a name, send it to the team chat. Ready-made ideas for your end-of-year party, no sign-up.',
    h1: 'Hand out the end-of-year office awards', lead: "Pick an award, type your coworker's name, drop the certificate in the team chat. No sign-up, and everything stays on your device.",
    got: '🎉 You got an award! Return the favour:', makeown: 'Make one for a coworker',
    name: 'Winner', namePh: 'e.g. Alex', gender: 'Form', male: 'He', female: 'She', award: 'Award', dice: 'Random award', ctitle: 'Award title', cdesc: 'Why they earned it', cemoji: 'Icon', theme: 'Design', format: 'Size', post: 'For sharing', a4: 'A4 print',
    extras: 'Company name and logo (optional)', company: 'Company or team name', logo: 'Logo', nofooter: 'Remove the site code from the bottom',
    share: '📤 Send it', download: '⬇️ Download', copylink: '🔗 Copy certificate link', prohint: 'This is a preview of Party Pack features.',
    teamH: 'Office party? Award the whole team', teamP: 'Type your team, one name per line, and we hand out random awards. Change any of them.', names: 'Alex\nSam\nJordan', maketeam: '🎲 Hand out awards', zip: '🗜️ Download all (ZIP)', print: '🖨️ Print all / PDF',
    payH: 'Party Pack 🎉', f1: 'Three extra designs: Official memo, Royal, Breaking news', f2: 'Your company name and logo on the certificate', f3: 'The whole team in one click: ZIP or print-ready PDF', f4: 'No site code at the bottom',
    once: 'One-time payment, no subscription', buy: 'Unlock the pack —', ipaid: 'I paid ✅ unlock', trust: "Come back after paying and press the button. We trust you 🤝", close: 'Close', openpack: '★ Party Pack',
    launch: '🎁 Everything is free during launch.',
    ideas: 'All award ideas', privacy: 'We collect nothing: names and logos never leave your device.', preview: 'Certificate preview',
    ideasTitle: 'Funny Office Awards 2026: 30 Ideas With Ready Certificates', ideasDesc: 'Funny, work-safe award ideas for coworkers and end-of-year parties, each with a reason and a one-click printable certificate.',
    ideasLead: 'Work-safe jokes about work habits only: nothing about looks or background. Click any award to turn it into a certificate.', make: 'Make this certificate →', back: 'Back to the certificate maker',
    tipsH: 'Run an awards ceremony in 15 minutes', tips: ['Pick awards the winner will laugh at first.', 'Give everyone one. Leave nobody out.', 'Save "The Team Battery" for someone who really earned it.', 'Print on A4 and hand them out with cake.'],
    cats: { meet: 'Meetings', mail: 'Email and chat', food: 'Coffee and snacks', tech: 'Tech', sales: 'Sales and numbers', mgmt: 'Management', day: 'Daily office life' }
  }
};

const url = (l, sub = '') => BASE + (l === 'en' ? 'en/' : '') + sub;

function head(l, { title, desc, sub, root }) {
  const t = T[l];
  return `<!doctype html>
<html lang="${l}" dir="${t.dir}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url(l, sub)}">
<link rel="alternate" hreflang="ar" href="${url('ar', sub)}">
<link rel="alternate" hreflang="en" href="${url('en', sub)}">
<link rel="alternate" hreflang="x-default" href="${url('en', sub)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url(l, sub)}">
<meta property="og:image" content="${BASE}img/og-${l}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#2b1a5c">
<link rel="icon" href="${root}img/favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="${root}css/app.css">`;
}

function header(l, sub, root) {
  const t = T[l];
  const other = l === 'ar' ? `${root}en/${sub}` : `${root}${sub}`;
  return `<header class="top"><a class="brand" href="${root}${l === 'en' ? 'en/' : ''}">🏆 ${t.brand}</a>
<nav><a href="${root}${l === 'en' ? 'en/' : ''}ideas/">${t.ideas}</a><a href="${other}" lang="${t.other}">${t.otherName}</a></nav></header>`;
}

function app(l) {
  const t = T[l], root = l === 'en' ? '../' : './';
  const ld = { '@context': 'https://schema.org', '@type': 'WebApplication', name: t.brand, url: url(l), description: t.desc, applicationCategory: 'EntertainmentApplication', operatingSystem: 'Any', inLanguage: l, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } };
  const opt = (name, value, label, checked) => `<label class="pill"><input type="radio" name="${name}" value="${value}"${checked ? ' checked' : ''}><span>${label}</span></label>`;
  return `${head(l, { title: t.title, desc: t.desc, sub: '', root })}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
${header(l, '', root)}
<main>
<section class="hero"><h1>${t.h1}</h1><p>${t.lead}</p></section>
<div id="got" class="got" hidden><span>${t.got}</span> <button type="button" id="makeown">${t.makeown}</button></div>
<div class="maker">
<form class="panel" onsubmit="return false">
<label class="f"><b>${t.name}</b><input id="name" type="text" maxlength="40" autocomplete="off" placeholder="${esc(t.namePh)}"></label>
${l === 'ar' ? `<fieldset class="f"><b>${t.gender}</b>${opt('gender', 'm', t.male, true)}${opt('gender', 'f', t.female)}</fieldset>` : ''}
<label class="f"><b>${t.award}</b><span class="with-btn"><select id="award"></select><button type="button" id="dice" title="${esc(t.dice)}" aria-label="${esc(t.dice)}">🎲</button></span></label>
<div id="customrow" class="custom" hidden>
<label class="f"><b>${t.ctitle}</b><input id="ctitle" type="text" maxlength="80"></label>
<label class="f"><b>${t.cdesc}</b><input id="cdesc" type="text" maxlength="160"></label>
<label class="f short"><b>${t.cemoji}</b><input id="cemoji" type="text" maxlength="8" value="🏅"></label>
</div>
</form>
<div class="stage">
<canvas id="preview" width="1080" height="1350" role="img" aria-label="${esc(t.preview)}"></canvas>
<p id="prohint" class="prohint" hidden>${t.prohint} <button type="button" class="link" onclick="document.getElementById('paywall').showModal()">${t.openpack}</button></p>
<div class="actions"><button type="button" id="share" class="primary">${t.share}</button><button type="button" id="download">${t.download}</button><button type="button" id="copylink" class="ghost">${t.copylink}</button></div>
<p class="launch" data-launch hidden>${t.launch}</p>
</div>
<form class="panel look" onsubmit="return false">
<div class="f"><b>${t.theme}</b><div id="themes" class="themes"></div></div>
<fieldset class="f"><b>${t.format}</b>${opt('format', 'post', t.post, true)}${opt('format', 'a4', t.a4)}</fieldset>
<details class="f"><summary>${t.extras}</summary>
<label class="f"><b>${t.company}</b><input id="company" type="text" maxlength="60"></label>
<label class="f"><b>${t.logo}</b><input id="logo" type="file" accept="image/*"></label>
<label class="check" id="nofooterrow" hidden><input type="checkbox" id="nofooter"> ${t.nofooter}</label>
</details>
</form>
</div>
<section class="panel teamsec">
<h2>${t.teamH}</h2><p>${t.teamP}</p>
<textarea id="names" rows="5" placeholder="${esc(t.names)}" aria-label="${esc(t.teamP)}"></textarea>
<div class="actions"><button type="button" id="maketeam" class="primary">${t.maketeam}</button></div>
<div id="teamactions" class="actions" hidden><button type="button" id="zip">${t.zip}</button><button type="button" id="print">${t.print}</button></div>
<div id="team" class="team"></div>
</section>
<section class="panel pack" data-paid hidden>
<h2>${t.payH}</h2><ul><li>${t.f1}</li><li>${t.f2}</li><li>${t.f3}</li><li>${t.f4}</li></ul>
<p><button type="button" class="primary" onclick="document.getElementById('paywall').showModal()">${t.buy} <span class="price"></span></button></p>
</section>
</main>
<dialog id="paywall">
<h2>${t.payH}</h2><ul><li>${t.f1}</li><li>${t.f2}</li><li>${t.f3}</li><li>${t.f4}</li></ul>
<p class="once">${t.once}</p>
<p><a class="btn primary buy" target="_blank" rel="noopener" href="#">${t.buy} <span class="price"></span></a></p>
<p><button type="button" id="ipaid" hidden>${t.ipaid}</button></p>
<p class="small">${t.trust}</p>
<button type="button" id="closepay" class="link">${t.close}</button>
</dialog>
<footer><p>${t.privacy}</p><p><a href="${root}${l === 'en' ? 'en/' : ''}ideas/">${t.ideas}</a></p></footer>
<div id="toast" role="status"></div>
<div id="printarea"></div>
<script src="${root}js/config.js"></script>
<script src="${root}js/qrcode.js"></script>
<script src="${root}js/awards.js"></script>
<script src="${root}js/cert.js"></script>
<script src="${root}js/app.js"></script>
</body>
</html>
`;
}

function ideas(l) {
  const t = T[l], root = l === 'en' ? '../../' : '../';
  const home = root + (l === 'en' ? 'en/' : '');
  const cats = Object.keys(t.cats).map((c) => {
    const items = A[l].filter((a) => a.cat === c);
    if (!items.length) return '';
    return `<h2>${t.cats[c]}</h2><ul class="ideas">` + items.map((a) => {
      const title = A.gender(a.title, false), desc = A.gender(a.desc, false);
      const link = `${home}#a=${a.id}&n=${encodeURIComponent(l === 'ar' ? 'اسم زميلك' : 'Your coworker')}`;
      return `<li><span class="em">${a.emoji}</span><div><h3>${esc(title)}</h3><p>${esc(desc)}</p><a href="${link}">${t.make}</a></div></li>`;
    }).join('') + '</ul>';
  }).join('\n');
  return `${head(l, { title: t.ideasTitle, desc: t.ideasDesc, sub: 'ideas/', root })}
</head>
<body>
${header(l, 'ideas/', root)}
<main class="narrow">
<section class="hero"><h1>${t.ideasTitle}</h1><p>${t.ideasLead}</p><p><a class="btn primary" href="${home}">${t.makeown}</a></p></section>
${cats}
<section class="panel"><h2>${t.tipsH}</h2><ol>${t.tips.map((x) => `<li>${x}</li>`).join('')}</ol><p><a class="btn" href="${home}">${t.back}</a></p></section>
</main>
<footer><p>${t.privacy}</p></footer>
</body>
</html>
`;
}

writeFileSync(new URL('index.html', OUT), app('ar'));
writeFileSync(new URL('en/index.html', OUT), app('en'));
writeFileSync(new URL('ideas/index.html', OUT), ideas('ar'));
writeFileSync(new URL('en/ideas/index.html', OUT), ideas('en'));
const urls = [url('ar'), url('en'), url('ar', 'ideas/'), url('en', 'ideas/')];
writeFileSync(new URL('sitemap.xml', OUT), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log('built', urls.length, 'pages; awards ar', A.ar.length, 'en', A.en.length);
