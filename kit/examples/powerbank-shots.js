// WHY DOES A 10,000 mAh POWER BANK LIE? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { bankLab } from './core/bank.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const LAB = { aperture: 0, bloom: 0.3, bloomThreshold: 1.1, exposure: 0.9, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)', B = bankLab(E);
  const WIDE = V3(0.3, -0.5, 0), PHN2 = V3(0, -2.3, 0), BANK = V3(0, 2.3, 0), PHN = V3(0, -1.5, 0), BOARD = V3(1.05, 2.3, 0), CELL = V3(-0.95, 2.3, 0);
  const go = (a, b, k, look) => { cam.position.copy(lerpV(a, b, k)); cam.lookAt(look); E.render(B.scene, cam, { ...LAB, focus: cam.position.distanceTo(look) }); };

  // 1 · hook: wide, closed power bank + phone
  { const st = cut(0), a = Wd('10,000', 0) - st, two = Wd('two', 0) - st;
    add({ id: 'S01', at: st, note: 'wide: closed power bank, cable, phone', draw(lt, d, t, blit) {
      B.set({ t, glass: 1, pct: 20, spin: lerp(0.2, 0, eio(lt / d)) }); go(V3(2, -0.8, 19), V3(0.3, -0.6, 16), eio(lt / d), WIDE); blit();
      pill('10,000 mAh', 540, 760, eob(seg(lt, a - 0.1, a + 0.25)), '#FFD43B', DARK, 80);
      pill('2 full charges? ✗', 540, 860, eob(seg(lt, two - 0.1, two + 0.25)), '#FF6B6B', DARK, 72);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + a, 'sparkle', { dur: 0.6, gain: 0.4 }); cue(st + two, 'pop', { gain: 0.5 }); }

  // 2 · the number counts the cell inside: front fades to show the cell
  { const st = cut(1), ce = Wd('cell', 1) - st;
    add({ id: 'S02', at: st, note: 'front turns see-through, orange cell glows', draw(lt, d, t, blit) {
      const k = eio(seg(lt, ce - 0.5, ce + 0.7));
      B.set({ t, glass: 1 - k, cellGlow: k, pct: 20 }); go(V3(-1.5, 3.4, 14.5), V3(-0.3, 2.9, 12), eio(lt / d), V3(0, 2.3, 0)); blit();
      pill('the cell inside', 540, 1250, eob(seg(lt, ce - 0.1, ce + 0.25)), '#FF9F5A', DARK, 72);
    } });
    cue(st, 'whoosh'); cue(st + ce, 'sparkle', { dur: 0.8, gain: 0.6 }); }

  // 3 · 3.7 V
  { const st = cut(2), v = Wd('3.7', 2) - st;
    add({ id: 'S03', at: st, note: 'close on cell, 3.7 V dots', draw(lt, d, t, blit) {
      B.set({ t, glass: 0, cellGlow: 1, flow: 0.7, pct: 20 }); go(V3(-2.4, 2.8, 8), V3(-1.4, 2.5, 6.4), eio(lt / d), CELL); blit();
      pill('3.7 V', 540, 1250, eob(seg(lt, v - 0.1, v + 0.25)), '#4FD1E8', DARK, 78);
    } });
    cue(st, 'whoosh'); cue(st + v, 'pop', { gain: 0.6 }); }

  // 4 · phone wants 5 V
  { const st = cut(3), f = Wd('5', 3) - st;
    add({ id: 'S04', at: st, note: 'phone close, wants 5 V', draw(lt, d, t, blit) {
      B.set({ t, glass: 0, cellGlow: 0.6, flow: 0.4, pct: 20 }); go(V3(2.2, -1.0, 12), V3(1.0, -1.3, 9.5), eio(lt / d), PHN2); blit();
      pill('phone wants 5 V', 540, 130, eob(seg(lt, f - 0.3, f + 0.1)), '#FFD43B', DARK, 72);
      pill('3.7 V  →  5 V ?', 540, 1100, eob(seg(lt, f, f + 0.35)), '#FFFFFF', DARK, 74);
    } });
    cue(st, 'whoosh'); cue(st + f, 'pop', { gain: 0.6 }); }

  // 5 · boost circuit raises voltage
  { const st = cut(4), c = Wd('circuit', 4) - st, vo = Wd('voltage', 4) - st;
    add({ id: 'S05', at: st, note: 'close on green boost board; dots turn gold', draw(lt, d, t, blit) {
      const k = eio(seg(lt, vo - 0.2, vo + 0.5));
      B.set({ t, glass: 0, cellGlow: 0.7, flow: 0.8, out: k, pct: 20 }); go(V3(2.8, 3.0, 8), V3(1.8, 2.6, 6.4), eio(lt / d), BOARD); blit();
      label('BOOST CIRCUIT', 540, 760, ...screen(V3(1.05, 2.6, 0.1), cam), eob(seg(lt, c - 0.1, c + 0.25)));
      pill('→ 5 V', 540, 1250, eob(seg(lt, vo, vo + 0.3)), '#FFD43B', DARK, 70);
    } });
    cue(st, 'whoosh'); cue(st + c, 'pop', { gain: 0.5 }); cue(st + vo, 'sparkle', { dur: 0.8, gain: 0.7 }); }

  // 6 · heat
  { const st = cut(5), h = Wd('heat', 5) - st;
    add({ id: 'S06', at: st, note: 'orange heat wisps rise from the board', draw(lt, d, t, blit) {
      B.set({ t, glass: 0, cellGlow: 0.7, flow: 0.8, out: 0.7, heat: eio(seg(lt, h - 0.8, h + 0.4)), pct: 22 }); go(V3(0.6, 2.6, 9), V3(1.6, 3.2, 7), eio(lt / d), V3(1.05, 3.0, 0)); blit();
      pill('lost as heat', 540, 1250, eob(seg(lt, h - 0.1, h + 0.25)), '#FF9F5A', DARK, 76);
    } });
    cue(st, 'whoosh'); cue(st + h, 'sizzle', { dur: 0.8, gain: 0.5 }); }

  // 7 · cable + phone losses
  { const st = cut(6), li = Wd('little', 6) - st;
    add({ id: 'S07', at: st, note: 'wide: dots on the cable, small heat at the phone', draw(lt, d, t, blit) {
      B.set({ t, glass: 0, cellGlow: 0.6, flow: 0.8, out: 0.9, heat: 0.3, hot2: eio(seg(lt, 0.5, 1.3)), pct: lerp(22, 25, lt / d), spin: lerp(0.1, -0.1, eio(lt / d)) }); go(V3(-1.5, 0, 17), V3(0.8, -0.2, 15), eio(lt / d), WIDE); blit();
      pill('a little more lost', 540, 1100, eob(seg(lt, li - 0.2, li + 0.15)), '#FF9F5A', DARK, 72);
    } });
    cue(st, 'whoosh'); cue(st + li, 'pop', { gain: 0.4 }); }

  // 8 · 60-65 % : bars
  { const st = cut(7), p6 = Wd('60', 7) - st;
    add({ id: 'S08', at: st, note: 'bar chart: 100 % vs 60-65 %', draw(lt, d, t, blit) {
      B.set({ t, glass: 0, cellGlow: 0.5, flow: 0.5, out: 0.5, pct: lerp(25, 28, lt / d), spin: lerp(0, 0.15, eio(lt / d)) }); go(V3(0.3, 0.3, 17), V3(0.0, 0.4, 15.5), eio(lt / d), WIDE); blit();
      ctx.save(); ctx.fillStyle = 'rgba(10,14,28,0.88)'; ctx.beginPath(); ctx.roundRect(110, 520, 860, 640, 50); ctx.fill();
      const base = 1060, mh = 440, k1 = eo(seg(lt, 0.15, 0.7)), k2 = eo(seg(lt, p6 - 0.1, p6 + 0.7));
      ctx.fillStyle = '#4FD1E8'; ctx.beginPath(); ctx.roundRect(220, base - mh * k1, 240, mh * k1, 18); ctx.fill();
      ctx.fillStyle = '#FFC83D'; ctx.beginPath(); ctx.roundRect(620, base - mh * 0.63 * k2, 240, mh * 0.63 * k2, 18); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.fillText('rated', 340, base + 62); ctx.fillText('real', 740, base + 62);
      if (k1 > 0.9) ctx.fillText('100%', 340, base - mh - 20); if (k2 > 0.9) ctx.fillText('60-65%', 740, base - mh * 0.63 - 20); ctx.restore();
    } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.4 }); cue(st + p6, 'sparkle', { dur: 0.7, gain: 0.6 }); }

  // 9 · about 6,000 mAh → one charge
  { const st = cut(8), m6 = Wd('6,000', 8) - st, fc = Wd('full', 8) - st;
    add({ id: 'S09', at: st, note: 'phone fills once, pills 6,000 mAh / 1 charge', draw(lt, d, t, blit) {
      B.set({ t, glass: 0, cellGlow: 0.5, flow: 0.5, out: 0.9, pct: lerp(25, 100, eio(seg(lt, fc - 0.5, d - 0.4))) }); go(V3(2.0, -0.8, 12), V3(1.0, -1.2, 9.6), eio(lt / d), PHN2); blit();
      pill('≈ 6,000 mAh', 540, 130, eob(seg(lt, m6 - 0.1, m6 + 0.25)), '#FFD43B', DARK, 76);
      pill('1 full charge', 540, 1100, eob(seg(lt, fc - 0.1, fc + 0.25)), '#7CF29A', DARK, 76);
    } });
    cue(st, 'whoosh'); cue(st + m6, 'pop', { gain: 0.5 }); cue(st + fc, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 10 · not a lie, counted inside
  { const st = cut(9), li = Wd('lie', 9) - st, ins = Wd('inside', 9) - st;
    add({ id: 'S10', at: st, note: 'front closes again, wide orbit', draw(lt, d, t, blit) {
      const k = eio(seg(lt, ins - 0.2, ins + 0.8));
      B.set({ t, glass: k, cellGlow: 1 - k * 0.5, pct: 100, spin: lerp(-0.2, 0.15, eio(lt / d)) }); go(V3(-1, 3.0, 17), V3(0.2, 2.8, 14), eio(lt / d), V3(0, 1.4, 0)); blit();
      pill('not a lie ✓', 540, 330, eob(seg(lt, li - 0.1, li + 0.25)), '#7CF29A', DARK, 76);
      pill('counted inside the cell', 540, 1090, eob(seg(lt, ins - 0.1, ins + 0.25)), '#FF9F5A', DARK, 68);
    } });
    cue(st, 'whoosh'); cue(st + li, 'pop', { gain: 0.5 }); cue(st + ins, 'sparkle', { dur: 0.7, gain: 0.4 }); }

  // 11 · loop: what voltage?
  { const st = cut(10), vo = Wd('voltage', 10) - st, mh = Wd('mAh', 10) - st;
    add({ id: 'S11', at: st, note: 'wide, back to the closed bank; ask what voltage', draw(lt, d, t, blit) {
      B.set({ t, glass: 1, pct: 100, spin: lerp(0.15, 0, eio(lt / d)) }); go(V3(0.3, -0.6, 16), V3(2, -0.8, 19), eio(lt / d), WIDE); blit();
      pill('ask: what voltage?', 540, 760, eob(seg(lt, vo - 0.2, vo + 0.15)), '#FFD43B', DARK, 76);
    } });
    cue(st, 'whoosh'); cue(st + vo, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
