"use client";
import { useEffect } from "react";
import Link from "next/link";
import gsap from "gsap";
import { Icon } from "./Icon";
import type { UIStrings } from "../../i18n/LocaleProvider";

export function Shell({
  children,
  active,
  lang,
  t,
  change,
}: {
  children: React.ReactNode;
  active: string;
  lang: "ar" | "en";
  t: UIStrings;
  change: () => void;
}) {
  return (
    <div
      className="workspace min-h-screen flex flex-col bg-[#f7f7f7] text-neutral-800 text-[15px] leading-relaxed [&_button]:cursor-pointer [&_a]:cursor-pointer [&_button:disabled]:opacity-50 [&_button:disabled]:cursor-not-allowed [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-neutral-900 [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-neutral-900 [&_input:focus-visible]:outline-2 [&_input:focus-visible]:outline-neutral-900 [&_textarea:focus-visible]:outline-2 [&_textarea:focus-visible]:outline-neutral-900"
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <header className="header border-b border-neutral-200 bg-white/95">
        <div className="header-inner mx-auto flex max-w-[1200px] min-h-20 items-center gap-3 px-5 pt-3 flex-wrap sm:flex-nowrap sm:gap-12 sm:px-7 sm:pt-0">
          <Link
            href="/"
            className="brand flex items-center gap-3 text-lg font-bold leading-tight whitespace-nowrap [&_small]:block [&_small]:text-[10px] [&_small]:font-medium [&_small]:text-neutral-500"
            aria-label={t.brand}
          >
            <span
              className="brand-mark flex h-7 w-7 items-center gap-[3px] [&_span]:w-[5px] [&_span]:rounded-full [&_span]:bg-neutral-800 [&_span]:h-3 [&_span:nth-child(2)]:h-6"
              aria-hidden="true"
            >
              <span />
              <span />
              <span />
            </span>
            <span>
              {t.brand}
              <small>{t.tag}</small>
            </span>
          </Link>
          <nav
            className="order-3 mb-3 flex w-full gap-1 rounded-full bg-neutral-100 p-1 sm:order-none sm:mb-0 sm:w-auto [&_a]:flex [&_a]:min-h-10 [&_a]:flex-1 [&_a]:items-center [&_a]:justify-center [&_a]:rounded-full [&_a]:px-5 [&_a]:text-xs [&_a]:font-medium [&_a]:text-neutral-500"
            aria-label={t.navigation}
          >
            <Link
              href="/"
              className={
                active === "password"
                  ? "bg-white text-neutral-900! shadow-sm"
                  : "hover:text-neutral-900"
              }
              aria-current={active === "password" ? "page" : undefined}
            >
              {t.password}
            </Link>
            <Link
              href="/ciphers"
              className={
                active === "cipher"
                  ? "bg-white text-neutral-900! shadow-sm"
                  : "hover:text-neutral-900"
              }
              aria-current={active === "cipher" ? "page" : undefined}
            >
              {t.cipher}
            </Link>
          </nav>
          <div className="ms-auto flex items-center gap-2">
            <a
              href="https://github.com/ayoub-ben-99/passwordGenerator"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.githubLabel}
              className="grid size-[42px] place-items-center rounded-full text-neutral-800 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 motion-reduce:transition-none"
            >
              <Icon name="github" />
            </a>
            <button
              className="language inline-flex min-h-[42px] items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 text-xs font-semibold transition-colors hover:bg-neutral-100 motion-reduce:transition-none"
              onClick={change}
              lang={lang === "ar" ? "en" : "ar"}
              aria-label={t.switchLanguageLabel}
            >
              <Icon name="globe" />
              <span>{t.lang}</span>
            </button>
          </div>
        </div>
      </header>
      <main>{children}</main>
      <footer className="footer mx-auto mt-auto flex w-[calc(100%-40px)] max-w-[1120px] flex-col gap-1 border-t border-neutral-200 py-6 text-xs text-neutral-500 sm:w-[calc(100%-56px)] sm:flex-row sm:justify-between">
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
