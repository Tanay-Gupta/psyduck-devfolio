import {
  BufferAttribute, BufferGeometry, CapsuleGeometry, Group, Mesh, PerspectiveCamera, Quaternion, Scene, Vector3, WebGLRenderer,
} from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { flatMaterial, outlineMaterial, shared, toneMaterial } from './materials.js';

const MODEL = '/duck/duck.glb';
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/** A damped spring. Everything that moves here runs on one of these. */
class Spring {
  constructor(value, stiffness, damping) {
    Object.assign(this, { value, target: value, velocity: 0, stiffness, damping });
  }
  step(dt) {
    this.velocity += ((this.target - this.value) * this.stiffness - this.velocity * this.damping) * dt;
    this.value += this.velocity * dt;
    return this.value;
  }
  get still() {
    return Math.abs(this.velocity) < 0.0008 && Math.abs(this.target - this.value) < 0.0008;
  }
}

/** One end of the headband: a short chain of points pulled by wind and gravity. */
class Ribbon {
  static N = 12;
  constructor(anchor, side, color) {
    this.anchor = anchor;
    this.side = side;
    this.seg = 0.105;
    this.pts = Array.from({ length: Ribbon.N }, (_, i) => new Vector3(side * 0.06 * i, -0.05 * i, -0.04 * i).add(anchor));
    this.prev = this.pts.map((p) => p.clone());
    const pos = new Float32Array(Ribbon.N * 2 * 3);
    const uv = new Float32Array(Ribbon.N * 2 * 2);
    const idx = [];
    for (let i = 0; i < Ribbon.N; i++) {
      uv.set([i / (Ribbon.N - 1), 0, i / (Ribbon.N - 1), 1], i * 4);
      if (i) idx.push(2 * i - 2, 2 * i - 1, 2 * i, 2 * i, 2 * i - 1, 2 * i + 1);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(pos.length), 3));
    g.setAttribute('uv', new BufferAttribute(uv, 2));
    g.setIndex(idx);
    this.mesh = new Mesh(g, toneMaterial(color, { shine: 2, dark: 0.12, tone: 0.5, ribbon: true }));
    this.mesh.frustumCulled = false;
  }
  step(dt, t, kick) {
    const tmp = Ribbon.tmp;
    for (let i = 1; i < Ribbon.N; i++) {
      const p = this.pts[i];
      const q = this.prev[i];
      tmp.copy(p).sub(q).multiplyScalar(0.93);
      q.copy(p);
      const gust = 3.4 + Math.sin(t * 1.3 + i * 0.4) * 1.1 + Math.sin(t * 2.9 + this.side) * 0.5;
      p.add(tmp);
      p.x += (gust * 1.25 + this.side * 0.35) * dt * dt;
      p.y += (-1.5 + Math.sin(t * 5.2 - i * 0.62 + this.side * 1.1) * 3.1 - kick * 9) * dt * dt;
      p.z += (-0.9 + Math.sin(t * 3.7 - i * 0.5) * 1.3) * dt * dt;
    }
    this.pts[0].copy(this.anchor);
    for (let k = 0; k < 5; k++) {
      for (let i = 1; i < Ribbon.N; i++) {
        tmp.copy(this.pts[i]).sub(this.pts[i - 1]);
        const len = tmp.length() || 1e-6;
        const fix = (len - this.seg) / len;
        if (i === 1) this.pts[i].addScaledVector(tmp, -fix);
        else {
          this.pts[i].addScaledVector(tmp, -fix * 0.5);
          this.pts[i - 1].addScaledVector(tmp, fix * 0.5);
        }
      }
    }
    this.write();
  }
  write() {
    const { position } = this.mesh.geometry.attributes;
    for (let i = 0; i < Ribbon.N; i++) {
      const p = this.pts[i];
      const w = 0.062 + 0.035 * (i / Ribbon.N);
      position.setXYZ(2 * i, p.x, p.y + w, p.z + 0.02);
      position.setXYZ(2 * i + 1, p.x, p.y - w, p.z - 0.02);
    }
    position.needsUpdate = true;
    this.mesh.geometry.computeVertexNormals();
  }
}
Ribbon.tmp = new Vector3();

