// Lift lab (Deep Dive tech kit extension): cell tower, radio-wave pulses, a house wall, a concrete shaft, a metal lift car with a phone inside, a booster.
import * as THREE from 'three';
import { makePhone } from './tech.js';

const std = (c, r = 0.6, m = 0, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...extra });
const glow = (hex, k = 3) => new THREE.Color(hex).multiplyScalar(k);
export const ANT = new THREE.Vector3(-1.75, 3.05, 0.2), PH = new THREE.Vector3(1.25, 1.15, 0.1);
export const X_HOUSE = -0.75, X_SHAFT = 0.08, X_METAL = 0.42;

/** status screen (English only). bars 0..4 */
export function drawStatus(g, w, h, o = {}) {
  const bars = o.bars ?? 4, none = bars <= 0;
  g.fillStyle = none ? '#14171F' : '#0F2A4A'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#FFFFFF'; g.font = '700 34px Inter'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('9:41', 28, 44);
  for (let i = 0; i < 4; i++) { const on = i < bars; g.fillStyle = on ? '#FFFFFF' : 'rgba(255,255,255,0.22)'; g.fillRect(w - 150 + i * 28, 62 - (i + 1) * 12, 18, (i + 1) * 12); }
  g.textAlign = 'center';
  if (none) {
    g.fillStyle = '#FF6B6B'; g.beginPath(); g.arc(w / 2, 330, 110, 0, 7); g.fill(); g.fillStyle = '#14171F'; g.font = '900 150px Inter'; g.fillText('×', w / 2, 340);
    g.fillStyle = '#FFFFFF'; g.font = '900 68px Inter'; g.fillText('No service', w / 2, 560); g.font = '600 38px Inter'; g.fillStyle = '#9AA6C0'; g.fillText('Searching...', w / 2, 630);
  } else {
    g.fillStyle = '#51CF66'; g.beginPath(); g.arc(w / 2, 330, 110, 0, 7); g.fill(); g.strokeStyle = '#0F2A4A'; g.lineWidth = 26; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w / 2 - 50, 335); g.lineTo(w / 2 - 12, 375); g.lineTo(w / 2 + 56, 290); g.stroke();
    g.fillStyle = '#FFFFFF'; g.font = '900 68px Inter'; g.fillText('Connected', w / 2, 560); g.font = '600 38px Inter'; g.fillStyle = '#9FD2FF'; g.fillText(bars >= 4 ? 'Full signal' : 'Signal OK', w / 2, 630);
  }
}

