// Chess pieces, props and the chess city. Same turned shapes as the brand's own post scenes.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const C = {
  navy: '#0E387D', ink: '#08204A', blue: '#2F7FCB', sky: '#8CCBF2', teal: '#13B0AE',
  green: '#6EAC44', orange: '#F8931D', gold: '#F7A81B', red: '#F05354', white: '#FFFFFF', cream: '#FFF4E2',
};

const arc = (cx, cy, R, a, b, n = 14) =>
  [...Array(n + 1)].map((_, i) => {
    const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
    return [Math.max(0, cx + R * Math.cos(t)), cy + R * Math.sin(t)];
  });
const neck = (r0, y0, r1, y1, n = 18) =>
  [...Array(n + 1)].map((_, i) => {
    const t = i / n;
    return [r1 + (r0 - r1) * Math.pow(1 - t, 2.3), y0 + (y1 - y0) * t];
  });
const foot = [[0, 0], [0.5, 0], ...arc(0.5, 0.1, 0.1, -90, 90, 10), [0.44, 0.215]];
const ring2 = [[0.3, 0.2], [0.44, 0.21], ...arc(0.42, 0.29, 0.07, -80, 90, 8), [0.3, 0.365]];
const base = [...foot, ...ring2.slice(1)];

const lathe = (pts, m, seg = 64) => {
  const o = new THREE.Mesh(new THREE.LatheGeometry(pts.map((p) => new THREE.Vector2(p[0], p[1])), seg), m);
  o.castShadow = o.receiveShadow = true;
  return o;
};
const profile = {
  pawn: [...neck(0.38, 0.36, 0.17, 0.98), ...arc(0.2, 1.04, 0.07, -90, 90, 8), [0.15, 1.12], ...arc(0, 1.42, 0.35, -60, 90, 28)],
  bishop: [...neck(0.38, 0.36, 0.16, 1.18), ...arc(0.21, 1.25, 0.07, -90, 90, 8), [0.15, 1.34],
    ...[...Array(24)].map((_, i) => { const t = i / 23; return [0.02 + 0.31 * Math.sin(Math.PI * Math.pow(t, 0.62)) * (1 - t * 0.25) + 0.12 * (1 - t), 1.36 + 0.66 * t]; }),
    ...arc(0, 2.09, 0.09, -70, 90, 12)],
  rook: [...neck(0.4, 0.36, 0.27, 1.02), ...arc(0.3, 1.09, 0.07, -90, 90, 8), [0.36, 1.17], [0.4, 1.22], [0.4, 1.58], [0.28, 1.58], [0.28, 1.5], [0, 1.5]],
  queen: [...neck(0.4, 0.36, 0.165, 1.3, 24), ...arc(0.23, 1.36, 0.06, -90, 90, 8), [0.17, 1.43], ...arc(0.185, 1.485, 0.045, -80, 90, 8), [0.165, 1.55], [0.18, 1.66], [0.215, 1.8], [0.275, 1.95], [0.355, 2.09], [0.375, 2.13], [0.36, 2.15], [0.31, 2.1], [0.27, 2.06], [0.2, 2.13], [0.11, 2.185], [0.06, 2.2], ...arc(0, 2.27, 0.085, -50, 90, 12)],
  king: [...neck(0.4, 0.36, 0.18, 1.3), ...arc(0.24, 1.37, 0.07, -90, 90, 8), [0.18, 1.46], [0.22, 1.52], [0.38, 2.06], ...arc(0.33, 2.08, 0.05, 0, 90, 6), [0, 2.18]],
};
const collar = { pawn: [0.2, 1.04, 0.075] };

// the rim of the queen's crown rises and falls eight times
const scallop = (o) => {
  const p = o.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i), l = Math.hypot(p.getX(i), p.getZ(i));
    if (l > 0.25 && y > 1.9) p.setY(i, y + 0.055 * Math.min(1, (y - 1.9) / 0.2) * Math.cos(8 * Math.atan2(p.getX(i), p.getZ(i))));
  }
  o.geometry.computeVertexNormals();
  return o;
};

