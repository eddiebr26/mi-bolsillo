import { ReactNode } from "react";

export function AppCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`rounded-3xl bg-white/10 p-5 shadow-lg ${className}`}>{children}</div>;
}
