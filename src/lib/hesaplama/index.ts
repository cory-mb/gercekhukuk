import {
  ARABULUCULUK_DILIMLERI,
  ARABULUCULUK_SERI,
  ARABULUCULUK_TURLERI,
  DAMGA_VERGISI,
  KIDEM_TAVANI,
  MAKBUZ,
  TARIFE_2027,
  UCRET_VERGI_TARIFESI,
} from "./parametreler.ts";

const GUN = 86400000;
const gunFarki = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / GUN);
const yuvarla = (n: number) => Math.round(n * 100) / 100;

function ayEkle(tarih: string, ay: number) {
  const d = new Date(tarih + "T00:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + ay);
  return d.toISOString().slice(0, 10);
}

// "50.000", "50.000,50", "50,000.50" ve "31,13" biçimlerini okur.
export function sayi(s: string) {
  const t = s.replace(/\s/g, "");
  if (/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(t)) return Number(t.replace(/\./g, "").replace(",", "."));
  if (/^\d{1,3}(,\d{3})+\.\d+$|^\d{1,3}(,\d{3}){2,}$/.test(t)) return Number(t.replace(/,/g, ""));
  return Number(t.replace(",", "."));
}

function tarifeVergisi(matrah: number, tarife: [number, number][]) {
  let alt = 0;
  let vergi = 0;
  for (const [ust, oran] of tarife) {
    vergi += Math.max(Math.min(matrah, ust) - alt, 0) * oran;
    alt = ust;
  }
  return vergi;
}

// brutUcret giydirilmiş aylık brüt; kumulatifMatrah çıkıştan önce yıl içinde oluşan gelir vergisi matrahı.
export function kidemIhbar(giris: string, cikis: string, brutUcret: number, kumulatifMatrah = 0) {
  const gun = gunFarki(giris, cikis);
  if (!(gun > 0) || !(brutUcret > 0) || !(kumulatifMatrah >= 0)) return null;

  const tavan = KIDEM_TAVANI.find((t) => cikis >= t.baslangic && cikis <= t.bitis)?.tutar ?? null;
  const kidemHakki = gun >= 365;
  const kidemBrut = kidemHakki && tavan !== null ? yuvarla((Math.min(brutUcret, tavan) * gun) / 365) : 0;
  const kidemDamga = yuvarla(kidemBrut * DAMGA_VERGISI);

  // İş K. m.17: 6 ay, 1,5 yıl, 3 yıl eşikleri
  const hafta = cikis < ayEkle(giris, 6) ? 2 : cikis < ayEkle(giris, 18) ? 4 : cikis < ayEkle(giris, 36) ? 6 : 8;
  const ihbarBrut = yuvarla((brutUcret / 30) * hafta * 7);
  const tarife = UCRET_VERGI_TARIFESI[cikis.slice(0, 4)];
  // Tarifesi tanımlı olmayan yılda vergi ve net hesaplanmaz (null).
  const ihbarGelirVergisi = tarife ? yuvarla(tarifeVergisi(kumulatifMatrah + ihbarBrut, tarife) - tarifeVergisi(kumulatifMatrah, tarife)) : null;
  const ihbarDamga = yuvarla(ihbarBrut * DAMGA_VERGISI);

  return {
    gun,
    tavan,
    tavanUygulandi: tavan !== null && brutUcret > tavan,
    kidemHakki,
    kidemBrut,
    kidemDamga,
    kidemNet: yuvarla(kidemBrut - kidemDamga),
    hafta,
    ihbarBrut,
    ihbarGelirVergisi,
    ihbarDamga,
    ihbarNet: ihbarGelirVergisi === null ? null : yuvarla(ihbarBrut - ihbarGelirVergisi - ihbarDamga),
  };
}

export function kiraArtis(mevcutKira: number, oran: number) {
  if (!(mevcutKira > 0) || !(oran >= 0)) return null;
  const artis = yuvarla((mevcutKira * oran) / 100);
  return { artis, yeniKira: yuvarla(mevcutKira + artis) };
}

export type ArabuluculukTuru = keyof typeof ARABULUCULUK_TURLERI;

export function arabuluculukUcreti(tur: ArabuluculukTuru, tarafGrubu: 0 | 1 | 2 | 3, anlasma: boolean, tutar = 0, seri = false, arabulucu = 1) {
  const t = ARABULUCULUK_TURLERI[tur];
  const saatUcreti = t.saat[tarafGrubu];
  // Tarife m.3/2: anlaşmamada (birinci kısım) her arabulucuya ayrı ayrı ödenir.
  if (!anlasma) return { ucret: saatUcreti * 2 * arabulucu, saatUcreti, nispi: 0, asgari: t.asgari };
  if (seri) return { ucret: tur === "ticari" ? ARABULUCULUK_SERI.ticari : ARABULUCULUK_SERI.diger, saatUcreti, nispi: 0, asgari: t.asgari };

  let kalan = Math.max(tutar, 0);
  let nispi = 0;
  for (const [genislik, tek, cok] of ARABULUCULUK_DILIMLERI) {
    const dilim = Math.min(kalan, genislik);
    // Tarife m.3/3: birden fazla arabulucuda yüksek oran uygulanır, ücret eşit bölünür.
    nispi += dilim * (arabulucu > 1 ? cok : tek);
    kalan -= dilim;
    if (kalan <= 0) break;
  }
  nispi = yuvarla(nispi);
  return { ucret: Math.max(nispi, t.asgari), saatUcreti, nispi, asgari: t.asgari };
}

// 2027 tarifesi: uyuşmazlık türüne göre ayrım yok. saat = toplam görüşme süresi, taraf = ulaşılan taraf sayısı.
export function arabuluculukUcreti2027({ anlasma, tutar = 0, seri = false, saat = 2, taraf = 2, arabulucu = 1 }: { anlasma: boolean; tutar?: number; seri?: boolean; saat?: number; taraf?: number; arabulucu?: number }) {
  const T = TARIFE_2027;
  if (!anlasma) {
    // m.5/3, 5/5 ve birinci kısım; m.3/2: her arabulucuya ayrı ayrı ödenir.
    const sonrakiSaatler = Math.max(Math.ceil(saat) - 2, 0) * T.sonrakiSaat;
    const ekTaraflar = Math.min(Math.max(taraf - 2, 0), T.azamiEkTaraf) * T.ekTaraf;
    return { ucret: (T.ilkIkiSaat + sonrakiSaatler + ekTaraflar) * arabulucu, sonrakiSaatler, ekTaraflar, nispi: 0, asgari: T.ilkIkiSaat };
  }
  const bos = { sonrakiSaatler: 0, ekTaraflar: 0 };
  if (seri) return { ucret: T.seriAsgari, ...bos, nispi: 0, asgari: T.seriAsgari };

  let kalan = Math.max(tutar, 0);
  let nispi = 0;
  for (const [genislik, oran] of T.dilimler) {
    const dilim = Math.min(kalan, genislik);
    nispi += dilim * oran;
    kalan -= dilim;
    if (kalan <= 0) break;
  }
  nispi = yuvarla(nispi * (arabulucu > 1 ? T.cokluArabulucu : 1));
  // m.6/3: anlaşılan tutar 12.000 TL'nin altındaysa alt sınır 9.000 TL'dir. Tutar girilmemişse genel alt sınır gösterilir.
  const asgari = tutar > 0 && tutar < T.anlasmaAsgari ? T.seriAsgari : T.anlasmaAsgari;
  return { ucret: Math.max(nispi, asgari), ...bos, nispi, asgari };
}

// Basit faiz; oranı ve gün esasını (360/365) kullanıcı seçer.
export function faizHesapla(anapara: number, oran: number, baslangic: string, bitis: string, esasGun: 360 | 365) {
  const gun = gunFarki(baslangic, bitis);
  if (!(anapara > 0) || !(oran >= 0) || !(gun > 0)) return null;
  const faiz = yuvarla((anapara * oran * gun) / (esasGun * 100));
  return { gun, faiz, toplam: yuvarla(anapara + faiz) };
}

export function savcilikMakbuzu(toplam: number) {
  const brut = yuvarla(toplam / (1 + MAKBUZ.kdv));
  const stopaj = yuvarla(brut * MAKBUZ.stopaj);
  const net = yuvarla(brut - stopaj);
  const kdv = yuvarla(brut * MAKBUZ.kdv);
  const odenen = yuvarla(net + kdv);
  const damga = yuvarla(brut * MAKBUZ.damga);
  return { toplam, brut, stopaj, net, kdv, odenen, damga, yatan: yuvarla(odenen - damga) };
}
