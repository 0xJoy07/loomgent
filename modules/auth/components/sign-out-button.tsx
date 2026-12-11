"use client";

import { LoaderCircle, LogOut } from "lucide-react";
import { useFormStatus } from "react-dom";
import { CyberButton } from "@/components/ui/cyber-button";
import { signOut } from "@/modules/auth/actions";

function SubmitButton() {
  const { pending } = useFormStatus();
  const Icon = pending ? LoaderCircle : LogOut;

  return (
    <CyberButton type="submit" disabled={pending} aria-busy={pending}>
      <Icon aria-hidden="true" className={pending ? "size-4 animate-spin motion-reduce:animate-none" : "size-4"} />
      {pending ? "Signing out…" : "Sign out"}
    </CyberButton>
  );
}

export function SignOutButton() {
  return (
    <form action={signOut}>
      <SubmitButton />
    </form>
  );
}
