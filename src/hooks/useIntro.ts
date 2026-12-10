"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";

export function useIntro(ref: RefObject<HTMLDivElement | null>) {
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
