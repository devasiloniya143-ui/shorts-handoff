// Deep Dive TECH kit: e-ink lab (glass capsules with black/white particles, electrode pads) and an e-reader stage.
import * as THREE from 'three';
import { makePhone } from './tech.js';

const std = (color, rough = 0.6, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: rough, ...extra });
const glow = (hex, k = 3) => new THREE.Color(hex).multiplyScalar(k);
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const eio = (x) => { x = cl(x); return x * x * (3 - 2 * x); };

export const COLS = 5, ROWS = 3, SP = 1.15, NP = 7;   // capsule grid, spacing, particles per colour
export const PAT = {
  mix: new Array(COLS * ROWS).fill(0.5),
  heart: [0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 0, 1, 0, 0],
  tee: [1, 1, 1, 1, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0],
};

/** the e-ink lab. set({ t, from, to, k, fld, hair, pads, float }) ; from/to = PAT arrays, k 0..1 = particles travelling from->to */
export function einkLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.2; scene.background = new THREE.Color('#0A0E1C');
  const grp = new THREE.Group(); scene.add(grp);
  const caps = [], pads = [], padMats = [];
  const shellGeo = new THREE.SphereGeometry(0.5, 28, 20);
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const x = (c - (COLS - 1) / 2) * SP, z = (r - (ROWS - 1) / 2) * SP;
    const s = new THREE.Mesh(shellGeo, new THREE.MeshPhysicalMaterial({ color: '#BFE9F5', transparent: true, opacity: 0.07, roughness: 0.2, clearcoat: 0, depthWrite: false }));
    s.position.set(x, 0, z); grp.add(s); caps.push({ x, z });
    const pm = new THREE.MeshStandardMaterial({ color: '#2B3350', roughness: 0.4, emissive: new THREE.Color('#000000') });
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.07, 0.8), pm); pad.position.set(x, -0.62, z); grp.add(pad); pads.push(pad); padMats.push(pm);
  }
  const discs = caps.map((cp) => { const d = new THREE.Mesh(new THREE.CircleGeometry(0.44, 24), new THREE.MeshBasicMaterial({ color: '#0A0A0E', transparent: true, opacity: 0 })); d.rotation.x = -Math.PI / 2; d.position.set(cp.x, 0.5, cp.z); grp.add(d); return d; });
  // top electrode: clear glass sheet
  const topW = COLS * SP + 0.3, topD = ROWS * SP + 0.3;
  const top = new THREE.Mesh(new THREE.BoxGeometry(topW, 0.05, topD), new THREE.MeshPhysicalMaterial({ color: '#CFEFFF', transparent: true, opacity: 0.05, roughness: 0.2, depthWrite: false }));
  top.position.y = 0.62; grp.add(top);
  const base = new THREE.Mesh(new THREE.BoxGeometry(topW, 0.12, topD), std('#161C33', 0.5)); base.position.y = -0.72; grp.add(base);
  // particles
  const n = caps.length * NP;
  const sph = new THREE.SphereGeometry(0.072, 14, 10);
  const whiteM = new THREE.InstancedMesh(sph, std('#D9DEE8', 0.5), n);
  const blackM = new THREE.InstancedMesh(sph, std('#050508', 0.45), n);
  grp.add(whiteM, blackM);
  const base2 = []; for (let i = 0; i < NP; i++) { const a = i * 2.39996, rr = 0.07 + 0.2 * Math.sqrt((i + 0.5) / NP); base2.push({ ox: Math.cos(a) * rr, oz: Math.sin(a) * rr, d: (i / NP) * 0.45, ph: i * 1.7 }); }
  // hair
  const hair = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 9, 24), std('#3B2A22', 0.7)); hair.rotation.z = Math.PI / 2; hair.position.set(0, 0, 1.9); hair.visible = false; grp.add(hair);
  // lights
  const key = new THREE.DirectionalLight('#FFFFFF', 2.2); key.position.set(3, 6, 5); scene.add(key); scene.add(new THREE.HemisphereLight('#7FA0E8', '#10142A', 0.5));
  const rim = new THREE.PointLight('#4FD1E8', 20, 12); rim.position.set(-3, 2, -3); scene.add(rim);
  const M = new THREE.Matrix4(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S1 = new THREE.Vector3(1, 1, 1);
  const set = ({ t = 0, from = PAT.mix, to = PAT.mix, k = 1, fld = 0, hair: hv = 0, shown = 1, pix = 0 } = {}) => {
    discs.forEach((d, ci) => { d.material.opacity = pix * 0.92; d.material.color.set(to[ci] > 0.5 ? '#0A0A0E' : '#E6E9F0'); });
    hair.visible = hv > 0.01; hair.position.z = 1.9 + (1 - hv) * 6;
    caps.forEach((cp, ci) => {
      const pa = from[ci], pb = to[ci];
      padMats[ci].emissive.set(fld > 0.01 ? (pb > 0.75 ? '#FF4D6A' : pb < 0.25 ? '#4FD1E8' : '#000000') : '#000000').multiplyScalar(fld * 0.7);
      for (let i = 0; i < NP; i++) {
        const b = base2[i], e = eio((k - b.d) / 0.55);
        for (const isBlack of [0, 1]) {
          const a0 = isBlack ? pa : 1 - pa, a1 = isBlack ? pb : 1 - pb, s = a0 + (a1 - a0) * e;   // 1 = top
          const mid = 1 - Math.abs(s - 0.5) * 2, free = mid * 0.9 + (a0 === 0.5 && a1 === 0.5 ? 0.0 : 0);
          const ty = -0.3 + 0.6 * s + (isBlack ? 0.03 : -0.0) * i * 0.3 * (s > 0.7 ? 1 : 0);
          const sw = 0.09 * free, ph = t * (1.6 + i * 0.13) + b.ph + (isBlack ? 1.3 : 0);
          const off = isBlack ? 0 : 0.5;
          P.set(cp.x + Math.cos(b.ph + off * 3) * (b.ox * 1.0 + sw * Math.sin(ph) * 1.4) * (isBlack ? 1 : -1) + (isBlack ? 0 : 0.0),
            ty + sw * Math.sin(ph * 1.3) * 1.6,
            cp.z + (b.oz + sw * Math.cos(ph) * 1.4) * (isBlack ? 1 : -1));
          // keep inside the sphere
          const lx = P.x - cp.x, lz = P.z - cp.z, rr = Math.hypot(lx, P.y, lz), lim = 0.41;
          if (rr > lim) { const f = lim / rr; P.set(cp.x + lx * f, P.y * f, cp.z + lz * f); }
          M.compose(P, Q, S1); (isBlack ? blackM : whiteM).setMatrixAt(ci * NP + i, M);
        }
      }
    });
    whiteM.instanceMatrix.needsUpdate = true; blackM.instanceMatrix.needsUpdate = true;
    grp.visible = shown > 0;
  };
  return { scene, set, grp };
}

