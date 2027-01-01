"use client";

import { useEffect, useState } from "react";
import { arabuluculukUcreti, arabuluculukUcreti2027, faizHesapla, kidemIhbar, kiraArtis, savcilikMakbuzu, sayi as num, type ArabuluculukTuru } from "@/lib/hesaplama/index.ts";
import { ARABULUCULUK_TURLERI, KIRA_ARTIS_ORANLARI, MAKBUZ, TARIFE_2027 } from "@/lib/hesaplama/parametreler.ts";

type Lang = "tr" | "en";

const T = {
  tr: {
    giris: "İşe giriş tarihi", hesapla: "Hesapla", cikis: "İşten çıkış tarihi", ucret: "Aylık brüt ücret", toplamNet: "Toplam net", vergiYok: "Gelir vergisi yalnız 2026 ve 2027 yılı çıkışları için hesaplanır; bu tarihte ihbar net tutarı gösterilmez.",
    kidem: "Kıdem tazminatı", ihbar: "İhbar tazminatı", brut: "Brüt", damga: "Damga vergisi", gelir: "Gelir vergisi", net: "Net",
    sure: "Çalışma süresi", gun: "gün", hafta: "hafta", tavanNot: "Ücret kıdem tavanını aştığı için tavan esas alındı:", tavanYok: "Bu çıkış tarihi için kıdem tavanı henüz tanımlı değil; kıdem tazminatı ve toplam net hesaplanmadı.",
    kidemYok: "Bir yıldan az çalışmada kıdem tazminatı hakkı doğmaz.",
    kira: "Mevcut aylık kira", oran: "Artış oranı (TÜFE 12 aylık ortalama)", artis: "Artış tutarı", yeni: "Yeni kira", yil: "Kira yenileme yılı", ay: "Kira yenileme ayı",
    oranNot: "Oran, yenileme ayından önceki aya ait TÜİK bülteninde açıklanan 12 aylık ortalama TÜFE değişimidir (TBK m.344 üst sınırı).",
    tur: "Uyuşmazlık türü", taraf: "Taraf sayısı", sonuc: "Sonuç", anlasma: "Anlaşma sağlandı", anlasmama: "Anlaşma sağlanamadı", tutar: "Anlaşılan tutar",
    ucretSonuc: "Arabuluculuk ücreti", nispi: "Nispi hesap", asgari: "Asgari ücret", saat: "Saat ücreti", arabulucu: "Arabulucu sayısı", kisiBasi: "Arabulucu başına", seri: "Seri uyuşmazlık (aynı taraflı, bir ayda en az 10 başvuru)",
    sonaErme: "Arabuluculuğun sona erdiği tarih", t2027: "1 Ocak 2027 ve sonrası (2027 tarifesi)", t2026: "31 Aralık 2026 ve öncesi (2026 tarifesi)", tarifeNot: "Ücret, arabuluculuk faaliyetinin sona erdiği tarihte yürürlükte olan tarifeye göre belirlenir (Tarife m. 7).",
    ulasilan: "Ulaşılan taraf sayısı", sure2027: "Toplam görüşme süresi", ikiSaat: "2 saate kadar", saatBirim: "saat", ilkIki: "İlk iki saat", sonraki: "Sonraki saatler", ekTaraf: "Ek taraf ücreti", seriSonuc: "Dosya başına en az", dusukNot: "Anlaşılan tutar 12.000 TL'nin altında olduğu için alt sınır 9.000 TL olarak uygulandı (Tarife m. 6/3).",
    anapara: "Ana para", faizOrani: "Faiz oranı (% yıllık)", bas: "Başlangıç tarihi", bit: "Bitiş tarihi", esasGun: "Faize esas gün", gunSayisi: "Gün", faiz: "Faiz tutarı", toplam: "Toplam",
  },
  en: {
    giris: "Start date", hesapla: "Calculate", cikis: "Termination date", ucret: "Monthly gross pay", toplamNet: "Total net", vergiYok: "Income tax is calculated only for terminations in 2026 and 2027; no net notice pay is shown for this date.",
    kidem: "Severance pay", ihbar: "Notice pay", brut: "Gross", damga: "Stamp duty", gelir: "Income tax", net: "Net",
    sure: "Length of service", gun: "days", hafta: "weeks", tavanNot: "Pay exceeds the severance ceiling, so the ceiling was used:", tavanYok: "No severance ceiling is defined yet for this termination date; severance pay and the total net were not calculated.",
    kidemYok: "Severance pay requires at least one year of service.",
    kira: "Current monthly rent", oran: "Increase rate (12-month average CPI)", artis: "Increase", yeni: "New rent", yil: "Renewal year", ay: "Renewal month",
    oranNot: "The rate is the 12-month average CPI change in the TÜİK bulletin for the month before renewal (the legal cap under Art. 344 of the Code of Obligations).",
    tur: "Dispute type", taraf: "Number of parties", sonuc: "Outcome", anlasma: "Settlement reached", anlasmama: "No settlement", tutar: "Settlement amount",
    ucretSonuc: "Mediation fee", nispi: "Proportional fee", asgari: "Minimum fee", saat: "Hourly fee", arabulucu: "Number of mediators", kisiBasi: "Per mediator", seri: "Serial disputes (same party, at least 10 filings in a month)",
    sonaErme: "Date the mediation ended", t2027: "1 January 2027 or later (2027 tariff)", t2026: "31 December 2026 or earlier (2026 tariff)", tarifeNot: "The fee is determined under the tariff in force on the date the mediation ends (Tariff, Art. 7).",
    ulasilan: "Number of parties reached", sure2027: "Total meeting time", ikiSaat: "Up to 2 hours", saatBirim: "hours", ilkIki: "First two hours", sonraki: "Further hours", ekTaraf: "Additional party fee", seriSonuc: "Minimum per dispute", dusukNot: "As the settlement amount is below TRY 12,000, the lower limit of TRY 9,000 was applied (Tariff, Art. 6/3).",
    anapara: "Principal", faizOrani: "Interest rate (% per year)", bas: "Start date", bit: "End date", esasGun: "Day-count basis", gunSayisi: "Days", faiz: "Interest", toplam: "Total",
  },
};

