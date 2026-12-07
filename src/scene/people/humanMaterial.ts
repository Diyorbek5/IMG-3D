import * as THREE from 'three';

let material: THREE.MeshStandardMaterial | null = null;
/** Barcha odamlar uchun bitta material (ranglar vertex rangida) */
export const humanMaterial = () => {
  if (material) return material;
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, metalness: 0.0, envMapIntensity: 0.55 });
  // har bir uchning g‘adir-budurligi (teri, mato, charm, kaska) alohida atributdan olinadi
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = 'attribute float rough;\nvarying float vRough;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n  vRough = rough;');
    sh.fragmentShader =
      'varying float vRough;\n' +
      sh.fragmentShader.replace(
        '#include <roughnessmap_fragment>',
        '#include <roughnessmap_fragment>\n  roughnessFactor = vRough;',
      );
  };
  m.customProgramCacheKey = () => 'human-rough';
  material = m;
  return m;
};
