import {
  ARABULUCULUK_DILIMLERI,
  ARABULUCULUK_SERI,
  ARABULUCULUK_TURLERI,
  DAMGA_VERGISI,
  KIDEM_TAVANI,
  MAKBUZ,
} from "./parametreler.ts";

const GUN = 86400000;
const gunFarki = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / GUN);
const yuvarla = (n: number) => Math.round(n * 100) / 100;

function ayEkle(tarih: string, ay: number) {
  const d = new Date(tarih + "T00:00:00Z");
  d.setUTCMonth(d.getUTCMonth() + ay);
  return d.toISOString().slice(0, 10);
}

export function kidemIhbar(giris: string, cikis: string, brutUcret: number, gelirVergisiOrani: number) {
  const gun = gunFarki(giris, cikis);
  if (!(gun > 0) || !(brutUcret > 0)) return null;

  const tavan = KIDEM_TAVANI.find((t) => cikis >= t.baslangic && cikis <= t.bitis)?.tutar ?? null;
  const kidemHakki = gun >= 365;
  const kidemBrut = kidemHakki && tavan !== null ? yuvarla((Math.min(brutUcret, tavan) * gun) / 365) : 0;
  const kidemDamga = yuvarla(kidemBrut * DAMGA_VERGISI);

  // İş K. m.17: 6 ay, 1,5 yıl, 3 yıl eşikleri
  const hafta = cikis < ayEkle(giris, 6) ? 2 : cikis < ayEkle(giris, 18) ? 4 : cikis < ayEkle(giris, 36) ? 6 : 8;
  const ihbarBrut = yuvarla((brutUcret / 30) * hafta * 7);
  const ihbarGelirVergisi = yuvarla(ihbarBrut * gelirVergisiOrani);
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
    ihbarNet: yuvarla(ihbarBrut - ihbarGelirVergisi - ihbarDamga),
  };
}

export function kiraArtis(mevcutKira: number, oran: number) {
  if (!(mevcutKira > 0) || !(oran >= 0)) return null;
  const artis = yuvarla((mevcutKira * oran) / 100);
  return { artis, yeniKira: yuvarla(mevcutKira + artis) };
}

export type ArabuluculukTuru = keyof typeof ARABULUCULUK_TURLERI;

export function arabuluculukUcreti(tur: ArabuluculukTuru, tarafGrubu: 0 | 1 | 2 | 3, anlasma: boolean, tutar = 0, seri = false) {
  const t = ARABULUCULUK_TURLERI[tur];
  const saatUcreti = t.saat[tarafGrubu];
  if (!anlasma) return { ucret: saatUcreti * 2, saatUcreti, nispi: 0, asgari: t.asgari };
  if (seri) return { ucret: tur === "ticari" ? ARABULUCULUK_SERI.ticari : ARABULUCULUK_SERI.diger, saatUcreti, nispi: 0, asgari: t.asgari };

  let kalan = Math.max(tutar, 0);
  let nispi = 0;
  for (const [genislik, oran] of ARABULUCULUK_DILIMLERI) {
    const dilim = Math.min(kalan, genislik);
    nispi += dilim * oran;
    kalan -= dilim;
    if (kalan <= 0) break;
  }
  nispi = yuvarla(nispi);
  return { ucret: Math.max(nispi, t.asgari), saatUcreti, nispi, asgari: t.asgari };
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
