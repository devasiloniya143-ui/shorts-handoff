// WHY DOES YOUR PHONE SIGNAL DIE IN A LIFT? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
import * as THREE from 'three';
import { W, H, lerp, seg, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { liftLab, ANT, PH } from './core/lift.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const LAB = { aperture: 0, bloom: 0.5, bloomThreshold: 0.8, exposure: 1.0, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)';
  const P = liftLab(E);
  const go = (a, la, b, lb, k) => { cam.position.copy(lerpV(a, b, k)); const look = lerpV(la, lb, k); cam.lookAt(look); E.render(P.scene, cam, { ...LAB, focus: cam.position.distanceTo(look) }); };

  // 1 · hook: phone inside a lift loses its bars
  { const st = cut(0), vn = Wd('vanish', 0) - st;
    add({ id: 'S01', at: st, note: 'phone in lift, bars drop to No service', draw(lt, d, t, blit) {
      const b = lt < vn ? 4 : 0; P.set({ t, tower: 1, car: 1, shaft: 1, beams: 1, bars: b, spin: 0 });
      go(V3(1.7, 1.5, 6.2), V3(1.3, 1.2, 0), V3(1.4, 1.35, 4.4), V3(1.3, 1.2, 0), eio(lt / d)); blit();
      pill('No service', 540, 250, eob(seg(lt, vn, vn + 0.3)), '#FF6B6B', DARK, 62);
    } });
    cue(st + 0.1, 'pop', { gain: 0.6 }); cue(st + vn, 'tock', { gain: 0.7 }); }

  // 2 · tower sends radio waves
  { const st = cut(1), tw = Wd('tower', 1) - st, wv = Wd('waves', 1) - st;
    add({ id: 'S02', at: st, note: 'tower on the left sends radio-wave pulses to the phone', draw(lt, d, t, blit) {
      P.set({ t, beams: eio(seg(lt, 0.4, 1.2)), bars: 4, car: 0, house: 0, shaft: 0 });
      go(V3(-0.3, 2.3, 16.5), V3(-0.25, 2.1, 0), V3(-0.2, 2.2, 13.8), V3(-0.25, 2.0, 0), eio(lt / d)); blit();
      const [ax, ay] = screen(ANT.clone().add(V3(0, 0.3, 0)), cam); label('TOWER', 800, 560, ax, ay, eob(seg(lt, tw - 0.1, tw + 0.2)));
      pill('radio waves', 540, 350, eob(seg(lt, wv - 0.1, wv + 0.2)), '#4FD1E8', DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + tw, 'pop', { gain: 0.5 }); cue(st + wv, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 3 · walls weaken but waves pass
  { const st = cut(2), wk = Wd('weaker', 2) - st, ps = Wd('pass', 2) - st;
    add({ id: 'S03', at: st, note: 'house wall appears, waves dimmer but pass through', draw(lt, d, t, blit) {
      P.set({ t, beams: 1, bars: lt < wk ? 4 : 3, car: 0, house: 1, shaft: 0 });
      go(V3(-0.3, 2.0, 15.5), V3(-0.15, 1.9, 0), V3(0.1, 1.9, 13.0), V3(0, 1.7, 0), eio(lt / d)); blit();
      pill('weaker', 540, 250, eob(seg(lt, wk - 0.1, wk + 0.2)), '#FFD43B', DARK, 58);
      pill('still gets through ✓', 540, 350, eob(seg(lt, ps - 0.1, ps + 0.25)), '#7CF29A', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + wk, 'pop', { gain: 0.5 }); cue(st + ps, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 4 · metal box blocks the waves
  { const st = cut(3), mt = Wd('metal', 3) - st, bl = Wd('blocks', 3) - st;
    add({ id: 'S04', at: st, note: 'metal lift car appears, waves stop at its wall with red rings', draw(lt, d, t, blit) {
      const ci = eio(seg(lt, mt - 0.3, mt + 0.4));
      P.set({ t, beams: 1, bars: lt < bl ? 3 : 0, car: ci, house: 0, shaft: 0 });
      go(V3(1.0, 1.6, 10.5), V3(1.0, 1.3, 0), V3(1.5, 1.5, 8.2), V3(1.3, 1.2, 0), eio(lt / d)); blit();
      pill('lift = metal box', 540, 250, eob(seg(lt, mt - 0.1, mt + 0.25)), '#B8C4D8', DARK, 56);
      pill('metal blocks waves ✗', 540, 350, eob(seg(lt, bl - 0.1, bl + 0.25)), '#FF6B6B', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + mt, 'pop', { gain: 0.6 }); cue(st + bl, 'tock', { gain: 0.8 }); }

  // 5 · and it is inside a concrete shaft
  { const st = cut(4), cn = Wd('concrete', 4) - st;
    add({ id: 'S05', at: st, note: 'concrete shaft walls appear around the lift', draw(lt, d, t, blit) {
      P.set({ t, beams: 1, bars: 0, car: 1, house: 0, shaft: 1 });
      go(V3(2.6, 2.4, 11.5), V3(1.3, 1.5, 0), V3(1.6, 1.9, 9.0), V3(1.3, 1.5, 0), eio(lt / d)); blit();
      pill('concrete shaft', 540, 250, eob(seg(lt, cn - 0.1, cn + 0.25)), '#C9CED8', DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + cn, 'pop', { gain: 0.6 }); }

  // 6 · waves can't get in, phone alone
  { const st = cut(5), cn = Wd('cannot', 5) - st, al = Wd('alone', 5) - st;
    add({ id: 'S06', at: st, note: 'waves blocked at wall, phone alone with no service', draw(lt, d, t, blit) {
      P.set({ t, beams: 1, bars: 0, car: 1, house: 0, shaft: 1 });
      go(V3(0.6, 1.5, 9.6), V3(0.9, 1.3, 0), V3(1.2, 1.3, 6.2), V3(1.3, 1.2, 0), eio(lt / d)); blit();
      pill('waves can’t get in', 540, 250, eob(seg(lt, cn - 0.1, cn + 0.25)), '#FF6B6B', DARK, 56);
      pill('phone is alone', 540, 350, eob(seg(lt, al - 0.1, al + 0.25)), '#9FB3D9', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + cn, 'tock', { gain: 0.7 }); cue(st + al, 'pop', { gain: 0.4 }); }

  // 7 · booster inside the lift
  { const st = cut(6), bo = Wd('booster', 6) - st, li = Wd('lift', 6) - st;
    add({ id: 'S07', at: st, note: 'booster box appears on car wall, green pulses reach phone, bars return', draw(lt, d, t, blit) {
      const bi = eio(seg(lt, bo - 0.1, bo + 0.4));
      P.set({ t, beams: 1, bars: bi > 0.7 ? 3 : 0, car: 1, house: 0, shaft: 1, booster: bi });
      go(V3(0.8, 2.3, 8.8), V3(1.3, 1.6, 0), V3(1.4, 1.9, 6.4), V3(1.35, 1.6, 0), eio(lt / d)); blit();
      const [bx, by] = screen(V3(1.35, 2.05, -0.62), cam); label('BOOSTER', 830, 560, bx, by, eob(seg(lt, bo - 0.1, bo + 0.2)));
      pill('inside the lift', 540, 350, eob(seg(lt, li - 0.1, li + 0.25)), '#7CF29A', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + bo, 'sparkle', { dur: 0.8, gain: 0.6 }); cue(st + li, 'pop', { gain: 0.4 }); }

  // 8 · hard, so many lifts skip it
  { const st = cut(7), hd = Wd('hard', 7) - st, dn = Wd("don't", 7) - st;
    add({ id: 'S08', at: st, note: 'booster fades away, no service again', draw(lt, d, t, blit) {
      const bi = 1 - eio(seg(lt, dn - 0.1, dn + 0.5));
      P.set({ t, beams: 1, bars: bi > 0.3 ? 3 : 0, car: 1, house: 0, shaft: 1, booster: bi });
      go(V3(3.0, 1.8, 10.5), V3(1.4, 1.5, 0), V3(2.2, 1.7, 8.0), V3(1.3, 1.4, 0), eio(lt / d)); blit();
      pill('hard to install', 540, 250, eob(seg(lt, hd - 0.1, hd + 0.25)), '#FFD43B', DARK, 56);
      pill('many lifts: none', 540, 350, eob(seg(lt, dn - 0.1, dn + 0.25)), '#FF6B6B', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + hd, 'pop', { gain: 0.5 }); cue(st + dn, 'tock', { gain: 0.6 }); }

  // 9 · loop: metal box, no service
  { const st = cut(8), vn = Wd('vanishes', 8) - st, mb = Wd('metal', 8) - st;
    add({ id: 'S09', at: st, note: 'close on the phone, No service, you are in a metal box', draw(lt, d, t, blit) {
      P.set({ t, beams: 1, bars: lt < vn ? 4 : 0, car: 1, house: 0, shaft: 1 });
      go(V3(1.4, 1.5, 5.4), V3(1.3, 1.2, 0), V3(1.7, 1.45, 7.8), V3(1.3, 1.2, 0), eio(lt / d)); blit();
      pill('No service', 540, 250, eob(seg(lt, vn, vn + 0.3)), '#FF6B6B', DARK, 58);
      pill('you’re in a metal box', 540, 350, eob(seg(lt, mb - 0.1, mb + 0.25)), '#B8C4D8', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + vn, 'tock', { gain: 0.6 }); cue(st + mb, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
