import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, Sky, Stars } from '@react-three/drei';
import { applyLightingMode, setGlassMode, type LightingMode } from '../three/materials';
import { cloudTexture } from '../three/textures';
import { useStore, type Quality } from '../state/store';
import { factoryConfig } from '../config/factoryConfig';

interface Preset {
  /** quyosh yo‘nalishi (birlik vektor, quyosh tomonga) */
  sun: [number, number, number];
  sunColor: string;
  sunIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  fog: string;
  fogNear: number;
  fogFar: number;
  turbidity: number;
  rayleigh: number;
  mie: number;
  exposure: number;
  envIntensity: number;
  /** ko‘rinadigan osmon: zenit va ufq ranglari */
  skyTop: string;
  skyHorizon: string;
}

/**
 * Old fasad shimolga qaragan, shuning uchun asosiy kunduzgi render uchun
 * ertalabki shimoli-sharqiy quyosh tanlangan (fasad va shisha burchak yoritiladi).
 */
export const LIGHTING: Record<LightingMode, Preset> = {
  day: {
    sun: [0.62, 0.62, -0.48],
    sunColor: '#fff1dc',
    sunIntensity: 2.5,
    hemiSky: '#bcd6f5',
    hemiGround: '#6f6a5a',
    hemiIntensity: 0.42,
    fog: '#cfdeeb',
    fogNear: 450,
    fogFar: 2300,
    turbidity: 3.5,
    rayleigh: 1.7,
    mie: 0.003,
    exposure: 0.92,
    envIntensity: 0.75,
    skyTop: '#2f6fc4',
    skyHorizon: '#cfe0ee',
  },
  sunset: {
    sun: [-0.78, 0.12, -0.62],
    sunColor: '#ffb070',
    sunIntensity: 2.6,
    hemiSky: '#ffd2a8',
    hemiGround: '#5a4a3c',
    hemiIntensity: 0.55,
    fog: '#e6b996',
    fogNear: 300,
    fogFar: 1500,
    turbidity: 9,
    rayleigh: 2.6,
    mie: 0.008,
    exposure: 0.95,
    envIntensity: 0.8,
    skyTop: '#3a5590',
    skyHorizon: '#f2b488',
  },
  night: {
    sun: [0.3, 0.55, 0.4],
    sunColor: '#9fb6ff',
    sunIntensity: 0.35,
    hemiSky: '#3a4f78',
    hemiGround: '#141820',
    hemiIntensity: 0.38,
    fog: '#0b1220',
    fogNear: 250,
    fogFar: 1200,
    turbidity: 1,
    rayleigh: 0.2,
    mie: 0.001,
    exposure: 1.25,
    envIntensity: 0.35,
    skyTop: '#03060f',
    skyHorizon: '#16213a',
  },
};

const SHADOW_SIZE: Record<Quality, number> = { high: 4096, medium: 2048, low: 1024 };
/** Yurish rejimidagi soya qamrovi (yarim o‘lcham, m) */
const WALK_SHADOW_R = 60;
/** Soya kamerasi qamrovi markazi (asosiy bino va omborlar) */
const SHADOW_CENTER = new THREE.Vector3(55, 0, 45);
const REST = factoryConfig.neighborBuildings[0].rect;
const REST_CX = (REST.x0 + REST.x1) / 2;
const IST = factoryConfig.istekFactory.rect;

/** Tungi fasad yoritgichlari (faqat tun rejimida — soyasiz projektorlar) */
function NightFacadeLights() {
  const spots: { pos: [number, number, number]; target: [number, number, number]; intensity: number }[] = [
    { pos: [-8, 0.6, -14], target: [-8, 8, 0], intensity: 900 },
    { pos: [6, 0.6, -24], target: [4, 9, 0], intensity: 900 },
    { pos: [15.5, 0.4, -22], target: [15.5, 3, -12], intensity: 600 },
    { pos: [REST_CX, 0.6, REST.z0 - 11], target: [REST_CX, 7, REST.z0], intensity: 900 },
    { pos: [IST.x0 + 9, 0.6, IST.z0 - 12], target: [IST.x0 + 9, 8, IST.z0], intensity: 800 },
  ];
  return (
    <>
      {spots.map((s, i) => (
        <SpotTo key={i} {...s} />
      ))}
    </>
  );
}