function knightHead(m, depth = 0.2) {
  const s = new THREE.Shape(), k = 0.01, p = (x, y) => [-x * k, -y * k];
  const c = (a, b, d, e, f, g) => s.bezierCurveTo(...p(a, b), ...p(d, e), ...p(f, g));
  s.moveTo(...p(37, -34));
  c(42, -88, 62, -150, 13, -200); c(10, -212, 4, -224, -3, -229); c(-9, -221, -12, -212, -12, -203);
  c(-28, -196, -38, -182, -43, -166); c(-54, -150, -66, -138, -71, -122); c(-75, -107, -64, -94, -51, -97);
  c(-44, -99, -41, -106, -31, -107); c(-22, -108, -14, -110, -8, -113); c(-14, -92, -37, -78, -37, -34);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.045, bevelOffset: -0.03, bevelSegments: 6, curveSegments: 18 });
  g.translate(0, 0, -depth / 2);
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = true;
  return o;
}

const box = (w, h, d, m, r = 0.05, seg = 3) => {
  const o = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, seg, r), m);
  o.castShadow = o.receiveShadow = true;
  return o;
};
export { box };

/** One solid colour, used for everything that is not the visitor's own piece. */
export function piece(kind, m, accent = m, seg = 56) {
  const g = new THREE.Group();
  if (kind === 'knight') {
    g.add(lathe([...base, [0.4, 0.38], [0, 0.4]], m, seg), knightHead(m));
    return g;
  }
  const o = lathe([...base, ...profile[kind]], m, kind === 'queen' ? Math.max(48, seg) : seg);
  g.add(kind === 'queen' ? scallop(o) : o);
  crown(kind, g, m, accent);
  return g;
}
function crown(kind, g, m, accent) {
  if (kind === 'rook')
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 + Math.PI / 6, q = box(0.15, 0.22, 0.25, m, 0.03);
      q.position.set(Math.cos(a) * 0.33, 1.65, Math.sin(a) * 0.33);
      q.rotation.y = -a;
      g.add(q);
    }
  if (kind === 'king')
    for (const d of [[0.14, 0.44], [0.4, 0.14]]) {
      const q = box(d[0], d[1], 0.12, accent, 0.035, 4);
      q.position.y = 2.38 + (d[1] < 0.2 ? 0.03 : 0);
      g.add(q);
    }
}

/** The pawn you play as: navy, blue collar, teal and coral foot. The only piece on the site with its own colours, and no face. */
export function hero(mat) {
  const g = new THREE.Group(), [cr, cy, ct] = collar.pawn, t = new THREE.Mesh(new THREE.TorusGeometry(cr, ct, 18, 64), mat(C.blue));
  t.rotation.x = Math.PI / 2;
  t.position.y = cy;
  t.castShadow = true;
  g.add(lathe([...foot, [0, 0.215]], mat(C.red), 72), lathe(ring2, mat(C.teal), 72), lathe(profile.pawn, mat(C.navy), 72), t);
  return g;
}

/** The king from the logo: coral cross, navy crown and body, blue collar, teal and coral foot, no face. Drawn once by tools/sprites.mjs for Our values. */
const kingBody = [...neck(0.38, 0.36, 0.2, 1.0), ...arc(0.2, 1.06, 0.05, -90, 90, 6), [0.19, 1.12], [0.235, 1.2], [0.385, 1.66], ...arc(0.345, 1.69, 0.055, -10, 90, 8), [0, 1.775]];
function cross(m) {
  const s = new THREE.Shape(), a = 0.05, b = 0.095, r = 0.2;
  [[-a, a], [-b, r], [b, r], [a, a], [r, b], [r, -b], [a, -a], [b * 0.8, -r * 1.25], [-b * 0.8, -r * 1.25], [-a, -a], [-r, -b], [-r, b]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 5 });
  g.translate(0, 2.0, -0.035);
  const o = new THREE.Mesh(g, m);
  o.castShadow = o.receiveShadow = true;
  return o;
}
export function logoKing(mat) {
  const g = new THREE.Group(), t = new THREE.Mesh(new THREE.TorusGeometry(0.225, 0.075, 18, 64), mat(C.blue));
  t.rotation.x = Math.PI / 2;
  t.position.y = 1.06;
  t.castShadow = true;
  g.add(lathe([...foot, [0, 0.215]], mat(C.red), 72), lathe(ring2, mat(C.teal), 72), lathe(kingBody, mat(C.navy), 72), t, cross(mat(C.red)));
  return g;
}

export const pawnGeometry = (seg = 20) => new THREE.LatheGeometry([...base, ...profile.pawn].filter((_, i) => i % 2 === 0 || i < 3).map((p) => new THREE.Vector2(p[0], p[1])), seg);

