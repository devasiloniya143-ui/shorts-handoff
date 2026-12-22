// DOES YOUR CHARGER TALK TO YOUR PHONE? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { chargeLab } from './core/charge.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const LAB = { aperture: 0, bloom: 0.3, bloomThreshold: 1.1, exposure: 0.9, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)', C = chargeLab(E);
  const WIDE = V3(0, -1.1, 0), CHG = V3(0, 2.5, 0), PHN = V3(0.5, -1.2, 0);
  const go = (a, b, k, look) => { cam.position.copy(lerpV(a, b, k)); cam.lookAt(look); E.render(C.scene, cam, { ...LAB, focus: cam.position.distanceTo(look) }); };

  // 1 · hook
  { const st = cut(0), tk = Wd('talk', 0) - st;
    add({ id: 'S01', at: st, note: 'wide: charger, cable, phone; "do they talk?"', draw(lt, d, t, blit) {
      C.set({ t, disp: '5 V', flow: 0.25, pct: 38, spin: lerp(0.18, 0, eio(lt / d)) }); go(V3(2.5, -0.5, 24), V3(0.4, -1.1, 21), eio(lt / d), WIDE); blit();
      pill('do they talk?', 620, 560, eob(seg(lt, tk - 0.1, tk + 0.25)), '#FFD43B', DARK, 62);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + tk, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 2 · yes, before the power flows
  { const st = cut(1), pw = Wd('power', 1) - st, ye = Wd('yes', 1) - st;
    add({ id: 'S02', at: st, note: 'chips go down, reply comes up, no energy yet', draw(lt, d, t, blit) {
      const dp = seg(lt, ye, ye + 1.3) * 1.2, up = seg(lt, ye + 1.3, ye + 2.6) * 1.2;
      C.set({ t, disp: '...', dcol: '#9FB3D9', flow: 0, down: dp > 0 && dp < 1.2 && up === 0 ? dp : -1, up: up > 0 ? up : -1, pct: 38 }); go(V3(-1.5, -0.8, 22), V3(0.5, -1.1, 20.5), eio(lt / d), WIDE); blit();
      pill('first: a chat', 620, 560, eob(seg(lt, ye - 0.1, ye + 0.2)), '#4FD1E8', DARK, 58);
      pill('then: power', 620, 640, eob(seg(lt, pw, pw + 0.25)), '#FFD43B', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + ye, 'pop', { gain: 0.5 }); }

  // 3 · 5 volts first
  { const st = cut(2), fv = Wd('5', 2) - st, sf = Wd('safe', 2) - st;
    add({ id: 'S03', at: st, note: 'close on charger display 5 V, gentle flow', draw(lt, d, t, blit) {
      C.set({ t, disp: '5 V', flow: 0.3, pct: 38 }); go(V3(1.6, 2.9, 8.2), V3(0.5, 2.6, 6.2), eio(lt / d), CHG); blit();
      pill('5 V start', 540, 1060, eob(seg(lt, fv - 0.1, fv + 0.25)), '#7CF29A', DARK, 62);
      pill('safe for any phone ✓', 540, 1180, eob(seg(lt, sf - 0.1, sf + 0.25)), '#FFFFFF', DARK, 50);
    } });
    cue(st, 'whoosh'); cue(st + fv, 'pop', { gain: 0.6 }); cue(st + sf, 'sparkle', { dur: 0.6, gain: 0.4 }); }

  // 4 · charger lists options
  { const st = cut(3), op = Wd('options', 3) - st, n9 = Wd('9', 3) - st, n20 = Wd('20', 3) - st, li = Wd('lists', 3) - st;
    add({ id: 'S04', at: st, note: 'cyan option chips fly down the cable; 9 V and 20 V pills', draw(lt, d, t, blit) {
      C.set({ t, disp: '5 V', flow: 0.3, down: seg(lt, li, li + 2.4) * 1.2, pct: 38 }); go(V3(2.6, 0.9, 13), V3(1.2, 0.6, 11.5), eio(lt / d), V3(-0.3, 0.9, 0)); blit();
      pill('my options:', 400, 960, eob(seg(lt, op - 0.2, op + 0.1)), '#4FD1E8', DARK, 56);
      pill('9 V', 400, 1110, eob(seg(lt, n9 - 0.1, n9 + 0.2)), '#4FD1E8', DARK, 60); pill('20 V', 700, 1110, eob(seg(lt, n20 - 0.1, n20 + 0.2)), '#4FD1E8', DARK, 60);
    } });
    cue(st, 'whoosh'); cue(st + li, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + n9, 'pop', { gain: 0.4 }); cue(st + n20, 'pop', { gain: 0.5 }); }

  // 5 · phone replies
  { const st = cut(4), rp = Wd('replies', 4) - st, nd = Wd('need', 4) - st;
    add({ id: 'S05', at: st, note: 'phone close, pink reply flies up the cable', draw(lt, d, t, blit) {
      C.set({ t, disp: '5 V', flow: 0.3, up: seg(lt, rp - 0.2, rp + 2.2) * 1.2, pct: 39 }); go(V3(2.4, -1.0, 12), V3(1.1, -1.2, 9.5), eio(lt / d), PHN); blit();
      pill('phone: "I need 20 V"', 540, 230, eob(seg(lt, nd - 0.1, nd + 0.25)), '#FF6FA5', DARK, 52);
    } });
    cue(st, 'whoosh'); cue(st + rp, 'pop', { gain: 0.6 }); }

  // 6 · charger changes voltage
  { const st = cut(5), ch = Wd('changes', 5) - st;
    add({ id: 'S06', at: st, note: 'display flips 5 V → 20 V, flow rises', draw(lt, d, t, blit) {
      const k = eio(seg(lt, ch - 0.1, ch + 0.5)), hi = lt > ch + 0.15;
      C.set({ t, disp: hi ? '20 V' : '5 V', dcol: hi ? '#FFC83D' : '#7CF29A', flow: lerp(0.3, 0.9, k), pct: 40, thick: k * 0.6 }); go(V3(-0.8, 2.8, 8), V3(0.4, 2.6, 6.2), eio(lt / d), CHG); blit();
      pill('5 V → 20 V', 540, 1180, eob(seg(lt, ch - 0.1, ch + 0.25)), '#FFD43B', DARK, 62);
    } });
    cue(st, 'whoosh'); cue(st + ch, 'sparkle', { dur: 0.8, gain: 0.7 }); }

  // 7 · big charger, small phone: safe
  { const st = cut(6), bg = Wd('big', 6) - st, hm = Wd('harm', 6) - st;
    add({ id: 'S07', at: st, note: 'wide shot, big charger vs small phone', draw(lt, d, t, blit) {
      C.set({ t, disp: '20 V', dcol: '#FFC83D', flow: 0.8, pct: 44, thick: 0.6, spin: lerp(0, -0.2, eio(lt / d)) }); go(V3(-1.2, -0.5, 24), V3(0.2, -1.1, 21), eio(lt / d), WIDE); blit();
      pill('big charger', 620, 560, eob(seg(lt, bg - 0.1, bg + 0.25)), '#FFD43B', DARK, 58);
      pill('no harm ✓', 380, 1130, eob(seg(lt, hm - 0.1, hm + 0.25)), '#7CF29A', DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + bg, 'pop', { gain: 0.5 }); cue(st + hm, 'sparkle', { dur: 0.6, gain: 0.5 }); }

  // 8 · only what it asks
  { const st = cut(7), on = Wd('only', 7) - st;
    add({ id: 'S08', at: st, note: 'phone close, steady flow, battery rising', draw(lt, d, t, blit) {
      C.set({ t, disp: '20 V', dcol: '#FFC83D', flow: 0.7, pct: lerp(44, 52, lt / d), thick: 0.6 }); go(V3(-0.2, -1.0, 11), V3(1.1, -1.2, 9.5), eio(lt / d), PHN); blit();
      pill('only what it asks', 540, 230, eob(seg(lt, on - 0.1, on + 0.25)), '#4FD1E8', DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + on, 'pop', { gain: 0.5 }); }

  // 9 · right cable, 100 W
  { const st = cut(8), rc = Wd('right', 8) - st, hw = Wd('100', 8) - st;
    add({ id: 'S09', at: st, note: 'cable glows gold, 100 W', draw(lt, d, t, blit) {
      const k = eio(seg(lt, rc, rc + 0.8));
      C.set({ t, disp: '20 V', dcol: '#FFC83D', flow: lerp(0.7, 1, k), pct: lerp(52, 62, lt / d), thick: lerp(0.6, 1, k) }); go(V3(-1.8, -0.4, 15), V3(-0.6, -0.5, 13.5), eio(lt / d), V3(-0.4, -0.4, 0)); blit();
      pill('right cable', 540, 230, eob(seg(lt, rc - 0.1, rc + 0.25)), '#FFFFFF', DARK, 56);
      pill('up to 100 W', 380, 1100, eob(seg(lt, hw - 0.1, hw + 0.25)), '#FFD43B', DARK, 62);
    } });
    cue(st, 'whoosh'); cue(st + rc, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + hw, 'pop', { gain: 0.6 }); }

  // 10 · loop: they talk
  { const st = cut(9), tk = Wd('talks', 9) - st, ye = Wd('yes', 9) - st;
    add({ id: 'S10', at: st, note: 'wide again, chips exchange', draw(lt, d, t, blit) {
      const dp = seg(lt, ye, ye + 1.2) * 1.2, up = seg(lt, ye + 1.2, ye + 2.4) * 1.2;
      C.set({ t, disp: '20 V', dcol: '#FFC83D', flow: 0.6, down: dp > 0 && up === 0 ? dp : -1, up: up > 0 ? up : -1, pct: 62, thick: 0.5, spin: lerp(-0.2, 0.1, eio(lt / d)) }); go(V3(0.4, -1.1, 21), V3(2.5, -0.5, 24), eio(lt / d), WIDE); blit();
      pill('they talk first', 620, 560, eob(seg(lt, tk - 0.1, tk + 0.25)), '#FFD43B', DARK, 60);
    } });
    cue(st, 'whoosh'); cue(st + tk, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
