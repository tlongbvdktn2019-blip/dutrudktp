import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { prisma } from "@/lib/prisma";

// DELETE /api/user/catalog-proposals/[id]/items/[itemId] - Remove item
export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ id: string; itemId: string }> }
) {
    try {
        const session = await getServerSession(authOptions);

        if (!session?.user || !session.user.unitId) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 }
            );
        }

        const { id, itemId } = await params;

        // Verify proposal belongs to user's unit and is DRAFT
        const proposal = await prisma.catalogProposal.findUnique({
            where: { id },
        });

        if (!proposal || proposal.unitId !== session.user.unitId) {
            return NextResponse.json(
                { error: "Proposal not found" },
                { status: 404 }
            );
        }

        if (proposal.status !== "DRAFT") {
            return NextResponse.json(
                { error: "Cannot modify submitted proposal" },
                { status: 400 }
            );
        }

        // Verify item belongs to proposal
        const item = await prisma.proposalItem.findUnique({
            where: { id: itemId },
        });

        if (!item || item.proposalId !== id) {
            return NextResponse.json(
                { error: "Item not found" },
                { status: 404 }
            );
        }

        // Delete item
        await prisma.proposalItem.delete({
            where: { id: itemId },
        });

        return NextResponse.json({ message: "Item deleted successfully" });
    } catch (error) {
        console.error("Error deleting item:", error);
        return NextResponse.json(
            { error: "Failed to delete item" },
            { status: 500 }
        );
    }
}
