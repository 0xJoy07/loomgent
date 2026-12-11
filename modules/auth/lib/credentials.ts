import { prisma } from "@/lib/db";

export async function hasPassword(userId: string) {
  const credential = await prisma.passwordCredential.findUnique({
    where: { userId },
    select: { userId: true },
  });
  return credential !== null;
}
