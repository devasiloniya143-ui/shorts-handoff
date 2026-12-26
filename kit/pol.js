// Polarization lab (Deep Dive tech kit extension): a phone whose screen has a filter, a pair of sunglasses, light waves, an eye.
// hookScene(E): phone seen through sunglasses lenses (the lens gets darker as the phone turns).  polLab(E): wave lab along the x axis.
import * as THREE from 'three';
import { makePhone } from './tech.js';

const glow = (hex, k = 3) => new THREE.Color(hex).multiplyScalar(k);
const std = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const dir = (a) => new THREE.Vector2(Math.cos(a), Math.sin(a));           // a = 0 -> vertical (y), a = PI/2 -> horizontal (z)

/** a photo-style screen so the phone clearly "glows" (English only) */
export function drawPhoto(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#FFB86B'); gr.addColorStop(0.45, '#FF7E8B'); gr.addColorStop(1, '#5B4BC4'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#FFF3C4'; g.beginPath(); g.arc(w * 0.62, h * 0.33, 78, 0, 7); g.fill();
  g.fillStyle = '#3B2F8F'; g.beginPath(); g.moveTo(0, h * 0.7); g.quadraticCurveTo(w * 0.3, h * 0.5, w * 0.6, h * 0.7); g.quadraticCurveTo(w * 0.8, h * 0.58, w, h * 0.68); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = '#241A66'; g.beginPath(); g.moveTo(0, h * 0.82); g.quadraticCurveTo(w * 0.4, h * 0.66, w, h * 0.84); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  g.fillStyle = '#FFFFFF'; g.font = '800 54px Inter'; g.textAlign = 'center'; g.fillText('12:30', w / 2, 120);
}

function stripeTex(tint, stripe, frame, round = true) {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.beginPath(); g.roundRect(14, 14, 484, 484, round ? 70 : 12); g.clip();
  g.fillStyle = tint; g.fillRect(0, 0, 512, 512);
  g.fillStyle = stripe; for (let x = 20; x < 512; x += 30) g.fillRect(x, 0, 8, 512);
  g.restore?.();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function plateMesh(size, tint, stripe, frameCol) {
  const grp = new THREE.Group();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.MeshBasicMaterial({ map: stripeTex(tint, stripe), transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }));
  m.rotation.y = Math.PI / 2; grp.add(m);
  // frame: 4 thin bars
  const fm = new THREE.MeshBasicMaterial({ color: frameCol, toneMapped: false }), h = size / 2, t = 0.1;
  for (const [sy, sz, py, pz] of [[size + t, t, 0, h], [size + t, t, 0, -h], [t, size + t, h, 0], [t, size + t, -h, 0]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, sy, sz), fm); b.position.set(0, py, pz); grp.add(b); }
  return grp;
}

