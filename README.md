# iMG — MIRROR & GLASS · Oyna zavodining interaktiv 3D raqamli maketi

React + TypeScript + Vite + Three.js (React Three Fiber) asosidagi, brauzerda ishlaydigan professional 3D vizualizatsiya:
asosiy ishlab chiqarish binosi (40 × 135 m), to‘liq shisha old fasad, showroom, 3 ta rolikli darvoza, 40 × 40 m omborlar
maydoni (xomashyo ombori + tayyor mahsulotlar ombori), quyosh panellari, ikki qavatli ma’muriy-maishiy blok xonalari,
katta avtomobil yo‘li, ichki ishlab chiqarish liniyasi, OTK/GPO zonasi, animatsiyalar va CAD uslubidagi o‘lcham chiziqlari.

> Maket — o‘lchamlari va joylashuvi konfiguratsiyadan tahrirlanadigan **konseptual vizualizatsiya**. U ishlab chiqarishga tayyor
> CAD loyiha emas: uskunalar parametrik, ishlab chiqaruvchi chizmalari asosida aniqlashtirilishi kerak.

---

## Imkoniyatlar

| Bo‘lim | Tavsif |
| --- | --- |
| **3D model** | Barcha geometriya haqiqiy metrlarda (1 birlik = 1 m). Segmentlar: old korpus — omborlar maydoni 40 m / 12 m (40 × 40 m, ikkiga bo‘lingan), ishlab chiqarish 85 m / 5 m, oxirgi qism 10 m / 8 m (2 qavat). Jami 135 m. |
| **Omborlar** | Old korpus ichida: o‘ng tomonda (old fasadga qaraganda) xomashyo ombori — A-stellajlar, ko‘prik kran; chap tomonda tayyor mahsulotlar ombori — yashiklar qatorlari. Masterplandagi yon binolar nomsiz, tomi yopiq. |
| **Fasad** | Old fasad (showroom va darvozalar tomoni) to‘liq alyuminiy profilli vitraj (biroz qoraytirilgan, tonirovkali shisha); yon fasadlarda gofrirlangan sendvich-panellar, pilastrlar, lenta derazalar, parapet qoplamalari, suv quvurlari; iMG logotipi. |
| **Tom** | Ishlab chiqarish zonasi tomining yarmida janubga qiyalatilgan quyosh panellari qatorlari, ikkinchi yarmida zenit fonarlari va ventilyatsiya uskunalari. Omborlar tomida panel yo‘q. |
| **Showroom** | 12 × 24 × 9 m to‘liq shishali ko‘rgazma zali, old fasadning o‘ng burchagida. Ichida (referens rasm uslubida): qora marmar brend devori va iMG logotipi, LED chiziqlar, yog‘och reykalar; marmar resepshn (monitorlar, kreslolar, ustidagi chiziqli osma chiroq) va yonida zaytun daraxtlari; “Architectural glass solutions” vitrinasi — shaffof, yashil, kulrang, ko‘k, bronza shisha va oyna namunalari; markazda profil tizimlari stendi (Thermo 57/70/88, Engelberg 7000/8000, Slide Master BKH 35/65, Gelatina, Pergola) yorliqlari bilan; istek “Rom fabrikasi” paneli va tizimlar ro‘yxati, shisha mahsulotlari ro‘yxati va fasad fotosurati; antresol ostida eshik-rom tizimlari bokslari (qora alyuminiy surma eshiklar, mebel bilan), shisha to‘siqli antresol va marmar zinapoya; mehmonlar lounge zonasi; sayqallangan marmar pol, trek-chiroqlar va yashirin LED yoritish. “Showroom ichi” kamera ko‘rinishi (`8`). |
| **Oxirgi qism** | Ishlab chiqarishga qaragan tomoni (ikkala qavat) — to‘liq vitraj, ishlab chiqarish maydoni ko‘rinib turadi; oshxona va ofis xonalari koridorga shisha bo‘linma bilan ochiladi; tashqi derazalar — haqiqiy shisha. 1-qavat: oshxona va ovqatlanish zali, kiyinish va sanitariya xonalari, texnik xona, tibbiyot xonasi, kirish va zinapoya. 2-qavat: ishlab chiqarish rahbari xonasi, muhandis-texnologlar xonasi, yig‘ilishlar zali, OTK laboratoriyasi. Har bir xona jihozlangan va bosilganda ma’lumot beradi. |
| **Darvozalar** | 3 ta alohida rolikli darvoza (relslar, baraban qutisi, yuritma); avtomatik / ochiq / yopiq rejimlar, silliq ochilish animatsiyasi. |
| **Ishlab chiqarish** | U-shaklidagi liniya (old fasadga qaraganda): o‘ng tomonda xomashyo omboridan yuklash stoli → CNC kesish → sindirish → ikki tomonlama chet silliqlash → yuvish-quritish → tayanchlar → germetik → yig‘ish; orqada o‘ngdan chapga uzatish; chap tomonda vakuum pechi → OTK/GPO → qadoqlash → tayyor mahsulotlar ombori. Konveyerlar, aylanuvchi roliklar, harakatlanuvchi shisha panellar. Toblash pechi — ixtiyoriy. |
| **Tashqi hudud** | Masterplanga mos: og‘ma katta yo‘l (2 × 2 bo‘lak, belgilar), yagona kirish-chiqish darvozasi (KPP: kirish va chiqish bo‘laklari, ikki shlagbaum, surma darvoza sharqqa ochiladi); darvozaning ichkari tomonida, kirish bo‘lagi yonida **IMG logotipli katta granit tosh** (≈ 7.2 × 2.7 m): tabiiy notekis tosh, yo‘lga qaragan silliqlangan qora granit yuzasida iMG MIRROR & GLASS logotipi, atrofida shag‘alli gulzor, gullar, butalar va kiparislar, kechasi tosh yuzini yorituvchi ikkita yer chirog‘i (kamera: `K` — Kirish toshi); shisha fasad oldidagi yuklash-tushirish maydoni, avtoturargoh, yashil maydonlar, to‘siq, chiroqlar, daraxtlar (yuzlab barg kartalaridan iborat bargli tojlar, yoriqli po‘stloq teksturasi va shoxlar, barg shaklidagi soyalar; kiparis va butalar ham bargli), maysada katta masshtabli tabiiy rang o‘zgaruvchanligi; turargohdagi va yo‘ldagi avtomobillar — profilli kuzov, g‘ildirak arkalari, oynalar, disklar, faralar (sedan va krossover); yuk mashinalari — yumaloq qirrali baland tomli kabina, qiya old oyna, xrom panjara, faralar, quyosh soyaboni va gabarit chiroqlari, ko‘zgular, eshiklar va zinapoyalar, aerodinamik qanotlar, juft g‘ildiraklar, yonilg‘i baki; tirkamada yon himoya to‘siqlari, qaytargich chiziqlar va orqa eshik qulflari. |
| **Odamlar** | ≈65 nafar animatsiyali odam (`Odamlar` qatlami): liniyadagi har bir stansiyada operator (jilet, qo‘lqop), smena boshlig‘i, texnolog, yordamchi ishchilar va elektrik yo‘laklarda yuradi; OTK/GPO nazoratchilari; omborlarda omborchi-yuklovchilar va mudirlar (kaska, signal jilet); oshxonada tushlik qilayotgan xodimlar va oshpazlar; yig‘ilishlar zalida yig‘ilish va ma’ruzachi; ofislarda kompyuterda ishlayotgan muhandislar, direktor, laborantlar, hamshira, qorovul; showroomda resepshn, konsultantlar va mijozlar (lounge, vitrinalar, antresol), KPP qorovuli. Har bir odam protsedural 3D model: 17 suyakli skelet; qo‘l, oyoq va gavda profili Catmull-Rom egri chizig‘i bilan silliqlangan (mushak va bo‘g‘im shakli, yumaloq yelka); yuz — burun qirrasi va kataklari, qovoqli ko‘zlar (oqi, qorachig‘i), ikki bo‘lak lab, yoysimon qosh, quloq, ba’zilarida qisqa soqol; to‘rt barmoqli kaft va bosh barmoq; hajmli soch turmagi; ko‘ylak yoqasi, poyabzal tagligi va poshnasi; yuza turiga qarab yaltiroqlik (teri, mato, charm, kaska, ko‘z alohida); ayollar gavdasiga mos jilet va fartuk, rol bo‘yicha kiyim; yurish sikli (son, tizza, to‘piq, tos, qo‘llar), ishlash, o‘tirish, yozish, ovqatlanish, suhbat va atrofga qarash pozalari. Harakat simulyatsiya vaqtiga bog‘langan (pauza/tezlik ishlaydi); uskunalar ichidan o‘tmasligi va bir-biriga urilmasligi test bilan tekshiriladi. Tashqi model fayllarisiz (litsenziya muammosiz). |
| **2-qavat qatlami** | `Qatlamlar → Model → 2-qavat` barcha binolarning ikkinchi qavatini birga yashiradi va qaytaradi: zavod oxirgi qismining 2-qavati (xonalar, vitraj, tom, parapet), restoranning 1-qavat shiftidan yuqorisi (2-qavat devorlari, derazalar, belbog‘ va karnizlar, frontonlar, balkonlar, VIP zallar va xonalar, tom, kechki fasad yoritish izlari) va showroom antresoli (plita, balyustrada, namunalar, yozuvlar). O‘chirilganda 1-qavatlar ustidan ko‘rinadi; 2-qavatdagi odamlar ham yashiriladi. `VIP zal` kamerasi qatlamni avtomatik yoqadi. |
| **Transport** | 2 ta yuk mashinasi (forkliftlar yo‘q): ikkalasi ham bitta KPP orqali kiradi va chiqadi. Xomashyo mashinasi maydonda burilib, orqasi bilan 3-darvozaga (xomashyo ombori) biroz kiradi va tushiriladi; tayyor mahsulot mashinasi orqasi bilan 1-darvozaga (tayyor mahsulot ombori) biroz kirib yuklanadi va chiqib ketadi. Tirkama burilishi real hisoblanadi, avtomatik darvozalar tirkama yaqinlashganda ochiladi; yo‘ldagi avtomobillar — to‘qnashmaslik avtomatik test bilan tekshirilgan. |
| **O‘lchamlar** | CAD uslubidagi o‘lcham chiziqlari (chiqarish chiziqlari, 45° belgilar, raqamlar): 40 × 135 m, 12 m, omborlar 40 × 40 m (22 + 18 m), 85 m / 5 m, 10 m / 8 m, qavatlar 4 + 4 m, showroom 12 × 24 × 9 m; umumiy va zona o‘lchamlari alohida yoqiladi, 5 m to‘r. Barcha bino va maydon o‘lchamlari aniq qiymat sifatida ko‘rsatiladi. Yozuvlar bir-birining ustiga chiqmaydi va bino orqasida qolganda yashiriladi. |
| **Xodimlar** | O‘ng paneldagi “Xodimlar” bo‘limi — oyna zavodining shtat jadvali (kamida 100 nafarga mo‘ljallangan, hozir 112 nafar, 14 bo‘lim, 2 smena): rahbariyat (direktor/CEO 1), sotuv (ROP va menejerlar), ishlab chiqarish va har bir liniya stansiyasi operatorlari, texnik xizmat, HR, marketing, IT, OTK/GPO, logistika va omborlar, ta’minot, moliya, ma’muriy-xo‘jalik, oshxona, mehnat muhofazasi. Faqat lavozimlar va soni (ism-familiyasiz); ish joyi maketda bor lavozim bosilsa, kamera o‘sha joyga boradi. Sonlar `src/config/staffConfig.ts` da o‘zgartiriladi. |
| **Restoran** | Zavod yonidagi to‘rtburchak bino (40 × 20.5 m) — ikki qavatli restoran. Zavod bilan restoran orasida yana bitta restoran sig‘adigan **bo‘sh maydon** qoldirilgan (40 × 20.5 m, restoran sharqqa — old fasadga qaraganda chapga — surilgan): bino ham, turargoh ham yo‘q — oddiy bo‘sh asfalt maydon. Fasad referens rasmlar asosida: krem rang shtukaturka, arkali katta derazalar (rama, impost, zamok toshi), pilyastrlar va kapitellar, qavatlararo belbog‘ va klassik karnizlar, okulusli frontonli ikki pavilon, kartushli frontonli markaziy portik, temir panjarali balkonlar, terrakota tom, kirish zinapoyasi, butalar va tosh plitali maydoncha; kechqurun pilyastrlar pastdan iliq yorug‘lik bilan yoritiladi, derazalardan ichki yorug‘lik ko‘rinadi. **1-qavat — asosiy zal:** arkalar qatori, yog‘och to‘sinli shift, mis fonuslar va bra, so‘zana va gilamlar, ikat qoplamali stullar, gilam yo‘lkalar, palmalar va ko‘zalar; **bar** — majolika devor, yoritilgan arkali tokchalarda shishalar, ikat peshtaxta va bar stullari; lobbi, oshxona, zinapoya (2-qavatda zinapoya xonasi). **2-qavat:** 1-VIP zal (banket stoli, ikat kreslolar, girih panjarali yoritilgan shift, baraban qandillar, pardalar), 2-VIP zal (dumaloq stollar, rattan qandillar, arkali tokcha va gilam panno), 3 ta milliy VIP xona (supa, ko‘rpacha va yostiqlar, xontaxta, dasturxon va mevalar, so‘zana, laganlar, tokchadagi ko‘zalar, yog‘och shift). Ichida mehmonlar, ofitsiantlar, barmenlar, administrator va oshpaz. Kamera: `9` — Restoran, `0` — Restoran zali, `-` — VIP zal. |
| **istek fabrikasi** | Restoran va bo‘sh maydon ortidagi uzun sanoat binosi (105 × 40 m) — istek rom (deraza-eshik profil tizimlari) fabrikasi, asosiy zavodga o‘xshash: g‘arbiy uchida 3 qavatli ma’muriy blok (shimoliy va g‘arbiy fasadlar to‘liq vitraj, ichida qabulxona, rom namunalari, ofis qavatlari ko‘rinadi; soyabonli kirish, “istek” yozuvi va to‘q sariq logotip chiziqlari), qolgan qismi — 9 m balandlikdagi ishlab chiqarish sexi: gofrirlangan sendvich-panellar, pilyastrlar, lenta derazalar, to‘q sariq brend chizig‘i, suv quvurlari; shimoliy fasadda 4 ta yuk doki (germetizator, bamper, dok ko‘prigi, soyabon), birida yuk mashinasi, birida ajratilgan tirkama; sharqiy fasadda katta darvoza; tomda zenit fonarlari, quyosh panellari va ventilyatsiya. Kamera: `=` — istek fabrikasi. |
| **Kamera** | Orbit / zoom / pan, Asosiy, Old fasad, Yon, Orqa, Yuqoridan (masterplan), Izometrik, Ichki maket (kesim), Showroom ichi, Restoran, Restoran zali, VIP zal, istek fabrikasi, Kirish toshi, to‘liq ekran. Barcha o‘tishlar silliq. **Erkin yurish (Sayr, `W`):** birinchi shaxs ko‘rinishida butun hudud va binolar ichida yurish — `W` `A` `S` `D` / strelkalar — yurish (5.5 m/s), `Shift` — yugurish (14 m/s), sichqoncha — atrofga qarash (sahnani bosganda kursor qulflanadi; qulfsiz sudrab ham bo‘ladi), `Q` / `E` — pastga / yuqoriga (2-qavatlar, tepadan qarash), g‘ildirak — tezlik ×0.3…×6, `Esc` — chiqish. Harakat inersiya bilan silliq, yurganda bosh yengil chayqaladi; yurishda o‘lchamlar va yorliqlar yashiriladi, soyalar odam atrofida aniqroq hisoblanadi. Sensorli ekranlarda — avtomatik sayr. |
| **Interaktivlik** | Istalgan bino/zona/uskunani bosish → info-panel: vazifasi, o‘lchamlari, jarayondagi o‘rni, keyingi jarayon, parametrlar, “Fokuslash”. |
| **Render** | PBR materiallar, protsedural teksturalar, quyosh + atrof-muhit refleksiyalari (shisha va metallarda ko‘rinadigan osmon bilan bir xil ko‘k osmon, ufqdagi daraxtlar chizig‘i va yer aks etadi), binolarda protsedural eskirish (devor tagida chang-loy sachrashi, yomg‘ir oqimi izlari, panellarda rang notekisligi, tomlarda chang dog‘lari), yumshoq (PCF, radiusli) soyalar; ko‘k gradient osmon (zenit → ufq, quyosh porlashi) va sekin suzuvchi protsedural bulutlar; ACES tone mapping, yorug‘lik porlashi (bloom), yengil vinyetka. Sayr rejimida (“O‘rta” va “Yuqori”) maysada kamera atrofida shamolda tebranadigan alohida o‘t poyalari chiziladi (faqat maysa ustida, yuqoridan olingan maska bo‘yicha). Kunduz / kun botishi / tun. “Yuqori” va “O‘rta” sifatda N8AO ambient occlusion (“O‘rta”da soddalashtirilgan); “Yuqori”da real shisha sinishi, 4K soyalar. Sekin qurilmada sifat avtomatik pasayadi. |

