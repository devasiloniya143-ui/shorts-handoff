// IS YOUR BATTERY PERCENTAGE JUST A GUESS? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { gaugeLab } from './core/gauge.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const fr = (i, f) => L(i) + f * (Le(i) - L(i)) - 0.06;
  const cam = camera(30);
  const LAB = { aperture: 0, bloom: 0.4, bloomThreshold: 1.0, exposure: 0.95, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)', G = gaugeLab(E);
  const WIDE = V3(0, -1.2, 19.5), WL = V3(0, -1.2, 0);
  const go = (a, b, k, la, lb) => { cam.position.copy(lerpV(a, b, k)); const lk = lerpV(la, lb || la, k); cam.lookAt(lk); E.render(G.scene, cam, { ...LAB, focus: cam.position.distanceTo(lk) }); };
  const P = (o) => ({ x: 0, y: 0, z: 0, ...o });

  // 1 · HOOK: whole lab, display 40%
  { const st = cut(0), kn = Wd('know', 0) - st;
    add({ id: 'S01', at: st, note: 'wide: display 40%, chip, cell; "how does it know?"', draw(lt, d, t, blit) {
      G.set({ t, pct: 40, spin: lerp(0.2, 0, eio(clamp(lt / 2))) }); go(V3(1.2, -0.6, 21), WIDE, eio(lt / d), V3(0, -1.0, 0), WL); blit();
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + kn, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 2 · it doesn't know exactly
  { const st = cut(1), ex = Wd('exactly', 1) - st;
    add({ id: 'S02', at: st, note: 'display closer, ≈40% wobbles, "not exact"', draw(lt, d, t, blit) {
      G.set({ t, pct: 40, q: lt > 0.35 ? 1 : 0 }); go(V3(-0.6, 1.6, 14.5), V3(0.2, 2.2, 11.5), eio(lt / d), V3(0, 2.3, 0)); blit();
      pill('a good estimate, not exact', 540, 700, eob(seg(lt, ex - 0.2, ex + 0.15)), '#FFD43B', DARK, 62);
    } });
    cue(st, 'whoosh'); cue(st + ex, 'pop', { gain: 0.5 }); }

  // 3 · no direct meter in the cell
  { const st = cut(2), mt = Wd('meter', 2) - st;
    add({ id: 'S03', at: st, note: 'cell close, opaque, no meter', draw(lt, d, t, blit) {
      G.set({ t, pct: 40, q: 1 }); go(V3(2.2, -0.2, 15.5), V3(0.8, -0.4, 13.5), eio(lt / d), V3(0, -0.5, 0)); blit();
      pill('charge level: hidden', 540, 1090, eob(seg(lt, 0.1, 0.4)), '#B8C1D6', DARK, 60);
      pill('no direct meter ✗', 540, 1190, eob(seg(lt, mt - 0.1, mt + 0.25)), '#FF6B7A', DARK, 65);
    } });
    cue(st, 'whoosh'); cue(st + mt, 'pop', { gain: 0.5 }); }

  // 4 · tiny chip estimates
  { const st = cut(3), ch = Wd('chip', 3) - st, es = Wd('estimate', 3) - st;
    add({ id: 'S04', at: st, note: 'chip lights up, data dots to display', draw(lt, d, t, blit) {
      const on = eio(seg(lt, ch - 0.2, ch + 0.4));
      G.set({ t, pct: 40, q: lt > es ? 1 : 0, chip: on, data: seg(lt, es - 0.1, es + 0.3) }); go(V3(-1.8, 0.8, 12.5), V3(-0.4, 1.0, 10.2), eio(lt / d), V3(0, 1.5, 0)); blit();
      pill('gauge chip', 540, 1070, eob(seg(lt, ch - 0.1, ch + 0.25)), '#4FD1E8', DARK, 72);
    } });
    cue(st, 'whoosh'); cue(st + ch, 'sparkle', { dur: 0.7, gain: 0.5 }); cue(st + es, 'pop', { gain: 0.4 }); }

  // 5 · three measurements (voltage, current, temperature), split by fraction of the line
  { const a = fr(4, 0.0), b = fr(4, 0.34), c = fr(4, 0.62);
    add({ id: 'S05a', at: a, note: 'voltage bar beside the cell', draw(lt, d, t, blit) {
      G.set({ t, pct: 40, q: 1, chip: 0.6, volt: 0.72 }); go(V3(2.6, -0.2, 16), V3(1.4, -0.4, 14), eio(lt / d), V3(0.5, -0.4, 0)); blit();
      pill('voltage  3.8 V', 540, 1150, eob(seg(lt, 0.1, 0.4)), '#7CF29A', DARK, 72);
    } });
    cue(a, 'pop', { gain: 0.5 });
    add({ id: 'S05b', at: b, note: 'current dots flow out and in', draw(lt, d, t, blit) {
      const dir = lt < d * 0.5 ? 1 : -1;
      G.set({ t, pct: 40, q: 1, chip: 0.7, cur: dir * 0.9 }); go(V3(-2.0, 0.3, 16), V3(-0.8, 0.3, 14), eio(lt / d), V3(0, 0.2, 0)); blit();
      pill(dir > 0 ? 'current out →' : '← current in', 540, 1150, 1, '#FFD43B', DARK, 72);
    } });
    cue(b, 'pop', { gain: 0.5 });
    add({ id: 'S05c', at: c, note: 'thermometer beside the cell', draw(lt, d, t, blit) {
      G.set({ t, pct: 40, q: 1, chip: 0.6, temp: lerp(0.4, 0.55, lt / d) }); go(V3(-2.6, -0.2, 16), V3(-1.4, -0.4, 14), eio(lt / d), V3(-0.5, -0.4, 0)); blit();
      pill('temperature  25 °C', 540, 1150, eob(seg(lt, 0.1, 0.4)), '#FF9F5A', DARK, 72);
    } });
    cue(c, 'pop', { gain: 0.5 }); }

  // 6 · old battery drifts
  { const st = cut(5), ol = Wd('old', 5) - st;
    add({ id: 'S06', at: st, note: 'cell turns old and cracked; guess drifts', draw(lt, d, t, blit) {
      const o = lt > ol + 0.05 ? 1 : 0;
      G.set({ t, pct: 40, q: 1, chip: 0.5, old: o, volt: 0.6, spin: lerp(-0.15, 0.1, eio(lt / d)) }); go(V3(1.4, -0.4, 17), V3(0.2, -0.7, 14), eio(lt / d), V3(0, -0.8, 0)); blit();
      pill('old battery', 540, 1060, eob(seg(lt, ol - 0.1, ol + 0.25)), '#FF9F5A', DARK, 75);
      pill('estimate drifts', 540, 1160, eob(seg(lt, ol + 0.6, ol + 0.95)), '#FFD43B', DARK, 65);
    } });
    cue(st, 'whoosh'); cue(st + ol, 'tock', { gain: 0.6 }); }

  // 7 · heavy load: voltage sags, chip revises
  { const st = cut(6), sg = Wd('sags', 6) - st, rv = Wd('revises', 6) - st;
    add({ id: 'S07', at: st, note: 'voltage bar falls, red heat on cell, chip flashes', draw(lt, d, t, blit) {
      const v = lerp(0.62, 0.22, eio(seg(lt, sg - 0.3, sg + 0.9)));
      G.set({ t, pct: 40, q: 1, chip: lt > rv ? 1 : 0.5, old: 1, volt: v, sag: seg(lt, 0.2, 0.7), red: 0 }); go(V3(2.4, -0.4, 16), V3(1.5, -0.6, 13.5), eio(lt / d), V3(0.4, -0.7, 0)); blit();
      pill('heavy load', 540, 940, eob(seg(lt, 0.05, 0.35)), '#FF6B7A', DARK, 68);
      pill('voltage sags ↓', 540, 1040, eob(seg(lt, sg - 0.1, sg + 0.25)), '#FF6B7A', DARK, 68);
      pill('chip revises!', 540, 1140, eob(seg(lt, rv - 0.1, rv + 0.25)), '#4FD1E8', DARK, 68);
    } });
    cue(st, 'whoosh'); cue(st + sg, 'tock', { gain: 0.6 }); cue(st + rv, 'sparkle', { dur: 0.6, gain: 0.5 }); }

  // 8 · 15% → 3%
  { const st = cut(7), dr = Wd('drop', 7) - st;
    add({ id: 'S08', at: st, note: 'display counts 15 → 3, red flicker', draw(lt, d, t, blit) {
      const p = lerp(15, 3, eio(seg(lt, dr - 0.2, dr + 0.7)));
      G.set({ t, pct: p, red: 1, flash: lt > dr - 0.2 ? 1 : 0, old: 1, chip: 1, volt: 0.25, sag: 0.8 }); go(V3(-0.4, 2.4, 13.5), V3(0.2, 2.2, 10), eio(lt / d), V3(0, 1.9, 0)); blit();
      pill('15% → 3% in a minute', 540, 1130, eob(seg(lt, dr - 0.1, dr + 0.25)), '#FF6B7A', DARK, 65);
    } });
    cue(st, 'whoosh'); cue(st + dr, 'tock', { gain: 0.8 }); }

  // 9 · a smart guess, not certain truth
  { const st = cut(8), sm = Wd('smart', 8) - st, tr = Wd('truth', 8) - st;
    add({ id: 'S09', at: st, note: 'wide again: chip glowing, display ≈', draw(lt, d, t, blit) {
      G.set({ t, pct: 40, q: 1, chip: 1, data: 0.6, spin: lerp(0.15, -0.1, eio(lt / d)) }); go(V3(2.4, -0.4, 22), V3(-0.6, -0.8, 19.5), eio(lt / d), V3(0, -1.0, 0), WL); blit();
      pill('smart guess ✓', 540, 1130, eob(seg(lt, sm - 0.1, sm + 0.25)), '#7CF29A', DARK, 72);
    } });
    cue(st, 'whoosh'); cue(st + sm, 'pop', { gain: 0.5 }); cue(st + tr, 'sparkle', { dur: 0.6, gain: 0.4 }); }

  // 10 · loop: it just guesses
  { const st = cut(9), gs = Wd('guesses', 9) - st;
    add({ id: 'S10', at: st, note: 'back to display 40%, pull back; "just guesses"', draw(lt, d, t, blit) {
      G.set({ t, pct: 40, q: 1, chip: 0.8, data: 0.5, spin: lerp(-0.1, 0.15, eio(lt / d)) }); go(V3(-0.4, 1.2, 12), V3(0.8, -0.6, 22), eio(lt / d), V3(0, 1.8, 0), V3(0, -1.0, 0)); blit();
    } });
    cue(st, 'whoosh'); cue(st + gs, 'pop', { gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
