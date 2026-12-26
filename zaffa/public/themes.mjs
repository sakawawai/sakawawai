// Zaffa theme art. Pure functions returning SVG strings: shared by the server,
// the live editor preview and the image exporter. No DOM access here.
const r1 = n => Math.round(n * 10) / 10;
const rng = s => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
const svg = (w, h, body, extra = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${extra}>${body}</svg>`;
const rep = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const poly = (pts, fill, x = '') => `<path d="M${pts.map(p => p.map(r1).join(' ')).join('L')}Z" fill="${fill}" ${x}/>`;
const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
const starPts = (cx, cy, R, r, n, off = 0) => Array.from({ length: n * 2 }, (_, i) => {
  const a = off + (i * Math.PI) / n, q = i % 2 ? r : R; return [cx + q * Math.cos(a), cy + q * Math.sin(a)];
});

/* ---------- Najd: mud-brick walls, gypsum triangles, painted doors ---------- */
const N = { mud: '#a4532b', mud2: '#8a4322', gyp: '#fff4e0', teal: '#0f6e6e', teal2: '#0b5656', red: '#c8362b', yel: '#f2b632', blue: '#1d4e89' };
const sunburst = (cx, cy, R, a = N.yel, b = N.red, c = N.gyp) =>
  `<circle cx="${cx}" cy="${cy}" r="${R}" fill="${b}"/>` + rep(12, i => {
    const t = (i * Math.PI) / 6, d = Math.PI / 12;
    return poly([[cx + R * .3 * Math.cos(t - d), cy + R * .3 * Math.sin(t - d)], [cx + R * .93 * Math.cos(t), cy + R * .93 * Math.sin(t)], [cx + R * .3 * Math.cos(t + d), cy + R * .3 * Math.sin(t + d)]], i % 2 ? c : a);
  }) + `<circle cx="${cx}" cy="${cy}" r="${r1(R * .24)}" fill="${N.blue}"/><circle cx="${cx}" cy="${cy}" r="${r1(R * .1)}" fill="${c}"/>`;
const triRow = (x, y, w, n, h, fill, up = true) => { const s = w / n; return rep(n, i => poly(up ? [[x + i * s + s * .08, y + h], [x + (i + .5) * s, y], [x + (i + .92) * s, y + h]] : [[x + i * s + s * .08, y], [x + (i + .5) * s, y + h], [x + (i + .92) * s, y]], fill)); };
const najdDoor = () => {
  const P = (y, h, body) => `<rect x="16" y="${y}" width="168" height="${h}" fill="${N.teal2}"/><rect x="21" y="${y + 5}" width="158" height="${h - 10}" fill="none" stroke="${N.yel}" stroke-width="2"/>${body}`;
  return svg(200, 800, `<rect width="200" height="800" fill="${N.teal}"/>` + rep(4, i => `<rect x="${i * 50}" width="1.5" height="800" fill="${N.teal2}"/>`) +
    P(24, 168, sunburst(100, 108, 66) + [[38, 46], [162, 46], [38, 170], [162, 170]].map(([x, y]) => poly([[x - 9, y], [x, y - 9], [x + 9, y], [x, y + 9]], N.gyp)).join('')) +
    P(212, 96, triRow(30, 224, 140, 7, 32, N.gyp) + triRow(30, 262, 140, 7, 32, N.red, false)) +
    P(328, 168, rep(3, j => rep(3, i => { const x = 50 + i * 50, y = 362 + j * 50; return poly([[x - 23, y], [x, y - 23], [x + 23, y], [x, y + 23]], (i + j) % 2 ? N.yel : N.gyp) + poly([[x - 12, y], [x, y - 12], [x + 12, y], [x, y + 12]], (i + j) % 2 ? N.blue : N.red); }))) +
    P(516, 96, triRow(30, 528, 140, 7, 32, N.yel) + triRow(30, 566, 140, 7, 32, N.gyp, false)) +
    P(632, 144, sunburst(100, 704, 58, N.gyp, N.blue, N.yel)) +
    rep(11, i => `<circle cx="192" cy="${40 + i * 72}" r="4" fill="${N.yel}"/>`), 'preserveAspectRatio="none"');
};
const palm = (x, y, h, s = 1) => {
  const top = y - h;
  return `<path d="M${x - 4 * s} ${y}Q${x + 5 * s} ${y - h / 2} ${x - 1.5 * s} ${top}h${4 * s}Q${x + 11 * s} ${y - h / 2} ${x + 6 * s} ${y}Z" fill="#6b3a1c"/>` +
    [-165, -140, -112, -90, -66, -40, -15].map((a, i) => { const t = (a * Math.PI) / 180, L = 40 * s, ex = x + L * Math.cos(t), ey = top + L * Math.sin(t) * .6 + 16 * s, mx = x + L * .55 * Math.cos(t), my = top + L * .75 * Math.sin(t) - 6 * s; return `<path d="M${x} ${top}Q${r1(mx)} ${r1(my - 6 * s)} ${r1(ex)} ${r1(ey)}Q${r1(mx)} ${r1(my + 7 * s)} ${x} ${top}Z" fill="${i % 2 ? '#2f6b45' : '#24573a'}"/>`; }).join('') +
    `<circle cx="${x - 4 * s}" cy="${top + 7 * s}" r="${3.4 * s}" fill="${N.red}"/><circle cx="${x + 5 * s}" cy="${top + 8 * s}" r="${3.4 * s}" fill="${N.yel}"/>`;
};
const crenel = (x, y, w, h, fill) => poly([[x, y], [x + w * .14, y], [x + w * .14, y - h * .34], [x + w * .28, y - h * .34], [x + w * .28, y - h * .67], [x + w * .4, y - h * .67], [x + w * .5, y - h], [x + w * .6, y - h * .67], [x + w * .72, y - h * .67], [x + w * .72, y - h * .34], [x + w * .86, y - h * .34], [x + w * .86, y], [x + w, y]], fill);
const najdTop = () => svg(400, 92, `<rect width="400" height="58" fill="${N.mud}"/>` + triRow(0, 8, 400, 16, 18, N.gyp) + triRow(0, 30, 400, 16, 18, N.gyp, false) + rep(16, i => `<circle cx="${12.5 + i * 25}" cy="28" r="2" fill="${N.yel}"/>`) + rep(10, i => poly([[i * 40, 58], [i * 40 + 20, 84], [i * 40 + 40, 58]], i % 2 ? N.red : N.teal) + `<circle cx="${i * 40 + 20}" cy="87" r="3" fill="${N.yel}"/>`));
const najdBottom = () => svg(400, 230, palm(34, 214, 118, 1.15) + palm(372, 214, 100, 1) +
  `<rect x="62" y="96" width="276" height="134" fill="${N.mud}"/>` + rep(9, i => crenel(62 + i * 30.67, 97, 30.67, 28, N.mud)) +
  `<rect x="62" y="106" width="276" height="4" fill="${N.gyp}"/>` +
  [84, 262].map(x => rep(3, j => rep(3 - j, i => poly([[x + 9 * j + i * 18, 152 - j * 13], [x + 9 * j + i * 18 + 8, 141 - j * 13], [x + 9 * j + i * 18 + 16, 152 - j * 13]], N.gyp)))).join('') +
  [88, 268].map(x => `<rect x="${x}" y="168" width="44" height="34" fill="${N.mud2}"/><rect x="${x + 4}" y="172" width="17" height="26" fill="${N.blue}"/><rect x="${x + 23}" y="172" width="17" height="26" fill="${N.blue}"/><path d="M${x + 4} 185h36" stroke="${N.yel}" stroke-width="2"/>`).join('') +
  `<rect x="156" y="124" width="88" height="106" fill="${N.gyp}"/><rect x="163" y="131" width="74" height="99" fill="${N.teal}"/><path d="M200 131v99" stroke="${N.teal2}" stroke-width="3"/>` + sunburst(181.5, 156, 15) + sunburst(218.5, 156, 15) +
  triRow(166, 178, 31, 3, 11, N.yel) + triRow(203, 178, 31, 3, 11, N.yel) + sunburst(181.5, 209, 13, N.gyp, N.blue, N.yel) + sunburst(218.5, 209, 13, N.gyp, N.blue, N.yel) +
  `<rect y="214" width="400" height="16" fill="${N.mud2}"/><rect x="146" y="214" width="108" height="16" fill="${N.gyp}"/>`);

/* ---------- Tatreez: real cross-stitch, computed on a grid ---------- */
const TZ = { r: '#e0303a', o: '#ff9a3c', g: '#3fae72', w: '#fff3e2', p: '#f06aa0' };
const stitch = (W, H, s, f, colors = TZ, ox = 0, oy = 0) => {
  const d = {}; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const c = f(x, y); if (c) (d[c] ||= []).push(`M${r1(ox + x * s + .5)} ${r1(oy + y * s + .5)}l${s - 1} ${s - 1}m0-${s - 1}l-${s - 1} ${s - 1}`); }
  return Object.entries(d).map(([c, p]) => `<path d="${p.join('')}" stroke="${colors[c]}" stroke-width="${r1(s * .36)}" stroke-linecap="round" fill="none"/>`).join('');
};
const tzStar = (x, y, k = 4) => { let a = Math.abs(x), b = Math.abs(y); if (b > a) [a, b] = [b, a]; if (a > 2 * k || b > k || a - b > k) return ''; const e = a - b === k || b === k || a === b; return a <= 1 ? 'o' : e ? 'r' : (a + b) % 3 ? 'r' : 'w'; };
const tzZig = (x, y, h, c1, c2) => { const m = x % (2 * h), t = m < h ? m : 2 * h - m; return t === y ? c1 : t === y + 2 ? c2 : ''; };
const cypress = (x, y, h) => { // x centred, y from the top
  const a = Math.abs(x); if (y > h) return y <= h + 3 && a === 0 ? 'o' : ''; const w = Math.floor((y % 5) * .9 + y / 5); if (a > w) return ''; return a === w ? 'g' : a === 0 ? 'o' : (a + y) % 2 ? 'r' : 'g';
};
const tzTop = () => svg(400, 128, stitch(100, 32, 4, (x, y) => {
  if (y === 0 || y === 28) return 'r'; if (y === 1 || y === 27) return x % 2 ? 'o' : '';
  if (y >= 3 && y <= 6) return tzZig(x, y - 3, 5, 'g', 'r');
  if (y > 6 && y < 26) { const X = ((x + 0) % 20) - 10; const s = tzStar(X, y - 16); if (s) return s; const D = Math.abs(((x + 10) % 20) - 10) + Math.abs(y - 16); return D === 0 ? 'o' : D === 2 ? 'g' : D === 3 && y !== 16 ? '' : ''; }
  if (y > 28) { const m = Math.abs((x % 10) - 5); return m === y - 28 ? 'r' : m < y - 28 ? '' : (m === 5 && y === 29) ? 'o' : ''; }
  return '';
}));
const tzBottom = () => svg(400, 208, stitch(100, 52, 4, (x, y) => {
  if (y === 51 || y === 22) return 'r'; if (y === 50 || y === 23) return x % 2 ? 'o' : '';
  if (y > 24 && y < 49) { const X = ((x + 0) % 25) - 12; const s = tzStar(X, y - 37, 5); if (s) return s; const D = Math.abs(((x + 12) % 25) - 12) + Math.abs(y - 37); return D === 0 ? 'p' : D === 2 ? 'p' : D === 4 ? 'g' : ''; }
  if (y < 22) { const i = Math.floor(x / 20), X = (x % 20) - 10; return i % 1 === 0 ? cypress(X, y - 1, 17) || (Math.abs(X) === 10 && y > 12 ? (Math.abs(y - 17) <= 2 ? 'p' : '') : '') : ''; }
  return '';
}));
const tzDoor = () => svg(200, 800, `<rect width="200" height="800" fill="#17100f"/>` + stitch(50, 200, 4, (x, y) => {
  if (x > 45) return x === 48 ? 'r' : x === 46 ? (y % 2 ? 'o' : '') : '';
  if (x < 3) return x === 1 ? 'r' : '';
  const Y = y % 34, X = x - 24; const s = tzStar(X, Y - 17, 7); if (s) return s;
  const D = Math.abs(Math.abs(X) - 17) + Math.abs(Math.abs(Y - 17) - 15); return D === 0 ? 'p' : D === 2 ? 'g' : '';
}), 'preserveAspectRatio="none"');
const tzTile = () => svg(48, 48, stitch(12, 12, 4, (x, y) => (Math.abs(x - 6) + Math.abs(y - 6) === 1 ? 'r' : ''), TZ));

/* ---------- Jasmine: hanging vines ---------- */
const petal = (cx, cy, L, w, a, fill, x = '') => { const p = [[0, 0], [L * .35, -w], [L, -w * .5], [L, 0], [L, w * .5], [L * .35, w]].map(q => rot(q[0], q[1], a)).map(q => [r1(cx + q[0]), r1(cy + q[1])]); return `<path d="M${p[0]}C${p[1]} ${p[2]} ${p[3]}C${p[4]} ${p[5]} ${p[0]}Z" fill="${fill}" ${x}/>`; };
const jasFlower = (x, y, R, a) => rep(5, i => petal(x, y, R, R * .46, a + (i * 2 * Math.PI) / 5, i % 2 ? '#ffffff' : '#f6faf0', 'stroke="#b9cfa9" stroke-width=".7"')) + `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(R * .17)}" fill="#f0c437"/>`;
const leaf = (x, y, L, a, c = '#4b7f4e') => petal(x, y, L, L * .3, a, c) + (() => { const e = rot(L * .85, 0, a); return `<path d="M${r1(x)} ${r1(y)}L${r1(x + e[0])} ${r1(y + e[1])}" stroke="#ffffff55" stroke-width=".8"/>`; })();
const vine = (x0, y0, len, sway, seed, R = 13, up = false) => {
  const q = rng(seed), n = Math.round(len / 13), dir = up ? -1 : 1; let L = '', F = '', pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n; pts.push([x0 + sway * Math.sin(t * 2.6), y0 + dir * len * t]); }
  for (let i = 1; i <= n; i++) { const [x, y] = pts[i], sd = i % 2 ? 1 : -1; L += leaf(x, y, 15 + q() * 9, (sd > 0 ? .25 : Math.PI - .25) + dir * (.35 + q() * .4) * sd, ['#4b7f4e', '#35663f', '#79a764'][i % 3]); if (i % 3 === 1 || i === n) F += jasFlower(x + sd * -9, y + 2, R * (.75 + q() * .4), q() * 6); else if (q() > .5) F += `<ellipse cx="${r1(x - sd * 8)}" cy="${r1(y)}" rx="2.6" ry="5" fill="#fff" stroke="#b9cfa9" stroke-width=".7"/>`; }
  return `<path d="M${pts.map(p => p.map(r1).join(' ')).join('L')}" stroke="#35663f" stroke-width="1.6" fill="none"/>` + L + F;
};
const jasTop = () => svg(400, 230, [[8, 214, 16, 11], [36, 150, -10, 5], [66, 96, 12, 23], [98, 58, -8, 41], [306, 52, 8, 71], [334, 104, -12, 9], [366, 160, 10, 31], [393, 206, -14, 17]].map(([x, l, s, d]) => vine(x, -8, l, s, d)).join('') + rep(17, i => leaf(i * 25, -4, 26, 1.1 + (i % 3) * .5, i % 2 ? '#4b7f4e' : '#35663f')) + rep(9, i => jasFlower(22 + i * 45, 6 + (i % 2) * 9, 14, i)));
const jasBottom = () => svg(400, 150, [[6, 130, 14, 13], [34, 84, -8, 7], [62, 48, 8, 29], [340, 54, -8, 47], [368, 92, 8, 3], [394, 134, -14, 19]].map(([x, l, s, d]) => vine(x, 158, l, s, d, 13, true)).join('') + rep(17, i => leaf(i * 25, 154, 24, -1.1 - (i % 3) * .5, i % 2 ? '#4b7f4e' : '#79a764')) + rep(9, i => jasFlower(22 + i * 45, 144 - (i % 2) * 8, 13, i + 2)));
const jasDoor = () => { const q = rng(77); return svg(200, 800, `<rect width="200" height="800" fill="#2f5d3a"/>` + rep(150, i => leaf(q() * 200, q() * 800, 26 + q() * 22, q() * 6.3, ['#3f7347', '#27502f', '#558a52', '#6f9f5c'][i % 4])) + rep(44, i => jasFlower(q() * 200, q() * 800, 13 + q() * 9, q() * 6)), 'preserveAspectRatio="xMidYMid slice"'); };

