// HOW DOES YOUR PHONE KNOW YOUR FINGER? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as TECH from './core/tech.js';
import { fpLab, drawLock } from './core/fp.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const SLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, LAB = { aperture: 0, bloom: 0.5, bloomThreshold: 0.8, exposure: 0.95, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)';

  const ST = TECH.street(E), hero = new Human({}); ST.scene.add(hero.group);
  const phoneH = TECH.makePhone(); hero.arm.R.el.add(phoneH.group); phoneH.group.position.set(0, -0.37, 0.07); phoneH.group.rotation.set(-0.35, Math.PI, 0); phoneH.group.scale.setScalar(1.5);
  const F = fpLab(E);
  const heroShot = (lt, d, t, blit, a0, a1, unlock = 0) => {
    hero.pose({ head: [6, -3, 0], spine: [2, 0, 0], shR: [38, 0, 8], elR: 100, shL: [4, 0, 6], look: [0, 0] });
    phoneH.draw((g, w, h) => drawLock(g, w, h, { k: unlock, pulse: unlock ? null : (lt * 0.8) % 1 }));
    const a = lerp(a0, a1, eio(lt / d)); cam.position.set(Math.sin(a) * 3.2, 1.5, Math.cos(a) * 3.2); const tgt = V3(0.1, 1.38, 0.1); cam.lookAt(tgt);
    E.render(ST.scene, cam, { ...SLOOK, focus: cam.position.distanceTo(tgt) }); blit();
  };
  const lab = (a, b, k, look = V3(0, 0, 0)) => { cam.position.copy(lerpV(a, b, k)); cam.lookAt(look); };
  const render = (blit) => { E.render(F.scene, cam, { ...LAB, focus: cam.position.length() }); blit(); };

  // 1 · hook
  { const st = cut(0), ph = Wd('phone', 0) - st;
    add({ id: 'S01', at: st, note: 'hero thumb on phone', draw(lt, d, t, blit) {
      heroShot(lt, d, t, blit, 0.55, 0.25);
      pill('which finger?', 540, 250, eob(seg(lt, ph + 0.5, ph + 0.8)), '#FFD43B', DARK, 60);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + ph, 'boing', { gain: 0.4 }); }

  // 2 · ridges and valleys (finger pad, sensor view)
  { const st = cut(1), ri = Wd('ridges', 1) - st, va = Wd('valleys', 1) - st;
    add({ id: 'S02', at: st, note: 'finger pad ridges up close', draw(lt, d, t, blit) {
      F.set({ mode: 'top', t, pad: 1, hz: 0, plates: 0, glass: 0.15 }); lab(V3(1.8, -1.0, 8.2), V3(0.5, 0.2, 6.2), eio(lt / d), V3(0, 0, 0)); render(blit);
      pill('ridges', 540, 220, eob(seg(lt, ri - 0.1, ri + 0.2)), '#FFB38A', DARK, 58); pill('valleys', 540, 1250, eob(seg(lt, va - 0.1, va + 0.2)), '#9DB0FF', DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + ri, 'pop', { gain: 0.5 }); cue(st + va, 'pop', { gain: 0.5 }); }

  // 3 · plates under the glass
  { const st = cut(2), gl = Wd('glass', 2) - st, pl = Wd('plates', 2) - st;
    add({ id: 'S03', at: st, note: 'finger fades, grid of plates appears', draw(lt, d, t, blit) {
      F.set({ mode: 'top', t, pad: lerp(1, 0.0, eio(seg(lt, gl - 0.4, gl + 0.5))), hz: 0, plates: eio(seg(lt, gl, gl + 0.7)), tile: 0, glass: 0.3 }); lab(V3(-2.2, 1.0, 9.5), V3(-0.8, -0.4, 7.6), eio(lt / d)); render(blit);
      pill('under the glass', 540, 200, eob(seg(lt, gl - 0.5, gl - 0.2)), '#BFD8FF', DARK, 52); pill('tiny plates', 540, 1250, eob(seg(lt, pl, pl + 0.25)), '#6FD7FF', DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + gl, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + pl, 'pop', { gain: 0.5 }); }

  // 4 · ridges close, valleys far (cross-section)
  { const st = cut(3), ri = Wd('ridges', 3) - st, cl = Wd('close', 3) - st, fa = Wd('far', 3) - st;
    add({ id: 'S04', at: st, note: 'cross-section, ridges near plates, valleys far', draw(lt, d, t, blit) {
      F.set({ mode: 'sec', t, near: 0, lines: eio(seg(lt, ri, cl + 0.5)) }); lab(V3(0.5, 0.9, 9.0), V3(-0.5, 0.8, 7.4), eio(lt / d), V3(0, 0.2, 0)); render(blit);
      pill('close ✓', 300, 1130, eob(seg(lt, cl - 0.1, cl + 0.2)), '#7CF29A', DARK, 56); pill('far ✗', 780, 1130, eob(seg(lt, fa - 0.1, fa + 0.2)), '#FF8A8A', DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + cl, 'pop', { gain: 0.5 }); cue(st + fa, 'tock', { gain: 0.5 }); }

  // 5 · distance changes the signal
  { const st = cut(4), di = Wd('distance', 4) - st, sg = Wd('signal', 4) - st;
    add({ id: 'S05', at: st, note: 'plates under ridges light up', draw(lt, d, t, blit) {
      F.set({ mode: 'sec', t, near: eio(seg(lt, di, sg + 0.3)), lines: 1 }); lab(V3(-0.6, 0.9, 8.4), V3(0.4, 0.8, 7.2), eio(lt / d), V3(0, 0.2, 0)); render(blit);
      pill('distance changes', 540, 220, eob(seg(lt, di - 0.1, di + 0.2)), '#FFFFFF', DARK, 52); pill('signal ⚡', 540, 1250, eob(seg(lt, sg - 0.1, sg + 0.25)), '#FFD43B', DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + di, 'pop', { gain: 0.5 }); cue(st + sg, 'sparkle', { dur: 0.7, gain: 0.6 }); }

  // 6 · all plates together = a map
  { const st = cut(5), mp = Wd('map', 5) - st;
    add({ id: 'S06', at: st, note: 'plates form a pixel map of the print', draw(lt, d, t, blit) {
      const k = eio(seg(lt, 0.2, mp + 0.5));
      F.set({ mode: 'top', t, pad: 0, plates: 1, tile: k, heat: k, glass: 0.1 }); lab(V3(0.6, 0.5, 11.5), V3(0, 0, 7.8), eio(lt / d)); render(blit);
      pill('a map ✓', 540, 220, eob(seg(lt, mp - 0.1, mp + 0.25)), '#FFD43B', DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + mp, 'sparkle', { dur: 0.9, gain: 0.6 }); }

  // 7 · no photo, a math code, inside the phone
  { const st = cut(6), ph = Wd('photo', 6) - st, co = Wd('code', 6) - st, ins = Wd('inside', 6) - st;
    add({ id: 'S07', at: st, note: 'phone: map turns into code + lock', draw(lt, d, t, blit) {
      F.set({ mode: 'vault', t, code: eio(seg(lt, co - 0.2, co + 0.7)), spin: lerp(0.3, -0.2, eio(lt / d)) }); lab(V3(0, 0.2, 11.5), V3(0.0, 0.1, 10.0), eio(lt / d), V3(0, 0.3, 0)); render(blit);
      pill('photo ✗', 540, 220, eob(seg(lt, ph - 0.1, ph + 0.2)), '#FF8A8A', DARK, 58); pill('math code ✓', 540, 330, eob(seg(lt, co - 0.1, co + 0.25)), '#7CF29A', DARK, 54); pill('stays in your phone', 540, 1250, eob(seg(lt, ins - 0.1, ins + 0.25)), '#FFD43B', DARK, 48);
    } });
    cue(st, 'whoosh'); cue(st + ph, 'slam', { gain: 0.4 }); cue(st + co, 'sparkle', { dur: 0.8, gain: 0.5 }); cue(st + ins, 'pop', { gain: 0.5 }); }

  // 8 · 1 in 50,000
  { const st = cut(7), ot = Wd('finger', 7) - st, one = Wd('1', 7) - st;
    add({ id: 'S08', at: st, note: 'sea of dots, one lights up', draw(lt, d, t, blit) {
      F.set({ mode: 'dots', t, hit: eob(seg(lt, one, one + 0.4)) * 0.6 }); const k = eio(seg(lt, one - 0.4, one + 1.0));
      cam.position.copy(lerpV(V3(0, 0.5, 13.5), lerpV(V3(0, 0.5, 13.5), V3(0.1, -0.1, 5.0), k), 1)); cam.lookAt(lerp(0, 0.085, k), lerp(0, -0.16, k), 0); render(blit);
      pill('Apple says', 540, 220, eob(seg(lt, 0.1, 0.4)), '#BFD8FF', DARK, 50); pill('one lucky match', 540, 330, eob(seg(lt, one + 0.2, one + 0.5)), '#FFD43B', DARK, 50);
    } });
    cue(st, 'whoosh'); cue(st + one, 'sparkle', { dur: 0.9, gain: 0.6 }); }

  // 9 · wet finger
  { const st = cut(8), we = Wd('wet', 8) - st, wa = Wd('water', 8) - st, sg = Wd('signal', 8) - st;
    add({ id: 'S09', at: st, note: 'water fills valleys, plates all read the same', draw(lt, d, t, blit) {
      const w = eio(seg(lt, wa - 0.1, wa + 0.9));
      F.set({ mode: 'sec', t, near: 1, lines: 0, water: w }); lab(V3(0.5, 0.9, 8.6), V3(-0.4, 0.8, 7.3), eio(lt / d), V3(0, 0.2, 0)); render(blit);
      pill('wet finger 💧', 540, 220, eob(seg(lt, we - 0.1, we + 0.2)), '#7FC0FF', DARK, 56); pill('signal ruined ✗', 540, 1250, eob(seg(lt, sg - 0.1, sg + 0.25)), '#FF8A8A', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'pop', { gain: 0.5 }); cue(st + sg, 'slam', { gain: 0.4 }); }

  // 10 · loop
  { const st = cut(9), kn = Wd('know', 9) - st, un = Wd('unlocks', 9) - st;
    add({ id: 'S10', at: st, note: 'hero unlocks phone, how?', draw(lt, d, t, blit) {
      heroShot(lt, d, t, blit, 0.25, 0.55, eio(seg(lt, un, un + 0.3)));
      pill('how? 🤔', 540, 250, eob(seg(lt, kn - 0.1, kn + 0.2)), '#FFD43B', DARK, 64);
    } });
    cue(st, 'whoosh'); cue(st + un, 'sparkle', { dur: 0.6, gain: 0.5 }); cue(st + kn, 'boing', { gain: 0.4 }); }

  return { shots: S, cues: CUES };
}
