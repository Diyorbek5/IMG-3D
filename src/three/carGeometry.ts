import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * Yengil avtomobil (sedan / krossover) geometriyasi — oddiy qutilar o‘rniga silliq profilli kuzov,
 * g‘ildirak arkalari, oyna kabinasi, g‘ildiraklar (shina + disk), old va orqa chiroqlar, ko‘zgular.
 * Lokal koordinatalar: oldinga +x, yuqoriga +y, markaz yerda (y = 0). Uzunligi ≈4.5 m.
 * Geometriyalar bir marta yaratiladi va instancing / oddiy mesh’larda qayta ishlatiladi.
 */
export interface CarGeometries {
  /** kuzov (rangi instance bo‘yicha) */
  body: THREE.BufferGeometry;
  /** oynalar (tonirovkali) */
  glass: THREE.BufferGeometry;
  /** shinalar, bamper pastki qismi, radiator panjarasi, ko‘zgu korpuslari — qora plastik/rezina */
  trim: THREE.BufferGeometry;
  /** disklar */
  rims: THREE.BufferGeometry;
  /** old faralar */
  head: THREE.BufferGeometry;
  /** orqa stop-chiroqlar */
  tail: THREE.BufferGeometry;
}

const cache = new Map<string, CarGeometries>();

const WHEEL_X = 1.38;
const WHEEL_R = 0.33;
const HALF_WIDTH = 0.89;

function extrudeCentered(shape: THREE.Shape, depth: number, bevel: number) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 10,
  });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return g.toNonIndexed();
}

function boxAt(x: number, y: number, z: number, w: number, h: number, d: number) {
  const g = new THREE.BoxGeometry(w, h, d).toNonIndexed();
  g.translate(x, y, z);
  return g;
}

function cylAt(x: number, y: number, z: number, r: number, len: number, seg = 18) {
  const g = new THREE.CylinderGeometry(r, r, len, seg).toNonIndexed();
  g.rotateX(Math.PI / 2);
  g.translate(x, y, z);
  return g;
}

function merge(list: THREE.BufferGeometry[]) {
  const clean = list.map((g) => {
    const n = new THREE.BufferGeometry();
    n.setAttribute('position', g.getAttribute('position'));
    if (!g.getAttribute('normal')) g.computeVertexNormals();
    n.setAttribute('normal', g.getAttribute('normal'));
    return n;
  });
  const m = mergeGeometries(clean, false)!;
  m.computeBoundingBox();
  m.computeBoundingSphere();
  list.forEach((g) => g.dispose());
  return m;
}