/* ---------- Taif rose ---------- */
const rose = (cx, cy, R, seed = 3, C = ['#b3214f', '#cf3a68', '#e25d86', '#f08cab', '#f9b9cb']) => {
  const q = rng(seed); let o = '';
  [[1, 7], [.8, 6], [.6, 5], [.42, 4], [.26, 3]].forEach(([k, n], j) => { const off = q() * 6; for (let i = 0; i < n; i++) { const a = off + (i * 2 * Math.PI) / n, rr = R * k * .52, x = cx + R * k * .5 * Math.cos(a), y = cy + R * k * .5 * Math.sin(a), p = (dx, dy) => rot(dx * rr, dy * rr, a).map((v, t) => r1((t ? y : x) + v)); o += `<path d="M${p(-.9, -.5)}C${p(-.2, -1.35)} ${p(1.05, -1.1)} ${p(1, 0)}C${p(1.05, 1.1)} ${p(-.2, 1.35)} ${p(-.9, .5)}Z" fill="${C[j]}"/><path d="M${p(.62, -.85)}C${p(1.12, -.5)} ${p(1.12, .5)} ${p(.62, .85)}C${p(.9, .4)} ${p(.9, -.4)} ${p(.62, -.85)}Z" fill="#ffffff" opacity=".28"/>`; } });
  return o + `<path d="M${r1(cx - R * .1)} ${cy}a${r1(R * .1)} ${r1(R * .1)} 0 1 1 ${r1(R * .16)} ${r1(R * .06)}" stroke="${C[0]}" stroke-width="${r1(R * .045)}" fill="none" stroke-linecap="round"/>`;
};
const roseLeaf = (x, y, L, a) => leaf(x, y, L, a, '#3d7a5a') + leaf(x, y, L * .7, a + .55, '#2c6048');
const roseTop = () => svg(400, 190, roseLeaf(120, 40, 70, .35) + roseLeaf(60, 110, 70, 1.2) + roseLeaf(330, 60, 60, 2.3) + roseLeaf(262, 14, 54, 2.7) + roseLeaf(180, 10, 40, .5) + rose(42, 34, 74, 3) + rose(134, 6, 42, 8) + rose(16, 124, 34, 5) + rose(372, 18, 58, 12) + rose(300, -2, 32, 4) + `<circle cx="196" cy="34" r="4" fill="#cf3a68"/><circle cx="92" cy="128" r="5" fill="#e25d86"/><circle cx="352" cy="98" r="4" fill="#e25d86"/>`);
const roseBottom = () => svg(400, 170, roseLeaf(286, 128, 66, -2.8) + roseLeaf(340, 62, 60, -2) + roseLeaf(70, 120, 60, -.8) + roseLeaf(120, 150, 54, -.3) + rose(360, 136, 72, 21) + rose(274, 166, 42, 9) + rose(388, 56, 30, 6) + rose(30, 150, 54, 15) + rose(98, 170, 30, 2));
const roseDoor = () => { const q = rng(5); return svg(200, 800, `<rect width="200" height="800" fill="#8d163d"/>` + rep(9, j => rep(3, i => rose(i * 90 + (j % 2) * 45 - 10, j * 96 + 10, 62 + q() * 10, 3 + i * 7 + j * 13))), 'preserveAspectRatio="xMidYMid slice"'); };

