// HOW CAN A CHIP HOLD 19 BILLION SWITCHES? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rr, circle } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as TECH from './core/tech.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const fmt = (n) => Math.round(n).toLocaleString('en-US');

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const SLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, LAB = { aperture: 0, bloom: 0.35, bloomThreshold: 0.9, exposure: 0.95, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)';

  const ST = TECH.street(E), hero = new Human({}); ST.scene.add(hero.group);
  const phoneH = TECH.makePhone(); hero.arm.R.el.add(phoneH.group); phoneH.group.position.set(0, -0.37, 0.07); phoneH.group.scale.setScalar(1.5);
  const C = TECH.chipLab(E);
  const heroShot = (lt, d, t, blit, a0, a1, tz) => {
    hero.pose({ head: [6, -3, 0], spine: [2, 0, 0], shR: [38, 0, 8], elR: 100, shL: [4, 0, 6], look: [0, 0] });
    phoneH.group.rotation.set(-0.35, Math.PI, tz); phoneH.draw((g, w, h) => TECH.drawApps(g, w, h, {}));
    const k = eio(lt / d), a = lerp(a0, a1, k); cam.position.set(Math.sin(a) * 3.2, 1.5, Math.cos(a) * 3.2); const tgt = V3(0.1, 1.38, 0.1); cam.lookAt(tgt);
    E.render(ST.scene, cam, { ...SLOOK, focus: cam.position.distanceTo(tgt) }); blit();
  };
  const labCam = (a, b, k, look = V3(0, 0, 0)) => { cam.position.copy(lerpV(a, b, k)); const sh = 0.075 * cam.position.z; cam.position.y -= sh; cam.lookAt(look.x, look.y - sh, look.z); };
  const labRender = () => E.render(C.scene, cam, { ...LAB, focus: cam.position.length() });

  // 1 · hook
  { const st = cut(0), sw = Wd('switches', 0) - st;
    add({ id: 'S01', at: st, note: 'hero turns phone', draw(lt, d, t, blit) {
      heroShot(lt, d, t, blit, 0.55, 0.25, 0.9 * Math.sin(lt * 1.9) * eo(seg(lt, 0.3, 1)));
      pill('how many switches?', 540, 250, eob(seg(lt, sw - 0.2, sw + 0.1)), '#FFD43B', DARK, 58);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + sw, 'boing', { gain: 0.4 }); }

  // 2 · the chip, 19 billion
  { const st = cut(1), pr = Wd('Pro', 1) - st, bi = Wd('19', 1) - st;
    add({ id: 'S02', at: st, note: 'chip on dark stage, counter to 19 billion', draw(lt, d, t, blit) {
      C.set({ show: 'chip', t, rate: 0, lit: 0.5, spin: lerp(-0.5, 0.15, eio(lt / d)), tilt: -0.5 }); labCam(V3(0, -1, 26), V3(0, -0.5, 17), eio(lt / d)); labRender(); blit();
      pill('iPhone 15 Pro chip', 540, 230, eob(seg(lt, pr - 0.1, pr + 0.2)), '#FFFFFF', DARK, 56);
      const k = eob(seg(lt, bi - 0.1, bi + 0.2)); pill(fmt(19e9 * eo(seg(lt, bi, bi + 1.1))), 540, 1180, k, '#FFD43B', DARK, 62);
    } });
    cue(st, 'whoosh'); cue(st + pr, 'pop', { gain: 0.5 }); cue(st + bi, 'sparkle', { dur: 1.0, gain: 0.6 }); }

  // 3 · transistor = on-off switch
  { const st = cut(2), tr = Wd('transistors', 2) - st, oo = Wd('on-off', 2) - st;
    add({ id: 'S03', at: st, note: 'one giant transistor, gate flicks', draw(lt, d, t, blit) {
      const on = lt > oo + 0.3 ? (Math.sin((lt - oo) * 5) > -0.2 ? 1 : 0) : 0; C.set({ show: 'tr', t, on, spin: 0.25 * Math.sin(lt * 0.8) }); labCam(V3(2, 2, 27), V3(1, 1, 21), eio(lt / d)); labRender(); blit();
      pill('transistor', 540, 230, eob(seg(lt, tr - 0.1, tr + 0.2)), '#FFD43B', DARK, 58); pill('tiny on-off switch', 540, 1180, eob(seg(lt, oo - 0.1, oo + 0.25)), '#FFFFFF', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + tr, 'pop', { gain: 0.5 }); cue(st + oo + 0.3, 'tock', { gain: 0.6 }); }

  // 4 · on = 1, off = 0
  { const st = cut(3), o1 = Wd('On', 3) - st, o0 = Wd('off', 3) - st;
    add({ id: 'S04', at: st, note: 'gate on (1) then off (0)', draw(lt, d, t, blit) {
      const on = lt < o0 + 0.05 ? 1 : 0; C.set({ show: 'tr', t, on, spin: -0.2 + 0.3 * eio(lt / d) }); labCam(V3(-2.5, 2, 26), V3(-1, 1, 21), eio(lt / d)); labRender(); blit();
      pill('ON = 1', 540, 230, eob(seg(lt, o1, o1 + 0.25)), '#7CF29A', DARK, 62); pill('OFF = 0', 540, 1180, eob(seg(lt, o0, o0 + 0.25)), '#FF8A8A', DARK, 62);
    } });
    cue(st, 'whoosh'); cue(st + o1 + 0.05, 'pop', { gain: 0.6 }); cue(st + o0, 'tock', { gain: 0.6 }); }

  // 5 · 1s and 0s make photos, songs, games
  { const st = cut(4), ph = Wd('photos', 4) - st, so = Wd('songs', 4) - st, ga = Wd('games', 4) - st;
    add({ id: 'S05', at: st, note: 'bit rain over the die, labels', draw(lt, d, t, blit) {
      C.set({ show: 'chip', t, rate: 0.9, lit: 0.5, spin: lerp(0.3, -0.2, eio(lt / d)), tilt: -0.5, rain: 1 }); labCam(V3(0, -0.5, 16), V3(0, -0.3, 11.5), eio(lt / d)); labRender(); blit();
      pill('photos', 540, 230, eob(seg(lt, ph, ph + 0.2)), '#FFD43B', DARK, 58); pill('songs', 540, 330, eob(seg(lt, so, so + 0.2)), '#4FD1E8', DARK, 58); pill('games', 540, 430, eob(seg(lt, ga, ga + 0.2)), '#7CF29A', DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + ph, 'pop', { gain: 0.5 }); cue(st + so, 'pop', { gain: 0.5 }); cue(st + ga, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 6 · billions of flips a second
  { const st = cut(5), bi = Wd('billions', 5) - st, se = Wd('second', 5) - st;
    add({ id: 'S06', at: st, note: 'die flickers fast', draw(lt, d, t, blit) {
      C.set({ show: 'chip', t, rate: 14, lit: 0.5, spin: lerp(-0.2, 0.25, eio(lt / d)), tilt: -0.4, rain: 0.3 }); labCam(V3(0, -0.2, 10.5), V3(0, -0.2, 8.5), eio(lt / d)); labRender(); blit();
      pill('billions of flips', 540, 230, eob(seg(lt, bi - 0.1, bi + 0.2)), '#FFD43B', DARK, 58); pill('every second', 540, 1180, eob(seg(lt, se - 0.1, se + 0.2)), '#FFFFFF', DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + bi, 'sparkle', { dur: 1.2, gain: 0.6 }); }

  // 7 · smaller than a hair
  { const st = cut(6), hu = Wd('human', 6) - st, fa = Wd('far', 6) - st;
    add({ id: 'S07', at: st, note: 'hair end-on covered in glowing dots', draw(lt, d, t, blit) {
      C.set({ show: 'hair', t, rate: 5, lit: 0.5, spin: lerp(-0.25, 0.15, eio(lt / d)), tilt: -0.3 }); labCam(V3(0, 0, 24), V3(0, 0, 17), eio(lt / d)); labRender(); blit();
      pill('human hair', 540, 230, eob(seg(lt, hu - 0.1, hu + 0.2)), '#FFD43B', DARK, 58); pill('switches: far smaller', 540, 1180, eob(seg(lt, fa - 0.1, fa + 0.25)), '#4FD1E8', DARK, 52);
    } });
    cue(st, 'whoosh'); cue(st + fa, 'pop', { gain: 0.5 }); cue(st + hu, 'tock', { gain: 0.5 }); }

  // 8 · so billions fit on one chip
  { const st = cut(7), bi = Wd('billions', 7) - st, ti = Wd('tiny', 7) - st;
    add({ id: 'S08', at: st, note: 'pull back to whole chip', draw(lt, d, t, blit) {
      C.set({ show: 'chip', t, rate: 2, lit: 0.5, spin: lerp(0.2, -0.3, eio(lt / d)), tilt: -0.55 }); labCam(V3(0, -0.5, 9), V3(0, -1, 26), eio(lt / d)); labRender(); blit();
      pill('billions...', 540, 230, eob(seg(lt, bi - 0.1, bi + 0.2)), '#FFD43B', DARK, 58); pill('on one tiny chip', 540, 1180, eob(seg(lt, ti - 0.1, ti + 0.2)), '#FFFFFF', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + bi, 'pop', { gain: 0.5 }); cue(st + ti, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 9 · back to the phone
  { const st = cut(8), us = Wd('use', 8) - st, th = Wd('think', 8) - st;
    add({ id: 'S09', at: st, note: 'hero uses phone', draw(lt, d, t, blit) {
      heroShot(lt, d, t, blit, 0.25, 0.55, -0.9 * Math.sin(lt * 1.9));
      pill('next time you use it...', 540, 250, eob(seg(lt, us - 0.1, us + 0.2)), '#FFFFFF', DARK, 52); pill('think', 540, 1180, eob(seg(lt, th, th + 0.2)), '#FFD43B', DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.5 }); }

  // 10 · loop: how many switches? 19 billion
  { const st = cut(9), sw = Wd('switches', 9) - st, bi = Wd('19', 9) - st;
    add({ id: 'S10', at: st, note: 'chip glows, counter 19 billion', draw(lt, d, t, blit) {
      C.set({ show: 'chip', t, rate: 3, lit: 0.5, spin: lerp(-0.1, 0.3, eio(lt / d)), tilt: -0.5 }); labCam(V3(0, -0.5, 22), V3(0, -0.5, 14), eio(lt / d)); labRender(); blit();
      pill('how many switches?', 540, 230, eob(seg(lt, sw - 0.1, sw + 0.2)), '#FFFFFF', DARK, 54);
      const k = eob(seg(lt, bi - 0.1, bi + 0.2)); pill('19,000,000,000', 540, 1180, k, '#FFD43B', DARK, 62);
    } });
    cue(st, 'whoosh'); cue(st + sw, 'pop', { gain: 0.5 }); cue(st + bi, 'sparkle', { dur: 0.9, gain: 0.7 }); }

  return { shots: S, cues: CUES };
}
