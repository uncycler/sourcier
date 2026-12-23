-- DropForeignKey
ALTER TABLE "AccountToRepoPermission" DROP CONSTRAINT "AccountToRepoPermission_repoId_fkey";

-- DropForeignKey
ALTER TABLE "AccountToRepoPermission" DROP CONSTRAINT "AccountToRepoPermission_accountId_fkey";

-- AlterTable
ALTER TABLE "Repo" DROP COLUMN "latestPermissionSyncJobId",
DROP COLUMN "permissionSyncedAt";

-- AlterTable
ALTER TABLE "Connection" DROP COLUMN "enforcePermissions",
DROP COLUMN "enforcePermissionsForPublicRepos";

-- AlterTable
ALTER TABLE "Account" DROP COLUMN "issuerUrl",
DROP COLUMN "latestPermissionSyncJobId",
DROP COLUMN "permissionSyncIssue",
DROP COLUMN "permissionSyncIssueAt",
DROP COLUMN "permissionSyncedAt",
DROP COLUMN "tokenRefreshErrorMessage";

-- DropTable
DROP TABLE "AccountToRepoPermission";

-- DropEnum
DROP TYPE "PermissionSyncSource";

-- DropEnum
DROP TYPE "AccountPermissionSyncIssue";