/** variant: 'sedan' — past kuzov, 'suv' — baland krossover */
export function carGeometries(variant: 'sedan' | 'suv' = 'sedan'): CarGeometries {
  const hit = cache.get(variant);
  if (hit) return hit;
  const suv = variant === 'suv';
  const k = suv ? 1.12 : 1; // balandlik koeffitsienti
  const sill = suv ? 0.34 : 0.27;
  const belt = (suv ? 1.06 : 0.92) * 1;
  const roofY = suv ? 1.68 : 1.42;
  const archR = WHEEL_R + 0.07;

  /* ---- kuzov: yon profil (x — bo‘ylama, y — balandlik) ---- */
  const s = new THREE.Shape();
  s.moveTo(-2.18, sill + 0.06);
  s.lineTo(-WHEEL_X - archR, sill);
  s.absarc(-WHEEL_X, WHEEL_R + 0.02, archR, Math.PI, 0, true);
  s.lineTo(WHEEL_X - archR, sill);
  s.absarc(WHEEL_X, WHEEL_R + 0.02, archR, Math.PI, 0, true);
  s.lineTo(2.2, sill + 0.04);
  s.quadraticCurveTo(2.3, sill + 0.12, 2.29, 0.5 * k);
  s.quadraticCurveTo(2.28, 0.76 * k, 2.05, 0.8 * k);
  // kapot
  s.lineTo(1.05, belt);
  // kamar chizig‘i (oyna osti)
  s.lineTo(-1.55, belt + 0.03);
  // yukxona qopqog‘i
  s.quadraticCurveTo(-2.05, belt + 0.02, -2.2, belt - 0.12);
  s.quadraticCurveTo(-2.3, 0.62 * k, -2.24, sill + 0.12);
  s.lineTo(-2.18, sill + 0.06);
  const body = extrudeCentered(s, HALF_WIDTH * 2, 0.07);

  /* ---- kabina (oyna qismi) ---- */
  const c = new THREE.Shape();
  const roofF = suv ? 0.25 : 0.1;
  const roofR = suv ? -1.5 : -0.95;
  c.moveTo(1.08, belt - 0.02);
  c.quadraticCurveTo(0.55, roofY - 0.08, roofF, roofY);
  c.lineTo(roofR, roofY);
  c.quadraticCurveTo(suv ? -1.95 : -1.42, roofY - 0.04, suv ? -2.05 : -1.68, belt + 0.01);
  c.lineTo(1.08, belt - 0.02);
  const glass = extrudeCentered(c, HALF_WIDTH * 2 - 0.16, 0.05);

  // tom paneli (kuzov rangida) — oyna ustidan yupqa qatlam
  const r = new THREE.Shape();
  r.moveTo(roofF + 0.05, roofY - 0.035);
  r.lineTo(roofR - 0.05, roofY - 0.035);
  r.lineTo(roofR - 0.02, roofY + 0.025);
  r.lineTo(roofF + 0.02, roofY + 0.025);
  r.lineTo(roofF + 0.05, roofY - 0.035);
  const roofPanel = extrudeCentered(r, HALF_WIDTH * 2 - 0.2, 0.03);
  // eshik orasidagi ustun (B-ustun) va old/orqa ustunlar ichki qismi kuzov rangida
  const pillars: THREE.BufferGeometry[] = [];
  const bx = suv ? -0.35 : -0.38;
  for (const z of [-1, 1]) pillars.push(boxAt(bx, (belt + roofY) / 2, z * (HALF_WIDTH - 0.1), 0.1, roofY - belt, 0.05));
  if (suv) for (const z of [-1, 1]) pillars.push(boxAt(-1.08, (belt + roofY) / 2, z * (HALF_WIDTH - 0.1), 0.09, roofY - belt - 0.02, 0.05));

  /* ---- qora qismlar: shinalar, pastki bamperlar, panjara, ko‘zgular, eshik tutqichlari ---- */
  const trim: THREE.BufferGeometry[] = [];
  const rims: THREE.BufferGeometry[] = [];
  for (const x of [-WHEEL_X, WHEEL_X])
    for (const z of [-1, 1]) {
      trim.push(cylAt(x, WHEEL_R, z * (HALF_WIDTH - 0.13), WHEEL_R, 0.24, 20));
      rims.push(cylAt(x, WHEEL_R, z * (HALF_WIDTH - 0.005), WHEEL_R * 0.62, 0.02, 16));
      rims.push(cylAt(x, WHEEL_R, z * (HALF_WIDTH + 0.005), WHEEL_R * 0.16, 0.03, 8));
    }
  trim.push(boxAt(2.25, sill + 0.1, 0, 0.12, 0.16, HALF_WIDTH * 2 - 0.1));
  trim.push(boxAt(-2.22, sill + 0.1, 0, 0.12, 0.16, HALF_WIDTH * 2 - 0.1));
  trim.push(boxAt(2.27, 0.56 * k, 0, 0.06, 0.16, 0.85));
  for (const z of [-1, 1]) {
    trim.push(boxAt(0.92, belt + 0.1, z * (HALF_WIDTH + 0.09), 0.16, 0.1, 0.18));
    trim.push(boxAt(0.35, belt - 0.08, z * (HALF_WIDTH + 0.005), 0.16, 0.03, 0.02));
    trim.push(boxAt(-0.75, belt - 0.08, z * (HALF_WIDTH + 0.005), 0.16, 0.03, 0.02));
    // yon pastki qoplama (porog)
    trim.push(boxAt(0, sill + 0.05, z * (HALF_WIDTH - 0.01), 2 * WHEEL_X - 2 * archR - 0.05, 0.1, 0.04));
  }

  /* ---- chiroqlar ---- */
  const head: THREE.BufferGeometry[] = [];
  const tail: THREE.BufferGeometry[] = [];
  for (const z of [-1, 1]) {
    head.push(boxAt(2.24, 0.7 * k, z * 0.64, 0.1, 0.11, 0.36));
    tail.push(boxAt(-2.25, belt - 0.12, z * 0.66, 0.08, 0.1, 0.34));
  }
  // orqa raqam plitasi ostidagi qizil qaytargich chizig‘i
  tail.push(boxAt(-2.27, sill + 0.2, 0, 0.03, 0.03, 1.2));

  const out: CarGeometries = {
    body: merge([body, roofPanel, ...pillars]),
    glass: merge([glass]),
    trim: merge(trim),
    rims: merge(rims),
    head: merge(head),
    tail: merge(tail),
  };
  cache.set(variant, out);
  return out;
}

let mats: { glass: THREE.Material; trim: THREE.Material; rims: THREE.Material; head: THREE.MeshStandardMaterial; tail: THREE.MeshStandardMaterial } | null = null;

/** Avtomobil detallari materiallari (kuzovdan tashqari) */
export function carMaterials() {
  if (mats) return mats;
  mats = {
    glass: new THREE.MeshStandardMaterial({ color: '#0e151c', metalness: 0.9, roughness: 0.06, envMapIntensity: 1.6 }),
    trim: new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.82, metalness: 0.05 }),
    rims: new THREE.MeshStandardMaterial({ color: '#c9ccd0', metalness: 0.95, roughness: 0.28 }),
    head: new THREE.MeshStandardMaterial({ color: '#f4f6f8', emissive: '#fff4dc', emissiveIntensity: 0.2, roughness: 0.15, metalness: 0.3 }),
    tail: new THREE.MeshStandardMaterial({ color: '#8f1010', emissive: '#ff1a1a', emissiveIntensity: 0.15, roughness: 0.3 }),
  };
  return mats;
}

/** Avtomobil kuzovi uchun metall bo‘yoq (rang instance yoki mesh bo‘yicha) */
export function carPaint(color = '#ffffff') {
  return new THREE.MeshPhysicalMaterial({ color, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 });
}

/** Realistik avtomobil ranglari (oq, kumush, qora, kulrang ustunlik qiladi) */
export const CAR_COLORS = ['#f2f2f0', '#e8e9eb', '#1b1d20', '#2a2d31', '#8c9196', '#b9bdc2', '#c9ccd1', '#3a4a5c', '#6b1518', '#d9d4c8', '#203a5e', '#555b61'];