/* ---------- Andalus: star-and-cross zellij under a foiled arch ---------- */
const A = { em: '#0c6b58', em2: '#084c3f', co: '#1c4fa0', sa: '#f0ae2a', wh: '#fbfaf4' };
const khatam = (cx, cy, R, f) => poly(starPts(cx, cy, R, R * .765, 8, Math.PI / 8), f);
const zellij = (w, h, T = 50) => { let o = ''; for (let j = -1; j <= h / T + 1; j++) for (let i = -1; i <= w / T + 1; i++) { const x = i * T, y = j * T, alt = (i + j) & 1; o += khatam(x, y, T * .52, alt ? A.co : A.sa) + khatam(x, y, T * .36, A.wh) + khatam(x, y, T * .24, alt ? A.sa : A.em2) + khatam(x, y, T * .09, A.wh) + poly(starPts(x + T / 2, y + T / 2, T * .17, T * .09, 4), A.wh); } return o; };
const andTop = () => {
  const foil = (() => { const n = 9, cx = 200, R = 150, cy = 214; let d = `M50 ${cy}`; for (let i = 1; i <= n; i++) { const a = Math.PI + (i * Math.PI) / n; d += `A27 27 0 0 1 ${r1(cx + R * Math.cos(a))} ${r1(cy + R * Math.sin(a) * 1.1)}`; } return d; })();
  return svg(400, 236, `<defs><clipPath id="za"><path clip-rule="evenodd" d="M0 0H400V236H0Z ${foil}V236H50Z"/></clipPath></defs><g clip-path="url(#za)"><rect width="400" height="236" fill="${A.em}"/>${zellij(400, 236)}</g><path d="M50 236V214${foil.slice(foil.indexOf('A'))}V236" fill="none" stroke="${A.wh}" stroke-width="9"/><path d="M50 236V214${foil.slice(foil.indexOf('A'))}V236" fill="none" stroke="${A.sa}" stroke-width="3"/>`);
};
const andSide = () => svg(50, 50, `<rect width="50" height="50" fill="${A.em}"/>${zellij(50, 50)}`);
const andBottom = () => svg(400, 112, `<rect y="12" width="400" height="100" fill="${A.em}"/><svg y="12" width="400" height="100" viewBox="0 0 400 100">${zellij(400, 100)}</svg><rect width="400" height="12" fill="${A.wh}"/><rect y="8" width="400" height="3" fill="${A.sa}"/>`);
const andDoor = () => svg(200, 800, `<rect width="200" height="800" fill="${A.em2}"/><rect x="12" y="12" width="176" height="776" fill="${A.em}"/><svg x="18" y="18" width="164" height="764" viewBox="0 0 164 764">${zellij(164, 764, 54.6)}</svg><rect x="18" y="18" width="164" height="764" fill="none" stroke="${A.sa}" stroke-width="4"/>`, 'preserveAspectRatio="none"');

