import 'server-only';
import { env, getDBConnectionString, getDBSchema, getNodePgConnectionConfig } from "@sourcier/shared";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@sourcier/db";

// @see: https://authjs.dev/getting-started/adapters/prisma
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient }

const dbConnectionString = getDBConnectionString();

// @NOTE: In actions and routes, prefer the `prisma` instance provided by the auth
// context (`withAuth` / `withOptionalAuth`). Direct use is reserved for code that
// runs outside a request (e.g., initialize.ts).
export const __unsafePrisma = globalForPrisma.prisma || new PrismaClient({
    // @note: this code is evaluated at build time, when the database env vars may not be set.
    // node-pg only connects on the first query, so an undefined connection string is safe here.
    adapter: new PrismaPg({
        // Passes TLS parameters (sslmode, sslrootcert, ...) as explicit options.
        ...getNodePgConnectionConfig(dbConnectionString),
        // Match the Prisma 6 engine's 5s connect timeout. node-pg waits forever by default.
        connectionTimeoutMillis: 5_000,
    }, {
        schema: getDBSchema(dbConnectionString),
    }),
})
if (env.NODE_ENV !== "production") globalForPrisma.prisma = __unsafePrisma
