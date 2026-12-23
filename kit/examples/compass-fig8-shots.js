// WHY DOES YOUR PHONE MAKE YOU DRAW A FIGURE 8? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { compassLab, earthField, fieldAng } from './core/compass.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const LAB = { aperture: 0, bloom: 0.5, bloomThreshold: 0.8, exposure: 0.95, vignette: 0.4 }, OLK = { aperture: 0, bloom: 0.4, bloomThreshold: 0.95, exposure: 0.85, vignette: 0.35 };
  const DARK = 'rgba(12,14,20,0.85)', CY = '#4FD1E8', GOLD = '#FFD43B', RED = '#FF6F7F', GRN = '#7CF29A';
  const C = compassLab(E), EF = earthField(E);
  const lab = (a, b, k, look) => { cam.position.copy(lerpV(a, b, k)); cam.lookAt(look); E.render(C.scene, cam, { ...LAB, focus: cam.position.distanceTo(look) }); };
  const earth = (a, b, k, look) => { cam.position.copy(lerpV(a, b, k)); cam.lookAt(look); E.render(EF.scene, cam, { ...OLK, focus: cam.position.distanceTo(look) }); };
  const f8 = (u) => C.fig8(u);

  // 1 · hook: phone draws a figure 8 in the air
  { const st = cut(0), fg = Wd('figure', 0) - st;
    add({ id: 'S01', at: st, note: 'phone flies a figure 8, gold trail, compass needle wobbles', draw(lt, d, t, blit) {
      const k = lt / d; C.set({ t, mag: 0, ...f8(lt * 1.5 + 0.3), status: 'warn', wob: 1, trail: seg(lt, 0.3, 3.2), trailOn: 1 });
      lab(V3(0, 19, 12.5), V3(1.5, 17.5, 10.5), eio(k), V3(0, 0, 0.2)); blit();
      pill('figure 8 ?', 540, 330, eob(seg(lt, fg - 0.1, fg + 0.25)), GOLD, DARK, 66);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + fg, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 2 · tiny sensor inside
  { const st = cut(1), se = Wd('sensor', 1) - st, co = Wd('compass', 1) - st;
    add({ id: 'S02', at: st, note: 'macro on phone, glowing chip labelled MAGNETOMETER, then compass', draw(lt, d, t, blit) {
      C.set({ t, mag: 0, status: '', chipK: eio(seg(lt, se - 0.2, se + 0.3)) }); lab(V3(2.2, 11, 7.2), V3(1.0, 9, 4.6), eio(lt / d), V3(0.2, 0, -0.4)); blit();
      const [cx, cy] = screen(C.pg.localToWorld(C.chip.position.clone()), cam); label('MAGNETOMETER', 540, 330, cx, cy, eob(seg(lt, se - 0.1, se + 0.25)));
      pill('= a compass', 540, 1150, eob(seg(lt, co - 0.1, co + 0.25)), GOLD, DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + se, 'pop', { gain: 0.5 }); cue(st + co, 'sparkle', { dur: 0.6, gain: 0.4 }); }

  // 3 · feels Earth's magnetic field
  { const st = cut(2), fi = Wd('field', 2) - st;
    add({ id: 'S03', at: st, note: 'cyan field beads flow past the phone', draw(lt, d, t, blit) {
      C.set({ t, mag: 0, status: '', field: 1.3 }); lab(V3(-7, 5.2, 10), V3(-4, 4.2, 8), eio(lt / d), V3(0, 0.4, -1)); blit();
      pill("Earth's magnetic field", 540, 330, eob(seg(lt, fi - 0.5, fi - 0.1)), CY, DARK, 52);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'sparkle', { dur: 0.7, gain: 0.4 }); }

  // 4 · Earth as a giant magnet, weak field
  { const st = cut(3), gi = Wd('giant', 3) - st, wk = Wd('weak', 3) - st;
    add({ id: 'S04', at: st, note: 'Earth with magnetic loops; weak 25-65 µT', draw(lt, d, t, blit) {
      EF.set({ spin: t * 0.02, you: 0, aT: 0, aM: 0 }); earth(V3(-5, 9, 36), V3(3, 11, 33), eio(lt / d), V3(0, 1.5, 0)); blit();
      pill('a giant magnet', 540, 300, eob(seg(lt, gi - 0.2, gi + 0.1)), CY, DARK, 58);
      pill('only 25-65 µT', 540, 1090, eob(seg(lt, wk - 0.3, wk + 0.1)), GOLD, DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + gi, 'pop', { gain: 0.5 }); cue(st + wk, 'tock', { gain: 0.5 }); }

  // 5 · magnet / speaker / metal bend it
  { const st = cut(4), mg = Wd('magnet', 4) - st, sp = Wd('speaker', 4) - st, bd = Wd('bend', 4) - st;
    add({ id: 'S05', at: st, note: 'magnet slides in, field lines bend', draw(lt, d, t, blit) {
      const m = eio(seg(lt, mg - 0.1, mg + 1.3)); C.set({ t, mag: m, status: 'warn' }); lab(V3(1.5, 20, 14), V3(2.5, 19, 12), eio(lt / d), V3(1.5, 0, 0.4)); blit();
      if (m > 0.7) { const [mx, my] = screen(C.mg.position.clone(), cam); label('MAGNET', 780, 420, mx, my, eob(seg(lt, mg + 0.4, mg + 0.7))); }
      pill('speaker', 300, 1000, eob(seg(lt, sp - 0.1, sp + 0.2)), '#FFB020', DARK, 52); pill('metal', 560, 1000, eob(seg(lt, sp + 0.5, sp + 0.8)), '#C9D6F5', DARK, 52);
      pill('field bends', 540, 1120, eob(seg(lt, bd - 0.1, bd + 0.2)), RED, DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + mg, 'pop', { gain: 0.5 }); cue(st + sp, 'tock', { gain: 0.4 }); cue(st + bd, 'sparkle', { dur: 0.6, gain: 0.4 }); }

  // 6 · needle points the wrong way
  { const st = cut(5), wr = Wd('wrong', 5) - st, dg = Wd('degrees', 5) - st;
    add({ id: 'S06', at: st, note: 'top-down on the screen: needle swings off north', draw(lt, d, t, blit) {
      C.set({ t, mag: 1, status: 'warn' }); lab(V3(0.4, 14, 5.2), V3(0.3, 11, 3.2), eio(lt / d), V3(0.2, 0, 0.3)); blit();
      pill('wrong north ✗', 540, 330, eob(seg(lt, wr - 0.2, wr + 0.1)), RED, DARK, 62);
      pill(`about ${Math.round(Math.abs(fieldAng(0, 0, 1)))}° off`, 540, 200, eob(seg(lt, dg - 0.3, dg)), GOLD, DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + wr, 'tock', { gain: 0.6 }); cue(st + dg, 'pop', { gain: 0.4 }); }

  // 7 · figure 8 turns it every direction, compass resets
  { const st = cut(6), fg = Wd('figure', 6) - st, dr = Wd('direction', 6) - st, rs = Wd('resets', 6) - st;
    add({ id: 'S07', at: st, note: 'magnet slides away, phone flies figure 8, status Calibrating then Ready', draw(lt, d, t, blit) {
      const m = 1 - eio(seg(lt, 0, 0.8)), ok = lt > rs + 0.2; C.set({ t, mag: m, ...f8(lt * 1.7 + 0.5), status: ok ? 'ready' : 'cal', wob: ok ? 0 : 1, trail: seg(lt, fg - 0.2, fg + 2.4), trailOn: 1 });
      lab(V3(-1, 22, 14), V3(1.5, 20, 12.5), eio(lt / d), V3(0, 0, 0)); blit();
      pill('every direction', 540, 330, eob(seg(lt, dr - 0.3, dr + 0.05)), CY, DARK, 58);
      pill('compass reset ✓', 540, 1130, eob(seg(lt, rs, rs + 0.25)), GRN, DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + fg, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + rs + 0.2, 'pop', { gain: 0.6 }); }

  // 8 · magnetic north vs true north
  { const st = cut(7), mn = Wd('magnetic', 7) - st, tn = Wd('true', 7) - st;
    add({ id: 'S08', at: st, note: 'Earth close-up: cyan magnetic-north arrow and white true-north arrow', draw(lt, d, t, blit) {
      EF.set({ spin: 0, you: 1, aT: eo(seg(lt, tn - 0.1, tn + 0.5)), aM: eo(seg(lt, mn - 0.1, mn + 0.5)), ang: 0, status: '' });
      const T = EF.tangent(EF.Y), P0 = EF.ME.clone().addScaledVector(EF.N, 17).addScaledVector(T, -7), P1 = EF.ME.clone().addScaledVector(EF.N, 14).addScaledVector(T, -4.5), look = EF.ME.clone().addScaledVector(T, 1.2);
      earth(P0, P1, eio(lt / d), look); blit();
      pill('magnetic north', 330, 330, eob(seg(lt, mn - 0.1, mn + 0.25)), CY, DARK, 50); pill('true north', 760, 330, eob(seg(lt, tn - 0.1, tn + 0.25)), '#FFFFFF', DARK, 50);
      pill('not to scale', 540, 200, eob(seg(lt, 0.8, 1.1)), '#9FB3D9', DARK, 40);
    } });
    cue(st, 'whoosh'); cue(st + mn, 'pop', { gain: 0.5 }); cue(st + tn, 'pop', { gain: 0.5 }); }

  // 9 · up to 20 degrees apart, location fixes it
  { const st = cut(8), up = Wd('up', 8) - st, lc = Wd('location', 8) - st, fx = Wd('fix', 8) - st;
    add({ id: 'S09', at: st, note: 'the two arrows, up to 20° apart; location fixes it', draw(lt, d, t, blit) {
      EF.set({ spin: 0, you: 1, aT: 1, aM: 1, ang: 0, status: '' });
      const T = EF.tangent(EF.Y), P0 = EF.ME.clone().addScaledVector(EF.N, 14).addScaledVector(T, -4.5), P1 = EF.ME.clone().addScaledVector(EF.N, 18).addScaledVector(T, -2).addScaledVector(V3(1, 0, 0), 4), look = EF.ME.clone().addScaledVector(T, 1.2);
      earth(P0, P1, eio(lt / d), look); blit();
      pill('up to 20° apart', 540, 330, eob(seg(lt, up - 0.1, up + 0.25)), GOLD, DARK, 60);
      pill('your location', 540, 980, eob(seg(lt, lc - 0.1, lc + 0.25)), CY, DARK, 56); pill('fixes it ✓', 540, 1090, eob(seg(lt, fx - 0.1, fx + 0.25)), GRN, DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + up, 'pop', { gain: 0.5 }); cue(st + lc, 'sparkle', { dur: 0.6, gain: 0.4 }); cue(st + fx, 'pop', { gain: 0.5 }); }

  // 10 · loop back: finding north
  { const st = cut(9), no = Wd('north', 9) - st;
    add({ id: 'S10', at: st, note: 'back to the hook: phone flies figure 8, now ready', draw(lt, d, t, blit) {
      C.set({ t, mag: 0, ...f8(lt * 1.5 + 0.2), status: 'ready', wob: 0, trail: 1, trailOn: 1 });
      lab(V3(2, 21, 12.5), V3(-1, 23, 15), eio(lt / d), V3(0, 0, 0)); blit();
      pill('finding north', 540, 330, eob(seg(lt, no - 0.2, no + 0.15)), GOLD, DARK, 66);
    } });
    cue(st, 'whoosh'); cue(st + no, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
