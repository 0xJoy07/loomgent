"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";

export async function signIn() {
  const result = await auth.api.signInSocial({
    headers: await headers(),
    body: {
      provider: "github",
      callbackURL: "/",
      disableRedirect: true,
    },
  });

  if (!result.url) {
    throw new Error("Unable to start GitHub sign-in.");
  }

  redirect(result.url);
}

export async function signOut() {
  await auth.api.signOut({
    headers: await headers(),
  });

  redirect("/");
}

/** Use inside protected pages and actions; returns the authenticated user. */
export async function requireAuth() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/");
  }

  return session.user;
}

/** Use on guest-only pages; redirects authenticated users to the home page. */
export async function requireUnauth() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (session) {
    redirect("/");
  }
}
