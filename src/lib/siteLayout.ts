import { factoryConfig } from '../config/factoryConfig';

import { siteNorthZ } from './layout';

/**
 * Kirish-chiqish darvozasi ichkarisidagi IMG logotipli katta tosh.
 * Darvozaning g‘arbiy (kirish) bo‘lagi yonida, to‘siqdan ~4 m ichkarida; logotipli
 * silliq yuzasi shimolga — yo‘l va kirib kelayotgan transport tomonga qaragan.
 */
export function entranceStone(cfg = factoryConfig) {
  const gx = cfg.site.entryGateX;
  const gh = cfg.site.gateWidth / 2 + 1.5;
  const x = gx - gh - 5;
  const fenceZ = siteNorthZ(x, cfg);
  // to‘siq yo‘nalishi (yo‘lga parallel) bo‘yicha burilish
  const slope = (siteNorthZ(x + 1, cfg) - siteNorthZ(x - 1, cfg)) / 2;
  const rotY = Math.atan2(slope, -1);
  return { x, z: fenceZ + 4.4, rotY, length: 7.2, height: 2.7, depth: 2.3, fenceZ };
}

/** istek fabrikasi qismlari: ma’muriy blok va ishlab chiqarish sexi */
export function istekLayout(cfg = factoryConfig) {
  const f = cfg.istekFactory;
  const r = f.rect;
  const office = { x0: r.x0, x1: r.x0 + f.officeLength, z0: r.z0, z1: r.z1 };
  const hall = { x0: office.x1, x1: r.x1, z0: r.z0, z1: r.z1 };
  return { ...f, rect: r, office, hall, floorH: f.officeHeight / f.officeFloors };
}
