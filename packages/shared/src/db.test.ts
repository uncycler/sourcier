import { mkdtempSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { describe, expect, test, vi } from "vitest";

vi.mock("./env.server.js", () => ({
    env: {},
}));

const { getDBSchema, getNodePgConnectionConfig } = await import("./db.js");

describe("getDBSchema", () => {
    test("returns the schema connection string parameter", () => {
        expect(getDBSchema("postgresql://user:pass@host:5432/sourcier?schema=custom")).toBe("custom");
    });

    test("reads the schema alongside other parameters", () => {
        expect(getDBSchema("postgresql://user:pass@host/sourcier?sslmode=require&schema=custom&sslrootcert=/ca.pem")).toBe("custom");
    });

    test("returns undefined when no schema is set", () => {
        expect(getDBSchema("postgresql://user:pass@host:5432/sourcier?sslmode=require")).toBeUndefined();
    });

    test("returns undefined when there is no connection string", () => {
        expect(getDBSchema(undefined)).toBeUndefined();
    });

    test("returns undefined for an unparsable connection string", () => {
        expect(getDBSchema("not a url")).toBeUndefined();
    });
});

describe("getNodePgConnectionConfig", () => {
    const certDir = mkdtempSync(join(tmpdir(), "sourcier-db-test-"));
    const caPath = join(certDir, "ca.pem");
    writeFileSync(caPath, "test-ca");

    test("leaves connection strings without TLS parameters untouched", () => {
        const connectionString = "postgresql://user:pass@host:5432/sourcier?schema=custom";
        expect(getNodePgConnectionConfig(connectionString)).toEqual({ connectionString });
    });

    test("returns an undefined connection string as is", () => {
        expect(getNodePgConnectionConfig(undefined)).toEqual({ connectionString: undefined });
    });

    test("moves sslmode=require and sslrootcert into a verifying ssl option", () => {
        const config = getNodePgConnectionConfig(`postgresql://user:pass@host/sourcier?sslmode=require&sslrootcert=${caPath}&schema=custom`);

        expect(config.ssl).toEqual({ ca: "test-ca" });
        expect(config.connectionString).toBe("postgresql://user:pass@host/sourcier?schema=custom");
    });

    test("verifies certificates for verify-full without a root certificate", () => {
        const config = getNodePgConnectionConfig("postgresql://user:pass@host/sourcier?sslmode=verify-full");

        expect(config.ssl).toEqual({});
        expect(config.connectionString).toBe("postgresql://user:pass@host/sourcier");
    });

    test("disables TLS for sslmode=disable", () => {
        expect(getNodePgConnectionConfig("postgresql://user:pass@host/sourcier?sslmode=disable").ssl).toBe(false);
    });

    test("skips certificate verification for sslmode=no-verify", () => {
        expect(getNodePgConnectionConfig("postgresql://user:pass@host/sourcier?sslmode=no-verify").ssl).toEqual({ rejectUnauthorized: false });
    });

    test("keeps percent-encoded credentials", () => {
        const config = getNodePgConnectionConfig("postgresql://user:p%40ss%2Fword@host/sourcier?sslmode=require");
        expect(config.connectionString).toBe("postgresql://user:p%40ss%2Fword@host/sourcier");
    });

    test("leaves libpq-compatible connection strings to node-pg", () => {
        const connectionString = "postgresql://user:pass@host/sourcier?uselibpqcompat=true&sslmode=require";
        expect(getNodePgConnectionConfig(connectionString)).toEqual({ connectionString });
    });
});
