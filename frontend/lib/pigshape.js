/**
 * pigshape.js — the piggy bank's shape as ONE seamless surface, after the user's blueprint sheet.
 * The pig is described as a signed distance field: the oval body, four short legs, two triangular
 * ears, the round snout (with two nostrils pressed in), the curled tail and the raised coin slot are
 * joined with smooth blends, so the legs grow out of the belly, the ears out of the head and the
 * snout out of the face, with no seams, gaps or loose parts. The field is then turned into a single
 * triangle mesh (surface nets, every vertex pulled onto the true surface, normals from the field),
 * and each vertex gets its colour: clear glass, pink snout and inner ears, a soft blush on the cheeks.
 * Plain JS, no three.js, so it can be tested on its own. Used by pig3d.js.
 * Units: body half-sizes A × B × C = 1.05 × 1 × 1.2 (x side to side, y up, z front to back, +z = face).
 */
export const A = 1.05, B = 1.0, C = 1.2;

/* ---------- distance helpers ---------- */
const hyp2 = (a, b) => Math.sqrt(a * a + b * b);
const hyp3 = (a, b, c) => Math.sqrt(a * a + b * b + c * c);
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
function smin(a, b, k) { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; }
function smax(a, b, k) { return -smin(-a, -b, k); }
function sdEllipsoid(x, y, z, a, b, c) {
  const k0 = hyp3(x / a, y / b, z / c), k1 = hyp3(x / (a * a), y / (b * b), z / (c * c));
  return k1 < 1e-9 ? -Math.min(a, b, c) : k0 * (k0 - 1) / k1;
}
// a rounded cylinder: radial distance from its axis, position along its axis
function sdRoundCyl(radial, axial, r, h, rr) {
  const dx = radial - r + rr, dy = Math.abs(axial) - h + rr;
  return Math.min(Math.max(dx, dy), 0) + hyp2(Math.max(dx, 0), Math.max(dy, 0)) - rr;
}
function sdRoundRect2(x, y, hx, hy, r) {
  const dx = Math.abs(x) - hx + r, dy = Math.abs(y) - hy + r;
  return Math.min(Math.max(dx, dy), 0) + hyp2(Math.max(dx, 0), Math.max(dy, 0)) - r;
}
function sdTri2(px, py, ax, ay, bx, by, cx, cy) {   // signed distance to a 2D triangle (I. Quilez)
  const e0x = bx - ax, e0y = by - ay, e1x = cx - bx, e1y = cy - by, e2x = ax - cx, e2y = ay - cy;
  const v0x = px - ax, v0y = py - ay, v1x = px - bx, v1y = py - by, v2x = px - cx, v2y = py - cy;
  const t0 = clamp((v0x * e0x + v0y * e0y) / (e0x * e0x + e0y * e0y), 0, 1);
  const t1 = clamp((v1x * e1x + v1y * e1y) / (e1x * e1x + e1y * e1y), 0, 1);
  const t2 = clamp((v2x * e2x + v2y * e2y) / (e2x * e2x + e2y * e2y), 0, 1);
  const q0x = v0x - e0x * t0, q0y = v0y - e0y * t0, q1x = v1x - e1x * t1, q1y = v1y - e1y * t1, q2x = v2x - e2x * t2, q2y = v2y - e2y * t2;
  const s = Math.sign(e0x * e2y - e0y * e2x);
  const d = Math.min(q0x * q0x + q0y * q0y, q1x * q1x + q1y * q1y, q2x * q2x + q2y * q2y);
  const w = Math.min(s * (v0x * e0y - v0y * e0x), s * (v1x * e1y - v1y * e1x), s * (v2x * e2y - v2y * e2x));
  return -Math.sqrt(d) * Math.sign(w);
}
function sdCapsule(x, y, z, a, b, r) {
  const pax = x - a[0], pay = y - a[1], paz = z - a[2], bax = b[0] - a[0], bay = b[1] - a[1], baz = b[2] - a[2];
  const h = clamp((pax * bax + pay * bay + paz * baz) / (bax * bax + bay * bay + baz * baz), 0, 1);
  return hyp3(pax - bax * h, pay - bay * h, paz - baz * h) - r;
}
const surfY = (x, z) => B * Math.sqrt(Math.max(0, 1 - (x / A) ** 2 - (z / C) ** 2));
const surfZ = (x, y) => C * Math.sqrt(Math.max(0, 1 - (x / A) ** 2 - (y / B) ** 2));

