import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { getMaterials } from '../../three/materials';
import { useStore } from '../../state/store';

/**
 * Yurish rejimidagi haqiqiy o‘t poyalari: odam atrofidagi ~22 m radiusda minglab o‘t tuplari
 * (instancing), shamolda tebranadi, uzoqlashgan sari pasayib maysa teksturasiga qo‘shilib ketadi.
 * O‘t faqat maysazor ustida o‘sadi: hudud tepadan bir marta "maska" sifatida chiziladi
 * (maysa materiali — oq, qolgan hamma narsa: asfalt, beton, binolar — qora).
 */

const MASK = { N: 1024, x0: -130, z0: -170, size: 400 };

interface Mask {
  data: Uint8Array;
}

export const isGrassMaterial = (m: THREE.Material) => m === getMaterials().grass || m.userData.isGrass === true;

function buildMask(gl: THREE.WebGLRenderer, scene: THREE.Scene): Mask {
  const { N, x0, z0, size } = MASK;
  const rt = new THREE.WebGLRenderTarget(N, N, { depthBuffer: true });
  const cam = new THREE.OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, 1, 700);
  cam.position.set(x0 + size / 2, 420, z0 + size / 2);
  cam.up.set(0, 0, -1);
  cam.lookAt(x0 + size / 2, 0, z0 + size / 2);
  cam.updateMatrixWorld();
  const white = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, side: THREE.DoubleSide });
  const black = new THREE.MeshBasicMaterial({ color: '#000000', fog: false, side: THREE.DoubleSide });
  const saved: [THREE.Mesh, THREE.Material | THREE.Material[], boolean][] = [];
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    saved.push([m, m.material, m.visible]);
    const mat = Array.isArray(m.material) ? m.material[0] : m.material;
    if ((m as THREE.InstancedMesh).isInstancedMesh || (m as THREE.SkinnedMesh).isSkinnedMesh || (mat && mat.transparent && !isGrassMaterial(mat))) m.visible = false;
    else m.material = mat && isGrassMaterial(mat) ? white : black;
  });
  const prevAuto = gl.shadowMap.autoUpdate;
  gl.shadowMap.autoUpdate = false;
  const prevBg = scene.background;
  scene.background = null;
  const prevClear = gl.getClearColor(new THREE.Color());
  const prevAlpha = gl.getClearAlpha();
  gl.setClearColor('#000000', 1);
  gl.setRenderTarget(rt);
  gl.clear();
  gl.render(scene, cam);
  const data = new Uint8Array(N * N * 4);
  gl.readRenderTargetPixels(rt, 0, 0, N, N, data);
  gl.setRenderTarget(null);
  gl.setClearColor(prevClear, prevAlpha);
  scene.background = prevBg;
  gl.shadowMap.autoUpdate = prevAuto;
  for (const [m, mat, vis] of saved) {
    m.material = mat;
    m.visible = vis;
  }
  rt.dispose();
  white.dispose();
  black.dispose();
  return { data };
}

function maskAt(mask: Mask, x: number, z: number) {
  const { N, x0, z0, size } = MASK;
  const px = Math.floor(((x - x0) / size) * N);
  const py = Math.floor(((z0 + size - z) / size) * N);
  if (px < 0 || py < 0 || px >= N || py >= N) return 0;
  return mask.data[(py * N + px) * 4];
}

