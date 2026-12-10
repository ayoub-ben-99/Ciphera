"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { SegmentedControl } from "./SegmentedControl";
import { CodeBackground } from "./CodeBackground";
import gsap from "gsap";
import { Icon } from "./Icon";
import { animateInteraction } from "@/lib/motion";
import type { UIStrings } from "@/i18n/LocaleProvider";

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
      className="workspace relative isolate min-h-screen flex flex-col bg-canvas text-ink-main text-[15px] leading-relaxed [&_button]:cursor-pointer [&_a]:cursor-pointer [&_button:disabled]:opacity-50 [&_button:disabled]:cursor-not-allowed [&_button:focus-visible]:outline-2 [&_button:focus-visible]:outline-offset-2 [&_button:focus-visible]:outline-contrast [&_a:focus-visible]:outline-2 [&_a:focus-visible]:outline-contrast [&_input:focus-visible]:outline-2 [&_input:focus-visible]:outline-contrast [&_textarea:focus-visible]:outline-2 [&_textarea:focus-visible]:outline-contrast"
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <CodeBackground />
      <header ref={headerRef} className="header relative z-30">
        <div className="header-inner mx-auto flex max-w-[1200px] min-h-20 items-center gap-3 px-5 sm:gap-12 sm:px-7">
          <Link
            href="/"
            className="brand flex items-center gap-3 text-lg font-bold leading-tight whitespace-nowrap [&_small]:block [&_small]:text-[10px] [&_small]:font-medium [&_small]:text-ink-muted"
            aria-label={t.brand}
          >
            <span
              className="brand-mark grid size-10 shrink-0 place-items-center text-contrast"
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
              className="grid size-[42px] place-items-center rounded-full text-ink-main transition-colors hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-contrast motion-reduce:transition-none"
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
              className="grid size-[42px] place-items-center rounded-full text-ink-main hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-contrast"
            >
              <Icon name={dark ? "sun" : "moon"} />
            </button>
            <button
              className="language inline-flex min-h-[42px] items-center gap-2 rounded-full border border-border bg-surface px-4 text-xs font-semibold transition-colors hover:bg-surface-muted motion-reduce:transition-none"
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
            className="ms-auto grid size-11 shrink-0 place-items-center rounded-full bg-surface-muted text-contrast transition-colors hover:bg-border sm:hidden motion-reduce:transition-none"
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
            className="absolute inset-x-4 top-[calc(100%+8px)] overflow-hidden rounded-[28px] border border-border bg-surface p-3 shadow-xl sm:hidden"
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
                className={`rounded-2xl px-4 py-3 text-sm font-semibold ${active === "password" ? "bg-surface-muted text-contrast" : "text-ink-secondary hover:bg-surface-subtle"}`}
              >
                {t.password}
              </Link>
              <Link
                href="/ciphers"
                onClick={closeMenu}
                aria-current={active === "cipher" ? "page" : undefined}
                className={`rounded-2xl px-4 py-3 text-sm font-semibold ${active === "cipher" ? "bg-surface-muted text-contrast" : "text-ink-secondary hover:bg-surface-subtle"}`}
              >
                {t.cipher}
              </Link>
            </nav>
            <div className="mobile-menu-item mt-3 flex items-center gap-2 border-t border-surface-muted pt-3">
              <a
                href="https://github.com/ayoub-ben-99/passwordGenerator"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.githubLabel}
                className="grid size-11 place-items-center rounded-full bg-surface-muted text-icon"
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
                className="grid size-11 place-items-center rounded-full bg-surface-muted text-icon"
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
                className="ms-auto inline-flex min-h-11 items-center gap-2 rounded-full bg-surface-muted px-4 text-xs font-semibold"
              >
                <Icon name="globe" />
                {t.lang}
              </button>
            </div>
          </div>
        )}
      </header>
      <main className="relative z-10">{children}</main>
      <footer className="footer relative z-10 mx-auto mt-auto flex w-[calc(100%-40px)] max-w-[1120px] flex-col gap-1 border-t border-border py-6 text-xs text-ink-muted sm:w-[calc(100%-56px)] sm:flex-row sm:justify-between">
        <span>© 2026 {t.brand}</span>
        <span>{t.footer}</span>
      </footer>
    </div>
  );
}
