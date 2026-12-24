/**
 * pig3d.js — the Nguồn piggy bank in 3D (Money › Overview).
 * The pig's body is ONE seamless glass surface built in pigshape.js from the user's blueprint
 * (oval body, four short legs growing out of the belly, two triangular ears, round pink snout with
 * two nostrils, curled tail, coin slot on the back), drawn as slightly milky clear plastic: see-through,
 * brighter and thicker-looking at the edges, glossy highlights. Gold star coins sit inside the belly.
 * Black eyes are two glossy beads set into the face.
 * Turning: drag left or right (mouse or finger) to spin it round its upright axis, as far as you like;
 * it follows smoothly and slows to a stop after you let go. It never tilts and never turns by itself.
 * three.js r170 (MIT), lib/three.module.min.js. Loaded only when Money opens (funds.js › mountPig).
 */
import * as THREE from './three.module.min.js';
import { RoomEnvironment } from './RoomEnvironment.js';
import { A, B, C, pigMesh, frontPoint } from './pigshape.js?v=2';

let renderer = null, scene, camera, pig, coins = null, coinRatio = -1, checked = false, shaderFailed = false;
const COIN_R = 0.22, COIN_T = 0.055;   // coin Ø 15 mm against a ~115 mm body

/* ---------- the glass: vertex colours carry the pink parts; edges grow more solid (fresnel) ---------- */
const LINE = new THREE.Color(0x3f4d68);   // the blueprint's dark blue-grey line
function glassMat(side) {
  const front = side === THREE.FrontSide;
  const m = new THREE.MeshPhysicalMaterial({
    vertexColors: true, transparent: true, depthWrite: false, side: side,
    roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.03,
    envMapIntensity: front ? 1.9 : 0.6, specularIntensity: 1, ior: 1.5
  });
  if (front) {   // the outside marks the pig's outline in stencil, so the outer line is drawn only around it
    m.stencilWrite = true; m.stencilRef = 1; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilZPass = THREE.ReplaceStencilOp;
  }
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uLine = { value: LINE };
    sh.fragmentShader = 'uniform vec3 uLine;\n' + sh.fragmentShader.replace('#include <opaque_fragment>',
      '{ float ndv = abs(dot(normalize(normal), normalize(vViewPosition)));\n' +
      '  float fres = pow(1.0 - ndv, 2.2);\n' +
      '  diffuseColor.a = clamp(diffuseColor.a + fres * 0.5 * (1.0 - diffuseColor.a), 0.0, 1.0);\n' +
      (front
        ? '  float line = smoothstep(0.3, 0.13, ndv);\n  outgoingLight = mix(outgoingLight, uLine, line * 0.9);\n  diffuseColor.a = max(diffuseColor.a, line * 0.92);\n'
        : '  outgoingLight = mix(outgoingLight, uLine, fres * 0.35);\n') +
      '}\n#include <opaque_fragment>');
  };
  return m;
}
// the outer outline: the shell pushed out a little, drawn from behind and only outside the pig (stencil)
function outlineMat() {
  const m = new THREE.MeshBasicMaterial({ color: LINE, side: THREE.BackSide, transparent: true, opacity: 1, depthWrite: false });
  m.stencilWrite = true; m.stencilRef = 1; m.stencilFunc = THREE.NotEqualStencilFunc;
  m.stencilFail = THREE.KeepStencilOp; m.stencilZFail = THREE.KeepStencilOp; m.stencilZPass = THREE.KeepStencilOp;
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  transformed += normalize(normal) * 0.034;');
  };
  return m;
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

/* ---------- coins: a heap of gold star coins in the belly ---------- */
let coinGeo, coinMats;
function buildCoins(ratio) {
  if (coins) { pig.remove(coins); coins.dispose(); coins = null; }
  coinRatio = ratio;
  if (!(ratio > 0)) return;
  if (!coinGeo) {
    coinGeo = new THREE.CylinderGeometry(COIN_R, COIN_R, COIN_T, 32);
    const tex = starTexture();
    const face = new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.28, metalness: 0.3, roughness: 0.32 });
    coinMats = [new THREE.MeshStandardMaterial({ color: 0xf2b21e, emissive: 0x6b4300, emissiveIntensity: 0.5, metalness: 0.55, roughness: 0.28 }), face, face];
  }
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const top = -B + 2 * B * ratio * 0.8, list = [];
  for (let y = -B + 0.14; y < top; y += 0.1) {
    for (let x = -A; x <= A; x += 0.33) {
      for (let z = -C; z <= C; z += 0.33) {
        const px = x + (rnd() - 0.5) * 0.15, pz = z + (rnd() - 0.5) * 0.15, py = y + rnd() * 0.05;
        if ((px / (A - COIN_R - 0.08)) ** 2 + (py / (B - 0.1)) ** 2 + (pz / (C - COIN_R - 0.08)) ** 2 > 1) continue;
        list.push([px, py, pz, (rnd() - 0.5) * 1.0, rnd() * 6.3, (rnd() - 0.5) * 1.0]);
      }
    }
  }
  coins = new THREE.InstancedMesh(coinGeo, coinMats, list.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = new THREE.Vector3(1, 1, 1);
  list.forEach((c, i) => { e.set(c[3], c[4], c[5]); q.setFromEuler(e); m.compose(new THREE.Vector3(c[0], c[1], c[2]), q, one); coins.setMatrixAt(i, m); });
  coins.renderOrder = 0;
  pig.add(coins);
}

