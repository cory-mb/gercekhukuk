// İletişim formu spam önlemleri: saf kontroller (testler de kullanır) ve Cloudflare Turnstile doğrulaması.

// Formun açılmasından gönderilmesine kadar geçen süre (ms) bundan kısaysa bot sayılır.
export const MIN_FILL_MS = 3000;

// Bot belirtisi varsa nedenini döner; bot sessizce "başarılı" yanıtı alır, e-posta gitmez.
export function botSignal(form: FormData): "honeypot" | "time" | null {
  if (String(form.get("website") ?? "").trim()) return "honeypot";
  // "sure" alanını yalnız tarayıcıdaki JS doldurur; JS'siz doğrudan POST eden botlarda yoktur.
  const sure = Number(form.get("sure"));
  if (!Number.isFinite(sure) || sure < MIN_FILL_MS) return "time";
  return null;
}

// Anahtarların ikisi de tanımlıysa Turnstile zorunludur; değilse atlanır (anahtar eklenmeden form bozulmasın).
export function turnstileEnabled(): boolean {
  return !!(process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY && process.env.TURNSTILE_SECRET_KEY);
}

export async function verifyTurnstile(token: string, ip?: string | null): Promise<boolean> {
  if (!token) {
    console.warn("contact: Turnstile jetonu gelmedi");
    return false;
  }
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: process.env.TURNSTILE_SECRET_KEY, response: token, ...(ip ? { remoteip: ip } : {}) }),
    });
    const data = (await res.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data.success) console.warn("contact: Turnstile reddetti", data["error-codes"]);
    return data.success === true;
  } catch (e) {
    console.error("contact: Turnstile doğrulanamadı", e);
    return false;
  }
}
