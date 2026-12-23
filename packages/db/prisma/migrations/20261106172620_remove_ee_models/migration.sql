-- DropForeignKey
ALTER TABLE "License" DROP CONSTRAINT "License_orgId_fkey";

-- DropForeignKey
ALTER TABLE "ServicePingEvent" DROP CONSTRAINT "ServicePingEvent_orgId_fkey";

-- DropForeignKey
ALTER TABLE "ScopedAccessToken" DROP CONSTRAINT "ScopedAccessToken_createdById_fkey";

-- DropForeignKey
ALTER TABLE "ScopedAccessToken" DROP CONSTRAINT "ScopedAccessToken_orgId_fkey";

-- DropForeignKey
ALTER TABLE "ScopedAccessTokenToRepo" DROP CONSTRAINT "ScopedAccessTokenToRepo_tokenId_fkey";

-- DropForeignKey
ALTER TABLE "ScopedAccessTokenToRepo" DROP CONSTRAINT "ScopedAccessTokenToRepo_repoId_fkey";

-- DropForeignKey
ALTER TABLE "Audit" DROP CONSTRAINT "Audit_orgId_fkey";

-- DropForeignKey
ALTER TABLE "Chat" DROP CONSTRAINT "Chat_createdById_fkey";

-- DropForeignKey
ALTER TABLE "Chat" DROP CONSTRAINT "Chat_orgId_fkey";

-- DropForeignKey
ALTER TABLE "Attachment" DROP CONSTRAINT "Attachment_orgId_fkey";

-- DropForeignKey
ALTER TABLE "Attachment" DROP CONSTRAINT "Attachment_uploadedById_fkey";

-- DropForeignKey
ALTER TABLE "ChatAttachment" DROP CONSTRAINT "ChatAttachment_chatId_fkey";

-- DropForeignKey
ALTER TABLE "ChatAttachment" DROP CONSTRAINT "ChatAttachment_attachmentId_fkey";

-- DropForeignKey
ALTER TABLE "ChatAccess" DROP CONSTRAINT "ChatAccess_chatId_fkey";

-- DropForeignKey
ALTER TABLE "ChatAccess" DROP CONSTRAINT "ChatAccess_userId_fkey";

-- DropForeignKey
ALTER TABLE "AgentSkill" DROP CONSTRAINT "AgentSkill_createdById_fkey";

-- DropForeignKey
ALTER TABLE "AgentSkill" DROP CONSTRAINT "AgentSkill_updatedById_fkey";

-- DropForeignKey
ALTER TABLE "AgentSkill" DROP CONSTRAINT "AgentSkill_orgId_fkey";

-- DropForeignKey
ALTER TABLE "AgentSkillAdoption" DROP CONSTRAINT "AgentSkillAdoption_userId_fkey";

-- DropForeignKey
ALTER TABLE "AgentSkillAdoption" DROP CONSTRAINT "AgentSkillAdoption_orgId_fkey";

-- DropForeignKey
ALTER TABLE "AgentSkillAdoption" DROP CONSTRAINT "AgentSkillAdoption_agentSkillId_fkey";

-- DropForeignKey
ALTER TABLE "OAuthAuthorizationCode" DROP CONSTRAINT "OAuthAuthorizationCode_clientId_fkey";

-- DropForeignKey
ALTER TABLE "OAuthAuthorizationCode" DROP CONSTRAINT "OAuthAuthorizationCode_userId_fkey";

-- DropForeignKey
ALTER TABLE "OAuthRefreshToken" DROP CONSTRAINT "OAuthRefreshToken_clientId_fkey";

-- DropForeignKey
ALTER TABLE "OAuthRefreshToken" DROP CONSTRAINT "OAuthRefreshToken_userId_fkey";

-- DropForeignKey
ALTER TABLE "OAuthToken" DROP CONSTRAINT "OAuthToken_clientId_fkey";

-- DropForeignKey
ALTER TABLE "OAuthToken" DROP CONSTRAINT "OAuthToken_userId_fkey";

-- DropForeignKey
ALTER TABLE "McpServer" DROP CONSTRAINT "McpServer_orgId_fkey";

-- DropForeignKey
ALTER TABLE "McpServerOAuthScope" DROP CONSTRAINT "McpServerOAuthScope_mcpServerId_fkey";

-- DropForeignKey
ALTER TABLE "McpServerTool" DROP CONSTRAINT "McpServerTool_mcpServerId_fkey";

-- DropForeignKey
ALTER TABLE "UserMcpServer" DROP CONSTRAINT "UserMcpServer_userId_fkey";

-- DropForeignKey
ALTER TABLE "UserMcpServer" DROP CONSTRAINT "UserMcpServer_serverId_fkey";

-- DropTable
DROP TABLE "License";

-- DropTable
DROP TABLE "ServicePingEvent";

-- DropTable
DROP TABLE "ScopedAccessToken";

-- DropTable
DROP TABLE "ScopedAccessTokenToRepo";

-- DropTable
DROP TABLE "Audit";

-- DropTable
DROP TABLE "Chat";

-- DropTable
DROP TABLE "Attachment";

-- DropTable
DROP TABLE "ChatAttachment";

-- DropTable
DROP TABLE "ChatAccess";

-- DropTable
DROP TABLE "AgentSkill";

-- DropTable
DROP TABLE "AgentSkillAdoption";

-- DropTable
DROP TABLE "OAuthClient";

-- DropTable
DROP TABLE "OAuthAuthorizationCode";

-- DropTable
DROP TABLE "OAuthRefreshToken";

-- DropTable
DROP TABLE "OAuthToken";

-- DropTable
DROP TABLE "ChangelogEntry";

-- DropTable
DROP TABLE "McpServer";

-- DropTable
DROP TABLE "McpServerOAuthScope";

-- DropTable
DROP TABLE "McpServerTool";

-- DropTable
DROP TABLE "UserMcpServer";

-- DropEnum
DROP TYPE "ChatVisibility";

-- DropEnum
DROP TYPE "AttachmentStatus";

-- DropEnum
DROP TYPE "McpServerClientInfoSource";

-- DropEnum
DROP TYPE "McpServerToolPermission";

-- DropEnum
DROP TYPE "AgentSkillVisibility";

