// WHY DOESN'T BLUETOOTH GET LOST IN A CROWD? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import * as HOP from './core/hop.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const LAB = { aperture: 0, bloom: 0.6, bloomThreshold: 0.8, exposure: 0.95, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)';
  const HL = HOP.hopLab(E);
  const view = (a, b, k, tgt = V3(0, 1.2, 0)) => { cam.position.copy(lerpV(a, b, k)); cam.position.y -= 1.3; cam.lookAt(tgt.x, tgt.y - 1.3, tgt.z); E.render(HL.scene, cam, { ...LAB, focus: cam.position.distanceTo(tgt) }); };
  const P = (text, y, lt, w0, col = '#FFD43B', sz = 56) => pill(text, 540, y, eob(seg(lt, w0 - 0.1, w0 + 0.25)), col, DARK, sz);

  // 1 · hook: a crowded room, four pairs hopping
  { const st = cut(0), cr = Wd('crowd', 0) - st;
    add({ id: 'S01', at: st, note: 'wide: phone+earbud, four pairs hopping', draw(lt, d, t, blit) {
      HL.set({ t, rate: 7, pairs: 1 + 3 * eio(seg(lt, 0.4, 2.8)), spin: lerp(-0.6, 0.4, eio(lt / d)) }); view(V3(0.6, 2.6, 20), V3(-0.2, 1.8, 16.5), eio(lt / d)); blit();
      P('crowded room', 600, lt, cr);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + cr, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 2 · never stays on one channel
  { const st = cut(1), nv = Wd('never', 1) - st, on = Wd('one', 1) - st;
    add({ id: 'S02', at: st, note: 'one tile stays lit, then hops away', draw(lt, d, t, blit) {
      HL.set({ t, rate: 5, pairs: 1, still: lt < nv + 0.3, spin: -0.2 }); view(V3(-1.0, 3.0, 17), V3(0.4, 2.2, 14.5), eio(lt / d)); blit();
      P('one channel only?', 600, lt, on, '#FF8A8A'); P('never stays ↯', 1160, lt, nv, '#7CF29A');
    } });
    cue(st, 'whoosh'); cue(st + on, 'pop', { gain: 0.5 }); cue(st + nv, 'boing', { gain: 0.5 }); }

  // 3 · 79 channels
  { const st = cut(2), n79 = Wd('79', 2) - st;
    add({ id: 'S03', at: st, note: 'tiles light one by one up to 79', draw(lt, d, t, blit) {
      const cnt = 79 * eio(seg(lt, 0.2, d * 0.8)); HL.set({ t, rate: 0, pairs: 0.001, count: cnt, link: 0, spin: lerp(0.3, -0.3, eio(lt / d)) }); view(V3(0, 6, 17), V3(0, 4.2, 14.5), eio(lt / d)); blit();
      pill(`${Math.min(79, Math.round(cnt))} channels`, 540, 600, eob(seg(lt, 0.15, 0.4)), '#4FD1E8', DARK, 60);
    } });
    cue(st, 'whoosh'); for (let k = 0; k < 6; k++) cue(st + 0.3 + k * 0.45, 'tock', { gain: 0.25 }); cue(st + n79, 'sparkle', { dur: 0.8, gain: 0.5 }); }

  // 4 · 1600 hops a second
  { const st = cut(3), hp = Wd('hops', 3) - st, tm = Wd('1,600', 3) - st;
    add({ id: 'S04', at: st, note: 'hops speed up, counter 1,600', draw(lt, d, t, blit) {
      HL.set({ t, rate: lerp(4, 30, eio(seg(lt, hp - 0.1, tm + 0.8))), pairs: 1, spin: 0.2 }); view(V3(1.2, 2.8, 16), V3(-0.2, 2.0, 13.5), eio(lt / d)); blit();
      P('hops', 600, lt, hp, '#FFD43B');
      const k = eob(seg(lt, tm - 0.1, tm + 0.25)); if (k > 0.01) pill(`${Math.round(1600 * eio(seg(lt, tm, tm + 1.2))).toLocaleString('en-US')} / sec`, 540, 1160, k, '#7CF29A', DARK, 60);
    } });
    cue(st, 'whoosh'); cue(st + hp, 'pop', { gain: 0.5 }); for (let k = 0; k < 8; k++) cue(st + tm + k * 0.22, 'tock', { gain: 0.2 }); }

  // 5 · both know the next channel
  { const st = cut(4), bo = Wd('both', 4) - st, nx = Wd('next', 4) - st;
    add({ id: 'S05', at: st, note: 'phone and earbud beams meet on the lit tile', draw(lt, d, t, blit) {
      HL.set({ t, rate: 3, pairs: 1, link: 1, sync: 1, spin: 0.1 }); view(V3(-0.5, 4.2, 15), V3(0.2, 3.4, 13), eio(lt / d), V3(0, 2.4, 0)); blit();
      P('both know', 600, lt, bo, '#FFFFFF'); P('next channel →', 1160, lt, nx, '#4FD1E8');
    } });
    cue(st, 'whoosh'); cue(st + bo, 'pop', { gain: 0.5 }); cue(st + nx, 'tock', { gain: 0.5 }); }

  // 6 · hop together, secret code
  { const st = cut(5), jm = Wd('jump', 5) - st, sc = Wd('secret', 5) - st;
    add({ id: 'S06', at: st, note: 'fast synced hopping, beams follow', draw(lt, d, t, blit) {
      HL.set({ t, rate: 9, pairs: 1, link: 1, sync: 1, spin: lerp(0.1, -0.35, eio(lt / d)) }); view(V3(1.0, 3.2, 17), V3(-0.4, 2.4, 14.5), eio(lt / d)); blit();
      P('in sync ✓', 600, lt, jm, '#7CF29A'); P('secret code', 1160, lt, sc, '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(st + jm, 'pop', { gain: 0.5 }); cue(st + sc, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 7 · Wi-Fi noise appears (hops land on red)
  { const st = cut(6), wf = Wd('Wi-Fi', 6) - st, ns = Wd('noisy', 6) - st;
    add({ id: 'S07', at: st, note: 'red Wi-Fi band appears; hops land in it', draw(lt, d, t, blit) {
      HL.set({ t, rate: 7, pairs: 1, wifi: eio(seg(lt, wf - 0.2, wf + 0.6)), link: 1, spin: lerp(-0.3, 0.2, eio(lt / d)) }); view(V3(-0.8, 3.0, 17), V3(0.2, 2.2, 14.5), eio(lt / d)); blit();
      P('Wi-Fi 2.4 GHz', 600, lt, wf, '#FF8A8A'); P('noise ✗', 1160, lt, ns, '#FF8A8A');
    } });
    cue(st, 'whoosh'); cue(st + wf, 'slam', { gain: 0.35 }); cue(st + ns, 'tock', { gain: 0.5 }); }

  // 8 · skips busy channels
  { const st = cut(7), sk = Wd('skips', 7) - st;
    add({ id: 'S08', at: st, note: 'hops now avoid the red tiles', draw(lt, d, t, blit) {
      HL.set({ t, rate: 7, pairs: 1, wifi: 1, avoid: lt > sk, link: 1, spin: 0.15 }); view(V3(0.8, 3.6, 16), V3(-0.4, 2.6, 13.5), eio(lt / d)); blit();
      P('skips busy ones', 600, lt, sk, '#FFD43B');
    } });
    cue(st, 'whoosh'); cue(st + sk, 'boing', { gain: 0.5 }); }

  // 9 · clear channels only
  { const st = cut(8), kp = Wd('keeps', 8) - st, cl = Wd('clear', 8) - st;
    add({ id: 'S09', at: st, note: 'hopping only on clear tiles', draw(lt, d, t, blit) {
      HL.set({ t, rate: 9, pairs: 2, wifi: 1, avoid: true, link: 1, spin: lerp(0.15, -0.4, eio(lt / d)) }); view(V3(-1.0, 3.2, 17), V3(0.4, 2.4, 14.5), eio(lt / d)); blit();
      P('clear channels ✓', 1160, lt, cl, '#7CF29A');
    } });
    cue(st, 'whoosh'); cue(st + kp, 'tock', { gain: 0.5 }); cue(st + cl, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 10 · loop: never stays still
  { const st = cut(9), sc = Wd('secret?', 9) - st, nv = Wd('never', 9) - st;
    add({ id: 'S10', at: st, note: 'wide crowd of pairs, pull back', draw(lt, d, t, blit) {
      HL.set({ t, rate: 8, pairs: 4, wifi: 1 - 0.7 * eio(seg(lt, 2, 3.5)), avoid: true, link: 1, spin: lerp(-0.4, 0.3, eio(lt / d)) }); view(V3(0.2, 2.8, 15), V3(0.4, 2.0, 21), eio(lt / d)); blit();
      P('the secret?', 600, lt, sc, '#FFD43B'); P('never stays still', 1160, lt, nv, '#7CF29A');
    } });
    cue(st, 'whoosh'); cue(st + sc, 'pop', { gain: 0.6 }); cue(st + nv, 'sparkle', { dur: 0.9, gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
