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
  darkActive?: boolean;
  className?: string;
};

/** Shared animated indicator for navigation and in-page segmented controls. */
export function SegmentedControl({
  items,
  value,
  label,
  onChange,
  navigation = false,
  darkActive = false,
  className = "",
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const indicatorRef = useRef<HTMLSpanElement>(null);
  const initialized = useRef(false);
  const router = useRouter();

  function moveTo(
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
        duration: 0.28,
        ease: "power2.inOut",
        onComplete,
      });
    } else {
      gsap.set(indicator, target);
      onComplete?.();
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
    moveTo(current, initialized.current);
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
      if (active) moveTo(active, false);
    });
    observer.observe(container);
    for (const child of container.querySelectorAll<HTMLElement>(
      "[data-segment]",
    ))
      observer.observe(child);
    return () => {
      observer.disconnect();
      if (indicator) gsap.killTweensOf(indicator);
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
    moveTo(event.currentTarget, true, () => router.push(item.href!));
  }

  const itemClass =
    "relative z-10 flex min-h-11 min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-full px-3 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900 dark:focus-visible:outline-white disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none";
  return (
    <div
      ref={containerRef}
      role={navigation ? "navigation" : "group"}
      aria-label={label}
      className={`relative flex gap-1 rounded-full bg-neutral-100 dark:bg-neutral-800 p-1 ${className}`}
    >
      <span
        ref={indicatorRef}
        aria-hidden="true"
        className={`pointer-events-none absolute left-0 top-0 rounded-full opacity-0 shadow-sm ${darkActive ? "bg-neutral-900 dark:bg-white" : "bg-white dark:bg-neutral-700"}`}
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
            className={`${itemClass} ${item.value === value ? (darkActive ? "text-white dark:text-neutral-900" : "text-neutral-900 dark:text-neutral-100") : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"}`}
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
            className={`${itemClass} ${item.value === value ? (darkActive ? "text-white dark:text-neutral-900" : "text-neutral-900 dark:text-neutral-100") : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"}`}
          >
            {item.label}
          </button>
        ),
      )}
    </div>
  );
}
