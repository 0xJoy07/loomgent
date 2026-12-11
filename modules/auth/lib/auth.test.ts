import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { afterEach, mock, test } from "node:test";
import { SignJWT } from "jose";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { blacklistToken } from "./blacklisting-tokens";
import { hasPassword } from "./credentials";
import { getCurrentUser } from "./current-user";
import { createJwt, verifyJwt } from "./jwt";
import { hashPassword, verifyPassword } from "./password";
import { allowPasswordAttempt } from "./rate-limit";

// Tests use an ephemeral signing key and mocked storage, never real accounts.
process.env.JWT_SECRET = randomBytes(64).toString("hex");
const restoreMethods: Array<() => void> = [];
function stub<T extends object>(target: T, method: keyof T, implementation: (...args: never[]) => unknown) {
  const original = target[method];
  const replacement = mock.fn(implementation);
  Reflect.set(target, method, replacement);
  restoreMethods.push(() => { Reflect.set(target, method, original); });
  return replacement;
}
afterEach(() => {
  for (const restore of restoreMethods.splice(0).reverse()) restore();
  mock.restoreAll();
});

test("passwords have unique salts and reject incorrect or malformed hashes", async () => {
  const password = "a long test password";
  const first = await hashPassword(password);
  const second = await hashPassword(password);
  assert.notEqual(first, second);
  assert.ok(!first.includes(password));
  assert.equal(await verifyPassword(password, first), true);
  assert.equal(await verifyPassword("wrong password", first), false);
  assert.equal(await verifyPassword(password, "malformed"), false);
});

test("JWTs identify the user and have a one-hour expiry and unique IDs", async () => {
  const first = await createJwt("user-1");
  const second = await createJwt("user-1");
  const claims = await verifyJwt(first.token);
  assert.equal(claims?.userId, "user-1");
  assert.notEqual(claims?.jti, (await verifyJwt(second.token))?.jti);
  assert.ok(claims && claims.expiresAt.getTime() > Date.now());
  assert.ok(claims && claims.expiresAt.getTime() <= Date.now() + 3_600_000);
  const parts = first.token.split(".");
  parts[1] = Buffer.from(JSON.stringify({ sub: "attacker" })).toString("base64url");
  assert.equal(await verifyJwt(parts.join(".")), null);
});

test("expired, wrong-audience, wrong-algorithm and incomplete tokens are rejected", async () => {
  const key = new TextEncoder().encode(process.env.JWT_SECRET);
  for (const scenario of ["expired", "audience", "algorithm", "claims"]) {
    const builder = new SignJWT({})
      .setProtectedHeader({ alg: scenario === "algorithm" ? "HS384" : "HS256", typ: "JWT" })
      .setSubject("user-1")
      .setIssuer("agent-builder")
      .setAudience(scenario === "audience" ? "another-app" : "agent-builder-web")
      .setIssuedAt()
      .setExpirationTime(scenario === "expired" ? Math.floor(Date.now() / 1000) - 1 : "1h");
    if (scenario !== "claims") builder.setJti("test-token");
    assert.equal(await verifyJwt(await builder.sign(key)), null, scenario);
  }
});

test("logout persists revocation; replay is rejected on every subsequent check", async () => {
  const { token } = await createJwt("user-1");
  const user = { id: "user-1", name: "Test", email: "test@example.test", image: null };
  const revoked = new Map<string, { jti: string; expiresAt: Date }>();
  const lookup = stub(prisma.blacklistedToken, "findUnique", async ({ where }: { where: { jti: string } }) => revoked.get(where.jti) ?? null);
  stub(prisma.blacklistedToken, "upsert", async ({ create }: { create: { jti: string; expiresAt: Date } }) => {
    assert.deepEqual(Object.keys(create).sort(), ["expiresAt", "jti"]);
    revoked.set(create.jti, create);
    return create;
  });
  stub(prisma.user, "findUnique", async () => user);
  const fallback = stub(auth.api, "getSession", async () => { throw new Error("Must not fall back"); });

  assert.deepEqual(await getCurrentUser(new Headers(), token), user);
  await blacklistToken(token);
  await blacklistToken(token); // Repeated logout is harmless.
  assert.equal(revoked.size, 1);
  assert.equal(await getCurrentUser(new Headers(), token), null);
  assert.equal(await getCurrentUser(new Headers(), token), null);
  assert.equal(lookup.mock.callCount(), 3);
  assert.equal(fallback.mock.callCount(), 0);
});

test("invalid JWT never falls back to GitHub; requests without JWT still can", async () => {
  const user = { id: "github-user", name: "GitHub", email: "test@example.test", image: null };
  const fallback = stub(auth.api, "getSession", async () => ({ user }));
  assert.equal(await getCurrentUser(new Headers(), "invalid"), null);
  assert.equal(await getCurrentUser(new Headers(), ""), null);
  assert.equal(fallback.mock.callCount(), 0);
  assert.deepEqual(await getCurrentUser(new Headers()), user);
  assert.equal(fallback.mock.callCount(), 1);
});

test("blacklist database failures prevent authentication and successful logout", async () => {
  const { token } = await createJwt("user-1");
  stub(prisma.blacklistedToken, "findUnique", async () => { throw new Error("Database unavailable"); });
  stub(prisma.blacklistedToken, "upsert", async () => { throw new Error("Database unavailable"); });
  await assert.rejects(getCurrentUser(new Headers(), token), /Database unavailable/);
  await assert.rejects(blacklistToken(token), /Database unavailable/);
});

test("a deleted user cannot authenticate with a previously issued JWT", async () => {
  const { token } = await createJwt("deleted-user");
  stub(prisma.blacklistedToken, "findUnique", async () => null);
  stub(prisma.user, "findUnique", async () => null);
  assert.equal(await getCurrentUser(new Headers(), token), null);
});

test("password status is driven by the stored credential", async () => {
  stub(prisma.passwordCredential, "findUnique", async ({ where }: { where: { userId: string } }) =>
    where.userId === "with-password" ? { userId: "with-password" } : null);
  assert.equal(await hasPassword("with-password"), true);
  assert.equal(await hasPassword("github-only"), false);
});

test("password attempts are limited using persistent storage", async () => {
  let attempts = 0;
  stub(prisma.authRateLimit, "deleteMany", async () => ({ count: 0 }));
  stub(prisma.authRateLimit, "upsert", async ({ where }: { where: { key: string } }) => {
    assert.ok(!where.key.includes("test@example.test"));
    return { attempts: ++attempts };
  });
  for (let attempt = 1; attempt <= 10; attempt++) {
    assert.equal(await allowPasswordAttempt("test@example.test"), true);
  }
  assert.equal(await allowPasswordAttempt("test@example.test"), false);
});
