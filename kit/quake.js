// Quake lab (Deep Dive tech kit extension): a ground slab, an epicentre, P and S wave rings, phones, a server, a small town.
import * as THREE from 'three';
import { rbox, mesh } from './sdf.js';
import { makePhone } from './tech.js';

const std = (c, r = 0.7, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const glow = (hex, k = 3) => new THREE.Color(hex).multiplyScalar(k);
export const EPI = new THREE.Vector3(0, 0, -14), SRV = new THREE.Vector3(-6.5, 0, -4), TWN = new THREE.Vector3(0, 0, 8);
export const VP = 7, VS = 4, VA = 10, T_UP = 1.3, T_ALERT = 2.0;       // wave speeds (units/s), time the phones tell the server, time the alert leaves
export const DET = [[-3.2, -9.5], [2.8, -10.5], [-1.4, -7.2], [3.6, -6.4], [-4.5, -12]];   // phones near the epicentre

export function drawLock(g, w, h, o = {}) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#26406E'); gr.addColorStop(1, '#0E1530'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '800 150px Inter, sans-serif'; g.fillText('9:41', w / 2, 250);
  g.font = '600 38px Inter, sans-serif'; g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillText('Monday', w / 2, 350);
  if (o.det) { g.fillStyle = `rgba(79,209,232,${0.6 + 0.4 * Math.sin((o.t || 0) * 18)})`; g.beginPath(); g.roundRect(60, 560, w - 120, 90, 45); g.fill(); g.fillStyle = '#06222B'; g.font = '800 38px Inter, sans-serif'; g.fillText('shaking detected', w / 2, 606); }
}
export function drawAlert(g, w, h, o = {}) {
  g.fillStyle = '#17090C'; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, 0, h * 0.6); gr.addColorStop(0, '#C8283A'); gr.addColorStop(1, '#17090C'); g.fillStyle = gr; g.fillRect(0, 0, w, h * 0.6);
  g.fillStyle = '#FFD43B'; g.beginPath(); g.moveTo(w / 2, 170); g.lineTo(w / 2 + 130, 400); g.lineTo(w / 2 - 130, 400); g.closePath(); g.fill();
  g.fillStyle = '#17090C'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 150px Inter, sans-serif'; g.fillText('!', w / 2, 320);
  g.fillStyle = '#FFFFFF'; g.font = '900 56px Inter, sans-serif'; g.fillText('EARTHQUAKE', w / 2, 500); g.fillText('ALERT', w / 2, 566);
  g.font = '700 31px Inter, sans-serif'; g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillText('Strong shaking expected', w / 2, 650);
  if (o.sec != null) { g.fillStyle = '#FFD43B'; g.font = '900 120px Inter, sans-serif'; g.fillText(String(Math.max(0, Math.round(o.sec))), w / 2, 770); g.font = '700 34px Inter, sans-serif'; g.fillStyle = '#FFFFFF'; g.fillText('seconds', w / 2, 840); }
  else { g.font = '800 34px Inter, sans-serif'; g.fillStyle = '#FFD43B'; g.fillText('Drop. Cover. Hold on.', w / 2, 760); }
}