/** The > < face it pulls when pressed. */
function squeezedEyes() {
  const g = new Group();
  const ink = flatMaterial('#111111');
  const up = new Vector3(0, 1, 0);
  for (const side of [-1, 1]) {
    const tip = new Vector3(side * 0.185, 1.815, 1.075);
    for (const y of [1.915, 1.72]) {
      const end = new Vector3(side * 0.4, y, 0.97);
      const dir = end.clone().sub(tip);
      const m = new Mesh(new CapsuleGeometry(0.03, dir.length(), 4, 8), ink);
      m.position.copy(tip).addScaledVector(dir, 0.5);
      m.quaternion.copy(new Quaternion().setFromUnitVectors(up, dir.normalize()));
      g.add(m);
    }
  }
  g.visible = false;
  return g;
}

export async function createDuck(canvas, { band = '#1FA8F2', pose = {}, still = false, onReady } = {}) {
  const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(MODEL);

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power', preserveDrawingBuffer: still });
  renderer.setClearColor(0, 0);
  const scene = new Scene();
  const camera = new PerspectiveCamera(22, 1, 1, 40);
  camera.position.set(0, 1.75, 9.6);
  camera.lookAt(0, 1.5, 0);

  const bandMat = toneMaterial(band, { shine: 2, dark: 0.16, tone: 0.5 });
  const look = {
    body: [toneMaterial('#FFFFFF', { dark: 0.13, tone: 0.56 }), 3.4],
    beak: [toneMaterial('#FF7A1F', { shine: 0.8, dark: 0.13, tone: 0.5 }), 2.6],
    eye: [flatMaterial('#111111'), 0],
    glint: [flatMaterial('#FFFFFF'), 0],
    band: [bandMat, 2.4],
  };
  const outlines = [];
  const model = new Group();
  const parts = {};
  gltf.scene.traverse((o) => {
    if (!o.isMesh) return;
    let key = o.name;
    if (!look[key]) key = o.material?.name;
    const [mat, line] = look[key];
    // The file stores small integers plus a scale. Bake that in so the
    // outline shader works in real units.
    o.updateWorldMatrix(true, false);
    const g = o.geometry;
    const pos = new Float32Array(g.attributes.position.count * 3);
    const nor = new Float32Array(pos.length);
    const v = new Vector3();
    for (let i = 0; i < g.attributes.position.count; i++) {
      v.fromBufferAttribute(g.attributes.position, i).applyMatrix4(o.matrixWorld).toArray(pos, i * 3);
      v.fromBufferAttribute(g.attributes.normal, i).normalize().toArray(nor, i * 3);
    }
    const baked = new BufferGeometry().setIndex(g.index);
    baked.setAttribute('position', new BufferAttribute(pos, 3));
    baked.setAttribute('normal', new BufferAttribute(nor, 3));
    if (g.attributes.color) baked.setAttribute('color', g.attributes.color);
    const mesh = new Mesh(baked, mat);
    parts[key] = mesh;
    model.add(mesh);
    if (line) {
      const om = outlineMaterial(line);
      om.userData.width = line;
      outlines.push(om);
      model.add(new Mesh(baked, om));
    }
  });

  const face = new Group();
  face.add(parts.eye, parts.glint);
  parts.glint.visible = pose.glint ?? true;
  const squeezed = squeezedEyes();
  model.add(face, squeezed);

  const ribbons = [new Ribbon(new Vector3(0.05, 2.12, -0.23), 1, band), new Ribbon(new Vector3(-0.05, 2.14, -0.23), -1, band)];
  ribbons.forEach((r) => model.add(r.mesh));
  scene.add(model);

  const s = {
    yaw: new Spring(pose.yaw ?? -0.55, 60, 11),
    pitch: new Spring(pose.pitch ?? 0, 60, 11),
    squash: new Spring(0, 420, 13),
    y: 0,
    vy: 0,
    scroll: 0,
    squeezeUntil: 0,
    nextBlink: 2.4,
  };
  const home = pose.yaw ?? -0.55;

  function resize() {
    const box = canvas.getBoundingClientRect();
    const w = Math.round(canvas.clientWidth || box.width);
    if (!w) return;
    const dpr = still ? (pose.dpr ?? 2) : Math.min(window.devicePixelRatio || 1, w < 420 ? 2 : 1.75);
    renderer.setPixelRatio(dpr);
    renderer.setSize(w, w, false);
    const px = w * dpr;
    const unit = px / 640; // line and dot sizes were tuned at 640px
    shared.uRes.value.set(px, px);
    shared.uDot.value = clamp(7.2 * unit, 5, 15);
    outlines.forEach((m) => (m.uniforms.uWidth.value = m.userData.width * unit));
  }

  let t = 0;
  let last = 0;
  let raf = 0;
  let visible = true;
  let dead = false;

  function update(dt) {
    t += dt;
    s.yaw.step(dt);
    s.pitch.step(dt);
    if (s.y > 0 || s.vy > 0) {
      s.vy -= 26 * dt;
      s.y += s.vy * dt;
      if (s.y <= 0) {
        s.squash.velocity += Math.min(9, -s.vy * 0.95);
        s.y = 0;
        s.vy = 0;
        api.onLand?.();
      }
    }
    const q = clamp(s.squash.step(dt), -0.3, 0.42);
    const breathe = Math.sin(t * 1.9) * 0.008;
    const sy = 1 - q + breathe;
    const sx = 1 + q * 0.55 - breathe * 0.5;
    model.scale.set(sx, sy, sx);
    model.position.y = s.y;
    model.rotation.set(s.pitch.value, s.yaw.value + s.scroll * 0.9, clamp(-s.yaw.velocity * 0.02, -0.12, 0.12));

    const squeezing = pose.squeezed || t < s.squeezeUntil;
    squeezed.visible = squeezing;
    face.visible = !squeezing;
    if (t > s.nextBlink) {
      const b = (t - s.nextBlink) / 0.15;
      const open = b < 1 ? Math.abs(1 - 2 * b) : 1;
      face.scale.y = Math.max(0.08, open);
      face.position.y = 1.82 * (1 - face.scale.y);
      if (b >= 1) s.nextBlink = t + 2.2 + Math.random() * 3.6;
    }
    // redraw the outline wobble eight times a second, like hand-drawn frames
    shared.uBoil.value = Math.floor(t * 8) % 6;
    ribbons.forEach((r) => r.step(dt, t, clamp(s.vy * 0.05, -0.6, 0.6)));
  }

  function frame(now) {
    raf = 0;
    if (dead || !visible) return;
    const dt = Math.min(0.033, (now - (last || now)) / 1000);
    last = now;
    // two half steps keep the springs steady on slow phones
    update(dt / 2);
    update(dt / 2);
    renderer.render(scene, camera);
    raf = requestAnimationFrame(frame);
  }
  const start = () => {
    if (!raf && !dead && visible && !still) {
      last = 0;
      raf = requestAnimationFrame(frame);
    }
  };

  const api = {
    onLand: null,
    /** x and y from -1 to 1, relative to the duck */
    lookAt(x, y) {
      s.yaw.target = clamp(home * 0.45 + x * 0.75, -0.85, 0.85);
      s.pitch.target = clamp(y * 0.16, -0.14, 0.2);
    },
    rest() {
      s.yaw.target = home;
      s.pitch.target = 0;
    },
    press() {
      s.squash.velocity += 5.5;
      s.squeezeUntil = t + 0.75;
      setTimeout(() => {
        if (s.y === 0) s.vy = 3.4;
        s.squash.velocity -= 4;
      }, 110);
      start();
    },
    scroll(p) {
      s.scroll = p;
    },
    setBand(c) {
      bandMat.uniforms.uColor.value.set(c);
      ribbons.forEach((r) => r.mesh.material.uniforms.uColor.value.set(c));
    },
    setVisible(v) {
      visible = v;
      if (v) start();
    },
    resize,
    draw() {
      for (let i = 0; i < (pose.settle ?? 90); i++) update(1 / 60);
      t = pose.settle ? t : 0;
      s.nextBlink = 1e9;
      face.scale.y = 1;
      face.position.y = 0;
      renderer.render(scene, camera);
    },
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose?.();
      });
      renderer.dispose();
    },
  };

  resize();
  // settle the ribbons before anyone sees them
  for (let i = 0; i < 90; i++) update(1 / 60);
  renderer.render(scene, camera);
  onReady?.();
  start();
  return api;
}
