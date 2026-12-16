// Fingerprint lab (Deep Dive tech kit extension): sensor-side view of a finger pad, capacitor plates, ridge cross-section, code phone, 1-in-50,000 dots.
import * as THREE from 'three';
import { makePhone } from './tech.js';

const std = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const glow = (hex, k = 3) => new THREE.Color(hex).multiplyScalar(k);

function drawPrint(g, w, h, bg, ink, lw = 7, pitch = 14) {
  if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); } else g.clearRect(0, 0, w, h);
  g.save(); g.beginPath(); g.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, 7); g.clip();
  g.strokeStyle = ink; g.lineWidth = lw; g.lineCap = 'round';
  for (let r = 5; r < 300; r += pitch) {
    g.beginPath();
    for (let a = 0; a <= 64; a++) { const th = a / 64 * Math.PI * 2, rr = r * (1 + 0.05 * Math.sin(2 * th + r * 0.04)); const x = w * 0.5 + rr * 0.78 * Math.cos(th) + r * 0.05, y = h * 0.5 + r * 0.22 + rr * 0.95 * Math.sin(th) - 20; a ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
  }
  g.restore();
}

/** the fingerprint lab. set({ mode:'top'|'sec'|'vault'|'dots', t, glass, pad, hz, plates, heat, tile, near, water, lines, code, hit }) */
export function fpLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.4; scene.background = new THREE.Color('#0A1024');
  scene.add(new THREE.HemisphereLight('#8FB0F0', '#10142A', 1.0)); const sun = new THREE.DirectionalLight('#FFFFFF', 2.4); sun.position.set(3, 5, 8); scene.add(sun);
  // ---------- TOP (sensor-side view) ----------
  const top = new THREE.Group(); scene.add(top);
  const PW = 300, PHt = 380, mask = document.createElement('canvas'); mask.width = PW; mask.height = PHt; const mg = mask.getContext('2d'); drawPrint(mg, PW, PHt, '#000', '#fff'); const md = mg.getImageData(0, 0, PW, PHt).data;
  const ridgeAt = (x, y) => { const u = (x + 1.5) / 3, v = (y + 1.9) / 3.8; if (u < 0 || u > 1 || v < 0 || v > 1) return 0; let s = 0, n = 0; for (let dx = -2; dx <= 2; dx += 2) for (let dy = -2; dy <= 2; dy += 2) { const px = Math.max(0, Math.min(PW - 1, Math.round(u * PW + dx))), py = Math.max(0, Math.min(PHt - 1, Math.round((1 - v) * PHt + dy))); s += md[(py * PW + px) * 4] / 255; n++; } return s / n; };
  const skinC = document.createElement('canvas'); skinC.width = PW; skinC.height = PHt; drawPrint(skinC.getContext('2d'), PW, PHt, null, '#8A4A32', 8); { const g = skinC.getContext('2d'); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#EDBE9A'; g.fillRect(0, 0, PW, PHt); }
  const skinTex = new THREE.CanvasTexture(skinC); skinTex.colorSpace = THREE.SRGBColorSpace; skinTex.anisotropy = 8;
  const padG = new THREE.Group(); top.add(padG);
  const padFace = new THREE.Mesh(new THREE.CircleGeometry(1, 72), new THREE.MeshStandardMaterial({ map: skinTex, roughness: 0.55, transparent: true })); padFace.scale.set(1.5, 1.9, 1); padG.add(padFace);
  const padBody = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), std('#D9A27E', 0.6)); padBody.scale.set(1.5, 1.9, 0.9); padBody.position.z = -0.92; padG.add(padBody);
  const glass = new THREE.Mesh(new THREE.BoxGeometry(3.9, 4.8, 0.06), new THREE.MeshPhysicalMaterial({ color: '#BFD8FF', roughness: 0.05, transparent: true, opacity: 0.3, clearcoat: 1, depthWrite: false })); glass.position.z = 0.1; top.add(glass);
  const NX = 12, NY = 15, PITCH = 0.27, plates = [];
  for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 0.04), new THREE.MeshBasicMaterial({ color: '#2FA8C8', transparent: true })); const x = (i - (NX - 1) / 2) * PITCH, y = (j - (NY - 1) / 2) * PITCH; m.position.set(x, y, 0.3); top.add(m); plates.push({ m, x, y, r: ridgeAt(x, y) }); }
  const cool = new THREE.Color('#2FA8C8'), hot = new THREE.Color('#FFB020'), dim = new THREE.Color('#12333F');
  // ---------- SECTION (side cross-section) ----------
  const sec = new THREE.Group(); scene.add(sec);
  const sp = [], RP = 0.4, NP = 11;
  for (let i = 0; i < NP; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.5), new THREE.MeshBasicMaterial({ color: '#2FA8C8' })); m.position.set((i - 5) * RP, 0, 0); sec.add(m); sp.push({ m, ridge: i % 2 === 0 }); }
  const gl2 = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.12, 0.8), new THREE.MeshPhysicalMaterial({ color: '#BFD8FF', roughness: 0.05, transparent: true, opacity: 0.35, clearcoat: 1, depthWrite: false })); gl2.position.y = 0.2; sec.add(gl2);
  const skin = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.9, 0.8), std('#E4B08C', 0.55)); skin.position.y = 1.35; sec.add(skin);
  const bumps = []; for (let k = -2; k <= 2; k++) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.2, 8, 16), std('#E4B08C', 0.55)); b.rotation.z = 0; b.scale.set(1, 1, 1.5); b.position.set(k * 0.8, 0.78, 0); sec.add(b); bumps.push(b); }
  const lines = []; for (let i = 0; i < NP; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.025, 1, 0.025), new THREE.MeshBasicMaterial({ color: glow('#FFD43B', 2) })); sec.add(m); lines.push(m); }
  const waterM = []; for (let k = -2; k <= 1; k++) { const w = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1, 0.78), new THREE.MeshPhysicalMaterial({ color: '#4DA3FF', roughness: 0.1, transparent: true, opacity: 0.6 })); w.position.set(k * 0.8 + 0.4, 0.5, 0); sec.add(w); waterM.push(w); }
  // ---------- VAULT (phone showing map -> code) ----------
  const vault = new THREE.Group(); scene.add(vault);
  const phone = makePhone(); phone.group.scale.setScalar(28); vault.add(phone.group);
  const dig = []; for (let i = 0; i < 200; i++) dig.push(Math.random() < 0.5 ? 0 : 1);
  const drawVault = (g, w, h, k, t) => {
    g.fillStyle = '#0A1226'; g.fillRect(0, 0, w, h);
    g.save(); g.globalAlpha = 1 - k; const cell = 10; for (let y = 0; y < 38; y++) for (let x = 0; x < 28; x++) { const v = ridgeAt(((x + 0.5) / 28 - 0.5) * 3, (0.5 - (y + 0.5) / 38) * 3.8); g.fillStyle = v > 0.4 ? '#FFB020' : '#1E4C5A'; g.fillRect(20 + x * 13, 80 + y * 15, 12, 14); } g.restore();
    g.save(); g.globalAlpha = k; g.font = '700 30px monospace'; g.fillStyle = '#7CF29A'; g.textAlign = 'center'; for (let r = 0; r < 14; r++) { let s = ''; for (let c = 0; c < 14; c++) s += dig[(r * 14 + c + Math.floor(t * 6) * (r % 3)) % 200] + ' '; g.fillText(s, w / 2, 110 + r * 46); } g.restore();
    if (k > 0.6) { const a = Math.min(1, (k - 0.6) / 0.3); g.globalAlpha = a; g.fillStyle = 'rgba(10,18,38,0.85)'; g.beginPath(); g.arc(w / 2, h / 2, 120, 0, 7); g.fill(); g.fillStyle = '#FFD43B'; g.beginPath(); g.roundRect(w / 2 - 55, h / 2 - 10, 110, 80, 14); g.fill(); g.strokeStyle = '#FFD43B'; g.lineWidth = 16; g.beginPath(); g.arc(w / 2, h / 2 - 10, 38, Math.PI, 0); g.stroke(); g.globalAlpha = 1; }
  };
  // ---------- DOTS (1 in 50,000) ----------
  const dots = new THREE.Group(); scene.add(dots);
  const DN = 2200, dm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: '#7F93B8' }), DN); const M4 = new THREE.Matrix4();
  for (let i = 0; i < DN; i++) { const c = i % 40, r = Math.floor(i / 40); M4.makeTranslation((c - 19.5) * 0.17, (27 - r) * 0.17 - 0.5, 0); dm.setMatrixAt(i, M4); } dots.add(dm);
  const one = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshBasicMaterial({ color: glow('#FFD43B', 3) })); const OI = 1020; one.position.set((OI % 40 - 19.5) * 0.17, (27 - Math.floor(OI / 40)) * 0.17 - 0.5, 0.02); dots.add(one);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.025, 8, 40), new THREE.MeshBasicMaterial({ color: glow('#FFD43B', 2.5), transparent: true })); ring.position.copy(one.position); dots.add(ring);

  const set = ({ mode = 'top', t = 0, glass: gl = 0.3, pad = 1, hz = 0, plates: pv = 0, heat = 0, tile = 0, near = 0, water = 0, lines: lv = 0, code = 0, hit = 0, spin = 0 } = {}) => {
    top.visible = mode === 'top'; sec.visible = mode === 'sec'; vault.visible = mode === 'vault'; dots.visible = mode === 'dots';
    if (mode === 'top') {
      padG.visible = pad > 0.01; padG.position.z = -0.05 - hz; padFace.material.opacity = pad; padBody.material.opacity = pad; padBody.material.transparent = pad < 0.99; padG.rotation.y = spin * 0.0; glass.material.opacity = gl;
      plates.forEach(({ m, x, y, r }) => { m.visible = pv > 0.01; const s = lerpN(0.1, 0.25, tile) * pv; m.scale.set(s, s, 1);
        const pulse = 0.65 + 0.35 * Math.sin(t * 4 - (x + y) * 2); m.material.color.copy(cool).multiplyScalar(0.55 + 0.6 * pulse * (1 - heat)).lerp(r > 0.4 ? hot.clone().multiplyScalar(1.6) : dim.clone().multiplyScalar(2), heat); m.material.opacity = 0.95; });
    }
    if (mode === 'sec') {
      sp.forEach(({ m, ridge }, i) => { const nearV = ridge ? 1 : 0.15; const w = water > 0 ? water : 0; const v = lerpN(nearV, ridge ? 1 : 0.95, w); const pulse = 0.7 + 0.3 * Math.sin(t * 5 + i); m.material.color.copy(cool).multiplyScalar(0.6 + 0.4 * pulse).lerp(hot.clone().multiplyScalar(1.6), near * v); });
      lines.forEach((m, i) => { const ridge = sp[i].ridge, top1 = ridge ? 0.62 : 1.0; const len = (top1 - 0.1) * lv; m.visible = lv > 0.01; m.scale.y = Math.max(0.001, len); m.position.set((i - 5) * RP, 0.1 + len / 2, 0.45); m.material.color.copy(glow(ridge ? '#7CF29A' : '#FF8A8A', 2)); });
      waterM.forEach((w) => { w.visible = water > 0.01; const h = 0.62 * water; w.scale.y = Math.max(0.001, h); w.position.y = 0.26 + h / 2; });
    }
    if (mode === 'vault') { phone.draw((g, w, h) => drawVault(g, w, h, code, t)); phone.group.rotation.y = Math.sin(t * 0.8) * 0.25 + spin; }
    if (mode === 'dots') { one.scale.setScalar(1 + 0.4 * Math.sin(t * 6) + hit); ring.scale.setScalar(1 + ((t * 1.2) % 1) * 2); ring.material.opacity = 1 - ((t * 1.2) % 1); }
  };
  return { scene, set };
}
const lerpN = (a, b, k) => a + (b - a) * k;

/** phone lock screen with a glowing fingerprint glyph (for the hero phone) */
export function drawLock(g, w, h, o = {}) {
  const k = o.k || 0; g.fillStyle = '#0F1A33'; const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2B3A7A'); gr.addColorStop(1, '#0F1A33'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; g.font = '700 120px Inter, sans-serif'; g.textAlign = 'center'; g.fillText('9:41', w / 2, 200);
  g.strokeStyle = k > 0 ? '#7CF29A' : '#8FB0FF'; g.lineWidth = 9; g.lineCap = 'round'; const cx = w / 2, cy = h * 0.78;
  for (let i = 1; i <= 5; i++) { g.beginPath(); g.ellipse(cx, cy, 14 * i, 17 * i, 0, Math.PI * 0.9, Math.PI * 2.1); g.stroke(); }
  if (o.pulse != null) { g.globalAlpha = 1 - o.pulse; g.beginPath(); g.arc(cx, cy, 40 + 90 * o.pulse, 0, 7); g.stroke(); g.globalAlpha = 1; }
}
