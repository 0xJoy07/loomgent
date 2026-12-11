import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center bg-background px-4 py-16 text-foreground">
      {children}
    </main>
  );
}
