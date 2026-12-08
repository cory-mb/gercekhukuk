// Hesaplama araçlarının tek parametre kaynağı. Her değer için yürürlük ve kaynak yazılı.
// Bakım: kıdem tavanı Ocak/Temmuz, arabuluculuk tarifesi her yıl Aralık sonu.
export const GUNCELLEME = "2026-10-28";

// Hazine ve Maliye Bakanlığı Mali ve Sosyal Haklar Genelgesi; tarih = iş sözleşmesinin sona erdiği gün.
export const KIDEM_TAVANI = [
  { baslangic: "2026-01-01", bitis: "2026-06-30", tutar: 64948.77 },
  { baslangic: "2026-07-01", bitis: "2026-12-31", tutar: 73729.87 },
];

export const DAMGA_VERGISI = 0.00759;
export const GELIR_VERGISI_DILIMLERI = [0.15, 0.2, 0.27, 0.35, 0.4];

// 2026 Arabuluculuk Asgari Ücret Tarifesi (RG 26.12.2025). Saat ücretleri toplam: [2 taraf, 3-5, 6-10, 11+].
export const ARABULUCULUK_TURLERI = {
  is: { ad: "İşçi–işveren", saat: [2260, 2460, 2560, 2660], asgari: 9000 },
  ticari: { ad: "Ticari", saat: [3000, 3200, 3300, 3400], asgari: 13000 },
  tuketici: { ad: "Tüketici", saat: [2000, 2200, 2300, 2400], asgari: 9000 },
  kira: { ad: "Kira, kat mülkiyeti, komşu hakkı", saat: [2340, 2540, 2640, 2740], asgari: 9000 },
  ortaklik: { ad: "Ortaklığın giderilmesi", saat: [2340, 2540, 2640, 2740], asgari: 13000 },
  aile: { ad: "Aile", saat: [2000, 2200, 2300, 2400], asgari: 9000 },
  diger: { ad: "Diğer", saat: [2000, 2200, 2300, 2400], asgari: 9000 },
} as const;
// Anlaşma halinde nispi ücret, tek arabulucu: [dilim genişliği, oran]
export const ARABULUCULUK_DILIMLERI: [number, number][] = [
  [600000, 0.06],
  [960000, 0.05],
  [1560000, 0.04],
  [3120000, 0.03],
  [9360000, 0.02],
  [12480000, 0.015],
  [24960000, 0.01],
  [Infinity, 0.005],
];

// Tarife m.7/4: aynı tarafın bir ay içinde başvurduğu en az 10 uyuşmazlık "seri"dir; anlaşmada dosya başına sabit ücret.
export const ARABULUCULUK_SERI = { esik: 10, ticari: 7500, diger: 6000 };

// Savcılığa (Adalet Bakanlığı bütçesinden ödeme) kesilen makbuz oranları. Tarife ücreti burada KDV DAHİL toplamdır.
export const MAKBUZ = { saat: 2, kdv: 0.2, stopaj: 0.2, damga: 0.00948 };
