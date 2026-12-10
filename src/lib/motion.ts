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

/** Scramble a visual string before resolving it. Never changes the underlying value. */
export function scrambleText(
  text: string,
  update: (frame: string) => void,
  options: { masked?: boolean; duration?: number } = {},
): () => void {
  const characters = Array.from(text);
  const finalText = options.masked
    ? characters.map((character) => (character === " " ? " " : "*"))
    : characters;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update(finalText.join(""));
    return () => {};
  }
  const symbols = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789@#$%&*";
  const animation = { progress: 0 };
  update(
    characters.map((character) => (character === " " ? " " : "*")).join(""),
  );
  const tween = gsap.to(animation, {
    progress: 1,
    duration: options.duration ?? 0.85,
    ease: "none",
    onUpdate: () => {
      const settled = Math.floor(animation.progress * characters.length);
      update(
        characters
          .map((character, index) => {
            if (/\s/.test(character)) return character;
            return index < settled
              ? finalText[index]
              : Math.random() < 0.5
                ? "*"
                : symbols[Math.floor(Math.random() * symbols.length)];
          })
          .join(""),
      );
    },
    onComplete: () => update(finalText.join("")),
  });
  return () => tween.kill();
}
