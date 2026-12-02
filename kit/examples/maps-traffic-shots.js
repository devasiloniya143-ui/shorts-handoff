// HOW DOES MAPS KNOW ABOUT TRAFFIC? : Deep Dive 3D, tech edition. One line = one shot.
import * as THREE from 'three';
import { ctx, W, H, clamp, lerp, seg, eo, eio, eob } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import { camera } from './core/engine.js';
import { Human } from './core/human.js';
import * as TECH from './core/tech.js';
import { label, pill, warning } from './core/look2d.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const lerpV = (a, b, k) => a.clone().lerp(b, k);
const DK = 'rgba(12,14,20,0.85)';

export function buildShots(E) {
  const S = [], CUES = [], add = (o) => (S.push(o), o), cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const cam = camera(30);
  const SLOOK = { aperture: 0.003, maxblur: 0.01, bloom: 0.25 }, ALOOK = { aperture: 0.0015, maxblur: 0.006, bloom: 0.3, bloomThreshold: 0.88, exposure: 1.0, vignette: 0.3 };

  const ST = TECH.street(E), hero = new Human({}); ST.scene.add(hero.group);
  const puller = new Human({ shirt: '#E8A33D', pants: '#2B3550', hair: '#2A1D16' }); ST.scene.add(puller.group); puller.group.rotation.y = Math.PI / 2;
  const cart = TECH.makeCart(); ST.scene.add(cart.group);
  const phoneH = TECH.makePhone(); hero.arm.R.el.add(phoneH.group); phoneH.group.position.set(0.0, -0.37, 0.07); phoneH.group.rotation.set(-0.35, Math.PI, 0); phoneH.group.scale.setScalar(1.5);
  const phoneBig = TECH.makePhone(); phoneBig.group.scale.setScalar(5); phoneBig.group.position.set(3.0, 1.35, 0.4); ST.scene.add(phoneBig.group); phoneBig.group.visible = false;
  const CITY = TECH.trafficCity(E);

  const heroPose = (extra = {}) => hero.pose({ head: [10, -4, 0], spine: [2, 0, 0], shR: [38, 0, 8], elR: 100, shL: [4, 0, 6], look: [0, -8], ...extra });
  const pushPose = (px, t, z0 = 0.4, amt = 0.7) => { // puller walks +x pushing the cart ahead of him
    const ph = t * 6, s = Math.sin(ph) * amt;
    puller.pose({ hipL: [s * 26, 0, 2], hipR: [-s * 26, 0, 2], knL: Math.max(0, -Math.sin(ph + 0.6)) * 40 * amt + 4, knR: Math.max(0, Math.sin(ph + 0.6)) * 40 * amt + 4, shL: [58, 0, 6], shR: [58, 0, 6], elL: 22, elR: 22, spine: [8, 0, 0], head: [4, 0, 0] });
    puller.hips.position.y = 0.93 - Math.abs(Math.cos(ph)) * 0.012 * amt; puller.group.position.set(px, 0, z0); cart.group.position.set(px + 1.55, 0, z0);
  };
  const mapPhone = (ph, red, dots) => ph.draw((g, w, h) => TECH.drawTraffic(g, w, h, { red, dots }));
  const hide = () => { hero.group.visible = false; puller.group.visible = false; cart.group.visible = false; phoneBig.group.visible = false; };
  const aerial = (a, b, k, look) => { cam.fov = 30; cam.updateProjectionMatrix(); cam.position.copy(lerpV(a, b, eio(k))); cam.lookAt(look); };
  const cityRender = (focus) => E.render(CITY.scene, cam, { ...ALOOK, focus });

  // 1 · HOOK
  { const st = cut(0), tr = Wd('traffic', 0) - st;
    add({ id: 'S01', at: st, note: 'hero holds phone, map shows a red jam ahead', draw(lt, d, t, blit) {
      hide(); cam.fov = 30; cam.updateProjectionMatrix(); hero.group.visible = true; heroPose({ look: [0, 0], head: [3, -3, 0] }); mapPhone(phoneH, 0.2 + 0.8 * eo(seg(lt, tr, tr + 0.5)));
      const k = eio(lt / d); cam.position.copy(lerpV(V3(0.55, 1.55, 2.5), V3(0.35, 1.5, 2.1), k)); const tgt = V3(0.1, 1.48, 0.1); cam.lookAt(tgt);
      E.render(ST.scene, cam, { ...SLOOK, focus: cam.position.distanceTo(tgt) }); blit();
      pill('traffic ahead', 540, 300, eob(seg(lt, tr - 0.1, tr + 0.2)), '#FF8A8A', DK);
    } });
    cue(st + 0.25, 'pop', { gain: 0.6 }); cue(st + tr, 'alarm', { dur: 0.8, gain: 0.35 }); }

  // 2 · phones quietly share location
  { const st = cut(1), sh = Wd('share', 1) - st, lo = Wd('location', 1) - st;
    add({ id: 'S02', at: st, note: 'aerial city, blue phone dots flowing, signal rings pulse', draw(lt, d, t, blit) {
      CITY.set({ t: t, speed: 1, rings: eo(seg(lt, sh, sh + 0.5)), redAmt: 0 });
      aerial(V3(-21, 7.5, 0.9), V3(-17, 6.5, 0.4), lt / d, V3(3, 0, 0)); cityRender(18); blit();
      pill('anonymous location', 540, 300, eob(seg(lt, lo - 0.1, lo + 0.2)), '#4FA8FF', DK);
    } });
    cue(st, 'whoosh'); cue(st + sh, 'sparkle', { dur: 0.8, gain: 0.45 }); cue(st + lo, 'pop', { gain: 0.5 }); }

  // 3 · slow phones, road turns red
  { const st = cut(2), sl = Wd('slow', 2) - st, tu = Wd('turns', 2) - st;
    add({ id: 'S03', at: st, note: 'dots slow and bunch up, road turns red', draw(lt, d, t, blit) {
      const cl = eio(seg(lt, sl - 0.6, tu + 0.3)), red = eo(seg(lt, tu, tu + 0.9));
      CITY.set({ t: t, speed: lerp(1, 0.12, cl), cluster: cl, center: 0, rings: 0.4, redAmt: red, redC: 0, redW: 6 });
      aerial(V3(-14, 3.6, 0.5), V3(-11, 3.0, 0.2), lt / d, V3(0, 0.3, 0)); cityRender(13); blit();
      pill('slow = red', 540, 300, eob(seg(lt, tu + 0.2, tu + 0.5)), '#FF8A8A', DK);
    } });
    cue(st, 'whoosh'); cue(st + tu, 'alarm', { dur: 1.0, gain: 0.4 }); }

  // 4 · Berlin artist with a cart
  { const st = cut(3), yr = Wd('2020', 3) - st, ca = Wd('cart', 3) - st;
    add({ id: 'S04', at: st, note: 'street: artist pushes an empty handcart', draw(lt, d, t, blit) {
      hide(); puller.group.visible = true; cart.group.visible = true; cart.show(0); const px = -2.2 + lt * 0.9; pushPose(px, t);
      const k = eio(lt / d); cam.fov = 40; cam.updateProjectionMatrix(); cam.position.set(px - 2.6, lerp(1.4, 1.9, k), lerp(2.4, 2.0, k)); const tgt = V3(px + 1.2, 0.8, 0.4); cam.lookAt(tgt);
      E.render(ST.scene, cam, { ...SLOOK, focus: cam.position.distanceTo(tgt) }); blit();
      pill('Berlin · 2020', 540, 300, eob(seg(lt, yr - 0.1, yr + 0.2)), '#FFD43B', DK);
    } });
    cue(st, 'whoosh'); cue(st + yr, 'pop', { gain: 0.6 }); cue(st + ca, 'boing', { gain: 0.3 }); }

  // 5 · 99 phones loaded
  { const st = cut(4), lo = Wd('Loaded', 4) - st, n9 = Wd('99', 4) - st;
    add({ id: 'S05', at: st, note: 'close on the cart: 99 phones fill the bed, counter', draw(lt, d, t, blit) {
      hide(); puller.group.visible = true; cart.group.visible = true; const f = eo(seg(lt, lo, lo + 1.5)); cart.show(f); const px = -0.6 + lt * 0.55; pushPose(px, t, 0.4, 0.5);
      const k = eio(lt / d); cam.fov = 40; cam.updateProjectionMatrix(); cam.position.set(px - lerp(2.4, 1.6, k), lerp(2.6, 2.2, k), lerp(1.9, 1.3, k)); const tgt = V3(px + 1.6, 0.6, 0.4); cam.lookAt(tgt);
      E.render(ST.scene, cam, { ...SLOOK, aperture: 0.002, focus: cam.position.distanceTo(tgt), bloom: 0.45, bloomThreshold: 0.9 }); blit();
      pill(`${Math.round(99 * f)} phones`, 540, 300, eob(seg(lt, n9 - 0.1, n9 + 0.2)), '#4FA8FF', DK, 72);
    } });
    cue(st, 'whoosh'); for (let i = 0; i < 6; i++) cue(st + lo + i * 0.2, 'tock', { gain: 0.3 }); cue(st + lo + 1.4, 'sparkle', { dur: 0.7, gain: 0.5 }); }

  // 6 · empty street turns red
  { const st = cut(5), em = Wd('empty', 5) - st, tu = Wd('turned', 5) - st, rd = Wd('red', 5) - st;
    add({ id: 'S06', at: st, note: 'aerial: no cars, only the cart; road turns red around it', draw(lt, d, t, blit) {
      const cx = lerp(-7, 3, eio(lt / d)); CITY.set({ t, count: 0, cartX: cx, cartShow: 1, redAmt: eo(seg(lt, tu, tu + 0.9)), redC: cx, redW: 7 });
      aerial(V3(-19, 7, 0.6), V3(-15, 6, 0.3), lt / d, V3(-1, 0, 0)); cityRender(18); blit();
      pill('empty street', 540, 300, eob(seg(lt, em - 0.1, em + 0.2)), '#FFFFFF', DK);
      if (lt > rd - 0.1) pill('traffic jam!', 540, 420, eob(seg(lt, rd - 0.1, rd + 0.2)), '#FF8A8A', DK);
    } });
    cue(st, 'whoosh'); cue(st + tu, 'alarm', { dur: 0.9, gain: 0.4 }); cue(st + rd, 'slam', { gain: 0.5 }); }

  // 7 · maps thought 99 cars
  { const st = cut(6), th = Wd('thought', 6) - st, ca = Wd('cars', 6) - st;
    add({ id: 'S07', at: st, note: 'phone macro: red road with a bunch of blue dots', draw(lt, d, t, blit) {
      hide(); cam.fov = 30; cam.updateProjectionMatrix(); phoneBig.group.visible = true;
      const dots = []; for (let i = 0; i < 24; i++) dots.push([0.42 + (i % 8) * 0.022 + lt * 0.01, 0.405 + Math.floor(i / 8) * 0.018]);
      mapPhone(phoneBig, 1, dots);
      cam.position.copy(lerpV(V3(3.2, 1.45, 2.9), V3(3.05, 1.4, 2.3), eio(lt / d))); const tgt = V3(3.0, 1.35, 0.4); cam.lookAt(tgt);
      E.render(ST.scene, cam, { ...SLOOK, aperture: 0.004, focus: cam.position.distanceTo(tgt) }); blit(); phoneBig.group.visible = false;
      pill('99 phones', 540, 280, eob(seg(lt, th - 0.1, th + 0.2)), '#4FA8FF', DK, 66); pill('= 99 slow cars?', 540, 410, eob(seg(lt, ca - 0.1, ca + 0.2)), '#FF8A8A', DK, 66);
    } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.5 }); cue(st + ca, 'boing', { gain: 0.4 }); }

  // 8 · a crowd of phones makes traffic
  { const st = cut(7), cr = Wd('crowd', 7) - st;
    add({ id: 'S08', at: st, note: 'aerial from other side: crowd of dots, road red', draw(lt, d, t, blit) {
      CITY.set({ t, speed: 0.12, cluster: 1, center: 0, rings: 0.5, redAmt: 1, redC: 0, redW: 6 });
      aerial(V3(18, 4.6, -0.5), V3(14, 3.8, 0.3), lt / d, V3(0, 0.2, 0)); cityRender(15); blit();
      pill('phones = traffic', 540, 300, eob(seg(lt, cr - 0.1, cr + 0.2)), '#FFD43B', DK, 66);
    } });
    cue(st, 'whoosh'); cue(st + cr, 'pop', { gain: 0.6 }); }

  // 9 · loop: hero sees red, a cart rolls by behind
  { const st = cut(8), ca = Wd('cart', 8) - st;
    add({ id: 'S09', at: st, note: 'hero looks at red map; the handcart rolls past behind him', draw(lt, d, t, blit) {
      hide(); cam.fov = 30; cam.updateProjectionMatrix(); hero.group.visible = true; puller.group.visible = true; cart.group.visible = true; cart.show(1); heroPose({ look: [0, 0], head: [2, 0, 0] }); mapPhone(phoneH, 1);
      pushPose(-4.2 + lt * 1.5, t, -1.7, 0.7);
      const k = eio(lt / d), a = lerp(0.45, 0.15, k); cam.position.set(Math.sin(a) * 3.8, 1.5, Math.cos(a) * 3.8); const tgt = V3(0, 1.2, 0); cam.lookAt(tgt);
      E.render(ST.scene, cam, { ...SLOOK, aperture: 0.002, focus: cam.position.distanceTo(tgt) }); blit();
      pill('just a cart?', 540, 220, eob(seg(lt, ca - 0.1, ca + 0.2)), '#FFD43B', DK, 66);
    } });
    cue(st, 'whoosh'); cue(st + ca, 'boing', { gain: 0.5 }); }

  return { shots: S, cues: CUES };
}
