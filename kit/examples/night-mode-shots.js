// HOW DOES YOUR PHONE SEE IN THE DARK? : Deep Dive 3D, tech edition (Hindi voice, English captions/labels).
import * as THREE from 'three';
import { W, H, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import { nightLab, NF, LENS } from './core/night.js';
import { label, pill } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
function screen(p, cam) { const v = p.clone().project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; }
const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const LAB = { aperture: 0, bloom: 0.5, bloomThreshold: 0.8, exposure: 0.95, vignette: 0.4 };
  const DARK = 'rgba(12,14,20,0.85)';
  const N = nightLab(E);
  N.cards.forEach((c) => [...c.userData.reds, ...c.userData.cyans].forEach((m) => m.scale.setScalar(1.2)));
  const go = (a, b, k, look, look2) => { cam.position.copy(lerpV(a, b, k)); const sh = 0.085 * cam.position.z; const lk0 = look2 ? lerpV(look, look2, k) : look, lk = V3(lk0.x, lk0.y - sh, lk0.z); cam.position.y -= sh; cam.lookAt(lk); E.render(N.scene, cam, { ...LAB, focus: cam.position.distanceTo(lk) }); };
  const hideCards = () => N.cards.forEach((c) => { c.visible = false; });
  const place = (i, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { const c = N.cards[i]; c.visible = true; c.position.set(x, y, z); c.rotation.set(rx, ry, rz); c.scale.setScalar(s); };
  const deckZ = (i) => 0.55 + 0.38 * i;

  // 1 · hook: phone with a grainy night photo
  { const st = cut(0), ni = Wd('night', 0) - st;
    add({ id: 'S01', at: st, note: 'big phone, grainy night viewfinder, camera pushes in', draw(lt, d, t, blit) {
      hideCards(); N.markers(0, 0); N.set({ t, n: 1, gain: 1.6, spin: lerp(0.5, 0.1, eio(lt / d)) });
      go(V3(2.4, 1.0, 9.8), V3(1.0, 0.5, 8.4), eio(lt / d), V3(0, 0, 0)); blit();
      pill('night photo', 540, 230, eob(seg(lt, ni - 0.1, ni + 0.25)), '#FFD43B', DARK, 58);
    } });
    cue(st + 0.2, 'pop', { gain: 0.6 }); cue(st + ni, 'whoosh', { gain: 0.5 }); }

  // 2 · one single photo is grainy
  { const st = cut(1), gr = Wd('grainy', 1) - st;
    add({ id: 'S02', at: st, note: 'macro on the screen, grain everywhere', draw(lt, d, t, blit) {
      hideCards(); N.markers(0, 0); N.set({ t, n: 1, gain: 1.6, spin: 0 });
      go(V3(0.8, 0.5, 6.4), V3(0.3, 0.1, 3.8), eio(lt / d), V3(0, 0.2, 0)); blit();
      pill('grainy ✗', 540, 230, eob(seg(lt, gr - 0.1, gr + 0.25)), '#FF6B7E', DARK, 60);
    } });
    cue(st, 'whoosh'); cue(st + gr, 'tock', { gain: 0.6 }); }

  // 3 · very little light reaches the sensor
  { const st = cut(2), li = Wd('little', 2) - st, se = Wd('sensor', 2) - st;
    add({ id: 'S03', at: st, note: 'phone turns to show the lens, a few photons arrive', draw(lt, d, t, blit) {
      hideCards(); N.markers(0, 0);
      N.set({ t, n: 1, gain: 1.6, spin: lerp(0.1, Math.PI, eio(seg(lt, 0, 0.9))), photons: 0.17, lensGlow: eio(seg(lt, se - 0.1, se + 0.5)) });
      go(V3(-1.8, 1.5, 8.6), V3(-1.0, 1.4, 6.2), eio(lt / d), V3(0, 0.8, 0)); blit();
      pill('very little light', 540, 230, eob(seg(lt, li - 0.1, li + 0.25)), '#FFD43B', DARK, 58);
      const [lx, ly] = screen(N.root.localToWorld(LENS.clone()), cam); label('SENSOR', 760, 620, lx, ly, eob(seg(lt, se - 0.1, se + 0.2)));
    } });
    cue(st, 'whoosh'); cue(st + li, 'pop', { gain: 0.5 }); cue(st + se, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 4 · many photos in a few seconds
  { const st = cut(3), ma = Wd('many', 3) - st, se = Wd('seconds', 3) - st;
    add({ id: 'S04', at: st, note: 'photo cards fly out of the phone and stack up', draw(lt, d, t, blit) {
      hideCards(); N.markers(0, 0); N.set({ t, n: 1, gain: 1.6, spin: lerp(0.6, 0.35, eio(lt / d)) });
      let cnt = 0;
      for (let i = 0; i < NF; i++) { const ta = ma - 0.15 + i * 0.26, u = eo(seg(lt, ta, ta + 0.45)); if (lt < ta) continue; cnt++; place(i, 0.02 * i, 0.01 * i, lerp(0.1, deckZ(i), u), 0, 0, 0); }
      go(V3(5.8, 1.6, 10.4), V3(4.8, 1.3, 9.2), eio(lt / d), V3(0, 0, 0.9)); blit();
      if (cnt) pill('photos: ' + cnt, 540, 230, 1, '#FFD43B', DARK, 58);
      if (lt > se - 0.1) pill('just a few seconds', 540, 1190, eob(seg(lt, se - 0.1, se + 0.25)), '#FFFFFF', DARK, 50);
    } });
    cue(st, 'whoosh'); for (let i = 0; i < NF; i++) cue(st + ma - 0.15 + i * 0.26, 'tock', { gain: 0.35 }); }

  // 5 · hand shakes, so they get aligned
  { const st = cut(4), sh = Wd('shakes', 4) - st, al = Wd('aligns', 4) - st;
    add({ id: 'S05', at: st, note: 'deck is jittery and misaligned, then snaps into one tidy stack', draw(lt, d, t, blit) {
      hideCards(); N.markers(0, 0); N.set({ t, n: 1, gain: 1.6, spin: 0.35 });
      const A = 1 - eio(seg(lt, al - 0.1, al + 0.8)), on = seg(lt, sh - 0.3, sh);
      for (let i = 0; i < NF; i++) {
        const ox = (rnd(i) - 0.5) * 0.9 * A * on + Math.sin(t * 21 + i * 2) * 0.05 * A * on, oy = (rnd(i + 9) - 0.5) * 0.9 * A * on + Math.cos(t * 19 + i) * 0.05 * A * on, rz = (rnd(i + 20) - 0.5) * 0.35 * A * on;
        place(i, 0.02 * i + ox, 0.01 * i + oy, deckZ(i), 0, 0, rz);
      }
      go(V3(4.2, 1.2, 10.4), V3(3.0, 0.8, 9.2), eio(lt / d), V3(0, 0, 1.9)); blit();
      pill('your hand shakes', 540, 230, eob(seg(lt, sh - 0.1, sh + 0.25)) * (1 - seg(lt, al - 0.1, al)), '#FF6B7E', DARK, 56);
      pill('aligned ✓', 540, 230, eob(seg(lt, al + 0.2, al + 0.45)), '#7CF29A', DARK, 58);
    } });
    cue(st, 'whoosh'); cue(st + sh, 'tock', { gain: 0.5 }); cue(st + al + 0.2, 'sparkle', { dur: 0.7, gain: 0.55 }); }

  // 6 · grain sits in different spots on each photo
  { const st = cut(5), di = Wd('different', 5) - st;
    add({ id: 'S06', at: st, note: 'three photo cards side by side, red rings on grain specks in different places', draw(lt, d, t, blit) {
      hideCards(); N.set({ t, n: 1, gain: 1.6, phone: false });
      const k = eo(seg(lt, 0, 0.5));
      place(0, lerp(0, -1.6, k), 0, 0, 0, 0.3 * k, 0); place(4, 0, 0, lerp(-0.5, 0.2, k), 0, 0, 0); place(8, lerp(0, 1.6, k), 0, 0, 0, -0.3 * k, 0);
      N.markers(eio(seg(lt, di - 0.1, di + 0.4)), 0);
      go(V3(0, 0.4, 17.8), V3(0, 0.2, 15.8), eio(lt / d), V3(0, 0, 0)); blit();
      pill('grain moves around', 540, 230, eob(seg(lt, di - 0.1, di + 0.25)), '#FF6B7E', DARK, 56);
    } });
    cue(st, 'whoosh'); cue(st + di, 'pop', { gain: 0.6 }); }

  // 7 · real things stay the same
  { const st = cut(6), re = Wd('real', 6) - st, sa = Wd('same', 6) - st;
    add({ id: 'S07', at: st, note: 'same three cards, red rings fade, cyan rings on the moon, window and lamp', draw(lt, d, t, blit) {
      hideCards(); N.set({ t, n: 1, gain: 1.6, phone: false });
      place(0, -1.6, 0, 0, 0, 0.3, 0); place(4, 0, 0, 0.2, 0, 0, 0); place(8, 1.6, 0, 0, 0, -0.3, 0);
      N.markers(1 - eio(seg(lt, re - 0.2, re + 0.2)), eio(seg(lt, re, re + 0.4)));
      go(V3(0, 0.2, 15.8), V3(0, 0.1, 15), eio(lt / d), V3(0, 0, 0)); blit();
      pill('real things stay', 540, 230, eob(seg(lt, re - 0.1, re + 0.25)), '#4FD1E8', DARK, 56);
      pill('same place ✓', 540, 1200, eob(seg(lt, sa - 0.1, sa + 0.25)), '#7CF29A', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + re, 'sparkle', { dur: 0.8, gain: 0.55 }); cue(st + sa, 'pop', { gain: 0.5 }); }

  // 8 · merge: cards slide into the phone, grain averages out
  { const st = cut(7), me = Wd('merge', 7) - st, ca = Wd('cancels', 7) - st;
    add({ id: 'S08', at: st, note: 'cards slide into the phone one by one; the screen gets cleaner', draw(lt, d, t, blit) {
      hideCards(); N.markers(0, 0);
      let ab = 0;
      for (let i = 0; i < NF; i++) { const ta = me - 0.1 + i * 0.2, u = eio(seg(lt, ta, ta + 0.5)); if (u >= 1) { ab++; continue; } place(i, 0.02 * i * (1 - u), 0.01 * i * (1 - u), lerp(deckZ(i), 0.06, u), 0, 0, 0); }
      N.set({ t, n: Math.max(1, ab), gain: 1.6 + 0.4 * ab / NF, spin: lerp(0.35, 0.1, eio(lt / d)) });
      go(V3(4.4, 1.3, 9.8), V3(2.4, 0.8, 8.6), eio(lt / d), V3(0, 0, 1.2)); blit();
      pill('merging ' + Math.min(NF, ab) + '/' + NF, 540, 230, eob(seg(lt, me - 0.1, me + 0.25)), '#FFD43B', DARK, 56);
      pill('grain cancels out', 540, 1190, eob(seg(lt, ca - 0.1, ca + 0.25)), '#7CF29A', DARK, 54);
    } });
    cue(st, 'whoosh'); for (let i = 0; i < NF; i++) cue(st + me - 0.1 + i * 0.2 + 0.4, 'tock', { gain: 0.3 }); cue(st + ca, 'sparkle', { dur: 0.8, gain: 0.55 }); }

  // 9 · clean and bright
  { const st = cut(8), cl = Wd('clean', 8) - st, br = Wd('bright', 8) - st;
    add({ id: 'S09', at: st, note: 'phone screen brightens to a clean night photo', draw(lt, d, t, blit) {
      hideCards(); N.markers(0, 0);
      const b = eio(seg(lt, cl - 0.2, br + 0.6));
      N.set({ t, n: NF, gain: lerp(2.0, 3.7, b), blur: lerp(0, 1.4, b), spin: lerp(0.1, -0.25, eio(lt / d)) });
      go(V3(1.8, 0.9, 9.4), V3(0.5, 0.3, 7.4), eio(lt / d), V3(0, 0, 0)); blit();
      pill('clean ✓', 540, 230, eob(seg(lt, cl - 0.1, cl + 0.25)), '#7CF29A', DARK, 60);
      pill('bright ☀', 540, 1190, eob(seg(lt, br - 0.1, br + 0.25)), '#FFD43B', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + cl, 'sparkle', { dur: 0.8, gain: 0.6 }); cue(st + br, 'pop', { gain: 0.5 }); }

  // 10 · loop: many photos in one
  { const st = cut(9), ma = Wd('many', 9) - st, on = Wd('one', 9) - st;
    add({ id: 'S10', at: st, note: 'clean phone in front, the dark photos stacked behind it', draw(lt, d, t, blit) {
      hideCards(); N.markers(0, 0); N.set({ t, n: NF, gain: 3.7, blur: 1.4, spin: lerp(-0.25, 0.2, eio(lt / d)) });
      const k = eo(seg(lt, ma - 0.3, ma + 0.6));
      for (let i = 0; i < NF; i++) place(i, lerp(0, 0.16 * (i - 4.5), k), lerp(0, 0.05 * (i - 4.5), k), lerp(-0.1, -0.35 - 0.3 * i, k), 0, lerp(0, -0.12, k), 0);
      go(V3(1.0, 0.6, 10), V3(3.4, 1.0, 14), eio(lt / d), V3(0, 0, -1)); blit();
      pill('many photos', 540, 230, eob(seg(lt, ma - 0.1, ma + 0.25)), '#FFD43B', DARK, 58);
      pill('= one clean photo', 540, 1190, eob(seg(lt, on - 0.1, on + 0.25)), '#7CF29A', DARK, 54);
    } });
    cue(st, 'whoosh'); cue(st + ma, 'pop', { gain: 0.6 }); cue(st + on, 'sparkle', { dur: 0.8, gain: 0.6 }); }

  return { shots: S, cues: CUES };
}
