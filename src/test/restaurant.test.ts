import { describe, expect, it } from 'vitest';
import { factoryConfig, type Rect } from '../config/factoryConfig';
import { entranceStone } from '../lib/siteLayout';
import { getEntities } from '../lib/entities';
import { restaurantLayout, RESTAURANT_ID } from '../lib/restaurant';
import { buildRestaurant } from '../scene/restaurant/restaurantBuilders';

const R = restaurantLayout();

describe('hudud rejasi: bo‘sh maydon, restoran va istek fabrikasi', () => {
  const W2 = factoryConfig.building.width / 2;
  const lot = factoryConfig.restaurantLot;
  const ist = factoryConfig.istekFactory.rect;
  const overlap = (a: Rect, b: Rect) => a.x0 < b.x1 && a.x1 > b.x0 && a.z0 < b.z1 && a.z1 > b.z0;

  it('zavod bilan restoran orasida yana bitta restoran sig‘adigan bo‘sh joy bor', () => {
    expect(R.rect.x0 - W2).toBeGreaterThanOrEqual(R.W);
    expect(lot.x0).toBeGreaterThanOrEqual(W2);
    expect(lot.x1).toBeLessThanOrEqual(R.rect.x0);
    expect(lot.x1 - lot.x0).toBeGreaterThanOrEqual(R.W);
    expect(lot.z1 - lot.z0).toBeGreaterThanOrEqual(R.D);
  });

  it('bo‘sh maydonda bino ham, turargoh ham yo‘q', () => {
    for (const nb of factoryConfig.neighborBuildings) expect(overlap(nb.rect, lot)).toBe(false);
    expect(overlap(ist, lot)).toBe(false);
    expect(overlap(factoryConfig.site.parking, lot)).toBe(false);
  });

  it('IMG logotipli tosh darvoza ichkarisida, kirish yo‘li va KPP ga tegmaydi', () => {
    const st = entranceStone();
    const gx = factoryConfig.site.entryGateX;
    const gw = factoryConfig.site.gateWidth / 2;
    // to‘siqdan ichkarida (janubda), hovligacha
    expect(st.z - st.depth / 2).toBeGreaterThan(st.fenceZ + 1.5);
    expect(st.z + st.depth / 2).toBeLessThan(-factoryConfig.frontYard.depth - 5);
    // kirish yo‘li asfaltiga chiqmaydi
    expect(st.x + st.length / 2).toBeLessThan(gx - gw - 0.5);
    // KPP budkasidan uzoqda
    const kppX = gx - gw - 1.5 - 14;
    expect(st.x - st.length / 2).toBeGreaterThan(kppX + 3);
    // logotip yuzasi shimolga qaragan
    expect(Math.cos(st.rotY)).toBeLessThan(-0.95);
    expect(getEntities().some((e) => e.id === 'entrance-stone')).toBe(true);
  });

  it('istek fabrikasi — restoran va bo‘sh maydon ortida, uzun, zavodga tegmaydi', () => {
    expect(ist.z0).toBeGreaterThan(Math.max(R.rect.z1, lot.z1));
    expect(ist.x0).toBeLessThanOrEqual(lot.x0 + 5);
    expect(ist.x1).toBeGreaterThanOrEqual(R.rect.x1);
    expect(ist.x1 - ist.x0).toBeGreaterThan(2 * (ist.z1 - ist.z0));
    expect(ist.x0).toBeGreaterThan(W2);
    const ids = new Set(getEntities().map((e) => e.id));
    expect(ids.has(factoryConfig.istekFactory.id)).toBe(true);
    expect(ids.has('restaurant-lot')).toBe(true);
  });
});

