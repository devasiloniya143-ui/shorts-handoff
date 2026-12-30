// Power-bank lab (Deep Dive tech kit extension): a power bank with a see-through front (cell + boost board inside), a cable and a phone.
// set({ t, glass 0..1 (1 = closed, labelled), cellGlow 0..1, flow 0..1 (3.7 V dots cell->board), out 0..1 (5 V dots board->phone), heat 0..1, hot2 0..1 (heat at phone), pct, spin })
import * as THREE from 'three';
import { rbox, mesh } from './sdf.js';
import { makePhone } from './tech.js';
import { drawCharge } from './charge.js';

const std = (c, r = 0.5, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const glow = (hex, k = 3) => new THREE.Color(hex).multiplyScalar(k);
export const GOLD = '#FFC83D', CY = '#4FD1E8', ORG = '#FF8A3D';
const PS = 20, BY = 2.3;

function ctex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

export function bankLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.5; scene.background = new THREE.Color('#0A1024');
  scene.add(new THREE.HemisphereLight('#8FB0F0', '#10142A', 0.8)); const sun = new THREE.DirectionalLight('#FFFFFF', 1.8); sun.position.set(3, 5, 9); scene.add(sun);
  const root = new THREE.Group(); scene.add(root);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), std('#141C44', 0.95)); wall.position.z = -1.2; root.add(wall);
  // power bank
  const bank = new THREE.Group(); bank.position.set(0, BY, 0); root.add(bank);
  const shell = new THREE.Mesh(mesh((p) => rbox(p, [0, 0, 0], [1.75, 0.9, 0.3], 0.2), [[-2.1, -1.2, -0.7], [2.1, 1.2, 0.7]], 0.07), std('#2B3350', 0.4, 0.3)); shell.position.z = -0.5; bank.add(shell);
  const tray = new THREE.Mesh(new THREE.BoxGeometry(3.3, 1.55, 0.05), std('#0E1430', 0.8)); tray.position.z = -0.2; bank.add(tray);
  // cell
  const cellTex = ctex(256, 128, (g, w, h) => { g.fillStyle = '#E8912F'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFD08A'; for (let y = 8; y < h; y += 22) g.fillRect(0, y, w, 6); g.fillStyle = '#2A1500'; g.font = '900 64px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('3.7 V', w / 2, h / 2 + 4); });
  const cellM = new THREE.MeshStandardMaterial({ map: cellTex, roughness: 0.4, emissive: new THREE.Color(ORG), emissiveMap: cellTex, emissiveIntensity: 0 });
  const cellB = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 0.24), cellM); cellB.position.set(-0.95, 0, -0.02); bank.add(cellB);
  // boost board
  const boardTex = ctex(256, 256, (g, w, h) => { g.fillStyle = '#1F8A4C'; g.fillRect(0, 0, w, h); g.strokeStyle = '#E8C46A'; g.lineWidth = 5; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(20, 30 + i * 38); g.lineTo(110 + (i % 3) * 30, 30 + i * 38); g.lineTo(150 + (i % 2) * 40, 70 + i * 30); g.stroke(); }
    g.fillStyle = '#0B0B10'; g.fillRect(96, 88, 76, 76); g.fillStyle = '#E8C46A'; for (let i = 0; i < 6; i++) { g.fillRect(88, 96 + i * 12, 8, 6); g.fillRect(172, 96 + i * 12, 8, 6); }
    g.fillStyle = '#CFD6E4'; g.font = '800 26px Inter'; g.textAlign = 'center'; g.fillText('BOOST', 134, 200); });
  const boardM = new THREE.MeshStandardMaterial({ map: boardTex, roughness: 0.5, emissive: new THREE.Color('#2FD36B'), emissiveMap: boardTex, emissiveIntensity: 0 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, 0.1), boardM); board.position.set(1.05, 0, -0.05); bank.add(board);
  // glass front with label
  const frontTex = ctex(512, 256, (g, w, h) => { g.fillStyle = '#E9EEF8'; g.font = '900 96px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('10000', w / 2, 96); g.font = '800 70px Inter'; g.fillStyle = '#4FD1E8'; g.fillText('mAh', w / 2, 190); });
  const frontM = new THREE.MeshStandardMaterial({ color: '#3A4468', roughness: 0.25, metalness: 0.3, transparent: true, opacity: 1 });
  const front = new THREE.Mesh(new THREE.BoxGeometry(3.35, 1.6, 0.03), frontM); front.position.z = 0.33; bank.add(front);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ map: frontTex, transparent: true, toneMapped: false, opacity: 1, depthWrite: false })); lab.position.z = 0.36; bank.add(lab);
  const led = []; for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: glow('#7CF29A', 2.5) })); l.position.set(-1.0 + i * 0.22, -0.62, 0.38); bank.add(l); led.push(l); }
  // cable + phone
  const curve = new THREE.CatmullRomCurve3([[1.75, BY, 0.1], [2.5, BY - 1.0, 0.3], [2.5, -1.2, 0.4], [2.2, -3.2, 0.4], [0.9, -3.8, 0.3], [0.0, -3.3, 0.1]].map((a) => new THREE.Vector3(...a)));
  const cable = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, 0.075, 10, false), std('#EDEFF6', 0.4)); root.add(cable);
  const ph = makePhone(); ph.group.scale.setScalar(PS); ph.group.position.set(0, -1.5, 0); root.add(ph.group);
  const plugP = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.17), std('#2A3142', 0.3, 0.6)); plugP.position.set(0, -3.15, 0.1); root.add(plugP);
  // dots: 3.7 V (cyan) inside, 5 V (gold) on the cable
  const mk = (n, col) => Array.from({ length: n }, () => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshBasicMaterial({ color: glow(col, 2.6) })); root.add(m); return m; });
  const d1 = mk(8, CY), d2 = mk(16, GOLD), heat = mk(10, ORG), heat2 = mk(6, ORG);
  const set = ({ t = 0, glass = 1, cellGlow = 0, flow = 0, out = 0, heat: hk = 0, hot2 = 0, pct = 40, spin = 0 } = {}) => {
    root.rotation.y = spin;
    frontM.opacity = 0.05 + 0.95 * glass; lab.material.opacity = glass; front.visible = glass > 0.02; lab.visible = glass > 0.02;
    cellM.emissiveIntensity = 0.9 * cellGlow; boardM.emissiveIntensity = 0.5 * Math.max(out, flow * 0.5);
    led.forEach((l, i) => { l.visible = glass > 0.5 && (i < 1 + Math.floor(pct / 30)); });
    ph.draw((g, w, h) => drawCharge(g, w, h, { pct, fast: out > 0.5 ? 0.6 : 0 }));
    const c1 = Math.ceil(d1.length * flow); d1.forEach((m, i) => { m.visible = i < c1; const u = (t * 0.45 + i / d1.length) % 1; m.position.set(-0.4 + u * 1.0, BY + 0.25 * Math.sin(i * 2.1), 0.2); });
    const c2 = Math.ceil(d2.length * out); d2.forEach((m, i) => { m.visible = i < c2; const u = (t * 0.28 + i / d2.length) % 1; m.position.copy(curve.getPointAt(u)); m.position.z += 0.06; });
    const hn = Math.ceil(heat.length * hk); heat.forEach((m, i) => { m.visible = i < hn; const u = (t * 0.5 + i / heat.length) % 1; m.position.set(1.05 + 0.35 * Math.sin(i * 3.3 + t * 2), BY + 0.5 + u * 1.5, 0.5); m.scale.setScalar(1.6 * (1 - u) + 0.3); });
    const hn2 = Math.ceil(heat2.length * hot2); heat2.forEach((m, i) => { m.visible = i < hn2; const u = (t * 0.45 + i / heat2.length) % 1; m.position.set(-1.5 + 3.4 * ((i * 0.37) % 1) , -3.4 + u * 1.2, 0.6); m.scale.setScalar(1.2 * (1 - u) + 0.3); });
    root.updateMatrixWorld(true);
  };
  return { scene, set, bankY: BY };
}
