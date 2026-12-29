// Haptic lab (Deep Dive tech kit extension): big phone with a see-through body, a linear actuator inside
// (magnet weight on springs beside a copper coil), a fingertip and tap rings. English only.
import * as THREE from 'three';
import { makePhone } from './tech.js';

const std = (c, r = 0.5, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const glow = (hex, k = 3) => new THREE.Color(hex).multiplyScalar(k);
const PS = 22;
export const MOD = new THREE.Vector3(0, -0.95, 0.0);           // actuator centre (world, phone-scaled)

function drawHome(g, w, h) {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2B4A9A'); gr.addColorStop(1, '#10183A'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const cols = ['#FF6B6B', '#51CF66', '#FFD43B', '#4FD1E8', '#B197FC', '#FFA94D'];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) { g.fillStyle = cols[(r * 3 + c) % 6]; g.beginPath(); g.roundRect(48 + c * 112, 120 + r * 120, 84, 84, 20); g.fill(); }
  g.fillStyle = '#EAF0FF'; g.beginPath(); g.roundRect(60, 700, 280, 90, 45); g.fill(); g.fillStyle = '#10183A'; g.font = '800 40px Inter'; g.textAlign = 'center'; g.fillText('Tap', 200, 760);
}

/** set({ t, shell 0..1, dx (weight offset), coil 0..1, finger 0..1, ring 0..1, spin, mod 0..1, pull 0..1 }) */
export function hapticLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.45; scene.background = new THREE.Color('#0A1024');
  scene.add(new THREE.HemisphereLight('#8FB0F0', '#10142A', 1.0)); const sun = new THREE.DirectionalLight('#FFFFFF', 2.4); sun.position.set(3, 5, 8); scene.add(sun);
  const root = new THREE.Group(); scene.add(root);
  const ph = makePhone(); ph.group.scale.setScalar(PS); root.add(ph.group); ph.draw(drawHome);
  const body = ph.group.children[0]; body.material = body.material.clone(); body.material.transparent = true; body.material.depthWrite = false;
  const scr = ph.screen; scr.material.transparent = true;
  // actuator: coil (left) | weight (middle, slides) | spring -> wall (right)
  const mod = new THREE.Group(); mod.position.copy(MOD); root.add(mod);
  const box = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.52, 0.2), new THREE.MeshPhysicalMaterial({ color: '#9FB3D9', roughness: 0.2, metalness: 0.3, transparent: true, opacity: 0.14, depthWrite: false })); mod.add(box);
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.04, 0.2), std('#3A4260', 0.5, 0.4)); base.position.y = -0.28; mod.add(base);
  const coil = new THREE.Group(); coil.position.set(-0.55, -0.02, 0); mod.add(coil);
  const copper = std('#D9803A', 0.35, 0.8);
  for (let i = 0; i < 6; i++) { const tr = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.034, 10, 32), copper); tr.rotation.y = Math.PI / 2; tr.position.x = (i - 2.5) * 0.07; coil.add(tr); }
  const core = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 16), std('#6B7592', 0.4, 0.7)); core.rotation.z = Math.PI / 2; coil.add(core);
  const coilGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.5, 24, 1, true), new THREE.MeshBasicMaterial({ color: glow('#FFD43B', 1), transparent: true, opacity: 0, depthWrite: false })); coilGlow.rotation.z = Math.PI / 2; coil.add(coilGlow);
  const mass = new THREE.Group(); mass.position.set(0.0, -0.02, 0); mod.add(mass);
  const mA = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.36, 0.16), std('#E5484D', 0.35, 0.3)); mA.position.x = -0.1; mass.add(mA);
  const mB = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.36, 0.16), std('#4F8BFF', 0.35, 0.3)); mB.position.x = 0.1; mass.add(mB);
  const spring = (len) => { const pts = []; const n = 8; for (let i = 0; i <= n * 8; i++) { const u = i / (n * 8); pts.push(new THREE.Vector3(u * len, Math.sin(u * n * Math.PI * 2) * 0.07, Math.cos(u * n * Math.PI * 2) * 0.07)); } return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 200, 0.016, 6), std('#EAF0FF', 0.3, 0.8)); };
  const sp = spring(1); sp.position.set(0.2, -0.02, 0); mod.add(sp);
  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.4, 0.18), std('#3A4260', 0.5, 0.4)); wall.position.set(0.62, -0.02, 0); mod.add(wall);
  // finger
  const fing = new THREE.Group(); fing.scale.setScalar(0.55); root.add(fing);
  const tip = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 1.4, 8, 20), std('#E0A583', 0.55)); tip.rotation.x = -0.9; tip.position.set(0, 0.75, 0.75); fing.add(tip);
  // rings
  const rings = []; for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 48), new THREE.MeshBasicMaterial({ color: glow('#FFD43B', 1.6), transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false })); r.position.set(0, 0, 0.13); root.add(r); rings.push(r); }
  // field arrows (pull)
  const arrows = new THREE.Group(); mod.add(arrows); arrows.position.set(-0.3, -0.02, 0.12); const aM = new THREE.MeshBasicMaterial({ color: glow('#FFD43B', 2), transparent: true, opacity: 0, depthWrite: false });
  for (let i = 0; i < 3; i++) { const a = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.16, 12), aM); a.rotation.z = Math.PI / 2; a.position.set(i * 0.1, 0, 0); arrows.add(a); }
  const set = ({ t = 0, shell = 1, dx = 0, coil: cl = 0, finger = 0, ring = 0, spin = 0, mod: mv = 1, pull = 0 } = {}) => {
    root.rotation.y = spin;
    body.material.opacity = 0.12 + 0.88 * shell; scr.material.opacity = shell; scr.visible = shell > 0.3; ph.group.visible = true;
    mod.visible = mv > 0.01; mod.scale.setScalar(Math.max(mv, 0.001));
    mass.position.x = dx; sp.position.x = 0.2 + dx; sp.scale.x = Math.max(0.05, 0.6 - 0.2 - dx);
    coilGlow.material.opacity = 0.5 * cl * (0.7 + 0.3 * Math.sin(t * 25)); copper.emissive = new THREE.Color('#FF8A2A'); copper.emissiveIntensity = 1.6 * cl;
    aM.opacity = pull; arrows.position.x = -0.3 + dx * 0.5;
    fing.position.set(0.2, lerpN(-1.1, -1.9, finger), lerpN(0.7, 0.0, finger)); fing.visible = finger > 0.01;
    rings.forEach((r, i) => { const u = Math.max(0, ring * 3 - i * 0.5); const k = Math.min(1, u); r.position.set(0.2, -1.65, 0.12); r.scale.setScalar(0.2 + k * 0.8); r.material.opacity = ring > 0 ? (1 - k) * 0.9 : 0; });
    root.updateMatrixWorld(true);
  };
  const lerpN = (a, b, k) => a + (b - a) * k;
  return { scene, set, root, phone: ph, mod, mass, coil };
}
