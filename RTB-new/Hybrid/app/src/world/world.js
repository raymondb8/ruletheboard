// The board the whole site stands on. One pawn, eight ranks, one visitor.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { C, piece, hero, photo, clock, block, chessSet, lessonBoard, skyline, pawnGeometry, box } from './pieces.js';

export const S = 3.2; // one square
export const RANKS = [2, 4, 5, 6, 7, 8]; // a real pawn's way up the e-file
const zOf = (rank) => -(rank - 2) * S;

/** sky, light square, dark square, colour of the big pieces around you */
export const WORLDS = {
  coral: { sky: '#F4615F', a: '#F9716D', b: '#E95553', g: '#E24B4E', ink: '#08204A' },
  teal: { sky: '#2BBDB9', a: '#42C8C3', b: '#20AFAB', g: '#19A5A1', ink: '#08204A' },
  orange: { sky: '#FB9E2C', a: '#FDAC46', b: '#F4931F', g: '#F28A17', ink: '#08204A' },
  blue: { sky: '#8FD0F5', a: '#A8DBF8', b: '#7CC4EE', g: '#74BFEC', ink: '#08204A' },
  green: { sky: '#8CC861', a: '#9CD274', b: '#7DBA52', g: '#77B64C', ink: '#08204A' },
  gold: { sky: '#FFC93F', a: '#FFD76E', b: '#F8B92A', g: '#F3B32B', ink: '#08204A' },
};

const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (t) => t * t * (3 - 2 * t);

