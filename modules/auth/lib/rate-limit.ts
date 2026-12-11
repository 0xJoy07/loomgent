import { createHash } from "node:crypto";
import { prisma } from "@/lib/db";

// Shared database storage works across processes and server restarts.
export async function allowPasswordAttempt(email: string) {
  const key = createHash("sha256").update(email).digest("hex");
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 15 * 60 * 1000);

  await prisma.authRateLimit.deleteMany({ where: { key, expiresAt: { lte: now } } });
  const limit = await prisma.authRateLimit.upsert({
    where: { key },
    create: { key, expiresAt, attempts: 1 },
    update: { attempts: { increment: 1 } },
  });
  return limit.attempts <= 10;
}
