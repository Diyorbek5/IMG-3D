import { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { cameraConfig } from '../config/cameraConfig';
import { simClock, useStore } from '../state/store';
import { AnimationController } from './AnimationController';
import { CameraController } from './CameraController';
import { Lighting } from './Lighting';
import { FactoryBuilding } from './building/FactoryBuilding';
import { AuxBuildings, NeighborBuildings } from './building/Warehouse';
import { IstekFactory } from './building/IstekFactory';
import { ProductionLine } from './equipment/ProductionLine';
import { ExternalModels } from './ExternalModels';
import { Dimensions, FlowArrows, ScaleGrid, SelectedTag, SelectionHighlight, ZoneLabels } from './overlays/Overlays';
import { LabelDeclutter } from './overlays/labelManager';
import { Landscape } from './site/Landscape';
import { RoadNetwork } from './site/RoadNetwork';
import { SiteGround } from './site/SiteGround';
import { Vehicles } from './vehicles/Vehicles';
import { People } from './people/People';
import { Restaurant } from './restaurant/Restaurant';

const DPR = { high: [1, 2], medium: [1, 1.5], low: [0.75, 1.1] } as const;

/**
 * Postprotsessing ("render" ko‘rinishi): ambient occlusion (burchak va tutashuvlardagi soya),
 * yorug‘lik porlashi, kino tone mapping, yengil vinyetka va antialiasing.
 * "Yuqori" va "O‘rta" sifatda yoqiladi ("O‘rta"da AO soddalashtirilgan); yurish rejimida AO radiusi
 * odam ko‘zi masshtabiga moslanadi.
 */
function Effects() {
  const quality = useStore((s) => s.quality);
  const lighting = useStore((s) => s.lighting);
  const walk = useStore((s) => s.walkthrough);
  if (quality === 'low') return null;
  const high = quality === 'high';
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <N8AO
        aoRadius={walk ? 1.1 : 2.2}
        intensity={walk ? 2.2 : 2.6}
        distanceFalloff={walk ? 0.5 : 1.2}
        halfRes
        quality={high ? 'medium' : 'low'}
      />
      <Bloom intensity={lighting === 'night' ? 0.9 : 0.2} luminanceThreshold={lighting === 'night' ? 0.6 : 0.92} luminanceSmoothing={0.2} mipmapBlur />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.32} darkness={walk ? 0.42 : 0.3} />
      <SMAA />
    </EffectComposer>
  );
}

/** Butun 3D sahna */
function SceneContent() {
  const walk = useStore((s) => s.walkthrough);
  return (
    <>
      <Lighting />
      <AnimationController />
      <CameraController />
      <SiteGround />
      <RoadNetwork />
      <Landscape />
      <FactoryBuilding />
      <NeighborBuildings />
      <Restaurant />
      <IstekFactory />
      <AuxBuildings />
      <ProductionLine />
      <Vehicles />
      <People />
      <Suspense fallback={null}>
        <ExternalModels />
      </Suspense>
      {/* yurish rejimida o‘lchamlar va yorliqlar yashiriladi — toza, realistik ko‘rinish */}
      {!walk && (
        <>
          <Dimensions />
          <ZoneLabels />
          <FlowArrows />
          <ScaleGrid />
          <SelectionHighlight />
          <SelectedTag />
          <LabelDeclutter />
        </>
      )}
      <Effects />
    </>
  );
}

export function FactoryScene() {
  const quality = useStore((s) => s.quality);
  const setQuality = useStore((s) => s.setQuality);
  const select = useStore((s) => s.select);
  const setReady = useStore((s) => s.setReady);
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={DPR[quality] as unknown as [number, number]}
      camera={{ fov: cameraConfig.fov, near: 0.5, far: 6000, position: cameraConfig.presets.reset.position }}
      gl={{ antialias: quality !== 'high', powerPreference: 'high-performance', preserveDrawingBuffer: false, stencil: false }}
      onCreated={({ gl, scene, get }) => {
        if (new URLSearchParams(window.location.search).has('debug')) Object.assign(window, { __three: { gl, scene, get, simClock } });
        gl.localClippingEnabled = true;
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.outputColorSpace = THREE.SRGBColorSpace;
        requestAnimationFrame(() => setReady(true));
      }}
      onPointerMissed={(e) => {
        if (e.type === 'click') select(null);
      }}
    >
      <PerformanceMonitor
        flipflops={2}
        onDecline={() => {
          const q = useStore.getState().quality;
          // sekin qurilmalarda sifat bosqichma-bosqich pasayadi (oxirida effektlarsiz "Past")
          if (q === 'high') setQuality('medium');
          else if (q === 'medium') setQuality('low');
        }}
      >
        <AdaptiveDpr pixelated={false} />
        <SceneContent />
      </PerformanceMonitor>
    </Canvas>
  );
}