// ───────────────────────── hook: phone behind sunglasses
export function hookScene(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.5;
  const bg = document.createElement('canvas'); bg.width = 4; bg.height = 256; { const g = bg.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#16224A'); gr.addColorStop(1, '#0A1024'); g.fillStyle = gr; g.fillRect(0, 0, 4, 256); }
  scene.background = new THREE.CanvasTexture(bg); scene.background.colorSpace = THREE.SRGBColorSpace;
  scene.add(new THREE.HemisphereLight('#B7C8FF', '#10142A', 1.0)); const sun = new THREE.DirectionalLight('#FFFFFF', 2.2); sun.position.set(3, 5, 8); scene.add(sun);
  const root = new THREE.Group(); scene.add(root);
  const pivot = new THREE.Group(); root.add(pivot);
  const ph = makePhone(); ph.group.scale.setScalar(28); pivot.add(ph.group); ph.draw(drawPhoto);
  // sunglasses
  const gl = new THREE.Group(); gl.position.z = 1.6; root.add(gl);
  const rect = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; };
  const lensMats = [], LX = 0.98, LW = 1.6, LH = 1.2;
  for (const sx of [-1, 1]) {
    const outer = rect(LW + 0.22, LH + 0.22, 0.45); outer.holes.push(new THREE.Path(rect(LW, LH, 0.38).getPoints(12)));
    const fr = new THREE.Mesh(new THREE.ExtrudeGeometry(outer, { depth: 0.14, bevelEnabled: false }), std('#12141C', 0.35, 0.3)); fr.position.set(sx * LX, 0.15, 0); gl.add(fr);
    const mat = new THREE.MeshBasicMaterial({ color: '#02030A', transparent: true, opacity: 0.3, depthWrite: false, toneMapped: false });
    const ln = new THREE.Mesh(new THREE.ShapeGeometry(rect(LW, LH, 0.38)), mat); ln.position.set(sx * LX, 0.15, 0.07); gl.add(ln); lensMats.push(mat);
  }
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.14, 0.14), std('#12141C', 0.35, 0.3)); br.position.set(0, 0.5, 0.07); gl.add(br);
  const set = ({ theta = 0, t = 0, drift = 0 } = {}) => {
    pivot.rotation.z = theta; const a = 0.28 + 0.7 * Math.pow(Math.sin(theta), 2); lensMats.forEach((m) => { m.opacity = a; });
    root.rotation.y = drift; root.updateMatrixWorld(true); return 1 - a;
  };
  return { scene, set, root, glasses: gl };
}

