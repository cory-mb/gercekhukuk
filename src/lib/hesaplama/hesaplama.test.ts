import { test } from "node:test";
import assert from "node:assert/strict";
import { arabuluculukUcreti, arabuluculukUcreti2027, faizHesapla, kidemIhbar, kiraArtis, savcilikMakbuzu, sayi } from "./index.ts";
import { validateContact } from "../contact.ts";
import { KIRA_ARTIS_ORANLARI } from "./parametreler.ts";

test("kıdem ve ihbar: 6 yıl 9 ay, tavan altı", () => {
  const r = kidemIhbar("2020-01-01", "2026-10-01", 50000)!;
  assert.equal(r.gun, 2465);
  assert.equal(r.kidemBrut, 337671.23);
  assert.equal(r.kidemDamga, 2562.92);
  assert.equal(r.hafta, 8);
  assert.equal(r.ihbarBrut, 93333.33);
  assert.equal(r.ihbarNet, 78624.93);
});

test("kıdem: tavan uygulanır, ihbar 4 hafta", () => {
  const r = kidemIhbar("2025-03-15", "2026-03-15", 100000)!;
  assert.equal(r.tavanUygulandi, true);
  assert.equal(r.kidemBrut, 64948.77);
  assert.equal(r.hafta, 4);
});

test("kıdem: 1 yıldan az çalışma, ihbar 2 hafta", () => {
  const r = kidemIhbar("2026-01-01", "2026-05-01", 40000)!;
  assert.equal(r.kidemHakki, false);
  assert.equal(r.kidemBrut, 0);
  assert.equal(r.hafta, 2);
});

test("kıdem: geçersiz girdi", () => {
  assert.equal(kidemIhbar("2026-05-01", "2026-01-01", 40000), null);
  assert.equal(kidemIhbar("2026-01-01", "2026-05-01", 0), null);
});

test("ihbar gelir vergisi: kümülatif matrahla dilim atlar, tarifesiz yılda null", () => {
  assert.equal(kidemIhbar("2020-01-01", "2026-10-01", 50000, 150000)!.ihbarGelirVergisi, 16666.67);
  const eski = kidemIhbar("2020-01-01", "2025-10-01", 50000)!;
  assert.equal(eski.tavan, 53919.68);
  assert.equal(eski.ihbarGelirVergisi, null);
  assert.equal(eski.ihbarNet, null);
});

test("ihbar 2027: yeni dilimler, tavan açıklanana kadar kıdem yok", () => {
  const r = kidemIhbar("2023-03-01", "2027-02-01", 60000)!;
  assert.equal(r.tavan, null);
  assert.equal(r.ihbarBrut, 112000);
  assert.equal(r.ihbarGelirVergisi, 16800); // 112.000 × %15
  assert.equal(r.ihbarNet, 94349.92);
  // 200.000 matrah: 40.000 × %15 + 72.000 × %20
  assert.equal(kidemIhbar("2023-03-01", "2027-02-01", 60000, 200000)!.ihbarGelirVergisi, 20400);
  // 560.000: 240.000 × %15 + 260.000 × %20 + 60.000 × %27
  assert.equal(kidemIhbar("2023-03-01", "2027-02-01", 300000)!.ihbarGelirVergisi, 104200);
  // 1.850.000 matrah: 50.000 × %27 + 62.000 × %35
  assert.equal(kidemIhbar("2023-03-01", "2027-02-01", 60000, 1850000)!.ihbarGelirVergisi, 35200);
});

test("sayı girişi: binlik ayraçlar", () => {
  assert.deepEqual(["50.000", "50.000,50", "50,000.50", "31,13", "31.13", "100000", "1,000,000"].map(sayi), [50000, 50000.5, 50000.5, 31.13, 31.13, 100000, 1000000]);
});

test("arabuluculuk: birden fazla arabulucu", () => {
  assert.equal(arabuluculukUcreti("ticari", 0, true, 1000000, false, 2).ucret, 84000);
  assert.equal(arabuluculukUcreti("is", 0, false, 0, false, 2).ucret, 9040);
});

test("kira artışı", () => {
  assert.deepEqual(kiraArtis(20000, 31.49), { artis: 6298, yeniKira: 26298 });
  assert.equal(kiraArtis(-1, 10), null);
});

test("arabuluculuk ücreti", () => {
  assert.equal(arabuluculukUcreti("is", 0, true, 100000).ucret, 9000);
  assert.equal(arabuluculukUcreti("ticari", 0, true, 1000000).ucret, 56000);
  assert.equal(arabuluculukUcreti("is", 0, false).ucret, 4520);
});

test("arabuluculuk: seri uyuşmazlık sabit ücret", () => {
  assert.equal(arabuluculukUcreti("ticari", 0, true, 5000000, true).ucret, 7500);
  assert.equal(arabuluculukUcreti("is", 0, true, 5000000, true).ucret, 6000);
  assert.equal(arabuluculukUcreti("is", 0, false, 0, true).ucret, 4520);
});

