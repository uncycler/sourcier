/**
 * The release version (e.g. "v1.2.3"), set at runtime by the Docker image. CI
 * passes the git tag as a build argument. Anything other than a tagged build
 * reports "dev".
 */
export const SOURCIER_VERSION = process.env.SOURCIER_VERSION || "dev";
