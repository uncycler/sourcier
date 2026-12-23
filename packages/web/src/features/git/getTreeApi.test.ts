import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
    simpleGit: vi.fn(),
    findFirst: vi.fn(),
}));

vi.mock('simple-git', () => ({
    simpleGit: mocks.simpleGit,
}));
vi.mock('@sourcier/shared', () => ({
    getRepoPath: (repo: { id: number }) => ({
        path: `/mock/repos/${repo.id}`,
    }),
    createLogger: () => ({
        debug: vi.fn(),
        info: vi.fn(),
        warn: vi.fn(),
        error: vi.fn(),
    }),
}));
vi.mock('@/middleware/sew', () => ({
    sew: async <T>(fn: () => Promise<T> | T): Promise<T> => fn(),
}));
vi.mock('@/middleware/withAuth', () => ({
    withOptionalAuth: async <T>(fn: (context: unknown) => Promise<T>): Promise<T> => fn({
        org: { id: 1 },
        prisma: { repo: { findFirst: mocks.findFirst } },
    }),
}));

import { getTree } from './getTreeApi';

describe('getTree', () => {
    const gitRaw = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
        mocks.simpleGit.mockReturnValue({ cwd: () => ({ raw: gitRaw }) });
        mocks.findFirst.mockResolvedValue({ id: 641, name: 'gitlab.example.com/group/repo', orgId: 1 });
        gitRaw.mockResolvedValue('tree,src\nblob,README.md\nblob,src/index.ts\n');
    });

    it('does not pass the repository root as an empty pathspec', async () => {
        const result = await getTree({
            repoName: 'gitlab.example.com/group/repo',
            revisionName: 'master',
            paths: ['', '/', 'src'],
        });

        expect(result).not.toHaveProperty('errorCode');
        const command: string[] = gitRaw.mock.calls[0][0];
        expect(command).not.toContain('');
        expect(command.slice(command.indexOf('--'))).toEqual(['--', '.', 'src/']);
    });

    it('lists the root when no paths are open', async () => {
        await getTree({
            repoName: 'gitlab.example.com/group/repo',
            revisionName: 'HEAD',
            paths: [],
        });

        const command: string[] = gitRaw.mock.calls[0][0];
        expect(command.slice(command.indexOf('--'))).toEqual(['--', '.']);
    });
});
