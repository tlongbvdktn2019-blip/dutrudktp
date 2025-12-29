import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "@/lib/get-session";
import { prisma } from "@/lib/prisma";

// GET /api/admin/catalog-proposals - List all proposals
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession();

        if (!session?.user || session.user.role !== "ADMIN") {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { searchParams } = new URL(request.url);
        const campaignId = searchParams.get("campaignId") || "";
        const unitId = searchParams.get("unitId") || "";
        const status = searchParams.get("status") || "";

        // Build where clause
        const where: any = {};

        if (campaignId) {
            where.campaignId = campaignId;
        }

        if (unitId) {
            where.unitId = unitId;
        }

        if (status) {
            where.status = status;
        }

        const proposals = await prisma.catalogProposal.findMany({
            where,
            include: {
                campaign: true,
                unit: true,
                _count: {
                    select: { items: true },
                },
            },
            orderBy: { createdAt: "desc" },
        });

        return NextResponse.json(proposals);
    } catch (error) {
        console.error("Error fetching proposals:", error);
        return NextResponse.json(
            { error: "Failed to fetch proposals" },
            { status: 500 }
        );
    }
}