/** A print in a thick white frame, standing on the board. */
export function photo(tex, w, h, mat) {
  const g = new THREE.Group(), b = 0.17;
  const fr = box(w + b * 2, h + b * 2, 0.26, mat('#ffffff'), 0.09, 4);
  fr.position.y = h / 2 + b;
  const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  p.position.set(0, h / 2 + b, 0.134);
  for (const x of [-0.32, 0.32]) { // posts run down into the square, so the frame can be lifted
    const l = box(0.2, 3, 0.14, mat('#ffffff'), 0.04, 2);
    l.position.set(x * w, -1.4, -0.02);
    g.add(l);
  }
  g.add(fr, p);
  return g;
}

/** Tournament clock with two faces. */
export function clock(mat) {
  const g = new THREE.Group(), b = box(2.1, 1.15, 0.7, mat(C.navy), 0.16, 5);
  b.position.y = 0.6;
  g.add(b);
  const hands = [];
  for (const q of [-1, 1]) {
    const f = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.06, 48), mat('#fff'));
    f.rotation.x = Math.PI / 2;
    f.position.set(q * 0.5, 0.6, 0.36);
    g.add(f);
    for (let i = 0; i < 12; i++) {
      const k = box(0.025, i % 3 ? 0.05 : 0.09, 0.02, mat(C.navy), 0.004, 1), a = (i * Math.PI) / 6;
      k.position.set(q * 0.5 + Math.sin(a) * 0.32, 0.6 + Math.cos(a) * 0.32, 0.395);
      k.rotation.z = -a;
      k.castShadow = false;
      g.add(k);
    }
    for (const [l, w, r, c] of [[0.2, 0.045, q > 0 ? 2.2 : 5.2, C.navy], [0.29, 0.03, q > 0 ? 5.6 : 0.6, C.red]]) {
      const pv = new THREE.Group(), h = box(w, l, 0.02, mat(c), 0.008, 1);
      h.position.y = l / 2;
      pv.position.set(q * 0.5, 0.6, 0.41);
      pv.rotation.z = r;
      pv.add(h);
      g.add(pv);
      if (c === C.red) hands.push(pv);
    }
    const bt = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.2, 28), mat(q < 0 ? C.red : C.teal));
    bt.position.set(q * 0.5, q < 0 ? 1.2 : 1.26, 0);
    bt.castShadow = true;
    g.add(bt);
  }
  g.userData.hands = hands;
  return g;
}

/** The roll-up board and pieces students keep. */
export function chessSet(mat) {
  const g = new THREE.Group(), n = 8, q = 0.27, a = mat(C.cream), b = mat('#F0A24A');
  const slab = box(n * q + 0.24, 0.07, n * q + 0.24, a, 0.03, 2);
  slab.position.y = 0.035;
  g.add(slab);
  const t = new THREE.InstancedMesh(new THREE.BoxGeometry(q, 0.02, q), b, 32), M = new THREE.Matrix4();
  let i = 0;
  for (let x = 0; x < n; x++) for (let z = 0; z < n; z++) if ((x + z) % 2) t.setMatrixAt(i++, M.makeTranslation((x - 3.5) * q, 0.075, (z - 3.5) * q));
  t.receiveShadow = true;
  g.add(t);
  const light = mat(C.cream), dark = mat(C.navy);
  const put = (k, m, x, z) => { const o = piece(k, m, m, 20); o.scale.setScalar(0.235); o.position.set((x - 3.5) * q, 0.085, (z - 3.5) * q); if (k === 'knight') o.rotation.y = m === light ? 1.4 : -1.4; g.add(o); };
  const row = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
  row.forEach((k, x) => { put(k, dark, x, 0); put(k, light, x, 7); });
  const pg = pawnGeometry(14);
  for (const [m, z] of [[dark, 1], [light, 6]]) {
    const pw = new THREE.InstancedMesh(pg, m, 8);
    for (let x = 0; x < 8; x++) pw.setMatrixAt(x, new THREE.Matrix4().makeTranslation((x - 3.5) * q, 0.085, ((x === 4 ? (z === 1 ? 3 : 4) : z) - 3.5) * q).scale(new THREE.Vector3(0.235, 0.235, 0.235)));
    pw.castShadow = true;
    g.add(pw);
  }
  return g;
}

