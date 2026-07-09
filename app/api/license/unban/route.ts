import prisma from '@/lib/db';
import { NextResponse } from "next/server"

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { playerName } = body

        if (!playerName) {
            return NextResponse.json({ message: "Specifica playerName" }, { status: 400 });
        }

        const dbName = process.env.DB_NAME || 'waveshield_panel';

        const result = await prisma.$executeRawUnsafe(
            `DELETE FROM \`${dbName}\`.\`ac_bans\` WHERE \`player_name\` = ? LIMIT 1`,
            playerName
        );

        return NextResponse.json({ message: "Ban rimosso", deleted: result }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ message: "Errore durante l'unban" }, { status: 500 });
    }
}