const TURLER_EN: Record<ArabuluculukTuru, string> = {
  is: "Employment", ticari: "Commercial", tuketici: "Consumer", kira: "Lease, condominium, neighbour", ortaklik: "Partition of co-ownership", aile: "Family", diger: "Other",
};

const bugun = () => new Date().toISOString().slice(0, 10);

const box = { border: "1px solid var(--border)", background: "var(--white)", padding: "1.5rem" } as const;
const inputStyle = { width: "100%", border: "1px solid var(--border)", background: "var(--white)", color: "var(--text)", padding: "0.625rem 0.75rem", fontSize: "0.9375rem" } as const;
const labelStyle = { display: "block", fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", marginBottom: "0.375rem" } as const;

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label style={{ display: "block" }}>
      <span style={labelStyle}>{label}</span>
      {children}
    </label>
  );
}

function Rows({ rows }: { rows: [string, string, boolean?][] }) {
  return (
    <dl style={{ marginTop: "1.5rem", borderTop: "1px solid var(--border)" }}>
      {rows.map(([k, v, strong]) => (
        <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: "1rem", padding: "0.625rem 0", borderBottom: "1px solid var(--border)", fontWeight: strong ? 700 : 400 }}>
          <dt style={{ color: strong ? "var(--text)" : "var(--text-muted)" }}>{k}</dt>
          <dd style={{ color: "var(--text)", textAlign: "right" }}>{v}</dd>
        </div>
      ))}
    </dl>
  );
}

const money = (lang: Lang) => (n: number) =>
  new Intl.NumberFormat(lang === "tr" ? "tr-TR" : "en-GB", { style: "currency", currency: "TRY" }).format(n);

