import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

const globalForPrisma = globalThis;

function getPrismaClient() {
    if (globalForPrisma.prisma) return globalForPrisma.prisma;

    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
        throw new Error("DATABASE_URL must be set to connect to Neon.");
    }

    const adapter = new PrismaNeon({ connectionString });
    const client = new PrismaClient({ adapter });

    if (process.env.NODE_ENV !== "production") {
        globalForPrisma.prisma = client;
    }

    return client;
}

export const prisma = new Proxy({}, {
    get(_target, property) {
        const client = getPrismaClient();
        const value = client[property];
        return typeof value === "function" ? value.bind(client) : value;
    },
});
