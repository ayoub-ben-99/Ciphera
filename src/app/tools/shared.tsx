"use client";
import { useEffect, useRef, useState } from "react";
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
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuVisible, setMenuVisible] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const previousMenuState = useRef(false);
  function closeMenu() {
    setMenuOpen(false);
  }
  useEffect(() => {
    const menu = menuRef.current;
    if (!menuVisible || !menu) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const origin = lang === "ar" ? "0% 0%" : "100% 0%";
    gsap.killTweensOf(menu);
    if (menuOpen) {
      gsap.fromTo(
        menu,
        { clipPath: `circle(0% at ${origin})`, opacity: 0 },
        {
          clipPath: `circle(150% at ${origin})`,
          opacity: 1,
          duration: reduced ? 0 : 0.4,
          ease: "power3.out",
        },
      );
      if (!reduced)
        gsap.fromTo(
          menu.querySelectorAll(".mobile-menu-item"),
          { y: -8, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.3,
            stagger: 0.045,
            delay: 0.08,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
        );
    } else {
      gsap.to(menu, {
        clipPath: `circle(0% at ${origin})`,
        opacity: 0,
        duration: reduced ? 0 : 0.25,
        ease: "power2.in",
        onComplete: () => setMenuVisible(false),
      });
    }
    return () => {
      gsap.killTweensOf(menu);
      gsap.killTweensOf(menu.querySelectorAll(".mobile-menu-item"));
    };
  }, [menuOpen, menuVisible, lang]);
  useEffect(() => {
    const button = menuButtonRef.current;
    if (!button) return;
    const lines = button.querySelectorAll<HTMLElement>(".menu-line");
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    gsap.to(lines[0], {
      y: menuOpen ? 3 : 0,
      rotation: menuOpen ? 45 : 0,
      duration: reduced ? 0 : 0.25,
      ease: "power2.inOut",
    });
    gsap.to(lines[1], {
      y: menuOpen ? -3 : 0,
      rotation: menuOpen ? -45 : 0,
      duration: reduced ? 0 : 0.25,
      ease: "power2.inOut",
    });
    return () => {
      gsap.killTweensOf(lines);
    };
  }, [menuOpen]);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
        menuButtonRef.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) closeMenu();
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [menuOpen]);
  useEffect(() => {
    if (
      previousMenuState.current &&
      !menuOpen &&
      menuRef.current?.contains(document.activeElement)
    )
      menuButtonRef.current?.focus();
    previousMenuState.current = menuOpen;
  }, [menuOpen]);
  return (
    <div
      className="workspace min-h-screen flex flex-col bg-[#f7f7f7] dark:bg-neutral-950 text-neutral-800 dark:text-neutral-100 text-[15px] leading-relaxed [&_button]:cursor-pointer [&_a]:cursor-pointer [&_button:disabled]:opacity-50 [&_button:disabled]:cursor-not-allowed [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-neutral-900 dark:[&_button:focus-visible]:outline-white [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-neutral-900 dark:[&_a:focus-visible]:outline-white [&_input:focus-visible]:outline-2 [&_input:focus-visible]:outline-neutral-900 dark:[&_input:focus-visible]:outline-white [&_textarea:focus-visible]:outline-2 [&_textarea:focus-visible]:outline-neutral-900 dark:[&_textarea:focus-visible]:outline-white"
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <header
        ref={headerRef}
        className="header relative z-30 border-b border-neutral-200 dark:border-neutral-700 bg-white/95 dark:bg-neutral-900/95"
      >
        <div className="header-inner mx-auto flex max-w-[1200px] min-h-20 items-center gap-3 px-5 sm:gap-12 sm:px-7">
          <Link
            href="/"
            className="brand flex items-center gap-3 text-lg font-bold leading-tight whitespace-nowrap [&_small]:block [&_small]:text-[10px] [&_small]:font-medium [&_small]:text-neutral-500 dark:[&_small]:text-neutral-400"
            aria-label={t.brand}
          >
            <span
              className="brand-mark grid size-10 shrink-0 place-items-center text-neutral-900 dark:text-white"
              aria-hidden="true"
            >
              <svg viewBox="0 0 40 40" fill="none" className="size-10">
                <path
                  d="M28.5 9a14 14 0 1 0 0 22"
                  stroke="currentColor"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <path
                  d="M18 20h13m-4-4 4 4-4 4"
                  stroke="currentColor"
                  strokeWidth="2.5"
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
            className="hidden sm:flex sm:w-auto sm:min-w-[290px]"
            items={[
              { value: "password", label: t.password, href: "/" },
              { value: "cipher", label: t.cipher, href: "/ciphers" },
            ]}
          />
          <div className="ms-auto hidden items-center gap-2 sm:flex">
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
          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? t.closeMenu : t.openMenu}
            onClick={() => {
              if (!menuOpen) {
                setMenuVisible(true);
                setMenuOpen(true);
              } else closeMenu();
            }}
            className="ms-auto grid size-11 shrink-0 place-items-center rounded-full bg-neutral-100 text-neutral-900 transition-colors hover:bg-neutral-200 dark:bg-neutral-800 dark:text-white dark:hover:bg-neutral-700 sm:hidden motion-reduce:transition-none"
          >
            <span className="flex w-[18px] flex-col gap-1" aria-hidden="true">
              <span className="menu-line block h-0.5 w-full rounded-full bg-current" />
              <span className="menu-line block h-0.5 w-full rounded-full bg-current" />
            </span>
          </button>
        </div>
        {menuVisible && (
          <div
            ref={menuRef}
            id="mobile-menu"
            inert={!menuOpen}
            className="absolute inset-x-4 top-[calc(100%+8px)] overflow-hidden rounded-[28px] border border-neutral-200 bg-white p-3 shadow-xl dark:border-neutral-700 dark:bg-neutral-900 sm:hidden"
            style={{ opacity: 0 }}
          >
            <nav
              aria-label={t.navigation}
              className="mobile-menu-item grid gap-1"
            >
              <Link
                href="/"
                onClick={closeMenu}
                aria-current={active === "password" ? "page" : undefined}
                className={`rounded-2xl px-4 py-3 text-sm font-semibold ${active === "password" ? "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white" : "text-neutral-600 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800"}`}
              >
                {t.password}
              </Link>
              <Link
                href="/ciphers"
                onClick={closeMenu}
                aria-current={active === "cipher" ? "page" : undefined}
                className={`rounded-2xl px-4 py-3 text-sm font-semibold ${active === "cipher" ? "bg-neutral-100 text-neutral-900 dark:bg-neutral-800 dark:text-white" : "text-neutral-600 hover:bg-neutral-50 dark:text-neutral-300 dark:hover:bg-neutral-800"}`}
              >
                {t.cipher}
              </Link>
            </nav>
            <div className="mobile-menu-item mt-3 flex items-center gap-2 border-t border-neutral-100 pt-3 dark:border-neutral-800">
              <a
                href="https://github.com/ayoub-ben-99/passwordGenerator"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.githubLabel}
                className="grid size-11 place-items-center rounded-full bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-white"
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
                className="grid size-11 place-items-center rounded-full bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-white"
              >
                <Icon name={dark ? "sun" : "moon"} />
              </button>
              <button
                type="button"
                onClick={(event) => {
                  change();
                  animateInteraction(event.currentTarget.querySelector("svg"), {
                    rotate: -20,
                  });
                }}
                lang={lang === "ar" ? "en" : "ar"}
                aria-label={t.switchLanguageLabel}
                className="ms-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-neutral-100 px-4 text-xs font-semibold dark:bg-neutral-800"
              >
                <Icon name="globe" />
                {t.lang}
              </button>
            </div>
          </div>
        )}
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
