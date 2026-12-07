import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { buildVehicles, sampleVehicle, type VehicleDef } from '../../lib/vehicles';
import { GeoBuilder } from '../../three/GeoBuilder';
import { logoTexture } from '../../three/textures';
import { simClock, useStore, vehicleState } from '../../state/store';
import { Built } from '../common/Built';
import { addAFrame, addCrate } from '../building/FrontBlockInterior';
import { carGeometries, carMaterials, carPaint } from '../../three/carGeometry';

/* ------------------------------------------------------------------ */
/* Geometriyalar (lokal: oldinga +x, pose nuqtasi — egar qurilma)       */
/* ------------------------------------------------------------------ */

function wheelsAt(b: GeoBuilder, xs: number[], halfTrack: number, r: number, width = 0.35) {
  for (const x of xs)
    for (const s of [-1, 1]) {
      b.cyl('rubber', [x, r, s * halfTrack], r, width, 'z', 20);
      // disk, gupchak va gaykalar halqasi
      b.cyl('steel', [x, r, s * (halfTrack + width / 2 + 0.005)], r * 0.62, 0.02, 'z', 16);
      b.cyl('chrome', [x, r, s * (halfTrack + width / 2 + 0.02)], r * 0.22, 0.05, 'z', 10);
    }
}

/** Yon profil bo‘yicha kuzov qismini z bo‘ylab cho‘zish (markaz z = 0), qirralari yumaloqlangan */
function extrudeProfile(pts: [number, number][], width: number, bevel: number) {
  // ExtrudeGeometry qirra yumaloqlashda konturni bevel qadar kengaytiradi — tashqi yuza berilgan
  // nuqtalarga to‘g‘ri kelishi uchun kontur markazga qarab ichkariga suriladi
  const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
  const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
  const inset = pts.map(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    return [x - Math.sign(dx) * Math.min(bevel, Math.abs(dx)), y - Math.sign(dy) * Math.min(bevel, Math.abs(dy))] as [number, number];
  });
  const shape = new THREE.Shape();
  shape.moveTo(inset[0][0], inset[0][1]);
  for (let i = 1; i < inset.length; i++) shape.lineTo(inset[i][0], inset[i][1]);
  const g = new THREE.ExtrudeGeometry(shape, { depth: width - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -(width - bevel * 2) / 2);
  return g;
}

/** Yoy bo‘ylab qanot (g‘ildirak ustidagi loydan himoya) */
function fender(b: GeoBuilder, key: 'paintDark' | 'rubber', cx: number, cy: number, r: number, z: number, width: number, a0 = 0.25, a1 = Math.PI - 0.25) {
  const n = 7;
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * (i + 0.5)) / n;
    const seg = (2 * r * Math.sin((a1 - a0) / n / 2)) * 1.08;
    b.add(key, new THREE.BoxGeometry(seg, 0.05, width), [cx + Math.cos(a) * r, cy + Math.sin(a) * r, z], [0, 0, a - Math.PI / 2]);
  }
}

/**
 * Egar tyagachi (kabina dvigatel ustida, baland tomli yotoqli kabina):
 * silliq qirrali kabina, qiya old oyna, quyosh soyaboni va gabarit chiroqlari, xrom panjara, bamper va faralar,
 * eshiklar, zinapoyalar, ko‘zgular, kabina orqasidagi aerodinamik qanotlar, rama, yonilg‘i baki, egar qurilma.
 */
