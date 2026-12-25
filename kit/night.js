// Night-mode lab (Deep Dive tech kit extension): a big phone, a night street photo made of many noisy frames, loose photo cards,
// photons flying into the camera lens. English text only.
import * as THREE from 'three';
import { makePhone } from './tech.js';

const std = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const glow = (hex, k = 3) => new THREE.Color(hex).multiplyScalar(k);
export const PS = 22, SW = 1.474, SH = 3.234, NW = 200, NH = 440, NF = 10, SIGMA = 20, EXPO = 0.25;
export const LENS = new THREE.Vector3(-0.42, 1.15, -0.13);
const rng = (seed) => { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };
const gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.2831853 * r());

/** the real night street (what the scene really looks like), painted at w x h */
export function drawScene(g, w, h) {
  const sk = g.createLinearGradient(0, 0, 0, h * 0.62); sk.addColorStop(0, '#16296B'); sk.addColorStop(1, '#4A6BC0'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
  g.fillStyle = '#FFF3C4'; g.beginPath(); g.arc(0.72 * w, 0.14 * h, 0.075 * w, 0, 7); g.fill();
  g.fillStyle = '#2B3F7A'; g.beginPath(); g.moveTo(0, 0.6 * h); g.lineTo(0.3 * w, 0.46 * h); g.lineTo(0.62 * w, 0.58 * h); g.lineTo(0.85 * w, 0.48 * h); g.lineTo(w, 0.58 * h); g.lineTo(w, 0.64 * h); g.lineTo(0, 0.64 * h); g.fill();
  g.fillStyle = '#7B5B8A'; g.fillRect(0.1 * w, 0.46 * h, 0.5 * w, 0.2 * h);                    // house
  g.fillStyle = '#B5524F'; g.beginPath(); g.moveTo(0.06 * w, 0.46 * h); g.lineTo(0.35 * w, 0.37 * h); g.lineTo(0.64 * w, 0.46 * h); g.fill();
  g.fillStyle = '#FFD05A'; for (const [x, y] of [[0.16, 0.5], [0.34, 0.5], [0.46, 0.5]]) g.fillRect(x * w, y * h, 0.1 * w, 0.07 * h);
  g.fillStyle = '#3B2A33'; g.fillRect(0.28 * w, 0.58 * h, 0.1 * w, 0.08 * h);
  g.fillStyle = '#5A3B2E'; g.fillRect(0.88 * w, 0.5 * h, 0.04 * w, 0.17 * h); g.fillStyle = '#3E9A6C'; g.beginPath(); g.arc(0.9 * w, 0.46 * h, 0.1 * w, 0, 7); g.fill();   // tree
  g.fillStyle = '#C8CCDA'; g.fillRect(0.74 * w, 0.4 * h, 0.018 * w, 0.27 * h);              // lamp post
  const lg = g.createRadialGradient(0.75 * w, 0.4 * h, 0, 0.75 * w, 0.4 * h, 0.2 * w); lg.addColorStop(0, 'rgba(255,240,170,1)'); lg.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = lg; g.fillRect(0.5 * w, 0.2 * h, 0.5 * w, 0.4 * h);
  g.fillStyle = '#4C5A58'; g.fillRect(0, 0.66 * h, w, 0.34 * h); g.fillStyle = '#6E7A78'; g.fillRect(0, 0.66 * h, w, 0.03 * h);
  g.fillStyle = '#E8E4C8'; for (let i = 0; i < 5; i++) g.fillRect(0.46 * w, (0.74 + i * 0.05) * h, 0.08 * w, 0.025 * h);
}

/** the camera app on the phone screen, painted over the photo */
function drawUI(g, w, h, o) {
  g.fillStyle = 'rgba(0,0,0,0.55)'; g.beginPath(); g.roundRect(w / 2 - 120, 38, 240, 64, 32); g.fill();
  g.fillStyle = '#FFD43B'; g.font = '800 34px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('NIGHT MODE', w / 2, 72);
  g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(0, h - 170, w, 170);
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h - 85, 52, 0, 7); g.stroke(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(w / 2, h - 85, 38, 0, 7); g.fill();
}

export function nightLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.4; scene.background = new THREE.Color('#080D20');
  scene.add(new THREE.HemisphereLight('#8FB0F0', '#10142A', 1.0)); const sun = new THREE.DirectionalLight('#FFFFFF', 2.4); sun.position.set(3, 5, 8); scene.add(sun);
  // scene pixels + noise fields
  const base = document.createElement('canvas'); base.width = NW; base.height = NH; drawScene(base.getContext('2d'), NW, NH);
  const bd = base.getContext('2d').getImageData(0, 0, NW, NH).data, NP = NW * NH;
  const noise = []; for (let f = 0; f < NF; f++) { const r = rng(1234 + f * 77), a = new Float32Array(NP * 3); for (let i = 0; i < a.length; i++) a[i] = gauss(r) * SIGMA; noise.push(a); }
  const off = document.createElement('canvas'); off.width = NW; off.height = NH; const og = off.getContext('2d'), img = og.createImageData(NW, NH);
  const fill = (n, gain, cardMode = false) => {
    const nn = Math.max(0, Math.min(NF, Math.round(n)));
    for (let p = 0; p < NP; p++) for (let c = 0; c < 3; c++) {
      let s = 0; for (let f = 0; f < nn; f++) s += noise[f][p * 3 + c]; const nz = nn ? s / nn : 0;
      const v = (bd[p * 4 + c] * EXPO + nz) * gain; img.data[p * 4 + c] = v < 0 ? 0 : v > 255 ? 255 : v;
    }
    for (let p = 0; p < NP; p++) img.data[p * 4 + 3] = 255; og.putImageData(img, 0, 0);
  };
  const root = new THREE.Group(); scene.add(root);
  const ph = makePhone(); ph.group.scale.setScalar(PS); root.add(ph.group);
  // lens module on the back
  const lens = new THREE.Group(); lens.position.copy(LENS); root.add(lens);
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.62, 0.06), std('#05070E', 0.3, 0.3)); lens.add(plate);
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.08, 28), std('#1A2236', 0.3, 0.6)); ring.rotation.x = Math.PI / 2; ring.position.z = -0.05; lens.add(ring);
  const glassM = new THREE.MeshBasicMaterial({ color: glow('#35D6F0', 0.8) }); const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.09, 24), glassM); glass.rotation.x = Math.PI / 2; glass.position.z = -0.055; lens.add(glass);
  // photons
  const NPH = 28, ph3 = [], pr = rng(99);
  for (let i = 0; i < NPH; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: glow('#FFE066', 2.6), transparent: true })); m.userData = { a: pr(), b: pr(), c: pr() }; root.add(m); ph3.push(m); }
  // cards
  const cards = [], cm = [];
  for (let f = 0; f < NF; f++) {
    const c = document.createElement('canvas'); c.width = NW; c.height = NH; const g = c.getContext('2d'), im = g.createImageData(NW, NH);
    for (let p = 0; p < NP; p++) { for (let k = 0; k < 3; k++) { const v = (bd[p * 4 + k] * EXPO + noise[f][p * 3 + k]) * 1.7; im.data[p * 4 + k] = v < 0 ? 0 : v > 255 ? 255 : v; } im.data[p * 4 + 3] = 255; }
    g.putImageData(im, 0, 0);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    const grp = new THREE.Group(); scene.add(grp);
    const fr = new THREE.Mesh(new THREE.PlaneGeometry(SW + 0.12, SH + 0.12), new THREE.MeshBasicMaterial({ color: '#6A7494', side: THREE.DoubleSide })); fr.position.z = -0.004; grp.add(fr);
    const im3 = new THREE.Mesh(new THREE.PlaneGeometry(SW, SH), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide })); grp.add(im3);
    // markers: red = grain specks (different on each card), cyan = real things (same on each card)
    const reds = [], cyans = [], r = rng(500 + f * 31);
    for (let j = 0; j < 3; j++) { const m = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.23, 28), new THREE.MeshBasicMaterial({ color: glow('#FF5A6E', 1.2), transparent: true, side: THREE.DoubleSide })); m.position.set((r() - 0.5) * SW * 0.8, (r() - 0.5) * SH * 0.8, 0.01); m.visible = false; grp.add(m); reds.push(m); }
    for (const [u, v] of [[0.72, 0.14], [0.34, 0.5 + 0.035], [0.75, 0.4]]) { const m = new THREE.Mesh(new THREE.RingGeometry(0.17, 0.23, 28), new THREE.MeshBasicMaterial({ color: glow('#4FD1E8', 1.2), transparent: true, side: THREE.DoubleSide })); m.position.set((u - 0.5) * SW, (0.5 - v) * SH, 0.01); m.visible = false; grp.add(m); cyans.push(m); }
    grp.userData = { reds, cyans }; grp.visible = false; cards.push(grp);
  }
  const markers = (red, cyan) => cards.forEach((c) => { c.userData.reds.forEach((m) => { m.visible = red > 0.01; m.material.opacity = red; }); c.userData.cyans.forEach((m) => { m.visible = cyan > 0.01; m.material.opacity = cyan; }); });
  /** set({ t, n (frames merged on screen, 0 = none), gain, blur px, spin, phone (visible), lens 0..1 glow, photons 0..1 (share shown) }) */
  const set = ({ t = 0, n = 1, gain = 1, blur = 0, spin = 0, phone = true, lensGlow = 0, photons = 0 } = {}) => {
    root.rotation.y = spin; ph.group.visible = phone; lens.visible = phone;
    fill(n, gain);
    ph.draw((g, w, h) => { g.save(); if (blur) g.filter = `blur(${blur}px)`; g.imageSmoothingEnabled = true; g.drawImage(off, 0, 0, w, h); g.restore(); drawUI(g, w, h); });
    glassM.color.copy(glow('#35D6F0', 0.8 + 3 * lensGlow));
    const nv = Math.ceil(photons * NPH);
    ph3.forEach((m, i) => { const u = (t * 0.55 + m.userData.c + i / NPH) % 1; m.visible = phone && i < nv; m.position.set(LENS.x + (m.userData.a - 0.5) * 1.6 * (1 - u * 0.85), LENS.y + (m.userData.b - 0.5) * 1.6 * (1 - u * 0.85), -7 + 6.8 * u); m.material.opacity = Math.min(1, u * 5); m.scale.setScalar(1.2 - 0.5 * u); });
    root.updateMatrixWorld(true);
  };
  return { scene, set, root, phone: ph, cards, markers, lens };
}
