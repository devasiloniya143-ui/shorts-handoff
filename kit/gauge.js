// Gauge lab (Deep Dive tech kit extension): phone display on top, tiny fuel-gauge chip in the middle, battery cell at the bottom,
// wires with flowing dots, a voltage bar and a thermometer beside the cell. English text only.
import * as THREE from 'three';
import { rbox, mesh } from './sdf.js';

const std = (c, r = 0.5, m = 0, extra = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...extra });
const glow = (hex, k = 3) => new THREE.Color(hex).multiplyScalar(k);
const GOLD = '#FFC83D', CY = '#4FD1E8';
const ctex = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

/** set({ t, pct, q (0/1 shows "≈"), red (0..1), chip (0..1 glow), cur (-1..1 dots along cell-chip wire; + = cell->chip), data (0..1 dots chip->display),
 *        volt (-1 hidden | 0..1 bar), temp (-1 hidden | 0..1), old (0..1), sag (0..1), flash (0..1 display flicker), spin }) */
export function gaugeLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.5; scene.background = new THREE.Color('#0A1024');
  scene.add(new THREE.HemisphereLight('#8FB0F0', '#10142A', 0.9)); const sun = new THREE.DirectionalLight('#FFFFFF', 2.0); sun.position.set(3, 5, 10); scene.add(sun);
  const root = new THREE.Group(); scene.add(root);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), std('#121A3E', 0.95)); wall.position.z = -1.6; root.add(wall);
  // grid floor lines on the wall for depth
  const gl = new THREE.GridHelper(60, 60, '#1B2656', '#171F4A'); gl.rotation.x = Math.PI / 2; gl.position.z = -1.5; root.add(gl);

  // ── display (phone top) ──
  const disp = new THREE.Group(); disp.position.set(0, 2.75, 0); root.add(disp);
  const dbody = new THREE.Mesh(mesh((p) => rbox(p, [0, 0, 0], [1.6, 0.72, 0.1], 0.2), [[-1.9, -1.0, -0.3], [1.9, 1.0, 0.3]], 0.05), new THREE.MeshPhysicalMaterial({ color: '#2A3142', roughness: 0.3, metalness: 0.5, clearcoat: 1 })); disp.add(dbody);
  const dcv = document.createElement('canvas'); dcv.width = 640; dcv.height = 280; const dtex = ctex(dcv);
  const dscr = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 1.27), new THREE.MeshBasicMaterial({ map: dtex, toneMapped: false })); dscr.position.z = 0.11; disp.add(dscr);

  // ── chip ──
  const chip = new THREE.Group(); chip.position.set(0, 0.95, 0.3); root.add(chip);
  const cbody = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 0.24), std('#1A2142', 0.4, 0.3)); chip.add(cbody);
  for (let i = 0; i < 6; i++) for (const [sx, sy, w, h] of [[-1, 0, 0.2, 0.1], [1, 0, 0.2, 0.1], [0, -1, 0.1, 0.2], [0, 1, 0.1, 0.2]]) {
    const pin = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.06), std('#E5C260', 0.3, 0.9)); const o = (i - 2.5) * 0.19;
    pin.position.set(sx !== 0 ? sx * 0.7 : o, sy !== 0 ? sy * 0.7 : o, 0); chip.add(pin); }
  const fcv = document.createElement('canvas'); fcv.width = 256; fcv.height = 256; const ftex = ctex(fcv);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshBasicMaterial({ map: ftex, toneMapped: false })); face.position.z = 0.125; chip.add(face);

  // ── cell ──
  const cellG = new THREE.Group(); cellG.position.set(0, -1.55, 0.2); root.add(cellG);
  const cbd = new THREE.Mesh(mesh((p) => rbox(p, [0, 0, 0], [1.3, 1.15, 0.38], 0.16), [[-1.6, -1.4, -0.6], [1.6, 1.4, 0.6]], 0.06), std('#FFFFFF', 0.45, 0.1, { vertexColors: false })); cellG.add(cbd);
  const lcv = document.createElement('canvas'); lcv.width = 512; lcv.height = 256; const ltex = ctex(lcv);
  const lab = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.2), new THREE.MeshBasicMaterial({ map: ltex, toneMapped: false })); lab.position.z = 0.39; cellG.add(lab);
  const terminal = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 0.3), std('#C9CFDC', 0.25, 0.9)); terminal.position.y = 1.25; cellG.add(terminal);
  const heat = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.2), new THREE.MeshBasicMaterial({ color: glow('#FF3B3B', 1.4), transparent: true, opacity: 0, depthWrite: false })); heat.position.z = 0.4; cellG.add(heat);

  // ── wires + dots ──
  const mkWire = (a, b) => { const c = new THREE.LineCurve3(new THREE.Vector3(...a), new THREE.Vector3(...b)); const m = new THREE.Mesh(new THREE.TubeGeometry(c, 8, 0.05, 8, false), std('#8FA0C8', 0.4, 0.6)); root.add(m); return c; };
  const wA = mkWire([0, -0.4, 0.45], [0, 0.3, 0.45]), wB = mkWire([0, 1.6, 0.45], [0, 2.05, 0.2]);
  const dots = (n, col, r = 0.1) => { const a = []; for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color: glow(col, 2.6) })); root.add(m); a.push(m); } return a; };
  const dA = dots(3, GOLD, 0.075), dB = dots(4, CY);

  // ── voltage bar (right of cell) ──
  const vG = new THREE.Group(); vG.position.set(1.95, -1.55, 0.3); root.add(vG);
  const vTrack = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.2, 0.16), std('#2A3358', 0.5)); vG.add(vTrack);
  const vFill = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1, 0.2), new THREE.MeshBasicMaterial({ color: glow('#7CF29A', 1.6) })); vG.add(vFill);
  // ── thermometer (left of cell) ──
  const tG = new THREE.Group(); tG.position.set(-1.95, -1.55, 0.3); root.add(tG);
  const tGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 2.2, 20), new THREE.MeshPhysicalMaterial({ color: '#CFE3FF', roughness: 0.1, transparent: true, opacity: 0.35, clearcoat: 1 })); tG.add(tGlass);
  const tBulb = new THREE.Mesh(new THREE.SphereGeometry(0.3, 20, 16), std('#E02B3B', 0.3, 0, { emissive: '#A00F1E', emissiveIntensity: 0.7 })); tBulb.position.y = -1.2; tG.add(tBulb);
  const tCol = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 1, 14), std('#E02B3B', 0.3, 0, { emissive: '#A00F1E', emissiveIntensity: 0.7 })); tG.add(tCol);

  const set = ({ t = 0, pct = 40, q = 0, red = 0, chip: cg = 0, cur = 0, data = 0, volt = -1, temp = -1, old = 0, sag = 0, flash = 0, spin = 0 } = {}) => {
    root.rotation.y = spin;
    // display
    const g = dcv.getContext('2d'); g.fillStyle = '#0D1330'; g.fillRect(0, 0, 640, 280);
    const bad = red > 0.5 || pct < 20; const col = bad ? '#FF4D5E' : '#51CF66';
    g.strokeStyle = '#EAF0FF'; g.lineWidth = 12; g.beginPath(); g.roundRect(46, 70, 170, 140, 22); g.stroke(); g.fillStyle = '#EAF0FF'; g.fillRect(222, 108, 18, 64);
    g.fillStyle = col; g.beginPath(); g.roundRect(60, 84, Math.max(8, 142 * pct / 100), 112, 12); g.fill();
    g.fillStyle = '#FFFFFF'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.font = '900 118px Inter';
    const on = flash > 0 ? (Math.sin(t * 40) > -0.2 ? 1 : 0.35) : 1; g.globalAlpha = on; g.fillText(`${q ? '≈' : ''}${Math.round(pct)}%`, 262, 148); g.globalAlpha = 1;
    dtex.needsUpdate = true;
    // chip face
    const f = fcv.getContext('2d'); f.fillStyle = '#0B1330'; f.fillRect(0, 0, 256, 256);
    const k = 0.25 + 0.75 * cg; f.strokeStyle = `rgba(79,209,232,${k})`; f.lineWidth = 6; f.strokeRect(14, 14, 228, 228);
    f.lineWidth = 4; f.beginPath(); for (let i = 0; i < 5; i++) { f.moveTo(40, 50 + i * 40); f.lineTo(100 + (i % 2) * 40, 50 + i * 40); f.moveTo(216, 50 + i * 40); f.lineTo(150 - (i % 2) * 30, 50 + i * 40); } f.stroke();
    f.fillStyle = `rgba(79,209,232,${0.15 + 0.6 * cg})`; f.fillRect(98, 98, 60, 60); f.fillStyle = '#EAF6FF'; f.font = '900 30px Inter'; f.textAlign = 'center'; f.textBaseline = 'middle'; f.fillText('CHIP', 128, 128);
    ftex.needsUpdate = true;
    // cell label
    const c = lcv.getContext('2d'); const a = old;
    c.fillStyle = a > 0.5 ? '#6E6A66' : '#E8923A'; c.fillRect(0, 0, 512, 256); c.fillStyle = a > 0.5 ? '#58544F' : '#F2B26A'; for (let y = 0; y < 256; y += 28) c.fillRect(0, y, 512, 8);
    if (a > 0.5) { c.strokeStyle = 'rgba(20,18,16,0.7)'; c.lineWidth = 5; c.beginPath(); c.moveTo(60, 30); c.lineTo(140, 120); c.lineTo(110, 200); c.moveTo(380, 20); c.lineTo(340, 100); c.lineTo(420, 170); c.stroke(); }
    c.fillStyle = '#10142A'; c.font = '900 84px Inter'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Li-ion', 256, 96);
    c.fillStyle = '#10142A'; c.font = '800 54px Inter'; c.fillText('+          −', 256, 190); ltex.needsUpdate = true;
    heat.material.opacity = sag * (0.3 + 0.25 * Math.sin(t * 14));
    // wires
    const place = (arr, curve, p, rev, sp) => arr.forEach((m, i) => { m.visible = p > 0; if (!m.visible) return; let u = (t * sp + i / arr.length) % 1; if (rev) u = 1 - u; m.position.copy(curve.getPointAt(u)); m.position.z += 0.06; m.scale.setScalar(0.8 + 0.3 * p); });
    place(dA, wA, Math.abs(cur), cur < 0, 0.7); place(dB, wB, data, false, 0.9);
    // voltage
    vG.visible = volt >= 0; if (vG.visible) { vFill.scale.y = Math.max(0.02, 2.1 * volt); vFill.position.y = -1.05 + 1.05 * volt; vFill.material.color.copy(glow(volt < 0.45 ? '#FF4D5E' : '#7CF29A', 1.6)); }
    tG.visible = temp >= 0; if (tG.visible) { const top = -1.2 + 0.4 + 2.0 * temp; tCol.scale.y = top + 1.2; tCol.position.y = (top - 1.2) / 2; }
    root.updateMatrixWorld(true);
  };
  return { scene, set, root, disp, chip, cellG, vG, tG };
}
