"use client";

import { useEffect, useRef, type ComponentProps, type ReactNode } from "react";
import gsap from "gsap";

type Props = Omit<ComponentProps<"button">, "className"> & {
  endAdornment?: ReactNode;
};

/** Primary action with optional mouse-only magnetic feedback. */
export function PrimaryButton({ children, endAdornment, ...props }: Props) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const contentRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const button = buttonRef.current;
    const content = contentRef.current;
    if (!button || !content) return;
    const media = gsap.matchMedia(button);
    media.add(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        const context = gsap.context(() => {
          const xTo = gsap.quickTo(button, "x", {
            duration: 0.45,
            ease: "power3.out",
          });
          const yTo = gsap.quickTo(button, "y", {
            duration: 0.45,
            ease: "power3.out",
          });
          const scaleTo = gsap.quickTo(button, "scale", {
            duration: 0.25,
            ease: "power2.out",
          });
          const contentX = gsap.quickTo(content, "x", {
            duration: 0.45,
            ease: "power3.out",
          });
          const contentY = gsap.quickTo(content, "y", {
            duration: 0.45,
            ease: "power3.out",
          });
          let visible = false;
          let near = false;
          let frame = 0;
          let pointerX = 0;
          let pointerY = 0;
          const reset = () => {
            if (frame) cancelAnimationFrame(frame);
            frame = 0;
            near = false;
            xTo(0);
            yTo(0);
            contentX(0);
            contentY(0);
            scaleTo(1);
          };
          const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            if (!visible) reset();
          });
          observer.observe(button);
          const onMove = (event: PointerEvent) => {
            if (event.pointerType !== "mouse" || !visible || document.hidden)
              return;
            pointerX = event.clientX;
            pointerY = event.clientY;
            if (frame) return;
            frame = requestAnimationFrame(() => {
              frame = 0;
              const openDialog = document.querySelector("dialog[open]");
              if (
                button.disabled ||
                (openDialog && !openDialog.contains(button))
              ) {
                if (near) reset();
                return;
              }
              const rect = button.getBoundingClientRect();
              const dx =
                pointerX -
                (rect.left +
                  rect.width / 2 -
                  Number(gsap.getProperty(button, "x")));
              const dy =
                pointerY -
                (rect.top +
                  rect.height / 2 -
                  Number(gsap.getProperty(button, "y")));
              const inRange =
                Math.abs(dx) < rect.width / 2 + 32 &&
                Math.abs(dy) < rect.height / 2 + 32;
              if (!inRange) {
                if (near) reset();
                return;
              }
              near = true;
              xTo(Math.max(-8, Math.min(8, dx * 0.08)));
              yTo(Math.max(-5, Math.min(5, dy * 0.1)));
              contentX(Math.max(-4, Math.min(4, dx * 0.04)));
              contentY(Math.max(-3, Math.min(3, dy * 0.05)));
              scaleTo(1.01);
            });
          };
          const onDown = (event: PointerEvent) => {
            if (event.pointerType === "mouse" && !button.disabled)
              scaleTo(0.98);
          };
          const onUp = (event: PointerEvent) => {
            if (event.pointerType === "mouse")
              scaleTo(near && !button.disabled ? 1.01 : 1);
          };
          const onVisibility = () => {
            if (document.hidden) reset();
          };
          window.addEventListener("pointermove", onMove, { passive: true });
          window.addEventListener("pointerup", onUp);
          window.addEventListener("blur", reset);
          window.addEventListener("scroll", reset, { passive: true });
          document.documentElement.addEventListener("pointerleave", reset);
          document.addEventListener("visibilitychange", onVisibility);
          button.addEventListener("pointerdown", onDown);
          return () => {
            if (frame) cancelAnimationFrame(frame);
            observer.disconnect();
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
            window.removeEventListener("blur", reset);
            window.removeEventListener("scroll", reset);
            document.documentElement.removeEventListener("pointerleave", reset);
            document.removeEventListener("visibilitychange", onVisibility);
            button.removeEventListener("pointerdown", onDown);
          };
        }, button);
        return () => context.revert();
      },
    );
    return () => media.revert();
  }, []);

  return (
    <button
      {...props}
      ref={buttonRef}
      className="primary-button relative mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-ink-main bg-ink-main px-5 py-3 text-sm font-semibold text-surface transition-[background-color,box-shadow] hover:bg-primary-hover hover:shadow-lg disabled:opacity-50 motion-reduce:transition-none"
    >
      <span
        ref={contentRef}
        className="inline-flex items-center justify-center gap-2"
      >
        {children}
      </span>
      {endAdornment}
    </button>
  );
}
