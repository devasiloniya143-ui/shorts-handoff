// Compass lab (Deep Dive tech kit extension): a big flat phone with a compass screen, Earth's magnetic field as flowing beads
// that a magnet can bend, a figure-8 trail, and an Earth with field loops + two north arrows. English labels only.
import * as THREE from 'three';
import { makePhone, orbit, R_EARTH } from './tech.js';

const std = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const glow = (hex, k = 3) => new THREE.Color(hex).multiplyScalar(k);
const PS = 22;                                                    // phone scale (phone = 1.65 x 3.5 units)
export const FY = 0.55;                                           // height of the field plane above the table
const B0 = [0, -1];                                               // Earth's field in the table plane (x, z): "north" = up the screen (-z)
export const MAG_POS = [3.3, 1.4];                                // where the magnet sits (x, z)
const KMAG = 15;

/** field at (x,z): Earth's uniform field + a dipole magnet (moment along +x); mag 0..1 = how far the magnet has slid in */
export function fieldAt(x, z, mag = 0) {
  let bx = B0[0], bz = B0[1];
  if (mag > 0.001) {
    const rx = x - MAG_POS[0] - (1 - mag) * 9, rz = z - MAG_POS[1], r2 = Math.max(rx * rx + rz * rz, 0.6), r = Math.sqrt(r2), k = KMAG / (r2 * r);
    const ux = rx / r, uz = rz / r, md = ux;                      // m = (1,0): m.r^
    bx += k * (3 * md * ux - 1); bz += k * (3 * md * uz);
  }
  return [bx, bz];
}
/** angle of the field clockwise from north (-z), degrees */
export const fieldAng = (x, z, mag) => { const [bx, bz] = fieldAt(x, z, mag); return Math.atan2(bx, -bz) * 180 / Math.PI; };

/** compass app painted on the phone. ang = needle angle clockwise from the phone's top (deg); status: 'warn' | 'ready' | 'cal' | '' */
export function drawCompass(g, w, h, o = {}) {
  const ang = (o.ang ?? 0) * Math.PI / 180, cx = w / 2, cy = 400, R = 150;
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16224A'); gr.addColorStop(1, '#0A1030'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#FFFFFF'; g.font = '800 44px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Compass', cx, 92);
  g.strokeStyle = '#4FD1E8'; g.lineWidth = 8; g.beginPath(); g.arc(cx, cy, R + 24, 0, 7); g.stroke();
  g.fillStyle = 'rgba(79,209,232,0.10)'; g.beginPath(); g.arc(cx, cy, R + 24, 0, 7); g.fill();
  for (let i = 0; i < 36; i++) { const a = i * Math.PI / 18, l = i % 9 === 0 ? 26 : 12; g.strokeStyle = '#8FA6D8'; g.lineWidth = i % 9 === 0 ? 6 : 3; g.beginPath(); g.moveTo(cx + Math.sin(a) * (R + 22 - l), cy - Math.cos(a) * (R + 22 - l)); g.lineTo(cx + Math.sin(a) * (R + 22), cy - Math.cos(a) * (R + 22)); g.stroke(); }
  g.font = '800 34px Inter'; g.fillStyle = '#FFFFFF'; g.fillText('N', cx, cy - R + 16); g.fillStyle = '#9FB3D9'; g.fillText('S', cx, cy + R - 14); g.fillText('E', cx + R - 14, cy); g.fillText('W', cx - R + 14, cy);
  g.save(); g.translate(cx, cy); g.rotate(ang);                    // needle: red = north end
  g.fillStyle = '#FF4D5E'; g.beginPath(); g.moveTo(0, -R + 40); g.lineTo(20, 0); g.lineTo(-20, 0); g.closePath(); g.fill();
  g.fillStyle = '#E8EEFF'; g.beginPath(); g.moveTo(0, R - 40); g.lineTo(20, 0); g.lineTo(-20, 0); g.closePath(); g.fill();
  g.fillStyle = '#10183A'; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); g.restore();
  const st = o.status || '';
  if (st) { const col = st === 'ready' ? '#51CF66' : st === 'cal' ? '#4FD1E8' : '#FFB020', txt = st === 'ready' ? 'Compass ready ✓' : st === 'cal' ? 'Calibrating…' : 'Needs calibration';
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.roundRect(30, 640, w - 60, 90, 45); g.fill(); g.fillStyle = col; g.font = '800 40px Inter'; g.fillText(txt, cx, 686);
    if (st === 'cal' || st === 'warn') { g.strokeStyle = col; g.lineWidth = 6; g.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 2, x = cx + Math.sin(a) * 90, y = 790 + Math.sin(a) * Math.cos(a) * 60; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } }
}