export function buildTractor(color: 'paintBlue' | 'paintWhite') {
  const b = new GeoBuilder();
  const HW = 1.24; // kabina yarim kengligi
  const FX = 4.12; // kabina old yuzasi
  /* ---- rama va shassi ---- */
  for (const s of [-1, 1]) b.boxMinMax('paintDark', -1.0, 0.78, s * 0.42 - 0.07, FX - 0.2, 1.08, s * 0.42 + 0.07);
  for (const x of [-0.6, 0.9, 2.2, 3.6]) b.boxMinMax('paintDark', x - 0.06, 0.82, -0.42, x + 0.06, 1.02, 0.42);
  // dvigatel va uzatmalar qutisi (ramaning orasida, pastdan ko‘rinadi)
  b.boxMinMax('steel', 2.1, 0.55, -0.35, 3.9, 1.05, 0.35);

  /* ---- kabina ---- */
  const cab = extrudeProfile(
    [
      [2.02, 1.08],
      [FX - 0.06, 1.08],
      [FX + 0.04, 1.6],
      [FX + 0.02, 2.3],
      [FX - 0.12, 3.12],
      [FX - 0.18, 3.3],
      [FX - 0.4, 3.42],
      [3.3, 3.55],
      [2.8, 3.86],
      [2.3, 3.95],
      [2.02, 3.95],
    ],
    HW * 2,
    0.09,
  );
  b.add(color, cab);
  // kabina orqa devori va orqa qanotlari (tirkama bilan oradagi havo oqimini yopadi)
  b.boxMinMax('paintDark', 1.98, 1.15, -HW + 0.1, 2.02, 3.85, HW - 0.1);
  for (const s of [-1, 1]) b.add(color, new THREE.BoxGeometry(0.5, 2.6, 0.05), [1.82, 2.6, s * (HW + 0.03)], [0, s * 0.18, 0]);

  /* ---- oynalar ---- */
  // old oyna (qiya)
  const tilt = Math.atan2(0.14, 0.82);
  b.add('glassDark', new THREE.BoxGeometry(0.04, 0.84, HW * 2 - 0.22), [FX - 0.02, 2.71, 0], [0, 0, tilt]);
  // oyna tozalagichlar
  for (const z of [-0.45, 0.45]) b.add('paintDark', new THREE.BoxGeometry(0.03, 0.03, 0.8), [FX + 0.04, 2.36, z], [0, 0, 0]);
  for (const s of [-1, 1]) {
    const z = s * (HW + 0.005);
    // eshik oynasi va kichik pastki oyna
    b.boxMinMax('glassDark', 3.05, 2.28, z - 0.012, FX - 0.22, 3.12, z + 0.012);
    b.boxMinMax('glassDark', 3.55, 1.72, z - 0.012, FX - 0.2, 2.12, z + 0.012);
    // eshik chegaralari, tutqich
    b.boxMinMax('paintDark', 2.9, 1.15, z - 0.015, 2.93, 3.2, z + 0.015);
    b.boxMinMax('paintDark', 2.9, 3.18, z - 0.015, FX - 0.18, 3.21, z + 0.015);
    b.boxMinMax('chrome', 3.0, 2.0, z - 0.03, 3.22, 2.05, z + 0.03);
    // yotoq qismi kichik oynasi
    b.boxMinMax('glassDark', 2.25, 2.55, z - 0.012, 2.75, 2.95, z + 0.012);
    // zinapoyalar (qora, eshik ostida)
    for (const [y, d] of [
      [0.55, 0.3],
      [0.9, 0.24],
    ] as const)
      b.boxMinMax('paintDark', 3.0, y - 0.04, s * (HW - d), 3.85, y, s * (HW + 0.02));
    b.boxMinMax('paintDark', 2.96, 0.5, s * (HW - 0.3), 3.0, 1.1, s * (HW + 0.02));
    // ko‘zgular: kronshteyn, asosiy va keng burchakli ko‘zgu
    b.beam('paintDark', [FX - 0.2, 3.0, s * HW], [FX + 0.12, 3.05, s * (HW + 0.32)], 0.04);
    b.box('paintDark', [FX + 0.12, 2.72, s * (HW + 0.34)], [0.1, 0.6, 0.24]);
    b.box('glassDark', [FX + 0.06, 2.72, s * (HW + 0.34)], [0.02, 0.52, 0.2]);
    b.box('paintDark', [FX + 0.1, 2.25, s * (HW + 0.3)], [0.1, 0.25, 0.2]);
    // old qanot (g‘ildirak ustida, kabina ostida)
    fender(b, 'paintDark', 3.3, 0.5, 0.6, s * 1.0, 0.5, 0.35, Math.PI - 0.15);
  }

  /* ---- old qism: panjara, faralar, bamper ---- */
  b.boxMinMax('paintDark', FX - 0.02, 1.32, -0.82, FX + 0.06, 2.18, 0.82);
  for (let y = 1.4; y < 2.15; y += 0.13) b.boxMinMax('chrome', FX + 0.04, y, -0.8, FX + 0.08, y + 0.045, 0.8);
  // brend belgisi o‘rni
  b.boxMinMax('chrome', FX + 0.06, 2.2, -0.35, FX + 0.09, 2.27, 0.35);
  // quyosh soyaboni va gabarit chiroqlari
  b.add('paintDark', new THREE.BoxGeometry(0.42, 0.06, HW * 2 - 0.1), [FX - 0.05, 3.33, 0], [0, 0, -0.12]);
  for (let k = -2; k <= 2; k++) b.box('lampWarm', [FX + 0.13, 3.29, k * 0.3], [0.05, 0.06, 0.12]);
  // bamper (2 qismli), faralar, tuman chiroqlari, burilish chiroqlari
  b.boxMinMax('paintGrey', FX - 0.2, 0.72, -HW, FX + 0.12, 1.08, HW);
  b.boxMinMax('paintDark', FX - 0.15, 0.45, -HW + 0.1, FX + 0.08, 0.72, HW - 0.1);
  for (const s of [-1, 1]) {
    b.boxMinMax('chrome', FX + 0.06, 1.1, s * 0.86 - 0.24, FX + 0.1, 1.3, s * 0.86 + 0.24);
    b.boxMinMax('lampWarm', FX + 0.09, 1.13, s * 0.86 - 0.2, FX + 0.12, 1.27, s * 0.86 + 0.2);
    b.boxMinMax('lampWarm', FX + 0.11, 0.8, s * 0.95 - 0.1, FX + 0.13, 0.92, s * 0.95 + 0.1);
    b.boxMinMax('paintOrange', FX + 0.02, 1.16, s * (HW - 0.06) - 0.04, FX + 0.1, 1.26, s * (HW - 0.06) + 0.04);
  }

  /* ---- yonilg‘i baki, AdBlue va akkumulyator qutisi ---- */
  b.cyl('aluminium', [1.35, 0.78, -1.0], 0.33, 1.4, 'x', 20);
  for (const x of [0.85, 1.85]) b.cyl('steel', [x, 0.78, -1.0], 0.345, 0.05, 'x', 20);
  b.boxMinMax('paintDark', 0.6, 0.48, 0.72, 2.0, 1.05, 1.22);
  b.boxMinMax('steel', 0.62, 0.42, 0.74, 1.98, 0.46, 1.2);

  /* ---- egar qurilma va orqa qanotlar ---- */
  b.box('steel', [0, 1.12, 0], [1.4, 0.12, 1.4]);
  b.box('paintDark', [0, 1.05, 0], [0.9, 0.08, 1.0]);
  for (const s of [-1, 1]) {
    fender(b, 'rubber', 0.1, 0.5, 0.62, s * 0.95, 0.6, 0.15, Math.PI - 0.15);
    b.boxMinMax('rubber', -0.62, 0.25, s * 0.95 - 0.3, -0.6, 0.9, s * 0.95 + 0.3);
  }
  // havo quvurlari (tirkamaga ulanadigan spirallar o‘rniga)
  b.beam('paintRed', [1.95, 1.5, 0.2], [0.6, 1.25, 0.2], 0.03);
  b.beam('paintYellow', [1.95, 1.5, -0.2], [0.6, 1.25, -0.2], 0.03);
  return b;
}