/** A hanging lesson board, the kind coaches point at. */
/* a flat piece for the coach's board, cut from the same outline as the turned one */
function flat(kind, m) {
  const g = new THREE.Group(), o = { depth: 0.12, bevelEnabled: false, curveSegments: 10 };
  const add = (pts) => { const q = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y))), o), m); q.castShadow = true; g.add(q); };
  const half = [...base, ...profile[kind]];
  add([...half, ...half.slice().reverse().map(([x, y]) => [-x, y])]);
  if (kind === 'king') { add([[-0.08, 2.1], [0.08, 2.1], [0.08, 2.62], [-0.08, 2.62]]); add([[-0.22, 2.32], [0.22, 2.32], [0.22, 2.47], [-0.22, 2.47]]); }
  if (kind === 'rook') for (const x of [-0.32, 0, 0.32]) add([[x - 0.09, 1.5], [x + 0.09, 1.5], [x + 0.09, 1.76], [x - 0.09, 1.76]]);
  return g;
}
/** A coach's demonstration board: eight by eight, with a rook ready to give a back-rank mate. */
export function lessonBoard(mat) {
  const g = new THREE.Group(), n = 8, q = 0.24, fr = box(n * q + 0.2, n * q + 0.2, 0.14, mat('#fff'), 0.06), at = (v) => (v - 3.5) * q;
  fr.position.y = 1.4;
  g.add(fr);
  const t = new THREE.InstancedMesh(new THREE.BoxGeometry(q, q, 0.02), mat('#F0A24A'), 32);
  let i = 0;
  for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if ((x + y) % 2 === 0) t.setMatrixAt(i++, new THREE.Matrix4().makeTranslation(at(x), 1.4 + at(y), 0.075));
  g.add(t);
  const men = { [C.red]: { king: ['g1'], rook: ['e1'], pawn: ['f2', 'g2', 'h2', 'b3'] }, [C.ink]: { king: ['g8'], bishop: ['b6'], pawn: ['f7', 'g7', 'h7', 'a5'] } };
  for (const [c, sets] of Object.entries(men)) for (const [kind, squares] of Object.entries(sets)) for (const sq of squares) {
    const p = flat(kind, mat(c)), k = kind === 'pawn' ? 0.1 : 0.084;
    p.scale.set(k, k, 0.3);
    p.position.set(at(sq.charCodeAt(0) - 97), 1.4 + at(Number(sq[1]) - 1) - q * 0.4, 0.085);
    g.add(p);
  }
  for (const x of [-0.7, 0.7]) { const l = box(0.1, 0.5, 0.1, mat(C.navy), 0.03, 2); l.position.set(x, 0.24, 0); g.add(l); }
  return g;
}

/**
 * A quiet skyline made of chess pieces, not of any one place. Plain shapes that sit back in the haze.
 */
export function skyline(mat) {
  const g = new THREE.Group(), solid = [];
  const put = (geo, m) => { const q = geo.index ? geo.toNonIndexed() : geo.clone(); for (const k of Object.keys(q.attributes)) if (k !== 'position' && k !== 'normal') q.deleteAttribute(k); solid.push(q.applyMatrix4(m)); };
  const tower = (kind, x, z, w, h) => {
    const T = new THREE.Matrix4().makeTranslation(x, 0, z).scale(new THREE.Vector3(w, w, w)), t = piece(kind, mat, mat, 40), k = h / w;
    t.updateMatrixWorld(true);
    // stretch only the neck, so the head keeps its shape
    const lift = { rook: 1.02, queen: 1.28, bishop: 1.18 }[kind], up = (y) => (y <= 0.4 ? y : y < lift ? 0.4 + (y - 0.4) * (1 + k / (lift - 0.4)) : y + k);
    t.traverse((o) => { if (!o.isMesh) return; const q = o.geometry.clone().applyMatrix4(o.matrixWorld), a = q.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, up(a.getY(i))); put(q, T); });
  };
  tower('rook', -9.4, 0, 1.5, 1.2);
  tower('bishop', -5.6, -1.4, 1.5, 2.2);
  tower('queen', -2.1, 0, 1.6, 2.7);
  tower('rook', 1.9, -0.8, 1.7, 1.7);
  tower('bishop', 5.4, 0, 1.4, 1.5);
  tower('queen', 9, -1, 1.6, 2.2);
  tower('rook', 13, 0, 1.5, 1);
  const walls = new THREE.Mesh(mergeGeometries(solid), mat);
  walls.receiveShadow = true;
  g.add(walls);
  return g;
}