/** Bitta o‘t tupi: 7 ta egilgan, uchi ingichka poya (tagi to‘q, uchi och) */
function clumpGeometry() {
  const pos: number[] = [];
  const col: number[] = [];
  const nor: number[] = [];
  const idx: number[] = [];
  let sd = 17;
  const rnd = () => ((sd = (sd * 16807) % 2147483647) - 1) / 2147483646;
  const base = new THREE.Color('#2b3f1c');
  const tip = new THREE.Color('#7f9a4a');
  const c = new THREE.Color();
  const segs = 3;
  for (let b = 0; b < 7; b++) {
    const a = rnd() * Math.PI * 2;
    const r = rnd() * 0.12;
    const ox = Math.cos(a) * r;
    const oz = Math.sin(a) * r;
    const h = 0.16 + rnd() * 0.16;
    const w = 0.012 + rnd() * 0.008;
    const dir = rnd() * Math.PI * 2;
    const lean = 0.05 + rnd() * 0.12;
    const dx = Math.cos(dir);
    const dz = Math.sin(dir);
    const px = -dz;
    const pz = dx;
    const start = pos.length / 3;
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const bend = lean * t * t;
      const ww = w * (1 - t * 0.92);
      const y = h * t;
      const cx = ox + dx * bend;
      const cz = oz + dz * bend;
      pos.push(cx - px * ww, y, cz - pz * ww, cx + px * ww, y, cz + pz * ww);
      c.copy(base).lerp(tip, Math.pow(t, 0.8));
      col.push(c.r, c.g, c.b, c.r, c.g, c.b);
      // yuqoriga qaragan normal — o‘t yer bilan bir xil yoritiladi (chok ko‘rinmaydi)
      nor.push(0, 1, 0, 0, 1, 0);
    }
    for (let i = 0; i < segs; i++) {
      const k = start + i * 2;
      idx.push(k, k + 1, k + 3, k, k + 3, k + 2);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  return g;
}

const hash = (x: number, z: number) => {
  const v = Math.sin(x * 127.1 + z * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export function GrassField() {
  const walk = useStore((s) => s.walkthrough);
  const quality = useStore((s) => s.quality);
  if (!walk || quality === 'low') return null;
  return <GrassInner dense={quality === 'high'} />;
}

function GrassInner({ dense }: { dense: boolean }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const cell = dense ? 0.4 : 0.55;
  const R = 22;
  const max = Math.ceil(((Math.PI * R * R) / (cell * cell)) * 1.05);
  const geo = useMemo(() => clumpGeometry(), []);
  const time = useMemo(() => ({ value: 0 }), []);
  const mat = useMemo(() => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.92, metalness: 0 });
    // shamol: poyaning yuqori qismi joyiga qarab har xil fazada tebranadi
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uTime = time;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
  #ifdef USE_INSTANCING
    vec3 ip = vec3(instanceMatrix[3]);
  #else
    vec3 ip = vec3(0.0);
  #endif
  float sway = sin(uTime * 1.7 + ip.x * 0.35 + ip.z * 0.27) * 0.6 + sin(uTime * 3.1 + ip.x * 1.3) * 0.25;
  transformed.x += sway * 0.06 * transformed.y * transformed.y * 12.0;
  transformed.z += sway * 0.03 * transformed.y * transformed.y * 12.0;`,
      );
    };
    m.customProgramCacheKey = () => 'grass-blades';
    return m;
  }, [time]);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const mask = useRef<Mask | null>(null);
  const last = useRef(new THREE.Vector3(1e9, 0, 1e9));
  const frames = useRef(0);
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );

  useFrame(({ camera, clock }) => {
    time.value = clock.elapsedTime;
    const m = mesh.current;
    if (!m) return;
    // maska bir marta, yurish rejimi sahnasi tayyor bo‘lgach (tomlar yoqilgan) chiziladi
    if (!mask.current) {
      if (++frames.current < 3) return;
      mask.current = buildMask(gl, scene);
      if (import.meta.env.DEV && location.search.includes('debug')) (window as unknown as { __grassMask: Mask }).__grassMask = mask.current;
    }
    const p = camera.position;
    if (Math.hypot(p.x - last.current.x, p.z - last.current.z) < 2.5 && m.count > 0) return;
    last.current.set(p.x, 0, p.z);
    // kamera yerdan baland bo‘lsa o‘t kerak emas
    if (p.y > 30) {
      m.count = 0;
      return;
    }
    const mtx = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const v = new THREE.Vector3();
    const sc = new THREE.Vector3();
    const col = new THREE.Color();
    let n = 0;
    const i0 = Math.floor((p.x - R) / cell);
    const i1 = Math.ceil((p.x + R) / cell);
    const k0 = Math.floor((p.z - R) / cell);
    const k1 = Math.ceil((p.z + R) / cell);
    for (let i = i0; i <= i1 && n < max; i++) {
      for (let k = k0; k <= k1 && n < max; k++) {
        const h1 = hash(i, k);
        const h2 = hash(k + 31.7, i - 11.3);
        const x = (i + h1) * cell;
        const z = (k + h2) * cell;
        const d = Math.hypot(x - p.x, z - p.z);
        if (d > R) continue;
        if (maskAt(mask.current, x, z) < 128) continue;
        // uzoqlashgan sari kichrayadi (maysa teksturasiga silliq o‘tish)
        const fade = d < R * 0.65 ? 1 : 1 - (d - R * 0.65) / (R * 0.35);
        const s = (0.75 + h1 * 0.6) * fade;
        if (s < 0.05) continue;
        q.setFromEuler(e.set(0, h2 * Math.PI * 2, 0));
        mtx.compose(v.set(x, -0.03, z), q, sc.set(s * 1.1, s, s * 1.1));
        m.setMatrixAt(n, mtx);
        col.setRGB(0.78 + h2 * 0.28, 0.82 + h1 * 0.22, 0.74 + h1 * 0.18);
        m.setColorAt(n, col);
        n++;
      }
    }
    m.count = n;
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  });

  return <instancedMesh ref={mesh} args={[geo, mat, max]} receiveShadow frustumCulled={false} />;
}
