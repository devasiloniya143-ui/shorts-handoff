// HOW DOES A FLAT SCREEN CLICK? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rr } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { hapticLab } from './core/haptic.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const LAB = { aperture: 0, bloom: 0.5, bloomThreshold: 0.8, exposure: 0.95, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)';
  const P = hapticLab(E);
  const MW = (x, y) => V3(x, -0.95 + y, 0.1);                          // module-local → world
  const go = (a, b, k, look) => { cam.position.copy(lerpV(a, b, k)); cam.lookAt(look); E.render(P.scene, cam, { ...LAB, focus: cam.position.distanceTo(look) }); };
  const MOD = V3(0, -0.95, 0.1);

  // 1 · hook: flat glass, finger taps
  { const st = cut(0), gl = Wd('glass', 0) - st, cl = Wd('click?', 0) - st;
    add({ id: 'S01', at: st, note: 'phone, finger taps the glass, rings', draw(lt, d, t, blit) {
      const tap = Math.max(0, Math.sin(lt * 3.2)); const f = eio(clamp(tap * 1.4, 0, 1));
      P.set({ t, shell: 1, mod: 0, finger: f, ring: (lt * 0.9) % 1 * (f > 0.5 ? 1 : 0.0), spin: lerp(-0.45, 0.25, eio(lt / d)) }); go(V3(0.5, 0, 9.5), V3(0, -0.2, 8.0), eio(lt / d), V3(0, -0.5, 0)); blit();
      pill('flat glass', 540, 250, eob(seg(lt, gl - 0.1, gl + 0.25)), '#9FB3D9', DARK, 60); pill('click?', 540, 1130, eob(seg(lt, cl - 0.1, cl + 0.25)), '#FFD43B', DARK, 62);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + gl, 'tock', { gain: 0.5 }); cue(st + cl, 'sparkle', { dur: 0.8, gain: 0.4 }); }

  // 2 · see-through: a tiny motor inside
  { const st = cut(1), mo = Wd('motor', 1) - st, ti = Wd('tiny', 1) - st;
    add({ id: 'S02', at: st, note: 'phone turns see-through, the actuator appears', draw(lt, d, t, blit) {
      const k = eio(seg(lt, 0.2, 1.1));
      P.set({ t, shell: 1 - k * 0.92, mod: k, spin: lerp(0.25, -0.2, eio(lt / d)) }); go(V3(0.4, -0.3, 8.0), V3(0.2, -0.7, 5.6), eio(lt / d), V3(0, -0.8, 0)); blit();
      pill('tiny motor', 540, 250, eob(seg(lt, mo - 0.1, mo + 0.25)), '#7CF29A', DARK, 60);
    } });
    cue(st, 'whoosh'); cue(st + 0.5, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + mo, 'pop', { gain: 0.5 }); }

  // 3 · weight on a spring
  { const st = cut(2), we = Wd('weight', 2) - st, sp = Wd('spring', 2) - st;
    add({ id: 'S03', at: st, note: 'macro: weight and spring, labels', draw(lt, d, t, blit) {
      P.set({ t, shell: 0.08, mod: 1, spin: 0 }); go(V3(0.3, -0.5, 5.2), V3(0.15, -0.7, 4.5), eio(lt / d), MOD); blit();
      const [wx, wy] = screen(MW(0.0, -0.02), cam), [sx, sy] = screen(MW(0.42, -0.02), cam);
      label('WEIGHT', 300, 560, wx, wy, eob(seg(lt, we - 0.1, we + 0.25))); label('SPRING', 800, 1000, sx, sy, eob(seg(lt, sp - 0.1, sp + 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + we, 'pop', { gain: 0.5 }); cue(st + sp, 'boing', { gain: 0.4 }); }

  // 4 · the coil with current
  { const st = cut(3), co = Wd('coil', 3) - st, cu = Wd('current', 3) - st;
    add({ id: 'S04', at: st, note: 'coil glows when current arrives', draw(lt, d, t, blit) {
      P.set({ t, shell: 0.08, mod: 1, coil: eio(seg(lt, cu - 0.1, cu + 0.4)), spin: 0 }); go(V3(-0.4, -0.5, 5.0), V3(-0.2, -0.7, 4.4), eio(lt / d), MOD); blit();
      const [cx, cy] = screen(MW(-0.55, -0.02), cam);
      label('COIL', 760, 520, cx, cy, eob(seg(lt, co - 0.1, co + 0.25))); pill('current ⚡', 540, 1130, eob(seg(lt, cu - 0.1, cu + 0.25)), '#FFD43B', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + co, 'pop', { gain: 0.5 }); cue(st + cu, 'sparkle', { dur: 0.8, gain: 0.6 }); }

  // 5 · coil = magnet, pulls the weight
  { const st = cut(4), ma = Wd('magnet', 4) - st, pu = Wd('pulls', 4) - st;
    add({ id: 'S05', at: st, note: 'field arrows, weight slides toward the coil', draw(lt, d, t, blit) {
      const k = eio(seg(lt, pu - 0.1, pu + 0.5));
      P.set({ t, shell: 0.08, mod: 1, coil: 1, pull: eio(seg(lt, ma - 0.1, ma + 0.3)) * (1 - k * 0.5), dx: -0.11 * k, spin: 0 }); go(V3(0.1, -0.5, 5.0), V3(0.0, -0.7, 4.5), eio(lt / d), MOD); blit();
      pill('coil = magnet', 540, 250, eob(seg(lt, ma - 0.1, ma + 0.25)), '#FFD43B', DARK, 58); pill('pulls the weight', 540, 1130, eob(seg(lt, pu - 0.1, pu + 0.25)), '#FFFFFF', DARK, 52);
    } });
    cue(st, 'whoosh'); cue(st + ma, 'sparkle', { dur: 0.7, gain: 0.5 }); cue(st + pu, 'tock', { gain: 0.6 }); }

  // 6 · back and forth, hundreds of times a second
  { const st = cut(5), bf = Wd('Back', 5) - st, hu = Wd('hundreds', 5) - st;
    add({ id: 'S06', at: st, note: 'weight shakes fast, whole phone buzzes', draw(lt, d, t, blit) {
      const a = eio(seg(lt, 0.1, 0.5)); const sh = Math.sin(t * 34);
      P.set({ t, shell: 0.08, mod: 1, coil: 1, dx: -0.08 * a * sh, spin: 0 }); go(V3(-0.3, -0.5, 5.0), V3(0.3, -0.7, 4.5), eio(lt / d), MOD); blit();
      pill('back and forth', 540, 250, eob(seg(lt, bf - 0.1, bf + 0.25)), '#FFFFFF', DARK, 56); pill('100s of times / sec', 540, 1130, eob(seg(lt, hu - 0.1, hu + 0.25)), '#FF8FBF', DARK, 50);
    } });
    cue(st, 'whoosh'); cue(st + bf, 'tock', { gain: 0.4 }); cue(st + hu, 'pop', { gain: 0.5 }); }

  // 7 · one jolt then stop (graph)
  { const st = cut(6), jo = Wd('jolt', 6) - st, sp = Wd('stop', 6) - st;
    add({ id: 'S07', at: st, note: 'single jolt, then still; graph shows one spike', draw(lt, d, t, blit) {
      const u = lt - (jo - 0.1); const pulse = u > 0 && u < 0.45 ? Math.sin(u / 0.45 * Math.PI * 3) * Math.exp(-u * 4) : 0;
      P.set({ t, shell: 0.08, mod: 1, coil: u > 0 && u < 0.45 ? 1 : 0.2, dx: -0.11 * pulse, spin: 0 }); go(V3(0.2, -0.3, 5.6), V3(0, -0.4, 5.0), eio(lt / d), MOD); blit();
      // waveform strip
      const x0 = 120, x1 = 960, y0 = 330, h = 110; ctx.save(); ctx.fillStyle = DARK; rr(x0 - 30, y0 - h - 30, x1 - x0 + 60, 2 * h + 60, 28); ctx.fill();
      ctx.strokeStyle = '#4FD1E8'; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.beginPath();
      const tEnd = clamp(lt / (d * 0.9), 0, 1);
      for (let i = 0; i <= 200; i++) { const f = i / 200; if (f > tEnd) break; const tt = f * d - (jo - 0.1); const v = tt > 0 && tt < 0.45 ? Math.sin(tt / 0.45 * Math.PI * 3) * Math.exp(-tt * 4) : 0; const x = lerp(x0, x1, f), y = y0 - v * h; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke(); ctx.restore();
      pill('one short jolt', 540, 1130, eob(seg(lt, jo - 0.1, jo + 0.25)), '#FFD43B', DARK, 54); pill('then stop ■', 540, 760, eob(seg(lt, sp - 0.1, sp + 0.25)), '#FF8A8A', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + jo, 'slam', { gain: 0.5 }); cue(st + sp, 'tock', { gain: 0.5 }); }

  // 8 · finger feels a click
  { const st = cut(7), fi = Wd('finger', 7) - st, cl = Wd('click', 7) - st;
    add({ id: 'S08', at: st, note: 'phone solid again, finger presses, rings', draw(lt, d, t, blit) {
      const k = eio(seg(lt, 0.2, 0.9)), hit = lt > cl - 0.2;
      P.set({ t, shell: eio(seg(lt, 0, 0.5)), mod: 1 - eio(seg(lt, 0, 0.5)), finger: k, ring: hit ? ((lt - (cl - 0.2)) * 1.1) % 1 : 0, spin: lerp(0.3, -0.25, eio(lt / d)) }); go(V3(0.3, -0.9, 9.0), V3(0.1, -1.1, 7.6), eio(lt / d), V3(0.1, -1.4, 0)); blit();
      pill('your finger', 540, 250, eob(seg(lt, fi - 0.1, fi + 0.25)), '#FFFFFF', DARK, 54); pill('click! ✓', 540, 1130, eob(seg(lt, cl - 0.1, cl + 0.25)), '#7CF29A', DARK, 62);
    } });
    cue(st, 'whoosh'); cue(st + fi, 'tock', { gain: 0.4 }); cue(st + cl, 'pop', { gain: 0.7 }); }

  // 9 · the click isn't real
  { const st = cut(8), re = Wd('real', 8) - st, ti = Wd('tiny', 8) - st;
    add({ id: 'S09', at: st, note: 'see-through phone, weight twitches once', draw(lt, d, t, blit) {
      const k = eio(seg(lt, 0, 0.5)); const u = lt - (ti - 0.1); const pulse = u > 0 && u < 0.45 ? Math.sin(u / 0.45 * Math.PI * 3) * Math.exp(-u * 4) : 0;
      P.set({ t, shell: 1 - k * 0.9, mod: 1, dx: -0.11 * pulse, coil: pulse ? 1 : 0.1, spin: lerp(-0.3, 0.3, eio(lt / d)) }); go(V3(0.3, -0.4, 6.0), V3(0.1, -0.7, 4.4), eio(lt / d), V3(0, -0.8, 0)); blit();
      pill("click isn't real ✗", 540, 250, eob(seg(lt, re - 0.1, re + 0.25)), '#FF8A8A', DARK, 54); pill('just a tiny jolt', 540, 1130, eob(seg(lt, ti - 0.1, ti + 0.25)), '#FFD43B', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + re, 'slam', { gain: 0.4 }); cue(st + ti, 'pop', { gain: 0.5 }); }

  // 10 · loop: flat glass, a click
  { const st = cut(9), cl = Wd('click', 9) - st, ge = Wd('get', 9) - st;
    add({ id: 'S10', at: st, note: 'phone solid, finger taps, rings', draw(lt, d, t, blit) {
      const tap = Math.max(0, Math.sin(lt * 3.2 + 1)); const f = eio(clamp(tap * 1.4, 0, 1));
      P.set({ t, shell: 1, mod: 0, finger: f, ring: f > 0.5 ? (lt * 0.9) % 1 : 0, spin: lerp(0.25, -0.4, eio(lt / d)) }); go(V3(0, 0, 8.0), V3(0.5, -0.2, 9.5), eio(lt / d), V3(0, -0.5, 0)); blit();
      pill('click in glass', 540, 250, eob(seg(lt, cl - 0.1, cl + 0.25)), '#FFD43B', DARK, 58); pill('got it? 🤔', 540, 1130, eob(seg(lt, ge - 0.1, ge + 0.25)), '#7CF29A', DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + cl, 'pop', { gain: 0.6 }); cue(st + ge, 'boing', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