/** e-reader on a dark stage. set({ t, page, spin, tilt }); page 0 = blank, 1 = text page, 2 = second page */
export function readerStage(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.5; scene.background = new THREE.Color('#0A0E1C');
  const ph = makePhone(); const g = new THREE.Group(); g.add(ph.group); g.scale.setScalar(10.5); scene.add(g);
  // flat e-reader bezel: thicker dark frame plate behind the phone screen
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.076, 0.1605, 0.001), std('#12141C', 0.5)); frame.position.z = 0.0043; ph.group.add(frame);
  ph.screen.position.z = 0.0051;
  const lines = [[0.9, 0.95, 0.7, 0.92, 0.5], [0.95, 0.85, 0.93, 0.6, 0.9, 0.4]];
  const drawPage = (page) => ph.draw((g2, w, h) => {
    g2.fillStyle = '#D9D6CB'; g2.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { g2.fillStyle = `rgba(90,85,70,${Math.random() * 0.05})`; g2.fillRect(Math.random() * w, Math.random() * h, 3, 3); }
    if (page === 0) return;
    g2.fillStyle = '#1B1B1B'; g2.font = '800 46px Georgia, serif'; g2.textAlign = 'left'; g2.textBaseline = 'middle';
    g2.fillText(page === 1 ? 'Chapter 1' : 'Chapter 2', 44, 86);
    const ls = page === 1 ? lines[0].concat(lines[1]) : lines[1].concat(lines[0]);
    g2.fillStyle = '#2A2A2A'; for (let i = 0; i < 17; i++) { const wv = ls[i % ls.length]; g2.fillRect(44, 170 + i * 42, (w - 88) * (i % 5 === 4 ? wv * 0.6 : wv), 14); }
    g2.fillStyle = '#555'; g2.font = '600 26px Georgia, serif'; g2.textAlign = 'center'; g2.fillText(page === 1 ? '12' : '13', w / 2, h - 36);
  });
  let cur = -1;
  const key = new THREE.DirectionalLight('#FFF1D8', 3); key.position.set(3, 4, 6); scene.add(key); scene.add(new THREE.HemisphereLight('#7FA0E8', '#10142A', 0.9));
  const set = ({ t = 0, page = 1, spin = 0, tilt = 0 } = {}) => { if (page !== cur) { drawPage(page); cur = page; } g.rotation.y = spin; g.rotation.x = tilt; g.position.y = Math.sin(t * 1.2) * 0.04; };
  return { scene, set, group: g };
}