// Beklenen değerler RG 29.12.2026/33475 tarifesinden elle hesaplandı.
test("arabuluculuk 2027: anlaşma, dilimli oran", () => {
  const u = (tutar: number, arabulucu = 1) => arabuluculukUcreti2027({ anlasma: true, tutar, arabulucu }).ucret;
  assert.equal(u(1000000), 69000); // 800.000×%7 + 200.000×%6,5
  assert.equal(u(3000000), 185000); // 56.000 + 52.000 + 1.400.000×%5,5
  assert.equal(u(24800000), 776000); // dokuz dilimin tamamı
  assert.equal(u(30000000), 828000); // + 5.200.000×%1
  assert.equal(u(1000000, 2), 103500); // %50 fazlası
});

test("arabuluculuk 2027: alt sınırlar", () => {
  const u = (o: object) => arabuluculukUcreti2027({ anlasma: true, ...o }).ucret;
  assert.equal(u({ tutar: 100000 }), 12000); // nispi 7.000
  assert.equal(u({ tutar: 12000 }), 12000);
  assert.equal(u({ tutar: 11999 }), 9000); // m.6/3
  assert.equal(u({}), 12000);
  assert.equal(u({ seri: true, tutar: 5000000 }), 9000);
});

test("arabuluculuk 2027: anlaşmama, saat ve ek taraf", () => {
  const u = (o: object) => arabuluculukUcreti2027({ anlasma: false, ...o }).ucret;
  assert.equal(u({}), 6000);
  assert.equal(u({ saat: 1 }), 6000);
  assert.equal(u({ saat: 5, taraf: 3 }), 12300); // 6.000 + 3×2.000 + 300
  assert.equal(u({ taraf: 12 }), 9000);
  assert.equal(u({ taraf: 15 }), 9000); // en çok 10 ek taraf
  assert.equal(u({ arabulucu: 2 }), 12000);
});

test("savcılık makbuzu 2027: iki taraf ve üç taraf", () => {
  assert.deepEqual(savcilikMakbuzu(6000), { toplam: 6000, brut: 5000, stopaj: 1000, net: 4000, kdv: 1000, odenen: 5000, damga: 47.4, yatan: 4952.6 });
  assert.equal(savcilikMakbuzu(6300).yatan, 5200.23);
});

test("faiz: girilen oran ve gün esası", () => {
  assert.deepEqual(faizHesapla(100000, 24, "2026-01-01", "2026-03-02", 365), { gun: 60, faiz: 3945.21, toplam: 103945.21 });
  assert.equal(faizHesapla(100000, 24, "2026-01-01", "2026-03-02", 360)!.faiz, 4000);
  assert.equal(faizHesapla(100000, 24, "2026-03-02", "2026-01-01", 365), null);
  assert.equal(faizHesapla(100000, NaN, "2026-01-01", "2026-03-02", 365), null);
});

test("savcılık makbuzu: 2026 tablosundaki iş (2 taraf) ve kira satırları", () => {
  assert.deepEqual(savcilikMakbuzu(4520), { toplam: 4520, brut: 3766.67, stopaj: 753.33, net: 3013.34, kdv: 753.33, odenen: 3766.67, damga: 35.71, yatan: 3730.96 });
  assert.equal(savcilikMakbuzu(4680).yatan, 3863.03);
});

test("iletişim formu doğrulaması", () => {
  const f = (o: Record<string, string>) => {
    const fd = new FormData();
    Object.entries(o).forEach(([k, v]) => fd.set(k, v));
    return fd;
  };
  const ok = { ad: "A", soyad: "B", email: "a@b.co", konu: "İş Hukuku", mesaj: "x", kvkk: "on" };
  assert.ok("fields" in validateContact(f(ok)));
  assert.deepEqual(validateContact(f({ ...ok, kvkk: "" })), { error: "required" });
  assert.deepEqual(validateContact(f({ ...ok, email: "yok" })), { error: "email" });
  assert.deepEqual(validateContact(f({ ...ok, mesaj: "x".repeat(5001) })), { error: "length" });
});

test("kira artış oranları: aylar sıralı, kesintisiz ve makul aralıkta", () => {
  const aylar = Object.keys(KIRA_ARTIS_ORANLARI);
  assert.deepEqual(aylar, [...aylar].sort());
  for (let i = 1; i < aylar.length; i++) {
    const [y, a] = aylar[i - 1].split("-").map(Number);
    const sonraki = a === 12 ? `${y + 1}-01` : `${y}-${String(a + 1).padStart(2, "0")}`;
    assert.equal(aylar[i], sonraki);
  }
  for (const o of Object.values(KIRA_ARTIS_ORANLARI)) assert.ok(o > 0 && o < 100);
  assert.equal(KIRA_ARTIS_ORANLARI["2026-12"], 31.13);
});
