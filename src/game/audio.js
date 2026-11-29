import { notesDue } from '../logic/music.js';
// Kodla üretilen sesler (dosya yok). Tarayıcı kuralı: ses ilk tuşa basınca başlar.
const KEY = 'ada-oyunu-ses';
export function makeAudio() {
  let ctx = null, master = null, musicGain = null, mode = 'gun', nextNote = 0, step = 0;
  let muted = false; try { muted = localStorage.getItem(KEY) === 'kapali'; } catch {}
  const start = () => {
    if (ctx) return;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
    musicGain = ctx.createGain(); musicGain.gain.value = 0.22; musicGain.connect(master);
    nextNote = ctx.currentTime + 0.2;
  };
  addEventListener('keydown', start); addEventListener('pointerdown', start);
  const tone = (f, dur, type = 'square', vol = 0.15, slide = 0, out = null, t0 = 0) => {
    if (!ctx) return; const t = ctx.currentTime + t0, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f + slide), t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(out || master); o.start(t); o.stop(t + dur + 0.02);
  };
  const noise = (dur, vol = 0.2, hp = 800) => {
    if (!ctx) return; const b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'highpass'; f.frequency.value = hp; g.gain.value = vol; s.buffer = b; s.connect(f); f.connect(g); g.connect(master); s.start();
  };
  const SFX = {
    chop: () => { noise(0.08, 0.25, 600); tone(180, 0.08, 'triangle', 0.15, -60); },
    mine: () => { noise(0.06, 0.2, 2000); tone(520, 0.07, 'square', 0.08, -200); },
    hit: () => { noise(0.05, 0.2, 1500); tone(260, 0.08, 'sawtooth', 0.08, -120); },
    hurt: () => tone(140, 0.2, 'sawtooth', 0.18, -60),
    pickup: () => { tone(880, 0.06, 'square', 0.06); tone(1320, 0.08, 'square', 0.06, 0, null, 0.05); },
    chest: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.15, 'square', 0.08, 0, null, i * 0.07)),
    level: () => [392, 523, 659, 784].forEach((f, i) => tone(f, 0.2, 'triangle', 0.14, 0, null, i * 0.09)),
    craft: () => { tone(660, 0.05, 'square', 0.07); tone(990, 0.1, 'triangle', 0.08, 0, null, 0.06); },
    rise: () => { noise(1.2, 0.18, 200); tone(90, 1.2, 'sine', 0.25, 60); },
    roll: () => noise(0.15, 0.12, 3000),
    shoot: () => tone(700, 0.25, 'sine', 0.06, -400),
    night: () => [220, 207, 196].forEach((f, i) => tone(f, 0.6, 'sine', 0.12, 0, null, i * 0.35)),
  };
  // Gündüz: pentatonik tıngırtı; gece: alçak ses ve seyrek notalar.
  const DAY = [392, 440, 523, 587, 659, 784], NIGHT = [196, 220, 247, 294, 330];
  const tick = () => {
    if (!ctx || muted) return;
    const night = mode !== 'gun', scale = night ? NIGHT : DAY, beat = night ? 0.9 : 0.42;
    const due = notesDue(nextNote, ctx.currentTime, beat, 0.3);
    for (const at of due.times) { nextNote = at;
      if (Math.random() < (night ? 0.45 : 0.7)) tone(scale[Math.floor(Math.random() * scale.length)] * (step % 8 === 0 ? 0.5 : 1), night ? 1.2 : 0.35, night ? 'sine' : 'triangle', night ? 0.12 : 0.09, 0, musicGain, nextNote - ctx.currentTime);
      if (step % 8 === 0) tone(scale[0] / 2, night ? 2.5 : 1.4, 'sine', 0.1, 0, musicGain, nextNote - ctx.currentTime);
      step++;
    }
    nextNote = due.next;
  };
  return {
    sfx(name) { if (!muted) SFX[name]?.(); },
    setMode(m) { mode = m; },
    tick,
    get muted() { return muted; },
    toggle() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.5; try { localStorage.setItem(KEY, muted ? 'kapali' : 'acik'); } catch {} return muted; },
  };
}
