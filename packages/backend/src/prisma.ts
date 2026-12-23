import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@sourcier/db";
import { getDBConnectionString, getDBSchema, getNodePgConnectionConfig } from "@sourcier/shared";

const dbConnectionString = getDBConnectionString();

export const prisma: PrismaClient = new PrismaClient({
    adapter: new PrismaPg({
        // Passes TLS parameters (sslmode, sslrootcert, ...) as explicit options.
        ...getNodePgConnectionConfig(dbConnectionString),
        // Match the Prisma 6 engine's 5s connect timeout. node-pg waits forever by default.
        connectionTimeoutMillis: 5_000,
    }, {
        schema: getDBSchema(dbConnectionString),
    }),
});
