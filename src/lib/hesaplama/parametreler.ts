// Hesaplama araçlarının tek parametre kaynağı. Her değer için yürürlük ve kaynak yazılı.
// Bakım: kıdem tavanı Ocak/Temmuz, arabuluculuk tarifesi her yıl Aralık sonu.
// Araç bazında son güncelleme; yalnız burada adı geçen araçların sayfasında tarih gösterilir.
export const GUNCELLEME: Record<string, string> = {
  "kidem-ve-ihbar-tazminati": "2027-01-01",
  "arabuluculuk-ucreti": "2026-12-30",
  "arabuluculuk-makbuz-ornekleri": "2026-12-30",
};

// Kaynak: Çalışma ve Sosyal Güvenlik Bakanlığı tavan listesi (1980-2026); tarih = iş sözleşmesinin sona erdiği gün.
export const KIDEM_TAVANI = [
  { baslangic: "2022-01-01", bitis: "2022-06-30", tutar: 10848.59 },
  { baslangic: "2022-07-01", bitis: "2022-12-31", tutar: 15371.4 },
  { baslangic: "2023-01-01", bitis: "2023-06-30", tutar: 19982.83 },
  { baslangic: "2023-07-01", bitis: "2023-12-31", tutar: 23489.83 },
  { baslangic: "2024-01-01", bitis: "2024-06-30", tutar: 35058.58 },
  { baslangic: "2024-07-01", bitis: "2024-12-31", tutar: 41828.42 },
  { baslangic: "2025-01-01", bitis: "2025-06-30", tutar: 46655.43 },
  { baslangic: "2025-07-01", bitis: "2025-12-31", tutar: 53919.68 },
  { baslangic: "2026-01-01", bitis: "2026-06-30", tutar: 64948.77 },
  { baslangic: "2026-07-01", bitis: "2026-12-31", tutar: 73729.87 },
];

export const DAMGA_VERGISI = 0.00759;
// Ücret gelirleri tarifesi, yıla göre: [dilim üst sınırı, oran]. 2026: GVK Genel Tebliği Seri No 332 (RG 31.12.2025). 2027: Seri No 337 m.3/3 (RG 31.12.2026, Sayı 33477, 5. Mükerrer).
export const UCRET_VERGI_TARIFESI: Record<string, [number, number][]> = {
  "2026": [[190000, 0.15], [400000, 0.2], [1500000, 0.27], [5300000, 0.35], [Infinity, 0.4]],
  "2027": [[240000, 0.15], [500000, 0.2], [1900000, 0.27], [6700000, 0.35], [Infinity, 0.4]],
};

// 2027 Arabuluculuk Asgari Ücret Tarifesi (RG 29.12.2026, Sayı 33475); 1.1.2027'den itibaren SONA EREN süreçlere uygulanır (m.7).
export const TARIFE_2027 = {
  yururluk: "2027-01-01",
  ilkIkiSaat: 6000,
  sonrakiSaat: 2000,
  ekTaraf: 300, // ulaşılan her ek taraf (ilk ikisi dışında)
  azamiEkTaraf: 10,
  anlasmaAsgari: 12000, // m.6/1: iki saatlik ücretin iki katı
  seriAsgari: 9000, // m.6/2-3: iki saatlik ücretin %50 fazlası
  cokluArabulucu: 1.5, // m.3/3: tek arabulucu ücretinin %50 fazlası, eşit bölünür
  // İkinci Kısım: [dilim genişliği, oran]
  dilimler: [
    [800000, 0.07],
    [800000, 0.065],
    [1600000, 0.055],
    [1600000, 0.045],
    [2400000, 0.035],
    [3200000, 0.03],
    [4000000, 0.0275],
    [4800000, 0.025],
    [5600000, 0.0175],
    [Infinity, 0.01],
  ] as [number, number][],
};

// 2026 tarifesi, 31.12.2026'ya kadar sona eren süreçler için durur.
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
// Anlaşma halinde nispi ücret (Tarife İkinci Kısım): [dilim genişliği, tek arabulucu, birden fazla arabulucu]
export const ARABULUCULUK_DILIMLERI: [number, number, number][] = [
  [600000, 0.06, 0.09],
  [960000, 0.05, 0.075],
  [1560000, 0.04, 0.06],
  [3120000, 0.03, 0.045],
  [9360000, 0.02, 0.03],
  [12480000, 0.015, 0.025],
  [24960000, 0.01, 0.015],
  [Infinity, 0.005, 0.01],
];

// Tarife m.7/4: aynı tarafın bir ay içinde başvurduğu en az 10 uyuşmazlık "seri"dir; anlaşmada dosya başına sabit ücret.
export const ARABULUCULUK_SERI = { esik: 10, ticari: 7500, diger: 6000 };

// Savcılığa (Adalet Bakanlığı bütçesinden ödeme) kesilen makbuz oranları. Tarife ücreti burada KDV DAHİL toplamdır.
export const MAKBUZ = { saat: 2, kdv: 0.2, stopaj: 0.2, damga: 0.00948 };

// Kira artış tavanı (TBK m.344): TÜİK TÜFE on iki aylık ortalamalara göre değişim (%).
// Anahtar = kira yenileme ayı; değer bir önceki ayın bülteninde açıklanan orandır (ör. 2026-12 → Kasım 2026 verisi).
// Bakım: TÜİK her ayın 3'ünde bülten yayımlar; yeni ayı sona ekleyin. 2024-07 öncesi konutta %25 sınırı vardı, o yüzden listede yok.
export const KIRA_ARTIS_ORANLARI: Record<string, number> = {
  "2024-07": 65.07, "2024-08": 65.93, "2024-09": 64.91, "2024-10": 63.47, "2024-11": 62.02, "2024-12": 60.45,
  "2025-01": 58.51, "2025-02": 56.35, "2025-03": 53.83, "2025-04": 51.26, "2025-05": 48.73, "2025-06": 45.8,
  "2025-07": 43.23, "2025-08": 41.13, "2025-09": 39.62, "2025-10": 38.36, "2025-11": 37.15, "2025-12": 35.91,
  "2026-01": 34.88, "2026-02": 33.98, "2026-03": 33.39, "2026-04": 32.82, "2026-05": 32.43, "2026-06": 32.24,
  "2026-07": 32.03, "2026-08": 31.9, "2026-09": 31.79, "2026-10": 31.49, "2026-11": 31.23, "2026-12": 31.13,
};
