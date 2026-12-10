import type { ReactNode } from "react";

export function StatusMessage({ children }: { children: ReactNode }) {
  return (
    <p
      className="status mt-2 min-h-5 text-xs text-neutral-600 dark:text-neutral-300"
      role="status"
    >
      {children}
    </p>
  );
}