export function quakeLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.4; scene.background = new THREE.Color('#0B1226');
  scene.add(new THREE.HemisphereLight('#9DB8F0', '#1A1830', 1.1)); const sun = new THREE.DirectionalLight('#FFF1DC', 2.6); sun.position.set(6, 14, 10); scene.add(sun);
  const root = new THREE.Group(); scene.add(root);
  // ground: a thick slab with layers and a grid on top
  const gc = document.createElement('canvas'); gc.width = 512; gc.height = 512; { const g = gc.getContext('2d'); g.fillStyle = '#4C5A74'; g.fillRect(0, 0, 512, 512); g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 3; for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.stroke(); g.beginPath(); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); } }
  const gt = new THREE.CanvasTexture(gc); gt.colorSpace = THREE.SRGBColorSpace; gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(5, 8); gt.anisotropy = 8;
  const top = new THREE.Mesh(new THREE.BoxGeometry(22, 0.6, 36), [std('#6B4F3A'), std('#6B4F3A'), new THREE.MeshStandardMaterial({ map: gt, roughness: 0.85 }), std('#3A2A22'), std('#6B4F3A'), std('#6B4F3A')]); top.position.set(0, -0.3, -3); root.add(top);
  const under = new THREE.Mesh(new THREE.BoxGeometry(22, 1.6, 36), [std('#7A5A3E'), std('#7A5A3E'), std('#7A5A3E'), std('#3A2A22'), std('#7A5A3E'), std('#7A5A3E')]); under.position.set(0, -1.4, -3); root.add(under);
  // epicentre
  const epi = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), new THREE.MeshBasicMaterial({ color: glow('#FF3B52', 2.2) })); epi.position.copy(EPI).setY(0.4); root.add(epi);
  const epiH = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: '#FF3B52', transparent: true, opacity: 0, depthWrite: false })); epiH.position.copy(epi.position); root.add(epiH);
  // wave rings
  const ringGeo = new THREE.RingGeometry(0.93, 1, 128);
  const mkRing = (col, k) => { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: glow(col, k), transparent: true, side: THREE.DoubleSide, depthWrite: false })); m.rotation.x = -Math.PI / 2; root.add(m); return m; };
  const rP = mkRing('#4FD1E8', 2.2), rS = mkRing('#FF4D6A', 2.2), rA = mkRing('#FFD43B', 2.4);
  const setRing = (m, c, r, a) => { m.visible = a > 0.01 && r > 0.05; m.position.set(c.x, 0.05, c.z); m.scale.set(r, r, 1); m.material.opacity = a; };
  // server
  const srv = new THREE.Group(); srv.position.copy(SRV); root.add(srv);
  for (let i = 0; i < 3; i++) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.7, 1.4), std('#1D2438', 0.4, 0.5)); b.position.y = 0.4 + i * 0.8; srv.add(b); const l = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.05), new THREE.MeshBasicMaterial({ color: glow('#7CF29A', 2) })); l.position.set(0.8, 0.4 + i * 0.8, 0.72); srv.add(l); }
  const srvGlow = new THREE.Mesh(new THREE.SphereGeometry(1.8, 18, 12), new THREE.MeshBasicMaterial({ color: '#FFD43B', transparent: true, opacity: 0, depthWrite: false })); srvGlow.position.y = 1.3; srv.add(srvGlow);
  // town
  const houses = []; const hc = ['#E9C46A', '#E76F51', '#8AB17D', '#7FB4E8', '#F4A261', '#C7B8EA'];
  [[-5, 9.5], [-2.8, 5.8], [3.2, 5.0], [5.2, 9.6], [-3.4, 12.2], [3.6, 13], [0.2, 15]].forEach(([x, z], i) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); const bw = 1.7 + (i % 3) * 0.3, bh = 1.3 + (i % 2) * 0.5;
    const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 1.7), std(hc[i % 6], 0.6)); b.position.y = bh / 2; g.add(b);
    const r = new THREE.Mesh(new THREE.ConeGeometry(bw * 0.78, 0.9, 4), std('#5B3A2E', 0.7)); r.rotation.y = Math.PI / 4; r.position.y = bh + 0.45; g.add(r);
    const dr = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.7, 0.05), std('#3A2A22')); dr.position.set(0, 0.35, 0.86); g.add(dr);
    root.add(g); houses.push(g);
  });
  // phones: DET (little, near the epicentre), one big town phone, one hero phone
  const mkPh = (s) => { const p = makePhone(); p.group.scale.setScalar(s); root.add(p.group); return p; };
  const dets = DET.map(() => mkPh(13)), town = mkPh(22), hero = mkPh(22);
  // uplink beams: det phone → server
  const ups = DET.map(([x, z]) => { const a = new THREE.Vector3(x, 0.8, z), b = SRV.clone().setY(1.4); const geo = new THREE.CylinderGeometry(0.05, 0.05, 1, 6); geo.rotateX(Math.PI / 2); const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: glow('#FFD43B', 2.2), transparent: true })); root.add(m); return { m, a, b }; });
  const sh = (t, amp) => amp * Math.sin(t * 61) + amp * 0.6 * Math.sin(t * 37 + 1);
  const dist = (p, c) => Math.hypot(p.x - c.x, p.z - c.z);
  const set = ({ t = 0, tw = -1, showTown = true, showDet = true, showSrv = true, hero: H = null, townAlert = false, sec = null, quiet = false } = {}) => {
    const w = Math.max(tw, 0), on = tw >= 0;
    epi.visible = on; epiH.material.opacity = on ? 0.5 * Math.max(0, 1 - w / 0.8) : 0; epiH.scale.setScalar(0.6 + w * 4);
    setRing(rP, EPI, VP * w, on ? 0.95 * Math.min(1, w / 0.2) * Math.max(0, 1 - w / 5.2) : 0);
    setRing(rS, EPI, VS * w, on ? 0.95 * Math.min(1, w / 0.3) * Math.max(0, 1 - w / 7.6) : 0);
    const wa = w - T_ALERT; setRing(rA, SRV, VA * Math.max(wa, 0), on && wa > 0 ? 0.9 * Math.max(0, 1 - wa / 2.6) : 0);
    // houses shake when S passes (a tiny nudge for P)
    houses.forEach((hs, i) => { hs.visible = showTown; const d = dist(hs.position, EPI); const aS = on && d < VS * w ? 0.16 * Math.exp(-(VS * w - d) / 5) : 0, aP = on && d < VP * w && !quiet ? 0.025 * Math.exp(-(VP * w - d) / 3) : 0; hs.position.x = [-5, -2.8, 3.2, 5.2, -3.4, 3.6, 0.2][i] + sh(t + i, aS + aP); hs.rotation.z = sh(t * 1.1 + i, (aS + aP) * 0.3); });
    // detection phones near the epicentre
    dets.forEach((p, i) => { const [x, z] = DET[i], d = dist({ x, z }, EPI), hit = on && VP * w > d, seen = hit ? w - d / VP : 0;
      p.group.visible = showDet; p.group.position.set(x + (hit ? sh(t + i, 0.06) : 0), 0.06, z); p.group.rotation.set(-Math.PI / 2, 0, i * 0.7 - 0.8);
      p.draw((g, ww, hh) => drawLock(g, ww, hh, { det: hit && seen < 3.2, t })); });
    // uplinks
    ups.forEach((u, i) => { const [x, z] = DET[i], d = dist({ x, z }, EPI), k = on ? Math.min(1, Math.max(0, (w - d / VP - 0.05) / (T_UP - 0.55))) : 0; const len = u.a.distanceTo(u.b); u.m.visible = showDet && showSrv && k > 0.01 && w < T_ALERT + 1.2; const e = u.a.clone().lerp(u.b, k); u.m.position.copy(u.a.clone().add(e).multiplyScalar(0.5)); u.m.scale.set(1, 1, Math.max(0.01, len * k)); u.m.lookAt(u.b); });
    srv.visible = showSrv; srvGlow.material.opacity = on ? 0.45 * Math.max(0, Math.min(1, (w - T_UP) / 0.3)) * Math.max(0, 1 - Math.max(0, w - T_ALERT - 0.4) / 0.8) : 0;
    // town phone
    const dT = dist(TWN, EPI), tAlert = T_ALERT + dist(TWN, SRV) / VA, gotA = townAlert || (on && w > tAlert), gotP = on && VP * w > dT && !gotA, gotS = on && VS * w > dT;
    town.group.visible = showTown; town.group.position.set(TWN.x + (gotS ? sh(t, 0.12) : gotP ? sh(t, 0.03) : 0), 0.06, TWN.z); town.group.rotation.set(-Math.PI / 2, 0, 0.0);
    town.draw((g, ww, hh) => (gotA ? drawAlert(g, ww, hh, { sec }) : drawLock(g, ww, hh, { det: false, t })));
    // hero phone (upright, free to place)
    hero.group.visible = !!H; if (H) { hero.group.position.set(H.x ?? 0, H.y ?? 1.6, H.z ?? 6); hero.group.rotation.set(H.rx ?? 0, H.ry ?? 0, H.rz ?? 0); hero.group.scale.setScalar(H.s ?? 22); hero.draw((g, ww, hh) => (H.mode === 'alert' ? drawAlert(g, ww, hh, { sec: H.sec }) : drawLock(g, ww, hh, { det: !!H.det, t }))); }
    root.updateMatrixWorld(true);
    return { gotA, tAlert };
  };
  return { scene, set, root, houses, town, srv, rP, rS, rA, tAlert: T_ALERT + TWN.distanceTo(SRV) / VA };
}