export function buildTractorWheels() {
  const b = new GeoBuilder();
  // old o‘q va orqa (yetakchi) o‘q — juft g‘ildiraklar
  wheelsAt(b, [3.3], 0.95, 0.5, 0.32);
  for (const x of [0.6, -0.4]) {
    wheelsAt(b, [x], 0.98, 0.5, 0.3);
    for (const s of [-1, 1]) b.cyl('rubber', [x, 0.5, s * 0.66], 0.5, 0.28, 'z', 20);
  }
  return b;
}

/** Egar qurilmasidan tirkama orqa bamperigacha masofa, m */
const TRAILER_REAR = 13;

export function buildTrailer(kind: 'flat' | 'box') {
  const b = new GeoBuilder();
  const len = 13.6;
  const x0 = 0.6;
  const x1 = x0 - len;
  b.box('paintDark', [(x0 + x1) / 2, 1.15, 0], [len, 0.3, 2.5]);
  b.box('steel', [x0 - 0.8, 0.85, 0], [0.6, 0.4, 0.4]);
  // tayanch oyoqlar
  for (const s of [-1, 1]) b.box('steel', [x0 - 3.2, 0.6, s * 0.9], [0.15, 1.0, 0.15]);
  // orqa chiroqlar, bamper
  b.box('paintRed', [x1 - 0.02, 1.0, 0], [0.05, 0.15, 2.3]);
  b.box('steel', [x1 + 0.3, 0.55, 0], [0.12, 0.12, 2.3]);
  // yon himoya to‘siqlari (underrun) va qizil-oq qaytargich chiziqlari
  for (const s of [-1, 1]) {
    for (const y of [0.55, 0.85]) b.boxMinMax('aluminium', x0 - 4.0, y - 0.05, s * 1.2 - 0.02, x1 + 4.6, y + 0.05, s * 1.2 + 0.02);
    for (let x = x0 - 4.2; x > x1 + 4.4; x -= 1.6) b.boxMinMax('steel', x - 0.04, 0.5, s * 1.17 - 0.03, x + 0.04, 1.0, s * 1.17 + 0.03);
    // yon gabarit chiroqlari
    for (let x = x0 - 1.0; x > x1 + 0.5; x -= 3.0) b.box('paintOrange', [x, 1.05, s * 1.255], [0.1, 0.06, 0.02]);
  }
  if (kind === 'box') {
    b.box('paintWhite', [(x0 + x1) / 2 - 0.1, 2.75, 0], [len - 0.3, 2.9, 2.5]);
    b.box('aluminium', [(x0 + x1) / 2 - 0.1, 4.22, 0], [len - 0.3, 0.06, 2.52]);
    b.box('aluminium', [x1 + 0.08, 2.75, 0], [0.04, 2.9, 2.52]);
    // burchak profillari va yon reykalar
    for (const s of [-1, 1]) {
      for (const xx of [x0 - 0.12, x1 + 0.18]) b.box('aluminium', [xx, 2.75, s * 1.255], [0.08, 2.9, 0.03]);
      b.box('aluminium', [(x0 + x1) / 2 - 0.1, 1.33, s * 1.26], [len - 0.3, 0.08, 0.03]);
      b.box('paintRed', [(x0 + x1) / 2 - 0.1, 1.45, s * 1.262], [len - 0.6, 0.05, 0.01]);
    }
    // orqa eshiklar: ikki tabaqa, qulflash shtangalari, ilgaklar
    b.box('steel', [x1 + 0.05, 2.75, 0], [0.02, 2.8, 0.03]);
    for (const z of [-0.9, -0.3, 0.3, 0.9]) b.cyl('chrome', [x1 + 0.03, 2.75, z], 0.025, 2.7, 'y', 8);
    for (const y of [1.6, 2.75, 3.9]) for (const s of [-1, 1]) b.box('steel', [x1 + 0.04, y, s * 1.15], [0.03, 0.12, 0.18]);
    for (const s of [-1, 1]) b.box('paintRed', [x1 + 0.05, 1.45, s * 0.7], [0.02, 0.05, 0.9]);
  } else {
    for (const s of [-1, 1]) b.box('steel', [(x0 + x1) / 2, 1.38, s * 1.2], [len, 0.15, 0.1]);
  }
  return b;
}