describe('restoran (zavod yonidagi bino)', () => {
  it('masterplandagi to‘rtburchak bino o‘rnida, zavodga tegmaydi, 2 qavat', () => {
    const nb = factoryConfig.neighborBuildings.find((b) => b.id === RESTAURANT_ID)!;
    expect(R.rect).toEqual(nb.rect);
    expect(R.rect.x0).toBeGreaterThan(factoryConfig.building.width / 2);
    expect(R.FL2).toBeGreaterThan(R.CEIL1);
    expect(R.CEIL2).toBeLessThan(R.EAVE);
  });

  it('zal, banket, VIP zal va VIP xonalar bor', () => {
    expect(R.hallTables.length).toBeGreaterThanOrEqual(14);
    expect(R.banquetSeats.length).toBeGreaterThanOrEqual(24);
    expect(R.roundTables.length).toBeGreaterThanOrEqual(5);
    expect(R.vipRooms).toHaveLength(3);
    // orqa tomondan yarmiga qisqartirilgan: chuqurligi ≈20.5 m
    expect(R.D).toBeCloseTo(20.5, 3);
    const ids = new Set(getEntities().map((e) => e.id));
    for (const id of [RESTAURANT_ID, 'rest-hall', 'rest-bar', 'rest-vip1', 'rest-vip2', 'rest-vip-rooms', 'rest-kitchen']) expect(ids.has(id), id).toBe(true);
  });

  it('zal stullari arkalar devoriga, tashqi devorlarga va markaziy yo‘lakka tushmaydi', () => {
    for (const t of R.hallTables)
      for (const s of t.seats) {
        const u = s.x - R.rect.x0;
        const v = s.z - R.rect.z0;
        expect(u > 0.7 && u < R.W - 0.7 && v > 0.7 && v < R.backWallV - 0.3).toBe(true);
        for (const row of R.arcadeRows) expect(Math.abs(v - row), `stul arkaga tegadi (v=${v.toFixed(2)})`).toBeGreaterThan(0.55);
        expect(Math.abs(u - R.W / 2), 'markaziy yo‘lak bo‘sh').toBeGreaterThan(2.2);
      }
  });

  it('geometriya: fasad, ichki bezaklar va shishalar yaratiladi', () => {
    const r = buildRestaurant(R);
    const keys = (parts: { key: string }[]) => new Set(parts.map((p) => p.key));
    const shell = keys(r.shell);
    const inner = keys(r.inner);
    for (const k of ['stucco', 'aluDark', 'iron', 'concrete']) expect(shell.has(k), k).toBe(true);
    for (const k of ['stuccoInt', 'ikat', 'majolica', 'woodDark', 'lanternGlass', 'bottle', 'jug']) expect(inner.has(k), k).toBe(true);
    for (const k of ['stucco', 'stuccoInt', 'ikat', 'velvet', 'woodDark']) expect(keys(r.upper).has(k), k).toBe(true);
    expect(r.upperGlass.length).toBeGreaterThan(0);
    expect(keys(r.roof).has('girih')).toBe(true);
    expect(keys(r.roof).has('roofTerracotta')).toBe(true);
    expect(r.glass.length).toBeGreaterThan(0);
    expect(r.decals.length).toBeGreaterThan(40);
    expect(r.uplights.length).toBeGreaterThanOrEqual(12);
  });

  it('"2-qavat" qatlami: 1-qavat shiftidan yuqorisi alohida guruhda', () => {
    const r = buildRestaurant(R);
    const maxY = (parts: { geometry: { boundingBox: { max: { y: number } } | null; computeBoundingBox(): void } }[]) =>
      Math.max(
        ...parts.map((p) => {
          p.geometry.computeBoundingBox();
          return p.geometry.boundingBox!.max.y;
        }),
      );
    // o‘chirilganda qoladigan qism (qobiq, 1-qavat jihozlari, 1-qavat shishalari) 1-qavat shiftidan oshmaydi
    for (const parts of [r.shell, r.glass]) expect(maxY(parts)).toBeLessThanOrEqual(R.CEIL1 + 0.01);
    // 1-qavat jihozlaridan faqat zinapoya (va uning poruchenlari) 2-qavat sathiga yetadi
    expect(maxY(r.inner)).toBeLessThanOrEqual(R.FL2 + 1.0);
    expect(maxY(r.upper)).toBeGreaterThan(R.PAV_EAVE);
    expect(r.decals.some((d) => d.upper)).toBe(true);
    for (const d of r.decals) expect(!!d.upper).toBe(d.pos[1] > R.CEIL1);
  });
});
