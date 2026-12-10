"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

// Fixed positions keep server and client markup identical and avoid layout shifts.
const fragments = [
  { text: "const key = crypto.getRandomValues(bytes);", top: "9%", left: "3%" },
  { text: "function encrypt(message, key) {", top: "20%", left: "76%" },
  { text: "  return cipher.encode(message);", top: "26%", left: "79%" },
  { text: "// privacy by design", top: "38%", left: "4%" },
  { text: "await subtle.digest('SHA-256', data);", top: "51%", left: "77%" },
  { text: "const entropy = Math.log2(pool);", top: "64%", left: "2%" },
  { text: "if (secure) { protect(data); }", top: "76%", left: "75%" },
  { text: "return { private: true };", top: "89%", left: "5%" },
] as const;

/** Decorative, non-interactive layer shared by both tools. */
export function CodeBackground() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const media = gsap.matchMedia(root);
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const context = gsap.context(() => {
        const lines = gsap.utils.toArray<HTMLElement>("[data-code-line]", root);
        const drift = gsap.to(lines, {
          y: -5,
          duration: 4,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
          stagger: { each: 0.3, from: "random" },
        });
        const onVisibility = () => {
          if (document.hidden) drift.pause();
          else drift.resume();
        };
        document.addEventListener("visibilitychange", onVisibility);
        onVisibility();
        return () =>
          document.removeEventListener("visibilitychange", onVisibility);
      }, root);
      return () => context.revert();
    });

    media.add(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const context = gsap.context(() => {
          const glow = root.querySelector<HTMLElement>("[data-code-glow]");
          const items = gsap.utils.toArray<HTMLElement>(
            "[data-code-fragment]",
            root,
          );
          if (!glow) return;
          const moveGlowX = gsap.quickSetter(glow, "x", "px");
          const moveGlowY = gsap.quickSetter(glow, "y", "px");
          const glowOpacity = gsap.quickTo(glow, "opacity", {
            duration: 0.4,
            ease: "power2.out",
          });
          const offsets = items.map((item) => ({
            item,
            x: gsap.quickTo(item, "x", { duration: 0.8, ease: "power3.out" }),
            y: gsap.quickTo(item, "y", { duration: 0.8, ease: "power3.out" }),
            centerX: 0,
            centerY: 0,
          }));
          const measure = () => {
            for (const offset of offsets) {
              const rect = offset.item.getBoundingClientRect();
              // Subtract any current transform so the cached center stays stable.
              offset.centerX =
                rect.left +
                rect.width / 2 -
                Number(gsap.getProperty(offset.item, "x"));
              offset.centerY =
                rect.top +
                rect.height / 2 -
                Number(gsap.getProperty(offset.item, "y"));
            }
          };
          measure();
          let frame = 0;
          let x = 0;
          let y = 0;
          const onMove = (event: PointerEvent) => {
            if (event.pointerType !== "mouse") return;
            x = event.clientX;
            y = event.clientY;
            if (frame) return;
            frame = requestAnimationFrame(() => {
              frame = 0;
              moveGlowX(x - 160);
              moveGlowY(y - 160);
              glowOpacity(1);
              for (const offset of offsets) {
                const dx = offset.centerX - x;
                const dy = offset.centerY - y;
                const distance = Math.hypot(dx, dy);
                const force =
                  distance < 200
                    ? ((1 - distance / 200) * 14) / Math.max(distance, 1)
                    : 0;
                offset.x(dx * force);
                offset.y(dy * force);
              }
            });
          };
          const reset = () => {
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
            glowOpacity(0);
            for (const offset of offsets) {
              offset.x(0);
              offset.y(0);
            }
          };
          const onVisibility = () => {
            if (document.hidden) reset();
          };
          window.addEventListener("pointermove", onMove, { passive: true });
          window.addEventListener("resize", measure);
          window.addEventListener("blur", reset);
          document.documentElement.addEventListener("pointerleave", reset);
          document.addEventListener("visibilitychange", onVisibility);
          return () => {
            if (frame) cancelAnimationFrame(frame);
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("resize", measure);
            window.removeEventListener("blur", reset);
            document.documentElement.removeEventListener("pointerleave", reset);
            document.removeEventListener("visibilitychange", onVisibility);
          };
        }, root);
        return () => context.revert();
      },
    );
    return () => media.revert();
  }, []);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      dir="ltr"
    >
      <div
        data-code-glow
        className="absolute left-0 top-0 size-80 rounded-full opacity-0"
        style={{
          background:
            "radial-gradient(circle, var(--code-glow) 0%, transparent 70%)",
        }}
      />
      {fragments.map((fragment, index) => (
        <div
          key={fragment.text}
          data-code-fragment
          className={`absolute whitespace-nowrap font-mono text-[10px] leading-none text-ink-muted opacity-[0.12] sm:text-xs ${index % 2 ? "max-sm:hidden" : ""}`}
          style={{ top: fragment.top, left: fragment.left }}
        >
          <span data-code-line className="block">
            {fragment.text}
          </span>
        </div>
      ))}
    </div>
  );
}