function Kidem({ lang }: { lang: Lang }) {
  const t = T[lang];
  const m = money(lang);
  const [giris, setGiris] = useState("");
  const [cikis, setCikis] = useState(bugun);
  const [ucret, setUcret] = useState("");
  // Sonuç yalnız Hesapla'ya basınca çıkar; bir alan değişince eski sonuç kalkar, yanlış rakam ekranda kalmasın.
  const [r, setR] = useState<ReturnType<typeof kidemIhbar> | null>(null);
  const degis = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLInputElement>) => {
    set(e.target.value);
    setR(null);
  };
  // Tavanı henüz açıklanmamış dönemde kıdem 0 TL gibi görünmesin.
  const tavanYok = r !== null && r.kidemHakki && r.tavan === null;

  return (
    <form
      style={box}
      onSubmit={(e) => {
        e.preventDefault();
        setR(kidemIhbar(giris, cikis, num(ucret)));
      }}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t.giris}><input type="date" required value={giris} onChange={degis(setGiris)} style={inputStyle} /></Field>
        <Field label={t.cikis}><input type="date" required value={cikis} onChange={degis(setCikis)} style={inputStyle} /></Field>
        <Field label={t.ucret}><input inputMode="decimal" required value={ucret} onChange={degis(setUcret)} style={inputStyle} placeholder="50000" /></Field>
      </div>
      <button type="submit" className="btn-primary" style={{ marginTop: "1.25rem" }}>{t.hesapla}</button>
      {r && (
        <>
          <Rows
            rows={[
              [t.sure, `${r.gun} ${t.gun}`],
              [`${t.kidem} — ${t.brut}`, tavanYok ? "—" : m(r.kidemBrut)],
              [`${t.kidem} — ${t.damga}`, tavanYok ? "—" : m(r.kidemDamga)],
              [`${t.kidem} — ${t.net}`, tavanYok ? "—" : m(r.kidemNet), true],
              [`${t.ihbar} (${r.hafta} ${t.hafta}) — ${t.brut}`, m(r.ihbarBrut)],
              [`${t.ihbar} — ${t.gelir}`, r.ihbarGelirVergisi === null ? "—" : m(r.ihbarGelirVergisi)],
              [`${t.ihbar} — ${t.damga}`, m(r.ihbarDamga)],
              [`${t.ihbar} — ${t.net}`, r.ihbarNet === null ? "—" : m(r.ihbarNet), true],
              ...(r.ihbarNet === null || tavanYok ? [] : [[t.toplamNet, m(r.kidemNet + r.ihbarNet), true] as [string, string, boolean]]),
            ]}
          />
          <div style={{ marginTop: "1rem", fontSize: "0.8125rem", color: "var(--text-muted)" }}>
            {!r.kidemHakki && <p>{t.kidemYok}</p>}
            {tavanYok && <p>{t.tavanYok}</p>}
            {r.ihbarGelirVergisi === null && <p>{t.vergiYok}</p>}
            {r.tavanUygulandi && r.tavan !== null && <p>{t.tavanNot} {m(r.tavan)}</p>}
          </div>
        </>
      )}
    </form>
  );
}

const KIRA_AYLARI = Object.keys(KIRA_ARTIS_ORANLARI).sort();
const KIRA_YILLARI = [...new Set(KIRA_AYLARI.map((a) => a.slice(0, 4)))].reverse();
const ayAdi = (lang: Lang, ay: string) =>
  new Intl.DateTimeFormat(lang === "tr" ? "tr-TR" : "en-GB", { month: "long", timeZone: "UTC" }).format(new Date(`${ay}-01T00:00:00Z`));
const yuzde = (lang: Lang, n: number) =>
  lang === "tr" ? `%${n.toLocaleString("tr-TR", { minimumFractionDigits: 2 })}` : `${n.toLocaleString("en-GB", { minimumFractionDigits: 2 })}%`;

