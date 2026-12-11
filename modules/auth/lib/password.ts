import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

// OWASP's scrypt configuration: 32 MiB of memory and three passes.
function deriveKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 }, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const key = await deriveKey(password, salt);
  return `scrypt-v1:${salt}:${key.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string) {
  const [version, salt, hash, extra] = storedHash.split(":");
  if (version !== "scrypt-v1" || !/^[a-f0-9]{32}$/.test(salt ?? "") ||
      !/^[a-f0-9]{128}$/.test(hash ?? "") || extra !== undefined) return false;

  const key = await deriveKey(password, salt);
  return timingSafeEqual(key, Buffer.from(hash, "hex"));
}

// Missing accounts still perform the same expensive password comparison.
export const DUMMY_PASSWORD_HASH = `scrypt-v1:${"0".repeat(32)}:${"0".repeat(128)}`;
