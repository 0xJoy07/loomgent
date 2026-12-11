"use server"

import { prisma } from "@/lib/db";
import { requireAuth } from "@/modules/auth/actions";
import { defaultDefinition } from "../lib/definition";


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
    
    
}