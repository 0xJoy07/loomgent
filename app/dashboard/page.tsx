import { ModeToggle } from "@/components/ui/mode-toggle";
import { Suspense } from "react";
import { requireAuth } from "@/modules/auth/actions";
import { SignOutButton } from "@/modules/auth/components/sign-out-button";
import { SetPasswordForm } from "@/modules/auth/components/set-password-form";
import { hasPassword } from "@/modules/auth/lib/credentials";
import Image from "next/image";

async function AuthenticatedDashboard() {
  const user = await requireAuth();
  const passwordEnabled = await hasPassword(user.id);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 bg-background px-4 py-16 text-foreground">
      <h1>
      {user.image && (
          <Image
            src={user.image}
            alt={user.name ?? "User avatar"}
            width={100}
            height={100}
            className="rounded-full"
          />
        )}
      </h1>
      <h1 className="flex items-center justify-center gap-3 text-center text-2xl font-semibold">
        Welcome,
        {user.name}
      </h1>
      {/* <h1 className="text-center text-2xl font-semibold">Welcome, {user.image} , {user.name}</h1> */}
      <SignOutButton />
      <section className="w-full max-w-sm space-y-3 rounded-lg border border-border p-4">
        <h2 className="text-sm font-semibold">Password sign-in</h2>
        <p className="text-xs text-muted-foreground">
          {passwordEnabled
            ? "This account can sign in with its email and password."
            : "This account signs in with GitHub. Set a password to also sign in with your email and password."}
        </p>
        <SetPasswordForm key={passwordEnabled ? "change" : "set"} hasPassword={passwordEnabled} />
      </section>
      <ModeToggle />
    </main>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<p role="status" className="m-auto p-6 text-sm text-muted-foreground">Loading…</p>}>
      <AuthenticatedDashboard />
    </Suspense>
  );
}