export function buildTrailerWheels() {
  const b = new GeoBuilder();
  wheelsAt(b, [-9.5, -10.8, -12.1], 0.95, 0.48);
  return b;
}

/* ------------------------------------------------------------------ */

function Truck({ v }: { v: VehicleDef }) {
  const root = useRef<THREE.Group>(null);
  const trailer = useRef<THREE.Group>(null);
  const cargo = useRef<THREE.Group>(null);
  const parts = useMemo(() => {
    const isRaw = v.kind === 'truck-raw';
    const c = new GeoBuilder();
    const cg = new GeoBuilder();
    if (isRaw) {
      addAFrame(c, cg, -4.5, 0, 6.0, 4, 0, 1.3);
      addAFrame(c, cg, -10.8, 0, 6.0, 4, 0, 1.3);
    } else {
      for (let x = -1.5; x > -12; x -= 2.6) addCrate(c, x, 0, 1.3, 2.3, 1.0, 1.9);
    }
    return {
      tractor: buildTractor(isRaw ? 'paintBlue' : 'paintWhite').build(),
      tractorWheels: buildTractorWheels().build(),
      trailer: buildTrailer(isRaw ? 'flat' : 'box').build(),
      trailerWheels: buildTrailerWheels().build(),
      cargo: c.build(),
      cargoGlass: cg.build(),
      isRaw,
    };
  }, [v.kind]);
  useFrame(() => {
    const s = sampleVehicle(v, simClock.t);
    // tirkama orqa qismi (darvozaga orqasi bilan kiradi — avtomatik darvoza shu nuqta bo‘yicha ochiladi)
    const th = s.trailerHeading ?? s.heading;
    vehicleState.set(v.id, { x: s.x, z: s.z, rx: s.x - Math.cos(th) * TRAILER_REAR, rz: s.z - Math.sin(th) * TRAILER_REAR, visible: s.visible });
    if (!root.current) return;
    root.current.visible = s.visible;
    if (!s.visible) return;
    root.current.position.set(s.x, 0, s.z);
    root.current.rotation.y = -s.heading;
    if (trailer.current) trailer.current.rotation.y = -((s.trailerHeading ?? s.heading) - s.heading);
    if (cargo.current) cargo.current.visible = parts.isRaw ? s.loaded : true;
  });
  return (
    <group ref={root} visible={false}>
      <Built parts={parts.tractor} dispose={false} />
      <Built parts={parts.tractorWheels} dispose={false} />
      <group ref={trailer}>
        <Built parts={parts.trailer} dispose={false} />
        <Built parts={parts.trailerWheels} dispose={false} />
        {!parts.isRaw && (
          <>
            <LogoDecal position={[-6.3, 2.9, 1.262]} rotationY={0} />
            <LogoDecal position={[-6.3, 2.9, -1.262]} rotationY={Math.PI} />
          </>
        )}
        <group ref={cargo}>
          {parts.isRaw && (
            <>
              <Built parts={parts.cargo} dispose={false} />
              <Built parts={parts.cargoGlass} castShadow={false} dispose={false} />
            </>
          )}
        </group>
      </group>
    </group>
  );
}

