// WHY DOES 100 Mbps DOWNLOAD AT 12? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
import * as THREE from 'three';
import { W, H, lerp, seg, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { netLab } from './core/netlab.js';
import { pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const LAB = { aperture: 0, bloom: 0.3, bloomThreshold: 1.1, exposure: 0.9, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)', N = netLab(E);
  const go = (a, b, k, look, look2) => { cam.position.copy(lerpV(a, b, k)); cam.lookAt(look2 ? lerpV(look, look2, k) : look); E.render(N.scene, cam, { ...LAB, focus: cam.position.distanceTo(look) }); };
  const WIDE = V3(0, -0.75, 0);
  const P = (txt, x, y, lt, w, col, size = 58) => pill(txt, x, y, eob(seg(lt, w - 0.1, w + 0.25)), col, DARK, size);

  // 1 · hook: wide
  { const st = cut(0), a = Wd('100', 0) - st, tw = Wd('12', 0) - st;
    add({ id: 'S01', at: st, note: 'wide: router, pipe, phone; 100 vs 12', draw(lt, d, t, blit) {
      N.set({ t, bits: 1, pack: 1, rate: '12.5 MB/s', pct: lerp(10, 25, lt / d), spin: lerp(0.2, 0, eio(lt / d)) }); go(V3(2.2, 0, 22), V3(0.5, -0.6, 19), eio(lt / d), WIDE); blit();
      P('100 Mbps plan', 540, 120, lt, a, '#4FD1E8', 60); P('but only 12?', 540, 780, lt, tw, '#FFD43B', 62);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + tw, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 2 · not cheated
  { const st = cut(1), nt = Wd('Not', 1) - st;
    add({ id: 'S02', at: st, note: 'push in to phone; plan is fine tick', draw(lt, d, t, blit) {
      N.set({ t, bits: 1, pack: 1, rate: '12.5 MB/s', pct: lerp(25, 32, lt / d) }); go(V3(-1.5, -0.8, 14), V3(0.3, -1.3, 11.5), eio(lt / d), V3(0, -1.3, 0)); blit();
      P('no cheating ✓', 540, 330, lt, nt, '#7CF29A', 62);
    } });
    cue(st, 'whoosh'); cue(st + nt, 'pop', { gain: 0.6 }); }

  // 3 · unit
  { const st = cut(2), un = Wd('unit', 2) - st, df = Wd('different', 2) - st;
    add({ id: 'S03', at: st, note: 'wide drift, Mbps vs MB/s pills', draw(lt, d, t, blit) {
      N.set({ t, bits: 1, pack: 1, rate: '12.5 MB/s', pct: 38, spin: lerp(0, -0.25, eio(lt / d)) }); go(V3(-2, 0, 22), V3(1, -0.5, 19.5), eio(lt / d), WIDE); blit();
      P('Mbps', 300, 690, lt, df, '#4FD1E8', 66); P('≠', 540, 690, lt, df + 0.2, '#FFFFFF', 66); P('MB/s', 780, 690, lt, un, '#FFC83D', 66);
    } });
    cue(st, 'whoosh'); cue(st + df, 'pop', { gain: 0.5 }); cue(st + un, 'pop', { gain: 0.5 }); }

  // 4 · bits
  { const st = cut(3), bt = Wd('bits', 3) - st, pr = Wd('Providers', 3) - st;
    add({ id: 'S04', at: st, note: 'close on router, cyan bits stream', draw(lt, d, t, blit) {
      N.set({ t, bits: 1, pack: 0, rate: '12.5 MB/s', pct: 40 }); go(V3(-2.2, 3.0, 13), V3(0.6, 2.8, 10.5), eio(lt / d), V3(0, 2.5, 0)); blit();
      P('internet company', 540, 330, lt, pr, '#FFFFFF', 52); P('counts in bits (b)', 540, 1050, lt, bt, '#4FD1E8', 62);
    } });
    cue(st, 'whoosh'); cue(st + bt, 'sparkle', { dur: 0.6, gain: 0.5 }); }

  // 5 · bytes
  { const st = cut(4), by = Wd('bytes', 4) - st, fl = Wd('files', 4) - st;
    add({ id: 'S05', at: st, note: 'lower pipe, gold crates near phone', draw(lt, d, t, blit) {
      N.set({ t, bits: 1, pack: 1, rate: '12.5 MB/s', pct: 44 }); go(V3(2.4, 0, 14), V3(0.6, -0.4, 11.5), eio(lt / d), V3(0, -0.1, 0)); blit();
      P('your files', 540, 330, lt, fl, '#FFFFFF', 52); P('bytes (B)', 540, 1050, lt, by, '#FFC83D', 64);
    } });
    cue(st, 'whoosh'); cue(st + by, 'sparkle', { dur: 0.6, gain: 0.5 }); }

  // 6 · 8 bits = 1 byte
  { const st = cut(5), by = Wd('byte', 5) - st, ei = Wd('8', 5) - st;
    add({ id: 'S06', at: st, note: 'hero: 8 cyan bits fly in and lock into a gold byte crate', draw(lt, d, t, blit) {
      N.set({ t, bits: 0, pack: 0, hero: seg(lt, 0, d * 0.7), solo: 1, heroY: 0.6, rate: '12.5 MB/s', pct: 44 }); go(V3(0, 0.6, 19), V3(0, 0.6, 17.5), eio(lt / d), V3(0, 0.6, 5.5)); blit();
      P('1 byte = 8 bits', 540, 330, lt, by, '#FFC83D', 66);
    } });
    cue(st, 'whoosh'); cue(st + ei, 'pop', { gain: 0.5 }); cue(st + 1.7, 'sparkle', { dur: 0.7, gain: 0.6 }); }

  // 7 · math
  { const st = cut(6), a = Wd('100', 6) - st, dv = Wd('divided', 6) - st, r = Wd('12.5', 6) - st;
    add({ id: 'S07', at: st, note: 'wide, 100 / 8 = 12.5 MB/s', draw(lt, d, t, blit) {
      N.set({ t, bits: 1, pack: 1, rate: '12.5 MB/s', pct: lerp(44, 52, lt / d), good: seg(lt, r, r + 0.3) }); go(V3(1.5, -0.3, 21), V3(-0.6, -0.6, 19), eio(lt / d), WIDE); blit();
      P('100 Mbps', 540, 120, lt, a, '#4FD1E8', 62); P('÷ 8', 540, 700, lt, dv, '#FFFFFF', 62); P('= 12.5 MB/s', 540, 820, lt, r, '#7CF29A', 66);
    } });
    cue(st, 'whoosh'); cue(st + a, 'pop', { gain: 0.5 }); cue(st + dv, 'pop', { gain: 0.5 }); cue(st + r, 'sparkle', { dur: 0.8, gain: 0.7 }); }

  // 8 · plan fine
  { const st = cut(7), w = Wd('working', 7) - st;
    add({ id: 'S08', at: st, note: 'phone close, green speed, plan works tick', draw(lt, d, t, blit) {
      N.set({ t, bits: 1, pack: 1, rate: '12.5 MB/s', pct: lerp(52, 70, lt / d), good: 1 }); go(V3(-1.2, -1.4, 10.5), V3(0.4, -1.7, 8.4), eio(lt / d), V3(0, -1.8, 0)); blit();
      P('plan works ✓', 540, 330, lt, w, '#7CF29A', 66);
    } });
    cue(st, 'whoosh'); cue(st + w, 'sparkle', { dur: 0.7, gain: 0.6 }); }

  // 9 · small b, big B
  { const st = cut(8), b1 = Wd('bits', 8) - st, b2 = Wd('bytes', 8) - st;
    add({ id: 'S09', at: st, note: 'mid pipe: b = bit, B = byte', draw(lt, d, t, blit) {
      N.set({ t, bits: 1, pack: 1, rate: '12.5 MB/s', pct: 72, good: 1, spin: lerp(0.1, -0.15, eio(lt / d)) }); go(V3(-2.2, 1.2, 14), V3(1.8, 0.6, 12), eio(lt / d), V3(0, 0.9, 0)); blit();
      P('b = bit', 540, 640, lt, b1, '#4FD1E8', 70); P('B = BYTE', 540, 1050, lt, b2, '#FFC83D', 70);
    } });
    cue(st, 'whoosh'); cue(st + b1, 'pop', { gain: 0.5 }); cue(st + b2, 'pop', { gain: 0.6 }); }

  // 10 · loop
  { const st = cut(9), a = Wd('100', 9) - st, tw = Wd('12', 9) - st, sm = Wd('same', 9) - st;
    add({ id: 'S10', at: st, note: 'wide again; 100 plan = 12 speed', draw(lt, d, t, blit) {
      N.set({ t, bits: 1, pack: 1, rate: '12.5 MB/s', pct: lerp(72, 85, lt / d), good: 1, spin: lerp(-0.15, 0.1, eio(lt / d)) }); go(V3(0.5, -0.5, 19.5), V3(2.2, 0, 22), eio(lt / d), WIDE); blit();
      P('100 plan', 330, 120, lt, a, '#4FD1E8', 60); P('12 speed', 750, 120, lt, tw, '#FFC83D', 60); P('same thing ✓', 540, 780, lt, sm, '#7CF29A', 66);
    } });
    cue(st, 'whoosh'); cue(st + sm, 'sparkle', { dur: 0.8, gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
