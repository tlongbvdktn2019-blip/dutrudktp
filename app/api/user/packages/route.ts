import { NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// GET all active packages for users
export async function GET() {
    try {
        const session = await getServerSession();

        if (!session) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const packages = await prisma.procurementPackage.findMany({
            where: {
                active: true,
                OR: [
                    { submissionDeadline: null },
                    { submissionDeadline: { gte: new Date() } }
                ]
            },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(packages);
    } catch (error) {
        return NextResponse.json(
            { error: "Failed to fetch packages" },
            { status: 500 }
        );
    }
}
