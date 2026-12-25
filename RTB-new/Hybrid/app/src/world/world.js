// The board the whole site stands on. One pawn, eight ranks, one visitor.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { C, piece, hero, photo, clock, chessSet, lessonBoard, skyline, pawnGeometry, box } from './pieces.js';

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
  board.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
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

  let colors = { from: WORLDS[chapters[0].world], to: WORLDS[chapters[0].world], x: 0, z: 0, t: -99 };
  let boardDirty = true;
  const paintBoard = (now) => {
    const { from, to, t } = colors;
    tiles.forEach((q, i) => {
      const k = reduced ? 1 : smooth(clamp((now - t) / 0.5));
      q.y = 0;
      M.identity();
      M.setPosition(q.x, -0.45 + q.y, q.z);
      board.setMatrixAt(i, M);
      col.set(q.dark ? from.b : from.a);
      colB.set(q.dark ? to.b : to.a);
      board.setColorAt(i, col.lerp(colB, k));
    });
    board.instanceMatrix.needsUpdate = true;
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
    return { g, items: [], on: false, t: -99 };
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
  const tex = (u) => { const t = loader.load(u, () => { dirty = 3; wake(); }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const gm = (i) => mat(WORLDS[chapters[i].world].g, { roughness: 0.45 });
  const extras = {};
  opts.build({ place, piece, photo, clock, chessSet, lessonBoard, box, mat, gm, tex, C, S, photos, extras, THREE });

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
  let time = 0, last = 0, chapter = 0, frac = 0, dirty = 3, awake = 3, running = false, raf = 0, W = 1, H = 1, phone = false;
  let hop = null, joy = -99, fromSky = sky.clone(), toSky = sky.clone(), skyT = -99;
  const camP = new THREE.Vector3(), camL = new THREE.Vector3(), tp = new THREE.Vector3(), tl = new THREE.Vector3();
  let fov = 32, first = true;
  stages.forEach((g, i) => (g.on = i === 0));
  stages[0].t = 0.15;

  const setSky = (w) => {
    fromSky.copy(sky);
    toSky.set(w.sky);
    skyT = time;
  };
  const go = (i, instant = false) => {
    if (i === chapter && !instant) return;
    const a = me.position.clone(), b = new THREE.Vector3(0, 0, zOf(RANKS[i]));
    chapter = i;
    room = null;
    if (reduced || instant) { me.position.copy(b); arrive(); return; }
    const n = Math.abs(a.z - b.z) / S;
    hop = { a, b, t: time, d: 0.5 + Math.min(0.2, n * 0.05), h: 0.45 + Math.min(0.3, n * 0.1) };
    // colour, things and camera set off with the pawn, so the picture never trails the words
    arrive();
    if (!running) settle();
    wake();
  };
  // The picture stops drawing once it is off screen. The menu and footer still wear its colour, so finish any change
  // at once instead of leaving them on the old one (a fast scroll used to get stuck that way).
  const settle = () => {
    hop = null;
    me.position.set(0, 0, zOf(RANKS[chapter]));
    sky.copy(toSky);
    fromSky.copy(toSky);
    skyT = colors.t = -99;
    boardDirty = first = true;
    dirty = 3;
    opts.onSky?.('#' + sky.getHexString());
  };
  const arrive = () => {
    const w = WORLDS[chapters[chapter].world];
    // a second move halfway starts from the colours on screen, not from where the first was heading
    const done = reduced ? 1 : smooth(clamp((time - colors.t) / 0.5)), mix = (a, b) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), done).getHexString();
    colors = { from: { a: mix(colors.from.a, colors.to.a), b: mix(colors.from.b, colors.to.b) }, to: w, x: me.position.x, z: me.position.z, t: time };
    setSky(w);
    stages.forEach((g, i) => { const on = i === chapter; if (on !== g.on) { g.on = on; g.t = time; } });
    boardDirty = true;
    dirty = 3;
    opts.onArrive?.(chapter);
    wake();
  };
  // On a tall screen the words sit on top, so the picture is sized and moved to fill what is left under them.
  let fitV = 0, fitY = 0;
  const fit = () => {
    const q = shots[chapter].m, box = opts.room?.(chapter), h = Math.min(H, box?.height ?? H), top = (box?.text ?? h * 0.56) + 14, end = h * (q.end ?? 0.975), [a, b] = q.fit ?? [0.6, 0.95];
    const v = Math.max(h * 0.4, Math.min((W / 390) * 763, (end - top) / (b - a)));
    return [v, a * v - top - Math.max(0, end - top - (b - a) * v) * 0.6];
  };
  let room = null;
  const shot = () => {
    const c = shots[chapter], q = phone ? c.m : c.d;
    return q;
  };
  const resize = () => {
    W = canvas.clientWidth || innerWidth;
    H = canvas.clientHeight || innerHeight;
    phone = W / H < 0.95;
    r.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 2 : 1.75) * quality);
    r.setSize(W, H, false);
    const ms = phone ? 1024 : 2048;
    if (sun.shadow.mapSize.x !== ms) { sun.shadow.mapSize.set(ms, ms); sun.shadow.map?.dispose(); sun.shadow.map = null; }
    room = null;
    cam.aspect = W / H;
    for (const g of stages) for (const it of g.items) {
      const q = phone ? it.m : it.d;
      it.off = !q;
      if (!q) continue;
      it.x = q[0] * S; it.z = q[1] * S;
      it.h.position.set(it.x, 0, it.z);
      it.o.scale.setScalar(q[2]);
      it.h.rotation.y = q[3] ?? 0;
      it.lift = q[4] ?? 0;
    }
    city.position.x = phone ? 0 : opts.cityX ?? 0;
    first = true;
    dirty = 3;
    wake();
  };
  let quality = 1, slow = 0;

  const v = new THREE.Vector3(), o3 = new THREE.Object3D();
  function frame(ts) {
    raf = 0;
    if (!running) return;
    const raw = (ts - last) / 1000;
    const dt = Math.min(0.05, raw || 0.016);
    last = ts;
    time += dt;
    // too slow for this phone? fewer pixels, same picture
    if (raw < 0.2 && raw > 0.026) { if (++slow > 40 && quality > 0.6) { quality -= 0.15; slow = 0; resize(); } } else slow = Math.max(0, slow - 0.5);

    /* hop */
    if (hop) {
      const t = (time - hop.t) / hop.d;
      if (t < 1) { me.position.lerpVectors(hop.a, hop.b, smooth(t)); me.position.y = 4 * hop.h * t * (1 - t) + hop.a.y * (1 - t); }
      else { me.position.copy(hop.b); hop = null; }
    } else {
      const j = time - joy;
      me.position.set(0, 0, zOf(RANKS[chapter]));
      if (j < 0.62 && j >= 0) { const u = j / 0.62; me.position.y = 2.4 * u * (1 - u); }
    }
    const yaw = Math.atan2(cam.position.x - me.position.x, cam.position.z - me.position.z);
    me.rotation.y = yaw;
    /* colour */
    if (time - colors.t < 0.8 || boardDirty) {
      paintBoard(time);
      boardDirty = false;
    }
    const k = reduced ? 1 : smooth(clamp((time - skyT) / 0.45));
    if (k < 1 || dirty) {
      sky.copy(fromSky).lerp(toSky, k);
      s.fog.color.copy(sky);
      hemi.groundColor.copy(sky).lerp(colB.set('#fff'), 0.12); // shadows take the colour of the world, not grey
      hemi.color.copy(sky).lerp(colB, 0.72);
      const w = WORLDS[chapters[chapter].world];
      cityMat.color.lerp(colB.set(w.g), reduced ? 1 : 0.12);
      opts.onSky?.('#' + sky.getHexString());
    }
    const ch = chapters[chapter], f = 1 - Math.exp(-dt * 6), ff = reduced || first ? 1 : f;
    s.fog.near = lerp(s.fog.near, ch.fog[0], ff);
    s.fog.far = lerp(s.fog.far, ch.fog[1], ff);
    s.environmentIntensity = lerp(s.environmentIntensity, ch.env ?? 0.24, ff);
    sun.intensity = lerp(sun.intensity, ch.sun ?? 2.2, ff);
    city.scale.setScalar(lerp(city.scale.x, ch.city, ff));

    /* things on the squares */
    for (const g of stages) for (const it of g.items) {
      const target = g.on && time - g.t > it.delay + 0.12 ? 1 : 0;
      if (reduced) it.k = g.on ? 1 : 0;
      else it.k = clamp(it.k + (target ? dt * 3.2 : -dt * 8));
      it.h.visible = it.k > 0.01 && !it.off;
      if (it.h.visible) { const e = Math.max(0.001, smooth(it.k)); it.h.scale.setScalar(e); it.h.position.y = it.lift * e; }
    }
    if (crowd) {
      const st = stages[crowd.userData.chapter], age = time - st.t;
      crowd.visible = st.on || (!reduced && age < 0.2);
      if (crowd.visible) {
        crowd.userData.list.forEach((p, i) => {
          const d = Math.hypot(p.x, p.z), u = reduced ? 1 : st.on ? clamp((age - 0.12 - d * 0.025) / 0.4) : 1 - clamp(age / 0.16);
          const e = smooth(u);
          o3.position.set(p.x, 0, p.z);
          o3.scale.setScalar(Math.max(0.0001, p.k * e));
          o3.updateMatrix();
          crowd.setMatrixAt(i, o3.matrix);
        });
        crowd.instanceMatrix.needsUpdate = true;
      }
    }
    extras.tick?.(time, reduced);

    /* camera */
    const c = shot(), z0 = zOf(RANKS[chapter]);
    tp.set(c.pos[0], c.pos[1], z0 + c.pos[2] - frac * 1.6);
    tl.set(c.look[0], c.look[1], z0 + c.look[2]);
    const cf = reduced || first ? 1 : 1 - Math.exp(-dt * 6);
    camP.lerp(tp, cf);
    camL.lerp(tl, cf);
    fov = lerp(fov, c.fov, cf);
    first = false;
    cam.position.copy(camP);
    cam.fov = fov;
    if (phone) {
      room ??= fit();
      fitV = lerp(fitV, room[0], cf);
      fitY = lerp(fitY, room[1], cf);
      cam.setViewOffset(W, fitV, 0, fitY, W, H);
    } else if (cam.view) { cam.clearViewOffset(); cam.aspect = W / H; }
    cam.updateProjectionMatrix();
    cam.lookAt(camL);
    sun.target.position.set(0, 0, camL.z - 3);
    const sd = ch.sunDir ?? [-7, 12, 8];
    v.set(sd[0], sd[1], sd[2] + camL.z - 3);
    sun.position.lerp(v, first ? 1 : 1);
    r.render(s, cam);
    if (dirty) dirty--;
    if (dirty || k < 1 || (!reduced && time < awake)) raf = requestAnimationFrame(frame); // nothing moving, nothing drawn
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

  resize();
  paintBoard(0);
  return {
    go, resize, hit,
    scroll(f) { frac = clamp(f, -0.6, 0.6); if (reduced) dirty = 2; wake(); },
    pointer() {},
    tap(px, py) { const h = hit(px, py); if (h.me) { joy = time; onTap(); } wake(); return h; },
    run(b) { running = b; if (b) wake(); else { cancelAnimationFrame(raf); raf = 0; settle(); } },
    state: () => ({ chapter, quality, calls: r.info.render.calls, tris: r.info.render.triangles, time }),
    dispose() { running = false; cancelAnimationFrame(raf); r.dispose(); s.traverse((o) => { o.geometry?.dispose?.(); }); },
  };
}
