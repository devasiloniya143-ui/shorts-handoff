// WHY YOUR SCREEN HAS NO YELLOW LIGHT: Deep Dive 3D, tech edition (Hindi voice, English text).
import * as THREE from 'three';
import { W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as RG from './core/rgb.js';
import { pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const LAB = { aperture: 0, bloom: 0.2, bloomThreshold: 1.3, exposure: 0.95, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)';
  const PH = RG.yellowPhone(E), PX = RG.pixelLab(E), EY = RG.eyeLab(E);
  const phn = (a, b, k, st) => { cam.position.copy(lerpV(a, b, k)); cam.lookAt(0, -0.25, 0); PH.set(st); E.render(PH.scene, cam, { ...LAB, bloom: 0.15, focus: cam.position.length() }); };
  const pxl = (a, b, k, st, tgt = V3(0, 0, 0), tgt2 = null) => { cam.position.copy(lerpV(a, b, k)); cam.lookAt(tgt2 ? lerpV(tgt, tgt2, k) : tgt); PX.set(st); E.render(PX.scene, cam, { ...LAB, focus: cam.position.length() }); };
  const eye = (a, b, k, st) => { cam.position.copy(lerpV(a, b, k)); cam.lookAt(0, 0.9, 0); EY.set(st); E.render(EY.scene, cam, { ...LAB, focus: cam.position.length() }); };

  // 1 · hook: phone with a yellow wallpaper
  { const st = cut(0), ye = Wd('yellow', 0) - st, li = Wd('light', 0) - st;
    add({ id: 'S01', at: st, note: 'yellow phone', draw(lt, d, t, blit) {
      phn(V3(0.4, 0.25, 5.3), V3(-0.15, 0.1, 4.5), eio(lt / d), { t, spin: lerp(-0.45, 0.3, eio(lt / d)) }); blit();
      pill('yellow on screen', 540, 250, eob(seg(lt, ye - 0.1, ye + 0.2)), '#FFD43B', DARK, 64);
      pill('yellow light? 💡', 540, 1130, eob(seg(lt, li - 0.1, li + 0.2)), '#FFFFFF', DARK, 66);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + li, 'boing', { gain: 0.4 }); }

  // 2 · zoom into pixels: the yellow cover fades, bars appear
  { const st = cut(1), no = Wd('No', 1) - st, pi = Wd('pixel', 1) - st, ti = Wd('tiny', 1) - st;
    add({ id: 'S02', at: st, note: 'zoom into panel, yellow sheet fades, R+G bars lit', draw(lt, d, t, blit) {
      pxl(V3(0, 0, 22), V3(0.3, 0.2, 6.5), eio(lt / d), { t, r: 1, g: 1, b: 0, solid: 1 - eo(seg(lt, no - 0.1, no + 1.0)) }); blit();
      pill('no! ❌', 540, 250, eob(seg(lt, no - 0.1, no + 0.2)), '#FF8A9A', DARK, 70);
      pill('inside one pixel…', 540, 1130, eob(seg(lt, pi - 0.1, pi + 0.2)), '#FFFFFF', DARK, 64);
    } });
    cue(st, 'whoosh'); cue(st + no, 'boing', { gain: 0.5 }); cue(st + ti, 'pop', { gain: 0.5 }); }

  // 3 · red, green, blue one by one
  { const st = cut(2), rd = Wd('Red', 2) - st, gr = Wd('green', 2) - st, bl = Wd('blue', 2) - st;
    add({ id: 'S03', at: st, note: 'close on 3 bars, they light in turn', draw(lt, d, t, blit) {
      pxl(V3(-0.6, 0.3, 4.2), V3(0.6, 0.0, 3.5), eio(lt / d), { t, r: eo(seg(lt, rd - 0.05, rd + 0.15)), g: eo(seg(lt, gr - 0.05, gr + 0.15)), b: eo(seg(lt, bl - 0.05, bl + 0.15)) }, V3(0, 0, 0)); blit();
      pill('red', 260, 250, eob(seg(lt, rd - 0.1, rd + 0.2)), '#FF6B7A', DARK, 70);
      pill('green', 540, 250, eob(seg(lt, gr - 0.1, gr + 0.2)), '#4DF08A', DARK, 70);
      pill('blue', 820, 250, eob(seg(lt, bl - 0.1, bl + 0.2)), '#7C9BFF', DARK, 70);
    } });
    cue(st, 'whoosh'); cue(st + rd, 'pop', { gain: 0.5 }); cue(st + gr, 'pop', { gain: 0.5 }); cue(st + bl, 'pop', { gain: 0.5 }); }

  // 4 · red + green together = "yellow"
  { const st = cut(3), ye = Wd('yellow', 3) - st, gr = Wd('green', 3) - st, to = Wd('together', 3) - st;
    add({ id: 'S04', at: st, note: 'only red + green bars lit, blue off', draw(lt, d, t, blit) {
      pxl(V3(1.2, -0.3, 3.8), V3(-0.8, 0.4, 3.3), eio(lt / d), { t, r: 1, g: eo(seg(lt, gr - 0.1, gr + 0.2)), b: 0, pulse: 0.4 }, V3(0, 0, 0)); blit();
      pill('red + green', 540, 250, eob(seg(lt, gr - 0.1, gr + 0.2)), '#FFD43B', DARK, 70);
      pill('blue stays OFF', 540, 1130, eob(seg(lt, to - 0.1, to + 0.2)), '#7C9BFF', DARK, 62);
    } });
    cue(st, 'whoosh'); cue(st + gr, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 5 · pull back: so close they blend into yellow
  { const st = cut(4), cl = Wd('close', 4) - st, ap = Wd('apart', 4) - st;
    add({ id: 'S05', at: st, note: 'pull back, bars blur into solid yellow', draw(lt, d, t, blit) {
      pxl(V3(0, 0, 5), V3(0, 0, 24), eio(lt / d), { t, r: 1, g: 1, b: 0, solid: eo(seg(lt, cl + 0.3, cl + 1.6)) * 0.95 }); blit();
      pill('so close… 🔍', 540, 250, eob(seg(lt, cl - 0.1, cl + 0.2)), '#FFFFFF', DARK, 66);
      pill('your eye blends them', 540, 1130, eob(seg(lt, ap - 0.1, ap + 0.2)), '#FFD43B', DARK, 62);
    } });
    cue(st, 'whoosh'); cue(st + cl + 0.4, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 6 · cone cells: three bars
  { const st = cut(5), ty = Wd('types', 5) - st, co = Wd('cone', 5) - st;
    add({ id: 'S06', at: st, note: 'eye lab, three cone bars rise (small)', draw(lt, d, t, blit) {
      eye(V3(-2, 1.2, 25), V3(0, 1.0, 23), eio(lt / d), { t, growL: 0.35, growR: 0.35 }); blit();
      pill('3 types of cone cells 👁', 540, 120, eob(seg(lt, ty - 0.1, ty + 0.2)), '#FFFFFF', DARK, 62);
      pill('red · green · blue', 540, 1215, eob(seg(lt, co - 0.1, co + 0.2)), '#4FD1E8', DARK, 62);
    } });
    cue(st, 'whoosh'); cue(st + ty, 'pop', { gain: 0.5 }); cue(st + co, 'tock', { gain: 0.5 }); }

  // 7 · real yellow lamp lights red + green cones
  { const st = cut(6), ye = Wd('yellow', 6) - st, wk = Wd('wakes', 6) - st;
    add({ id: 'S07', at: st, note: 'left yellow lamp, red+green cone bars rise', draw(lt, d, t, blit) {
      eye(V3(-1.2, 1.2, 25), V3(-0.4, 1.0, 23), eio(lt / d), { t, lampL: eo(seg(lt, ye - 0.1, ye + 0.3)), growL: eo(seg(lt, wk, wk + 1.0)) }); blit();
      pill('real yellow light 💛', 540, 120, eob(seg(lt, ye - 0.1, ye + 0.2)), '#FFD43B', DARK, 62);
      pill('red + green cones fire', 540, 1215, eob(seg(lt, wk - 0.1, wk + 0.2)), '#7CF29A', DARK, 60);
    } });
    cue(st, 'whoosh'); cue(st + ye, 'sparkle', { dur: 0.7, gain: 0.5 }); cue(st + wk, 'pop', { gain: 0.5 }); }

  // 8 · red + green lamps do the same
  { const st = cut(7), rg = Wd('Red', 7) - st, sa = Wd('same', 7) - st;
    add({ id: 'S08', at: st, note: 'right red+green lamps, same bars rise', draw(lt, d, t, blit) {
      eye(V3(1.2, 1.2, 25), V3(0.4, 1.0, 23), eio(lt / d), { t, lampL: 1, growL: 1, lampR: eo(seg(lt, rg - 0.1, rg + 0.3)), growR: eo(seg(lt, rg + 0.4, rg + 1.3)) }); blit();
      pill('red + green light', 540, 120, eob(seg(lt, rg - 0.1, rg + 0.2)), '#FFFFFF', DARK, 62);
      pill('same cone signal!', 540, 1215, eob(seg(lt, sa - 0.1, sa + 0.2)), '#7CF29A', DARK, 62);
    } });
    cue(st, 'whoosh'); cue(st + rg, 'sparkle', { dur: 0.7, gain: 0.5 }); cue(st + sa, 'tock', { gain: 0.5 }); }

  // 9 · brain fooled: both orbs yellow
  { const st = cut(8), br = Wd('brain', 8) - st, ye = Wd('yellow', 8) - st;
    add({ id: 'S09', at: st, note: 'both sides show yellow orbs', draw(lt, d, t, blit) {
      eye(V3(0, 1.4, 26), V3(0, 1.0, 23), eio(lt / d), { t, lampL: 1, growL: 1, lampR: 1, growR: 1, orb: eo(seg(lt, br + 0.2, br + 0.9)) }); blit();
      pill('brain fooled 🧠', 540, 120, eob(seg(lt, br - 0.1, br + 0.2)), '#FFFFFF', DARK, 66);
      pill('“yellow!”', 540, 1215, eob(seg(lt, ye - 0.1, ye + 0.2)), '#FFD43B', DARK, 72);
    } });
    cue(st, 'whoosh'); cue(st + br, 'boing', { gain: 0.5 }); cue(st + ye, 'sparkle', { dur: 0.8, gain: 0.55 }); }

  // 10 · made in your brain: panel goes solid yellow
  { const st = cut(9), br = Wd('brain', 9) - st, sc = Wd('screen', 9) - st;
    add({ id: 'S10', at: st, note: 'panel pulled back, solid yellow', draw(lt, d, t, blit) {
      pxl(V3(0, 0, 14), V3(0, 0, 26), eio(lt / d), { t, r: 1, g: 1, b: 0, solid: 0.95 * eo(seg(lt, 0.2, 0.8)) }); blit();
      pill('made in your brain 🧠', 540, 250, eob(seg(lt, br - 0.1, br + 0.2)), '#FFD43B', DARK, 62);
      pill('not on the screen', 540, 1130, eob(seg(lt, sc - 0.1, sc + 0.2)), '#FFFFFF', DARK, 62);
    } });
    cue(st, 'whoosh'); cue(st + br, 'pop', { gain: 0.5 }); cue(st + sc, 'tock', { gain: 0.5 }); }

  // 11 · loop: phone again
  { const st = cut(10), yl = Wd('Yellow', 10) - st, no = Wd('Not', 10) - st;
    add({ id: 'S11', at: st, note: 'phone again, answer no', draw(lt, d, t, blit) {
      phn(V3(0.4, 0.25, 5.3), V3(-0.15, 0.1, 4.5), eio(lt / d), { t, spin: lerp(-0.45, 0.3, eio(lt / d)) }); blit();
      pill('yellow light? 🤔', 540, 250, eob(seg(lt, yl - 0.1, yl + 0.2)), '#FFD43B', DARK, 66);
      pill('no yellow light ✓', 540, 1130, eob(seg(lt, no - 0.1, no + 0.2)), '#7CF29A', DARK, 64);
    } });
    cue(st, 'whoosh'); cue(st + yl, 'boing', { gain: 0.4 }); cue(st + no, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