export function createWorld(canvas, opts) {
  const { reduced = false, photos = {}, chapters, onTap = () => {}, shots } = opts;
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFShadowMap;
  r.shadowMap.autoUpdate = false; // drawn again only when something that casts one has moved
  r.toneMapping = THREE.NoToneMapping;
  r.setClearColor(0, 0);
  const s = new THREE.Scene();
  const sky = new THREE.Color(WORLDS[chapters[0].world].sky);
  s.fog = new THREE.Fog(sky, 14, 44);
  const pm = new THREE.PMREMGenerator(r);
  s.environment = pm.fromScene(new RoomEnvironment(), 0.03).texture;
  s.environmentIntensity = 0.24;
  pm.dispose();
  const cam = new THREE.PerspectiveCamera(32, 1, 0.1, 120);

  const mats = new Map();
  const mat = (c, o = {}) => {
    const k = c + JSON.stringify(o);
    if (!mats.has(k)) mats.set(k, new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.36, clearcoat: 0.55, clearcoatRoughness: 0.2, ...o }));
    return mats.get(k);
  };
  const sun = new THREE.DirectionalLight('#fff3e0', 2.2);
  sun.castShadow = true;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 13, bottom: -13, near: 1, far: 60 });
  const hemi = new THREE.HemisphereLight('#ffffff', sky, 1);
  s.add(sun, sun.target, hemi);

  /* ---- the board ---- */
  const X0 = -9, X1 = 8, R0 = -2, R1 = 15, tiles = [];
  for (let x = X0; x <= X1; x++) for (let k = R0; k <= R1; k++) tiles.push({ x: x * S, z: zOf(k), dark: (x + 100 + k) % 2 === 0, file: x + 4, rank: k });
  const tm = new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.25 });
  const board = new THREE.InstancedMesh(new RoundedBoxGeometry(S * 0.985, 0.9, S * 0.985, 3, 0.07), tm, tiles.length);
  board.receiveShadow = true;
  board.frustumCulled = false;
  s.add(board);
  const M = new THREE.Matrix4(), col = new THREE.Color(), colB = new THREE.Color();

  // square names on the e-file, where the pawn walks
  const nameTag = (t) => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    g.font = '800 74px "Bricolage Grotesque", sans-serif';
    g.fillStyle = '#fff';
    g.textBaseline = 'alphabetic';
    g.fillText(t, 10, 100);
    const x = new THREE.CanvasTexture(c);
    x.colorSpace = THREE.SRGBColorSpace;
    x.anisotropy = 8;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.85), new THREE.MeshBasicMaterial({ map: x, transparent: true, opacity: 0.85, depthWrite: false }));
    m.rotation.x = -Math.PI / 2;
    return m;
  };
  const tags = [];
  for (let k = 1; k <= 8; k++) {
    const t = nameTag('e' + k);
    t.position.set(-S / 2 + 0.56, 0.012, zOf(k) + S / 2 - 0.46);
    s.add(t);
    tags.push(t);
  }

  M.identity();
  tiles.forEach((q, i) => { M.setPosition(q.x, -0.45, q.z); board.setMatrixAt(i, M); });
  // the colours of every stop, ready to mix
  const paint = chapters.map((c) => Object.fromEntries(Object.entries(WORLDS[c.world]).map(([k, h]) => [k, new THREE.Color(h)])));
  const colA = new THREE.Color();
  // two strong colours mix to mud halfway, so the middle of the change goes through a paler one
  const white = new THREE.Color('#fff'), blend = (o, a, b, k) => o.lerpColors(a, b, k).lerp(white, 0.7 * k * (1 - k));
  const paintBoard = (from, to, k) => {
    blend(col, from.a, to.a, k);
    blend(colB, from.b, to.b, k);
    tiles.forEach((q, i) => board.setColorAt(i, q.dark ? colB : col));
    board.instanceColor.needsUpdate = true;
  };

  /* ---- the city at the far side ---- */
  const cityMat = new THREE.MeshPhysicalMaterial({ color: WORLDS[chapters[0].world].g, roughness: 0.5, clearcoat: 0.3 });
  const city = skyline(cityMat);
  city.position.set(0, 0, zOf(10.3));
  s.add(city);

  /* ---- things that stand around each stop ---- */
  const stages = chapters.map((c, i) => {
    const g = new THREE.Group();
    g.position.z = zOf(RANKS[i]);
    s.add(g);
    return { g, items: [] };
  });
  // d and m are [x, z, size, turn, lift] on a wide and on a tall screen, in squares from the pawn; m = null leaves it out
  const place = (i, o, d, m = d, delay = 0) => {
    const h = new THREE.Group();
    h.add(o);
    h.scale.setScalar(0.0001);
    h.visible = false;
    stages[i].g.add(h);
    stages[i].items.push({ h, o, d, m, delay, x: 0, z: 0, v: 0, k: 0 });
    return h;
  };
  const loader = new THREE.TextureLoader();
  // photos go to the graphics card as they load, not when you scroll to them
  const tex = (u) => { let ok; const here = new Promise((y) => (ok = y)), t = loader.load(u, () => { r.initTexture(t); ok(); dirty = 3; shade = 3; wake(); }); t.userData.here = here; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const gm = (i) => mat(WORLDS[chapters[i].world].g, { roughness: 0.45 });
  const extras = {};
  opts.build({ place, piece, photo, clock, block, chessSet, lessonBoard, box, mat, gm, tex, C, S, photos, extras, THREE });

  // one pawn for every student: ten by ten
  let crowd = null;
  if (opts.crowd) {
    const { chapter, n = 100 } = opts.crowd, g = pawnGeometry(18), list = [];
    crowd = new THREE.InstancedMesh(g, mat('#3E93D6'), n);
    crowd.castShadow = crowd.receiveShadow = true;
    crowd.frustumCulled = false;
    for (let i = 0; i < n; i++) {
      const cx = i % 10, cz = Math.floor(i / 10);
      list.push({ x: (cx - 4.5 + (cz % 2 ? 0.25 : -0.25)) * 1.06, z: -1.9 - cz * 1.02, k: 0.5 });
    }
    crowd.userData = { list, chapter };
    stages[chapter].g.add(crowd);
  }

  /* ---- the pawn ---- */
  const me = new THREE.Group();
  me.position.set(0, 0, zOf(RANKS[0]));
  s.add(me);
  const cur = hero(mat);
  me.add(cur);
  cur.scale.setScalar(1.36);

  /* ---- state ---- */
  const N = chapters.length, block0 = extras.block;
  let shade = 3, seen = '', time = 0, last = 0, chapter = 0, frac = 0, drift = 0, dirty = 3, awake = 3, running = false, raf = 0, W = 1, H = 1, phone = false;
  // P is where the picture is on the walk, goal is where the page is scrolled to: 0 is the first stop, 1.5 is halfway between the second and the third
  let P = 0, goal = 0, joy = -99, tint = '', born = block0 ? NaN : 0;
  const camP = new THREE.Vector3(), camL = new THREE.Vector3(), v = new THREE.Vector3(), o3 = new THREE.Object3D();

  const to = (p, instant = false) => {
    goal = clamp(reduced ? Math.round(p) : p, 0, N - 1);
    if (instant || reduced) { P = goal; dirty = 3; }
    if (!running) settle();
    wake();
  };
  // The picture stops drawing once it is off screen. The menu and footer still wear its colour, so finish any change
  // at once instead of leaving them on the old one (a fast scroll used to get stuck that way).
  const settle = () => { P = goal; dirty = 3; arrive(); color(); };
  // the whole page wears this colour, so only pass it on when it is a new one
  const say = () => { const c = '#' + sky.getHexString(); if (c !== seen) opts.onSky?.((seen = c)); };
  const arrive = () => {
    const i = Math.round(P);
    if (i === chapter) return;
    chapter = i;
    rooms[i] = null;
    opts.onArrive?.(i);
  };
  const leg = () => { const i = Math.min(N - 1, Math.floor(P + 1e-5)), u = clamp(P - i); return [i, Math.min(N - 1, i + 1), u < 1e-4 ? 0 : u]; };
  const color = () => {
    const [i, j, u] = leg(), k = smooth(clamp((u - 0.32) / 0.36)), a = paint[i], b = paint[j];
    const now = a.sky.equals(b.sky) || k === 0 ? a.sky.getHexString() : k === 1 ? b.sky.getHexString() : i + k;
    if (now === tint) return;
    tint = now;
    blend(sky, a.sky, b.sky, k);
    s.fog.color.copy(sky);
    hemi.groundColor.copy(sky).lerp(colA.set('#fff'), 0.12); // shadows take the colour of the world, not grey
    hemi.color.copy(sky).lerp(colA, 0.72);
    blend(cityMat.color, a.g, b.g, k);
    paintBoard(a, b, k);
    say();
  };

  // On a tall screen the words sit on top, so the picture is sized and moved to fill what is left under them.
  const rooms = [];
  const fit = (i) => {
    const q = shots[i].m, box = opts.room?.(i), h = Math.min(H, box?.height ?? H), top = (box?.text ?? h * 0.56) + 14, end = h * (q.end ?? 0.975), [a, b] = q.fit ?? [0.6, 0.95];
    const v = Math.max(h * 0.4, Math.min((W / 390) * 763, (end - top) / (b - a)));
    return [v, a * v - top - Math.max(0, end - top - (b - a) * v) * 0.6];
  };
  const room = (i) => (rooms[i] ??= fit(i));
  const pixels = () => { r.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 2 : 1.75) * quality); r.setSize(W, H, false); };
  const resize = () => {
    W = canvas.clientWidth || innerWidth;
    H = canvas.clientHeight || innerHeight;
    phone = W / H < 0.95;
    pixels();
    const ms = phone ? 1024 : 2048;
    if (sun.shadow.mapSize.x !== ms) { sun.shadow.mapSize.set(ms, ms); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    rooms.length = 0;
    cam.aspect = W / H;
    for (const g of stages) for (const it of g.items) {
      const q = phone ? it.m : it.d;
      it.off = !q;
      if (!q) continue;
      // in a short, wide window the headline runs on two long lines, so the block steps aside
      it.x = (q[0] + (!phone && it.h === extras.block?.hold ? clamp((W / H - 1.7) * 1.6, 0, 1.1) : 0)) * S; it.z = q[1] * S;
      it.h.position.set(it.x, 0, it.z);
      it.o.scale.setScalar(q[2]);
      it.h.rotation.y = q[3] ?? 0;
      it.lift = q[4] ?? 0;
    }
    city.position.x = phone ? 0 : opts.cityX ?? 0;
    dirty = shade = 3;
    wake();
  };
  let quality = 1, slow = 0;
  const stood = new THREE.Vector3(0, -9, 0), seat = { p: new THREE.Vector3(), q: new THREE.Quaternion(), s: new THREE.Vector3(1, 1, 1), out: new THREE.Vector3() }, face = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);

  // One square to the next in a single hop. The very first time it jumps out of the block onto e2, and plays e2 to e4 from there.
  const walk = (i, j, u) => {
    const z = zOf(RANKS[i]), far = Math.abs(RANKS[j] - RANKS[i]), hop = (t, h) => { me.position.set(0, 4 * h * t * (1 - t), lerp(z, zOf(RANKS[j]), smooth(t))); };
    me.visible = true;
    let out = 1;
    if (i === 0 && block0) {
      if (u < 0.45) {
        block0.seat.getWorldPosition(seat.p);
        block0.seat.getWorldQuaternion(seat.q);
        block0.seat.getWorldScale(seat.s);
        seat.out.set(0, 0.35, 1).applyQuaternion(seat.q).multiplyScalar(2.3).add(seat.p);
      }
      out = smooth(clamp((u - 0.02) / 0.42));
      if (u > 0.48) hop(clamp((u - 0.5) / 0.48), 0.75);
      else {
        const a = (1 - out) * (1 - out), b = 2 * out * (1 - out);
        me.position.set(a * seat.p.x + b * seat.out.x, a * seat.p.y + b * (seat.out.y + 0.6), a * seat.p.z + b * seat.out.z);
        me.visible = u > 0 || block0.seat.visible;
      }
    } else hop(clamp((u - 0.08) / 0.84), 0.45 + Math.min(0.3, far * 0.1));
    if (time - joy < 0.62) { const t = (time - joy) / 0.62; me.position.y += (out < 1 ? 1.4 : 2.4) * t * (1 - t); }
    face.setFromAxisAngle(UP, Math.atan2(cam.position.x - me.position.x, cam.position.z - me.position.z));
    if (out < 1) { me.quaternion.slerpQuaternions(seat.q, face, out); me.scale.setScalar(lerp(seat.s.x, 1, out)); } else { me.quaternion.copy(face); me.scale.setScalar(1); }
  };
  function frame(ts) {
    raf = 0;
    if (!running) return;
    const raw = (ts - last) / 1000;
    const dt = Math.min(0.05, raw || 0.016);
    last = ts;
    time += dt;
    // too slow for this phone? fewer pixels, same picture
    if (raw < 0.2 && raw > 0.026) { if (++slow > 40 && quality > 0.6) { quality -= 0.15; slow = 0; pixels(); } } else slow = Math.max(0, slow - 0.5);

    /* the way there: right behind your scroll, but never so fast that you can't follow it */
    const d = goal - P, step = Math.max(P < 1 && block0 ? 1.2 : 1.8, Math.abs(d) * 3.2) * dt; // the first one is two jumps, so it gets more time
    P = Math.abs(d) <= step ? goal : P + Math.sign(d) * step;
    if (d) dirty = Math.max(dirty, 2);
    arrive();
    color();
    const [i, j, u] = leg(), e = smooth(u), A = chapters[i], B = chapters[j];
    s.fog.near = lerp(A.fog[0], B.fog[0], e);
    s.fog.far = lerp(A.fog[1], B.fog[1], e);
    city.scale.setScalar(lerp(A.city, B.city, e));

    /* things on the squares: they grow as you get near and make room as you leave */
    stages.forEach((g, n) => {
      const away = Math.abs(P - n);
      for (const it of g.items) {
        const was = it.k;
        it.k = it.h === block0?.hold ? (born >= 0 ? clamp((0.74 - away) / 0.26) : 0) : clamp((0.66 - away - it.delay) / 0.36);
        if (it.k !== was) shade = 2;
        it.h.visible = it.k > 0.01 && !it.off;
        if (it.h.visible) { const q = Math.max(0.001, smooth(it.k)); it.h.scale.setScalar(q); it.h.position.y = it.lift * q; }
      }
    });
    if (block0 && born >= 0 && (born < block0.rest || reduced) && i === 0 && u < 0.45) {
      born = reduced ? block0.rest : born + dt;
      block0.pose(born);
      shade = 2;
    }
    walk(i, j, u);
    if (crowd) {
      const near = 1 - Math.abs(P - crowd.userData.chapter);
      crowd.visible = near > 0.3;
      if (crowd.visible && near !== crowd.userData.near) {
        shade = 2;
        crowd.userData.near = near;
        crowd.userData.list.forEach((p, n) => {
          o3.position.set(p.x, 0, p.z);
          o3.scale.setScalar(Math.max(0.0001, p.k * smooth(clamp((near - 0.34 - Math.hypot(p.x, p.z) * 0.022) / 0.3))));
          o3.updateMatrix();
          crowd.setMatrixAt(n, o3.matrix);
        });
        crowd.instanceMatrix.needsUpdate = true;
      }
    }
    extras.tick?.(time, reduced);

    /* camera: waits until the pawn is out of the block, then travels with it */
    const a = shots[i][phone ? 'm' : 'd'], b = shots[j][phone ? 'm' : 'd'], za = zOf(RANKS[i]), zb = zOf(RANKS[j]), cu = i === 0 && block0 ? smooth(clamp((u - 0.24) / 0.76)) : e;
    drift = reduced ? frac : lerp(drift, frac, 1 - Math.exp(-dt * 6));
    camP.set(lerp(a.pos[0], b.pos[0], cu), lerp(a.pos[1], b.pos[1], cu), lerp(za + a.pos[2], zb + b.pos[2], cu) - drift * 1.6);
    camL.set(lerp(a.look[0], b.look[0], cu), lerp(a.look[1], b.look[1], cu), lerp(za + a.look[2], zb + b.look[2], cu));
    cam.position.copy(camP);
    cam.fov = lerp(a.fov, b.fov, cu);
    if (phone) {
      const p = room(i), q = room(j);
      cam.setViewOffset(W, lerp(p[0], q[0], cu), 0, lerp(p[1], q[1], cu), W, H);
    } else if (cam.view) { cam.clearViewOffset(); cam.aspect = W / H; }
    cam.updateProjectionMatrix();
    cam.lookAt(camL);
    // the light stands still at each stop, so the shadows can too
    if (sun.target.position.z !== camL.z - 3) shade = 2;
    sun.target.position.set(0, 0, camL.z - 3);
    sun.position.set(-7, 12, camL.z + 5);
    if (stood.distanceToSquared(me.position) > 1e-7) { stood.copy(me.position); shade = 2; }
    if (shade) { r.shadowMap.needsUpdate = true; shade--; }
    r.render(s, cam);
    if (dirty) dirty--;
    if (dirty || (!reduced && (time < awake || (block0 && chapter === 0 && born < block0.rest)))) raf = requestAnimationFrame(frame); // nothing moving, nothing drawn
  }
  function wake() { awake = time + 2.6; if (running && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  const ray = new THREE.Raycaster(), n2 = new THREE.Vector2(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hit = (px, py) => {
    n2.set((px / W) * 2 - 1, -(py / H) * 2 + 1);
    ray.setFromCamera(n2, cam);
    v.copy(me.position); v.y += 1.2;
    if (ray.ray.distanceToPoint(v) < 1) return { me: true };
    const p = ray.ray.intersectPlane(ground, new THREE.Vector3());
    return p && p.distanceTo(cam.position) < 40 ? { x: Math.round(p.x / S) * S, z: Math.round(p.z / S) * S } : {};
  };

  // Get every stop ready before you scroll to it: without this the first visit to each one hitches.
  const warm = async () => {
    await r.compileAsync(s, cam);
    if (gone) return;
    const all = [], put = [];
    s.traverse((o) => { if (o.isMesh) all.push([o, o.frustumCulled]); });
    for (const g of stages) for (const it of g.items) { put.push([it.h, it.h.visible]); it.h.visible = !it.off; }
    if (crowd) { put.push([crowd, crowd.visible]); crowd.visible = true; }
    all.forEach(([o]) => (o.frustumCulled = false));
    // drawn into one pixel, and the real picture goes over it before anything reaches the screen
    r.shadowMap.needsUpdate = true;
    r.setViewport(0, 0, 1, 1); r.render(s, cam); r.setViewport(0, 0, W, H);
    all.forEach(([o, c]) => (o.frustumCulled = c));
    put.forEach(([o, c]) => (o.visible = c));
    r.shadowMap.needsUpdate = true;
    r.render(s, cam);
    dirty = shade = 3;
    wake();
  };
  // the block glides in once everything is ready, its photos too, so nothing hitches and no square is empty. They start loading with the page itself (scripts/prerender.mjs). On a bad connection it stops waiting after 2 seconds.
  const begin = () => Promise.race([extras.ready, new Promise((y) => setTimeout(y, 2000))]).then(() => { if (!gone && !(born >= 0)) { born = 0; performance.mark('block'); wake(); } });
  let gone = false;

  resize();
  color();
  return {
    warm,
    to, begin, resize, hit,
    scroll(f) { frac = clamp(f, -0.6, 0.6); if (reduced) dirty = 2; wake(); },
    pointer() {},
    tap(px, py) { const h = hit(px, py); if (h.me) { joy = time; onTap(); } wake(); return h; },
    run(b) { running = b; if (b) wake(); else { cancelAnimationFrame(raf); raf = 0; settle(); } },
    state: () => ({ chapter, P, quality, calls: r.info.render.calls, tris: r.info.render.triangles, time }),
    dispose() { gone = true; running = false; cancelAnimationFrame(raf); r.dispose(); s.traverse((o) => { o.geometry?.dispose?.(); }); },
  };
}