/* ---------- Sadu: Bedouin weaving bands ---------- */
const D = { re: '#b3121f', bk: '#1a0d0c', wh: '#fff6ea', or: '#f07d1a' };
const sTri = (y, h, n, a, b, w = 400) => { const s = w / n; return `<rect y="${y}" width="${w}" height="${h}" fill="${b}"/>` + rep(n, i => poly([[i * s, y + h], [(i + .5) * s, y], [(i + 1) * s, y + h]], a)); };
const sEye = (y, h, n, w = 400) => { const s = w / n; return `<rect y="${y}" width="${w}" height="${h}" fill="${D.bk}"/>` + rep(n, i => { const x = (i + .5) * s, m = y + h / 2; return [[.48, D.wh], [.36, D.re], [.22, D.or], [.1, D.bk]].map(([k, c]) => poly([[x - s * k, m], [x, m - h * k], [x + s * k, m], [x, m + h * k]], c)).join(''); }) + rep(n + 1, i => poly([[i * s - s * .16, y], [i * s, y + h * .16], [i * s + s * .16, y]], D.or) + poly([[i * s - s * .16, y + h], [i * s, y + h * .84], [i * s + s * .16, y + h]], D.or)); };
const sComb = (y, h, n, a, b, w = 400) => { const s = w / n; return `<rect y="${y}" width="${w}" height="${h}" fill="${b}"/>` + rep(n, i => `<rect x="${r1(i * s)}" y="${y + (i % 2 ? h * .35 : 0)}" width="${r1(s * .5)}" height="${r1(h * .65)}" fill="${a}"/>`); };
const sBar = (y, h, c, w = 400) => `<rect y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const fringe = (y, h, n, up) => rep(n, i => `<path d="M${r1((i + .5) * 400 / n)} ${y}v${up ? -h : h}" stroke="${i % 4 === 0 ? D.or : D.wh}" stroke-width="2.4" stroke-linecap="round"/>`);
const saduTop = () => svg(400, 168, sBar(0, 12, D.bk) + sTri(12, 16, 25, D.wh, D.bk) + sBar(28, 5, D.or) + sEye(33, 58, 6) + sBar(91, 5, D.or) + sTri(96, 16, 25, D.bk, D.wh) + sComb(112, 14, 50, D.wh, D.bk) + sBar(126, 7, D.or) + fringe(136, 24, 50));
const saduBottom = () => svg(400, 168, fringe(32, 24, 50, true) + sBar(35, 7, D.or) + sComb(42, 14, 50, D.wh, D.bk) + sTri(56, 16, 25, D.wh, D.bk) + sBar(72, 5, D.or) + sEye(77, 58, 6) + sBar(135, 5, D.or) + sTri(140, 16, 25, D.bk, D.wh) + sBar(156, 12, D.bk));
const saduDoor = () => { let o = '', y = 0; const bands = [[sBar, 10, D.bk], [sTri], [sBar, 8, D.or], [sEye], [sBar, 8, D.or], [sComb], [sBar, 40, D.re]]; while (y < 800) for (const b of bands) { if (b[0] === sBar) { o += sBar(y, b[1], b[2], 200); y += b[1]; } else if (b[0] === sTri) { o += sTri(y, 18, 12, D.wh, D.bk, 200); y += 18; } else if (b[0] === sEye) { o += sEye(y, 66, 3, 200); y += 66; } else { o += sComb(y, 16, 24, D.wh, D.bk, 200); y += 16; } } return svg(200, 800, o, 'preserveAspectRatio="none"'); };

/* ---------- Layl: strings of lights over a sleeping town ---------- */
const lights = (y0, y1, dip, n, seed) => { const q = rng(seed), P = t => [400 * t, y0 + (y1 - y0) * t + dip * 4 * t * (1 - t)]; const c = ['#ffd27a', '#ff9fb2', '#ffe7b8']; return `<path d="M${rep(25, i => P(i / 24).map(r1).join(' ') + (i < 24 ? 'L' : ''))}" stroke="#8d6bb0" stroke-width="1.4" fill="none"/>` + rep(n, i => { const [x, y] = P((i + .5) / n), k = c[Math.floor(q() * 3)]; return `<circle cx="${r1(x)}" cy="${r1(y + 9)}" r="15" fill="url(#gl)"/><rect x="${r1(x - 2)}" y="${r1(y)}" width="4" height="4" fill="#5b3a78"/><path d="M${r1(x)} ${r1(y + 3)}c5 3 5 11 0 13c-5-2-5-10 0-13Z" fill="${k}"/>`; }); };
const laylTop = () => { const q = rng(9); return svg(400, 210, `<defs><radialGradient id="gl"><stop offset="0" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs>` + rep(46, () => `<circle cx="${r1(q() * 400)}" cy="${r1(q() * 200)}" r="${r1(.5 + q() * 1.2)}" fill="#fff" opacity="${r1(.4 + q() * .6)}"/>`) + `<path d="M318 88a34 34 0 1 0 34 46a28 28 0 1 1-34-46Z" fill="#ffe7b8"/>` + lights(6, 46, 46, 11, 3) + lights(60, 2, 34, 9, 8)); };
const laylBottom = () => {
  const house = (x, w, h, c, roof) => `<rect x="${x}" y="${170 - h}" width="${w}" height="${h}" fill="${c}"/>` + (roof === 'd' ? `<path d="M${x + w * .1} ${170 - h}a${w * .4} ${w * .42} 0 0 1 ${w * .8} 0Z" fill="${c}"/><path d="M${x + w / 2} ${170 - h - w * .42}v-12" stroke="${c}" stroke-width="2.5"/>` : roof === 'm' ? `<path d="M${x - 3} ${170 - h}h${w + 6}l-${w / 2 + 3}-${w * 1.4}Z" fill="${c}"/>` : '');
  const win = (x, y, on) => `<path d="M${x} ${y + 13}v-8a4 4 0 0 1 8 0v8Z" fill="${on ? '#ffd27a' : '#4a2a63'}"/>`; const q = rng(4);
  return svg(400, 170, [[0, 60, 66, ''], [70, 70, 58, 'd'], [150, 16, 104, 'm'], [176, 80, 50, ''], [262, 62, 64, 'd'], [334, 70, 74, '']].map(a => house(a[0], a[1], a[2], '#3d2056', a[3])).join('') + [[-8, 54, 42, 'd'], [40, 60, 52, ''], [96, 58, 34, ''], [160, 66, 44, 'd'], [228, 46, 58, ''], [270, 80, 36, ''], [352, 56, 50, 'd']].map(a => house(a[0], a[1], a[2], '#1c0b2b', a[3]) + rep(Math.floor(a[1] / 17), i => win(a[0] + 7 + i * 17, 170 - a[2] + 14, q() > .35))).join(''));
};
const laylDoor = () => { const q = rng(31); return svg(200, 800, `<rect width="200" height="800" fill="#3a1650"/>` + rep(8, i => `<path d="M${i * 26 - 4} 0Q${i * 26 + 16} 400 ${i * 26 - 4} 800H${i * 26 + 12}Q${i * 26 + 26} 400 ${i * 26 + 12} 0Z" fill="${i % 2 ? '#532170' : '#2a0f3c'}"/>`) + rep(60, () => `<circle cx="${r1(q() * 200)}" cy="${r1(q() * 800)}" r="${r1(1 + q() * 1.8)}" fill="#ffd27a" opacity="${r1(.4 + q() * .6)}"/>`) + `<rect x="190" width="10" height="800" fill="#ffd27a"/>`, 'preserveAspectRatio="none"'); };

/* ---------- Hibr: reed-pen dots, black and vermilion ---------- */
const nuq = (x, y, s, c = '#111') => poly([[x, y - s], [x + s * .92, y - s * .06], [x + s * .06, y + s], [x - s * .92, y + s * .06]], c);
const hibrTop = () => svg(400, 170, nuq(332, 30, 58) + nuq(258, 6, 26) + nuq(384, 112, 20) + nuq(290, 96, 12, '#e4002b') + `<path d="M0 0H190C150 22 62 28 0 74Z" fill="#111"/>` + nuq(40, 116, 9));
const hibrBottom = () => svg(400, 150, `<path d="M400 150H150C214 136 330 118 400 56Z" fill="#111"/>` + nuq(56, 104, 40) + nuq(112, 136, 16, '#e4002b') + nuq(14, 48, 13));
const hibrDoor = () => svg(200, 800, `<rect width="200" height="800" fill="#111"/>` + rep(8, j => rep(2, i => nuq(50 + i * 100, 50 + j * 100, 34, (i + j) % 5 ? '#fff' : '#e4002b'))), 'preserveAspectRatio="xMidYMid slice"');

/* ---------- Balloons ---------- */
const BL = ['#ff5d73', '#ffb703', '#2ec4b6', '#7b61ff', '#ff8fab', '#3a86ff'];
const balloon = (x, y, R, c, L = 70) => `<path d="M${x} ${y + R * 1.2}q${R * .4} ${L * .5} 0 ${L}" stroke="#33415580" stroke-width="1.3" fill="none"/><path d="M${x - R} ${y}a${R} ${R} 0 0 1 ${2 * R} 0c0 ${R * .7}-${R * .6} ${R * 1.15}-${R} ${R * 1.2}c-${R * .4}-${R * .05}-${R}-${R * .5}-${R}-${R * 1.2}Z" fill="${c}"/><path d="M${x - 4} ${y + R * 1.3}l4-6l4 6Z" fill="${c}"/><path d="M${x - R * .62} ${y - R * .1}a${R * .62} ${R * .62} 0 0 1 ${R * .5}-${R * .5}" stroke="#fff" stroke-width="${r1(R * .14)}" stroke-linecap="round" fill="none" opacity=".75"/>`;
const cloud = (x, y, s) => `<path d="M${x} ${y}a${18 * s} ${18 * s} 0 0 1 ${30 * s}-${14 * s}a${24 * s} ${24 * s} 0 0 1 ${44 * s} ${2 * s}a${15 * s} ${15 * s} 0 0 1 ${10 * s} ${28 * s}h-${78 * s}a${9 * s} ${9 * s} 0 0 1-${6 * s}-${16 * s}Z" fill="#fff"/>`;
const confetti = (w, h, n, s) => { const q = rng(s); return rep(n, i => `<rect x="${r1(q() * w)}" y="${r1(q() * h)}" width="7" height="4" rx="1" fill="${BL[i % 6]}" transform="rotate(${Math.round(q() * 180)} ${r1(q() * w)} ${r1(q() * h)})"/>`); };
const blTop = () => svg(400, 220, confetti(400, 200, 34, 12) + cloud(150, 40, .9) + balloon(38, 60, 34, BL[0], 90) + balloon(92, 26, 26, BL[1], 80) + balloon(20, 134, 22, BL[4], 60) + balloon(356, 50, 38, BL[3], 100) + balloon(300, 24, 24, BL[2], 80) + balloon(384, 136, 24, BL[5], 60));
const blBottom = () => svg(400, 130, cloud(-14, 100, 1.5) + cloud(110, 118, 1.2) + cloud(216, 108, 1.4) + cloud(318, 96, 1.4) + `<rect y="116" width="400" height="14" fill="#fff"/>` + confetti(400, 90, 18, 5));
const blDoor = () => { const q = rng(8); return svg(200, 800, `<rect width="200" height="800" fill="#3a86ff"/>` + rep(26, i => balloon(q() * 200, q() * 760, 26 + q() * 20, BL[i % 6], 60)), 'preserveAspectRatio="xMidYMid slice"'); };

const div = (c, k) => svg(160, 20, `<path d="M4 10H60M100 10H156" stroke="${c}" stroke-width="1.6" stroke-linecap="round"/>` + ({ star: khatam(80, 10, 9, c), dia: poly([[80, 1], [89, 10], [80, 19], [71, 10]], c) + poly([[64, 6], [68, 10], [64, 14], [60, 10]], c) + poly([[96, 6], [100, 10], [96, 14], [92, 10]], c), dot: `<circle cx="80" cy="10" r="5" fill="${c}"/><circle cx="67" cy="10" r="2.4" fill="${c}"/><circle cx="93" cy="10" r="2.4" fill="${c}"/>`, tri: triRow(62, 3, 36, 3, 14, c), flo: rep(5, i => petal(80, 10, 9, 4, (i * 2 * Math.PI) / 5 - 1.57, c)) }[k]));

// bg/ink/ac: page, text, accent. pn/pi: panel and its text. bt/bi: button and its label.
export const THEMES = [
  { id: 'najd', name: 'نجد', en: 'Najd', tag: 'بيوت الطين والأبواب الملوّنة', font: 'El Messiri', nf: 'Rakkas', ns: 1.12, v: { bg: '#f3c890', ink: '#3a170a', ac: '#9b2a1c', pn: '#fff4e0', pi: '#3a170a', bt: '#0f6e6e', bi: '#ffffff', out: '#a4532b' }, top: najdTop, bottom: najdBottom, door: najdDoor, div: () => div('#9b2a1c', 'tri') },
  { id: 'tatreez', name: 'تطريز', en: 'Tatreez', tag: 'غرزة الثوب الفلسطيني', font: 'El Messiri', nf: 'Reem Kufi', ns: 1, v: { bg: '#17100f', ink: '#fff3e2', ac: '#ff6b63', pn: '#251917', pi: '#fff3e2', bt: '#d3212d', bi: '#ffffff', out: '#0c0807' }, top: tzTop, bottom: tzBottom, door: tzDoor, div: () => div('#ff6b63', 'dia') },
  { id: 'jasmine', name: 'ياسمين', en: 'Jasmine', tag: 'عريشة شامية بيضا', font: 'El Messiri', nf: 'Aref Ruqaa', ns: 1.12, v: { bg: '#dcebd0', ink: '#1d3b27', ac: '#2f6a3d', pn: '#ffffff', pi: '#1d3b27', bt: '#2f5d3a', bi: '#ffffff', out: '#35663f' }, top: jasTop, bottom: jasBottom, door: jasDoor, div: () => div('#2f6a3d', 'flo') },
  { id: 'rose', name: 'ورد الطائف', en: 'Taif rose', tag: 'ورد جوري وقت القطاف', font: 'El Messiri', nf: 'Aref Ruqaa', ns: 1.12, v: { bg: '#fbdde3', ink: '#5a0e2a', ac: '#a81c49', pn: '#fff7f8', pi: '#5a0e2a', bt: '#a81c49', bi: '#ffffff', out: '#8d163d' }, top: roseTop, bottom: roseBottom, door: roseDoor, div: () => div('#a81c49', 'flo') },
  { id: 'andalus', name: 'أندلس', en: 'Andalus', tag: 'زليج وقوس قصر الحمراء', font: 'Amiri', nf: 'Aref Ruqaa', ns: 1.1, v: { bg: '#fbfaf4', ink: '#0a3b32', ac: '#1c4fa0', pn: '#e6f1ea', pi: '#0a3b32', bt: '#0c6b58', bi: '#ffffff', out: '#084c3f' }, top: andTop, bottom: andBottom, door: andDoor, div: () => div('#1c4fa0', 'star') },
  { id: 'sadu', name: 'سدو', en: 'Sadu', tag: 'نسيج بيت الشَعَر', font: 'El Messiri', nf: 'Rakkas', ns: 1.12, v: { bg: '#b3121f', ink: '#fff6ea', ac: '#ffd2a6', pn: '#8c0c17', pi: '#fff6ea', bt: '#1a0d0c', bi: '#fff6ea', out: '#1a0d0c' }, top: saduTop, bottom: saduBottom, door: saduDoor, div: () => div('#ffd2a6', 'dia') },
  { id: 'layl', name: 'ليلة العمر', en: 'Festive night', tag: 'حبال إنارة فوق الحارة', font: 'El Messiri', nf: 'El Messiri', ns: 1.02, v: { bg: '#2a1240', ink: '#fff2dc', ac: '#ffc861', pn: '#3a1c55', pi: '#fff2dc', bt: '#ffc861', bi: '#2a1240', out: '#1c0b2b' }, top: laylTop, bottom: laylBottom, door: laylDoor, div: () => div('#ffc861', 'dot') },
  { id: 'hibr', name: 'حبر', en: 'Ink', tag: 'نقطة قلم وبياض', font: 'Amiri', nf: 'Aref Ruqaa', ns: 1.2, v: { bg: '#ffffff', ink: '#111111', ac: '#c80026', pn: '#f3f3f3', pi: '#111111', bt: '#111111', bi: '#ffffff', out: '#111111' }, top: hibrTop, bottom: hibrBottom, door: hibrDoor, div: () => div('#c80026', 'dia') },
  { id: 'balloon', name: 'بالونات', en: 'Balloons', tag: 'للمواليد وأعياد الميلاد', font: 'El Messiri', nf: 'Lemonada', ns: .92, v: { bg: '#c9ebff', ink: '#17324d', ac: '#c4264a', pn: '#ffffff', pi: '#17324d', bt: '#c4264a', bi: '#ffffff', out: '#3a86ff' }, top: blTop, bottom: blBottom, door: blDoor, div: () => div('#c4264a', 'dot') },
];
export const theme = id => THEMES.find(t => t.id === id) || THEMES[0];
export const vars = t => Object.entries(t.v).map(([k, v]) => `--${k}:${v}`).join(';') + `;--fd:'${t.nf}';--fb:'${t.font}';--ns:${t.ns}`;
