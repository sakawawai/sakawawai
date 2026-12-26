(function () {
  'use strict';
  var C = window.DAWAM_CONFIG, lang = document.documentElement.lang === 'en' ? 'en' : 'ar';
  var list = window.AWARDS[lang], themes = window.CERT.THEMES;
  var $ = function (id) { return document.getElementById(id); };

  var S = lang === 'ar' ? {
    custom: '✏️ لقب من تأليفي…', namePh: 'اسم زميلك', sample: 'أبو الأفكار', sampleTitle: 'لقب من تأليفك', sampleDesc: 'اكتب هون سبب استحقاق هذا اللقب العظيم.',
    needName: 'اكتب الاسم أول 🙂', shared: 'تمت المشاركة ✅', downloaded: 'تنزّلت الصورة ✅', copied: 'انتسخ الرابط ✅', failed: 'ما زبطت المشاركة. نزّل الصورة وابعتها.',
    shareText: function (n) { return '🏆 ' + n + '، مبروك! وصلتك جائزة من جوائز الدوام:'; },
    teamNeed: 'اكتب اسم واحد على الأقل، كل اسم بسطر.', male: 'ذكر', female: 'أنثى', dl: 'تنزيل', unlocked: 'انفتحت حزمة الحفلة. شكرًا إلك! 🎉', launch: 'كل المزايا مجانية لفترة الإطلاق 🎁'
  } : {
    custom: '✏️ Write my own…', namePh: "Coworker's name", sample: 'Alex', sampleTitle: 'Your own award title', sampleDesc: 'Write why this legend deserves it.',
    needName: 'Type a name first 🙂', shared: 'Shared ✅', downloaded: 'Image downloaded ✅', copied: 'Link copied ✅', failed: 'Sharing failed. Download the image and send it.',
    shareText: function (n) { return '🏆 ' + n + ', congratulations! You won an office award:'; },
    teamNeed: 'Add at least one name, one per line.', male: 'He', female: 'She', dl: 'Download', unlocked: 'Party pack unlocked. Thank you! 🎉', launch: 'Everything is free during launch 🎁'
  };

  // ---------- حالة الدفع ----------
  var params = new URLSearchParams(location.search);
  function stored(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function store(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* وضع خاص */ } }
  var paidNow = params.get('paid') === '1';
  if (paidNow) { store('dawam_pro', '1'); history.replaceState(null, '', location.pathname + location.hash); }
  var isPro = paidNow || stored('dawam_pro') === '1';
  function open_() { return isPro || !C.payUrl; }

  var state = { theme: 'gold', format: 'post', female: false, logo: null };

  // ---------- أدوات ----------
  function toast(msg) {
    var t = $('toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(t._h); t._h = setTimeout(function () { t.classList.remove('on'); }, 2800);
  }
  function fontsReady(text) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var t = text + ' جوائز Awards 2026';
    return Promise.all(['400 40px Cairo', '700 40px Cairo', '900 40px Cairo', '400 40px Lalezar']
      .map(function (f) { return document.fonts.load(f, t).catch(function () {}); }));
  }
  function awardById(id) { return list.filter(function (a) { return a.id === id; })[0]; }
  function awardText(a, female) {
    return { title: window.AWARDS.gender(a.title, female), desc: window.AWARDS.gender(a.desc, female), emoji: a.emoji };
  }
  function clip(s, n) { return String(s || '').slice(0, n); }

  // ---------- الشهادة المفردة ----------
  function currentData() {
    var id = $('award').value, at;
    if (id === '_custom') {
      at = { title: $('ctitle').value.trim() || S.sampleTitle, desc: $('cdesc').value.trim() || S.sampleDesc, emoji: $('cemoji').value.trim() || '🏅' };
    } else at = awardText(awardById(id), state.female);
    return { id: id, name: $('name').value.trim(), title: at.title, desc: at.desc, emoji: at.emoji };
  }
  function usesPro() {
    return themes[state.theme].pro || !!$('company').value.trim() || !!state.logo;
  }
  function certOptions(d) {
    var locked = usesPro() && !open_();
    return {
      lang: lang, theme: state.theme, format: state.format, name: d.name || S.sample, title: d.title, desc: d.desc, emoji: d.emoji,
      company: clip($('company').value.trim(), 60), logo: state.logo,
      footer: !(open_() && $('nofooter').checked), sample: locked, siteUrl: C.siteUrl
    };
  }
  var pending = 0;
  function render() {
    var ticket = ++pending, d = currentData();
    return fontsReady(d.name + d.title + d.desc).then(function () {
      if (ticket !== pending) return;
      window.CERT.draw($('preview'), certOptions(d));
      $('prohint').hidden = !(usesPro() && !open_());
    });
  }

  function canvasBlob(cv) {
    return new Promise(function (res, rej) { cv.toBlob(function (b) { b ? res(b) : rej(new Error('blob')); }, 'image/png'); });
  }
  function save(blob, filename) {
    var a = document.createElement('a'), u = URL.createObjectURL(blob);
    a.href = u; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(u); }, 4000);
  }
  function fileName(n) { return 'award-' + (String(n).replace(/[\\/:*?"<>|\s]+/g, '-').slice(0, 30) || 'x') + '.png'; }

  function shareLink() {
    var d = currentData();
    var o = { n: d.name, a: d.id, f: state.female ? 1 : 0, t: themes[state.theme].pro && !open_() ? 'gold' : state.theme };
    if (d.id === '_custom') { o.ct = d.title; o.cd = d.desc; o.ce = d.emoji; }
    var q = new URLSearchParams(o).toString();
    return location.origin + location.pathname + '#' + q;
  }
  function guard() {
    if (!$('name').value.trim()) { toast(S.needName); $('name').focus(); return false; }
    if (usesPro() && !open_()) { paywall(); return false; }
    return true;
  }

  function doDownload() {
    if (!guard()) return;
    render().then(function () { return canvasBlob($('preview')); })
      .then(function (b) { save(b, fileName($('name').value)); toast(S.downloaded); });
  }
  function doShare() {
    if (!guard()) return;
    var name = $('name').value.trim(), link = shareLink(), text = S.shareText(name);
    // الرسم متزامن هون عشان iOS ما يرفض المشاركة
    window.CERT.draw($('preview'), certOptions(currentData()));
    canvasBlob($('preview')).then(function (b) {
      var file = new File([b], fileName(name), { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        return navigator.share({ files: [file], text: text + '\n' + link }).then(function () { toast(S.shared); });
      }
      save(b, file.name);
      window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + link), '_blank', 'noopener');
    }).catch(function (e) { if (!e || e.name !== 'AbortError') toast(S.failed); });
  }
  function copyLink() {
    if (!$('name').value.trim()) { toast(S.needName); $('name').focus(); return; }
    var link = shareLink();
    (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject())
      .then(function () { toast(S.copied); })
      .catch(function () { window.prompt('', link); });
  }

  // ---------- حزمة الحفلة: كل الفريق ----------
  var team = [], THUMB = 0.34;
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function buildTeam() {
    var names = $('names').value.split(/\n|,|،/).map(function (s) { return clip(s.trim(), 40); }).filter(Boolean).slice(0, 60);
    if (!names.length) { toast(S.teamNeed); return; }
    var pool = [];
    while (pool.length < names.length) pool = pool.concat(shuffle(list.slice()));
    team = names.map(function (n, i) { return { name: n, id: pool[i].id, female: false }; });
    drawTeam();
  }
  function teamOptions(m, scale) {
    var at = awardText(awardById(m.id), m.female);
    var o = certOptions({ name: m.name, title: at.title, desc: at.desc, emoji: at.emoji });
    if (scale) o.scale = scale;
    return o;
  }
  function drawTeam() {
    var box = $('team'); box.textContent = '';
    $('teamactions').hidden = !team.length;
    return fontsReady(team.map(function (m) { return m.name; }).join(' ')).then(function () {
      team.forEach(function (m) {
        var card = document.createElement('div'); card.className = 'member';
        var cv = document.createElement('canvas');
        window.CERT.draw(cv, teamOptions(m, THUMB));
        var sel = document.createElement('select');
        list.forEach(function (a) {
          var op = document.createElement('option'); op.value = a.id; op.textContent = a.emoji + ' ' + window.AWARDS.gender(a.title, m.female); sel.appendChild(op);
        });
        sel.value = m.id;
        sel.onchange = function () { m.id = sel.value; window.CERT.draw(cv, teamOptions(m, THUMB)); };
        var row = document.createElement('div'); row.className = 'row';
        var g = document.createElement('button'); g.type = 'button'; g.className = 'ghost';
        g.textContent = m.female ? S.female : S.male;
        g.onclick = function () { m.female = !m.female; drawTeam(); };
        var d = document.createElement('button'); d.type = 'button'; d.textContent = S.dl;
        d.onclick = function () {
          if (usesPro() && !open_()) return paywall();
          var full = document.createElement('canvas');
          window.CERT.draw(full, teamOptions(m));
          canvasBlob(full).then(function (b) { save(b, fileName(m.name)); });
        };
        if (lang === 'ar') row.appendChild(g);
        row.appendChild(d);
        card.appendChild(cv); card.appendChild(sel); card.appendChild(row); box.appendChild(card);
      });
    });
  }

  // ZIP بدون ضغط (PNG مضغوط أصلًا)
  var CRC = (function () { var t = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { var c = 0xffffffff; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], central = [], offset = 0;
    function head(sig, len) { var b = new DataView(new ArrayBuffer(len)); b.setUint32(0, sig, true); return b; }
    files.forEach(function (f) {
      var name = enc.encode(f.name), crc = crc32(f.data);
      var h = head(0x04034b50, 30);
      h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, 0x5b9a, true);
      h.setUint32(14, crc, true); h.setUint32(18, f.data.length, true); h.setUint32(22, f.data.length, true); h.setUint16(26, name.length, true);
      parts.push(h.buffer, name, f.data);
      var c = head(0x02014b50, 46);
      c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(14, 0x5b9a, true);
      c.setUint32(16, crc, true); c.setUint32(20, f.data.length, true); c.setUint32(24, f.data.length, true); c.setUint16(28, name.length, true); c.setUint32(42, offset, true);
      central.push(c.buffer, name);
      offset += 30 + name.length + f.data.length;
    });
    var csize = central.reduce(function (s, p) { return s + p.byteLength; }, 0);
    var e = head(0x06054b50, 22);
    e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, csize, true); e.setUint32(16, offset, true);
    return new Blob(parts.concat(central, [e.buffer]), { type: 'application/zip' });
  }
  // يرسم أعضاء الفريق واحدًا واحدًا على نفس الـcanvas
  function eachMember(options, fn) {
    var cv = document.createElement('canvas');
    return team.reduce(function (chain, m, i) {
      return chain.then(function () { window.CERT.draw(cv, options(m)); return fn(cv, m, i); });
    }, Promise.resolve());
  }
  function downloadZip() {
    if (!team.length) return;
    if (!open_()) return paywall();
    var files = [];
    eachMember(teamOptions, function (cv, m, i) {
      return canvasBlob(cv).then(function (b) { return b.arrayBuffer(); })
        .then(function (buf) { files.push({ name: (i + 1) + '-' + fileName(m.name), data: new Uint8Array(buf) }); });
    }).then(function () { save(zip(files), 'office-awards-2026.zip'); })
      .catch(function () { toast(S.failed); });
  }
  function printAll() {
    if (!team.length) return;
    if (!open_()) return paywall();
    var box = $('printarea'); box.textContent = '';
    fontsReady('').then(function () {
      return eachMember(function (m) { var o = teamOptions(m); o.format = 'a4'; return o; }, function (cv) {
        var img = new Image(); box.appendChild(img);
        return new Promise(function (res) { img.onload = res; img.src = cv.toDataURL('image/jpeg', 0.92); });
      });
    }).then(function () { window.print(); });
  }

  // ---------- الدفع ----------
  function paywall() {
    var m = $('paywall');
    if (typeof m.showModal === 'function') m.showModal(); else m.setAttribute('open', '');
  }
  function setupPay() {
    var priced = !!C.payUrl;
    [].forEach.call(document.querySelectorAll('[data-paid]'), function (el) { el.hidden = !priced || isPro; });
    [].forEach.call(document.querySelectorAll('[data-launch]'), function (el) { el.hidden = priced; });
    [].forEach.call(document.querySelectorAll('.price'), function (el) { el.textContent = lang === 'ar' ? C.priceAr : C.priceEn; });
    $('nofooterrow').hidden = !open_();
    if (!priced) return;
    [].forEach.call(document.querySelectorAll('a.buy'), function (a) {
      a.href = C.payUrl;
      a.addEventListener('click', function () { $('ipaid').hidden = false; });
    });
    $('ipaid').onclick = function () {
      isPro = true; store('dawam_pro', '1'); $('paywall').close && $('paywall').close();
      setupPay(); render(); if (team.length) drawTeam(); toast(S.unlocked);
    };
  }

  // ---------- تهيئة ----------
  function init() {
    var sel = $('award');
    list.forEach(function (a) { var o = document.createElement('option'); o.value = a.id; sel.appendChild(o); });
    var cu = document.createElement('option'); cu.value = '_custom'; cu.textContent = S.custom; sel.appendChild(cu);
    function labels() {
      list.forEach(function (a, i) { sel.options[i].textContent = a.emoji + ' ' + window.AWARDS.gender(a.title, state.female); });
    }
    labels();

    var tw = $('themes');
    Object.keys(themes).forEach(function (k) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'sw'; b.dataset.k = k;
      var dot = document.createElement('i'); dot.style.background = themes[k].sw;
      var s = document.createElement('span'); s.textContent = themes[k][lang];
      b.appendChild(dot); b.appendChild(s);
      if (themes[k].pro) { var p = document.createElement('em'); p.textContent = '★'; p.setAttribute('data-paid', ''); b.appendChild(p); }
      b.onclick = function () { state.theme = k; mark(); render(); if (team.length) drawTeam(); };
      tw.appendChild(b);
    });
    function mark() { [].forEach.call(tw.children, function (b) { b.setAttribute('aria-pressed', String(b.dataset.k === state.theme)); }); }

    [].forEach.call(document.querySelectorAll('input[name=gender]'), function (r) {
      r.onchange = function () { state.female = r.value === 'f'; labels(); render(); };
    });
    [].forEach.call(document.querySelectorAll('input[name=format]'), function (r) {
      r.onchange = function () { state.format = r.value; render(); if (team.length) drawTeam(); };
    });
    ['name', 'ctitle', 'cdesc', 'cemoji', 'company'].forEach(function (id) { $(id).addEventListener('input', render); });
    $('company').addEventListener('change', function () { if (team.length) drawTeam(); });
    $('nofooter').onchange = function () { render(); if (team.length) drawTeam(); };
    sel.onchange = function () { $('customrow').hidden = sel.value !== '_custom'; render(); };
    $('dice').onclick = function () {
      sel.value = list[Math.floor(Math.random() * list.length)].id; $('customrow').hidden = true; render();
    };
    $('logo').onchange = function () {
      var f = this.files && this.files[0];
      if (!f) { state.logo = null; if (team.length) drawTeam(); return render(); }
      var img = new Image(), u = URL.createObjectURL(f);
      img.onload = function () { state.logo = img; URL.revokeObjectURL(u); render(); if (team.length) drawTeam(); };
      img.src = u;
    };
    $('download').onclick = doDownload;
    $('share').onclick = doShare;
    $('copylink').onclick = copyLink;
    $('maketeam').onclick = buildTeam;
    $('zip').onclick = downloadZip;
    $('print').onclick = printAll;
    $('closepay').onclick = function () { var m = $('paywall'); m.close ? m.close() : m.removeAttribute('open'); };

    // رابط مشاركة: #n=..&a=..&t=..
    var h = new URLSearchParams(location.hash.slice(1));
    if (!h.get('n') && h.get('a') && awardById(h.get('a'))) sel.value = h.get('a'); // من صفحة الأفكار
    if (h.get('n')) {
      $('name').value = clip(h.get('n'), 40);
      state.female = h.get('f') === '1';
      var fr = document.querySelector('input[name=gender][value=' + (state.female ? 'f' : 'm') + ']'); if (fr) fr.checked = true;
      labels();
      var a = h.get('a');
      if (a === '_custom') {
        sel.value = a; $('customrow').hidden = false;
        $('ctitle').value = clip(h.get('ct'), 80); $('cdesc').value = clip(h.get('cd'), 160); $('cemoji').value = clip(h.get('ce'), 8);
      } else if (awardById(a)) sel.value = a;
      var th = h.get('t');
      if (Object.prototype.hasOwnProperty.call(themes, th) && (!themes[th].pro || !C.payUrl)) state.theme = th;
      $('got').hidden = false;
      $('makeown').onclick = function () {
        history.replaceState(null, '', location.pathname); $('got').hidden = true; $('name').value = ''; $('name').focus(); render();
      };
    }
    if (paidNow) toast(S.unlocked);
    mark(); setupPay(); render();
  }
  init();
})();
