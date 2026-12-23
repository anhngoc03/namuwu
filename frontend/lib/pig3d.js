/**
 * pig3d.js — the Nguồn piggy bank in 3D (Money › Overview), after the reference sheet:
 * a clear glass pig (pink ears, snout and cheeks, black dot eyes, coin slot, curly tail,
 * 4 short clear feet) holding gold star coins. It stands still; drag left / right to turn it round.
 * Loaded only when Money opens (funds.js › mountPig). three.js r170 (MIT), lib/three.module.min.js.
 */
import * as THREE from './three.module.min.js';
import { RoomEnvironment } from './RoomEnvironment.js';

let renderer = null, scene, camera, pig, coins = null, coinRatio = -1;
const A = 1.15, B = 1.0, C = 1.3;       // the body: an egg-ish ellipsoid (half widths x, y, z)

// clear glass: see-through, with the room's reflections and a bright clearcoat
function glass(extra) {
  return new THREE.MeshPhysicalMaterial(Object.assign({
    color: 0xf4f8fd, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.22, depthWrite: false,
    clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6, specularIntensity: 1
  }, extra || {}));
}
// the soft grey-blue edge of the drawing, on glass: strongest where the surface turns away from you
let rimMat = null;
function rim(mesh) {
  if (!rimMat) rimMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { c: { value: new THREE.Color(0x9aa8bc) } },
    vertexShader: 'varying vec3 vN; varying vec3 vV; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform vec3 c; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2); gl_FragColor = vec4(c, clamp(f * 1.1, 0.0, 0.95)); }'
  });
  const r = new THREE.Mesh(mesh.geometry, rimMat);
  r.renderOrder = 2;
  mesh.add(r);
  mesh.renderOrder = 1;
  return mesh;
}
// an opaque part's outline: the same shape, a little bigger, seen from inside
function outline(mesh, k) {
  const o = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial({ color: 0xa9b5c6, side: THREE.BackSide }));
  o.scale.setScalar(k || 1.035);
  mesh.add(o);
  return mesh;
}
function onBody(x, y, out) {   // a point on the front of the body, pushed out a little
  const z = C * Math.sqrt(Math.max(0, 1 - (x / A) ** 2 - (y / B) ** 2));
  const n = new THREE.Vector3(x / (A * A), y / (B * B), z / (C * C)).normalize();
  return { p: new THREE.Vector3(x, y, z).addScaledVector(n, out || 0), n: n };
}
function starTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(46, 40, 6, 64, 64, 64);
  grd.addColorStop(0, '#fff1a8'); grd.addColorStop(0.55, '#fbcd3f'); grd.addColorStop(1, '#e09a1c');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#f9d56b'; g.lineWidth = 6; g.beginPath(); g.arc(64, 64, 50, 0, Math.PI * 2); g.stroke();
  g.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 15 : 34;
    g[i ? 'lineTo' : 'moveTo'](64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
  }
  g.closePath(); g.fillStyle = '#f6c343'; g.fill(); g.strokeStyle = '#d6951c'; g.lineWidth = 3; g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
