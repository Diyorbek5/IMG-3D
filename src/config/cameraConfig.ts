import type { CameraPreset } from '../state/store';
import { factoryConfig } from './factoryConfig';
import { entranceStone } from '../lib/siteLayout';

/** Restoran ko‘rinishlari restoran joylashuviga bog‘langan (restoran g‘arbiy chegarasi = RX) */
const RX = factoryConfig.neighborBuildings[0].rect.x0;
const IR = factoryConfig.istekFactory.rect;
const ST = entranceStone();

/**
 * Kamera ko‘rinishlari: pozitsiya va qarash nuqtasi (metr).
 * 'top' — avtomatik hisoblanadi (butun masterplan ekranga sig‘adi).
 */
export const cameraConfig: {
  fov: number;
  presets: Record<Exclude<CameraPreset, 'top'>, { position: [number, number, number]; target: [number, number, number]; label: string }>;
  top: { center: [number, number, number]; extent: [number, number] };
  walkthrough: { points: [number, number, number][]; lookAhead: number; duration: number };
  walk: { start: [number, number, number]; lookAt: [number, number, number]; eye: number; speed: number; run: number; fov: number; bounds: { x0: number; x1: number; z0: number; z1: number } };
} = {
  fov: 40,
  presets: {
    reset: { position: [-70, 30, -74], target: [-2, 4, 16], label: 'Asosiy ko‘rinish' },
    front: { position: [0, 6.5, -46], target: [0, 6.2, 0], label: 'Old fasad' },
    side: { position: [-98, 34, 60], target: [0, 3, 60], label: 'Yon tomondan (g‘arb)' },
    rear: { position: [-40, 30, 245], target: [10, 4, 62], label: 'Orqa tomondan' },
    iso: { position: [-150, 165, -135], target: [45, 0, 45], label: 'Izometrik' },
    interior: { position: [52, 48, 30], target: [-2, 0, 78], label: 'Ichki maket' },
    /** Showroom ichi: kirish yonidan resepshn va brend devoriga qarab */
    showroom: { position: [-13.6, 4.3, -23.3], target: [-14.3, 1.7, -5], label: 'Showroom ichi' },
    /** Restoran: old fasad (kechki yoritish uchun "Tun" rejimi tavsiya etiladi) */
    restaurant: { position: [RX + 11, 5.8, -2.5], target: [RX + 21, 6.4, 27], label: 'Restoran' },
    /** Restoran 1-qavat: lobbidan asosiy zal va bar tomon */
    restaurantHall: { position: [RX + 20, 2.35, 29.2], target: [RX + 20, 2.3, 42], label: 'Restoran — asosiy zal' },
    /** Restoran 2-qavat: 1-VIP zal (banket stoli) */
    restaurantVip: { position: [RX + 16, 7.1, 28.2], target: [RX + 8.5, 5.6, 33.4], label: 'Restoran — VIP zal' },
    /** istek rom fabrikasi: bo‘sh maydon tomondan, shishali ma’muriy blok va sex */
    /** darvoza ichkarisidagi IMG logotipli tosh: yo‘l bo‘yidagi trotuardan, logotipli yuzasiga qarab */
    entrance: { position: [ST.x + 2.5, 4.6, ST.fenceZ - 7.5], target: [ST.x + 0.2, 1.0, ST.z], label: 'Kirish toshi' },
    istek: { position: [IR.x0 - 22, 22, IR.z0 - 48], target: [IR.x0 + 38, 3, IR.z0 + 12], label: 'istek fabrikasi' },
  },
  top: { center: [65, 0, 38], extent: [250, 235] },
  /**
   * Erkin yurish (WASD + sichqoncha): boshlanish nuqtasi — darvozadan kirgandagi hovli,
   * zavod old fasadiga qarab. Tezlik m/s; Shift — yugurish.
   */
  walk: {
    start: [6, 1.7, -44],
    lookAt: [0, 4, 0],
    eye: 1.7,
    speed: 5.5,
    run: 14,
    fov: 62,
    bounds: { x0: -75, x1: 200, z0: -110, z1: 170 },
  },
  walkthrough: {
    /** Ichki sayr marshruti: hovlidan 3-darvoza orqali xomashyo omboriga kirib, liniya bo‘ylab OTK zonasigacha */
    points: [
      [-3, 1.75, -30],
      [-3, 1.75, -6],
      [-3, 1.75, 3],
      [-0.5, 1.75, 8],
      [-0.5, 1.75, 38],
      [-1.5, 1.75, 52],
      [-1.5, 1.75, 72],
      [-1.5, 1.75, 90],
      [2, 1.75, 95],
      [3.5, 1.75, 88],
      [3.5, 1.75, 76],
      [3.5, 1.75, 62],
      [1, 1.75, 50],
    ],
    lookAhead: 6,
    duration: 75,
  },
};
