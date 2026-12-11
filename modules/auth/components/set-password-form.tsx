"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { CyberButton } from "@/components/ui/cyber-button";
import { setPassword, type SetPasswordState } from "../actions/set-password";

const initialState: SetPasswordState = { error: "", success: false };

export function SetPasswordForm({ hasPassword }: { hasPassword: boolean }) {
  const [state, action, pending] = useActionState(setPassword, initialState);
  const changing = hasPassword;

  return (
    <form action={action} className="space-y-4">
      {changing && (
        <div className="space-y-2">
          <label htmlFor="current-password" className="text-sm font-medium">Current password</label>
          <Input id="current-password" name="currentPassword" type="password" autoComplete="current-password" required disabled={pending} />
        </div>
      )}
      <div className="space-y-2">
        <label htmlFor="new-password" className="text-sm font-medium">{changing ? "New password" : "Password"}</label>
        <Input id="new-password" name="password" type="password" autoComplete="new-password" required minLength={12} maxLength={128} disabled={pending} aria-describedby="set-password-help" />
        <p id="set-password-help" className="text-xs text-muted-foreground">Use 12–128 characters.</p>
      </div>
      <div className="space-y-2">
        <label htmlFor="confirm-password" className="text-sm font-medium">Confirm password</label>
        <Input id="confirm-password" name="confirmPassword" type="password" autoComplete="new-password" required minLength={12} maxLength={128} disabled={pending} />
      </div>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-emerald-600 dark:text-emerald-400">Password saved. You can now sign in with your email and this password.</p>}
      <div className="flex justify-center py-2">
        <CyberButton type="submit" disabled={pending} aria-busy={pending}>
          {pending ? "Saving…" : changing ? "Change password" : "Set password"}
        </CyberButton>
      </div>
    </form>
  );
}
