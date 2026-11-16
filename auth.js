import NextAuth from "next-auth";
import Auth0 from "next-auth/providers/auth0";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "./lib/prisma";
import { getEmailList } from "./lib/project-options";
import { getAuth0Config } from "./lib/auth0-config";

const allowedEmails = getEmailList(process.env.AUTH_ALLOWED_EMAILS);
const adminEmails = getEmailList(process.env.ADMIN_EMAILS);
export const allowedEmailsConfigured = allowedEmails.size > 0;
export const adminEmailsConfigured = adminEmails.size > 0;

const { clientId: auth0ClientId, clientSecret: auth0ClientSecret, issuer: auth0Issuer, configured: auth0Configured } =
    getAuth0Config();
export { auth0Configured };

if (!process.env.AUTH_URL && process.env.APP_BASE_URL) {
    process.env.AUTH_URL = process.env.APP_BASE_URL;
}

const nextAuth = NextAuth({
    adapter: PrismaAdapter(prisma),
    providers: auth0Configured
        ? [Auth0({ clientId: auth0ClientId, clientSecret: auth0ClientSecret, issuer: auth0Issuer })]
        : [],
    secret: process.env.AUTH_SECRET || process.env.AUTH0_SECRET,
    trustHost: true,
    session: { strategy: "jwt" },
    pages: { signIn: "/login" },
    callbacks: {
        signIn({ user }) {
            return Boolean(user.email && allowedEmails.has(user.email.toLowerCase()));
        },
        async jwt({ token, user }) {
            if (user?.id) {
                const role = adminEmails.has(user.email?.toLowerCase() || "")
                    ? "ADMIN"
                    : "MEMBER";
                const updatedUser = await prisma.user.update({
                    where: { id: user.id },
                    data: { role },
                    select: { role: true },
                });
                token.sub = user.id;
                token.role = updatedUser.role;
            }
            return token;
        },
        session({ session, token }) {
            if (session.user) {
                session.user.id = token.sub;
                session.user.role = token.role;
            }
            return session;
        },
    },
});

export const { handlers, signIn, signOut } = nextAuth;

export async function auth(...args) {
    const useLocalSession =
        process.env.NODE_ENV === "development" &&
        (!auth0Configured || process.env.DEV_AUTH_BYPASS === "true");

    if (useLocalSession) {
        return {
            user: {
                id: "local-development-user",
                name: "Local Developer",
                email: "local-development@example.invalid",
                role: "MEMBER",
            },
            localBypass: true,
        };
    }

    return nextAuth.auth(...args);
}
