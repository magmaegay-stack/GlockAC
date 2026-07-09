import prisma from '@/lib/db';
import { NextResponse } from "next/server"
import { authOptions } from "@/lib/authOptions"
import { getServerSession } from 'next-auth/next';

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session) return NextResponse.json({ message: "Invalid Session" }, { status: 401 })

        const now = Math.floor(Date.now() / 1000);
        const activeServers = await prisma.license.findMany({
            where: {
                ownerId: session.user.id,
                serverExpiration: {
                    gt: now,
                },
            },
            select: {
                id: true,
                serverName: true,
            }
        })

        return NextResponse.json({ activeServers: activeServers }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ message: "Something went wrong :/" }, { status: 500 });
    }
}