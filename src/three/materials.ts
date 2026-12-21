import * as THREE from 'three';
import { weather } from './weathering';
import type { MatKey } from './GeoBuilder';
import {
  asphaltColor,
  asphaltNormal,
  claddingColor,
  claddingNormal,
  concreteColor,
  concreteNormal,
  floorColor,
  grassColor,
  grassMacro,
  foliageNormal,
  roofNormal,
  shutterNormal,
  showroomFloorColor,
  marbleDarkColor,
  stuccoColor,
  stoneWarmColor,
  ikatColor,
  majolicaColor,
  girihColor,
  uplightTexture,
  solarColor,
  woodColor,
} from './textures';

/**
 * PBR materiallar kutubxonasi — bir marta yaratiladi va barcha komponentlarda qayta ishlatiladi.
 */

type Lib = Record<MatKey, THREE.Material>;

let lib: Lib | null = null;
let glassMode: 'transmission' | 'alpha' = 'alpha';

const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);

function withMaps(m: THREE.MeshStandardMaterial, map?: THREE.Texture, normal?: THREE.Texture, ns = 1) {
  if (map) m.map = map;
  if (normal) {
    m.normalMap = normal;
    m.normalScale = new THREE.Vector2(ns, ns);
  }
  return m;
}

/** tone: 'clear' — oddiy shisha; 'facade' — old fasad vitraji (biroz qoraytirilgan, quyoshdan himoya) */
function makeGlass(mode: 'transmission' | 'alpha', tone: 'clear' | 'facade' = 'clear') {
  const facade = tone === 'facade';
  if (mode === 'transmission') {
    return new THREE.MeshPhysicalMaterial({
      color: facade ? '#8d9fa7' : '#d6e4e8',
      metalness: 0,
      roughness: 0.03,
      transmission: facade ? 0.72 : 0.92,
      thickness: 0.02,
      ior: 1.52,
      envMapIntensity: 1.6,
      specularIntensity: 1,
      side: THREE.DoubleSide,
    });
  }
  return new THREE.MeshPhysicalMaterial({
    color: facade ? '#43535c' : '#6f8792',
    metalness: 0.15,
    roughness: 0.03,
    transparent: true,
    opacity: facade ? 0.55 : 0.38,
    envMapIntensity: facade ? 2.4 : 2.2,
    specularIntensity: 1,
    ior: 1.52,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}

function tintGlass(color: string, opacity: number) {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.05,
    roughness: 0.04,
    transparent: true,
    opacity,
    envMapIntensity: 1.8,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
}

/** Maysaga katta masshtabli rang o‘zgaruvchanligi qo‘shish (takrorlanish sezilmasligi uchun) */
function macroVariation(m: THREE.MeshStandardMaterial) {
  const macro = grassMacro();
  m.onBeforeCompile = (sh) => {
    sh.uniforms.macroMap = { value: macro };
    sh.fragmentShader = 'uniform sampler2D macroMap;\n' + sh.fragmentShader.replace(
      '#include <map_fragment>',
      '#include <map_fragment>\n  diffuseColor.rgb *= mix(vec3(1.0), texture2D(macroMap, vMapUv * 0.05).rgb * 1.6, 0.9);',
    );
  };
  m.customProgramCacheKey = () => 'grass-macro';
  return m;
}

export function getMaterials(): Lib {
  if (lib) return lib;
  const cladN = claddingNormal();
  const cladC = claddingColor();
  lib = {
    cladding: weather(withMaps(std({ color: '#7d7b76', metalness: 0.55, roughness: 0.42 }), cladC, cladN, 0.9), { tone: 0.55, streak: 0.32, splash: 0.4 }),
    claddingDark: weather(withMaps(std({ color: '#3b3d40', metalness: 0.6, roughness: 0.4 }), cladC, cladN, 0.9), { tone: 0.5, streak: 0.18, splash: 0.25, dirt: '#c9bba5' }),
    claddingLight: weather(withMaps(std({ color: '#b3b4b2', metalness: 0.55, roughness: 0.42 }), cladC, cladN, 0.9), { tone: 0.55, streak: 0.36, splash: 0.45 }),
    roof: weather(withMaps(std({ color: '#a2a5a7', metalness: 0.6, roughness: 0.48 }), cladC, roofNormal(), 0.8), { tone: 0.6, streak: 0.2, splash: 0.2, roof: 0.38, dirt: '#857a6a' }),
    concrete: weather(withMaps(std({ color: '#ffffff', roughness: 0.92 }), concreteColor(), concreteNormal(), 0.6), { tone: 0.45, streak: 0.22, splash: 0.35, roof: 0.15 }),
    concreteDark: withMaps(std({ color: '#9b978f', roughness: 0.95 }), undefined, concreteNormal(), 0.6),
    aluminium: std({ color: '#c3c7cb', metalness: 1, roughness: 0.3 }),
    aluDark: std({ color: '#2a2d31', metalness: 0.75, roughness: 0.38 }),
    glass: makeGlass(glassMode),
    glassFacade: makeGlass(glassMode, 'facade'),
    glassTint: std({ color: '#18232c', metalness: 0.9, roughness: 0.05, envMapIntensity: 1.5, emissive: '#ffcf8a', emissiveIntensity: 0 }),
    glassDark: std({ color: '#141b22', metalness: 0.9, roughness: 0.06, envMapIntensity: 1.3 }),
    steel: std({ color: '#7d8389', metalness: 0.85, roughness: 0.42 }),
    solar: withMaps(std({ color: '#ffffff', metalness: 0.55, roughness: 0.18, envMapIntensity: 1.3 }), solarColor()),
    galvanized: withMaps(std({ color: '#aeb3b7', metalness: 0.9, roughness: 0.5 }), cladC),
    paintWhite: std({ color: '#e9eae6', metalness: 0.1, roughness: 0.45 }),
    paintGrey: std({ color: '#c6c9c5', metalness: 0.15, roughness: 0.5 }),
    paintDark: std({ color: '#3a3e44', metalness: 0.3, roughness: 0.5 }),
    paintOrange: std({ color: '#ec8613', metalness: 0.2, roughness: 0.42 }),
    paintYellow: std({ color: '#f0c000', metalness: 0.15, roughness: 0.5 }),
    paintBlue: std({ color: '#2a5d9f', metalness: 0.2, roughness: 0.45 }),
    paintRed: std({ color: '#c0392b', metalness: 0.2, roughness: 0.45 }),
    paintGreen: std({ color: '#2f8a4c', metalness: 0.1, roughness: 0.6 }),
    rubber: std({ color: '#171717', roughness: 0.9 }),
    chrome: std({ color: '#e3e5e8', metalness: 1, roughness: 0.14 }),
    screen: std({ color: '#0b1724', emissive: '#4cb3ff', emissiveIntensity: 0.9, roughness: 0.2 }),
    floor: withMaps(std({ color: '#ffffff', roughness: 0.5, metalness: 0.0, envMapIntensity: 0.7 }), floorColor()),
    floorShowroom: withMaps(std({ color: '#ffffff', roughness: 0.16, metalness: 0.0, envMapIntensity: 1 }), showroomFloorColor()),
    wood: withMaps(std({ color: '#ffffff', roughness: 0.82 }), woodColor()),
    felt: std({ color: '#3b4842', roughness: 0.96 }),
    mirror: std({ color: '#ffffff', metalness: 1, roughness: 0.02, envMapIntensity: 1.4 }),
    glassSheet: new THREE.MeshPhysicalMaterial({
      color: '#a9cfc6',
      metalness: 0.05,
      roughness: 0.05,
      transparent: true,
      opacity: 0.6,
      envMapIntensity: 1.8,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    // showroom: rangli shisha namunalari, qora marmar, tosh panellar, och mato
    glassGreen: tintGlass('#4f9b86', 0.62),
    glassBronze: tintGlass('#9a7a55', 0.66),
    glassBlue: tintGlass('#3f78a8', 0.6),
    glassGrey: tintGlass('#4c5459', 0.7),
    marbleDark: withMaps(std({ color: '#ffffff', roughness: 0.14, metalness: 0.05, envMapIntensity: 1.1 }), marbleDarkColor()),
    stoneGrey: withMaps(std({ color: '#8d8984', roughness: 0.78 }), concreteColor(), concreteNormal(), 0.3),
    fabricLight: std({ color: '#d8d2c8', roughness: 0.96 }),
    // restoran: shtukaturka, tosh pol, terrakota tom, temir panjara, mis fonuslar, milliy matolar
    stucco: weather(withMaps(std({ color: '#f3e4c6', roughness: 0.92 }), stuccoColor(), concreteNormal(), 0.35), { tone: 0.5, streak: 0.26, streakFreq: 0.9, splash: 0.45, dirt: '#9a8a70' }),
    stuccoInt: withMaps(std({ color: '#efd8b2', roughness: 0.93, emissive: '#ffb566', emissiveIntensity: 0 }), stuccoColor()),
    stoneWarm: withMaps(std({ color: '#ffffff', roughness: 0.38, envMapIntensity: 0.8 }), stoneWarmColor()),
    roofTerracotta: weather(withMaps(std({ color: '#8d5644', metalness: 0.45, roughness: 0.5 }), undefined, roofNormal(), 0.8), { tone: 0.7, streak: 0.15, splash: 0, roof: 0.3, dirt: '#6f6458' }),
    iron: std({ color: '#1d1b1a', metalness: 0.6, roughness: 0.45 }),
    brass: std({ color: '#b08a45', metalness: 0.9, roughness: 0.32 }),
    lanternGlass: std({ color: '#f3c27a', emissive: '#ffad4d', emissiveIntensity: 0.5, roughness: 0.45 }),
    ikat: withMaps(std({ color: '#ffffff', roughness: 0.88 }), ikatColor()),
    majolica: withMaps(std({ color: '#ffffff', roughness: 0.22, envMapIntensity: 1.0 }), majolicaColor()),
    girih: (() => {
      const m = withMaps(std({ color: '#ffffff', roughness: 0.7, emissive: '#ffffff', emissiveIntensity: 0.25 }), girihColor());
      m.emissiveMap = girihColor();
      return m;
    })(),
    velvet: std({ color: '#6e1a22', roughness: 0.9 }),
    woodDark: withMaps(std({ color: '#7a5640', roughness: 0.72 }), woodColor()),
    bottle: std({ color: '#2f4a2c', metalness: 0.25, roughness: 0.12 }),
    bottleAmber: std({ color: '#8a4d1a', metalness: 0.25, roughness: 0.12, emissive: '#7a3a08', emissiveIntensity: 0.25 }),
    jug: std({ color: '#b46a3c', roughness: 0.82 }),
    rattan: withMaps(std({ color: '#e0b77e', roughness: 0.9, emissive: '#ffb050', emissiveIntensity: 0.15 }), woodColor()),
    uplight: new THREE.MeshBasicMaterial({ map: uplightTexture(), color: '#ffd29a', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }),
    shutter: withMaps(std({ color: '#b7bcc1', metalness: 0.75, roughness: 0.4 }), undefined, shutterNormal(), 1),
    lightPanel: std({ color: '#ffffff', emissive: '#f4f8ff', emissiveIntensity: 1.3 }),
    lampWarm: std({ color: '#fff3d6', emissive: '#ffd9a0', emissiveIntensity: 0.25 }),
    fabric: std({ color: '#2b3038', roughness: 0.95 }),
    plant: std({ color: '#3f6f33', roughness: 0.85 }),
    heat: std({ color: '#2a0b00', emissive: '#ff6a1a', emissiveIntensity: 1.6 }),

    asphalt: withMaps(std({ color: '#ffffff', roughness: 0.93, metalness: 0 }), asphaltColor(), asphaltNormal(), 0.5),
    yardConcrete: withMaps(std({ color: '#ffffff', roughness: 0.9 }), concreteColor(), concreteNormal(), 0.6),
    grass: macroVariation(withMaps(std({ color: '#ffffff', roughness: 1, metalness: 0, polygonOffset: true, polygonOffsetFactor: 2, polygonOffsetUnits: 2 }), grassColor())),
    markingWhite: std({ color: '#efefea', roughness: 0.75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    markingYellow: std({ color: '#f0bf1a', roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    markingGreen: std({ color: '#3fae5a', roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    markingRed: std({ color: '#d0453a', roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    markingBlue: std({ color: '#2f6fb8', roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    curb: withMaps(std({ color: '#c9c6bf', roughness: 0.9 }), undefined, concreteNormal(), 0.5),
    treeCrown: withMaps(std({ color: '#ffffff', roughness: 0.88 }), undefined, foliageNormal(), 1.4),
    treeTrunk: std({ color: '#5a4636', roughness: 0.95 }),
    cypress: std({ color: '#ffffff', roughness: 0.9, flatShading: true }),
    shrub: withMaps(std({ color: '#ffffff', roughness: 0.9 }), undefined, foliageNormal(), 1.2),
  };
  return lib;
}

/** Sifat rejimiga qarab shisha turini almashtirish */
export function setGlassMode(mode: 'transmission' | 'alpha') {
  if (glassMode === mode && lib) return;
  glassMode = mode;
  if (!lib) return;
  for (const [key, tone] of [
    ['glass', 'clear'],
    ['glassFacade', 'facade'],
  ] as const) {
    const old = lib[key];
    const next = makeGlass(mode, tone);
    // mavjud material obyektini almashtirish o‘rniga xususiyatlarni ko‘chiramiz (mesh havolalari saqlanadi)
    (old as THREE.MeshPhysicalMaterial).copy(next as THREE.MeshPhysicalMaterial);
    old.needsUpdate = true;
    next.dispose();
  }
}

export type LightingMode = 'day' | 'sunset' | 'night';

/** Kun vaqtiga qarab emissiv materiallarni sozlash */
export function applyLightingMode(mode: LightingMode) {
  const m = getMaterials();
  const night = mode === 'night';
  const dusk = mode === 'sunset';
  (m.lampWarm as THREE.MeshStandardMaterial).emissiveIntensity = night ? 4.5 : dusk ? 2 : 0.25;
  (m.glassTint as THREE.MeshStandardMaterial).emissiveIntensity = night ? 0.55 : dusk ? 0.12 : 0;
  (m.lightPanel as THREE.MeshStandardMaterial).emissiveIntensity = night ? 2.4 : 1.3;
  (m.screen as THREE.MeshStandardMaterial).emissiveIntensity = night ? 1.6 : 0.9;
  // restoran: ichki yorug‘lik, fonuslar, girih panellar, fasad yoritgichlari
  (m.stuccoInt as THREE.MeshStandardMaterial).emissiveIntensity = night ? 0.3 : dusk ? 0.12 : 0;
  (m.lanternGlass as THREE.MeshStandardMaterial).emissiveIntensity = night ? 3.2 : dusk ? 1.6 : 0.5;
  (m.girih as THREE.MeshStandardMaterial).emissiveIntensity = night ? 1.3 : dusk ? 0.7 : 0.25;
  (m.rattan as THREE.MeshStandardMaterial).emissiveIntensity = night ? 0.9 : dusk ? 0.4 : 0.15;
  (m.bottleAmber as THREE.MeshStandardMaterial).emissiveIntensity = night ? 0.9 : 0.25;
  const up = m.uplight as THREE.MeshBasicMaterial;
  up.opacity = night ? 0.85 : dusk ? 0.4 : 0;
  up.visible = !night && !dusk ? false : true;
}
