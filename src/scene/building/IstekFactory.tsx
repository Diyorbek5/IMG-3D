import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { istekLayout } from '../../lib/siteLayout';
import { GeoBuilder } from '../../three/GeoBuilder';
import { signTexture } from '../../three/textures';
import { Built, Selectable } from '../common/Built';
import { curtainWall, wallWithHoles, type Hole } from './shellBuilders';
import { buildTractor, buildTractorWheels, buildTrailer, buildTrailerWheels } from '../vehicles/Vehicles';

/**
 * istek — rom (deraza-eshik profil tizimlari) fabrikasi.
 * Zavod va restoran ortidagi uzun sanoat binosi, asosiy zavodga o‘xshash:
 *  - g‘arbiy uchida 3 qavatli ma’muriy blok: shimoliy va g‘arbiy fasadlar to‘liq vitraj, ichida ofis qavatlari ko‘rinadi;
 *  - ishlab chiqarish sexi: gofrirlangan sendvich-panellar, pilyastrlar, lenta derazalar, to‘q sariq brend chizig‘i;
 *  - shimoliy fasadda yuk tushirish-ortish doklari (germetizatorlar, bamperlar, dok platformalari, soyabon);
 *  - tomda zenit fonarlari, quyosh panellari va ventilyatsiya uskunalari.
 * Tomi doimo yopiq (ichki jihozlar ko‘rsatilmaydi).
 */
export function IstekFactory() {
  const I = useMemo(() => istekLayout(), []);
  const parts = useMemo(() => build(), []);
  const signs = useMemo(() => {
    const o = I.office;
    const y = I.officeHeight - 0.62;
    return [
      { pos: [(o.x0 + o.x1) / 2 + 1.1, y, o.z0 - 0.19] as [number, number, number], rotY: Math.PI, w: 8.5, h: 1.5, sub: false },
      { pos: [o.x0 - 0.19, y, o.z0 + 12] as [number, number, number], rotY: -Math.PI / 2, w: 8.5, h: 1.5, sub: false },
      { pos: [I.hall.x1 + 0.08, I.hallHeight - 0.6, I.rect.z1 - 8] as [number, number, number], rotY: Math.PI / 2, w: 6.2, h: 1.1, sub: false },
      { pos: [I.hall.x0 + 24, I.hallHeight - 0.6, I.rect.z0 - 0.08] as [number, number, number], rotY: Math.PI, w: 9, h: 1.05, sub: true },
    ];
  }, [I]);
  const signMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: signTexture('istek', { fg: '#ffffff', w: 1024, h: 180, weight: 800 }),
        transparent: true,
        roughness: 0.4,
        emissive: '#ffffff',
        emissiveIntensity: 0.15,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    [],
  );
  const subMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: signTexture('ROM FABRIKASI', { fg: '#f39200', w: 1024, h: 120, weight: 700 }),
        transparent: true,
        roughness: 0.5,
        polygonOffset: true,
        polygonOffsetFactor: -2,
      }),
    [],
  );
  useEffect(
    () => () => {
      signMat.dispose();
      subMat.dispose();
    },
    [signMat, subMat],
  );
  return (
    <Selectable id={I.id}>
      <group name="IstekFactory">
        <Built parts={parts.shell} />
        <Built parts={parts.glass} castShadow={false} />
        <Built parts={parts.interior} castShadow={false} />
        <Built parts={parts.roof} />
        {signs.map((s, i) => (
          <mesh key={i} position={s.pos} rotation={[0, s.rotY, 0]} material={s.sub ? subMat : signMat}>
            <planeGeometry args={[s.w, s.h]} />
          </mesh>
        ))}
        {/* dokda turgan yuk mashinasi va ajratilgan tirkama */}
        <group position={[I.docks[1], 0, I.rect.z0 - 0.45 - 13]} rotation={[0, Math.PI / 2, 0]}>
          <Built parts={parts.tractor} />
          <Built parts={parts.tractorWheels} />
          <Built parts={parts.trailer} />
          <Built parts={parts.trailerWheels} />
        </group>
        <group position={[I.docks[3], 0, I.rect.z0 - 0.45 - 13]} rotation={[0, Math.PI / 2, 0]}>
          <Built parts={parts.trailer2} />
          <Built parts={parts.trailerWheels2} />
        </group>
      </group>
    </Selectable>
  );
}