function SpotTo({ pos, target, intensity }: { pos: [number, number, number]; target: [number, number, number]; intensity: number }) {
  const ref = useRef<THREE.SpotLight>(null);
  useEffect(() => {
    const l = ref.current;
    if (!l) return;
    l.target.position.set(...target);
    l.target.updateMatrixWorld();
  }, [target]);
  return <spotLight ref={ref} position={pos} angle={0.75} penumbra={0.8} intensity={intensity} distance={60} decay={2} color="#ffd8a8" />;
}

/**
 * Ko‘rinadigan osmon gumbazi: zenitdan ufqqa rang o‘tishi, ufq tumanligi va quyosh atrofidagi porlash.
 * Preetham osmonidan farqli ravishda tone mapping’da oqarib ketmaydi (yorqinligi boshqariladi).
 */
function GradientSky({ top, horizon, sunDir, sunColor, sunVisible }: { top: string; horizon: string; sunDir: THREE.Vector3; sunColor: string; sunVisible: boolean }) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: {
          top: { value: new THREE.Color() },
          horizon: { value: new THREE.Color() },
          sunDir: { value: new THREE.Vector3() },
          sunColor: { value: new THREE.Color() },
          sunAmt: { value: 1 },
        },
        vertexShader: `varying vec3 vDir;
void main() {
  vDir = normalize((modelMatrix * vec4(position, 0.0)).xyz);
  vec4 p = projectionMatrix * viewMatrix * vec4((modelMatrix * vec4(position, 1.0)).xyz, 1.0);
  gl_Position = p.xyww;
}`,
        fragmentShader: `uniform vec3 top; uniform vec3 horizon; uniform vec3 sunDir; uniform vec3 sunColor; uniform float sunAmt;
varying vec3 vDir;
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(horizon, top, pow(clamp(h, 0.0, 1.0), 0.42));
  // ufq ostida — tuman rangi
  col = mix(col, horizon * 0.92, smoothstep(0.0, -0.08, h));
  float s = max(dot(d, normalize(sunDir)), 0.0);
  col += sunColor * (pow(s, 8.0) * 0.18 + pow(s, 64.0) * 0.35) * sunAmt;
  col += sunColor * smoothstep(0.9993, 0.9997, s) * 6.0 * sunAmt;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`,
      }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  mat.uniforms.top.value.set(top);
  mat.uniforms.horizon.value.set(horizon);
  mat.uniforms.sunDir.value.copy(sunDir);
  mat.uniforms.sunColor.value.set(sunColor);
  mat.uniforms.sunAmt.value = sunVisible ? 1 : 0;
  const ref = useRef<THREE.Mesh>(null);
  // gumbaz kamera bilan birga yuradi (cheksiz uzoq ko‘rinadi)
  useFrame(({ camera }) => ref.current?.position.copy(camera.position));
  return (
    <mesh ref={ref} material={mat} renderOrder={-2} frustumCulled={false}>
      <sphereGeometry args={[3000, 48, 24]} />
    </mesh>
  );
}

/** Baland bulutlar qatlami (≈ 420 m): sekin suzadi, rangi yorug‘lik rejimiga mos; tumandan ta’sirlanmaydi */
function CloudLayer({ mode }: { mode: LightingMode }) {
  const mat = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ map: cloudTexture(), transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide });
    m.map!.wrapS = m.map!.wrapT = THREE.ClampToEdgeWrapping;
    return m;
  }, []);
  useEffect(() => () => mat.dispose(), [mat]);
  mat.color.set(mode === 'sunset' ? '#ffc9a0' : mode === 'night' ? '#2a3348' : '#ffffff');
  mat.opacity = mode === 'night' ? 0.35 : 0.92;
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    // shamol: bulutlar juda sekin siljiydi
    const o = ref.current;
    if (!o) return;
    o.position.x += dt * 1.6;
    if (o.position.x > 260) o.position.x = -260;
  });
  return (
    <mesh ref={ref} position={[60, 420, 40]} rotation={[-Math.PI / 2, 0, 0.4]} material={mat} renderOrder={-1} frustumCulled={false}>
      <planeGeometry args={[7000, 7000]} />
    </mesh>
  );
}

