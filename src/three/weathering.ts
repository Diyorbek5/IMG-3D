import * as THREE from 'three';

/**
 * Bino yuzalarining eskirishi (protsedural, teksturasiz):
 *  - katta masshtabli rang notekisligi (panellar bir xil emas),
 *  - yomg‘ir oqimi izlari (vertikal ingichka qorong‘i chiziqlar),
 *  - yer yaqinidagi chang/loy sachrashi (devor tagi),
 *  - gorizontal yuzalarda (tom) chang dog‘lari.
 * Hammasi dunyo koordinatasida hisoblanadi — choklar va takrorlanish ko‘rinmaydi.
 */
export interface WeatherOpts {
  /** rang notekisligi kuchi 0..1 */
  tone?: number;
  /** yomg‘ir izlari kuchi 0..1 */
  streak?: number;
  /** yomg‘ir izlari chastotasi (1 m ga) */
  streakFreq?: number;
  /** devor tagidagi chang kuchi 0..1 */
  splash?: number;
  /** tom / gorizontal yuzalardagi dog‘lar kuchi 0..1 */
  roof?: number;
  /** iflos joylarning rangi (asl rangga ko‘paytiriladi) */
  dirt?: string;
}

const f = (n: number) => n.toFixed(4);

export function weather<T extends THREE.MeshStandardMaterial>(m: T, o: WeatherOpts = {}): T {
  const tone = o.tone ?? 0.5;
  const streak = o.streak ?? 0.3;
  const sf = o.streakFreq ?? 1.4;
  const splash = o.splash ?? 0.35;
  const roof = o.roof ?? 0;
  const dc = new THREE.Color(o.dirt ?? '#8c8070');
  const key = `weather-${tone}-${streak}-${sf}-${splash}-${roof}-${dc.getHexString()}`;
  const prev = m.onBeforeCompile;
  m.onBeforeCompile = (sh, r) => {
    prev?.call(m, sh, r);
    sh.vertexShader =
      'varying vec3 vWPos;\nvarying vec3 vWNrm;\n' +
      sh.vertexShader.replace(
        '#include <project_vertex>',
        `#include <project_vertex>
  vec4 wp4 = vec4(transformed, 1.0);
  vec3 wn3 = objectNormal;
  #ifdef USE_INSTANCING
    wp4 = instanceMatrix * wp4;
    wn3 = mat3(instanceMatrix) * wn3;
  #endif
  vWPos = (modelMatrix * wp4).xyz;
  vWNrm = mat3(modelMatrix) * wn3;`,
      );
    sh.fragmentShader =
      `varying vec3 vWPos;
varying vec3 vWNrm;
float wHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wNoise(vec2 p) {
  vec2 i = floor(p); vec2 u = fract(p); u = u * u * (3.0 - 2.0 * u);
  return mix(mix(wHash(i), wHash(i + vec2(1.0, 0.0)), u.x), mix(wHash(i + vec2(0.0, 1.0)), wHash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float wFbm(vec2 p) { return wNoise(p) * 0.5 + wNoise(p * 2.03 + 3.1) * 0.3 + wNoise(p * 4.07 + 7.7) * 0.2; }
` +
      sh.fragmentShader
        .replace('void main() {', 'void main() {\n  float wDirt = 0.0;')
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
  {
    vec3 wn = normalize(vWNrm);
    float vert = 1.0 - abs(wn.y);
    float u = abs(wn.x) > abs(wn.z) ? vWPos.z : vWPos.x;
    vec2 fp = vec2(u, vWPos.y);
    // katta dog‘lar: panel/devor rangidagi notekislik
    float t = wFbm(fp * 0.07 + vWPos.xz * 0.013);
    float a = (t - 0.45) * ${f(tone)} * 0.55;
    // yomg‘ir oqimi izlari: tepadan pastga, uzunligi va kuchi har xil
    float sx = wNoise(vec2(u * ${f(sf)}, 1.7));
    float sv = wNoise(vec2(u * ${f(sf * 0.23)} + 5.0, vWPos.y * 0.22));
    a += smoothstep(0.62, 0.97, sx) * smoothstep(0.35, 0.85, sv) * ${f(streak)} * vert;
    // devor tagi: yomg‘ir sachratgan chang
    float h = vWPos.y - 0.02;
    float edge = 0.7 + wNoise(vec2(u * 0.9, 2.3)) * 0.9;
    a += (1.0 - smoothstep(0.0, edge, h)) * (0.55 + 0.45 * wNoise(fp * 4.0)) * ${f(splash)} * vert * step(-0.2, h);
    // gorizontal yuzalar: chang to‘plangan joylar
    float wFlat = smoothstep(0.6, 0.95, wn.y);
    a += wFlat * smoothstep(0.42, 0.78, wFbm(vWPos.xz * 0.05)) * ${f(roof)};
    a += wFlat * wNoise(vWPos.xz * 1.7) * ${f(roof * 0.25)};
    wDirt = clamp(a, -0.25, 1.0);
    vec3 dirtCol = vec3(${f(dc.r)}, ${f(dc.g)}, ${f(dc.b)});
    diffuseColor.rgb *= wDirt >= 0.0 ? mix(vec3(1.0), dirtCol, wDirt) : vec3(1.0 - wDirt * 0.35);
  }`,
        )
        .replace(
          '#include <roughnessmap_fragment>',
          `#include <roughnessmap_fragment>
  roughnessFactor = clamp(roughnessFactor + max(wDirt, 0.0) * 0.35, 0.0, 1.0);`,
        );
  };
  const prevKey = m.customProgramCacheKey?.bind(m);
  m.customProgramCacheKey = () => key + (prevKey ? prevKey() : '');
  return m;
}
