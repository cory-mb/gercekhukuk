// Saf doğrulama: server action ve testler birlikte kullanır.
export const CONTACT_LIMITS = { ad: 80, soyad: 80, email: 200, telefon: 40, konu: 120, mesaj: 5000 } as const;
export type ContactFields = Record<keyof typeof CONTACT_LIMITS, string>;

export function validateContact(form: FormData): { fields: ContactFields } | { error: "required" | "length" | "email" } {
  const fields = Object.fromEntries(
    Object.keys(CONTACT_LIMITS).map((k) => [k, String(form.get(k) ?? "").trim()])
  ) as ContactFields;
  if (!fields.ad || !fields.soyad || !fields.email || !fields.konu || !fields.mesaj || form.get("kvkk") !== "on") {
    return { error: "required" };
  }
  if ((Object.keys(CONTACT_LIMITS) as (keyof ContactFields)[]).some((k) => fields[k].length > CONTACT_LIMITS[k])) {
    return { error: "length" };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email)) return { error: "email" };
  return { fields };
}

// Belge eki: yalnız PDF, Word (doc/docx) ve JPG; en çok 4 MB (Vercel istek sınırı ~4,5 MB). Uzantı + dosya imzası (ilk baytlar) birlikte kontrol edilir.
export const ATTACHMENT_MAX_BYTES = 4 * 1024 * 1024;
const SIGNATURES: Record<string, number[][]> = {
  pdf: [[0x25, 0x50, 0x44, 0x46]],
  doc: [[0xd0, 0xcf, 0x11, 0xe0]],
  docx: [[0x50, 0x4b, 0x03, 0x04]],
  jpg: [[0xff, 0xd8, 0xff]],
  jpeg: [[0xff, 0xd8, 0xff]],
};

export function validateAttachment(
  name: string,
  bytes: Uint8Array,
): { ok: true; filename: string } | { ok: false; error: "attachmentType" | "attachmentSize" } {
  if (bytes.length > ATTACHMENT_MAX_BYTES) return { ok: false, error: "attachmentSize" };
  const ext = name.toLowerCase().split(".").pop() ?? "";
  const sigs = SIGNATURES[ext];
  if (!sigs || !sigs.some((sig) => sig.every((b, i) => bytes[i] === b))) return { ok: false, error: "attachmentType" };
  // Dosya adı posta başlığına gider: yol ve kontrol karakterlerini at, uzunluğu sınırla.
  const safe = name.replace(/[\\/\u0000-\u001f"<>|:*?]/g, "_").slice(-100);
  return { ok: true, filename: safe };
}
