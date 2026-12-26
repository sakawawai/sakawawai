// Plucked-string and frame-drum music, synthesised in the browser: no audio files, no licences.
let ctx, bus, timer, on = false;
const SR = 22050;
const bufs = new Map();
function pluck(f, dur = 1.9) { // Karplus-Strong
  const key = f.toFixed(2); if (bufs.has(key)) return bufs.get(key);
  const n = Math.floor(SR * dur), b = ctx.createBuffer(1, n, SR), d = b.getChannelData(0), N = SR / f - .48, len = Math.ceil(N) + 1, line = new Float32Array(len);
  let lp = 0; for (let i = 0; i < len; i++) { lp = lp * .45 + (Math.random() * 2 - 1) * .55; line[i] = lp; }
  let w = 0, prev = 0; const fr = N - Math.floor(N), L = Math.floor(N);
  for (let i = 0; i < n; i++) { const a = line[(w - L + len) % len], c = line[(w - L - 1 + 2 * len) % len], v = a * (1 - fr) + c * fr, y = (v * .52 + prev * .48) * .9965; prev = v; line[w] = y; w = (w + 1) % len; d[i] = y * Math.min(1, i / 40) * Math.min(1, (n - i) / 2000); }
  bufs.set(key, b); return b;
}
const play = (buf, t, g, det = 0) => { const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = buf; s.detune.value = det; v.gain.value = g; s.connect(v).connect(bus); s.start(t); };
function drum(t, k) {
  const o = ctx.createOscillator(), g = ctx.createGain(), dum = k === 'D'; o.type = dum ? 'sine' : 'triangle';
  o.frequency.setValueAtTime(dum ? 128 : 390, t); o.frequency.exponentialRampToValueAtTime(dum ? 70 : 280, t + .12);
  g.gain.setValueAtTime(dum ? .75 : .2, t); g.gain.exponentialRampToValueAtTime(.001, t + (dum ? .42 : .12)); o.connect(g).connect(bus); o.start(t); o.stop(t + .5);
  const n = ctx.createBufferSource(), b = ctx.createBuffer(1, SR * .08, SR), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; n.buffer = b;
  const h = ctx.createBiquadFilter(), v = ctx.createGain(); h.type = 'bandpass'; h.frequency.value = dum ? 500 : 2600; v.gain.value = dum ? .12 : .2; n.connect(h).connect(v).connect(bus); n.start(t);
}
const hz = m => 440 * 2 ** ((m - 69) / 12);
// maqam Hijaz on D: D Eb F# G A Bb C D. [midi, eighths]
const TUNE = [[62, 2], [63, 1], [66, 1], [67, 2], [66, 1], [63, 1], [62, 3], [57, 1], [62, 4], [66, 2], [67, 1], [69, 1], [70, 2], [69, 1], [67, 1], [66, 2], [67, 1], [69, 1], [69, 4], [69, 1], [70, 1], [72, 2], [70, 1], [69, 1], [67, 2], [69, 1], [67, 1], [66, 2], [63, 2], [66, 1], [67, 1], [66, 2], [63, 1], [66, 1], [63, 2], [62, 4], [50, 4]];
const BEAT = { oud: 'D.T.D.T.', duff: 'DTTTDDT.' };
export function toggle(kind) {
  if (on) { on = false; clearTimeout(timer); bus.gain.linearRampToValueAtTime(0, ctx.currentTime + .4); return false; }
  ctx ||= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume();
  bus = ctx.createGain(); bus.gain.setValueAtTime(0, ctx.currentTime); bus.gain.linearRampToValueAtTime(.55, ctx.currentTime + 1);
  const comp = ctx.createDynamicsCompressor(); bus.connect(comp).connect(ctx.destination); on = true;
  const e = kind === 'duff' ? .21 : .25; let t = ctx.currentTime + .15;
  const loop = () => {
    if (!on) return; let u = t; const bars = kind === 'duff' ? 8 : TUNE.reduce((a, n) => a + n[1], 0) / 8;
    if (kind === 'oud') for (const [m, d] of TUNE) { play(pluck(hz(m)), u, .5); if (d >= 2) play(pluck(hz(m)), u + e * 1.5, .16); if (d >= 4) play(pluck(hz(38)), u, .3); u += d * e; }
    for (let b = 0; b < bars; b++) [...BEAT[kind]].forEach((c, i) => { if (c !== '.' && (kind === 'duff' || b > 1)) drum(t + (b * 8 + i) * e, c); });
    t += Math.round(bars) * 8 * e; timer = setTimeout(loop, Math.max(0, (t - ctx.currentTime - .6) * 1000));
  }; loop(); return true;
}
