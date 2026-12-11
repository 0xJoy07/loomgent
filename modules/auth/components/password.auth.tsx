"use client";

import { useActionState, useState } from "react";
import { Input } from "@/components/ui/input";
import { CyberButton } from "@/components/ui/cyber-button";
import { passwordAuth } from "../actions/password";

function PasswordForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const [state, action, pending] = useActionState(passwordAuth.bind(null, mode), { error: "" });
  const isSignUp = mode === "sign-up";

  return (
    <form action={action} className="space-y-4">
      {isSignUp && (
        <div className="space-y-2">
          <label htmlFor="auth-name" className="text-sm font-medium">Name</label>
          <Input id="auth-name" name="name" autoComplete="name" required maxLength={100} disabled={pending} />
        </div>
      )}
      <div className="space-y-2">
        <label htmlFor="auth-email" className="text-sm font-medium">Email</label>
        <Input id="auth-email" name="email" type="email" autoComplete="email" required maxLength={254} disabled={pending} />
      </div>
      <div className="space-y-2">
        <label htmlFor="auth-password" className="text-sm font-medium">Password</label>
        <Input id="auth-password" name="password" type="password" autoComplete={isSignUp ? "new-password" : "current-password"} required minLength={12} maxLength={128} disabled={pending} aria-describedby="password-help" />
        <p id="password-help" className="text-xs text-muted-foreground">Use 12–128 characters.</p>
      </div>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      <div className="flex justify-center py-5">
        <CyberButton type="submit" disabled={pending} aria-busy={pending}>
          {pending ? "Please wait…" : isSignUp ? "Create account" : "Sign in"}
        </CyberButton>
      </div>
    </form>
  );
}

export function PasswordAuth() {
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  return (
    <div className="space-y-4">
      <PasswordForm key={mode} mode={mode} />
      <button type="button" className="w-full rounded text-sm text-muted-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-ring" onClick={() => setMode(mode === "sign-in" ? "sign-up" : "sign-in")}>
        {mode === "sign-in" ? "New here? Create an account" : "Already have an account? Sign in"}
      </button>
    </div>
  );
}
