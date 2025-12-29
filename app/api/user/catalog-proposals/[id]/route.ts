import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// GET /api/user/catalog-proposals/[id] - Get proposal details
export async function GET(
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

        if (!proposal || proposal.unitId !== session.user.unitId) {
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

// DELETE /api/user/catalog-proposals/[id] - Delete draft proposal
export async function DELETE(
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

        const proposal = await prisma.catalogProposal.findUnique({
            where: { id },
        });

        if (!proposal || proposal.unitId !== session.user.unitId) {
            return NextResponse.json(
                { error: "Proposal not found" },
                { status: 404 }
            );
        }

        // Only allow deleting draft proposals
        if (proposal.status !== "DRAFT") {
            return NextResponse.json(
                { error: "Cannot delete submitted proposal" },
                { status: 400 }
            );
        }

        await prisma.catalogProposal.delete({
            where: { id },
        });

        return NextResponse.json({ message: "Proposal deleted successfully" });
    } catch (error) {
        console.error("Error deleting proposal:", error);
        return NextResponse.json(
            { error: "Failed to delete proposal" },
            { status: 500 }
        );
    }
}
