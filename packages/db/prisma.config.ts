import { defineConfig } from "prisma/config";

// Prisma 7 no longer reads the connection URL from schema.prisma or loads
// `.env` files. The CLI (migrate, db push, studio) reads DATABASE_URL from the
// process environment, which `yarn with-env` and entrypoint.sh provide.
// `prisma generate` does not need a URL, so it is allowed to be undefined.
export default defineConfig({
    schema: "prisma/schema.prisma",
    migrations: {
        path: "prisma/migrations",
    },
    datasource: {
        url: process.env.DATABASE_URL,
    },
});
