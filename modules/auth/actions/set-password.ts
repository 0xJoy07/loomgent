"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { requireAuth } from "./index";
import { hashPassword, verifyPassword } from "../lib/password";

export type SetPasswordState = { error: string; success: boolean };

/**
 * Adds a password to an account that signed in with an OAuth provider, or
 * changes the password of an account that already has one.
 */
export async function setPassword(
  _previousState: SetPasswordState,
  formData: FormData,
): Promise<SetPasswordState> {
  // Only an authenticated session can attach a password to the account.
  const user = await requireAuth();

  const rawPassword = formData.get("password");
  const rawConfirm = formData.get("confirmPassword");
  const rawCurrent = formData.get("currentPassword");
  const password = typeof rawPassword === "string" ? rawPassword : "";
  const confirmPassword = typeof rawConfirm === "string" ? rawConfirm : "";
  const currentPassword = typeof rawCurrent === "string" ? rawCurrent : "";

  if (password.length < 12 || password.length > 128) {
    return { error: "Use a password between 12 and 128 characters.", success: false };
  }
  if (password !== confirmPassword) {
    return { error: "The passwords do not match.", success: false };
  }

  try {
    const existing = await prisma.passwordCredential.findUnique({
      where: { userId: user.id },
      select: { passwordHash: true },
    });

    if (existing) {
      // Changing an existing password requires proving knowledge of it.
      if (!await verifyPassword(currentPassword, existing.passwordHash)) {
        return { error: "Your current password is incorrect.", success: false };
      }
      await prisma.passwordCredential.update({
        where: { userId: user.id },
        data: { passwordHash: await hashPassword(password) },
      });
    } else {
      await prisma.passwordCredential.create({
        data: { userId: user.id, passwordHash: await hashPassword(password) },
      });
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "A password already exists for this account. Reload the page and try again.", success: false };
    }
    return { error: "Password update is temporarily unavailable. Please try again.", success: false };
  }

  revalidatePath("/dashboard");
  return { error: "", success: true };
}
