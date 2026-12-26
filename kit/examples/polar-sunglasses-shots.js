// WHY DOES YOUR SCREEN GO BLACK WITH SUNGLASSES? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
import * as THREE from 'three';
import { W, H, clamp, lerp, seg, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { hookScene, polLab } from './core/pol.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(40), hcam = camera(30);
  const LAB = { aperture: 0, bloom: 0.5, bloomThreshold: 0.8, exposure: 1.0, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)', PI2 = Math.PI / 2;
  const hook = hookScene(E), lab = polLab(E);

  const hookShot = (lt, d, theta, z0 = 17, z1 = 15.5) => {
    hook.set({ theta, t: lt }); const k = eio(lt / d); hcam.position.set(lerp(0.3, -0.2, k), lerp(0.2, 0.1, k), lerp(z0, z1, k)); const tg = V3(0, 0, 0.6); hcam.lookAt(tg);
    E.render(hook.scene, hcam, { ...LAB, focus: hcam.position.distanceTo(tg), bloom: 0.35 });
  };
  const labShot = (a, b, k, look, p) => { lab.set(p); cam.position.copy(lerpV(a, b, k)); cam.lookAt(look); E.render(lab.scene, cam, { ...LAB, focus: cam.position.distanceTo(look) }); };

  // 0 · hook: sunglasses on, the phone behind the lenses goes black
  { const st = cut(0), bk = Wd('black', 0) - st;
    add({ id: 'S01', at: st, note: 'phone behind sunglasses lenses goes black', draw(lt, d, t, blit) {
      hookShot(lt, d, eio(seg(lt, bk - 1.4, bk + 0.1)) * PI2); blit();
      pill('polarized sunglasses', 540, 300, eob(seg(lt, 0.3, 0.6)), '#FFD43B', DARK, 54);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + bk - 0.2, 'whoosh', { gain: 0.4 }); cue(st + bk + 0.1, 'tock', { gain: 0.7 }); }

  // 1 · turn the phone, the screen returns
  { const st = cut(1), rt = Wd('returns', 1) - st;
    add({ id: 'S02', at: st, note: 'phone turns a quarter, screen comes back through the lenses', draw(lt, d, t, blit) {
      hookShot(lt, d, (1 - eio(seg(lt, 0.15, rt + 0.1))) * PI2, 15.5, 16.5); blit();
      pill('screen is back ✓', 540, 300, eob(seg(lt, rt, rt + 0.3)), '#7CF29A', DARK, 54);
    } });
    cue(st + 0.15, 'whoosh', { gain: 0.5 }); cue(st + rt, 'sparkle', { dur: 0.7, gain: 0.6 }); }

  // 2 · light wiggles in every direction
  { const st = cut(2), wg = Wd('wiggles', 2) - st, dr = Wd('direction', 2) - st;
    add({ id: 'S03', at: st, note: 'waves vibrating in every direction', draw(lt, d, t, blit) {
      labShot(V3(-10.5, 2.6, 7.5), V3(-8.8, 2.0, 6.2), eio(lt / d), V3(-2.6, 0, 0), { t, prog: eio(seg(lt, 0.0, 1.4)), plA: 0, plB: 0, eyeOn: 0 }); blit();
      pill('light = waves', 540, 300, eob(seg(lt, wg - 0.1, wg + 0.2)), '#4FD1E8', DARK, 54);
      pill('every direction', 540, 1190, eob(seg(lt, dr - 0.1, dr + 0.2)), '#FFFFFF', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + wg, 'pop', { gain: 0.5 }); cue(st + dr, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 3 · many screens have a filter
  { const st = cut(3), fl = Wd('filter', 3) - st;
    add({ id: 'S04', at: st, note: 'filter plate pops onto the screen', draw(lt, d, t, blit) {
      const on = eob(seg(lt, fl - 0.2, fl + 0.3));
      labShot(V3(-8.2, 1.6, 9.0), V3(-7.0, 1.2, 8.0), eio(lt / d), V3(-4.3, 0, 0), { t, prog: 1, useA: lt > fl - 0.2, plA: on, plB: 0, eyeOn: 0 }); blit();
      lab.eye; const [lx, ly] = screen(V3(-4.9, 1.65, 0.3), cam); label('FILTER', 760, 640, lx, ly, on);
    } });
    cue(st, 'whoosh'); cue(st + fl - 0.1, 'pop', { gain: 0.7 }); }

  // 4 · only one direction gets out
  { const st = cut(4), on = Wd('one', 4) - st;
    add({ id: 'S05', at: st, note: 'only vertical waves exit the filter', draw(lt, d, t, blit) {
      labShot(V3(-3.6, 0.6, 11.5), V3(-3.0, 0.4, 10.5), eio(lt / d), V3(-3.3, 0, 0), { t, prog: 1, useA: true, plA: 1, plB: 0, eyeOn: 0 }); blit();
      pill('only ONE direction', 540, 1190, eob(seg(lt, on - 0.1, on + 0.25)), '#FFD43B', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + on, 'tock', { gain: 0.7 }); }

  // 5 · sunglasses have one too (vertical)
  { const st = cut(5), vt = Wd('vertical', 5) - st;
    add({ id: 'S06', at: st, note: 'sunglasses lens appears, vertical waves pass through to the eye', draw(lt, d, t, blit) {
      const pb = eob(seg(lt, 0.1, 0.5));
      labShot(V3(-5.0, 3.2, 12.8), V3(-3.2, 2.8, 11.8), eio(lt / d), V3(2.6, 0, 0), { t, prog: 1, useA: true, useB: true, plA: 1, plB: pb, eyeOn: pb }); blit();
      const [lx, ly] = screen(V3(1.7, 1.75, 0), cam); label('SUNGLASSES', 800, 560, lx, ly, pb);
      pill('vertical only', 540, 1190, eob(seg(lt, vt - 0.1, vt + 0.25)), '#FFB347', DARK, 54);
    } });
    cue(st + 0.15, 'pop', { gain: 0.6 }); cue(st + vt, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 6 · crossed: light stops midway
  { const st = cut(6), cr = Wd('cross', 6) - st, sp = Wd('stops', 6) - st;
    add({ id: 'S07', at: st, note: 'phone turns, filters cross, waves die at the lens, eye dark', draw(lt, d, t, blit) {
      const phi = eio(seg(lt, cr - 0.1, cr + 1.3)) * PI2;
      labShot(V3(-3.2, 2.8, 11.8), V3(-2.0, 2.6, 11.0), eio(lt / d), V3(2.8, 0, 0), { t, prog: 1, phi, useA: true, useB: true, plA: 1, plB: 1, eyeOn: 1 }); blit();
      pill('filters crossed', 540, 300, eob(seg(lt, cr, cr + 0.3)), '#FF6B6B', DARK, 54);
      pill('blocked ✗', 540, 1190, eob(seg(lt, sp, sp + 0.25)), '#FF6B6B', DARK, 56);
    } });
    cue(st + cr, 'whoosh', { gain: 0.5 }); cue(st + sp + 0.2, 'tock', { gain: 0.8 }); }

  // 7 · a quarter turn: filters match
  { const st = cut(7), qt = Wd('quarter', 7) - st, mt = Wd('match', 7) - st;
    add({ id: 'S08', at: st, note: 'phone turns back, waves flow through again', draw(lt, d, t, blit) {
      const phi = (1 - eio(seg(lt, qt, mt + 0.3))) * PI2;
      labShot(V3(-5.0, 3.2, 12.8), V3(-3.4, 2.9, 11.8), eio(lt / d), V3(2.4, 0, 0), { t, prog: 1, phi, useA: true, useB: true, plA: 1, plB: 1, eyeOn: 1 }); blit();
      pill('quarter turn ↻', 540, 300, eob(seg(lt, qt, qt + 0.3)), '#FFD43B', DARK, 54);
      pill('filters match ✓', 540, 1190, eob(seg(lt, mt, mt + 0.3)), '#7CF29A', DARK, 54);
    } });
    cue(st + qt, 'whoosh', { gain: 0.5 }); cue(st + mt, 'sparkle', { dur: 0.8, gain: 0.6 }); }

  // 8 · light reaches your eyes
  { const st = cut(8), rc = Wd('reaches', 8) - st;
    add({ id: 'S09', at: st, note: 'close on the eye, waves arrive, eye glows', draw(lt, d, t, blit) {
      labShot(V3(0.6, 1.0, 6.4), V3(2.0, 0.6, 5.4), eio(lt / d), V3(4.2, 0, 0), { t, prog: 1, phi: 0, useA: true, useB: true, plA: 1, plB: 1, eyeOn: 1 }); blit();
      pill('light gets through ✓', 540, 1190, eob(seg(lt, rc, rc + 0.3)), '#7CF29A', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + rc, 'sparkle', { dur: 0.8, gain: 0.6 }); }

  // 9 · loop: black again, just turn the phone
  { const st = cut(9), tn = Wd('turn', 9) - st;
    add({ id: 'S10', at: st, note: 'black screen behind lenses, phone turns and it returns', draw(lt, d, t, blit) {
      hookShot(lt, d, (1 - eio(seg(lt, tn, tn + 1.2))) * PI2, 16.5, 15.5); blit();
      pill('just turn the phone ↻', 540, 300, eob(seg(lt, tn, tn + 0.3)), '#FFD43B', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + tn + 1.0, 'sparkle', { dur: 0.8, gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
