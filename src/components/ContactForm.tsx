"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import Script from "next/script";
import { track } from "@/lib/track";
import { sendContact, type ContactState } from "@/lib/contact-action";
import { ATTACHMENT_MAX_BYTES } from "@/lib/contact";
import { LINKS, SERVICE_LINKS, type Lang } from "@/lib/dict";

// Cloudflare Turnstile (bot koruması). Anahtar tanımlı değilse widget hiç yüklenmez.
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id: string) => void;
  getResponse: (id: string) => string | undefined;
  remove: (id: string) => void;
};
declare global {
  interface Window { turnstile?: Turnstile }
}

const T = {
  tr: {
    sentTitle: "Mesajınız İletildi",
    sentText: "En kısa sürede size dönüş yapılacaktır. Pazartesi–Cuma 09:00–18:00 saatleri arasında yanıt verilmektedir.",
    ad: "Ad", adPh: "Adınız", soyad: "Soyad", soyadPh: "Soyadınız", email: "E-Posta", telefon: "Telefon", konu: "Konu", konuPh: "Konu seçin...",
    online: "Online görüşme", diger: "Diğer", mesaj: "Mesaj", mesajPh: "Konuyu kısaca açıklayın...",
    noticeTitle: "Kişisel verileriniz hakkında kısa bilgi:",
    notice:
      "Veri sorumlusu Av. Kazım Onur Gerçek'tir. Formdaki bilgileriniz, talebinizi yanıtlamak ve randevu sürecini yürütmek amacıyla, sözleşmenin kurulmasıyla doğrudan ilgili olması hukuki sebebine (KVKK m.5/2-c) dayanılarak işlenir. Mesajınız, sunucuları yurt dışında bulunan barındırma ve e-posta hizmet sağlayıcıları üzerinden iletilir; formun kötüye kullanımını önlemek için Cloudflare bot koruması kullanılır. Lütfen bu formda sağlık, ceza mahkûmiyeti gibi özel nitelikli kişisel veri paylaşmayınız. Haklarınız ve ayrıntılar için",
    noticeLink: "Aydınlatma Metni",
    check: "Kişisel Verilerin İşlenmesi Hakkında Aydınlatma Metni'ni okudum.",
    send: "Mesaj Gönder", sending: "Gönderiliyor...",
    belge: "Belge ekle", belgeDegistir: "Belgeyi değiştir", belgeKaldir: "Belgeyi kaldır", belgeHint: "İsteğe bağlı. PDF, Word veya JPG; en fazla 4 MB. Dosya sitede saklanmaz, yalnızca e-postayla iletilir.", belgeBuyuk: "Dosya en fazla 4 MB olabilir.",
  },
  en: {
    sentTitle: "Message Sent",
    sentText: "We will get back to you as soon as possible. Replies are sent Monday to Friday, 09:00–18:00 (Istanbul time).",
    ad: "First name", adPh: "First name", soyad: "Last name", soyadPh: "Last name", email: "Email", telefon: "Phone", konu: "Subject", konuPh: "Choose a subject...",
    online: "Online consultation", diger: "Other", mesaj: "Message", mesajPh: "Briefly describe your matter...",
    noticeTitle: "About your personal data:",
    notice:
      "The data controller is Av. Kazım Onur Gerçek. The information in this form is processed to answer your request and arrange an appointment, on the legal ground that it is directly related to entering into a contract (Turkish Data Protection Law, Art. 5(2)(c)). Your message is transmitted through hosting and email providers with servers outside Turkey, and Cloudflare bot protection is used to prevent abuse of the form. Please do not share special category data such as health or criminal record information in this form. For your rights and further details, see the",
    noticeLink: "Privacy Notice",
    check: "I have read the Privacy Notice.",
    send: "Send Message", sending: "Sending...",
    belge: "Attach a document", belgeDegistir: "Change document", belgeKaldir: "Remove document", belgeHint: "Optional. PDF, Word or JPG; up to 4 MB. The file is not stored on the site; it is only sent by email.", belgeBuyuk: "The file may be at most 4 MB.",
  },
};

