'use server';

import { ensureActiveMember } from "@/features/membership/membership.service";
import { DEFAULT_MEMBER_ROLE } from "@/features/membership/utils";
import { notAuthenticated, notFound } from "@/lib/serviceError";
import { isServiceError } from "@/lib/utils";
import { sew } from "@/middleware/sew";
import { getAuthenticatedUser, withAuth } from "@/middleware/withAuth";
import { withMinimumOrgRole } from "@/middleware/withMinimumOrgRole";
import { OrgRole } from "@sourcier/db";
import { logger } from "../logger";
import { __unsafePrisma } from "@/prisma";
import { SINGLE_TENANT_ORG_ID } from "@/lib/constants";

// eslint-disable-next-line authz/require-auth-wrapper -- calls getAuthenticatedUser() directly; runs pre-org-membership so cannot use withAuth
export const createAccountRequest = async () => sew(async () => {
    const authResult = await getAuthenticatedUser();
    if (!authResult) {
        return notAuthenticated();
    }

    const { user } = authResult;

    const org = await __unsafePrisma.org.findUnique({
        where: {
            id: SINGLE_TENANT_ORG_ID,
        },
    });

    if (!org) {
        return notFound("Organization not found");
    }

    const existingRequest = await __unsafePrisma.accountRequest.findUnique({
        where: {
            requestedById_orgId: {
                requestedById: user.id,
                orgId: org.id,
            },
        },
    });

    if (existingRequest) {
        logger.warn(`User ${user.id} already has an account request for org ${org.id}. Skipping account request creation.`);
        return {
            success: true,
            existingRequest: true,
        }
    }

    await __unsafePrisma.accountRequest.create({
        data: {
            requestedById: user.id,
            orgId: org.id,
        },
    });

    return {
        success: true,
        existingRequest: false,
    }
});

export const approveAccountRequest = async (requestId: string) => sew(async () =>
    withAuth(async ({ org, role, prisma }) =>
        withMinimumOrgRole(role, OrgRole.OWNER, async () => {
            const request = await prisma.accountRequest.findUnique({
                where: {
                    id: requestId,
                },
            });

            if (!request || request.orgId !== org.id) {
                return notFound();
            }

            const addUserToOrgRes = await ensureActiveMember(org.id, request.requestedById, {
                role: DEFAULT_MEMBER_ROLE,
            });
            if (isServiceError(addUserToOrgRes)) {
                return addUserToOrgRes;
            }

            await prisma.accountRequest.deleteMany({
                where: {
                    id: requestId,
                    orgId: org.id,
                },
            });


            return {
                success: true,
            }
        })
    ));

export const rejectAccountRequest = async (requestId: string) => sew(() =>
    withAuth(async ({ org, role, prisma }) =>
        withMinimumOrgRole(role, OrgRole.OWNER, async () => {
            const request = await prisma.accountRequest.findUnique({
                where: {
                    id: requestId,
                },
            });

            if (!request || request.orgId !== org.id) {
                return notFound();
            }

            await prisma.accountRequest.delete({
                where: {
                    id: requestId,
                },
            });

            return {
                success: true,
            }
        })
    ));

export const getOrgAccountRequests = async () => sew(() =>
    withAuth(async ({ org, role, prisma }) =>
        withMinimumOrgRole(role, OrgRole.OWNER, async () => {
            const requests = await prisma.accountRequest.findMany({
                where: {
                    orgId: org.id,
                },
                include: {
                    requestedBy: true,
                },
            });

            return requests.map((request) => ({
                id: request.id,
                email: request.requestedBy.email,
                createdAt: request.createdAt,
                name: request.requestedBy.name ?? undefined,
                image: request.requestedBy.image ?? undefined,
            }));
        })));
