import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { entranceStone } from '../../lib/siteLayout';
import { useStore } from '../../state/store';
import { graniteTexture } from '../../three/textures';
import { Selectable } from '../common/Built';
import { LogoPlane } from '../building/FrontFacade';

/** Takrorlanuvchan silliq 3D shovqin (sinuslar yig‘indisi) — tosh yuzasining notekisligi uchun */
function rockNoise(x: number, y: number, z: number) {
  let v = 0;
  let a = 1;
  let f = 0.55;
  for (let o = 0; o < 4; o++) {
    v += a * (Math.sin(x * f * 1.7 + 1.3 * o + Math.sin(z * f * 1.1 + o)) * Math.cos(y * f * 2.1 - 0.7 * o) + Math.sin(z * f * 1.9 + Math.cos(x * f * 0.9 + 2 * o)) * 0.6);
    a *= 0.5;
    f *= 2.1;
  }
  return v;
}

/**
 * Tabiiy granit tosh geometriyasi: cho‘zilgan, notekis, tagi tekis (yerga botgan),
 * old yuzasi esa tekis kesilgan — logotip shu yuzada.
 */
function boulderGeometry(L: number, H: number, D: number) {
  let g: THREE.BufferGeometry = new THREE.IcosahedronGeometry(1, 5);
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  g = mergeVertices(g);
  const p = g.getAttribute('position') as THREE.BufferAttribute;
  const front = D * 0.36;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    // superellipsoid: shar emas, burchaklari yumaloqlangan blok shakli (monolit tosh)
    const sp = (v: number, e: number) => Math.sign(v) * Math.pow(Math.abs(v), e);
    const nx = sp(p.getX(i), 0.45);
    const ny = sp(p.getY(i), 0.5);
    const nz = sp(p.getZ(i), 0.55);
    // asosiy shakl: yuqorisi biroz o‘ng tomonga og‘gan, chap uchi pastroq
    const lean = 1 - 0.16 * (1 - nx) * 0.5;
    let x = nx * (L / 2) * (1 + 0.05 * ny);
    let y = (ny * 0.5 + 0.5) * H * lean * (1 - 0.18 * nx * nx * Math.max(0, ny));
    let z = nz * (D / 2) * (1 - 0.15 * Math.max(0, ny));
    const r = rockNoise(nx * 2.2, ny * 2.2, nz * 2.2);
    const amp = 0.09 + 0.05 * Math.abs(ny);
    x += nx * r * amp;
    y += Math.max(0, ny) * r * amp * 0.9;
    z += nz * r * amp;
    // old yuza: tekis kesim (silliqlangan), chetlari tabiiy qoladi
    if (z > front) z = front;
    // tagi: yerga 0.25 m botgan
    if (y < 0.05) y = -0.25 + y * 0.2;
    p.setXYZ(i, x, y, z);
    uv[i * 2] = (x + z * 0.7) * 0.45;
    uv[i * 2 + 1] = y * 0.45;
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return { geometry: g, front };
}

