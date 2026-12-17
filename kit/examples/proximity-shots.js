// WHY DOES YOUR PHONE SCREEN GO BLACK AT YOUR EAR? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob, rr, circle } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as TECH from './core/tech.js';
import { proxLab, drawCall, LED, SENS } from './core/prox.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const SLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, LAB = { aperture: 0, bloom: 0.55, bloomThreshold: 0.8, exposure: 0.95, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)';

  const ST = TECH.street(E), hero = new Human({}); ST.scene.add(hero.group);
  const phoneH = TECH.makePhone(); hero.arm.R.el.add(phoneH.group); phoneH.group.position.set(0, -0.3, 0.05); phoneH.group.scale.setScalar(1.5);
  const P = proxLab(E);
  const EAR = JSON.parse(new URLSearchParams(location.search).get('ear') || '{}');
  const heroShot = (lt, d, a0, a1, scr) => {
    hero.pose({ head: [0, EAR.hy ?? 0, EAR.hz ?? -10], spine: [0, 0, 0], shR: [EAR.sx ?? 48, EAR.sy ?? 0, EAR.sz ?? 35], elR: EAR.el ?? 168, shL: [4, 0, 6], look: [0, 0] });
    phoneH.group.rotation.set(EAR.rx ?? 0, EAR.ry ?? 1.57, EAR.rz ?? 0); phoneH.draw((g, w, h) => drawCall(g, w, h, { k: scr }));
    const k = eio(lt / d), a = EAR.a ?? lerp(a0, a1, k); const tgt = V3(0.1, 1.58, 0.1); cam.position.set(Math.sin(a) * 2.3, 1.62, Math.cos(a) * 2.3); cam.lookAt(tgt);
    E.render(ST.scene, cam, { ...SLOOK, focus: cam.position.distanceTo(tgt) }); P && 0;
  };
  const labCam = (a, b, k, look = V3(0, 1, 1)) => { cam.position.copy(lerpV(a, b, k)); cam.lookAt(look); };
  const labRender = (look = V3(0, 1, 1)) => E.render(P.scene, cam, { ...LAB, focus: cam.position.distanceTo(look) });

  // 1 · hook: phone at the ear, screen goes black
  { const st = cut(0), bk = Wd('black', 0) - st;
    add({ id: 'S01', at: st, note: 'hero phone at ear, screen goes black', draw(lt, d, t, blit) {
      heroShot(lt, d, 0.95, 0.7, 1 - eio(seg(lt, bk - 0.1, bk + 0.5))); blit();
      pill('screen OFF', 540, 250, eob(seg(lt, bk + 0.2, bk + 0.5)), '#FFD43B', DARK, 58);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + bk + 0.2, 'tock', { gain: 0.6 }); }

  // 2 · no eyes but it knows
  { const st = cut(1), kn = Wd('knows', 1) - st;
    add({ id: 'S02', at: st, note: 'big phone, camera drifts toward top bezel', draw(lt, d, t, blit) {
      P.set({ t, screen: 1, led: 0.15, beams: 0, spin: lerp(0.5, 0.15, eio(lt / d)) }); labCam(V3(3, 2.0, 9.5), V3(1.2, 1.8, 7.2), eio(lt / d), V3(0, -0.3, 0)); labRender(V3(0, -0.3, 0)); blit();
      pill('how does it know?', 540, 230, eob(seg(lt, kn - 0.2, kn + 0.1)), '#FFD43B', DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + kn, 'pop', { gain: 0.6 }); }

  // 3 · infrared light
  { const st = cut(2), ir = Wd('infrared', 2) - st;
    add({ id: 'S03', at: st, note: 'close on the LED, label INFRARED LIGHT', draw(lt, d, t, blit) {
      P.set({ t, screen: 1, led: 1, beams: 0, spin: 0.35 }); labCam(V3(1.2, 2.2, 5.2), V3(0.6, 1.9, 3.4), eio(lt / d), V3(0, 1.5, 0.1)); labRender(V3(0, 1.5, 0.1)); blit();
      const [lx, ly] = screen(P.root.localToWorld(LED.clone()), cam); label('INFRARED LIGHT', 700, 560, lx, ly, eob(seg(lt, ir - 0.1, ir + 0.2)));
    } });
    cue(st, 'whoosh'); cue(st + ir, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 4 · invisible light, sent out
  { const st = cut(3), iv = Wd('invisible', 3) - st;
    add({ id: 'S04', at: st, note: 'pulses fly out into empty space', draw(lt, d, t, blit) {
      P.set({ t, screen: 1, led: 1, beams: eio(seg(lt, 0, 0.5)), spin: 0 }); labCam(V3(9.5, 3.2, 7.8), V3(8.8, 3.0, 8.4), eio(lt / d), V3(0.1, 0.9, 1.4)); labRender(V3(0.1, 0.9, 1.4)); blit();
      pill('invisible to us', 540, 230, eob(seg(lt, iv - 0.1, iv + 0.2)), '#FF6FA5', DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + iv, 'pop', { gain: 0.5 }); }

  // 5 · nothing ahead: no light comes back
  { const st = cut(4), bk = Wd('back', 4) - st;
    add({ id: 'S05', at: st, note: 'empty space, light never returns', draw(lt, d, t, blit) {
      P.set({ t, screen: 1, led: 1, beams: 1, sensor: 0, spin: 0 }); labCam(V3(9.0, 3.0, 8.4), V3(9.8, 3.2, 7.6), eio(lt / d), V3(0.1, 0.9, 1.4)); labRender(V3(0.1, 0.9, 1.4)); blit();
      pill('no light back ✗', 540, 230, eob(seg(lt, bk - 0.3, bk)), '#9FB3D9', DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + bk - 0.2, 'tock', { gain: 0.4 }); }

  // 6 · cheek comes close, light bounces back
  { const st = cut(5), ch = Wd('cheek', 5) - st, bo = Wd('bounces', 5) - st;
    add({ id: 'S06', at: st, note: 'cheek approaches, pulses bounce back to sensor', draw(lt, d, t, blit) {
      const cz = lerp(7, 1.6, eio(seg(lt, ch - 0.1, ch + 1.6)));
      P.set({ t, cz, screen: 1, led: 1, beams: 1, sensor: eio(seg(lt, bo, bo + 0.5)) * 0.6, spin: 0 }); labCam(V3(9.5, 3.2, 7.8), V3(8.8, 3.0, 8.4), eio(lt / d), V3(0.1, 0.9, 1.4)); labRender(V3(0.1, 0.9, 1.4)); blit();
      pill('your cheek', 540, 230, eob(seg(lt, ch - 0.1, ch + 0.2)), '#FFD9B8', DARK, 56); pill('light bounces back ↩', 540, 1180, eob(seg(lt, bo, bo + 0.25)), '#FF6FA5', DARK, 52);
    } });
    cue(st, 'whoosh'); cue(st + ch, 'pop', { gain: 0.5 }); cue(st + bo, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 7 · sensor catches it
  { const st = cut(6), se = Wd('sensor', 6) - st, sc = Wd('something', 6) - st;
    add({ id: 'S07', at: st, note: 'sensor lights up cyan, label SENSOR', draw(lt, d, t, blit) {
      P.set({ t, cz: 1.6, screen: 1, led: 1, beams: 1, sensor: eio(seg(lt, se, se + 0.3)), spin: 0 }); labCam(V3(7.2, 3.2, 6.2), V3(6.4, 3.0, 5.6), eio(lt / d), V3(0.3, 1.3, 0.8)); labRender(V3(0.3, 1.3, 0.8)); blit();
      const [sx, sy] = screen(P.root.localToWorld(SENS.clone()), cam); label('SENSOR', 800, 560, sx, sy, eob(seg(lt, se - 0.1, se + 0.2)));
      pill("something's close ✓", 540, 1180, eob(seg(lt, sc - 0.1, sc + 0.25)), '#7CF29A', DARK, 52);
    } });
    cue(st, 'whoosh'); cue(st + se, 'sparkle', { dur: 0.7, gain: 0.6 }); cue(st + sc, 'pop', { gain: 0.5 }); }

  // 8 · screen goes off
  { const st = cut(7), so = Wd('off', 7) - st, ac = Wd('accidental', 7) - st, ba = Wd('battery', 7) - st;
    add({ id: 'S08', at: st, note: 'screen fades to black; no accidental presses; battery saved', draw(lt, d, t, blit) {
      P.set({ t, cz: 1.6, screen: 1 - eio(seg(lt, so - 0.1, so + 0.4)), led: 1, beams: 1, sensor: 1, spin: 0 }); labCam(V3(9.0, 1.0, 7.4), V3(8.0, 0.7, 6.8), eio(lt / d), V3(0.2, 0.2, 0.9)); labRender(V3(0.2, 0.2, 0.9)); blit();
      pill('screen OFF', 540, 230, eob(seg(lt, so, so + 0.3)), '#FFD43B', DARK, 58);
      if (lt >= ac - 0.1 && lt < ba - 0.1) pill('no accidental touches', 540, 1180, eob(seg(lt, ac - 0.1, ac + 0.2)), '#FFFFFF', DARK, 50);
      if (lt >= ba - 0.1) pill('battery saved +', 540, 1180, eob(seg(lt, ba - 0.1, ba + 0.2)), '#7CF29A', DARK, 52);
    } });
    cue(st, 'whoosh'); cue(st + so, 'tock', { gain: 0.7 }); cue(st + ac, 'pop', { gain: 0.4 }); cue(st + ba, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 9 · move it away: light stops returning, screen wakes
  { const st = cut(8), aw = Wd('away', 8) - st, wk = Wd('wakes', 8) - st;
    add({ id: 'S09', at: st, note: 'cheek leaves, pulses fly out, screen wakes', draw(lt, d, t, blit) {
      const cz = lerp(1.6, 8, eio(seg(lt, aw - 0.2, aw + 1.0)));
      P.set({ t, cz, screen: eio(seg(lt, wk - 0.2, wk + 0.3)) * 0.0 + (lt > wk - 0.2 ? eio(seg(lt, wk - 0.2, wk + 0.3)) : 0), led: 1, beams: 1, sensor: 1 - eio(seg(lt, aw, aw + 0.6)), spin: 0 }); labCam(V3(9.5, 3.2, 7.8), V3(10.2, 3.3, 7.2), eio(lt / d), V3(0.1, 0.9, 1.4)); labRender(V3(0.1, 0.9, 1.4)); blit();
      pill('no light back', 540, 230, eob(seg(lt, aw + 0.4, aw + 0.7)), '#9FB3D9', DARK, 54);
      pill('screen wakes ✓', 540, 1180, eob(seg(lt, wk - 0.1, wk + 0.2)), '#7CF29A', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + aw, 'whoosh', { gain: 0.4 }); cue(st + wk, 'sparkle', { dur: 0.7, gain: 0.6 }); }

  // 10 · loop: hero again, screen black
  { const st = cut(9), sw = Wd('saw', 9) - st;
    add({ id: 'S10', at: st, note: 'hero at ear, screen black, it saw you', draw(lt, d, t, blit) {
      heroShot(lt, d, 0.7, 0.95, 0); blit();
      pill('it saw your face', 540, 250, eob(seg(lt, sw - 0.1, sw + 0.25)), '#FFD43B', DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + sw, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
