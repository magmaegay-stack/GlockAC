import prisma from '@/lib/db';
import { NextResponse } from "next/server"

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { licenseKey } = body

        if (!licenseKey || typeof licenseKey !== 'string' || licenseKey.length < 5) {
            return NextResponse.json({ valid: false, message: "Invalid key" }, { status: 200 });
        }

        const license = await prisma.license.findFirst({
            where: { licenseKey: licenseKey.toLowerCase() },
            select: { isBanned: true, serverExpiration: true }
        });

        if (!license) {
            return NextResponse.json({ valid: false, message: "Key not found" }, { status: 200 });
        }

        if (license.isBanned) {
            return NextResponse.json({ valid: false, message: "Key is banned" }, { status: 200 });
        }

        const now = Math.floor(Date.now() / 1000);
        if (Number(license.serverExpiration) < now) {
            return NextResponse.json({ valid: false, message: "Key expired" }, { status: 200 });
        }

        return NextResponse.json({ valid: true }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ valid: false, message: "Server error" }, { status: 200 });
    }
}
