/**
 * pig3d.js — the Nguồn piggy bank in 3D (Money › Overview), built from the user's blueprint sheet
 * (front / back / left / right / top / bottom views, sections, details):
 *   · a clear round-oval shell, a touch longer than it is wide (front ≈ round, side ≈ oval)
 *   · two thin triangular ears near the front, tilted out, pink inside
 *   · a short pink cylinder snout with two upright oval nostrils, black dot eyes, pink cheeks
 *   · a raised coin slot on top running front to back (40 × 6 mm against a 15 mm coin)
 *   · four short clear cup feet (10 × 10 mm), a small curled tail at the back (8 mm)
 *   · gold star coins (Ø 15 mm) heaped in the lower half
 * Free rotation: drag (mouse or one finger) in any direction turns the pig about its own centre,
 * quaternion trackball, so top, bottom and every angle can be seen; a little inertia on release.
 * No auto-turn, no moving, no zoom. Frames are drawn only while it moves.
 * three.js r170 (MIT), lib/three.module.min.js. Loaded only when Money opens (funds.js › mountPig).
 */
import * as THREE from './three.module.min.js';
import { RoomEnvironment } from './RoomEnvironment.js';

let renderer = null, scene, camera, pig, coins = null, coinRatio = -1;
// body half sizes: x (side to side), y (up), z (front to back). Blueprint: front ≈ 205×200 px, side ≈ 238 px long.
const A = 1.05, B = 1.0, C = 1.2;
const COIN_R = 0.24, COIN_T = 0.06;   // coin Ø 15 mm ≈ a quarter of the body's width

/* ---------- materials ---------- */
function glass(extra) {   // clear plastic: see-through, room reflections, glossy coat
  return new THREE.MeshPhysicalMaterial(Object.assign({
    color: 0xf4f8fd, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.2, depthWrite: false,
    clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6, side: THREE.DoubleSide
  }, extra || {}));
}
let rimMat = null;        // the drawing's soft grey-blue edge, strongest where the surface turns away
function rim(mesh) {
  if (!rimMat) rimMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { c: { value: new THREE.Color(0x98a6ba) } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 c; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.4); gl_FragColor = vec4(c, clamp(f * 1.15, 0.0, 0.95)); }'
  });
  const r = new THREE.Mesh(mesh.geometry, rimMat);
  r.renderOrder = 3;
  mesh.add(r);
  mesh.renderOrder = 2;
  return mesh;
}
function outline(mesh, k) {   // an opaque part's outline: the same shape, a little bigger, seen from inside
  const o = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({ color: 0xd98d9f, side: THREE.BackSide }));
  o.scale.setScalar(k || 1.04);
  mesh.add(o);
  return mesh;
}
const pinkMat = () => new THREE.MeshStandardMaterial({ color: 0xf7b5c3, roughness: 0.42 });

/* ---------- helpers ---------- */
function surfZ(x, y) { return C * Math.sqrt(Math.max(0, 1 - (x / A) ** 2 - (y / B) ** 2)); }
function surfY(x, z) { return B * Math.sqrt(Math.max(0, 1 - (x / A) ** 2 - (z / C) ** 2)); }
function normalAt(p) { return new THREE.Vector3(p.x / (A * A), p.y / (B * B), p.z / (C * C)).normalize(); }
function onFront(x, y, out) {
  const p = new THREE.Vector3(x, y, surfZ(x, y)), n = normalAt(p);
  return { p: p.addScaledVector(n, out || 0), n: n };
}
function roundedTri(w, h, r) {   // ear outline in its own plane: base on y = 0, tip at y = h
  const s = new THREE.Shape();
  const P = [[-w / 2, 0], [0, h], [w / 2, 0]];
  const pt = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  for (let i = 0; i < 3; i++) {
    const a = P[(i + 2) % 3], b = P[i], c = P[(i + 1) % 3];
    const s1 = pt(b, a, r), e1 = pt(b, c, r);
    if (i === 0) s.moveTo(s1[0], s1[1]); else s.lineTo(s1[0], s1[1]);
    s.quadraticCurveTo(b[0], b[1], e1[0], e1[1]);
  }
  s.closePath();
  return s;
}
function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function starTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(46, 40, 6, 64, 64, 64);
  grd.addColorStop(0, '#fff1a8'); grd.addColorStop(0.55, '#fbcd3f'); grd.addColorStop(1, '#e09a1c');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#f9d56b'; g.lineWidth = 7; g.beginPath(); g.arc(64, 64, 50, 0, Math.PI * 2); g.stroke();
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 15 : 34;
    g[i ? 'lineTo' : 'moveTo'](64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
  }
  g.closePath(); g.fillStyle = '#f6c343'; g.fill(); g.strokeStyle = '#d6951c'; g.lineWidth = 3; g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- coins: a heap of gold star coins in the lower part of the shell ---------- */
