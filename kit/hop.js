// Deep Dive TECH kit: HOP LAB. 79 Bluetooth channel tiles on a tilted board, a phone and an earbud above it,
// hopping "pairs" (each pair = a lit tile that jumps in its own pseudo-random order), a red Wi-Fi band, link beams.
import * as THREE from 'three';
import { makePhone } from './tech.js';

const std = (c, r = 0.5, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
export const PAIR_COL = ['#4FD1E8', '#FFD43B', '#FF6FB5', '#7CF29A', '#B58CFF'];
export const WIFI = (() => { const a = []; for (let i = 20; i < 40; i++) a.push(i); return a; })();
const N = 79, COLS = 10, PITCH = 0.52;
function lcgSeq(seed, skip) { let s = seed * 9301 + 49297, pool = []; for (let i = 0; i < N; i++) if (!skip || !WIFI.includes(i)) pool.push(i);
  for (let i = pool.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) & 0x7fffffff; const j = s % (i + 1); [pool[i], pool[j]] = [pool[j], pool[i]]; } return pool; }
const SEQ = [0, 1, 2, 3, 4].map((p) => lcgSeq(p + 3, false)), SEQC = [0, 1, 2, 3, 4].map((p) => lcgSeq(p + 3, true));
export const hopTile = (p, step, avoid) => { const q = avoid ? SEQC[p] : SEQ[p]; return q[((step % q.length) + q.length) % q.length]; };

export function hopLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.35; scene.background = new THREE.Color('#080C18');
  scene.add(new THREE.HemisphereLight('#7F9FE8', '#10142A', 0.9)); const key = new THREE.DirectionalLight('#FFFFFF', 1.6); key.position.set(2, 5, 8); scene.add(key);
  const board = new THREE.Group(); board.rotation.x = -0.5; board.position.y = 0.1; scene.add(board);
  const base = new THREE.Mesh(new THREE.BoxGeometry(COLS * PITCH + 0.35, 8 * PITCH + 0.35, 0.1), std('#0F1630', 0.6, 0.3)); base.position.set(0, 0, -0.1); board.add(base);
  const geo = new THREE.BoxGeometry(0.44, 0.44, 0.1), tiles = [];
  for (let i = 0; i < N; i++) { const c = i % COLS, r = Math.floor(i / COLS), m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#1A2548' }));
    m.position.set((c - (COLS - 1) / 2) * PITCH, (3.5 - r) * PITCH, 0); board.add(m); tiles.push(m); }
  // phone (left) and earbud (right), above the board
  const ph = makePhone(); ph.group.scale.setScalar(13); ph.group.position.set(-1.45, 2.8, 0.4); scene.add(ph.group);
  ph.draw((g, w, h) => { g.fillStyle = '#0B1330'; g.fillRect(0, 0, w, h); g.fillStyle = '#2F7BFF'; g.beginPath(); g.arc(w / 2, h * 0.42, 110, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '900 150px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('B', w / 2, h * 0.43);
    g.font = '800 46px Inter, sans-serif'; g.fillText('Bluetooth', w / 2, h * 0.7); });
  const bud = new THREE.Group(); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.46, 24, 18), std('#F2F4FA', 0.35, 0.1)); const st = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.7, 6, 14), std('#F2F4FA', 0.35, 0.1)); st.position.set(0.12, -0.55, 0); st.rotation.z = 0.12; bud.add(hd, st);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.04, 8, 24), new THREE.MeshBasicMaterial({ color: '#35F0A0' })); ring.position.z = 0.4; bud.add(ring);
  bud.position.set(1.45, 2.95, 0.4); scene.add(bud);
  // link beams
  const beams = [0, 1].map(() => { const m = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 8), new THREE.MeshBasicMaterial({ color: '#4FD1E8', transparent: true })); scene.add(m); return m; });
  const beam = (m, a, b, r, col, op) => { const d = b.clone().sub(a), len = d.length(); m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(r, len, r); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); m.material.color.set(col); m.material.opacity = op; m.visible = op > 0.02; };
  const dim = new THREE.Color('#1A2548'), red = new THREE.Color('#FF3B4A'), tmp = new THREE.Color();
  /** set({ t, rate hops/s, pairs 1..5, avoid, wifi 0..1, link 0..1, still (hold pair 0 on one tile), count (light the first n tiles in order, -1 = off), spin }) */
  const set = ({ t = 0, rate = 6, pairs = 1, avoid = false, wifi = 0, link = 1, still = false, count = -1, sync = 0, spin = 0, step0 = 0 } = {}) => {
    board.rotation.y = spin * 0.25; bud.rotation.y = t * 0.8;
    const col = tiles.map((_, i) => { tmp.copy(dim); if (WIFI.includes(i) && wifi > 0) tmp.lerp(red, 0.75 * wifi * (0.85 + 0.15 * Math.sin(t * 9 + i))); return tmp.clone(); });
    const hgt = new Array(N).fill(0);
    if (count >= 0) for (let i = 0; i < Math.min(N, Math.floor(count)); i++) { col[i].set('#4FD1E8').multiplyScalar(0.8); hgt[i] = 0.25; }
    let lit0 = -1;
    for (let p = 0; p < Math.min(5, Math.ceil(pairs)); p++) {
      const w = Math.min(1, pairs - p); if (w <= 0) continue;
      const step = Math.floor(t * rate + p * 2.7) + step0, idx = still && p === 0 ? hopTile(0, 0, avoid) : hopTile(p, step, avoid);
      for (let tr = 3; tr >= 0; tr--) { if (rate > 14 || (still && p === 0)) { if (tr) continue; } const k = still && p === 0 ? 0 : step - tr, j = still && p === 0 ? idx : hopTile(p, k, avoid), f = tr === 0 ? 1 : 0.5 / tr;
        col[j].lerp(new THREE.Color(PAIR_COL[p]).multiplyScalar(tr === 0 ? 2.6 : 1.4), f * w); hgt[j] = Math.max(hgt[j], (tr === 0 ? 1.8 : 0.6) * w); }
      if (p === 0) lit0 = idx;
    }
    tiles.forEach((m, i) => { m.material.color.copy(col[i]); const hv = hgt[i]; m.scale.z = 1 + hv * 5; m.position.z = 0.05 * m.scale.z - 0.0; });
    const L = lit0 >= 0 ? tiles[lit0].localToWorld(new THREE.Vector3(0, 0, 0.12 * tiles[lit0].scale.z)) : null;
    const pPos = ph.group.position.clone().add(new THREE.Vector3(0.1, -1.0, 0)), bPos = bud.position.clone().add(new THREE.Vector3(0, -0.5, 0));
    board.updateMatrixWorld(true);
    if (L && link > 0) { const c = PAIR_COL[0]; beam(beams[0], pPos, L, 0.035, c, 0.85 * link); beam(beams[1], bPos, L, 0.035, c, 0.85 * link); } else { beams.forEach((b) => (b.visible = false)); }
    ring.material.color.set(sync > 0 ? '#8CFFD0' : '#35F0A0');
    return { lit: lit0 };
  };
  const tileWorld = (i) => { board.updateMatrixWorld(true); return tiles[i].localToWorld(new THREE.Vector3(0, 0, 0)); };
  return { scene, set, tileWorld, phone: ph.group, bud, board };
}
