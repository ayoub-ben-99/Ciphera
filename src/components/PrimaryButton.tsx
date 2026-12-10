import type { ComponentProps } from "react";

export function PrimaryButton(
  props: Omit<ComponentProps<"button">, "className">,
) {
  return (
    <button
      {...props}
      className="primary-button relative mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-ink-main bg-ink-main px-5 py-3 text-sm font-semibold text-surface transition hover:bg-primary-hover hover:shadow-lg disabled:opacity-50 motion-reduce:transition-none"
    />
  );
}
