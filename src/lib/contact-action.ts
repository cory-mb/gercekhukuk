"use server";

import { EMAIL } from "@/lib/schema";
import { validateContact, validateAttachment } from "@/lib/contact";
import { botSignal, turnstileEnabled, verifyTurnstile } from "@/lib/spam";
import { headers } from "next/headers";

export type ContactState = { ok: boolean; error?: string } | null;

const ERRORS = {
  tr: {
    required: "Lütfen zorunlu alanları doldurun ve aydınlatma metnini okuduğunuzu işaretleyin.",
    length: "Alanlardan biri izin verilen uzunluğu aşıyor.",
    email: "Lütfen geçerli bir e-posta adresi girin.",
    attachmentType: "Ek yalnızca PDF, Word (doc, docx) veya JPG olabilir.",
    attachmentSize: "Ek dosya en fazla 4 MB olabilir.",
    captcha: "Güvenlik doğrulaması tamamlanamadı. Lütfen birkaç saniye bekleyip tekrar gönderin.",
    send: `Mesajınız şu anda iletilemedi. Lütfen ${EMAIL} adresine e-posta gönderin veya telefonla ulaşın.`,
  },
  en: {
    required: "Please fill in the required fields and confirm that you have read the privacy notice.",
    length: "One of the fields is longer than allowed.",
    email: "Please enter a valid email address.",
    attachmentType: "The attachment must be a PDF, Word (doc, docx) or JPG file.",
    attachmentSize: "The attachment may be at most 4 MB.",
    captcha: "The security check could not be completed. Please wait a few seconds and send again.",
    send: `Your message could not be sent. Please email ${EMAIL} or call us.`,
  },
};

export async function sendContact(_prev: ContactState, form: FormData): Promise<ContactState> {
  // Gizli alan dolu ya da form birkaç saniyede gönderilmişse bot: başarılı gibi dön, gönderme.
  const bot = botSignal(form);
  if (bot) {
    console.warn("contact: bot engellendi", bot);
    return { ok: true };
  }

  const E = ERRORS[form.get("lang") === "en" ? "en" : "tr"];
  if (turnstileEnabled()) {
    const h = await headers();
    const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim();
    if (!(await verifyTurnstile(String(form.get("cf-turnstile-response") ?? ""), ip))) {
      return { ok: false, error: E.captcha };
    }
  }
  const v = validateContact(form);
  if ("error" in v) return { ok: false, error: E[v.error] };
  const f = v.fields;

  // İsteğe bağlı tek belge eki; sitede saklanmaz, yalnızca e-postaya eklenir.
  let attachment: { filename: string; content: string } | undefined;
  const file = form.get("belge");
  if (file instanceof File && file.size > 0) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const a = validateAttachment(file.name, bytes);
    if (!a.ok) return { ok: false, error: E[a.error] };
    attachment = { filename: a.filename, content: Buffer.from(bytes).toString("base64") };
  }

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("contact: RESEND_API_KEY tanımlı değil");
    return { ok: false, error: E.send };
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      // shortcut: domain doğrulanana kadar Resend test göndericisi; DNS sonrası CONTACT_FROM ile değiştir.
      from: process.env.CONTACT_FROM ?? "Web Sitesi <onboarding@resend.dev>",
      to: [process.env.CONTACT_TO ?? EMAIL],
      bcc: [process.env.CONTACT_BCC ?? "mcangal@gmail.com"],
      reply_to: f.email,
      subject: `[Web${form.get("lang") === "en" ? " EN" : ""}] ${f.konu} — ${f.ad} ${f.soyad}`,
      ...(attachment ? { attachments: [attachment] } : {}),
      text: `Ad Soyad: ${f.ad} ${f.soyad}\nE-posta: ${f.email}\nTelefon: ${f.telefon || "-"}\nKonu: ${f.konu}\n\n${f.mesaj}`,
    }),
  });

  if (!res.ok) {
    console.error("contact: Resend", res.status, await res.text());
    return { ok: false, error: E.send };
  }
  return { ok: true };
}
