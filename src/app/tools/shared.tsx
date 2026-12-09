"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { SegmentedControl } from "./SegmentedControl";
import gsap from "gsap";
import { Icon } from "./Icon";
import { animateInteraction } from "./motion";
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
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  function toggleTheme() {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    setDark(next);
    try {
      localStorage.setItem("athar-theme", next ? "dark" : "light");
    } catch {
      /* Storage may be unavailable. */
    }
  }
  return (
    <div
      className="workspace min-h-screen flex flex-col bg-[#f7f7f7] dark:bg-neutral-950 text-neutral-800 dark:text-neutral-100 text-[15px] leading-relaxed [&_button]:cursor-pointer [&_a]:cursor-pointer [&_button:disabled]:opacity-50 [&_button:disabled]:cursor-not-allowed [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-neutral-900 dark:[&_button:focus-visible]:outline-white [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-neutral-900 dark:[&_a:focus-visible]:outline-white [&_input:focus-visible]:outline-2 [&_input:focus-visible]:outline-neutral-900 dark:[&_input:focus-visible]:outline-white [&_textarea:focus-visible]:outline-2 [&_textarea:focus-visible]:outline-neutral-900 dark:[&_textarea:focus-visible]:outline-white"
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <header className="header border-b border-neutral-200 dark:border-neutral-700 bg-white/95 dark:bg-neutral-900/95">
        <div className="header-inner mx-auto flex max-w-[1200px] min-h-20 items-center gap-3 px-5 pt-3 flex-wrap sm:flex-nowrap sm:gap-12 sm:px-7 sm:pt-0">
          <Link
            href="/"
            className="brand flex items-center gap-3 text-lg font-bold leading-tight whitespace-nowrap [&_small]:block [&_small]:text-[10px] [&_small]:font-medium [&_small]:text-neutral-500 dark:[&_small]:text-neutral-400"
            aria-label={t.brand}
          >
            <span
              className="brand-mark grid size-10 shrink-0 place-items-center rounded-[13px] bg-neutral-900 text-white dark:bg-white dark:text-neutral-900"
              aria-hidden="true"
            >
              <svg viewBox="0 0 32 32" fill="none" className="size-7">
                <path
                  d="M11 14v-3a5 5 0 0 1 10 0v3"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                />
                <rect
                  x="8.5"
                  y="14"
                  width="15"
                  height="11"
                  rx="3"
                  stroke="currentColor"
                  strokeWidth="1.7"
                />
                <circle cx="16" cy="18.5" r="1.3" fill="currentColor" />
                <path
                  d="M16 20v1.5M5 10l-2 3 2 3M27 10l2 3-2 3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span>
              {t.brand}
              <small>{t.tag}</small>
            </span>
          </Link>
          <SegmentedControl
            navigation
            label={t.navigation}
            value={active}
            className="order-3 mb-3 w-full sm:order-none sm:mb-0 sm:w-auto sm:min-w-[290px]"
            items={[
              { value: "password", label: t.password, href: "/" },
              { value: "cipher", label: t.cipher, href: "/ciphers" },
            ]}
          />
          <div className="ms-auto flex items-center gap-2">
            <a
              href="https://github.com/ayoub-ben-99/passwordGenerator"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.githubLabel}
              className="grid size-[42px] place-items-center rounded-full text-neutral-800 dark:text-neutral-100 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 motion-reduce:transition-none"
            >
              <Icon name="github" />
            </a>
            <button
              type="button"
              onClick={(event) => {
                toggleTheme();
                animateInteraction(event.currentTarget, { rotate: -25 });
              }}
              aria-label={dark ? t.lightMode : t.darkMode}
              title={dark ? t.lightMode : t.darkMode}
              className="grid size-[42px] place-items-center rounded-full text-neutral-800 dark:text-neutral-100 hover:bg-neutral-100 dark:hover:bg-neutral-800 dark:text-neutral-100 dark:hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:focus-visible:outline-white"
            >
              <Icon name={dark ? "sun" : "moon"} />
            </button>
            <button
              className="language inline-flex min-h-[42px] items-center gap-2 rounded-full border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 px-4 text-xs font-semibold transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800 motion-reduce:transition-none"
              onClick={(event) => {
                change();
                animateInteraction(event.currentTarget.querySelector("svg"), {
                  rotate: -20,
                });
              }}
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
      <footer className="footer mx-auto mt-auto flex w-[calc(100%-40px)] max-w-[1120px] flex-col gap-1 border-t border-neutral-200 dark:border-neutral-700 py-6 text-xs text-neutral-500 dark:text-neutral-400 sm:w-[calc(100%-56px)] sm:flex-row sm:justify-between">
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
