import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { isTokenBlacklisted } from "./blacklisting-tokens";
import { verifyJwt } from "./jwt";

export async function getCurrentUser(requestHeaders: Headers, token?: string) {
  // A rejected JWT must never fall back to a different authentication method.
  if (token !== undefined) {
    const claims = await verifyJwt(token);
    if (!claims || await isTokenBlacklisted(claims.jti)) return null;

    return prisma.user.findUnique({
      where: { id: claims.userId },
      select: { id: true, name: true, email: true, image: true },
    });
  }

  const session = await auth.api.getSession({
    headers: requestHeaders,
    query: { disableCookieCache: true, disableRefresh: true },
  });
  if (!session) return null;
  const { id, name, email, image } = session.user;
  return { id, name, email, image };
}
