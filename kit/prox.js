// Proximity lab (Deep Dive tech kit extension): big phone, infrared LED + light sensor at the top, a cheek, pulses of invisible light.
import * as THREE from 'three';
import { makePhone } from './tech.js';

const std = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const glow = (hex, k = 3) => new THREE.Color(hex).multiplyScalar(k);
const PS = 22;                                   // phone scale: 1 unit = 1/22 of a phone-metre
export const LED = new THREE.Vector3(-0.3, 1.54, 0.13), SENS = new THREE.Vector3(0.3, 1.54, 0.13);

/** call screen painted on the phone (English only). k = 0..1 brightness */
export function drawCall(g, w, h, o = {}) {
  const k = o.k ?? 1; g.fillStyle = '#0B1330'; g.fillRect(0, 0, w, h);
  if (k > 0.01) {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2B4A9A'); gr.addColorStop(1, '#10183A'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#7FA6FF'; g.beginPath(); g.arc(w / 2, 270, 90, 0, 7); g.fill(); g.fillStyle = '#EAF0FF'; g.beginPath(); g.arc(w / 2, 245, 32, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2, 330, 58, 36, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#FFFFFF'; g.font = '800 54px Inter'; g.textAlign = 'center'; g.fillText('On call', w / 2, 470); g.font = '600 40px Inter'; g.fillStyle = '#B9C8F5'; g.fillText('00:12', w / 2, 530);
    const bs = [['#FF6B6B', 0], ['#51CF66', 1], ['#FFD43B', 2]]; for (const [c, i] of bs) { g.fillStyle = c; g.beginPath(); g.arc(90 + i * 110, 700, 44, 0, 7); g.fill(); }
    g.fillStyle = '#FFFFFF'; for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) { g.globalAlpha = 0.25; g.beginPath(); g.arc(90 + c * 110, 790 + r * 90, 36, 0, 7); g.fill(); g.globalAlpha = 1; }
  }
  g.fillStyle = `rgba(0,0,0,${1 - k})`; g.fillRect(0, 0, w, h);
}

/** the proximity lab. set({ t, cz (distance of cheek surface from the phone, 99 = no cheek), screen 0..1, led 0..1, beams 0..1, sensor 0..1, spin, zoom }) */
export function proxLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.4; scene.background = new THREE.Color('#0A1024');
  scene.add(new THREE.HemisphereLight('#8FB0F0', '#10142A', 1.0)); const sun = new THREE.DirectionalLight('#FFFFFF', 2.4); sun.position.set(3, 5, 8); scene.add(sun);
  const root = new THREE.Group(); scene.add(root);
  const ph = makePhone(); ph.group.scale.setScalar(PS); root.add(ph.group);
  // LED + sensor windows on the top bezel
  const win = (p, col) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.05), std('#05070E', 0.3, 0.2)); m.position.copy(p); m.position.z += 0.02; root.add(m); };
  win(LED); win(SENS);
  const ledM = new THREE.Mesh(new THREE.SphereGeometry(0.075, 20, 14), new THREE.MeshBasicMaterial({ color: glow('#FF2D6F', 2.5) })); ledM.position.copy(LED); ledM.position.z += 0.07; root.add(ledM);
  const senM = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.06), new THREE.MeshBasicMaterial({ color: glow('#35D6F0', 1.2) })); senM.position.copy(SENS); senM.position.z += 0.06; root.add(senM);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.22, 18, 12), new THREE.MeshBasicMaterial({ color: '#FF2D6F', transparent: true, opacity: 0.25, depthWrite: false })); halo.position.copy(ledM.position); root.add(halo);
  const shalo = new THREE.Mesh(new THREE.SphereGeometry(0.24, 18, 12), new THREE.MeshBasicMaterial({ color: '#35D6F0', transparent: true, opacity: 0, depthWrite: false })); shalo.position.copy(senM.position); root.add(shalo);
  // cheek
  const cheek = new THREE.Group(); root.add(cheek);
  const skin = new THREE.Mesh(new THREE.SphereGeometry(1.3, 48, 36), std('#E0A583', 0.55)); skin.scale.set(1.2, 1.5, 1); cheek.add(skin);
  const ear = new THREE.Mesh(new THREE.SphereGeometry(0.45, 24, 18), std('#D79877', 0.6)); ear.scale.set(0.35, 1.0, 0.8); ear.position.set(1.5, 0.3, 0.3); cheek.add(ear);
  // pulses
  const N = 10, pulses = [], rets = [];
  for (let i = 0; i < N; i++) {
    const a = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: glow('#FF2D6F', 2.6), transparent: true })); a.scale.set(1, 1, 2.2); root.add(a); pulses.push(a);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), new THREE.MeshBasicMaterial({ color: glow('#FF8FB5', 2.6), transparent: true })); b.scale.set(1, 1, 2.2); root.add(b); rets.push(b);
  }
  const set = ({ t = 0, cz = 99, screen = 1, led = 1, beams = 1, sensor = 0, spin = 0, call = true } = {}) => {
    root.rotation.y = spin;
    ph.draw((g, w, h) => drawCall(g, w, h, { k: screen }));
    const hit = cz < 20; cheek.visible = cz < 30; cheek.position.set(0, 0.7, cz + 1.3); skin.position.z = 0; ear.visible = true;
    const zEnd = hit ? cz : 7; const H = new THREE.Vector3(0, 1.54, cz);
    const pulse = 0.7 + 0.3 * Math.sin(t * 9);
    ledM.material.color.copy(glow('#FF2D6F', 2.5 * led * pulse)); halo.material.opacity = 0.28 * led * pulse; halo.scale.setScalar(1 + 0.3 * pulse);
    senM.material.color.copy(glow('#35D6F0', 1.2 + 4 * sensor)); shalo.material.opacity = 0.5 * sensor; shalo.scale.setScalar(1 + 0.5 * sensor * (0.5 + 0.5 * Math.sin(t * 12)));
    for (let i = 0; i < N; i++) {
      const u = ((t * 0.75 + i / N) % 1);
      const a = pulses[i], b = rets[i];
      if (hit) { const p = Math.min(1, u * 2); a.visible = u < 0.5 && beams > 0; a.position.lerpVectors(LED, H, p); a.scale.set(1, 1, 2.2); a.material.opacity = beams; b.visible = u >= 0.5 && beams > 0; b.position.lerpVectors(H, SENS, (u - 0.5) * 2); b.material.opacity = beams; }
      else { a.visible = beams > 0; a.position.set(LED.x * (1 - u * 0.4), LED.y + u * 0.35, LED.z + u * zEnd); a.material.opacity = beams * (1 - u); b.visible = false; }
    }
    root.updateMatrixWorld(true);
  };
  return { scene, set, root, phone: ph, LED, SENS };
}
