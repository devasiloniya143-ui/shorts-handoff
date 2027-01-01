// HOW DOES A KINDLE HOLD A PAGE WITH NO POWER? : Deep Dive 3D, tech edition (Hindi voice, English text).
import * as THREE from 'three';
import { W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as EK from './core/eink.js';
import { pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const LAB = { aperture: 0, bloom: 0.25, bloomThreshold: 1.1, exposure: 0.9, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)';
  const LB = EK.einkLab(E), RD = EK.readerStage(E);
  const lab = (a, b, k, st, tgt = V3(0, 0, 0), tgt2 = null) => { cam.position.copy(lerpV(a, b, k)); cam.lookAt(tgt2 ? lerpV(tgt, tgt2, k) : tgt); LB.set(st); E.render(LB.scene, cam, { ...LAB, focus: cam.position.length() }); };
  const rdr = (a, b, k, st) => { cam.position.copy(lerpV(a, b, k)); cam.lookAt(0, -0.25, 0); RD.set(st); E.render(RD.scene, cam, { ...LAB, focus: cam.position.length() }); };
  const { mix, heart, tee } = EK.PAT;

  // 1 · hook: a reader showing a page, no cable
  { const st = cut(0), po = Wd('power', 0) - st, ki = Wd('Kindle', 0) - st;
    add({ id: 'S01', at: st, note: 'e-reader showing a page', draw(lt, d, t, blit) {
      rdr(V3(0.5, 0.3, 6.4), V3(-0.2, 0.1, 5.4), eio(lt / d), { t, page: 1, spin: lerp(-0.45, 0.3, eio(lt / d)) }); blit();
      pill('e-reader', 540, 250, eob(seg(lt, ki - 0.1, ki + 0.2)), '#FFFFFF', DARK, 66);
      pill('no power? 🔌', 540, 1130, eob(seg(lt, po - 0.1, po + 0.2)), '#FFD43B', DARK, 70);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + po, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 2 · tiny capsules, as wide as a hair
  { const st = cut(1), ti = Wd('tiny', 1) - st, ha = Wd('hair', 1) - st;
    add({ id: 'S02', at: st, note: 'capsule grid, hair slides in beside', draw(lt, d, t, blit) {
      lab(V3(0, 11, 16.5), V3(0, 8.5, 12.5), eio(lt / d), { t, from: mix, to: mix, k: 1, hair: eo(seg(lt, ha - 0.3, ha + 0.5)) }, V3(0, 0, 1.6)); blit();
      pill('tiny capsules', 540, 230, eob(seg(lt, ti - 0.1, ti + 0.2)), '#4FD1E8', DARK, 68);
      pill('as wide as a hair', 540, 1130, eob(seg(lt, ha - 0.1, ha + 0.2)), '#FFD43B', DARK, 66);
    } });
    cue(st, 'whoosh'); cue(st + ti, 'pop', { gain: 0.5 }); cue(st + ha, 'tock', { gain: 0.5 }); }

  // 3 · white and black particles
  { const st = cut(2), wh = Wd('white', 2) - st, bl = Wd('black', 2) - st;
    add({ id: 'S03', at: st, note: 'close on one capsule, particles float', draw(lt, d, t, blit) {
      lab(V3(0.5, 2.0, 3.7), V3(-0.3, 1.5, 3.0), eio(lt / d), { t, from: mix, to: mix, k: 1 }); blit();
      pill('white particles', 540, 230, eob(seg(lt, wh - 0.1, wh + 0.2)), '#FFFFFF', DARK, 66);
      pill('black particles', 540, 340, eob(seg(lt, bl - 0.1, bl + 0.2)), '#B8BCC8', DARK, 66);
    } });
    cue(st, 'whoosh'); cue(st + wh, 'pop', { gain: 0.5 }); cue(st + bl, 'pop', { gain: 0.5 }); }

  // 4 · opposite charges
  { const st = cut(3), op = Wd('opposite', 3) - st, ch = Wd('charges', 3) - st;
    add({ id: 'S04', at: st, note: 'same capsule from another side, charge pills', draw(lt, d, t, blit) {
      lab(V3(-1.6, 1.4, 3.4), V3(1.4, 2.2, 3.0), eio(lt / d), { t, from: mix, to: mix, k: 1 }); blit();
      pill('black = +', 300, 230, eob(seg(lt, op - 0.1, op + 0.2)), '#FF8A9A', DARK, 66);
      pill('white = −', 780, 230, eob(seg(lt, ch - 0.1, ch + 0.2)), '#7FD8F0', DARK, 66);
    } });
    cue(st, 'whoosh'); cue(st + op, 'tock', { gain: 0.5 }); cue(st + ch, 'pop', { gain: 0.5 }); }

  // 5 · page turn, brief current: pads light up
  { const st = cut(4), pg = Wd('page', 4) - st, cu = Wd('current', 4) - st;
    add({ id: 'S05', at: st, note: 'pads below capsules light + and -', draw(lt, d, t, blit) {
      lab(V3(0, 7.5, 12.5), V3(0, 6, 10.5), eio(lt / d), { t, from: mix, to: heart, k: 0, fld: eo(seg(lt, cu - 0.1, cu + 0.3)) }); blit();
      pill('page turn 📖', 540, 230, eob(seg(lt, pg - 0.1, pg + 0.2)), '#FFFFFF', DARK, 66);
      pill('brief current ⚡', 540, 1130, eob(seg(lt, cu - 0.1, cu + 0.2)), '#FFD43B', DARK, 66);
    } });
    cue(st, 'whoosh'); cue(st + pg, 'tock', { gain: 0.5 }); cue(st + cu, 'sparkle', { dur: 0.7, gain: 0.55 }); }

  // 6 · particles rise
  { const st = cut(5), pa = Wd('particles', 5) - st, ri = Wd('rise', 5) - st, tp = Wd('top', 5) - st;
    add({ id: 'S06', at: st, note: 'black rises in some capsules, white in others', draw(lt, d, t, blit) {
      const k = eio(seg(lt, ri - 0.5, ri + 1.7));
      lab(V3(0, 5.5, 12), V3(0, 5, 8.5), eio(lt / d), { t, from: mix, to: heart, k, fld: 1 - eo(seg(lt, tp, tp + 0.5)) * 0.8 }); blit();
      pill('right particles rise', 540, 230, eob(seg(lt, pa - 0.1, pa + 0.2)), '#7CF29A', DARK, 66);
      pill('others sink ↓', 540, 1130, eob(seg(lt, tp - 0.3, tp)), '#FFFFFF', DARK, 66);
    } });
    cue(st, 'whoosh'); cue(st + ri, 'sparkle', { dur: 0.9, gain: 0.5 }); }

  // 7 · picture made: top-down view of the heart
  { const st = cut(6), pi = Wd('picture', 6) - st, ma = Wd('made', 6) - st;
    add({ id: 'S07', at: st, note: 'top-down: a heart picture from black and white tops', draw(lt, d, t, blit) {
      lab(V3(0, 27, 4), V3(0, 23, 2.5), eio(lt / d), { t, from: heart, to: heart, k: 1, pix: eo(seg(lt, 0.35, 1.0)) }); blit();
      pill('picture ✓', 540, 230, eob(seg(lt, pi - 0.1, pi + 0.2)), '#7CF29A', DARK, 70);
    } });
    cue(st, 'whoosh'); cue(st + ma, 'sparkle', { dur: 0.8, gain: 0.55 }); }

  // 8 · twist: no power needed
  { const st = cut(7), tw = Wd('twist', 7) - st, po = Wd('power', 7) - st;
    add({ id: 'S08', at: st, note: 'field off, particles stay, orbit', draw(lt, d, t, blit) {
      lab(V3(-5, 4.5, 10.5), V3(5, 4.5, 10.5), eio(lt / d), { t, from: heart, to: heart, k: 1, fld: 0 }); blit();
      pill('twist! 😮', 540, 230, eob(seg(lt, tw - 0.1, tw + 0.2)), '#FFD43B', DARK, 70);
      pill('power: 0 W', 540, 1130, eob(seg(lt, po - 0.1, po + 0.2)), '#7CF29A', DARK, 70);
    } });
    cue(st, 'whoosh'); cue(st + tw, 'boing', { gain: 0.5 }); cue(st + po, 'pop', { gain: 0.5 }); }

  // 9 · stays put, power only when changing
  { const st = cut(8), pu = Wd('put', 8) - st, on = Wd('only', 8) - st;
    add({ id: 'S09', at: st, note: 'picture holds; on change pads pulse and pattern flips to a T', draw(lt, d, t, blit) {
      const k = eio(seg(lt, on + 0.1, on + 1.5)), f = k > 0 && k < 1 ? 1 : eo(seg(lt, on - 0.1, on + 0.1)) * (k >= 1 ? 0 : 1);
      lab(V3(0, 7, 12), V3(0, 6, 10), eio(lt / d), { t, from: heart, to: tee, k, fld: f }); blit();
      pill('stays put ✓', 540, 230, eob(seg(lt, pu - 0.1, pu + 0.2)), '#7CF29A', DARK, 68);
      pill('power only on change ⚡', 540, 1130, eob(seg(lt, on - 0.1, on + 0.2)), '#FFD43B', DARK, 66);
    } });
    cue(st, 'whoosh'); cue(st + pu, 'tock', { gain: 0.5 }); cue(st + on, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 10 · battery lasts weeks
  { const st = cut(9), ba = Wd('battery', 9) - st, we = Wd('weeks', 9) - st;
    add({ id: 'S10', at: st, note: 'reader on next page, battery weeks', draw(lt, d, t, blit) {
      rdr(V3(-0.6, 0.2, 6.2), V3(0.4, 0.3, 5.3), eio(lt / d), { t, page: lt < 0.4 ? 1 : 2, spin: lerp(0.4, -0.3, eio(lt / d)) }); blit();
      pill('battery 🔋', 540, 230, eob(seg(lt, ba - 0.1, ba + 0.2)), '#FFFFFF', DARK, 66);
      pill('lasts weeks 📅', 540, 1130, eob(seg(lt, we - 0.1, we + 0.2)), '#7CF29A', DARK, 68);
    } });
    cue(st, 'whoosh'); cue(st + ba, 'tock', { gain: 0.5 }); cue(st + we, 'sparkle', { dur: 0.8, gain: 0.55 }); }

  // 11 · loop back to the hook
  { const st = cut(10), ho = Wd('how', 10) - st, pa = Wd('particles', 10) - st;
    add({ id: 'S11', at: st, note: 'reader again, answer: particles', draw(lt, d, t, blit) {
      rdr(V3(0.5, 0.3, 6.4), V3(-0.2, 0.1, 5.4), eio(lt / d), { t, page: 1, spin: lerp(-0.45, 0.3, eio(lt / d)) }); blit();
      pill('how? 🤔', 540, 250, eob(seg(lt, ho - 0.1, ho + 0.2)), '#FFD43B', DARK, 74);
      pill('the particles ✓', 540, 1130, eob(seg(lt, pa - 0.1, pa + 0.2)), '#7CF29A', DARK, 66);
    } });
    cue(st, 'whoosh'); cue(st + ho, 'boing', { gain: 0.4 }); cue(st + pa, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