function Kira({ lang }: { lang: Lang }) {
  const t = T[lang];
  const m = money(lang);
  const [kira, setKira] = useState("");
  const [donem, setDonem] = useState(KIRA_AYLARI[KIRA_AYLARI.length - 1]);
  const yil = donem.slice(0, 4);
  const oran = KIRA_ARTIS_ORANLARI[donem];
  const r = kira ? kiraArtis(num(kira), oran) : null;
  const yilSec = (y: string) => {
    const ayni = `${y}-${donem.slice(5)}`;
    setDonem(KIRA_ARTIS_ORANLARI[ayni] !== undefined ? ayni : KIRA_AYLARI.filter((a) => a.startsWith(y)).pop()!);
  };

  return (
    <div style={box}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t.kira}><input inputMode="decimal" value={kira} onChange={(e) => setKira(e.target.value)} style={inputStyle} placeholder="20000" /></Field>
        <Field label={t.oran}><input readOnly value={yuzde(lang, oran)} style={{ ...inputStyle, background: "var(--stone)", fontWeight: 700 }} /></Field>
        <Field label={t.ay}>
          <select value={donem} onChange={(e) => setDonem(e.target.value)} style={inputStyle}>
            {KIRA_AYLARI.filter((a) => a.startsWith(yil)).map((a) => <option key={a} value={a}>{ayAdi(lang, a)}</option>)}
          </select>
        </Field>
        <Field label={t.yil}>
          <select value={yil} onChange={(e) => yilSec(e.target.value)} style={inputStyle}>
            {KIRA_YILLARI.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </Field>
      </div>
      <p style={{ marginTop: "1rem", fontSize: "0.8125rem", color: "var(--text-muted)" }}>{t.oranNot}</p>
      {r && <Rows rows={[[`${t.artis} (${yuzde(lang, oran)})`, m(r.artis)], [t.yeni, m(r.yeniKira), true]]} />}
    </div>
  );
}

function Arabuluculuk({ lang }: { lang: Lang }) {
  const t = T[lang];
  const [yil, setYil] = useState<"2027" | "2026">("2027");
  // 1 Ocak 2027'den önce bakan ziyaretçiye yürürlükteki 2026 tarifesi açılsın (İstanbul saati). Sayfa statik üretildiği için tarih tarayıcıda okunur.
  useEffect(() => {
    const istanbul = new Date().toLocaleDateString("en-CA", { timeZone: "Europe/Istanbul" });
    if (istanbul < TARIFE_2027.yururluk) setYil("2026");
  }, []);

  return (
    <div style={box}>
      <Field label={t.sonaErme}>
        <select value={yil} onChange={(e) => setYil(e.target.value as "2027" | "2026")} style={inputStyle}>
          <option value="2027">{t.t2027}</option>
          <option value="2026">{t.t2026}</option>
        </select>
      </Field>
      <p style={{ margin: "0.5rem 0 1.25rem", fontSize: "0.8125rem", color: "var(--text-muted)" }}>{t.tarifeNot}</p>
      {yil === "2027" ? <Tarife2027 lang={lang} /> : <Tarife2026 lang={lang} />}
    </div>
  );
}