let coinGeo, coinMats;
function buildCoins(ratio) {
  if (coins) { pig.remove(coins); coins.dispose(); coins = null; }
  coinRatio = ratio;
  if (!(ratio > 0)) return;
  if (!coinGeo) {
    coinGeo = new THREE.CylinderGeometry(COIN_R, COIN_R, COIN_T, 32);
    const face = new THREE.MeshStandardMaterial({ map: starTexture(), metalness: 0.5, roughness: 0.35 });
    coinMats = [new THREE.MeshStandardMaterial({ color: 0xdf9f22, metalness: 0.8, roughness: 0.3 }), face, face];
  }
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const top = -B + 2 * B * ratio * 0.85, list = [];
  for (let y = -B + 0.12; y < top; y += 0.11) {
    for (let x = -A; x <= A; x += 0.36) {
      for (let z = -C; z <= C; z += 0.36) {
        const px = x + (rnd() - 0.5) * 0.16, pz = z + (rnd() - 0.5) * 0.16, py = y + rnd() * 0.05;
        if ((px / (A - COIN_R - 0.04)) ** 2 + (py / (B - 0.07)) ** 2 + (pz / (C - COIN_R - 0.04)) ** 2 > 1) continue;
        list.push([px, py, pz, (rnd() - 0.5) * 1.0, rnd() * 6.3, (rnd() - 0.5) * 1.0]);
      }
    }
  }
  coins = new THREE.InstancedMesh(coinGeo, coinMats, list.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
  list.forEach((c, i) => { e.set(c[3], c[4], c[5]); q.setFromEuler(e); m.compose(new THREE.Vector3(c[0], c[1], c[2]), q, one); coins.setMatrixAt(i, m); });
  pig.add(coins);
}

/* ---------- the pig ---------- */
function build() {
  pig = new THREE.Group();
  // shell
  const body = rim(new THREE.Mesh(new THREE.SphereGeometry(1, 72, 54), glass()));
  body.scale.set(A, B, C);
  pig.add(body);

  [-1, 1].forEach((s) => {
    // ear: a thin rounded triangle standing on the shell near the front, tilted out; pink inside
    const earGeo = new THREE.ExtrudeGeometry(roundedTri(0.56, 0.58, 0.24), { depth: 0.05, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.018, bevelSegments: 3, curveSegments: 10 });
    earGeo.translate(0, 0, -0.025);
    const ex = s * 0.7, ez = 0.42, ey = surfY(ex, ez) - 0.1;
    const ear = new THREE.Group();
    ear.position.set(ex, ey, ez);
    ear.rotation.set(-0.22, -s * 0.28, -s * 0.62, 'YXZ');
    ear.add(rim(new THREE.Mesh(earGeo, glass({ opacity: 0.34 }))));
    const innerGeo = new THREE.ExtrudeGeometry(roundedTri(0.34, 0.37, 0.26), { depth: 0.012, bevelEnabled: false, curveSegments: 10 });
    const inner = new THREE.Mesh(innerGeo, pinkMat());
    inner.position.set(0, 0.1, 0.045);
    ear.add(inner);
    pig.add(ear);

    // feet: short clear cups under the four corners
    [-1, 1].forEach((t) => {
      const prof = [[0, -0.16], [0.13, -0.16], [0.165, -0.145], [0.18, -0.11], [0.18, 0.08], [0.2, 0.13], [0.2, 0.16], [0, 0.16]]
        .map((p) => new THREE.Vector2(p[0], p[1]));
      const foot = rim(new THREE.Mesh(new THREE.LatheGeometry(prof, 40), glass({ opacity: 0.32 })));
      foot.position.set(s * 0.5, -0.92, t * 0.5);
      pig.add(foot);
    });

    // eyes (glossy black) with a white shine
    const eye = onFront(s * 0.5, 0.17, 0.005);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.095, 28, 18), new THREE.MeshStandardMaterial({ color: 0x1f181b, roughness: 0.18 }));
    e.scale.set(1, 1.08, 0.5); e.position.copy(eye.p); e.lookAt(eye.p.clone().add(eye.n)); pig.add(e);
    const hi = new THREE.Mesh(new THREE.SphereGeometry(0.028, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    hi.position.copy(eye.p).addScaledVector(eye.n, 0.04).add(new THREE.Vector3(s * 0.01 + 0.025, 0.035, 0)); pig.add(hi);

    // cheeks
    const ck = onFront(s * 0.78, -0.06, 0.012);
    const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.13, 32), new THREE.MeshBasicMaterial({ color: 0xff9db0, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide }));
    cheek.scale.set(1.15, 0.72, 1); cheek.position.copy(ck.p); cheek.lookAt(ck.p.clone().add(ck.n)); pig.add(cheek);
  });

  // snout: a short pink cylinder sticking out of the front, slightly below the middle, two upright oval nostrils
  const sy = -0.07, sz = surfZ(0, sy);
  const snout = outline(new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.28, 48), pinkMat()), 1.045);
  snout.rotation.x = Math.PI / 2; snout.scale.set(1.1, 1, 0.92);
  snout.position.set(0, sy, sz + 0.02);
  pig.add(snout);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.31, 48), new THREE.MeshStandardMaterial({ color: 0xfac5cf, roughness: 0.4 }));
  face.scale.set(1.1, 0.92, 1); face.position.set(0, sy, sz + 0.02 + 0.141); pig.add(face);
  [-1, 1].forEach((s) => {
    const n = new THREE.Mesh(new THREE.CircleGeometry(0.06, 24), new THREE.MeshBasicMaterial({ color: 0xc46d80 }));
    n.scale.set(0.8, 1.45, 1); n.position.set(s * 0.115, sy, sz + 0.02 + 0.143); pig.add(n);
  });

  // coin slot: a raised rounded frame on top, running front to back, with the slit in it
  const frame = roundedRect(0.26, 1.0, 0.11);
  frame.holes.push(roundedRect(0.11, 0.84, 0.05));
  const slotGeo = new THREE.ExtrudeGeometry(frame, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2, curveSegments: 8 });
  const slot = rim(new THREE.Mesh(slotGeo, glass({ opacity: 0.45, color: 0xe9eef6 })));
  slot.rotation.x = -Math.PI / 2;
  slot.position.set(0, B - 0.035, -0.08);
  pig.add(slot);
  const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.1, 0.82), new THREE.MeshBasicMaterial({ color: 0x8796ab, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide }));
  slit.rotation.x = -Math.PI / 2; slit.position.set(0, B + 0.012, -0.08); pig.add(slit);

  // curled tail at the back: about one and a half turns, ending in a small loop
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const k = i / 60, a = -Math.PI / 2 + k * Math.PI * 3.1, r = 0.04 + k * 0.12;
    pts.push(new THREE.Vector3(Math.cos(a) * r * 0.9, -0.02 + Math.sin(a) * r, -C + 0.02 - 0.06 - k * 0.1));
  }
  const tail = rim(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, 0.03, 12), glass({ opacity: 0.55, color: 0xe6ecf4 })));
  pig.add(tail);

  // first pose: three-quarter from the front, a little from above (the perspective drawing)
  pig.quaternion.setFromEuler(new THREE.Euler(0.32, -0.62, 0, 'XYZ'));
  scene.add(pig);
}
function draw() { renderer.render(scene, camera); }

