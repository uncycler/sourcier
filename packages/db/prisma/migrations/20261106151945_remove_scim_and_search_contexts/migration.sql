-- DropForeignKey
ALTER TABLE "SearchContext" DROP CONSTRAINT "SearchContext_orgId_fkey";

-- DropForeignKey
ALTER TABLE "ScimToken" DROP CONSTRAINT "ScimToken_orgId_fkey";

-- DropForeignKey
ALTER TABLE "_RepoToSearchContext" DROP CONSTRAINT "_RepoToSearchContext_A_fkey";

-- DropForeignKey
ALTER TABLE "_RepoToSearchContext" DROP CONSTRAINT "_RepoToSearchContext_B_fkey";

-- DropIndex
DROP INDEX "UserToOrg_orgId_scimExternalId_key";

-- AlterTable
ALTER TABLE "Org" DROP COLUMN "isScimEnabled";

-- AlterTable
ALTER TABLE "UserToOrg" DROP COLUMN "scimExternalId";

-- DropTable
DROP TABLE "SearchContext";

-- DropTable
DROP TABLE "ScimToken";

-- DropTable
DROP TABLE "_RepoToSearchContext";

