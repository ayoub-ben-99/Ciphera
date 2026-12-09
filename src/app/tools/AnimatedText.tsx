"use client";
import { useEffect, useRef } from "react";
import { scrambleText } from "./motion";

/** Accessible static label with a decorative scramble layer. */
export function AnimatedText({
  text,
  interval,
}: {
  text: string;
  interval?: number;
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
      cancel = scrambleText(text, (frame) => {
        node.textContent = frame;
      });
    };
    const onPreferenceChange = () => {
      if (preference.matches) {
        cancel();
        node.textContent = text;
      }
    };
    play();
    preference.addEventListener("change", onPreferenceChange);
    const timer = interval ? window.setInterval(play, interval) : undefined;
    return () => {
      if (timer !== undefined) window.clearInterval(timer);
      preference.removeEventListener("change", onPreferenceChange);
      cancel();
      node.textContent = text;
    };
  }, [text, interval]);
  return (
    <span aria-label={text}>
      <span aria-hidden="true" ref={visual}>
        {text}
      </span>
    </span>
  );
}
