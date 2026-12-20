// CAN YOUR PHONE SEE INVISIBLE LIGHT? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { irLab } from './core/ir.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const LAB = { aperture: 0, bloom: 0.55, bloomThreshold: 0.8, exposure: 0.95, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)';
  const P = irLab(E);
  const fk = (t, lo = 0.35) => lo + (1 - lo) * (0.5 + 0.5 * Math.sin(t * 13));          // flicker of the camera's purple glow
  const go = (a, b, k, look) => { cam.position.copy(lerpV(a, b, k)); cam.lookAt(look); E.render(P.scene, cam, { ...LAB, focus: cam.position.distanceTo(look) }); };

  // 1 · hook: a phone, "can it see invisible light?"
  { const st = cut(0), ph = Wd('phone', 0) - st, ey = Wd('eyes', 0) - st;
    add({ id: 'S01', at: st, note: 'big phone with camera view, hook pill', draw(lt, d, t, blit) {
      P.set({ t, A: { x: 0, y: -1.2, z: 2, ry: lerp(-0.5, 0.25, eio(lt / d)), s: 24, k: 0 }, spin: 0 }); go(V3(0, -0.6, 18), V3(0, -0.8, 15), eio(lt / d), V3(0, -1.2, 2)); blit();
      pill('invisible light?', 540, 250, eob(seg(lt, ey - 0.1, ey + 0.25)), '#FFD43B', DARK, 62);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + ey, 'sparkle', { dur: 0.8, gain: 0.4 }); }

  // 2 · remote + camera pointed at it
  { const st = cut(1), re = Wd('remote', 1) - st, ca = Wd('camera', 1) - st;
    add({ id: 'S02', at: st, note: 'remote and TV, phone swings in pointing at the remote', draw(lt, d, t, blit) {
      const k = eio(seg(lt, ca - 0.3, ca + 0.8));
      P.set({ t, A: { x: lerp(5.5, 2.3, k), y: -4.6, z: 2.5, ry: -0.4, s: 20, k: 0 } }); go(V3(1.2, -1.0, 21), V3(0.8, -3.0, 16), eio(lt / d), V3(0.6, -4.6, 0)); blit();
      pill('TV remote', 540, 250, eob(seg(lt, re - 0.1, re + 0.2)), '#FFFFFF', DARK, 60); pill('phone camera', 540, 1180, eob(seg(lt, ca, ca + 0.25)), '#7CF29A', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + re, 'pop', { gain: 0.5 }); cue(st + ca, 'pop', { gain: 0.5 }); }

  // 3 · press a button
  { const st = cut(2), bt = Wd('button', 2) - st;
    add({ id: 'S03', at: st, note: 'close on remote, a button is pressed', draw(lt, d, t, blit) {
      P.set({ t, press: eio(seg(lt, bt - 0.2, bt + 0.2)) }); go(V3(2.2, -3.6, 9), V3(1.0, -4.2, 6.8), eio(lt / d), V3(0, -4.4, 0)); blit();
      pill('press any button', 540, 250, eob(seg(lt, 0.2, 0.5)), '#FFD43B', DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + bt, 'tock', { gain: 0.8 }); }

  // 4a · eyes see nothing / 4b · camera sees purple
  { const st = cut(3), no = Wd('nothing', 3) - st, pu = Wd('purple', 3) - st, ca = Wd('camera', 3) - st;
    add({ id: 'S04a', at: st, note: 'eyes see nothing: the LED is dark', draw(lt, d, t, blit) {
      P.set({ t, press: 1 }); go(V3(1.4, -2.8, 7.5), V3(0.6, -3.0, 5.6), eio(lt / d), V3(0, -3.4, 0)); blit();
      pill('eyes: nothing', 540, 250, eob(seg(lt, no - 0.1, no + 0.2)), '#9FB3D9', DARK, 60);
    }, until: st + ca });
    add({ id: 'S04b', at: st + ca, note: 'camera view: flickering purple glow', draw(lt, d, t, blit) {
      P.set({ t, A: { x: 0, y: -1.0, z: 3, ry: lerp(0.3, -0.2, eio(lt / d)), s: 24, k: fk(t, 0.55) * eio(seg(lt, 0.15, 0.5)) } }); go(V3(0, -0.4, 18), V3(0, -0.8, 14.5), eio(lt / d), V3(0, -1.0, 3)); blit();
      pill('camera: purple glow', 540, 250, eob(seg(lt, pu - ca - 0.1, pu - ca + 0.25)), '#D69BFF', DARK, 60);
    } });
    cue(st, 'whoosh'); cue(st + no, 'tock', { gain: 0.4 }); cue(st + ca, 'whoosh', { gain: 0.5 }); cue(st + pu, 'sparkle', { dur: 0.9, gain: 0.6 }); }

  // 5 · infrared LED
  { const st = cut(4), ir = Wd('infrared', 4) - st, le = Wd('LED', 4) - st;
    add({ id: 'S05', at: st, note: 'macro on the remote tip, label INFRARED LED', draw(lt, d, t, blit) {
      P.set({ t, press: 1, vis: eio(seg(lt, ir, ir + 0.4)) * 0.8, spin: 0 }); go(V3(1.4, -2.4, 6.0), V3(0.5, -3.1, 3.6), eio(lt / d), V3(0, -3.4, 0)); blit();
      const [lx, ly] = screen(P.root.localToWorld(P.LEDW.clone()), cam); label('INFRARED LED', 760, 520, lx, ly, eob(seg(lt, ir - 0.1, ir + 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + ir, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 6 · flashes thousands of times a second, own pattern per button
  { const st = cut(5), th = Wd('thousands', 5) - st, ow = Wd('own', 5) - st, pa = Wd('pattern', 5) - st;
    add({ id: 'S06', at: st, note: 'pulse train flies from LED up to the TV; pattern changes per button', draw(lt, d, t, blit) {
      P.set({ t, press: 1, vis: 0.3, beams: eio(seg(lt, 0.1, 0.5)), pat: lt > pa ? 'B' : 'A' }); go(V3(2.6, -0.8, 17), V3(1.4, -0.4, 13.5), eio(lt / d), V3(0, -0.4, 0)); blit();
      pill('38,000 flashes a second', 540, 250, eob(seg(lt, th - 0.1, th + 0.25)), '#FF8FBF', DARK, 54);
      pill('every button = its own pattern', 540, 1180, eob(seg(lt, ow - 0.1, ow + 0.25)), '#FFFFFF', DARK, 48);
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.5 }); cue(st + ow, 'sparkle', { dur: 0.7, gain: 0.5 }); cue(st + pa, 'tock', { gain: 0.5 }); }

  // 7 · TV sensor reads the pattern
  { const st = cut(6), se = Wd('sensor', 6) - st, pa = Wd('pattern', 6) - st, pr = Wd('pressed', 6) - st;
    add({ id: 'S07', at: st, note: 'TV bezel sensor lights cyan, volume bar appears', draw(lt, d, t, blit) {
      P.set({ t, press: 1, beams: 1, pat: 'B', sensor: eio(seg(lt, se, se + 0.3)), bar: eio(seg(lt, pr, pr + 0.3)), vol: lerp(0.3, 0.7, eio(seg(lt, pr, pr + 1.2))) }); go(V3(-1.2, 1.2, 12), V3(-0.4, 2.2, 8.2), eio(lt / d), V3(0.4, 2.8, 0)); blit();
      const [sx, sy] = screen(P.root.localToWorld(P.SENS.clone()), cam); label('TV SENSOR', 790, 1050, sx, sy, eob(seg(lt, se - 0.1, se + 0.2)));
      pill('reads the pattern', 540, 250, eob(seg(lt, pa - 0.1, pa + 0.25)), '#7CF29A', DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + se, 'sparkle', { dur: 0.7, gain: 0.6 }); cue(st + pr, 'tock', { gain: 0.7 }); }

  // 8 · camera catches a bit, filter not perfect
  { const st = cut(7), ca = Wd('catches', 7) - st, bi = Wd('bit', 7) - st, bl = Wd('block', 7) - st;
    add({ id: 'S08', at: st, note: 'phone camera view: faint glow gets through', draw(lt, d, t, blit) {
      P.set({ t, A: { x: 0, y: -1.0, z: 3, ry: lerp(-0.25, 0.25, eio(lt / d)), s: 24, k: fk(t, 0.3) * 0.7 * eio(seg(lt, ca, ca + 0.4)) } }); go(V3(1.0, -0.4, 15), V3(-0.6, -0.8, 17), eio(lt / d), V3(0, -1.0, 3)); blit();
      pill('camera catches it', 540, 250, eob(seg(lt, ca - 0.1, ca + 0.25)), '#D69BFF', DARK, 56);
      pill('IR filter blocks most', 540, 1180, eob(seg(lt, bl - 0.1, bl + 0.25)), '#FFFFFF', DARK, 50);
    } });
    cue(st, 'whoosh'); cue(st + ca, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + bl, 'pop', { gain: 0.4 }); }

  // 9 · not all phones show it
  { const st = cut(8), ph = Wd('phones', 8) - st, tr = Wd('try', 8) - st;
    add({ id: 'S09', at: st, note: 'two phones: one glows, one shows nothing', draw(lt, d, t, blit) {
      const a = lerp(-0.2, 0.2, eio(lt / d));
      P.set({ t, A: { x: -1.5, y: -1.0, z: 2, ry: 0.3 + a, s: 19, k: fk(t, 0.55) }, B: { x: 1.5, y: -1.0, z: 2, ry: -0.3 + a, s: 19, k: 0, dim: 0.0 } }); go(V3(0, 0.2, 19), V3(0, -0.2, 16.5), eio(lt / d), V3(0, -1.0, 2)); blit();
      pill('some show it ✓', 540, 250, eob(seg(lt, ph - 0.1, ph + 0.25)), '#7CF29A', DARK, 54);
      pill('others: nothing ✗', 540, 1180, eob(seg(lt, ph + 0.5, ph + 0.8)), '#9FB3D9', DARK, 52);
      if (lt > tr - 0.1) pill('try it yourself!', 540, 330, eob(seg(lt, tr - 0.1, tr + 0.25)), '#FFD43B', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + ph, 'pop', { gain: 0.5 }); cue(st + tr, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 10 · loop
  { const st = cut(9), yo = Wd('you', 9) - st;
    add({ id: 'S10', at: st, note: 'phone with purple glow again; sees what you cannot', draw(lt, d, t, blit) {
      P.set({ t, A: { x: 0, y: -1.2, z: 2, ry: lerp(0.25, -0.4, eio(lt / d)), s: 24, k: fk(t, 0.55) } }); go(V3(0, -0.8, 15), V3(0, -0.6, 18), eio(lt / d), V3(0, -1.2, 2)); blit();
      pill("sees what you can't", 540, 250, eob(seg(lt, yo - 0.1, yo + 0.25)), '#FFD43B', DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + yo, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