function build() {
  const I = istekLayout();
  const shell = new GeoBuilder();
  const glass = new GeoBuilder();
  const roof = new GeoBuilder();
  const interior = new GeoBuilder();
  const r = I.rect;
  const o = I.office;
  const h = I.hall;
  const t = 0.25;
  const HO = I.officeHeight;
  const HH = I.hallHeight;
  const FH = I.floorH;
  const plinth = 0.6;
  const DOCK_Y = 1.2;
  const dockW = 3.0;
  const dockTop = DOCK_Y + 3.2;
  const openDock = I.docks[1];

  /* ---------------- poydevor ---------------- */
  shell.boxMinMax('concreteDark', r.x0 - 0.08, -0.3, r.z0 - 0.08, r.x1 + 0.08, 0.15, r.z1 + 0.08);

  /* ================= Ma’muriy blok ================= */
  const glazeTop = HO - 1.25;
  const westGlassZ1 = o.z1 - 10;
  // shimoliy fasad — to‘liq vitraj
  curtainWall(glass, shell, 'x', o.z0, o.x0, o.x1, 0.15, glazeTop, 1.5, [FH, FH * 2], { glassKey: 'glassFacade', heavyEvery: 4, depth: 0.2 });
  // g‘arbiy fasad — vitraj (janubiy 10 m panel)
  curtainWall(glass, shell, 'z', o.x0, o.z0, westGlassZ1, 0.15, glazeTop, 1.5, [FH, FH * 2], { glassKey: 'glassFacade', heavyEvery: 4, depth: 0.2 });
  wallWithHoles(shell, 'claddingLight', 'z', o.x0, 1, westGlassZ1, o.z1, 0.15, HO, [], t);
  // qavatlararo belbog‘lar (spandrel) va yuqori brend karnizi
  for (const y of [FH, FH * 2]) {
    shell.boxMinMax('aluDark', o.x0 - 0.14, y - 0.32, o.z0 - 0.14, o.x1, y + 0.32, o.z0 + 0.02);
    shell.boxMinMax('aluDark', o.x0 - 0.14, y - 0.32, o.z0, o.x0 + 0.02, y + 0.32, westGlassZ1);
  }
  shell.boxMinMax('claddingDark', o.x0 - 0.16, glazeTop, o.z0 - 0.16, o.x1, HO, o.z0 + 0.3);
  shell.boxMinMax('claddingDark', o.x0 - 0.16, glazeTop, o.z0, o.x0 + 0.3, HO, o.z1);
  // logotip: uchta to‘q sariq qiya chiziq (shimoliy va g‘arbiy)
  // (yozuv kengligi ≈2.3 m — chiziqlar yozuvning chap tomonida; shimoldan qaraganda chap = sharq)
  const lx = (o.x0 + o.x1) / 2 + 2.6;
  for (let k = 0; k < 3; k++) {
    shell.add('paintOrange', new THREE.BoxGeometry(0.24, 0.9, 0.06), [lx + k * 0.4, HO - 0.62, o.z0 - 0.2], [0, 0, -0.32]);
    shell.add('paintOrange', new THREE.BoxGeometry(0.06, 0.9, 0.24), [o.x0 - 0.2, HO - 0.62, o.z0 + 12 - 2.4 + k * 0.4], [0.32, 0, 0]);
  }
  // janubiy fasad — derazali panel devor
  {
    const holes: Hole[] = [];
    for (let f = 0; f < I.officeFloors; f++)
      for (let x = o.x0 + 1.5; x + 2.4 < o.x1 - 1; x += 3.2) holes.push({ a0: x, a1: x + 2.4, y0: f * FH + 1.0, y1: f * FH + 2.9 });
    wallWithHoles(shell, 'claddingLight', 'x', o.z1, -1, o.x0, o.x1, 0.15, HO, holes, t);
    for (const hl of holes) {
      glass.box('glassTint', [(hl.a0 + hl.a1) / 2, (hl.y0 + hl.y1) / 2, o.z1 - 0.08], [hl.a1 - hl.a0, hl.y1 - hl.y0, 0.04]);
      shell.boxMinMax('aluminium', hl.a0 - 0.05, hl.y0 - 0.08, o.z1 - 0.02, hl.a1 + 0.05, hl.y0, o.z1 + 0.1);
    }
  }
  // sex tomidan yuqoridagi sharqiy devor
  wallWithHoles(shell, 'claddingLight', 'z', o.x1, -1, o.z0, o.z1, HH - 0.3, HO, [], t);
  // parapet qoplamasi
  for (const [x0, z0, x1, z1] of [
    [o.x0 - 0.18, o.z0 - 0.18, o.x1 + 0.06, o.z0 + 0.32],
    [o.x0 - 0.18, o.z1 - t - 0.06, o.x1 + 0.06, o.z1 + 0.06],
    [o.x0 - 0.18, o.z0, o.x0 + 0.32, o.z1],
    [o.x1 - t - 0.06, o.z0, o.x1 + 0.06, o.z1],
  ])
    shell.boxMinMax('aluminium', x0, HO - 0.04, z0, x1, HO + 0.04, z1);
  roof.boxMinMax('roof', o.x0 + t, HO - 0.9, o.z0 + t, o.x1 - t, HO - 0.6, o.z1 - t);
  // tomdagi chiller va ventilyatsiya
  for (const [x, z] of [
    [o.x0 + 5, o.z0 + 12],
    [o.x0 + 11, o.z0 + 24],
  ]) {
    roof.box('paintGrey', [x, HO - 0.6 + 0.8, z], [3.6, 1.6, 2.2]);
    for (const dx of [-0.9, 0.9]) roof.cyl('steel', [x + dx, HO + 0.86, z], 0.6, 0.1, 'y', 20);
  }
  // asosiy kirish: soyabon, ustunlar, shisha eshiklar, zinapoya
  {
    const ex = o.x0 + 6.5;
    shell.boxMinMax('concrete', ex - 4.5, 0, o.z0 - 4.2, ex + 4.5, 0.15, o.z0);
    shell.boxMinMax('aluDark', ex - 4.2, 3.55, o.z0 - 4.0, ex + 4.2, 3.85, o.z0);
    shell.boxMinMax('lampWarm', ex - 3.8, 3.53, o.z0 - 3.6, ex + 3.8, 3.55, o.z0 - 3.4);
    for (const s of [-1, 1]) shell.cyl('aluDark', [ex + s * 3.6, 1.85, o.z0 - 3.5], 0.11, 3.4, 'y', 12);
    for (const s of [-1, 1]) shell.boxMinMax('aluDark', ex + s * 1.0 - 0.04, 0.15, o.z0 - 0.12, ex + s * 1.0 + 0.04, 2.6, o.z0 + 0.05);
    shell.boxMinMax('aluDark', ex - 1.0, 2.55, o.z0 - 0.12, ex + 1.0, 2.65, o.z0 + 0.05);
    shell.boxMinMax('chrome', ex - 0.08, 0.9, o.z0 - 0.2, ex - 0.04, 1.9, o.z0 - 0.15);
    shell.boxMinMax('chrome', ex + 0.04, 0.9, o.z0 - 0.2, ex + 0.08, 1.9, o.z0 - 0.15);
    // kirish oldidagi gulzorlar
    for (const s of [-1, 1]) {
      shell.boxMinMax('concreteDark', ex + s * 6.5 - 1.6, 0, o.z0 - 3.2, ex + s * 6.5 + 1.6, 0.5, o.z0 - 1.2);
      shell.boxMinMax('plant', ex + s * 6.5 - 1.45, 0.5, o.z0 - 3.05, ex + s * 6.5 + 1.45, 0.75, o.z0 - 1.35);
    }
  }
  // ichki qism (vitraj orqali ko‘rinadi): qavat plitalari, shift yoritgichlari, ish stollari, bo‘linmalar
  for (let f = 0; f < I.officeFloors; f++) {
    const fy = f * FH + (f === 0 ? 0.15 : 0);
    interior.boxMinMax(f === 0 ? 'floorShowroom' : 'concrete', o.x0 + 0.2, fy - (f === 0 ? 0 : 0.3), o.z0 + 0.2, o.x1 - t, fy + 0.02, o.z1 - t);
    const ceil = (f + 1) * FH - 0.4;
    interior.boxMinMax('paintWhite', o.x0 + 0.2, ceil, o.z0 + 0.2, o.x1 - t, ceil + 0.05, o.z1 - t);
    for (let x = o.x0 + 2; x < o.x1 - 1; x += 3)
      for (let z = o.z0 + 2; z < westGlassZ1; z += 3.6) interior.boxMinMax('lightPanel', x - 0.6, ceil - 0.02, z - 0.6, x + 0.6, ceil, z + 0.6);
    if (f === 0) {
      // qabulxona: resepshn, kreslolar, ko‘rgazma stendlari (rom namunalari)
      interior.boxMinMax('wood', o.x0 + 4.5, 0.17, o.z0 + 6.5, o.x0 + 8.5, 1.15, o.z0 + 7.3);
      interior.boxMinMax('paintWhite', o.x0 + 4.4, 1.15, o.z0 + 6.4, o.x0 + 8.6, 1.2, o.z0 + 7.4);
      interior.boxMinMax('claddingDark', o.x0 + 3, 0.17, o.z0 + 9.5, o.x0 + 10, 3.4, o.z0 + 9.8);
      for (let k = 0; k < 4; k++) {
        const x = o.x0 + 11 + k * 1.6;
        interior.boxMinMax('paintWhite', x, 0.17, o.z0 + 2.2, x + 1.1, 2.6, o.z0 + 2.32);
        interior.boxMinMax('glass', x + 0.12, 0.3, o.z0 + 2.18, x + 0.98, 2.45, o.z0 + 2.2);
      }
      for (const z of [o.z0 + 3.2, o.z0 + 4.6]) interior.boxMinMax('fabric', o.x0 + 1.5, 0.17, z, o.x0 + 2.3, 0.6, z + 0.8);
    } else {
      // ofis: ish stollari qatorlari va monitorlar
      for (let x = o.x0 + 2.2; x < o.x1 - 2; x += 3.4)
        for (let z = o.z0 + 2.4; z < westGlassZ1 - 2; z += 3.2) {
          interior.boxMinMax('paintWhite', x - 0.8, fy + 0.72, z - 0.4, x + 0.8, fy + 0.76, z + 0.4);
          interior.boxMinMax('paintDark', x - 0.75, fy, z - 0.35, x - 0.7, fy + 0.72, z + 0.35);
          interior.boxMinMax('paintDark', x + 0.7, fy, z - 0.35, x + 0.75, fy + 0.72, z + 0.35);
          interior.boxMinMax('screen', x - 0.3, fy + 0.8, z + 0.2, x + 0.3, fy + 1.15, z + 0.23);
          interior.boxMinMax('fabric', x - 0.25, fy + 0.0, z - 1.0, x + 0.25, fy + 0.95, z - 0.6);
        }
      // shisha bo‘linmali majlislar xonasi
      interior.boxMinMax('glass', o.x0 + 0.3, fy, westGlassZ1 + 0.2, o.x1 - 0.3, ceil, westGlassZ1 + 0.25);
    }
  }
  // zinapoya-lift bloki (ichkarida, janubda)
  interior.boxMinMax('concrete', o.x1 - 7, 0.15, o.z1 - 8, o.x1 - t, HO - 0.6, o.z1 - t);

  /* ================= Ishlab chiqarish sexi ================= */
  type Face = { name: 'north' | 'south' | 'east'; axis: 'x' | 'z'; fixed: number; inward: 1 | -1; a0: number; a1: number };
  const faces: Face[] = [
    { name: 'north', axis: 'x', fixed: h.z0, inward: 1, a0: h.x0, a1: h.x1 },
    { name: 'south', axis: 'x', fixed: h.z1, inward: -1, a0: h.x0, a1: h.x1 },
    { name: 'east', axis: 'z', fixed: h.x1, inward: -1, a0: h.z0, a1: h.z1 },
  ];
  const ribbon: [number, number] = [HH - 3.4, HH - 2.2];
  const dockZoneX0 = I.docks[0] - 4.5;
  const dockZoneX1 = Math.min(I.docks[I.docks.length - 1] + 4.5, h.x1);
  const gateW = 5.5;
  const gateH = 5.5;
  for (const f of faces) {
    const holes: Hole[] = [];
    const out = -f.inward;
    const P = (a: number, y: number, off: number): [number, number, number] => (f.axis === 'x' ? [a, y, f.fixed + out * off] : [f.fixed + out * off, y, a]);
    const S = (along: number, y: number, depth: number): [number, number, number] => (f.axis === 'x' ? [along, y, depth] : [depth, y, along]);
    // lenta derazalar
    const segsR: [number, number][] = f.name === 'north' ? [[f.a0 + 2, dockZoneX0 - 1], [dockZoneX0 + 1, f.a1 - 2]] : [[f.a0 + 2, f.a1 - 2]];
    for (const [a0, a1] of segsR) {
      holes.push({ a0, a1, y0: ribbon[0], y1: ribbon[1] });
      curtainWall(glass, shell, f.axis, f.fixed + out * 0.04, a0, a1, ribbon[0], ribbon[1], 1.5, [], { glassKey: 'glassTint', depth: 0.1 });
    }
    if (f.name === 'north') {
      // doklar
      for (const dx of I.docks) {
        holes.push({ a0: dx - dockW / 2, a1: dx + dockW / 2, y0: DOCK_Y, y1: dockTop });
        const open = dx === openDock;
        const curtainH = open ? 0.35 : dockTop - DOCK_Y;
        shell.box('shutter', P(dx, dockTop - curtainH / 2, 0.06), S(dockW, curtainH, 0.05));
        shell.box('galvanized', P(dx, dockTop + 0.3, 0.3), S(dockW + 0.4, 0.6, 0.6));
        // germetizator (dok shelter): yon va yuqori yostiqlar
        for (const s of [-1, 1]) shell.box('rubber', P(dx + s * (dockW / 2 + 0.25), (DOCK_Y + dockTop + 0.6) / 2, 0.35), S(0.5, dockTop + 0.6 - DOCK_Y, 0.7));
        shell.box('rubber', P(dx, dockTop + 0.75, 0.35), S(dockW + 1.0, 0.5, 0.7));
        shell.box('paintYellow', P(dx, dockTop + 0.75, 0.71), S(dockW + 1.0, 0.08, 0.02));
        // bamperlar va dok ko‘prigi (leveler)
        for (const s of [-1, 1]) shell.box('rubber', P(dx + s * 1.1, DOCK_Y - 0.25, 0.12), S(0.3, 0.45, 0.24));
        shell.box('steel', P(dx, DOCK_Y - 0.03, 0.15), S(dockW - 0.4, 0.06, 0.3));
        // to‘xtatgich ustunchalar
        for (const s of [-1, 1]) shell.cyl('paintYellow', P(dx + s * 2.15, 0.6, 0.6), 0.1, 1.2, 'y', 12);
        // dok chirog‘i
        shell.box('aluDark', P(dx + 2.05, dockTop - 0.6, 0.35), S(0.08, 0.08, 0.7));
        shell.box('lampWarm', P(dx + 2.05, dockTop - 0.6, 0.72), S(0.2, 0.15, 0.06));
        if (open) {
          // ochiq dok ortidagi ichki ko‘rinish: pol, qorong‘i ichki hajm, stellaj
          interior.boxMinMax('floor', dx - dockW / 2, DOCK_Y - 0.02, h.z0 + 0.05, dx + dockW / 2, DOCK_Y, h.z0 + 6);
          interior.boxMinMax('paintDark', dx - dockW / 2 - 0.5, 0, h.z0 + 6, dx + dockW / 2 + 0.5, HH - 1, h.z0 + 6.1);
          interior.boxMinMax('paintDark', dx - dockW / 2 - 0.5, 0, h.z0 + 0.25, dx - dockW / 2 - 0.4, HH - 1, h.z0 + 6.1);
          interior.boxMinMax('paintDark', dx + dockW / 2 + 0.4, 0, h.z0 + 0.25, dx + dockW / 2 + 0.5, HH - 1, h.z0 + 6.1);
          for (let k = 0; k < 3; k++) interior.boxMinMax('wood', dx - 1.1, DOCK_Y, h.z0 + 3 + k * 0.05, dx + 1.1, DOCK_Y + 0.15, h.z0 + 4.2);
          interior.boxMinMax('paintWhite', dx - 1.0, DOCK_Y + 0.15, h.z0 + 3.1, dx + 1.0, DOCK_Y + 1.5, h.z0 + 4.1);
        }
      }
      // doklar ustidagi soyabon
      shell.boxMinMax('aluDark', dockZoneX0, dockTop + 1.2, h.z0 - 3.2, dockZoneX1, dockTop + 1.45, h.z0);
      for (let x = dockZoneX0 + 0.5; x < dockZoneX1; x += 7) shell.beam('steel', [x, dockTop + 1.3, h.z0 - 3.0], [x, HH - 2.5, h.z0 - 0.05], 0.1);
      // xodimlar eshiklari
      for (const dx of [h.x0 + 12, h.x0 + 36]) {
        holes.push({ a0: dx - 0.55, a1: dx + 0.55, y0: 0.15, y1: 2.35 });
        shell.box('paintGrey', P(dx, 1.25, 0.08), S(1.1, 2.2, 0.06));
        shell.box('aluDark', P(dx, 2.75, 0.6), S(2.2, 0.12, 1.2));
        shell.box('concrete', P(dx, 0.08, 0.9), S(2.0, 0.16, 1.8));
        shell.box('lampWarm', P(dx, 2.5, 0.12), S(0.35, 0.12, 0.08));
      }
    }
    if (f.name === 'east') {
      // katta darvoza va xodimlar eshigi
      const gz = I.sideGateZ;
      holes.push({ a0: gz - gateW / 2, a1: gz + gateW / 2, y0: 0.15, y1: gateH });
      shell.box('shutter', P(gz, (gateH + 0.15) / 2, 0.06), S(gateW, gateH - 0.15, 0.05));
      shell.box('galvanized', P(gz, gateH + 0.35, 0.3), S(gateW + 0.5, 0.7, 0.6));
      for (const s of [-1, 1]) shell.box('galvanized', P(gz + s * (gateW / 2 + 0.06), gateH / 2, 0.1), S(0.14, gateH, 0.16));
      shell.box('aluDark', P(gz, gateH + 1.0, 1.0), S(gateW + 2, 0.15, 2));
      for (const s of [-1, 1]) shell.cyl('paintYellow', P(gz + s * (gateW / 2 + 0.5), 0.6, 0.5), 0.11, 1.2, 'y', 12);
      const pz = gz + 9;
      holes.push({ a0: pz - 0.55, a1: pz + 0.55, y0: 0.15, y1: 2.35 });
      shell.box('paintGrey', P(pz, 1.25, 0.08), S(1.1, 2.2, 0.06));
      shell.box('aluDark', P(pz, 2.75, 0.6), S(2.2, 0.12, 1.2));
    }
    // devor: poydevor paneli (beton) + gofrirlangan sendvich-panellar
    const lowTop = f.name === 'north' ? DOCK_Y : plinth;
    wallWithHoles(shell, 'claddingLight', f.axis, f.fixed, f.inward, f.a0, f.a1, plinth, HH, holes, t);
    wallWithHoles(shell, 'concreteDark', f.axis, f.fixed - f.inward * 0.03, f.inward, f.a0, f.a1, 0.15, plinth, holes.filter((x) => x.y0 < plinth), t + 0.06);
    if (f.name === 'north') {
      // dok zonasida 1.2 m baland beton dok devori
      const dockHoles = holes.filter((x) => x.y0 < DOCK_Y && x.y1 > plinth);
      wallWithHoles(shell, 'concreteDark', 'x', f.fixed - 0.03, 1, dockZoneX0, dockZoneX1, plinth, lowTop, dockHoles, t + 0.06);
    }
    // to‘q sariq brend chizig‘i va qoramtir yuqori panel
    shell.box('paintOrange', P((f.a0 + f.a1) / 2, HH - 1.55, 0.03), S(f.a1 - f.a0, 0.16, 0.04));
    shell.box('claddingDark', P((f.a0 + f.a1) / 2, HH - 0.6, 0.03), S(f.a1 - f.a0, 1.2, 0.04));
    // vertikal pilyastrlar (6 m qadam)
    for (let a = f.a0 + 6; a < f.a1 - 1; a += 6) {
      if (holes.some((x) => a > x.a0 - 0.6 && a < x.a1 + 0.6 && x.y0 < HH - 3.5)) continue;
      shell.box('claddingDark', P(a, (plinth + HH - 1.2) / 2, 0.05), S(0.3, HH - 1.2 - plinth, 0.1));
    }
    // suv quvurlari (18 m qadam)
    if (f.axis === 'x')
      for (let a = f.a0 + 9; a < f.a1 - 3; a += 18) {
        if (holes.some((x) => a > x.a0 - 1 && a < x.a1 + 1)) continue;
        shell.cyl('galvanized', P(a + 1.2, (0.3 + HH) / 2, 0.14), 0.07, HH - 0.3, 'y', 10);
        shell.box('galvanized', P(a + 1.2, HH - 0.15, 0.2), S(0.3, 0.3, 0.35));
      }
    // parapet qoplamasi
    shell.box('aluminium', P((f.a0 + f.a1) / 2, HH + 0.0, 0.0), S(f.a1 - f.a0 + 0.12, 0.08, t * 2 + 0.12));
  }

  /* ---------------- sex tomi ---------------- */
  const roofY = HH - 0.85;
  roof.boxMinMax('roof', h.x0, roofY - 0.25, h.z0 + t, h.x1 - t, roofY, h.z1 - t);
  const zMid = (h.z0 + h.z1) / 2;
  // shimoliy yarim: zenit fonarlari (sharqdan g‘arbga qatorlar)
  for (let x = h.x0 + 5; x < h.x1 - 4; x += 12) {
    roof.boxMinMax('aluminium', x, roofY, h.z0 + 3, x + 2.4, roofY + 0.35, h.z0 + 3.12);
    roof.boxMinMax('aluminium', x, roofY, zMid - 2.12, x + 2.4, roofY + 0.35, zMid - 2);
    roof.boxMinMax('glass', x, roofY + 0.36, h.z0 + 3.1, x + 2.4, roofY + 0.38, zMid - 2.1);
    for (const xx of [x, x + 2.4]) roof.boxMinMax('aluminium', xx - 0.06, roofY, h.z0 + 3, xx + 0.06, roofY + 0.37, zMid - 2);
  }
  // janubiy yarim: quyosh panellari (janubga qiyalatilgan qatorlar)
  {
    const tilt = (12 * Math.PI) / 180;
    const depth = 2.1;
    for (let z = zMid + 0.8; z + depth < h.z1 - 1.2; z += 3.2) {
      const yc = roofY + 0.45 + Math.sin(tilt) * (depth / 2);
      roof.add('solar', new THREE.BoxGeometry(h.x1 - h.x0 - 3, 0.04, depth), [(h.x0 + h.x1) / 2, yc, z + depth / 2], [tilt, 0, 0]);
      for (let x = h.x0 + 2; x < h.x1 - 1.5; x += 3) {
        roof.box('aluminium', [x, roofY + 0.25, z + 0.15], [0.06, 0.5 + Math.sin(tilt) * depth, 0.06]);
        roof.box('aluminium', [x, roofY + 0.2, z + depth - 0.15], [0.06, 0.4, 0.06]);
      }
    }
  }
  // ventilyatsiya: kanalli uskunalar, aeratorlar, tutun lyuklari
  for (const x of [h.x0 + 14, h.x0 + 44, h.x0 + 74]) {
    roof.box('paintGrey', [x, roofY + 0.85, h.z0 + 9], [4.2, 1.7, 2.4]);
    for (const dx of [-1.1, 1.1]) roof.cyl('steel', [x + dx, roofY + 1.75, h.z0 + 9], 0.6, 0.1, 'y', 20);
    roof.box('galvanized', [x, roofY + 0.35, h.z0 + 11.4], [0.8, 0.7, 2.4]);
  }
  for (let x = h.x0 + 8; x < h.x1 - 4; x += 16) {
    roof.cyl('galvanized', [x, roofY + 0.45, zMid - 0.8], 0.35, 0.9, 'y', 14);
    roof.cyl('galvanized', [x, roofY + 1.0, zMid - 0.8], 0.5, 0.25, 'y', 14, 0.1);
  }
  // tom zinapoyasi va panjara (texnik xizmat)
  roof.boxMinMax('galvanized', h.x1 - 0.75, 0.15, h.z1 - 6, h.x1 - 0.7, HH + 1.1, h.z1 - 5.3);
  roof.boxMinMax('galvanized', h.x1 + 0.05, 0.6, h.z1 - 6, h.x1 + 0.1, HH + 1.1, h.z1 - 5.95);
  roof.boxMinMax('galvanized', h.x1 + 0.05, 0.6, h.z1 - 5.35, h.x1 + 0.1, HH + 1.1, h.z1 - 5.3);
  for (let y = 0.9; y < HH + 1; y += 0.3) roof.boxMinMax('galvanized', h.x1 + 0.05, y, h.z1 - 5.95, h.x1 + 0.1, y + 0.03, h.z1 - 5.35);

  /* ---------------- dokdagi transport ---------------- */
  const tractor = buildTractor('paintBlue').build();
  const tractorWheels = buildTractorWheels().build();
  const trailer = buildTrailer('box').build();
  const trailerWheels = buildTrailerWheels().build();
  const trailer2 = buildTrailer('box').build();
  const trailerWheels2 = buildTrailerWheels().build();

  return {
    shell: shell.build(),
    glass: glass.build(),
    roof: roof.build(),
    interior: interior.build(),
    tractor,
    tractorWheels,
    trailer,
    trailerWheels,
    trailer2,
    trailerWheels2,
  };
}
