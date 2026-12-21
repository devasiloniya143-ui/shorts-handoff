// CAN YOUR PHONE WARN YOU BEFORE AN EARTHQUAKE? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
import * as THREE from 'three';
import { W, H, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as TECH from './core/tech.js';
import { quakeLab, EPI, SRV, TWN, DET } from './core/quake.js';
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
  const Q = quakeLab(E), A = TECH.accelLab(E);
  const qgo = (a, b, k, look, look2) => { cam.position.copy(lerpV(a, b, k)); const lk = look2 ? lerpV(look, look2, k) : look; cam.lookAt(lk); E.render(Q.scene, cam, { ...LAB, focus: cam.position.distanceTo(lk) }); };
  const labCam = (a, b, k, look = V3(0, 0, 0)) => { cam.position.copy(lerpV(a, b, k)); const sh = 0.075 * cam.position.z; cam.position.y -= sh; cam.lookAt(look.x, look.y - sh, look.z); };
  const labRender = () => E.render(A.scene, cam, { ...LAB, focus: cam.position.length() });
  const WIDE = V3(0, 23, 31), WLOOK = V3(0, 0, -3);

  // 1 · hook: phone floating over the ground, "before it hits?"
  { const st = cut(0), be = Wd('before', 0) - st;
    add({ id: 'S01', at: st, note: 'big lock-screen phone, ground behind, pill', draw(lt, d, t, blit) {
      const k = eio(lt / d); Q.set({ t, showDet: false, showSrv: false, showTown: false, hero: { x: 0, y: 2.0, z: 6, ry: lerp(-0.35, 0.25, k), rz: 0.04 * Math.sin(lt * 3), s: 24, mode: 'lock' } });
      qgo(V3(0, 1.8, 22), V3(0, 1.7, 18), k, V3(0, 1.45, 6)); blit();
      pill('before it hits?', 540, 250, eob(seg(lt, be - 0.1, be + 0.25)), '#FFD43B', DARK, 62);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + be, 'sparkle', { dur: 0.8, gain: 0.4 }); }

  // 2 · Android phones can, no special machine
  { const st = cut(1), an = Wd('Android', 1) - st, ma = Wd('machine', 1) - st;
    add({ id: 'S02', at: st, note: 'town phone lying on the ground, camera orbits', draw(lt, d, t, blit) {
      const k = eio(lt / d); Q.set({ t, showDet: false, showSrv: false, quiet: true });
      qgo(V3(-5, 7.5, 18), V3(4, 6.5, 16), k, V3(0, 0.5, 8)); blit();
      pill('Android phones', 540, 250, eob(seg(lt, an - 0.1, an + 0.25)), '#7CF29A', DARK, 58);
      pill('no special machine', 540, 1180, eob(seg(lt, ma - 0.1, ma + 0.25)), '#FFFFFF', DARK, 52);
    } });
    cue(st, 'whoosh'); cue(st + an, 'pop', { gain: 0.5 }); cue(st + ma, 'tock', { gain: 0.5 }); }

  // 3 · accelerometer chip on the board
  { const st = cut(2), se = Wd('sensor', 2) - st, ac = Wd('accelerometer', 2) - st;
    add({ id: 'S03', at: st, note: 'circuit board, glowing chip', draw(lt, d, t, blit) {
      A.set({ board: true, chip: false, t, spin: lerp(0.5, 0, eio(lt / d)) }); labCam(V3(0, -2, 17), V3(0, -0.4, 6.5), eio(lt / d)); labRender(); blit();
      pill('a tiny sensor', 540, 250, eob(seg(lt, se - 0.1, se + 0.2)), '#FFD43B', DARK, 56); pill('ACCELEROMETER', 540, 1180, eob(seg(lt, ac - 0.1, ac + 0.25)), '#FFFFFF', DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + se, 'pop', { gain: 0.5 }); cue(st + ac, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 4 · same sensor rotates the screen
  { const st = cut(3), ro = Wd('rotates', 3) - st;
    add({ id: 'S04', at: st, note: 'cutaway: weight on springs, tilt', draw(lt, d, t, blit) {
      A.set({ board: false, glow: 0.8, lid: 1 - eio(seg(lt, 0.0, 0.5)), t, tilt: 0.5 * Math.sin(lt * 3.4) * eio(seg(lt, ro - 0.2, ro + 0.4)) }); labCam(V3(2.0, 1.0, 14), V3(0.6, 0.3, 11.5), eio(lt / d)); A.root.updateMatrixWorld(true); labRender(); blit();
      pill('turns the screen', 540, 250, eob(seg(lt, ro - 0.1, ro + 0.25)), '#4FD1E8', DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + ro, 'boing', { gain: 0.4 }); }

  // 5 · quake starts, P-wave first
  { const st = cut(4), fa = Wd('fast', 4) - st, pw = Wd('P-wave', 4) - st;
    add({ id: 'S05', at: st, note: 'wide: epicentre flashes, cyan P ring races out', draw(lt, d, t, blit) {
      const k = eio(lt / d); Q.set({ t, tw: Math.max(0, lt - 0.25) * 1.05, showDet: false, showSrv: false, showTown: true, quiet: true });
      qgo(V3(0, 15, 12), V3(0, 21, 27), k, V3(0, 0, -9), V3(0, 0, -3)); blit();
      const [ex, ey] = screen(EPI.clone().setY(0.4), cam); label('EPICENTRE', 790, 560, ex, ey, eob(seg(lt, 0.2, 0.45)));
      pill('P-wave = fast', 540, 250, eob(seg(lt, fa - 0.1, fa + 0.25)), '#4FD1E8', DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop', { gain: 0.8 }); cue(st + fa, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 6 · phone feels the gentle shake
  { const st = cut(5), ge = Wd('gentle', 5) - st, fe = Wd('feels', 5) - st;
    add({ id: 'S06', at: st, note: 'close on a phone near the epicentre: shaking detected', draw(lt, d, t, blit) {
      const k = eio(lt / d); Q.set({ t, tw: 1.0 + lt * 0.6, showSrv: false, showTown: false, quiet: true });
      qgo(V3(-3.2, 5.0, -2.5), V3(-1.6, 3.6, -4.5), k, V3(-1.4, 0.2, -7.2)); blit();
      pill('P-wave = gentle', 540, 250, eob(seg(lt, ge - 0.1, ge + 0.25)), '#4FD1E8', DARK, 56);
      const [px, py] = screen(V3(-1.4, 0.4, -7.2), cam); label('FEELS IT', 800, 700, px, py, eob(seg(lt, fe - 0.1, fe + 0.25)));
    } });
    cue(st, 'whoosh'); cue(st + ge, 'pop', { gain: 0.5 }); cue(st + fe, 'tock', { gain: 0.6 }); }

  // 7 · many phones tell the server
  { const st = cut(6), ma = Wd('Many', 6) - st, sv = Wd('server', 6) - st;
    add({ id: 'S07', at: st, note: 'wide: five phones ping the server, it glows', draw(lt, d, t, blit) {
      const k = eio(lt / d); Q.set({ t, tw: 0.35 + lt * 0.32, showTown: false, quiet: true });
      qgo(V3(0, 20, 8), V3(-1, 14, 4), k, V3(-1, 0, -8)); blit();
      pill('many phones shake', 540, 250, eob(seg(lt, ma - 0.1, ma + 0.25)), '#FFD43B', DARK, 56);
      const [sx, sy] = screen(SRV.clone().setY(1.4), cam); label('SERVER', 780, 900, sx, sy, eob(seg(lt, sv - 0.1, sv + 0.25)));
      pill('quake confirmed', 540, 1180, eob(seg(lt, sv + 0.9, sv + 1.2)), '#7CF29A', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + ma, 'pop', { gain: 0.5 }); cue(st + sv, 'sparkle', { dur: 0.9, gain: 0.6 }); }

  // 8 · alert races out at internet speed
  { const st = cut(7), al = Wd('alert', 7) - st, ne = Wd('internet', 7) - st;
    add({ id: 'S08', at: st, note: 'yellow alert ring leaves the server, races to the town', draw(lt, d, t, blit) {
      const k = eio(lt / d); Q.set({ t, tw: 1.9 + lt * 0.55, quiet: true });
      qgo(V3(8, 15, 6), V3(2, 12, 18), k, V3(-3, 0, -2), V3(0, 0, 4)); blit();
      pill('alert sent', 540, 250, eob(seg(lt, al - 0.1, al + 0.25)), '#FFD43B', DARK, 56);
      pill('internet speed', 540, 1180, eob(seg(lt, ne - 0.1, ne + 0.25)), '#FFFFFF', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + al, 'sparkle', { dur: 0.8, gain: 0.6 }); }

  // 9 · alert lands before the S-wave
  { const st = cut(8), be = Wd('Before', 8) - st, sw = Wd('S-wave', 8) - st;
    add({ id: 'S09', at: st, note: 'town phone shows ALERT, then red S-wave arrives and houses shake', draw(lt, d, t, blit) {
      const k = eio(lt / d); Q.set({ t, tw: 3.0 + lt * 0.82, sec: null });
      qgo(V3(5, 12, 24), V3(-1.5, 9, 19), k, V3(0, 0.4, 8.8), V3(0, 0.4, 7)); blit();
      pill('alert arrives first ✓', 540, 250, eob(seg(lt, be - 0.1, be + 0.25)), '#7CF29A', DARK, 54);
      pill('S-wave = slower, stronger', 540, 335, eob(seg(lt, sw - 0.1, sw + 0.25)), '#FF8FA0', DARK, 50);
    } });
    cue(st, 'whoosh'); cue(st + be, 'pop', { gain: 0.7 }); cue(st + sw, 'tock', { gain: 0.7 }); }

  // 10 · seconds, up to a minute
  { const st = cut(9), se = Wd('seconds', 9) - st, mi = Wd('minute', 9) - st;
    add({ id: 'S10', at: st, note: 'alert phone with countdown', draw(lt, d, t, blit) {
      const k = eio(lt / d); Q.set({ t, showDet: false, showSrv: false, showTown: false, hero: { x: 0, y: 2.0, z: 6, ry: lerp(0.3, -0.25, k), s: 24, mode: 'alert', sec: lerp(14, 3, eio(lt / d)) } });
      qgo(V3(0, 1.7, 18), V3(0, 1.8, 22), k, V3(0, 1.45, 6)); blit();
      pill('a few seconds', 540, 250, eob(seg(lt, se - 0.1, se + 0.25)), '#FFD43B', DARK, 58);
      pill('up to a minute', 540, 335, eob(seg(lt, mi - 0.1, mi + 0.25)), '#7CF29A', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + se, 'pop', { gain: 0.5 }); cue(st + mi, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 11 · loop
  { const st = cut(10), wa = Wd('warn', 10) - st;
    add({ id: 'S11', at: st, note: 'phone lock screen turns into alert, pill', draw(lt, d, t, blit) {
      const k = eio(lt / d); Q.set({ t, showDet: false, showSrv: false, showTown: false, hero: { x: 0, y: 2.0, z: 6, ry: lerp(-0.3, 0.3, k), rz: 0.04 * Math.sin(lt * 3), s: 24, mode: lt > wa - 0.1 ? 'alert' : 'lock' } });
      qgo(V3(0, 1.7, 18), V3(0, 1.6, 22), k, V3(0, 1.45, 6)); blit();
      pill('your phone warns first', 540, 250, eob(seg(lt, wa - 0.1, wa + 0.25)), '#FFD43B', DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + wa, 'pop', { gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
