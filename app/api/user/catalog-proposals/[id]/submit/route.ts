import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// POST /api/user/catalog-proposals/[id]/submit - Submit proposal for review
export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user || !session.user.unitId) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id } = await params;

        // Verify proposal belongs to user's unit
        const proposal = await prisma.catalogProposal.findUnique({
            where: { id },
            include: {
                items: true,
            },
        });

        if (!proposal || proposal.unitId !== session.user.unitId) {
            return NextResponse.json(
                { error: "Proposal not found" },
                { status: 404 }
            );
        }

        // Validate proposal status
        if (proposal.status !== "DRAFT") {
            return NextResponse.json(
                { error: "Proposal already submitted" },
                { status: 400 }
            );
        }

        // Validate has items
        if (proposal.items.length === 0) {
            return NextResponse.json(
                { error: "Cannot submit empty proposal" },
                { status: 400 }
            );
        }

        // Update proposal status
        const updatedProposal = await prisma.catalogProposal.update({
            where: { id },
            data: {
                status: "SUBMITTED",
                submittedAt: new Date(),
            },
            include: {
                campaign: true,
                unit: true,
                items: true,
            },
        });

        return NextResponse.json(updatedProposal);
    } catch (error) {
        console.error("Error submitting proposal:", error);
        return NextResponse.json(
            { error: "Failed to submit proposal" },
            { status: 500 }
        );
    }
}