export function Lighting() {
  const mode = useStore((s) => s.lighting);
  const quality = useStore((s) => s.quality);
  const p = LIGHTING[mode];
  const { gl, scene } = useThree();
  const sun = useRef<THREE.DirectionalLight>(null);
  const sunDir = useMemo(() => new THREE.Vector3(...p.sun).normalize(), [p.sun]);
  const skySunPos = useMemo<[number, number, number]>(() => {
    // tun rejimida osmon qorong‘i bo‘lishi uchun quyosh ufq ostida
    if (mode === 'night') return [0.2, -0.25, 0.5];
    return [sunDir.x, sunDir.y, sunDir.z];
  }, [mode, sunDir]);

  useEffect(() => {
    applyLightingMode(mode);
    gl.toneMappingExposure = p.exposure;
    scene.fog = new THREE.Fog(p.fog, p.fogNear, p.fogFar);
    return () => {
      scene.fog = null;
    };
  }, [mode, p, gl, scene]);

  useEffect(() => {
    setGlassMode(quality === 'high' ? 'transmission' : 'alpha');
  }, [quality]);

  const walk = useStore((s) => s.walkthrough);
  useEffect(() => {
    const l = sun.current;
    if (!l) return;
    l.target.position.copy(SHADOW_CENTER);
    l.target.updateMatrixWorld();
    l.position.copy(SHADOW_CENTER).addScaledVector(sunDir, 380);
    const cam = l.shadow.camera as THREE.OrthographicCamera;
    // yurishda soya kamerasi kichik va odam atrofida — soyalar aniq va tiniq
    const r = walk ? WALK_SHADOW_R : 165;
    cam.left = -r;
    cam.right = r;
    cam.top = r;
    cam.bottom = -r;
    cam.near = 10;
    cam.far = 800;
    cam.updateProjectionMatrix();
    l.shadow.mapSize.set(SHADOW_SIZE[quality], SHADOW_SIZE[quality]);
    l.shadow.map?.dispose();
    l.shadow.map = null as unknown as THREE.WebGLRenderTarget;
    l.shadow.needsUpdate = true;
  }, [quality, walk, sunDir]);

  // yurish rejimida soya qamrovi kamera bilan birga siljiydi (teksel qadamiga yaxlitlanadi — titramaydi)
  const center = useMemo(() => new THREE.Vector3(), []);
  const fwd = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ camera }) => {
    const l = sun.current;
    if (!walk || !l) return;
    camera.getWorldDirection(fwd);
    fwd.y = 0;
    if (fwd.lengthSq() > 1e-6) fwd.normalize();
    const step = (2 * WALK_SHADOW_R) / SHADOW_SIZE[quality];
    center.set(Math.round((camera.position.x + fwd.x * WALK_SHADOW_R * 0.45) / step) * step, 0, Math.round((camera.position.z + fwd.z * WALK_SHADOW_R * 0.45) / step) * step);
    if (center.distanceToSquared(l.target.position) < 1e-6) return;
    l.target.position.copy(center);
    l.target.updateMatrixWorld();
    l.position.copy(center).addScaledVector(sunDir, 380);
  });

  const sunPos = useMemo(() => SHADOW_CENTER.clone().addScaledVector(sunDir, 380), [sunDir]);

  return (
    <>
      <GradientSky top={p.skyTop} horizon={p.skyHorizon} sunDir={sunDir} sunColor={p.sunColor} sunVisible={mode !== 'night'} />
      <CloudLayer mode={mode} />
      {mode === 'night' && <Stars radius={1500} depth={300} count={2500} factor={18} saturation={0} fade speed={0} />}
      {mode === 'night' && <NightFacadeLights />}
      <hemisphereLight args={[p.hemiSky, p.hemiGround, p.hemiIntensity]} />
      <directionalLight
        ref={sun}
        position={sunPos}
        color={p.sunColor}
        intensity={p.sunIntensity}
        castShadow
        shadow-bias={-0.0004}
        shadow-normalBias={0.06}
        shadow-radius={quality === 'low' ? 1 : 2.5}
      />
      <Environment key={mode} resolution={256} frames={1} environmentIntensity={p.envIntensity}>
        <Sky distance={4000} sunPosition={skySunPos} turbidity={p.turbidity} rayleigh={p.rayleigh} mieCoefficient={p.mie} mieDirectionalG={0.85} />
        {/* yer yuzasidan qaytgan yorug‘lik */}
        <Lightformer form="rect" intensity={mode === 'night' ? 0.05 : 0.6} color={mode === 'sunset' ? '#8a6a50' : '#8d8a7c'} position={[0, -40, 0]} rotation-x={Math.PI / 2} scale={[400, 400, 1]} />
        <Lightformer form="rect" intensity={mode === 'night' ? 0.4 : 1.4} color="#ffffff" position={[0, 60, -90]} scale={[120, 30, 1]} />
        {mode === 'night' && <Lightformer form="ring" intensity={2} color="#ffd9a0" position={[40, 20, 40]} scale={20} />}
      </Environment>
    </>
  );
}
