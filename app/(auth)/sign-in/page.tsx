import type { Metadata } from "next";
import { Suspense } from "react";
import { requireUnauth } from "@/modules/auth/actions";
import { SignInForm } from "@/modules/auth/components/sign-in-form";

export const metadata: Metadata = { title: "Sign in | Agent Builder" };

type SignInPageProps = {
  searchParams: Promise<{ error?: string | string[] }>;
};

async function GuestSignIn({ searchParams }: SignInPageProps) {
  await requireUnauth();
  const params = await searchParams;
  const error = typeof params.error === "string" ? params.error : undefined;
  return <SignInForm error={error} />;
}

export default function SignInPage({ searchParams }: SignInPageProps) {
  return (
    <Suspense fallback={<p role="status" className="text-sm text-muted-foreground">Loading…</p>}>
      <GuestSignIn searchParams={searchParams} />
    </Suspense>
  );
}
