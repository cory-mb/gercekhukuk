<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Türkçe ↔ İngilizce eşitlik kuralı (kalıcı, istisnasız)

Sitede bir Türkçe sayfa, yazı, başlık/meta açıklama, SSS, şema veya menü öğesi değiştiğinde, İngilizce karşılığı (`/en` altındaki eşi) aynı işte çevrilip güncellenir ve ikisi birlikte canlıya alınır. Bu sorulmaz, ayrı seçenek olarak sunulmaz. Yeni bir Türkçe sayfa veya yazı eklenirse İngilizce eşi de aynı işte oluşturulur.

İş bitmeden şu kontrol yapılır: TR ve EN sayfa bölüm sayısı, SSS soruları (sayı ve sıra), başlık/seoTitle/description ve menü etiketleri açısından birbirine eşittir. Fark varsa iş bitmiş sayılmaz.

## TR–EN çiftleri nerede durur

| İçerik | Türkçe | İngilizce |
|---|---|---|
| Hizmet sayfaları | `src/content/hizmetler/<tr-slug>.mdx` | `src/content/en/services/<en-slug>.mdx` |
| Yazılar (blog) | `src/content/blog/<tr-slug>.mdx` | `src/content/en/articles/<en-slug>.mdx` |
| Hesaplama araçları | `src/content/hesaplama/<tr-slug>.mdx` | `src/content/en/calculators/<en-slug>.mdx` |
| Sabit sayfalar (ana sayfa, hakkımda, SSS, iletişim, KVKK, online danışmanlık, liste sayfaları) | `src/components/views/*View.tsx` içindeki `tr` bloğu | Aynı dosyadaki `en` bloğu |
| Menü, hizmet bağlantıları, ortak UI metinleri | `src/lib/dict.ts` (`tr`) | `src/lib/dict.ts` (`en`) |
| Şema (JSON-LD) | `src/lib/schema.ts` | `src/lib/schema.ts` |
| Rota eşlemesi / hreflang | `src/lib/content.ts`, `src/lib/metadata.ts` | aynı dosyalar |

- EN içerik dosyası, Türkçe eşini frontmatter'daki `alt: <tr-slug>` alanıyla gösterir. Çifti bulmak için: `grep -rl "alt: <tr-slug>" src/content/en`.
- Sayfa rotaları: Türkçe `src/app/(tr)/...`, İngilizce `src/app/(en)/en/...`; içerik view bileşenlerinden ve MDX dosyalarından gelir.
