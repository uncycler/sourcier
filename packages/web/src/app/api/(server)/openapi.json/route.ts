import fs from 'node:fs/promises';
import path from 'node:path';
import { SOURCIER_VERSION } from '@sourcier/shared';
import { apiHandler } from '@/lib/apiHandler';

export const dynamic = 'force-dynamic';

async function loadOpenApiDocument() {
    const openApiPath = path.resolve(process.cwd(), '../../docs/api-reference/sourcier-public.openapi.json');
    const document = JSON.parse(await fs.readFile(openApiPath, 'utf8'));

    return {
        ...document,
        info: { ...document.info, version: SOURCIER_VERSION },
    };
}

// eslint-disable-next-line authz/require-auth-wrapper -- public OpenAPI spec, intentionally unauthenticated
export const GET = apiHandler(async () => {
    const document = await loadOpenApiDocument();

    return Response.json(document, {
        headers: {
            'Content-Type': 'application/vnd.oai.openapi+json;version=3.0.3',
        },
    });
});
