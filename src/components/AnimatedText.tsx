"use client";
import { useEffect, useRef } from "react";
import { scrambleText } from "@/lib/motion";

/** Accessible static label with a decorative scramble layer. */
export function AnimatedText({
  text,
  duration,
}: {
  text: string;
  duration?: number;
}) {
  const visual = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = visual.current;
    if (!node) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cancel = () => {};
    const play = () => {
      if (document.hidden || preference.matches) {
        node.textContent = text;
        return;
      }
      cancel();
      cancel = scrambleText(
        text,
        (frame) => {
          node.textContent = frame;
        },
        { duration },
      );
    };
    const onPreferenceChange = () => {
      if (preference.matches) {
        cancel();
        node.textContent = text;
      }
    };
    play();
    preference.addEventListener("change", onPreferenceChange);
    return () => {
      preference.removeEventListener("change", onPreferenceChange);
      cancel();
      node.textContent = text;
    };
  }, [text, duration]);
  return (
    <span aria-label={text}>
      <span aria-hidden="true" ref={visual}>
        {text}
      </span>
    </span>
  );
}
