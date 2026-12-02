import Link from "next/link";
import Image from "next/image";
import { PHONE, PHONE_DISPLAY, OFFICE_PHONE, OFFICE_PHONE_DISPLAY, EMAIL, SITE_NAME } from "@/lib/schema";
import { LINKS, UI, type Lang } from "@/lib/dict";
import type { NavGroup } from "@/components/ServicesNav";

export default function Footer({ lang, groups }: { lang: Lang; groups: NavGroup[] }) {
  const t = UI[lang];
  const L = LINKS[lang];
  return (
    <footer style={{ background: "var(--surface-dark)", color: "rgba(255,255,255,0.55)" }}>
      <div className="max-w-7xl mx-auto px-6 lg:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-12">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href={L.home} className="inline-block mb-5">
              <Image
                src="/logo.png"
                alt={SITE_NAME}
                width={140}
                height={42}
                className="h-9 w-auto brightness-0 invert opacity-90"
              />
            </Link>
            <p style={{ fontSize: "0.875rem", lineHeight: 1.7, color: "rgba(255,255,255,0.45)", maxWidth: "20rem" }}>
              {t.tagline}
            </p>
            <a
              href="https://www.linkedin.com/in/kaz%C4%B1m-onur-ger%C3%A7ek-ll-m-213648104"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", marginTop: "1.25rem", fontSize: "0.8125rem", color: "rgba(255,255,255,0.45)", textDecoration: "none", transition: "color 0.2s" }}
            >
              <svg style={{ width: "1rem", height: "1rem" }} fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
              LinkedIn
            </a>
          </div>

          {/* Hizmetler: iki sütun, eksen başlıklarıyla */}
          <div className="lg:col-span-2">
            <p style={{ fontSize: "0.5625rem", fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: "1.25rem", fontFamily: "'Lato', sans-serif" }}>
              {t.services}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {[groups.filter((g) => g.key === "dava"), groups.filter((g) => g.key !== "dava")].map((col, n) => (
                <div key={n} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                  {col.map((g) => (
                    <div key={g.key}>
                      <p style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.7)", marginBottom: "0.5rem", lineHeight: 1.4 }}>{g.label}</p>
                      <ul style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                        {g.items.map((h) => (
                          <li key={h.href}>
                            <Link href={h.href} style={{ fontSize: "0.8125rem", color: "rgba(255,255,255,0.45)", textDecoration: "none" }}>
                              {h.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          {/* İletişim */}
          <div>
            <p style={{ fontSize: "0.5625rem", fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(255,255,255,0.3)", marginBottom: "1.25rem", fontFamily: "'Lato', sans-serif" }}>
              {t.contact}
            </p>
            <ul style={{ display: "flex", flexDirection: "column", gap: "0.875rem" }}>
              <li>
                <a href={`tel:${OFFICE_PHONE}`} style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.55)", textDecoration: "none" }}>
                  {OFFICE_PHONE_DISPLAY}
                </a>
              </li>
              <li>
                <a href={`tel:${PHONE}`} style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.55)", textDecoration: "none" }}>
                  {PHONE_DISPLAY}
                </a>
              </li>
              <li>
                <a href={`mailto:${EMAIL}`} style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.55)", textDecoration: "none" }}>
                  {EMAIL}
                </a>
              </li>
              <li style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.45)" }}>
                {t.location}
              </li>
              <li style={{ fontSize: "0.875rem", color: "rgba(255,255,255,0.45)" }}>
                {t.hours}
              </li>
            </ul>
            <div style={{ marginTop: "1.25rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              {[
                { href: L.about, label: t.about },
                { href: L.faq, label: t.faq },
                { href: L.calculators, label: t.calculatorsLong },
                { href: L.online, label: t.online },
                { href: L.privacy, label: t.privacy },
              ].map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  style={{ fontSize: "0.75rem", color: "rgba(255,255,255,0.35)", textDecoration: "none" }}
                >
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        </div>

        <div
          style={{
            marginTop: "3rem",
            paddingTop: "1.75rem",
            borderTop: "1px solid rgba(255,255,255,0.07)",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: "0.75rem",
            fontSize: "0.75rem",
            color: "rgba(255,255,255,0.25)",
          }}
        >
          <p>© {new Date().getFullYear()} {SITE_NAME}. {t.rights}</p>
          <p>{t.bar}</p>
        </div>
      </div>
    </footer>
  );
}