/* ---------- the pig ---------- */
function build() {
  pig = new THREE.Group();
  const mesh = pigMesh(0.028);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(mesh.position, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(mesh.normal, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(mesh.color, 4));
  geo.setIndex(new THREE.BufferAttribute(mesh.index, 1));
  geo.computeBoundingSphere();
  // the inside of the shell first, then the outside, so the glass layers over the coins in the right order
  const back = new THREE.Mesh(geo, glassMat(THREE.BackSide)); back.renderOrder = 1;
  const front = new THREE.Mesh(geo, glassMat(THREE.FrontSide)); front.renderOrder = 2;
  const line = new THREE.Mesh(geo, outlineMat()); line.renderOrder = 3;
  pig.add(back, front, line);

  // eyes: small glossy black beads set into the face, with a white glint
  const eyeMat = new THREE.MeshPhysicalMaterial({ color: 0x1b1517, roughness: 0.12, clearcoat: 1 });
  const glint = new THREE.MeshBasicMaterial({ color: 0xffffff });
  [-1, 1].forEach((s) => {
    const fp = frontPoint(s * 0.42, 0.12), p = new THREE.Vector3(...fp.p), n = new THREE.Vector3(...fp.n);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), eyeMat);
    eye.scale.set(0.082, 0.092, 0.05);
    eye.position.copy(p).addScaledVector(n, -0.012);
    eye.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
    eye.renderOrder = 0;
    pig.add(eye);
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 8), glint);
    g.position.copy(p).addScaledVector(n, 0.03).add(new THREE.Vector3(0.022, 0.032, 0));
    pig.add(g);
  });
  pig.rotation.y = -0.7;   // first pose: three-quarter view, snout to the left (the perspective drawing)
  scene.add(pig);
}
function draw() { renderer.render(scene, camera); }

export function mount(el, ratio) {
  if (!renderer) {
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, stencil: true, powerPreference: 'low-power' });
    } catch (e) { renderer = null; return false; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.domElement.className = 'fp-canvas';
    renderer.debug.onShaderError = () => { shaderFailed = true; };
    scene = new THREE.Scene();
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(2.5, 4, 5); scene.add(sun);
    const fill = new THREE.DirectionalLight(0xfff3ec, 0.5); fill.position.set(-4, 1, 2); scene.add(fill);
    scene.add(new THREE.HemisphereLight(0xffffff, 0xf3e6dc, 0.55));
    camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 1.0, 5.4); camera.lookAt(0, -0.1, 0);   // the whole pig stays in frame at every turn, ~70% of the width
    build();
  }
  if (!checked) {   // if this device can't build the glass shader, fall back to plain see-through glass
    checked = true;
    try { renderer.compile(scene, camera); } catch (e) { shaderFailed = true; }
    if (shaderFailed) {
      pig.traverse((o) => { if (o.material && o.material.onBeforeCompile && o.material.vertexColors) { o.material.onBeforeCompile = () => {}; o.material.needsUpdate = true; } });
    }
  }
  const w = Math.max(160, el.clientWidth || 320), h = Math.round(w * 0.85);
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (Math.abs(ratio - coinRatio) > 0.001) buildCoins(ratio);
  if (renderer.domElement.parentNode !== el) el.appendChild(renderer.domElement);
  wireDrag(renderer.domElement);
  draw();
  return true;
}

/* ---------- turning: round the upright axis only ----------
   The drag sets where the pig should face; the pig eases toward it each frame (smooth, no jumps).
   On release the last drag speed carries the target on a little and dies away. */
const PER_PX = 0.0105;          // radians per pixel dragged
const EASE_MS = 45;             // how quickly the pig catches up with your finger
let dragging = false, lastX = 0, lastT = 0, vel = 0, target = null, raf = 0, prevT = 0;
function loop(t) {
  raf = 0;
  const dt = Math.min(40, prevT ? t - prevT : 16); prevT = t;
  if (target === null) target = pig.rotation.y;
  if (!dragging && Math.abs(vel) > 0.000004) {
    target += vel * dt;
    vel *= Math.pow(0.004, dt / 1000);   // gentle damping: about a second to stop
  } else if (!dragging) vel = 0;
  const gap = target - pig.rotation.y;
  pig.rotation.y += gap * (1 - Math.exp(-dt / EASE_MS));
  draw();
  if (dragging || vel !== 0 || Math.abs(gap) > 0.0004) raf = requestAnimationFrame(loop);
  else { pig.rotation.y = target; draw(); prevT = 0; }
}
function kick() { if (!raf) { prevT = 0; raf = requestAnimationFrame(loop); } }
function wireDrag(cv) {
  if (cv.dataset.drag) return;
  cv.dataset.drag = '1';
  cv.style.touchAction = 'pan-y';          // a sideways swipe turns the pig, an up-down swipe still scrolls
  cv.addEventListener('pointerdown', (e) => {
    if (e.button !== undefined && e.button > 0) return;
    dragging = true; vel = 0; lastX = e.clientX; lastT = performance.now();
    if (target === null) target = pig.rotation.y;
    try { cv.setPointerCapture(e.pointerId); } catch (err) {}
    kick();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const now = performance.now(), dx = e.clientX - lastX, dt = Math.max(1, now - lastT);
    target += dx * PER_PX;
    vel = vel * 0.6 + (dx * PER_PX / dt) * 0.4;
    lastX = e.clientX; lastT = now;
    kick();
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    if (performance.now() - lastT > 80) vel = 0;   // held still before letting go: it just settles
    kick();
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('lostpointercapture', end);
}
export function turn() {}
