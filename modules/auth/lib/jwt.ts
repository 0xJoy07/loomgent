import { randomUUID } from "node:crypto";
import { errors, jwtVerify, SignJWT } from "jose";

export const JWT_COOKIE_NAME = process.env.NODE_ENV === "production"
  ? "__Host-agent-jwt"
  : "agent-jwt";
export const JWT_LIFETIME_SECONDS = 60 * 60;
const ISSUER = "agent-builder";
const AUDIENCE = "agent-builder-web";

function getSigningKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret) < 64) {
    throw new Error("JWT_SECRET must contain at least 64 bytes.");
  }
  return new TextEncoder().encode(secret);
}

export async function createJwt(userId: string) {
  const expiresAt = new Date(Date.now() + JWT_LIFETIME_SECONDS * 1000);
  const token = await new SignJWT({})
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(userId)
    .setJti(randomUUID())
    .setIssuer(ISSUER)
    .setAudience(AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(Math.floor(expiresAt.getTime() / 1000))
    .sign(getSigningKey());

  return { token, expiresAt };
}

// This validates the signature and claims only. Authentication MUST also
// check the blacklist through getCurrentUser().
export async function verifyJwt(token: string) {
  const key = getSigningKey();
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
      issuer: ISSUER,
      audience: AUDIENCE,
      typ: "JWT",
      requiredClaims: ["sub", "jti", "iat", "exp"],
      maxTokenAge: "1h",
    });
    if (!payload.sub || !payload.jti || !payload.exp) return null;
    return { userId: payload.sub, jti: payload.jti, expiresAt: new Date(payload.exp * 1000) };
  } catch (error) {
    if (error instanceof errors.JOSEError) return null;
    throw error;
  }
}
