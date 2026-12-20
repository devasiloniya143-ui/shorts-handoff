// IR lab (Deep Dive tech kit extension): a TV remote with an infrared LED, a TV with a sensor, coded pulse trains, phones showing a camera view.
import * as THREE from 'three';
import { rbox, mesh } from './sdf.js';
import { makePhone } from './tech.js';

const std = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const glow = (hex, k = 3) => new THREE.Color(hex).multiplyScalar(k);
export const TIP = new THREE.Vector3(0, 0, 0.0);              // remote group origin = its tip (LED), remote points up (+y)
export const RPOS = new THREE.Vector3(0, -3.4, 0);
export const SENS = new THREE.Vector3(-0.9, 2.1, 0.2);        // TV sensor window (world)
export const LEDW = RPOS.clone().add(new THREE.Vector3(0, 0.02, 0.03));

/** camera-app view painted on a phone screen. k = purple glow 0..1 at the remote's tip */
export function drawCam(g, w, h, o = {}) {
  const k = o.k ?? 0;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1A2132'); gr.addColorStop(1, '#0B0D14'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2B3247'; g.beginPath(); g.roundRect(140, 330, 120, 420, 26); g.fill();                    // the remote in the picture
  for (let i = 0; i < 6; i++) { g.fillStyle = i === 0 ? '#7A2A33' : '#4A536E'; g.beginPath(); g.arc(200, 420 + i * 52, 14, 0, 7); g.fill(); }
  g.fillStyle = '#3A425C'; g.beginPath(); g.arc(200, 335, 14, 0, 7); g.fill();
  if (k > 0.01) {
    const r = 40 + 150 * k, rg = g.createRadialGradient(200, 335, 4, 200, 335, r);
    rg.addColorStop(0, `rgba(255,255,255,${0.95 * k})`); rg.addColorStop(0.25, `rgba(214,150,255,${0.9 * k})`); rg.addColorStop(1, 'rgba(150,80,255,0)');
    g.fillStyle = rg; g.fillRect(0, 100, w, 480);
  }
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(0, 0, w, 70); g.fillStyle = '#FFFFFF'; g.font = '700 34px Inter, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Camera', w / 2, 36);
  g.strokeStyle = '#FFFFFF'; g.lineWidth = 8; g.beginPath(); g.arc(200, 815, 36, 0, 7); g.stroke(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(200, 815, 26, 0, 7); g.fill();
  if (o.dim) { g.fillStyle = `rgba(0,0,0,${o.dim})`; g.fillRect(0, 0, w, h); }
}
/** TV picture: a volume bar. vol 0..1 */
function drawTV(g, w, h, o = {}) {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#26406E'); gr.addColorStop(1, '#14203F'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#FFD43B'; g.beginPath(); g.arc(w * 0.72, h * 0.3, 46, 0, 7); g.fill(); g.fillStyle = '#3C6B52'; g.beginPath(); g.moveTo(0, h); g.lineTo(w * 0.3, h * 0.55); g.lineTo(w * 0.6, h); g.fill();
  if (o.bar > 0) { g.globalAlpha = o.bar; g.fillStyle = 'rgba(0,0,0,0.6)'; g.beginPath(); g.roundRect(w * 0.1, h * 0.8, w * 0.8, 46, 20); g.fill(); g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(w * 0.13, h * 0.8 + 14, w * 0.74 * (o.vol ?? 0.5), 18, 9); g.fill(); g.globalAlpha = 1; }
}
export const PATS = { A: [1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 0], B: [1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 0, 0, 1, 0] };

