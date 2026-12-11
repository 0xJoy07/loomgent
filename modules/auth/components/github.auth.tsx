"use client";

import { LoaderCircle } from "lucide-react";
import { HugeiconsIcon } from "@hugeicons/react";
import { GithubIcon } from "@hugeicons/core-free-icons";
import { useFormStatus } from "react-dom";

import { CyberButton } from "@/components/ui/cyber-button";
import { signIn } from "@/modules/auth/actions";

const signInWithGitHub = signIn.bind(null, "github");

// Keep this inside the form so useFormStatus can track its submission.
function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <CyberButton type="submit" disabled={pending} aria-busy={pending} className="w-64 max-w-full px-4 tracking-widest">
      {pending ? (
        <LoaderCircle aria-hidden="true" className="size-4 animate-spin motion-reduce:animate-none" />
      ) : (
        <HugeiconsIcon icon={GithubIcon} aria-hidden="true" className="size-4 shrink-0" />
      )}
      {pending ? "Connecting…" : "Sign in with GitHub"}
    </CyberButton>
  );
}

export function GitHubAuth() {
  return (
    <form action={signInWithGitHub} className="flex justify-center">
      <SubmitButton />
    </form>
  );
}