export function mount(el, ratio) {
  if (!renderer) {
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch (e) { renderer = null; return false; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.sortObjects = true;
    renderer.domElement.className = 'fp-canvas';
    scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(2, 4, 5); scene.add(sun);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xf3e6dc, 0.6));
    camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0, 7.6); camera.lookAt(0, 0, 0);
    build();
  }
  const w = Math.max(120, el.clientWidth || 200), h = Math.round(w * 0.95);
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (Math.abs(ratio - coinRatio) > 0.001) buildCoins(ratio);
  if (renderer.domElement.parentNode !== el) el.appendChild(renderer.domElement);
  wireDrag(renderer.domElement);
  draw();
  return true;
}

/* ---------- free rotation: a quaternion trackball about the pig's own centre ----------
   A drag of (dx, dy) pixels turns the pig about the screen axis at right angles to the drag,
   by an angle in step with the distance, so any direction (over the top, upside down, diagonal)
   works. On release the last spin carries on a little and slows to a stop. */
const PER_PX = 0.0105;            // radians per pixel dragged
let dragging = false, lastX = 0, lastY = 0, lastT = 0, raf = 0, loopT = 0;
const omega = new THREE.Vector3();   // spin: axis × speed (radians per ms)
const _q = new THREE.Quaternion(), _axis = new THREE.Vector3();
function spinBy(ax, ay, angle) {
  _axis.set(ax, ay, 0);
  if (_axis.lengthSq() < 1e-12 || !angle) return;
  _axis.normalize();
  _q.setFromAxisAngle(_axis, angle);
  pig.quaternion.premultiply(_q).normalize();
}
function coast(t) {
  raf = 0;
  if (dragging) return;
  const dt = Math.min(40, t - (loopT || t)); loopT = t;
  const speed = omega.length();
  if (speed > 0.00003) {
    spinBy(omega.x, omega.y, speed * dt);
    omega.multiplyScalar(Math.pow(0.003, dt / 1000));   // soft damping: stops within about a second
    draw();
    raf = requestAnimationFrame(coast);
  } else { omega.set(0, 0, 0); loopT = 0; }
}
function wireDrag(cv) {
  if (cv.dataset.drag) return;
  cv.dataset.drag = '1';
  cv.style.touchAction = 'none';          // a finger on the pig turns it (the page doesn't scroll)
  cv.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button > 0) return;
    dragging = true; omega.set(0, 0, 0);
    lastX = e.clientX; lastY = e.clientY; lastT = performance.now();
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    e.preventDefault();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now(), dx = e.clientX - lastX, dy = e.clientY - lastY, dt = Math.max(1, now - lastT);
    const dist = Math.hypot(dx, dy);
    if (dist > 0) {
      spinBy(dy, dx, dist * PER_PX);       // drag right → turn about the up axis; drag down → tip toward you
      const inst = new THREE.Vector3(dy, dx, 0).normalize().multiplyScalar(dist * PER_PX / dt);
      omega.multiplyScalar(0.55).addScaledVector(inst, 0.45);
      draw();
    }
    lastX = e.clientX; lastY = e.clientY; lastT = now;
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    if (performance.now() - lastT > 70) omega.set(0, 0, 0);   // held still before letting go: no coasting
    loopT = 0;
    if (omega.lengthSq() > 0) raf = requestAnimationFrame(coast);
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('lostpointercapture', end);
}
export function turn() {}