export default function ContactForm({ lang = "tr" }: { lang?: Lang }) {
  const [state, formAction, pending] = useActionState<ContactState, FormData>(sendContact, null);
  const t = T[lang];
  const fileRef = useRef<HTMLInputElement>(null);
  const [dosya, setDosya] = useState("");
  const [buyuk, setBuyuk] = useState(false);
  // Formun ne kadar sürede doldurulduğu sunucuya iletilir; birkaç saniyede gönderilen form bot sayılır.
  const acilis = useRef(0);
  const tsRef = useRef<HTMLDivElement>(null);
  const tsId = useRef<string | null>(null);
  const tsToken = useRef("");
  const gonder = (fd: FormData) => {
    fd.set("sure", String(Date.now() - acilis.current));
    // Turnstile yanıt alanı widget'ın shadow DOM'unda kalabiliyor; jetonu forma kendimiz ekleyelim.
    const token = tsToken.current || (tsId.current ? window.turnstile?.getResponse(tsId.current) : "") || "";
    if (token) fd.set("cf-turnstile-response", token);
    formAction(fd);
  };
  const turnstileKur = () => {
    if (!TURNSTILE_SITE_KEY || !tsRef.current || tsId.current || !window.turnstile) return;
    tsId.current = window.turnstile.render(tsRef.current, {
      sitekey: TURNSTILE_SITE_KEY,
      language: lang,
      appearance: "interaction-only",
      callback: (t: string) => { tsToken.current = t; },
      "expired-callback": () => { tsToken.current = ""; },
      "error-callback": () => { tsToken.current = ""; },
    });
  };
  const temizle = () => {
    if (fileRef.current) {
      fileRef.current.value = "";
      fileRef.current.setCustomValidity("");
    }
    setDosya("");
    setBuyuk(false);
  };

  useEffect(() => {
    acilis.current = Date.now();
    return () => {
      if (tsId.current) window.turnstile?.remove(tsId.current);
      tsId.current = null;
    };
  }, []);

  useEffect(() => {
    if (state?.ok) track("contact_form_sent");
    // Turnstile jetonu tek kullanımlık: her gönderimden sonra yenilensin.
    else if (state && tsId.current) {
      tsToken.current = "";
      window.turnstile?.reset(tsId.current);
    }
  }, [state]);

  if (state?.ok) {
    return (
      <div className="p-8 text-center" style={{ background: "var(--stone-2)", border: "1px solid var(--border)" }}>
        <div className="text-4xl mb-4">✓</div>
        <h2 className="text-xl font-bold mb-2" style={{ color: "var(--text)" }}>
          {t.sentTitle}
        </h2>
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          {t.sentText}
        </p>
      </div>
    );
  }

  const inputClass = "w-full px-4 py-3 text-sm focus:outline-none focus:ring-2 transition-all";
  const inputStyle = { border: "1px solid var(--border)", background: "var(--white)", color: "var(--text)", "--tw-ring-color": "var(--gold)" } as React.CSSProperties;
  const labelClass = "block text-xs font-semibold mb-1.5";
  const labelStyle = { color: "var(--text-muted)" };

  // React gönderimden sonra formu sıfırlar; ataş düğmesinin gösterdiği dosya adı da sıfırlansın.
  return (
    <form action={gonder} onReset={() => { setDosya(""); setBuyuk(false); }} className="space-y-4">
      <input type="hidden" name="lang" value={lang} />
      {/* Honeypot: insanlar görmez, botlar doldurur */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: "absolute", left: "-9999px" }} />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="ad" className={labelClass} style={labelStyle}>{t.ad} *</label>
          <input id="ad" name="ad" type="text" required maxLength={80} autoComplete="given-name" className={inputClass} style={inputStyle} placeholder={t.adPh} />
        </div>
        <div>
          <label htmlFor="soyad" className={labelClass} style={labelStyle}>{t.soyad} *</label>
          <input id="soyad" name="soyad" type="text" required maxLength={80} autoComplete="family-name" className={inputClass} style={inputStyle} placeholder={t.soyadPh} />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="email" className={labelClass} style={labelStyle}>{t.email} *</label>
          <input id="email" name="email" type="email" required maxLength={200} autoComplete="email" className={inputClass} style={inputStyle} placeholder="ornek@email.com" />
        </div>
        <div>
          <label htmlFor="telefon" className={labelClass} style={labelStyle}>{t.telefon}</label>
          <input id="telefon" name="telefon" type="tel" maxLength={40} autoComplete="tel" className={inputClass} style={inputStyle} placeholder="+90 5xx xxx xx xx" />
        </div>
      </div>

      <div>
        <label htmlFor="konu" className={labelClass} style={labelStyle}>{t.konu} *</label>
        <select id="konu" name="konu" required className={inputClass} style={inputStyle} defaultValue="">
          <option value="">{t.konuPh}</option>
          {SERVICE_LINKS[lang].map((s) => (
            <option key={s.href}>{s.label}</option>
          ))}
          <option>{t.online}</option>
          <option>{t.diger}</option>
        </select>
      </div>

      <div>
        <label htmlFor="mesaj" className={labelClass} style={labelStyle}>{t.mesaj} *</label>
        <textarea id="mesaj" name="mesaj" required maxLength={5000} rows={5} className={inputClass} style={inputStyle} placeholder={t.mesajPh} />
      </div>

      {/* E-postadaki gibi ataş düğmesi: asıl dosya alanı gizli, düğme onu açar; seçilen dosya adıyla ve kaldırma düğmesiyle görünür. */}
      <div>
        <input ref={fileRef} id="belge" name="belge" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg" className="sr-only" tabIndex={-1} aria-hidden="true"
          onChange={(e) => {
            // Büyük dosya sunucuya hiç gitmesin: Vercel ~4,5 MB üstü isteği formun hata mesajı olmadan reddeder.
            const f = e.currentTarget.files?.[0] ?? null;
            const buyuk = !!f && f.size > ATTACHMENT_MAX_BYTES;
            e.currentTarget.setCustomValidity(buyuk ? t.belgeBuyuk : "");
            setBuyuk(buyuk);
            setDosya(f?.name ?? "");
          }} />
        <div className="flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-2 px-3 py-2 text-sm font-semibold transition-colors"
            style={{ border: "1px solid var(--border)", background: "var(--white)", color: "var(--text)", cursor: "pointer" }}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48" />
            </svg>
            {dosya ? t.belgeDegistir : t.belge}
          </button>
          {dosya && (
            <span className="inline-flex items-center gap-2 text-sm" style={{ color: buyuk ? "var(--danger)" : "var(--text)" }}>
              <span className="truncate" style={{ maxWidth: "16rem" }}>{dosya}</span>
              <button type="button" aria-label={t.belgeKaldir} title={t.belgeKaldir} onClick={temizle}
                className="leading-none px-1" style={{ color: "var(--text-muted)", cursor: "pointer", fontSize: "1.125rem" }}>×</button>
            </span>
          )}
        </div>
        <p className="text-xs mt-1.5" role={buyuk ? "alert" : undefined} style={{ color: buyuk ? "var(--danger)" : "var(--text-muted)" }}>
          {buyuk ? t.belgeBuyuk : t.belgeHint}
        </p>
      </div>

      {/* Kademeli aydınlatma: kısa bilgi burada, tam metin ayrı sayfada */}
      <div className="text-xs leading-relaxed p-4" style={{ background: "var(--stone-2)", color: "var(--text-muted)" }}>
        <strong style={{ color: "var(--text)" }}>{t.noticeTitle}</strong> {t.notice}{" "}
        <a href={LINKS[lang].privacy} target="_blank" className="underline" style={{ color: "var(--text)" }}>
          {t.noticeLink}
        </a>
        .
      </div>

      <div className="flex items-start gap-3">
        <input type="checkbox" name="kvkk" required id="kvkk" className="mt-0.5" />
        <label htmlFor="kvkk" className="text-xs" style={{ color: "var(--text-muted)" }}>
          {t.check} *
        </label>
      </div>

      {TURNSTILE_SITE_KEY && (
        <>
          <Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" onReady={turnstileKur} />
          <div ref={tsRef} />
        </>
      )}

      {state?.error && (
        <p role="alert" className="text-sm" style={{ color: "var(--danger)" }}>
          {state.error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn-primary w-full justify-center">
        {pending ? t.sending : t.send}
      </button>
    </form>
  );
}
