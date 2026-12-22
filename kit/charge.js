// Charger lab (Deep Dive tech kit extension): wall charger with a small display, a cable, a phone, and little "message" chips + energy dots running along the cable.
import * as THREE from 'three';
import { rbox, mesh } from './sdf.js';
import { makePhone } from './tech.js';

const std = (c, r = 0.5, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const glow = (hex, k = 3) => new THREE.Color(hex).multiplyScalar(k);
export const GOLD = '#FFC83D', CY = '#4FD1E8', PINK = '#FF6FA5';
const PS = 20;                                    // phone scale

/** charging screen painted on the phone (English only) */
export function drawCharge(g, w, h, o = {}) {
  const pct = o.pct ?? 40, fast = o.fast ?? 0;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16224F'); gr.addColorStop(1, '#0A1030'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#FFFFFF'; g.textAlign = 'center'; g.font = '800 46px Inter'; g.fillText('Charging', w / 2, 140);
  g.font = '600 34px Inter'; g.fillStyle = fast > 0.5 ? GOLD : '#9FB3D9'; g.fillText(fast > 0.5 ? 'Fast charging' : 'Charging', w / 2, 195);
  // battery
  const bx = 100, by = 300, bw = 200, bh = 360; g.lineWidth = 12; g.strokeStyle = '#EAF0FF'; g.beginPath(); g.roundRect(bx, by, bw, bh, 34); g.stroke(); g.fillStyle = '#EAF0FF'; g.fillRect(bx + 70, by - 24, 60, 22);
  const fh = (bh - 36) * pct / 100; g.fillStyle = fast > 0.5 ? GOLD : '#51CF66'; g.beginPath(); g.roundRect(bx + 18, by + bh - 18 - fh, bw - 36, fh, 18); g.fill();
  g.fillStyle = '#FFFFFF'; g.font = '900 96px Inter'; g.fillText(`${Math.round(pct)}%`, w / 2, 790);
}
function dispTex(cv) { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }

/** set({ t, disp (charger display text), dcol, flow 0..1 (energy), down (-1 off, 0..1.2 options chips charger->phone), up (-1 off, 0..1.2 request phone->charger), pct, thick 0..1, spin }) */
export function chargeLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.45; scene.background = new THREE.Color('#0A1024');
  scene.add(new THREE.HemisphereLight('#8FB0F0', '#10142A', 0.8)); const sun = new THREE.DirectionalLight('#FFFFFF', 1.8); sun.position.set(3, 5, 9); scene.add(sun);
  const root = new THREE.Group(); scene.add(root);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), std('#141C44', 0.95)); wall.position.z = -1.0; root.add(wall);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.7, 0.1), std('#5A6488', 0.6)); plate.position.set(0, 3.3, -0.95); root.add(plate);
  // charger
  const chg = new THREE.Group(); chg.position.set(0, 3.3, 0); root.add(chg);
  const body = new THREE.Mesh(mesh((p) => rbox(p, [0, 0, 0], [0.85, 0.85, 0.5], 0.2), [[-1.05, -1.05, -0.7], [1.05, 1.05, 0.7]], 0.06), std('#8E98B4', 0.45, 0.05)); chg.add(body);
  for (const x of [-0.32, 0.32]) { const pr = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.5, 0.42), std('#B9BFCC', 0.3, 0.9)); pr.position.set(x, 0, -0.7); chg.add(pr); }
  const dcv = document.createElement('canvas'); dcv.width = 320; dcv.height = 160; const dtex = dispTex(dcv);
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.6), new THREE.MeshBasicMaterial({ map: dtex, toneMapped: false })); disp.position.set(0, 0.12, 0.51); chg.add(disp);
  const plugC = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.2), std('#2A3142', 0.3, 0.6)); plugC.position.set(0, -0.9, 0.1); chg.add(plugC);
  // cable
  const curve = new THREE.CatmullRomCurve3([[0, 2.25, 0.1], [-0.4, 1.6, 0.35], [-1.7, 1.0, 0.5], [-2.0, -1.0, 0.55], [-1.5, -2.5, 0.45], [-0.5, -3.0, 0.3], [0.7, -2.8, 0.1]].map((a) => new THREE.Vector3(...a)));
  const cableMat = std('#EDEFF6', 0.4); const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 140, 0.075, 10, false), cableMat); root.add(cable);
  const cableGlow = new THREE.Mesh(new THREE.TubeGeometry(curve, 140, 0.13, 10, false), new THREE.MeshBasicMaterial({ color: glow(GOLD, 1.6), transparent: true, opacity: 0, depthWrite: false })); root.add(cableGlow);
  const plugP = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.55, 0.17), std('#2A3142', 0.3, 0.6)); plugP.position.set(0.7, -2.4, 0.05); root.add(plugP);
  // phone
  const ph = makePhone(); ph.group.scale.setScalar(PS); ph.group.position.set(0.7, -0.5, 0); root.add(ph.group);
  // energy dots + message chips
  const N = 18, dots = []; for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 8), new THREE.MeshBasicMaterial({ color: glow(GOLD, 2.6) })); root.add(m); dots.push(m); }
  const chips = (col) => { const a = []; for (let j = 0; j < 3; j++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.34), new THREE.MeshBasicMaterial({ color: glow(col, 2.4) })); root.add(m); a.push(m); } return a; };
  const dn = chips(CY), upc = chips(PINK);
  const place = (arr, p, rev) => arr.forEach((m, j) => { const u = p - j * 0.07; m.visible = p >= 0 && u > 0 && u < 1; if (m.visible) { m.position.copy(curve.getPointAt(rev ? 1 - u : u)); m.position.z += 0.12; m.rotation.set(u * 9, u * 7, 0); } });
  const set = ({ t = 0, disp: txt = '5 V', dcol = '#7CF29A', flow = 0, down = -1, up = -1, pct = 40, thick = 0, spin = 0 } = {}) => {
    root.rotation.y = spin;
    const g = dcv.getContext('2d'); g.fillStyle = '#05101E'; g.fillRect(0, 0, 320, 160); g.strokeStyle = '#2A3A63'; g.lineWidth = 6; g.strokeRect(3, 3, 314, 154);
    g.fillStyle = dcol; g.font = '900 104px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, 160, 84); dtex.needsUpdate = true;
    ph.draw((gg, w, h) => drawCharge(gg, w, h, { pct, fast: thick }));
    const cnt = Math.ceil(N * flow), sp = 0.28 + 0.5 * flow;
    dots.forEach((m, i) => { m.visible = i < cnt; const u = (t * sp + i / N) % 1; m.position.copy(curve.getPointAt(u)); m.position.z += 0.05; m.scale.setScalar(0.8 + 0.7 * flow); });
    cableGlow.material.opacity = 0.18 * thick * (0.7 + 0.3 * Math.sin(t * 8)); cable.material.color.set(thick > 0.5 ? '#FFE9B0' : '#EDEFF6');
    place(dn, down, false); place(upc, up, true);
    root.updateMatrixWorld(true);
  };
  return { scene, set, root, chg, ph, curve };
}
