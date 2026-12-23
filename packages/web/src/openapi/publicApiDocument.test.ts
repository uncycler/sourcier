import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
// Same source as tools/generateOpenApi.ts; the `@sourcier/shared` build can be stale.
import { SOURCIER_VERSION } from '../../../shared/src/version';
import { createPublicOpenApiDocument } from './publicApiDocument';

// `import.meta.url` is not a file URL under the jsdom environment.
const repoRoot = path.resolve(__dirname, '../../../..');
const docsSpecPath = path.join(repoRoot, 'docs', 'api-reference', 'sourcier-public.openapi.json');

// MCP clients validate tool input schemas as JSON Schema 2020-12, where
// `exclusiveMinimum`/`exclusiveMaximum` must be numbers. OpenAPI 3.0 emits them as
// booleans (zod's `.positive()`, `.negative()`, `.gt()`, `.lt()`), and clients then
// replace the whole tool schema with `{"type":"object"}`. Use `.min()`/`.max()` instead.
const findBooleanExclusiveBounds = (node: unknown, path: string, found: string[]) => {
    if (Array.isArray(node)) {
        node.forEach((item, index) => findBooleanExclusiveBounds(item, `${path}[${index}]`, found));
        return;
    }
    if (node === null || typeof node !== 'object') {
        return;
    }
    for (const [key, value] of Object.entries(node)) {
        if ((key === 'exclusiveMinimum' || key === 'exclusiveMaximum') && typeof value === 'boolean') {
            found.push(`${path}/${key}`);
        }
        findBooleanExclusiveBounds(value, `${path}/${key}`, found);
    }
};

describe('createPublicOpenApiDocument', () => {
    it('does not emit boolean exclusive bounds', () => {
        const document = createPublicOpenApiDocument('test');
        const found: string[] = [];

        findBooleanExclusiveBounds(document, '', found);

        expect(found).toEqual([]);
    });

    // If this fails, run `yarn workspace @sourcier/web openapi:generate`.
    it('matches the generated spec in docs', async () => {
        const expected = JSON.parse(JSON.stringify(createPublicOpenApiDocument(SOURCIER_VERSION)));
        const docsSpec = JSON.parse(await readFile(docsSpecPath, 'utf8'));

        expect(docsSpec).toEqual(expected);
    });
});
