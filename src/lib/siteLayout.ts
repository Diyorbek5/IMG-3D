import { factoryConfig } from '../config/factoryConfig';

/**
 * Zavod va restoran orasidagi bo‘sh maydon (restoran mehmonlari avtoturargohi) rejasi.
 * Maydonning o‘lchami restoran bilan bir xil — kelajakda shu joyga yana bitta restoran sig‘adi.
 * Ikki qator perpendikulyar turargoh joylari (2.5 × 5 m), o‘rtada 7 m harakat yo‘lagi.
 */
export const STALL_W = 2.5;
export const STALL_D = 5;

export function restaurantLotLayout(cfg = factoryConfig) {
  const r = cfg.restaurantLot;
  const aisle = 7;
  const margin = 1.0;
  const n = Math.floor((r.x1 - r.x0 - 2 * margin) / STALL_W);
  const x0 = (r.x0 + r.x1) / 2 - (n * STALL_W) / 2;
  const rowA = { z0: r.z0 + 1.2, z1: r.z0 + 1.2 + STALL_D };
  const rowB = { z0: rowA.z1 + aisle, z1: rowA.z1 + aisle + STALL_D };
  return { rect: r, n, x0, rowA, rowB, aisle };
}

export interface Stall {
  x: number;
  z: number;
  /** avtomobil yo‘nalishi (yaw): lokal +x oldinga */
  rot: number;
  accessible: boolean;
}

export function restaurantLotStalls(cfg = factoryConfig): Stall[] {
  const L = restaurantLotLayout(cfg);
  const out: Stall[] = [];
  for (let i = 0; i < L.n; i++) {
    const x = L.x0 + STALL_W * (i + 0.5);
    // restoran tomondagi oxirgi ikki joy — nogironlar uchun
    const accessible = i >= L.n - 2;
    out.push({ x, z: (L.rowA.z0 + L.rowA.z1) / 2, rot: -Math.PI / 2, accessible });
    out.push({ x, z: (L.rowB.z0 + L.rowB.z1) / 2, rot: Math.PI / 2, accessible });
  }
  return out;
}

/** istek fabrikasi qismlari: ma’muriy blok va ishlab chiqarish sexi */
export function istekLayout(cfg = factoryConfig) {
  const f = cfg.istekFactory;
  const r = f.rect;
  const office = { x0: r.x0, x1: r.x0 + f.officeLength, z0: r.z0, z1: r.z1 };
  const hall = { x0: office.x1, x1: r.x1, z0: r.z0, z1: r.z1 };
  return { ...f, rect: r, office, hall, floorH: f.officeHeight / f.officeFloors };
}