/* ---------- the parts, placed after the blueprint views ---------- */
// legs: short stubby legs under the four corners (bottom view), reaching ~0.2 below the belly, a little flared at the foot
const LEG_X = 0.5, LEG_Z = 0.56, LEG_Y0 = -1.09, LEG_Y1 = -0.6;
// snout: wide round-oval, slightly below the middle of the face, sticking out ~0.13
const SN_Y = -0.1, SN_RX = 0.38, SN_RY = 0.29, SN_FRONT = surfZ(0, SN_Y) + 0.13, SN_BACK = 0.8;
// ears: rounded triangles on the top corners of the head, leaning back and out, gently cupped
const EAR = (function () {
  const s = 1, x = 0.6, z = 0.36, y = surfY(x, z) - 0.16;
  const yaw = 0.22, pitch = -0.3, roll = -0.48;   // turned out, leaning back, tipped outwards
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), cr = Math.cos(roll), sr = Math.sin(roll);
  // R = Ry(yaw) · Rx(pitch) · Rz(roll): local (u across, v up the ear, w out of its front) → world
  const Rz = [[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]], Rx = [[1, 0, 0], [0, cp, -sp], [0, sp, cp]], Ry = [[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]];
  const mul = (P, Q) => P.map((r, i) => [0, 1, 2].map((j) => r[0] * Q[0][j] + r[1] * Q[1][j] + r[2] * Q[2][j]));
  return { o: [s * x, y, z], R: mul(mul(Ry, Rx), Rz) };
})();
const EAR_W = 0.4, EAR_H = 0.6, EAR_T = 0.045, EAR_RND = 0.1;
function earLocal(X, y, z) {   // X = |x|: the right ear; the left one is its mirror
  const R = EAR.R, dx = X - EAR.o[0], dy = y - EAR.o[1], dz = z - EAR.o[2];
  return [R[0][0] * dx + R[1][0] * dy + R[2][0] * dz, R[0][1] * dx + R[1][1] * dy + R[2][1] * dz, R[0][2] * dx + R[1][2] * dy + R[2][2] * dz];
}
function sdEar(X, y, z) {
  const q = earLocal(X, y, z);
  if (q[0] * q[0] + (q[1] - 0.3) ** 2 + q[2] * q[2] > 0.5) return 0.4;   // far away: a safe lower bound
  const w = q[2] + 0.35 * q[0] * q[0] - 0.08 * q[1];   // cupped toward the front, thinner at the tip
  const d2 = sdTri2(q[0], q[1], -EAR_W + EAR_RND, EAR_RND - 0.2, EAR_W - EAR_RND, EAR_RND - 0.2, 0, EAR_H - EAR_RND) - EAR_RND;
  const dz = Math.abs(w) - EAR_T;
  return Math.min(Math.max(d2, dz), 0) + hyp2(Math.max(d2, 0), Math.max(dz, 0)) - 0.025;
}
// tail: a small clear curl (about 1½ turns) on the back, a little above the middle
const TAIL = (function () {
  const cy = 0.1, cz = -C - 0.13, pts = [[0, cy - 0.13, -C + 0.1]];
  for (let i = 0; i <= 18; i++) {
    const t = i / 18, a = -Math.PI / 2 - t * Math.PI * 3.0, r = 0.13 - t * 0.085;   // from the bottom, round and inwards
    pts.push([Math.cos(a) * r, cy + Math.sin(a) * r, cz - 0.03 * t]);
  }
  return pts;
})();
const TAIL_R = 0.048;
// coin slot: a raised frame along the top of the back (40 × 6 mm), with the slit through it
const SLOT_Z = -0.05, SLOT_HX = 0.14, SLOT_HZ = 0.46, SLIT_HX = 0.04, SLIT_HZ = 0.38;

export function sdf(x, y, z) {
  const X = Math.abs(x), Z = Math.abs(z);
  let d = sdEllipsoid(x, y, z, A, B, C);
  // legs, flared a touch at the foot
  const leg = sdRoundCyl(hyp2(X - LEG_X, Z - LEG_Z), y - (LEG_Y0 + LEG_Y1) / 2, 0.19 + 0.03 * clamp((LEG_Y0 + 0.1 - y) / 0.1, 0, 1), (LEG_Y1 - LEG_Y0) / 2, 0.06);
  d = smin(d, leg, 0.2);
  // snout
  if (z > 0.5) {
    const sn = sdRoundCyl(hyp2(x / SN_RX, (y - SN_Y) / SN_RY) * SN_RY, z - (SN_FRONT + SN_BACK) / 2, SN_RY, (SN_FRONT - SN_BACK) / 2, 0.08);
    d = smin(d, sn, 0.12);
    // two nostrils pressed into the snout's face
    const no = sdEllipsoid(X - 0.12, y - SN_Y, z - SN_FRONT, 0.05, 0.085, 0.06);
    d = smax(d, -no, 0.025);
  }
  // ears
  if (y > 0.3 && z > -0.2) d = smin(d, sdEar(X, y, z), 0.09);
  // tail
  if (z < -C + 0.25 && y > -0.3 && y < 0.45 && X < 0.35) {
    let t = 1e9;
    for (let i = 0; i < TAIL.length - 1; i++) t = Math.min(t, sdCapsule(x, y, z, TAIL[i], TAIL[i + 1], i === 0 ? TAIL_R * 1.3 : TAIL_R));
    d = smin(d, t, 0.06);
  }
  // coin slot frame (follows the curve of the back) and the slit
  if (y > 0.6) {
    const rim = Math.max(sdEllipsoid(x, y, z, A + 0.05, B + 0.05, C + 0.05), sdRoundRect2(x, z - SLOT_Z, SLOT_HX, SLOT_HZ, 0.11));
    d = smin(d, rim, 0.04);
    const slit = Math.max(sdRoundRect2(x, z - SLOT_Z, SLIT_HX, SLIT_HZ, 0.04), 0.78 - y);
    d = smax(d, -slit, 0.02);
  }
  return d;
}