// ───────────────────────── lab: waves along x from the phone (x -6) through a screen filter (xA), sunglasses (xB), into an eye
export function polLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.4; scene.background = new THREE.Color('#080E22');
  scene.add(new THREE.HemisphereLight('#8FB0F0', '#10142A', 1.0)); const sun = new THREE.DirectionalLight('#FFFFFF', 2.0); sun.position.set(-3, 6, 8); scene.add(sun);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(18, 64), std('#0E1630', 0.5, 0.2)); floor.rotation.x = -Math.PI / 2; floor.position.y = -2.6; scene.add(floor);
  const XP = -6.2, XA = -4.9, XB = 1.7, XE = 5.9, ENDX = 5.2, STARTX = -5.6;
  // phone, facing +x
  const phoneRot = new THREE.Group(); phoneRot.position.x = XP; scene.add(phoneRot);
  const ph = makePhone(); ph.group.scale.setScalar(22); ph.group.rotation.y = Math.PI / 2; phoneRot.add(ph.group); ph.draw(drawPhoto);
  const screenGlow = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 3.2), new THREE.MeshBasicMaterial({ color: '#FFB86B', transparent: true, opacity: 0.0, depthWrite: false })); screenGlow.rotation.y = Math.PI / 2; screenGlow.position.x = 0.15; phoneRot.add(screenGlow);
  // plates
  const plateA = plateMesh(3.3, 'rgba(120,160,255,0.16)', 'rgba(190,215,255,0.75)', '#7FA6FF'); plateA.position.x = XA; scene.add(plateA);
  const plateB = plateMesh(3.3, 'rgba(40,24,6,0.45)', 'rgba(255,200,110,0.75)', '#FFB347'); plateB.position.x = XB; scene.add(plateB);
  const armM = std('#12141C', 0.4, 0.3);
  for (const sz of []) { const arm = new THREE.Mesh(new THREE.BoxGeometry(XE - XB - 0.4, 0.16, 0.16), armM); arm.position.set((XE + XB) / 2 - 0.2, 0.5, sz * 1.72); plateB.add(arm); arm.position.x -= XB; }
  // eye
  const eye = new THREE.Group(); eye.position.set(XE, 0, 0); scene.add(eye);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.62, 32, 24), std('#E8E6E0', 0.4)); ball.scale.set(0.8, 1, 1); eye.add(ball);
  const iris = new THREE.Mesh(new THREE.CircleGeometry(0.3, 32), new THREE.MeshBasicMaterial({ color: '#3C7FD8' })); iris.rotation.y = -Math.PI / 2; iris.position.x = -0.5; eye.add(iris);
  const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.14, 24), new THREE.MeshBasicMaterial({ color: '#05060A' })); pupil.rotation.y = -Math.PI / 2; pupil.position.x = -0.505; eye.add(pupil);
  const halo = new THREE.Mesh(new THREE.SphereGeometry(1.0, 24, 16), new THREE.MeshBasicMaterial({ color: glow('#FFE9A0', 1.0), transparent: true, opacity: 0, depthWrite: false })); eye.add(halo);
  // waves
  const NW = 8, NB = 120, N = NW * NB, A0 = 0.62, PAL = ['#4FD1E8', '#FF6FB5', '#FFD43B', '#7CF29A'];
  const inst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.048, 8, 6), new THREE.MeshBasicMaterial({ color: glow('#FFFFFF', 1.15), toneMapped: false }), N); inst.frustumCulled = false; for (let q = 0; q < N; q++) inst.setColorAt(q, new THREE.Color(PAL[Math.floor(q / NB) % 4])); scene.add(inst);
  const dummy = new THREE.Object3D();
  /** { t, phi (phone turn = filter axis, rad), glasses (axis, rad), useA, useB, plateA, plateB (0..1 pop-in), prog (0..1 how far the waves have travelled), eyeOn (0..1 show eye), wavesOn } -> returns brightness reaching the eye */
  const set = ({ t = 0, phi = 0, glassesAxis = 0, useA = false, useB = false, plA = 0, plB = 0, prog = 1, eyeOn = 0, waves = 1 } = {}) => {
    phoneRot.rotation.x = phi; plateA.rotation.x = phi; plateA.visible = plA > 0.01; plateA.scale.setScalar(Math.max(0.001, plA)); plateB.visible = plB > 0.01; plateB.scale.setScalar(Math.max(0.001, plB)); plateB.rotation.x = glassesAxis;
    eye.visible = eyeOn > 0.01; eye.scale.setScalar(Math.max(0.001, eyeOn));
    const dA = dir(phi), dB = dir(glassesAxis), front = STARTX + (ENDX - STARTX) * prog;
    let i = 0;
    for (let w = 0; w < NW; w++) {
      const a = (w + 0.37) * Math.PI / NW, d0 = dir(a), v0 = d0.clone().multiplyScalar(A0);
      for (let j = 0; j < NB; j++, i++) {
        const x = STARTX + (ENDX - STARTX) * j / (NB - 1), ph0 = Math.PI * 2 * (x / 1.7) - 7.5 * t + w * 0.9, s = Math.sin(ph0);
        let v = v0.clone(), vis = waves * (x <= front ? 1 : 0);
        if (useA) { const sA = sm(XA - 0.15, XA + 0.2, x); const vA = dA.clone().multiplyScalar(v0.dot(dA)); v = v0.clone().lerp(vA, sA); if (sA > 0.5) vis *= sm(0.03, 0.12, vA.length()); var pA = vA; } else var pA = v0;
        if (useB) { const sB = sm(XB - 0.15, XB + 0.2, x); const vB = dB.clone().multiplyScalar(pA.dot(dB)); v = v.lerp(vB, sB); if (sB > 0.5) vis *= sm(0.03, 0.12, vB.length()); }
        dummy.position.set(x, v.x * s, v.y * s); dummy.scale.setScalar(Math.max(0.0001, vis)); dummy.updateMatrix(); inst.setMatrixAt(i, dummy.matrix);
      }
    }
    inst.instanceMatrix.needsUpdate = true;
    const thru = useA && useB ? Math.pow(Math.cos(phi - glassesAxis), 2) : useA || useB ? 0.5 : 1;
    halo.material.opacity = 0.12 * thru * Math.min(1, prog * 1.2) * (waves > 0 ? 1 : 0); screenGlow.material.opacity = 0.0;
    scene.updateMatrixWorld(true); return thru;
  };
  return { scene, set, XP, XA, XB, XE, plateA, plateB, eye, phoneRot };
}
