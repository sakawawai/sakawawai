// رسم الشهادة على canvas. كل شي محلي بالمتصفح.
(function () {
  var SIZES = { post: { w: 1080, h: 1350 }, a4: { w: 1754, h: 1240 } };

  var THEMES = {
    gold:  { pro: false, ar: 'ذهبي', en: 'Gold', sw: 'linear-gradient(135deg,#fdf3d6,#c99a2e)', text: '#3b2a12', sub: '#7a6640', accent: '#a9781c', nameFont: 'Cairo', titleFont: 'Cairo' },
    night: { pro: false, ar: 'سهرة', en: 'Night', sw: 'linear-gradient(135deg,#0b1030,#4b2a8f)', text: '#ffffff', sub: '#c9c6ee', accent: '#ffd166', nameFont: 'Lalezar', titleFont: 'Cairo' },
    pop:   { pro: false, ar: 'كرتوني', en: 'Comic', sw: 'linear-gradient(135deg,#ffd23f,#ee4266)', text: '#161616', sub: '#3d3d3d', accent: '#d7264c', nameFont: 'Lalezar', titleFont: 'Lalezar' },
    stamp: { pro: true,  ar: 'قرار إداري', en: 'Official memo', sw: 'linear-gradient(135deg,#ffffff,#b9c2cc)', text: '#171a20', sub: '#4a5261', accent: '#b3161d', nameFont: 'Cairo', titleFont: 'Cairo' },
    royal: { pro: true,  ar: 'ملكي', en: 'Royal', sw: 'linear-gradient(135deg,#2a0a18,#8a2448)', text: '#fbeed3', sub: '#dbbf9a', accent: '#e8b64c', nameFont: 'Lalezar', titleFont: 'Cairo' },
    news:  { pro: true,  ar: 'خبر عاجل', en: 'Breaking news', sw: 'linear-gradient(135deg,#efe9dc,#8d877b)', text: '#1b1a17', sub: '#4d493f', accent: '#b3161d', nameFont: 'Lalezar', titleFont: 'Lalezar' }
  };

  var STR = {
    ar: { kicker: 'جوائز الدوام ٢٠٢٦', given: 'تُمنح بكل فخر إلى', sig1: 'لجنة الدوام', sig2: 'الإدارة (مش موافقة)', cta: 'اعمل شهادة لزميلك', memo: 'قرار إداري رقم ٤٠٤ لسنة ٢٠٢٦', memoStamp: 'معتمد', memoStamp2: 'من الإدارة', paper: 'جريدة الدوام', breaking: 'عاجل', paperDate: 'العدد الأخير لسنة ٢٠٢٦', sample: 'معاينة' },
    en: { kicker: 'OFFICE AWARDS 2026', given: 'proudly presented to', sig1: 'The Committee', sig2: 'Management (objects)', cta: 'Make one for a coworker', memo: 'OFFICIAL MEMO No. 404 / 2026', memoStamp: 'APPROVED', memoStamp2: 'BY HR', paper: 'THE DAILY OFFICE', breaking: 'BREAKING', paperDate: 'Final edition of 2026', sample: 'PREVIEW' }
  };

  function font(ctx, weight, size, family) {
    ctx.font = weight + ' ' + Math.round(size) + 'px "' + family + '", "Cairo", system-ui, sans-serif';
  }
  function wrap(ctx, text, maxW) {
    var words = String(text).split(/\s+/).filter(Boolean), lines = [], line = '';
    words.forEach(function (w) {
      var t = line ? line + ' ' + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; }
      else line = t;
    });
    if (line) lines.push(line);
    return lines;
  }
  // يصغّر الخط لين يصير النص ضمن عدد السطور والعرض المطلوب
  function fitLines(ctx, text, weight, family, size, maxW, maxLines, minSize) {
    var lines;
    for (;; size -= 2) {
      font(ctx, weight, size, family);
      lines = wrap(ctx, text, maxW);
      var widest = lines.reduce(function (a, l) { return Math.max(a, ctx.measureText(l).width); }, 0);
      if ((lines.length <= maxLines && widest <= maxW) || size <= minSize) break;
    }
    if (lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] += '…'; }
    return { lines: lines, size: size };
  }
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function rand(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }

  function background(ctx, key, W, H) {
    var g, i, r = rand(7);
    if (key === 'gold') {
      g = ctx.createRadialGradient(W / 2, H * 0.3, 50, W / 2, H / 2, Math.max(W, H) * 0.8);
      g.addColorStop(0, '#fffdf6'); g.addColorStop(1, '#f3e6c4');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      var gg = ctx.createLinearGradient(0, 0, W, H);
      gg.addColorStop(0, '#8d6416'); gg.addColorStop(0.5, '#e3bd5c'); gg.addColorStop(1, '#8d6416');
      ctx.strokeStyle = gg;
      ctx.lineWidth = 18; ctx.strokeRect(34, 34, W - 68, H - 68);
      ctx.lineWidth = 3; ctx.strokeRect(58, 58, W - 116, H - 116);
      ctx.fillStyle = gg;
      [[58, 58], [W - 58, 58], [58, H - 58], [W - 58, H - 58]].forEach(function (p) {
        ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.PI / 4); ctx.fillRect(-20, -20, 40, 40); ctx.restore();
      });
    } else if (key === 'night') {
      g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#0b1030'); g.addColorStop(1, '#2b1a5c');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      var cols = ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#ffffff'];
      for (i = 0; i < 150; i++) {
        var x = r() * W, y = r() * H;
        // القصاصات على الأطراف فقط عشان ما تغطي النص
        if (x > W * 0.12 && x < W * 0.88 && y > H * 0.1) continue;
        ctx.save(); ctx.translate(x, y); ctx.rotate(r() * 6);
        ctx.fillStyle = cols[Math.floor(r() * cols.length)]; ctx.globalAlpha = 0.85;
        ctx.fillRect(-8, -4, 16, 8); ctx.restore();
      }
      ctx.globalAlpha = 1;
      ctx.strokeStyle = '#4cc9f0'; ctx.lineWidth = 3; rr(ctx, 40, 40, W - 80, H - 80, 34); ctx.stroke();
    } else if (key === 'pop') {
      ctx.fillStyle = '#ffd23f'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(238,66,102,.35)';
      for (var yy = 0; yy < H; yy += 34) for (var xx = (yy / 34 % 2) * 17; xx < W; xx += 34) { ctx.beginPath(); ctx.arc(xx, yy, 5, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#161616'; rr(ctx, 66, 66, W - 112, H - 112, 36); ctx.fill();
      ctx.fillStyle = '#fffaf0'; rr(ctx, 46, 46, W - 112, H - 112, 36); ctx.fill();
      ctx.strokeStyle = '#161616'; ctx.lineWidth = 8; ctx.stroke();
    } else if (key === 'stamp') {
      ctx.fillStyle = '#fdfdfb'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(60,110,170,.10)'; ctx.lineWidth = 2;
      for (i = 210; i < H - 60; i += 46) { ctx.beginPath(); ctx.moveTo(70, i); ctx.lineTo(W - 70, i); ctx.stroke(); }
      ctx.strokeStyle = '#171a20'; ctx.lineWidth = 4; ctx.strokeRect(44, 44, W - 88, H - 88);
    } else if (key === 'royal') {
      g = ctx.createRadialGradient(W / 2, H * 0.35, 60, W / 2, H / 2, Math.max(W, H) * 0.75);
      g.addColorStop(0, '#5c1532'); g.addColorStop(1, '#1f0611');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#e8b64c';
      ctx.lineWidth = 6; rr(ctx, 40, 40, W - 80, H - 80, 8); ctx.stroke();
      ctx.lineWidth = 2; rr(ctx, 60, 60, W - 120, H - 120, 8); ctx.stroke();
      [[60, 60, 0], [W - 60, 60, 1], [W - 60, H - 60, 2], [60, H - 60, 3]].forEach(function (c) {
        ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(c[2] * Math.PI / 2);
        for (var k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(0, 0, k * 26, 0, Math.PI / 2); ctx.stroke(); }
        ctx.restore();
      });
    } else {
      ctx.fillStyle = '#f1ecdf'; ctx.fillRect(0, 0, W, H);
      for (i = 0; i < 2600; i++) { ctx.fillStyle = 'rgba(80,70,50,' + (r() * 0.08) + ')'; ctx.fillRect(r() * W, r() * H, 2, 2); }
      ctx.strokeStyle = '#1b1a17'; ctx.lineWidth = 3; ctx.strokeRect(40, 40, W - 80, H - 80);
    }
  }

  function medal(ctx, key, cx, cy, R, emoji) {
    var T = THEMES[key], i;
    if (key !== 'news') {
      // شرائط
      ctx.fillStyle = T.accent;
      [-1, 1].forEach(function (s) {
        ctx.beginPath();
        ctx.moveTo(cx + s * R * 0.2, cy + R * 0.55);
        ctx.lineTo(cx + s * R * 0.95, cy + R * 1.35);
        ctx.lineTo(cx + s * R * 0.55, cy + R * 1.2);
        ctx.lineTo(cx + s * R * 0.35, cy + R * 1.55);
        ctx.lineTo(cx - s * R * 0.05, cy + R * 0.75);
        ctx.closePath(); ctx.fill();
      });
      ctx.beginPath();
      for (i = 0; i < 48; i++) {
        var a = i / 48 * Math.PI * 2, rad = i % 2 ? R * 1.04 : R * 1.16;
        ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
      }
      ctx.closePath(); ctx.fill();
    }
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.9, 0, 7);
    ctx.fillStyle = key === 'news' ? '#ffffff' : '#fff8e8'; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = key === 'pop' || key === 'news' ? '#161616' : T.accent; ctx.stroke();
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = Math.round(R * 1.02) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    ctx.fillStyle = '#000';
    ctx.fillText(emoji, cx, cy + R * 0.06);
  }

  function qr(ctx, text, x, y, size, dark, light) {
    if (typeof qrcode !== 'function') return;
    var q = qrcode(0, 'M'); q.addData(text); q.make();
    var n = q.getModuleCount(), m = size / (n + 4);
    ctx.fillStyle = light; ctx.fillRect(x, y, size, size);
    ctx.fillStyle = dark;
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++)
      if (q.isDark(r, c)) ctx.fillRect(x + (c + 2) * m, y + (r + 2) * m, m + 0.6, m + 0.6);
  }

  // o: {lang, theme, format, name, title, desc, emoji, company, logo, footer, sample, date, siteUrl}
  function draw(canvas, o) {
    var S = SIZES[o.format] || SIZES.post, W = S.w, H = S.h, key = THEMES[o.theme] ? o.theme : 'gold';
    var T = THEMES[key], L = STR[o.lang], a4 = o.format === 'a4';
    var sc = o.scale || 1;
    canvas.width = Math.round(W * sc); canvas.height = Math.round(H * sc);
    var ctx = canvas.getContext('2d');
    ctx.scale(sc, sc);
    ctx.direction = o.lang === 'ar' ? 'rtl' : 'ltr';
    background(ctx, key, W, H);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var cx = W / 2, maxW = a4 ? W - 420 : W - 220;

    // الترويسة
    var kickerY = a4 ? 122 : 128;
    if (key === 'news') {
      font(ctx, 400, a4 ? 82 : 96, 'Lalezar'); ctx.fillStyle = T.text;
      ctx.fillText(L.paper, cx, kickerY - 6);
      ctx.lineWidth = 3; ctx.strokeStyle = T.text;
      var ry = kickerY + (a4 ? 48 : 58);
      [ry, ry + 44].forEach(function (y) { ctx.beginPath(); ctx.moveTo(80, y); ctx.lineTo(W - 80, y); ctx.stroke(); });
      font(ctx, 700, 24, 'Cairo'); ctx.fillText(o.company || L.paperDate, cx, ry + 22);
      ctx.fillStyle = T.accent; ctx.fillRect(cx - 110, ry + 58, 220, 50);
      font(ctx, 400, 36, 'Lalezar'); ctx.fillStyle = '#fff'; ctx.fillText(L.breaking, cx, ry + 84);
    } else {
      font(ctx, 900, a4 ? 36 : 40, 'Cairo'); ctx.fillStyle = T.accent;
      ctx.fillText(key === 'stamp' ? L.memo : L.kicker, cx, kickerY);
      if (o.company) {
        var cf = fitLines(ctx, o.company, 700, 'Cairo', 34, maxW - 200, 1, 20);
        ctx.fillStyle = T.sub; ctx.fillText(cf.lines[0], cx, kickerY + 54);
      }
    }
    if (o.logo) {
      var lh = a4 ? 100 : 96, lw = Math.min(lh * o.logo.width / o.logo.height, 190);
      lh = lw * o.logo.height / o.logo.width;
      ctx.drawImage(o.logo, o.lang === 'ar' ? W - 100 - lw : 100, kickerY - 40, lw, lh);
    }

    // التواقيع فوق التذييل، والتذييل آخر الصفحة
    var qs = a4 ? 104 : 116, fy = H - qs - (a4 ? 66 : 74);
    var sigY = o.footer ? fy - (a4 ? 8 : 64) : H - (a4 ? 130 : 140);
    var top = key === 'news' ? (a4 ? 290 : 326) : (o.company ? kickerY + (a4 ? 80 : 92) : kickerY + (a4 ? 40 : 48));
    var bottom = sigY - (o.footer && a4 ? 26 : 34);
    var tw = key === 'pop' || key === 'news' ? 400 : 900;
    var nw = T.nameFont === 'Lalezar' ? 400 : 900;

    // نقيس المحتوى، وإذا ما وسع نصغّره
    function layout(k) {
      var m = {};
      m.R = (a4 ? 96 : 102) * k * (key === 'news' ? 0.78 : 1);
      m.medal = m.R * (key === 'news' ? 2 : 2.62);
      m.t = fitLines(ctx, o.title, tw, T.titleFont, (a4 ? 76 : 72) * k, maxW, 2, 30);
      m.titleH = m.t.lines.length * m.t.size * 1.34;
      m.given = (a4 ? 38 : 34) * k;
      m.n = fitLines(ctx, o.name, nw, T.nameFont, (a4 ? 132 : 118) * k, maxW, 1, 40);
      m.nameH = m.n.size * 1.45;
      m.d = fitLines(ctx, o.desc, 400, 'Cairo', (a4 ? 42 : 37) * k, maxW - 40, a4 ? 2 : 3, 20);
      m.descH = m.d.lines.length * m.d.size * 1.65;
      m.gap = 22 * k;
      m.total = m.medal + m.titleH + m.given * 1.8 + m.nameH + m.descH + m.gap * 4;
      return m;
    }
    var avail = bottom - top, k = 1, m = layout(k);
    while (m.total > avail && k > 0.62) { k -= 0.03; m = layout(k); }
    var extra = Math.max(0, avail - m.total) / 5;

    var y = top + extra;
    medal(ctx, key, cx, y + m.R * 1.16, m.R, o.emoji);
    ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    y += m.medal + m.gap + extra;

    ctx.fillStyle = T.text; font(ctx, tw, m.t.size, T.titleFont);
    m.t.lines.forEach(function (l) { ctx.fillText(l, cx, y + m.t.size * 0.67); y += m.t.size * 1.34; });
    y += m.gap + extra * 0.6;

    font(ctx, 400, m.given, 'Cairo'); ctx.fillStyle = T.sub;
    ctx.fillText(L.given, cx, y + m.given * 0.9);
    y += m.given * 1.8 + m.gap;

    font(ctx, nw, m.n.size, T.nameFont); ctx.fillStyle = T.accent;
    ctx.fillText(m.n.lines[0], cx, y + m.n.size * 0.6);
    var nwid = Math.min(ctx.measureText(m.n.lines[0]).width + 120, maxW);
    y += m.nameH;
    ctx.strokeStyle = T.accent; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - nwid / 2, y); ctx.lineTo(cx + nwid / 2, y); ctx.stroke();
    y += m.gap + extra * 0.6;

    font(ctx, 400, m.d.size, 'Cairo'); ctx.fillStyle = T.text;
    m.d.lines.forEach(function (l) { ctx.fillText(l, cx, y + m.d.size * 0.82); y += m.d.size * 1.65; });

    var sx = a4 ? 330 : 215;
    ctx.strokeStyle = T.sub; ctx.lineWidth = 2; ctx.fillStyle = T.sub;
    font(ctx, 700, 26, 'Cairo');
    [[sx, L.sig1], [W - sx, L.sig2]].forEach(function (s) {
      ctx.beginPath(); ctx.moveTo(s[0] - 120, sigY); ctx.lineTo(s[0] + 120, sigY); ctx.stroke();
      ctx.fillText(s[1], s[0], sigY + 30);
    });

    if (key === 'stamp') {
      ctx.save();
      ctx.translate(a4 ? W - 300 : W - 215, a4 ? 300 : 335); ctx.rotate(-0.28);
      ctx.strokeStyle = ctx.fillStyle = 'rgba(179,22,29,.82)';
      ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 112, 0, 7); ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 96, 0, 7); ctx.stroke();
      font(ctx, 900, 44, 'Cairo'); ctx.fillText(L.memoStamp, 0, -18);
      font(ctx, 700, 26, 'Cairo'); ctx.fillText(L.memoStamp2, 0, 34);
      ctx.restore();
    }

    if (o.footer) {
      qr(ctx, o.siteUrl, cx - qs / 2, fy, qs, '#111111', '#ffffff');
      // النص على جانبي الرمز
      var off = qs / 2 + 22;
      ctx.fillStyle = T.sub;
      font(ctx, 700, 22, 'Cairo');
      ctx.textAlign = 'center';
      var half = a4 ? 190 : 165;
      var c1 = fitLines(ctx, L.cta, 700, 'Cairo', 24, half * 2 - 40, 1, 16);
      var rightX = cx + off + half - 14, leftX = cx - off - half + 14;
      ctx.fillText(c1.lines[0], o.lang === 'ar' ? rightX : leftX, fy + qs / 2);
      ctx.direction = 'ltr';
      font(ctx, 700, 22, 'Cairo');
      var host = o.siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
      var u = fitLines(ctx, host, 700, 'Cairo', 22, half * 2 - 20, 1, 13);
      ctx.fillText(u.lines[0], o.lang === 'ar' ? leftX : rightX, fy + qs / 2);
      ctx.direction = o.lang === 'ar' ? 'rtl' : 'ltr';
    }

    if (o.sample) {
      ctx.save(); ctx.translate(cx, H / 2); ctx.rotate(-0.5);
      ctx.globalAlpha = 0.17; ctx.fillStyle = key === 'royal' || key === 'night' ? '#fff' : '#000';
      font(ctx, 900, 150, 'Cairo');
      for (var k = -2; k <= 2; k++) ctx.fillText(L.sample + '   ' + L.sample, 0, k * 300);
      ctx.restore();
    }
    return canvas;
  }

  window.CERT = { draw: draw, THEMES: THEMES, SIZES: SIZES };
})();