export function irLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.4; scene.background = new THREE.Color('#0A1024');
  scene.add(new THREE.HemisphereLight('#8FB0F0', '#10142A', 1.0)); const sun = new THREE.DirectionalLight('#FFFFFF', 2.4); sun.position.set(3, 5, 8); scene.add(sun);
  const root = new THREE.Group(); scene.add(root);
  // remote
  const rem = new THREE.Group(); rem.position.copy(RPOS); root.add(rem);
  const body = new THREE.Mesh(mesh((p) => rbox(p, [0, 0, 0], [0.5, 2.05, 0.2], 0.16), [[-0.8, -2.4, -0.5], [0.8, 2.4, 0.5]], 0.05), std('#1C2236', 0.35, 0.3)); body.position.y = -2.05; rem.add(body);
  const btns = [];
  for (let i = 0; i < 9; i++) { const c = i === 0 ? '#C23A48' : i === 1 ? '#3B7BE0' : '#59627E'; const b = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.08, 20), std(c, 0.5)); b.rotation.x = Math.PI / 2; b.position.set(i % 2 ? 0.2 : -0.2, -0.75 - Math.floor(i / 2) * 0.55 + (i === 0 ? 0.3 : 0), 0.2); if (i === 0) b.position.set(0, -0.55, 0.2); rem.add(b); btns.push(b); }
  const ledM = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshStandardMaterial({ color: '#3B1A22', roughness: 0.4, emissive: '#000000' })); ledM.position.set(0, -0.04, 0.02); ledM.scale.set(1, 0.7, 1); rem.add(ledM);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(0.26, 18, 12), new THREE.MeshBasicMaterial({ color: '#C987FF', transparent: true, opacity: 0, depthWrite: false })); halo.position.copy(ledM.position); rem.add(halo);
  // TV
  const tv = new THREE.Group(); tv.position.set(1.5, 3.7, 0); root.add(tv);
  tv.add(new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.3, 0.32), std('#0F1219', 0.4, 0.4)));
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 340; const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.76), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: '#D8D8D8' })); scr.position.set(0, 0.07, 0.165); tv.add(scr);
  const stand = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.18, 0.5), std('#0F1219', 0.4, 0.4)); stand.position.set(0, -1.75, 0); tv.add(stand);
  const sen = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.05), new THREE.MeshBasicMaterial({ color: glow('#35D6F0', 0.8) })); sen.position.copy(SENS); root.add(sen);
  const shalo = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), new THREE.MeshBasicMaterial({ color: '#35D6F0', transparent: true, opacity: 0, depthWrite: false })); shalo.position.copy(SENS); root.add(shalo);
  // pulse train (a barcode of IR flashes flying from the LED to the TV)
  const beam = new THREE.Group(); root.add(beam); const NS = 24, pulses = [];
  for (let i = 0; i < NS; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), new THREE.MeshBasicMaterial({ color: glow('#FF5FA2', 2.6), transparent: true })); m.scale.set(1, 1, 2.6); beam.add(m); pulses.push(m); }
  beam.position.copy(LEDW); beam.lookAt(SENS); const BL = LEDW.distanceTo(SENS);
  // phones
  const mk = () => { const p = makePhone(); p.group.scale.setScalar(22); root.add(p.group); return p; };
  const pA = mk(), pB = mk();
  const set = ({ t = 0, press = 0, vis = 0, beams = 0, pat = 'A', sensor = 0, bar = 0, vol = 0.5, A = null, B = null, spin = 0 } = {}) => {
    root.rotation.y = spin;
    btns.forEach((b, i) => { b.material.emissive?.set('#000000'); b.position.z = 0.2; }); if (press > 0) { const b = btns[3]; b.material.emissive.set(glow('#FFFFFF', 0.9 * press)); b.position.z = 0.2 - 0.05 * press; }
    const fl = 0.55 + 0.45 * Math.sin(t * 40); const v = vis * (press > 0 ? 0.6 + 0.4 * fl : 0.15);
    ledM.material.emissive.set(glow('#C987FF', 2.2 * v)); halo.material.opacity = 0.3 * v; halo.scale.setScalar(1 + 0.4 * v);
    sen.material.color.copy(glow('#35D6F0', 0.8 + 3 * sensor)); shalo.material.opacity = 0.5 * sensor; shalo.scale.setScalar(1 + 0.5 * sensor * (0.5 + 0.5 * Math.sin(t * 14)));
    const P = PATS[pat] || PATS.A;
    for (let i = 0; i < NS; i++) { const u = (i / NS + t * 0.45) % 1; const on = P[i % P.length] && beams > 0; const m = pulses[i]; m.visible = !!on; m.position.set(0, 0, u * BL); m.material.opacity = beams * Math.min(1, u * 6, (1 - u) * 6); }
    cv.getContext('2d'); drawTV(cv.getContext('2d'), cv.width, cv.height, { bar, vol }); tex.needsUpdate = true;
    for (const [ph, o] of [[pA, A], [pB, B]]) { ph.group.visible = !!o; if (o) { ph.group.position.set(o.x, o.y, o.z); ph.group.rotation.set(0, o.ry ?? 0, 0); ph.group.scale.setScalar(o.s ?? 22); ph.draw((g, w, h) => drawCam(g, w, h, { k: o.k ?? 0, dim: o.dim })); } }
    root.updateMatrixWorld(true);
  };
  return { scene, set, root, rem, LEDW, SENS };
}
