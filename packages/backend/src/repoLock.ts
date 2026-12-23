export const REPOSITORY_EXECUTION_LOCK = {
    resource: ({ repoId }: { repoId: number }) =>
        `sourcier:lock:repo:${repoId}`,
    durationMs: 60_000,
};
