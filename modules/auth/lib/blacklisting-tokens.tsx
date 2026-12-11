import { prisma } from "@/lib/db";
import { verifyJwt } from "./jwt";

export async function isTokenBlacklisted(jti: string) {
  // No caching: revocation must take effect on the very next request.
  // Database errors intentionally propagate; authentication fails closed.
  const token = await prisma.blacklistedToken.findUnique({ where: { jti } });
  return token !== null;
}

export async function blacklistToken(token: string) {
  const claims = await verifyJwt(token);
  if (!claims) return; // Invalid or expired tokens cannot authenticate.

  await prisma.blacklistedToken.upsert({
    where: { jti: claims.jti },
    create: { jti: claims.jti, expiresAt: claims.expiresAt },
    update: {},
  });
}
