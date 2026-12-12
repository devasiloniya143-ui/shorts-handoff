// HOW DOES YOUR PHONE KNOW IT'S TILTED? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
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

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const SLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.2 }, LAB = { aperture: 0, bloom: 0.5, bloomThreshold: 0.8, exposure: 0.95, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)';

  const ST = TECH.street(E), hero = new Human({}); ST.scene.add(hero.group);
  const phoneH = TECH.makePhone(); hero.arm.R.el.add(phoneH.group); phoneH.group.position.set(0, -0.37, 0.07); phoneH.group.scale.setScalar(1.5);
  const A = TECH.accelLab(E);
  const heroShot = (lt, d, t, blit, a0, a1, tz) => {
    hero.pose({ head: [6, -3, 0], spine: [2, 0, 0], shR: [38, 0, 8], elR: 100, shL: [4, 0, 6], look: [0, 0] });
    phoneH.group.rotation.set(-0.35, Math.PI, tz); phoneH.draw((g, w, h) => TECH.drawApps(g, w, h, {}));
    const k = eio(lt / d), a = lerp(a0, a1, k); cam.position.set(Math.sin(a) * 3.2, 1.5, Math.cos(a) * 3.2); const tgt = V3(0.1, 1.38, 0.1); cam.lookAt(tgt);
    E.render(ST.scene, cam, { ...SLOOK, focus: cam.position.distanceTo(tgt) }); blit();
  };
  const labCam = (a, b, k, look = V3(0, 0, 0)) => { cam.position.copy(lerpV(a, b, k)); const sh = 0.075 * cam.position.z; cam.position.y -= sh; cam.lookAt(look.x, look.y - sh, look.z); };
  const labRender = () => E.render(A.scene, cam, { ...LAB, focus: cam.position.length() });
  const tilt = (t) => 0.5 * Math.sin(t * 2.2);

  // 1 · hook: tilt the phone in hand
  { const st = cut(0), tu = Wd('turned', 0) - st;
    add({ id: 'S01', at: st, note: 'hero turns phone', draw(lt, d, t, blit) {
      heroShot(lt, d, t, blit, 0.55, 0.25, 0.9 * Math.sin(lt * 1.9) * eo(seg(lt, 0.3, 1)));
      pill('how does it know?', 540, 250, eob(seg(lt, tu - 0.2, tu + 0.1)), '#FFD43B', DARK, 58);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + tu, 'boing', { gain: 0.4 }); }

  // 2 · the chip on the board
  { const st = cut(1), ch = Wd('chip', 1) - st, ac = Wd('accelerometer', 1) - st;
    add({ id: 'S02', at: st, note: 'circuit board, glowing chip, camera dives in', draw(lt, d, t, blit) {
      A.set({ board: true, chip: false, t, spin: lerp(0.5, 0, eio(lt / d)) }); labCam(V3(0, -2, 17), V3(0, -0.4, 6.5), eio(lt / d)); labRender(); blit();
      pill('a tiny chip', 540, 230, eob(seg(lt, ch - 0.1, ch + 0.2)), '#FFD43B', DARK, 56); pill('ACCELEROMETER', 540, 1180, eob(seg(lt, ac - 0.1, ac + 0.25)), '#FFFFFF', DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + ch, 'pop', { gain: 0.5 }); cue(st + ac, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 3 · cutaway: weight on springs
  { const st = cut(2), wt = Wd('weight', 2) - st, sp = Wd('springs', 2) - st;
    add({ id: 'S03', at: st, note: 'lid fades, mass on springs revealed', draw(lt, d, t, blit) {
      const r = A.set({ board: false, glow: 0.3, lid: 1 - eio(seg(lt, 0.1, 0.9)), t }); labCam(V3(2.5, 1.2, 15), V3(0.8, 0.3, 12), eio(lt / d)); A.root.updateMatrixWorld(true); labRender(); blit();
      const [mx, my] = screen(A.G.localToWorld(V3(0, 0.9, 0)), cam), [sx, sy] = screen(A.G.localToWorld(V3(-1.5, -0.5, 0)), cam);
      label('WEIGHT', 790, 520, mx, my, eob(seg(lt, wt, wt + 0.25))); label('SPRINGS', 290, 1130, sx, sy, eob(seg(lt, sp, sp + 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + wt, 'pop', { gain: 0.5 }); cue(st + sp, 'boing', { gain: 0.4 }); }

  // 4 · tilt: weight shifts
  { const st = cut(3), ti = Wd('tilt', 3) - st, sh = Wd('shifts', 3) - st;
    add({ id: 'S04', at: st, note: 'chip tilts, mass slides', draw(lt, d, t, blit) {
      const tl = 0.62 * eio(seg(lt, ti, sh + 0.3)); const r = A.set({ glow: 0.3, tilt: tl, grav: true, t }); labCam(V3(-2.0, 1.4, 15), V3(-0.6, 0.2, 12.5), eio(lt / d)); A.root.updateMatrixWorld(true); labRender(); blit();
      pill('tilt ↻', 540, 230, eob(seg(lt, ti, ti + 0.25)), '#6FD7FF', DARK, 58); pill('weight shifts', 540, 1180, eob(seg(lt, sh, sh + 0.25)), '#FFD43B', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + ti, 'pop', { gain: 0.5 }); cue(st + sh, 'tock', { gain: 0.6 }); }

  // 5 · micrometres
  { const st = cut(4), mi = Wd('micrometres', 4) - st, fe = Wd('feels', 4) - st;
    add({ id: 'S05', at: st, note: 'close on the gap while tilting', draw(lt, d, t, blit) {
      const r = A.set({ glow: 1, tilt: 0.45 * Math.sin(lt * 1.6 + 0.4), t }); labCam(V3(-2.2, 0.6, 8), V3(-1.0, 0.2, 6), eio(lt / d), V3(-0.9, 0, 0)); A.root.updateMatrixWorld(true); labRender(); blit();
      pill('micrometres', 540, 230, eob(seg(lt, mi - 0.1, mi + 0.25)), '#FFD43B', DARK, 58); pill('chip feels it ✓', 540, 1180, eob(seg(lt, fe, fe + 0.25)), '#7CF29A', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + mi, 'pop', { gain: 0.5 }); cue(st + fe, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 6 · capacitance → signal
  { const st = cut(5), cp = Wd('capacitance', 5) - st, ch = Wd('changes', 5) - st, sg = Wd('signal', 5) - st;
    add({ id: 'S06', at: st, note: 'plates glow, gauge shows signal', draw(lt, d, t, blit) {
      const r = A.set({ glow: 1.4, tilt: 0.5 * Math.sin(lt * 2.4), t }); labCam(V3(0, 1.0, 14.5), V3(0.6, 0.5, 12), eio(lt / d)); A.root.updateMatrixWorld(true); labRender(); blit();
      pill('capacitance', 540, 230, eob(seg(lt, cp - 0.1, cp + 0.25)), '#6FD7FF', DARK, 58);
      const k = eob(seg(lt, sg - 0.3, sg + 0.1)); if (k > 0.01) { ctx.save(); ctx.globalAlpha = Math.min(1, k); rr(240, 1170, 600, 28, 14); ctx.fillStyle = DARK; ctx.fill(); circle(540 + (r.disp / 0.34) * 270, 1184, 20, '#FFD43B'); ctx.restore(); pill('signal', 540, 1120, k, '#FFD43B', DARK, 46); }
    } });
    cue(st, 'whoosh'); cue(st + cp, 'pop', { gain: 0.5 }); cue(st + ch, 'tock', { gain: 0.5 }); cue(st + sg, 'sparkle', { dur: 0.8, gain: 0.6 }); }

  // 7 · gravity
  { const st = cut(6), gr = Wd('gravity', 6) - st, dn = Wd('down', 6) - st, wy = Wd('which', 6) - st;
    add({ id: 'S07', at: st, note: 'gravity arrow, chip tilts through angles', draw(lt, d, t, blit) {
      A.set({ glow: 1, tilt: 0.7 * Math.sin(lt * 1.5), grav: true, t }); labCam(V3(1.5, 1.4, 17), V3(-0.8, 0.4, 14), eio(lt / d)); A.root.updateMatrixWorld(true); labRender(); blit();
      pill('gravity ↓', 540, 230, eob(seg(lt, gr - 0.1, gr + 0.25)), '#FFD43B', DARK, 58); pill('which way is down?', 540, 1180, eob(seg(lt, wy - 0.1, wy + 0.25)), '#FFFFFF', DARK, 50);
    } });
    cue(st, 'whoosh'); cue(st + gr, 'pop', { gain: 0.5 }); cue(st + wy, 'tock', { gain: 0.5 }); }

  // 8 · free fall
  { const st = cut(7), fa = Wd('falls', 7) - st, fl = Wd('floats', 7) - st;
    add({ id: 'S08', at: st, note: 'chip falls, mass floats to centre', draw(lt, d, t, blit) {
      const fall = eio(seg(lt, fa - 0.1, fa + 0.5)); A.set({ glow: 1, tilt: 0.3 * (1 - fall), grav: false, fall, fallT: lt, t }); labCam(V3(-1.5, 1.0, 15), V3(0.5, 0.6, 13), eio(lt / d)); A.root.updateMatrixWorld(true); labRender(); blit();
      pill('phone falls!', 540, 230, eob(seg(lt, fa - 0.1, fa + 0.25)), '#FF8A8A', DARK, 58); pill('weight floats', 540, 1180, eob(seg(lt, fl, fl + 0.25)), '#6FD7FF', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + fa, 'slam', { gain: 0.4 }); cue(st + fl, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 9 · knows it's falling
  { const st = cut(8), kn = Wd('knows', 8) - st;
    add({ id: 'S09', at: st, note: 'still falling, chip knows', draw(lt, d, t, blit) {
      A.set({ glow: 1, fall: 1, fallT: lt + 1.2, t }); labCam(V3(1.8, 0.8, 14), V3(-0.4, 0.4, 12), eio(lt / d)); A.root.updateMatrixWorld(true); labRender(); blit();
      pill('it knows: falling ✓', 540, 230, eob(seg(lt, kn - 0.1, kn + 0.25)), '#7CF29A', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + kn, 'pop', { gain: 0.6 }); }

  // 10 · loop
  { const st = cut(9), kn = Wd('know', 9) - st, wt = Wd('weight', 9) - st;
    add({ id: 'S10', at: st, note: 'hero turns phone again; tiny weight', draw(lt, d, t, blit) {
      heroShot(lt, d, t, blit, 0.25, 0.55, -0.9 * Math.sin(lt * 1.9));
      pill('how did it know?', 540, 250, eob(seg(lt, kn - 0.1, kn + 0.2)), '#FFD43B', DARK, 56); pill('a tiny weight ⚖', 540, 1180, eob(seg(lt, wt, wt + 0.25)), '#FFFFFF', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + wt, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