/** Kirish darvozasi ichkarisidagi IMG logotipli katta tosh, gulzor va yer chiroqlari */
export function EntranceStone() {
  const st = useMemo(() => entranceStone(), []);
  const lighting = useStore((s) => s.lighting);
  const night = lighting !== 'day';
  const { geometry, front } = useMemo(() => boulderGeometry(st.length, st.height, st.depth), [st]);
  const mats = useMemo(() => {
    const rough = new THREE.MeshStandardMaterial({ map: graniteTexture(false), roughness: 0.82, metalness: 0, bumpMap: graniteTexture(false), bumpScale: 1.2 });
    const pmap = graniteTexture(true).clone();
    pmap.repeat.set(2.6, 1.0);
    pmap.needsUpdate = true;
    const polished = new THREE.MeshPhysicalMaterial({ map: pmap, roughness: 0.3, metalness: 0, clearcoat: 0.5, clearcoatRoughness: 0.15, envMapIntensity: 0.3 });
    
    const gravel = new THREE.MeshStandardMaterial({ color: '#b9b2a6', roughness: 0.95, map: graniteTexture(false), bumpMap: graniteTexture(false), bumpScale: 2 });
    const edge = new THREE.MeshStandardMaterial({ color: '#d9d5cc', roughness: 0.6 });
    const fixture = new THREE.MeshStandardMaterial({ color: '#2b2d30', roughness: 0.4, metalness: 0.7 });
    const lens = new THREE.MeshStandardMaterial({ color: '#fff3d6', emissive: '#ffd9a0', emissiveIntensity: 0.3 });
    const leaf = new THREE.MeshStandardMaterial({ color: '#3f6b2a', roughness: 0.9, bumpMap: graniteTexture(false), bumpScale: 3 });
    return { rough, polished, gravel, edge, fixture, lens, leaf };
  }, []);
  useEffect(
    () => () => {
      geometry.dispose();
      Object.values(mats).forEach((m) => m.dispose());
    },
    [geometry, mats],
  );
  mats.lens.emissiveIntensity = night ? 3.5 : 0.3;

  // gulzordagi gullar va mayda toshlar (deterministik)
  const deco = useMemo(() => {
    let sd = 99;
    const rnd = () => ((sd = (sd * 16807) % 2147483647) - 1) / 2147483646;
    const flowers: { x: number; z: number; c: string; s: number }[] = [];
    const palette = ['#b8233a', '#e0a91a', '#e6e1ea', '#7a3a9e', '#d86a1c'];
    for (let i = 0; i < 420; i++) {
      const a = rnd() * Math.PI * 2;
      const rr = Math.sqrt(rnd());
      const x = Math.cos(a) * rr * (st.length / 2 + 2.6);
      const z = st.depth / 2 + 0.5 + rnd() * 1.6;
      if (Math.abs(x) > st.length / 2 + 2.2) continue;
      flowers.push({ x, z, c: palette[Math.floor((x + 10) / 2.2) % palette.length], s: 0.045 + rnd() * 0.035 });
    }
    const pebbles: { x: number; z: number; s: number; r: number }[] = [];
    for (let i = 0; i < 9; i++) pebbles.push({ x: (rnd() - 0.5) * (st.length + 3), z: (rnd() > 0.5 ? 1 : -1) * (st.depth / 2 + 0.4 + rnd() * 0.5), s: 0.18 + rnd() * 0.25, r: rnd() * 6 });
    return { flowers, pebbles };
  }, [st]);

  const flowerRef = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1, 1);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.7 });
    const mesh = new THREE.InstancedMesh(geo, mat, deco.flowers.length);
    const m = new THREE.Matrix4();
    const col = new THREE.Color();
    deco.flowers.forEach((f, i) => {
      m.compose(new THREE.Vector3(f.x, 0.2 + f.s * 0.5, f.z), new THREE.Quaternion(), new THREE.Vector3(f.s, f.s * 0.7, f.s));
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, col.set(f.c));
    });
    mesh.castShadow = false;
    return mesh;
  }, [deco]);
  useEffect(() => () => {
    flowerRef.geometry.dispose();
    (flowerRef.material as THREE.Material).dispose();
  }, [flowerRef]);

  // yer chiroqlari nishoni guruh ichida bo‘lishi uchun qo‘lda yaratiladi
  const spots = useMemo(
    () =>
      [-1, 1].map((s) => {
        const l = new THREE.SpotLight('#ffdcae', 60, 9, 0.75, 0.6, 2);
        l.position.set(s * st.length * 0.26, 0.3, st.depth / 2 + 1.9);
        l.target.position.set(s * st.length * 0.2, st.height * 0.6, front);
        return l;
      }),
    [st, front],
  );
  useEffect(() => () => spots.forEach((l) => l.dispose()), [spots]);

  const bedW = st.length + 6;
  const bedD = st.depth + 4.2;
  const plaqueW = st.length * 0.72;
  const plaqueH = st.height * 0.62;
  const logoH = plaqueH * 0.62;

  return (
    <Selectable id="entrance-stone">
      <group name="EntranceStone" position={[st.x, 0, st.z]} rotation={[0, st.rotY, 0]}>
        {/* shag‘alli gulzor va beton bordyur */}
        <mesh position={[0, 0.06, 0.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow scale={[bedW / 2, bedD / 2, 1]}>
          <circleGeometry args={[1, 48]} />
          <primitive object={mats.gravel} attach="material" />
        </mesh>
        <mesh position={[0, 0.06, 0.6]} rotation={[-Math.PI / 2, 0, 0]} scale={[bedW / 2, bedD / 2, 1]}>
          <ringGeometry args={[0.97, 1.0, 64]} />
          <primitive object={mats.edge} attach="material" />
        </mesh>
        {/* gul qatori (old tomonda) */}
        <primitive object={flowerRef} />
        {deco.flowers.length > 0 && (
          <mesh position={[0, 0.1, st.depth / 2 + 1.3]} scale={[st.length / 2 + 2.2, 0.12, 0.95]}>
            <sphereGeometry args={[1, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <primitive object={mats.leaf} attach="material" />
          </mesh>
        )}
        {/* mayda dumaloq toshlar */}
        {deco.pebbles.map((pb, i) => (
          <mesh key={i} position={[pb.x, 0.04, pb.z]} rotation={[0, pb.r, 0]} scale={[pb.s * 1.3, pb.s * 0.6, pb.s]} castShadow receiveShadow>
            <icosahedronGeometry args={[1, 1]} />
            <primitive object={mats.rough} attach="material" />
          </mesh>
        ))}
        {/* asosiy tosh */}
        <mesh geometry={geometry} castShadow receiveShadow>
          <primitive object={mats.rough} attach="material" />
        </mesh>
        {/* silliqlangan qora granit yuzasi va logotip */}
        <mesh position={[0.05, st.height * 0.47, front + 0.006]}>
          <planeGeometry args={[plaqueW, plaqueH]} />
          <primitive object={mats.polished} attach="material" />
        </mesh>
        <LogoPlane position={[0.05 - plaqueW * 0.02, st.height * 0.47, front + 0.02]} height={logoH} />
        {/* yer chiroqlari: kechasi tosh yuzini pastdan yoritadi */}
        {[-1, 1].map((s) => (
          <group key={s} position={[s * st.length * 0.26, 0, st.depth / 2 + 1.9]}>
            <mesh position={[0, 0.1, 0]} rotation={[0.5, 0, 0]}>
              <cylinderGeometry args={[0.13, 0.15, 0.2, 16]} />
              <primitive object={mats.fixture} attach="material" />
            </mesh>
            <mesh position={[0, 0.2, -0.05]} rotation={[-Math.PI / 2 + 0.5, 0, 0]}>
              <circleGeometry args={[0.11, 16]} />
              <primitive object={mats.lens} attach="material" />
            </mesh>
          </group>
        ))}
        {spots.map((l, i) => (
          <group key={i} visible={night}>
            <primitive object={l} />
            <primitive object={l.target} />
          </group>
        ))}
      </group>
    </Selectable>
  );
}
