"use server"

import { prisma } from "@/lib/db";
import { requireAuth } from "@/modules/auth/actions";
import { defaultDefinition } from "../lib/definition";
import { getTemplate } from "../lib/templates";


export async function listAgent() {
    const user = await requireAuth();

    return prisma.agent.findMany({
        where:{
            userId:user.id!
        },
        orderBy:{
            updatedAt:"desc"
        }
    })
}

export async function fetchAgent(agentID: string) {
    const user = await requireAuth();

    return prisma.agent.findFirst({
        where:{
            id: agentID ,
            userId: user.id
        }
    })
    
}

export async function createBlankAgent() {
    const user = await requireAuth();
    
    return prisma.agent.create({
        data:{
            userId: user.id,
            name: "Untitled Agent",
            draftDefinition: defaultDefinition() as any
        }
    })
}

export async function createFromTemplate() {
    const user = await requireAuth();
    const template = getTemplate(templateId);
    
    if(!template) {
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