/** set({ t, tower, house, shaft, car, booster, beams 0..1, bars, spin, blockFlash 0..1 }) */
export function liftLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.55; scene.background = new THREE.Color('#0C1226');
  scene.add(new THREE.HemisphereLight('#9DB8F5', '#1A1F36', 1.1)); const sun = new THREE.DirectionalLight('#FFFFFF', 2.6); sun.position.set(3, 6, 9); scene.add(sun);
  const root = new THREE.Group(); scene.add(root);
  const ground = new THREE.Mesh(new THREE.BoxGeometry(9, 0.2, 5), std('#2A3350', 0.9)); ground.position.set(-0.2, -0.1, 0); root.add(ground);
  // tower
  const tower = new THREE.Group(); root.add(tower);
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.1, 3.1, 10), std('#C9D2E6', 0.4, 0.5)); mast.position.set(ANT.x, 1.55, ANT.z); tower.add(mast);
  for (let i = 0; i < 3; i++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.05), std('#F2F5FF', 0.4, 0.2)); p.position.set(ANT.x + (i - 1) * 0.16, ANT.y, ANT.z + 0.06); tower.add(p); }
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 10), new THREE.MeshBasicMaterial({ color: glow('#FF4D6D', 2.5) })); beacon.position.set(ANT.x, 3.22, ANT.z); tower.add(beacon);
  // house wall (concrete slab with a few bricks)
  const house = new THREE.Group(); root.add(house);
  const slab = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.6, 1.7), std('#B9AFA3', 0.9)); slab.position.set(X_HOUSE, 1.3, 0); house.add(slab);
  for (let r = 0; r < 8; r++) { const ln = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.025, 1.72), std('#8F867B', 0.9)); ln.position.set(X_HOUSE, 0.3 + r * 0.32, 0); house.add(ln); }
  // concrete shaft: left wall + back wall + roof frame
  const shaft = new THREE.Group(); root.add(shaft);
  const sw = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.0, 1.9), std('#8E94A0', 0.95)); sw.position.set(X_SHAFT, 1.5, 0); shaft.add(sw);
  const sb = new THREE.Mesh(new THREE.BoxGeometry(2.7, 3.0, 0.2), std('#7D8390', 0.95)); sb.position.set(1.4, 1.5, -0.9); shaft.add(sb);
  const sr = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.22, 1.9), std('#8E94A0', 0.95)); sr.position.set(1.4, 3.0, 0); shaft.add(sr);
  const sw2 = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.0, 1.9), std('#8E94A0', 0.95)); sw2.position.set(2.7, 1.5, 0); shaft.add(sw2);
  // metal lift car (open front)
  const car = new THREE.Group(); root.add(car);
  const metal = new THREE.MeshPhysicalMaterial({ color: '#B8C4D8', roughness: 0.22, metalness: 1, clearcoat: 0.6 });
  const pan = (w, h, d, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), metal); m.position.set(x, y, z); car.add(m); return m; };
  pan(0.07, 2.2, 1.5, X_METAL, 1.2, 0); pan(0.07, 2.2, 1.5, 2.28, 1.2, 0); pan(1.93, 2.2, 0.07, 1.35, 1.2, -0.72); pan(1.93, 0.07, 1.5, 1.35, 2.3, 0); pan(1.93, 0.07, 1.5, 1.35, 0.1, 0);
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 2.0, 0.02), new THREE.MeshBasicMaterial({ color: glow('#EAF2FF', 1.4) })); strip.position.set(X_METAL + 0.05, 1.2, 0.76); car.add(strip);
  // phone
  const ph = makePhone(); ph.group.scale.setScalar(8.5); ph.group.position.copy(PH); root.add(ph.group);
  // booster box on the back wall of the car
  const booster = new THREE.Group(); booster.position.set(1.35, 2.05, -0.62); root.add(booster);
  const bb = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.26, 0.12), std('#2B3558', 0.4, 0.4)); booster.add(bb);
  const bl = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: glow('#7CF29A', 3) })); bl.position.set(0.17, 0, 0.08); booster.add(bl);
  const ba = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 8), std('#E5EAF5', 0.3, 0.6)); ba.position.set(-0.12, 0.26, 0); booster.add(ba);
  // pulses (tower to phone) + booster pulses (booster to phone) + flash rings at the barrier
  const N = 18, pulses = [], bps = [], flashes = [];
  for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), new THREE.MeshBasicMaterial({ color: glow('#4FD1E8', 2.8), transparent: true })); m.scale.set(1.8, 1, 1); root.add(m); pulses.push(m); }
  for (let i = 0; i < 8; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), new THREE.MeshBasicMaterial({ color: glow('#7CF29A', 2.8), transparent: true })); root.add(m); bps.push(m); }
  for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.025, 8, 24), new THREE.MeshBasicMaterial({ color: glow('#FF6B6B', 2.6), transparent: true })); m.rotation.y = Math.PI / 2; root.add(m); flashes.push(m); }
  const LANES = 6, laneY = (i) => 0.55 + (i % LANES) * 0.28;
  const set = ({ t = 0, tower = 1, house: hs = 0, shaft: sh = 0, car: cr = 0, booster: bo = 0, beams = 1, bars = 4, spin = 0, phone = 1 } = {}) => {
    root.rotation.y = spin; tower; house.visible = hs > 0.01; house.scale.set(1, 1, 1); shaft.visible = sh > 0.01; car.visible = cr > 0.01; booster.visible = bo > 0.01;
    ph.group.visible = phone > 0.01; ph.draw((g, w, h) => drawStatus(g, w, h, { bars }));
    beacon.material.color.copy(glow('#FF4D6D', 2.2 + 1.2 * Math.sin(t * 6)));
    // barriers in order of x: house (partial), shaft (partial), metal car (full stop)
    const bars_ = []; if (hs > 0.5) bars_.push([X_HOUSE, 0.5]); if (sh > 0.5) bars_.push([X_SHAFT, 0.5]);
    const stopX = cr > 0.5 ? X_METAL : 99;
    let flashN = 0;
    for (let i = 0; i < N; i++) {
      const u = ((t * 0.34 + i / N) % 1), lane = i % LANES, p = pulses[i];
      const y1 = laneY(lane), z = ((i * 7) % 5 - 2) * 0.08;
      const A = new THREE.Vector3(ANT.x, ANT.y, ANT.z + z), B = new THREE.Vector3(PH.x, y1 + 0.3, PH.z + z);
      const x = A.x + (B.x - A.x) * u; const k = (x - A.x) / (B.x - A.x);
      let op = beams, vis = beams > 0.01 && tower > 0.01;
      for (const [bx, f] of bars_) if (x > bx) op *= f;
      if (x > stopX) { vis = false; if (flashN < flashes.length && u > (stopX - A.x) / (B.x - A.x) && u < (stopX - A.x) / (B.x - A.x) + 0.05 && beams > 0.01) { const fl = flashes[flashN++]; fl.visible = true; fl.position.set(stopX - 0.04, A.y + (B.y - A.y) * k, A.z + (B.z - A.z) * k); const s = 0.6 + 4 * (u - (stopX - A.x) / (B.x - A.x)); fl.scale.setScalar(s); fl.material.opacity = 1 - (s - 0.6) / 0.4 * 0; } }
      p.visible = vis; p.position.set(x, A.y + (B.y - A.y) * k, A.z + (B.z - A.z) * k); p.material.opacity = op;
      p.rotation.z = Math.atan2(B.y - A.y, B.x - A.x);
    }
    for (let j = flashN; j < flashes.length; j++) flashes[j].visible = false;
    for (let i = 0; i < bps.length; i++) { const m = bps[i], u = ((t * 0.9 + i / bps.length) % 1), lane = i % 4; m.visible = bo > 0.5; const a = new THREE.Vector3(1.35, 2.0, -0.55), b = new THREE.Vector3(PH.x, PH.y + 0.25 + (lane - 1.5) * 0.16, PH.z); m.position.lerpVectors(a, b, u); m.material.opacity = 1 - u * 0.4; }
    root.updateMatrixWorld(true);
  };
  return { scene, set, root, phone: ph, ANT, PH };
}