const lem = (u, a = 2.3, b = 1.7) => [a * Math.sin(u), b * Math.sin(u) * Math.cos(u) * 2];   // figure-8 path (x, z)

/** the compass lab. set({ t, mag (0 = no magnet .. 1 = magnet next to the phone), field, yaw, pos:[x,z], lift, tilt, status, wob, trail, trailOn, chipK, ang }) */
export function compassLab(E) {
  const scene = new THREE.Scene(); scene.environment = E.envMap; scene.environmentIntensity = 0.4; scene.background = new THREE.Color('#0A1024');
  scene.add(new THREE.HemisphereLight('#8FB0F0', '#10142A', 1.0)); const sun = new THREE.DirectionalLight('#FFFFFF', 2.4); sun.position.set(3, 8, 6); scene.add(sun);
  // table
  const tab = new THREE.Mesh(new THREE.BoxGeometry(26, 0.3, 22), std('#141C3A', 0.8)); tab.position.y = -0.2; scene.add(tab);
  const grid = new THREE.GridHelper(24, 24, '#27386F', '#1B2850'); grid.position.y = -0.03; scene.add(grid);
  // phone (flat, top points to -z)
  const pg = new THREE.Group(); scene.add(pg); const ph = makePhone(); ph.group.scale.setScalar(PS); ph.group.rotation.x = -Math.PI / 2; ph.group.position.y = 0.1; pg.add(ph.group);
  const chip = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), new THREE.MeshBasicMaterial({ color: glow('#4FD1E8', 1.6), transparent: true, opacity: 0 })); chip.position.set(0.4, 0.32, -1.2); pg.add(chip);   // magnetometer chip (x-ray look)
  const chipHalo = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), new THREE.MeshBasicMaterial({ color: '#4FD1E8', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); chipHalo.position.copy(chip.position); pg.add(chipHalo);
  // magnet (red N half, blue S half; moment along +x)
  const mg = new THREE.Group(); mg.position.set(MAG_POS[0], 0.45, MAG_POS[1]); scene.add(mg);
  const mA = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.8), std('#E5384B', 0.4, 0.3)), mB = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 0.8), std('#3D7BFF', 0.4, 0.3)); mA.position.x = 0.45; mB.position.x = -0.45; mg.add(mA, mB);
  // field beads
  const NL = 13, NB = 40, SP = 0.55, DS = 0.18, NS = 120; const lines = []; for (let i = 0; i < NL; i++) lines.push({ x0: -7.2 + i * 1.2, pts: new Float32Array(NS * 2), cum: new Float32Array(NS), n: 0 });
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.075, 10, 8), new THREE.MeshBasicMaterial({ color: glow('#4FD1E8', 2.2) }), NL * NB); beads.frustumCulled = false; scene.add(beads);
  const dm = new THREE.Object3D();
  // figure-8 trail
  const NT = 90, trailM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.1, 10, 8), new THREE.MeshBasicMaterial({ color: glow('#FFC83D', 2.2) }), NT); trailM.frustumCulled = false; scene.add(trailM);

  const out = { scene, phone: ph, pg, mg, chip, lines };
  out.set = ({ t = 0, mag = 0, field = 1, yaw = 0, pos = [0, 0], lift = 0, tilt = 0, status = '', wob = 0, trail = 0, trailOn = 0, chipK = 0, ang = null } = {}) => {
    pg.position.set(pos[0], lift, pos[1]); pg.rotation.set(0, yaw, tilt);
    mg.visible = mag > 0.001; mg.position.x = MAG_POS[0] + (1 - mag) * 9; mg.rotation.y = 0;
    chip.material.opacity = 0.95 * chipK; chipHalo.material.opacity = 0.35 * chipK * (0.6 + 0.4 * Math.sin(t * 7)); chipHalo.scale.setScalar(1 + 0.3 * Math.sin(t * 7));
    // needle: field direction at the phone relative to the phone's top
    const A = ang ?? (fieldAng(pos[0], pos[1], mag) + yaw * 180 / Math.PI + wob * (Math.sin(t * 9) * 22 + Math.sin(t * 5.3) * 14));
    ph.draw((g, w, h) => drawCompass(g, w, h, { ang: A, status }));
    out.needleErr = fieldAng(pos[0], pos[1], mag);
    // streamlines
    let k = 0;
    for (const ln of lines) {
      let x = ln.x0, z = 9, n = 0, s = 0; ln.pts[0] = x; ln.pts[1] = z; ln.cum[0] = 0;
      for (n = 1; n < NS; n++) { const [bx, bz] = fieldAt(x, z, mag), m = Math.hypot(bx, bz) || 1; x += bx / m * DS; z += bz / m * DS; s += DS; ln.pts[n * 2] = x; ln.pts[n * 2 + 1] = z; ln.cum[n] = s; if (z < -9 || Math.abs(x) > 11 || (mag > 0.01 && Math.hypot(x - MAG_POS[0] - (1 - mag) * 9, z - MAG_POS[1]) < 0.75)) { n++; break; } }
      ln.n = n;
      const total = ln.cum[n - 1], ph0 = (t * 0.9) % 1;
      for (let b = 0; b < NB; b++) {
        const sb = (b + ph0) * SP; let j = 1; while (j < n - 1 && ln.cum[j] < sb) j++;
        const f = Math.min(1, Math.max(0, (sb - ln.cum[j - 1]) / (ln.cum[j] - ln.cum[j - 1] || 1)));
        const px = ln.pts[(j - 1) * 2] + (ln.pts[j * 2] - ln.pts[(j - 1) * 2]) * f, pz = ln.pts[(j - 1) * 2 + 1] + (ln.pts[j * 2 + 1] - ln.pts[(j - 1) * 2 + 1]) * f;
        const ok = sb <= total && field > 0.01; dm.position.set(px, FY, pz); dm.scale.setScalar(ok ? field : 0.0001); dm.updateMatrix(); beads.setMatrixAt(k++, dm.matrix);
      }
    }
    beads.instanceMatrix.needsUpdate = true;
    // trail
    for (let i = 0; i < NT; i++) { const u = (i / NT) * Math.PI * 2, [x, z] = lem(u), on = trailOn > 0 && (i / NT) < trail; dm.position.set(x, 1.2 + 0.2 * Math.sin(2 * u), z); dm.scale.setScalar(on ? 1 : 0.0001); dm.updateMatrix(); trailM.setMatrixAt(i, dm.matrix); }
    trailM.instanceMatrix.needsUpdate = true;
    scene.updateMatrixWorld(true);
  };
  /** phone state while drawing the figure 8: u 0..2π */
  out.fig8 = (u) => { const [x, z] = lem(u); return { pos: [x, z], lift: 1.2 + 0.2 * Math.sin(2 * u), yaw: 0.9 * Math.sin(u), tilt: 0.28 * Math.sin(2 * u) }; };
  return out;
}

