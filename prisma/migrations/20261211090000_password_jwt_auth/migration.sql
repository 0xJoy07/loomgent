-- CreateTable
CREATE TABLE "password_credential" (
    "userId" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "password_credential_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "blacklisted_token" (
    "jti" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blacklisted_token_pkey" PRIMARY KEY ("jti")
);

-- CreateTable
CREATE TABLE "auth_rate_limit" (
    "key" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 1,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "auth_rate_limit_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE INDEX "blacklisted_token_expiresAt_idx" ON "blacklisted_token"("expiresAt");

-- CreateIndex
CREATE INDEX "auth_rate_limit_expiresAt_idx" ON "auth_rate_limit"("expiresAt");

-- AddForeignKey
ALTER TABLE "password_credential" ADD CONSTRAINT "password_credential_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
