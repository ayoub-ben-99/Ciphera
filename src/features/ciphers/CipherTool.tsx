"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ciphers, type Cipher } from "./ciphers";
import { CipherArtwork } from "./CipherArtwork";
import { CipherDialog } from "./CipherDialog";
import { Icon } from "@/components/Icon";
import { PageHeading } from "@/components/PageHeading";
import { animateInteraction } from "@/lib/motion";
import { SegmentedControl } from "@/components/SegmentedControl";
import { Shell } from "@/components/Shell";
import { useIntro } from "@/hooks/useIntro";
import { useLang, useCipherTranslations } from "@/i18n/LocaleProvider";

export function CipherTool() {
  const { lang, t, change } = useLang();
  const cipherTranslations = useCipherTranslations();
  const root = useRef<HTMLDivElement>(null);
  useIntro(root);
  const [selected, setSelected] = useState<Cipher | null>(null);
  const [filter, setFilter] = useState("all");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [showFavorites, setShowFavorites] = useState(false);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("athar-favorites") || "[]");
      if (Array.isArray(saved))
        setFavorites(
          saved.filter(
            (id): id is string =>
              typeof id === "string" && ciphers.some((c) => c.id === id),
          ),
        );
    } catch {
      /* Ignore invalid or unavailable storage. */
    }
  }, []);
  function toggleFavorite(id: string) {
    const next = favorites.includes(id)
      ? favorites.filter((item) => item !== id)
      : [...favorites, id];
    setFavorites(next);
    try {
      localStorage.setItem("athar-favorites", JSON.stringify(next));
    } catch {
      /* Keep the current session usable. */
    }
  }
  const visibleCiphers = ciphers.filter(
    (c) =>
      (filter === "all" || c.kind === filter) &&
      (!showFavorites || favorites.includes(c.id)),
  );
  const visibleFavoritesKey = showFavorites ? favorites.join(",") : "";
  useEffect(() => {
    if (
      !root.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const cards = root.current.querySelectorAll(".cipher-card");
    gsap.fromTo(
      cards,
      { opacity: 0, y: 16 },
      { opacity: 1, y: 0, duration: 0.45, stagger: 0.045, ease: "power3.out" },
    );
    return () => {
      gsap.killTweensOf(cards);
    };
  }, [filter, showFavorites, visibleFavoritesKey]);
  const info = selected ? cipherTranslations[selected.id] : null;
  return (
    <Shell active="cipher" lang={lang} t={t} change={change}>
      <div
        className="page cipher-page mx-auto w-[calc(100%-40px)] max-w-[1120px] py-11 sm:w-[calc(100%-56px)] sm:py-16 lg:pt-[76px] lg:pb-24"
        ref={root}
      >
        <PageHeading
          number="02"
          section={t.cipher}
          title={t.introCipher}
          description={t.cipherDesc}
        />
        <section>
          <div className="collection-heading reveal mb-6 flex flex-col items-start justify-between gap-5 md:flex-row md:items-end [&_h2]:text-xl [&_h2]:font-semibold [&_p]:text-sm [&_p]:text-ink-muted">
            <div>
              <h2>{t.collection}</h2>
              <p>{t.collectionDesc}</p>
            </div>
            <div className="flex w-full flex-wrap items-center gap-2 md:w-auto">
              <SegmentedControl
                label={t.collection}
                value={filter}
                className="w-full sm:w-auto [&_[data-segment]]:min-w-max [&_[data-segment]]:px-2.5"
                items={(["all", "historical", "modern", "hash"] as const).map(
                  (id) => ({ value: id, label: t[id] }),
                )}
                onChange={setFilter}
              />
              <button
                type="button"
                onClick={() => setShowFavorites(!showFavorites)}
                aria-pressed={showFavorites}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-contrast ${showFavorites ? "bg-contrast text-surface" : "bg-surface-muted text-ink-control-strong hover:bg-border"}`}
              >
                <Icon name="heart" />
                {t.favorites}
                <span className="text-xs opacity-70">{favorites.length}</span>
              </button>
            </div>
          </div>
          <div className="cipher-grid grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {visibleCiphers.map((c) => (
              <article key={c.id} className="relative">
                <button
                  className={`cipher-card group relative flex w-full min-h-[240px] flex-col items-start overflow-hidden rounded-[20px] border bg-surface text-start text-ink-main shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none sm:min-h-[275px] ${selected?.id === c.id ? "border-ink-control ring-2 ring-inset ring-ink-main" : "border-border"}`}
                  onClick={() => setSelected(c)}
                  onPointerEnter={(e) => {
                    if (
                      e.pointerType === "mouse" &&
                      !window.matchMedia("(prefers-reduced-motion: reduce)")
                        .matches
                    ) {
                      gsap.to(e.currentTarget.querySelector(".art-center"), {
                        scale: 1.12,
                        rotation: 8,
                        transformOrigin: "110px 70px",
                        duration: 0.6,
                        ease: "back.out(1.5)",
                      });
                    }
                  }}
                  onPointerLeave={(e) => {
                    gsap.to(e.currentTarget.querySelector(".art-center"), {
                      scale: 1,
                      rotation: 0,
                      duration: 0.5,
                      ease: "power3.out",
                    });
                  }}
                  aria-pressed={selected?.id === c.id}
                >
                  <div className="card-visual relative flex h-[110px] w-full items-center justify-center overflow-hidden bg-surface-art-card text-ink-art sm:h-[130px]">
                    <CipherArtwork id={c.id} />
                    <span className="card-type absolute start-3 top-3 z-10 rounded-full bg-surface-control/90 px-2.5 py-1 text-[11px] text-ink-secondary">
                      {t[c.kind]}
                    </span>
                  </div>
                  <span
                    className="card-name mx-4 mt-4 text-start font-sans text-sm font-semibold sm:text-base"
                    dir="ltr"
                  >
                    {c.name}
                  </span>
                  <span className="card-year mx-4 mt-1 text-xs text-ink-muted">
                    {cipherTranslations[c.id].year}
                  </span>
                  <span className="card-link mx-4 mt-auto flex items-center gap-2 pt-4 pb-5 text-xs font-semibold text-contrast-soft rtl:[&_svg]:scale-x-[-1]">
                    {t.explore} <Icon name="arrow" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={(event) => {
                    toggleFavorite(c.id);
                    animateInteraction(
                      event.currentTarget.querySelector("svg"),
                      { rotate: -12 },
                    );
                  }}
                  aria-pressed={favorites.includes(c.id)}
                  aria-label={`${favorites.includes(c.id) ? t.removeFavorite : t.addFavorite}: ${c.name}`}
                  title={
                    favorites.includes(c.id) ? t.removeFavorite : t.addFavorite
                  }
                  className={`absolute end-3 top-3 z-10 grid size-10 place-items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-contrast ${favorites.includes(c.id) ? "text-contrast" : "text-ink-control-strong hover:text-contrast"}`}
                >
                  <Icon name={favorites.includes(c.id) ? "heart-fill" : "heart"} />
                </button>
              </article>
            ))}
          </div>
          {visibleCiphers.length === 0 && (
            <p
              className="rounded-2xl bg-surface-empty p-8 text-center text-sm text-ink-secondary"
              role="status"
            >
              {t.emptyFavorites}
            </p>
          )}
          {selected && info && (
            <CipherDialog
              selected={selected}
              info={info}
              t={t}
              onClose={() => setSelected(null)}
              isFavorite={favorites.includes(selected.id)}
              onToggleFavorite={() => toggleFavorite(selected.id)}
            />
          )}
        </section>
      </div>
    </Shell>
  );
}
