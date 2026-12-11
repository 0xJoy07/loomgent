import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./db"; // your prisma client instance
import { nextCookies } from "better-auth/next-js";

export const auth = betterAuth({
    database: prismaAdapter(prisma, {
        provider: "postgresql", // or "mysql", "sqlite", ...etc
    }),

    socialProviders: {
        github: {
            clientId: process.env.GITHUB_CLIENT_ID!,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            overrideUserInfoOnSignIn: false,
        },
    },
    account: {
        accountLinking: {
            enabled: true,
            disableImplicitLinking: false,
            requireLocalEmailVerified: true,
            allowDifferentEmails: false,
            // Require the incoming provider to verify the matching email too.
            trustedProviders: [],
            // Keep the name and avatar from the original registration.
            updateUserInfoOnLink: false,
        },
    },
    plugins: [nextCookies()]
});
