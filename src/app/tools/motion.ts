import gsap from "gsap";

/** Animate only deliberate interactions and honor the system motion preference. */
export function animateInteraction(
  element: Element | null,
  options: { rotate?: number } = {},
) {
  if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches)
    return;
  gsap.killTweensOf(element);
  gsap.fromTo(
    element,
    { scale: 0.86, rotation: options.rotate ?? 0 },
    {
      scale: 1,
      rotation: 0,
      duration: 0.5,
      ease: "back.out(2)",
      clearProps: "transform",
    },
  );
}
