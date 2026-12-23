import { readFileSync } from "fs";
import { env } from "./env.server.js";

export const getDBConnectionString = (): string | undefined => {
    if (env.DATABASE_URL) {
        return env.DATABASE_URL;
    }
    else if (env.DATABASE_HOST && env.DATABASE_USERNAME && env.DATABASE_PASSWORD && env.DATABASE_NAME) {
        let databaseUrl = `postgresql://${env.DATABASE_USERNAME}:${env.DATABASE_PASSWORD}@${env.DATABASE_HOST}/${env.DATABASE_NAME}`;
        if (env.DATABASE_ARGS) {
            databaseUrl += `?${env.DATABASE_ARGS}`;
        }

        return databaseUrl;
    }
}
/**
 * Returns the Postgres schema set with the `schema` connection string parameter
 * (e.g. `postgresql://.../sourcier?schema=custom`).
 *
 * Prisma 6's query engine read this parameter itself. With the node-pg driver
 * adapter used by Prisma 7, the schema has to be passed to `PrismaPg`
 * explicitly, otherwise queries resolve tables through the default search_path.
 * Prisma Migrate still reads the parameter from the URL.
 */
export const getDBSchema = (connectionString: string | undefined): string | undefined => {
    if (!connectionString) {
        return undefined;
    }

    try {
        return new URL(connectionString).searchParams.get("schema") ?? undefined;
    } catch {
        return undefined;
    }
}

// Connection string parameters that node-pg (pg-connection-string) turns into
// TLS options.
const NODE_PG_SSL_PARAMS = ["sslmode", "sslrootcert", "sslcert", "sslkey"] as const;

export interface NodePgConnectionConfig {
    connectionString: string | undefined;
    ssl?: false | {
        ca?: string;
        cert?: string;
        key?: string;
        rejectUnauthorized?: false;
    };
}

/**
 * Builds node-pg connection options from a Postgres connection string.
 *
 * pg-connection-string treats `sslmode=prefer|require|verify-ca` as
 * `verify-full` and prints a deprecation warning on every startup. We can't
 * switch the connection string itself to `sslmode=verify-full`, because the same
 * URL is used by Prisma Migrate, which doesn't recognize that mode and silently
 * connects without TLS. Instead, the TLS parameters are moved into an explicit
 * `ssl` option with the same semantics (full certificate and hostname
 * verification against `sslrootcert`), and removed from the URL given to
 * node-pg, since URL parameters override the explicit options.
 *
 * Connection strings that opt into `uselibpqcompat=true` are left to node-pg.
 */
export const getNodePgConnectionConfig = (connectionString: string | undefined): NodePgConnectionConfig => {
    if (!connectionString) {
        return { connectionString };
    }

    let url: URL;
    try {
        url = new URL(connectionString);
    } catch {
        return { connectionString };
    }

    const params = url.searchParams;
    if (!NODE_PG_SSL_PARAMS.some((param) => params.has(param)) || params.get("uselibpqcompat") === "true") {
        return { connectionString };
    }

    const sslmode = params.get("sslmode");
    const sslrootcert = params.get("sslrootcert");
    const sslcert = params.get("sslcert");
    const sslkey = params.get("sslkey");

    const ssl: NodePgConnectionConfig["ssl"] = sslmode === "disable" ? false : {
        ...(sslrootcert ? { ca: readFileSync(sslrootcert, "utf8") } : {}),
        ...(sslcert ? { cert: readFileSync(sslcert, "utf8") } : {}),
        ...(sslkey ? { key: readFileSync(sslkey, "utf8") } : {}),
        // node-pg specific mode: encrypt without verifying the server certificate.
        ...(sslmode === "no-verify" ? { rejectUnauthorized: false as const } : {}),
    };

    for (const param of NODE_PG_SSL_PARAMS) {
        params.delete(param);
    }

    return {
        connectionString: url.toString(),
        ssl,
    };
}
