import type { ComponentProps } from "react";

export function PrimaryButton(
  props: Omit<ComponentProps<"button">, "className">,
) {
  return (
    <button
      {...props}
      className="primary-button relative mt-5 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full border border-neutral-800 bg-neutral-800 dark:bg-neutral-100 dark:border-neutral-100 px-5 py-3 text-sm font-semibold text-white dark:text-neutral-900 dark:hover:bg-white transition hover:bg-neutral-700 hover:shadow-lg disabled:opacity-50 motion-reduce:transition-none"
    />
  );
}