### Klaviatura

`1`–`9`, `0`, `-`, `=`, `K` — kamera ko‘rinishlari · `Probel` — pauza/davom · `W` — erkin yurish (WASD + sichqoncha) · `F` — to‘liq ekran · `Esc` — tanlovni bekor qilish.

---

## Ishga tushirish

Talablar: Node.js ≥ 20.19 (22 LTS tavsiya etiladi).

```bash
npm install
npm run dev        # http://localhost:5173
npm run test       # avtomatik testlar (vitest)
npm run build      # TypeScript tekshiruvi + production build → dist/
npm run preview    # build natijasini lokal ko‘rish
```

URL parametrlari: `?q=high|medium|low` — grafika sifatini majburan tanlash (mobil qurilmalarda avtomatik `low`).

## Vercel’ga joylash (deploy)

Loyiha Vercel uchun tayyor (`vercel.json`): build buyrug‘i `npm run build`, chiqish papkasi `dist`, SPA rewrite va
aktivlar uchun uzoq muddatli kesh. API kalitlari yoki pullik xizmatlar ishlatilmaydi — barcha teksturalar brauzerda yaratiladi.

**GitHub orqali (tavsiya):**
1. Repository’ni GitHub’ga push qiling.
2. [vercel.com/new](https://vercel.com/new) → repository’ni import qiling → Framework: **Vite** (avtomatik aniqlanadi).
3. Build Command: `npm run build`, Output Directory: `dist` → **Deploy**.

**Vercel CLI orqali:**
```bash
npm i -g vercel
vercel login
vercel          # preview
vercel --prod   # production
```

---

## Loyiha tuzilishi

```
src/
  config/
    factoryConfig.ts      # bino o‘lchamlari, segmentlar, showroom, darvozalar, omborlar, yo‘l, hudud, brend
    equipmentConfig.ts    # liniya tarmoqlari, stansiyalar (o‘lchamlar, oraliqlar, to‘xtash vaqti), OTK zonasi, yo‘laklar
    animationConfig.ts    # transport marshrutlari va jadvallari
    cameraConfig.ts       # kamera ko‘rinishlari va sayr marshruti
    staffConfig.ts        # xodimlar shtati: bo‘limlar, lavozimlar va soni
    externalModels.ts     # qo‘shimcha GLB/GLTF modellar
  lib/                    # sof hisob-kitoblar (testlanadi): layout, lineLayout, motion, vehicles, dimensions, validation, entities
  three/                  # GeoBuilder (geometriyalarni birlashtirish), materiallar, protsedural teksturalar
  scene/
    FactoryScene.tsx      # Canvas, postprotsessing, sahna tarkibi
    building/             # FactoryBuilding, FrontFacade, GlassShowroom, RollerShutterDoors, Warehouse (Raw/FinishedGoods), shellBuilders
    equipment/            # ProductionLine, GlassProcessingMachine, machineBuilders, ConveyorSystem, GlassFlow, QualityControlZone
    site/                 # SiteGround, RoadNetwork, Landscape
    vehicles/             # yuk mashinalari, avtomobillar
    restaurant/           # restoran: fasad, zallar, bar, VIP zal va xonalar, bezaklar
    people/               # odamlar: protsedural skeletli model, pozalar, sahna komponenti
    overlays/             # DimensionLine, o‘lchamlar, zona nomlari, oqim strelkalari, tanlov, yozuvlar boshqaruvchisi
    CameraController.tsx  # silliq kamera o‘tishlari, fokuslash, walkthrough
    AnimationController.tsx
    Lighting.tsx
  ui/                     # Brand, Toolbar, SidePanel (qatlamlar/zonalar/ma’lumot/hisobot), InteractiveInfoPanel, AnimationBar
  test/                   # vitest testlari
```

### Parametrlarni o‘zgartirish

* **O‘lchamlar** — `factoryConfig.ts`: segmentlar uzunligi/balandligi, omborlarni ajratuvchi devor (`frontPartitionX`),
  showroom, darvozalar, quyosh panellari (`solar`), oxirgi qism xonalari (`rearRooms`). Bino geometriyasi, o‘lcham chiziqlari, uskunalar joylashuvi va hisobot avtomatik yangilanadi.
* **Uskunalar** — `equipmentConfig.ts`: stansiya qo‘shish/o‘chirish, `length/width/height`, `gapBefore` (oldidagi konveyer),
  `dwell` (panel to‘xtash vaqti). Konveyerlar va shisha oqimi qayta hisoblanadi.
* **Transport** — `animationConfig.ts`: marshrut nuqtalari, tezliklar, sikl. `npm run test` to‘qnashuv yo‘qligini tekshiradi.
* **GLB modellar** — `public/models/README.md`. Uskunani GLB bilan almashtirish: stansiyaga `modelUrl` qo‘shing.
* **Logotip** — rasmiy faylni `public/brand/` ga qo‘yib, `factoryConfig.brand.logoUrl` ni to‘ldiring (nisbatlar saqlanadi).

---

## Referenslar tahlili va qabul qilingan qarorlar

Chap/o‘ng yo‘nalishlar **old fasadga qarab turgan kuzatuvchi** nuqtai nazaridan berilgan.

1. **Qo‘lda chizilgan reja.** 40 m kenglik, 125 m uzunlik (keyinchalik buyurtmachi 135 m ga o‘zgartirdi — qo‘shimcha 10 m ishlab chiqarish zonasiga). Old qism (H-12) — 40 × 40 m ombor maydoni, ichki devor bilan ikkiga
   bo‘lingan: “Склад хом.” (xomashyo ombori, o‘ng) va “Гот. продукция” (tayyor mahsulotlar ombori, chap). Old fasadda 3 juft
   chiziq — 3 ta darvoza; showroom o‘ng burchakdan oldinga chiqib turadi (12 × 24 m); o‘rta qism 75 m / 5 m (hozir 85 m); oxirgi qism 10 m / 8 m.
   Strelkalar U-shaklidagi oqimni ko‘rsatadi: o‘ng tomon bo‘ylab orqaga, orqada o‘ngdan chapga, chap tomon bo‘ylab oldinga.
2. **Fotorealistik render.** Katta shisha old fasad, iliq kulrang gofrirlangan panellar, past qiyalikdagi tom, beton ustunli
   to‘siq, butalar orolchalari, kiparislar, to‘q sariq gradientli iMG logotipi.
3. **Rangli masterplan.** Yo‘l (qizil chiziq) shimolda, sharqqa qarab hududga yaqinlashadi (≈9.4°); asosiy bino old fasadi yo‘lga
   qaragan; yonidagi ikki bino — vazifasi ko‘rsatilmagan oddiy binolar (nomsiz, tomi yopiq); yo‘l va binolar orasida
   daraxtli avtoturargoh; janubda yashil maydonlar; sharqda kichik yordamchi binolar.

### O‘lchamlar hisoboti

**Aniq o‘lchamlar (sahnada `≈` belgisiz):** asosiy bino 40 × 135 m; old qism — omborlar maydoni 40 × 40 m, balandligi 12 m:
xomashyo ombori 22 × 40 m, tayyor mahsulotlar ombori 18 × 40 m; ishlab chiqarish zonasi 85 m, 5 m; oxirgi qism 10 m, 8 m,
2 qavat — har bir qavat 4 m (1-qavat 0–4 m, 2-qavat 4–8 m); showroom 12 × 24 m (12 m — fasad bo‘ylab, 24 m — oldinga chiqishi),
balandligi 9 m, o‘ng burchakda; old fasad to‘liq shisha; 3 ta darvoza, har biri 4.5 × 5 m; old logistika maydoni 40 × 40 m;
xomashyo ombori yon devori yopiq; quyosh panellari faqat ishlab chiqarish zonasi tomining chap yarmida;
qo‘shni binolar, yo‘l, KPP, avtoturargoh va oxirgi qism xonalari — konfiguratsiyadagi qiymatlar bo‘yicha.

**Hali aniqlashtiriladigan (faqat uskunalar va texnologiya):**
* Uskunalar ro‘yxati va o‘lchamlari — parametrik modellar, ishlab chiqaruvchi chizmalari bilan almashtiriladi.
* Vakuumli shisha texnologiyasi tafsilotlari, quyosh panellari quvvati.

Ilovadagi **“Hisobot”** bo‘limi shu ro‘yxatni va texnik talablar bo‘yicha avtomatik tekshiruv natijalarini ko‘rsatadi.

---

## Test va sifat nazorati

`npm run test` (55 ta test):
* Umumiy uzunlik 135 m = 40 + 85 + 10 m, balandliklar 12 / 5 / 8 m, oxirgi qism 2 qavat, omborlar maydoni 40 × 40 m.
* **3D geometriyaning o‘zi** o‘lchanadi: fasad panellari 40 × 135 m konturda, har bir segment devorining balandligi
  12 / 5 / 8 m, qavatlararo plita, old fasad 40 m bo‘ylab to‘liq shisha, yon devor yopiq, oxirgi qismning ishlab chiqarishga qaragan devori ikkala qavatda shisha, quyosh panellari faqat ishlab chiqarish zonasi tomining yarmida.
* O‘lcham chiziqlari qiymatlari geometriyadan hisoblanadi (40, 135, 12, 40, 85, 10, 5, 8, 12, 24, 9 m; omborlar 22 / 18 m; qavatlar 4 / 4 m), barchasi `≈` belgisiz.
* Showroom 12 × 24 × 9 m o‘ng tomonda, 3 ta darvoza, oxirgi qismda oshxona, rahbar xonasi, texnik xona.
* Liniya: barcha stansiyalar ishlab chiqarish zonasida, xomashyo tarmog‘i o‘ngda, OTK va qadoqlash chapda, uzatish
  o‘ngdan chapga, jarayon tartibi, shisha panellar bir-biriga tegmaydi.
* Xodimlar shtati: jami ≥ 100 nafar, birinchi lavozim — direktor (1 nafar), talab qilingan bo‘limlar mavjud, ish joylari maketdagi obyektlarga bog‘langan.
* Odamlar: ≥ 50 nafar, talab qilingan joylarning barchasida bor; hech kim uskunalar ichidan o‘tmaydi, o‘z hududidan chiqmaydi, bir sathdagi odamlar orasidagi masofa butun sikl bo‘yicha > 0.55 m.
* Restoran: masterplandagi bino o‘rnida, zavodga tegmaydi, 2 qavat; zal, banket, VIP zal va VIP xonalar bor; zal stullari arkalarga, devorlarga va markaziy yo‘lakka tushmaydi; fasad va ichki bezak geometriyasi yaratiladi.
* Transport: butun sikl bo‘yicha (0.1 s qadam) hech bir transport boshqasi bilan to‘qnashmaydi; yuk mashinalari tirkamasi
  bilan o‘z darvozasiga (xomashyo — 3, tayyor mahsulot — 1) 1–6 m kiradi va showroomdan kamida 1 m uzoqda yuradi.

Brauzerdagi vizual tekshiruv (headless Chromium): barcha kamera ko‘rinishlari, ichki maket, sayr, tun / kun botishi,
“Yuqori” sifat (AO), tanlov va info-panel, mobil ekran (390 × 844) — konsolda xatolar va buzilgan resurs havolalari yo‘q.

## Performance

* Statik geometriya material bo‘yicha birlashtirilgan (`GeoBuilder`), daraxtlar, roliklar, panellar, avtomobillar — instancing.
* Teksturalar 256–512 px, protsedural; soya xaritasi sifatga qarab 1K / 2K / 4K.
* Mobil qurilmalarda avtomatik “Past” sifat, `PerformanceMonitor` FPS tushsa sifatni pasaytiradi, `AdaptiveDpr`.
* 3D sahna alohida JS bo‘lagida yuklanadi; xatolik bo‘lsa — ErrorBoundary (oq ekran o‘rniga xabar va “Past sifatda ochish”).
