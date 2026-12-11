"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { blacklistToken } from "../lib/blacklisting-tokens";
import { getCurrentUser } from "../lib/current-user";
import { JWT_COOKIE_NAME } from "../lib/jwt";

export async function signIn(provider: "github") {
  // Server action arguments can come from the browser; validate at runtime too.
  if (provider !== "github") {
    redirect("/sign-in?error=invalid_provider");
  }

  let url: string | undefined;
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(JWT_COOKIE_NAME)?.value;
    if (token) await blacklistToken(token);
    cookieStore.delete(JWT_COOKIE_NAME);
    const result = await auth.api.signInSocial({
      headers: await headers(),
      body: {
        provider,
        callbackURL: "/dashboard",
        errorCallbackURL: "/sign-in",
        disableRedirect: true,
      },
    });
    url = result.url;
  } catch {
    redirect("/sign-in?error=sign_in_failed");
  }

  if (!url) {
    redirect("/sign-in?error=sign_in_failed");
  }

  redirect(url);
}

export async function signOut() {
  const cookieStore = await cookies();
  const token = cookieStore.get(JWT_COOKIE_NAME)?.value;
  // Persist revocation BEFORE clearing cookies. If storage fails, logout fails.
  if (token) await blacklistToken(token);
  await auth.api.signOut({
    headers: await headers(),
  });
  cookieStore.delete(JWT_COOKIE_NAME);

  redirect("/sign-in");
}

/** Use inside protected pages and actions; returns the authenticated user. */
export async function requireAuth() {
  const user = await getCurrentUser(await headers(), (await cookies()).get(JWT_COOKIE_NAME)?.value);

  if (!user) {
    redirect("/sign-in");
  }

  return user;
}

/** Use on guest-only pages; redirects authenticated users to the dashboard. */
export async function requireUnauth() {
  const user = await getCurrentUser(await headers(), (await cookies()).get(JWT_COOKIE_NAME)?.value);

  if (user) {
    redirect("/dashboard");
  }
}
