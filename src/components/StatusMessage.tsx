import type { ReactNode } from "react";

export function StatusMessage({ children }: { children: ReactNode }) {
  return (
    <p
      className="status mt-2 min-h-5 text-xs text-ink-secondary"
      role="status"
    >
      {children}
    </p>
  );
}
