// Deep Dive TECH kit: how a screen makes yellow. Phone with a yellow screen, a macro subpixel panel (R/G/B bars), and an "eye lab"
// (real yellow lamp vs red+green lamps, three cone bars that end up the same height).
import * as THREE from 'three';
import { makePhone } from './tech.js';

const std = (color, rough = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const eio = (x) => { x = cl(x); return x * x * (3 - 2 * x); };
const RGB = ['#FF3B4E', '#2EE66B', '#3D6BFF'];

/** phone on a dark stage showing a yellow wallpaper (sun). set({ t, spin, tilt }) */
export function yellowPhone(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.5; scene.background = new THREE.Color('#0A0E1C');
  const ph = makePhone(); const g = new THREE.Group(); g.add(ph.group); g.scale.setScalar(10.5); scene.add(g);
  ph.draw((c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#FFE45C'); gr.addColorStop(1, '#FFC61A'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#FFF6B0'; c.beginPath(); c.arc(w / 2, h * 0.42, 120, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#FFF6B0'; c.lineWidth = 14; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * 160, h * 0.42 + Math.sin(a) * 160); c.lineTo(w / 2 + Math.cos(a) * 205, h * 0.42 + Math.sin(a) * 205); c.stroke(); }
  });
  const key = new THREE.DirectionalLight('#FFF1D8', 3); key.position.set(3, 4, 6); scene.add(key); scene.add(new THREE.HemisphereLight('#7FA0E8', '#10142A', 0.9));
  const set = ({ t = 0, spin = 0, tilt = 0 } = {}) => { g.rotation.y = spin; g.rotation.x = tilt; g.position.y = Math.sin(t * 1.2) * 0.04; };
  return { scene, set, group: g };
}

export const PC = 7, PR = 5, PW = 1.0;   // pixel columns, rows, pixel pitch
/** macro view of screen pixels: each pixel = three bars (R, G, B). set({ t, r, g, b, solid, bloomK, only }) levels 0..1; solid = opacity of a flat yellow cover sheet */
export function pixelLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.15; scene.background = new THREE.Color('#05070F');
  const grp = new THREE.Group(); scene.add(grp);
  const W = PC * PW, Hh = PR * PW;
  const panel = new THREE.Mesh(new THREE.BoxGeometry(W + 0.4, Hh + 0.4, 0.2), std('#0B0D14', 0.8)); panel.position.z = -0.12; grp.add(panel);
  const bars = [[], [], []];
  const bw = 0.24, bh = 0.86, gap = 0.3;
  for (let r = 0; r < PR; r++) for (let c = 0; c < PC; c++) {
    const cx = (c - (PC - 1) / 2) * PW, cy = (r - (PR - 1) / 2) * PW;
    for (let k = 0; k < 3; k++) {
      const m = new THREE.MeshStandardMaterial({ color: '#10131C', roughness: 0.5, emissive: new THREE.Color(RGB[k]), emissiveIntensity: 0 });
      const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.12), m); b.position.set(cx + (k - 1) * gap, cy, 0); grp.add(b); bars[k].push(m);
    }
  }
  const cover = new THREE.Mesh(new THREE.PlaneGeometry(W + 0.4, Hh + 0.4), new THREE.MeshBasicMaterial({ color: '#FFD21F', transparent: true, opacity: 1, toneMapped: false, depthWrite: false }));
  cover.position.z = 0.2; grp.add(cover);
  // one highlighted pixel outline for close-ups (pixel 3,2)
  const key = new THREE.DirectionalLight('#FFFFFF', 0.6); key.position.set(0, 2, 6); scene.add(key);
  const lv = [0, 0, 0];
  const set = ({ t = 0, r = 1, g = 1, b = 0, solid = 0, pulse = 0 } = {}) => {
    const L = [r, g, b];
    for (let k = 0; k < 3; k++) bars[k].forEach((m, i) => { const w = 1 + pulse * 0.25 * Math.sin(t * 6 + i * 0.7); m.emissiveIntensity = L[k] * 1.5 * w; m.color.set(L[k] > 0.05 ? '#20242F' : '#10131C'); });
    cover.material.opacity = solid; cover.visible = solid > 0.01;
  };
  return { scene, set, grp };
}