function Tarife2027({ lang }: { lang: Lang }) {
  const t = T[lang];
  const m = money(lang);
  const [anlasma, setAnlasma] = useState(true);
  const [tutar, setTutar] = useState("");
  const [seri, setSeri] = useState(false);
  const [saat, setSaat] = useState(2);
  const [taraf, setTaraf] = useState(2);
  const [arabulucu, setArabulucu] = useState(1);
  const sabit = anlasma && seri;
  const n = sabit ? 1 : arabulucu;
  const r = arabuluculukUcreti2027({ anlasma, tutar: num(tutar || "0"), seri, saat, taraf, arabulucu: n });
  const rows: [string, string, boolean?][] = sabit
    ? [[t.seriSonuc, m(r.ucret), true]]
    : anlasma
      ? [[t.nispi, m(r.nispi)], [t.asgari, m(r.asgari)], [t.ucretSonuc, m(r.ucret), true]]
      : [[t.ilkIki, m(TARIFE_2027.ilkIkiSaat)], [t.sonraki, m(r.sonrakiSaatler)], [t.ekTaraf, m(r.ekTaraflar)], [t.ucretSonuc, m(r.ucret), true]];
  if (n > 1) rows.push([t.kisiBasi, m(r.ucret / n)]);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t.sonuc}>
          <select value={anlasma ? "1" : "0"} onChange={(e) => setAnlasma(e.target.value === "1")} style={inputStyle}>
            <option value="1">{t.anlasma}</option>
            <option value="0">{t.anlasmama}</option>
          </select>
        </Field>
        {!sabit && (
          <Field label={t.arabulucu}>
            <select value={arabulucu} onChange={(e) => setArabulucu(Number(e.target.value))} style={inputStyle}>
              {[1, 2, 3].map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </Field>
        )}
        {anlasma && !seri && (
          <Field label={t.tutar}><input inputMode="decimal" value={tutar} onChange={(e) => setTutar(e.target.value)} style={inputStyle} placeholder="100000" /></Field>
        )}
        {!anlasma && (
          <>
            <Field label={t.ulasilan}>
              <select value={taraf} onChange={(e) => setTaraf(Number(e.target.value))} style={inputStyle}>
                {[2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((k) => <option key={k} value={k}>{k === 12 ? "12+" : k}</option>)}
              </select>
            </Field>
            <Field label={t.sure2027}>
              <select value={saat} onChange={(e) => setSaat(Number(e.target.value))} style={inputStyle}>
                {Array.from({ length: 19 }, (_, i) => i + 2).map((k) => <option key={k} value={k}>{k === 2 ? t.ikiSaat : `${k} ${t.saatBirim}`}</option>)}
              </select>
            </Field>
          </>
        )}
      </div>
      {anlasma && (
        <label style={{ display: "flex", gap: "0.5rem", marginTop: "1rem", fontSize: "0.875rem", color: "var(--text)" }}>
          <input type="checkbox" checked={seri} onChange={(e) => setSeri(e.target.checked)} />
          {t.seri}
        </label>
      )}
      <Rows rows={rows} />
      {anlasma && !seri && r.asgari < TARIFE_2027.anlasmaAsgari && (
        <p style={{ marginTop: "1rem", fontSize: "0.8125rem", color: "var(--text-muted)" }}>{t.dusukNot}</p>
      )}
    </>
  );
}

function Tarife2026({ lang }: { lang: Lang }) {
  const t = T[lang];
  const m = money(lang);
  const [tur, setTur] = useState<ArabuluculukTuru>("is");
  const [taraf, setTaraf] = useState<0 | 1 | 2 | 3>(0);
  const [anlasma, setAnlasma] = useState(true);
  const [tutar, setTutar] = useState("");
  const [seri, setSeri] = useState(false);
  const [arabulucu, setArabulucu] = useState(1);
  const sabit = anlasma && seri;
  const n = sabit ? 1 : arabulucu;
  const r = arabuluculukUcreti(tur, taraf, anlasma, num(tutar || "0"), seri, n);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t.tur}>
          <select value={tur} onChange={(e) => setTur(e.target.value as ArabuluculukTuru)} style={inputStyle}>
            {(Object.keys(ARABULUCULUK_TURLERI) as ArabuluculukTuru[]).map((k) => (
              <option key={k} value={k}>{lang === "tr" ? ARABULUCULUK_TURLERI[k].ad : TURLER_EN[k]}</option>
            ))}
          </select>
        </Field>
        <Field label={t.taraf}>
          <select value={taraf} onChange={(e) => setTaraf(Number(e.target.value) as 0 | 1 | 2 | 3)} style={inputStyle}>
            {["2", "3–5", "6–10", "11+"].map((l, i) => <option key={l} value={i}>{l}</option>)}
          </select>
        </Field>
        <Field label={t.sonuc}>
          <select value={anlasma ? "1" : "0"} onChange={(e) => setAnlasma(e.target.value === "1")} style={inputStyle}>
            <option value="1">{t.anlasma}</option>
            <option value="0">{t.anlasmama}</option>
          </select>
        </Field>
        {!sabit && (
          <Field label={t.arabulucu}>
            <select value={arabulucu} onChange={(e) => setArabulucu(Number(e.target.value))} style={inputStyle}>
              {[1, 2, 3].map((k) => <option key={k} value={k}>{k}</option>)}
            </select>
          </Field>
        )}
        {anlasma && !seri && (
          <Field label={t.tutar}><input inputMode="decimal" value={tutar} onChange={(e) => setTutar(e.target.value)} style={inputStyle} placeholder="100000" /></Field>
        )}
      </div>
      {anlasma && (
        <label style={{ display: "flex", gap: "0.5rem", marginTop: "1rem", fontSize: "0.875rem", color: "var(--text)" }}>
          <input type="checkbox" checked={seri} onChange={(e) => setSeri(e.target.checked)} />
          {t.seri}
        </label>
      )}
      <Rows
        rows={[
          ...((
          anlasma && seri
            ? [[t.ucretSonuc, m(r.ucret), true]]
            : anlasma
              ? [[t.nispi, m(r.nispi)], [t.asgari, m(r.asgari)], [t.ucretSonuc, m(r.ucret), true]]
              : [[t.saat, m(r.saatUcreti)], [t.ucretSonuc, m(r.ucret), true]]
          ) as [string, string, boolean?][]),
          ...(n > 1 ? [[t.kisiBasi, m(r.ucret / n)] as [string, string]] : []),
        ]}
      />
    </>
  );
}

