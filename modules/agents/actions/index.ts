"use server"

import { prisma } from "@/lib/db";
import { requireAuth } from "@/modules/auth/actions";
import { defaultDefinition } from "../lib/definition";
import { getTemplate } from "../lib/templates";


export async function listAgent() {
    const user = await requireAuth();

    return prisma.agent.findMany({
        where: {
            userId: user.id!
        },
        orderBy: {
            updatedAt: "desc"
        }
    })
}

export async function fetchAgent(agentID: string) {
    const user = await requireAuth();

    return prisma.agent.findFirst({
        where: {
            id: agentID,
            userId: user.id
        }
    })

}

export async function createBlankAgent() {
    const user = await requireAuth();

    return prisma.agent.create({
        data: {
            userId: user.id,
            name: "Untitled Agent",
            draftDefinition: defaultDefinition() as any
        }
    })
}

export async function createFromTemplate(templateId: string) {
    const user = await requireAuth();
    const template = getTemplate(templateId);

    if (!template) {
        throw new Error("Template not found")
    }

    return prisma.agent.create({
        data: {
            userId: user.id,
            templateId: template.id,
            name: template.name,
            description: template.description,
            icon: template.icon,
            welcomeMessage: template.welcomeMessage,
            starterDefinition: template.starterDefinition,
            draftDefinition: template.draftDefinition,
        }
    })
}

export async function deleteAgent(agentId: string) {
    const user = await requireAuth();

    return prisma.agent.deleteMany({
        where: {
            id: agentId,
            userId: user?.id
        }
    })
}

export async function updateAgent(
    agentId: string,
    data: {
        name?: string;
        description?: string;
        instructons?: string;
    }) {
    const user = await requireAuth();

    const agent = await prisma.agent.findFirst({
        where: {
            id: agentId,
            userId: user?.id
        }
    })

    if (!agent) {
        throw new Error("Agent Not Found!");
    }

    const draftDefinition = agent.draftDefinition as ReturnType<typeof defaultDefinition>;

    return prisma.agent.update({
        where: { id: agentId },
        data: {
            name: data.name ?? agent.name,
            description: data.description ?? agent.description,
            draftDefinition: (
                data.instructons ? {
                    ...draftDefinition,
                    instructions: data.instructons
                } : draftDefinition) as any,
        }
    })
}