let coinGeo, coinMats;
function buildCoins(ratio) {
  if (coins) { pig.remove(coins); coins.dispose(); coins = null; }
  coinRatio = ratio;
  if (!(ratio > 0)) return;
  if (!coinGeo) {
    coinGeo = new THREE.CylinderGeometry(0.17, 0.17, 0.045, 28);
    const face = new THREE.MeshStandardMaterial({ map: starTexture(), metalness: 0.55, roughness: 0.35 });
    coinMats = [new THREE.MeshStandardMaterial({ color: 0xe0a224, metalness: 0.8, roughness: 0.3 }), face, face];
  }
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const top = -B + 2 * B * ratio * 0.9, list = [];
  for (let y = -B + 0.1; y < top; y += 0.085) {
    for (let x = -A; x <= A; x += 0.29) {
      for (let z = -C; z <= C; z += 0.29) {
        const px = x + (rnd() - 0.5) * 0.12, pz = z + (rnd() - 0.5) * 0.12, py = y + rnd() * 0.04;
        if ((px / (A - 0.2)) ** 2 + (py / (B - 0.06)) ** 2 + (pz / (C - 0.2)) ** 2 > 1) continue;
        list.push([px, py, pz, (rnd() - 0.5) * 0.9, rnd() * 6.3, (rnd() - 0.5) * 0.9]);
      }
    }
  }
  coins = new THREE.InstancedMesh(coinGeo, coinMats, list.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
  list.forEach((c, i) => { e.set(c[3], c[4], c[5]); q.setFromEuler(e); m.compose(new THREE.Vector3(c[0], c[1], c[2]), q, one); coins.setMatrixAt(i, m); });
  pig.add(coins);
}
function build() {
  pig = new THREE.Group();
  const pink = new THREE.MeshStandardMaterial({ color: 0xf8b8c6, roughness: 0.45 });
  const body = rim(new THREE.Mesh(new THREE.SphereGeometry(1, 64, 48), glass()));
  body.scale.set(A, B, C); pig.add(body);
  // ears: flattened cones, clear outside, pink inside
  [-1, 1].forEach((s) => {
    const ear = rim(new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.5, 40), glass({ opacity: 0.35 })));
    ear.scale.set(1, 1, 0.42); ear.position.set(s * 0.6, 0.98, 0.32); ear.rotation.set(-0.15, 0, -s * 0.42); pig.add(ear);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.32, 32), pink);
    inner.scale.set(1, 1, 0.25); inner.position.set(s * 0.6 - s * 0.02, 0.95, 0.4); inner.rotation.copy(ear.rotation); pig.add(inner);
    // feet
    [-1, 1].forEach((t) => {
      const foot = rim(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.34, 32), glass({ opacity: 0.35 })));
      foot.position.set(s * 0.55, -0.93, t * 0.62); pig.add(foot);
    });
    // eyes + their shine
    const eye = onBody(s * 0.4, 0.2, 0.01);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), new THREE.MeshStandardMaterial({ color: 0x241c1f, roughness: 0.25 }));
    e.scale.set(1, 1, 0.55); e.position.copy(eye.p); e.lookAt(eye.p.clone().add(eye.n)); pig.add(e);
    const hi = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    hi.position.copy(eye.p).add(new THREE.Vector3(0.035, 0.04, 0.05)); pig.add(hi);
    // cheeks
    const ck = onBody(s * 0.72, -0.08, 0.012);
    const cheek = new THREE.Mesh(new THREE.CircleGeometry(0.15, 32), new THREE.MeshBasicMaterial({ color: 0xff9fb2, transparent: true, opacity: 0.7, depthWrite: false }));
    cheek.scale.set(1, 0.62, 1); cheek.position.copy(ck.p); cheek.lookAt(ck.p.clone().add(ck.n)); pig.add(cheek);
  });
  // snout + nostrils
  const sn = onBody(0, -0.06, 0);
  const snout = outline(new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.35, 0.26, 48), pink), 1.05);
  snout.rotation.x = Math.PI / 2; snout.scale.set(1, 1, 0.78); snout.position.set(0, -0.06, sn.p.z - 0.02); pig.add(snout);
  [-1, 1].forEach((s) => {
    const n = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 12), new THREE.MeshStandardMaterial({ color: 0xc97585, roughness: 0.5 }));
    n.scale.set(1, 1.5, 0.35); n.position.set(s * 0.12, -0.06, sn.p.z + 0.115); pig.add(n);
  });
  // coin slot on top
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.5), new THREE.MeshStandardMaterial({ color: 0xb9c4d4, roughness: 0.2 }));
  slot.position.set(0, B + 0.005, 0); pig.add(slot);
  // curly tail at the back
  const pts = [];
  for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 3.2, r = 0.05 + i / 40 * 0.13; pts.push(new THREE.Vector3(Math.cos(a) * r, 0.05 + Math.sin(a) * r, -C - 0.04 - i / 40 * 0.1)); }
  const tail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 80, 0.035, 10), new THREE.MeshStandardMaterial({ color: 0xd9e1ec, roughness: 0.15 }));
  pig.add(tail);
  pig.rotation.y = -0.5;              // three-quarter view, like the perspective drawing
  scene.add(pig);
}
function draw() { renderer.render(scene, camera); }

export function mount(el, ratio) {
  if (!renderer) {
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    } catch (e) { renderer = null; return false; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.className = 'fp-canvas';
    scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    const sun = new THREE.DirectionalLight(0xffffff, 1.4); sun.position.set(2, 4, 5); scene.add(sun);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xf3e6dc, 0.6));
    camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    camera.position.set(0, 0.9, 7.2); camera.lookAt(0, -0.05, 0);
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

// Drag (mouse or finger) left / right to turn the pig round its own upright axis, 360°.
// Speed follows the drag; on release it coasts a little and slows to a stop. No auto-turn,
// no moving, zooming or tilting. Frames are drawn only while it moves.
let dragging = false, lastX = 0, lastT = 0, vel = 0, raf = 0;
const PER_PX = 0.011;            // radians per pixel dragged
function loop(t) {
  raf = 0;
  if (dragging) return;
  const dt = Math.min(50, t - (loop.t || t)); loop.t = t;
  pig.rotation.y += vel * dt;
  vel *= Math.pow(0.0025, dt / 1000);          // ~ eases out over about a second
  draw();
  if (Math.abs(vel) > 0.00002) raf = requestAnimationFrame(loop); else { vel = 0; loop.t = 0; }
}
function wireDrag(cv) {
  if (cv.dataset.drag) return;
  cv.dataset.drag = '1';
  cv.style.touchAction = 'pan-y';              // up / down still scrolls the page
  cv.addEventListener('pointerdown', (e) => {
    dragging = true; vel = 0; lastX = e.clientX; lastT = performance.now();
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
  });
  cv.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now(), dx = e.clientX - lastX, dt = Math.max(1, now - lastT);
    pig.rotation.y += dx * PER_PX;
    vel = vel * 0.6 + (dx * PER_PX / dt) * 0.4;  // radians per ms, smoothed
    lastX = e.clientX; lastT = now;
    draw();
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    if (performance.now() - lastT > 80) vel = 0;   // held still before letting go: no coasting
    loop.t = 0;
    if (vel) raf = requestAnimationFrame(loop);
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('lostpointercapture', end);
}
export function turn() {}
