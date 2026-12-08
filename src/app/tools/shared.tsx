"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import gsap from "gsap";
import { Icon } from "./Icon";
import { words, type Lang, type T } from "./translations";

export function useLang() {
  const [lang, setLang] = useState<Lang>("ar");
  useEffect(() => {
    const saved = localStorage.getItem("athar-language");
    if (saved === "ar" || saved === "en") setLang(saved);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);
  function change() {
    const next = lang === "ar" ? "en" : "ar";
    setLang(next);
    localStorage.setItem("athar-language", next);
  }
  return { lang, t: words[lang], change };
}
export function Shell({
  children,
  active,
  lang,
  t,
  change,
}: {
  children: React.ReactNode;
  active: string;
  lang: Lang;
  t: T;
  change: () => void;
}) {
  return (
    <div className="workspace" dir={lang === "ar" ? "rtl" : "ltr"}>
      <header className="header">
        <div className="header-inner">
          <Link href="/" className="brand" aria-label={t.brand}>
            <span className="brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span>
              {t.brand}
              <small>{t.tag}</small>
            </span>
          </Link>
          <nav aria-label={lang === "ar" ? "الأدوات" : "Tools"}>
            <Link
              href="/"
              className={active === "password" ? "active" : ""}
              aria-current={active === "password" ? "page" : undefined}
            >
              {t.password}
            </Link>
            <Link
              href="/ciphers"
              className={active === "cipher" ? "active" : ""}
              aria-current={active === "cipher" ? "page" : undefined}
            >
              {t.cipher}
            </Link>
          </nav>
          <button
            className="language"
            onClick={change}
            lang={lang === "ar" ? "en" : "ar"}
            aria-label={
              lang === "ar"
                ? "Change language to English"
                : "تغيير اللغة إلى العربية"
            }
          >
            <Icon name="globe" />
            <span>{t.lang}</span>
          </button>
        </div>
      </header>
      <main>{children}</main>
      <footer className="footer">
        <span>© 2026 {t.brand}</span>
        <span>{t.footer}</span>
      </footer>
    </div>
  );
}
export function useIntro(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    if (
      !ref.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const ctx = gsap.context(() => {
      gsap.from(".reveal", {
        y: 20,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: "power3.out",
      });
    }, ref);
    return () => ctx.revert();
  }, [ref]);
}

/** Clipboard access can fail in insecure contexts or when permission is denied. */
export async function copyText(text: string): Promise<"copied" | "copyError"> {
  try {
    await navigator.clipboard.writeText(text);
    return "copied";
  } catch {
    return "copyError";
  }
}
