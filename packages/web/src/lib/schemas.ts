import { z } from "zod";
import { CodeHostType } from "@sourcier/db";

export const repositoryQuerySchema = z.object({
    codeHostType: z.nativeEnum(CodeHostType),
    repoId: z.number(),
    repoName: z.string(),
    webUrl: z.string(),
    repoDisplayName: z.string().optional(),
    externalWebUrl: z.string().optional(),
    imageUrl: z.string().optional(),
    indexedAt: z.coerce.date().optional(),
    pushedAt: z.coerce.date().optional(),
    defaultBranch: z.string().optional(),
    isFork: z.boolean(),
    isArchived: z.boolean(),
});

export const verifyCredentialsRequestSchema = z.object({
    email: z.string().email(),
    password: z.string().min(8),
});

export const getVersionResponseSchema = z.object({
    version: z.string(),
});

export const listReposQueryParamsSchema = z.object({
    page: z.coerce.number().int().min(1).default(1)
        .describe('The 1-based page number to return.'),
    perPage: z.coerce.number().int().min(1).max(100).default(30)
        .describe('The maximum number of repositories per page. A page with fewer results is the last page.'),
    sort: z.enum(['name', 'pushed']).default('name')
        .describe('Sort by repository name or by last push date.'),
    direction: z.enum(['asc', 'desc']).default('asc')
        .describe('The sort direction.'),
    query: z.string().optional()
        .describe('Filter repositories whose fully-qualified name (e.g. `github.com/org/repo`) contains this value (case-insensitive).'),
    connectionId: z.coerce.number().int().min(1).optional()
        .describe('Filter repositories to those associated with this connection ID. IDs are returned by GET /api/connections.'),
});

export const listReposResponseSchema = repositoryQuerySchema.array();
