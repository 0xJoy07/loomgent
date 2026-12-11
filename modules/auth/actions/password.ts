"use server";

import { randomUUID } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { blacklistToken } from "../lib/blacklisting-tokens";
import { createJwt, JWT_COOKIE_NAME, JWT_LIFETIME_SECONDS } from "../lib/jwt";
import { DUMMY_PASSWORD_HASH, hashPassword, verifyPassword } from "../lib/password";
import { allowPasswordAttempt } from "../lib/rate-limit";

export type PasswordAuthState = { error: string };

export async function passwordAuth(
  mode: "sign-in" | "sign-up",
  _previousState: PasswordAuthState,
  formData: FormData,
): Promise<PasswordAuthState> {
  if (mode !== "sign-in" && mode !== "sign-up") return { error: "Invalid request." };

  const rawEmail = formData.get("email");
  const rawPassword = formData.get("password");
  const rawName = formData.get("name");
  const email = typeof rawEmail === "string" ? rawEmail.trim().toLowerCase() : "";
  const password = typeof rawPassword === "string" ? rawPassword : "";
  const name = typeof rawName === "string" ? rawName.trim() : "";

  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address." };
  }
  if (password.length < 12 || password.length > 128) {
    return { error: "Use a password between 12 and 128 characters." };
  }
  if (mode === "sign-up" && (!name || name.length > 100)) {
    return { error: "Enter a name between 1 and 100 characters." };
  }

  try {
    if (!await allowPasswordAttempt(email)) {
      return { error: "Too many attempts. Please wait 15 minutes and try again." };
    }

    let userId: string;
    if (mode === "sign-up") {
      const passwordHash = await hashPassword(password);
      // Never add credentials to an existing email, including an OAuth account.
      const existing = await prisma.user.findFirst({
        where: { email: { equals: email, mode: "insensitive" } },
        select: { id: true },
      });
      if (existing) {
        return { error: "Unable to create this account. Try signing in with your original method." };
      }
      const user = await prisma.user.create({
        data: {
          id: randomUUID(),
          name,
          email,
          emailVerified: false,
          passwordCredential: { create: { passwordHash } },
        },
        select: { id: true },
      });
      userId = user.id;
    } else {
      const user = await prisma.user.findUnique({
        where: { email },
        include: { passwordCredential: true },
      });
      const matches = await verifyPassword(password, user?.passwordCredential?.passwordHash ?? DUMMY_PASSWORD_HASH);
      if (!user?.passwordCredential || !matches) {
        return { error: "Invalid email or password. If you registered with GitHub, use GitHub sign-in." };
      }
      userId = user.id;
    }

    const cookieStore = await cookies();
    const oldToken = cookieStore.get(JWT_COOKIE_NAME)?.value;
    if (oldToken) await blacklistToken(oldToken);
    // Remove any previous GitHub session before establishing password auth.
    await auth.api.signOut({ headers: await headers() });
    const { token, expiresAt } = await createJwt(userId);
    cookieStore.set(JWT_COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: JWT_LIFETIME_SECONDS,
      expires: expiresAt,
    });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "Unable to create this account. Try signing in with your original method." };
    }
    return { error: "Authentication is temporarily unavailable. Please try again." };
  }

  redirect("/dashboard");
}