// ═════════════════════════ EARTH + FIELD LOOPS + TWO NORTHS ═════════════════════════
const TILT = 28 * Math.PI / 180;                                   // exaggerated, "not to scale"
export function earthField(E) {
  const O = orbit(E); const scene = O.scene;
  O.sats.forEach((s) => (s.visible = false)); O.beams.forEach((b) => { b.m.visible = false; b.pulses.forEach((p) => (p.visible = false)); }); O.rings.forEach((r) => (r.visible = false)); O.shells.forEach((s) => (s.m.visible = false)); O.pin.visible = false;
  const loops = new THREE.Group(); loops.rotation.z = -TILT; scene.add(loops);
  const mat = new THREE.MeshBasicMaterial({ color: glow('#4FD1E8', 1.3), transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
  for (const Ls of [1.7, 2.3, 3.2]) for (let a = 0; a < 8; a++) {
    const pts = [], lm = Math.acos(Math.sqrt(1 / Ls));
    for (let i = 0; i <= 70; i++) { const lat = -lm + (2 * lm * i) / 70, r = R_EARTH * Ls * Math.cos(lat) ** 2; pts.push(new THREE.Vector3(Math.cos(lat) * r, Math.sin(lat) * r, 0)); }
    const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.07, 6, false), mat); m.rotation.y = (a / 8) * Math.PI * 2; loops.add(m);
  }
  // true-north axis (white) and magnetic axis (cyan) markers
  const Y = new THREE.Vector3(0, 1, 0), M = new THREE.Vector3(Math.sin(TILT), Math.cos(TILT), 0);
  const mark = (dir, col) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.34, 18, 14), new THREE.MeshBasicMaterial({ color: glow(col, 3) })); m.position.copy(dir).multiplyScalar(R_EARTH + 0.1); scene.add(m); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 4, 8), new THREE.MeshBasicMaterial({ color: glow(col, 2), transparent: true, opacity: 0.8 })); s.position.copy(dir).multiplyScalar(R_EARTH + 2); s.quaternion.setFromUnitVectors(Y, dir); scene.add(s); return m; };
  const trueP = mark(Y, '#FFFFFF'), magP = mark(M, '#4FD1E8');
  // "you": phone standing at 38° north, facing the camera side (+z)
  const lat = 38 * Math.PI / 180, N = new THREE.Vector3(0, Math.sin(lat), Math.cos(lat)), ME = N.clone().multiplyScalar(R_EARTH);
  const tangent = (dir) => dir.clone().sub(N.clone().multiplyScalar(dir.dot(N))).normalize();
  const arrow = (col) => { const g = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3, 10), new THREE.MeshBasicMaterial({ color: glow(col, 2.4) })); sh.position.y = 1.5; const hd = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.8, 14), new THREE.MeshBasicMaterial({ color: glow(col, 2.4) })); hd.position.y = 3.3; g.add(sh, hd); g.visible = false; scene.add(g); return g; };
  const aTrue = arrow('#FFFFFF'), aMag = arrow('#4FD1E8');
  const place = (g, dir, len = 1) => { const T = tangent(dir), q = new THREE.Quaternion().setFromUnitVectors(Y, T); g.position.copy(ME).addScaledVector(N, 0.25); g.quaternion.copy(q); g.scale.setScalar(len); };
  place(aTrue, Y); place(aMag, M);
  const ph = O.phone; ph.group.visible = false; ph.group.scale.setScalar(7); ph.group.position.copy(ME).addScaledVector(N, 0.45);
  ph.group.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), N); ph.group.rotateZ(0);
  const set = ({ spin = 0, you = 0, aT = 0, aM = 0, ang = 0, status = '' } = {}) => {
    O.earth.rotation.y = 0.9 + spin; ph.group.visible = you > 0; aTrue.visible = aT > 0; aMag.visible = aM > 0; aTrue.scale.setScalar(Math.max(0.01, aT)); aMag.scale.setScalar(Math.max(0.01, aM));
    ph.draw((g, w, h) => drawCompass(g, w, h, { ang, status }));
  };
  return { ...O, set, ME, N, trueP, magP, TILT, aTrue, aMag, tangent, Y, M };
}