/* ---------- colour of the surface at a point: [r, g, b, alpha] ---------- */
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const GLASS = [0.93, 0.96, 1.0, 0.12], PINK = [0.98, 0.71, 0.77, 0.94], PINK_SIDE = [0.98, 0.77, 0.82, 0.8], NOSTRIL = [0.78, 0.42, 0.5, 1], BLUSH = [1.0, 0.62, 0.71, 0.62];
const mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t, p[3] + (q[3] - p[3]) * t];
export const CHEEK = [0.68, -0.03];
export function colorAt(x, y, z) {
  const X = Math.abs(x);
  let c = GLASS.slice();
  // snout: pink, deeper on its face, the nostrils darker
  if (z > 0.75) {
    const rad = hyp2(x / SN_RX, (y - SN_Y) / SN_RY);
    const onSnout = smooth(1.18, 1.0, rad) * smooth(SN_BACK + 0.16, SN_BACK + 0.3, z);
    if (onSnout > 0) {
      const face = smooth(SN_FRONT - 0.07, SN_FRONT - 0.02, z);
      c = mix(c, mix(PINK_SIDE, PINK, face), onSnout);
      const no = hyp3((X - 0.12) / 0.06, (y - SN_Y) / 0.095, 0);
      if (z > SN_FRONT - 0.09) c = mix(c, NOSTRIL, smooth(1.05, 0.75, no));
    }
  }
  // inner ears: pink on the front face, inset from the edge
  if (y > 0.4 && z > -0.2) {
    const q = earLocal(X, y, z);
    if (q[0] * q[0] + (q[1] - 0.3) ** 2 < 0.5) {
      const d2 = sdTri2(q[0], q[1], -EAR_W + EAR_RND, EAR_RND - 0.2, EAR_W - EAR_RND, EAR_RND - 0.2, 0, EAR_H - EAR_RND) - EAR_RND;
      const front = q[2] + 0.35 * q[0] * q[0] - 0.08 * q[1];
      const inner = smooth(-0.04, -0.09, d2) * smooth(-0.005, 0.02, front) * smooth(0.02, 0.1, q[1]);
      c = mix(c, PINK, inner);
    }
  }
  // cheeks: a soft blush beside the snout, under the eyes
  if (z > 0.3) {
    const b = hyp2((X - CHEEK[0]) / 0.2, (y - CHEEK[1]) / 0.13);
    c = mix(c, BLUSH, smooth(1.0, 0.35, b));
  }
  // legs, tail and the slot frame: a touch more solid, like thicker plastic
  if (y < -0.82 || z < -C - 0.02 || (y > 0.92 && Math.abs(x) < SLOT_HX + 0.03)) c[3] = Math.max(c[3], 0.24);
  return c;
}