/** eye lab: left = one real yellow lamp, right = red + green lamps; each lights three cone bars (R, G, B).
 *  set({ t, lampL, lampR, growL, growR, orb }) all 0..1 ; orb = glow of the "what you see" yellow orbs */
export function eyeLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.2; scene.background = new THREE.Color('#0A0E1C');
  const grp = new THREE.Group(); scene.add(grp);
  const base = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.16, 3), std('#161C33', 0.5)); base.position.y = -0.1; grp.add(base);
  const glowM = (hex, k = 3) => new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(k), toneMapped: false });
  const beamM = (hex) => new THREE.MeshBasicMaterial({ color: hex, transparent: true, opacity: 0.0, depthWrite: false, blending: THREE.AdditiveBlending });
  const groups = [-1.8, 1.8];
  const H = [2.4, 2.1, 0.1];   // cone responses: red, green, blue (same for both sides)
  const bars = groups.map((gx) => [0, 1, 2].map((k) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1, 0.6), new THREE.MeshStandardMaterial({ color: RGB[k], roughness: 0.4, emissive: new THREE.Color(RGB[k]), emissiveIntensity: 0.6 })); m.position.set(gx + (k - 1) * 0.85, 0, 0); grp.add(m); return m; }));
  // lamps
  const lampY = 5.0;
  const yl = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 16), glowM('#FFD21F', 1.6)); yl.position.set(groups[0], lampY, 0); grp.add(yl);
  const rl = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), glowM('#FF3B4E', 1.8)); rl.position.set(groups[1] - 0.6, lampY, 0); grp.add(rl);
  const gl = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 16), glowM('#2EE66B', 1.8)); gl.position.set(groups[1] + 0.6, lampY, 0); grp.add(gl);
  const beam = (x, hex, wTop = 0.25, wBot = 1.5) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(wTop, wBot, lampY - 2.9, 24, 1, true), beamM(hex)); m.position.set(x, 2.9 + (lampY - 2.9) / 2, 0); grp.add(m); return m; };
  const by = beam(groups[0], '#FFD21F', 0.3, 1.5), br = beam(groups[1] - 0.6, '#FF3B4E', 0.2, 0.9), bg = beam(groups[1] + 0.6, '#2EE66B', 0.2, 0.9);
  // "what you see" orbs above the bars
  const orbL = new THREE.Mesh(new THREE.SphereGeometry(0.6, 28, 20), glowM('#FFD21F', 1.5)); orbL.position.set(groups[0], 3.7, 0); grp.add(orbL);
  const orbR = orbL.clone(); orbR.material = glowM('#FFD21F', 1.5); orbR.position.x = groups[1]; grp.add(orbR);
  const key = new THREE.DirectionalLight('#FFFFFF', 1.6); key.position.set(2, 6, 8); scene.add(key); scene.add(new THREE.HemisphereLight('#7FA0E8', '#10142A', 0.7));
  const set = ({ t = 0, lampL = 0, lampR = 0, growL = 0, growR = 0, orb = 0 } = {}) => {
    yl.scale.setScalar(0.001 + lampL * (1 + 0.04 * Math.sin(t * 5))); rl.scale.setScalar(0.001 + lampR); gl.scale.setScalar(0.001 + lampR);
    by.material.opacity = lampL * 0.22; br.material.opacity = lampR * 0.2; bg.material.opacity = lampR * 0.2;
    [growL, growR].forEach((gv, i) => bars[i].forEach((m, k) => { const h = Math.max(0.001, H[k] * eio(gv)); m.scale.y = h; m.position.y = h / 2; }));
    orbL.scale.setScalar(0.001 + eio(orb)); orbR.scale.setScalar(0.001 + eio(orb));
  };
  return { scene, set, grp };
}
