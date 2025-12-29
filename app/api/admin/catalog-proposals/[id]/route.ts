import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// GET /api/admin/catalog-proposals/[id] - Get proposal details
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user || session.user.role !== "ADMIN") {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;

        const proposal = await prisma.catalogProposal.findUnique({
            where: { id },
            include: {
                campaign: true,
                unit: true,
                items: {
                    include: {
                        reference: true,
                    },
                    orderBy: { createdAt: "asc" },
                },
            },
        });

        if (!proposal) {
            return NextResponse.json(
                { error: "Proposal not found" },
                { status: 404 }
            );
        }

        return NextResponse.json(proposal);
    } catch (error) {
        console.error("Error fetching proposal:", error);
        return NextResponse.json(
            { error: "Failed to fetch proposal" },
            { status: 500 }
        );
    }
}
