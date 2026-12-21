import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Daraxt va butalar uchun "barg kartochkasi" geometriyasi: toj yuzlab mayda barg to‘plami
 * tekisliklaridan (alpha-test tekstura) yig‘iladi — siluet tishli, orasidan yorug‘lik o‘tadi,
 * soyasi ham barg shaklida tushadi. Normal vektorlar toj markazidan tashqariga yo‘naltirilgan
 * (hajmli, yumshoq yoritilish).
 */

let s = 1;
const rnd = () => {
  s = (s * 16807) % 2147483647;
  return (s - 1) / 2147483646;
};

let leafTex: THREE.Texture | null = null;
/** Barg to‘plami teksturasi: shaffof fonda turli yashil tusdagi uchli barglar, o‘rta tomiri bilan */
export function leafClusterTexture() {
  if (leafTex) return leafTex;
  const n = 256;
  const c = document.createElement('canvas');
  c.width = c.height = n;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, n, n);
  s = 4242;
  const leaves = 120;
  for (let i = 0; i < leaves; i++) {
    // to‘plam markaziga yaqinroq zichroq
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * n * 0.4;
    const x = n / 2 + Math.cos(a) * r;
    const y = n / 2 + Math.sin(a) * r;
    const len = n * (0.06 + rnd() * 0.045);
    const wid = len * (0.38 + rnd() * 0.15);
    const rot = rnd() * Math.PI * 2;
    // oq-yashil asos: rang instans rangi bilan bo‘yaladi
    const l = 135 + rnd() * 85;
    const yel = rnd() * 18;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.moveTo(-len, 0);
    ctx.quadraticCurveTo(-len * 0.1, -wid, len, 0);
    ctx.quadraticCurveTo(-len * 0.1, wid, -len, 0);
    ctx.closePath();
    ctx.fillStyle = `rgb(${Math.round(l * 0.86 + yel)},${Math.round(l)},${Math.round(l * 0.7)})`;
    ctx.fill();
    // o‘rta tomir
    ctx.strokeStyle = `rgba(255,255,230,${0.18 + rnd() * 0.12})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-len * 0.9, 0);
    ctx.lineTo(len * 0.85, 0);
    ctx.stroke();
    ctx.restore();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.generateMipmaps = true;
  leafTex = t;
  return t;
}

let barkTex: THREE.Texture | null = null;
/** Daraxt po‘stlog‘i: vertikal yoriqlar va dog‘lar */
export function barkTexture() {
  if (barkTex) return barkTex;
  const w = 128;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#6b5644';
  ctx.fillRect(0, 0, w, h);
  s = 313;
  for (let i = 0; i < 70; i++) {
    const x = rnd() * w;
    const y0 = rnd() * h;
    const len = 30 + rnd() * 120;
    ctx.strokeStyle = rnd() > 0.5 ? 'rgba(40,30,22,0.75)' : 'rgba(150,130,110,0.35)';
    ctx.lineWidth = 1 + rnd() * 3;
    ctx.beginPath();
    ctx.moveTo(x, y0);
    for (let y = y0; y < y0 + len; y += 8) ctx.lineTo(x + (rnd() - 0.5) * 4, y);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 3);
  t.colorSpace = THREE.SRGBColorSpace;
  barkTex = t;
  return t;
}

export function barkMaterial() {
  return new THREE.MeshStandardMaterial({ map: barkTexture(), bumpMap: barkTexture(), bumpScale: 2.5, roughness: 0.95 });
}

/** Barg materiali: alpha-test (shaffof qirralar), ikki tomonlama, soyaga ham barg shakli */
export function leafMaterial() {
  return new THREE.MeshStandardMaterial({
    map: leafClusterTexture(),
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.78,
    metalness: 0,
    envMapIntensity: 0.5,
  });
}

interface CardOpts {
  count: number;
  /** toj hajmi (yarim o‘qlar) */
  radii: [number, number, number];
  center: [number, number, number];
  size: [number, number];
  /** 0 — butun hajm, 1 — faqat sirt */
  shell: number;
  /** konus shakli (sarv): yuqoriga torayadi */
  cone?: boolean;
  seed: number;
}

function cards(o: CardOpts) {
  s = o.seed;
  const pos: number[] = [];
  const nor: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const t1 = new THREE.Vector3();
  const t2 = new THREE.Vector3();
  const out = new THREE.Vector3();
  for (let i = 0; i < o.count; i++) {
    // ellipsoid ichida (sirtga moyil) tasodifiy nuqta
    let dx = 0;
    let dy = 0;
    let dz = 0;
    for (;;) {
      dx = rnd() * 2 - 1;
      dy = rnd() * 2 - 1;
      dz = rnd() * 2 - 1;
      const d2 = dx * dx + dy * dy + dz * dz;
      if (d2 > 1 || d2 < 0.01) continue;
      const d = Math.sqrt(d2);
      const rr = o.shell + (1 - o.shell) * Math.sqrt(rnd());
      dx = (dx / d) * rr;
      dy = (dy / d) * rr;
      dz = (dz / d) * rr;
      break;
    }
    let rx = o.radii[0];
    let rz = o.radii[2];
    if (o.cone) {
      const k = Math.max(0.08, 1 - (dy * 0.5 + 0.5)) * 1.1;
      rx *= k;
      rz *= k;
    }
    v.set(o.center[0] + dx * rx, o.center[1] + dy * o.radii[1], o.center[2] + dz * rz);
    out.set(dx, dy * 0.8 + 0.2, dz).normalize();
    // tekislik yo‘nalishi: tashqariga moyil + tasodifiy burilish
    n.set(rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1).normalize().lerp(out, 0.45).normalize();
    t1.set(0, 1, 0);
    if (Math.abs(n.y) > 0.9) t1.set(1, 0, 0);
    t1.cross(n).normalize();
    t2.copy(n).cross(t1).normalize();
    const rot = rnd() * Math.PI * 2;
    const ca = Math.cos(rot);
    const sa = Math.sin(rot);
    const a = new THREE.Vector3().copy(t1).multiplyScalar(ca).addScaledVector(t2, sa);
    const b = new THREE.Vector3().copy(t1).multiplyScalar(-sa).addScaledVector(t2, ca);
    const sz = o.size[0] + rnd() * (o.size[1] - o.size[0]);
    const base = pos.length / 3;
    const corners: [number, number, number, number][] = [
      [-1, -1, 0, 0],
      [1, -1, 1, 0],
      [1, 1, 1, 1],
      [-1, 1, 0, 1],
    ];
    for (const [cx, cy, u, w] of corners) {
      const px = v.x + (a.x * cx + b.x * cy) * sz * 0.5;
      const py = v.y + (a.y * cx + b.y * cy) * sz * 0.5;
      const pz = v.z + (a.z * cx + b.z * cy) * sz * 0.5;
      pos.push(px, py, pz);
      // hajmli yoritilish: normal toj markazidan tashqariga
      const nx = (px - o.center[0]) / o.radii[0];
      const ny = (py - o.center[1]) / o.radii[1] + 0.25;
      const nz = (pz - o.center[2]) / o.radii[2];
      const l = Math.hypot(nx, ny, nz) || 1;
      nor.push(nx / l, ny / l, nz / l);
      uv.push(u, w);
    }
    idx.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/**
 * Bargli daraxt toji (birlik o‘lcham: ≈ 1 radiusli), uch-to‘rt bo‘lakli notekis siluet.
 * variant — boshqa tasodifiy shakl.
 */
export function crownGeometry(variant = 0) {
  s = 100 + variant * 37;
  const lobes: CardOpts[] = [
    { count: 150, radii: [1, 0.88, 1], center: [0, 0, 0], size: [0.55, 0.85], shell: 0.45, seed: 11 + variant * 7 },
  ];
  for (let i = 0; i < 3; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 0.45 + rnd() * 0.25;
    lobes.push({
      count: 55,
      radii: [0.62, 0.55, 0.62],
      center: [Math.cos(a) * r, (rnd() - 0.3) * 0.5, Math.sin(a) * r],
      size: [0.45, 0.7],
      shell: 0.5,
      seed: 50 + variant * 13 + i,
    });
  }
  return mergeGeometries(lobes.map(cards));
}

/** Sarv (kiparis) toji: ingichka, yuqoriga torayadigan; birlik balandlik [-0.5, 0.5] */
export function cypressGeometry() {
  return cards({ count: 170, radii: [0.5, 0.5, 0.5], center: [0, 0, 0], size: [0.16, 0.26], shell: 0.35, cone: true, seed: 77 });
}

/** Buta: zich, past (birlik radius) */
export function shrubGeometry() {
  return cards({ count: 70, radii: [1, 0.8, 1], center: [0, 0, 0], size: [0.45, 0.7], shell: 0.4, seed: 91 });
}

/**
 * Daraxt tanasi va asosiy shoxlari (birlik balandlik: y ∈ [0, 1]; x/z — daraxt masshtabi).
 * Tana yuqoriga torayadi, 4 ta shox tojning ichiga kirib boradi.
 */
export function trunkGeometry() {
  const parts: THREE.BufferGeometry[] = [];
  const trunk = new THREE.CylinderGeometry(0.075, 0.13, 0.78, 8, 1);
  trunk.translate(0, 0.39, 0);
  parts.push(trunk);
  // ildiz qismi kengroq
  const flare = new THREE.CylinderGeometry(0.13, 0.19, 0.05, 8, 1);
  flare.translate(0, 0.025, 0);
  parts.push(flare);
  s = 5;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 + rnd() * 0.6;
    const y0 = 0.42 + rnd() * 0.18;
    const len = 0.55 + rnd() * 0.3;
    const br = new THREE.CylinderGeometry(0.018, 0.04, len, 5, 1);
    br.translate(0, len / 2, 0);
    // tashqariga va yuqoriga og‘ish
    const tilt = 0.75 + rnd() * 0.35;
    br.applyMatrix4(new THREE.Matrix4().makeRotationZ(-tilt));
    br.applyMatrix4(new THREE.Matrix4().makeRotationY(a));
    br.translate(0, y0, 0);
    parts.push(br);
  }
  const g = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)));
  g.computeVertexNormals();
  return g;
}