function Faiz({ lang }: { lang: Lang }) {
  const t = T[lang];
  const m = money(lang);
  const [anapara, setAnapara] = useState("");
  const [oran, setOran] = useState("");
  const [bas, setBas] = useState("");
  const [bit, setBit] = useState(bugun);
  const [esas, setEsas] = useState<360 | 365>(365);
  const r = anapara && oran && bas && bit ? faizHesapla(num(anapara), num(oran), bas, bit, esas) : null;

  return (
    <div style={box}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label={t.anapara}><input inputMode="decimal" value={anapara} onChange={(e) => setAnapara(e.target.value)} style={inputStyle} placeholder="100000" /></Field>
        <Field label={t.faizOrani}><input inputMode="decimal" value={oran} onChange={(e) => setOran(e.target.value)} style={inputStyle} /></Field>
        <Field label={t.bas}><input type="date" value={bas} onChange={(e) => setBas(e.target.value)} style={inputStyle} /></Field>
        <Field label={t.bit}><input type="date" value={bit} onChange={(e) => setBit(e.target.value)} style={inputStyle} /></Field>
        <Field label={t.esasGun}>
          <select value={esas} onChange={(e) => setEsas(Number(e.target.value) as 360 | 365)} style={inputStyle}>
            <option value={365}>365</option>
            <option value={360}>360</option>
          </select>
        </Field>
      </div>
      {r && <Rows rows={[[t.gunSayisi, String(r.gun)], [t.faiz, m(r.faiz)], [t.toplam, m(r.toplam), true]]} />}
    </div>
  );
}

const MAKBUZ_T = {
  tr: {
    ornek: "Örnek makbuz (iki taraf, iki saatlik ücret)", ozet2026: "31 Aralık 2026'ya kadar sona eren süreçler: 2026 tarifesine göre tutarlar",
    sutun: ["Taraf sayısı", "Saatlik toplam ücret", "Toplam (2 saat)", "Brüt", "Gelir vergisi (stopaj)", "Net", "KDV (%20)", "Ödenen", "Damga vergisi", "Hesaba yatan"],
    basliklar: { is: "İş hukuku uyuşmazlıklarında", ticari: "Ticari uyuşmazlıklarda", tuketici: "Tüketici uyuşmazlıklarında (anlaşmama halinde)", kira: "Kira, komşu hakkı ve kat mülkiyeti uyuşmazlıklarında", ortaklik: "Ortaklığın giderilmesi uyuşmazlıklarında", diger: "Diğer uyuşmazlıklarda" },
    tuketiciAnlasma: "Tüketici uyuşmazlıklarında (anlaşma halinde tüketici adına ödenecek tutar)",
    not: "Tüketici uyuşmazlığı anlaşmayla sonuçlanırsa, tüketicinin ödemesi gereken iki saatlik ücret Adalet Bakanlığı bütçesinden karşılanır.",
  },
  en: {
    ornek: "Sample receipt (two parties, two hours' fee)", ozet2026: "Mediations that ended by 31 December 2026: amounts under the 2026 tariff",
    sutun: ["Parties", "Total hourly fee", "Total (2 hours)", "Gross", "Income tax withholding", "Net", "VAT (20%)", "Paid", "Stamp duty", "Credited to account"],
    basliklar: { is: "In employment disputes", ticari: "In commercial disputes", tuketici: "In consumer disputes (no settlement)", kira: "In lease, neighbour law and condominium disputes", ortaklik: "In disputes on partition of co-ownership", diger: "In other disputes" },
    tuketiciAnlasma: "In consumer disputes (on settlement, amount paid on the consumer's behalf)",
    not: "Where a consumer dispute ends in settlement, the two hours' fee payable by the consumer is met from the Ministry of Justice budget.",
  },
};

