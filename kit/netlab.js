// Net lab (Deep Dive tech kit): a router on top, a glass pipe winding down to a phone. Cyan BIT cubes stream down the pipe;
// past the middle they are packed 8 at a time into gold BYTE crates. A big "hero" byte (8 cubes -> crate) can fly in front of camera.
import * as THREE from 'three';
import { rbox, mesh } from './sdf.js';
import { makePhone } from './tech.js';

const std = (c, r = 0.5, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const glow = (hex, k = 3) => new THREE.Color(hex).multiplyScalar(k);
export const GOLD = '#FFC83D', CY = '#4FD1E8', GREEN = '#7CF29A';
const clamp01 = (v) => Math.max(0, Math.min(1, v)), sg = (t, a, b) => clamp01((t - a) / ((b - a) || 1e-6)), ease = (t) => 1 - Math.pow(1 - t, 3);
const PS = 20;

function drawDl(g, w, h, o) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16224F'); gr.addColorStop(1, '#0A1030'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.fillStyle = '#FFFFFF'; g.font = '800 52px Inter'; g.fillText('Downloading', w / 2, 150);
  g.fillStyle = '#9FB3D9'; g.font = '600 38px Inter'; g.fillText('movie.mp4  ·  1 GB', w / 2, 215);
  g.fillStyle = o.good ? '#7CF29A' : '#FFC83D'; g.font = '900 ' + (o.rate.length > 7 ? 84 : 100) + 'px Inter'; g.fillText(o.rate, w / 2, 350);
  g.fillStyle = '#9FB3D9'; g.font = '600 36px Inter'; g.fillText('download speed', w / 2, 410);
  g.strokeStyle = '#EAF0FF'; g.lineWidth = 8; g.beginPath(); g.roundRect(50, 480, 300, 36, 18); g.stroke();
  g.fillStyle = o.good ? '#51CF66' : '#4FD1E8'; g.beginPath(); g.roundRect(56, 486, Math.max(24, 288 * o.pct / 100), 24, 12); g.fill();
  g.fillStyle = '#9FB3D9'; g.font = '600 40px Inter'; g.fillText(`${Math.round(o.pct)}%`, w / 2, 600);
}