/* ---------- the mesh: surface nets on a grid, vertices pulled onto the surface ---------- */
export function grad(x, y, z, e) {
  e = e || 0.004;
  const gx = sdf(x + e, y, z) - sdf(x - e, y, z), gy = sdf(x, y + e, z) - sdf(x, y - e, z), gz = sdf(x, y, z + e) - sdf(x, y, z - e);
  const l = hyp3(gx, gy, gz) || 1;
  return [gx / l, gy / l, gz / l];
}
export function pigMesh(h) {
  h = h || 0.026;
  const x0 = -1.32, y0 = -1.28, z0 = -1.62, x1 = 1.32, y1 = 1.5, z1 = 1.55;
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1;
  const N = nx * ny * nz, val = new Float32Array(N);
  // a coarse pass first; fine samples are only worked out near the surface
  const H = 2 * h, cx = Math.ceil((x1 - x0) / H) + 1, cy = Math.ceil((y1 - y0) / H) + 1, cz = Math.ceil((z1 - z0) / H) + 1;
  const coarse = new Float32Array(cx * cy * cz);
  for (let k = 0; k < cz; k++) for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) coarse[i + cx * (j + cy * k)] = sdf(x0 + i * H, y0 + j * H, z0 + k * H);
  const far = 3.2 * h;
  for (let k = 0; k < nz; k++) {
    const kc = Math.min(cz - 1, Math.round(k / 2)), z = z0 + k * h;
    for (let j = 0; j < ny; j++) {
      const jc = Math.min(cy - 1, Math.round(j / 2)), y = y0 + j * h;
      for (let i = 0; i < nx; i++) {
        const dc = coarse[Math.min(cx - 1, Math.round(i / 2)) + cx * (jc + cy * kc)];
        val[i + nx * (j + ny * k)] = Math.abs(dc) > far ? dc : sdf(x0 + i * h, y, z);
      }
    }
  }
  // one vertex per cell the surface passes through, at the mean of the edge crossings
  const cellVert = new Int32Array((nx - 1) * (ny - 1) * (nz - 1)).fill(-1);
  const pos = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  const cv = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let mask = 0;
    for (let c = 0; c < 8; c++) {
      const v = val[(i + (c & 1)) + nx * ((j + ((c >> 1) & 1)) + ny * (k + ((c >> 2) & 1)))];
      cv[c] = v; if (v < 0) mask |= 1 << c;
    }
    if (mask === 0 || mask === 255) continue;
    let sx = 0, sy = 0, sz = 0, n = 0;
    for (let e = 0; e < 12; e++) {
      const a = E[e][0], b = E[e][1];
      if ((cv[a] < 0) === (cv[b] < 0)) continue;
      const t = cv[a] / (cv[a] - cv[b]);
      sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); sz += ((a >> 2) & 1) + t * (((b >> 2) & 1) - ((a >> 2) & 1)); n++;
    }
    cellVert[i + (nx - 1) * (j + (ny - 1) * k)] = pos.length / 3;
    pos.push(x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h);
  }
  // pull each vertex onto the real surface, then take its normal and colour from the field
  const nv = pos.length / 3, P = new Float32Array(pos.length), Nn = new Float32Array(pos.length), Col = new Float32Array(nv * 4);
  for (let v = 0; v < nv; v++) {
    let x = pos[3 * v], y = pos[3 * v + 1], z = pos[3 * v + 2];
    for (let it = 0; it < 3; it++) {
      const d = sdf(x, y, z); if (Math.abs(d) < 1e-5) break;
      const g = grad(x, y, z), s = clamp(d, -h * 0.7, h * 0.7);
      x -= g[0] * s; y -= g[1] * s; z -= g[2] * s;
    }
    const g = grad(x, y, z, h * 0.35);
    P[3 * v] = x; P[3 * v + 1] = y; P[3 * v + 2] = z;
    Nn[3 * v] = g[0]; Nn[3 * v + 1] = g[1]; Nn[3 * v + 2] = g[2];
    const c = colorAt(x, y, z); Col.set(c, 4 * v);
  }
  // a quad across every grid edge the surface crosses, facing outwards
  const idx = [];
  const cell = (i, j, k) => cellVert[i + (nx - 1) * (j + (ny - 1) * k)];
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const v0 = val[i + nx * (j + ny * k)] < 0;
    if (i < nx - 1 && (val[i + 1 + nx * (j + ny * k)] < 0) !== v0) quad(cell(i, j - 1, k - 1), cell(i, j, k - 1), cell(i, j, k), cell(i, j - 1, k), !v0);
    if (j < ny - 1 && (val[i + nx * (j + 1 + ny * k)] < 0) !== v0) quad(cell(i - 1, j, k - 1), cell(i - 1, j, k), cell(i, j, k), cell(i, j, k - 1), !v0);
    if (k < nz - 1 && (val[i + nx * (j + ny * (k + 1))] < 0) !== v0) quad(cell(i - 1, j - 1, k), cell(i, j - 1, k), cell(i, j, k), cell(i - 1, j, k), !v0);
  }
  return { position: P, normal: Nn, color: Col, index: nv > 65535 ? new Uint32Array(idx) : new Uint16Array(idx) };
}

// the point where a ray straight from the front meets the face (for the eyes)
export function frontPoint(x, y) {
  let z = 2;
  for (let i = 0; i < 80; i++) { const d = sdf(x, y, z); if (d < 1e-4) break; z -= Math.max(d, 1e-3); }
  return { p: [x, y, z], n: grad(x, y, z) };
}