function LogoDecal({ position, rotationY }: { position: [number, number, number]; rotationY: number }) {
  const tex = logoTexture(true);
  return (
    <mesh position={position} rotation={[0, rotationY, 0]}>
      <planeGeometry args={[4.6, 1.8]} />
      <meshStandardMaterial map={tex} transparent roughness={0.5} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  );
}

function RoadCar({ v }: { v: VehicleDef }) {
  const root = useRef<THREE.Group>(null);
  // har xil kuzov turlari (sedan / krossover) — id bo‘yicha barqaror tanlov
  const variant = useMemo(() => ([...v.id].reduce((a, ch) => a + ch.charCodeAt(0), 0) % 3 === 0 ? 'suv' : 'sedan') as 'sedan' | 'suv', [v.id]);
  const geo = carGeometries(variant);
  const cm = carMaterials();
  const paint = useMemo(() => carPaint(v.color ?? '#cccccc'), [v.color]);
  useEffect(() => () => paint.dispose(), [paint]);
  useFrame(() => {
    const s = sampleVehicle(v, simClock.t);
    if (!root.current) return;
    root.current.visible = s.visible;
    root.current.position.set(s.x, 0.04, s.z);
    root.current.rotation.y = -s.heading;
  });
  return (
    <group ref={root}>
      <mesh geometry={geo.body} material={paint} castShadow receiveShadow />
      <mesh geometry={geo.glass} material={cm.glass} castShadow />
      <mesh geometry={geo.trim} material={cm.trim} castShadow />
      <mesh geometry={geo.rims} material={cm.rims} />
      <mesh geometry={geo.head} material={cm.head} />
      <mesh geometry={geo.tail} material={cm.tail} />
    </group>
  );
}

/** Barcha transport vositalari (yuk mashinalari, yengil avtomobillar) */
export function Vehicles() {
  const vehicles = useMemo(() => buildVehicles(), []);
  const visible = useStore((s) => s.layers.vehicles);
  useEffect(() => {
    if (!visible) vehicleState.clear();
  }, [visible]);
  if (!visible) return null;
  return (
    <group name="Vehicles">
      {vehicles.map((v) =>
        v.kind === 'car' ? <RoadCar key={v.id} v={v} /> : <Truck key={v.id} v={v} />,
      )}
    </group>
  );
}
