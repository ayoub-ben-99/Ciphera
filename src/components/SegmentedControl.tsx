"use client";

import { useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import gsap from "gsap";

type Item = { value: string; label: string; href?: string; disabled?: boolean };
type Props = {
  items: Item[];
  value: string;
  label: string;
  onChange?: (value: string) => void;
  navigation?: boolean;
  className?: string;
};

const SLIDE_DURATION = 0.28;
const SLIDE_EASE = "power2.inOut";

/** Shared animated indicator for navigation and in-page segmented controls. */
export function SegmentedControl({
  items,
  value,
  label,
  onChange,
  navigation = false,
  className = "",
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const previousActiveRef = useRef<HTMLElement | null>(null);
  const initialized = useRef(false);
  const router = useRouter();

  /** Slide the indicator so it sits under `element`. */
  function moveIndicator(
    element: HTMLElement,
    animate: boolean,
    onComplete?: () => void,
  ) {
    const container = containerRef.current;
    const indicator = indicatorRef.current;
    if (!container || !indicator) {
      onComplete?.();
      return;
    }
    const parent = container.getBoundingClientRect();
    const rect = element.getBoundingClientRect();
    const target = {
      x: rect.left - parent.left,
      y: rect.top - parent.top,
      width: rect.width,
      height: rect.height,
      opacity: 1,
    };
    gsap.killTweensOf(indicator);
    if (
      animate &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      gsap.to(indicator, {
        ...target,
        duration: SLIDE_DURATION,
        ease: SLIDE_EASE,
        onComplete,
      });
    } else {
      gsap.set(indicator, target);
      onComplete?.();
    }
  }

  /**
   * Glide the label colors from one active state to another, in step with the
   * indicator, so text never sits on a same-colored pill or background.
   * When `persist` is false the inline colors are cleared afterwards so the
   * theme tokens (and theme switches) stay in charge.
   */
  function syncLabelColors(
    from: HTMLElement | null,
    to: HTMLElement,
    animate: boolean,
    persist = false,
  ) {
    const container = containerRef.current;
    if (!container) return;
    const segments = Array.from(
      container.querySelectorAll<HTMLElement>("[data-segment]"),
    );
    // `text-surface` resolves to --surface; inactive labels inherit the
    // container color (text-ink-main).
    const surfaceColor = getComputedStyle(document.documentElement)
      .getPropertyValue("--surface")
      .trim();
    const defaultColor = getComputedStyle(container).color;
    const colorOf = (active: boolean) => (active ? surfaceColor : defaultColor);
    const tweening =
      animate && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gsap.killTweensOf(segments);
    for (const segment of segments) {
      const fromColor = colorOf(segment === from);
      const toColor = colorOf(segment === to);
      if (tweening && fromColor !== toColor) {
        gsap.fromTo(
          segment,
          { color: fromColor },
          {
            color: toColor,
            duration: SLIDE_DURATION,
            ease: SLIDE_EASE,
            ...(persist ? {} : { clearProps: "color" }),
          },
        );
      } else {
        gsap.set(segment, { clearProps: "color" });
      }
    }
  }

  const itemLabels = items.map((item) => item.label).join("\u0000");

  useLayoutEffect(() => {
    const indicator = indicatorRef.current;
    const container = containerRef.current;
    if (!container) return;
    const current = container.querySelector<HTMLElement>(
      '[data-active="true"]',
    );
    if (!current) return;
    moveIndicator(current, initialized.current);
    syncLabelColors(previousActiveRef.current, current, initialized.current);
    previousActiveRef.current = current;
    initialized.current = true;
    const getSizes = () =>
      [container, ...container.querySelectorAll<HTMLElement>("[data-segment]")]
        .map((element) => `${element.clientWidth}:${element.clientHeight}`)
        .join("|");
    let previousSizes = getSizes();
    const observer = new ResizeObserver(() => {
      const sizes = getSizes();
      if (sizes === previousSizes) return;
      previousSizes = sizes;
      const active = container.querySelector<HTMLElement>(
        '[data-active="true"]',
      );
      // A resize only repositions the indicator; label colors follow `value`.
      if (active) moveIndicator(active, false);
    });
    observer.observe(container);
    for (const child of container.querySelectorAll<HTMLElement>(
      "[data-segment]",
    ))
      observer.observe(child);
    return () => {
      observer.disconnect();
      if (indicator) gsap.killTweensOf(indicator);
      gsap.killTweensOf(container.querySelectorAll("[data-segment]"));
    };
  }, [value, itemLabels]);

  function handleLink(event: React.MouseEvent<HTMLAnchorElement>, item: Item) {
    if (
      !item.href ||
      item.value === value ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    event.preventDefault();
    // Glide the indicator and the label colors together toward the clicked
    // item, then navigate. The colors persist until the page swaps.
    moveIndicator(event.currentTarget, true, () => router.push(item.href!));
    syncLabelColors(previousActiveRef.current, event.currentTarget, true, true);
  }

  const itemClass =
    "relative z-10 flex min-h-11 min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-contrast disabled:cursor-not-allowed disabled:opacity-40";
  return (
    <div
      ref={containerRef}
      role={navigation ? "navigation" : "group"}
      aria-label={label}
      className={`relative flex gap-1 rounded-full bg-surface-control p-1 ${className}`}
    >
      <span
        ref={indicatorRef}
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 rounded-full opacity-0 shadow-sm bg-contrast`}
      />
      {items.map((item) =>
        item.href ? (
          <Link
            key={item.value}
            href={item.href}
            data-segment
            data-active={item.value === value}
            aria-current={item.value === value ? "page" : undefined}
            onClick={(event) => handleLink(event, item)}
            className={`${itemClass} ${item.value === value && "text-surface"}`}
          >
            {item.label}
          </Link>
        ) : (
          <button
            key={item.value}
            type="button"
            data-segment
            data-active={item.value === value}
            aria-pressed={item.value === value}
            disabled={item.disabled}
            onClick={() => onChange?.(item.value)}
            className={`${itemClass} ${item.value === value && "text-surface"}`}
          >
            {item.label}
          </button>
        ),
      )}
    </div>
  );
}