function Makbuz({ lang }: { lang: Lang }) {
  const t = MAKBUZ_T[lang];
  const m = money(lang);
  // pay: tüketici adına ödemede toplamın yalnız tüketici payı (yarısı).
  const tablolar: { baslik: string; tur: ArabuluculukTuru; pay: number }[] = [
    { baslik: t.basliklar.is, tur: "is", pay: 1 },
    { baslik: t.basliklar.ticari, tur: "ticari", pay: 1 },
    { baslik: t.basliklar.tuketici, tur: "tuketici", pay: 1 },
    { baslik: t.tuketiciAnlasma, tur: "tuketici", pay: 0.5 },
    { baslik: t.basliklar.kira, tur: "kira", pay: 1 },
    { baslik: t.basliklar.ortaklik, tur: "ortaklik", pay: 1 },
    { baslik: t.basliklar.diger, tur: "diger", pay: 1 },
  ];

  const y = savcilikMakbuzu(TARIFE_2027.ilkIkiSaat);

  return (
    <div className="prose-content">
      <div style={box}>
        <p style={{ marginBottom: 0, fontWeight: 700 }}>{t.ornek}</p>
        <Rows
          rows={[
            [t.sutun[2], m(y.toplam)],
            ...[y.brut, y.stopaj, y.net, y.kdv, y.odenen, y.damga].map((v, i) => [t.sutun[i + 3], m(v)] as [string, string]),
            [t.sutun[9], m(y.yatan), true],
          ]}
        />
      </div>
      <details className="faq-item" style={{ marginTop: "2rem" }}>
        <summary>{t.ozet2026}</summary>
        {tablolar.map(({ baslik, tur, pay }) => (
          <section key={baslik}>
            <h2>{baslik}</h2>
            <table>
              <thead><tr>{t.sutun.map((s) => <th key={s}>{s}</th>)}</tr></thead>
              <tbody>
                {ARABULUCULUK_TURLERI[tur].saat.map((ucret, i) => {
                  const r = savcilikMakbuzu(ucret * MAKBUZ.saat * pay);
                  return (
                    <tr key={i}>
                      <td>{["2", "3–5", "6–10", "11+"][i]}</td>
                      {[ucret, r.toplam, r.brut, r.stopaj, r.net, r.kdv, r.odenen, r.damga, r.yatan].map((v, n) => <td key={n} style={{ whiteSpace: "nowrap" }}>{m(v)}</td>)}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {pay === 0.5 && <p>{t.not}</p>}
          </section>
        ))}
      </details>
    </div>
  );
}

const TOOLS = {
  "arabuluculuk-makbuz-ornekleri": Makbuz,
  "kidem-ve-ihbar-tazminati": Kidem,
  "kira-artis-orani": Kira,
  "arabuluculuk-ucreti": Arabuluculuk,
  "yasal-faiz": Faiz,
};

export type ToolKey = keyof typeof TOOLS;

export default function Calculator({ tool, lang = "tr" }: { tool: ToolKey; lang?: Lang }) {
  const C = TOOLS[tool];
  return <C lang={lang} />;
}