/** set({ t, bits 0..1 (stream density), pack 0..1 (bits become bytes past the middle), hero 0..1 (big byte assembles, -1 hidden), heroY, rate, pct, plan, good, spin }) */
export function netLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.5; scene.background = new THREE.Color('#0A1024');
  scene.add(new THREE.HemisphereLight('#8FB0F0', '#10142A', 0.9)); const sun = new THREE.DirectionalLight('#FFFFFF', 1.8); sun.position.set(3, 5, 9); scene.add(sun);
  const root = new THREE.Group(); scene.add(root);
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), std('#141C44', 0.95)); wall.position.z = -1.6; root.add(wall);
  // router
  const rt = new THREE.Group(); rt.position.set(0, 3.0, 0); root.add(rt);
  rt.add(new THREE.Mesh(mesh((p) => rbox(p, [0, 0, 0], [1.5, 0.38, 0.6], 0.16), [[-1.8, -0.7, -0.9], [1.8, 0.7, 0.9]], 0.06), std('#E8ECF6', 0.4, 0.05)));
  for (const [x, r] of [[-1.15, 0.28], [1.15, -0.28]]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.3, 10), std('#2A3142', 0.4, 0.4)); a.position.set(x, 0.85, -0.25); a.rotation.z = r; rt.add(a); }
  const dcv = document.createElement('canvas'); dcv.width = 480; dcv.height = 140; const dtex = new THREE.CanvasTexture(dcv); dtex.colorSpace = THREE.SRGBColorSpace;
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.55), new THREE.MeshBasicMaterial({ map: dtex, toneMapped: false })); disp.position.set(0, 0.02, 0.62); rt.add(disp);
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 8), new THREE.MeshBasicMaterial({ color: glow(GREEN, 2.5) })); l.position.set(-0.55 + i * 0.55, -0.27, 0.6); rt.add(l); }
  // pipe
  const curve = new THREE.CatmullRomCurve3([[0, 2.45, 0.2], [-1.3, 1.75, 0.4], [1.3, 1.05, 0.5], [-1.2, 0.45, 0.5], [0.5, 0.0, 0.3], [0, -0.25, 0.2]].map((a) => new THREE.Vector3(...a)));
  const pipe = new THREE.Mesh(new THREE.TubeGeometry(curve, 160, 0.24, 14, false), new THREE.MeshPhysicalMaterial({ color: '#9FD8FF', transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false }));
  root.add(pipe);
  // phone
  const ph = makePhone(); ph.group.scale.setScalar(PS); ph.group.position.set(0, -1.85, 0); root.add(ph.group);
  // bits
  const N = 44, bits = []; const bg = new THREE.BoxGeometry(0.17, 0.17, 0.17);
  for (let i = 0; i < N; i++) { const m = new THREE.Mesh(bg, new THREE.MeshBasicMaterial({ color: glow(CY, 2.4) })); root.add(m); bits.push(m); }
  // crates
  const crateGeo = (() => { const g = new THREE.BoxGeometry(0.78, 0.4, 0.4); return g; })();
  const M = 6, crates = [];
  const makeCrate = (sc = 1) => {
    const c = new THREE.Group();
    const fr = new THREE.LineSegments(new THREE.EdgesGeometry(crateGeo), new THREE.LineBasicMaterial({ color: glow(GOLD, 2.2) })); c.add(fr);
    const sh = new THREE.Mesh(crateGeo, new THREE.MeshBasicMaterial({ color: glow(GOLD, 1.2), transparent: true, opacity: 0.22, depthWrite: false })); c.add(sh);
    const cubes = []; for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), new THREE.MeshBasicMaterial({ color: glow(GOLD, 2.6) })); m.position.set(-0.27 + (k % 4) * 0.18, -0.09 + Math.floor(k / 4) * 0.18, 0); c.add(m); cubes.push(m); }
    c.scale.setScalar(sc); return { g: c, cubes, fr, sh };
  };
  for (let j = 0; j < M; j++) { const c = makeCrate(); root.add(c.g); crates.push(c); }
  // hero byte
  const hero = makeCrate(3.2); hero.cubes.forEach((m) => m.scale.setScalar(0.78)); hero.g.position.set(0, 0.6, 5.5); root.add(hero.g); hero.g.visible = false;
  const scat = hero.cubes.map((_, k) => new THREE.Vector3(Math.sin(k * 2.3) * 2.2, Math.cos(k * 1.7) * 1.6 + 0.4, Math.sin(k * 3.1) * 1.5));
  const dst = hero.cubes.map((m) => m.position.clone());

  const set = ({ t = 0, bits: bf = 1, pack = 0, hero: hk = -1, rate = '12.5 MB/s', pct = 40, plan = '100 Mbps', good = 0, spin = 0, heroY = 0.6, solo = 0 } = {}) => {
    root.rotation.y = spin;
    let g = dcv.getContext('2d'); g.fillStyle = '#05101E'; g.fillRect(0, 0, 480, 140); g.strokeStyle = '#2A3A63'; g.lineWidth = 6; g.strokeRect(3, 3, 474, 134);
    g.fillStyle = CY; g.font = '900 84px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(plan, 240, 74); dtex.needsUpdate = true;
    ph.draw((gg, w, h) => drawDl(gg, w, h, { rate, pct, good }));
    const cnt = Math.ceil(N * bf), sp = 0.16;
    bits.forEach((m, i) => { const u = (t * sp + i / N) % 1; m.visible = i < cnt; m.position.copy(curve.getPointAt(u)); m.rotation.set(u * 9, u * 6, 0);
      const s = pack > 0 ? 1 - sg(u, 0.4, 0.5) * pack : 1; m.scale.setScalar(Math.max(0.001, s)); if (s < 0.01) m.visible = false; });
    crates.forEach((c, j) => { const u = (t * sp + j / M) % 1; const s = pack > 0 ? sg(u, 0.42, 0.52) * pack : 0; c.g.visible = s > 0.01; if (!c.g.visible) return; c.g.position.copy(curve.getPointAt(Math.min(u, 0.995))); c.g.scale.setScalar(s * 0.95); c.g.rotation.set(0, 0.3, Math.sin(u * 20) * 0.2); });
    hero.g.visible = hk >= 0; if (hk >= 0) {
      hero.g.position.y = heroY; hero.g.rotation.y = 0.45 + hk * 0.5; hero.g.rotation.x = 0.1;
      hero.cubes.forEach((m, k) => { const a = ease(sg(hk, 0.04 + k * 0.05, 0.4 + k * 0.05)); m.position.lerpVectors(scat[k], dst[k], a); m.material.color.copy(glow(CY, 1.1)).lerp(glow(GOLD, 1.4), sg(hk, 0.7, 0.85)); });
      const fa = sg(hk, 0.75, 0.95); hero.fr.visible = hero.sh.visible = fa > 0; hero.sh.material.opacity = 0.22 * fa; hero.fr.material.color.copy(glow(GOLD, 2.2 * fa));
    }
    rt.visible = pipe.visible = ph.group.visible = !solo; if (solo) { bits.forEach((m) => (m.visible = false)); crates.forEach((c) => (c.g.visible = false)); }
    root.updateMatrixWorld(true);
  };
  return { scene, set, root, rt, ph, curve };
}
